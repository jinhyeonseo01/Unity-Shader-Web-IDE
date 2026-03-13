import type {
  LSApplyPrecisePreprocessSnapshotPayload,
  LSDocumentSnapshot,
  LSNotification,
  LSRequestMap,
} from "../ls/protocol";
import { traceRuntime } from "../runtime-trace";
import {
  createHighlightAnalysisProgressReporter,
  flushHighlightAnalysisProgress,
  toPreciseProgressReporter,
  type HighlightAnalysisProgressReporter,
} from "./highlight-analysis-progress";
import { IndexStore } from "./index-store";
import { parseDocument } from "./parse-document";
import { clearPreprocessEvaluationCaches } from "./preprocess/hlsl-preprocessor";
import { deserializePrecisePreprocessSnapshot } from "./preprocess/persisted-cache-serialization";
import { clearPersistedPrecisePreprocessSnapshots } from "./preprocess/persisted-cache-store";
import {
  hashPrecisePreprocessSource,
  resolvePrecisePreprocessState,
} from "./preprocess/precise-preprocess-runtime";
import type { DocumentIndex } from "./types";
import {
  normalizeWorkerDocumentSource,
  resolveWorkerDocumentLanguage,
  resolveWorkerIncludeGraph,
  shouldIgnoreIncomingDocument,
} from "./worker-document-shared";

type WorkerDocumentInput = LSRequestMap["openDocument"]["payload"];

export type UpsertDocumentResult = {
  fileId: string;
  ignored: boolean;
  reparsedDependentFileIds: string[];
};

export type RefreshDocumentAnalysisResult = {
  fileId: string;
  missing: boolean;
};

export type ApplyPreciseSnapshotResult = {
  fileId: string;
  applied: boolean;
};

export type DocumentStoreControllerDeps = {
  postMessage: (notification: LSNotification) => void;
};

export type DocumentStoreController = {
  setHighlightAnalysisMode: (enabled: boolean) => boolean;
  setPreprocessSnapshotCacheDebugMode: (options: {
    verifyPersistedPreciseSnapshots: boolean;
    disablePersistedPreciseSnapshots: boolean;
  }) => void;
  clearHighlightAnalysisCaches: (options?: { clearPersistedSnapshots?: boolean }) => Promise<void>;
  materializeDocumentSnapshot: (fileId: string, snapshot: LSDocumentSnapshot | null | undefined) => Promise<void>;
  reparseAllOpenDocuments: (options?: {
    progressReporter?: HighlightAnalysisProgressReporter | null;
    analysisMode?: "current" | "fast";
  }) => Promise<string[]>;
  upsertDocument: (input: WorkerDocumentInput) => Promise<UpsertDocumentResult>;
  closeDocument: (fileId: string) => void;
  applyPrecisePreprocessSnapshot: (payload: LSApplyPrecisePreprocessSnapshotPayload) => Promise<ApplyPreciseSnapshotResult>;
  refreshDocumentAnalysis: (fileId: string, progressToken?: string | null) => Promise<RefreshDocumentAnalysisResult>;
};

export function createDocumentStoreController(
  store: IndexStore,
  deps: DocumentStoreControllerDeps,
): DocumentStoreController {
  let preciseBranchTrackingEnabled = false;
  let verifyPersistedPreciseSnapshotsEnabled = false;
  let disablePersistedPreciseSnapshotsEnabled = false;
  const reachableSourceFingerprintCache = new Map<string, string>();

  async function parseIncomingDocument(
    input: {
      fileId: string;
      language: "hlsl" | "shaderlab";
      source: string;
      version: number;
      analysisMode?: "current" | "fast";
    },
    previous?: DocumentIndex | null,
    options?: {
      progressReporter?: HighlightAnalysisProgressReporter | null;
    },
  ): Promise<DocumentIndex> {
    const normalizedSource = normalizeWorkerDocumentSource(input.source);
    const includeGraph = resolveWorkerIncludeGraph(store);
    const usePrecisePreprocess = preciseBranchTrackingEnabled && input.analysisMode !== "fast";
    const preprocessOverride = usePrecisePreprocess
      ? await resolvePrecisePreprocessState({
          store,
          fileId: input.fileId,
          source: normalizedSource,
          includeGraph,
          progressReporter: toPreciseProgressReporter(deps.postMessage, options?.progressReporter || null),
          verifyPersistedPreciseSnapshotsEnabled,
          disablePersistedPreciseSnapshotsEnabled,
          reachableSourceFingerprintCache,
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

  async function materializeDocumentSnapshot(
    fileId: string,
    snapshot: LSDocumentSnapshot | null | undefined,
  ): Promise<void> {
    const startTime = performance.now();
    if (!snapshot) {
      return;
    }
    const previous = store.getDocument(fileId);
    if (shouldIgnoreIncomingDocument(previous?.version, snapshot.version)) {
      traceRuntime("ls-worker", "materialize-document-snapshot-skip", {
        fileId,
        version: snapshot.version,
        reason: "ignored-incoming-version",
        elapsedMs: Math.round((performance.now() - startTime) * 100) / 100,
      });
      return;
    }
    const normalizedSource = normalizeWorkerDocumentSource(snapshot.source);
    if (previous && previous.version === snapshot.version && previous.source === normalizedSource) {
      traceRuntime("ls-worker", "materialize-document-snapshot-skip", {
        fileId,
        version: snapshot.version,
        reason: "same-version-same-source",
        sourceLength: normalizedSource.length,
        elapsedMs: Math.round((performance.now() - startTime) * 100) / 100,
      });
      return;
    }
    const language = resolveWorkerDocumentLanguage({
      store,
      fileId,
      currentLanguage: previous?.language,
    });
    const parseStart = performance.now();
    const parsed = await parseIncomingDocument({
      fileId,
      language,
      source: normalizedSource,
      version: snapshot.version,
      analysisMode: "fast",
    }, previous, {
      progressReporter: null,
    });
    store.setDocument(parsed);
    store.clearAppliedAnalysisOverlay(fileId);
    traceRuntime("ls-worker", "materialize-document-snapshot", {
      fileId,
      version: snapshot.version,
      language,
      sourceLength: normalizedSource.length,
      parseElapsedMs: Math.round((performance.now() - parseStart) * 100) / 100,
      totalElapsedMs: Math.round((performance.now() - startTime) * 100) / 100,
    });
  }

  async function reparseOpenDocumentSet(
    fileIds: Iterable<string>,
    options?: {
      progressReporter?: HighlightAnalysisProgressReporter | null;
      analysisMode?: "current" | "fast";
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
      if (!doc) {
        continue;
      }
      store.setDocument(await parseIncomingDocument({
        fileId: doc.fileId,
        language: doc.language,
        source: doc.source,
        version: doc.version,
        analysisMode: options?.analysisMode,
      }, doc, options));
      reparsedFileIds.push(normalizedFileId);
    }
    return reparsedFileIds;
  }

  async function reparseAllOpenDocuments(options?: {
    progressReporter?: HighlightAnalysisProgressReporter | null;
    analysisMode?: "current" | "fast";
  }): Promise<string[]> {
    return reparseOpenDocumentSet(store.getOpenDocuments().map((doc) => doc.fileId), options);
  }

  function setHighlightAnalysisMode(enabled: boolean): boolean {
    const changed = preciseBranchTrackingEnabled !== enabled;
    preciseBranchTrackingEnabled = enabled;
    return changed;
  }

  function setPreprocessSnapshotCacheDebugMode(options: {
    verifyPersistedPreciseSnapshots: boolean;
    disablePersistedPreciseSnapshots: boolean;
  }): void {
    verifyPersistedPreciseSnapshotsEnabled = !!options.verifyPersistedPreciseSnapshots;
    disablePersistedPreciseSnapshotsEnabled = !!options.disablePersistedPreciseSnapshots;
  }

  async function clearHighlightAnalysisCaches(options?: { clearPersistedSnapshots?: boolean }): Promise<void> {
    clearPreprocessEvaluationCaches();
    reachableSourceFingerprintCache.clear();
    if (options?.clearPersistedSnapshots !== false) {
      await clearPersistedPrecisePreprocessSnapshots();
    }
  }

  async function upsertDocument(input: WorkerDocumentInput): Promise<UpsertDocumentResult> {
    const previous = store.getDocument(input.fileId);
    if (shouldIgnoreIncomingDocument(previous?.version, input.version)) {
      return {
        fileId: input.fileId,
        ignored: true,
        reparsedDependentFileIds: [],
      };
    }
    store.setDocument(await parseIncomingDocument(input, previous));
    store.clearAppliedAnalysisOverlay(input.fileId);
    const reparsedDependentFileIds = await reparseOpenDocumentSet(store.getOpenDependentFileIds(input.fileId), {
      analysisMode: "fast",
    });
    return {
      fileId: input.fileId,
      ignored: false,
      reparsedDependentFileIds,
    };
  }

  function closeDocument(fileId: string): void {
    store.deleteDocument(fileId);
    store.clearAppliedAnalysisOverlay(fileId);
  }

  async function applyPrecisePreprocessSnapshot(
    payload: LSApplyPrecisePreprocessSnapshotPayload,
  ): Promise<ApplyPreciseSnapshotResult> {
    const startedAt = performance.now();
    const previous = store.getDocument(payload.fileId);
    if (!previous || shouldIgnoreIncomingDocument(previous.version, payload.version)) {
      traceRuntime("ls-worker", "apply-precise-preprocess-snapshot", {
        fileId: payload.fileId,
        version: payload.version,
        applyMode: payload.applyMode || "full",
        applied: false,
        reason: "missing-or-ignored",
        totalElapsedMs: Math.round((performance.now() - startedAt) * 100) / 100,
      });
      return {
        fileId: payload.fileId,
        applied: false,
      };
    }
    if (previous.version !== payload.version || hashPrecisePreprocessSource(previous.source) !== payload.sourceHash) {
      traceRuntime("ls-worker", "apply-precise-preprocess-snapshot", {
        fileId: payload.fileId,
        version: payload.version,
        applyMode: payload.applyMode || "full",
        applied: false,
        reason: "version-or-source-mismatch",
        totalElapsedMs: Math.round((performance.now() - startedAt) * 100) / 100,
      });
      return {
        fileId: payload.fileId,
        applied: false,
      };
    }
    const deserializeStartedAt = performance.now();
    const preprocessOverride = deserializePrecisePreprocessSnapshot(payload.snapshot);
    const deserializeElapsedMs = Math.round((performance.now() - deserializeStartedAt) * 100) / 100;
    const parseStartedAt = performance.now();
    const next = parseDocument({
      fileId: previous.fileId,
      language: previous.language,
      source: previous.source,
      version: previous.version,
      includeGraph: resolveWorkerIncludeGraph(store),
      previousAst: previous.ast,
      externalDefines: store.getExternalMacros(),
      preprocessOverride,
    });
    const parseElapsedMs = Math.round((performance.now() - parseStartedAt) * 100) / 100;
    const storeStartedAt = performance.now();
    store.setDocument(next);
    const storeDocumentElapsedMs = Math.round((performance.now() - storeStartedAt) * 100) / 100;
    const overlayStoreStartedAt = performance.now();
    store.setAppliedAnalysisOverlay(payload.fileId, payload.analysisOverlay || null);
    const overlayStoreElapsedMs = Math.round((performance.now() - overlayStoreStartedAt) * 100) / 100;
    traceRuntime("ls-worker", "apply-precise-preprocess-snapshot", {
      fileId: payload.fileId,
      version: payload.version,
      applyMode: payload.applyMode || "full",
      applied: true,
      deserializeElapsedMs,
      parseElapsedMs,
      storeDocumentElapsedMs,
      overlayStoreElapsedMs,
      totalElapsedMs: Math.round((performance.now() - startedAt) * 100) / 100,
    });
    return {
      fileId: payload.fileId,
      applied: true,
    };
  }

  async function refreshDocumentAnalysis(
    fileId: string,
    progressToken?: string | null,
  ): Promise<RefreshDocumentAnalysisResult> {
    const doc = store.getDocument(fileId);
    if (!doc) {
      return {
        fileId,
        missing: true,
      };
    }
    const progressReporter = preciseBranchTrackingEnabled
      ? createHighlightAnalysisProgressReporter(progressToken)
      : null;
    store.setDocument(await parseIncomingDocument({
      fileId: doc.fileId,
      language: doc.language,
      source: doc.source,
      version: doc.version,
      analysisMode: "current",
    }, doc, { progressReporter }));
    flushHighlightAnalysisProgress(deps.postMessage, progressReporter);
    return {
      fileId,
      missing: false,
    };
  }

  return {
    setHighlightAnalysisMode,
    setPreprocessSnapshotCacheDebugMode,
    clearHighlightAnalysisCaches,
    materializeDocumentSnapshot,
    reparseAllOpenDocuments,
    upsertDocument,
    closeDocument,
    applyPrecisePreprocessSnapshot,
    refreshDocumentAnalysis,
  };
}
