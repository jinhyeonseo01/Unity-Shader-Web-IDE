import type { ViewerV2Symbol } from "../../types";
import { normalizeMacroTokenList } from "../../highlight-macro-controls";
import { IndexStore } from "../index-store";
import type { DocumentIndex } from "../types";

function dedupeBySignature(symbols: ViewerV2Symbol[]): ViewerV2Symbol[] {
  const out: ViewerV2Symbol[] = [];
  const seenSignature = new Set<string>();
  const seenSymbol = new Set<string>();
  for (const symbol of symbols) {
    if (symbol.kind !== "function") continue;
    if (seenSymbol.has(symbol.symbolId)) continue;
    seenSymbol.add(symbol.symbolId);
    const signatureKey = `${symbol.name}::${String(symbol.signature || "").trim()}`;
    if (seenSignature.has(signatureKey)) continue;
    seenSignature.add(signatureKey);
    out.push(symbol);
  }
  return out;
}

type NameSetCacheEntry = {
  key: string;
  names: Set<string>;
};

export type ReachableTypeNameBuckets = {
  allNames: Set<string>;
  structNames: Set<string>;
  aliasOrCbufferNames: Set<string>;
};

type TypeBucketCacheEntry = {
  key: string;
  buckets: ReachableTypeNameBuckets;
};

const reachableTypeNameSetCache = new Map<string, NameSetCacheEntry>();
const reachableTypeBucketCache = new Map<string, TypeBucketCacheEntry>();
const reachableMacroNameSetCache = new Map<string, NameSetCacheEntry>();
const reachableFunctionNameSetCache = new Map<string, NameSetCacheEntry>();

function collectReachableOpenDocuments(store: IndexStore, fileId: string): DocumentIndex[] {
  const reachable = collectReachableFileIds(store, fileId);
  return store.getOpenDocuments().filter((doc) => reachable.has(doc.fileId));
}

function buildReachableSetCacheKey(
  store: IndexStore,
  doc: DocumentIndex,
  domain: "type" | "macro" | "value",
): string {
  const openDocs = collectReachableOpenDocuments(store, doc.fileId);
  const projectSnapshotId = store.getProjectSnapshotId();
  const normalizedExternalMacros = domain === "macro"
    ? normalizeMacroTokenList(store.getExternalMacros()).join(",")
    : "";
  return [
    `doc:${doc.version}:${doc.ast.sourceHash}`,
    `project:${projectSnapshotId && projectSnapshotId.trim() ? projectSnapshotId : `revision:${store.getProjectRevision()}`}`,
    `include:${store.getIncludeGraphRevision()}`,
    `domain:${domain}`,
    ...(normalizedExternalMacros ? [`external:${normalizedExternalMacros}`] : []),
    ...openDocs
      .map((openDoc) => `${openDoc.fileId}@${openDoc.version}:${openDoc.ast.sourceHash}`)
      .sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" })),
  ].join("|");
}

function readCachedNameSet(
  cache: Map<string, NameSetCacheEntry>,
  fileId: string,
  key: string,
): Set<string> | null {
  const cached = cache.get(fileId);
  if (!cached || cached.key !== key) return null;
  return cached.names;
}

function writeCachedNameSet(
  cache: Map<string, NameSetCacheEntry>,
  fileId: string,
  key: string,
  names: Set<string>,
): Set<string> {
  cache.set(fileId, { key, names });
  return names;
}

export function collectKnownTypeSet(store: IndexStore, doc: DocumentIndex | null): Set<string> {
  const set = new Set<string>(store.getTypeKeywordSet());
  if (doc) {
    for (const symbol of doc.symbols) {
      if (symbol.kind === "struct" || symbol.kind === "type-alias" || symbol.kind === "cbuffer") {
        set.add(symbol.name.toLowerCase());
      }
    }
  }
  for (const symbol of store.getDomainSymbols("type")) {
    if (symbol.kind === "struct" || symbol.kind === "type-alias" || symbol.kind === "cbuffer") {
      set.add(symbol.name.toLowerCase());
    }
  }
  return set;
}

export function collectReachableFileIds(store: IndexStore, fileId: string): Set<string> {
  const includeTargets = store.getIncludeTargetsTransitive(fileId);
  includeTargets.add(fileId);
  return includeTargets;
}

export function collectReachableFunctionCandidates(
  store: IndexStore,
  doc: DocumentIndex,
  functionName: string,
): ViewerV2Symbol[] {
  const reachable = collectReachableFileIds(store, doc.fileId);
  const local = doc.symbols.filter((symbol) => symbol.kind === "function" && symbol.name === functionName);
  const project = store.getDomainSymbolsByName("value", functionName)
    .filter((symbol) => symbol.kind === "function" && reachable.has(symbol.fileId));
  return dedupeBySignature([...local, ...project]);
}

export function collectReachableTypeNameSet(store: IndexStore, doc: DocumentIndex): Set<string> {
  return collectReachableTypeNameBuckets(store, doc).allNames;
}

export function collectReachableTypeNameBuckets(store: IndexStore, doc: DocumentIndex): ReachableTypeNameBuckets {
  const key = buildReachableSetCacheKey(store, doc, "type");
  const cachedBucket = reachableTypeBucketCache.get(doc.fileId);
  if (cachedBucket && cachedBucket.key === key) return cachedBucket.buckets;

  const reachable = collectReachableFileIds(store, doc.fileId);
  const allNames = new Set<string>();
  const structNames = new Set<string>();
  const aliasOrCbufferNames = new Set<string>();
  const push = (kind: ViewerV2Symbol["kind"], value: string | null | undefined) => {
    const normalized = String(value || "").trim().toLowerCase();
    if (!normalized) return;
    allNames.add(normalized);
    if (kind === "struct") structNames.add(normalized);
    else if (kind === "type-alias" || kind === "cbuffer") aliasOrCbufferNames.add(normalized);
  };

  for (const fileId of reachable) {
    for (const symbol of store.getDomainSymbolsByFileId("type", fileId)) {
      if (symbol.kind !== "struct" && symbol.kind !== "type-alias" && symbol.kind !== "cbuffer") continue;
      push(symbol.kind, symbol.name);
    }
  }
  for (const openDoc of collectReachableOpenDocuments(store, doc.fileId)) {
    for (const symbol of openDoc.symbols) {
      if (symbol.kind !== "struct" && symbol.kind !== "type-alias" && symbol.kind !== "cbuffer") continue;
      push(symbol.kind, symbol.name);
    }
  }

  const buckets: ReachableTypeNameBuckets = {
    allNames,
    structNames,
    aliasOrCbufferNames,
  };
  reachableTypeBucketCache.set(doc.fileId, { key, buckets });
  writeCachedNameSet(reachableTypeNameSetCache, doc.fileId, key, allNames);
  return buckets;
}

export function collectReachableMacroNameSet(store: IndexStore, doc: DocumentIndex): Set<string> {
  const key = buildReachableSetCacheKey(store, doc, "macro");
  const cached = readCachedNameSet(reachableMacroNameSetCache, doc.fileId, key);
  if (cached) return cached;

  const reachable = collectReachableFileIds(store, doc.fileId);
  const names = new Set<string>();
  const push = (value: string | null | undefined) => {
    const normalized = String(value || "").trim().toLowerCase();
    if (!normalized) return;
    names.add(normalized);
  };

  for (const fileId of reachable) {
    for (const symbol of store.getDomainSymbolsByFileId("macro", fileId)) {
      if (symbol.kind !== "macro") continue;
      push(symbol.name);
    }
  }
  for (const defineName of doc.preprocess.defines) {
    push(defineName);
  }
  for (const openDoc of collectReachableOpenDocuments(store, doc.fileId)) {
    for (const symbol of openDoc.symbols) {
      if (symbol.kind !== "macro") continue;
      push(symbol.name);
    }
    for (const defineName of openDoc.preprocess.defines) {
      push(defineName);
    }
  }

  return writeCachedNameSet(reachableMacroNameSetCache, doc.fileId, key, names);
}

export function collectReachableFunctionNameSet(store: IndexStore, doc: DocumentIndex): Set<string> {
  const key = buildReachableSetCacheKey(store, doc, "value");
  const cached = readCachedNameSet(reachableFunctionNameSetCache, doc.fileId, key);
  if (cached) return cached;

  const reachable = collectReachableFileIds(store, doc.fileId);
  const names = new Set<string>();
  const push = (value: string | null | undefined) => {
    const normalized = String(value || "").trim().toLowerCase();
    if (!normalized) return;
    names.add(normalized);
  };

  for (const fileId of reachable) {
    for (const symbol of store.getDomainSymbolsByFileId("value", fileId)) {
      if (symbol.kind !== "function" && symbol.kind !== "intrinsic") continue;
      push(symbol.name);
    }
  }
  for (const openDoc of collectReachableOpenDocuments(store, doc.fileId)) {
    for (const symbol of openDoc.symbols) {
      if (symbol.kind !== "function" && symbol.kind !== "intrinsic") continue;
      push(symbol.name);
    }
  }

  return writeCachedNameSet(reachableFunctionNameSetCache, doc.fileId, key, names);
}
