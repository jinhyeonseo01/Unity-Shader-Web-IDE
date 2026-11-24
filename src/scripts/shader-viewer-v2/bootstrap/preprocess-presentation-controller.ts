import type { LSInactiveBranchRangesResponse } from "../ls/protocol";
import type { ViewerV2SemanticTokens } from "../types";
import { traceRuntime } from "../runtime-trace";
import { indexInactiveRanges, packageInactiveRanges, workspaceInactiveRanges } from "./index-v5-bridge";
import {
  removeLoadingPopupTask,
  upsertLoadingPopupTask,
} from "../viewer/loading-status";
import { isEffectiveInactiveBranchRangeDimmingEnabled } from "./highlight-macro-state";
import { getLiveModelForFile, getTrackedModelFileIds, getTrackedModelVersion } from "./model-registry";
import {
  buildHighlightAnalysisWarmupKey,
} from "./preprocess-overlay-state";
import {
  beginVisiblePresentationEpochState,
  clearSettledVisibleSemanticRequestAfterCommit,
  clearVisiblePresentationStateForFile,
  consumeReusableBackgroundSemanticRequest,
  consumePreparedVisibleSemanticTokens,
  createVisibleSemanticTokenRequestState,
  getVisibleSemanticRequestMismatchReason,
  isVisibleSemanticTokenRequestSettled,
  moveVisibleSemanticRequestToBackground,
  markVisiblePresentationDeferredState,
  rebindVisibleSemanticTokenRequestIdentity,
  settleVisibleSemanticTokenRequest,
  shouldReleaseFastVisibleSemanticPopup,
  upgradeVisibleSemanticTokenRequestToCommitVisible,
} from "./preprocess-presentation-state";
import type { HighlightPreprocessAnalysisDeps } from "./preprocess-analysis-types";
import type {
  RuntimeState,
  VisibleSemanticTokenRequestDescriptor,
  VisibleSemanticTokenRequestIdentity,
  SemanticEnvironmentSignature,
  VisibleSemanticTokenRequestKind,
  VisiblePreprocessPresentationStage,
  VisibleSemanticTokenRequestState,
} from "./runtime-state";
import { isCancellationRequested } from "./preprocess-analysis-types";
import { encodeSemanticTokens } from "./semantic-token-encoding";
import {
  getCurrentSemanticEnvironment,
  getStableSemanticEnvironment,
} from "./semantic-environment";
import {
  clearVisibleConvergenceStage,
  clearVisibleConvergenceStageForFile,
  resolveVisibleConvergenceStageDetail,
  setVisibleConvergenceStage,
} from "./visible-convergence-stage";

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

const VISIBLE_SEMANTIC_LOADING_TASK_PREFIX = "visible-semantic:";

function buildVisibleSemanticLoadingTaskId(fileId: string): string {
  return `${VISIBLE_SEMANTIC_LOADING_TASK_PREFIX}${fileId}`;
}

export function createPreprocessPresentationController(
  state: RuntimeState,
  deps: HighlightPreprocessAnalysisDeps,
  callbacks?: {
    syncQueuedPreprocessTaskPopup?: () => void;
  },
) {
  function syncVisibleConvergencePopupState(fileId: string): void {
    callbacks?.syncQueuedPreprocessTaskPopup?.();
    const requestState = state.visibleSemanticTokenRequestState;
    if (requestState && requestState.fileId === fileId && requestState.requestRole === "visible") {
      syncVisibleSemanticLoadingTask(requestState);
    }
  }

  function updateVisibleConvergenceStage(
    fileId: string,
    epoch: number,
    stageId: "precise-root-ready" | "strict-root-ready" | "visible-presentation-commit" | "semantic-tokens" | "inactive-ranges" | "semantic-ready",
  ): void {
    if (!setVisibleConvergenceStage(state, fileId, epoch, stageId)) {
      return;
    }
    syncVisibleConvergencePopupState(fileId);
  }

  function clearVisibleConvergencePopupState(fileId?: string | null): void {
    if (fileId) {
      clearVisibleConvergenceStageForFile(state, fileId);
      syncVisibleConvergencePopupState(fileId);
      return;
    }
    clearVisibleConvergenceStage(state);
    callbacks?.syncQueuedPreprocessTaskPopup?.();
  }

  function removeVisibleSemanticLoadingTask(fileId: string): void {
    removeLoadingPopupTask(state.layout, buildVisibleSemanticLoadingTaskId(fileId));
  }

  function syncVisibleSemanticLoadingTask(requestState: VisibleSemanticTokenRequestState): void {
    if (requestState.requestKind === "fast-visible") {
      removeVisibleSemanticLoadingTask(requestState.fileId);
      return;
    }
    const backgroundMeta = requestState.requestRole === "background"
      ? deps.text(state, "loading.popup.meta.background")
      : null;
    const fileMeta = requestState.fileId || null;
    const meta = fileMeta && backgroundMeta
      ? `${fileMeta} · ${backgroundMeta}`
      : fileMeta || backgroundMeta;
    const visibleConvergenceDetail = requestState.requestRole === "visible"
      && requestState.requestKind === "commit-visible"
      ? resolveVisibleConvergenceStageDetail(state, deps.text, requestState.fileId)
      : null;
    upsertLoadingPopupTask(
      state.layout,
      buildVisibleSemanticLoadingTaskId(requestState.fileId),
      "preprocess-analysis",
      {
        title: deps.text(state, "loading.popup.semanticTitle"),
        detail: visibleConvergenceDetail || deps.text(
          state,
          requestState.requestKind === "commit-visible"
            ? "loading.popup.semanticDetail.commit"
            : "loading.popup.semanticDetail.fast",
        ),
        meta,
        background: requestState.requestRole === "background",
      },
    );
  }

  async function requestInactiveBranchRangesForFile(fileId: string): Promise<LSInactiveBranchRangesResponse | null> {
    if (!fileId || !getLiveModelForFile(state, fileId)) {
      return null;
    }
    const requestVersion = getTrackedModelVersion(state, fileId);
    // Inactive branches from the new core (Index v5 for package files, the
    // analysis worker for workspace files; checked against Unity's output)
    // while the keyword toggles are on the default preset. The core has only
    // the default profile until Phase 6, so changed toggles still go to the
    // v2 worker, which applies them.
    const liveModel = getLiveModelForFile(state, fileId);
    // New core. The index holds one profile, the one without keywords (its
    // manifest `profiles[0]`), so it answers only when no keyword is selected;
    // otherwise package files are re-analyzed under the selected keywords.
    // Workspace files are always analyzed under them.
    const onIndexProfile = state.highlightEnabledMacros.size === 0;
    const indexed = (onIndexProfile ? await indexInactiveRanges(fileId) : await packageInactiveRanges(fileId))
      ?? (await workspaceInactiveRanges(fileId, String(liveModel?.getValue?.() ?? "")));
    if (indexed && getTrackedModelVersion(state, fileId) === requestVersion) {
      return { fileId, docVersion: requestVersion, ranges: indexed };
    }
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
    clearVisibleConvergencePopupState(fileId);
  }

  function beginVisiblePresentationEpoch(fileId: string): number {
    clearVisibleConvergencePopupState();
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
  ): VisibleSemanticTokenRequestDescriptor | null {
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
      requestKind,
    };
  }

  function resolveReusableVisibleSemanticRequest(
    params: VisibleSemanticTokenRequestDescriptor,
    options?: { commitOnly?: boolean },
  ) {
    const requestState = state.visibleSemanticTokenRequestState;
    const mismatchReason = getVisibleSemanticRequestMismatchReason(requestState, params);
    if (mismatchReason) {
      return null;
    }
    if (options?.commitOnly && requestState && upgradeVisibleSemanticTokenRequestToCommitVisible(requestState)) {
      traceRuntime("highlight", "visible-semantic-request-upgrade", {
        epoch: requestState.epoch,
        fileId: requestState.fileId,
        analysisKey: requestState.analysisKey,
        docVersion: requestState.docVersion,
        semanticEnvironmentSignature: requestState.semanticEnvironmentSignature,
        requestFlavor: requestState.requestFlavor,
      });
      syncVisibleSemanticLoadingTask(requestState);
    }
    return requestState;
  }

  function startVisibleSemanticTokenRequest(params: VisibleSemanticTokenRequestDescriptor) {
    const startedAt = performance.now();
    const requestKey = `semantic-tokens:${params.fileId}`;
    const requestState: VisibleSemanticTokenRequestState = createVisibleSemanticTokenRequestState(params, startedAt);
    traceRuntime("highlight", "visible-semantic-request-start", {
      epoch: requestState.epoch,
      fileId: requestState.fileId,
      analysisKey: requestState.analysisKey,
      docVersion: requestState.docVersion,
      semanticEnvironmentSignature: requestState.semanticEnvironmentSignature,
      requestFlavor: requestState.requestFlavor,
      requestKind: requestState.requestKind,
      requestRole: requestState.requestRole,
    });
    requestState.promise = (async () => {
      try {
        const documentSnapshot = await deps.captureLiveModelSnapshot(state, requestState.fileId);
        const semantic = await state.lsClient.request(
          "getSemanticTokens",
          { fileId: requestState.fileId, documentSnapshot },
          {
            requestKey,
            dropStale: true,
          },
        );
        const currentVisibleState = state.visiblePreprocessPresentationState;
        const currentVersion = getTrackedModelVersion(state, requestState.fileId);
        const currentAnalysisKey = buildHighlightAnalysisWarmupKey(state, requestState.fileId);
        let mismatchReason: string | null = null;
        if (requestState.requestRole === "background") {
          if (currentVersion !== requestState.docVersion) mismatchReason = "doc-version-changed";
          else if (currentAnalysisKey !== requestState.analysisKey) mismatchReason = "analysis-key-changed";
          else {
            const currentEnvironment = resolveVisibleSemanticRequestEnvironment(
              requestState.fileId,
              requestState.requestKind,
            );
            if (!currentEnvironment) mismatchReason = "semantic-environment-missing";
            else if (currentEnvironment.key !== requestState.semanticEnvironmentSignature) {
              mismatchReason = "semantic-environment-changed";
            }
          }
        } else if (!currentVisibleState) mismatchReason = "missing-visible-state";
        else if (currentVisibleState.fileId !== requestState.fileId) mismatchReason = "visible-file-changed";
        else if (currentVisibleState.epoch !== requestState.epoch) mismatchReason = "visible-epoch-changed";
        else if (state.documentState.currentFileId !== requestState.fileId) mismatchReason = "current-file-changed";
        else if (currentVersion !== requestState.docVersion) mismatchReason = "doc-version-changed";
        else if (currentAnalysisKey !== requestState.analysisKey) mismatchReason = "analysis-key-changed";
        else {
          const currentEnvironment = resolveVisibleSemanticRequestEnvironment(
            requestState.fileId,
            requestState.requestKind,
          );
          if (!currentEnvironment) mismatchReason = "semantic-environment-missing";
          else if (currentEnvironment.key !== requestState.semanticEnvironmentSignature) {
            mismatchReason = "semantic-environment-changed";
          }
        }
        if (mismatchReason) {
          const traceEvent = requestState.requestRole === "background"
            ? "background-semantic-continuation-drop-stale"
            : "visible-semantic-request-drop-stale";
          traceRuntime("highlight", traceEvent, {
            epoch: requestState.epoch,
            fileId: requestState.fileId,
            analysisKey: requestState.analysisKey,
            docVersion: requestState.docVersion,
            semanticEnvironmentSignature: requestState.semanticEnvironmentSignature,
            requestFlavor: requestState.requestFlavor,
            requestKind: requestState.requestKind,
            requestRole: requestState.requestRole,
            reason: mismatchReason,
            currentAnalysisKey,
            currentVersion,
            currentSemanticEnvironmentSignature: resolveVisibleSemanticRequestEnvironment(
              requestState.fileId,
              requestState.requestKind,
            )?.key || null,
          });
          removeVisibleSemanticLoadingTask(requestState.fileId);
          return null;
        }
        if (requestState.requestRole === "background") {
          state.semanticTokenCacheByFileId.set(requestState.fileId, encodeSemanticTokens(semantic));
          traceRuntime("highlight", "background-semantic-continuation-complete", {
            epoch: requestState.epoch,
            fileId: requestState.fileId,
            analysisKey: requestState.analysisKey,
            docVersion: requestState.docVersion,
            semanticEnvironmentSignature: requestState.semanticEnvironmentSignature,
            requestKind: requestState.requestKind,
            tokenCount: semantic.tokens.length,
          });
          removeVisibleSemanticLoadingTask(requestState.fileId);
        }
        return semantic;
      } catch (error) {
        if (deps.isLsRequestCancelledError(error)) {
          const traceEvent = requestState.requestRole === "background"
            ? "background-semantic-continuation-drop-stale"
            : "visible-semantic-request-drop-stale";
          traceRuntime("highlight", traceEvent, {
            epoch: requestState.epoch,
            fileId: requestState.fileId,
            analysisKey: requestState.analysisKey,
            docVersion: requestState.docVersion,
            semanticEnvironmentSignature: requestState.semanticEnvironmentSignature,
            requestFlavor: requestState.requestFlavor,
            requestKind: requestState.requestKind,
            requestRole: requestState.requestRole,
            reason: "cancelled",
          });
          removeVisibleSemanticLoadingTask(requestState.fileId);
          return null;
        }
        console.warn("[shader-viewer-v2] visible semantic token request failed", {
          fileId: requestState.fileId,
          requestKind: requestState.requestKind,
          error,
        });
        removeVisibleSemanticLoadingTask(requestState.fileId);
        return null;
      } finally {
        settleVisibleSemanticTokenRequest(state, requestState);
        if (shouldReleaseFastVisibleSemanticPopup(requestState)) {
          removeVisibleSemanticLoadingTask(requestState.fileId);
        }
      }
    })();
    state.visibleSemanticTokenRequestState = requestState;
    syncVisibleSemanticLoadingTask(requestState);
    return requestState;
  }

  function ensureVisibleSemanticTokenRequest(
    params: VisibleSemanticTokenRequestDescriptor,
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
    const restartReason = getVisibleSemanticRequestMismatchReason(previousRequestState, params);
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

  function detachVisiblePresentationOwner(): void {
    const visibleState = state.visiblePreprocessPresentationState;
    const previousRequestState = state.visibleSemanticTokenRequestState;
    const detachedRequest = moveVisibleSemanticRequestToBackground(state);
    if (detachedRequest) {
      traceRuntime("highlight", "visible-owner-detached", {
        epoch: detachedRequest.epoch,
        fileId: detachedRequest.fileId,
        analysisKey: detachedRequest.analysisKey,
        docVersion: detachedRequest.docVersion,
        semanticEnvironmentSignature: detachedRequest.semanticEnvironmentSignature,
        requestKind: detachedRequest.requestKind,
      });
      traceRuntime("highlight", "background-semantic-continuation-start", {
        epoch: detachedRequest.epoch,
        fileId: detachedRequest.fileId,
        analysisKey: detachedRequest.analysisKey,
        docVersion: detachedRequest.docVersion,
        semanticEnvironmentSignature: detachedRequest.semanticEnvironmentSignature,
        requestKind: detachedRequest.requestKind,
      });
      traceRuntime("highlight", "popup-task-demote-background", {
        taskId: buildVisibleSemanticLoadingTaskId(detachedRequest.fileId),
        fileId: detachedRequest.fileId,
      });
      syncVisibleSemanticLoadingTask(detachedRequest);
    } else if (previousRequestState && isVisibleSemanticTokenRequestSettled(previousRequestState)) {
      traceRuntime("highlight", "visible-owner-detached-settled-request", {
        epoch: previousRequestState.epoch,
        fileId: previousRequestState.fileId,
        analysisKey: previousRequestState.analysisKey,
        docVersion: previousRequestState.docVersion,
        semanticEnvironmentSignature: previousRequestState.semanticEnvironmentSignature,
        requestKind: previousRequestState.requestKind,
      });
      removeVisibleSemanticLoadingTask(previousRequestState.fileId);
    }
    if (visibleState) {
      state.visiblePreprocessPresentationState = null;
      state.preparedVisiblePreprocessPresentation = null;
    }
    clearVisibleConvergencePopupState(visibleState?.fileId || previousRequestState?.fileId || null);
  }

  async function activateVisibleFile(
    fileId: string,
    options?: { awaitDecorations?: boolean; refreshSemanticTokens?: boolean },
  ): Promise<void> {
    if (!fileId) {
      state.visiblePreprocessPresentationState = null;
      clearVisibleConvergencePopupState();
      state.visibleSemanticTokenRequestState = null;
      state.preparedVisiblePreprocessPresentation = null;
      clearAllInactiveBranchRangeDecorations();
      return;
    }
    beginVisiblePresentationEpoch(fileId);
    const reusableBackgroundRequest = consumeReusableBackgroundSemanticRequest(state, fileId);
    if (reusableBackgroundRequest) {
      const signature = resolveCurrentVisibleSemanticRequestSignature(fileId, reusableBackgroundRequest.requestKind);
      const nextParams: VisibleSemanticTokenRequestIdentity | null = signature
        ? {
            epoch: state.visiblePreprocessPresentationState?.epoch || 0,
            fileId,
            analysisKey: signature.analysisKey,
            docVersion: signature.docVersion,
            semanticEnvironmentSignature: signature.semanticEnvironmentSignature,
          }
        : null;
      const mismatchReason = nextParams
        ? getVisibleSemanticRequestMismatchReason(reusableBackgroundRequest, nextParams)
        : "semantic-environment-missing";
      if (
        nextParams
        && !mismatchReason
      ) {
        rebindVisibleSemanticTokenRequestIdentity(reusableBackgroundRequest, nextParams);
        syncVisibleSemanticLoadingTask(reusableBackgroundRequest);
      } else {
        state.visibleSemanticTokenRequestState = null;
        state.semanticTokenCacheByFileId.delete(fileId);
        removeVisibleSemanticLoadingTask(fileId);
      }
    } else {
      state.semanticTokenCacheByFileId.delete(fileId);
      removeVisibleSemanticLoadingTask(fileId);
    }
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
    updateVisibleConvergenceStage(params.fileId, epoch, "visible-presentation-commit");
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
    updateVisibleConvergenceStage(params.fileId, epoch, "semantic-tokens");
    let semanticElapsedMs = 0;
    let inactiveRangesElapsedMs = 0;
    let commitSemanticRequestState: VisibleSemanticTokenRequestState | null = null;
    const [semanticPayload, inactiveRangesPayload] = await Promise.all([
      (async () => {
        const semanticStartedAt = performance.now();
        const requestState = ensureVisibleSemanticTokenRequest({
          epoch,
          fileId: params.fileId,
          analysisKey: params.analysisKey,
          docVersion: params.docVersion,
          semanticEnvironmentSignature: stableEnvironment.key,
          requestFlavor: stableEnvironment.flavor,
          requestKind: "commit-visible",
        }, {
          commitOnly: true,
        });
        commitSemanticRequestState = requestState;
        const payload = await requestState.promise;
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
        if (payload) {
          updateVisibleConvergenceStage(params.fileId, epoch, "inactive-ranges");
        }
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
      removeVisibleSemanticLoadingTask(params.fileId);
      clearSettledVisibleSemanticRequestAfterCommit(
        state,
        commitSemanticRequestState,
      );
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
    updateVisibleConvergenceStage(params.fileId, epoch, "semantic-ready");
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
    removeVisibleSemanticLoadingTask(params.fileId);
    clearSettledVisibleSemanticRequestAfterCommit(
      state,
      commitSemanticRequestState,
    );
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
    detachVisiblePresentationOwner,
    markVisibleCurrentFileCommitDeferred,
    refreshInactiveBranchRangeDecorationsForFile,
    refreshInactiveRangesForActiveFile,
    resetVisibleCurrentFileState,
    requestInactiveBranchRangesForFile,
    setVisibleConvergenceStage: updateVisibleConvergenceStage,
  };
}
