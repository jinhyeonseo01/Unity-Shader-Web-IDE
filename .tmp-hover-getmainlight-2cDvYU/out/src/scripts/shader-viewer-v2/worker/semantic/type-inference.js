"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeTypeName = void 0;
exports.inferBaseIdentifierType = inferBaseIdentifierType;
const type_system_1 = require("./type-system");
Object.defineProperty(exports, "normalizeTypeName", { enumerable: true, get: function () { return type_system_1.normalizeTypeName; } });
function scoreCandidateScope(symbol, scopeChainSet) {
    if (!scopeChainSet || !symbol.scopeId)
        return 0;
    return scopeChainSet.has(symbol.scopeId) ? 1000 : 0;
}
// Lightweight type resolver for member completion/definition fallback.
function inferBaseIdentifierType(baseName, symbols, line, scopeChain) {
    const scopeChainSet = scopeChain && scopeChain.length > 0 ? new Set(scopeChain) : null;
    const candidates = symbols
        .filter((symbol) => {
        if (symbol.name !== baseName)
            return false;
        if (symbol.kind !== "variable" && symbol.kind !== "parameter" && symbol.kind !== "field")
            return false;
        return symbol.range.start.line <= line;
    })
        .sort((a, b) => {
        const scopeA = scoreCandidateScope(a, scopeChainSet);
        const scopeB = scoreCandidateScope(b, scopeChainSet);
        if (scopeA !== scopeB)
            return scopeB - scopeA;
        return b.range.start.line - a.range.start.line;
    });
    if (candidates.length === 0)
        return null;
    const first = candidates[0];
    return (first.detail || "").trim() || null;
}
