"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findInnermostScope = findInnermostScope;
exports.collectScopeChain = collectScopeChain;
exports.symbolsInScopeChain = symbolsInScopeChain;
function findInnermostScope(scopes, line, parentScopeId = null) {
    let best = null;
    for (const scope of scopes) {
        if (parentScopeId !== null && scope.parentScopeId !== parentScopeId && scope.scopeId !== parentScopeId) {
            continue;
        }
        if (line < scope.startLine || line > scope.endLine) {
            continue;
        }
        if (!best) {
            best = scope;
            continue;
        }
        const bestSpan = best.endLine - best.startLine;
        const nextSpan = scope.endLine - scope.startLine;
        if (nextSpan <= bestSpan) {
            best = scope;
        }
    }
    return best;
}
function collectScopeChain(scopes, startScopeId) {
    if (!startScopeId)
        return [];
    const byId = new Map(scopes.map((scope) => [scope.scopeId, scope]));
    const chain = [];
    let current = byId.get(startScopeId) || null;
    while (current) {
        chain.push(current.scopeId);
        current = current.parentScopeId ? byId.get(current.parentScopeId) || null : null;
    }
    return chain;
}
function symbolsInScopeChain(symbols, chain) {
    if (chain.length === 0)
        return [];
    const set = new Set(chain);
    return symbols.filter((symbol) => symbol.scopeId && set.has(symbol.scopeId));
}
