import { preprocessHlslSourceComposite } from "./hlsl-preprocessor";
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
import type { DocumentIndex, PreprocessState } from "../types";

export const MAX_REACHABLE_SOURCE_FINGERPRINT_CACHE_ENTRIES = 256;

export type ReachableSourceFingerprintResult = {
  fingerprint: string;
  complete: boolean;
};

export type PrecisePreprocessStoreContext = {
  getIncludeTargetsTransitive(fileId: string): Iterable<string>;
  getDocument(fileId: string): DocumentIndex | null;
  getExternalMacros(): string[];
  getIncludeGraphRevision(): number;
  getOpenDocumentContentRevision(): number;
};

export type PrecisePreprocessProgressReporter = {
  resetCompositeVisitTracking(): void;
  trackCompositeVisit(recursiveVisitCount: number): void;
};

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

function buildReachableSourceFingerprintResult(
  store: PrecisePreprocessStoreContext,
  fileId: string,
  source: string,
): ReachableSourceFingerprintResult {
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

export function computeReachableSourceFingerprint(
  store: PrecisePreprocessStoreContext,
  fileId: string,
  source: string,
  cache: Map<string, string>,
): ReachableSourceFingerprintResult {
  const normalizedSource = source.replace(/\r\n/g, "\n");
  const cacheKey = [
    fileId,
    hashString(normalizedSource),
    store.getIncludeGraphRevision(),
    store.getOpenDocumentContentRevision(),
  ].join("\u0000");
  const cached = cache.get(cacheKey);
  if (cached) {
    const [fingerprint = "", completeness = "0"] = cached.split("\u0001");
    return {
      fingerprint,
      complete: completeness === "1",
    };
  }
  const result = buildReachableSourceFingerprintResult(store, fileId, normalizedSource);
  setBoundedCacheEntry(
    cache,
    cacheKey,
    `${result.fingerprint}\u0001${result.complete ? "1" : "0"}`,
    MAX_REACHABLE_SOURCE_FINGERPRINT_CACHE_ENTRIES,
  );
  return result;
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
}): PreprocessState {
  params.progressReporter?.resetCompositeVisitTracking();
  return preprocessHlslSourceComposite({
    fileId: params.fileId,
    source: params.source,
    includeGraph: params.includeGraph,
    externalDefines: params.store.getExternalMacros(),
    resolveIncludeSource: (nextFileId) => {
      if (nextFileId === params.fileId) return params.source;
      return params.store.getDocument(nextFileId)?.source || null;
    },
    reachableSourceFingerprint: params.reachableSourceFingerprint,
    onCompositeVisit: (recursiveVisitCount) => {
      params.progressReporter?.trackCompositeVisit(recursiveVisitCount);
    },
  });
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
  reachableSourceFingerprintCache: Map<string, string>;
}): Promise<PreprocessState> {
  const reachableSource = computeReachableSourceFingerprint(
    params.store,
    params.fileId,
    params.source,
    params.reachableSourceFingerprintCache,
  );
  const externalMacroFingerprint = buildExternalMacroFingerprint(params.store.getExternalMacros());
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
        if (shouldDebugVerifyPersistedPreciseSnapshot(!!params.verifyPersistedPreciseSnapshotsEnabled, cacheMetadata.cacheKey)) {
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

export function hashPrecisePreprocessSource(source: string): string {
  return hashString(String(source || "").replace(/\r\n/g, "\n"));
}
