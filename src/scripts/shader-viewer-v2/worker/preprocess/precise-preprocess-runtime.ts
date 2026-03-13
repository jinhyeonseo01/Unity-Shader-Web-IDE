import {
  preprocessHlslSourceCompositeWithMetadata,
  type CompositePreprocessDemandMetadata,
} from "./hlsl-preprocessor";
import {
  buildExternalMacroFingerprint,
  createPersistedPrecisePreprocessEntryMetadata,
  isPersistedPrecisePreprocessEligible,
  PRECISE_PREPROCESS_SNAPSHOT_SCHEMA_VERSION,
  shouldDebugVerifyPersistedPreciseSnapshot,
} from "./persisted-cache-policy";
import {
  deserializePrecisePreprocessSnapshot,
  hashPersistedPrecisePreprocessSnapshot,
  serializePrecisePreprocessSnapshot,
} from "./persisted-cache-serialization";
import {
  readPersistedPrecisePreprocessSnapshot,
  removePersistedPrecisePreprocessSnapshot,
  touchPersistedPrecisePreprocessSnapshot,
  writePersistedPrecisePreprocessSnapshot,
} from "./persisted-cache-store";
import {
  computeReachableSourceFingerprint,
  MAX_REACHABLE_SOURCE_FINGERPRINT_CACHE_ENTRIES,
  type ReachableSourceFingerprintResult,
  type ReachableSourceFingerprintStoreContext,
} from "./reachable-source-fingerprint";
import type { LSHighlightAnalysisProgressStageId } from "../../ls/protocol";
import type { PreprocessState } from "../types";
import { normalizeMacroTokenList } from "../../highlight-macro-controls";

export { computeReachableSourceFingerprint, MAX_REACHABLE_SOURCE_FINGERPRINT_CACHE_ENTRIES };
export type { ReachableSourceFingerprintResult };

export type PrecisePreprocessStoreContext = ReachableSourceFingerprintStoreContext & {
  getExternalMacros(): string[];
};

export type PrecisePreprocessProgressReporter = {
  resetCompositeVisitTracking(): void;
  setStage(stageId: LSHighlightAnalysisProgressStageId): void;
  trackCompositeVisit(recursiveVisitCount: number): void;
};

export type ResolvedPrecisePreprocessState = {
  state: PreprocessState;
  reachableSource: ReachableSourceFingerprintResult;
  requiredSource: CompositePreprocessDemandMetadata;
};

function hashString(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return `h${(hash >>> 0).toString(16)}`;
}

function resolveFreshPrecisePreprocessState(params: {
  store: PrecisePreprocessStoreContext;
  fileId: string;
  source: string;
  includeGraph: Array<{
    sourceFileId?: string;
    fileId?: string;
    literal?: string;
    target: string;
    kind: "include" | "include_with_pragmas";
    range: { start: { line: number; col: number }; end: { line: number; col: number } };
  }>;
  reachableSourceFingerprint: string;
  progressReporter?: PrecisePreprocessProgressReporter | null;
  extraMacros?: Iterable<string> | null;
}): {
  state: PreprocessState;
  demand: CompositePreprocessDemandMetadata;
} {
  params.progressReporter?.resetCompositeVisitTracking();
  params.progressReporter?.setStage("compute-composite");
  const externalDefines = normalizeMacroTokenList([
    ...params.store.getExternalMacros(),
    ...(params.extraMacros || []),
  ]);
  return preprocessHlslSourceCompositeWithMetadata({
    fileId: params.fileId,
    source: params.source,
    includeGraph: params.includeGraph,
    externalDefines,
    resolveIncludeSource: (nextFileId) => {
      if (nextFileId === params.fileId) return params.source;
      const openDocumentSource = params.store.getDocument(nextFileId)?.source || null;
      if (openDocumentSource) {
        return openDocumentSource;
      }
      return params.store.getCachedDocumentSource?.(nextFileId) || null;
    },
    reachableSourceFingerprint: params.reachableSourceFingerprint,
    onCompositeVisit: (recursiveVisitCount) => {
      params.progressReporter?.trackCompositeVisit(recursiveVisitCount);
    },
  });
}

export async function resolvePrecisePreprocessStateWithMetadata(params: {
  store: PrecisePreprocessStoreContext;
  fileId: string;
  source: string;
  includeGraph: Array<{
    sourceFileId?: string;
    fileId?: string;
    literal?: string;
    target: string;
    kind: "include" | "include_with_pragmas";
    range: { start: { line: number; col: number }; end: { line: number; col: number } };
  }>;
  progressReporter?: PrecisePreprocessProgressReporter | null;
  verifyPersistedPreciseSnapshotsEnabled?: boolean;
  disablePersistedPreciseSnapshotsEnabled?: boolean;
  reachableSourceFingerprintCache: Map<string, string>;
  extraMacros?: Iterable<string> | null;
}): Promise<ResolvedPrecisePreprocessState> {
  params.progressReporter?.setStage("scan-reachable-source");
  const reachableSource = computeReachableSourceFingerprint(
    params.store,
    params.fileId,
    params.source,
    params.reachableSourceFingerprintCache,
  );
  const externalMacros = normalizeMacroTokenList([
    ...params.store.getExternalMacros(),
    ...(params.extraMacros || []),
  ]);
  const externalMacroFingerprint = buildExternalMacroFingerprint(externalMacros);
  const cacheMetadata = createPersistedPrecisePreprocessEntryMetadata({
    fileId: params.fileId,
    sourceHash: hashString(params.source),
    reachableSourceFingerprint: reachableSource.fingerprint,
    externalMacroFingerprint,
    precisionMode: "precise",
    snapshotSchemaVersion: PRECISE_PREPROCESS_SNAPSHOT_SCHEMA_VERSION,
  });
  const eligible =
    reachableSource.complete
    && isPersistedPrecisePreprocessEligible(params.fileId)
    && !params.disablePersistedPreciseSnapshotsEnabled;
  if (eligible) {
    params.progressReporter?.setStage("read-persisted-cache");
    const cachedEntry = await readPersistedPrecisePreprocessSnapshot(cacheMetadata.cacheKey);
    if (cachedEntry) {
      try {
        params.progressReporter?.setStage("reuse-persisted-cache");
        const cachedState = deserializePrecisePreprocessSnapshot(cachedEntry.snapshot);
        void touchPersistedPrecisePreprocessSnapshot(cachedEntry);
        if (shouldDebugVerifyPersistedPreciseSnapshot(!!params.verifyPersistedPreciseSnapshotsEnabled, cacheMetadata.cacheKey)) {
          params.progressReporter?.setStage("verify-persisted-cache");
          const freshResult = resolveFreshPrecisePreprocessState({
            ...params,
            reachableSourceFingerprint: reachableSource.fingerprint,
            extraMacros: externalMacros,
          });
          const cachedHash = hashPersistedPrecisePreprocessSnapshot(cachedEntry.snapshot);
          const freshHash = hashPersistedPrecisePreprocessSnapshot(freshResult.state);
          if (cachedHash !== freshHash) {
            console.warn("[shader-viewer-v2] persisted preprocess snapshot mismatch; evicting cache entry", {
              fileId: params.fileId,
            });
            void removePersistedPrecisePreprocessSnapshot(cacheMetadata.cacheKey);
            void writePersistedPrecisePreprocessSnapshot({
              ...cacheMetadata,
              snapshot: serializePrecisePreprocessSnapshot(freshResult.state),
            });
          }
          return {
            state: freshResult.state,
            reachableSource,
            requiredSource: freshResult.demand,
          };
        }
        return {
          state: cachedState,
          reachableSource,
          requiredSource: {
            requiredSourceComplete: eligible,
            requiredSourceMissingCount: 0,
            requiredSourceFileIds: [],
            missingRequiredSourceFileIds: [],
          },
        };
      } catch (error) {
        console.warn("[shader-viewer-v2] persisted preprocess snapshot was invalid; recomputing", {
          fileId: params.fileId,
          error,
        });
        void removePersistedPrecisePreprocessSnapshot(cacheMetadata.cacheKey);
      }
    }
  }

  const freshResult = resolveFreshPrecisePreprocessState({
    ...params,
    reachableSourceFingerprint: reachableSource.fingerprint,
    extraMacros: externalMacros,
  });
  if (eligible) {
    params.progressReporter?.setStage("write-persisted-cache");
    void writePersistedPrecisePreprocessSnapshot({
      ...cacheMetadata,
      snapshot: serializePrecisePreprocessSnapshot(freshResult.state),
    });
  }
  return {
    state: freshResult.state,
    reachableSource,
    requiredSource: freshResult.demand,
  };
}

export async function resolvePrecisePreprocessState(params: {
  store: PrecisePreprocessStoreContext;
  fileId: string;
  source: string;
  includeGraph: Array<{
    sourceFileId?: string;
    fileId?: string;
    literal?: string;
    target: string;
    kind: "include" | "include_with_pragmas";
    range: { start: { line: number; col: number }; end: { line: number; col: number } };
  }>;
  progressReporter?: PrecisePreprocessProgressReporter | null;
  verifyPersistedPreciseSnapshotsEnabled?: boolean;
  disablePersistedPreciseSnapshotsEnabled?: boolean;
  reachableSourceFingerprintCache: Map<string, string>;
  extraMacros?: Iterable<string> | null;
}): Promise<PreprocessState> {
  return (await resolvePrecisePreprocessStateWithMetadata(params)).state;
}

export function hashPrecisePreprocessSource(source: string): string {
  return hashString(String(source || "").replace(/\r\n/g, "\n"));
}
