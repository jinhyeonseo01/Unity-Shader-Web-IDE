/// <reference lib="webworker" />

import type {
  LSAnyRequest,
  LSCancelRequest,
  LSErrorResponse,
  LSMethod,
  LSNotification,
  LSResponse,
} from "../ls/protocol";
import {
  createHighlightAnalysisProgressReporter,
  flushHighlightAnalysisProgress,
  toPreciseProgressReporter,
} from "./highlight-analysis-progress";
import { IndexStore } from "./index-store";
import { parseDocument } from "./parse-document";
import { clearPreprocessEvaluationCaches } from "./preprocess/hlsl-preprocessor";
import {
  hashPrecisePreprocessSource,
  resolvePrecisePreprocessState,
} from "./preprocess/precise-preprocess-runtime";
import { serializePrecisePreprocessSnapshot } from "./preprocess/persisted-cache-serialization";
import { clearPersistedPrecisePreprocessSnapshots } from "./preprocess/persisted-cache-store";
import {
  normalizeWorkerDocumentSource,
  resolveWorkerDocumentLanguage,
  resolveWorkerIncludeGraph,
  shouldIgnoreIncomingDocument,
} from "./worker-document-shared";

declare const self: DedicatedWorkerGlobalScope;

const store = new IndexStore();
const activeRequests = new Map<number, { canceled: boolean }>();
const reachableSourceFingerprintCache = new Map<string, string>();
let verifyPersistedPreciseSnapshotsEnabled = false;

function postWorkerNotification(notification: LSNotification): void {
  self.postMessage(notification);
}

function respondOk<M extends LSMethod>(id: number, result: LSResponse<M>["result"]): void {
  if (activeRequests.get(id)?.canceled) {
    return;
  }
  const message: LSResponse<M> = {
    id,
    ok: true,
    result,
  };
  self.postMessage(message);
}

function respondError(id: number, error: unknown): void {
  if (activeRequests.get(id)?.canceled) {
    return;
  }
  const message: LSErrorResponse = {
    id,
    ok: false,
    error: error instanceof Error ? error.message : String(error),
  };
  self.postMessage(message);
}

async function parseIncomingDocument(input: {
  fileId: string;
  language: "hlsl" | "shaderlab";
  source: string;
  version: number;
  analysisMode?: "current" | "fast";
}) {
  const includeGraph = resolveWorkerIncludeGraph(store);
  return parseDocument({
    ...input,
    source: normalizeWorkerDocumentSource(input.source),
    includeGraph,
    previousAst: store.getDocument(input.fileId)?.ast || null,
    externalDefines: store.getExternalMacros(),
    preprocessOverride: null,
  });
}

async function upsertDocument(input: {
  fileId: string;
  language: "hlsl" | "shaderlab";
  source: string;
  version: number;
  analysisMode?: "current" | "fast";
}): Promise<void> {
  const previous = store.getDocument(input.fileId);
  if (shouldIgnoreIncomingDocument(previous?.version, input.version)) {
    return;
  }
  store.setDocument(await parseIncomingDocument(input));
}

function cancelRequest(message: LSCancelRequest): void {
  const request = activeRequests.get(message.requestId);
  if (!request) {
    return;
  }
  request.canceled = true;
}

async function handleRequest(message: LSAnyRequest): Promise<void> {
  activeRequests.set(message.id, { canceled: false });
  try {
    switch (message.method) {
      case "configureProject": {
        store.configure(message.payload);
        respondOk(message.id, { ok: true });
        return;
      }
      case "setIncludeGraph": {
        store.setIncludeGraph(message.payload.includeGraph);
        respondOk(message.id, { ok: true });
        return;
      }
      case "setExternalMacros": {
        store.setExternalMacros(message.payload.enabledMacros);
        respondOk(message.id, { ok: true });
        return;
      }
      case "setHighlightAnalysisMode": {
        respondOk(message.id, { ok: true });
        return;
      }
      case "setPreprocessSnapshotCacheDebugMode": {
        verifyPersistedPreciseSnapshotsEnabled = !!message.payload.verifyPersistedPreciseSnapshots;
        respondOk(message.id, { ok: true });
        return;
      }
      case "clearHighlightAnalysisCaches": {
        reachableSourceFingerprintCache.clear();
        clearPreprocessEvaluationCaches();
        await clearPersistedPrecisePreprocessSnapshots();
        respondOk(message.id, { ok: true });
        return;
      }
      case "openDocument": {
        await upsertDocument(message.payload);
        respondOk(message.id, { ok: true });
        return;
      }
      case "updateDocument": {
        await upsertDocument(message.payload);
        respondOk(message.id, { ok: true });
        return;
      }
      case "closeDocument": {
        store.deleteDocument(message.payload.fileId);
        respondOk(message.id, { ok: true });
        return;
      }
      case "computePrecisePreprocessSnapshot": {
        const payload = message.payload;
        const doc = store.getDocument(payload.fileId);
        if (payload.documentSnapshot) {
          const language = resolveWorkerDocumentLanguage({
            store,
            fileId: payload.fileId,
            currentLanguage: doc?.language,
          });
          await upsertDocument({
            fileId: payload.fileId,
            language,
            source: payload.documentSnapshot.source,
            version: payload.documentSnapshot.version,
            analysisMode: "fast",
          });
        }
        const current = store.getDocument(payload.fileId);
        if (!current) {
          throw new Error(`computePrecisePreprocessSnapshot: missing open document ${payload.fileId}`);
        }
        const progressReporter = createHighlightAnalysisProgressReporter(payload.progressToken);
        const preprocess = await resolvePrecisePreprocessState({
          store,
          fileId: current.fileId,
          source: current.source,
          includeGraph: resolveWorkerIncludeGraph(store),
          progressReporter: toPreciseProgressReporter(postWorkerNotification, progressReporter),
          verifyPersistedPreciseSnapshotsEnabled,
          reachableSourceFingerprintCache,
          extraMacros: payload.analysisOverlay?.extraMacros || null,
        });
        flushHighlightAnalysisProgress(postWorkerNotification, progressReporter);
        respondOk(message.id, {
          fileId: current.fileId,
          version: current.version,
          analysisKey: payload.analysisKey,
          sourceHash: hashPrecisePreprocessSource(current.source),
          snapshot: serializePrecisePreprocessSnapshot(preprocess),
        });
        return;
      }
      default: {
        const unknownMethod = (message as { method?: unknown }).method;
        respondError(message.id, `Unknown method: ${String(unknownMethod || "unknown")}`);
        return;
      }
    }
  } catch (error) {
    respondError(message.id, error);
  } finally {
    activeRequests.delete(message.id);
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
