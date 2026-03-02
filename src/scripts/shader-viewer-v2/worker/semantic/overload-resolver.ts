import type { ViewerV2Symbol } from "../../types";
import { inferBaseIdentifierType, normalizeTypeName } from "./type-inference";

type ParsedTypeShape = {
  base: string;
  rows: number;
  cols: number;
};

function countParams(signature: string | undefined): number | null {
  const text = (signature || "").trim();
  if (!text) return null;
  const start = text.indexOf("(");
  const end = text.lastIndexOf(")");
  if (start < 0 || end <= start) return null;
  const inside = text.slice(start + 1, end).trim();
  if (!inside || inside === "void") return 0;
  return splitTopLevel(inside, ",").map((item) => item.trim()).filter(Boolean).length;
}

function splitTopLevel(input: string, delimiter: string): string[] {
  const out: string[] = [];
  let current = "";
  let paren = 0;
  let bracket = 0;
  let brace = 0;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (ch === "(") paren += 1;
    else if (ch === ")") paren = Math.max(0, paren - 1);
    else if (ch === "[") bracket += 1;
    else if (ch === "]") bracket = Math.max(0, bracket - 1);
    else if (ch === "{") brace += 1;
    else if (ch === "}") brace = Math.max(0, brace - 1);

    if (ch === delimiter && paren === 0 && bracket === 0 && brace === 0) {
      out.push(current);
      current = "";
      continue;
    }
    current += ch;
  }
  if (current || out.length === 0) out.push(current);
  return out;
}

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

function parseNumericType(typeName: string): ParsedTypeShape | null {
  const normalized = normalizeTypeName(typeName);
  if (!normalized) return null;
  const matrix = /^(bool|int|uint|half|float|double|min16float|min16int|min16uint)([2-4])x([2-4])$/i.exec(normalized);
  if (matrix) {
    return {
      base: matrix[1].toLowerCase(),
      rows: Number(matrix[2]),
      cols: Number(matrix[3]),
    };
  }
  const vector = /^(bool|int|uint|half|float|double|min16float|min16int|min16uint)([2-4])$/i.exec(normalized);
  if (vector) {
    const dim = Number(vector[2]);
    return {
      base: vector[1].toLowerCase(),
      rows: dim,
      cols: 1,
    };
  }
  const scalar = /^(bool|int|uint|half|float|double|min16float|min16int|min16uint)$/i.exec(normalized);
  if (scalar) {
    return {
      base: scalar[1].toLowerCase(),
      rows: 1,
      cols: 1,
    };
  }
  return null;
}

function isNumericFamily(base: string): boolean {
  return /^(half|float|double|min16float|int|uint|min16int|min16uint)$/.test(base);
}

function typeDistance(expectedType: string | null, actualType: string | null): number {
  const expected = normalizeTypeName(expectedType);
  const actual = normalizeTypeName(actualType);
  if (!expected || !actual) return 4;
  if (expected === actual) return 0;

  const expectedShape = parseNumericType(expected);
  const actualShape = parseNumericType(actual);
  if (!expectedShape || !actualShape) return 8;
  if (expectedShape.rows !== actualShape.rows || expectedShape.cols !== actualShape.cols) return 10;
  if (expectedShape.base === actualShape.base) return 0;
  if (isNumericFamily(expectedShape.base) && isNumericFamily(actualShape.base)) return 2;
  return 8;
}

function stripOuterParens(expression: string): string {
  let text = expression.trim();
  while (text.startsWith("(") && text.endsWith(")")) {
    let depth = 0;
    let wrapsWhole = true;
    for (let i = 0; i < text.length; i += 1) {
      const ch = text[i];
      if (ch === "(") depth += 1;
      else if (ch === ")") depth -= 1;
      if (depth === 0 && i < text.length - 1) {
        wrapsWhole = false;
        break;
      }
    }
    if (!wrapsWhole) break;
    text = text.slice(1, -1).trim();
  }
  return text;
}

function inferExpressionType(
  expression: string,
  symbols: ViewerV2Symbol[],
  line: number,
  scopeChain?: string[] | null,
): string | null {
  let expr = stripOuterParens(expression.trim());
  if (!expr) return null;
  expr = expr.replace(/^[!~+\-]+/, "").trim();
  if (!expr) return null;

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

function parseParamTypes(signature: string | undefined): Array<string | null> {
  const text = (signature || "").trim();
  if (!text) return [];
  const start = text.indexOf("(");
  const end = text.lastIndexOf(")");
  if (start < 0 || end <= start) return [];
  const inside = text.slice(start + 1, end).trim();
  if (!inside || inside === "void") return [];
  return splitTopLevel(inside, ",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((raw) => {
      const noDefault = raw.replace(/\s*=\s*.+$/, "").trim();
      const noSemantic = noDefault.replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?\s*$/, "").trim();
      const withoutAttrs = noSemantic.replace(/\[[^\]]+\]\s*/g, "").trim();
      const words = withoutAttrs.split(/\s+/).filter(Boolean);
      if (words.length === 0) return null;
      const paramName = words.at(-1) || "";
      const typeWords = words
        .slice(0, -1)
        .filter((word) => !/^(in|out|inout|uniform|const|precise|volatile|row_major|column_major|nointerpolation|linear|centroid|sample)$/i.test(word));
      if (typeWords.length === 0) {
        if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(paramName)) {
          return normalizeTypeName(paramName);
        }
        return null;
      }
      return normalizeTypeName(typeWords.join(" "));
    });
}

export function inferCallArgCount(lineText: string, cursorCol: number): number | null {
  const left = lineText.slice(0, Math.max(0, cursorCol - 1));
  const open = findCallOpenIndex(lineText, cursorCol);
  if (open < 0) return null;
  const inside = left.slice(open + 1);
  if (!inside.trim()) return 0;
  return splitTopLevel(inside, ",").map((item) => item.trim()).filter(Boolean).length;
}

export function inferCallArgTypes(
  lineText: string,
  cursorCol: number,
  symbols: ViewerV2Symbol[],
  line: number,
  scopeChain?: string[] | null,
): Array<string | null> | null {
  const left = lineText.slice(0, Math.max(0, cursorCol - 1));
  const open = findCallOpenIndex(lineText, cursorCol);
  if (open < 0) return null;
  const inside = left.slice(open + 1);
  if (!inside.trim()) return [];
  return splitTopLevel(inside, ",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .map((expression) => inferExpressionType(expression, symbols, line, scopeChain));
}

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
  const params = countParams(symbol.signature);
  if (params === null) return 50;
  if (params !== argCount) return 10 + Math.abs(params - argCount);
  if (!argTypes || argTypes.length === 0) return 0;
  const paramTypes = parseParamTypes(symbol.signature);
  if (paramTypes.length !== argTypes.length) return 18;
  let score = 0;
  for (let i = 0; i < argTypes.length; i += 1) {
    score += typeDistance(paramTypes[i], argTypes[i]);
  }
  return score;
}
