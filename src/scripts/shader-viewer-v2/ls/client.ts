import type { ViewerV2Diagnostic } from "../types";
import type {
  LSAnyRequest,
  LSMethod,
  LSRequest,
  LSRequestMap,
  LSResponse,
  LSErrorResponse,
  LSNotification,
  LSWorkerIncoming,
} from "./protocol";

type Pending = {
  resolve: (value: any) => void;
  reject: (error: unknown) => void;
};

export type LsDiagnosticsListener = (fileId: string, diagnostics: ViewerV2Diagnostic[]) => void;

export class ShaderViewerV2LsClient {
  private readonly worker: Worker;

  private nextRequestId = 1;

  private readonly pending = new Map<number, Pending>();

  private diagnosticsListener: LsDiagnosticsListener | null = null;

  constructor(workerUrl: URL) {
    this.worker = new Worker(workerUrl, { type: "module" });
    this.worker.addEventListener("message", (event: MessageEvent<LSWorkerIncoming>) => {
      this.handleMessage(event.data);
    });
  }

  dispose(): void {
    for (const [, pending] of this.pending) {
      pending.reject(new Error("LS client disposed"));
    }
    this.pending.clear();
    this.worker.terminate();
  }

  onDiagnostics(listener: LsDiagnosticsListener | null): void {
    this.diagnosticsListener = listener;
  }

  async request<M extends LSMethod>(
    method: M,
    payload: LSRequestMap[M]["payload"],
  ): Promise<LSRequestMap[M]["result"]> {
    const id = this.nextRequestId++;
    const message: LSRequest<M> = { id, method, payload };
    const promise = new Promise<LSRequestMap[M]["result"]>((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
    });
    this.worker.postMessage(message as LSAnyRequest);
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
    this.pending.delete(message.id);

    if ((message as LSErrorResponse).ok === false) {
      pending.reject(new Error((message as LSErrorResponse).error || "worker request failed"));
      return;
    }
    pending.resolve((message as LSResponse).result);
  }

  private handleNotification(notification: LSNotification): void {
    if (notification.type === "publishDiagnostics" && this.diagnosticsListener) {
      this.diagnosticsListener(notification.payload.fileId, notification.payload.diagnostics);
    }
  }
}
