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

const PRECEDENCE: Record<string, number> = {
  declaration: 5,
  write: 4,
  read: 3,
  call: 2,
  member: 1,
};

type WeightedToken = ViewerV2SemanticToken & {
  precedence: number;
};

const knownTypeNamesCache = new Map<string, { key: string; names: Set<string> }>();

function isPreprocessorLine(lineText: string): boolean {
  return /^\s*#/.test(String(lineText || ""));
}

function symbolTokenType(symbol: ViewerV2Symbol): string | null {
  if (symbol.kind === "function" || symbol.kind === "intrinsic") return "function";
  if (symbol.kind === "struct") return "struct";
  if (symbol.kind === "cbuffer" || symbol.kind === "type-alias") return "type";
  if (symbol.kind === "parameter") return "parameter";
  if (symbol.kind === "field") return "property";
  if (symbol.kind === "variable") return "variable";
  // Preprocessor/include directives stay lexical-only to avoid Monarch clashes.
  if (symbol.kind === "macro" || symbol.kind === "pragma" || symbol.kind === "include") return null;
  return null;
}

function symbolTokenModifiers(symbol: ViewerV2Symbol): string[] {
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

function rangeKey(line: number, startCol: number, length: number): string {
  return `${line}:${startCol}:${length}`;
}

function clampTokenRange(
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

function tokenFromSymbol(
  symbol: ViewerV2Symbol,
  precedence: number,
  lineText: string,
): WeightedToken | null {
  const tokenType = symbolTokenType(symbol);
  if (!tokenType) return null;
  const clamped = clampTokenRange(
    lineText,
    symbol.range.start.col,
    Math.max(1, symbol.range.end.col - symbol.range.start.col),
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

function fallbackTokenTypeFromHint(
  hint: "value" | "type" | "function" | "macro" | "semantic" | "pragma" | "include" | "attribute",
): string | null {
  if (hint === "function") return "function";
  if (hint === "macro") return "macro";
  if (hint === "semantic") return "property";
  if (hint === "pragma" || hint === "attribute") return "keyword";
  if (hint === "include") return "string";
  if (hint === "type") return "type";
  if (hint === "value") return "variable";
  return null;
}

function trySetToken(target: Map<string, WeightedToken>, token: WeightedToken): void {
  const key = rangeKey(token.line, token.startCol, token.length);
  const existing = target.get(key);
  if (!existing || token.precedence > existing.precedence) {
    target.set(key, token);
  }
}

function collectKnownTypeNames(store: IndexStore, fileId: string): Set<string> {
  const doc = store.getDocument(fileId);
  if (!doc) return new Set<string>();
  const includeTargets = store.getIncludeTargetsTransitive(fileId);
  includeTargets.add(fileId);
  const openDocs = store.getOpenDocuments().filter((openDoc) => includeTargets.has(openDoc.fileId));
  const cacheKey = [
    `doc:${doc.version}`,
    `projectType:${store.getDomainSymbols("type").length}`,
    ...openDocs
      .map((openDoc) => `${openDoc.fileId}@${openDoc.version}`)
      .sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" })),
  ].join("|");
  const cached = knownTypeNamesCache.get(fileId);
  if (cached && cached.key === cacheKey) {
    return cached.names;
  }

  const names = new Set<string>();
  const push = (value: string | null | undefined) => {
    const normalized = String(value || "").trim().toLowerCase();
    if (!normalized) return;
    names.add(normalized);
  };

  for (const symbol of store.getDomainSymbols("type")) {
    if (symbol.kind !== "struct" && symbol.kind !== "type-alias" && symbol.kind !== "cbuffer") continue;
    push(symbol.name);
  }

  for (const symbol of doc.symbols) {
    if (symbol.kind !== "struct" && symbol.kind !== "type-alias" && symbol.kind !== "cbuffer") continue;
    push(symbol.name);
  }
  for (const openDoc of openDocs) {
    if (openDoc.fileId === doc.fileId) continue;
    for (const symbol of openDoc.symbols) {
      if (symbol.kind !== "struct" && symbol.kind !== "type-alias" && symbol.kind !== "cbuffer") continue;
      push(symbol.name);
    }
  }

  knownTypeNamesCache.set(fileId, { key: cacheKey, names });
  return names;
}

export function resolveSemanticTokens(
  store: IndexStore,
  fileId: string,
): ViewerV2SemanticTokens {
  const doc = store.getDocument(fileId);
  if (!doc) {
    return {
      tokenTypes: [...TOKEN_TYPES],
      tokenModifiers: [...TOKEN_MODIFIERS],
      tokens: [],
    };
  }

  const lexicalSet = store.getLexicalSet();
  const knownTypeNames = collectKnownTypeNames(store, fileId);
  const weighted = new Map<string, WeightedToken>();
  const symbolById = new Map(doc.symbols.map((symbol) => [symbol.symbolId, symbol]));

  for (const symbol of doc.symbols) {
    const lowered = symbol.name.toLowerCase();
    if (lexicalSet.has(lowered)) continue;
    if (isPreprocessorLine(doc.lines[symbol.range.start.line - 1] || "")) continue;
    const token = tokenFromSymbol(symbol, PRECEDENCE.declaration, doc.lines[symbol.range.start.line - 1] || "");
    if (!token) continue;
    trySetToken(weighted, token);
  }

  if (!doc.degradedMode) {
    for (const use of doc.semanticIr.uses) {
      const target = use.targetId ? symbolById.get(use.targetId) : null;
      if (!target) continue;
      const lowered = target.name.toLowerCase();
      if (lexicalSet.has(lowered)) continue;
      if (isPreprocessorLine(doc.lines[use.range.start.line - 1] || "")) continue;
      const tokenType = symbolTokenType(target);
      if (!tokenType) continue;
      const clamped = clampTokenRange(
        doc.lines[use.range.start.line - 1] || "",
        use.range.start.col,
        Math.max(1, use.range.end.col - use.range.start.col),
      );
      if (!clamped) continue;
      const token: WeightedToken = {
        line: use.range.start.line,
        startCol: clamped.startCol,
        length: clamped.length,
        tokenType,
        tokenModifiers: [],
        precedence: PRECEDENCE[use.useKind] || PRECEDENCE.read,
      };
      trySetToken(weighted, token);
    }
  }

  if (doc.degradedMode) {
    // In degraded mode we allow token-hint fallback so users keep baseline colors.
    for (const token of doc.tokens) {
      const lowered = token.name.toLowerCase();
      if (lexicalSet.has(lowered)) continue;
      if (isPreprocessorLine(doc.lines[token.line - 1] || "")) continue;
      const tokenType = fallbackTokenTypeFromHint(token.hint);
      if (!tokenType) continue;
      const clamped = clampTokenRange(
        doc.lines[token.line - 1] || "",
        token.startCol,
        Math.max(1, token.endCol - token.startCol),
      );
      if (!clamped) continue;
      const weightedToken: WeightedToken = {
        line: token.line,
        startCol: clamped.startCol,
        length: clamped.length,
        tokenType,
        tokenModifiers: [],
        precedence: PRECEDENCE.read,
      };
      trySetToken(weighted, weightedToken);
    }
  }

  // Keep lexical-first policy, but add semantic type overlays for user-defined
  // struct/alias/cbuffer names (including include-chain/open-doc declarations).
  // This makes parameter/local declaration type names consistently visible.
  for (const token of doc.tokens) {
    const lowered = token.name.toLowerCase();
    if (!knownTypeNames.has(lowered)) continue;
    if (lexicalSet.has(lowered)) continue;
    if (isPreprocessorLine(doc.lines[token.line - 1] || "")) continue;
    const clamped = clampTokenRange(
      doc.lines[token.line - 1] || "",
      token.startCol,
      Math.max(1, token.endCol - token.startCol),
    );
    if (!clamped) continue;
    const weightedToken: WeightedToken = {
      line: token.line,
      startCol: clamped.startCol,
      length: clamped.length,
      tokenType: "type",
      tokenModifiers: [],
      precedence: PRECEDENCE.declaration,
    };
    trySetToken(weighted, weightedToken);
  }

  const tokens = [...weighted.values()]
    .sort((a, b) => {
      if (a.line !== b.line) return a.line - b.line;
      if (a.startCol !== b.startCol) return a.startCol - b.startCol;
      if (a.length !== b.length) return a.length - b.length;
      return a.tokenType.localeCompare(b.tokenType);
    })
    .map(({ precedence, ...token }) => token);

  return {
    tokenTypes: [...TOKEN_TYPES],
    tokenModifiers: [...TOKEN_MODIFIERS],
    tokens,
  };
}
