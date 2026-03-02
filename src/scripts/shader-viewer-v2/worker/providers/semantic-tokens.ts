import type { ViewerV2SemanticToken, ViewerV2SemanticTokens, ViewerV2Symbol } from "../../types";
import { HLSL_INTRINSIC_NAMES } from "../../language/hlsl-intrinsics";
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
  if (symbol.kind === "struct") return "struct";
  if (symbol.kind === "cbuffer" || symbol.kind === "type-alias") return "type";
  if (symbol.kind === "parameter") return "parameter";
  if (symbol.kind === "field") return "property";
  if (symbol.kind === "variable") return "variable";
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

function classifySymbolKinds(kinds: Set<string>): string | null {
  if (kinds.has("function") || kinds.has("intrinsic")) return "function";
  if (kinds.has("struct") || kinds.has("type-alias") || kinds.has("cbuffer")) return "type";
  if (kinds.has("field")) return "property";
  if (kinds.has("parameter")) return "parameter";
  if (kinds.has("variable")) return "variable";
  if (kinds.has("macro") || kinds.has("unity-macro")) return "macro";
  if (kinds.has("pragma")) return "keyword";
  if (kinds.has("include")) return "string";
  return null;
}

function classifySymbolKindsWithHint(kinds: Set<string>, hint: "value" | "type" | "function" | "macro" | "semantic" | "pragma" | "include" | "attribute"): string | null {
  if (hint === "function") return "function";
  if (hint === "macro") return "macro";
  if (hint === "semantic") return "property";
  if (hint === "pragma" || hint === "attribute") return "keyword";
  if (hint === "include") return "string";
  // Keep semantic overlay conservative so lexical(Monarch) keyword/function
  // colors are not overridden by low-confidence project symbols.
  if (hint === "value") {
    if (kinds.has("field")) return "property";
    if (kinds.has("parameter")) return "parameter";
    if (kinds.has("variable")) return "variable";
    return null;
  }
  if (hint === "type") {
    if (kinds.has("struct") || kinds.has("type-alias") || kinds.has("cbuffer")) return "type";
    return null;
  }
  return classifySymbolKinds(kinds);
}

function buildLexicallyHandledNameSet(store: IndexStore): Set<string> {
  const config = store.getConfig();
  const names = new Set<string>();
  const push = (value: string) => {
    const key = String(value || "").trim().toLowerCase();
    if (key) names.add(key);
  };

  for (const value of config.catalog.keywords.hlsl.core) push(value);
  for (const value of config.catalog.keywords.hlsl.qualifiers) push(value);
  for (const value of config.catalog.keywords.hlsl.interpolation) push(value);
  for (const value of config.catalog.keywords.hlsl.types) push(value);
  for (const value of config.catalog.keywords.hlsl.attributes) push(value);
  for (const value of config.catalog.keywords.pragmaDirectives) push(value);
  for (const value of config.catalog.keywords.semantics) push(value);
  for (const value of config.catalog.keywords.shaderlab.commands) push(value);
  for (const value of config.catalog.keywords.shaderlab.propertyAttributes) push(value);
  for (const value of HLSL_INTRINSIC_NAMES) push(value);

  return names;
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
  const seenRanges = new Set<string>();
  const localKindsByName = new Map<string, Set<string>>();
  const projectKindsByName = new Map<string, Set<string>>();
  const lexicallyHandledNames = buildLexicallyHandledNameSet(store);
  const includeTargets = store.getIncludeTargetsTransitive(fileId);
  includeTargets.add(fileId);

  for (const symbol of doc.symbols) {
    const set = localKindsByName.get(symbol.name) || new Set<string>();
    set.add(symbol.kind);
    localKindsByName.set(symbol.name, set);
  }

  const ensureProjectKinds = (name: string): Set<string> => {
    const cached = projectKindsByName.get(name);
    if (cached) return cached;
    const kinds = new Set<string>(
      store
        .getProjectSymbolsByName(name)
        .filter((symbol) => includeTargets.has(symbol.fileId))
        .map((symbol) => symbol.kind),
    );
    projectKindsByName.set(name, kinds);
    return kinds;
  };

  for (const symbol of doc.symbols) {
    const token = tokenFromSymbol(symbol);
    if (!token) continue;
    const rangeKey = `${token.line}:${token.startCol}:${token.length}`;
    if (seenRanges.has(rangeKey)) continue;
    seenRanges.add(rangeKey);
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

    if (!tokenType) {
      const localKinds = localKindsByName.get(token.name) || new Set<string>();
      tokenType = classifySymbolKindsWithHint(localKinds, token.hint);
      if (!tokenType) {
        tokenType = classifySymbolKindsWithHint(ensureProjectKinds(token.name), token.hint);
      }
    }
    if (!tokenType && token.hint === "type") {
      // When symbol index hydration is still in progress, keep likely user
      // type identifiers (e.g. `Varyings`, `InputData`) visually stable.
      if (/[a-z]/.test(token.name) && !/^[A-Z0-9_]+$/.test(token.name)) {
        tokenType = "type";
      }
    }

    const lowered = token.name.toLowerCase();
    if (tokenType && lexicallyHandledNames.has(lowered)) {
      // Builtin keywords/types/intrinsics should keep Monarch styling.
      continue;
    }

    if (!tokenType) continue;
    const rangeKey = `${token.line}:${token.startCol}:${Math.max(1, token.endCol - token.startCol)}`;
    if (seenRanges.has(rangeKey)) continue;
    seenRanges.add(rangeKey);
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
