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
  AnalysisBridgeHostProgramResolution,
  AnalysisBridgeOption,
  AnalysisBridgeProgramOption,
  AnalysisBridgeResolvedState,
  AnalysisBridgeSettings,
  RuntimeState,
} from "./runtime-state";

type LoadFilePayload = (fileId: string) => Promise<ViewerV2FilePayload>;

const ANALYSIS_BRIDGE_HLSL_EXTENSIONS = new Set([".hlsl", ".hlsli", ".cginc"]);

function normalizeAnalysisBridgeSettings(
  settings: Partial<AnalysisBridgeSettings> | null | undefined,
): AnalysisBridgeSettings {
  return {
    hostShaderFileId: String(settings?.hostShaderFileId || "").trim() || null,
    hostProgramBlockId: String(settings?.hostProgramBlockId || "").trim() || null,
    manualExtraFileIds: [...new Set(
      (Array.isArray(settings?.manualExtraFileIds) ? settings?.manualExtraFileIds : [])
        .map((fileId) => String(fileId || "").trim())
        .filter(Boolean),
    )],
  };
}

export function createDefaultAnalysisBridgeSettings(): AnalysisBridgeSettings {
  return {
    hostShaderFileId: null,
    hostProgramBlockId: null,
    manualExtraFileIds: [],
  };
}

export function isAnalysisBridgeSettingsEmpty(settings: AnalysisBridgeSettings | null | undefined): boolean {
  return !settings?.hostShaderFileId && !settings?.hostProgramBlockId && (settings?.manualExtraFileIds.length || 0) === 0;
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

function collectTransitiveIncludeTargets(
  includeTargetsBySource: Map<string, Set<string>>,
  rootFileId: string,
): string[] {
  const out = new Set<string>();
  const queue = [...(includeTargetsBySource.get(rootFileId) || [])];
  while (queue.length > 0) {
    const next = String(queue.shift() || "").trim();
    if (!next || out.has(next)) continue;
    out.add(next);
    const children = includeTargetsBySource.get(next);
    if (!children) continue;
    for (const child of children) {
      queue.push(child);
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

function collectBlockDirectIncludeTargets(
  state: RuntimeState,
  hostFileId: string,
  source: string,
  block: ViewerV2BlockMapEntry,
): string[] {
  const out = new Set<string>();
  for (const line of extractBlockSourceLines(source, block)) {
    const match = /^\s*#\s*(include|include_with_pragmas)\s+(?:"([^"]+)"|<([^>]+)>)/.exec(line);
    if (!match) continue;
    const targetFileId = resolveIncludeTargetForLiteral(state, hostFileId, match[2] || match[3] || "");
    if (!targetFileId || targetFileId === hostFileId) continue;
    out.add(targetFileId);
  }
  return [...out];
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
    hostProgramOptions: [],
    hostProgramResolution: "none",
    strictReady: true,
    overlay: null,
    overlaySignature: "none",
    derivedReachableFileIds: [],
    derivedMacroNames: [],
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
  let derivedReachableFileIds = [...manualExtraFileIds];
  let derivedMacroNames: string[] = [];
  let strictReady = true;
  const dependencyFileIds = new Set<string>(manualExtraFileIds);

  if (selectedHostShaderFileId) {
    dependencyFileIds.add(selectedHostShaderFileId);
    try {
      const hostPayload = await loadFilePayload(selectedHostShaderFileId);
      const blockCandidates = hostPayload.blockMap
        .filter((block) => block.kind === "embedded-hlsl")
        .map((block) => {
          const directTargets = collectBlockDirectIncludeTargets(state, selectedHostShaderFileId, hostPayload.source, block);
          const closure = new Set<string>(directTargets);
          for (const targetFileId of directTargets) {
            for (const transitive of collectTransitiveIncludeTargets(state.includeTargetsBySource, targetFileId)) {
              closure.add(transitive);
            }
          }
          return {
            block,
            directTargets,
            closure: [...closure],
          };
        })
        .filter((candidate) => candidate.directTargets.includes(normalizedFileId) || candidate.closure.includes(normalizedFileId));
      for (const candidate of blockCandidates) {
        programOptions.push({
          blockId: candidate.block.blockId,
          label: buildBridgeProgramLabel(candidate.block),
        });
      }
      const manualProgramBlockId = settings.hostProgramBlockId
        && blockCandidates.some((candidate) => candidate.block.blockId === settings.hostProgramBlockId)
        ? settings.hostProgramBlockId
        : null;
      if (manualProgramBlockId) {
        hostProgramResolution = "manual";
        selectedProgramBlockId = manualProgramBlockId;
      } else if (blockCandidates.length === 1) {
        hostProgramResolution = "auto";
        selectedProgramBlockId = blockCandidates[0]?.block.blockId || null;
      } else if (blockCandidates.length > 1) {
        hostProgramResolution = "ambiguous";
        strictReady = false;
      } else {
        hostProgramResolution = "none";
        strictReady = false;
      }
      const selectedBlock = selectedProgramBlockId
        ? blockCandidates.find((candidate) => candidate.block.blockId === selectedProgramBlockId) || null
        : null;
      if (selectedBlock) {
        for (const targetFileId of selectedBlock.closure) {
          if (targetFileId && targetFileId !== normalizedFileId) {
            dependencyFileIds.add(targetFileId);
          }
        }
        derivedReachableFileIds = [...new Set(
          [...selectedBlock.closure, ...manualExtraFileIds]
            .map((targetFileId) => String(targetFileId || "").trim())
            .filter((targetFileId) => !!targetFileId && targetFileId !== normalizedFileId),
        )].sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" }));
        derivedMacroNames = extractBlockMacros(hostPayload.source, selectedBlock.block);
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
        hostContext: {
          mode: "host-bridge",
          ownerFileId: normalizedFileId,
          hostShaderFileId: selectedHostShaderFileId,
          hostProgramBlockId: selectedProgramBlockId,
          hostProgramResolution,
          manualExtraFileIds,
        },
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
      manualExtraFileIds,
    },
    hostCandidates,
    manualCandidates,
    hostShaderFileId: selectedHostShaderFileId,
    hostShaderDisplayPath: selectedHostDisplayPath,
    hostProgramBlockId: selectedProgramBlockId,
    hostProgramOptions: programOptions,
    hostProgramResolution,
    strictReady,
    overlay,
    overlaySignature: buildOverlaySignature(overlay),
    derivedReachableFileIds,
    derivedMacroNames,
    dependencyFileIds: [...dependencyFileIds].sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" })),
  };
  state.analysisBridgeResolvedStateByFileId.set(normalizedFileId, resolved);
  return resolved;
}
