import { PREPROCESS_TASK_PRIORITY_USER_BLOCKING, PREPROCESS_TASK_PRIORITY_USER_VISIBLE } from "./constants";
import type {
  HighlightPreprocessAnalysisDeps,
  InteractiveAccuracyDecision,
  InteractiveAccuracyKind,
  MonacoCancellationTokenLike,
  ProgressiveInteractiveAccuracyKind,
  ProgressiveInteractiveAccuracyResult,
  StrictOverlayTargetList,
} from "./preprocess-analysis-types";
import {
  buildFastInteractiveMeta,
  isCancellationRequested,
  isStrictInteractiveAccuracyKind,
} from "./preprocess-analysis-types";
import { traceRuntime } from "../runtime-trace";
import type { RuntimeState } from "./runtime-state";
import {
  buildHighlightAnalysisWarmupKey,
  buildPreciseInteractiveDecision,
  buildRootPreciseDecision,
  normalizeRequestedOverlayTargets,
  resolveInteractiveOverlayCoverage,
  resolvePreciseActiveIncludeTargets,
  resolvePreciseAnalysisState,
} from "./preprocess-overlay-state";

export function createInteractiveAccuracyRouter(
  state: RuntimeState,
  deps: HighlightPreprocessAnalysisDeps,
  helpers: {
    runWithBusyUi: <T>(task: () => Promise<T>, options?: {
      trackProgress?: boolean;
      popupMode?: "auto" | "immediate";
      popupTitle?: string;
      popupDetail?: string;
      statusText?: string;
    }) => Promise<T>;
    requestPreciseAnalysisWarmupForFile: (
      fileId: string,
      options?: {
        priority?: number;
        progressToken?: string | null;
        popupPolicy?: "none" | "auto" | "immediate";
        force?: boolean;
      },
    ) => Promise<void>;
    requestPreciseInteractiveOverlayForFile: (
      fileId: string,
      options?: {
        priority?: number;
        requestedTargetFileIds?: StrictOverlayTargetList;
      },
    ) => Promise<void>;
  },
) {
  async function ensureRootPreciseReady(
    fileId: string,
    cancelToken: MonacoCancellationTokenLike | null | undefined,
  ): Promise<InteractiveAccuracyDecision> {
    traceRuntime("highlight", "ensure-root-precise-ready", {
      fileId,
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
        proceed: false,
        meta: buildFastInteractiveMeta(true, "cancelled"),
        analysisOverlay: null,
      };
    }
    const analysisKey = buildHighlightAnalysisWarmupKey(state, fileId);
    const existingRootDecision = buildRootPreciseDecision(state, fileId, analysisKey);
    if (existingRootDecision) {
      traceRuntime("highlight", "strict-root-precise-ready", {
        fileId,
        analysisKey,
        activeIncludeTargetCount: resolvePreciseActiveIncludeTargets(state, fileId, analysisKey).length,
      });
      return existingRootDecision;
    }
    try {
      await helpers.runWithBusyUi(async () => {
        await helpers.requestPreciseAnalysisWarmupForFile(fileId, {
          priority: PREPROCESS_TASK_PRIORITY_USER_BLOCKING,
          progressToken: state.highlightAnalysisProgressToken,
          popupPolicy: "immediate",
          force: true,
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
      traceRuntime("highlight", "ensure-root-precise-error", {
        fileId,
        reason: error instanceof Error ? error.message : String(error),
      });
      return {
        proceed: false,
        meta: buildFastInteractiveMeta(true, "error"),
        analysisOverlay: null,
      };
    }
    const rootDecision = !isCancellationRequested(cancelToken)
      ? buildRootPreciseDecision(state, fileId, analysisKey)
      : null;
    if (rootDecision) {
      traceRuntime("highlight", "strict-root-precise-ready", {
        fileId,
        analysisKey,
        activeIncludeTargetCount: resolvePreciseActiveIncludeTargets(state, fileId, analysisKey).length,
      });
      return rootDecision;
    }
    return {
      proceed: false,
      meta: buildFastInteractiveMeta(true, "not-ready"),
      analysisOverlay: null,
    };
  }

  async function ensureStrictInteractiveAccuracyReady(
    fileId: string,
    interactionKind: Extract<InteractiveAccuracyKind, "definition" | "references">,
    requestedOverlayTargets: StrictOverlayTargetList,
    cancelToken: MonacoCancellationTokenLike | null | undefined,
  ): Promise<InteractiveAccuracyDecision> {
    traceRuntime("highlight", "ensure-strict-interactive-accuracy-ready", {
      fileId,
      interactionKind,
      preciseBranchTrackingEnabled: state.preciseBranchTrackingEnabled,
    });
    const rootDecision = await ensureRootPreciseReady(fileId, cancelToken);
    if (!rootDecision.proceed || rootDecision.meta.analysisRoute !== "precise") {
      return rootDecision;
    }
    if (isCancellationRequested(cancelToken)) {
      return {
        proceed: false,
        meta: buildFastInteractiveMeta(true, "cancelled"),
        analysisOverlay: null,
      };
    }
    const analysisKey = buildHighlightAnalysisWarmupKey(state, fileId);
    const normalizedRequestedTargets = normalizeRequestedOverlayTargets(
      state,
      fileId,
      analysisKey,
      requestedOverlayTargets,
    );
    const existingPreciseDecision = buildPreciseInteractiveDecision(state, fileId, analysisKey, {
      requireOverlayReady: true,
      requestedOverlayTargets: normalizedRequestedTargets,
    });
    if (existingPreciseDecision || normalizedRequestedTargets.length === 0) {
      traceRuntime("highlight", "strict-overlay-coverage-hit", {
        fileId,
        analysisKey,
        requestedTargetCount: normalizedRequestedTargets.length,
      });
      return existingPreciseDecision || rootDecision;
    }
    traceRuntime("highlight", "strict-overlay-coverage-miss", {
      fileId,
      analysisKey,
      requestedTargetCount: normalizedRequestedTargets.length,
    });
    try {
      await helpers.runWithBusyUi(async () => {
        await helpers.requestPreciseInteractiveOverlayForFile(fileId, {
          priority: PREPROCESS_TASK_PRIORITY_USER_BLOCKING,
          requestedTargetFileIds: normalizedRequestedTargets,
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
    const strictDecision = !isCancellationRequested(cancelToken)
      ? buildPreciseInteractiveDecision(state, fileId, analysisKey, {
        requireOverlayReady: true,
        requestedOverlayTargets: normalizedRequestedTargets,
      })
      : null;
    traceRuntime("highlight", "ensure-navigation-ready-complete", {
      fileId,
      ready: !!strictDecision,
      preciseState: resolvePreciseAnalysisState(state, fileId)?.status || null,
      requestedTargetCount: normalizedRequestedTargets.length,
      coveredTargetCount: resolveInteractiveOverlayCoverage(state, fileId, analysisKey).length,
    });
    return strictDecision || {
      proceed: false,
      meta: buildFastInteractiveMeta(true, "not-ready"),
      analysisOverlay: null,
    };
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
    if (isStrictInteractiveAccuracyKind(interactionKind)) {
      return ensureStrictInteractiveAccuracyReady(
        fileId,
        interactionKind,
        resolvePreciseActiveIncludeTargets(state, fileId, analysisKey),
        cancelToken,
      );
    }
    const existingPreciseDecision = buildPreciseInteractiveDecision(state, fileId, analysisKey, {
      requireOverlayReady: false,
    });
    if (existingPreciseDecision) {
      return existingPreciseDecision;
    }

    try {
      if (isCancellationRequested(cancelToken)) {
        return {
          proceed: true,
          meta: buildFastInteractiveMeta(true, "cancelled"),
          analysisOverlay: null,
        };
      }
      await helpers.requestPreciseAnalysisWarmupForFile(fileId, {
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
        await helpers.requestPreciseAnalysisWarmupForFile(fileId, {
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
    const decision = await ensureRootPreciseReady(fileId, cancelToken);
    return decision.proceed && decision.meta.analysisRoute === "precise";
  }

  return {
    ensureRootPreciseReady,
    ensureStrictInteractiveAccuracyReady,
    ensureInteractiveAccuracyReady,
    beginProgressiveInteractiveAccuracy,
    ensureNavigationReady,
  };
}
