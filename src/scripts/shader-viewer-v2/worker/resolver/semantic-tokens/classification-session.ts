import type { ViewerV2Symbol } from "../../../types";
import type { QueryEngine, QueryEngineCallResolution } from "../../semantic/query-engine";
import { resolveIdentifierBinding } from "../type-resolver";
import type { ScannedToken } from "./model";

type TokenIdentity = Pick<ScannedToken, "line" | "startCol" | "length" | "name">;
type TokenPosition = Pick<ScannedToken, "line" | "startCol">;
type TokenWithFacts = Pick<ScannedToken, "line" | "startCol" | "length" | "name" | "endCol" | "memberAccessCandidate">;

function tokenIdentity(token: TokenIdentity): string {
  return `${token.line}:${token.startCol}:${token.length}:${token.name}`;
}

function tokenPositionKey(token: TokenPosition): string {
  return `${token.line}:${token.startCol}`;
}

function factsContextFamilyKey(
  facts: ReturnType<QueryEngine["resolveIdentifierQueryFacts"]>,
): string {
  return [
    facts.context.kind,
    facts.memberExpression || "",
    facts.includeTargetFileId || "",
  ].join("::");
}

function factsResolvedName(
  token: Pick<ScannedToken, "name">,
  facts: ReturnType<QueryEngine["resolveIdentifierQueryFacts"]>,
): string {
  return facts.resolvedName || token.name;
}

function factsIdentifierKey(
  token: Pick<ScannedToken, "line" | "name">,
  facts: ReturnType<QueryEngine["resolveIdentifierQueryFacts"]>,
): string {
  return `${token.line}:${factsResolvedName(token, facts)}:${factsContextFamilyKey(facts)}`;
}

function factsPrimaryTargetKey(
  token: Pick<ScannedToken, "line" | "name">,
  facts: ReturnType<QueryEngine["resolveIdentifierQueryFacts"]>,
): string {
  return factsIdentifierKey(token, facts);
}

function factsBindingKey(
  token: Pick<ScannedToken, "line" | "name">,
): string {
  return `${token.line}:${token.name}`;
}

function factsCallKey(
  token: Pick<ScannedToken, "line" | "endCol" | "name">,
  facts: ReturnType<QueryEngine["resolveIdentifierQueryFacts"]>,
): string {
  return `${token.line}:${factsResolvedName(token, facts)}:${token.endCol}:${factsContextFamilyKey(facts)}`;
}

export type SemanticTokenClassificationSession = ReturnType<typeof createSemanticTokenClassificationSession>;

export function createSemanticTokenClassificationSession(engine: QueryEngine) {
  const factsByTokenPositionKey = new Map<string, ReturnType<QueryEngine["resolveIdentifierQueryFacts"]>>();
  const primaryTargetByFactsKey = new Map<string, ViewerV2Symbol | null>();
  const identifierCandidatesByFactsKey = new Map<string, ViewerV2Symbol[]>();
  const bindingDeclKindByFactsKey = new Map<string, string | null>();
  const callResolutionByFactsKey = new Map<string, QueryEngineCallResolution | null>();
  const callableDefinitionByFactsKey = new Map<string, boolean>();
  const finalizedTokenKeys = new Set<string>();
  const { identifierResolverContext } = engine.requestContext;

  function getFacts(token: TokenPosition & Pick<ScannedToken, "name">) {
    const cacheKey = tokenPositionKey(token);
    if (!factsByTokenPositionKey.has(cacheKey)) {
      factsByTokenPositionKey.set(
        cacheKey,
        engine.resolveIdentifierQueryFacts(
          { line: token.line, col: token.startCol + 1 },
          token.name,
        ),
      );
    }
    return factsByTokenPositionKey.get(cacheKey)!;
  }

  return {
    primeFacts(tokens: Array<TokenPosition & Pick<ScannedToken, "name">>): void {
      for (const token of tokens) {
        getFacts(token);
      }
    },
    getFacts,
    isTokenFinalized(token: TokenIdentity): boolean {
      return finalizedTokenKeys.has(tokenIdentity(token));
    },
    markTokenFinalized(token: TokenIdentity): void {
      finalizedTokenKeys.add(tokenIdentity(token));
    },
    getContext(token: TokenPosition & Pick<ScannedToken, "name">) {
      return getFacts(token).context;
    },
    getWordInfo(token: TokenPosition & Pick<ScannedToken, "name">) {
      return getFacts(token).wordInfo;
    },
    getPrimaryTarget(token: TokenWithFacts): ViewerV2Symbol | null {
      const facts = getFacts(token);
      const cacheKey = factsPrimaryTargetKey(token, facts);
      if (!primaryTargetByFactsKey.has(cacheKey)) {
        const resolved = facts.getPrimaryTarget();
        primaryTargetByFactsKey.set(cacheKey, resolved.kind === "symbol" ? resolved.symbol : null);
      }
      return primaryTargetByFactsKey.get(cacheKey) || null;
    },
    getIdentifierCandidates(token: TokenWithFacts): ViewerV2Symbol[] {
      const facts = getFacts(token);
      const cacheKey = factsIdentifierKey(token, facts);
      if (!identifierCandidatesByFactsKey.has(cacheKey)) {
        identifierCandidatesByFactsKey.set(cacheKey, facts.getIdentifierCandidates());
      }
      return identifierCandidatesByFactsKey.get(cacheKey) || [];
    },
    resolveCall(token: TokenWithFacts): QueryEngineCallResolution | null {
      const facts = getFacts(token);
      const cacheKey = factsCallKey(token, facts);
      if (!callResolutionByFactsKey.has(cacheKey)) {
        callResolutionByFactsKey.set(cacheKey, facts.getCallResolution());
      }
      return callResolutionByFactsKey.get(cacheKey) || null;
    },
    hasCallableDefinition(token: TokenWithFacts): boolean {
      const cacheKey = `${token.line}:${token.name}:${token.memberAccessCandidate ? "member" : "plain"}`;
      if (!callableDefinitionByFactsKey.has(cacheKey)) {
        const callableDefinitions = token.memberAccessCandidate
          ? this.getIdentifierCandidates(token)
          : engine.resolveVisibleIdentifierCandidatesAtLine(token.line, token.name);
        callableDefinitionByFactsKey.set(
          cacheKey,
          callableDefinitions.some((candidate) => (
            (candidate.kind === "function" || candidate.kind === "intrinsic")
            && candidate.name === token.name
          )),
        );
      }
      return callableDefinitionByFactsKey.get(cacheKey) === true;
    },
    getBindingDeclKind(token: TokenPosition & Pick<ScannedToken, "name">): string | null {
      const cacheKey = factsBindingKey(token);
      if (!bindingDeclKindByFactsKey.has(cacheKey)) {
        const binding = engine.resolveBindingAtLine(token.line, token.name)
          || resolveIdentifierBinding(
            engine.requestContext,
            token.name,
            token.line,
            identifierResolverContext,
          ).binding;
        bindingDeclKindByFactsKey.set(cacheKey, binding?.declKind || null);
      }
      return bindingDeclKindByFactsKey.get(cacheKey) || null;
    },
  };
}
