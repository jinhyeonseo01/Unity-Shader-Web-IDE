/// <reference lib="webworker" />

import type {
  LSAnyRequest,
  LSCancelRequest,
  LSErrorResponse,
  LSNotification,
  LSResponse,
} from "../ls/protocol";
import { IndexStore } from "./index-store";
import { createDiagnosticsController } from "./diagnostics-controller";
import { createDocumentStoreController } from "./document-store-controller";
import { createLsWorkerRouter } from "./ls-worker-router";

declare const self: DedicatedWorkerGlobalScope;

const store = new IndexStore();

const diagnosticsController = createDiagnosticsController(store, {
  postMessage(notification) {
    self.postMessage(notification);
  },
});

const documentStoreController = createDocumentStoreController(store, {
  postMessage(notification) {
    self.postMessage(notification);
  },
});

const router = createLsWorkerRouter({
  store,
  diagnostics: diagnosticsController,
  documents: documentStoreController,
  postMessage(message: LSResponse | LSErrorResponse | LSNotification) {
    self.postMessage(message);
  },
});

self.addEventListener("message", (event: MessageEvent<LSAnyRequest | LSCancelRequest>) => {
  router.handleWorkerMessage(event.data);
});
