import type {
  LSHighlightAnalysisProgressPayload,
  LSInactiveBranchRangesResponse,
  LSDocumentSnapshot,
} from "../ls/protocol";
import { isBuiltInHighlightMacro } from "../highlight-macro-controls";
import {
  getEnabledHighlightMacroList,
  isEffectiveInactiveBranchRangeDimmingEnabled,
  rememberSavedCustomHighlightMacros,
} from "./highlight-macro-state";
import { traceRuntime } from "../runtime-trace";
import { getLiveModelForFile, getTrackedModelFileIds, getTrackedModelVersion } from "./model-registry";
import { markPreciseAnalysisState } from "./runtime-state";
import type { RuntimeState } from "./runtime-state";
import type { HighlightPreprocessAnalysisDeps } from "./preprocess-analysis-types";
import { resolveAnalysisBridgeOverlay } from "./analysis-context-bridge";
import {
  collectTransitiveIncludeTargets,
  buildHighlightAnalysisWarmupKey,
  clearAllInteractiveOverlayState,
  extractActiveIncludeTargetsFromSnapshot,
  extractOverlayMacroNamesFromSnapshot,
  markAllOpenPreciseAnalysisStates,
  markInteractiveOverlayTargetCovered,
  normalizeRequestedOverlayTargets,
  planRootWarmupTargets,
  resolvePreciseOverlayMacroNames,
  storeRootWarmupPlannerAugmentTargets,
  storeInteractiveOverlayCoverage,
  storePreciseActiveIncludeTargets,
  storePreciseDemandCompletenessState,
} from "./preprocess-overlay-state";
import { PREPROCESS_TASK_PRIORITY_USER_BLOCKING, PREPROCESS_TASK_PRIORITY_USER_VISIBLE } from "./constants";
import type { PreciseDemandCompletenessMode } from "./runtime-state";

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

const MAX_PRECISE_WARMUP_EXACT_MISSING_ROUNDS = 3;
const MAX_STRICT_COMPLETE_EXACT_MISSING_ROUNDS = 12;

export function createPreciseSnapshotSyncController(
  state: RuntimeState,
  deps: HighlightPreprocessAnalysisDeps,
  callbacks: {
    bumpHighlightAnalysisProgressCount: (delta?: number) => void;
    scheduleActiveFilePrecisePreparation: (priority?: number) => void;
    requestPreciseAnalysisWarmupForFile: (
      fileId: string,
      options?: {
        priority?: number;
        progressToken?: string | null;
        popupPolicy?: "none" | "auto" | "immediate";
        force?: boolean;
        demandCompleteness?: PreciseDemandCompletenessMode;
      },
    ) => Promise<void>;
  },
) {
  const automaticStrictFollowupCountByWarmupKey = new Map<string, number>();

  function buildWarmupKey(fileId: string, analysisKey: string): string {
    return `${fileId}\u0000${analysisKey}`;
  }

  function shouldScheduleAutomaticStrictFollowupWarmup(
    fileId: string,
    analysisKey: string,
  ): boolean {
    const warmupKey = buildWarmupKey(fileId, analysisKey);
    const currentFollowupCount = automaticStrictFollowupCountByWarmupKey.get(warmupKey) || 0;
    return !(
      currentFollowupCount >= 1
      || !state.preciseBranchTrackingEnabled
      || !state.backgroundPrecisePreparationEnabled
      || state.documentState.currentFileId !== fileId
      || buildHighlightAnalysisWarmupKey(state, fileId) !== analysisKey
    );
  }

  function scheduleCurrentFileStrictFollowupWarmup(
    fileId: string,
    analysisKey: string,
    priority: number,
    detail: {
      requiredSourceMissingCount: number;
      exactMissingRoundCount: number;
      stoppedByNoProgress: boolean;
      stoppedByRoundCap: boolean;
    },
  ): void {
    if (!shouldScheduleAutomaticStrictFollowupWarmup(fileId, analysisKey)) {
      return;
    }
    const warmupKey = buildWarmupKey(fileId, analysisKey);
    const currentFollowupCount = automaticStrictFollowupCountByWarmupKey.get(warmupKey) || 0;
    automaticStrictFollowupCountByWarmupKey.set(warmupKey, currentFollowupCount + 1);
    traceRuntime("highlight", "precise-warmup-incomplete-current-followup-scheduled", {
      fileId,
      analysisKey,
      priority,
      followupCount: currentFollowupCount + 1,
      ...detail,
    });
    window.setTimeout(() => {
      if (
        !state.preciseBranchTrackingEnabled
        || !state.backgroundPrecisePreparationEnabled
        || state.documentState.currentFileId !== fileId
        || buildHighlightAnalysisWarmupKey(state, fileId) !== analysisKey
      ) {
        return;
      }
      void callbacks.requestPreciseAnalysisWarmupForFile(fileId, {
        priority: Math.max(PREPROCESS_TASK_PRIORITY_USER_VISIBLE, priority),
        popupPolicy: "none",
        demandCompleteness: "strict-complete",
      }).catch((error) => {
        console.warn("[shader-viewer-v2] strict follow-up warmup failed", {
          fileId,
          analysisKey,
          error,
        });
      });
    }, 0);
  }

  function clearAutomaticStrictFollowupState(): void {
    automaticStrictFollowupCountByWarmupKey.clear();
  }

  async function refreshHighlightMacroContextCatalog(): Promise<void> {
    const currentFileId = state.documentState.currentFileId;
    if (!currentFileId || !state.documentState.filesById.has(currentFileId)) {
      state.highlightContextMacros = [];
      state.highlightContextSourceFileIds = [];
      deps.syncUi();
      return;
    }
    try {
      await deps.flushPendingDocumentUpdate(state, currentFileId);
      const catalog = await state.lsClient.request("getMacroControlCatalog", { fileId: currentFileId }, {
        requestKey: "highlight-macro-catalog",
        dropStale: true,
      });
      state.highlightContextMacros = normalizeMacroTokenList(
        catalog.contextMacros.filter((name) => !isBuiltInHighlightMacro(name)),
      );
      state.highlightContextSourceFileIds = [...catalog.sourceFileIds];
      rememberSavedCustomHighlightMacros(
        state,
        state.highlightContextMacros.filter((name) => state.highlightEnabledMacros.has(name)),
      );
      deps.syncUi();
    } catch (error) {
      if (deps.isLsRequestCancelledError(error)) return;
      console.warn("[shader-viewer-v2] getMacroControlCatalog failed", { fileId: currentFileId, error });
    }
  }

  function normalizeMacroTokenList(values: Iterable<unknown>): string[] {
    return [...new Set(
      [...values]
        .map((value) => String(value || "").trim())
        .filter(Boolean),
    )].sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" }));
  }

  async function requestInactiveBranchRangesForFile(fileId: string): Promise<LSInactiveBranchRangesResponse | null> {
    if (!fileId || !getLiveModelForFile(state, fileId)) {
      return null;
    }
    const requestVersion = getTrackedModelVersion(state, fileId);
    const requestEpoch = state.projectConfigEpoch;
    const result = await state.lsClient.request("getInactiveBranchRanges", { fileId }, {
      requestKey: `inactive-branch-ranges:${fileId}`,
      dropStale: true,
    });
    const currentVersion = getTrackedModelVersion(state, fileId);
    if (
      result.fileId !== fileId
      || currentVersion !== requestVersion
      || requestEpoch !== state.projectConfigEpoch
      || result.docVersion !== currentVersion
    ) {
      return null;
    }
    return result;
  }

  function clearInactiveBranchRangeDecorationsForFile(fileId: string): void {
    const model = getLiveModelForFile(state, fileId);
    const previous = state.inactiveBranchRangeDecorationIdsByFileId.get(fileId) || [];
    if (model && typeof model.deltaDecorations === "function" && previous.length > 0) {
      model.deltaDecorations(previous, []);
    }
    state.inactiveBranchRangeDecorationIdsByFileId.delete(fileId);
  }

  function clearAllInactiveBranchRangeDecorations(): void {
    const fileIds = new Set<string>([
      ...state.inactiveBranchRangeDecorationIdsByFileId.keys(),
      ...getTrackedModelFileIds(state),
    ]);
    for (const fileId of fileIds) {
      clearInactiveBranchRangeDecorationsForFile(fileId);
    }
  }

  function applyInactiveBranchRangeDecorationsForFile(
    fileId: string,
    payload: LSInactiveBranchRangesResponse | null | undefined,
  ): void {
    const model = getLiveModelForFile(state, fileId);
    if (!model || typeof model.deltaDecorations !== "function") {
      state.inactiveBranchRangeDecorationIdsByFileId.delete(fileId);
      return;
    }
    const previous = state.inactiveBranchRangeDecorationIdsByFileId.get(fileId) || [];
    if (!isEffectiveInactiveBranchRangeDimmingEnabled(state) || !payload || payload.ranges.length === 0) {
      const nextIds = model.deltaDecorations(previous, []);
      if (nextIds.length > 0) {
        state.inactiveBranchRangeDecorationIdsByFileId.set(fileId, nextIds);
      } else {
        state.inactiveBranchRangeDecorationIdsByFileId.delete(fileId);
      }
      return;
    }

    const lineCount = Math.max(1, Number(model.getLineCount?.() || 1));
    const stickiness = state.monaco.editor?.TrackedRangeStickiness?.NeverGrowsWhenTypingAtEdges;
    const decorations = payload.ranges.map((range) => {
      const startLine = clamp(Math.floor(Number(range.startLine || 0)), 1, lineCount);
      const endLine = clamp(Math.floor(Number(range.endLine || 0)), startLine, lineCount);
      const endColumn = Math.max(1, Number(model.getLineMaxColumn?.(endLine) || 1));
      return {
        range: new state.monaco.Range(startLine, 1, endLine, endColumn),
        options: {
          inlineClassName: "shader-viewer-v2-inactive-branch-range",
          stickiness,
        },
      };
    });
    const nextIds = model.deltaDecorations(previous, decorations);
    if (nextIds.length > 0) {
      state.inactiveBranchRangeDecorationIdsByFileId.set(fileId, nextIds);
    } else {
      state.inactiveBranchRangeDecorationIdsByFileId.delete(fileId);
    }
  }

  async function refreshInactiveBranchRangeDecorationsForFile(
    fileId: string,
    options?: { forceRequest?: boolean },
  ): Promise<void> {
    if (!fileId) {
      return;
    }
    if (!isEffectiveInactiveBranchRangeDimmingEnabled(state)) {
      clearInactiveBranchRangeDecorationsForFile(fileId);
      return;
    }
    const cached = state.inactiveBranchRangesByFileId.get(fileId);
    const currentVersion = getTrackedModelVersion(state, fileId);
    if (!options?.forceRequest && cached && cached.docVersion === currentVersion) {
      applyInactiveBranchRangeDecorationsForFile(fileId, cached);
      return;
    }
    try {
      const payload = await requestInactiveBranchRangesForFile(fileId);
      if (!payload) {
        return;
      }
      state.inactiveBranchRangesByFileId.set(fileId, payload);
      if (state.documentState.currentFileId === fileId) {
        applyInactiveBranchRangeDecorationsForFile(fileId, payload);
      }
    } catch (error) {
      if (!deps.isLsRequestCancelledError(error)) {
        console.warn("[shader-viewer-v2] getInactiveBranchRanges failed", { fileId, error });
      }
    }
  }

  async function refreshInactiveRangesForActiveFile(options?: { forceRequest?: boolean }): Promise<void> {
    const currentFileId = state.documentState.currentFileId;
    if (!currentFileId) {
      clearAllInactiveBranchRangeDecorations();
      return;
    }
    await refreshInactiveBranchRangeDecorationsForFile(currentFileId, options);
  }

  async function syncCurrentInteractiveDocumentState(
    options?: { syncPreciseWorker?: boolean },
  ): Promise<void> {
    const currentFileId = state.documentState.currentFileId;
    if (!currentFileId || !getLiveModelForFile(state, currentFileId)) {
      return;
    }
    const snapshot = await deps.captureLiveModelSnapshot(state, currentFileId);
    await deps.syncDocumentToWorkerTarget(
      state,
      {
        client: state.lsClient,
        indexedFileIds: state.indexedWorkerDocsByFileId,
      },
      currentFileId,
      {
        snapshot,
        analysisMode: "fast",
        force: true,
      },
    );
    if (options?.syncPreciseWorker !== false) {
      await deps.syncDocumentToWorkerTarget(
        state,
        {
          client: state.preciseAnalysisClient,
          indexedFileIds: state.preciseAnalysisIndexedDocsByFileId,
          syncedVersionByFileId: state.preciseAnalysisDocVersionByFileId,
        },
        currentFileId,
        {
          snapshot,
          analysisMode: "fast",
          force: true,
        },
      );
    }
  }

  async function runInteractiveIncludePreloadTask(fileId: string): Promise<void> {
    if (!state.preciseBranchTrackingEnabled) {
      return;
    }
    const targets = collectTransitiveIncludeTargets(state.includeTargetsBySource, fileId, 240)
      .filter((target) => target !== fileId);
    for (const nextFileId of targets) {
      if (!state.documentState.filesById.has(nextFileId)) {
        continue;
      }
      try {
        const payload = await deps.loadFilePayload(state, nextFileId);
        // eslint-disable-next-line no-await-in-loop
        await state.preciseAnalysisClient.request("primeDocumentSourceCache", {
          fileId: nextFileId,
          source: String(payload.source || ""),
        }, {
          requestKey: `precise-source-cache:${nextFileId}`,
          dropStale: true,
        });
      } catch (error) {
        console.warn("[shader-viewer-v2] include preload failed", { fileId: nextFileId, error });
      } finally {
        callbacks.bumpHighlightAnalysisProgressCount();
      }
      // eslint-disable-next-line no-await-in-loop
      await Promise.resolve();
    }
  }

  async function runPreciseIncludeSourcePrimeTask(
    fileId: string,
    analysisKey: string,
    targetFileId: string,
    priority: number,
  ): Promise<void> {
    if (!state.preciseBranchTrackingEnabled || !state.documentState.filesById.has(fileId)) {
      return;
    }
    if (priority < PREPROCESS_TASK_PRIORITY_USER_BLOCKING && state.documentState.currentFileId !== fileId) {
      traceRuntime("highlight", "precise-source-cache-prime-skip-noncurrent", {
        fileId,
        analysisKey,
        targetFileId,
        priority,
        currentFileId: state.documentState.currentFileId || null,
      });
      return;
    }
    if (buildHighlightAnalysisWarmupKey(state, fileId) !== analysisKey) {
      return;
    }
    const payload = await deps.loadFilePayload(state, targetFileId);
    await state.preciseAnalysisClient.request("primeDocumentSourceCache", {
      fileId: targetFileId,
      source: String(payload.source || ""),
    }, {
      requestKey: `precise-source-cache:${fileId}:${analysisKey}:${targetFileId}`,
      dropStale: true,
    });
    callbacks.bumpHighlightAnalysisProgressCount();
    traceRuntime("highlight", "precise-source-cache-primed", {
      fileId,
      analysisKey,
      targetFileId,
      sourceLength: String(payload.source || "").length,
    });
  }

  async function runPrecisePreprocessTask(
    fileId: string,
    analysisKey: string,
    progressToken: string | null,
    priority: number,
    resolveDemandCompleteness: () => PreciseDemandCompletenessMode,
  ): Promise<void> {
    const startedAt = performance.now();
    let fallbackStarted = false;
    let exactMissingRoundCount = 0;
    let stoppedByNoProgress = false;
    let stoppedByRoundCap = false;
    const warmupKey = buildWarmupKey(fileId, analysisKey);
    if (!state.preciseBranchTrackingEnabled || !state.documentState.filesById.has(fileId)) {
      return;
    }
    const shouldAbortBestEffortWarmup = (): boolean => (
      resolveDemandCompleteness() !== "strict-complete"
      && state.documentState.currentFileId !== fileId
    );
    const abortBestEffortWarmup = (stage: string): void => {
      traceRuntime("highlight", "precise-warmup-abort-noncurrent", {
        fileId,
        analysisKey,
        stage,
        demandCompleteness: resolveDemandCompleteness(),
        currentFileId: state.documentState.currentFileId || null,
        elapsedMs: Math.round((performance.now() - startedAt) * 10) / 10,
      });
      markPreciseAnalysisState(state, fileId, "stale", null, getTrackedModelVersion(state, fileId));
    };
    if (shouldAbortBestEffortWarmup()) {
      abortBestEffortWarmup("start");
      return;
    }
    const warmupPlan = planRootWarmupTargets(state, fileId, analysisKey, 240);
    const primedWarmupTargets = new Set<string>(warmupPlan.targetFileIds);
    const directTargets = new Set(warmupPlan.directTargetFileIds);
    const discoveredAugmentTargets = new Set(
      warmupPlan.targetFileIds.filter((targetFileId) => !directTargets.has(targetFileId)),
    );
    const capturedSnapshot = await deps.captureLiveModelSnapshot(state, fileId);
    const baseSnapshot: LSDocumentSnapshot = {
      source: capturedSnapshot.source,
      version: capturedSnapshot.version,
    };
    traceRuntime("highlight", "precise-warmup-snapshot-ready", {
      fileId,
      analysisKey,
      version: baseSnapshot.version,
      sourceLength: baseSnapshot.source.length,
    });
    if (shouldAbortBestEffortWarmup()) {
      abortBestEffortWarmup("snapshot-ready");
      return;
    }
    if (buildHighlightAnalysisWarmupKey(state, fileId) !== analysisKey) {
      return;
    }
    await deps.syncDocumentToWorkerTarget(
      state,
      {
        client: state.lsClient,
        indexedFileIds: state.indexedWorkerDocsByFileId,
      },
      fileId,
      {
        snapshot: {
          source: baseSnapshot.source,
          version: baseSnapshot.version,
        },
        analysisMode: "fast",
        force: true,
      },
    );
    await deps.syncDocumentToWorkerTarget(
      state,
      {
        client: state.preciseAnalysisClient,
        indexedFileIds: state.preciseAnalysisIndexedDocsByFileId,
        syncedVersionByFileId: state.preciseAnalysisDocVersionByFileId,
      },
      fileId,
      {
        snapshot: {
          source: baseSnapshot.source,
          version: baseSnapshot.version,
        },
        analysisMode: "fast",
        force: true,
      },
    );
    traceRuntime("highlight", "precise-warmup-stage-a-complete", {
      fileId,
      analysisKey,
      plannerMode: warmupPlan.plannerMode,
      plannerModeReason: warmupPlan.plannerModeReason,
      directTargetCount: warmupPlan.directTargetCount,
      stickyAugmentTargetCount: warmupPlan.stickyAugmentTargetCount,
      rawClosureTargetCount: warmupPlan.rawClosureTargetCount,
      primedTargetCount: warmupPlan.targetFileIds.length,
      stageAElapsedMs: Math.round((performance.now() - startedAt) * 10) / 10,
    });
    if (shouldAbortBestEffortWarmup()) {
      abortBestEffortWarmup("stage-a-complete");
      return;
    }

    async function computeRootSnapshot() {
      const preciseRequestSnapshot: LSDocumentSnapshot = {
        source: baseSnapshot.source,
        version: baseSnapshot.version,
      };
      const bridgeOverlay = resolveAnalysisBridgeOverlay(state, fileId);
      traceRuntime("highlight", "precise-warmup-request-dispatch", {
        fileId,
        analysisKey,
        version: preciseRequestSnapshot.version,
        sourceLength: preciseRequestSnapshot.source.length,
      });
      return state.preciseAnalysisClient.request("computePrecisePreprocessSnapshot", {
        fileId,
        analysisKey,
        documentSnapshot: preciseRequestSnapshot,
        progressToken,
        analysisOverlay: bridgeOverlay,
      }, {
        requestKey: `precise-preprocess:${fileId}`,
        dropStale: true,
      });
    }

    async function finalizeRootSnapshot(result: Awaited<ReturnType<typeof computeRootSnapshot>>) {
      const applyResult = await state.lsClient.request("applyPrecisePreprocessSnapshot", {
        ...result,
        analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
      });
      if (!applyResult.applied) {
        traceRuntime("highlight", "precise-snapshot-apply-skipped", {
          fileId,
          analysisKey,
          version: result.version,
        });
        return;
      }
      traceRuntime("highlight", "precise-snapshot-applied", {
        fileId,
        analysisKey,
        version: result.version,
      });
      const resolvedDemandCompleteness = resolveDemandCompleteness();
      const shouldDeferVisibleCurrentFileCommit =
        result.requiredSourceComplete === false
        && shouldScheduleAutomaticStrictFollowupWarmup(fileId, analysisKey);
      if (shouldDeferVisibleCurrentFileCommit) {
        state.deferredVisiblePreciseCommitAnalysisKeyByFileId.set(fileId, analysisKey);
      } else {
        state.deferredVisiblePreciseCommitAnalysisKeyByFileId.delete(fileId);
      }
      const activeIncludeTargets = extractActiveIncludeTargetsFromSnapshot(result.snapshot, fileId)
        .filter((target) => state.documentState.filesById.has(target));
      storePreciseDemandCompletenessState(state, fileId, {
        analysisKey,
        requiredSourceComplete: result.requiredSourceComplete === true,
        requiredSourceMissingCount: Math.max(0, Number(result.requiredSourceMissingCount || 0)),
        missingRequiredSourceFileIds: Array.isArray(result.missingRequiredSourceFileIds)
          ? result.missingRequiredSourceFileIds
          : [],
        exactMissingRoundCount,
        demandCompleteness: resolvedDemandCompleteness,
      });
      state.preciseOverlayMacroStateByFileId.set(fileId, {
        analysisKey,
        macroNames: extractOverlayMacroNamesFromSnapshot(result.snapshot),
      });
      storePreciseActiveIncludeTargets(state, fileId, {
        analysisKey,
        fileIds: activeIncludeTargets,
      });
      storeInteractiveOverlayCoverage(state, fileId, {
        analysisKey,
        readyFileIds: [],
      });
      const stickyAugmentTargets = [...new Set(
        (Array.isArray(result.requiredSourceFileIds) ? result.requiredSourceFileIds : [])
          .map((targetFileId) => String(targetFileId || "").trim())
          .filter((targetFileId) => !!targetFileId && targetFileId !== fileId && state.documentState.filesById.has(targetFileId) && !directTargets.has(targetFileId)),
      )];
      storeRootWarmupPlannerAugmentTargets(state, fileId, analysisKey, stickyAugmentTargets);
      traceRuntime("highlight", "precise-root-ready", {
        fileId,
        analysisKey,
        activeIncludeTargetCount: activeIncludeTargets.length,
        overlayReady: activeIncludeTargets.length === 0,
        plannerMode: warmupPlan.plannerMode,
        plannerModeReason: warmupPlan.plannerModeReason,
        directTargetCount: warmupPlan.directTargetCount,
        stickyAugmentTargetCount: warmupPlan.stickyAugmentTargetCount,
        rawClosureTargetCount: warmupPlan.rawClosureTargetCount,
        reachableSourceComplete: result.reachableSourceComplete !== false,
        reachableSourceMissingCount: Math.max(0, Number(result.reachableSourceMissingCount || 0)),
        requiredSourceComplete: result.requiredSourceComplete !== false,
        requiredSourceMissingCount: Math.max(0, Number(result.requiredSourceMissingCount || 0)),
        missingRequiredTargetCount: Array.isArray(result.missingRequiredSourceFileIds) ? result.missingRequiredSourceFileIds.length : 0,
        demandCompleteness: resolvedDemandCompleteness,
        fallbackStarted,
        exactMissingRoundCount,
        maxExactMissingRounds: MAX_PRECISE_WARMUP_EXACT_MISSING_ROUNDS,
        strictMaxExactMissingRounds: MAX_STRICT_COMPLETE_EXACT_MISSING_ROUNDS,
        stoppedByNoProgress,
        stoppedByRoundCap,
        rootPreciseReadyElapsedMs: Math.round((performance.now() - startedAt) * 10) / 10,
      });
      traceRuntime("highlight", "precise-warmup-finalized", {
        fileId,
        analysisKey,
        plannerMode: warmupPlan.plannerMode,
        plannerModeReason: warmupPlan.plannerModeReason,
        directTargetCount: warmupPlan.directTargetCount,
        stickyAugmentTargetCount: warmupPlan.stickyAugmentTargetCount,
        rawClosureTargetCount: warmupPlan.rawClosureTargetCount,
        reachableSourceComplete: result.reachableSourceComplete !== false,
        missingCount: Math.max(0, Number(result.reachableSourceMissingCount || 0)),
        requiredSourceComplete: result.requiredSourceComplete !== false,
        requiredSourceMissingCount: Math.max(0, Number(result.requiredSourceMissingCount || 0)),
        missingRequiredTargetCount: Array.isArray(result.missingRequiredSourceFileIds) ? result.missingRequiredSourceFileIds.length : 0,
        demandCompleteness: resolvedDemandCompleteness,
        fallbackStarted,
        exactMissingRoundCount,
        maxExactMissingRounds: MAX_PRECISE_WARMUP_EXACT_MISSING_ROUNDS,
        strictMaxExactMissingRounds: MAX_STRICT_COMPLETE_EXACT_MISSING_ROUNDS,
        stoppedByNoProgress,
        stoppedByRoundCap,
        rootPreciseReadyElapsedMs: Math.round((performance.now() - startedAt) * 10) / 10,
        elapsedMs: Math.round((performance.now() - startedAt) * 10) / 10,
      });
      markPreciseAnalysisState(state, fileId, "precise-ready", analysisKey, result.version);
      if (state.documentState.currentFileId !== fileId || !shouldDeferVisibleCurrentFileCommit) {
        state.semanticTokenCacheByFileId.delete(fileId);
      }
      if (shouldDeferVisibleCurrentFileCommit) {
        traceRuntime("highlight", "precise-visible-commit-deferred-for-strict-followup", {
          fileId,
          analysisKey,
          version: result.version,
          demandCompleteness: resolvedDemandCompleteness,
          requiredSourceMissingCount: Math.max(0, Number(result.requiredSourceMissingCount || 0)),
          exactMissingRoundCount,
        });
        return;
      }
      if (state.documentState.currentFileId === fileId) {
        await refreshInactiveRangesForActiveFile({ forceRequest: true });
        deps.refreshSemanticTokensForActiveModel(state);
      }
    }

    const isCurrentAnalysisKey = () => resultAnalysisKeyMatches(fileId, analysisKey);

    function resultAnalysisKeyMatches(currentFileId: string, currentAnalysisKey: string): boolean {
      return buildHighlightAnalysisWarmupKey(state, currentFileId) === currentAnalysisKey;
    }

    const ensureCurrentAnalysisKey = (nextResult: Awaited<ReturnType<typeof computeRootSnapshot>>): boolean => {
      if (nextResult.analysisKey !== buildHighlightAnalysisWarmupKey(state, fileId)) {
        traceRuntime("highlight", "precise-warmup-drop-stale", {
          fileId,
          expectedAnalysisKey: buildHighlightAnalysisWarmupKey(state, fileId),
          resultAnalysisKey: nextResult.analysisKey,
        });
        return false;
      }
      return true;
    };

    const collectExactMissingTargets = (
      nextResult: Awaited<ReturnType<typeof computeRootSnapshot>>,
    ): string[] => [...new Set(
      (Array.isArray(nextResult.missingRequiredSourceFileIds) ? nextResult.missingRequiredSourceFileIds : [])
        .map((targetFileId) => String(targetFileId || "").trim())
        .filter((targetFileId) => (
          !!targetFileId
          && targetFileId !== fileId
          && state.documentState.filesById.has(targetFileId)
          && !primedWarmupTargets.has(targetFileId)
        )),
    )];

    let result = await computeRootSnapshot();
    if (shouldAbortBestEffortWarmup()) {
      abortBestEffortWarmup("first-compute");
      return;
    }
    if (!ensureCurrentAnalysisKey(result)) {
      return;
    }

    let exactMissingTargets = collectExactMissingTargets(result);
    const runExactMissingRound = async (): Promise<void> => {
      fallbackStarted = true;
      exactMissingRoundCount += 1;
      for (const targetFileId of exactMissingTargets) {
        discoveredAugmentTargets.add(targetFileId);
      }
      traceRuntime("highlight", "precise-warmup-fallback-start", {
        fileId,
        analysisKey,
        plannerMode: warmupPlan.plannerMode,
        plannerModeReason: warmupPlan.plannerModeReason,
        directTargetCount: warmupPlan.directTargetCount,
        stickyAugmentTargetCount: warmupPlan.stickyAugmentTargetCount,
        rawClosureTargetCount: warmupPlan.rawClosureTargetCount,
        additionalTargetCount: exactMissingTargets.length,
        missingCount: Math.max(0, Number(result.reachableSourceMissingCount || 0)),
        requiredSourceMissingCount: Math.max(0, Number(result.requiredSourceMissingCount || 0)),
        demandCompleteness: resolveDemandCompleteness(),
        round: exactMissingRoundCount,
        maxRounds: resolveDemandCompleteness() === "strict-complete"
          ? MAX_STRICT_COMPLETE_EXACT_MISSING_ROUNDS
          : MAX_PRECISE_WARMUP_EXACT_MISSING_ROUNDS,
        priority,
        elapsedMs: Math.round((performance.now() - startedAt) * 10) / 10,
      });
      storeRootWarmupPlannerAugmentTargets(state, fileId, analysisKey, discoveredAugmentTargets);
      for (const targetFileId of exactMissingTargets) {
        primedWarmupTargets.add(targetFileId);
        if (shouldAbortBestEffortWarmup()) {
          return;
        }
        if (!isCurrentAnalysisKey()) {
          return;
        }
        // eslint-disable-next-line no-await-in-loop
        await runPreciseIncludeSourcePrimeTask(fileId, analysisKey, targetFileId, priority);
      }
      if (shouldAbortBestEffortWarmup()) {
        return;
      }
      if (!isCurrentAnalysisKey()) {
        return;
      }
      result = await computeRootSnapshot();
      if (!ensureCurrentAnalysisKey(result)) {
        return;
      }
      exactMissingTargets = collectExactMissingTargets(result);
    };

    while (
      result.requiredSourceComplete === false
      && exactMissingTargets.length > 0
      && exactMissingRoundCount < MAX_PRECISE_WARMUP_EXACT_MISSING_ROUNDS
    ) {
      // eslint-disable-next-line no-await-in-loop
      await runExactMissingRound();
      if (shouldAbortBestEffortWarmup()) {
        abortBestEffortWarmup("best-effort-round");
        return;
      }
    }
    while (
      result.requiredSourceComplete === false
      && exactMissingTargets.length > 0
      && resolveDemandCompleteness() === "strict-complete"
      && exactMissingRoundCount < MAX_STRICT_COMPLETE_EXACT_MISSING_ROUNDS
    ) {
      // eslint-disable-next-line no-await-in-loop
      await runExactMissingRound();
      if (shouldAbortBestEffortWarmup()) {
        abortBestEffortWarmup("strict-loop-noncurrent");
        return;
      }
    }
    if (result.requiredSourceComplete === false) {
      if (exactMissingTargets.length === 0) {
        stoppedByNoProgress = true;
      } else if (
        exactMissingRoundCount >= (
          resolveDemandCompleteness() === "strict-complete"
            ? MAX_STRICT_COMPLETE_EXACT_MISSING_ROUNDS
            : MAX_PRECISE_WARMUP_EXACT_MISSING_ROUNDS
        )
      ) {
        stoppedByRoundCap = true;
      }
    } else {
      automaticStrictFollowupCountByWarmupKey.delete(warmupKey);
    }
    await finalizeRootSnapshot(result);
    if (
      result.requiredSourceComplete === false
      && state.documentState.currentFileId === fileId
    ) {
      scheduleCurrentFileStrictFollowupWarmup(fileId, analysisKey, priority, {
        requiredSourceMissingCount: Math.max(0, Number(result.requiredSourceMissingCount || 0)),
        exactMissingRoundCount,
        stoppedByNoProgress,
        stoppedByRoundCap,
      });
    }
  }

  async function runPreciseOverlayPrimingTask(
    fileId: string,
    analysisKey: string,
    targetFileId: string,
  ): Promise<void> {
    const startedAt = performance.now();
    if (!state.preciseBranchTrackingEnabled || !state.documentState.filesById.has(fileId)) {
      return;
    }
    const requestedTargets = normalizeRequestedOverlayTargets(state, fileId, analysisKey, [targetFileId]);
    const nextFileId = requestedTargets[0] || "";
    if (!nextFileId) {
      return;
    }
    const overlayMacros = resolvePreciseOverlayMacroNames(state, fileId, analysisKey);
    const bridgeOverlay = resolveAnalysisBridgeOverlay(state, fileId);
    const macroOnlyOverlay = (
      overlayMacros.length > 0
      || bridgeOverlay?.hostContext
      || (bridgeOverlay?.extraReachableFileIds?.length || 0) > 0
      || (bridgeOverlay?.extraMacros?.length || 0) > 0
    )
      ? {
          hostContext: bridgeOverlay?.hostContext || null,
          extraReachableFileIds: [...new Set([
            ...(bridgeOverlay?.extraReachableFileIds || []),
          ])],
          extraMacros: [...new Set([
            ...(bridgeOverlay?.extraMacros || []),
            ...overlayMacros,
          ])],
        }
      : null;
    const lsSyncStartedAt = performance.now();
    await deps.syncDocumentToWorkerTarget(
      state,
      {
        client: state.lsClient,
        indexedFileIds: state.indexedWorkerDocsByFileId,
      },
      nextFileId,
      {
        analysisMode: "fast",
      },
    );
    const lsSyncElapsedMs = Math.round((performance.now() - lsSyncStartedAt) * 10) / 10;
    const preciseSyncStartedAt = performance.now();
    await deps.syncDocumentToWorkerTarget(
      state,
      {
        client: state.preciseAnalysisClient,
        indexedFileIds: state.preciseAnalysisIndexedDocsByFileId,
        syncedVersionByFileId: state.preciseAnalysisDocVersionByFileId,
      },
      nextFileId,
      {
        analysisMode: "fast",
      },
    );
    const preciseSyncElapsedMs = Math.round((performance.now() - preciseSyncStartedAt) * 10) / 10;
    const computeStartedAt = performance.now();
    const snapshot = await state.preciseAnalysisClient.request("computePrecisePreprocessSnapshot", {
      fileId: nextFileId,
      analysisKey: `${analysisKey}\u0001overlay:${nextFileId}`,
      analysisOverlay: macroOnlyOverlay,
    }, {
      requestKey: `interactive-overlay:${fileId}:${nextFileId}`,
      dropStale: true,
    });
    const computeElapsedMs = Math.round((performance.now() - computeStartedAt) * 10) / 10;
    if (buildHighlightAnalysisWarmupKey(state, fileId) !== analysisKey) {
      return;
    }
    const applyMode = state.documentState.currentFileId === nextFileId || !!getLiveModelForFile(state, nextFileId)
      ? "full"
      : "silent";
    const applyStartedAt = performance.now();
    const applyResult = await state.lsClient.request("applyPrecisePreprocessSnapshot", {
      ...snapshot,
      applyMode,
      analysisOverlay: macroOnlyOverlay,
    });
    const applyElapsedMs = Math.round((performance.now() - applyStartedAt) * 10) / 10;
    if (!applyResult.applied) {
      throw new Error(`interactive overlay precise snapshot apply skipped: ${nextFileId}`);
    }
    const finalizeStartedAt = performance.now();
    markInteractiveOverlayTargetCovered(state, fileId, analysisKey, nextFileId);
    const finalizeElapsedMs = Math.round((performance.now() - finalizeStartedAt) * 10) / 10;
    traceRuntime("highlight", "strict-overlay-target-materialized", {
      fileId,
      analysisKey,
      targetFileId: nextFileId,
      overlayMacroCount: overlayMacros.length,
      applyMode,
      lsSyncElapsedMs,
      preciseSyncElapsedMs,
      computeElapsedMs,
      applyElapsedMs,
      finalizeElapsedMs,
      elapsedMs: Math.round((performance.now() - startedAt) * 10) / 10,
    });
  }

  async function syncHighlightAnalysisModeToWorker(
    options?: { progressToken?: string | null },
  ): Promise<void> {
    traceRuntime("highlight", "sync-analysis-mode", {
      preciseBranchTrackingEnabled: state.preciseBranchTrackingEnabled,
      progressToken: options?.progressToken || null,
    });
    await syncCurrentInteractiveDocumentState({ syncPreciseWorker: false });
    state.inactiveBranchRangesByFileId.clear();
    clearAllInactiveBranchRangeDecorations();
    clearAllInteractiveOverlayState(state);
    state.projectConfigInFlight = true;
    state.projectConfigEpoch += 1;
    try {
      await Promise.all([
        state.lsClient.request("setHighlightAnalysisMode", {
          preciseBranchTracking: state.preciseBranchTrackingEnabled,
          progressToken: options?.progressToken || null,
        }),
        state.preciseAnalysisClient.request("setHighlightAnalysisMode", {
          preciseBranchTracking: state.preciseBranchTrackingEnabled,
          progressToken: null,
        }),
      ]);
    } finally {
      state.projectConfigInFlight = false;
      state.projectConfigEpoch += 1;
    }

    markAllOpenPreciseAnalysisStates(
      state,
      state.preciseBranchTrackingEnabled ? "stale" : "fast-ready",
    );
    const currentFileId = state.documentState.currentFileId;
    if (currentFileId && getLiveModelForFile(state, currentFileId)) {
      const diagnostics = await state.lsClient.request("getDiagnostics", { fileId: currentFileId });
      state.diagnosticsByFileId.set(currentFileId, diagnostics);
      deps.applyDiagnosticsForFile(state, currentFileId);
      await refreshInactiveRangesForActiveFile({ forceRequest: true });
    }

    state.semanticTokenCacheByFileId.clear();
    deps.refreshSemanticTokensForActiveModel(state);
    callbacks.scheduleActiveFilePrecisePreparation(PREPROCESS_TASK_PRIORITY_USER_VISIBLE);
  }

  async function syncExternalHighlightMacrosToWorker(
    options?: { progressToken?: string | null },
  ): Promise<void> {
    traceRuntime("highlight", "sync-external-macros", {
      enabledMacroCount: getEnabledHighlightMacroList(state).length,
      progressToken: options?.progressToken || null,
    });
    await syncCurrentInteractiveDocumentState();
    state.inactiveBranchRangesByFileId.clear();
    clearAllInactiveBranchRangeDecorations();
    clearAllInteractiveOverlayState(state);
    state.projectConfigInFlight = true;
    state.projectConfigEpoch += 1;
    try {
      await Promise.all([
        state.lsClient.request("setExternalMacros", {
          enabledMacros: getEnabledHighlightMacroList(state),
          progressToken: options?.progressToken || null,
        }),
        state.preciseAnalysisClient.request("setExternalMacros", {
          enabledMacros: getEnabledHighlightMacroList(state),
          progressToken: null,
        }),
      ]);
    } finally {
      state.projectConfigInFlight = false;
      state.projectConfigEpoch += 1;
    }

    markAllOpenPreciseAnalysisStates(
      state,
      state.preciseBranchTrackingEnabled ? "stale" : "fast-ready",
    );
    const currentFileId = state.documentState.currentFileId;
    if (currentFileId && getLiveModelForFile(state, currentFileId)) {
      const diagnostics = await state.lsClient.request("getDiagnostics", { fileId: currentFileId });
      state.diagnosticsByFileId.set(currentFileId, diagnostics);
      deps.applyDiagnosticsForFile(state, currentFileId);
      await refreshInactiveRangesForActiveFile({ forceRequest: true });
    }

    state.semanticTokenCacheByFileId.clear();
    deps.refreshSemanticTokensForActiveModel(state);
    callbacks.scheduleActiveFilePrecisePreparation(PREPROCESS_TASK_PRIORITY_USER_VISIBLE);
  }

  function handleHighlightAnalysisProgress(payload: LSHighlightAnalysisProgressPayload): void {
    if (!payload.progressToken || payload.progressToken !== state.highlightAnalysisProgressToken) {
      return;
    }
    state.highlightAnalysisRecursiveVisitCount = Math.max(0, Math.floor(Number(payload.recursiveVisitCount || 0)));
  }

  return {
    refreshHighlightMacroContextCatalog,
    refreshInactiveBranchRangeDecorationsForFile,
    refreshInactiveRangesForActiveFile,
    clearAllInactiveBranchRangeDecorations,
    syncCurrentInteractiveDocumentState,
    runInteractiveIncludePreloadTask,
    runPreciseIncludeSourcePrimeTask,
    runPrecisePreprocessTask,
    runPreciseOverlayPrimingTask,
    syncHighlightAnalysisModeToWorker,
    syncExternalHighlightMacrosToWorker,
    handleHighlightAnalysisProgress,
    clearAutomaticStrictFollowupState,
  };
}
