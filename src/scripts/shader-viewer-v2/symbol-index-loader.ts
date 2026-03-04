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
const DEFAULT_CHUNK_FETCH_CONCURRENCY = 6;
const DEFAULT_NETWORK_RETRY_COUNT = 2;
const NETWORK_RETRY_BASE_DELAY_MS = 180;

function isRetryableHttpStatus(status: number): boolean {
  return status === 408 || status === 425 || status === 429 || status >= 500;
}

function waitRetryDelay(attempt: number): Promise<void> {
  const delayMs = NETWORK_RETRY_BASE_DELAY_MS * Math.max(1, attempt);
  return new Promise((resolve) => {
    globalThis.setTimeout(resolve, delayMs);
  });
}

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
  const totalRetries = Math.max(0, Math.floor(retryCount));
  for (let attempt = 0; attempt <= totalRetries; attempt += 1) {
    let response: Response;
    try {
      response = await fetch(requestPath, { credentials: "same-origin", ...(init || {}) });
    } catch (error) {
      if (attempt >= totalRetries) throw error;
      // Handle transient network interruptions while keeping retry budget bounded.
      // eslint-disable-next-line no-await-in-loop
      await waitRetryDelay(attempt + 1);
      continue;
    }

    if (!response.ok) {
      if (attempt >= totalRetries || !isRetryableHttpStatus(response.status)) {
        throw new Error(`failed to fetch: ${requestPath} (${response.status})`);
      }
      // eslint-disable-next-line no-await-in-loop
      await waitRetryDelay(attempt + 1);
      continue;
    }

    try {
      return (await response.json()) as T;
    } catch (error) {
      if (attempt >= totalRetries) throw error;
      // eslint-disable-next-line no-await-in-loop
      await waitRetryDelay(attempt + 1);
    }
  }

  throw new Error(`failed to fetch: ${requestPath}`);
}

async function openCache(): Promise<Cache | null> {
  if (!canUseCacheApi()) return null;
  try {
    return await caches.open(SYMBOL_TABLE_CACHE_NAME);
  } catch {
    return null;
  }
}

async function readCachedJson<T>(cache: Cache, key: string): Promise<CachedJsonEntry<T> | null> {
  const response = await cache.match(key);
  if (!response) return null;
  const cachedAtRaw = response.headers.get("x-svv2-cached-at");
  const cachedAt = cachedAtRaw ? Number(cachedAtRaw) : Number.NaN;
  if (!Number.isFinite(cachedAt)) return null;
  try {
    const data = (await response.json()) as T;
    return { data, cachedAt };
  } catch {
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
  const cachedIndex = cache ? await readCachedJson<TIndex>(cache, cacheKey) : null;

  let networkIndex: TIndex | null = null;
  try {
    networkIndex = await fetchJson<TIndex>(indexPath, { cache: "no-store" }, DEFAULT_NETWORK_RETRY_COUNT);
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

async function loadChunkForTask<TChunk, TIndex extends { chunks: ViewerV2ChunkEntry[]; buildVersion?: string; versionDir?: string }>(
  task: ChunkTask<TIndex>,
): Promise<TChunk> {
  const cache = task.context.cache;
  const chunkPath = task.chunk.path;
  const chunkCacheKey = buildChunkCacheKey(task.context.activeBuildVersion, chunkPath);
  const readCachedChunk = async (): Promise<TChunk | null> => {
    if (!cache) return null;
    const cached = await readCachedJson<TChunk>(cache, chunkCacheKey);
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
    const chunk = await loadChunkForTask<ViewerV2DomainChunk, ViewerV2DomainIndex>(task);
    return { task, chunk };
  }
  if (task.group === "type") {
    const chunk = await loadChunkForTask<ViewerV2TypeTableChunk, ViewerV2TypeTableIndex>(task);
    return { task, chunk };
  }
  const chunk = await loadChunkForTask<ViewerV2BindingTableChunk, ViewerV2BindingTableIndex>(task);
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

  const totalChunks = tasks.length;
  const totalBytes = tasks.reduce((acc, task) => acc + Math.max(0, Number(task.chunk.byteSize || 0)), 0);
  let loadedChunks = 0;
  let loadedBytes = 0;

  emitProgress(onProgress, {
    phase: "chunks",
    loadedChunks: 0,
    totalChunks,
    loadedBytes: 0,
    totalBytes,
    message: progressMessage.chunkPayloads(),
  });

  const chunkResults = await mapWithConcurrency(tasks, DEFAULT_CHUNK_FETCH_CONCURRENCY, async (task) => {
    const result = await loadChunkPayloadForTask(task);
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
    return result;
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
    const activeBuildVersions = [
      ...new Set([
        ...[...domainContexts.values()].map((item) => item.activeBuildVersion),
        ...typeContexts.map((item) => item.activeBuildVersion),
        ...bindingContexts.map((item) => item.activeBuildVersion),
      ]),
    ];
    await purgeStaleCacheEntries(cache, indexPaths, activeBuildVersions);
  }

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
