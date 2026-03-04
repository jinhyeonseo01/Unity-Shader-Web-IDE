import type { ViewerV2Symbol } from "../../../types";
import type { SemanticTokenHint, WeightedToken } from "./model";

export const IDENTIFIER_PATTERN = /\b[A-Za-z_][A-Za-z0-9_]*\b/g;

export function isPreprocessorLine(lineText: string): boolean {
  return /^\s*#/.test(String(lineText || ""));
}

export function isConditionalPreprocessorLine(lineText: string): boolean {
  return /^\s*#\s*(if|elif|ifdef|ifndef)\b/.test(String(lineText || ""));
}

export function isLikelyPreprocessorMacroIdentifier(name: string): boolean {
  // Keep unknown conditional identifiers visually macro-like when they follow
  // common shader keyword/macro naming (UPPER_SNAKE_CASE).
  return /^[A-Z_][A-Z0-9_]*$/.test(String(name || ""));
}

export function symbolTokenType(symbol: ViewerV2Symbol): string | null {
  if (symbol.kind === "function" || symbol.kind === "intrinsic") return "function";
  if (symbol.kind === "struct") return "struct";
  if (symbol.kind === "cbuffer" || symbol.kind === "type-alias") return "type";
  if (symbol.kind === "parameter") return "parameter";
  if (symbol.kind === "field") return "property";
  if (symbol.kind === "variable") return "variable";
  if (symbol.kind === "macro") return "macro";
  // Preprocessor/include directives stay lexical-only to avoid Monarch clashes.
  if (symbol.kind === "pragma" || symbol.kind === "include") return null;
  return null;
}

export function symbolTokenModifiers(symbol: ViewerV2Symbol): string[] {
  const mods: string[] = ["declaration"];
  if (symbol.sourceKind === "builtin" || symbol.builtin === true || symbol.fileId === "__builtin__") {
    mods.push("defaultLibrary");
  }
  if (symbol.kind === "parameter" || symbol.kind === "field" || symbol.kind === "variable") {
    if (/\bconst\b/.test(String(symbol.detail || ""))) mods.push("readonly");
    if (/\bstatic\b/.test(String(symbol.detail || ""))) mods.push("static");
  }
  return [...new Set(mods)];
}

export function clampTokenRange(
  lineText: string,
  startCol: number,
  length: number,
): { startCol: number; length: number } | null {
  // Parser/semantic ranges can occasionally drift on partially parsed lines.
  // Clamp to visible line bounds so a stale range never repaints unrelated text.
  const lineLength = String(lineText || "").length;
  const safeStart = Math.max(1, Math.floor(startCol));
  const safeLength = Math.max(1, Math.floor(length));
  const maxLength = lineLength - safeStart + 1;
  if (maxLength <= 0) return null;
  return {
    startCol: safeStart,
    length: Math.min(safeLength, maxLength),
  };
}

export function tokenFromSymbol(
  symbol: ViewerV2Symbol,
  precedence: number,
  lineText: string,
): WeightedToken | null {
  const tokenType = symbolTokenType(symbol);
  if (!tokenType) return null;
  const sameLineRangeLength = symbol.range.end.line === symbol.range.start.line
    ? symbol.range.end.col - symbol.range.start.col
    : 0;
  // Declaration highlighting should target the identifier text itself.
  // Multi-line symbols (for example `struct` blocks) can have end-col from a
  // later line, which collapses to 1-char if we naively subtract columns.
  const preferredLength = Math.max(1, String(symbol.name || "").length);
  const effectiveLength = Math.max(1, Math.max(sameLineRangeLength, preferredLength));
  const clamped = clampTokenRange(
    lineText,
    symbol.range.start.col,
    effectiveLength,
  );
  if (!clamped) return null;
  return {
    line: symbol.range.start.line,
    startCol: clamped.startCol,
    length: clamped.length,
    tokenType,
    tokenModifiers: symbolTokenModifiers(symbol),
    precedence,
  };
}

export function fallbackTokenTypeFromHint(hint: SemanticTokenHint): string | null {
  if (hint === "function") return "function";
  if (hint === "macro") return "macro";
  if (hint === "semantic") return "property";
  if (hint === "pragma" || hint === "attribute") return "keyword";
  if (hint === "include") return "string";
  if (hint === "type") return "type";
  if (hint === "value") return "variable";
  return null;
}

export function tokenTypeFromBindingDeclKind(declKind: string | null | undefined): string | null {
  if (declKind === "function") return "function";
  if (declKind === "param") return "parameter";
  if (declKind === "field") return "property";
  if (declKind === "local") return "variable";
  if (declKind === "macro") return "macro";
  if (declKind === "type") return "type";
  return null;
}

function tailLooksLikeCall(tail: string, nextLineText: string): boolean {
  if (/^\s*\(/.test(tail)) return true;
  return /^\s*$/.test(tail) && /^\s*\(/.test(String(nextLineText || ""));
}

export function isLikelyFunctionCallToken(
  lines: string[],
  line: number,
  tokenStartCol: number,
  tokenLength: number,
  tokenEndCol: number,
): boolean {
  const startLineIndex = Math.max(0, Math.floor(line) - 1);
  if (startLineIndex >= lines.length) return false;

  const firstLine = String(lines[startLineIndex] || "");
  const computedTailStart = Math.max(0, Math.floor(tokenStartCol) - 1 + Math.max(1, Math.floor(tokenLength)));
  const reportedTailStart = Math.max(0, Math.floor(tokenEndCol) - 1);
  const immediateStart = Math.min(computedTailStart, reportedTailStart);
  if (tailLooksLikeCall(firstLine.slice(immediateStart), String(lines[startLineIndex + 1] || ""))) {
    return true;
  }

  // Robust lookahead:
  // tolerate whitespace/comments/newline gaps between callee and `(`.
  let lineIndex = startLineIndex;
  let colIndex = immediateStart;
  let inBlockComment = false;
  const maxLookaheadLines = 3;
  for (let step = 0; step < maxLookaheadLines && lineIndex < lines.length; step += 1) {
    const text = String(lines[lineIndex] || "");
    let i = Math.max(0, colIndex);
    while (i < text.length) {
      const ch = text[i];
      const next = text[i + 1] || "";
      if (inBlockComment) {
        if (ch === "*" && next === "/") {
          inBlockComment = false;
          i += 2;
          continue;
        }
        i += 1;
        continue;
      }
      if (ch === "/" && next === "*") {
        inBlockComment = true;
        i += 2;
        continue;
      }
      if (ch === "/" && next === "/") {
        // Rest of line is a comment; continue on next line.
        i = text.length;
        break;
      }
      if (/\s/.test(ch)) {
        i += 1;
        continue;
      }
      return ch === "(";
    }
    lineIndex += 1;
    colIndex = 0;
  }
  return false;
}
