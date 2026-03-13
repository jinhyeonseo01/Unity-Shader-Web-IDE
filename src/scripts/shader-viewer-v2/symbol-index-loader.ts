import type {
  ViewerV2Binding,
  ViewerV2BindingTableIndex,
  ViewerV2DomainIndex,
  ViewerV2DomainKind,
  ViewerV2Manifest,
  ViewerV2TypeRef,
  ViewerV2TypeTableIndex,
} from "./types";
import {
  buildHydrationCheckpointChunkKey,
  clearHydrationCheckpoint,
  isHydrationCheckpointCompatible,
  readHydrationCheckpoint,
  writeHydrationCheckpoint,
} from "./symbol-index-loader-checkpoint";
import { openSymbolTableCache, purgeStaleCacheEntries } from "./symbol-index-loader-cache";
import {
  loadCachedChunkResultForTask,
  loadChunkPayloadForTask,
  loadIndexContextsByEntries,
  mapWithConcurrency,
} from "./symbol-index-loader-transport";
import {
  createEmptyDomainBuckets,
  DEFAULT_CHUNK_FETCH_CONCURRENCY,
  type AnyChunkTask,
  type IndexContext,
  type LoadedChunkResult,
  type SymbolHydrationCheckpointPhase,
  type ViewerV2LoadedProjectSymbols,
  type ViewerV2SymbolLoadFailureKind,
  type ViewerV2SymbolLoadMessages,
  type ViewerV2SymbolLoadProgress,
  ViewerV2SymbolLoadError,
} from "./symbol-index-loader-shared";

function isDomainLoadedChunkResult(
  result: LoadedChunkResult,
): result is Extract<LoadedChunkResult, { task: { group: "domain" } }> {
  return result.task.group === "domain";
}

function isTypeLoadedChunkResult(
  result: LoadedChunkResult,
): result is Extract<LoadedChunkResult, { task: { group: "type" } }> {
  return result.task.group === "type";
}

function isBindingLoadedChunkResult(
  result: LoadedChunkResult,
): result is Extract<LoadedChunkResult, { task: { group: "binding" } }> {
  return result.task.group === "binding";
}

export type {
  ViewerV2LoadedProjectSymbols,
  ViewerV2SymbolLoadFailureKind,
  ViewerV2SymbolLoadMessages,
  ViewerV2SymbolLoadProgress,
} from "./symbol-index-loader-shared";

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

function buildChunkTasks(
  domainContextEntries: Array<{ tag: ViewerV2DomainKind; context: IndexContext<ViewerV2DomainIndex> }>,
  typeContexts: Array<IndexContext<ViewerV2TypeTableIndex>>,
  bindingContexts: Array<IndexContext<ViewerV2BindingTableIndex>>,
): AnyChunkTask[] {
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
  return tasks;
}

function aggregateChunkResults(chunkResults: LoadedChunkResult[]): {
  domains: ViewerV2LoadedProjectSymbols["domains"];
  types: ViewerV2TypeRef[];
  bindings: ViewerV2Binding[];
} {
  const domains = createEmptyDomainBuckets();
  const types: ViewerV2TypeRef[] = [];
  const bindings: ViewerV2Binding[] = [];

  for (const result of chunkResults) {
    if (isDomainLoadedChunkResult(result)) {
      const chunk = result.chunk;
      domains[result.task.domain].symbols.push(...(Array.isArray(chunk.symbols) ? chunk.symbols : []));
      domains[result.task.domain].references.push(...(Array.isArray(chunk.references) ? chunk.references : []));
      continue;
    }
    if (isTypeLoadedChunkResult(result)) {
      const chunk = result.chunk;
      types.push(...(Array.isArray(chunk.types) ? chunk.types : []));
      continue;
    }
    if (isBindingLoadedChunkResult(result)) {
      const chunk = result.chunk;
      bindings.push(...(Array.isArray(chunk.bindings) ? chunk.bindings : []));
    }
  }

  return { domains, types, bindings };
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

  const cache = await openSymbolTableCache();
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
      schemaVersion: "1",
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
  const onIndexEntryLoaded = (loadedCount: number, totalCount: number): void => {
    emitIndexMetadataProgress(onProgress, progressMessage, loadedCount, totalCount);
  };

  const domainContextEntries = await loadIndexContextsByEntries<ViewerV2DomainKind, ViewerV2DomainIndex>(
    manifest,
    domainIndexEntries.map(([domain, path]) => ({ tag: domain, path })),
    cache,
    indexProgressState,
    onIndexEntryLoaded,
  );
  const domainContexts = new Map(domainContextEntries.map((entry) => [entry.tag, entry.context] as const));

  const typeContextEntries = await loadIndexContextsByEntries<string, ViewerV2TypeTableIndex>(
    manifest,
    (manifest.typeTablePaths || []).map((path) => ({ tag: path, path })),
    cache,
    indexProgressState,
    onIndexEntryLoaded,
  );
  const typeContexts = typeContextEntries.map((entry) => entry.context);

  const bindingContextEntries = await loadIndexContextsByEntries<string, ViewerV2BindingTableIndex>(
    manifest,
    (manifest.bindingTablePaths || []).map((path) => ({ tag: path, path })),
    cache,
    indexProgressState,
    onIndexEntryLoaded,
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
    throw new ViewerV2SymbolLoadError(
      "mixedBuild",
      "inconsistent symbol build versions detected during project symbol hydration",
      {
        versionDir: manifest.versionDir,
        buildVersion: manifest.buildVersion || null,
        activeBuildVersions: checkpointActiveBuildVersions,
      },
    );
  }

  if (existingCheckpoint && !isHydrationCheckpointCompatible(existingCheckpoint, manifest.versionDir, checkpointActiveBuildVersions)) {
    clearHydrationCheckpoint(manifest.versionDir);
  }
  checkpointCompletedChunkKeys = new Set(
    isHydrationCheckpointCompatible(existingCheckpoint, manifest.versionDir, checkpointActiveBuildVersions)
      ? existingCheckpoint.completedChunkKeys
      : [],
  );

  const tasks = buildChunkTasks(domainContextEntries, typeContexts, bindingContexts);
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

  const { domains, types, bindings } = aggregateChunkResults(chunkResults);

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
    versionDir: manifest.versionDir,
    buildVersion: checkpointActiveBuildVersions[0] || manifest.buildVersion || manifest.versionDir,
    source: "schema-4.0",
  };
}
