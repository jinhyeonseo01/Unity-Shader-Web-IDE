import { HIGHLIGHT_INCLUDE_WITH_PRAGMAS_HELPERS } from "../highlight-macro-controls";
import type { ViewerAnalysisContextOverlay, ViewerBlockMapEntry } from "../types";
import type { AnalysisBridgeIncludeChain } from "../shared/analysis-bridge-host-context";
import type { BlockBridgeCandidate } from "./analysis-context-bridge-candidates";

function normalizeIncludeLiteral(value: string | undefined): string {
  return String(value || "").trim().replace(/\\/g, "/");
}

export function intersectStringArrays(values: readonly string[][]): string[] {
  if (values.length === 0) {
    return [];
  }
  let current = new Set(values[0] || []);
  for (const value of values.slice(1)) {
    const next = new Set<string>();
    for (const candidate of value || []) {
      if (current.has(candidate)) {
        next.add(candidate);
      }
    }
    current = next;
  }
  return [...current].sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" }));
}

export function unionStringArrays(values: readonly string[][]): string[] {
  return [...new Set(values.flat().map((candidate) => String(candidate || "").trim()).filter(Boolean))]
    .sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" }));
}

function getBlockBridgeCandidateRank(
  ownerFileId: string,
  candidate: BlockBridgeCandidate,
): [number, number, number, number, string] {
  const directMatch = candidate.directTargets.includes(ownerFileId) ? 1 : 0;
  const closureMatch = candidate.closure.includes(ownerFileId) ? 1 : 0;
  const chainMatch = candidate.includeChains.length > 0 ? 1 : 0;
  const shortestChainLength = candidate.shortestChainLength === Number.MAX_SAFE_INTEGER
    ? Number.MAX_SAFE_INTEGER
    : candidate.shortestChainLength;
  return [
    directMatch,
    chainMatch,
    closureMatch,
    shortestChainLength * -1,
    candidate.shortestChainSignatureKeys[0] || candidate.chainSignatureKeys[0] || candidate.block.blockId,
  ];
}

function hasSameStructuralBlockBridgeRank(
  ownerFileId: string,
  left: BlockBridgeCandidate,
  right: BlockBridgeCandidate,
): boolean {
  const leftRank = getBlockBridgeCandidateRank(ownerFileId, left);
  const rightRank = getBlockBridgeCandidateRank(ownerFileId, right);
  return leftRank[0] === rightRank[0]
    && leftRank[1] === rightRank[1]
    && leftRank[2] === rightRank[2]
    && leftRank[3] === rightRank[3];
}

export function compareBlockBridgeCandidates(
  ownerFileId: string,
  left: BlockBridgeCandidate,
  right: BlockBridgeCandidate,
): number {
  const leftRank = getBlockBridgeCandidateRank(ownerFileId, left);
  const rightRank = getBlockBridgeCandidateRank(ownerFileId, right);
  for (let index = 0; index < leftRank.length - 1; index += 1) {
    const diff = Number(rightRank[index]) - Number(leftRank[index]);
    if (diff !== 0) {
      return diff;
    }
  }
  return String(leftRank[leftRank.length - 1]).localeCompare(String(rightRank[rightRank.length - 1]), "en", { sensitivity: "base" });
}

function collectCommonShortestAutoBridgeSignatures(
  candidates: readonly BlockBridgeCandidate[],
): string[] {
  if (candidates.length === 0) {
    return [];
  }
  let common = new Set(candidates[0]?.shortestChainSignatureKeys || []);
  if (common.size === 0) {
    return [];
  }
  for (const candidate of candidates.slice(1)) {
    const next = new Set<string>();
    const candidateKeys = new Set(candidate.shortestChainSignatureKeys);
    for (const key of common) {
      if (candidateKeys.has(key)) {
        next.add(key);
      }
    }
    common = next;
    if (common.size === 0) {
      return [];
    }
  }
  return [...common].sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" }));
}

export function selectAutoBridgeCandidates(
  ownerFileId: string,
  candidates: readonly BlockBridgeCandidate[],
): BlockBridgeCandidate[] {
  const ranked = [...candidates].sort((left, right) => compareBlockBridgeCandidates(ownerFileId, left, right));
  if (ranked.length === 0) {
    return [];
  }
  const best = ranked[0];
  const tiedBest = ranked.filter((candidate) => hasSameStructuralBlockBridgeRank(ownerFileId, candidate, best));
  if (tiedBest.length === 1) {
    return tiedBest;
  }
  return collectCommonShortestAutoBridgeSignatures(tiedBest).length > 0 ? tiedBest : [];
}

export function buildCollapsedCommonBridgeIncludeChains(
  candidates: readonly BlockBridgeCandidate[],
): AnalysisBridgeIncludeChain[] {
  const commonShortestSignatures = new Set(collectCommonShortestAutoBridgeSignatures(candidates));
  if (commonShortestSignatures.size === 0) {
    return [];
  }
  const bySignature = new Map<string, AnalysisBridgeIncludeChain["edges"][]>();
  for (const candidate of candidates) {
    for (const chain of candidate.includeChains) {
      const signature = chain.edges.map((edge) => `${edge.ancestorFileId}>${edge.childFileId}`).join("|");
      if (!signature || !commonShortestSignatures.has(signature)) continue;
      const entries = bySignature.get(signature) || [];
      entries.push(chain.edges);
      bySignature.set(signature, entries);
    }
  }
  return [...bySignature.entries()]
    .sort((left, right) => left[0].localeCompare(right[0], "en", { sensitivity: "base" }))
    .map(([, chains]) => {
      const template = chains[0] || [];
      return {
        blockId: null,
        edges: template.map((edge, index) => ({
          ancestorFileId: edge.ancestorFileId,
          childFileId: edge.childFileId,
          includeLine: Math.min(...chains.map((chain) => chain[index]?.includeLine || edge.includeLine)),
        })),
      };
    })
    .filter((chain) => chain.edges.length > 0);
}

export function buildBridgeProgramLabel(block: ViewerBlockMapEntry): string {
  return `${block.startKeyword} ${block.hostStartLine}-${block.hostEndLine}`;
}

export function normalizeAnalysisBridgeMacroNames(values: Iterable<string>): string[] {
  return [...new Set(
    [...values]
      .map((value) => String(value || "").trim())
      .filter(Boolean),
  )].sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" }));
}

function extractBlockSourceLines(source: string, block: ViewerBlockMapEntry): string[] {
  const lines = String(source || "").replace(/\r\n/g, "\n").split("\n");
  return lines.slice(Math.max(0, block.contentStartLine - 1), Math.max(block.contentStartLine - 1, block.contentEndLine));
}

export type AnalysisBridgeBlockMacroBuckets = {
  definedMacros: string[];
  variantKeywordMacros: string[];
  helperDerivedMacros: string[];
};

export function extractBlockMacroBuckets(source: string, block: ViewerBlockMapEntry): AnalysisBridgeBlockMacroBuckets {
  const definedMacros = new Set<string>();
  const variantKeywordMacros = new Set<string>();
  const helperDerivedMacros = new Set<string>();
  for (const rawLine of extractBlockSourceLines(source, block)) {
    const line = String(rawLine || "").replace(/\/\/.*$/, "");
    const pragmaMatch = /^\s*#\s*pragma\s+(multi_compile(?:_[A-Za-z0-9]+)*|shader_feature(?:_[A-Za-z0-9]+)*)\s+(.+)$/.exec(line);
    if (pragmaMatch) {
      const tokens = String(pragmaMatch[2] || "").match(/\b[A-Za-z_][A-Za-z0-9_]*\b/g) || [];
      for (const token of tokens) {
        if (token === "_" || token === "__") continue;
        variantKeywordMacros.add(token);
      }
    }
    const defineMatch = /^\s*#\s*define\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(line);
    if (defineMatch?.[1]) {
      definedMacros.add(defineMatch[1]);
    }
    const helperMatch = /^\s*#\s*include_with_pragmas\s+(?:"([^"]+)"|<([^>]+)>)/.exec(line);
    if (!helperMatch) continue;
    const normalizedLiteral = normalizeIncludeLiteral(helperMatch[1] || helperMatch[2] || "").toLowerCase();
    if (!normalizedLiteral) continue;
    for (const helper of HIGHLIGHT_INCLUDE_WITH_PRAGMAS_HELPERS) {
      const matches = helper.matchers.some((matcher) => {
        const normalizedMatcher = normalizeIncludeLiteral(matcher).toLowerCase();
        return normalizedMatcher && normalizedLiteral.endsWith(normalizedMatcher);
      });
      if (!matches) continue;
      for (const macroName of helper.macroNames) {
        helperDerivedMacros.add(macroName);
      }
    }
  }
  return {
    definedMacros: normalizeAnalysisBridgeMacroNames(definedMacros),
    variantKeywordMacros: normalizeAnalysisBridgeMacroNames(variantKeywordMacros),
    helperDerivedMacros: normalizeAnalysisBridgeMacroNames(helperDerivedMacros),
  };
}

export function extractBlockMacros(source: string, block: ViewerBlockMapEntry): string[] {
  const macroBuckets = extractBlockMacroBuckets(source, block);
  return normalizeAnalysisBridgeMacroNames([
    ...macroBuckets.definedMacros,
    ...macroBuckets.helperDerivedMacros,
  ]);
}

export function buildAnalysisBridgeOverlaySignature(overlay: ViewerAnalysisContextOverlay | null): string {
  if (!overlay) {
    return "none";
  }
  return JSON.stringify({
    hostContext: overlay.hostContext || null,
    extraReachableFileIds: [...new Set(overlay.extraReachableFileIds || [])].sort(),
    extraMacros: normalizeAnalysisBridgeMacroNames(overlay.extraMacros || []),
  });
}
