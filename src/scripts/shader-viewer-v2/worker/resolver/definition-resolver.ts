import type { ViewerV2DomainKind, ViewerV2Location, ViewerV2Symbol } from "../../types";
import { getWordAtPosition, locationFromSymbol } from "../providers/shared";
import { IndexStore } from "../index-store";
import { routeQueryContext } from "../router/context-router";
import { collectKnownTypeSet } from "../semantic/intellisense-context";
import { inferCallArgCount, inferCallArgTypes, sortOverloads } from "../semantic/overload-resolver";
import { collectScopeChain, findInnermostScope } from "../semantic/scope-graph";
import { collectStructFieldSymbols, resolveIdentifierBinding, resolveMemberChain } from "./type-resolver";
import { collectReachableFileIds, collectReachableSymbolsByName } from "./symbol-query";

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
  const start = openIndex + 1; // include opening delimiter for right-click edge cases
  const end = closeIndex + 1; // include closing delimiter for empty literal cursor match
  if (col < start || col > end) return null;
  return { literal: literal.trim().replace(/\\/g, "/") };
}

function normalizeIncludeLiteral(value: string | undefined): string {
  return String(value || "").trim().replace(/\\/g, "/");
}

function isCursorInRange(
  range: { start: { line: number; col: number }; end: { line: number; col: number } } | undefined,
  line: number,
  col: number,
): boolean {
  if (!range) return false;
  if (line < range.start.line || line > range.end.line) return false;
  if (line === range.start.line && col < range.start.col) return false;
  if (line === range.end.line && col > range.end.col) return false;
  return true;
}

function resolveIncludeTarget(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
  literal?: string,
): string | null {
  const config = store.getConfig();
  const normalizedLiteral = normalizeIncludeLiteral(literal);
  const exactEdge = literal ? config.includeGraph.find((item) => {
    const source = item.sourceFileId || item.fileId || "";
    const includeLiteral = normalizeIncludeLiteral(item.literal);
    return source === fileId && includeLiteral === normalizedLiteral;
  }) : null;
  if (exactEdge?.target) return exactEdge.target;

  const rangedEdge = config.includeGraph.find((item) => {
    const source = item.sourceFileId || item.fileId || "";
    if (source !== fileId) return false;
    return isCursorInRange(item.range, position.line, position.col);
  });
  if (rangedEdge?.target) return rangedEdge.target;

  const sameLineEdge = config.includeGraph.find((item) => {
    const source = item.sourceFileId || item.fileId || "";
    if (source !== fileId) return false;
    return Number(item.range?.start?.line || 0) === position.line;
  });
  if (sameLineEdge?.target) return sameLineEdge.target;

  if (!normalizedLiteral) return null;
  const literalBase = normalizedLiteral.split("/").pop() || normalizedLiteral;
  const literalMatches = config.includeGraph.filter((item) => {
    const includeLiteral = normalizeIncludeLiteral(item.literal);
    if (!includeLiteral) return false;
    const includeBase = includeLiteral.split("/").pop() || includeLiteral;
    return (
      includeLiteral === normalizedLiteral
      || includeLiteral.endsWith(`/${normalizedLiteral}`)
      || normalizedLiteral.endsWith(`/${includeLiteral}`)
      || includeBase === literalBase
    );
  });
  if (literalMatches.length === 0) return null;
  literalMatches.sort((a, b) => {
    const aLiteral = normalizeIncludeLiteral(a.literal);
    const bLiteral = normalizeIncludeLiteral(b.literal);
    const aExact = aLiteral === normalizedLiteral ? 1 : 0;
    const bExact = bLiteral === normalizedLiteral ? 1 : 0;
    if (aExact !== bExact) return bExact - aExact;
    const aSuffix = aLiteral.endsWith(`/${normalizedLiteral}`) ? 1 : 0;
    const bSuffix = bLiteral.endsWith(`/${normalizedLiteral}`) ? 1 : 0;
    if (aSuffix !== bSuffix) return bSuffix - aSuffix;
    return aLiteral.localeCompare(bLiteral);
  });
  return literalMatches[0]?.target || null;
}

function scoreSymbol(symbol: ViewerV2Symbol, fileId: string, line: number, includeTargets: Set<string>): number {
  let score = 0;
  if (symbol.fileId === fileId) score += 1500;
  else if (includeTargets.has(symbol.fileId)) score += 1000;
  else score += 600;

  if (symbol.fileId === fileId) {
    score += Math.max(0, 600 - Math.abs(symbol.range.start.line - line));
  }
  return score;
}

function resolveDomainsForContext(contextKind: ReturnType<typeof routeQueryContext>["kind"]): ViewerV2DomainKind[] {
  if (contextKind === "Directive") return ["macro"];
  if (contextKind === "IncludeLiteral") return ["include"];
  if (contextKind === "TypePos") return ["type"];
  // Macro invocation sites (e.g. FOO(...)) are routed as value positions in many cases.
  // Query both domains to avoid missing goto-definition on macro calls.
  return ["value", "macro"];
}

function mergeDomainSymbolsByName(
  store: IndexStore,
  domains: ViewerV2DomainKind[],
  name: string,
): ViewerV2Symbol[] {
  const merged: ViewerV2Symbol[] = [];
  const seen = new Set<string>();
  for (const domain of domains) {
    for (const symbol of store.getDomainSymbolsByName(domain, name)) {
      if (seen.has(symbol.symbolId)) continue;
      seen.add(symbol.symbolId);
      merged.push(symbol);
    }
  }
  return merged;
}

function resolveMemberDefinition(
  store: IndexStore,
  fileId: string,
  lineText: string,
  line: number,
  word: string,
): ViewerV2Location[] {
  const doc = store.getDocument(fileId);
  if (!doc) return [];
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const memberExprMatch = new RegExp(`([A-Za-z_][A-Za-z0-9_.\\[\\]()]+)\\.${escaped}\\b`).exec(lineText);
  if (!memberExprMatch) return [];
  const resolved = resolveMemberChain(store, doc, memberExprMatch[1], line);
  if (!resolved.ok) return [];
  const members = collectStructFieldSymbols(store, doc, resolved.structTypeRefId || resolved.typeRefId || null)
    .filter((symbol) => symbol.name === word);
  return members.map((symbol) => locationFromSymbol(symbol, 2200, "member-chain"));
}

export function resolveDefinitions(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
): ViewerV2Location[] {
  const doc = store.getDocument(fileId);
  if (!doc) return [];
  const context = routeQueryContext(doc, position);
  if (context.kind === "Comment") return [];

  const include = includeLocationAtCursor(context.lineText, position.col);
  const includeTarget = resolveIncludeTarget(store, fileId, position, include?.literal || context.includeLiteral);
  if (includeTarget) {
    return [{
      fileId: includeTarget,
      range: {
        start: { line: 1, col: 1 },
        end: { line: 1, col: 1 },
      },
      score: 3000,
      reason: "include-target",
    }];
  }

  const wordInfo = getWordAtPosition(doc, position.line, position.col);
  if (!wordInfo) return [];
  const word = wordInfo.word;

  const memberLocations = resolveMemberDefinition(store, fileId, context.lineText, position.line, word);
  if (memberLocations.length > 0) return memberLocations;

  const binding = resolveIdentifierBinding(store, doc, word, position.line).binding;
  const includeTargets = collectReachableFileIds(store, fileId);
  const domainSymbols = mergeDomainSymbolsByName(store, resolveDomainsForContext(context.kind), word);
  const mergedSymbols = [...domainSymbols];
  if (binding?.symbolId) {
    const symbol = store.getProjectSymbolById(binding.symbolId) || doc.symbols.find((item) => item.symbolId === binding.symbolId) || null;
    if (symbol) {
      mergedSymbols.unshift(symbol);
    }
  }
  if (mergedSymbols.length === 0) {
    // Final fallback for symbols that are present in project maps but were not selected by domain routing.
    for (const symbol of collectReachableSymbolsByName(store, doc, fileId, word)) {
      mergedSymbols.push(symbol);
    }
  }

  const callArgCount = inferCallArgCount(context.lineText, position.col);
  const scope = findInnermostScope(doc.localScopes, position.line);
  const scopeChain = collectScopeChain(doc.localScopes, scope?.scopeId || null);
  const callArgTypes = inferCallArgTypes(context.lineText, position.col, doc.symbols, position.line, scopeChain, {
    store,
    doc,
    typeSet: collectKnownTypeSet(store, doc),
  });
  const sorted = sortOverloads(
    mergedSymbols,
    fileId,
    position.line,
    callArgCount,
    callArgTypes,
  );

  const out: ViewerV2Location[] = [];
  const seen = new Set<string>();
  for (const symbol of sorted) {
    if (seen.has(symbol.symbolId)) continue;
    seen.add(symbol.symbolId);
    out.push(locationFromSymbol(symbol, scoreSymbol(symbol, fileId, position.line, includeTargets), "resolver"));
  }
  return out.slice(0, 20);
}
