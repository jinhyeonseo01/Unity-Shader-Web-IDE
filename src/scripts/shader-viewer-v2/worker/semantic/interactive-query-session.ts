import type { ViewerV2AnalysisContextOverlay, ViewerV2Location, ViewerV2Symbol } from "../../types";
import { traceRuntime } from "../../runtime-trace";
import { getWordAtPosition, lineIncludesCursor, locationFromSymbol } from "../providers/shared";
import { routeQueryContext } from "../router/context-router";
import type { QueryContextKind } from "../router/context-router";
import { inferCallArgumentsAtPosition, sortOverloads } from "./overload-resolver";
import { IndexStore } from "../index-store";
import { collectStructFieldSymbols, resolveIdentifierBinding, resolveMemberChain } from "../resolver/type-resolver";
import type { DocumentIndex } from "../types";
import { normalizeIncludeLiteral, resolveIncludeTargetFromLookup } from "../include-graph-utils";
import {
  getBridgeFileDistance,
  getSymbolVisibilityBucket,
  isBuiltinSymbol,
  isSymbolSafeUnderBridgeAmbiguity,
  isSymbolActive,
  isSymbolVisibleInRequestContext,
  summarizeSymbolVisibilityProvenance,
} from "./symbol-visibility";
import type { RequestControl } from "../request-control";
import {
  createIntelliSenseRequestContext,
  getRequestScopeChain,
  type IntelliSenseRequestContext,
} from "./request-context";

export type QueryEngineCallContext = {
  name: string;
  argIndex: number;
  argCount: number;
  lineText: string;
};

export type QueryEngineCallResolution = {
  call: QueryEngineCallContext;
  argTypes: Array<string | null> | null;
  candidates: ViewerV2Symbol[];
  ranked: ViewerV2Symbol[];
  best: ViewerV2Symbol | null;
};

export type QueryEnginePrimaryTarget =
  | {
    kind: "none";
    symbol: null;
    candidates: ViewerV2Symbol[];
    includeTargetFileId: null;
    usedCallResolution: boolean;
  }
  | {
    kind: "include-target";
    symbol: null;
    candidates: ViewerV2Symbol[];
    includeTargetFileId: string;
    usedCallResolution: boolean;
  }
  | {
    kind: "symbol";
    symbol: ViewerV2Symbol;
    candidates: ViewerV2Symbol[];
    includeTargetFileId: null;
    usedCallResolution: boolean;
  };

export type InteractiveQuerySafetyMode = "default" | "safe-under-bridge-ambiguity";

export type InteractiveIdentifierQueryFacts = {
  context: ReturnType<typeof routeQueryContext>;
  wordInfo: { word: string; startCol: number; endCol: number } | null;
  resolvedName: string | null;
  includeTargetFileId: string | null;
  memberExpression: string | null;
  getMemberCandidates(): ViewerV2Symbol[];
  getIdentifierCandidates(): ViewerV2Symbol[];
  getCallResolution(): QueryEngineCallResolution | null;
  getPrimaryTarget(): QueryEnginePrimaryTarget;
};

export type InteractiveQuerySession = {
  readonly store: IndexStore;
  readonly fileId: string;
  readonly doc: DocumentIndex;
  readonly includeTargets: Set<string>;
  readonly requestContext: IntelliSenseRequestContext;
  readonly querySafetyMode: InteractiveQuerySafetyMode;
  getWord(position: { line: number; col: number }): { word: string; startCol: number; endCol: number } | null;
  getContext(position: { line: number; col: number }): ReturnType<typeof routeQueryContext>;
  resolveIncludeTarget(position: { line: number; col: number }, literal?: string): string | null;
  resolvePrimaryTargetAtPosition(
    position: { line: number; col: number },
    explicitName?: string,
  ): QueryEnginePrimaryTarget;
  resolveCallAtIdentifier(
    position: { line: number; col: number },
    explicitName?: string,
  ): QueryEngineCallResolution | null;
  resolveIdentifierCandidates(position: { line: number; col: number }, explicitName?: string): ViewerV2Symbol[];
  resolveBindingAtLine(line: number, name: string): ReturnType<typeof resolveIdentifierBinding>["binding"];
  resolveVisibleIdentifierCandidatesAtLine(line: number, name: string): ViewerV2Symbol[];
  resolveIdentifierQueryFacts(
    position: { line: number; col: number },
    explicitName?: string,
  ): InteractiveIdentifierQueryFacts;
  resolveCall(position: { line: number; col: number }): QueryEngineCallResolution | null;
  resolveMemberCandidates(position: { line: number; col: number }, memberExpression: string, memberName: string): ViewerV2Symbol[];
  rankOverloads(
    candidates: ViewerV2Symbol[],
    position: { line: number; col: number },
    argCount: number | null,
    argTypes?: Array<string | null> | null,
  ): ViewerV2Symbol[];
  toLocations(symbols: ViewerV2Symbol[], position: { line: number; col: number }): ViewerV2Location[];
  lineBranchState(line: number): "active" | "inactive" | "unknown";
  summarizeVisibilityProvenance(symbols: ViewerV2Symbol[]): ReturnType<typeof summarizeSymbolVisibilityProvenance>;
};

function isCallableSymbol(symbol: ViewerV2Symbol): boolean {
  return symbol.kind === "function" || symbol.kind === "intrinsic";
}

function isTypeLikeSymbol(symbol: ViewerV2Symbol): boolean {
  return symbol.kind === "struct" || symbol.kind === "type-alias" || symbol.kind === "cbuffer";
}

function isBuiltinIntrinsicSymbol(symbol: ViewerV2Symbol): boolean {
  return symbol.kind === "intrinsic" && isBuiltinSymbol(symbol);
}

function filterPrimaryTargetCandidates(
  symbols: ViewerV2Symbol[],
  contextKind: QueryContextKind,
): ViewerV2Symbol[] {
  if (symbols.length === 0) return symbols;
  if (contextKind === "TypePos") {
    const typeSymbols = symbols.filter(isTypeLikeSymbol);
    return typeSymbols.length > 0 ? typeSymbols : symbols;
  }
  if (contextKind === "MemberAccess") {
    const fieldSymbols = symbols.filter((symbol) => symbol.kind === "field");
    return fieldSymbols.length > 0 ? fieldSymbols : symbols;
  }
  if (contextKind === "Directive") {
    const directiveSymbols = symbols.filter(
      (symbol) => symbol.kind === "macro" || symbol.kind === "pragma" || symbol.kind === "include",
    );
    return directiveSymbols.length > 0 ? directiveSymbols : symbols;
  }
  if (contextKind === "ValuePos") {
    const valueFirst = symbols.filter((symbol) => !isTypeLikeSymbol(symbol));
    return valueFirst.length > 0 ? valueFirst : symbols;
  }
  return symbols;
}

function sortPrimaryTargetCandidates(
  symbols: ViewerV2Symbol[],
  context: IntelliSenseRequestContext,
  currentLine: number,
): ViewerV2Symbol[] {
  const rank = (symbol: ViewerV2Symbol): [number, number, number, number, number, number, string] => {
    const callablePenalty = isCallableSymbol(symbol) ? 0 : 1;
    const intrinsicPenalty = isBuiltinIntrinsicSymbol(symbol) ? 2 : (symbol.kind === "intrinsic" ? 1 : 0);
    const signaturePenalty = /\.\.\./.test(String(symbol.signature || "")) ? 1 : 0;
    const localityPenalty = getSymbolVisibilityBucket(symbol, context);
    const bridgeDistance = getBridgeFileDistance(context, symbol.fileId) ?? Number.MAX_SAFE_INTEGER;
    const lineDistance = Math.abs((symbol.range?.start?.line || 1) - currentLine);
    return [
      callablePenalty,
      intrinsicPenalty,
      signaturePenalty,
      localityPenalty,
      bridgeDistance,
      lineDistance,
      symbol.symbolId,
    ];
  };
  return [...symbols].sort((a, b) => {
    const ar = rank(a);
    const br = rank(b);
    if (ar[0] !== br[0]) return ar[0] - br[0];
    if (ar[1] !== br[1]) return ar[1] - br[1];
    if (ar[2] !== br[2]) return ar[2] - br[2];
    if (ar[3] !== br[3]) return ar[3] - br[3];
    if (ar[4] !== br[4]) return ar[4] - br[4];
    if (ar[5] !== br[5]) return ar[5] - br[5];
    return ar[6].localeCompare(br[6]);
  });
}

function rangeCoversWord(
  symbol: ViewerV2Symbol,
  line: number,
  startCol: number,
  endColExclusive: number,
): boolean {
  if (!lineIncludesCursor(symbol.range, line, startCol)) return false;
  return lineIncludesCursor(symbol.range, line, Math.max(startCol, endColExclusive - 1));
}

function sortDirectDeclarationCandidates(
  symbols: ViewerV2Symbol[],
  position: { line: number; col: number },
  wordInfo: { word: string; startCol: number; endCol: number },
): ViewerV2Symbol[] {
  const spanMetric = (symbol: ViewerV2Symbol): [number, number, number, string] => {
    const lineSpan = Math.max(0, symbol.range.end.line - symbol.range.start.line);
    const startOffset = Math.abs(symbol.range.start.line - position.line) * 10_000
      + Math.abs(symbol.range.start.col - wordInfo.startCol);
    const endOffset = Math.abs(symbol.range.end.line - position.line) * 10_000
      + Math.abs(symbol.range.end.col - wordInfo.endCol);
    return [
      startOffset,
      endOffset,
      lineSpan * 10_000 + Math.max(0, symbol.range.end.col - symbol.range.start.col),
      symbol.symbolId,
    ];
  };
  return [...symbols].sort((left, right) => {
    const a = spanMetric(left);
    const b = spanMetric(right);
    if (a[0] !== b[0]) return a[0] - b[0];
    if (a[1] !== b[1]) return a[1] - b[1];
    if (a[2] !== b[2]) return a[2] - b[2];
    return a[3].localeCompare(b[3]);
  });
}

function includeLocationAtCursor(
  line: string,
  col: number,
): { literal: string } | null {
  const match = /^\s*#\s*include(?:_with_pragmas)?\s+(?:"([^"]*)"|<([^>]*)>)/.exec(line);
  if (!match) return null;
  const isQuoted = typeof match[1] === "string";
  const literal = String(isQuoted ? match[1] : (match[2] || "")).trim();
  const openChar = isQuoted ? "\"" : "<";
  const closeChar = isQuoted ? "\"" : ">";
  const openIndex = line.indexOf(openChar, match.index);
  const closeIndex = line.indexOf(closeChar, openIndex + 1);
  if (openIndex < 0 || closeIndex < 0 || closeIndex < openIndex) return null;
  const start = openIndex + 1;
  const end = closeIndex + 1;
  if (col < start || col > end) return null;
  return { literal: literal.trim().replace(/\\/g, "/") };
}

function normalizePathLike(value: string): string {
  return String(value || "").trim().replace(/\\/g, "/");
}

function pathBaseName(path: string): string {
  const normalized = normalizePathLike(path);
  if (!normalized) return "";
  const chunks = normalized.split("/");
  return String(chunks[chunks.length - 1] || "").trim();
}

function joinAndNormalizeRelativePath(basePath: string, relativePath: string): string {
  const combined = normalizePathLike(`${basePath}/${relativePath}`);
  if (!combined) return "";
  const rawSegments = combined.split("/");
  const out: string[] = [];
  for (const segmentRaw of rawSegments) {
    const segment = String(segmentRaw || "").trim();
    if (!segment || segment === ".") continue;
    if (segment === "..") {
      if (out.length > 0 && out[out.length - 1] !== "..") {
        out.pop();
      }
      continue;
    }
    out.push(segment);
  }
  return out.join("/");
}

function resolveRelativeIncludeCandidate(sourceFileId: string, literal: string): string | null {
  const normalizedLiteral = normalizeIncludeLiteral(literal);
  if (!normalizedLiteral) return null;
  if (/^[A-Za-z][A-Za-z0-9+.-]*:/.test(normalizedLiteral)) return null;
  if (normalizedLiteral.startsWith("<")) return null;
  const isVirtual = sourceFileId.startsWith("virtual:");
  const sourcePath = isVirtual ? sourceFileId.slice("virtual:".length) : sourceFileId;
  const normalizedSourcePath = normalizePathLike(sourcePath);
  const slash = normalizedSourcePath.lastIndexOf("/");
  if (slash <= 0) return null;
  const parent = normalizedSourcePath.slice(0, slash);
  const joined = joinAndNormalizeRelativePath(parent, normalizedLiteral);
  if (!joined) return null;
  return isVirtual ? `virtual:${joined}` : joined;
}

function scoreIncludeCandidate(candidateFileId: string, literal: string, sourceFileId: string): number {
  const candidate = normalizePathLike(candidateFileId);
  const normalizedLiteral = normalizePathLike(literal);
  const source = normalizePathLike(sourceFileId);
  const literalBase = pathBaseName(normalizedLiteral);
  const candidateBase = pathBaseName(candidate);
  const sourceRoot = String(source.split("/")[0] || "");
  const candidateRoot = String(candidate.split("/")[0] || "");
  let score = 0;
  if (candidate === normalizedLiteral) score += 420;
  else if (normalizedLiteral && candidate.endsWith(`/${normalizedLiteral}`)) score += 300;
  else if (candidate && normalizedLiteral.endsWith(`/${candidate}`)) score += 240;
  if (literalBase && candidateBase && literalBase === candidateBase) score += 120;
  if (sourceRoot && candidateRoot && sourceRoot === candidateRoot) score += 32;
  if (candidate.includes("/ShaderLibrary/")) score += 10;
  return score;
}

function dedupeBySignature(symbols: ViewerV2Symbol[]): ViewerV2Symbol[] {
  const out: ViewerV2Symbol[] = [];
  const seen = new Set<string>();
  for (const symbol of symbols) {
    if (symbol.kind !== "function" && symbol.kind !== "intrinsic") continue;
    const key = `${symbol.name}::${String(symbol.signature || "").trim()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(symbol);
  }
  return out;
}

function createIncludeTargetSymbol(includeTarget: string): ViewerV2Symbol {
  return {
    symbolId: `sym:include-target:${includeTarget}`,
    symbolKey: `include-target:${includeTarget}`,
    fileId: includeTarget,
    kind: "include",
    name: includeTarget,
    range: {
      start: { line: 1, col: 1 },
      end: { line: 1, col: 2 },
    },
    detail: "include target",
    sourceKind: "generated",
  };
}

function filterSymbolsForSafetyMode(
  symbols: ViewerV2Symbol[],
  requestContext: IntelliSenseRequestContext,
  querySafetyMode: InteractiveQuerySafetyMode,
): ViewerV2Symbol[] {
  if (querySafetyMode !== "safe-under-bridge-ambiguity") {
    return symbols;
  }
  return symbols.filter((symbol) => isSymbolSafeUnderBridgeAmbiguity(symbol, requestContext));
}

function findCallOpenParenCol(lineText: string, fromCol: number): number | null {
  let index = Math.max(0, fromCol - 1);
  while (index < lineText.length) {
    const ch = lineText[index];
    const next = lineText[index + 1] || "";
    if (/\s/.test(ch)) {
      index += 1;
      continue;
    }
    if (ch === "/" && next === "/") return null;
    if (ch === "/" && next === "*") {
      const end = lineText.indexOf("*/", index + 2);
      if (end < 0) return null;
      index = end + 2;
      continue;
    }
    return ch === "(" ? index + 1 : null;
  }
  return null;
}

function findMatchingCloseParenCol(lineText: string, openCol: number): number | null {
  let depth = 0;
  let inString = false;
  let quote = "";
  let escaped = false;
  let inLineComment = false;
  let inBlockComment = false;
  for (let index = Math.max(0, openCol - 1); index < lineText.length; index += 1) {
    const ch = lineText[index];
    const next = lineText[index + 1] || "";
    if (inLineComment) break;
    if (inBlockComment) {
      if (ch === "*" && next === "/") {
        inBlockComment = false;
        index += 1;
      }
      continue;
    }
    if (inString) {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === quote) {
        inString = false;
        quote = "";
      }
      continue;
    }
    if (ch === "/" && next === "/") {
      inLineComment = true;
      continue;
    }
    if (ch === "/" && next === "*") {
      inBlockComment = true;
      index += 1;
      continue;
    }
    if (ch === "\"" || ch === "'") {
      inString = true;
      quote = ch;
      escaped = false;
      continue;
    }
    if (ch === "(") {
      depth += 1;
      continue;
    }
    if (ch === ")") {
      depth = Math.max(0, depth - 1);
      if (depth === 0) return index + 1;
    }
  }
  return null;
}

function collectIdentifierCallProbeCols(
  lineText: string,
  currentCol: number,
  wordEndCol: number,
): number[] {
  const out: number[] = [];
  const push = (value: number | null | undefined) => {
    if (!value || value < 1) return;
    if (!out.includes(value)) out.push(value);
  };
  const openCol = findCallOpenParenCol(lineText, wordEndCol);
  const closeCol = openCol ? findMatchingCloseParenCol(lineText, openCol) : null;
  push(closeCol);
  push(openCol ? openCol + 1 : null);
  push(wordEndCol + 1);
  push(currentCol);
  return out;
}

function resolveWordInfoAtPosition(
  doc: DocumentIndex,
  position: { line: number; col: number },
  explicitName?: string,
): { word: string; startCol: number; endCol: number } | null {
  const actualWord = getWordAtPosition(doc, position.line, position.col);
  if (actualWord && (!explicitName || actualWord.word === explicitName)) {
    return actualWord;
  }
  if (!explicitName) return actualWord;
  return {
    word: explicitName,
    startCol: position.col,
    endCol: position.col + explicitName.length,
  };
}

function buildInteractiveQuerySession(
  store: IndexStore,
  fileId: string,
  requestContext: IntelliSenseRequestContext,
  querySafetyMode: InteractiveQuerySafetyMode,
): InteractiveQuerySession {
  const {
    doc,
    includeTargets,
    analysisOverlay,
    includeLookup,
    identifierResolverContext,
    knownFileIds,
    knownFiles,
  } = requestContext;
  const overlaySymbolsById = analysisOverlay.overlaySymbolsById;
  const overlaySymbolsByName = analysisOverlay.overlaySymbolsByName;
  const bindingByLineAndName = new Map<string, ReturnType<typeof resolveIdentifierBinding>["binding"]>();
  const visibleIdentifierCandidatesByLineAndName = new Map<string, ViewerV2Symbol[]>();

  const identifierLookupKey = (line: number, name: string) => `${line}:${name}`;

  const resolveIncludeTarget = (
    position: { line: number; col: number },
    literal?: string,
  ): string | null => {
    const normalizedLiteral = normalizeIncludeLiteral(literal);
    const lookupTarget = resolveIncludeTargetFromLookup(includeLookup, position, normalizedLiteral);
    if (lookupTarget && knownFileIds.has(lookupTarget)) return lookupTarget;

    const candidates = new Set<string>();
    const push = (candidate: string | null | undefined) => {
      if (!candidate) return;
      if (knownFileIds.has(candidate)) candidates.add(candidate);
    };
    push(normalizedLiteral);
    push(resolveRelativeIncludeCandidate(fileId, normalizedLiteral));

    if (normalizedLiteral) {
      const literalBase = pathBaseName(normalizedLiteral);
      for (const known of knownFiles) {
        const normalizedKnown = normalizePathLike(known);
        if (!normalizedKnown) continue;
        const matches =
          normalizedKnown === normalizedLiteral
          || normalizedKnown.endsWith(`/${normalizedLiteral}`)
          || normalizedLiteral.endsWith(`/${normalizedKnown}`)
          || (!!literalBase && pathBaseName(normalizedKnown) === literalBase);
        if (!matches) continue;
        candidates.add(known);
      }
    }
    if (candidates.size === 0) return null;
    return [...candidates].sort((a, b) => {
      const scoreDiff = scoreIncludeCandidate(b, normalizedLiteral, fileId)
        - scoreIncludeCandidate(a, normalizedLiteral, fileId);
      if (scoreDiff !== 0) return scoreDiff;
      return a.localeCompare(b);
    })[0] || null;
  };

  const rankOverloads: InteractiveQuerySession["rankOverloads"] = (candidates, position, argCount, argTypes) => {
    return sortOverloads(candidates, {
      currentFileId: fileId,
      currentLine: position.line,
      scopeChain: getRequestScopeChain(requestContext, position.line),
      includeTargets,
    }, argCount, argTypes);
  };

  const resolveCall: InteractiveQuerySession["resolveCall"] = (position) => {
    const context = routeQueryContext(doc, position);
    if (context.kind === "Comment") return null;
    const scopeChain = getRequestScopeChain(requestContext, position.line);
    const resolvedCall = inferCallArgumentsAtPosition({
      doc,
      line: position.line,
      col: position.col,
      symbols: doc.symbols,
      scopeChain,
      context: {
        store,
        doc,
        typeSet: requestContext.knownTypeSet,
      },
    });
    if (!resolvedCall) return null;
    const local = doc.symbols.filter((symbol) => symbol.kind === "function" && symbol.name === resolvedCall.name);
    const overlay = (overlaySymbolsByName.get(resolvedCall.name) || [])
      .filter((symbol) => symbol.kind === "function" || symbol.kind === "intrinsic")
      .filter((symbol) => isSymbolVisibleInRequestContext(symbol, requestContext) && isSymbolActive(symbol));
    const project = store.getProjectSymbolsByName(resolvedCall.name)
      .filter((symbol) => (
        (symbol.kind === "function" || symbol.kind === "intrinsic")
        && isSymbolVisibleInRequestContext(symbol, requestContext)
        && isSymbolActive(symbol)
      ));
    const candidates = dedupeBySignature(filterSymbolsForSafetyMode(
      [...local.filter(isSymbolActive), ...overlay, ...project],
      requestContext,
      querySafetyMode,
    ));
    const ranked = rankOverloads(candidates, position, resolvedCall.argCount, resolvedCall.argTypes);
    return {
      call: {
        ...resolvedCall,
        lineText: context.lineText,
      },
      argTypes: resolvedCall.argTypes,
      candidates,
      ranked,
      best: ranked[0] || null,
    };
  };

  const resolveBindingAtLine: InteractiveQuerySession["resolveBindingAtLine"] = (line, name) => {
    const cacheKey = identifierLookupKey(line, name);
    if (!bindingByLineAndName.has(cacheKey)) {
      bindingByLineAndName.set(
        cacheKey,
        resolveIdentifierBinding(requestContext, name, line, identifierResolverContext).binding,
      );
    }
    return bindingByLineAndName.get(cacheKey) || null;
  };

  const resolveVisibleIdentifierCandidatesAtLine: InteractiveQuerySession["resolveVisibleIdentifierCandidatesAtLine"] = (line, name) => {
    const cacheKey = identifierLookupKey(line, name);
    if (!visibleIdentifierCandidatesByLineAndName.has(cacheKey)) {
      const binding = resolveBindingAtLine(line, name);
      const merged = [
        ...doc.symbols.filter((symbol) => symbol.name === name && isSymbolActive(symbol)),
        ...(overlaySymbolsByName.get(name) || [])
          .filter((symbol) => isSymbolVisibleInRequestContext(symbol, requestContext) && isSymbolActive(symbol)),
        ...store.getProjectSymbolsByName(name)
          .filter((symbol) => isSymbolVisibleInRequestContext(symbol, requestContext) && isSymbolActive(symbol)),
      ];
      const filteredMerged = filterSymbolsForSafetyMode(merged, requestContext, querySafetyMode);
      const out: ViewerV2Symbol[] = [];
      const seen = new Set<string>();
      if (binding?.symbolId) {
        const preferred = doc.symbols.find((item) => item.symbolId === binding.symbolId)
          || overlaySymbolsById.get(binding.symbolId)
          || store.getProjectSymbolById(binding.symbolId)
          || null;
        if (
          preferred
          && (
            querySafetyMode !== "safe-under-bridge-ambiguity"
            || isSymbolSafeUnderBridgeAmbiguity(preferred, requestContext)
          )
        ) {
          seen.add(preferred.symbolId);
          out.push(preferred);
        }
      }
      for (const symbol of filteredMerged) {
        if (seen.has(symbol.symbolId)) continue;
        seen.add(symbol.symbolId);
        out.push(symbol);
      }
      visibleIdentifierCandidatesByLineAndName.set(cacheKey, out);
    }
    return visibleIdentifierCandidatesByLineAndName.get(cacheKey) || [];
  };

  const resolveIdentifierQueryFacts: InteractiveQuerySession["resolveIdentifierQueryFacts"] = (position, explicitName) => {
    const context = routeQueryContext(doc, position);
    const isComment = context.kind === "Comment";
    const includeLiteral = isComment ? null : includeLocationAtCursor(context.lineText, position.col);
    const includeTargetFileId = isComment
      ? null
      : resolveIncludeTarget(position, includeLiteral?.literal || context.includeLiteral);
    const wordInfo = isComment ? null : resolveWordInfoAtPosition(doc, position, explicitName);
    const resolvedName = wordInfo?.word || null;
    const memberExpression = context.kind === "MemberAccess" ? (context.memberExpression || null) : null;

    let memberCandidates: ViewerV2Symbol[] | null = null;
    let identifierCandidates: ViewerV2Symbol[] | null = null;
    let directDeclarationCandidates: ViewerV2Symbol[] | null = null;
    let callResolution: QueryEngineCallResolution | null | undefined;
    let primaryTarget: QueryEnginePrimaryTarget | undefined;

    const getDirectDeclarationCandidates = (): ViewerV2Symbol[] => {
      if (directDeclarationCandidates) return directDeclarationCandidates;
      if (isComment || !resolvedName || !wordInfo) {
        directDeclarationCandidates = [];
        return directDeclarationCandidates;
      }
      const matches = doc.symbols
        .filter((symbol) => (
          symbol.name === resolvedName
          && rangeCoversWord(symbol, position.line, wordInfo.startCol, wordInfo.endCol)
          && isSymbolActive(symbol)
        ));
      directDeclarationCandidates = sortDirectDeclarationCandidates(matches, position, wordInfo);
      return directDeclarationCandidates;
    };

    const getMemberCandidates = (): ViewerV2Symbol[] => {
      if (memberCandidates) return memberCandidates;
      if (!memberExpression) {
        memberCandidates = [];
        return memberCandidates;
      }
      const resolved = resolveMemberChain(requestContext, memberExpression, position.line);
      if (!resolved.ok) {
        memberCandidates = [];
        return memberCandidates;
      }
      const normalizedMemberName = String(resolvedName || "").trim();
      memberCandidates = filterSymbolsForSafetyMode(
        collectStructFieldSymbols(requestContext, resolved.structTypeRefId || resolved.typeRefId || null)
          .filter((symbol) => (
            symbol.branchState !== "inactive"
            && (!normalizedMemberName || symbol.name === normalizedMemberName)
          )),
        requestContext,
        querySafetyMode,
      );
      return memberCandidates;
    };

    const getCallResolution = (): QueryEngineCallResolution | null => {
      if (callResolution !== undefined) return callResolution;
      if (isComment || !resolvedName) {
        callResolution = null;
        return callResolution;
      }
      const probeCols = collectIdentifierCallProbeCols(
        context.lineText,
        position.col,
        wordInfo?.endCol || position.col,
      );
      callResolution = null;
      for (const probeCol of probeCols) {
        const candidate = resolveCall({ line: position.line, col: probeCol });
        if (!candidate || candidate.call.name !== resolvedName) continue;
        callResolution = candidate;
        break;
      }
      return callResolution;
    };

    const getIdentifierCandidates = (): ViewerV2Symbol[] => {
      if (identifierCandidates) return identifierCandidates;
      if (isComment) {
        identifierCandidates = [];
        return identifierCandidates;
      }
      if (includeTargetFileId) {
        identifierCandidates = [createIncludeTargetSymbol(includeTargetFileId)];
        return identifierCandidates;
      }
      if (!resolvedName) {
        identifierCandidates = [];
        return identifierCandidates;
      }
      if (memberExpression) {
        identifierCandidates = getMemberCandidates();
        return identifierCandidates;
      }
      const directDeclaration = getDirectDeclarationCandidates();
      const ordinaryCandidates = resolveVisibleIdentifierCandidatesAtLine(position.line, resolvedName);
      if (directDeclaration.length > 0) {
        const seen = new Set<string>(directDeclaration.map((symbol) => symbol.symbolId));
        identifierCandidates = [
          ...directDeclaration,
          ...ordinaryCandidates.filter((symbol) => !seen.has(symbol.symbolId)),
        ];
        return identifierCandidates;
      }
      const filteredMerged = ordinaryCandidates;
      const callable = filteredMerged.filter((symbol) => symbol.kind === "function" || symbol.kind === "intrinsic");
      if (callable.length > 0) {
        const resolvedCall = getCallResolution();
        if (resolvedCall && resolvedCall.call.name === resolvedName) {
          identifierCandidates = rankOverloads(callable, position, resolvedCall.call.argCount, resolvedCall.argTypes);
          return identifierCandidates;
        }
      }
      identifierCandidates = filteredMerged;
      return identifierCandidates;
    };

    const getPrimaryTarget = (): QueryEnginePrimaryTarget => {
      if (primaryTarget) return primaryTarget;
      if (isComment) {
        primaryTarget = {
          kind: "none",
          symbol: null,
          candidates: [],
          includeTargetFileId: null,
          usedCallResolution: false,
        };
        return primaryTarget;
      }
      if (includeTargetFileId) {
        primaryTarget = {
          kind: "include-target",
          symbol: null,
          candidates: [],
          includeTargetFileId,
          usedCallResolution: false,
        };
        return primaryTarget;
      }
      if (!resolvedName) {
        primaryTarget = {
          kind: "none",
          symbol: null,
          candidates: [],
          includeTargetFileId: null,
          usedCallResolution: false,
        };
        return primaryTarget;
      }
      if (memberExpression) {
        const ordered = sortPrimaryTargetCandidates(
          filterPrimaryTargetCandidates(getMemberCandidates(), context.kind),
          requestContext,
          position.line,
        );
        const symbol = ordered[0] || null;
        primaryTarget = symbol
          ? {
            kind: "symbol",
            symbol,
            candidates: ordered,
            includeTargetFileId: null,
            usedCallResolution: false,
          }
          : {
            kind: "none",
            symbol: null,
            candidates: [],
            includeTargetFileId: null,
            usedCallResolution: false,
        };
        return primaryTarget;
      }

      const directDeclaration = getDirectDeclarationCandidates();
      if (directDeclaration.length > 0) {
        const candidates = getIdentifierCandidates();
        primaryTarget = {
          kind: "symbol",
          symbol: directDeclaration[0],
          candidates,
          includeTargetFileId: null,
          usedCallResolution: false,
        };
        return primaryTarget;
      }

      const resolvedCall = getCallResolution();
      const callCandidates = resolvedCall && resolvedCall.call.name === resolvedName
        ? resolvedCall.ranked.filter(isCallableSymbol)
        : [];
      if (callCandidates.length > 0) {
        primaryTarget = {
          kind: "symbol",
          symbol: callCandidates[0],
          candidates: callCandidates,
          includeTargetFileId: null,
          usedCallResolution: true,
        };
        return primaryTarget;
      }

      const ordered = sortPrimaryTargetCandidates(
        filterPrimaryTargetCandidates(getIdentifierCandidates(), context.kind),
        requestContext,
        position.line,
      );
      const symbol = ordered[0] || null;
      primaryTarget = symbol
        ? {
          kind: "symbol",
          symbol,
          candidates: ordered,
          includeTargetFileId: null,
          usedCallResolution: false,
        }
        : {
          kind: "none",
          symbol: null,
          candidates: [],
          includeTargetFileId: null,
          usedCallResolution: false,
        };
      return primaryTarget;
    };

    return {
      context,
      wordInfo,
      resolvedName,
      includeTargetFileId,
      memberExpression,
      getMemberCandidates,
      getIdentifierCandidates,
      getCallResolution,
      getPrimaryTarget,
    };
  };

  const resolveCallAtIdentifier: InteractiveQuerySession["resolveCallAtIdentifier"] = (position, explicitName) => {
    return resolveIdentifierQueryFacts(position, explicitName).getCallResolution();
  };

  const resolvePrimaryTargetAtPosition: InteractiveQuerySession["resolvePrimaryTargetAtPosition"] = (position, explicitName) => {
    return resolveIdentifierQueryFacts(position, explicitName).getPrimaryTarget();
  };

  const resolveIdentifierCandidates: InteractiveQuerySession["resolveIdentifierCandidates"] = (position, explicitName) => {
    return resolveIdentifierQueryFacts(position, explicitName).getIdentifierCandidates();
  };

  const resolveMemberCandidates: InteractiveQuerySession["resolveMemberCandidates"] = (position, memberExpression, memberName) => {
    const resolved = resolveMemberChain(requestContext, memberExpression, position.line);
    if (!resolved.ok) return [];
    const normalizedMemberName = String(memberName || "").trim();
    return filterSymbolsForSafetyMode(
      collectStructFieldSymbols(requestContext, resolved.structTypeRefId || resolved.typeRefId || null)
        .filter((symbol) => (
          symbol.branchState !== "inactive"
          && (!normalizedMemberName || symbol.name === normalizedMemberName)
        )),
      requestContext,
      querySafetyMode,
    );
  };

  const toLocations: InteractiveQuerySession["toLocations"] = (symbols, position) => {
    return symbols.map((symbol) => {
      let score = 0;
      const visibilityBucket = getSymbolVisibilityBucket(symbol, requestContext);
      if (visibilityBucket === 0) score += 1800;
      else if (visibilityBucket < 1000) score += 1400 - visibilityBucket;
      else if (visibilityBucket === 1000) score += 1000;
      else score += 600;
      if (symbol.fileId === fileId) {
        score += Math.max(0, 600 - Math.abs(symbol.range.start.line - position.line));
      }
      return locationFromSymbol(symbol, score, "query-engine");
    });
  };

  return {
    store,
    fileId,
    doc,
    includeTargets,
    requestContext,
    querySafetyMode,
    getWord(position) {
      return getWordAtPosition(doc, position.line, position.col);
    },
    getContext(position) {
      return routeQueryContext(doc, position);
    },
    resolveIncludeTarget,
    resolvePrimaryTargetAtPosition,
    resolveCallAtIdentifier,
    resolveIdentifierCandidates,
    resolveBindingAtLine,
    resolveVisibleIdentifierCandidatesAtLine,
    resolveIdentifierQueryFacts,
    resolveCall,
    resolveMemberCandidates,
    rankOverloads,
    toLocations,
    lineBranchState(line) {
      const lineState = doc.preprocess.lineStates.get(line);
      if (lineState) return lineState.branchState;
      if (doc.preprocess.activeLines.has(line)) return "active";
      if (doc.preprocess.inactiveLines.has(line)) return "inactive";
      return "unknown";
    },
    summarizeVisibilityProvenance(symbols) {
      return summarizeSymbolVisibilityProvenance(symbols, requestContext);
    },
  };
}

export function createInteractiveQuerySessionSync(
  store: IndexStore,
  fileId: string,
  analysisOverlay?: ViewerV2AnalysisContextOverlay | null,
  querySafetyMode: InteractiveQuerySafetyMode = "default",
): InteractiveQuerySession | null {
  const requestContext = createIntelliSenseRequestContext(store, fileId, analysisOverlay);
  if (!requestContext) return null;
  return buildInteractiveQuerySession(store, fileId, requestContext, querySafetyMode);
}

export async function createInteractiveQuerySession(
  store: IndexStore,
  fileId: string,
  options?: RequestControl | {
    control?: RequestControl;
    analysisOverlay?: ViewerV2AnalysisContextOverlay | null;
    querySafetyMode?: InteractiveQuerySafetyMode;
  },
): Promise<InteractiveQuerySession | null> {
  const control = options && "throwIfCanceled" in options ? options : options?.control;
  const analysisOverlay = options && "throwIfCanceled" in options ? null : (options?.analysisOverlay || null);
  const querySafetyMode = options && "throwIfCanceled" in options
    ? "default"
    : (options?.querySafetyMode || "default");
  const startTime = performance.now();
  control?.throwIfCanceled("query-engine:start");
  const requestContextStart = performance.now();
  const requestContext = createIntelliSenseRequestContext(store, fileId, analysisOverlay);
  const requestContextElapsedMs = Math.round((performance.now() - requestContextStart) * 100) / 100;
  if (!requestContext) {
    traceRuntime("ls-worker", "query-engine-create", {
      fileId,
      requestContextElapsedMs,
      totalElapsedMs: Math.round((performance.now() - startTime) * 100) / 100,
      missingRequestContext: true,
    });
    return null;
  }
  await control?.yieldCheckpoint("query-engine:prepared");
  control?.throwIfCanceled("query-engine:build");
  const session = buildInteractiveQuerySession(store, fileId, requestContext, querySafetyMode);
  traceRuntime("ls-worker", "query-engine-create", {
    fileId,
    requestContextElapsedMs,
    totalElapsedMs: Math.round((performance.now() - startTime) * 100) / 100,
    querySafetyMode,
    overlayReachableCount: analysisOverlay?.extraReachableFileIds?.length || 0,
    overlayMacroCount: analysisOverlay?.extraMacros?.length || 0,
    symbolCount: session.doc.symbols.length,
    includeTargetCount: session.includeTargets.size,
  });
  return session;
}
