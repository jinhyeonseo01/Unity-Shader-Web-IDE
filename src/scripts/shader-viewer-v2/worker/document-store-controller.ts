import type {
  LSDocumentSnapshot,
  LSNotification,
  LSPrecisePreprocessSnapshotPayload,
  LSRequestMap,
} from "../ls/protocol";
import { IndexStore } from "./index-store";
import { parseDocument } from "./parse-document";
import { clearPreprocessEvaluationCaches } from "./preprocess/hlsl-preprocessor";
import { deserializePrecisePreprocessSnapshot } from "./preprocess/persisted-cache-serialization";
import { clearPersistedPrecisePreprocessSnapshots } from "./preprocess/persisted-cache-store";
import {
  hashPrecisePreprocessSource,
  resolvePrecisePreprocessState,
  type PrecisePreprocessProgressReporter,
} from "./preprocess/precise-preprocess-runtime";
import type { DocumentIndex } from "./types";

type HighlightAnalysisProgressReporter = {
  progressToken: string;
  recursiveVisitCount: number;
  lastCompositeVisitCount: number;
  lastSentAt: number;
};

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
  setPreprocessSnapshotCacheDebugMode: (enabled: boolean) => void;
  clearHighlightAnalysisCaches: () => Promise<void>;
  materializeDocumentSnapshot: (fileId: string, snapshot: LSDocumentSnapshot | null | undefined) => Promise<void>;
  reparseAllOpenDocuments: (options?: {
    progressReporter?: HighlightAnalysisProgressReporter | null;
    analysisMode?: "current" | "fast";
  }) => Promise<string[]>;
  upsertDocument: (input: WorkerDocumentInput) => Promise<UpsertDocumentResult>;
  closeDocument: (fileId: string) => void;
  applyPrecisePreprocessSnapshot: (payload: LSPrecisePreprocessSnapshotPayload) => Promise<ApplyPreciseSnapshotResult>;
  refreshDocumentAnalysis: (fileId: string, progressToken?: string | null) => Promise<RefreshDocumentAnalysisResult>;
};

export function createDocumentStoreController(
  store: IndexStore,
  deps: DocumentStoreControllerDeps,
): DocumentStoreController {
  let preciseBranchTrackingEnabled = false;
  let verifyPersistedPreciseSnapshotsEnabled = false;
  const reachableSourceFingerprintCache = new Map<string, string>();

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
    deps.postMessage({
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
    if (!store.hasConfig()) {
      return [];
    }
    return store.getConfig().includeGraph;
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
    const normalizedSource = input.source.replace(/\r\n/g, "\n");
    const includeGraph = resolveIncludeGraph();
    const usePrecisePreprocess = preciseBranchTrackingEnabled && input.analysisMode !== "fast";
    const preprocessOverride = usePrecisePreprocess
      ? await resolvePrecisePreprocessState({
          store,
          fileId: input.fileId,
          source: normalizedSource,
          includeGraph,
          progressReporter: toPreciseProgressReporter(options?.progressReporter || null),
          verifyPersistedPreciseSnapshotsEnabled,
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

  function shouldIgnoreIncomingDocument(previous: DocumentIndex | null | undefined, version: number): boolean {
    if (!previous) {
      return false;
    }
    return version < previous.version;
  }

  async function materializeDocumentSnapshot(
    fileId: string,
    snapshot: LSDocumentSnapshot | null | undefined,
  ): Promise<void> {
    if (!snapshot) {
      return;
    }
    const previous = store.getDocument(fileId);
    if (shouldIgnoreIncomingDocument(previous, snapshot.version)) {
      return;
    }
    const language = previous?.language
      || store.getConfig().files.find((entry) => entry.fileId === fileId)?.language
      || "hlsl";
    const parsed = await parseIncomingDocument({
      fileId,
      language,
      source: snapshot.source,
      version: snapshot.version,
      analysisMode: "fast",
    }, previous, {
      progressReporter: null,
    });
    store.setDocument(parsed);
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

  function setPreprocessSnapshotCacheDebugMode(enabled: boolean): void {
    verifyPersistedPreciseSnapshotsEnabled = enabled;
  }

  async function clearHighlightAnalysisCaches(): Promise<void> {
    clearPreprocessEvaluationCaches();
    reachableSourceFingerprintCache.clear();
    await clearPersistedPrecisePreprocessSnapshots();
  }

  async function upsertDocument(input: WorkerDocumentInput): Promise<UpsertDocumentResult> {
    const previous = store.getDocument(input.fileId);
    if (shouldIgnoreIncomingDocument(previous, input.version)) {
      return {
        fileId: input.fileId,
        ignored: true,
        reparsedDependentFileIds: [],
      };
    }
    store.setDocument(await parseIncomingDocument(input, previous));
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
  }

  async function applyPrecisePreprocessSnapshot(
    payload: LSPrecisePreprocessSnapshotPayload,
  ): Promise<ApplyPreciseSnapshotResult> {
    const previous = store.getDocument(payload.fileId);
    if (!previous || shouldIgnoreIncomingDocument(previous, payload.version)) {
      return {
        fileId: payload.fileId,
        applied: false,
      };
    }
    if (previous.version !== payload.version || hashPrecisePreprocessSource(previous.source) !== payload.sourceHash) {
      return {
        fileId: payload.fileId,
        applied: false,
      };
    }
    const preprocessOverride = deserializePrecisePreprocessSnapshot(payload.snapshot);
    const next = parseDocument({
      fileId: previous.fileId,
      language: previous.language,
      source: previous.source,
      version: previous.version,
      includeGraph: resolveIncludeGraph(),
      previousAst: previous.ast,
      externalDefines: store.getExternalMacros(),
      preprocessOverride,
    });
    store.setDocument(next);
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
    flushHighlightAnalysisProgress(progressReporter);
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
