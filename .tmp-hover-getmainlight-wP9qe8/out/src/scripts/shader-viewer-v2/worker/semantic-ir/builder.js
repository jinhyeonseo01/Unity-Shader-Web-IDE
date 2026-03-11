"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildSemanticIr = buildSemanticIr;
exports.toSemanticTypeRef = toSemanticTypeRef;
const type_system_1 = require("../semantic/type-system");
const UNKNOWN_TYPE_ID = "type:unknown";
function typeRefKindFromName(name) {
    const shape = (0, type_system_1.parseNumericType)(name);
    if (shape) {
        if (shape.rows > 1 && shape.cols > 1)
            return "matrix";
        if (shape.rows > 1 || shape.cols > 1)
            return "vector";
        return "primitive";
    }
    if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) {
        return "struct";
    }
    return "unknown";
}
function createTypeRefFromName(typeName) {
    const normalized = (0, type_system_1.normalizeTypeName)(typeName) || "unknown";
    const kind = normalized === "unknown" ? "unknown" : typeRefKindFromName(normalized);
    const shape = (0, type_system_1.parseNumericType)(normalized);
    if (shape) {
        return {
            typeRefId: `type:${normalized}`,
            kind,
            name: normalized,
            rows: shape.rows,
            cols: shape.cols,
        };
    }
    return {
        typeRefId: `type:${normalized}`,
        kind,
        name: normalized,
    };
}
function mapDeclKind(kind) {
    if (kind === "parameter")
        return "param";
    if (kind === "variable")
        return "local";
    if (kind === "field")
        return "field";
    if (kind === "function")
        return "function";
    if (kind === "macro")
        return "macro";
    if (kind === "include")
        return "include";
    if (kind === "type-alias" || kind === "struct" || kind === "cbuffer")
        return "type";
    return null;
}
function mapUseKind(ref) {
    if (ref.refKind === "definition")
        return "definition";
    if (ref.refKind === "include")
        return "include";
    if (ref.refKind === "attribute")
        return "directive";
    if (ref.refKind === "call" || ref.accessMode === "call")
        return "call";
    if (ref.refKind === "write" || ref.accessMode === "write")
        return "write";
    if (ref.refKind === "read" || ref.accessMode === "read")
        return "read";
    return "read";
}
function ensureRootScope(fileId, scopes) {
    if (scopes.some((scope) => scope.kind === "file"))
        return scopes;
    return [
        {
            scopeId: `scope:file:${fileId}`,
            fileId,
            parentScopeId: null,
            startLine: 1,
            endLine: 1_000_000,
            kind: "file",
        },
        ...scopes,
    ];
}
function buildScopeGraph(fileId, localScopes) {
    const normalized = ensureRootScope(fileId, localScopes);
    const byId = new Map();
    for (const scope of normalized) {
        byId.set(scope.scopeId, {
            scopeId: scope.scopeId,
            fileId: scope.fileId,
            parentScopeId: scope.parentScopeId || null,
            kind: scope.kind,
            range: {
                start: { line: scope.startLine, col: 1 },
                end: { line: scope.endLine, col: 1 },
            },
            children: [],
        });
    }
    for (const node of byId.values()) {
        if (!node.parentScopeId)
            continue;
        const parent = byId.get(node.parentScopeId);
        if (!parent)
            continue;
        parent.children.push(node.scopeId);
    }
    return [...byId.values()];
}
function ensureTypeRef(types, byId, byName, sourceTypeName) {
    const normalized = (0, type_system_1.normalizeTypeName)(sourceTypeName || "") || "unknown";
    const nextId = `type:${normalized}`;
    if (!byId.has(nextId)) {
        const created = normalized === "unknown"
            ? {
                typeRefId: UNKNOWN_TYPE_ID,
                kind: "unknown",
                name: "unknown",
            }
            : createTypeRefFromName(normalized);
        byId.set(created.typeRefId, created);
        types.push(created);
        const lowered = created.name.toLowerCase();
        const list = byName.get(lowered) || [];
        if (!list.includes(created.typeRefId)) {
            list.push(created.typeRefId);
            byName.set(lowered, list);
        }
    }
    return byId.has(nextId) ? nextId : UNKNOWN_TYPE_ID;
}
function collectFallbackTypes(symbols, explicit) {
    const out = new Set(explicit || []);
    for (const symbol of symbols) {
        if (!symbol.detail)
            continue;
        const normalized = (0, type_system_1.normalizeTypeName)(symbol.detail);
        if (normalized)
            out.add(normalized);
    }
    for (const primitive of ["void", "bool", "int", "uint", "half", "float", "double"]) {
        out.add(primitive);
    }
    return [...out];
}
function buildStructRegistry(symbols, resolveTypeRef) {
    const structSymbols = symbols.filter((symbol) => symbol.kind === "struct");
    const fieldsByContainer = new Map();
    for (const field of symbols) {
        if (field.kind !== "field" || !field.containerSymbolId)
            continue;
        const list = fieldsByContainer.get(field.containerSymbolId) || [];
        list.push(field);
        fieldsByContainer.set(field.containerSymbolId, list);
    }
    const structs = [];
    const structByTypeRefId = new Map();
    const structByName = new Map();
    for (const structSymbol of structSymbols) {
        const structTypeRefId = structSymbol.typeRefId || resolveTypeRef(structSymbol.name);
        const fields = (fieldsByContainer.get(structSymbol.symbolId) || [])
            .map((field) => ({
            fieldId: `field:${field.symbolId}`,
            name: field.name,
            typeRefId: field.typeRefId || resolveTypeRef(field.detail || null),
            range: field.range,
            symbolId: field.symbolId,
        }));
        const entry = {
            typeRefId: structTypeRefId,
            name: structSymbol.name,
            fileId: structSymbol.fileId,
            scopeId: structSymbol.scopeId || `scope:file:${structSymbol.fileId}`,
            symbolId: structSymbol.symbolId,
            fields,
        };
        structs.push(entry);
        const byType = structByTypeRefId.get(entry.typeRefId) || [];
        byType.push(entry);
        structByTypeRefId.set(entry.typeRefId, byType);
        const byName = structByName.get(entry.name) || [];
        byName.push(entry);
        structByName.set(entry.name, byName);
    }
    return { structs, structByTypeRefId, structByName };
}
function createEmptySemanticIr(fileId) {
    return {
        fileId,
        scopes: [],
        scopeById: new Map(),
        typeRefs: [],
        typeRefById: new Map(),
        typeRefByName: new Map(),
        bindings: [],
        bindingsByScopeId: new Map(),
        bindingsByName: new Map(),
        structs: [],
        structByTypeRefId: new Map(),
        structByName: new Map(),
        uses: [],
    };
}
function buildSemanticIr(input) {
    if (!input || !input.fileId) {
        return createEmptySemanticIr("unknown");
    }
    const document = createEmptySemanticIr(input.fileId);
    const scopes = buildScopeGraph(input.fileId, input.localScopes || []);
    document.scopes = scopes;
    document.scopeById = new Map(scopes.map((scope) => [scope.scopeId, scope]));
    const fallbackTypes = collectFallbackTypes(input.symbols || [], input.fallbackTypes);
    for (const typeName of fallbackTypes) {
        const typeRef = createTypeRefFromName(typeName);
        if (document.typeRefById.has(typeRef.typeRefId))
            continue;
        document.typeRefById.set(typeRef.typeRefId, typeRef);
        document.typeRefs.push(typeRef);
        const lowered = typeRef.name.toLowerCase();
        const list = document.typeRefByName.get(lowered) || [];
        list.push(typeRef.typeRefId);
        document.typeRefByName.set(lowered, list);
    }
    if (!document.typeRefById.has(UNKNOWN_TYPE_ID)) {
        const unknown = {
            typeRefId: UNKNOWN_TYPE_ID,
            kind: "unknown",
            name: "unknown",
        };
        document.typeRefById.set(UNKNOWN_TYPE_ID, unknown);
        document.typeRefs.push(unknown);
        document.typeRefByName.set("unknown", [UNKNOWN_TYPE_ID]);
    }
    const resolveTypeRef = (typeName) => ensureTypeRef(document.typeRefs, document.typeRefById, document.typeRefByName, typeName);
    const { structs, structByTypeRefId, structByName } = buildStructRegistry(input.symbols || [], resolveTypeRef);
    document.structs = structs;
    document.structByTypeRefId = structByTypeRefId;
    document.structByName = structByName;
    const bindings = [];
    for (const symbol of input.symbols || []) {
        const declKind = mapDeclKind(symbol.kind);
        if (!declKind)
            continue;
        let typeRefId;
        if (symbol.typeRefId) {
            typeRefId = symbol.typeRefId;
            if (!document.typeRefById.has(typeRefId)) {
                const fallbackName = (0, type_system_1.normalizeTypeName)(symbol.detail || symbol.name || typeRefId.replace(/^type:/, "")) || "unknown";
                const fallback = createTypeRefFromName(fallbackName);
                const hydrated = {
                    ...fallback,
                    typeRefId,
                    sourceFileId: symbol.fileId,
                    sourceScopeId: symbol.scopeId || null,
                };
                document.typeRefById.set(typeRefId, hydrated);
                document.typeRefs.push(hydrated);
                const lowered = hydrated.name.toLowerCase();
                const list = document.typeRefByName.get(lowered) || [];
                if (!list.includes(typeRefId)) {
                    list.push(typeRefId);
                    document.typeRefByName.set(lowered, list);
                }
            }
        }
        else {
            typeRefId = symbol.kind === "function"
                ? resolveTypeRef(symbol.detail || null)
                : resolveTypeRef(symbol.detail || symbol.name);
        }
        const binding = {
            bindingId: `bind:${symbol.symbolId}`,
            fileId: symbol.fileId,
            name: symbol.name,
            scopeId: symbol.scopeId || `scope:file:${symbol.fileId}`,
            declKind,
            typeRefId,
            declRange: symbol.range,
            symbolId: symbol.symbolId,
            containerBindingId: symbol.containerSymbolId ? `bind:${symbol.containerSymbolId}` : null,
        };
        bindings.push(binding);
    }
    document.bindings = bindings;
    const bindingsByScopeId = new Map();
    const bindingsByName = new Map();
    for (const binding of bindings) {
        const scopeList = bindingsByScopeId.get(binding.scopeId) || [];
        scopeList.push(binding);
        bindingsByScopeId.set(binding.scopeId, scopeList);
        const nameList = bindingsByName.get(binding.name) || [];
        nameList.push(binding);
        bindingsByName.set(binding.name, nameList);
    }
    document.bindingsByScopeId = bindingsByScopeId;
    document.bindingsByName = bindingsByName;
    const uses = (input.references || []).map((ref) => ({
        useId: `use:${ref.refId}`,
        fileId: ref.fileId,
        useKind: mapUseKind(ref),
        targetId: ref.symbolId || null,
        range: ref.range,
        contextScopeId: ref.contextScopeId || null,
    }));
    document.uses = uses;
    return document;
}
// Normalize generated index payload records into semantic IR runtime types.
function toSemanticTypeRef(record) {
    return {
        typeRefId: record.typeRefId,
        kind: record.kind,
        name: record.name,
        elementTypeId: record.elementTypeId ?? null,
        rows: record.rows ?? null,
        cols: record.cols ?? null,
        arraySize: record.arraySize ?? null,
        targetTypeId: record.targetTypeId ?? null,
        qualifiedKey: record.qualifiedKey,
        sourceFileId: record.sourceFileId ?? null,
        sourceScopeId: record.sourceScopeId ?? null,
    };
}
