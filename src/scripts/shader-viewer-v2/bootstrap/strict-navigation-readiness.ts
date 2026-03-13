import { traceRuntime } from "../runtime-trace";
import type { ViewerV2AnalysisContextOverlay } from "../types";
import {
  isStrictAnalysisBridgeReady,
  resolveAnalysisBridgeOverlay,
  resolveAnalysisBridgeOverlaySignature,
} from "./analysis-context-bridge";
import { getTrackedModelVersion } from "./model-registry";
import {
  buildPreciseInteractiveMeta,
  type InteractiveAccuracyDecision,
} from "./preprocess-analysis-types";
import {
  buildHighlightAnalysisWarmupKey,
  collectTransitiveIncludeTargets,
  isPreciseAnalysisReadyForFile,
  resolvePreciseActiveIncludeTargets,
  resolvePreciseAnalysisState,
  resolvePreciseDemandCompletenessState,
} from "./preprocess-overlay-state";
import type { RuntimeState } from "./runtime-state";

export type StrictRootPreciseVetoReason = "root-not-ready" | "bridge-not-ready";

export type StrictRootPreciseGate = {
  analysisKey: string;
  analysisOverlay: ViewerV2AnalysisContextOverlay | null;
  overlaySignature: string;
  preciseReady: boolean;
  strictRootReady: boolean;
  bridgeReady: boolean;
  vetoReason: StrictRootPreciseVetoReason | null;
  decision: InteractiveAccuracyDecision | null;
};

export type SameFileDefinitionBridgeBypassPlan =
  | {
      allowed: true;
      analysisKey: string;
      analysisOverlay: ViewerV2AnalysisContextOverlay | null;
      overlaySignature: string;
    }
  | {
      allowed: false;
      analysisKey: string;
      reason: "cancelled" | "root-not-ready" | "bridge-ready";
    };

export type RootContextDefinitionBridgeBypassPlan =
  | {
      allowed: true;
      analysisKey: string;
      allowedFileIds: string[];
    }
  | {
      allowed: false;
      analysisKey: string;
      reason: "cancelled" | "root-not-ready" | "bridge-ready";
    };

function evaluateStrictRootPreciseGate(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
): StrictRootPreciseGate {
  const analysisOverlay = resolveAnalysisBridgeOverlay(state, fileId);
  const overlaySignature = resolveAnalysisBridgeOverlaySignature(state, fileId);
  const preciseReady = isPreciseAnalysisReadyForFile(state, fileId, analysisKey);
  const completeness = resolvePreciseDemandCompletenessState(state, fileId, analysisKey);
  const strictRootReady = preciseReady && completeness?.requiredSourceComplete === true;
  const bridgeReady = strictRootReady && isStrictAnalysisBridgeReady(state, fileId);
  const vetoReason: StrictRootPreciseVetoReason | null =
    !strictRootReady ? "root-not-ready" : bridgeReady ? null : "bridge-not-ready";
  return {
    analysisKey,
    analysisOverlay,
    overlaySignature,
    preciseReady,
    strictRootReady,
    bridgeReady,
    vetoReason,
    decision: vetoReason
      ? null
      : {
          proceed: true,
          meta: buildPreciseInteractiveMeta(),
          analysisOverlay,
        },
  };
}

function traceStrictRootPreciseVeto(
  state: RuntimeState,
  fileId: string,
  gate: StrictRootPreciseGate,
): void {
  const completeness = resolvePreciseDemandCompletenessState(state, fileId, gate.analysisKey);
  if (gate.vetoReason === "root-not-ready") {
    const currentPreciseState = resolvePreciseAnalysisState(state, fileId);
    traceRuntime("highlight", "strict-root-precise-veto", {
      fileId,
      analysisKey: gate.analysisKey,
      reason: "root-not-ready",
      preciseState: currentPreciseState?.status || null,
      preciseStateAnalysisKeyMatches: currentPreciseState?.analysisKey === gate.analysisKey,
      preciseStateVersion: currentPreciseState?.version || null,
      trackedVersion: getTrackedModelVersion(state, fileId),
      requiredSourceComplete: completeness?.requiredSourceComplete === true,
      requiredSourceMissingCount: completeness?.requiredSourceMissingCount || 0,
      missingRequiredTargetCount: completeness?.missingRequiredSourceFileIds.length || 0,
    });
    return;
  }
  if (gate.vetoReason === "bridge-not-ready") {
    traceRuntime("highlight", "strict-root-precise-veto", {
      fileId,
      analysisKey: gate.analysisKey,
      reason: "bridge-not-ready",
      requiredSourceComplete: completeness?.requiredSourceComplete === true,
      requiredSourceMissingCount: completeness?.requiredSourceMissingCount || 0,
      missingRequiredTargetCount: completeness?.missingRequiredSourceFileIds.length || 0,
      activeIncludeTargetCount: resolvePreciseActiveIncludeTargets(state, fileId, gate.analysisKey).length,
      overlaySignature: gate.overlaySignature,
    });
  }
}

export function resolveStrictRootPreciseGate(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
): StrictRootPreciseGate {
  const gate = evaluateStrictRootPreciseGate(state, fileId, analysisKey);
  if (gate.vetoReason) {
    traceStrictRootPreciseVeto(state, fileId, gate);
  }
  return gate;
}

export function buildStrictRootPreciseDecision(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
): InteractiveAccuracyDecision | null {
  return resolveStrictRootPreciseGate(state, fileId, analysisKey).decision;
}

export function isStrictRootPreciseReadyForFile(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
): boolean {
  return evaluateStrictRootPreciseGate(state, fileId, analysisKey).strictRootReady;
}

export function resolveSameFileDefinitionBridgeBypassPlan(
  state: RuntimeState,
  fileId: string,
  options?: { cancelled?: boolean },
): SameFileDefinitionBridgeBypassPlan {
  const analysisKey = buildHighlightAnalysisWarmupKey(state, fileId);
  if (options?.cancelled === true) {
    return {
      allowed: false,
      analysisKey,
      reason: "cancelled",
    };
  }
  const gate = evaluateStrictRootPreciseGate(state, fileId, analysisKey);
  if (!gate.strictRootReady) {
    return {
      allowed: false,
      analysisKey,
      reason: "root-not-ready",
    };
  }
  if (gate.bridgeReady) {
    return {
      allowed: false,
      analysisKey,
      reason: "bridge-ready",
    };
  }
  return {
    allowed: true,
    analysisKey,
    analysisOverlay: gate.analysisOverlay,
    overlaySignature: gate.overlaySignature,
  };
}

export function resolveRootContextDefinitionBridgeBypassPlan(
  state: RuntimeState,
  fileId: string,
  options?: { cancelled?: boolean; maxTargets?: number },
): RootContextDefinitionBridgeBypassPlan {
  const analysisKey = buildHighlightAnalysisWarmupKey(state, fileId);
  if (options?.cancelled === true) {
    return {
      allowed: false,
      analysisKey,
      reason: "cancelled",
    };
  }
  const gate = evaluateStrictRootPreciseGate(state, fileId, analysisKey);
  if (!gate.strictRootReady) {
    return {
      allowed: false,
      analysisKey,
      reason: "root-not-ready",
    };
  }
  if (gate.bridgeReady) {
    return {
      allowed: false,
      analysisKey,
      reason: "bridge-ready",
    };
  }
  const allowedFileIds = [...new Set([
    fileId,
    ...collectTransitiveIncludeTargets(
      state.includeTargetsBySource,
      fileId,
      options?.maxTargets || 240,
    ),
  ])];
  return {
    allowed: true,
    analysisKey,
    allowedFileIds,
  };
}
