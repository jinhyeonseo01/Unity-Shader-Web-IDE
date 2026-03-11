"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MAX_PREPROCESS_CACHE_ENTRIES = void 0;
exports.setBoundedCacheEntry = setBoundedCacheEntry;
exports.clearLocalDirectiveProgramCache = clearLocalDirectiveProgramCache;
exports.stripLineComment = stripLineComment;
exports.getLocalDirectiveProgram = getLocalDirectiveProgram;
const include_graph_utils_1 = require("../include-graph-utils");
const text_mask_1 = require("../semantic/text-mask");
exports.MAX_PREPROCESS_CACHE_ENTRIES = 320;
const localDirectiveProgramCache = new Map();
function hashString(input) {
    let hash = 2166136261;
    for (let i = 0; i < input.length; i += 1) {
        hash ^= input.charCodeAt(i);
        hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
    }
    return `h${(hash >>> 0).toString(16)}`;
}
function trimCache(cache, maxEntries = exports.MAX_PREPROCESS_CACHE_ENTRIES) {
    while (cache.size > maxEntries) {
        const firstKey = cache.keys().next().value;
        if (firstKey === undefined)
            break;
        cache.delete(firstKey);
    }
}
function setBoundedCacheEntry(cache, key, value, maxEntries = exports.MAX_PREPROCESS_CACHE_ENTRIES) {
    cache.set(key, value);
    trimCache(cache, maxEntries);
}
function clearLocalDirectiveProgramCache() {
    localDirectiveProgramCache.clear();
}
function stripLineComment(line) {
    const idx = line.indexOf("//");
    return idx >= 0 ? line.slice(0, idx) : line;
}
function fingerprintIncludeGraphForFile(includeGraph, fileId) {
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
function getLocalDirectiveProgram(params) {
    const normalizedSource = params.source.replace(/\r\n/g, "\n");
    const sourceHash = hashString(normalizedSource);
    const includeFingerprint = fingerprintIncludeGraphForFile(params.includeGraph, params.fileId);
    const cacheKey = `${params.fileId}\u0000${sourceHash}\u0000${includeFingerprint}`;
    const cached = localDirectiveProgramCache.get(cacheKey);
    if (cached) {
        return cached;
    }
    const next = {
        fileId: params.fileId,
        sourceHash,
        lines: (0, text_mask_1.maskCommentsPreserveLayout)(normalizedSource).split("\n"),
        includeLookup: (0, include_graph_utils_1.buildIncludeLookup)(params.includeGraph || [], params.fileId),
    };
    setBoundedCacheEntry(localDirectiveProgramCache, cacheKey, next);
    return next;
}
