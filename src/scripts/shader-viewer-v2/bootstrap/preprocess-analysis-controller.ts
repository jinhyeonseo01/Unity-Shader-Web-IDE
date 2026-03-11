import type { LSHighlightAnalysisProgressPayload, LSInactiveBranchRangesResponse, LSDocumentSnapshot } from "../ls/protocol";
import type {
  ViewerV2AnalysisContextOverlay,
  ViewerV2InteractiveFallbackReason,
  ViewerV2InteractiveMeta,
} from "../types";
import { removeLoadingPopup as removeLoadingPopupUi, upsertLoadingPopup } from "../viewer/loading-status";
import {
  LOADING_POPUP_OWNER_PREPROCESS_ANALYSIS,
  PREPROCESS_TASK_PRIORITY_BACKGROUND,
  PREPROCESS_TASK_PRIORITY_USER_BLOCKING,
  PREPROCESS_TASK_PRIORITY_USER_VISIBLE,
} from "./constants";
import { isBuiltInHighlightMacro } from "../highlight-macro-controls";
import {
  getEnabledHighlightMacroList,
  isEffectiveInactiveBranchRangeDimmingEnabled,
  isEffectiveInactiveSemanticDimmingEnabled,
  normalizeHighlightMacroSet,
  persistHighlightMacroSettings,
  rememberSavedCustomHighlightMacros,
  syncHighlightMacroPresetId,
  type HighlightTextFn,
} from "./highlight-preprocess-ui";
import { markPreciseAnalysisState } from "./runtime-state";
import type {
  FilePreciseAnalysisState,
  PreprocessBackgroundTask,
  PreprocessBackgroundTaskKind,
  PreprocessBackgroundTaskPopupPolicy,
  PreciseActiveIncludeTargetsState,
  PreciseAnalysisStatus,
  RuntimeState,
} from "./runtime-state";
import {
  persistBackgroundPrecisePreparationEnabled,
  persistInactiveBranchRangeDimmingEnabled,
  persistInactiveSemanticDimmingEnabled,
  persistPreciseBranchTrackingEnabled,
} from "./settings";
import { traceRuntime } from "../runtime-trace";
import { getLiveModelForFile, getTrackedModelFileIds, getTrackedModelVersion } from "./model-registry";

export type MonacoCancellationTokenLike = {
  isCancellationRequested?: boolean;
};

export type InteractiveAccuracyKind =
  | "hover"
  | "completion"
  | "signature"
  | "definition"
  | "references";

export type ProgressiveInteractiveAccuracyKind = "hover" | "completion" | "signature";

export type InteractiveAccuracyDecision = {
  proceed: boolean;
  meta: ViewerV2InteractiveMeta;
  analysisOverlay?: ViewerV2AnalysisContextOverlay | null;
};

export type ProgressiveInteractiveAccuracyResult = {
  immediateDecision: InteractiveAccuracyDecision;
  preciseUpgradePromise: Promise<InteractiveAccuracyDecision | null> | null;
};

export type HighlightAnalysisBusyUiOptions = {
  trackProgress?: boolean;
  popupMode?: "auto" | "immediate";
  popupTitle?: string;
  popupDetail?: string;
  statusText?: string;
};

export type HighlightPreprocessAnalysisDeps = {
  text: HighlightTextFn;
  setStatus: (state: RuntimeState, text: string) => void;
  flushPendingDocumentUpdate: (state: RuntimeState, fileId: string) => Promise<void>;
  captureLiveModelSnapshot: (state: RuntimeState, fileId: string) => Promise<LSDocumentSnapshot>;
  captureStaticDocumentSnapshot: (state: RuntimeState, fileId: string) => Promise<LSDocumentSnapshot>;
  syncDocumentToWorkerTarget: (
    state: RuntimeState,
    target: {
      client: RuntimeState["lsClient"];
      indexedFileIds: Set<string>;
      syncedVersionByFileId?: Map<string, number>;
    },
    fileId: string,
    options?: {
      snapshot?: LSDocumentSnapshot;
      analysisMode?: "current" | "fast";
      force?: boolean;
    },
  ) => Promise<void>;
  applyDiagnosticsForFile: (state: RuntimeState, fileId: string) => void;
  refreshSemanticTokensForActiveModel: (state: RuntimeState) => void;
  registerShaderV2Languages: (
    monaco: RuntimeState["monaco"],
    catalog: RuntimeState["catalog"],
    options: { dimInactiveSemanticTokens: boolean },
  ) => void;
  isLsRequestCancelledError: (error: unknown) => boolean;
  syncUi: () => void;
};

let highlightAnalysisProgressSequence = 0;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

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
  text: HighlightTextFn,
  recursiveVisitCount: number,
): string {
  return text(state, "loading.popup.highlightAnalysisProgress", {
    count: recursiveVisitCount,
  });
}

function getHighlightAnalysisProgressCount(state: RuntimeState): number {
  return Math.max(0, state.highlightAnalysisPreloadStepCount + state.highlightAnalysisRecursiveVisitCount);
}

function syncHighlightAnalysisLoadingPopup(state: RuntimeState, deps: HighlightPreprocessAnalysisDeps): void {
  upsertLoadingPopup(
    state.layout,
    LOADING_POPUP_OWNER_PREPROCESS_ANALYSIS,
    {
      title: state.highlightAnalysisPopupTitle || deps.text(state, "loading.popup.preprocessAnalysisTitle"),
      detail: state.highlightAnalysisPopupDetail || deps.text(state, "loading.popup.preprocessAnalysisDetail"),
      meta: formatHighlightAnalysisProgressMeta(state, deps.text, getHighlightAnalysisProgressCount(state)),
    },
  );
}

function bumpHighlightAnalysisProgressCount(
  state: RuntimeState,
  deps: HighlightPreprocessAnalysisDeps,
  delta = 1,
): void {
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

function collectTransitiveIncludeTargets(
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

function resolvePreciseAnalysisState(state: RuntimeState, fileId: string): FilePreciseAnalysisState | null {
  return state.preciseAnalysisStateByFileId.get(fileId) || null;
}

function buildHighlightAnalysisWarmupKey(state: RuntimeState, fileId: string): string {
  getLiveModelForFile(state, fileId);
  const version = getTrackedModelVersion(state, fileId);
  const enabledMacros = getEnabledHighlightMacroList(state).join("\u0001");
  return `${state.preciseBranchTrackingEnabled ? "precise" : "fast"}\u0000${fileId}\u0000${version}\u0000${enabledMacros}`;
}

function isPreciseAnalysisReadyForFile(state: RuntimeState, fileId: string, analysisKey: string): boolean {
  const current = resolvePreciseAnalysisState(state, fileId);
  return !!current && current.status === "precise-ready" && current.analysisKey === analysisKey;
}

function buildPreprocessTaskKey(
  kind: PreprocessBackgroundTaskKind,
  fileId: string,
  analysisKey: string | null,
): string {
  return `${kind}\u0000${fileId}\u0000${analysisKey || ""}`;
}

function comparePreprocessTaskPriority(left: PreprocessBackgroundTask, right: PreprocessBackgroundTask): number {
  if (left.priority !== right.priority) {
    return right.priority - left.priority;
  }
  return left.createdAt - right.createdAt;
}

function markAllOpenPreciseAnalysisStates(
  state: RuntimeState,
  status: PreciseAnalysisStatus,
): void {
  for (const fileId of getTrackedModelFileIds(state)) {
    const version = getTrackedModelVersion(state, fileId);
    markPreciseAnalysisState(state, fileId, status, null, version);
  }
}

function isCancellationRequested(token: MonacoCancellationTokenLike | null | undefined): boolean {
  return token?.isCancellationRequested === true;
}

function isStrictInteractiveAccuracyKind(kind: InteractiveAccuracyKind): boolean {
  return kind === "definition" || kind === "references";
}

function buildFastInteractiveMeta(
  isFallback: boolean,
  fallbackReason?: ViewerV2InteractiveFallbackReason,
): ViewerV2InteractiveMeta {
  return isFallback
    ? {
        analysisRoute: "fast",
        isFallback: true,
        fallbackReason,
      }
    : {
        analysisRoute: "fast",
        isFallback: false,
      };
}

function buildPreciseInteractiveMeta(): ViewerV2InteractiveMeta {
  return {
    analysisRoute: "precise",
    isFallback: false,
  };
}

function normalizeOverlayMacroNames(values: Iterable<unknown>): string[] {
  return [...new Set(
    [...values]
      .map((value) => String(value || "").trim())
      .filter(Boolean),
  )].sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" }));
}

function extractOverlayMacroNamesFromSnapshot(snapshot: { activeDefineTable?: Array<{ name?: unknown }> } | null | undefined): string[] {
  return normalizeOverlayMacroNames(
    Array.isArray(snapshot?.activeDefineTable)
      ? snapshot.activeDefineTable.map((entry) => entry?.name)
      : [],
  );
}

function extractActiveIncludeTargetsFromSnapshot(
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

function resolvePreciseOverlayMacroNames(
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

function resolvePreciseActiveIncludeTargets(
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

function storePreciseActiveIncludeTargets(
  state: RuntimeState,
  fileId: string,
  value: PreciseActiveIncludeTargetsState,
): void {
  state.preciseActiveIncludeTargetsByFileId.set(fileId, {
    analysisKey: value.analysisKey,
    fileIds: [...value.fileIds],
  });
}

function isInteractiveOverlayReadyForFile(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
): boolean {
  return state.interactiveOverlayAnalysisKeyByFileId.get(fileId) === analysisKey;
}

function clearInteractiveOverlayStateForFile(state: RuntimeState, fileId: string): void {
  state.interactiveOverlayAnalysisKeyByFileId.delete(fileId);
  state.preciseOverlayMacroStateByFileId.delete(fileId);
  state.preciseActiveIncludeTargetsByFileId.delete(fileId);
}

function clearAllInteractiveOverlayState(state: RuntimeState): void {
  state.interactiveOverlayAnalysisKeyByFileId.clear();
  state.preciseOverlayMacroStateByFileId.clear();
  state.preciseActiveIncludeTargetsByFileId.clear();
}

function buildInteractiveAnalysisOverlay(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
): ViewerV2AnalysisContextOverlay | null {
  const extraReachableFileIds = resolvePreciseActiveIncludeTargets(state, fileId, analysisKey)
    .filter((target) => target !== fileId && state.documentState.filesById.has(target));
  const extraMacros = resolvePreciseOverlayMacroNames(state, fileId, analysisKey);
  if (extraReachableFileIds.length === 0 && extraMacros.length === 0) {
    return null;
  }
  return {
    extraReachableFileIds,
    extraMacros,
  };
}

function requiresInteractiveOverlayPriming(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
): boolean {
  return resolvePreciseActiveIncludeTargets(state, fileId, analysisKey).length > 0;
}

function resolveOverlayReadyForFile(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
): boolean {
  return !requiresInteractiveOverlayPriming(state, fileId, analysisKey)
    || isInteractiveOverlayReadyForFile(state, fileId, analysisKey);
}

function buildPreciseInteractiveDecision(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
  options?: { requireOverlayReady?: boolean },
): InteractiveAccuracyDecision | null {
  if (!isPreciseAnalysisReadyForFile(state, fileId, analysisKey)) {
    return null;
  }
  const overlayReady = resolveOverlayReadyForFile(state, fileId, analysisKey);
  if (options?.requireOverlayReady && !overlayReady) {
    return null;
  }
  return {
    proceed: true,
    meta: buildPreciseInteractiveMeta(),
    analysisOverlay: overlayReady ? buildInteractiveAnalysisOverlay(state, fileId, analysisKey) : null,
  };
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
  ensureInteractiveAccuracyReady: (
    fileId: string,
    interactionKind: InteractiveAccuracyKind,
    cancelToken: MonacoCancellationTokenLike | null | undefined,
  ) => Promise<InteractiveAccuracyDecision>;
  ensureNavigationReady: (
    fileId: string,
    cancelToken: MonacoCancellationTokenLike | null | undefined,
  ) => Promise<boolean>;
  refreshInactiveRangesForActiveFile: (options?: { forceRequest?: boolean }) => Promise<void>;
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
  clearHighlightAnalysisCachesFromUi: () => Promise<void>;
} {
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
    state.highlightAnalysisPopupTitle = options?.popupTitle || deps.text(state, "loading.popup.preprocessAnalysisTitle");
    state.highlightAnalysisPopupDetail = options?.popupDetail || deps.text(state, "loading.popup.preprocessAnalysisDetail");
    state.highlightAnalysisPopupVisible = false;
    deps.setStatus(state, syncingStatus);
    deps.syncUi();

    if (popupMode === "immediate") {
      showHighlightAnalysisPopup();
    } else {
      state.highlightAnalysisPopupTimerId = window.setTimeout(() => {
        showHighlightAnalysisPopup();
      }, popupDelayMs);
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
        removeLoadingPopupUi(state.layout, LOADING_POPUP_OWNER_PREPROCESS_ANALYSIS);
        state.highlightAnalysisPopupVisible = false;
        state.highlightAnalysisPopupShownAt = 0;
      }
      if (state.layout.toolbarStatusEl.textContent === syncingStatus) {
        deps.setStatus(state, previousStatus);
      }
      state.highlightAnalysisProgressToken = null;
      state.highlightAnalysisPreloadStepCount = 0;
      state.highlightAnalysisRecursiveVisitCount = 0;
      state.highlightAnalysisPopupTitle = deps.text(state, "loading.popup.preprocessAnalysisTitle");
      state.highlightAnalysisPopupDetail = deps.text(state, "loading.popup.preprocessAnalysisDetail");
      state.highlightAnalysisBusy = false;
      deps.syncUi();
      traceRuntime("highlight", "busy-ui-complete", {
        progressToken,
      });
    }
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
        // Keep include preload cooperative so higher-priority tasks can cut in between files.
        // eslint-disable-next-line no-await-in-loop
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
      } catch (error) {
        console.warn("[shader-viewer-v2] include preload failed", { fileId: nextFileId, error });
      } finally {
        bumpHighlightAnalysisProgressCount(state, deps);
      }
      // eslint-disable-next-line no-await-in-loop
      await delay(0);
    }
  }

  async function runPrecisePreprocessTask(
    fileId: string,
    analysisKey: string,
    progressToken: string | null,
  ): Promise<void> {
    if (!state.preciseBranchTrackingEnabled || !state.documentState.filesById.has(fileId)) {
      return;
    }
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
    const includeTargets = collectTransitiveIncludeTargets(state.includeTargetsBySource, fileId, 240)
      .filter((target) => target !== fileId);
    for (const nextFileId of includeTargets) {
      if (!state.documentState.filesById.has(nextFileId)) {
        continue;
      }
      // eslint-disable-next-line no-await-in-loop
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
      bumpHighlightAnalysisProgressCount(state, deps);
      // eslint-disable-next-line no-await-in-loop
      await delay(0);
    }
    const preciseRequestSnapshot: LSDocumentSnapshot = {
      source: baseSnapshot.source,
      version: baseSnapshot.version,
    };
    traceRuntime("highlight", "precise-warmup-request-dispatch", {
      fileId,
      analysisKey,
      version: preciseRequestSnapshot.version,
      sourceLength: preciseRequestSnapshot.source.length,
    });
    const result = await state.preciseAnalysisClient.request("computePrecisePreprocessSnapshot", {
      fileId,
      analysisKey,
      documentSnapshot: preciseRequestSnapshot,
      progressToken,
    }, {
      requestKey: `precise-preprocess:${fileId}`,
      dropStale: true,
    });
    if (result.analysisKey !== buildHighlightAnalysisWarmupKey(state, fileId)) {
      traceRuntime("highlight", "precise-warmup-drop-stale", {
        fileId,
        expectedAnalysisKey: buildHighlightAnalysisWarmupKey(state, fileId),
        resultAnalysisKey: result.analysisKey,
      });
      return;
    }
    const applyResult = await state.lsClient.request("applyPrecisePreprocessSnapshot", result);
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
    const activeIncludeTargets = extractActiveIncludeTargetsFromSnapshot(result.snapshot, fileId)
      .filter((target) => state.documentState.filesById.has(target));
    state.preciseOverlayMacroStateByFileId.set(fileId, {
      analysisKey,
      macroNames: extractOverlayMacroNamesFromSnapshot(result.snapshot),
    });
    storePreciseActiveIncludeTargets(state, fileId, {
      analysisKey,
      fileIds: activeIncludeTargets,
    });
    if (activeIncludeTargets.length === 0) {
      state.interactiveOverlayAnalysisKeyByFileId.set(fileId, analysisKey);
    } else {
      state.interactiveOverlayAnalysisKeyByFileId.delete(fileId);
    }
    traceRuntime("highlight", "precise-root-ready", {
      fileId,
      analysisKey,
      activeIncludeTargetCount: activeIncludeTargets.length,
      overlayReady: activeIncludeTargets.length === 0,
    });
    markPreciseAnalysisState(state, fileId, "precise-ready", analysisKey, result.version);
    if (state.documentState.currentFileId === fileId) {
      state.semanticTokenCacheByFileId.clear();
      await refreshInactiveRangesForActiveFile({ forceRequest: true });
      deps.refreshSemanticTokensForActiveModel(state);
    }
  }

  async function runPreciseOverlayPrimingTask(
    fileId: string,
    analysisKey: string,
  ): Promise<void> {
    if (!state.preciseBranchTrackingEnabled || !state.documentState.filesById.has(fileId)) {
      return;
    }
    if (!isPreciseAnalysisReadyForFile(state, fileId, analysisKey)) {
      throw new Error(`interactive overlay priming requires a precise-ready root snapshot: ${fileId}`);
    }
    const analysisOverlay = buildInteractiveAnalysisOverlay(state, fileId, analysisKey);
    const overlayTargets = analysisOverlay?.extraReachableFileIds || [];
    if (overlayTargets.length === 0) {
      state.interactiveOverlayAnalysisKeyByFileId.set(fileId, analysisKey);
      return;
    }
    traceRuntime("highlight", "interactive-overlay-start", {
      fileId,
      analysisKey,
      overlayTargetCount: overlayTargets.length,
      overlayMacroCount: analysisOverlay?.extraMacros?.length || 0,
    });
    for (const nextFileId of overlayTargets) {
      if (buildHighlightAnalysisWarmupKey(state, fileId) !== analysisKey) {
        return;
      }
      // eslint-disable-next-line no-await-in-loop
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
      // eslint-disable-next-line no-await-in-loop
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
      // eslint-disable-next-line no-await-in-loop
      const snapshot = await state.preciseAnalysisClient.request("computePrecisePreprocessSnapshot", {
        fileId: nextFileId,
        analysisKey: `${analysisKey}\u0001overlay:${nextFileId}`,
        analysisOverlay,
      }, {
        requestKey: `interactive-overlay:${fileId}:${nextFileId}`,
        dropStale: true,
      });
      if (buildHighlightAnalysisWarmupKey(state, fileId) !== analysisKey) {
        return;
      }
      // eslint-disable-next-line no-await-in-loop
      const applyResult = await state.lsClient.request("applyPrecisePreprocessSnapshot", snapshot);
      if (!applyResult.applied) {
        throw new Error(`interactive overlay precise snapshot apply skipped: ${nextFileId}`);
      }
      // eslint-disable-next-line no-await-in-loop
      await delay(0);
    }
    state.interactiveOverlayAnalysisKeyByFileId.set(fileId, analysisKey);
    traceRuntime("highlight", "interactive-overlay-complete", {
      fileId,
      analysisKey,
      overlayTargetCount: overlayTargets.length,
    });
  }

  function schedulePreprocessTaskRunner(): void {
    if (state.preprocessTaskRunner) {
      return;
    }
    state.preprocessTaskRunner = (async () => {
      try {
        while (state.preprocessTaskQueue.length > 0) {
          state.preprocessTaskQueue.sort(comparePreprocessTaskPriority);
          const task = state.preprocessTaskQueue.shift() || null;
          if (!task) {
            break;
          }
          if (!state.preprocessTaskByKey.has(task.taskKey)) {
            continue;
          }
          task.status = "running";
          try {
            for (const dependencyKey of task.dependsOn) {
              const dependency = state.preprocessTaskByKey.get(dependencyKey);
              if (dependency) {
                // eslint-disable-next-line no-await-in-loop
                await dependency.promise;
              }
            }
            await task.run();
            task.resolve();
          } catch (error) {
            task.reject(error);
          } finally {
            state.preprocessTaskByKey.delete(task.taskKey);
          }
        }
      } finally {
        state.preprocessTaskRunner = null;
        if (state.preprocessTaskQueue.length > 0) {
          schedulePreprocessTaskRunner();
        }
      }
    })();
  }

  function enqueuePreprocessTask(
    input: {
      kind: PreprocessBackgroundTaskKind;
      fileId: string;
      analysisKey: string | null;
      priority: number;
      popupPolicy?: PreprocessBackgroundTaskPopupPolicy;
      progressToken?: string | null;
      dependsOn?: string[];
      run: () => Promise<void>;
    },
  ): Promise<void> {
    const taskKey = buildPreprocessTaskKey(input.kind, input.fileId, input.analysisKey);
    const existing = state.preprocessTaskByKey.get(taskKey);
    if (existing) {
      existing.priority = Math.max(existing.priority, input.priority);
      if (!existing.progressToken && input.progressToken) {
        existing.progressToken = input.progressToken;
      }
      return existing.promise;
    }
    let resolveTask = () => {};
    let rejectTask = (_error: unknown) => {};
    const promise = new Promise<void>((resolve, reject) => {
      resolveTask = resolve;
      rejectTask = reject;
    });
    const task: PreprocessBackgroundTask = {
      taskId: `preprocess-task-${++state.preprocessTaskSequence}`,
      taskKey,
      kind: input.kind,
      fileId: input.fileId,
      analysisKey: input.analysisKey,
      priority: input.priority,
      popupPolicy: input.popupPolicy || "none",
      dependsOn: [...(input.dependsOn || [])],
      progressToken: input.progressToken || null,
      createdAt: Date.now(),
      status: "pending",
      run: input.run,
      promise,
      resolve: resolveTask,
      reject: rejectTask,
    };
    state.preprocessTaskByKey.set(taskKey, task);
    state.preprocessTaskQueue.push(task);
    schedulePreprocessTaskRunner();
    return promise;
  }

  function requestInteractiveIncludePreloadTask(fileId: string): Promise<void> {
    if (!fileId || !state.documentState.filesById.has(fileId)) {
      return Promise.resolve();
    }
    const analysisKey = buildHighlightAnalysisWarmupKey(state, fileId);
    traceRuntime("highlight", "request-include-preload", {
      fileId,
      analysisKey,
    });
    return enqueuePreprocessTask({
      kind: "interactive-include-preload",
      fileId,
      analysisKey,
      priority: PREPROCESS_TASK_PRIORITY_BACKGROUND,
      popupPolicy: "none",
      run: () => runInteractiveIncludePreloadTask(fileId),
    });
  }

  function requestPreciseAnalysisWarmupForFile(
    fileId: string,
    options?: {
      priority?: number;
      progressToken?: string | null;
      popupPolicy?: PreprocessBackgroundTaskPopupPolicy;
      force?: boolean;
    },
  ): Promise<void> {
    if (!state.preciseBranchTrackingEnabled) {
      return Promise.resolve();
    }
    if (!options?.force && !state.backgroundPrecisePreparationEnabled) {
      return Promise.resolve();
    }
    if (!fileId || !state.documentState.filesById.has(fileId)) {
      return Promise.resolve();
    }
    const analysisKey = buildHighlightAnalysisWarmupKey(state, fileId);
    traceRuntime("highlight", "request-precise-warmup", {
      fileId,
      analysisKey,
      priority: options?.priority || PREPROCESS_TASK_PRIORITY_BACKGROUND,
      force: options?.force === true,
      popupPolicy: options?.popupPolicy || "none",
    });
    if (isPreciseAnalysisReadyForFile(state, fileId, analysisKey)) {
      return Promise.resolve();
    }
    getLiveModelForFile(state, fileId);
    const version = getTrackedModelVersion(state, fileId);
    const promise = enqueuePreprocessTask({
      kind: "precise-preprocess",
      fileId,
      analysisKey,
      priority: options?.priority || PREPROCESS_TASK_PRIORITY_BACKGROUND,
      popupPolicy: options?.popupPolicy || "none",
      progressToken: options?.progressToken || null,
      run: () => runPrecisePreprocessTask(fileId, analysisKey, options?.progressToken || null),
    });
    const task = state.preprocessTaskByKey.get(buildPreprocessTaskKey("precise-preprocess", fileId, analysisKey));
    markPreciseAnalysisState(state, fileId, "precise-pending", analysisKey, version, task?.taskId || null);
    return promise;
  }

  function requestPreciseInteractiveOverlayForFile(
    fileId: string,
    options?: { priority?: number },
  ): Promise<void> {
    if (!state.preciseBranchTrackingEnabled || !state.documentState.filesById.has(fileId)) {
      return Promise.resolve();
    }
    const analysisKey = buildHighlightAnalysisWarmupKey(state, fileId);
    if (isInteractiveOverlayReadyForFile(state, fileId, analysisKey)) {
      return Promise.resolve();
    }
    const preciseTaskKey = buildPreprocessTaskKey("precise-preprocess", fileId, analysisKey);
    return enqueuePreprocessTask({
      kind: "interactive-precise-overlay",
      fileId,
      analysisKey,
      priority: options?.priority || PREPROCESS_TASK_PRIORITY_USER_VISIBLE,
      popupPolicy: "none",
      dependsOn: [preciseTaskKey],
      run: () => runPreciseOverlayPrimingTask(fileId, analysisKey),
    });
  }

  function cancelQueuedPreprocessTasks(
    predicate: (task: PreprocessBackgroundTask) => boolean,
  ): void {
    const canceledTaskKeys = new Set<string>();
    for (const task of state.preprocessTaskQueue) {
      if (!predicate(task)) {
        continue;
      }
      canceledTaskKeys.add(task.taskKey);
      task.resolve();
      state.preprocessTaskByKey.delete(task.taskKey);
    }
    if (canceledTaskKeys.size === 0) {
      return;
    }
    state.preprocessTaskQueue = state.preprocessTaskQueue.filter((task) => !canceledTaskKeys.has(task.taskKey));
  }

  function scheduleActiveFilePrecisePreparation(priority = PREPROCESS_TASK_PRIORITY_BACKGROUND): void {
    const currentFileId = state.documentState.currentFileId;
    if (!currentFileId) {
      return;
    }
    if (!state.preciseBranchTrackingEnabled || !state.backgroundPrecisePreparationEnabled) {
      return;
    }
    void requestPreciseAnalysisWarmupForFile(currentFileId, { priority }).catch((error) => {
      console.warn("[shader-viewer-v2] background precise preparation failed", { fileId: currentFileId, error });
    });
  }

  async function ensureInteractiveAccuracyReady(
    fileId: string,
    interactionKind: InteractiveAccuracyKind,
    cancelToken: MonacoCancellationTokenLike | null | undefined,
  ): Promise<InteractiveAccuracyDecision> {
    traceRuntime("highlight", "ensure-interactive-accuracy-ready", {
      fileId,
      interactionKind,
      preciseBranchTrackingEnabled: state.preciseBranchTrackingEnabled,
    });
    if (!state.preciseBranchTrackingEnabled) {
      return {
        proceed: true,
        meta: buildFastInteractiveMeta(false),
        analysisOverlay: null,
      };
    }
    if (isCancellationRequested(cancelToken)) {
      return {
        proceed: !isStrictInteractiveAccuracyKind(interactionKind),
        meta: buildFastInteractiveMeta(true, "cancelled"),
        analysisOverlay: null,
      };
    }
    const analysisKey = buildHighlightAnalysisWarmupKey(state, fileId);
    const strict = isStrictInteractiveAccuracyKind(interactionKind);
    const existingPreciseDecision = buildPreciseInteractiveDecision(state, fileId, analysisKey, {
      requireOverlayReady: strict,
    });
    if (existingPreciseDecision) {
      return existingPreciseDecision;
    }

    if (strict) {
      try {
        await runWithBusyUi(async () => {
          await requestPreciseAnalysisWarmupForFile(fileId, {
            priority: PREPROCESS_TASK_PRIORITY_USER_BLOCKING,
            progressToken: state.highlightAnalysisProgressToken,
            popupPolicy: "immediate",
            force: true,
          });
          if (buildHighlightAnalysisWarmupKey(state, fileId) !== analysisKey) {
            return;
          }
          await requestPreciseInteractiveOverlayForFile(fileId, {
            priority: PREPROCESS_TASK_PRIORITY_USER_BLOCKING,
          });
        }, {
          trackProgress: true,
          popupMode: "immediate",
          popupTitle: deps.text(state, "loading.popup.preciseNavigationTitle"),
          popupDetail: deps.text(state, "loading.popup.preciseNavigationDetail"),
        });
      } catch (error) {
        if (deps.isLsRequestCancelledError(error) || isCancellationRequested(cancelToken)) {
          return {
            proceed: false,
            meta: buildFastInteractiveMeta(true, "cancelled"),
            analysisOverlay: null,
          };
        }
        traceRuntime("highlight", "ensure-interactive-accuracy-error", {
          fileId,
          interactionKind,
          reason: error instanceof Error ? error.message : String(error),
        });
        return {
          proceed: false,
          meta: buildFastInteractiveMeta(true, "error"),
          analysisOverlay: null,
        };
      }
      const ready = !isCancellationRequested(cancelToken)
        && !!buildPreciseInteractiveDecision(state, fileId, analysisKey, { requireOverlayReady: true });
      traceRuntime("highlight", "ensure-navigation-ready-complete", {
        fileId,
        ready,
        preciseState: resolvePreciseAnalysisState(state, fileId)?.status || null,
        overlayReady: isInteractiveOverlayReadyForFile(state, fileId, analysisKey),
      });
      return buildPreciseInteractiveDecision(state, fileId, analysisKey, { requireOverlayReady: true }) || {
        proceed: false,
        meta: buildFastInteractiveMeta(true, "not-ready"),
        analysisOverlay: null,
      };
    }

    try {
      if (isCancellationRequested(cancelToken)) {
        return {
          proceed: true,
          meta: buildFastInteractiveMeta(true, "cancelled"),
          analysisOverlay: null,
        };
      }
      await requestPreciseAnalysisWarmupForFile(fileId, {
        priority: PREPROCESS_TASK_PRIORITY_USER_VISIBLE,
        popupPolicy: "none",
        force: true,
      });
      if (buildHighlightAnalysisWarmupKey(state, fileId) !== analysisKey || isCancellationRequested(cancelToken)) {
        return {
          proceed: true,
          meta: buildFastInteractiveMeta(true, "cancelled"),
          analysisOverlay: null,
        };
      }
    } catch (error) {
      if (deps.isLsRequestCancelledError(error) || isCancellationRequested(cancelToken)) {
        return {
          proceed: true,
          meta: buildFastInteractiveMeta(true, "cancelled"),
          analysisOverlay: null,
        };
      }
      traceRuntime("highlight", "ensure-interactive-accuracy-error", {
        fileId,
        interactionKind,
        reason: error instanceof Error ? error.message : String(error),
      });
      return {
        proceed: true,
        meta: buildFastInteractiveMeta(true, "error"),
        analysisOverlay: null,
      };
    }

    return buildPreciseInteractiveDecision(state, fileId, analysisKey) || {
      proceed: true,
      meta: buildFastInteractiveMeta(true, "not-ready"),
      analysisOverlay: null,
    };
  }

  async function beginProgressiveInteractiveAccuracy(
    fileId: string,
    interactionKind: ProgressiveInteractiveAccuracyKind,
    cancelToken: MonacoCancellationTokenLike | null | undefined,
  ): Promise<ProgressiveInteractiveAccuracyResult> {
    traceRuntime("highlight", "begin-progressive-interactive-accuracy", {
      fileId,
      interactionKind,
      preciseBranchTrackingEnabled: state.preciseBranchTrackingEnabled,
    });
    if (!state.preciseBranchTrackingEnabled) {
      return {
        immediateDecision: {
          proceed: true,
          meta: buildFastInteractiveMeta(false),
          analysisOverlay: null,
        },
        preciseUpgradePromise: null,
      };
    }
    if (isCancellationRequested(cancelToken)) {
      return {
        immediateDecision: {
          proceed: true,
          meta: buildFastInteractiveMeta(true, "cancelled"),
          analysisOverlay: null,
        },
        preciseUpgradePromise: null,
      };
    }

    const analysisKey = buildHighlightAnalysisWarmupKey(state, fileId);
    const existingPreciseDecision = buildPreciseInteractiveDecision(state, fileId, analysisKey);
    if (existingPreciseDecision) {
      return {
        immediateDecision: existingPreciseDecision,
        preciseUpgradePromise: null,
      };
    }

    const preciseUpgradePromise = (async (): Promise<InteractiveAccuracyDecision | null> => {
      try {
        await requestPreciseAnalysisWarmupForFile(fileId, {
          priority: PREPROCESS_TASK_PRIORITY_USER_VISIBLE,
          popupPolicy: "none",
          force: true,
        });
        if (buildHighlightAnalysisWarmupKey(state, fileId) !== analysisKey) {
          return {
            proceed: true,
            meta: buildFastInteractiveMeta(true, "cancelled"),
            analysisOverlay: null,
          };
        }
      } catch (error) {
        if (deps.isLsRequestCancelledError(error)) {
          return {
            proceed: true,
            meta: buildFastInteractiveMeta(true, "cancelled"),
            analysisOverlay: null,
          };
        }
        traceRuntime("highlight", "begin-progressive-interactive-accuracy-error", {
          fileId,
          interactionKind,
          reason: error instanceof Error ? error.message : String(error),
        });
        return {
          proceed: true,
          meta: buildFastInteractiveMeta(true, "error"),
          analysisOverlay: null,
        };
      }

      return buildPreciseInteractiveDecision(state, fileId, analysisKey) || {
        proceed: true,
        meta: buildFastInteractiveMeta(true, "not-ready"),
        analysisOverlay: null,
      };
    })();

    return {
      immediateDecision: {
        proceed: true,
        meta: buildFastInteractiveMeta(true, "not-ready"),
        analysisOverlay: null,
      },
      preciseUpgradePromise,
    };
  }

  async function ensureNavigationReady(
    fileId: string,
    cancelToken: MonacoCancellationTokenLike | null | undefined,
  ): Promise<boolean> {
    const decision = await ensureInteractiveAccuracyReady(fileId, "definition", cancelToken);
    return decision.proceed && decision.meta.analysisRoute === "precise";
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
    scheduleActiveFilePrecisePreparation(PREPROCESS_TASK_PRIORITY_USER_VISIBLE);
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
    scheduleActiveFilePrecisePreparation(PREPROCESS_TASK_PRIORITY_USER_VISIBLE);
  }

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
      cancelQueuedPreprocessTasks(
        (task) => task.kind === "precise-preprocess" && task.status === "pending" && task.priority <= PREPROCESS_TASK_PRIORITY_USER_VISIBLE,
      );
    } else {
      scheduleActiveFilePrecisePreparation(PREPROCESS_TASK_PRIORITY_BACKGROUND);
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
      clearAllInactiveBranchRangeDecorations();
    } else {
      await refreshInactiveRangesForActiveFile({ forceRequest: true });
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
        await syncHighlightAnalysisModeToWorker({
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
      cancelQueuedPreprocessTasks((task) => task.kind === "precise-preprocess" && task.status === "pending");
    } else {
      scheduleActiveFilePrecisePreparation(PREPROCESS_TASK_PRIORITY_USER_VISIBLE);
    }
    const nextEffective = isEffectiveInactiveSemanticDimmingEnabled(state);
    if (previousEffective !== nextEffective) {
      deps.registerShaderV2Languages(state.monaco, state.catalog, { dimInactiveSemanticTokens: nextEffective });
    }
    deps.syncUi();
    await refreshInactiveRangesForActiveFile({ forceRequest: true });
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
        await syncExternalHighlightMacrosToWorker({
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

  async function clearHighlightAnalysisCachesFromUi(): Promise<void> {
    try {
      await Promise.all([
        state.lsClient.request("clearHighlightAnalysisCaches", {}),
        state.preciseAnalysisClient.request("clearHighlightAnalysisCaches", {}),
      ]);
      cancelQueuedPreprocessTasks(() => true);
      state.semanticTokenCacheByFileId.clear();
      state.inactiveBranchRangesByFileId.clear();
      clearAllInteractiveOverlayState(state);
      markAllOpenPreciseAnalysisStates(
        state,
        state.preciseBranchTrackingEnabled ? "stale" : "fast-ready",
      );
      deps.setStatus(state, deps.text(state, "status.highlightSettings.cache.cleared"));
      deps.syncUi();
      scheduleActiveFilePrecisePreparation(PREPROCESS_TASK_PRIORITY_BACKGROUND);
    } catch (error) {
      console.warn("[shader-viewer-v2] highlight cache clear failed", { error });
      deps.setStatus(state, deps.text(state, "status.highlightSettings.cache.clearFailed", {
        reason: error instanceof Error ? error.message : String(error),
      }));
    }
  }

  function handleHighlightAnalysisProgress(payload: LSHighlightAnalysisProgressPayload): void {
    if (!payload.progressToken || payload.progressToken !== state.highlightAnalysisProgressToken) {
      return;
    }
    state.highlightAnalysisRecursiveVisitCount = Math.max(0, Math.floor(Number(payload.recursiveVisitCount || 0)));
    if (state.highlightAnalysisPopupVisible) {
      syncHighlightAnalysisLoadingPopup(state, deps);
    }
  }

  function registerWorkerListeners(): void {
    traceRuntime("highlight", "register-worker-listeners");
    state.lsClient.onDiagnostics((fileId, diagnostics) => {
      state.inactiveBranchRangesByFileId.delete(fileId);
      state.diagnosticsByFileId.set(fileId, diagnostics);
      deps.applyDiagnosticsForFile(state, fileId);
      if (fileId === state.documentState.currentFileId) {
        void refreshInactiveBranchRangeDecorationsForFile(fileId, { forceRequest: true });
      }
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
      clearAllInactiveBranchRangeDecorations();
      return;
    }
    if (options?.refreshContextIfOpen !== false && state.highlightSettingsPopoverOpen) {
      void refreshHighlightMacroContextCatalog();
    }
    if (options?.awaitDecorations === false) {
      void refreshInactiveBranchRangeDecorationsForFile(fileId);
    } else {
      await refreshInactiveBranchRangeDecorationsForFile(fileId);
    }
    scheduleActiveFilePrecisePreparation(PREPROCESS_TASK_PRIORITY_BACKGROUND);
  }

  function handleDocumentUpdated(fileId: string): void {
    traceRuntime("highlight", "document-updated", {
      fileId,
      preciseBranchTrackingEnabled: state.preciseBranchTrackingEnabled,
      backgroundPrecisePreparationEnabled: state.backgroundPrecisePreparationEnabled,
      isCurrentFile: state.documentState.currentFileId === fileId,
    });
    state.inactiveBranchRangesByFileId.delete(fileId);
    clearInteractiveOverlayStateForFile(state, fileId);
    markPreciseAnalysisState(state, fileId, "stale", null, getTrackedModelVersion(state, fileId));
    if (state.preciseBranchTrackingEnabled && state.backgroundPrecisePreparationEnabled && state.documentState.currentFileId === fileId) {
      void requestPreciseAnalysisWarmupForFile(fileId).catch((error) => {
        console.warn("[shader-viewer-v2] background precise preparation failed", { fileId, error });
      });
    }
    if (state.highlightSettingsPopoverOpen && state.documentState.currentFileId === fileId) {
      void refreshHighlightMacroContextCatalog();
    }
  }

  return {
    runWithBusyUi,
    registerWorkerListeners,
    refreshHighlightMacroContextCatalog,
    handleActiveFileChanged,
    handleDocumentUpdated,
    beginProgressiveInteractiveAccuracy,
    ensureInteractiveAccuracyReady,
    ensureNavigationReady,
    refreshInactiveRangesForActiveFile,
    syncHighlightAnalysisModeToWorker,
    syncExternalHighlightMacrosToWorker,
    applyInactiveSemanticDimmingSetting,
    applyBackgroundPrecisePreparationSetting,
    applyInactiveBranchRangeDimmingSetting,
    applyPreciseBranchTrackingSetting,
    commitHighlightMacroSelection,
    clearHighlightAnalysisCachesFromUi,
  };
}
