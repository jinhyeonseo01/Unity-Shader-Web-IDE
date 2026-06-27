import { getTrackedModelVersion } from "./model-registry";
import { buildHighlightAnalysisWarmupKey } from "./preprocess-overlay-state";
import { getCurrentSemanticEnvironment } from "./semantic-environment";
import type {
  PreparedVisiblePreprocessPresentation,
  RuntimeState,
  VisibleSemanticTokenRequestDescriptor,
  VisibleSemanticTokenRequestIdentity,
  VisibleSemanticTokenRequestState,
  VisiblePreprocessPresentationState,
} from "./runtime-state";

export function isVisibleSemanticTokenRequestSettled(
  requestState: VisibleSemanticTokenRequestState | null | undefined,
): boolean {
  return requestState?.lifecycle === "settled";
}

export function createVisibleSemanticTokenRequestState(
  descriptor: VisibleSemanticTokenRequestDescriptor,
  startedAt: number,
): VisibleSemanticTokenRequestState {
  return {
    ...descriptor,
    promise: Promise.resolve(null),
    startedAt,
    requestRole: "visible",
    upgradedToCommitVisible: false,
    backgroundContinuation: false,
    lifecycle: "pending",
  };
}

export function getVisibleSemanticRequestMismatchReason(
  requestState: Pick<VisibleSemanticTokenRequestState, keyof VisibleSemanticTokenRequestIdentity> | null | undefined,
  identity: VisibleSemanticTokenRequestIdentity,
): string | null {
  if (!requestState) return "missing-request";
  if (requestState.fileId !== identity.fileId) return "file-changed";
  if (requestState.epoch !== identity.epoch) return "visible-epoch-changed";
  if (requestState.analysisKey !== identity.analysisKey) return "analysis-key-changed";
  if (requestState.docVersion !== identity.docVersion) return "doc-version-changed";
  if (requestState.semanticEnvironmentSignature !== identity.semanticEnvironmentSignature) {
    return "semantic-environment-changed";
  }
  return null;
}

export function upgradeVisibleSemanticTokenRequestToCommitVisible(
  requestState: VisibleSemanticTokenRequestState,
): boolean {
  if (requestState.requestKind === "commit-visible") {
    return false;
  }
  requestState.requestKind = "commit-visible";
  requestState.upgradedToCommitVisible = true;
  return true;
}

export function settleVisibleSemanticTokenRequest(
  state: RuntimeState,
  requestState: VisibleSemanticTokenRequestState,
): void {
  requestState.lifecycle = "settled";
  if (requestState.requestRole === "background") {
    state.backgroundSemanticTokenRequestStateByFileId.delete(requestState.fileId);
  }
}

export function rebindVisibleSemanticTokenRequestIdentity(
  requestState: VisibleSemanticTokenRequestState,
  identity: VisibleSemanticTokenRequestIdentity,
): void {
  requestState.epoch = identity.epoch;
  requestState.fileId = identity.fileId;
  requestState.analysisKey = identity.analysisKey;
  requestState.docVersion = identity.docVersion;
  requestState.semanticEnvironmentSignature = identity.semanticEnvironmentSignature;
}

export function clearPreparedVisiblePresentationIf(
  state: RuntimeState,
  predicate: (prepared: PreparedVisiblePreprocessPresentation) => boolean,
): void {
  const prepared = state.preparedVisiblePreprocessPresentation;
  if (prepared && predicate(prepared)) {
    state.preparedVisiblePreprocessPresentation = null;
  }
}

export function clearVisibleSemanticTokenRequestStateIf(
  state: RuntimeState,
  predicate: (requestState: VisibleSemanticTokenRequestState) => boolean,
): void {
  const requestState = state.visibleSemanticTokenRequestState;
  if (requestState && predicate(requestState)) {
    state.visibleSemanticTokenRequestState = null;
  }
}

export function clearBackgroundSemanticTokenRequestStateIf(
  state: RuntimeState,
  predicate: (requestState: VisibleSemanticTokenRequestState) => boolean,
): void {
  for (const [fileId, requestState] of state.backgroundSemanticTokenRequestStateByFileId) {
    if (predicate(requestState)) {
      state.backgroundSemanticTokenRequestStateByFileId.delete(fileId);
    }
  }
}

export function clearVisiblePresentationStateForFile(state: RuntimeState, fileId: string): void {
  if (!fileId) {
    return;
  }
  if (state.visiblePreprocessPresentationState?.fileId === fileId) {
    state.visiblePreprocessPresentationState = null;
  }
  clearVisibleSemanticTokenRequestStateIf(state, (requestState) => requestState.fileId === fileId);
  clearBackgroundSemanticTokenRequestStateIf(state, (requestState) => requestState.fileId === fileId);
  clearPreparedVisiblePresentationIf(state, (prepared) => prepared.fileId === fileId);
}

export function moveVisibleSemanticRequestToBackground(
  state: RuntimeState,
): VisibleSemanticTokenRequestState | null {
  const requestState = state.visibleSemanticTokenRequestState;
  if (!requestState) {
    return null;
  }
  if (isVisibleSemanticTokenRequestSettled(requestState)) {
    state.visibleSemanticTokenRequestState = null;
    return null;
  }
  requestState.requestRole = "background";
  requestState.backgroundContinuation = true;
  state.backgroundSemanticTokenRequestStateByFileId.set(requestState.fileId, requestState);
  state.visibleSemanticTokenRequestState = null;
  return requestState;
}

export function clearSettledVisibleSemanticRequestAfterCommit(
  state: RuntimeState,
  requestState: VisibleSemanticTokenRequestState | null | undefined,
): boolean {
  if (!requestState || !isVisibleSemanticTokenRequestSettled(requestState)) {
    return false;
  }
  if (state.visibleSemanticTokenRequestState !== requestState) {
    return false;
  }
  state.visibleSemanticTokenRequestState = null;
  return true;
}

export function shouldReleaseFastVisibleSemanticPopup(
  requestState: VisibleSemanticTokenRequestState | null | undefined,
): boolean {
  return !!requestState
    && isVisibleSemanticTokenRequestSettled(requestState)
    && requestState.requestRole === "visible"
    && requestState.requestKind === "fast-visible"
    && requestState.upgradedToCommitVisible !== true;
}

export function consumeReusableBackgroundSemanticRequest(
  state: RuntimeState,
  fileId: string,
): VisibleSemanticTokenRequestState | null {
  const requestState = state.backgroundSemanticTokenRequestStateByFileId.get(fileId) || null;
  if (!requestState) {
    return null;
  }
  state.backgroundSemanticTokenRequestStateByFileId.delete(fileId);
  if (isVisibleSemanticTokenRequestSettled(requestState)) {
    return null;
  }
  requestState.requestRole = "visible";
  requestState.backgroundContinuation = false;
  state.visibleSemanticTokenRequestState = requestState;
  return requestState;
}

export function beginVisiblePresentationEpochState(
  state: RuntimeState,
  fileId: string,
): VisiblePreprocessPresentationState {
  const epoch = state.visiblePreprocessPresentationEpochSequence + 1;
  const analysisKey = buildHighlightAnalysisWarmupKey(state, fileId);
  const docVersion = getTrackedModelVersion(state, fileId);
  const nextState: VisiblePreprocessPresentationState = {
    epoch,
    fileId,
    analysisKey,
    docVersion,
    committedStage: "fast",
    deferredFollowup: false,
  };
  state.visiblePreprocessPresentationEpochSequence = epoch;
  state.visiblePreprocessPresentationState = nextState;
  state.visibleSemanticTokenRequestState = null;
  clearPreparedVisiblePresentationIf(state, () => true);
  return nextState;
}

export function markVisiblePresentationDeferredState(
  state: RuntimeState,
  fileId: string,
  analysisKey: string,
  docVersion: number,
): VisiblePreprocessPresentationState | null {
  const visibleState = state.visiblePreprocessPresentationState;
  if (!visibleState || visibleState.fileId !== fileId || state.documentState.currentFileId !== fileId) {
    return null;
  }
  const nextState: VisiblePreprocessPresentationState = {
    ...visibleState,
    analysisKey,
    docVersion,
    deferredFollowup: true,
  };
  state.visiblePreprocessPresentationState = nextState;
  return nextState;
}

export function consumePreparedVisibleSemanticTokens(
  state: RuntimeState,
  fileId: string,
): Uint32Array | null {
  const prepared = state.preparedVisiblePreprocessPresentation;
  const visibleState = state.visiblePreprocessPresentationState;
  if (
    !prepared
    || !visibleState
    || prepared.fileId !== fileId
    || visibleState.fileId !== fileId
    || prepared.epoch !== visibleState.epoch
    || prepared.docVersion !== visibleState.docVersion
    || prepared.semanticEnvironmentSignature !== getCurrentSemanticEnvironment(state, fileId).key
    || getTrackedModelVersion(state, fileId) !== prepared.docVersion
  ) {
    clearPreparedVisiblePresentationIf(state, () => true);
    return null;
  }
  state.preparedVisiblePreprocessPresentation = null;
  return prepared.encodedSemanticTokens;
}
