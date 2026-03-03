import type { ViewerV2Symbol } from "../../types";
import type { IndexStore } from "../index-store";
import type { DocumentIndex } from "../types";
import { inferExpressionTypeAtLine } from "./expression-type";
import { inferBaseIdentifierType, normalizeTypeName } from "./type-inference";
import { stripOuterParens, typeDistance } from "./type-system";
import {
  parseParamCountFromSignature,
  parseParamTypesFromSignature,
  splitTopLevelCommaSegments,
} from "./signature-utils";

type ArgTypeResolveContext = {
  store: IndexStore;
  doc: DocumentIndex;
  typeSet: Set<string>;
};

function findCallOpenIndex(lineText: string, cursorCol: number): number {
  const left = lineText.slice(0, Math.max(0, cursorCol - 1));
  let depth = 0;
  for (let i = left.length - 1; i >= 0; i -= 1) {
    const ch = left[i];
    if (ch === ")") {
      depth += 1;
      continue;
    }
    if (ch !== "(") continue;
    if (depth === 0) return i;
    depth -= 1;
  }
  return -1;
}

function inferExpressionType(
  expression: string,
  symbols: ViewerV2Symbol[],
  line: number,
  scopeChain?: string[] | null,
  context?: ArgTypeResolveContext,
): string | null {
  let expr = stripOuterParens(expression.trim());
  if (!expr) return null;
  expr = expr.replace(/^[!~+\-]+/, "").trim();
  if (!expr) return null;

  if (context) {
    const semanticType = inferExpressionTypeAtLine({
      store: context.store,
      doc: context.doc,
      expression: expr,
      lineNo: line,
      scopeChain: scopeChain || [],
      typeSet: context.typeSet,
    });
    if (semanticType) return semanticType;
  }

  if (/^(true|false)$/i.test(expr)) return "bool";
  if (/^\d+(?:\.\d+)?(?:[eE][+-]?\d+)?h$/i.test(expr)) return "half";
  if (/^\d+(?:\.\d+)?(?:[eE][+-]?\d+)?f$/i.test(expr)) return "float";
  if (/^\d+\.\d+(?:[eE][+-]?\d+)?$/.test(expr)) return "float";
  if (/^\d+[uU]$/.test(expr)) return "uint";
  if (/^\d+$/.test(expr)) return "int";

  const constructorCall = /^([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(expr);
  if (constructorCall) {
    const ctorType = normalizeTypeName(constructorCall[1]);
    if (ctorType) return ctorType;
  }

  const swizzleMatch = /\.([xyzwrgba]{1,4})$/i.exec(expr);
  if (swizzleMatch) {
    const size = swizzleMatch[1].length;
    return size <= 1 ? "float" : `float${Math.min(4, size)}`;
  }

  const lastMember = /([A-Za-z_][A-Za-z0-9_]*)\s*$/.exec(expr);
  if (!lastMember) return null;
  const identifier = lastMember[1];
  return normalizeTypeName(inferBaseIdentifierType(identifier, symbols, line, scopeChain));
}

export function inferCallArgCount(lineText: string, cursorCol: number): number | null {
  const left = lineText.slice(0, Math.max(0, cursorCol - 1));
  const open = findCallOpenIndex(lineText, cursorCol);
  if (open < 0) return null;
  const inside = left.slice(open + 1);
  if (!inside.trim()) return 0;
  return splitTopLevelCommaSegments(inside).map((item) => item.text.trim()).filter(Boolean).length;
}

export function inferCallArgTypes(
  lineText: string,
  cursorCol: number,
  symbols: ViewerV2Symbol[],
  line: number,
  scopeChain?: string[] | null,
  context?: ArgTypeResolveContext,
): Array<string | null> | null {
  const left = lineText.slice(0, Math.max(0, cursorCol - 1));
  const open = findCallOpenIndex(lineText, cursorCol);
  if (open < 0) return null;
  const inside = left.slice(open + 1);
  if (!inside.trim()) return [];
  return splitTopLevelCommaSegments(inside)
    .map((item) => item.text.trim())
    .filter((item) => item.length > 0)
    .map((expression) => inferExpressionType(expression, symbols, line, scopeChain, context));
}

// Stable overload ordering: mismatch score first, then lexical locality.
export function sortOverloads(
  candidates: ViewerV2Symbol[],
  currentFileId: string,
  currentLine: number,
  argCount: number | null,
  argTypes?: Array<string | null> | null,
): ViewerV2Symbol[] {
  return [...candidates].sort((a, b) => {
    const aMismatch = overloadMismatch(a, argCount, argTypes);
    const bMismatch = overloadMismatch(b, argCount, argTypes);
    if (aMismatch !== bMismatch) return aMismatch - bMismatch;
    const sameFileA = a.fileId === currentFileId ? 0 : 1;
    const sameFileB = b.fileId === currentFileId ? 0 : 1;
    if (sameFileA !== sameFileB) return sameFileA - sameFileB;
    const distA = Math.abs(a.range.start.line - currentLine);
    const distB = Math.abs(b.range.start.line - currentLine);
    if (distA !== distB) return distA - distB;
    return a.symbolId.localeCompare(b.symbolId);
  });
}

function overloadMismatch(
  symbol: ViewerV2Symbol,
  argCount: number | null,
  argTypes?: Array<string | null> | null,
): number {
  if (argCount === null || symbol.kind !== "function") return 0;
  const params = parseParamCountFromSignature(symbol.signature);
  if (params === null) return 50;
  // Keep argument-count match as the primary selector for stable IntelliSense UX.
  if (params !== argCount) return 100 + (Math.abs(params - argCount) * 10);
  if (!argTypes || argTypes.length === 0) return 0;
  const paramTypes = parseParamTypesFromSignature(symbol.signature);
  if (paramTypes.length !== argTypes.length) return 18;
  let score = 0;
  for (let i = 0; i < argTypes.length; i += 1) {
    score += typeDistance(paramTypes[i], argTypes[i]);
  }
  return score;
}
