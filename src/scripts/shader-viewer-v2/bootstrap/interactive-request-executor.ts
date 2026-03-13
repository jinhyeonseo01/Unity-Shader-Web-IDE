import type { LSRequestMap } from "../ls/protocol";
import { traceRuntime } from "../runtime-trace";
import type { RuntimeState } from "./runtime-state";
import type { ModelLifecycleController } from "./model-lifecycle-controller";
import type { MonacoCancellationTokenLike } from "./preprocess-analysis-types";
import { getTrackedModelVersion, resolveModelFileIdFromUri } from "./model-registry";
import type { ViewerV2InteractiveMeta } from "../types";
import { getCurrentSemanticEnvironment } from "./semantic-environment";

type InteractiveRequestSnapshot = {
  fileId: string;
  requestKey: string;
  requestGeneration: number;
  semanticEnvironmentSignature: string;
  requestVersion: number;
  requestUri: string;
};

type InteractiveLsMethod =
  | "getCompletions"
  | "getHover"
  | "getDefinitions"
  | "getReferences"
  | "getSignatureHelp"
  | "getSemanticTokens";

function captureInteractiveRequestSnapshot(
  state: RuntimeState,
  model: any,
  fileId: string,
  requestKey: string,
  requestGeneration: number,
): InteractiveRequestSnapshot {
  return {
    fileId,
    requestKey,
    requestGeneration,
    semanticEnvironmentSignature: getCurrentSemanticEnvironment(state, fileId).key,
    requestVersion: getTrackedModelVersion(state, fileId),
    requestUri: String(model?.uri || ""),
  };
}

function isInteractiveRequestStale(
  state: RuntimeState,
  snapshot: InteractiveRequestSnapshot,
): boolean {
  const currentVersion = getTrackedModelVersion(state, snapshot.fileId);
  const currentFileIdByUri = resolveModelFileIdFromUri(state, snapshot.requestUri) || snapshot.fileId;
  return state.semanticWorkerConfigInFlight
    || snapshot.semanticEnvironmentSignature !== getCurrentSemanticEnvironment(state, snapshot.fileId).key
    || snapshot.requestVersion !== currentVersion
    || currentFileIdByUri !== snapshot.fileId
    || state.lsClient.getLatestGeneration(snapshot.requestKey) !== snapshot.requestGeneration;
}

export function createInteractiveRequestExecutor(
  state: RuntimeState,
  deps: {
    modelLifecycle: Pick<ModelLifecycleController, "captureLiveModelSnapshot">;
    isLsRequestCancelledError: (error: unknown) => boolean;
  },
) {
  function toWorkerPosition(position: { lineNumber: number; column: number }) {
    return { line: position.lineNumber, col: position.column };
  }

  function isCancellationRequested(token: MonacoCancellationTokenLike | null | undefined): boolean {
    return token?.isCancellationRequested === true;
  }

  function traceInteractiveAccuracy(
    method: "getCompletions" | "getHover" | "getDefinitions" | "getReferences" | "getSignatureHelp",
    stage: "decision" | "response" | "blocked",
    fileId: string,
    meta: ViewerV2InteractiveMeta,
    detail?: Record<string, unknown>,
  ): void {
    traceRuntime("monaco", `interactive-${stage}`, {
      method,
      fileId,
      analysisRoute: meta.analysisRoute,
      isFallback: meta.isFallback,
      fallbackReason: meta.fallbackReason || null,
      ...(detail || {}),
    });
  }

  async function requestInteractiveLs<M extends InteractiveLsMethod>(
    model: any,
    requestKey: string,
    method: M,
    payload: LSRequestMap[M]["payload"],
    token: MonacoCancellationTokenLike | null | undefined,
  ): Promise<LSRequestMap[M]["result"] | null> {
    const startedAt = performance.now();
    traceRuntime("monaco", "interactive-request-start", {
      method,
      fileId: payload.fileId,
      requestKey,
    });
    if (isCancellationRequested(token)) return null;
    try {
      const snapshotStartedAt = performance.now();
      const payloadWithSnapshot = {
        ...payload,
        documentSnapshot: await deps.modelLifecycle.captureLiveModelSnapshot(payload.fileId),
      } as LSRequestMap[M]["payload"];
      const snapshotElapsedMs = Math.round((performance.now() - snapshotStartedAt) * 100) / 100;
      const requestStartedAt = performance.now();
      const promise = state.lsClient.request(method, payloadWithSnapshot, {
        cancelToken: token,
        requestKey,
        dropStale: true,
      });
      const snapshot = captureInteractiveRequestSnapshot(
        state,
        model,
        payloadWithSnapshot.fileId,
        requestKey,
        state.lsClient.getLatestGeneration(requestKey),
      );
      const result = await promise;
      if (isInteractiveRequestStale(state, snapshot)) {
        traceRuntime("monaco", "interactive-request-drop-stale", {
          method,
          fileId: payloadWithSnapshot.fileId,
          requestKey,
          snapshotElapsedMs,
          totalElapsedMs: Math.round((performance.now() - startedAt) * 100) / 100,
        });
        return null;
      }
      traceRuntime("monaco", "interactive-request-complete", {
        method,
        fileId: payloadWithSnapshot.fileId,
        requestKey,
        snapshotElapsedMs,
        requestElapsedMs: Math.round((performance.now() - requestStartedAt) * 100) / 100,
        totalElapsedMs: Math.round((performance.now() - startedAt) * 100) / 100,
      });
      return result;
    } catch (error) {
      if (deps.isLsRequestCancelledError(error) || isCancellationRequested(token)) {
        traceRuntime("monaco", "interactive-request-cancelled", {
          method,
          fileId: payload.fileId,
          requestKey,
          totalElapsedMs: Math.round((performance.now() - startedAt) * 100) / 100,
        });
        return null;
      }
      throw error;
    }
  }

  return {
    toWorkerPosition,
    isCancellationRequested,
    traceInteractiveAccuracy,
    requestInteractiveLs,
  };
}
