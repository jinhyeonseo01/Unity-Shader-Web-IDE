import { fetchJsonWithRetry, isRetryableHttpStatusDefault } from "../shared/http/fetch-json";
import type {
  ViewerV2BindingTableChunk,
  ViewerV2DomainChunk,
  ViewerV2Manifest,
  ViewerV2TypeTableChunk,
} from "./types";
import { isCacheExpired, readCachedJson, writeCachedJson } from "./symbol-index-loader-cache";
import {
  buildChunkCacheKey,
  buildIndexCacheKey,
  DEFAULT_NETWORK_RETRY_COUNT,
  NETWORK_RETRY_BASE_DELAY_MS,
  type AnyChunkTask,
  type BindingChunkTask,
  type ChunkTask,
  type ChunkedIndex,
  type DomainChunkTask,
  type IndexContext,
  type LoadedChunkResult,
  type TypeChunkTask,
  isBindingChunkValid,
  isDomainChunkValid,
  isIndexPayloadValid,
  isTypeChunkValid,
  resolveBuildVersion,
} from "./symbol-index-loader-shared";

async function fetchJson<T>(requestPath: string, init?: RequestInit, retryCount = 0): Promise<T> {
  return fetchJsonWithRetry<T>(requestPath, {
    init,
    cache: "no-store",
    retryCount,
    retryBaseDelayMs: NETWORK_RETRY_BASE_DELAY_MS,
    isRetryableStatus: isRetryableHttpStatusDefault,
  });
}

export async function mapWithConcurrency<T, R>(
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

export async function loadIndexContext<TIndex extends ChunkedIndex>(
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

export async function loadIndexContextsByEntries<
  TTag,
  TIndex extends ChunkedIndex,
>(
  manifest: ViewerV2Manifest,
  entries: Array<{ tag: TTag; path: string }>,
  cache: Cache | null,
  progressState: { loaded: number; total: number },
  onEntryLoaded?: (loadedCount: number, totalCount: number) => void,
): Promise<Array<{ tag: TTag; context: IndexContext<TIndex> }>> {
  const out: Array<{ tag: TTag; context: IndexContext<TIndex> }> = [];
  for (const entry of entries) {
    // eslint-disable-next-line no-await-in-loop
    const context = await loadIndexContext<TIndex>(manifest, entry.path, cache);
    out.push({ tag: entry.tag, context });
    progressState.loaded += 1;
    onEntryLoaded?.(progressState.loaded, progressState.total);
  }
  return out;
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
    const cached = await readCachedJson(cache, chunkCacheKey, (value) => isDomainChunkValid(task, value));
    return cached?.data || null;
  }
  if (task.group === "type") {
    const cached = await readCachedJson(cache, chunkCacheKey, (value) => isTypeChunkValid(task, value));
    return cached?.data || null;
  }
  const cached = await readCachedJson(cache, chunkCacheKey, (value) => isBindingChunkValid(task, value));
  return cached?.data || null;
}

export async function loadCachedChunkResultForTask(task: AnyChunkTask): Promise<LoadedChunkResult | null> {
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

async function loadChunkForTask<TChunk, TIndex extends ChunkedIndex>(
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
    const staleChunk = await readCachedChunk();
    if (staleChunk) {
      return staleChunk;
    }
    throw error;
  }
}

export async function loadChunkPayloadForTask(task: AnyChunkTask): Promise<LoadedChunkResult> {
  if (task.group === "domain") {
    const chunk = await loadChunkForTask(task, (value) => isDomainChunkValid(task, value));
    return { task, chunk };
  }
  if (task.group === "type") {
    const chunk = await loadChunkForTask(task, (value) => isTypeChunkValid(task, value));
    return { task, chunk };
  }
  const chunk = await loadChunkForTask(task, (value) => isBindingChunkValid(task, value));
  return { task, chunk };
}
