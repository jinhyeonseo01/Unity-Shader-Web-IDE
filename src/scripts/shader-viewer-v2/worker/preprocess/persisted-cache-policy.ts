import { normalizeMacroTokenList } from "../../highlight-macro-controls";

export const PRECISE_PREPROCESS_SNAPSHOT_SCHEMA_VERSION = 1;
export const PRECISE_PREPROCESS_CACHE_DB_NAME = "shader-viewer-v2-preprocess-cache";
export const PRECISE_PREPROCESS_CACHE_DB_VERSION = 1;
export const PRECISE_PREPROCESS_CACHE_STORE_NAME = `precise-preprocess-v${PRECISE_PREPROCESS_SNAPSHOT_SCHEMA_VERSION}`;
export const PRECISE_PREPROCESS_CACHE_MAX_ENTRIES = 256;
export const PRECISE_PREPROCESS_CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 14;
export const PRECISE_PREPROCESS_CACHE_PRUNE_INTERVAL_MS = 1000 * 60;
export const PRECISE_PREPROCESS_DEBUG_VERIFY_SAMPLE_MOD = 12;

export type PrecisePreprocessCacheKeyParts = {
  fileId: string;
  sourceHash: string;
  reachableSourceFingerprint: string;
  externalMacroFingerprint: string;
  precisionMode: "precise";
  snapshotSchemaVersion: number;
};

export type PersistedPrecisePreprocessCacheEntryMetadata = PrecisePreprocessCacheKeyParts & {
  cacheKey: string;
  createdAt: number;
  lastAccessedAt: number;
};

function hashString(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return `h${(hash >>> 0).toString(16)}`;
}

export function isPersistedPrecisePreprocessEligible(fileId: string): boolean {
  const normalizedFileId = String(fileId || "").trim();
  return normalizedFileId.length > 0 && !normalizedFileId.startsWith("virtual:");
}

export function buildExternalMacroFingerprint(values: Iterable<string> | null | undefined): string {
  return normalizeMacroTokenList(values).join("\u001f");
}

export function buildPrecisePreprocessCacheKey(parts: PrecisePreprocessCacheKeyParts): string {
  return [
    `schema:${parts.snapshotSchemaVersion}`,
    `mode:${parts.precisionMode}`,
    `file:${parts.fileId}`,
    `source:${parts.sourceHash}`,
    `reachable:${parts.reachableSourceFingerprint}`,
    `macros:${parts.externalMacroFingerprint}`,
  ].join("\u0000");
}

export function createPersistedPrecisePreprocessEntryMetadata(
  parts: PrecisePreprocessCacheKeyParts,
  now = Date.now(),
): PersistedPrecisePreprocessCacheEntryMetadata {
  return {
    ...parts,
    cacheKey: buildPrecisePreprocessCacheKey(parts),
    createdAt: now,
    lastAccessedAt: now,
  };
}

export function shouldDebugVerifyPersistedPreciseSnapshot(enabled: boolean, cacheKey: string): boolean {
  if (!enabled) {
    return false;
  }
  const hash = hashString(cacheKey);
  const numericHash = Number.parseInt(hash.slice(1), 16);
  if (!Number.isFinite(numericHash)) {
    return false;
  }
  return numericHash % PRECISE_PREPROCESS_DEBUG_VERIFY_SAMPLE_MOD === 0;
}
