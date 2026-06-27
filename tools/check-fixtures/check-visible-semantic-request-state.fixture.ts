import {
  clearSettledVisibleSemanticRequestAfterCommit,
  consumeReusableBackgroundSemanticRequest,
  moveVisibleSemanticRequestToBackground,
  shouldReleaseFastVisibleSemanticPopup,
} from "../../src/scripts/shader-viewer-v2/bootstrap/preprocess-presentation-state";
import type {
  RuntimeState,
  VisibleSemanticTokenRequestState,
} from "../../src/scripts/shader-viewer-v2/bootstrap/runtime-state";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

function createRequest(
  fileId: string,
  options?: {
    settled?: boolean;
    requestRole?: "visible" | "background";
  },
): VisibleSemanticTokenRequestState {
  return {
    epoch: 1,
    fileId,
    analysisKey: `analysis:${fileId}`,
    docVersion: 7,
    semanticEnvironmentSignature: `env:${fileId}`,
    requestFlavor: "stable",
    promise: Promise.resolve(null),
    startedAt: 0,
    requestKind: "fast-visible",
    requestRole: options?.requestRole || "visible",
    upgradedToCommitVisible: false,
    backgroundContinuation: options?.requestRole === "background",
    lifecycle: options?.settled === true ? "settled" : "pending",
  };
}

function createState(
  visibleRequest: VisibleSemanticTokenRequestState | null,
): RuntimeState {
  return {
    visibleSemanticTokenRequestState: visibleRequest,
    backgroundSemanticTokenRequestStateByFileId: new Map(),
  } as unknown as RuntimeState;
}

async function main() {
  const pendingVisible = createRequest("<A>/Pending.hlsl");
  const pendingState = createState(pendingVisible);
  const movedPending = moveVisibleSemanticRequestToBackground(pendingState);
  assert(movedPending === pendingVisible, "pending visible request should move to background");
  assert(pendingState.visibleSemanticTokenRequestState === null, "pending visible request should clear the visible slot");
  assert(
    pendingState.backgroundSemanticTokenRequestStateByFileId.get(pendingVisible.fileId) === pendingVisible,
    "pending visible request should be stored as background continuation",
  );
  assert(pendingVisible.requestRole === "background", "pending visible request should flip to background role");
  assert(pendingVisible.backgroundContinuation === true, "pending visible request should mark background continuation");

  const settledVisible = createRequest("<A>/Settled.hlsl", { settled: true });
  const settledState = createState(settledVisible);
  const movedSettled = moveVisibleSemanticRequestToBackground(settledState);
  assert(movedSettled === null, "settled visible request should not move to background");
  assert(settledState.visibleSemanticTokenRequestState === null, "settled visible request should be cleared on detach");
  assert(
    settledState.backgroundSemanticTokenRequestStateByFileId.size === 0,
    "settled visible request should not create background continuation state",
  );

  const pendingBackground = createRequest("<B>/Pending.hlsl", { requestRole: "background" });
  const reusePendingState = createState(null);
  reusePendingState.backgroundSemanticTokenRequestStateByFileId.set(pendingBackground.fileId, pendingBackground);
  const reusedPending = consumeReusableBackgroundSemanticRequest(reusePendingState, pendingBackground.fileId);
  assert(reusedPending === pendingBackground, "pending background continuation should be reusable");
  assert(
    reusePendingState.visibleSemanticTokenRequestState === pendingBackground,
    "reused pending background continuation should become the visible owner again",
  );
  assert(
    !reusePendingState.backgroundSemanticTokenRequestStateByFileId.has(pendingBackground.fileId),
    "reused pending background continuation should be removed from the background map",
  );

  const settledBackground = createRequest("<B>/Settled.hlsl", {
    settled: true,
    requestRole: "background",
  });
  const reuseSettledState = createState(null);
  reuseSettledState.backgroundSemanticTokenRequestStateByFileId.set(settledBackground.fileId, settledBackground);
  const reusedSettled = consumeReusableBackgroundSemanticRequest(reuseSettledState, settledBackground.fileId);
  assert(reusedSettled === null, "settled background continuation should not be reused");
  assert(
    reuseSettledState.visibleSemanticTokenRequestState === null,
    "settled background continuation should not become the visible owner again",
  );
  assert(
    !reuseSettledState.backgroundSemanticTokenRequestStateByFileId.has(settledBackground.fileId),
    "settled background continuation should be pruned from the background map",
  );

  const settledVisibleAfterCommit = createRequest("<C>/SettledCommit.hlsl", { settled: true });
  const settledCommitState = createState(settledVisibleAfterCommit);
  assert(
    clearSettledVisibleSemanticRequestAfterCommit(settledCommitState, settledVisibleAfterCommit) === true,
    "settled visible request should clear after its visible commit finishes",
  );
  assert(
    settledCommitState.visibleSemanticTokenRequestState === null,
    "clearing settled visible request after commit should return the lane to idle",
  );

  const pendingVisibleAfterCommit = createRequest("<C>/PendingCommit.hlsl");
  const pendingCommitState = createState(pendingVisibleAfterCommit);
  assert(
    clearSettledVisibleSemanticRequestAfterCommit(pendingCommitState, pendingVisibleAfterCommit) === false,
    "pending visible request should stay attached until the underlying semantic work actually settles",
  );
  assert(
    pendingCommitState.visibleSemanticTokenRequestState === pendingVisibleAfterCommit,
    "pending visible request should remain the visible owner when commit cleanup runs early",
  );

  const settledFastVisible = createRequest("<D>/FastVisible.hlsl", { settled: true });
  assert(
    shouldReleaseFastVisibleSemanticPopup(settledFastVisible) === true,
    "settled fast-visible requests should release their loading popup even when the reusable request state remains attached",
  );

  const pendingFastVisible = createRequest("<D>/PendingFastVisible.hlsl");
  assert(
    shouldReleaseFastVisibleSemanticPopup(pendingFastVisible) === false,
    "pending fast-visible requests should keep their loading popup until the semantic work settles",
  );

  const settledCommitVisible = createRequest("<D>/CommitVisible.hlsl", { settled: true });
  settledCommitVisible.requestKind = "commit-visible";
  assert(
    shouldReleaseFastVisibleSemanticPopup(settledCommitVisible) === false,
    "commit-visible requests should let visible commit cleanup own the loading popup",
  );

  const upgradedFastVisible = createRequest("<D>/UpgradedFastVisible.hlsl", { settled: true });
  upgradedFastVisible.upgradedToCommitVisible = true;
  assert(
    shouldReleaseFastVisibleSemanticPopup(upgradedFastVisible) === false,
    "fast-visible requests upgraded to commit should keep commit cleanup as the popup owner",
  );
}

void main();
