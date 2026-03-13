import {
  safeSessionStorageGet,
  safeSessionStorageRemove,
  safeSessionStorageSet,
} from "./state/session-storage";
import { resolveDisableSymbolCacheEnabled } from "./bootstrap/settings-debug";
import {
  buildChunkCacheKey,
  type AnyChunkTask,
  SYMBOL_HYDRATION_CHECKPOINT_SCHEMA_VERSION,
  SYMBOL_HYDRATION_CHECKPOINT_STORAGE_KEY_PREFIX,
  type SymbolHydrationCheckpoint,
} from "./symbol-index-loader-shared";

function buildHydrationCheckpointStorageKey(versionDir: string): string {
  return `${SYMBOL_HYDRATION_CHECKPOINT_STORAGE_KEY_PREFIX}:${String(versionDir || "").trim()}`;
}

function normalizeStringList(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const value of values) {
    const normalized = String(value || "").trim();
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    out.push(normalized);
  }
  return out.sort((left, right) => left.localeCompare(right));
}

function areStringSetsEqual(left: string[], right: string[]): boolean {
  const normalizedLeft = normalizeStringList(left);
  const normalizedRight = normalizeStringList(right);
  if (normalizedLeft.length !== normalizedRight.length) return false;
  return normalizedLeft.every((value, index) => value === normalizedRight[index]);
}

export function readHydrationCheckpoint(versionDir: string): SymbolHydrationCheckpoint | null {
  if (resolveDisableSymbolCacheEnabled()) {
    return null;
  }
  const storageKey = buildHydrationCheckpointStorageKey(versionDir);
  const raw = safeSessionStorageGet(storageKey);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SymbolHydrationCheckpoint> | null;
    if (!parsed || parsed.schemaVersion !== SYMBOL_HYDRATION_CHECKPOINT_SCHEMA_VERSION) {
      safeSessionStorageRemove(storageKey);
      return null;
    }
    if (String(parsed.versionDir || "").trim() !== String(versionDir || "").trim()) {
      safeSessionStorageRemove(storageKey);
      return null;
    }
    const checkpoint: SymbolHydrationCheckpoint = {
      schemaVersion: SYMBOL_HYDRATION_CHECKPOINT_SCHEMA_VERSION,
      versionDir: String(parsed.versionDir || "").trim(),
      phase: parsed.phase === "aborted" ? "aborted" : "chunks",
      activeBuildVersions: normalizeStringList(parsed.activeBuildVersions),
      completedChunkKeys: normalizeStringList(parsed.completedChunkKeys),
      updatedAt: String(parsed.updatedAt || ""),
      failureReason: parsed.failureReason ? String(parsed.failureReason) : null,
    };
    if (checkpoint.activeBuildVersions.length === 0 && checkpoint.completedChunkKeys.length > 0) {
      safeSessionStorageRemove(storageKey);
      return null;
    }
    return checkpoint;
  } catch {
    safeSessionStorageRemove(storageKey);
    return null;
  }
}

export function writeHydrationCheckpoint(checkpoint: SymbolHydrationCheckpoint): void {
  if (resolveDisableSymbolCacheEnabled()) {
    return;
  }
  safeSessionStorageSet(
    buildHydrationCheckpointStorageKey(checkpoint.versionDir),
    JSON.stringify({
      ...checkpoint,
      activeBuildVersions: normalizeStringList(checkpoint.activeBuildVersions),
      completedChunkKeys: normalizeStringList(checkpoint.completedChunkKeys),
      updatedAt: checkpoint.updatedAt || new Date().toISOString(),
      failureReason: checkpoint.failureReason || null,
    }),
  );
}

export function clearHydrationCheckpoint(versionDir: string): void {
  safeSessionStorageRemove(buildHydrationCheckpointStorageKey(versionDir));
}

export function isHydrationCheckpointCompatible(
  checkpoint: SymbolHydrationCheckpoint | null,
  versionDir: string,
  activeBuildVersions: string[],
): checkpoint is SymbolHydrationCheckpoint {
  if (!checkpoint) return false;
  if (checkpoint.versionDir !== String(versionDir || "").trim()) return false;
  return areStringSetsEqual(checkpoint.activeBuildVersions, activeBuildVersions);
}

export function buildHydrationCheckpointChunkKey(task: AnyChunkTask): string {
  return buildChunkCacheKey(task.context.activeBuildVersion, task.chunk.path);
}
