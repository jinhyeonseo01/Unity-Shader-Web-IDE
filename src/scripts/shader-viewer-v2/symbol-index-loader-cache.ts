import {
  buildChunkCachePrefix,
  buildIndexCacheKey,
  CHUNK_CACHE_KEY_PREFIX,
  INDEX_CACHE_KEY_PREFIX,
  SYMBOL_TABLE_CACHE_NAME,
  SYMBOL_TABLE_CACHE_TTL_MS,
  type CachedJsonEntry,
} from "./symbol-index-loader-shared";
import { resolveDisableSymbolCacheEnabled } from "./bootstrap/settings-debug";

function canUseCacheApi(): boolean {
  return typeof window !== "undefined" && typeof window.caches !== "undefined";
}

export function isCacheExpired(cachedAt: number): boolean {
  if (!Number.isFinite(cachedAt) || cachedAt <= 0) return true;
  return Date.now() - cachedAt > SYMBOL_TABLE_CACHE_TTL_MS;
}

export async function openSymbolTableCache(): Promise<Cache | null> {
  if (resolveDisableSymbolCacheEnabled()) return null;
  if (!canUseCacheApi()) return null;
  try {
    return await caches.open(SYMBOL_TABLE_CACHE_NAME);
  } catch {
    return null;
  }
}

export async function clearSymbolTableCache(): Promise<void> {
  if (!canUseCacheApi()) return;
  try {
    await caches.delete(SYMBOL_TABLE_CACHE_NAME);
  } catch {
    // Ignore cache deletion failures; network hydration can still recover later.
  }
}

export async function deleteCacheEntry(cache: Cache, key: string): Promise<void> {
  try {
    await cache.delete(key);
  } catch {
    // Ignore cache deletion failures; later network reads can still recover.
  }
}

export async function readCachedJson<T>(
  cache: Cache,
  key: string,
  validate?: (value: unknown) => value is T,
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
    const data = await response.json();
    if (validate && !validate(data)) {
      await deleteCacheEntry(cache, key);
      return null;
    }
    return { data: data as T, cachedAt };
  } catch {
    await deleteCacheEntry(cache, key);
    return null;
  }
}

export async function writeCachedJson(cache: Cache, key: string, payload: unknown): Promise<void> {
  const response = new Response(JSON.stringify(payload), {
    headers: {
      "content-type": "application/json",
      "x-svv2-cached-at": String(Date.now()),
    },
  });
  // The cache only speeds up the next visit. A failed write (quota, or Chrome's
  // "Entry already exists" when two writes of the same key overlap) must not
  // fail symbol loading, which already has the payload in memory.
  try {
    await cache.put(key, response);
  } catch {
    // ignore
  }
}

export async function purgeStaleCacheEntries(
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
