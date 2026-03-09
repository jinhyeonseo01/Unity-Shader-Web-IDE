import type { ViewerV2SemanticTokens, ViewerV2Symbol } from "../../types";
import { IndexStore } from "../index-store";
import type { RequestControl } from "../request-control";
import { createQueryEngine, type QueryEngine } from "../semantic/query-engine";
import {
  collectReachableMacroNameSet,
  collectReachableTypeNameBuckets,
} from "../semantic/intellisense-context";
import { getLexicalContextAtPosition } from "../semantic/text-mask";
import { createIdentifierResolverContext, resolveIdentifierBinding } from "./type-resolver";
import { WeightedTokenAccumulator } from "./semantic-tokens/accumulator";
import { TOKEN_MODIFIERS, TOKEN_TYPES, PRECEDENCE, type ScannedToken, type WeightedToken } from "./semantic-tokens/model";
import { scanDocumentTokens } from "./semantic-tokens/scanner";
import {
  clampTokenRange,
  fallbackTokenTypeFromHint,
  isConditionalPreprocessorLine,
  isLikelyPreprocessorMacroIdentifier,
  isPreprocessorLine,
  symbolTokenType,
  tokenFromSymbol,
  tokenTypeFromBindingDeclKind,
} from "./semantic-tokens/utilities";

type BranchModifierFn = (line: number, input?: string[]) => string[];
type MaskPredicate = (line: number, col: number) => boolean;
type TokenSink = (token: WeightedToken) => void;

type DeclarationStageParams = {
  doc: QueryEngine["doc"];
  lexicalSet: ReadonlySet<string>;
  addToken: TokenSink;
  attachBranchModifier: BranchModifierFn;
  isMaskedByLexicalContext: MaskPredicate;
};

type SemanticUseStageParams = DeclarationStageParams & {
  symbolById: Map<string, ViewerV2Symbol>;
};

type DegradedStageParams = {
  scannedTokens: ScannedToken[];
  preprocessorTokens: ScannedToken[];
  addToken: TokenSink;
  attachBranchModifier: BranchModifierFn;
};

type MacroStageParams = {
  scannedTokens: ScannedToken[];
  preprocessorTokens: ScannedToken[];
  knownMacroNames: ReadonlySet<string>;
  addToken: TokenSink;
  attachBranchModifier: BranchModifierFn;
};

type TypeFallbackStageParams = {
  scannedTokens: ScannedToken[];
  knownTypeNames: ReadonlySet<string>;
  knownStructTypeNames: ReadonlySet<string>;
  knownAliasLikeTypeNames: ReadonlySet<string>;
  addToken: TokenSink;
  attachBranchModifier: BranchModifierFn;
};

type BindingStageParams = {
  store: IndexStore;
  engine: QueryEngine;
  scannedTokens: ScannedToken[];
  addToken: TokenSink;
  attachBranchModifier: BranchModifierFn;
};

function withBranchModifier(token: WeightedToken, attachBranchModifier: BranchModifierFn): WeightedToken {
  return {
    ...token,
    tokenModifiers: attachBranchModifier(token.line, token.tokenModifiers),
  };
}

function applyDeclarationTokens(params: DeclarationStageParams): void {
  const { doc, lexicalSet, addToken, attachBranchModifier, isMaskedByLexicalContext } = params;
  for (const symbol of doc.symbols) {
    const lowered = symbol.name.toLowerCase();
    if (lexicalSet.has(lowered)) continue;
    if (isPreprocessorLine(doc.lines[symbol.range.start.line - 1] || "")) continue;
    if (isMaskedByLexicalContext(symbol.range.start.line, symbol.range.start.col)) continue;
    const token = tokenFromSymbol(symbol, PRECEDENCE.declaration, doc.lines[symbol.range.start.line - 1] || "");
    if (!token) continue;
    addToken(withBranchModifier(token, attachBranchModifier));
  }
}

function applySemanticUseTokens(params: SemanticUseStageParams): void {
  const { doc, lexicalSet, symbolById, addToken, attachBranchModifier, isMaskedByLexicalContext } = params;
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
    addToken({
      line: use.range.start.line,
      startCol: clamped.startCol,
      length: clamped.length,
      tokenType,
      tokenModifiers: attachBranchModifier(use.range.start.line, []),
      precedence: PRECEDENCE[use.useKind] || PRECEDENCE.read,
    });
  }
}

function applyDegradedHintTokens(params: DegradedStageParams): void {
  const { scannedTokens, preprocessorTokens, addToken, attachBranchModifier } = params;
  // In degraded mode we allow token-hint fallback so users keep baseline colors.
  for (const token of [...scannedTokens, ...preprocessorTokens]) {
    const tokenType = fallbackTokenTypeFromHint(token.hint);
    if (!tokenType) continue;
    addToken({
      line: token.line,
      startCol: token.startCol,
      length: token.length,
      tokenType,
      tokenModifiers: attachBranchModifier(token.line, []),
      precedence: PRECEDENCE.read,
    });
  }
}

function applyMacroHighlightTokens(params: MacroStageParams): void {
  const { scannedTokens, preprocessorTokens, knownMacroNames, addToken, attachBranchModifier } = params;
  // Preprocessor declaration lines remain lexical-only (`#define` group tokens),
  // but conditional directives may mark known/likely macro identifiers.
  for (const token of scannedTokens) {
    if (!knownMacroNames.has(token.lowered)) continue;
    addToken({
      line: token.line,
      startCol: token.startCol,
      length: token.length,
      tokenType: "macro",
      tokenModifiers: attachBranchModifier(token.line, []),
      precedence: PRECEDENCE.read,
    });
  }
  for (const token of preprocessorTokens) {
    if (!isConditionalPreprocessorLine(token.lineText)) continue;
    const lowered = token.lowered;
    if (lowered === "if" || lowered === "elif" || lowered === "ifdef" || lowered === "ifndef" || lowered === "defined") {
      continue;
    }
    if (!knownMacroNames.has(lowered) && !isLikelyPreprocessorMacroIdentifier(token.name)) continue;
    addToken({
      line: token.line,
      startCol: token.startCol,
      length: token.length,
      tokenType: "macro",
      tokenModifiers: attachBranchModifier(token.line, []),
      precedence: PRECEDENCE.read,
    });
  }
}

function applyTypeFallbackTokens(params: TypeFallbackStageParams): void {
  const {
    scannedTokens,
    knownTypeNames,
    knownStructTypeNames,
    knownAliasLikeTypeNames,
    addToken,
    attachBranchModifier,
  } = params;
  // Keep lexical-first policy with low-priority semantic type overlays.
  for (const token of scannedTokens) {
    // Promotion-only rule: unresolved call-like identifiers should keep lexical function-style color.
    if (token.callLike) continue;
    if (!knownTypeNames.has(token.lowered)) continue;
    const tokenType = knownStructTypeNames.has(token.lowered)
      ? "struct"
      : (knownAliasLikeTypeNames.has(token.lowered) ? "type" : "type");
    addToken({
      line: token.line,
      startCol: token.startCol,
      length: token.length,
      tokenType,
      tokenModifiers: attachBranchModifier(token.line, []),
      precedence: PRECEDENCE.member,
    });
  }
}

function applyBindingClassificationTokens(params: BindingStageParams): void {
  const { store, engine, scannedTokens, addToken, attachBranchModifier } = params;
  const doc = engine.doc;
  const bindingDeclKindCache = new Map<string, string | null>();
  const callResolutionCache = new Map<string, ReturnType<QueryEngine["resolveCall"]>>();
  const callDefinitionCache = new Map<string, boolean>();
  const identifierResolverContext = createIdentifierResolverContext(store, doc);

  for (const token of scannedTokens) {
    if (token.callLike) {
      const callKey = `${token.line}:${token.endCol}`;
      let callResolution = callResolutionCache.get(callKey);
      if (callResolution === undefined) {
        callResolution = engine.resolveCall({ line: token.line, col: token.endCol + 1 });
        callResolutionCache.set(callKey, callResolution);
      }
      if (callResolution?.best && callResolution.call.name === token.name) {
        addToken({
          line: token.line,
          startCol: token.startCol,
          length: token.length,
          tokenType: "function",
          tokenModifiers: attachBranchModifier(token.line, []),
          precedence: PRECEDENCE.call,
        });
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
        addToken({
          line: token.line,
          startCol: token.startCol,
          length: token.length,
          tokenType: "function",
          tokenModifiers: attachBranchModifier(token.line, []),
          precedence: PRECEDENCE.call,
        });
      }
      // Promotion-only rule for call-like identifiers:
      // if call resolution fails, do not downgrade to variable/type via binding fallback.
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
    addToken({
      line: token.line,
      startCol: token.startCol,
      length: token.length,
      tokenType,
      tokenModifiers: attachBranchModifier(token.line, []),
      precedence: tokenType === "function" ? PRECEDENCE.call : PRECEDENCE.read,
    });
  }
}

export async function resolveSemanticTokens(
  store: IndexStore,
  fileId: string,
  control?: RequestControl,
): Promise<ViewerV2SemanticTokens> {
  control?.throwIfCanceled("semantic-tokens:start");
  const engine = await createQueryEngine(store, fileId, control);
  if (!engine) {
    return {
      tokenTypes: [...TOKEN_TYPES],
      tokenModifiers: [...TOKEN_MODIFIERS],
      tokens: [],
    };
  }
  await control?.yieldCheckpoint("semantic-tokens:engine-ready");
  const doc = engine.doc;
  const lexicalSet = store.getLexicalSet();
  const knownTypeBuckets = collectReachableTypeNameBuckets(store, doc);
  const knownTypeNames = knownTypeBuckets.allNames;
  const knownStructTypeNames = knownTypeBuckets.structNames;
  const knownAliasLikeTypeNames = knownTypeBuckets.aliasOrCbufferNames;
  const knownMacroNames = collectReachableMacroNameSet(store, doc);
  const symbolById = new Map(doc.symbols.map((symbol) => [symbol.symbolId, symbol]));
  const lexicalContextCache = new Map<string, ReturnType<typeof getLexicalContextAtPosition>>();
  const accumulator = new WeightedTokenAccumulator();

  const attachBranchModifier: BranchModifierFn = (line, input = []) => {
    const out = [...input];
    if (engine.lineBranchState(line) === "inactive") out.push("inactive");
    return [...new Set(out)];
  };
  const isMaskedByLexicalContext: MaskPredicate = (line, col) => {
    const key = `${line}:${col}`;
    const cached = lexicalContextCache.get(key);
    const context = cached || getLexicalContextAtPosition(doc.source, line, col);
    if (!cached) lexicalContextCache.set(key, context);
    return context.inLineComment || context.inBlockComment || context.inString;
  };
  const addToken: TokenSink = (token) => accumulator.add(token);
  const { scannedTokens, preprocessorTokens } = scanDocumentTokens({
    doc,
    lexicalSet,
    isMaskedByLexicalContext,
  });
  await control?.yieldCheckpoint("semantic-tokens:scan-ready");

  applyDeclarationTokens({
    doc,
    lexicalSet,
    addToken,
    attachBranchModifier,
    isMaskedByLexicalContext,
  });
  if (!doc.degradedMode) {
    applySemanticUseTokens({
      doc,
      lexicalSet,
      symbolById,
      addToken,
      attachBranchModifier,
      isMaskedByLexicalContext,
    });
  }
  if (doc.degradedMode) {
    applyDegradedHintTokens({
      scannedTokens,
      preprocessorTokens,
      addToken,
      attachBranchModifier,
    });
  }
  await control?.yieldCheckpoint("semantic-tokens:semantic-pass");
  applyMacroHighlightTokens({
    scannedTokens,
    preprocessorTokens,
    knownMacroNames,
    addToken,
    attachBranchModifier,
  });
  applyTypeFallbackTokens({
    scannedTokens,
    knownTypeNames,
    knownStructTypeNames,
    knownAliasLikeTypeNames,
    addToken,
    attachBranchModifier,
  });
  await control?.yieldCheckpoint("semantic-tokens:macro-type-pass");
  applyBindingClassificationTokens({
    store,
    engine,
    scannedTokens,
    addToken,
    attachBranchModifier,
  });
  await control?.yieldCheckpoint("semantic-tokens:binding-pass");
  control?.throwIfCanceled("semantic-tokens:finalize");

  return {
    tokenTypes: [...TOKEN_TYPES],
    tokenModifiers: [...TOKEN_MODIFIERS],
    tokens: accumulator.toSortedTokens(),
  };
}
