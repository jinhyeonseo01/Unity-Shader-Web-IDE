import type { ViewerV2DomainKind, ViewerV2Location, ViewerV2Symbol } from "../../types";
import { getWordAtPosition, locationFromSymbol } from "../providers/shared";
import { IndexStore } from "../index-store";
import { routeQueryContext } from "../router/context-router";
import { inferCallArgCount, inferCallArgTypes, sortOverloads } from "../semantic/overload-resolver";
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
  const start = openIndex + 2; // 1-based start column inside literal
  const end = closeIndex + 1; // include closing delimiter for empty literal cursor match
  if (col < start || col > end) return null;
  return { literal };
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
  const exactEdge = literal ? config.includeGraph.find((item) => {
    const source = item.sourceFileId || item.fileId || "";
    const includeLiteral = String(item.literal || "").trim();
    return source === fileId && includeLiteral === literal;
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
  return sameLineEdge?.target || null;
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
  const callArgTypes = inferCallArgTypes(context.lineText, position.col, doc.symbols, position.line, []);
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
