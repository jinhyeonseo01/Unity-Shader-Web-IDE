import {
  doesAnalysisBridgeDependOnFile,
  refreshAnalysisBridgeState,
  resolveAnalysisBridgeOverlaySignature,
} from "./analysis-context-bridge";
import {
  isAnalysisBridgeSettingsEmpty,
  resolveAnalysisBridgeSettings,
} from "./analysis-bridge-settings";
import type { AnalysisBridgeSettings, HighlightSettingsMacroTabId, HighlightSettingsTabId } from "./runtime-state";
import {
  PREPROCESS_TASK_PRIORITY_BACKGROUND,
  PREPROCESS_TASK_PRIORITY_USER_VISIBLE,
} from "./constants";
import {
  isEffectiveInactiveSemanticDimmingEnabled,
  normalizeHighlightMacroSet,
  persistHighlightMacroSettings,
  rememberSavedCustomHighlightMacros,
  syncHighlightMacroPresetId,
} from "./highlight-macro-state";
import { removeLoadingPopupTask, upsertLoadingPopupTask } from "../viewer/loading-status";
import { isBuiltInHighlightMacro } from "../highlight-macro-controls";
import { markPreciseAnalysisState } from "./runtime-state";
import type { RuntimeState } from "./runtime-state";
import type { ViewerV2SemanticTokens } from "../types";
import type {
  LSHighlightAnalysisProgressPayload,
  LSHighlightAnalysisProgressStageId,
} from "../ls/protocol";
import {
  persistBackgroundPrecisePreparationEnabled,
  persistAnalysisBridgeSettings,
  persistDisablePersistedPreprocessCacheEnabled,
  persistInactiveBranchRangeDimmingEnabled,
  persistInactiveSemanticDimmingEnabled,
  persistPreciseBranchTrackingEnabled,
} from "./settings";
import { traceRuntime } from "../runtime-trace";
import { getTrackedModelVersion } from "./model-registry";
import {
  clearAllInteractiveOverlayState,
  clearInteractiveOverlayStateForFile,
  markAllOpenPreciseAnalysisStates,
} from "./preprocess-overlay-state";
import { createPreprocessPresentationController } from "./preprocess-presentation-controller";
import { getLiveModelForFile } from "./model-registry";
import { keywordContext } from "./index-v5-bridge";
import { syncPreprocessSnapshotCacheDebugModeToWorkers } from "./worker-clients";
import type {
  HighlightAnalysisBusyUiOptions,
  HighlightPreprocessAnalysisDeps,
  InteractiveAccuracyDecision,
  InteractiveAccuracyKind,
  MonacoCancellationTokenLike,
  ProgressiveInteractiveAccuracyKind,
  ProgressiveInteractiveAccuracyResult,
} from "./preprocess-analysis-types";

let highlightAnalysisProgressSequence = 0;
const HIGHLIGHT_ANALYSIS_BUSY_POPUP_TASK_ID = "highlight-analysis:busy";
const HIGHLIGHT_ANALYSIS_STAGE_TEXT_KEYS: Record<
  LSHighlightAnalysisProgressStageId,
  Parameters<HighlightPreprocessAnalysisDeps["text"]>[1]
> = {
  "scan-reachable-source": "loading.popup.highlightAnalysisStage.scanReachableSource",
  "read-persisted-cache": "loading.popup.highlightAnalysisStage.readPersistedCache",
  "verify-persisted-cache": "loading.popup.highlightAnalysisStage.verifyPersistedCache",
  "reuse-persisted-cache": "loading.popup.highlightAnalysisStage.reusePersistedCache",
  "compute-composite": "loading.popup.highlightAnalysisStage.computeComposite",
  "write-persisted-cache": "loading.popup.highlightAnalysisStage.writePersistedCache",
};

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, Math.max(0, Math.floor(ms)));
  });
}

function createHighlightAnalysisProgressToken(): string {
  highlightAnalysisProgressSequence += 1;
  return `highlight-analysis-${Date.now()}-${highlightAnalysisProgressSequence}`;
}

function formatHighlightAnalysisProgressMeta(
  state: RuntimeState,
  deps: HighlightPreprocessAnalysisDeps,
  recursiveVisitCount: number,
): string {
  return deps.text(state, "loading.popup.highlightAnalysisProgress", {
    count: recursiveVisitCount,
  });
}

function resolveHighlightAnalysisStageDetail(
  state: RuntimeState,
  deps: HighlightPreprocessAnalysisDeps,
  stageId: LSHighlightAnalysisProgressStageId | null | undefined,
): string | null {
  if (!stageId) {
    return null;
  }
  const textKey = HIGHLIGHT_ANALYSIS_STAGE_TEXT_KEYS[stageId];
  return textKey ? deps.text(state, textKey) : null;
}

function getHighlightAnalysisProgressCount(
  state: RuntimeState,
  progressToken?: string | null,
): number {
  const progressState = progressToken
    ? state.highlightAnalysisProgressByToken.get(progressToken) || null
    : null;
  const recursiveVisitCount = progressState
    ? progressState.recursiveVisitCount
    : state.highlightAnalysisRecursiveVisitCount;
  return Math.max(0, state.highlightAnalysisPreloadStepCount + recursiveVisitCount);
}

function syncHighlightAnalysisLoadingPopup(state: RuntimeState, deps: HighlightPreprocessAnalysisDeps): void {
  const progressState = state.highlightAnalysisProgressToken
    ? state.highlightAnalysisProgressByToken.get(state.highlightAnalysisProgressToken) || null
    : null;
  upsertLoadingPopupTask(
    state.layout,
    HIGHLIGHT_ANALYSIS_BUSY_POPUP_TASK_ID,
    "preprocess-analysis",
    {
      title: state.highlightAnalysisPopupTitle || deps.text(state, "loading.popup.preprocessAnalysisTitle"),
      detail:
        resolveHighlightAnalysisStageDetail(state, deps, progressState?.stageId)
        || state.highlightAnalysisPopupDetail
        || deps.text(state, "loading.popup.preprocessAnalysisDetail"),
      meta: formatHighlightAnalysisProgressMeta(
        state,
        deps,
        getHighlightAnalysisProgressCount(state, state.highlightAnalysisProgressToken),
      ),
    },
  );
}

export function createPreprocessAnalysisController(
  state: RuntimeState,
  deps: HighlightPreprocessAnalysisDeps,
): {
  runWithBusyUi: <T>(task: () => Promise<T>, options?: HighlightAnalysisBusyUiOptions) => Promise<T>;
  registerWorkerListeners: () => void;
  refreshHighlightMacroContextCatalog: () => Promise<void>;
  handleActiveFileChanged: (
    fileId: string,
    options?: { awaitDecorations?: boolean; refreshContextIfOpen?: boolean },
  ) => Promise<void>;
  handleDocumentUpdated: (fileId: string) => void;
  beginProgressiveInteractiveAccuracy: (
    fileId: string,
    interactionKind: ProgressiveInteractiveAccuracyKind,
    cancelToken: MonacoCancellationTokenLike | null | undefined,
  ) => Promise<ProgressiveInteractiveAccuracyResult>;
  ensureRootPreciseReady: (
    fileId: string,
    cancelToken: MonacoCancellationTokenLike | null | undefined,
  ) => Promise<InteractiveAccuracyDecision>;
  ensureStrictInteractiveAccuracyReady: (
    fileId: string,
    interactionKind: Extract<InteractiveAccuracyKind, "definition" | "references">,
    requestedOverlayTargets: readonly string[] | null | undefined,
    cancelToken: MonacoCancellationTokenLike | null | undefined,
  ) => Promise<InteractiveAccuracyDecision>;
  ensureInteractiveAccuracyReady: (
    fileId: string,
    interactionKind: InteractiveAccuracyKind,
    cancelToken: MonacoCancellationTokenLike | null | undefined,
  ) => Promise<InteractiveAccuracyDecision>;
  ensureNavigationReady: (
    fileId: string,
    cancelToken: MonacoCancellationTokenLike | null | undefined,
  ) => Promise<boolean>;
  detachVisiblePresentationOwner: () => void;
  refreshInactiveRangesForActiveFile: (options?: { forceRequest?: boolean }) => Promise<void>;
  awaitVisibleSemanticTokensForCurrentFile: (
    fileId: string,
    cancelToken: MonacoCancellationTokenLike | null | undefined,
  ) => Promise<ViewerV2SemanticTokens | null>;
  syncHighlightAnalysisModeToWorker: (options?: { progressToken?: string | null }) => Promise<void>;
  syncExternalHighlightMacrosToWorker: (options?: { progressToken?: string | null }) => Promise<void>;
  applyInactiveSemanticDimmingSetting: (
    enabled: boolean,
    options?: { persist?: boolean; announce?: boolean },
  ) => Promise<void>;
  applyBackgroundPrecisePreparationSetting: (
    enabled: boolean,
    options?: { persist?: boolean; announce?: boolean },
  ) => Promise<void>;
  applyInactiveBranchRangeDimmingSetting: (
    enabled: boolean,
    options?: { persist?: boolean; announce?: boolean },
  ) => Promise<void>;
  applyPreciseBranchTrackingSetting: (
    enabled: boolean,
    options?: { persist?: boolean; announce?: boolean },
  ) => Promise<void>;
  commitHighlightMacroSelection: (
    nextEnabledMacros: Iterable<unknown>,
    options?: { nextSavedCustomMacros?: Iterable<unknown>; statusText?: string | null },
  ) => Promise<void>;
  applyPersistedPreprocessCacheDisableSetting: (
    enabled: boolean,
    options?: { persist?: boolean; announce?: boolean },
  ) => Promise<void>;
  clearHighlightAnalysisCachesFromUi: () => Promise<void>;
  refreshAnalysisBridgeStateForFile: (fileId: string) => Promise<void>;
  applyAnalysisBridgeSettingsForFile: (
    fileId: string,
    nextSettings: AnalysisBridgeSettings,
  ) => Promise<void>;
  setHighlightSettingsActiveTab: (tabId: HighlightSettingsTabId) => void;
  setHighlightSettingsMacroActiveTab: (tabId: HighlightSettingsMacroTabId) => void;
} {
  function bumpHighlightAnalysisProgressCount(delta = 1): void {
    if (!state.highlightAnalysisBusy) {
      return;
    }
    const normalizedDelta = Math.max(0, Math.floor(Number(delta) || 0));
    if (normalizedDelta <= 0) {
      return;
    }
    state.highlightAnalysisPreloadStepCount += normalizedDelta;
    if (state.highlightAnalysisPopupVisible) {
      syncHighlightAnalysisLoadingPopup(state, deps);
    }
  }

  async function runWithBusyUi<T>(
    task: () => Promise<T>,
    options?: HighlightAnalysisBusyUiOptions,
  ): Promise<T> {
    const popupDelayMs = 120;
    const minVisibleMs = 180;
    const popupMode = options?.popupMode || "auto";
    const previousStatus = state.layout.toolbarStatusEl.textContent || "";
    const syncingStatus = options?.statusText || deps.text(state, "status.highlightSettings.analysisSyncing");
    const progressToken = options?.trackProgress ? createHighlightAnalysisProgressToken() : null;
    const showHighlightAnalysisPopup = () => {
      state.highlightAnalysisPopupTimerId = null;
      state.highlightAnalysisPopupShownAt = performance.now();
      state.highlightAnalysisPopupVisible = true;
      syncHighlightAnalysisLoadingPopup(state, deps);
    };

    state.highlightAnalysisBusy = true;
    state.highlightAnalysisProgressToken = progressToken;
    state.highlightAnalysisPreloadStepCount = 0;
    state.highlightAnalysisRecursiveVisitCount = 0;
    if (progressToken) {
      state.highlightAnalysisProgressByToken.set(progressToken, {
        recursiveVisitCount: 0,
        stageId: null,
        updatedAt: Date.now(),
      });
    }
    state.highlightAnalysisPopupTitle = options?.popupTitle || deps.text(state, "loading.popup.preprocessAnalysisTitle");
    state.highlightAnalysisPopupDetail = options?.popupDetail || deps.text(state, "loading.popup.preprocessAnalysisDetail");
    state.highlightAnalysisPopupVisible = false;
    taskQueue.syncQueuedPreprocessTaskPopup();
    deps.setStatus(state, syncingStatus);
    deps.syncUi();

    if (popupMode === "immediate") {
      showHighlightAnalysisPopup();
    } else {
      state.highlightAnalysisPopupTimerId = window.setTimeout(showHighlightAnalysisPopup, popupDelayMs);
    }
    traceRuntime("highlight", "busy-ui-start", {
      popupMode,
      trackProgress: options?.trackProgress === true,
      progressToken,
      title: state.highlightAnalysisPopupTitle,
    });

    try {
      return await task();
    } finally {
      if (state.highlightAnalysisPopupTimerId !== null) {
        window.clearTimeout(state.highlightAnalysisPopupTimerId);
        state.highlightAnalysisPopupTimerId = null;
      }
      if (state.highlightAnalysisPopupVisible) {
        const visibleForMs = performance.now() - state.highlightAnalysisPopupShownAt;
        if (visibleForMs < minVisibleMs) {
          await delay(minVisibleMs - visibleForMs);
        }
        removeLoadingPopupTask(state.layout, HIGHLIGHT_ANALYSIS_BUSY_POPUP_TASK_ID);
        state.highlightAnalysisPopupVisible = false;
        state.highlightAnalysisPopupShownAt = 0;
      }
      if (state.layout.toolbarStatusEl.textContent === syncingStatus) {
        deps.setStatus(state, previousStatus);
      }
      if (progressToken) {
        state.highlightAnalysisProgressByToken.delete(progressToken);
      }
      state.highlightAnalysisProgressToken = null;
      state.highlightAnalysisPreloadStepCount = 0;
      state.highlightAnalysisRecursiveVisitCount = 0;
      state.highlightAnalysisPopupTitle = deps.text(state, "loading.popup.preprocessAnalysisTitle");
      state.highlightAnalysisPopupDetail = deps.text(state, "loading.popup.preprocessAnalysisDetail");
      state.highlightAnalysisBusy = false;
      deps.syncUi();
      taskQueue.syncQueuedPreprocessTaskPopup();
      traceRuntime("highlight", "busy-ui-complete", {
        progressToken,
      });
    }
  }

  // The v2 precise preparation (task queue, snapshot sync, accuracy router)
  // is gone: no work is queued, and interactive requests go straight to the
  // new core. These stand-ins keep the call sites until they are pruned.
  const taskQueue = {
    syncQueuedPreprocessTaskPopup(): void {},
    cancelQueuedPreprocessTasks(
      _match: (task: { kind: string; status: string; priority: number }) => boolean,
      _options?: { reason?: string },
    ): void {},
    scheduleActiveFilePrecisePreparation(_priority: number): void {},
    async requestPreciseAnalysisWarmupForFile(_fileId: string, _options?: unknown): Promise<void> {},
  };
  const presentation = createPreprocessPresentationController(state, deps, {
    syncQueuedPreprocessTaskPopup: () => {},
  });

  // Keywords declared by the current file's units (new analysis core).
  async function refreshHighlightMacroContextCatalog(): Promise<void> {
    const currentFileId = state.documentState.currentFileId;
    const catalog = currentFileId && state.documentState.filesById.has(currentFileId)
      ? await keywordContext(currentFileId, String(getLiveModelForFile(state, currentFileId)?.getValue?.() ?? "")).catch(() => null)
      : null;
    if (state.documentState.currentFileId !== currentFileId) return;
    state.highlightContextMacros = catalog
      ? [...new Set(catalog.keywords.filter((name) => name && !isBuiltInHighlightMacro(name)))]
        .sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }))
      : [];
    state.highlightContextSourceFileIds = catalog ? [...catalog.sourceFileIds] : [];
    if (catalog) {
      rememberSavedCustomHighlightMacros(
        state,
        state.highlightContextMacros.filter((name) => state.highlightEnabledMacros.has(name)),
      );
    }
    deps.syncUi();
  }

  // Keyword selection or precision mode changed: re-present the current file
  // (inactive ranges, semantic tokens) under the new profile.
  async function applyAnalysisProfileChange(_options?: { progressToken?: string | null }): Promise<void> {
    state.inactiveBranchRangesByFileId.clear();
    presentation.clearAllInactiveBranchRangeDecorations();
    clearAllInteractiveOverlayState(state);
    markAllOpenPreciseAnalysisStates(state, state.preciseBranchTrackingEnabled ? "stale" : "fast-ready");
    const currentFileId = state.documentState.currentFileId;
    if (currentFileId && getLiveModelForFile(state, currentFileId)) {
      presentation.resetVisibleCurrentFileState(currentFileId);
      await presentation.refreshInactiveRangesForActiveFile({ forceRequest: true });
    }
    state.semanticTokenCacheByFileId.clear();
    deps.refreshSemanticTokensForActiveModel(state);
  }

  const preciseSync = {
    refreshHighlightMacroContextCatalog,
    syncHighlightAnalysisModeToWorker: applyAnalysisProfileChange,
    syncExternalHighlightMacrosToWorker: applyAnalysisProfileChange,
    clearAutomaticStrictFollowupState(): void {},
  };

  const readyDecision = (): InteractiveAccuracyDecision => ({
    proceed: true,
    meta: { analysisRoute: "precise", isFallback: false },
  });
  const accuracyRouter = {
    ensureRootPreciseReady: async (): Promise<InteractiveAccuracyDecision> => readyDecision(),
    ensureStrictInteractiveAccuracyReady: async (): Promise<InteractiveAccuracyDecision> => readyDecision(),
    ensureInteractiveAccuracyReady: async (): Promise<InteractiveAccuracyDecision> => readyDecision(),
    beginProgressiveInteractiveAccuracy: async (): Promise<ProgressiveInteractiveAccuracyResult> => ({
      immediateDecision: readyDecision(),
      preciseUpgradePromise: null,
    }),
    ensureNavigationReady: async (): Promise<boolean> => true,
  };


  async function applyInactiveSemanticDimmingSetting(
    enabled: boolean,
    options?: { persist?: boolean; announce?: boolean },
  ): Promise<void> {
    const nextEnabled = !!enabled;
    const changed = state.inactiveSemanticDimmingEnabled !== nextEnabled;
    const previousEffective = isEffectiveInactiveSemanticDimmingEnabled(state);
    state.inactiveSemanticDimmingEnabled = nextEnabled;
    const nextEffective = isEffectiveInactiveSemanticDimmingEnabled(state);
    state.root.dataset.semanticInactiveDimming = nextEffective ? "true" : "false";
    if (options?.persist !== false) {
      persistInactiveSemanticDimmingEnabled(nextEnabled);
    }
    if (previousEffective !== nextEffective) {
      deps.registerShaderV2Languages(state.monaco, state.catalog, { dimInactiveSemanticTokens: nextEffective });
    }
    deps.syncUi();
    if (changed && options?.announce !== false) {
      deps.setStatus(
        state,
        deps.text(state, nextEnabled ? "status.highlightSettings.inactiveDim.enabled" : "status.highlightSettings.inactiveDim.disabled"),
      );
    }
  }

  async function applyBackgroundPrecisePreparationSetting(
    enabled: boolean,
    options?: { persist?: boolean; announce?: boolean },
  ): Promise<void> {
    traceRuntime("highlight", "toggle-background-precise-preparation", {
      enabled,
      persist: options?.persist !== false,
    });
    const nextEnabled = !!enabled;
    const changed = state.backgroundPrecisePreparationEnabled !== nextEnabled;
    state.backgroundPrecisePreparationEnabled = nextEnabled;
    if (options?.persist !== false) {
      persistBackgroundPrecisePreparationEnabled(nextEnabled);
    }
    if (!nextEnabled) {
      taskQueue.cancelQueuedPreprocessTasks(
        (task) => task.kind === "precise-preprocess" && task.status === "pending" && task.priority <= PREPROCESS_TASK_PRIORITY_USER_VISIBLE,
        { reason: "background-precise-preparation-disabled" },
      );
    } else {
      taskQueue.scheduleActiveFilePrecisePreparation(PREPROCESS_TASK_PRIORITY_BACKGROUND);
    }
    deps.syncUi();
    if (changed && options?.announce !== false) {
      deps.setStatus(
        state,
        deps.text(
          state,
          nextEnabled
            ? "status.highlightSettings.backgroundPreparation.enabled"
            : "status.highlightSettings.backgroundPreparation.disabled",
        ),
      );
    }
  }

  async function applyInactiveBranchRangeDimmingSetting(
    enabled: boolean,
    options?: { persist?: boolean; announce?: boolean },
  ): Promise<void> {
    const nextEnabled = !!enabled;
    const changed = state.inactiveBranchRangeDimmingEnabled !== nextEnabled;
    state.inactiveBranchRangeDimmingEnabled = nextEnabled;
    state.root.dataset.inactiveBranchRangeDimming = nextEnabled ? "true" : "false";
    if (options?.persist !== false) {
      persistInactiveBranchRangeDimmingEnabled(nextEnabled);
    }
    if (!nextEnabled) {
      presentation.clearAllInactiveBranchRangeDecorations();
    } else {
      await presentation.refreshInactiveRangesForActiveFile({ forceRequest: true });
    }
    deps.syncUi();
    if (changed && options?.announce !== false) {
      deps.setStatus(
        state,
        deps.text(
          state,
          nextEnabled
            ? "status.highlightSettings.inactiveRange.enabled"
            : "status.highlightSettings.inactiveRange.disabled",
        ),
      );
    }
  }

  async function applyPreciseBranchTrackingSetting(
    enabled: boolean,
    options?: { persist?: boolean; announce?: boolean },
  ): Promise<void> {
    traceRuntime("highlight", "toggle-precise-branch-tracking", {
      enabled,
      persist: options?.persist !== false,
    });
    const nextEnabled = !!enabled;
    const changed = state.preciseBranchTrackingEnabled !== nextEnabled;
    if (!changed) {
      deps.syncUi();
      return;
    }

    const previousEffective = isEffectiveInactiveSemanticDimmingEnabled(state);
    state.preciseBranchTrackingEnabled = nextEnabled;
    state.root.dataset.preciseBranchTracking = nextEnabled ? "true" : "false";

    try {
      await runWithBusyUi(async () => {
        await preciseSync.syncHighlightAnalysisModeToWorker({
          progressToken: state.highlightAnalysisProgressToken,
        });
      }, {
        trackProgress: nextEnabled,
        popupMode: "immediate",
      });
    } catch (error) {
      state.preciseBranchTrackingEnabled = !nextEnabled;
      state.root.dataset.preciseBranchTracking = state.preciseBranchTrackingEnabled ? "true" : "false";
      deps.syncUi();
      console.warn("[shader-viewer-v2] highlight precision mode update failed", { error });
      deps.setStatus(state, deps.text(state, "status.highlightSettings.macros.updateFailed", {
        reason: error instanceof Error ? error.message : String(error),
      }));
      return;
    }

    if (options?.persist !== false) {
      persistPreciseBranchTrackingEnabled(nextEnabled);
    }
    if (!nextEnabled) {
      taskQueue.cancelQueuedPreprocessTasks(
        (task) => task.kind === "precise-preprocess" && task.status === "pending",
        { reason: "precise-branch-tracking-disabled" },
      );
    } else {
      taskQueue.scheduleActiveFilePrecisePreparation(PREPROCESS_TASK_PRIORITY_USER_VISIBLE);
    }
    const nextEffective = isEffectiveInactiveSemanticDimmingEnabled(state);
    if (previousEffective !== nextEffective) {
      deps.registerShaderV2Languages(state.monaco, state.catalog, { dimInactiveSemanticTokens: nextEffective });
    }
    deps.syncUi();
    await presentation.refreshInactiveRangesForActiveFile({ forceRequest: true });
    if (options?.announce !== false) {
      deps.setStatus(
        state,
        deps.text(
          state,
          nextEnabled
            ? "status.highlightSettings.preciseTracking.enabled"
            : "status.highlightSettings.preciseTracking.disabled",
        ),
      );
    }
  }

  async function commitHighlightMacroSelection(
    nextEnabledMacros: Iterable<unknown>,
    options?: {
      nextSavedCustomMacros?: Iterable<unknown>;
      statusText?: string | null;
    },
  ): Promise<void> {
    traceRuntime("highlight", "commit-macro-selection", {
      nextMacroCount: normalizeHighlightMacroSet(nextEnabledMacros).size,
    });
    const previousEnabled = new Set(state.highlightEnabledMacros);
    const previousSavedCustom = new Set(state.highlightSavedCustomMacros);
    const previousPresetId = state.highlightMacroPresetId;
    const normalizedEnabled = normalizeHighlightMacroSet(nextEnabledMacros);
    const savedCustom = options?.nextSavedCustomMacros
      ? normalizeHighlightMacroSet(options.nextSavedCustomMacros)
      : new Set(previousSavedCustom);

    state.highlightEnabledMacros = normalizedEnabled;
    state.highlightSavedCustomMacros = new Set(
      [...savedCustom].filter((name) => !isBuiltInHighlightMacro(name)),
    );
    rememberSavedCustomHighlightMacros(state, state.highlightEnabledMacros);
    syncHighlightMacroPresetId(state);
    deps.syncUi();

    try {
      await runWithBusyUi(async () => {
        await preciseSync.syncExternalHighlightMacrosToWorker({
          progressToken: state.highlightAnalysisProgressToken,
        });
      }, {
        trackProgress: state.preciseBranchTrackingEnabled,
        popupMode: "immediate",
      });
      persistHighlightMacroSettings(state);
      if (options?.statusText) {
        deps.setStatus(state, options.statusText);
      }
    } catch (error) {
      state.highlightEnabledMacros = previousEnabled;
      state.highlightSavedCustomMacros = previousSavedCustom;
      state.highlightMacroPresetId = previousPresetId;
      deps.syncUi();
      throw error;
    }
  }

  function resetTransientHighlightAnalysisState(): void {
    taskQueue.cancelQueuedPreprocessTasks(() => true, { reason: "reset-transient-highlight-analysis-state" });
    preciseSync.clearAutomaticStrictFollowupState();
    state.semanticTokenCacheByFileId.clear();
    state.inactiveBranchRangesByFileId.clear();
    presentation.resetVisibleCurrentFileState(state.documentState.currentFileId || "");
    clearAllInteractiveOverlayState(state);
    markAllOpenPreciseAnalysisStates(
      state,
      state.preciseBranchTrackingEnabled ? "stale" : "fast-ready",
    );
    presentation.clearAllInactiveBranchRangeDecorations();
  }

  async function applyPersistedPreprocessCacheDisableSetting(
    enabled: boolean,
    options?: { persist?: boolean; announce?: boolean },
  ): Promise<void> {
    const nextEnabled = !!enabled;
    const previousEnabled = state.disablePersistedPreprocessCacheEnabled;
    if (previousEnabled === nextEnabled) {
      deps.syncUi();
      return;
    }
    state.disablePersistedPreprocessCacheEnabled = nextEnabled;
    if (options?.persist !== false) {
      persistDisablePersistedPreprocessCacheEnabled(nextEnabled);
    }
    deps.syncUi();
    try {
      await runWithBusyUi(async () => {
        await syncPreprocessSnapshotCacheDebugModeToWorkers(state, {
          verifyPersistedPreciseSnapshots: deps.resolvePreprocessSnapshotVerifyDebugEnabled(),
        });
        await Promise.all([
          state.lsClient.request("clearHighlightAnalysisCaches", {
            clearPersistedSnapshots: false,
          }),
          state.preciseAnalysisClient.request("clearHighlightAnalysisCaches", {
            clearPersistedSnapshots: false,
          }),
        ]);
        resetTransientHighlightAnalysisState();
        taskQueue.scheduleActiveFilePrecisePreparation(PREPROCESS_TASK_PRIORITY_USER_VISIBLE);
      }, {
        popupMode: "immediate",
        trackProgress: state.preciseBranchTrackingEnabled,
      });
      deps.syncUi();
      if (options?.announce !== false) {
        deps.setStatus(
          state,
          deps.text(
            state,
            nextEnabled
              ? "status.highlightSettings.debug.preprocessCache.enabled"
              : "status.highlightSettings.debug.preprocessCache.disabled",
          ),
        );
      }
    } catch (error) {
      state.disablePersistedPreprocessCacheEnabled = previousEnabled;
      if (options?.persist !== false) {
        persistDisablePersistedPreprocessCacheEnabled(previousEnabled);
      }
      deps.syncUi();
      console.warn("[shader-viewer-v2] persisted preprocess cache debug toggle failed", { error });
      deps.setStatus(state, deps.text(state, "status.highlightSettings.debug.preprocessCache.failed", {
        reason: error instanceof Error ? error.message : String(error),
      }));
    }
  }

  async function clearHighlightAnalysisCachesFromUi(): Promise<void> {
    try {
      await Promise.all([
        state.lsClient.request("clearHighlightAnalysisCaches", {
          clearPersistedSnapshots: true,
        }),
        state.preciseAnalysisClient.request("clearHighlightAnalysisCaches", {
          clearPersistedSnapshots: true,
        }),
      ]);
      resetTransientHighlightAnalysisState();
      deps.setStatus(state, deps.text(state, "status.highlightSettings.cache.cleared"));
      deps.syncUi();
      taskQueue.scheduleActiveFilePrecisePreparation(PREPROCESS_TASK_PRIORITY_BACKGROUND);
    } catch (error) {
      console.warn("[shader-viewer-v2] highlight cache clear failed", { error });
      deps.setStatus(state, deps.text(state, "status.highlightSettings.cache.clearFailed", {
        reason: error instanceof Error ? error.message : String(error),
      }));
    }
  }

  function setHighlightSettingsActiveTab(tabId: HighlightSettingsTabId): void {
    state.highlightSettingsActiveTab = tabId;
    deps.syncUi();
  }

  function setHighlightSettingsMacroActiveTab(tabId: HighlightSettingsMacroTabId): void {
    state.highlightSettingsMacroActiveTab = tabId;
    deps.syncUi();
  }

  async function refreshAnalysisBridgeStateForFile(fileId: string): Promise<void> {
    const normalizedFileId = String(fileId || "").trim();
    if (!normalizedFileId) {
      return;
    }
    await refreshAnalysisBridgeState(state, normalizedFileId, (targetFileId) => deps.loadFilePayload(state, targetFileId));
    deps.syncUi();
  }

  function persistAnalysisBridgeSettingsState(): void {
    persistAnalysisBridgeSettings(state.manifest.versionDir, state.analysisBridgeSettingsByFileId);
  }

  async function invalidateAnalysisBridgeOwnerFile(fileId: string, priority: number): Promise<void> {
    state.inactiveBranchRangesByFileId.delete(fileId);
    clearInteractiveOverlayStateForFile(state, fileId);
    markPreciseAnalysisState(state, fileId, "stale", null, getTrackedModelVersion(state, fileId));
    if (state.documentState.currentFileId === fileId && state.backgroundPrecisePreparationEnabled) {
      void taskQueue.requestPreciseAnalysisWarmupForFile(fileId, {
        priority,
        force: true,
      }).catch((error) => {
        console.warn("[shader-viewer-v2] bridge precise preparation failed", { fileId, error });
      });
    }
  }

  async function applyAnalysisBridgeSettingsForFile(
    fileId: string,
    nextSettings: AnalysisBridgeSettings,
  ): Promise<void> {
    const normalizedFileId = String(fileId || "").trim();
    if (!normalizedFileId) {
      return;
    }
    const normalizedSettings = {
      hostShaderFileId: String(nextSettings.hostShaderFileId || "").trim() || null,
      hostProgramBlockId: String(nextSettings.hostProgramBlockId || "").trim() || null,
      includeAllHostPrograms: !!nextSettings.includeAllHostPrograms,
      manualExtraFileIds: [...new Set(
        (Array.isArray(nextSettings.manualExtraFileIds) ? nextSettings.manualExtraFileIds : [])
          .map((candidate) => String(candidate || "").trim())
          .filter(Boolean),
      )],
    } satisfies AnalysisBridgeSettings;
    const previousSettings = resolveAnalysisBridgeSettings(state, normalizedFileId);
    const previousSerialized = JSON.stringify(previousSettings);
    const nextSerialized = JSON.stringify(normalizedSettings);
    if (previousSerialized === nextSerialized) {
      await refreshAnalysisBridgeStateForFile(normalizedFileId);
      return;
    }
    if (isAnalysisBridgeSettingsEmpty(normalizedSettings)) {
      state.analysisBridgeSettingsByFileId.delete(normalizedFileId);
    } else {
      state.analysisBridgeSettingsByFileId.set(normalizedFileId, normalizedSettings);
    }
    persistAnalysisBridgeSettingsState();
    await refreshAnalysisBridgeStateForFile(normalizedFileId);
    await invalidateAnalysisBridgeOwnerFile(normalizedFileId, PREPROCESS_TASK_PRIORITY_USER_VISIBLE);
  }

  function handleHighlightAnalysisProgress(payload: LSHighlightAnalysisProgressPayload): void {
    const progressToken = String(payload.progressToken || "").trim();
    const isCurrentBusyToken = !!progressToken && progressToken === state.highlightAnalysisProgressToken;
    const isQueuedTaskToken = !!progressToken && [...state.preprocessTaskByKey.values()]
      .some((task) => task.progressToken === progressToken);
    if (progressToken && !isCurrentBusyToken && !isQueuedTaskToken) {
      return;
    }
    if (progressToken) {
      state.highlightAnalysisProgressByToken.set(progressToken, {
        recursiveVisitCount: Math.max(0, Math.floor(Number(payload.recursiveVisitCount || 0))),
        stageId: payload.stageId || null,
        updatedAt: Date.now(),
      });
    }
    if (isCurrentBusyToken) {
      state.highlightAnalysisRecursiveVisitCount = Math.max(0, Math.floor(Number(payload.recursiveVisitCount || 0)));
    }
    if (state.highlightAnalysisPopupVisible) {
      syncHighlightAnalysisLoadingPopup(state, deps);
    }
    taskQueue.syncQueuedPreprocessTaskPopup();
  }

  function registerWorkerListeners(): void {
    traceRuntime("highlight", "register-worker-listeners");
    state.lsClient.onDiagnostics((fileId, diagnostics) => {
      state.diagnosticsByFileId.set(fileId, diagnostics);
      deps.applyDiagnosticsForFile(state, fileId);
    });
    state.lsClient.onHighlightAnalysisProgress(handleHighlightAnalysisProgress);
    state.preciseAnalysisClient.onHighlightAnalysisProgress(handleHighlightAnalysisProgress);
  }

  async function handleActiveFileChanged(
    fileId: string,
    options?: { awaitDecorations?: boolean; refreshContextIfOpen?: boolean },
  ): Promise<void> {
    traceRuntime("highlight", "active-file-changed", {
      fileId,
      awaitDecorations: options?.awaitDecorations !== false,
      refreshContextIfOpen: options?.refreshContextIfOpen !== false,
    });
    if (!fileId) {
      presentation.clearAllInactiveBranchRangeDecorations();
      return;
    }
    presentation.clearVisiblePresentationForFile(fileId);
    await refreshAnalysisBridgeStateForFile(fileId);
    if (options?.refreshContextIfOpen !== false && state.highlightSettingsPopoverOpen) {
      void preciseSync.refreshHighlightMacroContextCatalog();
    }
    await presentation.activateVisibleFile(fileId, {
      awaitDecorations: options?.awaitDecorations,
      refreshSemanticTokens: options?.awaitDecorations !== false,
    });
    const shouldScheduleInitialStrictBackgroundWarmup =
      options?.awaitDecorations !== false
      && state.preciseBranchTrackingEnabled
      && state.backgroundPrecisePreparationEnabled
      && !state.initialStrictBackgroundWarmupScheduled;
    if (shouldScheduleInitialStrictBackgroundWarmup) {
      state.initialStrictBackgroundWarmupScheduled = true;
      traceRuntime("highlight", "initial-active-file-strict-warmup-scheduled", {
        fileId,
        priority: PREPROCESS_TASK_PRIORITY_BACKGROUND,
      });
      void taskQueue.requestPreciseAnalysisWarmupForFile(fileId, {
        priority: PREPROCESS_TASK_PRIORITY_BACKGROUND,
        popupPolicy: "none",
        demandCompleteness: "strict-complete",
      }).catch((error) => {
        console.warn("[shader-viewer-v2] initial strict background warmup failed", { fileId, error });
      });
    } else if (options?.awaitDecorations !== false) {
      void taskQueue.requestPreciseAnalysisWarmupForFile(fileId, {
        priority: PREPROCESS_TASK_PRIORITY_USER_VISIBLE,
        popupPolicy: "auto",
        forceRecompute: true,
      }).catch((error) => {
        console.warn("[shader-viewer-v2] active-file precise recompute failed", { fileId, error });
      });
    } else {
      taskQueue.scheduleActiveFilePrecisePreparation(PREPROCESS_TASK_PRIORITY_BACKGROUND);
    }
    taskQueue.syncQueuedPreprocessTaskPopup();
  }

  function handleDocumentUpdated(fileId: string): void {
    traceRuntime("highlight", "document-updated", {
      fileId,
      preciseBranchTrackingEnabled: state.preciseBranchTrackingEnabled,
      backgroundPrecisePreparationEnabled: state.backgroundPrecisePreparationEnabled,
      isCurrentFile: state.documentState.currentFileId === fileId,
    });
    presentation.resetVisibleCurrentFileState(fileId);
    state.inactiveBranchRangesByFileId.delete(fileId);
    clearInteractiveOverlayStateForFile(state, fileId);
    markPreciseAnalysisState(state, fileId, "stale", null, getTrackedModelVersion(state, fileId));
    const currentFileId = state.documentState.currentFileId;
    const currentBridgeDependsOnUpdatedFile = !!currentFileId
      && currentFileId !== fileId
      && doesAnalysisBridgeDependOnFile(state, currentFileId, fileId);
    if (currentFileId && (currentFileId === fileId || currentBridgeDependsOnUpdatedFile)) {
      const previousSignature = resolveAnalysisBridgeOverlaySignature(state, currentFileId);
      void refreshAnalysisBridgeStateForFile(currentFileId).then(async () => {
        const nextSignature = resolveAnalysisBridgeOverlaySignature(state, currentFileId);
        if (currentFileId === fileId || currentBridgeDependsOnUpdatedFile || previousSignature !== nextSignature) {
          await invalidateAnalysisBridgeOwnerFile(currentFileId, PREPROCESS_TASK_PRIORITY_BACKGROUND);
        }
      }).catch((error) => {
        console.warn("[shader-viewer-v2] analysis bridge refresh after document update failed", {
          currentFileId,
          dependencyFileId: fileId,
          error,
        });
      });
    }
    if (state.preciseBranchTrackingEnabled && state.backgroundPrecisePreparationEnabled && currentFileId === fileId) {
      void taskQueue.requestPreciseAnalysisWarmupForFile(fileId).catch((error) => {
        console.warn("[shader-viewer-v2] background precise preparation failed", { fileId, error });
      });
    }
    if (state.highlightSettingsPopoverOpen && currentFileId === fileId) {
      void preciseSync.refreshHighlightMacroContextCatalog();
    }
  }

  return {
    runWithBusyUi,
    registerWorkerListeners,
    refreshHighlightMacroContextCatalog: preciseSync.refreshHighlightMacroContextCatalog,
    handleActiveFileChanged,
    handleDocumentUpdated,
    beginProgressiveInteractiveAccuracy: accuracyRouter.beginProgressiveInteractiveAccuracy,
    ensureRootPreciseReady: accuracyRouter.ensureRootPreciseReady,
    ensureStrictInteractiveAccuracyReady: accuracyRouter.ensureStrictInteractiveAccuracyReady,
    ensureInteractiveAccuracyReady: accuracyRouter.ensureInteractiveAccuracyReady,
    ensureNavigationReady: accuracyRouter.ensureNavigationReady,
    detachVisiblePresentationOwner: presentation.detachVisiblePresentationOwner,
    refreshInactiveRangesForActiveFile: presentation.refreshInactiveRangesForActiveFile,
    awaitVisibleSemanticTokensForCurrentFile: presentation.awaitVisibleSemanticTokensForCurrentFile,
    syncHighlightAnalysisModeToWorker: preciseSync.syncHighlightAnalysisModeToWorker,
    syncExternalHighlightMacrosToWorker: preciseSync.syncExternalHighlightMacrosToWorker,
    applyInactiveSemanticDimmingSetting,
    applyBackgroundPrecisePreparationSetting,
    applyInactiveBranchRangeDimmingSetting,
    applyPreciseBranchTrackingSetting,
    commitHighlightMacroSelection,
    applyPersistedPreprocessCacheDisableSetting,
    clearHighlightAnalysisCachesFromUi,
    refreshAnalysisBridgeStateForFile,
    applyAnalysisBridgeSettingsForFile,
    setHighlightSettingsActiveTab,
    setHighlightSettingsMacroActiveTab,
  };
}

export type {
  HighlightAnalysisBusyUiOptions,
  HighlightPreprocessAnalysisDeps,
  InteractiveAccuracyDecision,
  InteractiveAccuracyKind,
  MonacoCancellationTokenLike,
  ProgressiveInteractiveAccuracyKind,
  ProgressiveInteractiveAccuracyResult,
} from "./preprocess-analysis-types";
