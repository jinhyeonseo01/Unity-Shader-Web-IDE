import type {
  ViewerV2AnalysisContextOverlay,
} from "../types";
import {
  resolveAnalysisBridgeOverlay,
  resolveAnalysisBridgeOverlaySignature,
} from "./analysis-context-bridge";
import { getEnabledHighlightMacroList } from "./highlight-macro-state";
import { getLiveModelForFile, getTrackedModelFileIds, getTrackedModelVersion } from "./model-registry";
import { markPreciseAnalysisState } from "./runtime-state";
import type {
  FilePreciseAnalysisState,
  PreciseActiveIncludeTargetsState,
  PreciseAnalysisStatus,
  PreciseDemandCompletenessState,
  PreciseOverlayCoverageState,
  RuntimeState,
} from "./runtime-state";
import type {
  InteractiveAccuracyDecision,
  StrictOverlayTargetList,
} from "./preprocess-analysis-types";
import {
  buildPreciseInteractiveMeta,
} from "./preprocess-analysis-types";
import { traceRuntime } from "../runtime-trace";

export function collectTransitiveIncludeTargets(
  includeTargetsBySource: Map<string, Set<string>>,
  rootFileId: string,
  maxTargets = 220,
): string[] {
  const out = new Set<string>();
  const queue = [...(includeTargetsBySource.get(rootFileId) || [])];
  while (queue.length > 0 && out.size < maxTargets) {
    const next = queue.shift() || "";
    if (!next || out.has(next)) continue;
    out.add(next);
    const children = includeTargetsBySource.get(next);
    if (!children) continue;
    for (const child of children) queue.push(child);
  }
  return [...out];
}

function collectDirectIncludeTargets(
  includeTargetsBySource: Map<string, Set<string>>,
  rootFileId: string,
): string[] {
  const ordered = new Set<string>();
  for (const targetFileId of includeTargetsBySource.get(rootFileId) || []) {
    const normalized = String(targetFileId || "").trim();
    if (!normalized || normalized === rootFileId) {
      continue;
    }
    ordered.add(normalized);
  }
  return [...ordered];
}

export type RootWarmupTargetPlan = {
  plannerMode: "direct-plus-augment";
  plannerModeReason: "default" | "sticky-augment";
  targetFileIds: string[];
  directTargetFileIds: string[];
  directTargetCount: number;
  stickyAugmentTargetCount: number;
  rawClosureTargetCount: number;
};

export function resolvePreciseAnalysisState(
  state: RuntimeState,
  fileId: string,
): FilePreciseAnalysisState | null {
  return state.preciseAnalysisStateByFileId.get(fileId) || null;
}

export function buildHighlightAnalysisWarmupKey(state: RuntimeState, fileId: string): string {
  getLiveModelForFile(state, fileId);
  const version = getTrackedModelVersion(state, fileId);
  const enabledMacros = getEnabledHighlightMacroList(state).join("\u0001");
  const bridgeSignature = resolveAnalysisBridgeOverlaySignature(state, fileId);
  return `${state.preciseBranchTrackingEnabled ? "precise" : "fast"}\u0000${fileId}\u0000${version}\u0000${enabledMacros}\u0000${bridgeSignature}`;
}

export function isPreciseAnalysisReadyForFile(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
): boolean {
  const current = resolvePreciseAnalysisState(state, fileId);
  if (!!current && current.status === "precise-ready" && current.analysisKey === analysisKey) {
    return true;
  }
  return reconcilePreciseReadyAnalysisKey(state, fileId, analysisKey);
}

function reconcilePreciseReadyAnalysisKey(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
): boolean {
  const current = resolvePreciseAnalysisState(state, fileId);
  if (!current || current.status !== "precise-ready" || current.analysisKey === analysisKey) {
    return false;
  }
  if (current.version !== getTrackedModelVersion(state, fileId)) {
    return false;
  }
  const completeness = resolvePreciseDemandCompletenessState(state, fileId, analysisKey);
  const activeIncludeTargetsState = state.preciseActiveIncludeTargetsByFileId.get(fileId) || null;
  const overlayMacroState = state.preciseOverlayMacroStateByFileId.get(fileId) || null;
  const overlayCoverageState = state.interactiveOverlayCoverageByFileId.get(fileId) || null;
  const hasCurrentKeyArtifacts = !!completeness && (
    activeIncludeTargetsState?.analysisKey === analysisKey
    || overlayMacroState?.analysisKey === analysisKey
    || overlayCoverageState?.analysisKey === analysisKey
  );
  if (!hasCurrentKeyArtifacts) {
    return false;
  }
  traceRuntime("highlight", "precise-ready-analysis-key-reconciled", {
    fileId,
    previousAnalysisKey: current.analysisKey || null,
    nextAnalysisKey: analysisKey,
    version: current.version,
  });
  markPreciseAnalysisState(state, fileId, "precise-ready", analysisKey, current.version, current.taskId);
  return true;
}

export function resolveRootWarmupPlannerAugmentTargets(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
): string[] {
  const current = state.rootWarmupPlannerStateByFileId.get(fileId) || null;
  if (!current || current.analysisKey !== analysisKey) {
    return [];
  }
  return [...current.augmentTargetFileIds];
}

export function storeRootWarmupPlannerAugmentTargets(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
  augmentTargetFileIds: Iterable<string>,
): void {
  const ordered = new Set<string>();
  for (const targetFileId of augmentTargetFileIds) {
    const normalized = String(targetFileId || "").trim();
    if (!normalized || normalized === fileId || !state.documentState.filesById.has(normalized)) {
      continue;
    }
    ordered.add(normalized);
  }
  state.rootWarmupPlannerStateByFileId.set(fileId, {
    analysisKey,
    augmentTargetFileIds: [...ordered],
  });
}

export function planRootWarmupTargets(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
  maxTargets = 240,
): RootWarmupTargetPlan {
  const filterKnownTargets = (targets: Iterable<string>): string[] => {
    const ordered = new Set<string>();
    for (const targetFileId of targets) {
      const normalized = String(targetFileId || "").trim();
      if (!normalized || normalized === fileId || !state.documentState.filesById.has(normalized)) {
        continue;
      }
      ordered.add(normalized);
    }
    return [...ordered];
  };

  const directTargets = filterKnownTargets(collectDirectIncludeTargets(state.includeTargetsBySource, fileId));
  const rawClosureTargets = filterKnownTargets(collectTransitiveIncludeTargets(state.includeTargetsBySource, fileId, maxTargets));
  const stickyAugmentTargets = filterKnownTargets(resolveRootWarmupPlannerAugmentTargets(state, fileId, analysisKey));
  const staged = new Set<string>(directTargets);
  for (const targetFileId of stickyAugmentTargets) {
    staged.add(targetFileId);
  }
  const stageATargets = [...staged];
  return {
    plannerMode: "direct-plus-augment",
    plannerModeReason: stickyAugmentTargets.length > 0 ? "sticky-augment" : "default",
    targetFileIds: stageATargets,
    directTargetFileIds: directTargets,
    directTargetCount: directTargets.length,
    stickyAugmentTargetCount: stickyAugmentTargets.length,
    rawClosureTargetCount: rawClosureTargets.length,
  };
}

export function resolvePreciseDemandCompletenessState(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
): PreciseDemandCompletenessState | null {
  const current = state.preciseDemandCompletenessByFileId.get(fileId) || null;
  if (!current || current.analysisKey !== analysisKey) {
    return null;
  }
  return current;
}

export function storePreciseDemandCompletenessState(
  state: RuntimeState,
  fileId: string,
  value: PreciseDemandCompletenessState,
): void {
  state.preciseDemandCompletenessByFileId.set(fileId, {
    analysisKey: value.analysisKey,
    requiredSourceComplete: value.requiredSourceComplete === true,
    requiredSourceMissingCount: Math.max(0, Number(value.requiredSourceMissingCount || 0)),
    missingRequiredSourceFileIds: [...new Set(
      (value.missingRequiredSourceFileIds || [])
        .map((targetFileId) => String(targetFileId || "").trim())
        .filter(Boolean),
    )],
    exactMissingRoundCount: Math.max(0, Number(value.exactMissingRoundCount || 0)),
    demandCompleteness: value.demandCompleteness,
  });
}

export function markAllOpenPreciseAnalysisStates(
  state: RuntimeState,
  status: PreciseAnalysisStatus,
): void {
  for (const fileId of getTrackedModelFileIds(state)) {
    const version = getTrackedModelVersion(state, fileId);
    markPreciseAnalysisState(state, fileId, status, null, version);
  }
}

function normalizeOverlayMacroNames(values: Iterable<unknown>): string[] {
  return [...new Set(
    [...values]
      .map((value) => String(value || "").trim())
      .filter(Boolean),
  )].sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" }));
}

export function extractOverlayMacroNamesFromSnapshot(
  snapshot: { activeDefineTable?: Array<{ name?: unknown }> } | null | undefined,
): string[] {
  return normalizeOverlayMacroNames(
    Array.isArray(snapshot?.activeDefineTable)
      ? snapshot.activeDefineTable.map((entry) => entry?.name)
      : [],
  );
}

export function extractActiveIncludeTargetsFromSnapshot(
  snapshot: { includeDirectives?: Array<{ active?: unknown; targetFileId?: unknown }> } | null | undefined,
  fileId: string,
): string[] {
  const directives = Array.isArray(snapshot?.includeDirectives) ? snapshot.includeDirectives : [];
  const ordered = new Set<string>();
  for (const directive of directives) {
    if (directive?.active !== true) {
      continue;
    }
    const targetFileId = String(directive?.targetFileId || "").trim();
    if (!targetFileId || targetFileId === fileId) {
      continue;
    }
    ordered.add(targetFileId);
  }
  return [...ordered];
}

export function resolvePreciseOverlayMacroNames(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
): string[] {
  const current = state.preciseOverlayMacroStateByFileId.get(fileId) || null;
  if (!current || current.analysisKey !== analysisKey) {
    return [];
  }
  return [...current.macroNames];
}

export function resolvePreciseActiveIncludeTargets(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
): string[] {
  const current = state.preciseActiveIncludeTargetsByFileId.get(fileId) || null;
  if (!current || current.analysisKey !== analysisKey) {
    return [];
  }
  return [...current.fileIds];
}

export function storePreciseActiveIncludeTargets(
  state: RuntimeState,
  fileId: string,
  value: PreciseActiveIncludeTargetsState,
): void {
  state.preciseActiveIncludeTargetsByFileId.set(fileId, {
    analysisKey: value.analysisKey,
    fileIds: [...value.fileIds],
  });
}

export function resolveInteractiveOverlayCoverage(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
): string[] {
  const current = state.interactiveOverlayCoverageByFileId.get(fileId) || null;
  if (!current || current.analysisKey !== analysisKey) {
    return [];
  }
  return [...current.readyFileIds];
}

export function storeInteractiveOverlayCoverage(
  state: RuntimeState,
  fileId: string,
  value: PreciseOverlayCoverageState,
): void {
  state.interactiveOverlayCoverageByFileId.set(fileId, {
    analysisKey: value.analysisKey,
    readyFileIds: [...value.readyFileIds],
  });
}

export function markInteractiveOverlayTargetCovered(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
  targetFileId: string,
): void {
  const merged = new Set<string>(resolveInteractiveOverlayCoverage(state, fileId, analysisKey));
  if (targetFileId) {
    merged.add(targetFileId);
  }
  storeInteractiveOverlayCoverage(state, fileId, {
    analysisKey,
    readyFileIds: [...merged],
  });
}

export function normalizeRequestedOverlayTargets(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
  requestedTargetFileIds?: StrictOverlayTargetList,
): string[] {
  const activeTargets = new Set(
    resolvePreciseActiveIncludeTargets(state, fileId, analysisKey)
      .filter((target) => target !== fileId && state.documentState.filesById.has(target)),
  );
  if (requestedTargetFileIds === undefined) {
    return [...activeTargets];
  }
  const out = new Set<string>();
  for (const requestedTargetFileId of requestedTargetFileIds || []) {
    const normalized = String(requestedTargetFileId || "").trim();
    if (!normalized || !activeTargets.has(normalized)) {
      continue;
    }
    out.add(normalized);
  }
  return [...out];
}

export function isRequestedOverlayCovered(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
  requestedTargetFileIds?: StrictOverlayTargetList,
): boolean {
  const requestedTargets = normalizeRequestedOverlayTargets(state, fileId, analysisKey, requestedTargetFileIds);
  if (requestedTargets.length === 0) {
    return true;
  }
  const covered = new Set(resolveInteractiveOverlayCoverage(state, fileId, analysisKey));
  return requestedTargets.every((target) => covered.has(target));
}

export function clearInteractiveOverlayStateForFile(state: RuntimeState, fileId: string): void {
  state.interactiveOverlayCoverageByFileId.delete(fileId);
  state.preciseOverlayMacroStateByFileId.delete(fileId);
  state.preciseActiveIncludeTargetsByFileId.delete(fileId);
  state.rootWarmupPlannerStateByFileId.delete(fileId);
  state.preciseDemandCompletenessByFileId.delete(fileId);
}

export function clearAllInteractiveOverlayState(state: RuntimeState): void {
  state.interactiveOverlayCoverageByFileId.clear();
  state.preciseOverlayMacroStateByFileId.clear();
  state.preciseActiveIncludeTargetsByFileId.clear();
  state.rootWarmupPlannerStateByFileId.clear();
  state.preciseDemandCompletenessByFileId.clear();
}

export function buildInteractiveAnalysisOverlay(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
  requestedTargetFileIds?: StrictOverlayTargetList,
): ViewerV2AnalysisContextOverlay | null {
  const bridgeOverlay = resolveAnalysisBridgeOverlay(state, fileId);
  const extraReachableFileIds = normalizeRequestedOverlayTargets(state, fileId, analysisKey, requestedTargetFileIds);
  const extraMacros = resolvePreciseOverlayMacroNames(state, fileId, analysisKey);
  const mergedReachable = [...new Set([
    ...(bridgeOverlay?.extraReachableFileIds || []),
    ...extraReachableFileIds,
  ])];
  const mergedMacros = [...new Set([
    ...(bridgeOverlay?.extraMacros || []),
    ...extraMacros,
  ])];
  if (requestedTargetFileIds !== undefined && extraReachableFileIds.length === 0 && !bridgeOverlay) {
    return null;
  }
  if (mergedReachable.length === 0 && mergedMacros.length === 0 && !bridgeOverlay?.hostContext) {
    return null;
  }
  return {
    hostContext: bridgeOverlay?.hostContext || null,
    extraReachableFileIds: mergedReachable,
    extraMacros: mergedMacros,
  };
}

export function buildBestEffortPreciseAnalysisOverlay(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
  requestedTargetFileIds?: StrictOverlayTargetList,
): ViewerV2AnalysisContextOverlay | null {
  if (resolveOverlayReadyForFile(state, fileId, analysisKey, requestedTargetFileIds)) {
    return buildInteractiveAnalysisOverlay(state, fileId, analysisKey, requestedTargetFileIds);
  }
  return resolveAnalysisBridgeOverlay(state, fileId);
}

export function requiresInteractiveOverlayPriming(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
  requestedTargetFileIds?: StrictOverlayTargetList,
): boolean {
  return normalizeRequestedOverlayTargets(state, fileId, analysisKey, requestedTargetFileIds).length > 0;
}

export function resolveOverlayReadyForFile(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
  requestedTargetFileIds?: StrictOverlayTargetList,
): boolean {
  return !requiresInteractiveOverlayPriming(state, fileId, analysisKey, requestedTargetFileIds)
    || isRequestedOverlayCovered(state, fileId, analysisKey, requestedTargetFileIds);
}

export function buildRootPreciseDecision(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
): InteractiveAccuracyDecision | null {
  if (!isPreciseAnalysisReadyForFile(state, fileId, analysisKey)) {
    return null;
  }
  return {
    proceed: true,
    meta: buildPreciseInteractiveMeta(),
    analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
  };
}

export function buildPreciseInteractiveDecision(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
  options?: {
    requireOverlayReady?: boolean;
    requestedOverlayTargets?: StrictOverlayTargetList;
  },
): InteractiveAccuracyDecision | null {
  if (!isPreciseAnalysisReadyForFile(state, fileId, analysisKey)) {
    return null;
  }
  const overlayReady = resolveOverlayReadyForFile(
    state,
    fileId,
    analysisKey,
    options?.requestedOverlayTargets,
  );
  if (options?.requireOverlayReady && !overlayReady) {
    return null;
  }
  return {
    proceed: true,
    meta: buildPreciseInteractiveMeta(),
    analysisOverlay: buildBestEffortPreciseAnalysisOverlay(
      state,
      fileId,
      analysisKey,
      options?.requestedOverlayTargets,
    ),
  };
}
