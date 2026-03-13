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
  resolvePrecisePreprocessStateWithMetadata,
} from "./preprocess/precise-preprocess-runtime";
import { serializePrecisePreprocessSnapshot } from "./preprocess/persisted-cache-serialization";
import { clearPersistedPrecisePreprocessSnapshots } from "./preprocess/persisted-cache-store";
import {
  normalizeWorkerDocumentSource,
  resolveWorkerDocumentLanguage,
  resolveWorkerIncludeGraph,
  shouldIgnoreIncomingDocument,
} from "./worker-document-shared";
import { setRuntimeTraceEnabled } from "../runtime-trace";

declare const self: DedicatedWorkerGlobalScope;

const store = new IndexStore();
const activeRequests = new Map<number, { canceled: boolean }>();
const reachableSourceFingerprintCache = new Map<string, string>();
let verifyPersistedPreciseSnapshotsEnabled = false;
let disablePersistedPreciseSnapshotsEnabled = false;
const sourceCacheByFileId = new Map<string, string>();
let sourceCacheRevision = 0;

function normalizeSourceCacheInput(source: string): string {
  return normalizeWorkerDocumentSource(source);
}

function upsertSourceCache(fileId: string, source: string): void {
  const normalizedSource = normalizeSourceCacheInput(source);
  const previous = sourceCacheByFileId.get(fileId) || null;
  if (previous === normalizedSource) {
    return;
  }
  sourceCacheByFileId.set(fileId, normalizedSource);
  sourceCacheRevision += 1;
}

function clearSourceCache(): void {
  if (sourceCacheByFileId.size === 0) {
    return;
  }
  sourceCacheByFileId.clear();
  sourceCacheRevision += 1;
}

function createPrecisePreprocessStoreContext() {
  return {
    getIncludeTargetsTransitive: (fileId: string) => store.getIncludeTargetsTransitive(fileId),
    getDocument: (fileId: string) => store.getDocument(fileId),
    getIncludeGraphRevision: () => store.getIncludeGraphRevision(),
    getOpenDocumentContentRevision: () => store.getOpenDocumentContentRevision(),
    getCachedDocumentSource: (fileId: string) => sourceCacheByFileId.get(fileId) || null,
    getCachedDocumentSourceRevision: () => sourceCacheRevision,
    getExternalMacros: () => store.getExternalMacros(),
  };
}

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
  const normalizedSource = normalizeWorkerDocumentSource(input.source);
  upsertSourceCache(input.fileId, normalizedSource);
  store.setDocument(await parseIncomingDocument({
    ...input,
    source: normalizedSource,
  }));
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
        clearSourceCache();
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
        disablePersistedPreciseSnapshotsEnabled = !!message.payload.disablePersistedPreciseSnapshots;
        respondOk(message.id, { ok: true });
        return;
      }
      case "setRuntimeTraceEnabled": {
        setRuntimeTraceEnabled(!!message.payload.enabled);
        respondOk(message.id, { ok: true });
        return;
      }
      case "clearHighlightAnalysisCaches": {
        reachableSourceFingerprintCache.clear();
        clearPreprocessEvaluationCaches();
        if (message.payload.clearPersistedSnapshots !== false) {
          await clearPersistedPrecisePreprocessSnapshots();
        }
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
      case "primeDocumentSourceCache": {
        upsertSourceCache(message.payload.fileId, message.payload.source);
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
        const resolved = await resolvePrecisePreprocessStateWithMetadata({
          store: createPrecisePreprocessStoreContext(),
          fileId: current.fileId,
          source: current.source,
          includeGraph: resolveWorkerIncludeGraph(store),
          progressReporter: toPreciseProgressReporter(postWorkerNotification, progressReporter),
          verifyPersistedPreciseSnapshotsEnabled,
          disablePersistedPreciseSnapshotsEnabled,
          reachableSourceFingerprintCache,
          extraMacros: payload.analysisOverlay?.extraMacros || null,
        });
        flushHighlightAnalysisProgress(postWorkerNotification, progressReporter);
        respondOk(message.id, {
          fileId: current.fileId,
          version: current.version,
          analysisKey: payload.analysisKey,
          sourceHash: hashPrecisePreprocessSource(current.source),
          snapshot: serializePrecisePreprocessSnapshot(resolved.state),
          reachableSourceComplete: resolved.reachableSource.complete,
          reachableSourceMissingCount: resolved.reachableSource.missingCount,
          requiredSourceComplete: resolved.requiredSource.requiredSourceComplete,
          requiredSourceMissingCount: resolved.requiredSource.requiredSourceMissingCount,
          requiredSourceFileIds: resolved.requiredSource.requiredSourceFileIds,
          missingRequiredSourceFileIds: resolved.requiredSource.missingRequiredSourceFileIds,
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
