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
  normalizeRequestedOverlayTargets,
  resolveInteractiveOverlayCoverage,
  resolvePreciseActiveIncludeTargets,
  resolvePreciseAnalysisState,
  resolvePreciseDemandCompletenessState,
} from "./preprocess-overlay-state";
import { resolveAnalysisBridgeOverlay } from "./analysis-context-bridge";
import { buildStrictRootPreciseDecision } from "./strict-navigation-readiness";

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
        demandCompleteness?: "best-effort" | "strict-complete";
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
    const traceEnsureRootPrecise = (
      phase: "ensure-root-precise-ready" | "strict-root-precise-ready" | "strict-root-precise-incomplete",
      analysisKey: string,
    ): void => {
      const completeness = resolvePreciseDemandCompletenessState(state, fileId, analysisKey);
      traceRuntime("highlight", phase, {
        fileId,
        analysisKey,
        preciseBranchTrackingEnabled: state.preciseBranchTrackingEnabled,
        preciseState: resolvePreciseAnalysisState(state, fileId)?.status || null,
        requiredSourceComplete: completeness?.requiredSourceComplete === true,
        requiredSourceMissingCount: completeness?.requiredSourceMissingCount || 0,
        missingRequiredTargetCount: completeness?.missingRequiredSourceFileIds.length || 0,
        exactMissingRoundCount: completeness?.exactMissingRoundCount || 0,
        demandCompleteness: completeness?.demandCompleteness || null,
        activeIncludeTargetCount: resolvePreciseActiveIncludeTargets(state, fileId, analysisKey).length,
      });
    };
    if (!state.preciseBranchTrackingEnabled) {
      return {
        proceed: true,
        meta: buildFastInteractiveMeta(false),
        analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
      };
    }
    if (isCancellationRequested(cancelToken)) {
      return {
        proceed: false,
        meta: buildFastInteractiveMeta(true, "cancelled"),
        analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
      };
    }
    const analysisKey = buildHighlightAnalysisWarmupKey(state, fileId);
    traceEnsureRootPrecise("ensure-root-precise-ready", analysisKey);
    const existingRootDecision = buildStrictRootPreciseDecision(state, fileId, analysisKey);
    if (existingRootDecision) {
      traceEnsureRootPrecise("strict-root-precise-ready", analysisKey);
      return existingRootDecision;
    }
    const attemptPopupModes: Array<"immediate" | "auto"> = ["immediate", "auto"];
    for (let attemptIndex = 0; attemptIndex < attemptPopupModes.length; attemptIndex += 1) {
      const popupMode = attemptPopupModes[attemptIndex] || "immediate";
      try {
        await helpers.runWithBusyUi(async () => {
          await helpers.requestPreciseAnalysisWarmupForFile(fileId, {
            priority: PREPROCESS_TASK_PRIORITY_USER_BLOCKING,
            progressToken: state.highlightAnalysisProgressToken,
            popupPolicy: "immediate",
            force: true,
            demandCompleteness: "strict-complete",
          });
        }, {
          trackProgress: true,
          popupMode,
          popupTitle: deps.text(state, "loading.popup.preciseNavigationTitle"),
          popupDetail: deps.text(state, "loading.popup.preciseNavigationDetail"),
        });
      } catch (error) {
        if (deps.isLsRequestCancelledError(error) || isCancellationRequested(cancelToken)) {
          return {
            proceed: false,
            meta: buildFastInteractiveMeta(true, "cancelled"),
            analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
          };
        }
        traceRuntime("highlight", "ensure-root-precise-error", {
          fileId,
          analysisKey,
          attempt: attemptIndex + 1,
          reason: error instanceof Error ? error.message : String(error),
        });
        return {
          proceed: false,
          meta: buildFastInteractiveMeta(true, "error"),
          analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
        };
      }
      const rootDecision = !isCancellationRequested(cancelToken)
        ? buildStrictRootPreciseDecision(state, fileId, analysisKey)
        : null;
      if (rootDecision) {
        traceEnsureRootPrecise("strict-root-precise-ready", analysisKey);
        return rootDecision;
      }
      if (attemptIndex < attemptPopupModes.length - 1) {
        const completeness = resolvePreciseDemandCompletenessState(state, fileId, analysisKey);
        traceRuntime("highlight", "strict-root-precise-retry", {
          fileId,
          analysisKey,
          nextAttempt: attemptIndex + 2,
          exactMissingRoundCount: completeness?.exactMissingRoundCount || 0,
          requiredSourceMissingCount: completeness?.requiredSourceMissingCount || 0,
          missingRequiredTargetCount: completeness?.missingRequiredSourceFileIds.length || 0,
          demandCompleteness: completeness?.demandCompleteness || null,
        });
      }
    }
    traceEnsureRootPrecise("strict-root-precise-incomplete", analysisKey);
    return {
      proceed: false,
      meta: buildFastInteractiveMeta(true, "not-ready"),
      analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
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
        analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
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
          analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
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
        analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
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
      analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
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
        analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
      };
    }
    if (isCancellationRequested(cancelToken)) {
      return {
        proceed: !isStrictInteractiveAccuracyKind(interactionKind),
        meta: buildFastInteractiveMeta(true, "cancelled"),
        analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
      };
    }
    const analysisKey = buildHighlightAnalysisWarmupKey(state, fileId);
    if (isStrictInteractiveAccuracyKind(interactionKind)) {
      const strictInteractionKind: Extract<InteractiveAccuracyKind, "definition" | "references"> = interactionKind;
      return ensureStrictInteractiveAccuracyReady(
        fileId,
        strictInteractionKind,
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
          analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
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
          analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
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
        analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
      };
    }

    return buildPreciseInteractiveDecision(state, fileId, analysisKey) || {
      proceed: true,
      meta: buildFastInteractiveMeta(true, "not-ready"),
      analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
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
          analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
        },
        preciseUpgradePromise: null,
      };
    }
    if (isCancellationRequested(cancelToken)) {
      return {
        immediateDecision: {
          proceed: true,
          meta: buildFastInteractiveMeta(true, "cancelled"),
          analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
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
            analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
          };
        }
      } catch (error) {
        if (deps.isLsRequestCancelledError(error)) {
          return {
            proceed: true,
            meta: buildFastInteractiveMeta(true, "cancelled"),
            analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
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
          analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
        };
      }

      return buildPreciseInteractiveDecision(state, fileId, analysisKey) || {
        proceed: true,
        meta: buildFastInteractiveMeta(true, "not-ready"),
        analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
      };
    })();

    return {
      immediateDecision: {
        proceed: true,
        meta: buildFastInteractiveMeta(true, "not-ready"),
        analysisOverlay: resolveAnalysisBridgeOverlay(state, fileId),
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
