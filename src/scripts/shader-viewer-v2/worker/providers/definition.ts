import type { ViewerV2Location, ViewerV2Symbol } from "../../types";
import { getWordAtPosition, locationFromSymbol } from "./shared";
import { IndexStore } from "../index-store";
import { collectScopeChain, findInnermostScope, symbolsInScopeChain } from "../semantic/scope-graph";
import { inferCallArgCount, sortOverloads } from "../semantic/overload-resolver";

function includeLocationAtCursor(
  line: string,
  lineNo: number,
  col: number,
): { literal: string; rangeStart: number; rangeEnd: number } | null {
  const match = /^\s*#\s*include(?:_with_pragmas)?\s+"([^"]+)"/.exec(line);
  if (!match) return null;
  const literal = match[1];
  const start = line.indexOf(literal) + 1;
  const end = start + literal.length;
  if (lineNo < 1 || col < start || col > end) return null;
  return { literal, rangeStart: start, rangeEnd: end };
}

function resolveIncludeTarget(store: IndexStore, fileId: string, literal: string): string | null {
  const config = store.getConfig();
  const edge = config.includeGraph.find((item) => {
    const source = item.sourceFileId || item.fileId || "";
    return source === fileId && item.literal === literal;
  });
  if (!edge) return null;
  return edge.target || null;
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
  const include = includeLocationAtCursor(line, position.line, position.col);
  if (include) {
    const target = resolveIncludeTarget(store, fileId, include.literal);
    if (target) {
      return [{
        fileId: target,
        range: {
          start: { line: 1, col: 1 },
          end: { line: 1, col: 1 },
        },
        score: 2000,
        reason: "include-target",
      }];
    }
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
  candidates = sortOverloads(candidates, fileId, position.line, callArgCount);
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
