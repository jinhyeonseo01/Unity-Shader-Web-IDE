/// <reference lib="webworker" />

import type {
  LSAnyRequest,
  LSCancelRequest,
  LSResponse,
  LSErrorResponse,
  LSMethod,
  LSNotification,
} from "../ls/protocol";
import type { ViewerV2Diagnostic } from "../types";
import { IndexStore } from "./index-store";
import { parseDocument } from "./parse-document";
import { preprocessHlslSourceComposite } from "./preprocess/hlsl-preprocessor";
import {
  buildExternalMacroFingerprint,
  createPersistedPrecisePreprocessEntryMetadata,
  isPersistedPrecisePreprocessEligible,
  PRECISE_PREPROCESS_SNAPSHOT_SCHEMA_VERSION,
  shouldDebugVerifyPersistedPreciseSnapshot,
} from "./preprocess/persisted-cache-policy";
import {
  deserializePrecisePreprocessSnapshot,
  hashPersistedPrecisePreprocessSnapshot,
  serializePrecisePreprocessSnapshot,
} from "./preprocess/persisted-cache-serialization";
import {
  readPersistedPrecisePreprocessSnapshot,
  removePersistedPrecisePreprocessSnapshot,
  touchPersistedPrecisePreprocessSnapshot,
  writePersistedPrecisePreprocessSnapshot,
} from "./preprocess/persisted-cache-store";
import { provideCompletions } from "./providers/completion";
import { provideHover } from "./providers/hover";
import { provideDefinitions } from "./providers/definition";
import { provideReferences } from "./providers/references";
import { provideSignatureHelp } from "./providers/signature";
import { provideDocumentSymbols } from "./providers/document-symbols";
import { clearDiagnosticsComputationCache, provideDiagnostics } from "./providers/diagnostics";
import { mapHostToEmbedded, mapEmbeddedToHost } from "./providers/mapping";
import { provideSemanticTokens } from "./providers/semantic-tokens";
import { createRequestControl, isRequestCancelledError, type RequestControl } from "./request-control";
import { buildMacroControlCatalog } from "./macro-control-catalog";
import type { DocumentIndex, PreprocessState } from "./types";

declare const self: DedicatedWorkerGlobalScope;

const store = new IndexStore();
const activeRequests = new Map<number, { canceled: boolean }>();
const diagnosticsCache = new Map<string, {
  diagnostics: ViewerV2Diagnostic[];
  docVersion: number;
  projectRevision: number;
}>();
const dirtyDiagnosticsFileIds = new Set<string>();
const queuedDiagnosticsFileIds = new Set<string>();
const diagnosticsQueue: string[] = [];
let diagnosticsProjectRevision = 0;
let diagnosticsDrainScheduled = false;
let preciseBranchTrackingEnabled = false;
let verifyPersistedPreciseSnapshotsEnabled = false;
const MAX_REACHABLE_SOURCE_FINGERPRINT_CACHE_ENTRIES = 256;
const reachableSourceFingerprintCache = new Map<string, string>();

type ReachableSourceFingerprintResult = {
  fingerprint: string;
  complete: boolean;
};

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
  self.postMessage({
    type: "highlightAnalysisProgress",
    payload: {
      progressToken: reporter.progressToken,
      recursiveVisitCount: reporter.recursiveVisitCount,
    },
  });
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

function resolveIncludeGraph() {
  if (!store.hasConfig()) return [];
  return store.getConfig().includeGraph;
}

function hashString(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return `h${(hash >>> 0).toString(16)}`;
}

function trimBoundedCache<K, V>(cache: Map<K, V>, maxEntries: number): void {
  while (cache.size > maxEntries) {
    const firstKey = cache.keys().next().value;
    if (firstKey === undefined) {
      break;
    }
    cache.delete(firstKey);
  }
}

function setBoundedCacheEntry<K, V>(cache: Map<K, V>, key: K, value: V, maxEntries: number): void {
  cache.set(key, value);
  trimBoundedCache(cache, maxEntries);
}

function buildReachableSourceFingerprintResult(fileId: string, source: string): ReachableSourceFingerprintResult {
  const reachable = new Set<string>([fileId, ...store.getIncludeTargetsTransitive(fileId)]);
  const parts: string[] = [];
  let complete = true;
  for (const nextFileId of [...reachable].sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" }))) {
    if (nextFileId === fileId) {
      parts.push(`${nextFileId}:${hashString(source.replace(/\r\n/g, "\n"))}`);
      continue;
    }
    const doc = store.getDocument(nextFileId);
    if (!doc) {
      complete = false;
      continue;
    }
    parts.push(`${nextFileId}:${doc.ast.sourceHash}`);
  }
  return {
    fingerprint: parts.join("|"),
    complete,
  };
}

function computeReachableSourceFingerprint(fileId: string, source: string): ReachableSourceFingerprintResult {
  const normalizedSource = source.replace(/\r\n/g, "\n");
  const cacheKey = [
    fileId,
    hashString(normalizedSource),
    store.getIncludeGraphRevision(),
    store.getOpenDocumentContentRevision(),
  ].join("\u0000");
  const cached = reachableSourceFingerprintCache.get(cacheKey);
  if (cached) {
    const [fingerprint = "", completeness = "0"] = cached.split("\u0001");
    return {
      fingerprint,
      complete: completeness === "1",
    };
  }
  const result = buildReachableSourceFingerprintResult(fileId, normalizedSource);
  setBoundedCacheEntry(
    reachableSourceFingerprintCache,
    cacheKey,
    `${result.fingerprint}\u0001${result.complete ? "1" : "0"}`,
    MAX_REACHABLE_SOURCE_FINGERPRINT_CACHE_ENTRIES,
  );
  return result;
}

function resolveFreshPrecisePreprocessState(params: {
  fileId: string;
  source: string;
  includeGraph: ReturnType<typeof resolveIncludeGraph>;
  reachableSourceFingerprint: string;
  progressReporter?: HighlightAnalysisProgressReporter | null;
}): PreprocessState {
  if (params.progressReporter) {
    params.progressReporter.lastCompositeVisitCount = 0;
  }
  return preprocessHlslSourceComposite({
    fileId: params.fileId,
    source: params.source,
    includeGraph: params.includeGraph,
    externalDefines: store.getExternalMacros(),
    resolveIncludeSource: (nextFileId) => {
      if (nextFileId === params.fileId) return params.source;
      const doc = store.getDocument(nextFileId);
      return doc ? doc.source : null;
    },
    reachableSourceFingerprint: params.reachableSourceFingerprint,
    onCompositeVisit: (recursiveVisitCount) => {
      trackHighlightAnalysisVisit(params.progressReporter || null, recursiveVisitCount);
    },
  });
}

async function resolvePrecisePreprocessState(params: {
  fileId: string;
  source: string;
  includeGraph: ReturnType<typeof resolveIncludeGraph>;
  progressReporter?: HighlightAnalysisProgressReporter | null;
}): Promise<PreprocessState> {
  const reachableSource = computeReachableSourceFingerprint(params.fileId, params.source);
  const externalMacroFingerprint = buildExternalMacroFingerprint(store.getExternalMacros());
  const cacheMetadata = createPersistedPrecisePreprocessEntryMetadata({
    fileId: params.fileId,
    sourceHash: hashString(params.source),
    reachableSourceFingerprint: reachableSource.fingerprint,
    externalMacroFingerprint,
    precisionMode: "precise",
    snapshotSchemaVersion: PRECISE_PREPROCESS_SNAPSHOT_SCHEMA_VERSION,
  });
  const eligible = reachableSource.complete && isPersistedPrecisePreprocessEligible(params.fileId);
  if (eligible) {
    const cachedEntry = await readPersistedPrecisePreprocessSnapshot(cacheMetadata.cacheKey);
    if (cachedEntry) {
      try {
        const cachedState = deserializePrecisePreprocessSnapshot(cachedEntry.snapshot);
        void touchPersistedPrecisePreprocessSnapshot(cachedEntry);
        if (shouldDebugVerifyPersistedPreciseSnapshot(verifyPersistedPreciseSnapshotsEnabled, cacheMetadata.cacheKey)) {
          const freshState = resolveFreshPrecisePreprocessState({
            ...params,
            reachableSourceFingerprint: reachableSource.fingerprint,
          });
          const cachedHash = hashPersistedPrecisePreprocessSnapshot(cachedEntry.snapshot);
          const freshHash = hashPersistedPrecisePreprocessSnapshot(freshState);
          if (cachedHash !== freshHash) {
            console.warn("[shader-viewer-v2] persisted preprocess snapshot mismatch; evicting cache entry", {
              fileId: params.fileId,
            });
            void removePersistedPrecisePreprocessSnapshot(cacheMetadata.cacheKey);
            void writePersistedPrecisePreprocessSnapshot({
              ...cacheMetadata,
              snapshot: serializePrecisePreprocessSnapshot(freshState),
            });
          }
          return freshState;
        }
        return cachedState;
      } catch (error) {
        console.warn("[shader-viewer-v2] persisted preprocess snapshot was invalid; recomputing", {
          fileId: params.fileId,
          error,
        });
        void removePersistedPrecisePreprocessSnapshot(cacheMetadata.cacheKey);
      }
    }
  }

  const freshState = resolveFreshPrecisePreprocessState({
    ...params,
    reachableSourceFingerprint: reachableSource.fingerprint,
  });
  if (eligible) {
    void writePersistedPrecisePreprocessSnapshot({
      ...cacheMetadata,
      snapshot: serializePrecisePreprocessSnapshot(freshState),
    });
  }
  return freshState;
}

async function parseIncomingDocument(
  input: {
    fileId: string;
    language: "hlsl" | "shaderlab";
    source: string;
    version: number;
  },
  previous?: DocumentIndex | null,
  options?: {
    progressReporter?: HighlightAnalysisProgressReporter | null;
  },
): Promise<DocumentIndex> {
  const normalizedSource = input.source.replace(/\r\n/g, "\n");
  const includeGraph = resolveIncludeGraph();
  const preprocessOverride = preciseBranchTrackingEnabled
    ? await resolvePrecisePreprocessState({
        fileId: input.fileId,
        source: normalizedSource,
        includeGraph,
        progressReporter: options?.progressReporter || null,
      })
    : null;
  return parseDocument({
    ...input,
    source: normalizedSource,
    includeGraph,
    previousAst: previous?.ast || null,
    externalDefines: store.getExternalMacros(),
    preprocessOverride,
  });
}

async function reparseOpenDocumentSet(
  fileIds: Iterable<string>,
  options?: {
    progressReporter?: HighlightAnalysisProgressReporter | null;
  },
): Promise<string[]> {
  const reparsedFileIds: string[] = [];
  const seen = new Set<string>();
  for (const fileId of fileIds) {
    const normalizedFileId = String(fileId || "").trim();
    if (!normalizedFileId || seen.has(normalizedFileId)) {
      continue;
    }
    seen.add(normalizedFileId);
    const doc = store.getDocument(normalizedFileId);
    if (!doc) continue;
    store.setDocument(await parseIncomingDocument(doc, doc, options));
    reparsedFileIds.push(normalizedFileId);
  }
  return reparsedFileIds;
}

async function reparseAllOpenDocuments(options?: {
  progressReporter?: HighlightAnalysisProgressReporter | null;
}): Promise<string[]> {
  return reparseOpenDocumentSet(store.getOpenDocuments().map((doc) => doc.fileId), options);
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
  if (!store.getDocument(fileId)) {
    return;
  }
  const diagnostics = getDiagnosticsSnapshot(fileId);
  const notification: LSNotification = {
    type: "publishDiagnostics",
    payload: {
      fileId,
      diagnostics,
    },
  };
  self.postMessage(notification);
}

function bumpDiagnosticsProjectRevision(): void {
  diagnosticsProjectRevision += 1;
}

function enqueueDiagnosticsRefresh(fileIds: Iterable<string>): void {
  for (const fileId of fileIds) {
    if (!fileId || !store.getDocument(fileId)) {
      continue;
    }
    dirtyDiagnosticsFileIds.add(fileId);
    if (queuedDiagnosticsFileIds.has(fileId)) {
      continue;
    }
    queuedDiagnosticsFileIds.add(fileId);
    diagnosticsQueue.push(fileId);
  }
  scheduleDiagnosticsDrain();
}

function scheduleDiagnosticsDrain(): void {
  if (diagnosticsDrainScheduled || diagnosticsQueue.length === 0) {
    return;
  }
  diagnosticsDrainScheduled = true;
  setTimeout(() => {
    diagnosticsDrainScheduled = false;
    drainDiagnosticsQueueTurn();
  }, 0);
}

function drainDiagnosticsQueueTurn(): void {
  let fileId = "";
  while (diagnosticsQueue.length > 0) {
    fileId = String(diagnosticsQueue.shift() || "");
    if (!fileId) {
      continue;
    }
    queuedDiagnosticsFileIds.delete(fileId);
    if (!store.getDocument(fileId)) {
      clearDiagnosticsState(fileId);
      fileId = "";
      continue;
    }
    if (!dirtyDiagnosticsFileIds.has(fileId)) {
      fileId = "";
      continue;
    }
    break;
  }

  if (!fileId) {
    return;
  }

  recomputeDiagnosticsSnapshot(fileId);
  publishDiagnostics(fileId);
  scheduleDiagnosticsDrain();
}

function readDiagnosticsCacheEntry(fileId: string) {
  return diagnosticsCache.get(fileId) || null;
}

function isDiagnosticsCacheFresh(fileId: string): boolean {
  const entry = readDiagnosticsCacheEntry(fileId);
  const doc = store.getDocument(fileId);
  if (!entry || !doc) {
    return false;
  }
  return (
    entry.docVersion === doc.version
    && entry.projectRevision === diagnosticsProjectRevision
    && !dirtyDiagnosticsFileIds.has(fileId)
  );
}

function recomputeDiagnosticsSnapshot(fileId: string): ViewerV2Diagnostic[] {
  const doc = store.getDocument(fileId);
  if (!doc) {
    clearDiagnosticsState(fileId);
    return [];
  }
  const diagnostics = provideDiagnostics(store, fileId);
  diagnosticsCache.set(fileId, {
    diagnostics,
    docVersion: doc.version,
    projectRevision: diagnosticsProjectRevision,
  });
  dirtyDiagnosticsFileIds.delete(fileId);
  return diagnostics;
}

function getDiagnosticsSnapshot(fileId: string): ViewerV2Diagnostic[] {
  if (isDiagnosticsCacheFresh(fileId)) {
    return readDiagnosticsCacheEntry(fileId)?.diagnostics || [];
  }
  return recomputeDiagnosticsSnapshot(fileId);
}

function collectInactiveBranchRanges(fileId: string): {
  fileId: string;
  docVersion: number;
  ranges: Array<{ startLine: number; endLine: number }>;
} {
  const doc = store.getDocument(fileId);
  if (!doc) {
    return {
      fileId,
      docVersion: 0,
      ranges: [],
    };
  }
  const inactiveLines = [...doc.preprocess.inactiveLines].sort((left, right) => left - right);
  const ranges: Array<{ startLine: number; endLine: number }> = [];
  let startLine = 0;
  let previousLine = 0;
  for (const line of inactiveLines) {
    const nextLine = Math.max(1, Math.floor(Number(line || 0)));
    if (!nextLine) {
      continue;
    }
    if (startLine === 0) {
      startLine = nextLine;
      previousLine = nextLine;
      continue;
    }
    if (nextLine === previousLine + 1) {
      previousLine = nextLine;
      continue;
    }
    ranges.push({ startLine, endLine: previousLine });
    startLine = nextLine;
    previousLine = nextLine;
  }
  if (startLine > 0) {
    ranges.push({ startLine, endLine: previousLine });
  }
  return {
    fileId,
    docVersion: doc.version,
    ranges,
  };
}

function clearDiagnosticsState(fileId: string): void {
  if (!fileId) {
    return;
  }
  dirtyDiagnosticsFileIds.delete(fileId);
  queuedDiagnosticsFileIds.delete(fileId);
  diagnosticsCache.delete(fileId);
  clearDiagnosticsComputationCache(fileId);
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
        const reparsedFileIds = await reparseAllOpenDocuments();
        clearDiagnosticsComputationCache();
        for (const fileId of reparsedFileIds) {
          clearDiagnosticsState(fileId);
        }
        bumpDiagnosticsProjectRevision();
        enqueueDiagnosticsRefresh(reparsedFileIds);
        respondOk(message.id, { ok: true });
        return;
      }
      case "setIncludeGraph": {
        store.setIncludeGraph(message.payload.includeGraph);
        const reparsedFileIds = await reparseAllOpenDocuments();
        clearDiagnosticsComputationCache();
        for (const fileId of reparsedFileIds) {
          clearDiagnosticsState(fileId);
        }
        bumpDiagnosticsProjectRevision();
        enqueueDiagnosticsRefresh(reparsedFileIds);
        respondOk(message.id, { ok: true });
        return;
      }
      case "setPreprocessSnapshotCacheDebugMode": {
        verifyPersistedPreciseSnapshotsEnabled = !!message.payload.verifyPersistedPreciseSnapshots;
        respondOk(message.id, { ok: true });
        return;
      }
      case "setExternalMacros": {
        const progressReporter = preciseBranchTrackingEnabled
          ? createHighlightAnalysisProgressReporter(message.payload.progressToken)
          : null;
        const changed = store.setExternalMacros(message.payload.enabledMacros);
        if (changed) {
          const openFileIds = await reparseAllOpenDocuments({ progressReporter });
          clearDiagnosticsComputationCache();
          for (const fileId of openFileIds) {
            clearDiagnosticsState(fileId);
          }
          bumpDiagnosticsProjectRevision();
          enqueueDiagnosticsRefresh(openFileIds);
        }
        flushHighlightAnalysisProgress(progressReporter);
        respondOk(message.id, { ok: true });
        return;
      }
      case "setHighlightAnalysisMode": {
        const nextEnabled = !!message.payload.preciseBranchTracking;
        const changed = preciseBranchTrackingEnabled !== nextEnabled;
        preciseBranchTrackingEnabled = nextEnabled;
        const progressReporter = preciseBranchTrackingEnabled
          ? createHighlightAnalysisProgressReporter(message.payload.progressToken)
          : null;
        if (changed) {
          const openFileIds = await reparseAllOpenDocuments({ progressReporter });
          clearDiagnosticsComputationCache();
          for (const fileId of openFileIds) {
            clearDiagnosticsState(fileId);
          }
          bumpDiagnosticsProjectRevision();
          enqueueDiagnosticsRefresh(openFileIds);
        }
        flushHighlightAnalysisProgress(progressReporter);
        respondOk(message.id, { ok: true });
        return;
      }
      case "openDocument": {
        const payload = message.payload;
        const previous = store.getDocument(payload.fileId);
        store.setDocument(await parseIncomingDocument(payload, previous));
        const reparsedDependentFileIds = await reparseOpenDocumentSet(store.getOpenDependentFileIds(payload.fileId));
        dirtyDiagnosticsFileIds.add(payload.fileId);
        recomputeDiagnosticsSnapshot(payload.fileId);
        publishDiagnostics(payload.fileId);
        for (const fileId of reparsedDependentFileIds) {
          clearDiagnosticsState(fileId);
        }
        enqueueDiagnosticsRefresh(reparsedDependentFileIds);
        respondOk(message.id, { ok: true });
        return;
      }
      case "updateDocument": {
        const payload = message.payload;
        const previous = store.getDocument(payload.fileId);
        store.setDocument(await parseIncomingDocument(payload, previous));
        const reparsedDependentFileIds = await reparseOpenDocumentSet(store.getOpenDependentFileIds(payload.fileId));
        dirtyDiagnosticsFileIds.add(payload.fileId);
        recomputeDiagnosticsSnapshot(payload.fileId);
        publishDiagnostics(payload.fileId);
        for (const fileId of reparsedDependentFileIds) {
          clearDiagnosticsState(fileId);
        }
        enqueueDiagnosticsRefresh(reparsedDependentFileIds);
        respondOk(message.id, { ok: true });
        return;
      }
      case "closeDocument": {
        const payload = message.payload;
        store.deleteDocument(payload.fileId);
        clearDiagnosticsState(payload.fileId);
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
        respondOk(message.id, getDiagnosticsSnapshot(payload.fileId));
        return;
      }
      case "getInactiveBranchRanges": {
        const payload = message.payload;
        respondOk(message.id, collectInactiveBranchRanges(payload.fileId));
        return;
      }
      case "getSemanticTokens": {
        const payload = message.payload;
        await handleInteractiveRequest(message, (control) => provideSemanticTokens(store, payload.fileId, control));
        return;
      }
      case "getMacroControlCatalog": {
        const payload = message.payload;
        respondOk(message.id, buildMacroControlCatalog(store, payload.fileId));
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
