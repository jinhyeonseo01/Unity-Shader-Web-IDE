import type { ViewerV2Diagnostic } from "../types";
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

export class ShaderViewerV2LsClient {
  private readonly worker: Worker;

  private nextRequestId = 1;

  private readonly pending = new Map<number, Pending>();

  private readonly pendingRequestIdByKey = new Map<string, number>();

  private readonly latestGenerationByKey = new Map<string, number>();

  private diagnosticsListener: LsDiagnosticsListener | null = null;

  private highlightAnalysisProgressListener: LsHighlightAnalysisProgressListener | null = null;

  constructor(worker: Worker) {
    this.worker = worker;
    this.worker.addEventListener("message", (event: MessageEvent<LSWorkerIncoming>) => {
      this.handleMessage(event.data);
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
    this.worker.terminate();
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

    const id = this.nextRequestId++;
    const message: LSRequest<M> = { id, method, payload };
    const promise = new Promise<LSRequestMap[M]["result"]>((resolve, reject) => {
      this.pending.set(id, {
        resolve: resolve as (value: unknown) => void,
        reject,
        requestKey,
        generation,
        cancellationDisposable: null,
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
    this.worker.postMessage(message as LSWorkerOutgoing);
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
      this.clearPending(message.id, pending);
      pending.reject(new LsRequestCancelledError("stale response dropped", {
        requestId: message.id,
        requestKey: pending.requestKey,
      }));
      return;
    }
    this.clearPending(message.id, pending);

    if (message.ok === false) {
      pending.reject(new Error(message.error || "worker request failed"));
      return;
    }
    pending.resolve(message.result);
  }

  private handleNotification(notification: LSNotification): void {
    if (notification.type === "publishDiagnostics" && this.diagnosticsListener) {
      this.diagnosticsListener(notification.payload.fileId, notification.payload.diagnostics);
      return;
    }
    if (notification.type === "highlightAnalysisProgress" && this.highlightAnalysisProgressListener) {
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
    this.clearPending(id, pending);
    pending.reject(new LsRequestCancelledError(reason, {
      requestId: id,
      requestKey: pending.requestKey,
    }));
    const message: LSCancelRequest = {
      type: "cancelRequest",
      requestId: id,
    };
    this.worker.postMessage(message as LSWorkerOutgoing);
  }
}
