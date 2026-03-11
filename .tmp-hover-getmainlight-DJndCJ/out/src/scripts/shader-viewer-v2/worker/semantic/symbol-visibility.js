"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isBuiltinSymbol = isBuiltinSymbol;
exports.isSymbolActive = isSymbolActive;
exports.isSymbolVisibleInIncludeTargets = isSymbolVisibleInIncludeTargets;
function isBuiltinSymbol(symbol) {
    return symbol.builtin === true || symbol.sourceKind === "builtin" || symbol.fileId === "__builtin__";
}
function isSymbolActive(symbol) {
    return symbol.branchState !== "inactive";
}
function isSymbolVisibleInIncludeTargets(symbol, includeTargets) {
    return isBuiltinSymbol(symbol) || includeTargets.has(symbol.fileId);
}
