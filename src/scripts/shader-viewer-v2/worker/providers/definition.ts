import type { ViewerV2Location, ViewerV2Symbol } from "../../types";
import { getWordAtPosition, locationFromSymbol } from "./shared";
import { IndexStore } from "../index-store";
import { collectScopeChain, findInnermostScope, symbolsInScopeChain } from "../semantic/scope-graph";
import { inferCallArgCount, inferCallArgTypes, sortOverloads } from "../semantic/overload-resolver";

function includeLocationAtCursor(
  line: string,
  col: number,
): { literal: string; rangeStart: number; rangeEnd: number } | null {
  const match = /^\s*#\s*include(?:_with_pragmas)?\s+(?:"([^"]+)"|<([^>]+)>)/.exec(line);
  if (!match) return null;
  const literal = (match[1] || match[2] || "").trim();
  if (!literal) return null;
  const start = line.indexOf(literal) + 1;
  const end = start + literal.length;
  if (col < start || col > end) return null;
  return { literal, rangeStart: start, rangeEnd: end };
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
  if (!sameLineEdge) return null;
  return sameLineEdge.target || null;
}

type CandidateContext = {
  fileId: string;
  line: number;
  callArgCount: number | null;
  scopedSymbolIds: Set<string>;
  includeTargets: Set<string>;
};

function collectIncludeTargets(store: IndexStore, fileId: string): Set<string> {
  const config = store.getConfig();
  const targets = new Set<string>();
  for (const edge of config.includeGraph) {
    const source = edge.sourceFileId || edge.fileId || "";
    if (source !== fileId || !edge.target) continue;
    targets.add(edge.target);
  }
  return targets;
}

function isBuiltinSymbol(symbol: ViewerV2Symbol): boolean {
  return symbol.sourceKind === "builtin" || symbol.builtin === true || symbol.fileId === "__builtin__";
}

function classifyReason(symbol: ViewerV2Symbol, context: CandidateContext): string {
  if (context.scopedSymbolIds.has(symbol.symbolId)) {
    return symbol.kind === "function" && context.callArgCount !== null ? "local-scope-overload" : "local-scope";
  }
  if (symbol.fileId === context.fileId) {
    return symbol.kind === "function" && context.callArgCount !== null ? "same-file-overload" : "same-file";
  }
  if (context.includeTargets.has(symbol.fileId)) {
    return "include-graph";
  }
  if (isBuiltinSymbol(symbol)) {
    return "builtin-fallback";
  }
  return "project";
}

function scoreSymbol(symbol: ViewerV2Symbol, context: CandidateContext): number {
  let score = 0;
  if (context.scopedSymbolIds.has(symbol.symbolId)) {
    score += 2200;
  } else if (symbol.fileId === context.fileId) {
    score += 1500;
  } else if (context.includeTargets.has(symbol.fileId)) {
    score += 1000;
  } else if (isBuiltinSymbol(symbol)) {
    score += 250;
  } else {
    score += 700;
  }

  if (symbol.fileId === context.fileId) {
    score += Math.max(0, 500 - Math.abs(symbol.range.start.line - context.line));
  }
  return score;
}

export function provideDefinitions(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
): ViewerV2Location[] {
  const doc = store.getDocument(fileId);
  if (!doc) return [];
  const line = doc.lines[position.line - 1] || "";
  const include = includeLocationAtCursor(line, position.col);
  const includeTarget = resolveIncludeTarget(store, fileId, position, include?.literal);
  if (includeTarget) {
    return [{
      fileId: includeTarget,
      range: {
        start: { line: 1, col: 1 },
        end: { line: 1, col: 1 },
      },
      score: 2000,
      reason: "include-target",
    }];
  }

  const wordInfo = getWordAtPosition(doc, position.line, position.col);
  if (!wordInfo) return [];
  const word = wordInfo.word;
  const scope = findInnermostScope(doc.localScopes, position.line);
  const scopeChain = collectScopeChain(doc.localScopes, scope?.scopeId || null);
  const scopedCandidates = symbolsInScopeChain(doc.symbols, scopeChain).filter((symbol) => symbol.name === word);
  const docCandidates = doc.symbols.filter((symbol) => symbol.name === word);
  const projectCandidates = store.getProjectSymbolsByName(word);
  let candidates = [...scopedCandidates, ...docCandidates, ...projectCandidates];

  const callArgCount = inferCallArgCount(line, position.col);
  const callArgTypes = inferCallArgTypes(line, position.col, doc.symbols, position.line, scopeChain);
  candidates = sortOverloads(candidates, fileId, position.line, callArgCount, callArgTypes);
  const scopedSymbolIds = new Set(scopedCandidates.map((symbol) => symbol.symbolId));
  const includeTargets = collectIncludeTargets(store, fileId);
  const context: CandidateContext = {
    fileId,
    line: position.line,
    callArgCount,
    scopedSymbolIds,
    includeTargets,
  };

  const seen = new Set<string>();
  const out: ViewerV2Location[] = [];
  for (const candidate of candidates) {
    if (seen.has(candidate.symbolId)) continue;
    seen.add(candidate.symbolId);
    out.push(locationFromSymbol(candidate, scoreSymbol(candidate, context), classifyReason(candidate, context)));
  }
  return out.slice(0, 20);
}
