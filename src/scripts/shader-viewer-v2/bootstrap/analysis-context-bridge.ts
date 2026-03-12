import { HIGHLIGHT_INCLUDE_WITH_PRAGMAS_HELPERS } from "../highlight-macro-controls";
import type { ViewerV2AnalysisContextOverlay, ViewerV2BlockMapEntry, ViewerV2FilePayload } from "../types";
import {
  getVirtualFileById,
  getVirtualFileByPath,
  getVirtualFilePathFromId,
  isVirtualFileId,
  listVirtualWorkspaceFiles,
} from "../state/virtual-workspace-state";
import { normalizeIncludeLiteral } from "../worker/include-graph-utils";
import type {
  AnalysisBridgeHostContext,
  AnalysisBridgeIncludeChain,
  AnalysisBridgeIncludeChainEdge,
} from "../shared/analysis-bridge-host-context";
import { normalizeAnalysisBridgeHostContext } from "../shared/analysis-bridge-host-context";
import type {
  AnalysisBridgeHostProgramResolution,
  AnalysisBridgeOption,
  AnalysisBridgeProgramOption,
  AnalysisBridgeResolvedState,
  AnalysisBridgeSettings,
  RuntimeState,
} from "./runtime-state";
import { DEFAULT_ANALYSIS_BRIDGE_HOST_SHADER_FILE_ID } from "./constants";

type LoadFilePayload = (fileId: string) => Promise<ViewerV2FilePayload>;

type DirectIncludeEdge = AnalysisBridgeIncludeChainEdge;

type BlockBridgeCandidate = {
  block: ViewerV2BlockMapEntry;
  directTargets: string[];
  closure: string[];
  includeChains: AnalysisBridgeIncludeChain[];
  chainSignatureKeys: string[];
  shortestChainSignatureKeys: string[];
  shortestChainLength: number;
};

const ANALYSIS_BRIDGE_HLSL_EXTENSIONS = new Set([".hlsl", ".hlsli", ".cginc"]);

function normalizeAnalysisBridgeSettings(
  settings: Partial<AnalysisBridgeSettings> | null | undefined,
): AnalysisBridgeSettings {
  return {
    hostShaderFileId: String(settings?.hostShaderFileId || "").trim() || null,
    hostProgramBlockId: String(settings?.hostProgramBlockId || "").trim() || null,
    includeAllHostPrograms: !!settings?.includeAllHostPrograms,
    manualExtraFileIds: [...new Set(
      (Array.isArray(settings?.manualExtraFileIds) ? settings?.manualExtraFileIds : [])
        .map((fileId) => String(fileId || "").trim())
        .filter(Boolean),
    )],
  };
}

export function createDefaultAnalysisBridgeSettings(): AnalysisBridgeSettings {
  return {
    hostShaderFileId: DEFAULT_ANALYSIS_BRIDGE_HOST_SHADER_FILE_ID,
    hostProgramBlockId: null,
    includeAllHostPrograms: false,
    manualExtraFileIds: [],
  };
}

export function isAnalysisBridgeSettingsEmpty(settings: AnalysisBridgeSettings | null | undefined): boolean {
  const defaults = createDefaultAnalysisBridgeSettings();
  return String(settings?.hostShaderFileId || "") === String(defaults.hostShaderFileId || "")
    && String(settings?.hostProgramBlockId || "") === String(defaults.hostProgramBlockId || "")
    && !!settings?.includeAllHostPrograms === defaults.includeAllHostPrograms
    && JSON.stringify(settings?.manualExtraFileIds || []) === JSON.stringify(defaults.manualExtraFileIds);
}

export function resolveAnalysisBridgeSettings(
  state: RuntimeState,
  fileId: string,
): AnalysisBridgeSettings {
  return normalizeAnalysisBridgeSettings(
    state.analysisBridgeSettingsByFileId.get(fileId) || createDefaultAnalysisBridgeSettings(),
  );
}

function getFileDisplayPath(state: RuntimeState, fileId: string): string {
  if (isVirtualFileId(fileId)) {
    return getVirtualFileById(state.virtualWorkspace, fileId)?.path || fileId;
  }
  return state.documentState.filesById.get(fileId)?.displayPath || fileId;
}

function isHlslFamilyFile(fileId: string, displayPath: string): boolean {
  const lower = String(displayPath || fileId || "").toLowerCase();
  return [...ANALYSIS_BRIDGE_HLSL_EXTENSIONS].some((ext) => lower.endsWith(ext));
}

function collectHostCandidates(state: RuntimeState, ownerFileId: string): AnalysisBridgeOption[] {
  const out = new Map<string, AnalysisBridgeOption>();
  for (const entry of state.documentState.filesById.values()) {
    if (entry.language !== "shaderlab") continue;
    out.set(entry.fileId, { fileId: entry.fileId, displayPath: entry.displayPath });
  }
  for (const file of listVirtualWorkspaceFiles(state.virtualWorkspace)) {
    if (file.language !== "shaderlab") continue;
    out.set(file.fileId, { fileId: file.fileId, displayPath: file.path });
  }
  out.delete(ownerFileId);
  return [...out.values()].sort((left, right) => left.displayPath.localeCompare(right.displayPath, "en", { sensitivity: "base" }));
}

function collectManualCandidates(state: RuntimeState, ownerFileId: string): AnalysisBridgeOption[] {
  const out = new Map<string, AnalysisBridgeOption>();
  for (const entry of state.documentState.filesById.values()) {
    if (!isHlslFamilyFile(entry.fileId, entry.displayPath)) continue;
    out.set(entry.fileId, { fileId: entry.fileId, displayPath: entry.displayPath });
  }
  for (const file of listVirtualWorkspaceFiles(state.virtualWorkspace)) {
    if (!isHlslFamilyFile(file.fileId, file.path)) continue;
    out.set(file.fileId, { fileId: file.fileId, displayPath: file.path });
  }
  out.delete(ownerFileId);
  return [...out.values()].sort((left, right) => left.displayPath.localeCompare(right.displayPath, "en", { sensitivity: "base" }));
}

function extractDirectIncludeEdgesFromSource(
  state: RuntimeState,
  sourceFileId: string,
  source: string,
  lineOffset = 0,
): DirectIncludeEdge[] {
  const out: DirectIncludeEdge[] = [];
  for (const [index, rawLine] of String(source || "").replace(/\r\n/g, "\n").split("\n").entries()) {
    const match = /^\s*#\s*(include|include_with_pragmas)\s+(?:"([^"]+)"|<([^>]+)>)/.exec(rawLine);
    if (!match) continue;
    const targetFileId = resolveIncludeTargetForLiteral(state, sourceFileId, match[2] || match[3] || "");
    if (!targetFileId || targetFileId === sourceFileId) continue;
    out.push({
      ancestorFileId: sourceFileId,
      childFileId: targetFileId,
      includeLine: lineOffset + index + 1,
    });
  }
  return out;
}

function extractDirectIncludeTargetsFromSource(
  state: RuntimeState,
  sourceFileId: string,
  source: string,
): string[] {
  return [...new Set(
    extractDirectIncludeEdgesFromSource(state, sourceFileId, source)
      .map((edge) => edge.childFileId),
  )];
}

function collectKnownDirectIncludeTargets(
  state: RuntimeState,
  fileId: string,
): string[] {
  return [...new Set(
    [...(state.includeTargetsBySource.get(fileId) || [])]
      .map((candidate) => String(candidate || "").trim())
      .filter(Boolean),
  )];
}

async function collectRecursiveIncludeTargets(
  state: RuntimeState,
  rootFileIds: string[],
  loadFilePayload: LoadFilePayload,
): Promise<string[]> {
  const out = new Set<string>();
  const queue = [...new Set(
    rootFileIds
      .map((candidate) => String(candidate || "").trim())
      .filter(Boolean),
  )];
  const directTargetsByFileId = new Map<string, Promise<string[]>>();

  const resolveDirectTargets = (fileId: string): Promise<string[]> => {
    const normalizedFileId = String(fileId || "").trim();
    if (!normalizedFileId) {
      return Promise.resolve([]);
    }
    const cached = directTargetsByFileId.get(normalizedFileId);
    if (cached) {
      return cached;
    }
    const pending = (async () => {
      const directTargets = new Set<string>(collectKnownDirectIncludeTargets(state, normalizedFileId));
      try {
        const payload = await loadFilePayload(normalizedFileId);
        for (const candidate of extractDirectIncludeTargetsFromSource(state, normalizedFileId, payload.source)) {
          directTargets.add(candidate);
        }
      } catch {
        // Fall back to manifest-known edges when payload loading is unavailable.
      }
      return [...directTargets];
    })();
    directTargetsByFileId.set(normalizedFileId, pending);
    return pending;
  };

  while (queue.length > 0) {
    const next = String(queue.shift() || "").trim();
    if (!next || out.has(next)) continue;
    out.add(next);
    const children = await resolveDirectTargets(next);
    for (const child of children) {
      if (!out.has(child)) {
        queue.push(child);
      }
    }
  }

  return [...out];
}

function rankIncludeTargetCandidate(fileId: string, normalizedLiteral: string): number {
  const normalizedFileId = normalizeIncludeLiteral(fileId);
  const fileBase = normalizedFileId.split("/").pop() || normalizedFileId;
  const literalBase = normalizedLiteral.split("/").pop() || normalizedLiteral;
  let score = 0;
  if (normalizedFileId === normalizedLiteral) score += 400;
  else if (normalizedFileId.endsWith(`/${normalizedLiteral}`)) score += 280;
  else if (normalizedLiteral.endsWith(`/${normalizedFileId}`)) score += 240;
  if (fileBase === literalBase) score += 120;
  if (normalizedFileId.includes("/ShaderLibrary/")) score += 24;
  if (normalizedFileId.includes("/Runtime/")) score += 8;
  return score;
}

function collectIncludeTargetCandidates(
  state: RuntimeState,
  normalizedLiteral: string,
): string[] {
  const out = new Set<string>();
  const addCandidate = (fileId: string) => {
    const normalizedFileId = String(fileId || "").trim();
    if (!normalizedFileId) return;
    if (!state.documentState.filesById.has(normalizedFileId) && !isVirtualFileId(normalizedFileId)) return;
    out.add(normalizedFileId);
  };

  for (const fileId of state.includeLiteralToTargets.get(normalizedLiteral) || []) {
    addCandidate(fileId);
  }
  if (state.documentState.filesById.has(normalizedLiteral)) {
    addCandidate(normalizedLiteral);
  }

  const literalBase = normalizedLiteral.split("/").pop() || normalizedLiteral;
  for (const [key, targets] of state.includeLiteralToTargets) {
    const normalizedKey = normalizeIncludeLiteral(key);
    const keyBase = normalizedKey.split("/").pop() || normalizedKey;
    const matches =
      normalizedKey.endsWith(`/${normalizedLiteral}`)
      || normalizedLiteral.endsWith(`/${normalizedKey}`)
      || keyBase === literalBase;
    if (!matches) continue;
    for (const target of targets) {
      addCandidate(target);
    }
  }

  if (out.size === 0) {
    for (const fileId of state.documentState.filesById.keys()) {
      const normalizedFileId = normalizeIncludeLiteral(fileId);
      const fileBase = normalizedFileId.split("/").pop() || normalizedFileId;
      const matches =
        normalizedFileId === normalizedLiteral
        || normalizedFileId.endsWith(`/${normalizedLiteral}`)
        || fileBase === literalBase;
      if (matches) {
        addCandidate(fileId);
      }
    }
  }

  return [...out].sort((left, right) => {
    const scoreDiff = rankIncludeTargetCandidate(right, normalizedLiteral) - rankIncludeTargetCandidate(left, normalizedLiteral);
    if (scoreDiff !== 0) return scoreDiff;
    return left.localeCompare(right, "en", { sensitivity: "base" });
  });
}

function resolveIncludeTargetForLiteral(
  state: RuntimeState,
  sourceFileId: string,
  literal: string,
): string | null {
  const normalizedLiteral = normalizeIncludeLiteral(literal);
  if (!normalizedLiteral) return null;
  const directVirtual = getVirtualFileByPath(state.virtualWorkspace, normalizedLiteral);
  if (directVirtual) {
    return directVirtual.fileId;
  }
  const sourcePath = getVirtualFilePathFromId(sourceFileId);
  if (sourcePath) {
    const folderIndex = sourcePath.lastIndexOf("/");
    const sourceFolder = folderIndex >= 0 ? sourcePath.slice(0, folderIndex) : "";
    const joined = sourceFolder ? `${sourceFolder}/${normalizedLiteral}` : normalizedLiteral;
    const relativeVirtual = getVirtualFileByPath(state.virtualWorkspace, joined);
    if (relativeVirtual) {
      return relativeVirtual.fileId;
    }
  }
  const candidates = collectIncludeTargetCandidates(state, normalizedLiteral);
  if (candidates.length > 0) {
    return candidates[0];
  }
  if (state.documentState.filesById.has(normalizedLiteral)) {
    return normalizedLiteral;
  }
  return null;
}

function extractBlockSourceLines(source: string, block: ViewerV2BlockMapEntry): string[] {
  const lines = String(source || "").replace(/\r\n/g, "\n").split("\n");
  return lines.slice(Math.max(0, block.contentStartLine - 1), Math.max(block.contentStartLine - 1, block.contentEndLine));
}

function extractBlockDirectIncludeEdges(
  state: RuntimeState,
  hostFileId: string,
  source: string,
  block: ViewerV2BlockMapEntry,
): DirectIncludeEdge[] {
  const blockSource = extractBlockSourceLines(source, block).join("\n");
  return extractDirectIncludeEdgesFromSource(
    state,
    hostFileId,
    blockSource,
    Math.max(0, block.contentStartLine - 1),
  );
}

async function collectBridgeIncludeChains(
  state: RuntimeState,
  rootEdges: DirectIncludeEdge[],
  ownerFileId: string,
  loadFilePayload: LoadFilePayload,
): Promise<AnalysisBridgeIncludeChainEdge[][]> {
  const directEdgesByFileId = new Map<string, Promise<DirectIncludeEdge[]>>();

  const resolveDirectEdges = (fileId: string): Promise<DirectIncludeEdge[]> => {
    const normalizedFileId = String(fileId || "").trim();
    if (!normalizedFileId) {
      return Promise.resolve([]);
    }
    const cached = directEdgesByFileId.get(normalizedFileId);
    if (cached) {
      return cached;
    }
    const pending = (async () => {
      try {
        const payload = await loadFilePayload(normalizedFileId);
        return extractDirectIncludeEdgesFromSource(state, normalizedFileId, payload.source);
      } catch {
        return [];
      }
    })();
    directEdgesByFileId.set(normalizedFileId, pending);
    return pending;
  };

  const out: AnalysisBridgeIncludeChainEdge[][] = [];
  const visit = async (
    edge: DirectIncludeEdge,
    path: AnalysisBridgeIncludeChainEdge[],
    seen: Set<string>,
  ): Promise<void> => {
    const nextPath = [...path, edge];
    if (edge.childFileId === ownerFileId) {
      out.push(nextPath);
      return;
    }
    if (seen.has(edge.childFileId)) {
      return;
    }
    const nextSeen = new Set(seen);
    nextSeen.add(edge.childFileId);
    for (const childEdge of await resolveDirectEdges(edge.childFileId)) {
      await visit(childEdge, nextPath, nextSeen);
    }
  };

  for (const rootEdge of rootEdges) {
    await visit(rootEdge, [], new Set<string>([rootEdge.ancestorFileId]));
  }
  return out;
}

async function buildBlockBridgeCandidate(
  state: RuntimeState,
  hostFileId: string,
  ownerFileId: string,
  source: string,
  block: ViewerV2BlockMapEntry,
  loadFilePayload: LoadFilePayload,
): Promise<BlockBridgeCandidate> {
  const directEdges = extractBlockDirectIncludeEdges(state, hostFileId, source, block);
  const directTargets = [...new Set(directEdges.map((edge) => edge.childFileId))];
  const closure = await collectRecursiveIncludeTargets(state, directTargets, loadFilePayload);
  const includeChains = (await collectBridgeIncludeChains(state, directEdges, ownerFileId, loadFilePayload))
    .map((edges) => ({
      blockId: block.blockId,
      edges,
    }));
  const chainSignatureKeys = [...new Set(
    includeChains
      .map((chain) => chain.edges.map((edge) => `${edge.ancestorFileId}>${edge.childFileId}`).join("|"))
      .filter(Boolean),
  )].sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" }));
  const shortestChainLength = includeChains.length > 0
    ? Math.min(...includeChains.map((chain) => chain.edges.length || Number.MAX_SAFE_INTEGER))
    : Number.MAX_SAFE_INTEGER;
  const shortestChainSignatureKeys = [...new Set(
    includeChains
      .filter((chain) => chain.edges.length === shortestChainLength)
      .map((chain) => chain.edges.map((edge) => `${edge.ancestorFileId}>${edge.childFileId}`).join("|"))
      .filter(Boolean),
  )].sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" }));
  return {
    block,
    directTargets,
    closure,
    includeChains,
    chainSignatureKeys,
    shortestChainSignatureKeys,
    shortestChainLength,
  };
}

function intersectStringArrays(values: readonly string[][]): string[] {
  if (values.length === 0) {
    return [];
  }
  let current = new Set(values[0] || []);
  for (const candidates of values.slice(1)) {
    const next = new Set<string>();
    for (const candidate of candidates || []) {
      if (current.has(candidate)) {
        next.add(candidate);
      }
    }
    current = next;
  }
  return [...current].sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" }));
}

function unionStringArrays(values: readonly string[][]): string[] {
  return [...new Set(values.flat().map((candidate) => String(candidate || "").trim()).filter(Boolean))]
    .sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" }));
}

function getBlockBridgeCandidateRank(
  ownerFileId: string,
  candidate: BlockBridgeCandidate,
): readonly [number, number, number, number, string] {
  const directMatch = candidate.directTargets.includes(ownerFileId) ? 1 : 0;
  const chainMatch = candidate.includeChains.length > 0 ? 1 : 0;
  const closureMatch = candidate.closure.includes(ownerFileId) ? 1 : 0;
  const shortestChainLength = Number.isFinite(candidate.shortestChainLength)
    ? candidate.shortestChainLength
    : Number.MAX_SAFE_INTEGER;
  return [
    directMatch,
    chainMatch,
    closureMatch,
    -shortestChainLength,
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
  for (let index = 0; index < leftRank.length - 1; index += 1) {
    if (leftRank[index] !== rightRank[index]) {
      return false;
    }
  }
  return true;
}

function compareBlockBridgeCandidates(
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
  return String(leftRank[leftRank.length - 1]).localeCompare(
    String(rightRank[rightRank.length - 1]),
    "en",
    { sensitivity: "base" },
  );
}

function collectCommonShortestAutoBridgeSignatures(
  candidates: readonly BlockBridgeCandidate[],
): string[] {
  if (candidates.length === 0) {
    return [];
  }
  let common = new Set(candidates[0]?.shortestChainSignatureKeys || []);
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

function selectAutoBridgeCandidates(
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

function buildCollapsedCommonBridgeIncludeChains(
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

function buildBridgeProgramLabel(block: ViewerV2BlockMapEntry): string {
  return `${block.startKeyword} ${block.hostStartLine}-${block.hostEndLine}`;
}

function normalizeMacroNames(values: Iterable<string>): string[] {
  return [...new Set(
    [...values]
      .map((value) => String(value || "").trim())
      .filter(Boolean),
  )].sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" }));
}

function extractBlockMacros(source: string, block: ViewerV2BlockMapEntry): string[] {
  const names = new Set<string>();
  for (const rawLine of extractBlockSourceLines(source, block)) {
    const line = String(rawLine || "").replace(/\/\/.*$/, "");
    const pragmaMatch = /^\s*#\s*pragma\s+(multi_compile(?:_[A-Za-z0-9]+)*|shader_feature(?:_[A-Za-z0-9]+)*)\s+(.+)$/.exec(line);
    if (pragmaMatch) {
      const tokens = String(pragmaMatch[2] || "").match(/\b[A-Za-z_][A-Za-z0-9_]*\b/g) || [];
      for (const token of tokens) {
        if (token === "_" || token === "__") continue;
        names.add(token);
      }
    }
    const defineMatch = /^\s*#\s*define\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(line);
    if (defineMatch?.[1]) {
      names.add(defineMatch[1]);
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
        names.add(macroName);
      }
    }
  }
  return normalizeMacroNames(names);
}

function buildOverlaySignature(overlay: ViewerV2AnalysisContextOverlay | null): string {
  if (!overlay) {
    return "none";
  }
  return JSON.stringify({
    hostContext: overlay.hostContext || null,
    extraReachableFileIds: [...new Set(overlay.extraReachableFileIds || [])].sort(),
    extraMacros: normalizeMacroNames(overlay.extraMacros || []),
  });
}

function buildReadOnlyBridgeState(
  fileId: string,
  settings: AnalysisBridgeSettings,
  hostCandidates: AnalysisBridgeOption[],
  manualCandidates: AnalysisBridgeOption[],
  readOnlyReason: AnalysisBridgeResolvedState["readOnlyReason"],
): AnalysisBridgeResolvedState {
  return {
    ownerFileId: fileId,
    applicable: false,
    readOnlyReason,
    settings,
    hostCandidates,
    manualCandidates,
    hostShaderFileId: null,
    hostShaderDisplayPath: null,
    hostProgramBlockId: null,
    hostProgramBlockIds: [],
    hostProgramOptions: [],
    hostProgramResolution: "none",
    strictReady: true,
    overlay: null,
    overlaySignature: "none",
    derivedReachableFileIds: [],
    derivedMacroNames: [],
    bridgeIncludeChains: [],
    dependencyFileIds: [],
  };
}

export function getResolvedAnalysisBridgeState(
  state: RuntimeState,
  fileId: string,
): AnalysisBridgeResolvedState | null {
  return state.analysisBridgeResolvedStateByFileId.get(fileId) || null;
}

export function resolveAnalysisBridgeOverlay(
  state: RuntimeState,
  fileId: string,
): ViewerV2AnalysisContextOverlay | null {
  return getResolvedAnalysisBridgeState(state, fileId)?.overlay || null;
}

export function resolveAnalysisBridgeOverlaySignature(
  state: RuntimeState,
  fileId: string,
): string {
  return getResolvedAnalysisBridgeState(state, fileId)?.overlaySignature || "none";
}

export function isStrictAnalysisBridgeReady(
  state: RuntimeState,
  fileId: string,
): boolean {
  const resolved = getResolvedAnalysisBridgeState(state, fileId);
  return !resolved || resolved.strictReady;
}

export function doesAnalysisBridgeDependOnFile(
  state: RuntimeState,
  ownerFileId: string,
  dependencyFileId: string,
): boolean {
  const dependencySet = new Set(getResolvedAnalysisBridgeState(state, ownerFileId)?.dependencyFileIds || []);
  return dependencySet.has(dependencyFileId);
}

export async function refreshAnalysisBridgeState(
  state: RuntimeState,
  fileId: string,
  loadFilePayload: LoadFilePayload,
): Promise<AnalysisBridgeResolvedState | null> {
  const normalizedFileId = String(fileId || "").trim();
  if (!normalizedFileId) {
    return null;
  }
  const currentFile = state.documentState.filesById.get(normalizedFileId)
    || getVirtualFileById(state.virtualWorkspace, normalizedFileId);
  const settings = resolveAnalysisBridgeSettings(state, normalizedFileId);
  const hostCandidates = collectHostCandidates(state, normalizedFileId);
  const manualCandidates = collectManualCandidates(state, normalizedFileId);

  if (!currentFile) {
    const resolved = buildReadOnlyBridgeState(normalizedFileId, settings, hostCandidates, manualCandidates, "missing");
    state.analysisBridgeResolvedStateByFileId.set(normalizedFileId, resolved);
    return resolved;
  }
  if ((currentFile as { language?: string }).language === "shaderlab") {
    const resolved = buildReadOnlyBridgeState(normalizedFileId, settings, hostCandidates, manualCandidates, "shaderlab");
    state.analysisBridgeResolvedStateByFileId.set(normalizedFileId, resolved);
    return resolved;
  }
  if (!isHlslFamilyFile(normalizedFileId, getFileDisplayPath(state, normalizedFileId))) {
    const resolved = buildReadOnlyBridgeState(normalizedFileId, settings, hostCandidates, manualCandidates, "unsupported");
    state.analysisBridgeResolvedStateByFileId.set(normalizedFileId, resolved);
    return resolved;
  }

  const selectedHostShaderFileId = settings.hostShaderFileId && hostCandidates.some((item) => item.fileId === settings.hostShaderFileId)
    ? settings.hostShaderFileId
    : null;
  const selectedHostDisplayPath = selectedHostShaderFileId ? getFileDisplayPath(state, selectedHostShaderFileId) : null;
  const manualExtraFileIds = settings.manualExtraFileIds
    .filter((candidate) => candidate !== normalizedFileId)
    .filter((candidate) => manualCandidates.some((item) => item.fileId === candidate));
  const programOptions: AnalysisBridgeProgramOption[] = [];
  let hostProgramResolution: AnalysisBridgeHostProgramResolution = "none";
  let selectedProgramBlockId: string | null = null;
  let selectedProgramBlockIds: string[] = [];
  let derivedReachableFileIds = [...manualExtraFileIds];
  let derivedMacroNames: string[] = [];
  let strictReady = true;
  const dependencyFileIds = new Set<string>(manualExtraFileIds);

  if (selectedHostShaderFileId) {
    dependencyFileIds.add(selectedHostShaderFileId);
    try {
      const hostPayload = await loadFilePayload(selectedHostShaderFileId);
      const blockCandidates = (await Promise.all(
        hostPayload.blockMap
          .filter((block) => block.kind === "embedded-hlsl")
          .map((block) => buildBlockBridgeCandidate(
            state,
            selectedHostShaderFileId,
            normalizedFileId,
            hostPayload.source,
            block,
            loadFilePayload,
          )),
      ))
        .filter((candidate) => (
          candidate.directTargets.includes(normalizedFileId)
          || candidate.closure.includes(normalizedFileId)
          || candidate.includeChains.length > 0
        ))
        .sort((left, right) => compareBlockBridgeCandidates(normalizedFileId, left, right));
      for (const candidate of blockCandidates) {
        programOptions.push({
          blockId: candidate.block.blockId,
          label: buildBridgeProgramLabel(candidate.block),
        });
      }
      const includeAllHostPrograms = settings.includeAllHostPrograms && blockCandidates.length > 0;
      const manualProgramBlockId = settings.hostProgramBlockId
        && blockCandidates.some((candidate) => candidate.block.blockId === settings.hostProgramBlockId)
        ? settings.hostProgramBlockId
        : null;
      const autoCandidates = selectAutoBridgeCandidates(normalizedFileId, blockCandidates);
      if (includeAllHostPrograms) {
        hostProgramResolution = "all";
        selectedProgramBlockIds = blockCandidates.map((candidate) => candidate.block.blockId);
      } else if (manualProgramBlockId) {
        hostProgramResolution = "manual";
        selectedProgramBlockId = manualProgramBlockId;
        selectedProgramBlockIds = [manualProgramBlockId];
      } else if (autoCandidates.length === 1) {
        hostProgramResolution = "auto";
        selectedProgramBlockId = autoCandidates[0]?.block.blockId || null;
        selectedProgramBlockIds = selectedProgramBlockId ? [selectedProgramBlockId] : [];
      } else if (autoCandidates.length > 1) {
        hostProgramResolution = "auto";
        selectedProgramBlockIds = autoCandidates.map((candidate) => candidate.block.blockId);
        strictReady = false;
      } else if (blockCandidates.length > 1) {
        hostProgramResolution = "ambiguous";
        strictReady = false;
      } else {
        hostProgramResolution = "none";
        strictReady = false;
      }
      const selectedBlocks = selectedProgramBlockIds.length > 0
        ? blockCandidates.filter((candidate) => selectedProgramBlockIds.includes(candidate.block.blockId))
        : [];
      if (selectedBlocks.length > 0) {
        const useSharedAutoContext = hostProgramResolution === "auto" && selectedBlocks.length > 1;
        const derivedTargets = new Set<string>(manualExtraFileIds);
        const bridgeIncludeChains: AnalysisBridgeIncludeChain[] = useSharedAutoContext
          ? buildCollapsedCommonBridgeIncludeChains(selectedBlocks)
          : [];
        const blockClosureLists = selectedBlocks.map((selectedBlock) =>
          selectedBlock.closure
            .map((targetFileId) => String(targetFileId || "").trim())
            .filter((targetFileId) => !!targetFileId && targetFileId !== normalizedFileId),
        );
        const blockMacroLists = selectedBlocks.map((selectedBlock) => extractBlockMacros(hostPayload.source, selectedBlock.block));
        const derivedBlockTargets = useSharedAutoContext
          ? intersectStringArrays(blockClosureLists)
          : unionStringArrays(blockClosureLists);
        const derivedBlockMacros = useSharedAutoContext
          ? intersectStringArrays(blockMacroLists)
          : unionStringArrays(blockMacroLists);
        for (const selectedBlock of selectedBlocks) {
          for (const targetFileId of selectedBlock.closure) {
            if (targetFileId && targetFileId !== normalizedFileId) {
              dependencyFileIds.add(targetFileId);
            }
          }
          for (const chain of selectedBlock.includeChains) {
            if (!useSharedAutoContext) {
              bridgeIncludeChains.push(chain);
            }
            for (const edge of chain.edges) {
              dependencyFileIds.add(edge.ancestorFileId);
              dependencyFileIds.add(edge.childFileId);
            }
          }
        }
        for (const targetFileId of derivedBlockTargets) {
          derivedTargets.add(targetFileId);
        }
        derivedReachableFileIds = [...derivedTargets]
          .map((targetFileId) => String(targetFileId || "").trim())
          .filter((targetFileId) => !!targetFileId && targetFileId !== normalizedFileId)
          .sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" }));
        derivedMacroNames = normalizeMacroNames(derivedBlockMacros);
        const hostContext = normalizeAnalysisBridgeHostContext({
          mode: "host-bridge",
          ownerFileId: normalizedFileId,
          hostShaderFileId: selectedHostShaderFileId,
          hostProgramBlockId: selectedProgramBlockId,
          hostProgramBlockIds: selectedProgramBlockIds,
          hostProgramResolution,
          includeAllHostPrograms: hostProgramResolution === "all",
          manualExtraFileIds,
          bridgeIncludeChains,
        });
        const overlay: ViewerV2AnalysisContextOverlay = {
          hostContext,
          extraReachableFileIds: derivedReachableFileIds,
          extraMacros: derivedMacroNames,
        };
        const resolved: AnalysisBridgeResolvedState = {
          ownerFileId: normalizedFileId,
          applicable: true,
          readOnlyReason: null,
          settings: {
            hostShaderFileId: selectedHostShaderFileId,
            hostProgramBlockId: selectedProgramBlockId && hostProgramResolution === "manual" ? selectedProgramBlockId : null,
            includeAllHostPrograms: hostProgramResolution === "all",
            manualExtraFileIds,
          },
          hostCandidates,
          manualCandidates,
          hostShaderFileId: selectedHostShaderFileId,
          hostShaderDisplayPath: selectedHostDisplayPath,
          hostProgramBlockId: selectedProgramBlockId,
          hostProgramBlockIds: selectedProgramBlockIds,
          hostProgramOptions: programOptions,
          hostProgramResolution,
          strictReady,
          overlay,
          overlaySignature: buildOverlaySignature(overlay),
          derivedReachableFileIds,
          derivedMacroNames,
          bridgeIncludeChains: hostContext?.bridgeIncludeChains || [],
          dependencyFileIds: [...dependencyFileIds].sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" })),
        };
        state.analysisBridgeResolvedStateByFileId.set(normalizedFileId, resolved);
        return resolved;
      }
    } catch {
      strictReady = false;
    }
  }

  const overlay: ViewerV2AnalysisContextOverlay | null = (
    derivedReachableFileIds.length > 0
    || derivedMacroNames.length > 0
    || selectedHostShaderFileId
    || manualExtraFileIds.length > 0
  )
    ? {
        hostContext: normalizeAnalysisBridgeHostContext({
          mode: "host-bridge",
          ownerFileId: normalizedFileId,
          hostShaderFileId: selectedHostShaderFileId,
          hostProgramBlockId: selectedProgramBlockId,
          hostProgramBlockIds: selectedProgramBlockIds,
          hostProgramResolution,
          includeAllHostPrograms: hostProgramResolution === "all",
          manualExtraFileIds,
          bridgeIncludeChains: [],
        }),
        extraReachableFileIds: derivedReachableFileIds,
        extraMacros: derivedMacroNames,
      }
    : null;

  const resolved: AnalysisBridgeResolvedState = {
    ownerFileId: normalizedFileId,
    applicable: true,
    readOnlyReason: null,
    settings: {
      hostShaderFileId: selectedHostShaderFileId,
      hostProgramBlockId: selectedProgramBlockId && hostProgramResolution === "manual" ? selectedProgramBlockId : null,
      includeAllHostPrograms: hostProgramResolution === "all",
      manualExtraFileIds,
    },
    hostCandidates,
    manualCandidates,
    hostShaderFileId: selectedHostShaderFileId,
    hostShaderDisplayPath: selectedHostDisplayPath,
    hostProgramBlockId: selectedProgramBlockId,
    hostProgramBlockIds: selectedProgramBlockIds,
    hostProgramOptions: programOptions,
    hostProgramResolution,
    strictReady,
    overlay,
    overlaySignature: buildOverlaySignature(overlay),
    derivedReachableFileIds,
    derivedMacroNames,
    bridgeIncludeChains: [],
    dependencyFileIds: [...dependencyFileIds].sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" })),
  };
  state.analysisBridgeResolvedStateByFileId.set(normalizedFileId, resolved);
  return resolved;
}
