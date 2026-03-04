import type { ViewerV2SemanticToken, ViewerV2SemanticTokens, ViewerV2Symbol } from "../../types";
import { IndexStore } from "../index-store";
import {
  collectReachableMacroNameSet,
  collectReachableTypeNameBuckets,
} from "../semantic/intellisense-context";
import { getLexicalContextAtPosition } from "../semantic/text-mask";
import { createIdentifierResolverContext, resolveIdentifierBinding } from "./type-resolver";
import { createQueryEngine } from "../semantic/query-engine";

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

const TOKEN_MODIFIERS = ["declaration", "readonly", "static", "defaultLibrary", "inactive"] as const;

const PRECEDENCE: Record<string, number> = {
  declaration: 5,
  write: 4,
  read: 3,
  call: 2,
  member: 1,
};

const IDENTIFIER_PATTERN = /\b[A-Za-z_][A-Za-z0-9_]*\b/g;

type WeightedToken = ViewerV2SemanticToken & {
  precedence: number;
};

type ScannedToken = {
  name: string;
  lowered: string;
  line: number;
  startCol: number;
  endCol: number;
  length: number;
  hint: "value" | "type" | "function" | "macro" | "semantic" | "pragma" | "include" | "attribute";
  lineText: string;
  callLike: boolean;
};

function isPreprocessorLine(lineText: string): boolean {
  return /^\s*#/.test(String(lineText || ""));
}

function isConditionalPreprocessorLine(lineText: string): boolean {
  return /^\s*#\s*(if|elif|ifdef|ifndef)\b/.test(String(lineText || ""));
}

function isLikelyPreprocessorMacroIdentifier(name: string): boolean {
  // Keep unknown conditional identifiers visually macro-like when they follow
  // common shader keyword/macro naming (UPPER_SNAKE_CASE).
  return /^[A-Z_][A-Z0-9_]*$/.test(String(name || ""));
}

function symbolTokenType(symbol: ViewerV2Symbol): string | null {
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

function rangeKey(line: number, startCol: number): string {
  return `${line}:${startCol}`;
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
  const key = rangeKey(token.line, token.startCol);
  const existing = target.get(key);
  if (!existing) {
    target.set(key, token);
    return;
  }
  if (token.precedence > existing.precedence) {
    target.set(key, token);
    return;
  }
  if (token.precedence === existing.precedence && token.length > existing.length) {
    target.set(key, token);
  }
}

function tokenTypeFromBindingDeclKind(declKind: string | null | undefined): string | null {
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

function isLikelyFunctionCallToken(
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

export function resolveSemanticTokens(
  store: IndexStore,
  fileId: string,
): ViewerV2SemanticTokens {
  const engine = createQueryEngine(store, fileId);
  if (!engine) {
    return {
      tokenTypes: [...TOKEN_TYPES],
      tokenModifiers: [...TOKEN_MODIFIERS],
      tokens: [],
    };
  }
  const doc = engine.doc;

  const lexicalSet = store.getLexicalSet();
  const knownTypeBuckets = collectReachableTypeNameBuckets(store, doc);
  const knownTypeNames = knownTypeBuckets.allNames;
  const knownStructTypeNames = knownTypeBuckets.structNames;
  const knownAliasLikeTypeNames = knownTypeBuckets.aliasOrCbufferNames;
  const knownMacroNames = collectReachableMacroNameSet(store, doc);
  const weighted = new Map<string, WeightedToken>();
  const symbolById = new Map(doc.symbols.map((symbol) => [symbol.symbolId, symbol]));
  const lexicalContextCache = new Map<string, ReturnType<typeof getLexicalContextAtPosition>>();
  const bindingDeclKindCache = new Map<string, string | null>();
  const callResolutionCache = new Map<string, ReturnType<NonNullable<typeof engine>["resolveCall"]>>();
  const callDefinitionCache = new Map<string, boolean>();
  const identifierResolverContext = createIdentifierResolverContext(store, doc);

  const attachBranchModifier = (line: number, input: string[] | undefined): string[] => {
    const out = [...(input || [])];
    if (engine.lineBranchState(line) === "inactive") {
      out.push("inactive");
    }
    return [...new Set(out)];
  };

  const isMaskedByLexicalContext = (line: number, col: number) => {
    const key = `${line}:${col}`;
    const cached = lexicalContextCache.get(key);
    const context = cached || getLexicalContextAtPosition(doc.source, line, col);
    if (!cached) lexicalContextCache.set(key, context);
    return context.inLineComment || context.inBlockComment || context.inString;
  };

  const scannedTokens: ScannedToken[] = [];
  const preprocessorTokens: ScannedToken[] = [];
  for (const token of doc.tokens) {
    const lineText = doc.lines[token.line - 1] || "";
    const lowered = token.name.toLowerCase();
    if (lexicalSet.has(lowered)) continue;
    if (isMaskedByLexicalContext(token.line, token.startCol)) continue;
    const clamped = clampTokenRange(
      lineText,
      token.startCol,
      Math.max(1, token.endCol - token.startCol),
    );
    if (!clamped) continue;
    const endCol = clamped.startCol + clamped.length;
    const created = (isPreprocessorLine(lineText) ? preprocessorTokens : scannedTokens);
    created.push({
      name: token.name,
      lowered,
      line: token.line,
      startCol: clamped.startCol,
      endCol,
      length: clamped.length,
      hint: token.hint,
      lineText,
      callLike: isLikelyFunctionCallToken(
        doc.lines,
        token.line,
        clamped.startCol,
        clamped.length,
        endCol,
      ),
    });
  }
  const preprocessorTokenIdentity = (line: number, startCol: number, length: number, name: string): string =>
    `${line}:${startCol}:${length}:${name}`;
  const existingPreprocessorTokens = new Set<string>(
    preprocessorTokens.map((token) => preprocessorTokenIdentity(token.line, token.startCol, token.length, token.name)),
  );
  // Fallback preprocessor token scan:
  // Some parser branches (for example struct/cbuffer block extraction) skip
  // raw token emission for `#ifdef` lines, so semantic macro highlighting would
  // otherwise miss those lines.
  for (let lineNo = 1; lineNo <= doc.lines.length; lineNo += 1) {
    const lineText = doc.lines[lineNo - 1] || "";
    if (!isConditionalPreprocessorLine(lineText)) continue;
    IDENTIFIER_PATTERN.lastIndex = 0;
    let match: RegExpExecArray | null = null;
    while ((match = IDENTIFIER_PATTERN.exec(lineText)) !== null) {
      const name = match[0];
      const lowered = name.toLowerCase();
      if (lexicalSet.has(lowered)) continue;
      const startCol = match.index + 1;
      if (isMaskedByLexicalContext(lineNo, startCol)) continue;
      const length = name.length;
      const tokenId = preprocessorTokenIdentity(lineNo, startCol, length, name);
      if (existingPreprocessorTokens.has(tokenId)) continue;
      existingPreprocessorTokens.add(tokenId);
      preprocessorTokens.push({
        name,
        lowered,
        line: lineNo,
        startCol,
        endCol: startCol + length,
        length,
        hint: "macro",
        lineText,
        callLike: false,
      });
    }
  }

  for (const symbol of doc.symbols) {
    const lowered = symbol.name.toLowerCase();
    if (lexicalSet.has(lowered)) continue;
    if (isPreprocessorLine(doc.lines[symbol.range.start.line - 1] || "")) continue;
    if (isMaskedByLexicalContext(symbol.range.start.line, symbol.range.start.col)) continue;
    const token = tokenFromSymbol(symbol, PRECEDENCE.declaration, doc.lines[symbol.range.start.line - 1] || "");
    if (!token) continue;
    token.tokenModifiers = attachBranchModifier(token.line, token.tokenModifiers);
    trySetToken(weighted, token);
  }

  if (!doc.degradedMode) {
    for (const use of doc.semanticIr.uses) {
      if (use.useKind === "definition") continue;
      const target = use.targetId ? symbolById.get(use.targetId) : null;
      if (!target) continue;
      const lowered = target.name.toLowerCase();
      if (lexicalSet.has(lowered)) continue;
      if (isPreprocessorLine(doc.lines[use.range.start.line - 1] || "")) continue;
      if (isMaskedByLexicalContext(use.range.start.line, use.range.start.col)) continue;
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
        tokenModifiers: attachBranchModifier(use.range.start.line, []),
        precedence: PRECEDENCE[use.useKind] || PRECEDENCE.read,
      };
      trySetToken(weighted, token);
    }
  }

  if (doc.degradedMode) {
    // In degraded mode we allow token-hint fallback so users keep baseline colors.
    for (const token of [...scannedTokens, ...preprocessorTokens]) {
      const tokenType = fallbackTokenTypeFromHint(token.hint);
      if (!tokenType) continue;
      const weightedToken: WeightedToken = {
        line: token.line,
        startCol: token.startCol,
        length: token.length,
        tokenType,
        tokenModifiers: attachBranchModifier(token.line, []),
        precedence: PRECEDENCE.read,
      };
      trySetToken(weighted, weightedToken);
    }
  }

  // Macro use-site highlight from indexed define symbols.
  // Preprocessor declaration lines remain lexical-only (`#define` group tokens),
  // but conditional directives (#if/#elif/#ifdef/#ifndef) may mark known macro identifiers.
  for (const token of scannedTokens) {
    if (!knownMacroNames.has(token.lowered)) continue;
    const weightedToken: WeightedToken = {
      line: token.line,
      startCol: token.startCol,
      length: token.length,
      tokenType: "macro",
      tokenModifiers: attachBranchModifier(token.line, []),
      precedence: PRECEDENCE.read,
    };
    trySetToken(weighted, weightedToken);
  }
  for (const token of preprocessorTokens) {
    if (!isConditionalPreprocessorLine(token.lineText)) continue;
    const lowered = token.lowered;
    if (lowered === "if" || lowered === "elif" || lowered === "ifdef" || lowered === "ifndef" || lowered === "defined") {
      continue;
    }
    if (!knownMacroNames.has(lowered) && !isLikelyPreprocessorMacroIdentifier(token.name)) continue;
    const weightedToken: WeightedToken = {
      line: token.line,
      startCol: token.startCol,
      length: token.length,
      tokenType: "macro",
      tokenModifiers: attachBranchModifier(token.line, []),
      precedence: PRECEDENCE.read,
    };
    trySetToken(weighted, weightedToken);
  }

  // Keep lexical-first policy, but add low-priority semantic type overlays.
  // Struct names keep their own token class; aliases/cbuffers stay `type`.
  for (const token of scannedTokens) {
    // Promotion-only rule: unresolved call-like identifiers should keep lexical function-style color.
    if (token.callLike) continue;
    if (!knownTypeNames.has(token.lowered)) continue;
    const tokenType = knownStructTypeNames.has(token.lowered)
      ? "struct"
      : (knownAliasLikeTypeNames.has(token.lowered) ? "type" : "type");
    const weightedToken: WeightedToken = {
      line: token.line,
      startCol: token.startCol,
      length: token.length,
      tokenType,
      tokenModifiers: attachBranchModifier(token.line, []),
      // Keep this fallback lower than binding/use classifications.
      precedence: PRECEDENCE.member,
    };
    trySetToken(weighted, weightedToken);
  }

  // Identifier usage classification aligned with resolver policy:
  // function/value/type/macro token kinds are inferred with include-reachable binding lookup.
  for (const token of scannedTokens) {
    if (token.callLike) {
      const callKey = `${token.line}:${token.endCol}`;
      let callResolution = callResolutionCache.get(callKey);
      if (!callResolution) {
        callResolution = engine.resolveCall({ line: token.line, col: token.endCol + 1 });
        callResolutionCache.set(callKey, callResolution);
      }
      if (callResolution?.best && callResolution.call.name === token.name) {
        const weightedToken: WeightedToken = {
          line: token.line,
          startCol: token.startCol,
          length: token.length,
          tokenType: "function",
          tokenModifiers: attachBranchModifier(token.line, []),
          precedence: PRECEDENCE.call,
        };
        trySetToken(weighted, weightedToken);
        continue;
      }
      const callDefKey = `${token.line}:${token.startCol}:${token.name}`;
      let hasCallableDefinition = callDefinitionCache.get(callDefKey);
      if (hasCallableDefinition === undefined) {
        const callableDefinitions = engine.resolveIdentifierCandidates(
          { line: token.line, col: token.startCol + 1 },
          token.name,
        );
        hasCallableDefinition = callableDefinitions.some((candidate) => (
          (candidate.kind === "function" || candidate.kind === "intrinsic")
          && candidate.name === token.name
        ));
        callDefinitionCache.set(callDefKey, hasCallableDefinition);
      }
      if (hasCallableDefinition) {
        const weightedToken: WeightedToken = {
          line: token.line,
          startCol: token.startCol,
          length: token.length,
          tokenType: "function",
          tokenModifiers: attachBranchModifier(token.line, []),
          precedence: PRECEDENCE.call,
        };
        trySetToken(weighted, weightedToken);
        continue;
      }
      // Promotion-only rule for call-like identifiers:
      // if call resolution fails, do not downgrade to variable/type via binding fallback.
      // This keeps lexical highlighting stable instead of "losing" function color after strict semantic pass.
      continue;
    }

    const bindingKey = `${token.line}:${token.name}`;
    let declKind: string | null = null;
    if (bindingDeclKindCache.has(bindingKey)) {
      declKind = bindingDeclKindCache.get(bindingKey) || null;
    } else {
      declKind = resolveIdentifierBinding(store, doc, token.name, token.line, identifierResolverContext).binding?.declKind || null;
      bindingDeclKindCache.set(bindingKey, declKind);
    }
    const tokenType = tokenTypeFromBindingDeclKind(declKind);
    if (!tokenType) continue;
    const weightedToken: WeightedToken = {
      line: token.line,
      startCol: token.startCol,
      length: token.length,
      tokenType,
      tokenModifiers: attachBranchModifier(token.line, []),
      precedence: tokenType === "function" ? PRECEDENCE.call : PRECEDENCE.read,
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
