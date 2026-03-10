import {
  PRECISE_PREPROCESS_CACHE_DB_NAME,
  PRECISE_PREPROCESS_CACHE_DB_VERSION,
  PRECISE_PREPROCESS_CACHE_MAX_ENTRIES,
  PRECISE_PREPROCESS_CACHE_PRUNE_INTERVAL_MS,
  PRECISE_PREPROCESS_CACHE_STORE_NAME,
  PRECISE_PREPROCESS_CACHE_TTL_MS,
  type PersistedPrecisePreprocessCacheEntryMetadata,
} from "./persisted-cache-policy";
import type { PersistedPrecisePreprocessSnapshot } from "./persisted-cache-serialization";

export type PersistedPrecisePreprocessCacheEntry = PersistedPrecisePreprocessCacheEntryMetadata & {
  snapshot: PersistedPrecisePreprocessSnapshot;
};

let openDatabasePromise: Promise<IDBDatabase | null> | null = null;
let pruneScheduled = false;
let lastPrunedAt = 0;

function getIndexedDbFactory(): IDBFactory | null {
  try {
    return typeof indexedDB === "undefined" ? null : indexedDB;
  } catch {
    return null;
  }
}

function wrapRequest<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("IndexedDB request failed"));
  });
}

function waitForTransaction(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error || new Error("IndexedDB transaction aborted"));
    transaction.onerror = () => reject(transaction.error || new Error("IndexedDB transaction failed"));
  });
}

async function openPrecisePreprocessCacheDatabase(): Promise<IDBDatabase | null> {
  const indexedDbFactory = getIndexedDbFactory();
  if (!indexedDbFactory) {
    return null;
  }
  if (!openDatabasePromise) {
    openDatabasePromise = new Promise((resolve) => {
      try {
        const request = indexedDbFactory.open(PRECISE_PREPROCESS_CACHE_DB_NAME, PRECISE_PREPROCESS_CACHE_DB_VERSION);
        request.onupgradeneeded = () => {
          const db = request.result;
          for (const storeName of Array.from(db.objectStoreNames)) {
            if (storeName.startsWith("precise-preprocess-") && storeName !== PRECISE_PREPROCESS_CACHE_STORE_NAME) {
              db.deleteObjectStore(storeName);
            }
          }
          if (!db.objectStoreNames.contains(PRECISE_PREPROCESS_CACHE_STORE_NAME)) {
            db.createObjectStore(PRECISE_PREPROCESS_CACHE_STORE_NAME, { keyPath: "cacheKey" });
          }
        };
        request.onsuccess = () => {
          const db = request.result;
          db.onversionchange = () => {
            db.close();
            openDatabasePromise = null;
          };
          resolve(db);
        };
        request.onerror = () => resolve(null);
        request.onblocked = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }
  const db = await openDatabasePromise;
  if (db) {
    schedulePrecisePreprocessCachePrune();
  }
  return db;
}

async function performPrecisePreprocessCachePrune(): Promise<void> {
  const db = await openPrecisePreprocessCacheDatabase();
  if (!db) {
    return;
  }
  const now = Date.now();
  if (now - lastPrunedAt < PRECISE_PREPROCESS_CACHE_PRUNE_INTERVAL_MS) {
    return;
  }
  lastPrunedAt = now;
  try {
    const readTx = db.transaction(PRECISE_PREPROCESS_CACHE_STORE_NAME, "readonly");
    const readStore = readTx.objectStore(PRECISE_PREPROCESS_CACHE_STORE_NAME);
    const records = await wrapRequest(readStore.getAll()) as PersistedPrecisePreprocessCacheEntry[];
    await waitForTransaction(readTx);
    if (!Array.isArray(records) || records.length === 0) {
      return;
    }
    const expiredKeys = records
      .filter((entry) => now - Number(entry.lastAccessedAt || 0) > PRECISE_PREPROCESS_CACHE_TTL_MS)
      .map((entry) => entry.cacheKey);
    const survivors = records
      .filter((entry) => !expiredKeys.includes(entry.cacheKey))
      .sort((left, right) => {
        const leftLast = Number(left.lastAccessedAt || 0);
        const rightLast = Number(right.lastAccessedAt || 0);
        if (leftLast !== rightLast) {
          return leftLast - rightLast;
        }
        return Number(left.createdAt || 0) - Number(right.createdAt || 0);
      });
    const overflowCount = Math.max(0, survivors.length - PRECISE_PREPROCESS_CACHE_MAX_ENTRIES);
    const overflowKeys = survivors.slice(0, overflowCount).map((entry) => entry.cacheKey);
    const keysToDelete = new Set<string>([...expiredKeys, ...overflowKeys]);
    if (keysToDelete.size === 0) {
      return;
    }
    const writeTx = db.transaction(PRECISE_PREPROCESS_CACHE_STORE_NAME, "readwrite");
    const writeStore = writeTx.objectStore(PRECISE_PREPROCESS_CACHE_STORE_NAME);
    for (const cacheKey of keysToDelete) {
      writeStore.delete(cacheKey);
    }
    await waitForTransaction(writeTx);
  } catch {
    // Cache pruning is best-effort only.
  }
}

function schedulePrecisePreprocessCachePrune(): void {
  if (pruneScheduled) {
    return;
  }
  pruneScheduled = true;
  setTimeout(() => {
    pruneScheduled = false;
    void performPrecisePreprocessCachePrune();
  }, 0);
}

export async function readPersistedPrecisePreprocessSnapshot(
  cacheKey: string,
): Promise<PersistedPrecisePreprocessCacheEntry | null> {
  const db = await openPrecisePreprocessCacheDatabase();
  if (!db) {
    return null;
  }
  try {
    const tx = db.transaction(PRECISE_PREPROCESS_CACHE_STORE_NAME, "readonly");
    const store = tx.objectStore(PRECISE_PREPROCESS_CACHE_STORE_NAME);
    const result = await wrapRequest(store.get(cacheKey)) as PersistedPrecisePreprocessCacheEntry | undefined;
    await waitForTransaction(tx);
    return result || null;
  } catch {
    return null;
  }
}

export async function writePersistedPrecisePreprocessSnapshot(
  entry: PersistedPrecisePreprocessCacheEntry,
): Promise<void> {
  const db = await openPrecisePreprocessCacheDatabase();
  if (!db) {
    return;
  }
  try {
    const tx = db.transaction(PRECISE_PREPROCESS_CACHE_STORE_NAME, "readwrite");
    tx.objectStore(PRECISE_PREPROCESS_CACHE_STORE_NAME).put(entry);
    await waitForTransaction(tx);
    schedulePrecisePreprocessCachePrune();
  } catch {
    // Persisted cache writes are best-effort only.
  }
}

export async function removePersistedPrecisePreprocessSnapshot(cacheKey: string): Promise<void> {
  const db = await openPrecisePreprocessCacheDatabase();
  if (!db) {
    return;
  }
  try {
    const tx = db.transaction(PRECISE_PREPROCESS_CACHE_STORE_NAME, "readwrite");
    tx.objectStore(PRECISE_PREPROCESS_CACHE_STORE_NAME).delete(cacheKey);
    await waitForTransaction(tx);
  } catch {
    // Corruption cleanup is best-effort only.
  }
}

export async function clearPersistedPrecisePreprocessSnapshots(): Promise<void> {
  const db = await openPrecisePreprocessCacheDatabase();
  if (!db) {
    return;
  }
  try {
    const tx = db.transaction(PRECISE_PREPROCESS_CACHE_STORE_NAME, "readwrite");
    tx.objectStore(PRECISE_PREPROCESS_CACHE_STORE_NAME).clear();
    await waitForTransaction(tx);
  } catch {
    // Bulk cache clearing is best-effort only.
  }
}

export async function touchPersistedPrecisePreprocessSnapshot(
  entry: PersistedPrecisePreprocessCacheEntry,
): Promise<void> {
  await writePersistedPrecisePreprocessSnapshot({
    ...entry,
    lastAccessedAt: Date.now(),
  });
}
