import type { ViewerV2SemanticTokens, ViewerV2Symbol } from "../../types";
import { traceRuntime } from "../../runtime-trace";
import { IndexStore } from "../index-store";
import type { RequestControl } from "../request-control";
import { createQueryEngine, type QueryEngine } from "../semantic/query-engine";
import { getLexicalContextAtPosition } from "../semantic/text-mask";
import { WeightedTokenAccumulator } from "./semantic-tokens/accumulator";
import {
  classifyBindingFallbackToken,
  classifyDeclarationSymbol,
  classifyDirectiveMacroToken,
  classifyFallbackTypeToken,
  classifyResolvedTypeTarget,
  classifySemanticUseTarget,
  shouldAttemptResolvedTypeClassification,
} from "./semantic-tokens/classification";
import {
  createSemanticTokenClassificationSession,
  type SemanticTokenClassificationSession,
} from "./semantic-tokens/classification-session";
import { TOKEN_MODIFIERS, TOKEN_TYPES, PRECEDENCE, type ScannedToken, type WeightedToken } from "./semantic-tokens/model";
import { scanDocumentTokens } from "./semantic-tokens/scanner";
import {
  clampTokenRange,
  fallbackTokenTypeFromHint,
  isPreprocessorLine,
  tokenFromSymbol,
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
  resolveSymbolById: (symbolId: string | null) => ViewerV2Symbol | null;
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
  session: SemanticTokenClassificationSession;
  addToken: TokenSink;
  attachBranchModifier: BranchModifierFn;
};

type ResolvedTypeStageParams = {
  session: SemanticTokenClassificationSession;
  candidateTokens: ScannedToken[];
  addToken: TokenSink;
  attachBranchModifier: BranchModifierFn;
};

type BindingStageParams = {
  session: SemanticTokenClassificationSession;
  candidateTokens: ScannedToken[];
  addToken: TokenSink;
  attachBranchModifier: BranchModifierFn;
};

type ExpensiveClassificationCandidateGroups = {
  resolvedTypeCandidates: ScannedToken[];
  bindingCandidates: ScannedToken[];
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
    if (!classifyDeclarationSymbol(symbol)) continue;
    const token = tokenFromSymbol(symbol, PRECEDENCE.declaration, doc.lines[symbol.range.start.line - 1] || "");
    if (!token) continue;
    addToken(withBranchModifier(token, attachBranchModifier));
  }
}

function applySemanticUseTokens(params: SemanticUseStageParams): void {
  const { doc, lexicalSet, resolveSymbolById, addToken, attachBranchModifier, isMaskedByLexicalContext } = params;
  for (const use of doc.semanticIr.uses) {
    if (use.useKind === "definition") continue;
    const target = resolveSymbolById(use.targetId || null);
    if (!target) continue;
    const lowered = target.name.toLowerCase();
    if (lexicalSet.has(lowered)) continue;
    if (isPreprocessorLine(doc.lines[use.range.start.line - 1] || "")) continue;
    if (isMaskedByLexicalContext(use.range.start.line, use.range.start.col)) continue;
    const tokenType = classifySemanticUseTarget(target);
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
    if (!classifyDirectiveMacroToken(token, knownMacroNames)) continue;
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

function applyResolvedTypeTokens(params: ResolvedTypeStageParams): void {
  const { session, candidateTokens, addToken, attachBranchModifier } = params;

  for (const token of candidateTokens) {
    if (session.isTokenFinalized(token)) continue;
    const tokenType = classifyResolvedTypeTarget(session.getPrimaryTarget(token));
    if (!tokenType) continue;
    addToken({
      line: token.line,
      startCol: token.startCol,
      length: token.length,
      tokenType,
      tokenModifiers: attachBranchModifier(token.line, []),
      precedence: PRECEDENCE.read,
    });
    session.markTokenFinalized(token);
  }
}

function applyTypeFallbackTokens(params: TypeFallbackStageParams): void {
  const {
    scannedTokens,
    knownTypeNames,
    knownStructTypeNames,
    knownAliasLikeTypeNames,
    session,
    addToken,
    attachBranchModifier,
  } = params;
  // Keep lexical-first policy with low-priority semantic type overlays.
  for (const token of scannedTokens) {
    // Promotion-only rule: unresolved call-like identifiers should keep lexical function-style color.
    if (token.callLike) continue;
    if (!knownTypeNames.has(token.lowered)) continue;
    const tokenType = classifyFallbackTypeToken(
      token.lowered,
      knownStructTypeNames,
      knownAliasLikeTypeNames,
    ) || "type";
    addToken({
      line: token.line,
      startCol: token.startCol,
      length: token.length,
      tokenType,
      tokenModifiers: attachBranchModifier(token.line, []),
      precedence: PRECEDENCE.member,
    });
    if (token.typePositionCandidate || token.hint === "type") {
      session.markTokenFinalized(token);
    }
  }
}

function applyBindingClassificationTokens(params: BindingStageParams): void {
  const { session, candidateTokens, addToken, attachBranchModifier } = params;

  for (const token of candidateTokens) {
    if (session.isTokenFinalized(token)) continue;
    if (token.callLike) {
      const callResolution = session.resolveCall(token);
      if (callResolution?.best && callResolution.call.name === token.name) {
        addToken({
          line: token.line,
          startCol: token.startCol,
          length: token.length,
          tokenType: "function",
          tokenModifiers: attachBranchModifier(token.line, []),
          precedence: PRECEDENCE.call,
        });
        session.markTokenFinalized(token);
        continue;
      }

      if (session.hasCallableDefinition(token)) {
        addToken({
          line: token.line,
          startCol: token.startCol,
          length: token.length,
          tokenType: "function",
          tokenModifiers: attachBranchModifier(token.line, []),
          precedence: PRECEDENCE.call,
        });
        session.markTokenFinalized(token);
      }
      // Promotion-only rule for call-like identifiers:
      // if call resolution fails, do not downgrade to variable/type via binding fallback.
      continue;
    }

    const tokenType = classifyBindingFallbackToken(session.getBindingDeclKind(token));
    if (!tokenType) continue;
    addToken({
      line: token.line,
      startCol: token.startCol,
      length: token.length,
      tokenType,
      tokenModifiers: attachBranchModifier(token.line, []),
      precedence: tokenType === "function" ? PRECEDENCE.call : PRECEDENCE.read,
    });
    session.markTokenFinalized(token);
  }
}

function collectExpensiveClassificationCandidates(params: {
  scannedTokens: ScannedToken[];
  knownTypeNames: ReadonlySet<string>;
  session: SemanticTokenClassificationSession;
}): ExpensiveClassificationCandidateGroups {
  const { scannedTokens, knownTypeNames, session } = params;
  const resolvedTypeCandidates: ScannedToken[] = [];
  const bindingCandidates: ScannedToken[] = [];

  for (const token of scannedTokens) {
    if (session.isTokenFinalized(token)) continue;
    if (token.memberAccessCandidate) {
      bindingCandidates.push(token);
      continue;
    }
    if (token.callLike) {
      bindingCandidates.push(token);
      continue;
    }

    let contextKind: string | null = null;
    if (
      !token.typePositionCandidate
      && token.hint !== "type"
      && !knownTypeNames.has(token.lowered)
    ) {
      contextKind = session.getFacts(token).context.kind;
    }

    if (shouldAttemptResolvedTypeClassification({
      typePositionCandidate: token.typePositionCandidate,
      contextKind,
      hint: token.hint,
      lowered: token.lowered,
      knownTypeNames,
    })) {
      resolvedTypeCandidates.push(token);
      continue;
    }

    bindingCandidates.push(token);
  }

  return { resolvedTypeCandidates, bindingCandidates };
}

function collectFactsPrimeCandidates(params: ExpensiveClassificationCandidateGroups): ScannedToken[] {
  const seen = new Set<string>();
  const out: ScannedToken[] = [];
  const push = (token: ScannedToken) => {
    const key = `${token.line}:${token.startCol}:${token.name}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push(token);
  };
  for (const token of params.resolvedTypeCandidates) {
    push(token);
  }
  for (const token of params.bindingCandidates) {
    if (!token.callLike && !token.memberAccessCandidate) continue;
    push(token);
  }
  return out;
}

export async function resolveSemanticTokens(
  store: IndexStore,
  fileId: string,
  control?: RequestControl,
): Promise<ViewerV2SemanticTokens> {
  const requestStartedAt = performance.now();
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
  const session = createSemanticTokenClassificationSession(engine);
  const doc = engine.doc;
  const { mergedSemanticContext } = engine.requestContext;
  const lexicalSet = store.getLexicalSet();
  const knownTypeNames = mergedSemanticContext.typeBuckets.allNames;
  const knownStructTypeNames = mergedSemanticContext.typeBuckets.structNames;
  const knownAliasLikeTypeNames = mergedSemanticContext.typeBuckets.aliasOrCbufferNames;
  const knownMacroNames = mergedSemanticContext.macroNames;
  const lexicalContextCache = new Map<string, ReturnType<typeof getLexicalContextAtPosition>>();
  const accumulator = new WeightedTokenAccumulator();
  const localOrReachableSymbolById = new Map<string, ViewerV2Symbol>();
  const projectSymbolByIdCache = new Map<string, ViewerV2Symbol | null>();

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
  for (const symbol of doc.symbols) {
    localOrReachableSymbolById.set(symbol.symbolId, symbol);
  }
  for (const openDoc of engine.requestContext.openIncludeDocuments) {
    for (const symbol of openDoc.symbols) {
      localOrReachableSymbolById.set(symbol.symbolId, symbol);
    }
  }
  for (const [symbolId, symbol] of engine.requestContext.analysisOverlay.overlaySymbolsById) {
    localOrReachableSymbolById.set(symbolId, symbol);
  }
  const resolveSymbolById = (symbolId: string | null): ViewerV2Symbol | null => {
    if (!symbolId) return null;
    const local = localOrReachableSymbolById.get(symbolId);
    if (local) return local;
    if (projectSymbolByIdCache.has(symbolId)) {
      return projectSymbolByIdCache.get(symbolId) || null;
    }
    const resolved = store.getProjectSymbolById(symbolId) || null;
    projectSymbolByIdCache.set(symbolId, resolved);
    return resolved;
  };
  const { scannedTokens, preprocessorTokens } = scanDocumentTokens({
    doc,
    lexicalSet,
    isMaskedByLexicalContext,
  });
  traceRuntime("ls-worker", "semantic-token-phase", {
    fileId,
    degradedMode: doc.degradedMode,
    phase: "scan-ready",
    scannedTokenCount: scannedTokens.length,
    preprocessorTokenCount: preprocessorTokens.length,
    elapsedMs: Number((performance.now() - requestStartedAt).toFixed(2)),
  });
  await control?.yieldCheckpoint("semantic-tokens:semantic-scan-ready");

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
      resolveSymbolById,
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
    session,
    addToken,
    attachBranchModifier,
  });
  traceRuntime("ls-worker", "semantic-token-phase", {
    fileId,
    degradedMode: doc.degradedMode,
    phase: "cheap-classification-ready",
    tokenCount: accumulator.size(),
    elapsedMs: Number((performance.now() - requestStartedAt).toFixed(2)),
  });
  await control?.yieldCheckpoint("semantic-tokens:cheap-classification-ready");
  const expensiveCandidates = collectExpensiveClassificationCandidates({
    scannedTokens,
    knownTypeNames,
    session,
  });
  const factsPrimeCandidates = collectFactsPrimeCandidates(expensiveCandidates);
  session.primeFacts(factsPrimeCandidates);
  traceRuntime("ls-worker", "semantic-token-phase", {
    fileId,
    degradedMode: doc.degradedMode,
    phase: "expensive-facts-ready",
    resolvedTypeCandidateCount: expensiveCandidates.resolvedTypeCandidates.length,
    bindingCandidateCount: expensiveCandidates.bindingCandidates.length,
    primedFactsCount: factsPrimeCandidates.length,
    elapsedMs: Number((performance.now() - requestStartedAt).toFixed(2)),
  });
  await control?.yieldCheckpoint("semantic-tokens:semantic-expensive-facts-ready");
  applyResolvedTypeTokens({
    session,
    candidateTokens: expensiveCandidates.resolvedTypeCandidates,
    addToken,
    attachBranchModifier,
  });
  traceRuntime("ls-worker", "semantic-token-phase", {
    fileId,
    degradedMode: doc.degradedMode,
    phase: "expensive-type-ready",
    tokenCount: accumulator.size(),
    elapsedMs: Number((performance.now() - requestStartedAt).toFixed(2)),
  });
  await control?.yieldCheckpoint("semantic-tokens:semantic-expensive-type-ready");
  applyBindingClassificationTokens({
    session,
    candidateTokens: expensiveCandidates.bindingCandidates,
    addToken,
    attachBranchModifier,
  });
  traceRuntime("ls-worker", "semantic-token-phase", {
    fileId,
    degradedMode: doc.degradedMode,
    phase: "expensive-binding-ready",
    tokenCount: accumulator.size(),
    elapsedMs: Number((performance.now() - requestStartedAt).toFixed(2)),
  });
  await control?.yieldCheckpoint("semantic-tokens:semantic-expensive-binding-ready");
  traceRuntime("ls-worker", "semantic-token-phase", {
    fileId,
    degradedMode: doc.degradedMode,
    phase: "expensive-classification-ready",
    tokenCount: accumulator.size(),
    elapsedMs: Number((performance.now() - requestStartedAt).toFixed(2)),
  });
  await control?.yieldCheckpoint("semantic-tokens:semantic-expensive-classification-ready");
  control?.throwIfCanceled("semantic-tokens:finalize");
  const tokens = accumulator.toSortedTokens();
  traceRuntime("ls-worker", "semantic-token-phase", {
    fileId,
    degradedMode: doc.degradedMode,
    phase: "finalize-ready",
    tokenCount: tokens.length,
    elapsedMs: Number((performance.now() - requestStartedAt).toFixed(2)),
  });
  await control?.yieldCheckpoint("semantic-tokens:finalize-ready");

  return {
    tokenTypes: [...TOKEN_TYPES],
    tokenModifiers: [...TOKEN_MODIFIERS],
    tokens,
  };
}
