"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isKnownTypeName = isKnownTypeName;
exports.inferExpressionTypeAtLine = inferExpressionTypeAtLine;
const type_inference_1 = require("./type-inference");
const type_system_1 = require("./type-system");
const scope_graph_1 = require("./scope-graph");
function isKnownTypeName(typeSet, typeName) {
    const normalized = (0, type_inference_1.normalizeTypeName)(typeName);
    if (!normalized)
        return false;
    return typeSet.has(normalized.toLowerCase());
}
function collectSymbolsByName(store, doc, name) {
    return [...doc.symbols.filter((symbol) => symbol.name === name), ...store.getProjectSymbolsByName(name)];
}
function resolveStructFieldType(store, doc, structType, fieldName) {
    const normalizedStruct = (0, type_inference_1.normalizeTypeName)(structType);
    if (!normalizedStruct)
        return null;
    const localStructs = doc.symbols.filter((symbol) => symbol.kind === "struct" && symbol.name === normalizedStruct);
    for (const struct of localStructs) {
        const localField = doc.symbols.find((symbol) => symbol.kind === "field" && symbol.containerSymbolId === struct.symbolId && symbol.name === fieldName);
        if (localField)
            return (0, type_inference_1.normalizeTypeName)(localField.detail || null);
    }
    for (const struct of store.getStructSymbolsByName(normalizedStruct)) {
        const fields = store.getFieldsByContainerSymbolId(struct.symbolId);
        const field = fields.find((item) => item.name === fieldName);
        if (field)
            return (0, type_inference_1.normalizeTypeName)(field.detail || null);
    }
    return null;
}
function scopeDistance(scopeChain, scopeId) {
    const idx = scopeChain.indexOf(scopeId);
    return idx >= 0 ? idx : Number.MAX_SAFE_INTEGER;
}
function resolveTypeNameByTypeRefId(store, doc, typeRefId) {
    const id = String(typeRefId || "").trim();
    if (!id)
        return null;
    const local = doc.semanticIr.typeRefById.get(id);
    if (local?.name)
        return (0, type_inference_1.normalizeTypeName)(local.name);
    const project = store.getTypeRefById(id);
    if (project?.name)
        return (0, type_inference_1.normalizeTypeName)(project.name);
    if (id.startsWith("type:"))
        return (0, type_inference_1.normalizeTypeName)(id.slice("type:".length));
    return null;
}
function tryResolveTypeFromBindingList(store, doc, bindings) {
    if (!bindings || bindings.length === 0)
        return null;
    return resolveTypeNameByTypeRefId(store, doc, bindings[0].typeRefId);
}
function inferExpressionTypeAtLine(params) {
    // Best-effort resolver for completion/diagnostics. This stays lightweight
    // until tree-sitter AST + richer semantic graph is fully integrated.
    const depth = params.depth || 0;
    if (depth > 4)
        return null;
    let text = (0, type_system_1.stripOuterParens)(params.expression.trim());
    if (!text)
        return null;
    text = text.replace(/^[!~+\-]+/, "").trim();
    if (!text)
        return null;
    if (/^(true|false)$/i.test(text))
        return "bool";
    if (/^\d+(?:\.\d+)?(?:[eE][+-]?\d+)?h$/i.test(text))
        return "half";
    if (/^\d+(?:\.\d+)?(?:[eE][+-]?\d+)?f$/i.test(text))
        return "float";
    if (/^\d+\.\d+(?:[eE][+-]?\d+)?$/.test(text))
        return "float";
    if (/^\d+[uU]$/.test(text))
        return "uint";
    if (/^\d+$/.test(text))
        return "int";
    const cStyleCast = /^\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)\s*(.+)$/.exec(text);
    if (cStyleCast && isKnownTypeName(params.typeSet, cStyleCast[1])) {
        return (0, type_inference_1.normalizeTypeName)(cStyleCast[1]);
    }
    const constructorOrCall = /^([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(text);
    if (constructorOrCall) {
        const callee = constructorOrCall[1];
        if (isKnownTypeName(params.typeSet, callee)) {
            return (0, type_inference_1.normalizeTypeName)(callee);
        }
        const functions = collectSymbolsByName(params.store, params.doc, callee).filter((symbol) => symbol.kind === "function");
        if (functions.length > 0) {
            const best = functions
                .slice()
                .sort((a, b) => Math.abs(a.range.start.line - params.lineNo) - Math.abs(b.range.start.line - params.lineNo))[0];
            return (0, type_inference_1.normalizeTypeName)(best?.detail || null);
        }
    }
    const swizzle = /\.([xyzwrgba]{1,4})$/i.exec(text);
    if (swizzle) {
        const size = swizzle[1].length;
        return size <= 1 ? "float" : `float${Math.min(4, size)}`;
    }
    const member = /^(.*)\.([A-Za-z_][A-Za-z0-9_]*)$/.exec(text);
    if (member) {
        const left = member[1].trim();
        const field = member[2];
        const baseType = inferExpressionTypeAtLine({
            ...params,
            expression: left,
            depth: depth + 1,
        });
        if (!baseType)
            return null;
        return resolveStructFieldType(params.store, params.doc, baseType, field);
    }
    const identifier = /^([A-Za-z_][A-Za-z0-9_]*)$/.exec(text);
    if (!identifier)
        return null;
    const name = identifier[1];
    const scope = (0, scope_graph_1.findInnermostScope)(params.doc.localScopes, params.lineNo);
    const currentScopeChain = params.scopeChain && params.scopeChain.length > 0
        ? params.scopeChain
        : (0, scope_graph_1.collectScopeChain)(params.doc.localScopes, scope?.scopeId || null);
    const localBindings = (params.doc.semanticIr.bindingsByName.get(name) || [])
        .filter((binding) => binding.declRange.start.line <= params.lineNo)
        .sort((a, b) => {
        const distA = scopeDistance(currentScopeChain, a.scopeId);
        const distB = scopeDistance(currentScopeChain, b.scopeId);
        if (distA !== distB)
            return distA - distB;
        return b.declRange.start.line - a.declRange.start.line;
    });
    const localTypeByBinding = tryResolveTypeFromBindingList(params.store, params.doc, localBindings);
    if (localTypeByBinding)
        return localTypeByBinding;
    const localType = (0, type_inference_1.normalizeTypeName)((0, type_inference_1.inferBaseIdentifierType)(name, params.doc.symbols, params.lineNo, params.scopeChain));
    if (localType)
        return localType;
    const projectBindings = params.store.getProjectBindingsByName(name)
        .sort((a, b) => {
        const sameFileA = a.fileId === params.doc.fileId ? 0 : 1;
        const sameFileB = b.fileId === params.doc.fileId ? 0 : 1;
        if (sameFileA !== sameFileB)
            return sameFileA - sameFileB;
        return Math.abs(a.declRange.start.line - params.lineNo) - Math.abs(b.declRange.start.line - params.lineNo);
    });
    const projectTypeByBinding = tryResolveTypeFromBindingList(params.store, params.doc, projectBindings);
    if (projectTypeByBinding)
        return projectTypeByBinding;
    const projectTyped = collectSymbolsByName(params.store, params.doc, name).find((symbol) => symbol.kind === "variable" || symbol.kind === "parameter" || symbol.kind === "field");
    if (projectTyped?.detail)
        return (0, type_inference_1.normalizeTypeName)(projectTyped.detail);
    return isKnownTypeName(params.typeSet, name) ? (0, type_inference_1.normalizeTypeName)(name) : null;
}
