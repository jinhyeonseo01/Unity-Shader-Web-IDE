import type {
  ViewerV2Binding,
  ViewerV2BindingTableChunk,
  ViewerV2BindingTableIndex,
  ViewerV2ChunkEntry,
  ViewerV2DomainChunk,
  ViewerV2DomainIndex,
  ViewerV2DomainKind,
  ViewerV2Reference,
  ViewerV2Symbol,
  ViewerV2TypeRef,
  ViewerV2TypeTableChunk,
  ViewerV2TypeTableIndex,
} from "./types";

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
  versionDir: string;
  buildVersion: string;
  source: "schema-4.0";
};

export type ViewerV2SymbolLoadMessages = {
  indexMetadata: (loaded: number, total: number) => string;
  chunkPayloads: () => string;
  chunks: (loaded: number, total: number) => string;
};

export type ViewerV2SymbolLoadFailureKind =
  | "indexFetch"
  | "chunkFetch"
  | "mixedBuild"
  | "missingChunkEntries"
  | "invalidPayload"
  | "servedTreeMismatch";

export type ViewerV2SymbolLoadFailureDetail = {
  requestPath?: string;
  statusCode?: number | null;
  missingPaths?: string[];
  succeededPaths?: string[];
  versionDir?: string;
  buildVersion?: string | null;
  activeBuildVersions?: string[];
  group?: "domain" | "type" | "binding";
  domain?: ViewerV2DomainKind;
};

export class ViewerV2SymbolLoadError extends Error {
  readonly kind: ViewerV2SymbolLoadFailureKind;
  readonly detail: ViewerV2SymbolLoadFailureDetail;
  override readonly cause?: unknown;

  constructor(
    kind: ViewerV2SymbolLoadFailureKind,
    message: string,
    detail: ViewerV2SymbolLoadFailureDetail = {},
    cause?: unknown,
  ) {
    super(message);
    this.name = "ViewerV2SymbolLoadError";
    this.kind = kind;
    this.detail = detail;
    this.cause = cause;
  }
}

export function isViewerV2SymbolLoadError(error: unknown): error is ViewerV2SymbolLoadError {
  return error instanceof ViewerV2SymbolLoadError;
}

export function extractFetchStatusCode(error: unknown): number | null {
  const message = error instanceof Error ? error.message : String(error || "");
  const match = /\((\d{3})\)\s*$/.exec(message);
  if (!match) return null;
  const parsed = Number(match[1]);
  return Number.isFinite(parsed) ? parsed : null;
}

export type CachedJsonEntry<T> = {
  data: T;
  cachedAt: number;
};

export type ChunkedIndex = {
  chunks: ViewerV2ChunkEntry[];
  buildVersion?: string;
  versionDir?: string;
};

export type IndexContext<TIndex extends ChunkedIndex> = {
  indexPath: string;
  index: TIndex;
  networkIndex: TIndex | null;
  cachedIndex: CachedJsonEntry<TIndex> | null;
  cache: Cache | null;
  activeBuildVersion: string;
  shouldRefreshChunks: boolean;
};

export type ChunkTask<TIndex extends ChunkedIndex> = {
  key: string;
  context: IndexContext<TIndex>;
  chunk: ViewerV2ChunkEntry;
  group: "domain" | "type" | "binding";
  domain?: ViewerV2DomainKind;
};

export type DomainChunkTask = ChunkTask<ViewerV2DomainIndex> & {
  group: "domain";
  domain: ViewerV2DomainKind;
};

export type TypeChunkTask = ChunkTask<ViewerV2TypeTableIndex> & {
  group: "type";
};

export type BindingChunkTask = ChunkTask<ViewerV2BindingTableIndex> & {
  group: "binding";
};

export type AnyChunkTask = DomainChunkTask | TypeChunkTask | BindingChunkTask;

export type LoadedChunkResult =
  | { task: DomainChunkTask; chunk: ViewerV2DomainChunk }
  | { task: TypeChunkTask; chunk: ViewerV2TypeTableChunk }
  | { task: BindingChunkTask; chunk: ViewerV2BindingTableChunk };

export const SYMBOL_TABLE_CACHE_NAME = "shader-viewer.symbol-table.v2";
export const SYMBOL_TABLE_CACHE_TTL_MS = 60 * 60 * 1000;
export const INDEX_CACHE_KEY_PREFIX = "https://shader-viewer.local/v2/schema4/index/";
export const CHUNK_CACHE_KEY_PREFIX = "https://shader-viewer.local/v2/schema4/chunk/";
export const SYMBOL_HYDRATION_CHECKPOINT_STORAGE_KEY_PREFIX = "shader-viewer-v2.symbol-hydration.v1";
export const SYMBOL_HYDRATION_CHECKPOINT_SCHEMA_VERSION = "1" as const;
export const DEFAULT_CHUNK_FETCH_CONCURRENCY = 6;
export const DEFAULT_NETWORK_RETRY_COUNT = 2;
export const NETWORK_RETRY_BASE_DELAY_MS = 180;

export type SymbolHydrationCheckpointPhase = "chunks" | "aborted";

export type SymbolHydrationCheckpoint = {
  schemaVersion: typeof SYMBOL_HYDRATION_CHECKPOINT_SCHEMA_VERSION;
  versionDir: string;
  phase: SymbolHydrationCheckpointPhase;
  activeBuildVersions: string[];
  completedChunkKeys: string[];
  updatedAt: string;
  failureReason?: string | null;
};

export function encodeCacheSegment(value: string): string {
  return encodeURIComponent(String(value || ""));
}

export function buildIndexCacheKey(indexPath: string): string {
  return `${INDEX_CACHE_KEY_PREFIX}${encodeCacheSegment(indexPath)}`;
}

export function buildChunkCacheKey(buildVersion: string, chunkPath: string): string {
  return `${CHUNK_CACHE_KEY_PREFIX}${encodeCacheSegment(buildVersion)}/${encodeCacheSegment(chunkPath)}`;
}

export function buildChunkCachePrefix(buildVersion: string): string {
  return `${CHUNK_CACHE_KEY_PREFIX}${encodeCacheSegment(buildVersion)}/`;
}

export function resolveBuildVersion(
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

export function isChunkEntryValid(entry: ViewerV2ChunkEntry | null | undefined): entry is ViewerV2ChunkEntry {
  return !!entry
    && typeof entry.chunkKey === "string"
    && entry.chunkKey.trim().length > 0
    && typeof entry.path === "string"
    && entry.path.trim().length > 0
    && Number.isFinite(Number(entry.entryCount || 0))
    && Number(entry.entryCount || 0) >= 0;
}

export function isIndexPayloadValid<TIndex extends { chunks: ViewerV2ChunkEntry[]; versionDir?: string }>(
  value: unknown,
): value is TIndex {
  if (!value || typeof value !== "object") {
    return false;
  }
  const candidate = value as { versionDir?: unknown; chunks?: unknown };
  return typeof candidate.versionDir === "string"
    && Array.isArray(candidate.chunks)
    && candidate.chunks.length > 0
    && candidate.chunks.every((chunk) => isChunkEntryValid(chunk as ViewerV2ChunkEntry | null | undefined));
}

export function validateChunkBuildIdentity(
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

export function isDomainChunkValid(
  task: DomainChunkTask,
  payload: unknown,
): payload is ViewerV2DomainChunk {
  if (!payload || typeof payload !== "object") {
    return false;
  }
  const candidate = payload as Partial<ViewerV2DomainChunk>;
  return candidate.schemaVersion === "4.0"
    && candidate.kind === "shader-viewer-domain-chunk-v4"
    && candidate.domain === task.domain
    && Array.isArray(candidate.symbols)
    && Array.isArray(candidate.references)
    && validateChunkBuildIdentity(task, candidate);
}

export function isTypeChunkValid(
  task: TypeChunkTask,
  payload: unknown,
): payload is ViewerV2TypeTableChunk {
  if (!payload || typeof payload !== "object") {
    return false;
  }
  const candidate = payload as Partial<ViewerV2TypeTableChunk>;
  return candidate.schemaVersion === "4.0"
    && candidate.kind === "shader-viewer-type-table-chunk-v4"
    && Array.isArray(candidate.types)
    && validateChunkBuildIdentity(task, candidate);
}

export function isBindingChunkValid(
  task: BindingChunkTask,
  payload: unknown,
): payload is ViewerV2BindingTableChunk {
  if (!payload || typeof payload !== "object") {
    return false;
  }
  const candidate = payload as Partial<ViewerV2BindingTableChunk>;
  return candidate.schemaVersion === "4.0"
    && candidate.kind === "shader-viewer-binding-table-chunk-v4"
    && Array.isArray(candidate.bindings)
    && validateChunkBuildIdentity(task, candidate);
}

export function createEmptyDomainBuckets(): Record<ViewerV2DomainKind, { symbols: ViewerV2Symbol[]; references: ViewerV2Reference[] }> {
  return {
    macro: { symbols: [], references: [] },
    include: { symbols: [], references: [] },
    type: { symbols: [], references: [] },
    value: { symbols: [], references: [] },
  };
}
