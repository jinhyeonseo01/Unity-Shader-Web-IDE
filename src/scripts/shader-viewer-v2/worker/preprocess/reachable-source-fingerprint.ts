import type { DocumentIndex } from "../types";

export const MAX_REACHABLE_SOURCE_FINGERPRINT_CACHE_ENTRIES = 256;

export type ReachableSourceFingerprintResult = {
  fingerprint: string;
  complete: boolean;
  missingCount: number;
};

export type ReachableSourceFingerprintStoreContext = {
  getIncludeTargetsTransitive(fileId: string): Iterable<string>;
  getDocument(fileId: string): DocumentIndex | null;
  getIncludeGraphRevision(): number;
  getOpenDocumentContentRevision(): number;
  getCachedDocumentSource?(fileId: string): string | null;
  getCachedDocumentSourceRevision?(): number;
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
  store: ReachableSourceFingerprintStoreContext,
  fileId: string,
  source: string,
): ReachableSourceFingerprintResult {
  const reachable = new Set<string>([fileId, ...store.getIncludeTargetsTransitive(fileId)]);
  const parts: string[] = [];
  let complete = true;
  let missingCount = 0;
  for (const nextFileId of [...reachable].sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" }))) {
    if (nextFileId === fileId) {
      parts.push(`${nextFileId}:${hashString(source.replace(/\r\n/g, "\n"))}`);
      continue;
    }
    const doc = store.getDocument(nextFileId);
    const cachedSource = !doc ? store.getCachedDocumentSource?.(nextFileId) || null : null;
    if (!doc && !cachedSource) {
      complete = false;
      missingCount += 1;
      continue;
    }
    parts.push(`${nextFileId}:${doc ? doc.ast.sourceHash : hashString(String(cachedSource || "").replace(/\r\n/g, "\n"))}`);
  }
  return {
    fingerprint: parts.join("|"),
    complete,
    missingCount,
  };
}

export function computeReachableSourceFingerprint(
  store: ReachableSourceFingerprintStoreContext,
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
    store.getCachedDocumentSourceRevision?.() || 0,
  ].join("\u0000");
  const cached = cache.get(cacheKey);
  if (cached) {
    const [fingerprint = "", completeness = "0", missingCount = "0"] = cached.split("\u0001");
    return {
      fingerprint,
      complete: completeness === "1",
      missingCount: Math.max(0, Number.parseInt(missingCount, 10) || 0),
    };
  }
  const result = buildReachableSourceFingerprintResult(store, fileId, normalizedSource);
  setBoundedCacheEntry(
    cache,
    cacheKey,
    `${result.fingerprint}\u0001${result.complete ? "1" : "0"}\u0001${result.missingCount}`,
    MAX_REACHABLE_SOURCE_FINGERPRINT_CACHE_ENTRIES,
  );
  return result;
}
