"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.collectKnownTypeSet = collectKnownTypeSet;
exports.collectReachableFileIds = collectReachableFileIds;
exports.collectReachableFunctionCandidates = collectReachableFunctionCandidates;
exports.collectReachableTypeNameSet = collectReachableTypeNameSet;
exports.collectReachableTypeNameBuckets = collectReachableTypeNameBuckets;
exports.collectReachableMacroNameSet = collectReachableMacroNameSet;
exports.collectReachableFunctionNameSet = collectReachableFunctionNameSet;
function dedupeBySignature(symbols) {
    const out = [];
    const seenSignature = new Set();
    const seenSymbol = new Set();
    for (const symbol of symbols) {
        if (symbol.kind !== "function")
            continue;
        if (seenSymbol.has(symbol.symbolId))
            continue;
        seenSymbol.add(symbol.symbolId);
        const signatureKey = `${symbol.name}::${String(symbol.signature || "").trim()}`;
        if (seenSignature.has(signatureKey))
            continue;
        seenSignature.add(signatureKey);
        out.push(symbol);
    }
    return out;
}
const reachableTypeNameSetCache = new Map();
const reachableTypeBucketCache = new Map();
const reachableMacroNameSetCache = new Map();
const reachableFunctionNameSetCache = new Map();
function collectReachableOpenDocuments(store, fileId) {
    const reachable = collectReachableFileIds(store, fileId);
    return store.getOpenDocuments().filter((doc) => reachable.has(doc.fileId));
}
function buildReachableSetCacheKey(store, doc, domain) {
    const openDocs = collectReachableOpenDocuments(store, doc.fileId);
    return [
        `doc:${doc.version}:${doc.ast.sourceHash}`,
        `project:${store.getProjectRevision()}`,
        `domain:${domain}:${store.getDomainSymbols(domain).length}`,
        ...openDocs
            .map((openDoc) => `${openDoc.fileId}@${openDoc.version}:${openDoc.ast.sourceHash}`)
            .sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" })),
    ].join("|");
}
function readCachedNameSet(cache, fileId, key) {
    const cached = cache.get(fileId);
    if (!cached || cached.key !== key)
        return null;
    return cached.names;
}
function writeCachedNameSet(cache, fileId, key, names) {
    cache.set(fileId, { key, names });
    return names;
}
function collectKnownTypeSet(store, doc) {
    const set = new Set(store.getTypeKeywordSet());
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
function collectReachableFileIds(store, fileId) {
    const includeTargets = store.getIncludeTargetsTransitive(fileId);
    includeTargets.add(fileId);
    return includeTargets;
}
function collectReachableFunctionCandidates(store, doc, functionName) {
    const reachable = collectReachableFileIds(store, doc.fileId);
    const local = doc.symbols.filter((symbol) => symbol.kind === "function" && symbol.name === functionName);
    const project = store.getDomainSymbolsByName("value", functionName)
        .filter((symbol) => symbol.kind === "function" && reachable.has(symbol.fileId));
    return dedupeBySignature([...local, ...project]);
}
function collectReachableTypeNameSet(store, doc) {
    return collectReachableTypeNameBuckets(store, doc).allNames;
}
function collectReachableTypeNameBuckets(store, doc) {
    const key = buildReachableSetCacheKey(store, doc, "type");
    const cachedBucket = reachableTypeBucketCache.get(doc.fileId);
    if (cachedBucket && cachedBucket.key === key)
        return cachedBucket.buckets;
    const reachable = collectReachableFileIds(store, doc.fileId);
    const allNames = new Set();
    const structNames = new Set();
    const aliasOrCbufferNames = new Set();
    const push = (kind, value) => {
        const normalized = String(value || "").trim().toLowerCase();
        if (!normalized)
            return;
        allNames.add(normalized);
        if (kind === "struct")
            structNames.add(normalized);
        else if (kind === "type-alias" || kind === "cbuffer")
            aliasOrCbufferNames.add(normalized);
    };
    for (const fileId of reachable) {
        for (const symbol of store.getDomainSymbolsByFileId("type", fileId)) {
            if (symbol.kind !== "struct" && symbol.kind !== "type-alias" && symbol.kind !== "cbuffer")
                continue;
            push(symbol.kind, symbol.name);
        }
    }
    for (const openDoc of collectReachableOpenDocuments(store, doc.fileId)) {
        for (const symbol of openDoc.symbols) {
            if (symbol.kind !== "struct" && symbol.kind !== "type-alias" && symbol.kind !== "cbuffer")
                continue;
            push(symbol.kind, symbol.name);
        }
    }
    const buckets = {
        allNames,
        structNames,
        aliasOrCbufferNames,
    };
    reachableTypeBucketCache.set(doc.fileId, { key, buckets });
    writeCachedNameSet(reachableTypeNameSetCache, doc.fileId, key, allNames);
    return buckets;
}
function collectReachableMacroNameSet(store, doc) {
    const key = buildReachableSetCacheKey(store, doc, "macro");
    const cached = readCachedNameSet(reachableMacroNameSetCache, doc.fileId, key);
    if (cached)
        return cached;
    const reachable = collectReachableFileIds(store, doc.fileId);
    const names = new Set();
    const push = (value) => {
        const normalized = String(value || "").trim().toLowerCase();
        if (!normalized)
            return;
        names.add(normalized);
    };
    for (const fileId of reachable) {
        for (const symbol of store.getDomainSymbolsByFileId("macro", fileId)) {
            if (symbol.kind !== "macro")
                continue;
            push(symbol.name);
        }
    }
    for (const defineName of doc.preprocess.defines) {
        push(defineName);
    }
    for (const openDoc of collectReachableOpenDocuments(store, doc.fileId)) {
        for (const symbol of openDoc.symbols) {
            if (symbol.kind !== "macro")
                continue;
            push(symbol.name);
        }
        for (const defineName of openDoc.preprocess.defines) {
            push(defineName);
        }
    }
    return writeCachedNameSet(reachableMacroNameSetCache, doc.fileId, key, names);
}
function collectReachableFunctionNameSet(store, doc) {
    const key = buildReachableSetCacheKey(store, doc, "value");
    const cached = readCachedNameSet(reachableFunctionNameSetCache, doc.fileId, key);
    if (cached)
        return cached;
    const reachable = collectReachableFileIds(store, doc.fileId);
    const names = new Set();
    const push = (value) => {
        const normalized = String(value || "").trim().toLowerCase();
        if (!normalized)
            return;
        names.add(normalized);
    };
    for (const fileId of reachable) {
        for (const symbol of store.getDomainSymbolsByFileId("value", fileId)) {
            if (symbol.kind !== "function" && symbol.kind !== "intrinsic")
                continue;
            push(symbol.name);
        }
    }
    for (const openDoc of collectReachableOpenDocuments(store, doc.fileId)) {
        for (const symbol of openDoc.symbols) {
            if (symbol.kind !== "function" && symbol.kind !== "intrinsic")
                continue;
            push(symbol.name);
        }
    }
    return writeCachedNameSet(reachableFunctionNameSetCache, doc.fileId, key, names);
}
