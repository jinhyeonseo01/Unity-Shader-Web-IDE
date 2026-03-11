import type {
  ViewerV2Binding,
  ViewerV2BindingTableChunk,
  ViewerV2BindingTableIndex,
  ViewerV2ChunkEntry,
  ViewerV2DomainChunk,
  ViewerV2DomainIndex,
  ViewerV2DomainKind,
  ViewerV2Manifest,
  ViewerV2Reference,
  ViewerV2Symbol,
  ViewerV2TypeRef,
  ViewerV2TypeTableChunk,
  ViewerV2TypeTableIndex,
} from "./types";
import { fetchJsonWithRetry, isRetryableHttpStatusDefault } from "../shared/http/fetch-json";
import {
  safeSessionStorageGet,
  safeSessionStorageRemove,
  safeSessionStorageSet,
} from "./state/session-storage";

type CachedJsonEntry<T> = {
  data: T;
  cachedAt: number;
};

type IndexContext<TIndex extends { chunks: ViewerV2ChunkEntry[]; buildVersion?: string; versionDir?: string }> = {
  indexPath: string;
  index: TIndex;
  networkIndex: TIndex | null;
  cachedIndex: CachedJsonEntry<TIndex> | null;
  cache: Cache | null;
  activeBuildVersion: string;
  shouldRefreshChunks: boolean;
};

type ChunkTask<TIndex extends { chunks: ViewerV2ChunkEntry[]; buildVersion?: string; versionDir?: string }> = {
  key: string;
  context: IndexContext<TIndex>;
  chunk: ViewerV2ChunkEntry;
  group: "domain" | "type" | "binding";
  domain?: ViewerV2DomainKind;
};

type DomainChunkTask = ChunkTask<ViewerV2DomainIndex> & {
  group: "domain";
  domain: ViewerV2DomainKind;
};

type TypeChunkTask = ChunkTask<ViewerV2TypeTableIndex> & {
  group: "type";
};

type BindingChunkTask = ChunkTask<ViewerV2BindingTableIndex> & {
  group: "binding";
};

type AnyChunkTask = DomainChunkTask | TypeChunkTask | BindingChunkTask;

type LoadedChunkResult =
  | { task: DomainChunkTask; chunk: ViewerV2DomainChunk }
  | { task: TypeChunkTask; chunk: ViewerV2TypeTableChunk }
  | { task: BindingChunkTask; chunk: ViewerV2BindingTableChunk };

export type ViewerV2SymbolLoadProgress = {
  phase: "index" | "chunks";
  loadedChunks: number;
  totalChunks: number;
  loadedBytes: number;
  totalBytes: number;
  message: string;
};

export type ViewerV2LoadedProjectSymbols = {
  domains: Record<ViewerV2DomainKind, { symbols: ViewerV2Symbol[]; references: ViewerV2Reference[] }>;
  types: ViewerV2TypeRef[];
  bindings: ViewerV2Binding[];
  symbolCount: number;
  referenceCount: number;
  typeCount: number;
  bindingCount: number;
  chunkCount: number;
  source: "schema-4.0";
};

export type ViewerV2SymbolLoadMessages = {
  indexMetadata: (loaded: number, total: number) => string;
  chunkPayloads: () => string;
  chunks: (loaded: number, total: number) => string;
};

const SYMBOL_TABLE_CACHE_NAME = "shader-viewer.symbol-table.v2";
const SYMBOL_TABLE_CACHE_TTL_MS = 60 * 60 * 1000;
const INDEX_CACHE_KEY_PREFIX = "https://shader-viewer.local/v2/schema4/index/";
const CHUNK_CACHE_KEY_PREFIX = "https://shader-viewer.local/v2/schema4/chunk/";
const SYMBOL_HYDRATION_CHECKPOINT_STORAGE_KEY_PREFIX = "shader-viewer-v2.symbol-hydration.v1";
const SYMBOL_HYDRATION_CHECKPOINT_SCHEMA_VERSION = "1";
const DEFAULT_CHUNK_FETCH_CONCURRENCY = 6;
const DEFAULT_NETWORK_RETRY_COUNT = 2;
const NETWORK_RETRY_BASE_DELAY_MS = 180;

type SymbolHydrationCheckpointPhase = "chunks" | "aborted";

type SymbolHydrationCheckpoint = {
  schemaVersion: typeof SYMBOL_HYDRATION_CHECKPOINT_SCHEMA_VERSION;
  versionDir: string;
  phase: SymbolHydrationCheckpointPhase;
  activeBuildVersions: string[];
  completedChunkKeys: string[];
  updatedAt: string;
  failureReason?: string | null;
};

function canUseCacheApi(): boolean {
  return typeof window !== "undefined" && typeof window.caches !== "undefined";
}

function encodeCacheSegment(value: string): string {
  return encodeURIComponent(String(value || ""));
}

function buildIndexCacheKey(indexPath: string): string {
  return `${INDEX_CACHE_KEY_PREFIX}${encodeCacheSegment(indexPath)}`;
}

function buildChunkCacheKey(buildVersion: string, chunkPath: string): string {
  return `${CHUNK_CACHE_KEY_PREFIX}${encodeCacheSegment(buildVersion)}/${encodeCacheSegment(chunkPath)}`;
}

function buildChunkCachePrefix(buildVersion: string): string {
  return `${CHUNK_CACHE_KEY_PREFIX}${encodeCacheSegment(buildVersion)}/`;
}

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

function readHydrationCheckpoint(versionDir: string): SymbolHydrationCheckpoint | null {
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

function writeHydrationCheckpoint(checkpoint: SymbolHydrationCheckpoint): void {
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

function clearHydrationCheckpoint(versionDir: string): void {
  safeSessionStorageRemove(buildHydrationCheckpointStorageKey(versionDir));
}

function areStringSetsEqual(left: string[], right: string[]): boolean {
  const normalizedLeft = normalizeStringList(left);
  const normalizedRight = normalizeStringList(right);
  if (normalizedLeft.length !== normalizedRight.length) return false;
  return normalizedLeft.every((value, index) => value === normalizedRight[index]);
}

function isHydrationCheckpointCompatible(
  checkpoint: SymbolHydrationCheckpoint | null,
  versionDir: string,
  activeBuildVersions: string[],
): checkpoint is SymbolHydrationCheckpoint {
  if (!checkpoint) return false;
  if (checkpoint.versionDir !== String(versionDir || "").trim()) return false;
  return areStringSetsEqual(checkpoint.activeBuildVersions, activeBuildVersions);
}

function buildHydrationCheckpointChunkKey(task: AnyChunkTask): string {
  return buildChunkCacheKey(task.context.activeBuildVersion, task.chunk.path);
}

function normalizeProgress(input: Partial<ViewerV2SymbolLoadProgress>): ViewerV2SymbolLoadProgress {
  return {
    phase: input.phase || "chunks",
    loadedChunks: Math.max(0, Number(input.loadedChunks || 0)),
    totalChunks: Math.max(0, Number(input.totalChunks || 0)),
    loadedBytes: Math.max(0, Number(input.loadedBytes || 0)),
    totalBytes: Math.max(0, Number(input.totalBytes || 0)),
    message: String(input.message || ""),
  };
}

function emitProgress(
  onProgress: ((progress: ViewerV2SymbolLoadProgress) => void) | undefined,
  progress: Partial<ViewerV2SymbolLoadProgress>,
): void {
  if (!onProgress) return;
  onProgress(normalizeProgress(progress));
}

function isCacheExpired(cachedAt: number): boolean {
  if (!Number.isFinite(cachedAt) || cachedAt <= 0) return true;
  return Date.now() - cachedAt > SYMBOL_TABLE_CACHE_TTL_MS;
}

function isChunkEntryValid(entry: ViewerV2ChunkEntry | null | undefined): entry is ViewerV2ChunkEntry {
  return !!entry
    && typeof entry.chunkKey === "string"
    && entry.chunkKey.trim().length > 0
    && typeof entry.path === "string"
    && entry.path.trim().length > 0
    && Number.isFinite(Number(entry.entryCount || 0))
    && Number(entry.entryCount || 0) >= 0;
}

function isIndexPayloadValid<TIndex extends { chunks: ViewerV2ChunkEntry[]; versionDir?: string }>(
  value: TIndex | null | undefined,
): value is TIndex {
  return !!value
    && typeof value === "object"
    && typeof value.versionDir === "string"
    && Array.isArray(value.chunks)
    && value.chunks.length > 0
    && value.chunks.every((chunk) => isChunkEntryValid(chunk));
}

function resolveBuildVersion(
  index: { buildVersion?: string; versionDir?: string } | null | undefined,
  fallbackVersionDir: string,
  manifestBuildVersion?: string | null,
): string {
  const explicit = typeof index?.buildVersion === "string" ? index.buildVersion.trim() : "";
  if (explicit) return explicit;
  const fromIndex = typeof index?.versionDir === "string" ? index.versionDir.trim() : "";
  if (fromIndex) return fromIndex;
  const fromManifest = typeof manifestBuildVersion === "string" ? manifestBuildVersion.trim() : "";
  if (fromManifest) return fromManifest;
  return String(fallbackVersionDir || "").trim();
}

async function fetchJson<T>(requestPath: string, init?: RequestInit, retryCount = 0): Promise<T> {
  return fetchJsonWithRetry<T>(requestPath, {
    init,
    cache: "no-store",
    retryCount,
    retryBaseDelayMs: NETWORK_RETRY_BASE_DELAY_MS,
    isRetryableStatus: isRetryableHttpStatusDefault,
  });
}

async function openCache(): Promise<Cache | null> {
  if (!canUseCacheApi()) return null;
  try {
    return await caches.open(SYMBOL_TABLE_CACHE_NAME);
  } catch {
    return null;
  }
}

async function deleteCacheEntry(cache: Cache, key: string): Promise<void> {
  try {
    await cache.delete(key);
  } catch {
    // Ignore cache deletion failures; later network reads can still recover.
  }
}

async function readCachedJson<T>(
  cache: Cache,
  key: string,
  validate?: (value: T) => boolean,
): Promise<CachedJsonEntry<T> | null> {
  const response = await cache.match(key);
  if (!response) return null;
  const cachedAtRaw = response.headers.get("x-svv2-cached-at");
  const cachedAt = cachedAtRaw ? Number(cachedAtRaw) : Number.NaN;
  if (!Number.isFinite(cachedAt)) {
    await deleteCacheEntry(cache, key);
    return null;
  }
  try {
    const data = (await response.json()) as T;
    if (validate && !validate(data)) {
      await deleteCacheEntry(cache, key);
      return null;
    }
    return { data, cachedAt };
  } catch {
    await deleteCacheEntry(cache, key);
    return null;
  }
}

async function writeCachedJson(cache: Cache, key: string, payload: unknown): Promise<void> {
  const response = new Response(JSON.stringify(payload), {
    headers: {
      "content-type": "application/json",
      "x-svv2-cached-at": String(Date.now()),
    },
  });
  await cache.put(key, response);
}

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  task: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  if (items.length === 0) return [];
  const limit = Math.max(1, Math.min(concurrency, items.length));
  const results: R[] = new Array(items.length);
  let nextIndex = 0;

  const runWorker = async (): Promise<void> => {
    while (nextIndex < items.length) {
      const index = nextIndex;
      nextIndex += 1;
      results[index] = await task(items[index], index);
    }
  };

  await Promise.all(Array.from({ length: limit }, () => runWorker()));
  return results;
}

async function loadIndexContext<TIndex extends { chunks: ViewerV2ChunkEntry[]; buildVersion?: string; versionDir?: string }>(
  manifest: ViewerV2Manifest,
  indexPath: string,
  cache: Cache | null,
): Promise<IndexContext<TIndex>> {
  const cacheKey = buildIndexCacheKey(indexPath);
  const cachedIndex = cache ? await readCachedJson<TIndex>(cache, cacheKey, isIndexPayloadValid) : null;

  let networkIndex: TIndex | null = null;
  try {
    const fetched = await fetchJson<TIndex>(indexPath, { cache: "no-store" }, DEFAULT_NETWORK_RETRY_COUNT);
    if (!isIndexPayloadValid(fetched)) {
      throw new Error(`invalid index payload (${indexPath})`);
    }
    networkIndex = fetched;
  } catch (error) {
    if (!cachedIndex?.data) {
      throw error;
    }
  }

  const index = networkIndex || cachedIndex?.data || null;
  if (!index || !Array.isArray(index.chunks) || index.chunks.length === 0) {
    throw new Error(`missing chunk entries (${indexPath})`);
  }

  if (cache && networkIndex) {
    await writeCachedJson(cache, cacheKey, networkIndex);
  }

  const cachedExpired = cachedIndex ? isCacheExpired(cachedIndex.cachedAt) : true;
  const buildVersionChanged =
    Boolean(networkIndex && cachedIndex?.data)
    && resolveBuildVersion(cachedIndex?.data || null, manifest.versionDir, manifest.buildVersion)
      !== resolveBuildVersion(networkIndex, manifest.versionDir, manifest.buildVersion);

  return {
    indexPath,
    index,
    networkIndex,
    cachedIndex,
    cache,
    activeBuildVersion: resolveBuildVersion(index, manifest.versionDir, manifest.buildVersion),
    shouldRefreshChunks: !cachedIndex || cachedExpired || buildVersionChanged,
  };
}

function validateChunkBuildIdentity(
  task: AnyChunkTask,
  payload: { versionDir?: string; buildVersion?: string; chunkKey?: string } | null | undefined,
): boolean {
  if (!payload || typeof payload !== "object") return false;
  const expectedVersionDir = String(task.context.index.versionDir || "").trim();
  const expectedBuildVersion = String(task.context.activeBuildVersion || "").trim();
  if (!expectedVersionDir || !expectedBuildVersion) return false;
  if (String(payload.versionDir || "").trim() !== expectedVersionDir) return false;
  if (String(payload.buildVersion || "").trim() !== expectedBuildVersion) return false;
  if (String(payload.chunkKey || "").trim() !== String(task.chunk.chunkKey || "").trim()) return false;
  return true;
}

function isDomainChunkValid(task: DomainChunkTask, payload: ViewerV2DomainChunk | null | undefined): payload is ViewerV2DomainChunk {
  return !!payload
    && payload.schemaVersion === "4.0"
    && payload.kind === "shader-viewer-domain-chunk-v4"
    && payload.domain === task.domain
    && Array.isArray(payload.symbols)
    && Array.isArray(payload.references)
    && validateChunkBuildIdentity(task, payload);
}

function isTypeChunkValid(task: TypeChunkTask, payload: ViewerV2TypeTableChunk | null | undefined): payload is ViewerV2TypeTableChunk {
  return !!payload
    && payload.schemaVersion === "4.0"
    && payload.kind === "shader-viewer-type-table-chunk-v4"
    && Array.isArray(payload.types)
    && validateChunkBuildIdentity(task, payload);
}

function isBindingChunkValid(
  task: BindingChunkTask,
  payload: ViewerV2BindingTableChunk | null | undefined,
): payload is ViewerV2BindingTableChunk {
  return !!payload
    && payload.schemaVersion === "4.0"
    && payload.kind === "shader-viewer-binding-table-chunk-v4"
    && Array.isArray(payload.bindings)
    && validateChunkBuildIdentity(task, payload);
}

async function readCachedChunkPayloadForTask(task: DomainChunkTask): Promise<ViewerV2DomainChunk | null>;
async function readCachedChunkPayloadForTask(task: TypeChunkTask): Promise<ViewerV2TypeTableChunk | null>;
async function readCachedChunkPayloadForTask(task: BindingChunkTask): Promise<ViewerV2BindingTableChunk | null>;
async function readCachedChunkPayloadForTask(
  task: AnyChunkTask,
): Promise<ViewerV2DomainChunk | ViewerV2TypeTableChunk | ViewerV2BindingTableChunk | null> {
  const cache = task.context.cache;
  if (!cache) return null;
  const chunkCacheKey = buildChunkCacheKey(task.context.activeBuildVersion, task.chunk.path);
  if (task.group === "domain") {
    const cached = await readCachedJson<ViewerV2DomainChunk>(cache, chunkCacheKey, (value) => isDomainChunkValid(task, value));
    return cached?.data || null;
  }
  if (task.group === "type") {
    const cached = await readCachedJson<ViewerV2TypeTableChunk>(cache, chunkCacheKey, (value) => isTypeChunkValid(task, value));
    return cached?.data || null;
  }
  const cached = await readCachedJson<ViewerV2BindingTableChunk>(cache, chunkCacheKey, (value) => isBindingChunkValid(task, value));
  return cached?.data || null;
}

async function loadCachedChunkResultForTask(task: AnyChunkTask): Promise<LoadedChunkResult | null> {
  if (task.group === "domain") {
    const chunk = await readCachedChunkPayloadForTask(task);
    return chunk ? { task, chunk } : null;
  }
  if (task.group === "type") {
    const chunk = await readCachedChunkPayloadForTask(task);
    return chunk ? { task, chunk } : null;
  }
  const chunk = await readCachedChunkPayloadForTask(task);
  return chunk ? { task, chunk } : null;
}

async function loadChunkForTask<TChunk, TIndex extends { chunks: ViewerV2ChunkEntry[]; buildVersion?: string; versionDir?: string }>(
  task: ChunkTask<TIndex>,
  validateChunk: (chunk: TChunk) => boolean,
): Promise<TChunk> {
  const cache = task.context.cache;
  const chunkPath = task.chunk.path;
  const chunkCacheKey = buildChunkCacheKey(task.context.activeBuildVersion, chunkPath);
  const readCachedChunk = async (): Promise<TChunk | null> => {
    if (!cache) return null;
    const cached = await readCachedJson<TChunk>(cache, chunkCacheKey, validateChunk);
    return cached?.data || null;
  };

  if (cache && !task.context.shouldRefreshChunks) {
    const cachedChunk = await readCachedChunk();
    if (cachedChunk) {
      return cachedChunk;
    }
  }

  if (cache && !task.context.networkIndex) {
    const cachedChunk = await readCachedChunk();
    if (cachedChunk) {
      return cachedChunk;
    }
  }

  try {
    const chunk = await fetchJson<TChunk>(chunkPath, { cache: "no-store" }, DEFAULT_NETWORK_RETRY_COUNT);
    if (!validateChunk(chunk)) {
      throw new Error(`invalid chunk payload (${chunkPath})`);
    }
    if (cache) {
      await writeCachedJson(cache, chunkCacheKey, chunk);
    }
    return chunk;
  } catch (error) {
    // When refresh mode is active, keep stale cache as last-resort fallback instead of failing hydration.
    const staleChunk = await readCachedChunk();
    if (staleChunk) {
      return staleChunk;
    }
    throw error;
  }
}

function emitIndexMetadataProgress(
  onProgress: ((progress: ViewerV2SymbolLoadProgress) => void) | undefined,
  progressMessage: ViewerV2SymbolLoadMessages,
  loadedCount: number,
  totalCount: number,
): void {
  emitProgress(onProgress, {
    phase: "index",
    loadedChunks: loadedCount,
    totalChunks: totalCount,
    loadedBytes: 0,
    totalBytes: 0,
    message: progressMessage.indexMetadata(loadedCount, totalCount),
  });
}

async function loadIndexContextsByEntries<
  TTag,
  TIndex extends { chunks: ViewerV2ChunkEntry[]; buildVersion?: string; versionDir?: string },
>(
  manifest: ViewerV2Manifest,
  entries: Array<{ tag: TTag; path: string }>,
  cache: Cache | null,
  progressState: { loaded: number; total: number },
  onProgress: ((progress: ViewerV2SymbolLoadProgress) => void) | undefined,
  progressMessage: ViewerV2SymbolLoadMessages,
): Promise<Array<{ tag: TTag; context: IndexContext<TIndex> }>> {
  const out: Array<{ tag: TTag; context: IndexContext<TIndex> }> = [];
  for (const entry of entries) {
    // eslint-disable-next-line no-await-in-loop
    const context = await loadIndexContext<TIndex>(manifest, entry.path, cache);
    out.push({ tag: entry.tag, context });
    progressState.loaded += 1;
    emitIndexMetadataProgress(onProgress, progressMessage, progressState.loaded, progressState.total);
  }
  return out;
}

async function loadChunkPayloadForTask(task: AnyChunkTask): Promise<LoadedChunkResult> {
  if (task.group === "domain") {
    const chunk = await loadChunkForTask<ViewerV2DomainChunk, ViewerV2DomainIndex>(
      task,
      (value) => isDomainChunkValid(task, value),
    );
    return { task, chunk };
  }
  if (task.group === "type") {
    const chunk = await loadChunkForTask<ViewerV2TypeTableChunk, ViewerV2TypeTableIndex>(
      task,
      (value) => isTypeChunkValid(task, value),
    );
    return { task, chunk };
  }
  const chunk = await loadChunkForTask<ViewerV2BindingTableChunk, ViewerV2BindingTableIndex>(
    task,
    (value) => isBindingChunkValid(task, value),
  );
  return { task, chunk };
}

async function purgeStaleCacheEntries(
  cache: Cache,
  activeIndexPaths: string[],
  activeBuildVersions: string[],
): Promise<void> {
  const activeIndexKeys = new Set(activeIndexPaths.map((path) => buildIndexCacheKey(path)));
  const activeChunkPrefixes = activeBuildVersions.map((version) => buildChunkCachePrefix(version));
  const keys = await cache.keys();
  for (const request of keys) {
    const key = request.url;
    if (activeIndexKeys.has(key)) continue;
    if (activeChunkPrefixes.some((prefix) => key.startsWith(prefix))) continue;
    if (!key.startsWith(INDEX_CACHE_KEY_PREFIX) && !key.startsWith(CHUNK_CACHE_KEY_PREFIX)) continue;
    await cache.delete(request);
  }
}

function toDomainBuckets(): Record<ViewerV2DomainKind, { symbols: ViewerV2Symbol[]; references: ViewerV2Reference[] }> {
  return {
    macro: { symbols: [], references: [] },
    include: { symbols: [], references: [] },
    type: { symbols: [], references: [] },
    value: { symbols: [], references: [] },
  };
}

export async function loadProjectSymbolsWithCache(
  manifest: ViewerV2Manifest,
  onProgress?: (progress: ViewerV2SymbolLoadProgress) => void,
  messages?: ViewerV2SymbolLoadMessages,
): Promise<ViewerV2LoadedProjectSymbols> {
  const progressMessage = {
    indexMetadata: messages?.indexMetadata || ((loaded: number, total: number) => `Loading index metadata (${loaded}/${total})`),
    chunkPayloads: messages?.chunkPayloads || (() => "Loading chunk payloads..."),
    chunks: messages?.chunks || ((loaded: number, total: number) => `Loading chunks (${loaded}/${total})`),
  };

  const cache = await openCache();
  const existingCheckpoint = readHydrationCheckpoint(manifest.versionDir);
  let checkpointActiveBuildVersions: string[] = [];
  let checkpointCompletedChunkKeys = new Set<string>();
  const persistHydrationCheckpoint = (
    phase: SymbolHydrationCheckpointPhase,
    failureReason?: string | null,
  ): void => {
    if (checkpointActiveBuildVersions.length === 0 && checkpointCompletedChunkKeys.size === 0) {
      if (phase !== "aborted") {
        clearHydrationCheckpoint(manifest.versionDir);
      }
      return;
    }
    writeHydrationCheckpoint({
      schemaVersion: SYMBOL_HYDRATION_CHECKPOINT_SCHEMA_VERSION,
      versionDir: manifest.versionDir,
      phase,
      activeBuildVersions: checkpointActiveBuildVersions,
      completedChunkKeys: [...checkpointCompletedChunkKeys],
      updatedAt: new Date().toISOString(),
      failureReason: failureReason || null,
    });
  };

  const domainIndexEntries = Object.entries(manifest.domainIndexPaths || {}) as Array<[ViewerV2DomainKind, string]>;
  if (domainIndexEntries.length === 0) {
    throw new Error("missing domainIndexPaths in viewer-v2 manifest");
  }

  const indexPaths = [
    ...domainIndexEntries.map(([, path]) => path),
    ...(manifest.typeTablePaths || []),
    ...(manifest.bindingTablePaths || []),
  ].filter((value) => typeof value === "string" && value.trim().length > 0);

  if (indexPaths.length === 0) {
    throw new Error("missing index paths in viewer-v2 manifest");
  }

  const indexProgressState = { loaded: 0, total: indexPaths.length };

  const domainContextEntries = await loadIndexContextsByEntries<ViewerV2DomainKind, ViewerV2DomainIndex>(
    manifest,
    domainIndexEntries.map(([domain, path]) => ({ tag: domain, path })),
    cache,
    indexProgressState,
    onProgress,
    progressMessage,
  );
  const domainContexts = new Map(
    domainContextEntries.map((entry) => [entry.tag, entry.context] as const),
  );

  const typeContextEntries = await loadIndexContextsByEntries<string, ViewerV2TypeTableIndex>(
    manifest,
    (manifest.typeTablePaths || []).map((path) => ({ tag: path, path })),
    cache,
    indexProgressState,
    onProgress,
    progressMessage,
  );
  const typeContexts = typeContextEntries.map((entry) => entry.context);

  const bindingContextEntries = await loadIndexContextsByEntries<string, ViewerV2BindingTableIndex>(
    manifest,
    (manifest.bindingTablePaths || []).map((path) => ({ tag: path, path })),
    cache,
    indexProgressState,
    onProgress,
    progressMessage,
  );
  const bindingContexts = bindingContextEntries.map((entry) => entry.context);
  checkpointActiveBuildVersions = [
    ...new Set([
      ...[...domainContexts.values()].map((item) => item.activeBuildVersion),
      ...typeContexts.map((item) => item.activeBuildVersion),
      ...bindingContexts.map((item) => item.activeBuildVersion),
    ]),
  ].sort((left, right) => left.localeCompare(right));
  if (checkpointActiveBuildVersions.length !== 1) {
    persistHydrationCheckpoint("aborted", "inconsistent symbol build versions");
    throw new Error("inconsistent symbol build versions detected during project symbol hydration");
  }
  if (existingCheckpoint && !isHydrationCheckpointCompatible(existingCheckpoint, manifest.versionDir, checkpointActiveBuildVersions)) {
    clearHydrationCheckpoint(manifest.versionDir);
  }
  checkpointCompletedChunkKeys = new Set(
    isHydrationCheckpointCompatible(existingCheckpoint, manifest.versionDir, checkpointActiveBuildVersions)
      ? existingCheckpoint.completedChunkKeys
      : [],
  );

  const tasks: AnyChunkTask[] = [];
  for (const { tag: domain, context } of domainContextEntries) {
    for (const chunk of context.index.chunks) {
      tasks.push({
        key: `domain:${domain}:${chunk.chunkKey}`,
        context,
        chunk,
        group: "domain",
        domain,
      });
    }
  }
  for (const context of typeContexts) {
    for (const chunk of context.index.chunks) {
      tasks.push({
        key: `type:${chunk.chunkKey}`,
        context,
        chunk,
        group: "type",
      });
    }
  }
  for (const context of bindingContexts) {
    for (const chunk of context.index.chunks) {
      tasks.push({
        key: `binding:${chunk.chunkKey}`,
        context,
        chunk,
        group: "binding",
      });
    }
  }
  const activeCheckpointChunkKeys = new Set(tasks.map((task) => buildHydrationCheckpointChunkKey(task)));
  checkpointCompletedChunkKeys = new Set(
    [...checkpointCompletedChunkKeys].filter((key) => activeCheckpointChunkKeys.has(key)),
  );

  const totalChunks = tasks.length;
  const totalBytes = tasks.reduce((acc, task) => acc + Math.max(0, Number(task.chunk.byteSize || 0)), 0);
  let loadedChunks = 0;
  let loadedBytes = 0;
  persistHydrationCheckpoint("chunks");

  const resumedChunkResultsByTaskKey = new Map<string, LoadedChunkResult>();
  if (checkpointCompletedChunkKeys.size > 0) {
    for (const task of tasks) {
      const checkpointChunkKey = buildHydrationCheckpointChunkKey(task);
      if (!checkpointCompletedChunkKeys.has(checkpointChunkKey)) continue;
      // eslint-disable-next-line no-await-in-loop
      const resumedResult = await loadCachedChunkResultForTask(task);
      if (!resumedResult) {
        checkpointCompletedChunkKeys.delete(checkpointChunkKey);
        continue;
      }
      resumedChunkResultsByTaskKey.set(task.key, resumedResult);
      loadedChunks += 1;
      loadedBytes += Math.max(0, Number(task.chunk.byteSize || 0));
    }
    persistHydrationCheckpoint("chunks");
  }
  const pendingTasks = tasks.filter((task) => !resumedChunkResultsByTaskKey.has(task.key));

  emitProgress(onProgress, {
    phase: "chunks",
    loadedChunks,
    totalChunks,
    loadedBytes,
    totalBytes,
    message:
      loadedChunks > 0
        ? progressMessage.chunks(loadedChunks, totalChunks)
        : progressMessage.chunkPayloads(),
  });

  let pendingChunkResults: Array<{ taskKey: string; result: LoadedChunkResult }> = [];
  try {
    pendingChunkResults = await mapWithConcurrency(pendingTasks, DEFAULT_CHUNK_FETCH_CONCURRENCY, async (task) => {
      const result = await loadChunkPayloadForTask(task);
      checkpointCompletedChunkKeys.add(buildHydrationCheckpointChunkKey(task));
      persistHydrationCheckpoint("chunks");
      loadedChunks += 1;
      loadedBytes += Math.max(0, Number(task.chunk.byteSize || 0));
      emitProgress(onProgress, {
        phase: "chunks",
        loadedChunks,
        totalChunks,
        loadedBytes,
        totalBytes,
        message: progressMessage.chunks(loadedChunks, totalChunks),
      });
      return { taskKey: task.key, result };
    });
  } catch (error) {
    const failureReason = error instanceof Error ? error.message : String(error);
    persistHydrationCheckpoint("aborted", failureReason);
    throw error;
  }
  const pendingChunkResultsByTaskKey = new Map(
    pendingChunkResults.map((entry) => [entry.taskKey, entry.result] as const),
  );
  const chunkResults = tasks.map((task) => {
    const resumed = resumedChunkResultsByTaskKey.get(task.key);
    if (resumed) return resumed;
    const pending = pendingChunkResultsByTaskKey.get(task.key);
    if (!pending) {
      throw new Error(`missing loaded chunk result (${task.key})`);
    }
    return pending;
  });

  const domains = toDomainBuckets();
  const types: ViewerV2TypeRef[] = [];
  const bindings: ViewerV2Binding[] = [];

  for (const result of chunkResults) {
    switch (result.task.group) {
      case "domain": {
        const domainResult = result as Extract<LoadedChunkResult, { task: { group: "domain" } }>;
        const chunk = domainResult.chunk;
        const domain = domainResult.task.domain;
        domains[domain].symbols.push(...(Array.isArray(chunk.symbols) ? chunk.symbols : []));
        domains[domain].references.push(...(Array.isArray(chunk.references) ? chunk.references : []));
        break;
      }
      case "type": {
        const typeResult = result as Extract<LoadedChunkResult, { task: { group: "type" } }>;
        const chunk = typeResult.chunk;
        types.push(...(Array.isArray(chunk.types) ? chunk.types : []));
        break;
      }
      default: {
        const bindingResult = result as Extract<LoadedChunkResult, { task: { group: "binding" } }>;
        const chunk = bindingResult.chunk;
        bindings.push(...(Array.isArray(chunk.bindings) ? chunk.bindings : []));
      }
    }
  }

  if (cache) {
    await purgeStaleCacheEntries(cache, indexPaths, checkpointActiveBuildVersions);
  }
  clearHydrationCheckpoint(manifest.versionDir);

  const symbolCount = Object.values(domains).reduce((acc, domain) => acc + domain.symbols.length, 0);
  const referenceCount = Object.values(domains).reduce((acc, domain) => acc + domain.references.length, 0);

  return {
    domains,
    types,
    bindings,
    symbolCount,
    referenceCount,
    typeCount: types.length,
    bindingCount: bindings.length,
    chunkCount: totalChunks,
    source: "schema-4.0",
  };
}
