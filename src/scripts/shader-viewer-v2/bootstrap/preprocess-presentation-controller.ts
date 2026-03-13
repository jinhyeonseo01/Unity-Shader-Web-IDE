import type { LSInactiveBranchRangesResponse } from "../ls/protocol";
import type { ViewerV2SemanticTokens } from "../types";
import { traceRuntime } from "../runtime-trace";
import { isEffectiveInactiveBranchRangeDimmingEnabled } from "./highlight-macro-state";
import { getLiveModelForFile, getTrackedModelFileIds, getTrackedModelVersion } from "./model-registry";
import {
  buildHighlightAnalysisWarmupKey,
} from "./preprocess-overlay-state";
import type { HighlightPreprocessAnalysisDeps } from "./preprocess-analysis-types";
import type {
  PreparedVisiblePreprocessPresentation,
  RuntimeState,
  VisiblePreprocessPresentationStage,
} from "./runtime-state";
import { encodeSemanticTokens } from "./semantic-token-encoding";

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function createPreprocessPresentationController(
  state: RuntimeState,
  deps: HighlightPreprocessAnalysisDeps,
) {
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

  function clearPreparedVisiblePresentationIf(predicate: (prepared: PreparedVisiblePreprocessPresentation) => boolean): void {
    const prepared = state.preparedVisiblePreprocessPresentation;
    if (prepared && predicate(prepared)) {
      state.preparedVisiblePreprocessPresentation = null;
    }
  }

  function clearVisiblePresentationForFile(fileId: string): void {
    if (!fileId) {
      return;
    }
    if (state.visiblePreprocessPresentationState?.fileId === fileId) {
      state.visiblePreprocessPresentationState = null;
    }
    clearPreparedVisiblePresentationIf((prepared) => prepared.fileId === fileId);
  }

  function beginVisiblePresentationEpoch(fileId: string): number {
    const epoch = state.visiblePreprocessPresentationEpochSequence + 1;
    const analysisKey = buildHighlightAnalysisWarmupKey(state, fileId);
    const docVersion = getTrackedModelVersion(state, fileId);
    state.visiblePreprocessPresentationEpochSequence = epoch;
    state.visiblePreprocessPresentationState = {
      epoch,
      fileId,
      analysisKey,
      docVersion,
      committedStage: "fast",
      deferredFollowup: false,
    };
    clearPreparedVisiblePresentationIf(() => true);
    traceRuntime("highlight", "visible-presentation-epoch-start", {
      epoch,
      fileId,
      analysisKey,
      docVersion,
    });
    return epoch;
  }

  async function activateVisibleFile(
    fileId: string,
    options?: { awaitDecorations?: boolean; refreshSemanticTokens?: boolean },
  ): Promise<void> {
    if (!fileId) {
      state.visiblePreprocessPresentationState = null;
      state.preparedVisiblePreprocessPresentation = null;
      clearAllInactiveBranchRangeDecorations();
      return;
    }
    beginVisiblePresentationEpoch(fileId);
    state.semanticTokenCacheByFileId.delete(fileId);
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
    const visibleState = state.visiblePreprocessPresentationState;
    if (!visibleState || visibleState.fileId !== fileId || state.documentState.currentFileId !== fileId) {
      return;
    }
    state.visiblePreprocessPresentationState = {
      ...visibleState,
      analysisKey,
      docVersion,
      deferredFollowup: true,
    };
    traceRuntime("highlight", "visible-presentation-defer-followup", {
      epoch: visibleState.epoch,
      fileId,
      analysisKey,
      docVersion,
      committedStage: visibleState.committedStage,
    });
  }

  async function requestSemanticTokensForFile(fileId: string): Promise<ViewerV2SemanticTokens | null> {
    const requestVersion = getTrackedModelVersion(state, fileId);
    const requestEpoch = state.projectConfigEpoch;
    const semantic = await state.lsClient.request("getSemanticTokens", { fileId }, {
      requestKey: `visible-semantic-tokens:${fileId}`,
      dropStale: true,
    });
    const currentVersion = getTrackedModelVersion(state, fileId);
    if (
      state.documentState.currentFileId !== fileId
      || requestEpoch !== state.projectConfigEpoch
      || currentVersion !== requestVersion
    ) {
      return null;
    }
    return semantic;
  }

  async function commitVisibleCurrentFilePresentation(params: {
    fileId: string;
    analysisKey: string;
    docVersion: number;
    stage: Exclude<VisiblePreprocessPresentationStage, "fast">;
  }): Promise<void> {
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
    const [semanticPayload, inactiveRangesPayload] = await Promise.all([
      requestSemanticTokensForFile(params.fileId),
      requestInactiveBranchRangesForFile(params.fileId),
    ]);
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
      projectConfigEpoch: state.projectConfigEpoch,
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
    });
    deps.refreshSemanticTokensForActiveModel(state);
  }

  function consumePreparedSemanticTokens(fileId: string): Uint32Array | null {
    const prepared = state.preparedVisiblePreprocessPresentation;
    const visibleState = state.visiblePreprocessPresentationState;
    if (
      !prepared
      || !visibleState
      || prepared.fileId !== fileId
      || visibleState.fileId !== fileId
      || prepared.epoch !== visibleState.epoch
      || prepared.docVersion !== visibleState.docVersion
      || prepared.projectConfigEpoch !== state.projectConfigEpoch
      || getTrackedModelVersion(state, fileId) !== prepared.docVersion
    ) {
      clearPreparedVisiblePresentationIf(() => true);
      return null;
    }
    state.preparedVisiblePreprocessPresentation = null;
    return prepared.encodedSemanticTokens;
  }

  return {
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
