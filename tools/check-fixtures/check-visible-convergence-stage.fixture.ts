import {
  clearVisibleConvergenceStage,
  clearVisibleConvergenceStageForFile,
  resolveVisibleConvergenceStageDetail,
  setVisibleConvergenceStage,
} from "../../src/scripts/shader-viewer-v2/bootstrap/visible-convergence-stage";
import type { RuntimeState } from "../../src/scripts/shader-viewer-v2/bootstrap/runtime-state";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

function createState(): RuntimeState {
  return {
    documentState: {
      currentFileId: "<A>/Main.hlsl",
    },
    visiblePreprocessPresentationState: {
      epoch: 4,
      fileId: "<A>/Main.hlsl",
      analysisKey: "analysis:<A>/Main.hlsl",
      docVersion: 12,
      committedStage: "fast",
      deferredFollowup: false,
    },
    visibleConvergenceStageState: null,
  } as unknown as RuntimeState;
}

function text(_state: RuntimeState, key: string): string {
  return key;
}

async function main() {
  const state = createState();

  assert(
    setVisibleConvergenceStage(state, "<A>/Main.hlsl", 4, "precise-root-ready") === true,
    "matching visible file + epoch should accept a convergence stage update",
  );
  assert(
    state.visibleConvergenceStageState?.stageId === "precise-root-ready",
    "accepted convergence stage update should be stored in runtime state",
  );
  assert(
    resolveVisibleConvergenceStageDetail(state, text, "<A>/Main.hlsl")
      === "loading.popup.visibleConvergenceStage.preciseRootReady",
    "stored convergence stage should resolve to the matching localized detail key",
  );

  assert(
    setVisibleConvergenceStage(state, "<A>/Main.hlsl", 3, "strict-root-ready") === false,
    "mismatched epoch should not overwrite the active convergence stage",
  );
  assert(
    state.visibleConvergenceStageState?.stageId === "precise-root-ready",
    "rejected convergence stage update should leave the previous stage untouched",
  );

  clearVisibleConvergenceStageForFile(state, "<B>/Other.hlsl");
  assert(
    state.visibleConvergenceStageState?.stageId === "precise-root-ready",
    "clearing another file should not remove the current file's convergence stage",
  );

  state.documentState.currentFileId = "<B>/Other.hlsl";
  assert(
    resolveVisibleConvergenceStageDetail(state, text, "<A>/Main.hlsl") === null,
    "current-file mismatch should hide stale convergence detail from popup consumers",
  );

  state.documentState.currentFileId = "<A>/Main.hlsl";
  state.visiblePreprocessPresentationState = {
    ...state.visiblePreprocessPresentationState!,
    epoch: 5,
  };
  assert(
    resolveVisibleConvergenceStageDetail(state, text, "<A>/Main.hlsl") === null,
    "visible epoch changes should invalidate older convergence stages",
  );

  clearVisibleConvergenceStageForFile(state, "<A>/Main.hlsl");
  assert(
    state.visibleConvergenceStageState === null,
    "clearing the current file should remove the stored convergence stage",
  );

  setVisibleConvergenceStage(state, "<A>/Main.hlsl", 5, "semantic-ready");
  clearVisibleConvergenceStage(state);
  assert(
    state.visibleConvergenceStageState === null,
    "global convergence-stage clear should reset the runtime slot",
  );
}

void main();
