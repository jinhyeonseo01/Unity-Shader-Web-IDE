import type { ViewerV2SemanticToken, ViewerV2SemanticTokens, ViewerV2Symbol } from "../../types";
import { IndexStore } from "../index-store";

const TOKEN_TYPES = [
  "namespace",
  "type",
  "struct",
  "function",
  "variable",
  "parameter",
  "property",
  "macro",
  "keyword",
  "string",
  "number",
] as const;

const TOKEN_MODIFIERS = ["declaration", "readonly", "static", "defaultLibrary"] as const;

function toLength(symbol: ViewerV2Symbol): number {
  const span = Math.max(0, symbol.range.end.col - symbol.range.start.col);
  if (span > 0) return span;
  return Math.max(1, symbol.name.length);
}

function symbolTokenType(symbol: ViewerV2Symbol): string | null {
  if (symbol.kind === "function" || symbol.kind === "intrinsic") return "function";
  if (symbol.kind === "struct") return "struct";
  if (symbol.kind === "cbuffer" || symbol.kind === "type-alias") return "type";
  if (symbol.kind === "parameter") return "parameter";
  if (symbol.kind === "field") return "property";
  if (symbol.kind === "variable") return "variable";
  if (symbol.kind === "macro" || symbol.kind === "unity-macro") return "macro";
  if (symbol.kind === "pragma") return "keyword";
  if (symbol.kind === "include") return "string";
  return null;
}

function symbolTokenModifiers(symbol: ViewerV2Symbol): string[] {
  const mods: string[] = [];
  if (symbol.sourceKind === "builtin" || symbol.builtin === true || symbol.fileId === "__builtin__") {
    mods.push("defaultLibrary");
    mods.push("readonly");
  }
  if (symbol.kind === "parameter" || symbol.kind === "field" || symbol.kind === "variable") {
    if (/\bconst\b/.test(String(symbol.detail || ""))) mods.push("readonly");
    if (/\bstatic\b/.test(String(symbol.detail || ""))) mods.push("static");
  }
  if (
    symbol.kind === "function"
    || symbol.kind === "struct"
    || symbol.kind === "cbuffer"
    || symbol.kind === "type-alias"
    || symbol.kind === "parameter"
    || symbol.kind === "field"
    || symbol.kind === "variable"
    || symbol.kind === "macro"
    || symbol.kind === "pragma"
    || symbol.kind === "include"
  ) {
    mods.push("declaration");
  }
  return [...new Set(mods)];
}

function tokenFromSymbol(symbol: ViewerV2Symbol): ViewerV2SemanticToken | null {
  const tokenType = symbolTokenType(symbol);
  if (!tokenType) return null;
  return {
    line: symbol.range.start.line,
    startCol: symbol.range.start.col,
    length: toLength(symbol),
    tokenType,
    tokenModifiers: symbolTokenModifiers(symbol),
  };
}

export function provideSemanticTokens(store: IndexStore, fileId: string): ViewerV2SemanticTokens {
  const doc = store.getDocument(fileId);
  if (!doc) {
    return {
      tokenTypes: [...TOKEN_TYPES],
      tokenModifiers: [...TOKEN_MODIFIERS],
      tokens: [],
    };
  }

  const out: ViewerV2SemanticToken[] = [];
  const seen = new Set<string>();
  for (const symbol of doc.symbols) {
    const token = tokenFromSymbol(symbol);
    if (!token) continue;
    const key = `${token.line}:${token.startCol}:${token.length}:${token.tokenType}:${(token.tokenModifiers || []).join(",")}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(token);
  }

  for (const token of doc.tokens) {
    // Keep semantic overlay conservative: low-confidence fallback tokens can
    // visually override Monarch keyword/type colors and cause unstable coloring.
    let tokenType: string | null = null;
    if (token.hint === "function") tokenType = "function";
    else if (token.hint === "macro") tokenType = "macro";
    else if (token.hint === "semantic") tokenType = "property";
    else if (token.hint === "pragma") tokenType = "keyword";
    else if (token.hint === "include") tokenType = "string";
    else if (token.hint === "attribute") tokenType = "keyword";
    if (!tokenType) continue;
    const key = `${token.line}:${token.startCol}:${Math.max(1, token.endCol - token.startCol)}:${tokenType}:`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      line: token.line,
      startCol: token.startCol,
      length: Math.max(1, token.endCol - token.startCol),
      tokenType,
      tokenModifiers: [],
    });
  }

  out.sort((a, b) => {
    if (a.line !== b.line) return a.line - b.line;
    if (a.startCol !== b.startCol) return a.startCol - b.startCol;
    if (a.length !== b.length) return a.length - b.length;
    return a.tokenType.localeCompare(b.tokenType);
  });

  return {
    tokenTypes: [...TOKEN_TYPES],
    tokenModifiers: [...TOKEN_MODIFIERS],
    tokens: out,
  };
}
