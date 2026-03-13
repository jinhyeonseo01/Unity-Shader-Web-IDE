import type { ViewerV2Symbol } from "../../../types";
import { getWordAtPosition } from "../../providers/shared";
import { routeQueryContext, type QueryContext } from "../../router/context-router";
import type { QueryEngine, QueryEngineCallResolution } from "../../semantic/query-engine";
import { resolveIdentifierBinding } from "../type-resolver";
import type { ScannedToken } from "./model";

function tokenIdentity(token: Pick<ScannedToken, "line" | "startCol" | "length" | "name">): string {
  return `${token.line}:${token.startCol}:${token.length}:${token.name}`;
}

function tokenPositionKey(token: Pick<ScannedToken, "line" | "startCol">): string {
  return `${token.line}:${token.startCol}`;
}

function tokenLineNameKey(token: Pick<ScannedToken, "line" | "name">): string {
  return `${token.line}:${token.name}`;
}

function tokenCallKey(token: Pick<ScannedToken, "line" | "endCol">): string {
  return `${token.line}:${token.endCol}`;
}

export type SemanticTokenClassificationSession = ReturnType<typeof createSemanticTokenClassificationSession>;

export function createSemanticTokenClassificationSession(engine: QueryEngine) {
  const contextByTokenKey = new Map<string, QueryContext>();
  const wordInfoByTokenKey = new Map<string, ReturnType<typeof getWordAtPosition>>();
  const primaryTargetByTokenKey = new Map<string, ViewerV2Symbol | null>();
  const identifierCandidatesByTokenKey = new Map<string, ViewerV2Symbol[]>();
  const bindingDeclKindByLineNameKey = new Map<string, string | null>();
  const callResolutionByTokenKey = new Map<string, QueryEngineCallResolution | null>();
  const callableDefinitionByTokenKey = new Map<string, boolean>();
  const finalizedTokenKeys = new Set<string>();
  const { identifierResolverContext } = engine.requestContext;

  function getWordInfo(token: Pick<ScannedToken, "line" | "startCol" | "name">) {
    const cacheKey = tokenPositionKey(token);
    if (!wordInfoByTokenKey.has(cacheKey)) {
      wordInfoByTokenKey.set(
        cacheKey,
        getWordAtPosition(engine.doc, token.line, token.startCol + 1),
      );
    }
    return wordInfoByTokenKey.get(cacheKey) || null;
  }

  function resolveTokenName(token: Pick<ScannedToken, "line" | "startCol" | "name">): string {
    return getWordInfo(token)?.word || token.name;
  }

  return {
    isTokenFinalized(token: Pick<ScannedToken, "line" | "startCol" | "length" | "name">): boolean {
      return finalizedTokenKeys.has(tokenIdentity(token));
    },
    markTokenFinalized(token: Pick<ScannedToken, "line" | "startCol" | "length" | "name">): void {
      finalizedTokenKeys.add(tokenIdentity(token));
    },
    getContext(token: Pick<ScannedToken, "line" | "startCol">): QueryContext {
      const cacheKey = tokenPositionKey(token);
      const cached = contextByTokenKey.get(cacheKey);
      if (cached) {
        return cached;
      }
      const context = routeQueryContext(engine.doc, {
        line: token.line,
        col: token.startCol + 1,
      });
      contextByTokenKey.set(cacheKey, context);
      return context;
    },
    getWordInfo,
    getPrimaryTarget(token: Pick<ScannedToken, "line" | "startCol" | "length" | "name">): ViewerV2Symbol | null {
      const cacheKey = tokenIdentity(token);
      if (!primaryTargetByTokenKey.has(cacheKey)) {
        const resolved = engine.resolvePrimaryTargetAtPosition(
          { line: token.line, col: token.startCol + 1 },
          resolveTokenName(token),
        );
        primaryTargetByTokenKey.set(cacheKey, resolved.kind === "symbol" ? resolved.symbol : null);
      }
      return primaryTargetByTokenKey.get(cacheKey) || null;
    },
    getIdentifierCandidates(token: Pick<ScannedToken, "line" | "startCol" | "length" | "name">): ViewerV2Symbol[] {
      const cacheKey = tokenIdentity(token);
      if (!identifierCandidatesByTokenKey.has(cacheKey)) {
        identifierCandidatesByTokenKey.set(
          cacheKey,
          engine.resolveIdentifierCandidates(
            { line: token.line, col: token.startCol + 1 },
            resolveTokenName(token),
          ),
        );
      }
      return identifierCandidatesByTokenKey.get(cacheKey) || [];
    },
    resolveCall(token: Pick<ScannedToken, "line" | "endCol">): QueryEngineCallResolution | null {
      const cacheKey = tokenCallKey(token);
      if (!callResolutionByTokenKey.has(cacheKey)) {
        callResolutionByTokenKey.set(
          cacheKey,
          engine.resolveCall({ line: token.line, col: token.endCol + 1 }),
        );
      }
      return callResolutionByTokenKey.get(cacheKey) || null;
    },
    hasCallableDefinition(token: Pick<ScannedToken, "line" | "startCol" | "length" | "name">): boolean {
      const cacheKey = tokenIdentity(token);
      if (!callableDefinitionByTokenKey.has(cacheKey)) {
        const resolvedName = resolveTokenName(token);
        const callableDefinitions = this.getIdentifierCandidates(token);
        callableDefinitionByTokenKey.set(
          cacheKey,
          callableDefinitions.some((candidate) => (
            (candidate.kind === "function" || candidate.kind === "intrinsic")
            && candidate.name === resolvedName
          )),
        );
      }
      return callableDefinitionByTokenKey.get(cacheKey) === true;
    },
    getBindingDeclKind(token: Pick<ScannedToken, "line" | "name">): string | null {
      const cacheKey = tokenLineNameKey(token);
      if (!bindingDeclKindByLineNameKey.has(cacheKey)) {
        const binding = resolveIdentifierBinding(
          engine.requestContext,
          token.name,
          token.line,
          identifierResolverContext,
        ).binding;
        bindingDeclKindByLineNameKey.set(cacheKey, binding?.declKind || null);
      }
      return bindingDeclKindByLineNameKey.get(cacheKey) || null;
    },
  };
}
