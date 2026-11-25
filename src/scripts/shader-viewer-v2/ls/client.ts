import type { ViewerV2Diagnostic } from "../types";
import { traceRuntime } from "../runtime-trace";
import type {
  LSCancelRequest,
  LSHighlightAnalysisProgressPayload,
  LSMethod,
  LSRequest,
  LSRequestMap,
  LSNotification,
  LSWorkerIncoming,
  LSWorkerOutgoing,
} from "./protocol";

type Pending = {
  resolve: (value: unknown) => void;
  reject: (error: unknown) => void;
  requestKey: string | null;
  generation: number | null;
  cancellationDisposable: { dispose(): void } | null;
  startedAt: number;
};

export type LsDiagnosticsListener = (fileId: string, diagnostics: ViewerV2Diagnostic[]) => void;
export type LsHighlightAnalysisProgressListener = (payload: LSHighlightAnalysisProgressPayload) => void;

export const LS_REQUEST_CANCELLED_CODE = "LS_REQUEST_CANCELLED";

export class LsRequestCancelledError extends Error {
  readonly code = LS_REQUEST_CANCELLED_CODE;

  readonly requestId: number | null;

  readonly requestKey: string | null;

  constructor(
    reason: string,
    options?: {
      requestId?: number | null;
      requestKey?: string | null;
    },
  ) {
    super(reason);
    this.name = "LsRequestCancelledError";
    this.requestId = options?.requestId ?? null;
    this.requestKey = options?.requestKey ?? null;
  }
}

export function isLsRequestCancelledError(error: unknown): error is LsRequestCancelledError {
  return error instanceof LsRequestCancelledError
    || (!!error && typeof error === "object" && (error as { code?: unknown }).code === LS_REQUEST_CANCELLED_CODE);
}

type CancellationTokenLike = {
  isCancellationRequested?: boolean;
  onCancellationRequested?: (listener: () => void) => { dispose(): void };
};

export type LsRequestOptions = {
  cancelToken?: CancellationTokenLike | null;
  requestKey?: string | null;
  dropStale?: boolean;
};

// Results of the v2 language-service protocol without a worker (the viewer
// now analyses through Index v5 and the analysis-v5 worker): setup and
// document sync succeed, list queries are empty, the rest reads as cancelled.
const OFFLINE_OK = new Set<LSMethod>([
  "configureProject",
  "setIncludeGraph",
  "setExternalMacros",
  "setHighlightAnalysisMode",
  "setPreprocessSnapshotCacheDebugMode",
  "setRuntimeTraceEnabled",
  "clearHighlightAnalysisCaches",
  "openDocument",
  "updateDocument",
  "closeDocument",
  "primeDocumentSourceCache",
  "refreshDocumentAnalysis",
]);

function offlineResult<M extends LSMethod>(method: M, requestKey: string | null): Promise<LSRequestMap[M]["result"]> {
  const resolve = (value: unknown) => Promise.resolve(value as LSRequestMap[M]["result"]);
  if (OFFLINE_OK.has(method)) return resolve({ ok: true });
  switch (method) {
    case "applyPrecisePreprocessSnapshot":
      return resolve({ ok: true, applied: false });
    case "getDocumentSymbols":
    case "getDiagnostics":
      return resolve([]);
    case "getMacroControlCatalog":
      return resolve({ contextMacros: [], sourceFileIds: [] });
    case "mapHostToEmbedded":
    case "mapEmbeddedToHost":
      return resolve(null);
    default:
      return Promise.reject(new LsRequestCancelledError("v2 language service removed", { requestKey }));
  }
}

export class ShaderViewerV2LsClient {
  /** null: no v2 worker; requests answer with `offlineResult`. */
  private readonly worker: Worker | null;

  private readonly workerLabel: string;

  private nextRequestId = 1;

  private readonly pending = new Map<number, Pending>();

  private readonly pendingRequestIdByKey = new Map<string, number>();

  private readonly latestGenerationByKey = new Map<string, number>();

  private diagnosticsListener: LsDiagnosticsListener | null = null;

  private highlightAnalysisProgressListener: LsHighlightAnalysisProgressListener | null = null;

  constructor(worker: Worker | null, workerLabel = "ls") {
    this.worker = worker;
    this.workerLabel = workerLabel;
    this.worker?.addEventListener("message", (event: MessageEvent<LSWorkerIncoming>) => {
      this.handleMessage(event.data);
    });
    traceRuntime("worker-client", "construct", {
      workerLabel: this.workerLabel,
    });
  }

  dispose(): void {
    for (const [, pending] of this.pending) {
      pending.cancellationDisposable?.dispose();
      pending.reject(new Error("LS client disposed"));
    }
    this.pending.clear();
    this.pendingRequestIdByKey.clear();
    this.latestGenerationByKey.clear();
    this.worker?.terminate();
  }

  onDiagnostics(listener: LsDiagnosticsListener | null): void {
    this.diagnosticsListener = listener;
  }

  onHighlightAnalysisProgress(listener: LsHighlightAnalysisProgressListener | null): void {
    this.highlightAnalysisProgressListener = listener;
  }

  getLatestGeneration(requestKey: string): number {
    return this.latestGenerationByKey.get(requestKey) || 0;
  }

  async request<M extends LSMethod>(
    method: M,
    payload: LSRequestMap[M]["payload"],
    options?: LsRequestOptions,
  ): Promise<LSRequestMap[M]["result"]> {
    const requestKey = String(options?.requestKey || "").trim() || null;
    const cancelToken = options?.cancelToken || null;
    const dropStale = options?.dropStale !== false;
    let generation: number | null = null;
    if (requestKey) {
      generation = (this.latestGenerationByKey.get(requestKey) || 0) + 1;
      this.latestGenerationByKey.set(requestKey, generation);
      if (dropStale) {
        const existingId = this.pendingRequestIdByKey.get(requestKey);
        if (typeof existingId === "number") {
          this.cancelPending(existingId, "request superseded");
        }
      }
    }

    if (cancelToken?.isCancellationRequested) {
      return Promise.reject(
        new LsRequestCancelledError("request canceled before dispatch", {
          requestKey,
        }),
      );
    }

    if (!this.worker) return offlineResult(method, requestKey);

    const id = this.nextRequestId++;
    const rawSnapshot =
      payload && typeof payload === "object" && "documentSnapshot" in (payload as Record<string, unknown>)
        ? (payload as Record<string, unknown>).documentSnapshot
        : null;
    traceRuntime("worker-client", "request-normalize", {
      workerLabel: this.workerLabel,
      method,
      fileId:
        payload && typeof payload === "object" && "fileId" in (payload as Record<string, unknown>)
          ? (payload as Record<string, unknown>).fileId
          : null,
      rawDocumentSnapshot: rawSnapshot && typeof rawSnapshot === "object"
        ? {
            version: (rawSnapshot as { version?: unknown }).version ?? null,
            sourceLength: String((rawSnapshot as { source?: unknown }).source || "").length,
          }
        : null,
    });
    const normalizedPayload = normalizeRequestPayload(payload) as LSRequestMap[M]["payload"];
    const message: LSRequest<M> = { id, method, payload: normalizedPayload };
    traceRuntime("worker-client", "request-dispatch", {
      workerLabel: this.workerLabel,
      id,
      method,
      requestKey,
      generation,
      dropStale,
      payload: summarizeRequestPayload(normalizedPayload),
    });
    const promise = new Promise<LSRequestMap[M]["result"]>((resolve, reject) => {
      this.pending.set(id, {
        resolve: resolve as (value: unknown) => void,
        reject,
        requestKey,
        generation,
        cancellationDisposable: null,
        startedAt: performance.now(),
      });
    });
    if (requestKey) {
      this.pendingRequestIdByKey.set(requestKey, id);
    }
    if (cancelToken?.onCancellationRequested) {
      const registration = cancelToken.onCancellationRequested(() => {
        this.cancelPending(id, "request canceled");
      });
      const pending = this.pending.get(id);
      if (pending) {
        pending.cancellationDisposable = registration;
      } else {
        registration.dispose();
      }
    }
    this.worker!.postMessage(message as LSWorkerOutgoing);
    return promise;
  }

  private handleMessage(message: LSWorkerIncoming): void {
    if ("type" in message) {
      this.handleNotification(message);
      return;
    }

    const pending = this.pending.get(message.id);
    if (!pending) {
      return;
    }
    const latestGeneration = pending.requestKey
      ? (this.latestGenerationByKey.get(pending.requestKey) || 0)
      : (pending.generation ?? 0);
    if (pending.requestKey && pending.generation !== null && pending.generation < latestGeneration) {
      traceRuntime("worker-client", "response-drop-stale", {
        workerLabel: this.workerLabel,
        id: message.id,
        requestKey: pending.requestKey,
        generation: pending.generation,
        latestGeneration,
        elapsedMs: Math.round((performance.now() - pending.startedAt) * 100) / 100,
      });
      this.clearPending(message.id, pending);
      pending.reject(new LsRequestCancelledError("stale response dropped", {
        requestId: message.id,
        requestKey: pending.requestKey,
      }));
      return;
    }
    this.clearPending(message.id, pending);

    if (message.ok === false) {
      traceRuntime("worker-client", "response-error", {
        workerLabel: this.workerLabel,
        id: message.id,
        requestKey: pending.requestKey,
        elapsedMs: Math.round((performance.now() - pending.startedAt) * 100) / 100,
        error: message.error || "worker request failed",
      });
      pending.reject(new Error(message.error || "worker request failed"));
      return;
    }
    traceRuntime("worker-client", "response-ok", {
      workerLabel: this.workerLabel,
      id: message.id,
      requestKey: pending.requestKey,
      elapsedMs: Math.round((performance.now() - pending.startedAt) * 100) / 100,
    });
    pending.resolve(message.result);
  }

  private handleNotification(notification: LSNotification): void {
    if (notification.type === "publishDiagnostics" && this.diagnosticsListener) {
      traceRuntime("worker-client", "notification-diagnostics", {
        workerLabel: this.workerLabel,
        fileId: notification.payload.fileId,
        count: notification.payload.diagnostics.length,
      });
      this.diagnosticsListener(notification.payload.fileId, notification.payload.diagnostics);
      return;
    }
    if (notification.type === "highlightAnalysisProgress" && this.highlightAnalysisProgressListener) {
      traceRuntime("worker-client", "notification-highlight-progress", {
        workerLabel: this.workerLabel,
        progressToken: notification.payload.progressToken,
        recursiveVisitCount: notification.payload.recursiveVisitCount,
        stageId: notification.payload.stageId || null,
      });
      this.highlightAnalysisProgressListener(notification.payload);
    }
  }

  private clearPending(id: number, pending: Pending): void {
    this.pending.delete(id);
    pending.cancellationDisposable?.dispose();
    if (pending.requestKey && this.pendingRequestIdByKey.get(pending.requestKey) === id) {
      this.pendingRequestIdByKey.delete(pending.requestKey);
    }
  }

  private cancelPending(id: number, reason: string): void {
    const pending = this.pending.get(id);
    if (!pending) {
      return;
    }
    traceRuntime("worker-client", "request-cancel", {
      workerLabel: this.workerLabel,
      id,
      requestKey: pending.requestKey,
      reason,
      elapsedMs: Math.round((performance.now() - pending.startedAt) * 100) / 100,
    });
    this.clearPending(id, pending);
    pending.reject(new LsRequestCancelledError(reason, {
      requestId: id,
      requestKey: pending.requestKey,
    }));
    const message: LSCancelRequest = {
      type: "cancelRequest",
      requestId: id,
    };
    this.worker?.postMessage(message as LSWorkerOutgoing);
  }
}

function summarizeRequestPayload(payload: unknown): Record<string, unknown> {
  const input = (payload && typeof payload === "object")
    ? payload as Record<string, unknown>
    : {};
  return {
    fileId: input.fileId ?? null,
    analysisKey: input.analysisKey ?? null,
    progressToken: input.progressToken ?? null,
    preciseBranchTracking: input.preciseBranchTracking ?? null,
    enabledMacroCount: Array.isArray(input.enabledMacros) ? input.enabledMacros.length : null,
    position: input.position ?? null,
    interactiveAccuracy: input.interactiveAccuracy && typeof input.interactiveAccuracy === "object"
      ? {
          analysisRoute: (input.interactiveAccuracy as { analysisRoute?: unknown }).analysisRoute ?? null,
          isFallback: (input.interactiveAccuracy as { isFallback?: unknown }).isFallback ?? null,
          fallbackReason: (input.interactiveAccuracy as { fallbackReason?: unknown }).fallbackReason ?? null,
          overlayReachableCount: Array.isArray((input.interactiveAccuracy as { analysisOverlay?: { extraReachableFileIds?: unknown[] } }).analysisOverlay?.extraReachableFileIds)
            ? ((input.interactiveAccuracy as { analysisOverlay?: { extraReachableFileIds?: unknown[] } }).analysisOverlay?.extraReachableFileIds?.length || 0)
            : null,
          overlayMacroCount: Array.isArray((input.interactiveAccuracy as { analysisOverlay?: { extraMacros?: unknown[] } }).analysisOverlay?.extraMacros)
            ? ((input.interactiveAccuracy as { analysisOverlay?: { extraMacros?: unknown[] } }).analysisOverlay?.extraMacros?.length || 0)
            : null,
        }
      : null,
    documentSnapshot: input.documentSnapshot && typeof input.documentSnapshot === "object"
      ? {
          version: (input.documentSnapshot as { version?: unknown }).version ?? null,
          sourceLength: String((input.documentSnapshot as { source?: unknown }).source || "").length,
        }
      : null,
  };
}

function normalizeRequestPayload<T>(payload: T): T {
  if (!payload || typeof payload !== "object") {
    return payload;
  }
  const input = payload as Record<string, unknown>;
  if (!("documentSnapshot" in input)) {
    return payload;
  }
  const snapshot = input.documentSnapshot;
  if (!snapshot || typeof snapshot !== "object") {
    return {
      ...input,
      documentSnapshot: null,
    } as T;
  }
  return {
    ...input,
    documentSnapshot: {
      source: String((snapshot as { source?: unknown }).source || ""),
      version: Number((snapshot as { version?: unknown }).version || 1),
    },
  } as T;
}
