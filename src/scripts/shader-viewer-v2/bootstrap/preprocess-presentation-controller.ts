import type { LSInactiveBranchRangesResponse } from "../ls/protocol";
import type { ViewerV2SemanticTokens } from "../types";
import { traceRuntime } from "../runtime-trace";
import { isEffectiveInactiveBranchRangeDimmingEnabled } from "./highlight-macro-state";
import { getLiveModelForFile, getTrackedModelFileIds, getTrackedModelVersion } from "./model-registry";
import {
  buildHighlightAnalysisWarmupKey,
} from "./preprocess-overlay-state";
import {
  beginVisiblePresentationEpochState,
  clearVisiblePresentationStateForFile,
  consumePreparedVisibleSemanticTokens,
  markVisiblePresentationDeferredState,
} from "./preprocess-presentation-state";
import type { HighlightPreprocessAnalysisDeps } from "./preprocess-analysis-types";
import type {
  RuntimeState,
  SemanticEnvironmentFlavor,
  SemanticEnvironmentSignature,
  VisibleSemanticTokenRequestKind,
  VisiblePreprocessPresentationStage,
} from "./runtime-state";
import { isCancellationRequested } from "./preprocess-analysis-types";
import { encodeSemanticTokens } from "./semantic-token-encoding";
import {
  getCurrentSemanticEnvironment,
  getStableSemanticEnvironment,
} from "./semantic-environment";

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function createPreprocessPresentationController(
  state: RuntimeState,
  deps: HighlightPreprocessAnalysisDeps,
) {
  function resolveVisibleSemanticRequestMismatchReason(
    requestState: {
      epoch: number;
      fileId: string;
      analysisKey: string;
      docVersion: number;
      semanticEnvironmentSignature: string;
      requestFlavor: SemanticEnvironmentFlavor;
      requestKind: VisibleSemanticTokenRequestKind;
    } | null | undefined,
    params: {
      epoch: number;
      fileId: string;
      analysisKey: string;
      docVersion: number;
      semanticEnvironmentSignature: string;
    },
    options?: { commitOnly?: boolean },
  ): string | null {
    if (!requestState) return "missing-request";
    if (requestState.fileId !== params.fileId) return "file-changed";
    if (requestState.epoch !== params.epoch) return "visible-epoch-changed";
    if (requestState.analysisKey !== params.analysisKey) return "analysis-key-changed";
    if (requestState.docVersion !== params.docVersion) return "doc-version-changed";
    if (requestState.semanticEnvironmentSignature !== params.semanticEnvironmentSignature) {
      return "semantic-environment-changed";
    }
    if (options?.commitOnly && requestState.requestKind !== "commit-visible") {
      return "request-kind-upgrade";
    }
    return null;
  }

  async function requestInactiveBranchRangesForFile(fileId: string): Promise<LSInactiveBranchRangesResponse | null> {
    if (!fileId || !getLiveModelForFile(state, fileId)) {
      return null;
    }
    const requestVersion = getTrackedModelVersion(state, fileId);
    const requestAnalysisKey = buildHighlightAnalysisWarmupKey(state, fileId);
    const result = await state.lsClient.request("getInactiveBranchRanges", { fileId }, {
      requestKey: `inactive-branch-ranges:${fileId}`,
      dropStale: true,
    });
    const currentVersion = getTrackedModelVersion(state, fileId);
    if (
      result.fileId !== fileId
      || currentVersion !== requestVersion
      || requestAnalysisKey !== buildHighlightAnalysisWarmupKey(state, fileId)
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

  function clearVisiblePresentationForFile(fileId: string): void {
    clearVisiblePresentationStateForFile(state, fileId);
  }

  function beginVisiblePresentationEpoch(fileId: string): number {
    const nextState = beginVisiblePresentationEpochState(state, fileId);
    traceRuntime("highlight", "visible-presentation-epoch-start", {
      epoch: nextState.epoch,
      fileId,
      analysisKey: nextState.analysisKey,
      docVersion: nextState.docVersion,
    });
    return nextState.epoch;
  }

  function resolveVisibleSemanticRequestEnvironment(
    fileId: string,
    requestKind: VisibleSemanticTokenRequestKind,
  ): SemanticEnvironmentSignature | null {
    if (!fileId || state.semanticWorkerConfigInFlight) {
      return null;
    }
    if (requestKind === "commit-visible") {
      return getStableSemanticEnvironment(state, fileId);
    }
    if (!state.projectSemanticSnapshotId && !state.projectSymbolsFailed) {
      return null;
    }
    return getCurrentSemanticEnvironment(state, fileId);
  }

  function resolveCurrentVisibleSemanticRequestSignature(
    fileId: string,
    requestKind: VisibleSemanticTokenRequestKind,
  ): {
    epoch: number;
    fileId: string;
    analysisKey: string;
    docVersion: number;
    semanticEnvironmentSignature: string;
    requestFlavor: SemanticEnvironmentSignature["flavor"];
  } | null {
    const visibleState = state.visiblePreprocessPresentationState;
    if (!fileId || !visibleState || visibleState.fileId !== fileId || state.documentState.currentFileId !== fileId) {
      return null;
    }
    const semanticEnvironment = resolveVisibleSemanticRequestEnvironment(fileId, requestKind);
    if (!semanticEnvironment) {
      return null;
    }
    return {
      epoch: visibleState.epoch,
      fileId,
      analysisKey: semanticEnvironment.analysisKey,
      docVersion: semanticEnvironment.docVersion,
      semanticEnvironmentSignature: semanticEnvironment.key,
      requestFlavor: semanticEnvironment.flavor,
    };
  }

  function resolveReusableVisibleSemanticRequest(
    params: {
      epoch: number;
      fileId: string;
      analysisKey: string;
      docVersion: number;
      semanticEnvironmentSignature: string;
      requestFlavor: SemanticEnvironmentSignature["flavor"];
      requestKind: VisibleSemanticTokenRequestKind;
    },
    options?: { commitOnly?: boolean },
  ) {
    const requestState = state.visibleSemanticTokenRequestState;
    if (resolveVisibleSemanticRequestMismatchReason(requestState, params, options)) {
      return null;
    }
    return requestState;
  }

  function startVisibleSemanticTokenRequest(params: {
    epoch: number;
    fileId: string;
    analysisKey: string;
    docVersion: number;
    semanticEnvironmentSignature: string;
    requestFlavor: SemanticEnvironmentSignature["flavor"];
    requestKind: VisibleSemanticTokenRequestKind;
  }) {
    const startedAt = performance.now();
    traceRuntime("highlight", "visible-semantic-request-start", {
      epoch: params.epoch,
      fileId: params.fileId,
      analysisKey: params.analysisKey,
      docVersion: params.docVersion,
      semanticEnvironmentSignature: params.semanticEnvironmentSignature,
      requestFlavor: params.requestFlavor,
      requestKind: params.requestKind,
    });
    const requestKey = `semantic-tokens:${params.fileId}`;
    const promise = (async () => {
      try {
        const documentSnapshot = await deps.captureLiveModelSnapshot(state, params.fileId);
        const semantic = await state.lsClient.request(
          "getSemanticTokens",
          { fileId: params.fileId, documentSnapshot },
          {
            requestKey,
            dropStale: true,
          },
        );
        const currentVisibleState = state.visiblePreprocessPresentationState;
        const currentVersion = getTrackedModelVersion(state, params.fileId);
        const currentAnalysisKey = buildHighlightAnalysisWarmupKey(state, params.fileId);
        let mismatchReason: string | null = null;
        if (!currentVisibleState) mismatchReason = "missing-visible-state";
        else if (currentVisibleState.fileId !== params.fileId) mismatchReason = "visible-file-changed";
        else if (currentVisibleState.epoch !== params.epoch) mismatchReason = "visible-epoch-changed";
        else if (state.documentState.currentFileId !== params.fileId) mismatchReason = "current-file-changed";
        else if (currentVersion !== params.docVersion) mismatchReason = "doc-version-changed";
        else if (currentAnalysisKey !== params.analysisKey) mismatchReason = "analysis-key-changed";
        else {
          const currentEnvironment = resolveVisibleSemanticRequestEnvironment(
            params.fileId,
            params.requestKind,
          );
          if (!currentEnvironment) mismatchReason = "semantic-environment-missing";
          else if (currentEnvironment.key !== params.semanticEnvironmentSignature) {
            mismatchReason = "semantic-environment-changed";
          }
        }
        if (mismatchReason) {
          traceRuntime("highlight", "visible-semantic-request-drop-stale", {
            epoch: params.epoch,
            fileId: params.fileId,
            analysisKey: params.analysisKey,
            docVersion: params.docVersion,
            semanticEnvironmentSignature: params.semanticEnvironmentSignature,
            requestFlavor: params.requestFlavor,
            requestKind: params.requestKind,
            reason: mismatchReason,
            currentAnalysisKey,
            currentVersion,
            currentSemanticEnvironmentSignature:
              resolveVisibleSemanticRequestEnvironment(params.fileId, params.requestKind)?.key || null,
          });
          return null;
        }
        return semantic;
      } catch (error) {
        if (deps.isLsRequestCancelledError(error)) {
          traceRuntime("highlight", "visible-semantic-request-drop-stale", {
            epoch: params.epoch,
            fileId: params.fileId,
            analysisKey: params.analysisKey,
            docVersion: params.docVersion,
            semanticEnvironmentSignature: params.semanticEnvironmentSignature,
            requestFlavor: params.requestFlavor,
            requestKind: params.requestKind,
            reason: "cancelled",
          });
          return null;
        }
        console.warn("[shader-viewer-v2] visible semantic token request failed", {
          fileId: params.fileId,
          requestKind: params.requestKind,
          error,
        });
        return null;
      }
    })();
    const requestState = {
      ...params,
      startedAt,
      promise,
    };
    state.visibleSemanticTokenRequestState = requestState;
    return requestState;
  }

  function ensureVisibleSemanticTokenRequest(
    params: {
      epoch: number;
      fileId: string;
      analysisKey: string;
      docVersion: number;
      semanticEnvironmentSignature: string;
      requestFlavor: SemanticEnvironmentSignature["flavor"];
      requestKind: VisibleSemanticTokenRequestKind;
    },
    options?: { commitOnly?: boolean },
  ) {
    const reusable = resolveReusableVisibleSemanticRequest(params, options);
    if (reusable) {
      traceRuntime("highlight", "visible-semantic-request-reuse", {
        epoch: reusable.epoch,
        fileId: reusable.fileId,
        analysisKey: reusable.analysisKey,
        docVersion: reusable.docVersion,
        semanticEnvironmentSignature: reusable.semanticEnvironmentSignature,
        requestFlavor: reusable.requestFlavor,
        requestKind: reusable.requestKind,
        requestedKind: params.requestKind,
      });
      return reusable;
    }
    const previousRequestState = state.visibleSemanticTokenRequestState;
    const restartReason = resolveVisibleSemanticRequestMismatchReason(previousRequestState, params, options);
    if (previousRequestState && restartReason) {
      traceRuntime("highlight", "visible-semantic-request-restart", {
        previousEpoch: previousRequestState.epoch,
        previousFileId: previousRequestState.fileId,
        previousAnalysisKey: previousRequestState.analysisKey,
        previousDocVersion: previousRequestState.docVersion,
        previousSemanticEnvironmentSignature: previousRequestState.semanticEnvironmentSignature,
        previousRequestFlavor: previousRequestState.requestFlavor,
        previousRequestKind: previousRequestState.requestKind,
        nextEpoch: params.epoch,
        nextFileId: params.fileId,
        nextAnalysisKey: params.analysisKey,
        nextDocVersion: params.docVersion,
        nextSemanticEnvironmentSignature: params.semanticEnvironmentSignature,
        nextRequestFlavor: params.requestFlavor,
        nextRequestKind: params.requestKind,
        reason: restartReason,
      });
    }
    return startVisibleSemanticTokenRequest(params);
  }

  async function awaitVisibleSemanticTokensForCurrentFile(
    fileId: string,
    token?: { isCancellationRequested?: boolean } | null,
  ): Promise<ViewerV2SemanticTokens | null> {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      if (isCancellationRequested(token)) {
        return null;
      }
      const signature = resolveCurrentVisibleSemanticRequestSignature(fileId, "fast-visible");
      if (!signature) {
        return null;
      }
      const requestState = ensureVisibleSemanticTokenRequest({
        ...signature,
        requestKind: "fast-visible",
      });
      const semantic = await requestState.promise;
      if (isCancellationRequested(token)) {
        return null;
      }
      if (semantic) {
        return semantic;
      }
      const currentRequestState = state.visibleSemanticTokenRequestState;
      if (!currentRequestState || currentRequestState.promise === requestState.promise) {
        return null;
      }
    }
    return null;
  }

  async function activateVisibleFile(
    fileId: string,
    options?: { awaitDecorations?: boolean; refreshSemanticTokens?: boolean },
  ): Promise<void> {
    if (!fileId) {
      state.visiblePreprocessPresentationState = null;
      state.visibleSemanticTokenRequestState = null;
      state.preparedVisiblePreprocessPresentation = null;
      clearAllInactiveBranchRangeDecorations();
      return;
    }
    beginVisiblePresentationEpoch(fileId);
    state.semanticTokenCacheByFileId.delete(fileId);
    if (options?.refreshSemanticTokens !== false && state.documentState.currentFileId === fileId) {
      const signature = resolveCurrentVisibleSemanticRequestSignature(fileId, "fast-visible");
      if (signature) {
        void ensureVisibleSemanticTokenRequest({
          ...signature,
          requestKind: "fast-visible",
        }).promise;
      }
    }
    if (options?.refreshSemanticTokens !== false && state.documentState.currentFileId === fileId) {
      deps.refreshSemanticTokensForActiveModel(state);
    }
    if (options?.awaitDecorations === false) {
      void refreshInactiveBranchRangeDecorationsForFile(fileId, { forceRequest: true });
    } else {
      await refreshInactiveBranchRangeDecorationsForFile(fileId, { forceRequest: true });
    }
  }

  function resetVisibleCurrentFileState(fileId: string): void {
    if (!fileId || state.documentState.currentFileId !== fileId) {
      clearVisiblePresentationForFile(fileId);
      return;
    }
    beginVisiblePresentationEpoch(fileId);
  }

  function markVisibleCurrentFileCommitDeferred(
    fileId: string,
    analysisKey: string,
    docVersion: number,
  ): void {
    const nextState = markVisiblePresentationDeferredState(state, fileId, analysisKey, docVersion);
    if (!nextState) {
      return;
    }
    traceRuntime("highlight", "visible-presentation-defer-followup", {
      epoch: nextState.epoch,
      fileId,
      analysisKey,
      docVersion,
      committedStage: nextState.committedStage,
    });
  }

  async function commitVisibleCurrentFilePresentation(params: {
    fileId: string;
    analysisKey: string;
    docVersion: number;
    stage: Exclude<VisiblePreprocessPresentationStage, "fast">;
  }): Promise<void> {
    const commitStartedAt = performance.now();
    const visibleState = state.visiblePreprocessPresentationState;
    if (!visibleState || visibleState.fileId !== params.fileId || state.documentState.currentFileId !== params.fileId) {
      traceRuntime("highlight", "visible-presentation-drop-stale", {
        fileId: params.fileId,
        analysisKey: params.analysisKey,
        docVersion: params.docVersion,
        stage: params.stage,
        reason: "not-current",
      });
      return;
    }
    const epoch = visibleState.epoch;
    traceRuntime("highlight", "visible-presentation-commit-start", {
      epoch,
      fileId: params.fileId,
      analysisKey: params.analysisKey,
      docVersion: params.docVersion,
      stage: params.stage,
    });
    const stableEnvironment = getStableSemanticEnvironment(state, params.fileId);
    if (!stableEnvironment) {
      traceRuntime("highlight", "visible-presentation-drop-stale", {
        epoch,
        fileId: params.fileId,
        analysisKey: params.analysisKey,
        docVersion: params.docVersion,
        stage: params.stage,
        reason: "stable-semantic-environment-missing",
      });
      return;
    }
    let semanticElapsedMs = 0;
    let inactiveRangesElapsedMs = 0;
    const [semanticPayload, inactiveRangesPayload] = await Promise.all([
      (async () => {
        const semanticStartedAt = performance.now();
        const payload = await ensureVisibleSemanticTokenRequest({
          epoch,
          fileId: params.fileId,
          analysisKey: params.analysisKey,
          docVersion: params.docVersion,
          semanticEnvironmentSignature: stableEnvironment.key,
          requestFlavor: stableEnvironment.flavor,
          requestKind: "commit-visible",
        }, {
          commitOnly: true,
        }).promise;
        semanticElapsedMs = Math.round((performance.now() - semanticStartedAt) * 10) / 10;
        traceRuntime("highlight", "visible-presentation-semantic-ready", {
          epoch,
          fileId: params.fileId,
          analysisKey: params.analysisKey,
          docVersion: params.docVersion,
          stage: params.stage,
          semanticElapsedMs,
          hasPayload: !!payload,
        });
        return payload;
      })(),
      (async () => {
        const inactiveRangesStartedAt = performance.now();
        const payload = await requestInactiveBranchRangesForFile(params.fileId);
        inactiveRangesElapsedMs = Math.round((performance.now() - inactiveRangesStartedAt) * 10) / 10;
        traceRuntime("highlight", "visible-presentation-inactive-ranges-ready", {
          epoch,
          fileId: params.fileId,
          analysisKey: params.analysisKey,
          docVersion: params.docVersion,
          stage: params.stage,
          inactiveRangesElapsedMs,
          hasPayload: !!payload,
          inactiveRangeCount: payload?.ranges.length || 0,
        });
        return payload;
      })(),
    ]);
    traceRuntime("highlight", "visible-presentation-payloads-ready", {
      epoch,
      fileId: params.fileId,
      analysisKey: params.analysisKey,
      docVersion: params.docVersion,
      stage: params.stage,
      semanticElapsedMs,
      inactiveRangesElapsedMs,
      payloadElapsedMs: Math.round((performance.now() - commitStartedAt) * 10) / 10,
      hasSemanticPayload: !!semanticPayload,
      hasInactiveRangesPayload: !!inactiveRangesPayload,
    });
    const currentVisibleState = state.visiblePreprocessPresentationState;
    const currentVersion = getTrackedModelVersion(state, params.fileId);
    const currentAnalysisKey = buildHighlightAnalysisWarmupKey(state, params.fileId);
    if (
      !currentVisibleState
      || currentVisibleState.fileId !== params.fileId
      || currentVisibleState.epoch !== epoch
      || state.documentState.currentFileId !== params.fileId
      || currentVersion !== params.docVersion
      || currentAnalysisKey !== params.analysisKey
      || !semanticPayload
    ) {
      traceRuntime("highlight", "visible-presentation-drop-stale", {
        epoch,
        fileId: params.fileId,
        analysisKey: params.analysisKey,
        docVersion: params.docVersion,
        stage: params.stage,
        reason: !semanticPayload ? "missing-semantic-payload" : "epoch-analysis-mismatch",
        currentAnalysisKey,
        currentVersion,
      });
      return;
    }
    const encodedSemanticTokens = encodeSemanticTokens(semanticPayload);
    state.preparedVisiblePreprocessPresentation = {
      epoch,
      fileId: params.fileId,
      analysisKey: params.analysisKey,
      docVersion: params.docVersion,
      semanticEnvironmentSignature: stableEnvironment.key,
      encodedSemanticTokens,
      inactiveRangesPayload,
      stage: params.stage,
    };
    traceRuntime("highlight", "visible-presentation-stage-prepared", {
      epoch,
      fileId: params.fileId,
      analysisKey: params.analysisKey,
      docVersion: params.docVersion,
      stage: params.stage,
      semanticElapsedMs,
      inactiveRangesElapsedMs,
      commitElapsedMs: Math.round((performance.now() - commitStartedAt) * 10) / 10,
      tokenCount: semanticPayload.tokens.length,
      inactiveRangeCount: inactiveRangesPayload?.ranges.length || 0,
    });
    state.semanticTokenCacheByFileId.set(params.fileId, encodedSemanticTokens);
    state.inactiveBranchRangesByFileId.set(params.fileId, inactiveRangesPayload || {
      fileId: params.fileId,
      docVersion: params.docVersion,
      ranges: [],
    });
    applyInactiveBranchRangeDecorationsForFile(params.fileId, inactiveRangesPayload);
    state.visiblePreprocessPresentationState = {
      epoch,
      fileId: params.fileId,
      analysisKey: params.analysisKey,
      docVersion: params.docVersion,
      committedStage: params.stage,
      deferredFollowup: false,
    };
    traceRuntime("highlight", "visible-presentation-commit", {
      epoch,
      fileId: params.fileId,
      analysisKey: params.analysisKey,
      docVersion: params.docVersion,
      stage: params.stage,
      semanticElapsedMs,
      inactiveRangesElapsedMs,
      commitElapsedMs: Math.round((performance.now() - commitStartedAt) * 10) / 10,
    });
    deps.refreshSemanticTokensForActiveModel(state);
  }

  function consumePreparedSemanticTokens(fileId: string): Uint32Array | null {
    return consumePreparedVisibleSemanticTokens(state, fileId);
  }

  return {
    awaitVisibleSemanticTokensForCurrentFile,
    activateVisibleFile,
    clearAllInactiveBranchRangeDecorations,
    clearInactiveBranchRangeDecorationsForFile,
    clearVisiblePresentationForFile,
    commitVisibleCurrentFilePresentation,
    consumePreparedSemanticTokens,
    markVisibleCurrentFileCommitDeferred,
    refreshInactiveBranchRangeDecorationsForFile,
    refreshInactiveRangesForActiveFile,
    resetVisibleCurrentFileState,
    requestInactiveBranchRangesForFile,
  };
}
