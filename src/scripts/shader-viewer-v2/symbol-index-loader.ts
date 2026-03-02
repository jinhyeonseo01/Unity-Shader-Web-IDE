import type {
  ViewerV2Manifest,
  ViewerV2Reference,
  ViewerV2Symbol,
  ViewerV2SymbolChunkEntry,
  ViewerV2SymbolsChunk,
  ViewerV2SymbolsIndex,
  ViewerV2SymbolTable,
} from "./types";

type CachedSymbolIndexEntry = {
  index: ViewerV2SymbolsIndex;
  cachedAt: number;
};

type ResolvedSymbolIndexContext = {
  symbolIndexPath: string;
  cache: Cache | null;
  cachedIndexEntry: CachedSymbolIndexEntry | null;
  networkIndex: ViewerV2SymbolsIndex | null;
  entries: ViewerV2SymbolChunkEntry[];
  activeBuildVersion: string;
};

export type ViewerV2SymbolLoadProgress = {
  phase: "index" | "chunks";
  loadedChunks: number;
  totalChunks: number;
  loadedBytes: number;
  totalBytes: number;
  message: string;
};

export type ViewerV2LoadedProjectSymbols = {
  symbols: ViewerV2Symbol[];
  references: ViewerV2Reference[];
  symbolCount: number;
  referenceCount: number;
  chunkCount: number;
  source: "chunk-index" | "legacy-table";
};

const SYMBOL_TABLE_CACHE_NAME = "shader-viewer.symbol-table.v2";
const SYMBOL_TABLE_CACHE_TTL_MS = 60 * 60 * 1000;
const SYMBOL_INDEX_CACHE_KEY_PREFIX = "https://shader-viewer.local/v2/symbol-index/";
const SYMBOL_CHUNK_CACHE_KEY_PREFIX = "https://shader-viewer.local/v2/symbol-chunk/";
const DEFAULT_CHUNK_FETCH_CONCURRENCY = 6;

function canUseCacheApi(): boolean {
  return typeof window !== "undefined" && typeof window.caches !== "undefined";
}

function encodeCacheSegment(value: string): string {
  return encodeURIComponent(String(value || ""));
}

function buildSymbolIndexCacheKey(symbolIndexPath: string): string {
  return `${SYMBOL_INDEX_CACHE_KEY_PREFIX}${encodeCacheSegment(symbolIndexPath)}`;
}

function buildSymbolChunkCacheKey(buildVersion: string, chunkPath: string): string {
  return `${SYMBOL_CHUNK_CACHE_KEY_PREFIX}${encodeCacheSegment(buildVersion)}/${encodeCacheSegment(chunkPath)}`;
}

function buildSymbolChunkCachePrefix(buildVersion: string): string {
  return `${SYMBOL_CHUNK_CACHE_KEY_PREFIX}${encodeCacheSegment(buildVersion)}/`;
}

function isCacheExpired(cachedAt: number): boolean {
  if (!Number.isFinite(cachedAt) || cachedAt <= 0) return true;
  return Date.now() - cachedAt > SYMBOL_TABLE_CACHE_TTL_MS;
}

function resolveBuildVersion(
  index: ViewerV2SymbolsIndex | null | undefined,
  fallbackVersionDir: string,
): string {
  const explicit = typeof index?.buildVersion === "string" ? index.buildVersion.trim() : "";
  if (explicit) return explicit;
  const fromIndex = typeof index?.versionDir === "string" ? index.versionDir.trim() : "";
  if (fromIndex) return fromIndex;
  return String(fallbackVersionDir || "").trim();
}

function resolveSymbolIndexPath(manifest: ViewerV2Manifest): string {
  const explicit = typeof manifest.symbolIndexPath === "string" ? manifest.symbolIndexPath.trim() : "";
  if (explicit) return explicit;
  return `/generated/${manifest.versionDir}/viewer-v2/symbols/symbol-index.json`;
}

function resolveLegacySymbolTablePath(manifest: ViewerV2Manifest): string | null {
  const explicit = typeof manifest.symbolTablePath === "string" ? manifest.symbolTablePath.trim() : "";
  if (explicit) return explicit;
  return null;
}

async function fetchJson<T>(requestPath: string, init?: RequestInit): Promise<T> {
  const response = await fetch(requestPath, { credentials: "same-origin", ...(init || {}) });
  if (!response.ok) {
    throw new Error(`failed to fetch: ${requestPath} (${response.status})`);
  }
  return (await response.json()) as T;
}

async function openCache(): Promise<Cache | null> {
  if (!canUseCacheApi()) return null;
  try {
    return await caches.open(SYMBOL_TABLE_CACHE_NAME);
  } catch {
    return null;
  }
}

async function readCachedSymbolIndex(cache: Cache, symbolIndexPath: string): Promise<CachedSymbolIndexEntry | null> {
  const key = buildSymbolIndexCacheKey(symbolIndexPath);
  const response = await cache.match(key);
  if (!response) return null;

  const cachedAtRaw = response.headers.get("x-svv2-cached-at");
  const cachedAt = cachedAtRaw ? Number(cachedAtRaw) : Number.NaN;
  if (!Number.isFinite(cachedAt)) return null;

  try {
    const index = (await response.json()) as ViewerV2SymbolsIndex;
    if (!index || !Array.isArray(index.chunks)) return null;
    return { index, cachedAt };
  } catch {
    return null;
  }
}

async function writeCachedSymbolIndex(cache: Cache, symbolIndexPath: string, index: ViewerV2SymbolsIndex): Promise<void> {
  const key = buildSymbolIndexCacheKey(symbolIndexPath);
  const payload = JSON.stringify(index);
  const response = new Response(payload, {
    headers: {
      "content-type": "application/json",
      "x-svv2-cached-at": String(Date.now()),
    },
  });
  await cache.put(key, response);
}

async function readCachedSymbolChunk(
  cache: Cache,
  buildVersion: string,
  chunkPath: string,
): Promise<ViewerV2SymbolsChunk | null> {
  const key = buildSymbolChunkCacheKey(buildVersion, chunkPath);
  const response = await cache.match(key);
  if (!response) return null;
  try {
    return (await response.json()) as ViewerV2SymbolsChunk;
  } catch {
    return null;
  }
}

async function writeCachedSymbolChunk(
  cache: Cache,
  buildVersion: string,
  chunkPath: string,
  chunk: ViewerV2SymbolsChunk,
): Promise<void> {
  const key = buildSymbolChunkCacheKey(buildVersion, chunkPath);
  const payload = JSON.stringify(chunk);
  const response = new Response(payload, {
    headers: {
      "content-type": "application/json",
    },
  });
  await cache.put(key, response);
}

async function purgeStaleCacheEntries(cache: Cache, activeBuildVersion: string, activeIndexPath: string): Promise<void> {
  const keys = await cache.keys();
  const activeIndexKey = buildSymbolIndexCacheKey(activeIndexPath);
  const activeChunkPrefix = buildSymbolChunkCachePrefix(activeBuildVersion);
  for (const request of keys) {
    const key = request.url;
    if (key === activeIndexKey) continue;
    if (key.startsWith(activeChunkPrefix)) continue;
    if (!key.startsWith(SYMBOL_INDEX_CACHE_KEY_PREFIX) && !key.startsWith(SYMBOL_CHUNK_CACHE_KEY_PREFIX)) continue;
    await cache.delete(request);
  }
}

function dedupeChunkEntries(entries: ViewerV2SymbolChunkEntry[]): ViewerV2SymbolChunkEntry[] {
  const seenPath = new Set<string>();
  const out: ViewerV2SymbolChunkEntry[] = [];
  for (const entry of entries) {
    const chunkPath = String(entry.path || "").trim();
    if (!chunkPath || seenPath.has(chunkPath)) continue;
    seenPath.add(chunkPath);
    out.push(entry);
  }
  return out;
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

async function resolveIndexContext(
  manifest: ViewerV2Manifest,
  onProgress?: (progress: ViewerV2SymbolLoadProgress) => void,
): Promise<ResolvedSymbolIndexContext> {
  const symbolIndexPath = resolveSymbolIndexPath(manifest);
  const cache = await openCache();
  const cachedIndexEntry = cache ? await readCachedSymbolIndex(cache, symbolIndexPath) : null;

  emitProgress(onProgress, {
    phase: "index",
    loadedChunks: 0,
    totalChunks: 0,
    loadedBytes: 0,
    totalBytes: 0,
    message: "Loading symbol index...",
  });

  let networkIndex: ViewerV2SymbolsIndex | null = null;
  try {
    // Always revalidate symbol-index first to detect buildVersion changes quickly.
    networkIndex = await fetchJson<ViewerV2SymbolsIndex>(symbolIndexPath, { cache: "no-store" });
  } catch (error) {
    const hasCached = Boolean(cachedIndexEntry?.index?.chunks?.length);
    if (!hasCached) {
      throw error;
    }
  }

  const resolvedIndex = networkIndex || cachedIndexEntry?.index || null;
  if (!resolvedIndex || !Array.isArray(resolvedIndex.chunks) || resolvedIndex.chunks.length === 0) {
    throw new Error("missing symbol chunk entries");
  }

  const entries = dedupeChunkEntries(resolvedIndex.chunks);
  if (entries.length === 0) {
    throw new Error("missing symbol chunk paths");
  }

  const networkBuildVersion = resolveBuildVersion(networkIndex, manifest.versionDir);
  const cachedBuildVersion = resolveBuildVersion(cachedIndexEntry?.index, manifest.versionDir);
  const activeBuildVersion = networkBuildVersion || cachedBuildVersion || String(manifest.versionDir || "").trim() || "unknown";

  return {
    symbolIndexPath,
    cache,
    cachedIndexEntry,
    networkIndex,
    entries,
    activeBuildVersion,
  };
}

async function loadChunksFromContext(
  manifest: ViewerV2Manifest,
  context: ResolvedSymbolIndexContext,
  onProgress?: (progress: ViewerV2SymbolLoadProgress) => void,
): Promise<ViewerV2SymbolsChunk[]> {
  const totalChunks = context.entries.length;
  const totalBytes = context.entries.reduce((acc, item) => acc + Math.max(0, Number(item.byteSize || 0)), 0);
  let loadedChunks = 0;
  let loadedBytes = 0;

  const updateChunkProgress = (entry: ViewerV2SymbolChunkEntry): void => {
    loadedChunks += 1;
    loadedBytes += Math.max(0, Number(entry.byteSize || 0));
    const pct = totalChunks > 0 ? Math.floor((loadedChunks / totalChunks) * 100) : 100;
    emitProgress(onProgress, {
      phase: "chunks",
      loadedChunks,
      totalChunks,
      loadedBytes,
      totalBytes,
      message: `Loading symbols ${loadedChunks}/${totalChunks} (${pct}%)`,
    });
  };

  const fetchChunkFromNetwork = (chunkPath: string) =>
    fetchJson<ViewerV2SymbolsChunk>(chunkPath, { cache: "no-store" });

  if (!context.cache) {
    // Keep bounded parallelism to avoid overloading network/memory on large projects.
    return mapWithConcurrency(context.entries, DEFAULT_CHUNK_FETCH_CONCURRENCY, async (entry) => {
      const chunk = await fetchChunkFromNetwork(entry.path);
      updateChunkProgress(entry);
      return chunk;
    });
  }

  const hasCachedIndex = Boolean(context.cachedIndexEntry);
  const cachedExpired = context.cachedIndexEntry ? isCacheExpired(context.cachedIndexEntry.cachedAt) : true;
  const networkBuildVersion = resolveBuildVersion(context.networkIndex, manifest.versionDir);
  const cachedBuildVersion = resolveBuildVersion(context.cachedIndexEntry?.index, manifest.versionDir);
  const buildVersionChanged =
    hasCachedIndex && Boolean(context.networkIndex) ? cachedBuildVersion !== networkBuildVersion : false;
  const shouldRefreshAllChunks = !hasCachedIndex || cachedExpired || buildVersionChanged;

  const loadSingleChunk = async (entry: ViewerV2SymbolChunkEntry): Promise<ViewerV2SymbolsChunk> => {
    if (!shouldRefreshAllChunks) {
      const cachedChunk = await readCachedSymbolChunk(context.cache!, context.activeBuildVersion, entry.path);
      if (cachedChunk) {
        updateChunkProgress(entry);
        return cachedChunk;
      }
    }
    const chunk = await fetchChunkFromNetwork(entry.path);
    await writeCachedSymbolChunk(context.cache!, context.activeBuildVersion, entry.path, chunk);
    updateChunkProgress(entry);
    return chunk;
  };

  // Preserve entry order while fetching with bounded concurrency.
  const chunks = await mapWithConcurrency(context.entries, DEFAULT_CHUNK_FETCH_CONCURRENCY, async (entry) =>
    loadSingleChunk(entry),
  );

  const indexForCache: ViewerV2SymbolsIndex =
    context.networkIndex || {
      schemaVersion: "2.0",
      generatedAt: new Date().toISOString(),
      versionDir: manifest.versionDir,
      buildVersion: context.activeBuildVersion,
      kind: "shader-viewer-symbol-index-v2",
      symbolCount: chunks.reduce((acc, chunk) => acc + chunk.symbols.length, 0),
      referenceCount: chunks.reduce((acc, chunk) => acc + chunk.references.length, 0),
      chunks: context.entries,
    };

  await writeCachedSymbolIndex(context.cache, context.symbolIndexPath, {
    ...indexForCache,
    buildVersion: context.activeBuildVersion,
  });

  if (shouldRefreshAllChunks) {
    await purgeStaleCacheEntries(context.cache, context.activeBuildVersion, context.symbolIndexPath);
  }

  return chunks;
}

function mergeChunks(chunks: ViewerV2SymbolsChunk[]): {
  symbols: ViewerV2Symbol[];
  references: ViewerV2Reference[];
} {
  const symbols: ViewerV2Symbol[] = [];
  const references: ViewerV2Reference[] = [];
  for (const chunk of chunks) {
    if (Array.isArray(chunk.symbols)) {
      symbols.push(...chunk.symbols);
    }
    if (Array.isArray(chunk.references)) {
      references.push(...chunk.references);
    }
  }
  return { symbols, references };
}

export async function loadProjectSymbolsWithCache(
  manifest: ViewerV2Manifest,
  onProgress?: (progress: ViewerV2SymbolLoadProgress) => void,
): Promise<ViewerV2LoadedProjectSymbols> {
  try {
    const context = await resolveIndexContext(manifest, onProgress);
    const chunks = await loadChunksFromContext(manifest, context, onProgress);
    const merged = mergeChunks(chunks);
    return {
      symbols: merged.symbols,
      references: merged.references,
      symbolCount: merged.symbols.length,
      referenceCount: merged.references.length,
      chunkCount: chunks.length,
      source: "chunk-index",
    };
  } catch {
    // Compatibility path for older generated data.
    const legacyPath = resolveLegacySymbolTablePath(manifest);
    if (!legacyPath) {
      throw new Error("failed to load symbols index and no legacy symbol table fallback is available");
    }

    emitProgress(onProgress, {
      phase: "index",
      loadedChunks: 0,
      totalChunks: 0,
      loadedBytes: 0,
      totalBytes: 0,
      message: "Loading legacy symbol table...",
    });
    const table = await fetchJson<ViewerV2SymbolTable>(legacyPath, { cache: "no-store" });
    return {
      symbols: Array.isArray(table.symbols) ? table.symbols : [],
      references: Array.isArray(table.references) ? table.references : [],
      symbolCount: Number(table.symbolCount || 0),
      referenceCount: Number(table.referenceCount || 0),
      chunkCount: 1,
      source: "legacy-table",
    };
  }
}
