/// <reference lib="webworker" />

import type {
  LSAnyRequest,
  LSCancelRequest,
  LSResponse,
  LSErrorResponse,
  LSMethod,
  LSNotification,
} from "../ls/protocol";
import { IndexStore } from "./index-store";
import { parseDocument } from "./parse-document";
import { provideCompletions } from "./providers/completion";
import { provideHover } from "./providers/hover";
import { provideDefinitions } from "./providers/definition";
import { provideReferences } from "./providers/references";
import { provideSignatureHelp } from "./providers/signature";
import { provideDocumentSymbols } from "./providers/document-symbols";
import { provideDiagnostics } from "./providers/diagnostics";
import { mapHostToEmbedded, mapEmbeddedToHost } from "./providers/mapping";
import { provideSemanticTokens } from "./providers/semantic-tokens";
import { createRequestControl, isRequestCancelledError, type RequestControl } from "./request-control";

declare const self: DedicatedWorkerGlobalScope;

const store = new IndexStore();
const activeRequests = new Map<number, { canceled: boolean }>();

function resolveIncludeGraph() {
  if (!store.hasConfig()) return [];
  return store.getConfig().includeGraph;
}

function respondOk<M extends LSMethod>(id: number, result: LSResponse<M>["result"]): void {
  if (activeRequests.get(id)?.canceled) return;
  const message: LSResponse<M> = {
    id,
    ok: true,
    result,
  };
  self.postMessage(message);
}

function respondError(id: number, error: unknown): void {
  if (activeRequests.get(id)?.canceled || isRequestCancelledError(error)) return;
  const message: LSErrorResponse = {
    id,
    ok: false,
    error: error instanceof Error ? error.message : String(error),
  };
  self.postMessage(message);
}

function publishDiagnostics(fileId: string): void {
  const diagnostics = provideDiagnostics(store, fileId);
  const notification: LSNotification = {
    type: "publishDiagnostics",
    payload: {
      fileId,
      diagnostics,
    },
  };
  self.postMessage(notification);
}

async function handleInteractiveRequest<M extends LSMethod>(
  message: Extract<LSAnyRequest, { method: M }>,
  run: (control: RequestControl) => Promise<LSResponse<M>["result"]>,
): Promise<void> {
  activeRequests.set(message.id, { canceled: false });
  const control = createRequestControl(message.id, () => activeRequests.get(message.id)?.canceled === true);
  try {
    const result = await run(control);
    respondOk(message.id, result);
  } catch (error) {
    if (isRequestCancelledError(error)) {
      return;
    }
    respondError(message.id, error);
  } finally {
    activeRequests.delete(message.id);
  }
}

function cancelRequest(message: LSCancelRequest): void {
  const request = activeRequests.get(message.requestId);
  if (!request) return;
  request.canceled = true;
}

async function handleRequest(message: LSAnyRequest): Promise<void> {
  try {
    switch (message.method) {
      case "configureProject": {
        store.configure(message.payload);
        for (const doc of store.getOpenDocuments()) {
          publishDiagnostics(doc.fileId);
        }
        respondOk(message.id, { ok: true });
        return;
      }
      case "setIncludeGraph": {
        store.setIncludeGraph(message.payload.includeGraph);
        for (const doc of store.getOpenDocuments()) {
          publishDiagnostics(doc.fileId);
        }
        respondOk(message.id, { ok: true });
        return;
      }
      case "openDocument": {
        const payload = message.payload;
        const previous = store.getDocument(payload.fileId);
        // Parse with include graph + previous AST snapshot for incremental paths.
        store.setDocument(parseDocument({
          ...payload,
          includeGraph: resolveIncludeGraph(),
          previousAst: previous?.ast || null,
        }));
        publishDiagnostics(payload.fileId);
        respondOk(message.id, { ok: true });
        return;
      }
      case "updateDocument": {
        const payload = message.payload;
        const previous = store.getDocument(payload.fileId);
        // Update current document index first, then refresh dependent include users.
        store.setDocument(parseDocument({
          ...payload,
          includeGraph: resolveIncludeGraph(),
          previousAst: previous?.ast || null,
        }));
        publishDiagnostics(payload.fileId);
        for (const dependent of store.getOpenDependentFileIds(payload.fileId)) {
          publishDiagnostics(dependent);
        }
        respondOk(message.id, { ok: true });
        return;
      }
      case "closeDocument": {
        const payload = message.payload;
        store.deleteDocument(payload.fileId);
        respondOk(message.id, { ok: true });
        return;
      }
      case "getCompletions": {
        const payload = message.payload;
        await handleInteractiveRequest(message, (control) => provideCompletions(store, payload.fileId, payload.position, control));
        return;
      }
      case "getHover": {
        const payload = message.payload;
        await handleInteractiveRequest(message, (control) => provideHover(store, payload.fileId, payload.position, control));
        return;
      }
      case "getDefinitions": {
        const payload = message.payload;
        await handleInteractiveRequest(message, (control) => provideDefinitions(store, payload.fileId, payload.position, control));
        return;
      }
      case "getReferences": {
        const payload = message.payload;
        await handleInteractiveRequest(message, (control) => provideReferences(store, payload.fileId, payload.position, control));
        return;
      }
      case "getSignatureHelp": {
        const payload = message.payload;
        await handleInteractiveRequest(message, (control) => provideSignatureHelp(store, payload.fileId, payload.position, control));
        return;
      }
      case "getDocumentSymbols": {
        const payload = message.payload;
        respondOk(message.id, provideDocumentSymbols(store, payload.fileId));
        return;
      }
      case "getDiagnostics": {
        const payload = message.payload;
        respondOk(message.id, provideDiagnostics(store, payload.fileId));
        return;
      }
      case "getSemanticTokens": {
        const payload = message.payload;
        await handleInteractiveRequest(message, (control) => provideSemanticTokens(store, payload.fileId, control));
        return;
      }
      case "mapHostToEmbedded": {
        const payload = message.payload;
        respondOk(message.id, mapHostToEmbedded(store, payload.fileId, payload.position));
        return;
      }
      case "mapEmbeddedToHost": {
        const payload = message.payload;
        respondOk(message.id, mapEmbeddedToHost(store, payload.fileId, payload.position));
        return;
      }
      default: {
        const unknownMethod = (message as { method?: unknown }).method;
        respondError(0, `Unknown method: ${String(unknownMethod || "unknown")}`);
        return;
      }
    }
  } catch (error) {
    respondError(message.id, error);
  }
}

self.addEventListener("message", (event: MessageEvent<LSAnyRequest | LSCancelRequest>) => {
  const message = event.data;
  if ("type" in message && message.type === "cancelRequest") {
    cancelRequest(message);
    return;
  }
  void handleRequest(message as LSAnyRequest);
});
