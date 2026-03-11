import type { ViewerV2Symbol } from "../../types";
import type { IndexStore } from "../index-store";
import type { DocumentIndex } from "../types";
import { inferExpressionTypeAtLine } from "./expression-type";
import { inferBaseIdentifierType, normalizeTypeName } from "./type-inference";
import { stripOuterParens } from "./type-system";
import { analyzeTypeCompatibility } from "./implicit-cast-heuristics";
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

type CallFrameState = {
  name: string | null;
  openIndex: number;
  commaCount: number;
  hasAnyArgToken: boolean;
};

export type InferredCallArgumentInfo = {
  name: string;
  argIndex: number;
  argCount: number;
  argTypes: Array<string | null> | null;
};

export type OverloadSortContext = {
  currentFileId: string;
  currentLine: number;
  scopeChain?: string[] | null;
  includeTargets?: ReadonlySet<string> | null;
};

type OverloadRankTuple = [number, number, number, number, number, number, number, string];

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

function findCallFrameFromLeft(left: string): CallFrameState | null {
  const frames: CallFrameState[] = [];
  let inString = false;
  let stringQuote = "";
  let escaped = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < left.length; i += 1) {
    const ch = left[i];
    const next = left[i + 1] || "";

    if (inLineComment) {
      if (ch === "\n") inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === "*" && next === "/") {
        inBlockComment = false;
        i += 1;
      }
      continue;
    }
    if (inString) {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === stringQuote) {
        inString = false;
        stringQuote = "";
      }
      continue;
    }
    if (ch === "/" && next === "/") {
      inLineComment = true;
      i += 1;
      continue;
    }
    if (ch === "/" && next === "*") {
      inBlockComment = true;
      i += 1;
      continue;
    }
    if (ch === "\"" || ch === "'") {
      inString = true;
      stringQuote = ch;
      escaped = false;
      continue;
    }
    if (ch === "(") {
      if (frames.length > 0) {
        frames[frames.length - 1].hasAnyArgToken = true;
      }
      const before = left.slice(0, i).trimEnd();
      const nameMatch = /([A-Za-z_][A-Za-z0-9_]*)$/.exec(before);
      frames.push({
        name: nameMatch ? nameMatch[1] : null,
        openIndex: i,
        commaCount: 0,
        hasAnyArgToken: false,
      });
      continue;
    }
    if (ch === ")") {
      if (frames.length > 0) frames.pop();
      continue;
    }
    if (frames.length === 0) continue;
    const active = frames[frames.length - 1];
    if (ch === ",") {
      active.commaCount += 1;
      continue;
    }
    if (!/\s/.test(ch)) {
      active.hasAnyArgToken = true;
    }
  }

  for (let i = frames.length - 1; i >= 0; i -= 1) {
    if (frames[i].name) return frames[i];
  }
  return null;
}

function findMatchingCloseParenIndex(text: string, openIndex: number): number {
  let depth = 0;
  let inString = false;
  let quote = "";
  let escaped = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let index = Math.max(0, openIndex); index < text.length; index += 1) {
    const ch = text[index];
    const next = text[index + 1] || "";
    if (inLineComment) {
      if (ch === "\n") inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === "*" && next === "/") {
        inBlockComment = false;
        index += 1;
      }
      continue;
    }
    if (inString) {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === quote) {
        inString = false;
        quote = "";
      }
      continue;
    }
    if (ch === "/" && next === "/") {
      inLineComment = true;
      index += 1;
      continue;
    }
    if (ch === "/" && next === "*") {
      inBlockComment = true;
      index += 1;
      continue;
    }
    if (ch === "\"" || ch === "'") {
      inString = true;
      quote = ch;
      escaped = false;
      continue;
    }
    if (ch === "(") {
      depth += 1;
      continue;
    }
    if (ch !== ")") continue;
    depth = Math.max(0, depth - 1);
    if (depth === 0) return index;
  }

  return -1;
}

function offsetFromPosition(doc: DocumentIndex, line: number, col: number): number {
  const targetLine = Math.max(1, Math.min(line, doc.lines.length));
  const targetCol = Math.max(1, col);
  let offset = 0;
  for (let lineNo = 1; lineNo < targetLine; lineNo += 1) {
    offset += (doc.lines[lineNo - 1] || "").length + 1;
  }
  offset += Math.max(0, targetCol - 1);
  return Math.max(0, Math.min(offset, doc.source.length));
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
    if (ctorType && context?.typeSet.has(ctorType.toLowerCase())) return ctorType;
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

function inferCallArgTypesFromText(
  insideText: string,
  symbols: ViewerV2Symbol[],
  line: number,
  scopeChain?: string[] | null,
  context?: ArgTypeResolveContext,
): Array<string | null> | null {
  if (!insideText.trim()) return [];
  return splitTopLevelCommaSegments(insideText)
    .map((item) => item.text.trim())
    .filter((item) => item.length > 0)
    .map((expression) => inferExpressionType(expression, symbols, line, scopeChain, context));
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
  return inferCallArgTypesFromText(inside, symbols, line, scopeChain, context);
}

export function inferCallArgumentsAtPosition(params: {
  doc: DocumentIndex;
  line: number;
  col: number;
  symbols: ViewerV2Symbol[];
  scopeChain?: string[] | null;
  context?: ArgTypeResolveContext;
  expectedName?: string;
}): InferredCallArgumentInfo | null {
  const offset = offsetFromPosition(params.doc, params.line, params.col);
  const left = params.doc.source.slice(0, offset);
  const frame = findCallFrameFromLeft(left);
  if (!frame?.name) return null;
  if (params.expectedName && frame.name !== params.expectedName) return null;

  const partialInside = params.doc.source.slice(frame.openIndex + 1, offset);
  const argIndex = frame.commaCount;
  const partialArgCount = frame.hasAnyArgToken ? frame.commaCount + 1 : 0;
  const closeIndex = findMatchingCloseParenIndex(params.doc.source, frame.openIndex);
  const fullInside = closeIndex > frame.openIndex
    ? params.doc.source.slice(frame.openIndex + 1, closeIndex)
    : null;

  return {
    name: frame.name,
    argIndex: Math.max(0, argIndex),
    argCount: fullInside !== null
      ? splitTopLevelCommaSegments(fullInside).map((item) => item.text.trim()).filter(Boolean).length
      : Math.max(0, partialArgCount),
    argTypes: fullInside !== null
      ? inferCallArgTypesFromText(fullInside, params.symbols, params.line, params.scopeChain, params.context)
      : inferCallArgTypesFromText(partialInside, params.symbols, params.line, params.scopeChain, params.context),
  };
}

function overloadMismatch(
  symbol: ViewerV2Symbol,
  argCount: number | null,
  argTypes?: Array<string | null> | null,
): [number, number, number, number] {
  if (argCount === null || symbol.kind !== "function") return [0, 0, 0, 0];
  const params = parseParamCountFromSignature(symbol.signature);
  if (params === null) return [50, 0, 1, 0];
  // Keep argument-count match as the primary selector for stable IntelliSense UX.
  if (params !== argCount) return [100 + (Math.abs(params - argCount) * 10), 0, 0, 0];
  if (!argTypes || argTypes.length === 0) return [0, 0, 0, 0];
  const paramTypes = parseParamTypesFromSignature(symbol.signature);
  if (paramTypes.length !== argTypes.length) return [0, 0, 1, 0];
  let strongMismatchCount = 0;
  let unknownEvidenceCount = 0;
  let numericConversionCost = 0;
  for (let i = 0; i < argTypes.length; i += 1) {
    const compatibility = analyzeTypeCompatibility(paramTypes[i], argTypes[i]);
    strongMismatchCount += compatibility.strongMismatch;
    unknownEvidenceCount += compatibility.unknownEvidence;
    numericConversionCost += compatibility.numericConversionCost;
  }
  return [0, strongMismatchCount, unknownEvidenceCount, numericConversionCost];
}

function scopeDistance(scopeChain: string[] | null | undefined, scopeId: string | null | undefined): number {
  if (!scopeChain || scopeChain.length === 0) return 0;
  const normalizedScopeId = String(scopeId || "").trim();
  if (!normalizedScopeId) return Number.MAX_SAFE_INTEGER;
  const index = scopeChain.indexOf(normalizedScopeId);
  return index >= 0 ? index : Number.MAX_SAFE_INTEGER;
}

function locality(
  symbol: ViewerV2Symbol,
  currentFileId: string,
  includeTargets?: ReadonlySet<string> | null,
): number {
  if (symbol.fileId === "__builtin__") return 3;
  if (symbol.fileId === currentFileId) return 0;
  if (includeTargets?.has(symbol.fileId)) return 1;
  return 2;
}

function overloadRankTuple(
  symbol: ViewerV2Symbol,
  context: OverloadSortContext,
  argCount: number | null,
  argTypes?: Array<string | null> | null,
): OverloadRankTuple {
  const mismatch = overloadMismatch(symbol, argCount, argTypes);
  return [
    mismatch[0],
    mismatch[1],
    mismatch[2],
    mismatch[3],
    scopeDistance(context.scopeChain, symbol.scopeId),
    locality(symbol, context.currentFileId, context.includeTargets),
    Math.abs(symbol.range.start.line - context.currentLine),
    symbol.symbolId,
  ];
}

function compareTuple(a: OverloadRankTuple, b: OverloadRankTuple): number {
  if (a[0] !== b[0]) return a[0] - b[0];
  if (a[1] !== b[1]) return a[1] - b[1];
  if (a[2] !== b[2]) return a[2] - b[2];
  if (a[3] !== b[3]) return a[3] - b[3];
  if (a[4] !== b[4]) return a[4] - b[4];
  if (a[5] !== b[5]) return a[5] - b[5];
  if (a[6] !== b[6]) return a[6] - b[6];
  return a[7].localeCompare(b[7]);
}

// Stable overload ordering: same-arity evidence first, then scope/locality, then deterministic fallback.
export function sortOverloads(
  candidates: ViewerV2Symbol[],
  context: OverloadSortContext,
  argCount: number | null,
  argTypes?: Array<string | null> | null,
): ViewerV2Symbol[] {
  return [...candidates].sort((a, b) => compareTuple(
    overloadRankTuple(a, context, argCount, argTypes),
    overloadRankTuple(b, context, argCount, argTypes),
  ));
}
