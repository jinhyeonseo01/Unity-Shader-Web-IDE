import { loadProjectSymbolsWithCache, type ViewerV2SymbolLoadProgress } from "../../src/scripts/shader-viewer-v2/symbol-index-loader";
import {
  readHydrationCheckpoint,
  writeHydrationCheckpoint,
} from "../../src/scripts/shader-viewer-v2/symbol-index-loader-checkpoint";
import { SYMBOL_TABLE_CACHE_NAME } from "../../src/scripts/shader-viewer-v2/symbol-index-loader-shared";
import {
  buildChunkCacheKey,
  buildIndexCacheKey,
  isViewerV2SymbolLoadError,
} from "../../src/scripts/shader-viewer-v2/symbol-index-loader-shared";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

class MemoryStorage {
  private readonly entries = new Map<string, string>();

  getItem(key: string): string | null {
    return this.entries.has(key) ? this.entries.get(key) || null : null;
  }

  setItem(key: string, value: string): void {
    this.entries.set(String(key), String(value));
  }

  removeItem(key: string): void {
    this.entries.delete(String(key));
  }
}

class MemoryCache {
  private readonly entries = new Map<string, Response>();

  async match(request: string | Request): Promise<Response | undefined> {
    const key = typeof request === "string" ? request : request.url;
    return this.entries.get(key)?.clone();
  }

  async put(request: string | Request, response: Response): Promise<void> {
    const key = typeof request === "string" ? request : request.url;
    this.entries.set(key, response.clone());
  }

  async delete(request: string | Request): Promise<boolean> {
    const key = typeof request === "string" ? request : request.url;
    return this.entries.delete(key);
  }

  async keys(): Promise<Request[]> {
    return [...this.entries.keys()].map((url) => new Request(url));
  }
}

class MemoryCacheStorage {
  private readonly cachesByName = new Map<string, MemoryCache>();

  async open(name: string): Promise<MemoryCache> {
    let cache = this.cachesByName.get(name);
    if (!cache) {
      cache = new MemoryCache();
      this.cachesByName.set(name, cache);
    }
    return cache;
  }

  async delete(name: string): Promise<boolean> {
    return this.cachesByName.delete(name);
  }

  async has(name: string): Promise<boolean> {
    return this.cachesByName.has(name);
  }

  async keys(): Promise<string[]> {
    return [...this.cachesByName.keys()];
  }

  async match(request: string | Request): Promise<Response | undefined> {
    for (const cache of this.cachesByName.values()) {
      const response = await cache.match(request);
      if (response) {
        return response;
      }
    }
    return undefined;
  }
}

type FetchPlan =
  | { kind: "json"; body: unknown; status?: number }
  | { kind: "status"; status: number; body?: unknown }
  | { kind: "error"; error: Error };

class FetchHarness {
  private readonly plans = new Map<string, FetchPlan[]>();
  private readonly counts = new Map<string, number>();

  register(url: string, ...plans: FetchPlan[]): void {
    this.plans.set(url, [...plans]);
  }

  getCount(url: string): number {
    return Number(this.counts.get(url) || 0);
  }

  fetch = async (input: string | URL | Request): Promise<Response> => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    this.counts.set(url, this.getCount(url) + 1);
    const queue = this.plans.get(url);
    if (!queue || queue.length === 0) {
      throw new Error(`unexpected fetch: ${url}`);
    }
    const plan = queue.length > 1 ? queue.shift()! : queue[0];
    if (plan.kind === "error") {
      throw plan.error;
    }
    const status = plan.status ?? 200;
    return new Response(
      plan.body === undefined ? null : JSON.stringify(plan.body),
      {
        status,
        headers: {
          "content-type": "application/json",
        },
      },
    );
  };
}

type InstalledEnvironment = {
  cacheStorage: MemoryCacheStorage;
  fetchHarness: FetchHarness;
  storage: MemoryStorage;
  restore: () => void;
};

function installEnvironment(): InstalledEnvironment {
  const previousWindow = (globalThis as typeof globalThis & { window?: unknown }).window;
  const previousFetch = globalThis.fetch;
  const previousCaches = (globalThis as typeof globalThis & { caches?: unknown }).caches;

  const storage = new MemoryStorage();
  const cacheStorage = new MemoryCacheStorage();
  const fetchHarness = new FetchHarness();
  const windowValue = {
    sessionStorage: storage,
    caches: cacheStorage,
  } as unknown as Window & typeof globalThis;

  (globalThis as typeof globalThis & { window?: unknown }).window = windowValue;
  (globalThis as typeof globalThis & { caches?: unknown }).caches = cacheStorage as unknown as CacheStorage;
  globalThis.fetch = fetchHarness.fetch as typeof fetch;

  return {
    cacheStorage,
    fetchHarness,
    storage,
    restore() {
      (globalThis as typeof globalThis & { window?: unknown }).window = previousWindow;
      (globalThis as typeof globalThis & { caches?: unknown }).caches = previousCaches;
      globalThis.fetch = previousFetch;
    },
  };
}

async function withEnvironment(run: (env: InstalledEnvironment) => Promise<void>): Promise<void> {
  const env = installEnvironment();
  try {
    await run(env);
  } finally {
    env.restore();
  }
}

function createDataset(options?: {
  buildOverrides?: Partial<Record<"macro" | "include" | "type" | "value" | "typeTable" | "bindingTable", string>>;
}): {
  versionDir: string;
  buildVersion: string;
  manifest: Record<string, unknown>;
  paths: {
    domainIndexPaths: Record<"macro" | "include" | "type" | "value", string>;
    typeIndexPath: string;
    bindingIndexPath: string;
    domainChunkPaths: Record<"macro" | "include" | "type" | "value", string>;
    typeChunkPath: string;
    bindingChunkPath: string;
  };
  indexPayloads: Record<string, Record<string, unknown>>;
  chunkPayloads: Record<string, Record<string, unknown>>;
} {
  const versionDir = "test-version";
  const buildVersion = "build-a";
  const domainIndexPaths = {
    macro: "/generated/schema4/macro-index.json",
    include: "/generated/schema4/include-index.json",
    type: "/generated/schema4/type-index.json",
    value: "/generated/schema4/value-index.json",
  } as const;
  const typeIndexPath = "/generated/schema4/type-table-index.json";
  const bindingIndexPath = "/generated/schema4/binding-table-index.json";
  const domainChunkPaths = {
    macro: "/generated/schema4/macro-chunk.json",
    include: "/generated/schema4/include-chunk.json",
    type: "/generated/schema4/type-chunk.json",
    value: "/generated/schema4/value-chunk.json",
  } as const;
  const typeChunkPath = "/generated/schema4/type-table-chunk.json";
  const bindingChunkPath = "/generated/schema4/binding-table-chunk.json";
  const buildOverrides = options?.buildOverrides || {};

  const indexPayloads: Record<string, Record<string, unknown>> = {
    [domainIndexPaths.macro]: {
      versionDir,
      buildVersion: buildOverrides.macro || buildVersion,
      chunks: [{ chunkKey: "macro-chunk", path: domainChunkPaths.macro, entryCount: 1, byteSize: 12 }],
    },
    [domainIndexPaths.include]: {
      versionDir,
      buildVersion: buildOverrides.include || buildVersion,
      chunks: [{ chunkKey: "include-chunk", path: domainChunkPaths.include, entryCount: 1, byteSize: 18 }],
    },
    [domainIndexPaths.type]: {
      versionDir,
      buildVersion: buildOverrides.type || buildVersion,
      chunks: [{ chunkKey: "type-chunk", path: domainChunkPaths.type, entryCount: 1, byteSize: 21 }],
    },
    [domainIndexPaths.value]: {
      versionDir,
      buildVersion: buildOverrides.value || buildVersion,
      chunks: [{ chunkKey: "value-chunk", path: domainChunkPaths.value, entryCount: 1, byteSize: 28 }],
    },
    [typeIndexPath]: {
      versionDir,
      buildVersion: buildOverrides.typeTable || buildVersion,
      chunks: [{ chunkKey: "type-table-chunk", path: typeChunkPath, entryCount: 1, byteSize: 14 }],
    },
    [bindingIndexPath]: {
      versionDir,
      buildVersion: buildOverrides.bindingTable || buildVersion,
      chunks: [{ chunkKey: "binding-table-chunk", path: bindingChunkPath, entryCount: 1, byteSize: 10 }],
    },
  };

  const chunkPayloads: Record<string, Record<string, unknown>> = {
    [domainChunkPaths.macro]: {
      schemaVersion: "4.0",
      kind: "shader-viewer-domain-chunk-v4",
      domain: "macro",
      versionDir,
      buildVersion: buildOverrides.macro || buildVersion,
      chunkKey: "macro-chunk",
      symbols: [{ name: "MACRO_SYMBOL_NETWORK" }],
      references: [],
    },
    [domainChunkPaths.include]: {
      schemaVersion: "4.0",
      kind: "shader-viewer-domain-chunk-v4",
      domain: "include",
      versionDir,
      buildVersion: buildOverrides.include || buildVersion,
      chunkKey: "include-chunk",
      symbols: [{ name: "INCLUDE_SYMBOL_NETWORK" }],
      references: [],
    },
    [domainChunkPaths.type]: {
      schemaVersion: "4.0",
      kind: "shader-viewer-domain-chunk-v4",
      domain: "type",
      versionDir,
      buildVersion: buildOverrides.type || buildVersion,
      chunkKey: "type-chunk",
      symbols: [{ name: "TYPE_SYMBOL_NETWORK" }],
      references: [],
    },
    [domainChunkPaths.value]: {
      schemaVersion: "4.0",
      kind: "shader-viewer-domain-chunk-v4",
      domain: "value",
      versionDir,
      buildVersion: buildOverrides.value || buildVersion,
      chunkKey: "value-chunk",
      symbols: [{ name: "VALUE_SYMBOL_NETWORK" }],
      references: [{ refKind: "read" }],
    },
    [typeChunkPath]: {
      schemaVersion: "4.0",
      kind: "shader-viewer-type-table-chunk-v4",
      versionDir,
      buildVersion: buildOverrides.typeTable || buildVersion,
      chunkKey: "type-table-chunk",
      types: [{ name: "float4" }],
    },
    [bindingChunkPath]: {
      schemaVersion: "4.0",
      kind: "shader-viewer-binding-table-chunk-v4",
      versionDir,
      buildVersion: buildOverrides.bindingTable || buildVersion,
      chunkKey: "binding-table-chunk",
      bindings: [{ name: "_MainTex" }],
    },
  };

  return {
    versionDir,
    buildVersion,
    manifest: {
      versionDir,
      buildVersion,
      domainIndexPaths,
      typeTablePaths: [typeIndexPath],
      bindingTablePaths: [bindingIndexPath],
    },
    paths: {
      domainIndexPaths,
      typeIndexPath,
      bindingIndexPath,
      domainChunkPaths,
      typeChunkPath,
      bindingChunkPath,
    },
    indexPayloads,
    chunkPayloads,
  };
}

function registerDataset(
  harness: FetchHarness,
  dataset: ReturnType<typeof createDataset>,
  options?: {
    omitPaths?: string[];
    overridePlans?: Record<string, FetchPlan[]>;
  },
): void {
  const omitPaths = new Set(options?.omitPaths || []);
  for (const [url, payload] of Object.entries(dataset.indexPayloads)) {
    if (omitPaths.has(url)) continue;
    const override = options?.overridePlans?.[url];
    if (override) {
      harness.register(url, ...override);
      continue;
    }
    harness.register(url, { kind: "json", body: payload });
  }
  for (const [url, payload] of Object.entries(dataset.chunkPayloads)) {
    if (omitPaths.has(url)) continue;
    const override = options?.overridePlans?.[url];
    if (override) {
      harness.register(url, ...override);
      continue;
    }
    harness.register(url, { kind: "json", body: payload });
  }
}

async function writeCacheEntry(
  cacheStorage: MemoryCacheStorage,
  key: string,
  payload: unknown,
  cachedAt: number = Date.now(),
): Promise<void> {
  const cache = await cacheStorage.open(SYMBOL_TABLE_CACHE_NAME);
  await cache.put(key, new Response(JSON.stringify(payload), {
    headers: {
      "content-type": "application/json",
      "x-svv2-cached-at": String(cachedAt),
    },
  }));
}

function assertChunkProgressSequence(progressEvents: ViewerV2SymbolLoadProgress[]): void {
  const firstChunkIndex = progressEvents.findIndex((item) => item.phase === "chunks");
  assert(firstChunkIndex > 0, "progress must emit index updates before chunk updates");
  assert(
    progressEvents.slice(0, firstChunkIndex).every((item) => item.phase === "index"),
    "progress must keep all index metadata events before chunk events",
  );
  assert(
    progressEvents.slice(firstChunkIndex).every((item) => item.phase === "chunks"),
    "progress must not return to index phase after chunk loading begins",
  );

  const chunkEvents = progressEvents.slice(firstChunkIndex);
  assert(chunkEvents.length > 0, "progress must emit chunk phase events");
  assert(
    chunkEvents.every((event, index) => index === 0 || event.loadedChunks >= chunkEvents[index - 1].loadedChunks),
    "chunk progress loaded count must stay monotonic",
  );
  assert(
    chunkEvents.every((event, index) => index === 0 || event.loadedBytes >= chunkEvents[index - 1].loadedBytes),
    "chunk progress loaded bytes must stay monotonic",
  );
  const finalEvent = chunkEvents.at(-1);
  assert(finalEvent?.loadedChunks === finalEvent?.totalChunks, "final chunk progress must reach total chunks");
  assert(finalEvent?.loadedBytes === finalEvent?.totalBytes, "final chunk progress must reach total bytes");
}

async function testInvalidCachedPayloadFallsBackToNetwork(): Promise<void> {
  await withEnvironment(async (env) => {
    const dataset = createDataset();
    registerDataset(env.fetchHarness, dataset);

    await writeCacheEntry(
      env.cacheStorage,
      buildIndexCacheKey(dataset.paths.domainIndexPaths.macro),
      { versionDir: "invalid", chunks: [] },
    );
    await writeCacheEntry(
      env.cacheStorage,
      buildChunkCacheKey(dataset.buildVersion, dataset.paths.domainChunkPaths.macro),
      {
        schemaVersion: "4.0",
        kind: "shader-viewer-domain-chunk-v4",
        domain: "macro",
        versionDir: "invalid",
        buildVersion: "invalid",
        chunkKey: "wrong-chunk",
        symbols: [{ name: "MACRO_SYMBOL_INVALID_CACHE" }],
        references: [],
      },
    );

    const result = await loadProjectSymbolsWithCache(dataset.manifest as never);
    assert(result.domains.macro.symbols[0]?.name === "MACRO_SYMBOL_NETWORK", "loader must replace invalid cached macro payloads with network data");
    assert(env.fetchHarness.getCount(dataset.paths.domainIndexPaths.macro) > 0, "loader must fetch a replacement index when cached index identity is invalid");
    assert(env.fetchHarness.getCount(dataset.paths.domainChunkPaths.macro) > 0, "loader must fetch a replacement chunk when cached chunk identity is invalid");
  });
}

async function testMixedBuildVersionsAbortBeforeAggregation(): Promise<void> {
  await withEnvironment(async (env) => {
    const dataset = createDataset({
      buildOverrides: {
        typeTable: "build-b",
      },
    });
    registerDataset(env.fetchHarness, dataset);

    let threw = false;
    try {
      await loadProjectSymbolsWithCache(dataset.manifest as never);
    } catch (error) {
      threw = true;
      assert(
        isViewerV2SymbolLoadError(error)
          && error.kind === "mixedBuild"
          && String(error).includes("inconsistent symbol build versions"),
        "loader must surface the mixed-build hydration abort",
      );
    }
    assert(threw, "loader must reject mixed build versions");
    const checkpoint = readHydrationCheckpoint(dataset.versionDir);
    assert(checkpoint?.phase === "aborted", "loader must persist an aborted hydration checkpoint on mixed build versions");
    assert(
      String(checkpoint?.failureReason || "").includes("inconsistent symbol build versions"),
      "loader must record the mixed-build failure reason in the checkpoint",
    );
  });
}

async function testPartialMissingIndexPathsBecomeServedTreeMismatch(): Promise<void> {
  await withEnvironment(async (env) => {
    const dataset = createDataset();
    registerDataset(env.fetchHarness, dataset, {
      overridePlans: {
        [dataset.paths.domainIndexPaths.macro]: [{ kind: "status", status: 404, body: { error: "missing" } }],
      },
    });

    let threw = false;
    try {
      await loadProjectSymbolsWithCache(dataset.manifest as never);
    } catch (error) {
      threw = true;
      assert(
        isViewerV2SymbolLoadError(error)
          && error.kind === "servedTreeMismatch"
          && Array.isArray(error.detail.missingPaths)
          && error.detail.missingPaths.includes(dataset.paths.domainIndexPaths.macro)
          && Array.isArray(error.detail.succeededPaths)
          && error.detail.succeededPaths.includes(dataset.paths.domainIndexPaths.include)
          && error.detail.succeededPaths.includes(dataset.paths.domainIndexPaths.type)
          && error.detail.succeededPaths.includes(dataset.paths.domainIndexPaths.value)
          && error.detail.buildVersion === dataset.buildVersion,
        "loader must classify partial advertised index 404s as served-tree mismatch with structured path details",
      );
    }
    assert(threw, "loader must reject partial advertised index 404s");
  });
}

async function testResumedHydrationReusesCheckpointAndClearsOnSuccess(): Promise<void> {
  await withEnvironment(async (env) => {
    const dataset = createDataset();
    registerDataset(env.fetchHarness, dataset, {
      omitPaths: [dataset.paths.domainChunkPaths.macro],
    });

    const resumedChunkKey = buildChunkCacheKey(dataset.buildVersion, dataset.paths.domainChunkPaths.macro);
    await writeCacheEntry(
      env.cacheStorage,
      resumedChunkKey,
      {
        schemaVersion: "4.0",
        kind: "shader-viewer-domain-chunk-v4",
        domain: "macro",
        versionDir: dataset.versionDir,
        buildVersion: dataset.buildVersion,
        chunkKey: "macro-chunk",
        symbols: [{ name: "MACRO_SYMBOL_RESUMED" }],
        references: [],
      },
    );
    writeHydrationCheckpoint({
      schemaVersion: "1",
      versionDir: dataset.versionDir,
      phase: "chunks",
      activeBuildVersions: [dataset.buildVersion],
      completedChunkKeys: [resumedChunkKey],
      updatedAt: new Date().toISOString(),
      failureReason: null,
    });

    const progressEvents: ViewerV2SymbolLoadProgress[] = [];
    const result = await loadProjectSymbolsWithCache(
      dataset.manifest as never,
      (progress) => {
        progressEvents.push(progress);
      },
    );

    assert(result.domains.macro.symbols[0]?.name === "MACRO_SYMBOL_RESUMED", "loader must reuse checkpointed cached chunks before scheduling network fetches");
    assert(env.fetchHarness.getCount(dataset.paths.domainChunkPaths.macro) === 0, "loader must not re-fetch completed checkpoint chunks");
    assert(readHydrationCheckpoint(dataset.versionDir) === null, "loader must clear the hydration checkpoint after a successful full load");
    assertChunkProgressSequence(progressEvents);
  });
}

async function testRefreshModeFallsBackToStaleSameBuildChunkCache(): Promise<void> {
  await withEnvironment(async (env) => {
    const dataset = createDataset();
    registerDataset(env.fetchHarness, dataset, {
      overridePlans: {
        [dataset.paths.domainChunkPaths.value]: [
          { kind: "status", status: 503, body: { error: "temporary" } },
          { kind: "status", status: 503, body: { error: "temporary" } },
          { kind: "status", status: 503, body: { error: "temporary" } },
        ],
      },
    });

    const oldCachedAt = Date.now() - (2 * 60 * 60 * 1000);
    await writeCacheEntry(
      env.cacheStorage,
      buildIndexCacheKey(dataset.paths.domainIndexPaths.value),
      dataset.indexPayloads[dataset.paths.domainIndexPaths.value],
      oldCachedAt,
    );
    await writeCacheEntry(
      env.cacheStorage,
      buildChunkCacheKey(dataset.buildVersion, dataset.paths.domainChunkPaths.value),
      {
        schemaVersion: "4.0",
        kind: "shader-viewer-domain-chunk-v4",
        domain: "value",
        versionDir: dataset.versionDir,
        buildVersion: dataset.buildVersion,
        chunkKey: "value-chunk",
        symbols: [{ name: "VALUE_SYMBOL_STALE_CACHE" }],
        references: [{ refKind: "read" }],
      },
      oldCachedAt,
    );

    const result = await loadProjectSymbolsWithCache(dataset.manifest as never);
    assert(result.domains.value.symbols[0]?.name === "VALUE_SYMBOL_STALE_CACHE", "loader must fall back to stale same-build cached chunks when refresh fetch fails");
    assert(env.fetchHarness.getCount(dataset.paths.domainChunkPaths.value) >= 3, "loader must still attempt network refresh before using stale chunk fallback");
  });
}

async function main(): Promise<void> {
  await testInvalidCachedPayloadFallsBackToNetwork();
  await testMixedBuildVersionsAbortBeforeAggregation();
  await testPartialMissingIndexPathsBecomeServedTreeMismatch();
  await testResumedHydrationReusesCheckpointAndClearsOnSuccess();
  await testRefreshModeFallsBackToStaleSameBuildChunkCache();
}

main().catch((error) => {
  process.stderr.write(`[check-symbol-index-loader.fixture] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
