import type { HighlightTextFn } from "./highlight-preprocess-ui";
import type {
  RuntimeState,
  VisibleConvergenceStageId,
  VisibleConvergenceStageState,
} from "./runtime-state";

const VISIBLE_CONVERGENCE_STAGE_TEXT_KEYS: Record<
  VisibleConvergenceStageId,
  Parameters<HighlightTextFn>[1]
> = {
  "precise-root-ready": "loading.popup.visibleConvergenceStage.preciseRootReady",
  "strict-root-ready": "loading.popup.visibleConvergenceStage.strictRootReady",
  "visible-presentation-commit": "loading.popup.visibleConvergenceStage.visiblePresentationCommit",
  "semantic-tokens": "loading.popup.visibleConvergenceStage.semanticTokens",
  "inactive-ranges": "loading.popup.visibleConvergenceStage.inactiveRanges",
  "semantic-ready": "loading.popup.visibleConvergenceStage.semanticReady",
};

function resolveActiveVisibleConvergenceStage(
  state: RuntimeState,
  fileId: string,
): VisibleConvergenceStageState | null {
  const stageState = state.visibleConvergenceStageState;
  const visibleState = state.visiblePreprocessPresentationState;
  if (!stageState || !visibleState) {
    return null;
  }
  if (stageState.fileId !== fileId || visibleState.fileId !== fileId) {
    return null;
  }
  if (stageState.epoch !== visibleState.epoch) {
    return null;
  }
  if (state.documentState.currentFileId !== fileId) {
    return null;
  }
  return stageState;
}

export function setVisibleConvergenceStage(
  state: RuntimeState,
  fileId: string,
  epoch: number,
  stageId: VisibleConvergenceStageId,
): boolean {
  const visibleState = state.visiblePreprocessPresentationState;
  if (
    !fileId
    || !visibleState
    || visibleState.fileId !== fileId
    || visibleState.epoch !== epoch
    || state.documentState.currentFileId !== fileId
  ) {
    return false;
  }
  state.visibleConvergenceStageState = {
    fileId,
    epoch,
    stageId,
    updatedAt: Date.now(),
  };
  return true;
}

export function clearVisibleConvergenceStage(state: RuntimeState): void {
  state.visibleConvergenceStageState = null;
}

export function clearVisibleConvergenceStageForFile(
  state: RuntimeState,
  fileId: string,
): void {
  if (state.visibleConvergenceStageState?.fileId === fileId) {
    state.visibleConvergenceStageState = null;
  }
}

export function resolveVisibleConvergenceStageDetail(
  state: RuntimeState,
  text: HighlightTextFn,
  fileId: string,
): string | null {
  const stageState = resolveActiveVisibleConvergenceStage(state, fileId);
  if (!stageState) {
    return null;
  }
  return text(state, VISIBLE_CONVERGENCE_STAGE_TEXT_KEYS[stageState.stageId]);
}
