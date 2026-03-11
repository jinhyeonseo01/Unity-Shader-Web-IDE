import { buildIncludeLookup, type IncludeGraphEdge, type IncludeLookup } from "../include-graph-utils";
import { maskCommentsPreserveLayout } from "../semantic/text-mask";

export type LocalDirectiveProgram = {
  fileId: string;
  sourceHash: string;
  lines: string[];
  includeLookup: IncludeLookup;
};

export const MAX_PREPROCESS_CACHE_ENTRIES = 320;

const localDirectiveProgramCache = new Map<string, LocalDirectiveProgram>();

function hashString(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return `h${(hash >>> 0).toString(16)}`;
}

function trimCache<K, V>(cache: Map<K, V>, maxEntries = MAX_PREPROCESS_CACHE_ENTRIES): void {
  while (cache.size > maxEntries) {
    const firstKey = cache.keys().next().value;
    if (firstKey === undefined) break;
    cache.delete(firstKey);
  }
}

export function setBoundedCacheEntry<K, V>(
  cache: Map<K, V>,
  key: K,
  value: V,
  maxEntries = MAX_PREPROCESS_CACHE_ENTRIES,
): void {
  cache.set(key, value);
  trimCache(cache, maxEntries);
}

export function clearLocalDirectiveProgramCache(): void {
  localDirectiveProgramCache.clear();
}

export function stripLineComment(line: string): string {
  const idx = line.indexOf("//");
  return idx >= 0 ? line.slice(0, idx) : line;
}

function fingerprintIncludeGraphForFile(includeGraph: IncludeGraphEdge[], fileId: string): string {
  const relevant = (includeGraph || [])
    .filter((edge) => String(edge.sourceFileId || edge.fileId || "").trim() === fileId)
    .map((edge) => [
      String(edge.kind || ""),
      String(edge.literal || ""),
      String(edge.target || ""),
      Number(edge.range?.start?.line || 0),
      Number(edge.range?.start?.col || 0),
      Number(edge.range?.end?.line || 0),
      Number(edge.range?.end?.col || 0),
    ].join(":"));
  return relevant.join("|");
}

export function getLocalDirectiveProgram(params: {
  fileId: string;
  source: string;
  includeGraph: IncludeGraphEdge[];
}): LocalDirectiveProgram {
  const normalizedSource = params.source.replace(/\r\n/g, "\n");
  const sourceHash = hashString(normalizedSource);
  const includeFingerprint = fingerprintIncludeGraphForFile(params.includeGraph, params.fileId);
  const cacheKey = `${params.fileId}\u0000${sourceHash}\u0000${includeFingerprint}`;
  const cached = localDirectiveProgramCache.get(cacheKey);
  if (cached) {
    return cached;
  }
  const next: LocalDirectiveProgram = {
    fileId: params.fileId,
    sourceHash,
    lines: maskCommentsPreserveLayout(normalizedSource).split("\n"),
    includeLookup: buildIncludeLookup(params.includeGraph || [], params.fileId),
  };
  setBoundedCacheEntry(localDirectiveProgramCache, cacheKey, next);
  return next;
}
