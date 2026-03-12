import type { ViewerV2BlockMapEntry, ViewerV2FilePayload } from "../types";
import {
  getVirtualFileById,
  getVirtualFileByPath,
  getVirtualFilePathFromId,
  isVirtualFileId,
  listVirtualWorkspaceFiles,
} from "../state/virtual-workspace-state";
import { normalizeIncludeLiteral } from "../worker/include-graph-utils";
import type {
  AnalysisBridgeIncludeChain,
  AnalysisBridgeIncludeChainEdge,
} from "../shared/analysis-bridge-host-context";
import type {
  AnalysisBridgeOption,
  RuntimeState,
} from "./runtime-state";

export type AnalysisBridgeLoadFilePayload = (fileId: string) => Promise<ViewerV2FilePayload>;

type DirectIncludeEdge = AnalysisBridgeIncludeChainEdge;

export type BlockBridgeCandidate = {
  block: ViewerV2BlockMapEntry;
  directTargets: string[];
  closure: string[];
  includeChains: AnalysisBridgeIncludeChain[];
  chainSignatureKeys: string[];
  shortestChainSignatureKeys: string[];
  shortestChainLength: number;
};

const ANALYSIS_BRIDGE_HLSL_EXTENSIONS = new Set([".hlsl", ".hlsli", ".cginc"]);

export function getAnalysisBridgeFileDisplayPath(state: RuntimeState, fileId: string): string {
  if (isVirtualFileId(fileId)) {
    return getVirtualFileById(state.virtualWorkspace, fileId)?.path || fileId;
  }
  return state.documentState.filesById.get(fileId)?.displayPath || fileId;
}

export function isHlslFamilyFile(fileId: string, displayPath: string): boolean {
  const lower = String(displayPath || fileId || "").toLowerCase();
  return [...ANALYSIS_BRIDGE_HLSL_EXTENSIONS].some((ext) => lower.endsWith(ext));
}

export function collectHostCandidates(state: RuntimeState, ownerFileId: string): AnalysisBridgeOption[] {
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

export function collectManualCandidates(state: RuntimeState, ownerFileId: string): AnalysisBridgeOption[] {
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
  loadFilePayload: AnalysisBridgeLoadFilePayload,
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
  loadFilePayload: AnalysisBridgeLoadFilePayload,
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

export async function buildBlockBridgeCandidate(
  state: RuntimeState,
  hostFileId: string,
  ownerFileId: string,
  source: string,
  block: ViewerV2BlockMapEntry,
  loadFilePayload: AnalysisBridgeLoadFilePayload,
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
