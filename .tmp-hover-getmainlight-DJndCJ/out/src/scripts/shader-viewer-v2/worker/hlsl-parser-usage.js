"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IDENTIFIER_SKIP_SET = void 0;
exports.extractIdentifiers = extractIdentifiers;
exports.findInnermostScope = findInnermostScope;
exports.collectScopeChain = collectScopeChain;
exports.isCallableSymbolKind = isCallableSymbolKind;
exports.resolveUsageSymbol = resolveUsageSymbol;
exports.inferAccessMode = inferAccessMode;
const hlsl_parser_shared_1 = require("./hlsl-parser-shared");
function extractIdentifiers(line) {
    const cleaned = (0, hlsl_parser_shared_1.stripLineComment)(line);
    const out = [];
    const regex = /\b[A-Za-z_][A-Za-z0-9_]*\b/g;
    let match = null;
    while ((match = regex.exec(cleaned)) !== null) {
        out.push({
            name: match[0],
            startCol: match.index + 1,
            endCol: match.index + match[0].length + 1,
        });
    }
    return out;
}
exports.IDENTIFIER_SKIP_SET = new Set([
    "if",
    "else",
    "for",
    "while",
    "switch",
    "case",
    "return",
    "break",
    "continue",
    "discard",
    "do",
    "sizeof",
    "true",
    "false",
    "defined",
]);
function findInnermostScope(localScopes, line) {
    let best = null;
    for (const scope of localScopes) {
        if (line < scope.startLine || line > scope.endLine)
            continue;
        if (!best) {
            best = scope;
            continue;
        }
        const bestSpan = Math.max(1, best.endLine - best.startLine);
        const span = Math.max(1, scope.endLine - scope.startLine);
        if (span < bestSpan)
            best = scope;
    }
    return best;
}
function collectScopeChain(localScopes, scopeId) {
    if (!scopeId)
        return [];
    const byId = new Map(localScopes.map((scope) => [scope.scopeId, scope]));
    const out = [];
    let cursor = scopeId;
    while (cursor) {
        out.push(cursor);
        cursor = byId.get(cursor)?.parentScopeId || null;
    }
    return out;
}
function isCallableSymbolKind(kind) {
    return kind === "function" || kind === "macro" || kind === "intrinsic";
}
function resolveUsageSymbol(params) {
    const callContext = params.accessMode === "call";
    const candidates = params.symbols.filter((symbol) => (symbol.name === params.name
        && (callContext
            ? isCallableSymbolKind(symbol.kind) || symbol.range.start.line <= params.line
            : symbol.range.start.line <= params.line)));
    if (candidates.length === 0)
        return null;
    const scopeIndex = new Map(params.scopeChain.map((scopeId, index) => [scopeId, index]));
    candidates.sort((a, b) => {
        if (callContext) {
            const aCallable = isCallableSymbolKind(a.kind) ? 0 : 1;
            const bCallable = isCallableSymbolKind(b.kind) ? 0 : 1;
            if (aCallable !== bCallable)
                return aCallable - bCallable;
        }
        const aDist = scopeIndex.has(String(a.scopeId || "")) ? scopeIndex.get(String(a.scopeId || "")) : Number.MAX_SAFE_INTEGER;
        const bDist = scopeIndex.has(String(b.scopeId || "")) ? scopeIndex.get(String(b.scopeId || "")) : Number.MAX_SAFE_INTEGER;
        if (aDist !== bDist)
            return aDist - bDist;
        const aLineDelta = Math.abs(params.line - a.range.start.line);
        const bLineDelta = Math.abs(params.line - b.range.start.line);
        if (aLineDelta !== bLineDelta)
            return aLineDelta - bLineDelta;
        return a.symbolId.localeCompare(b.symbolId);
    });
    return candidates[0] || null;
}
function inferAccessMode(lineText, startCol, endCol) {
    const left = lineText.slice(0, Math.max(0, startCol - 1));
    const right = lineText.slice(Math.max(0, endCol - 1));
    if (/^\s*\(/.test(right))
        return "call";
    if (/^\s*(\+\+|--)/.test(right))
        return "write";
    if (/(?:\+\+|--)\s*$/.test(left))
        return "write";
    const assignment = /^\s*([+\-*/%&|^]?=)/.exec(right);
    if (assignment && !/^(==|!=|<=|>=)$/.test(assignment[1])) {
        return "write";
    }
    return "read";
}
