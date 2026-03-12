import type { ViewerV2AnalysisContextOverlay } from "../types";
import { getVirtualFileById } from "../state/virtual-workspace-state";
import type {
  AnalysisBridgeHostProgramResolution,
  AnalysisBridgeIncludeChain,
} from "../shared/analysis-bridge-host-context";
import { normalizeAnalysisBridgeHostContext } from "../shared/analysis-bridge-host-context";
import {
  resolveAnalysisBridgeSettings,
} from "./analysis-bridge-settings";
import {
  type AnalysisBridgeLoadFilePayload,
  buildBlockBridgeCandidate,
  collectHostCandidates,
  collectManualCandidates,
  getAnalysisBridgeFileDisplayPath,
  isHlslFamilyFile,
} from "./analysis-context-bridge-candidates";
import {
  buildAnalysisBridgeOverlaySignature,
  buildBridgeProgramLabel,
  buildCollapsedCommonBridgeIncludeChains,
  compareBlockBridgeCandidates,
  extractBlockMacros,
  intersectStringArrays,
  normalizeAnalysisBridgeMacroNames,
  selectAutoBridgeCandidates,
  unionStringArrays,
} from "./analysis-context-bridge-derive";
import type {
  AnalysisBridgeOption,
  AnalysisBridgeProgramOption,
  AnalysisBridgeResolvedState,
  AnalysisBridgeSettings,
  RuntimeState,
} from "./runtime-state";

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

function buildApplicableBridgeState(params: {
  ownerFileId: string;
  settings: AnalysisBridgeSettings;
  hostCandidates: AnalysisBridgeOption[];
  manualCandidates: AnalysisBridgeOption[];
  hostShaderFileId: string | null;
  hostShaderDisplayPath: string | null;
  hostProgramBlockId: string | null;
  hostProgramBlockIds: string[];
  hostProgramOptions: AnalysisBridgeProgramOption[];
  hostProgramResolution: AnalysisBridgeHostProgramResolution;
  strictReady: boolean;
  overlay: ViewerV2AnalysisContextOverlay | null;
  derivedReachableFileIds: string[];
  derivedMacroNames: string[];
  bridgeIncludeChains: AnalysisBridgeIncludeChain[];
  dependencyFileIds: Iterable<string>;
}): AnalysisBridgeResolvedState {
  return {
    ownerFileId: params.ownerFileId,
    applicable: true,
    readOnlyReason: null,
    settings: params.settings,
    hostCandidates: params.hostCandidates,
    manualCandidates: params.manualCandidates,
    hostShaderFileId: params.hostShaderFileId,
    hostShaderDisplayPath: params.hostShaderDisplayPath,
    hostProgramBlockId: params.hostProgramBlockId,
    hostProgramBlockIds: params.hostProgramBlockIds,
    hostProgramOptions: params.hostProgramOptions,
    hostProgramResolution: params.hostProgramResolution,
    strictReady: params.strictReady,
    overlay: params.overlay,
    overlaySignature: buildAnalysisBridgeOverlaySignature(params.overlay),
    derivedReachableFileIds: params.derivedReachableFileIds,
    derivedMacroNames: params.derivedMacroNames,
    bridgeIncludeChains: params.bridgeIncludeChains,
    dependencyFileIds: [...params.dependencyFileIds].sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" })),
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
  loadFilePayload: AnalysisBridgeLoadFilePayload,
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
  if (!isHlslFamilyFile(normalizedFileId, getAnalysisBridgeFileDisplayPath(state, normalizedFileId))) {
    const resolved = buildReadOnlyBridgeState(normalizedFileId, settings, hostCandidates, manualCandidates, "unsupported");
    state.analysisBridgeResolvedStateByFileId.set(normalizedFileId, resolved);
    return resolved;
  }

  const selectedHostShaderFileId = settings.hostShaderFileId && hostCandidates.some((item) => item.fileId === settings.hostShaderFileId)
    ? settings.hostShaderFileId
    : null;
  const selectedHostDisplayPath = selectedHostShaderFileId ? getAnalysisBridgeFileDisplayPath(state, selectedHostShaderFileId) : null;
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
        derivedMacroNames = normalizeAnalysisBridgeMacroNames(derivedBlockMacros);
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
        const resolved = buildApplicableBridgeState({
          ownerFileId: normalizedFileId,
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
          derivedReachableFileIds,
          derivedMacroNames,
          bridgeIncludeChains: hostContext?.bridgeIncludeChains || [],
          dependencyFileIds,
        });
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

  const resolved = buildApplicableBridgeState({
    ownerFileId: normalizedFileId,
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
    derivedReachableFileIds,
    derivedMacroNames,
    bridgeIncludeChains: [],
    dependencyFileIds,
  });
  state.analysisBridgeResolvedStateByFileId.set(normalizedFileId, resolved);
  return resolved;
}
