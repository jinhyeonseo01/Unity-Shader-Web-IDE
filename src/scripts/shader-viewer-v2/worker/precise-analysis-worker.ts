/// <reference lib="webworker" />

import type {
  LSAnyRequest,
  LSCancelRequest,
  LSErrorResponse,
  LSMethod,
  LSNotification,
  LSResponse,
} from "../ls/protocol";
import { IndexStore } from "./index-store";
import { parseDocument } from "./parse-document";
import { clearPreprocessEvaluationCaches } from "./preprocess/hlsl-preprocessor";
import {
  hashPrecisePreprocessSource,
  resolvePrecisePreprocessState,
  type PrecisePreprocessProgressReporter,
} from "./preprocess/precise-preprocess-runtime";
import { serializePrecisePreprocessSnapshot } from "./preprocess/persisted-cache-serialization";
import { clearPersistedPrecisePreprocessSnapshots } from "./preprocess/persisted-cache-store";

declare const self: DedicatedWorkerGlobalScope;

const store = new IndexStore();
const activeRequests = new Map<number, { canceled: boolean }>();
const reachableSourceFingerprintCache = new Map<string, string>();
let verifyPersistedPreciseSnapshotsEnabled = false;

type HighlightAnalysisProgressReporter = {
  progressToken: string;
  recursiveVisitCount: number;
  lastCompositeVisitCount: number;
  lastSentAt: number;
};

function createHighlightAnalysisProgressReporter(progressToken: string | null | undefined): HighlightAnalysisProgressReporter | null {
  const normalized = String(progressToken || "").trim();
  if (!normalized) {
    return null;
  }
  return {
    progressToken: normalized,
    recursiveVisitCount: 0,
    lastCompositeVisitCount: 0,
    lastSentAt: 0,
  };
}

function publishHighlightAnalysisProgress(reporter: HighlightAnalysisProgressReporter): void {
  const notification: LSNotification = {
    type: "highlightAnalysisProgress",
    payload: {
      progressToken: reporter.progressToken,
      recursiveVisitCount: reporter.recursiveVisitCount,
    },
  };
  self.postMessage(notification);
}

function trackHighlightAnalysisVisit(reporter: HighlightAnalysisProgressReporter | null, recursiveVisitCount: number): void {
  if (!reporter) {
    return;
  }
  const normalizedCount = Math.max(0, Math.floor(Number(recursiveVisitCount) || 0));
  if (normalizedCount <= 0) {
    return;
  }
  const delta = normalizedCount <= reporter.lastCompositeVisitCount
    ? normalizedCount
    : normalizedCount - reporter.lastCompositeVisitCount;
  reporter.lastCompositeVisitCount = normalizedCount;
  reporter.recursiveVisitCount += Math.max(0, delta);
  const now = Date.now();
  if (now - reporter.lastSentAt < 333) {
    return;
  }
  reporter.lastSentAt = now;
  publishHighlightAnalysisProgress(reporter);
}

function flushHighlightAnalysisProgress(reporter: HighlightAnalysisProgressReporter | null): void {
  if (!reporter) {
    return;
  }
  publishHighlightAnalysisProgress(reporter);
}

function toPreciseProgressReporter(
  reporter: HighlightAnalysisProgressReporter | null | undefined,
): PrecisePreprocessProgressReporter | null {
  if (!reporter) {
    return null;
  }
  return {
    resetCompositeVisitTracking() {
      reporter.lastCompositeVisitCount = 0;
    },
    trackCompositeVisit(recursiveVisitCount: number) {
      trackHighlightAnalysisVisit(reporter, recursiveVisitCount);
    },
  };
}

function resolveIncludeGraph() {
  if (!store.hasConfig()) return [];
  return store.getConfig().includeGraph;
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

function shouldIgnoreIncomingDocument(previousVersion: number | null | undefined, nextVersion: number): boolean {
  return typeof previousVersion === "number" && nextVersion < previousVersion;
}

async function parseIncomingDocument(input: {
  fileId: string;
  language: "hlsl" | "shaderlab";
  source: string;
  version: number;
  analysisMode?: "current" | "fast";
}) {
  const includeGraph = resolveIncludeGraph();
  return parseDocument({
    ...input,
    source: input.source.replace(/\r\n/g, "\n"),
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
          const language = doc?.language
            || store.getConfig().files.find((entry) => entry.fileId === payload.fileId)?.language
            || "hlsl";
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
          includeGraph: resolveIncludeGraph(),
          progressReporter: toPreciseProgressReporter(progressReporter),
          verifyPersistedPreciseSnapshotsEnabled,
          reachableSourceFingerprintCache,
        });
        flushHighlightAnalysisProgress(progressReporter);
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
