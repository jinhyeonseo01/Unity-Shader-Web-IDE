"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeRange = makeRange;
exports.stripLineComment = stripLineComment;
exports.symbolId = symbolId;
exports.normalizeSymbolTypeName = normalizeSymbolTypeName;
exports.toTypeRefId = toTypeRefId;
exports.countBraces = countBraces;
exports.hashString = hashString;
exports.escapeRegExp = escapeRegExp;
function makeRange(startLine, startCol, endLine, endCol) {
    return {
        start: { line: startLine, col: startCol },
        end: { line: endLine, col: endCol },
    };
}
function stripLineComment(line) {
    const idx = line.indexOf("//");
    return idx >= 0 ? line.slice(0, idx) : line;
}
function symbolId(kind, name, fileId, line, col) {
    return `symv2:${kind}:${name}:${fileId}:${line}:${col}`;
}
function normalizeSymbolTypeName(typeName) {
    const normalized = String(typeName || "")
        .replace(/\b(in|out|inout|uniform|const|static|precise|volatile|row_major|column_major)\b/g, "")
        .replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?/g, "")
        .replace(/\s*\[[^\]]*\]/g, "")
        .replace(/[?]/g, "")
        .replace(/\s+/g, " ")
        .trim();
    if (!normalized)
        return "unknown";
    const tokens = normalized.split(" ").filter(Boolean);
    return tokens[tokens.length - 1] || "unknown";
}
function toTypeRefId(typeName) {
    return `type:${normalizeSymbolTypeName(typeName)}`;
}
function countBraces(line) {
    let open = 0;
    let close = 0;
    for (const ch of line) {
        if (ch === "{")
            open += 1;
        if (ch === "}")
            close += 1;
    }
    return { open, close };
}
function hashString(input) {
    let hash = 2166136261;
    for (let i = 0; i < input.length; i += 1) {
        hash ^= input.charCodeAt(i);
        hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
    }
    return `h${(hash >>> 0).toString(16)}`;
}
function escapeRegExp(input) {
    return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
