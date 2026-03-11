"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IndexStore = exports.ProjectStore = void 0;
const hlsl_intrinsics_1 = require("../language/hlsl-intrinsics");
const highlight_macro_controls_1 = require("../highlight-macro-controls");
function createEmptyDomainRuntime() {
    return {
        symbols: [],
        references: [],
        symbolsByName: new Map(),
        symbolsByFileId: new Map(),
        symbolsById: new Map(),
        referencesBySymbolId: new Map(),
    };
}
function createDomainRuntimeMap() {
    return {
        macro: createEmptyDomainRuntime(),
        include: createEmptyDomainRuntime(),
        type: createEmptyDomainRuntime(),
        value: createEmptyDomainRuntime(),
    };
}
function buildLexicalSet(config) {
    const names = new Set();
    const push = (value) => {
        const key = String(value || "").trim().toLowerCase();
        if (key)
            names.add(key);
    };
    for (const value of config.catalog.keywords.hlsl.core)
        push(value);
    for (const value of config.catalog.keywords.hlsl.qualifiers)
        push(value);
    for (const value of config.catalog.keywords.hlsl.interpolation)
        push(value);
    for (const value of config.catalog.keywords.hlsl.types)
        push(value);
    for (const value of config.catalog.keywords.hlsl.attributes)
        push(value);
    for (const value of config.catalog.keywords.pragmaDirectives)
        push(value);
    for (const value of config.catalog.keywords.semantics)
        push(value);
    for (const value of config.catalog.keywords.shaderlab.commands)
        push(value);
    for (const value of config.catalog.keywords.shaderlab.propertyAttributes)
        push(value);
    for (const value of hlsl_intrinsics_1.HLSL_INTRINSIC_NAMES)
        push(value);
    return names;
}
class ProjectStore {
    config = null;
    projectRevision = 0;
    openDocumentContentRevision = 0;
    includeGraphRevision = 0;
    documents = new Map();
    domainRuntime = createDomainRuntimeMap();
    symbolsByName = new Map();
    symbolsByFileId = new Map();
    symbolsById = new Map();
    referencesBySymbolId = new Map();
    structSymbolsByName = new Map();
    fieldsByContainerSymbolId = new Map();
    includeTargetsBySource = new Map();
    includeDependentsByTarget = new Map();
    includeTargetsTransitiveCache = new Map();
    typeRefById = new Map();
    typeRefIdsByName = new Map();
    bindingsByName = new Map();
    bindingsByScopeId = new Map();
    bindingsByFileId = new Map();
    lexicalSet = new Set();
    keywordSet = new Set();
    intrinsicSet = new Set();
    typeKeywordSet = new Set();
    externalMacros = new Set();
    configure(config) {
        this.config = config;
        this.projectRevision += 1;
        this.includeGraphRevision += 1;
        this.domainRuntime = createDomainRuntimeMap();
        this.symbolsByName.clear();
        this.symbolsByFileId.clear();
        this.symbolsById.clear();
        this.referencesBySymbolId.clear();
        this.structSymbolsByName.clear();
        this.fieldsByContainerSymbolId.clear();
        this.includeTargetsBySource.clear();
        this.includeDependentsByTarget.clear();
        this.includeTargetsTransitiveCache.clear();
        this.typeRefById.clear();
        this.typeRefIdsByName.clear();
        this.bindingsByName.clear();
        this.bindingsByScopeId.clear();
        this.bindingsByFileId.clear();
        this.lexicalSet = buildLexicalSet(config);
        this.keywordSet = new Set();
        this.intrinsicSet = new Set(hlsl_intrinsics_1.HLSL_INTRINSIC_NAMES.map((item) => item.toLowerCase()));
        this.typeKeywordSet = new Set();
        for (const domain of ["macro", "include", "type", "value"]) {
            const data = config.domains[domain];
            const runtime = this.domainRuntime[domain];
            runtime.symbols = Array.isArray(data?.symbols) ? data.symbols : [];
            runtime.references = Array.isArray(data?.references) ? data.references : [];
            for (const symbol of runtime.symbols) {
                const byName = runtime.symbolsByName.get(symbol.name) || [];
                byName.push(symbol);
                runtime.symbolsByName.set(symbol.name, byName);
                const byFile = runtime.symbolsByFileId.get(symbol.fileId) || [];
                byFile.push(symbol);
                runtime.symbolsByFileId.set(symbol.fileId, byFile);
                runtime.symbolsById.set(symbol.symbolId, symbol);
                const globalByName = this.symbolsByName.get(symbol.name) || [];
                globalByName.push(symbol);
                this.symbolsByName.set(symbol.name, globalByName);
                const globalByFile = this.symbolsByFileId.get(symbol.fileId) || [];
                globalByFile.push(symbol);
                this.symbolsByFileId.set(symbol.fileId, globalByFile);
                this.symbolsById.set(symbol.symbolId, symbol);
                if (symbol.kind === "struct") {
                    const structs = this.structSymbolsByName.get(symbol.name) || [];
                    structs.push(symbol);
                    this.structSymbolsByName.set(symbol.name, structs);
                }
                else if (symbol.kind === "field" && symbol.containerSymbolId) {
                    const fields = this.fieldsByContainerSymbolId.get(symbol.containerSymbolId) || [];
                    fields.push(symbol);
                    this.fieldsByContainerSymbolId.set(symbol.containerSymbolId, fields);
                }
                if (domain === "value" && symbol.kind === "intrinsic") {
                    this.intrinsicSet.add(symbol.name.toLowerCase());
                }
            }
            for (const ref of runtime.references) {
                const bySymbol = runtime.referencesBySymbolId.get(ref.symbolId) || [];
                bySymbol.push(ref);
                runtime.referencesBySymbolId.set(ref.symbolId, bySymbol);
                const globalBySymbol = this.referencesBySymbolId.get(ref.symbolId) || [];
                globalBySymbol.push(ref);
                this.referencesBySymbolId.set(ref.symbolId, globalBySymbol);
            }
        }
        for (const value of config.catalog.keywords.hlsl.core)
            this.keywordSet.add(value.toLowerCase());
        for (const value of config.catalog.keywords.hlsl.qualifiers)
            this.keywordSet.add(value.toLowerCase());
        for (const value of config.catalog.keywords.hlsl.interpolation)
            this.keywordSet.add(value.toLowerCase());
        for (const value of config.catalog.keywords.hlsl.attributes)
            this.keywordSet.add(value.toLowerCase());
        for (const value of config.catalog.keywords.shaderlab.commands)
            this.keywordSet.add(value.toLowerCase());
        for (const value of config.catalog.keywords.shaderlab.propertyAttributes)
            this.keywordSet.add(value.toLowerCase());
        for (const value of config.catalog.keywords.pragmaDirectives)
            this.keywordSet.add(value.toLowerCase());
        for (const value of config.catalog.keywords.semantics)
            this.keywordSet.add(value.toLowerCase());
        this.keywordSet.add("true");
        this.keywordSet.add("false");
        for (const value of config.catalog.keywords.hlsl.types)
            this.typeKeywordSet.add(value.toLowerCase());
        for (const typeRef of config.types || []) {
            this.typeRefById.set(typeRef.typeRefId, typeRef);
            const lowered = String(typeRef.name || "").trim().toLowerCase();
            if (!lowered)
                continue;
            const ids = this.typeRefIdsByName.get(lowered) || [];
            if (!ids.includes(typeRef.typeRefId))
                ids.push(typeRef.typeRefId);
            this.typeRefIdsByName.set(lowered, ids);
        }
        for (const binding of config.bindings || []) {
            const byName = this.bindingsByName.get(binding.name) || [];
            byName.push(binding);
            this.bindingsByName.set(binding.name, byName);
            const byScope = this.bindingsByScopeId.get(binding.scopeId) || [];
            byScope.push(binding);
            this.bindingsByScopeId.set(binding.scopeId, byScope);
            const byFile = this.bindingsByFileId.get(binding.fileId) || [];
            byFile.push(binding);
            this.bindingsByFileId.set(binding.fileId, byFile);
        }
        this.rebuildIncludeGraphMaps(config.includeGraph || []);
    }
    hasConfig() {
        return this.config !== null;
    }
    getProjectRevision() {
        return this.projectRevision;
    }
    getOpenDocumentContentRevision() {
        return this.openDocumentContentRevision;
    }
    getIncludeGraphRevision() {
        return this.includeGraphRevision;
    }
    getExternalMacros() {
        return [...this.externalMacros];
    }
    setExternalMacros(values) {
        const normalized = (0, highlight_macro_controls_1.normalizeMacroTokenList)(values);
        const current = (0, highlight_macro_controls_1.normalizeMacroTokenList)(this.externalMacros);
        if (normalized.length === current.length && normalized.every((value, index) => value === current[index])) {
            return false;
        }
        this.externalMacros = new Set(normalized);
        this.projectRevision += 1;
        return true;
    }
    getConfig() {
        if (!this.config) {
            throw new Error("project is not configured");
        }
        return this.config;
    }
    setIncludeGraph(includeGraph) {
        if (!this.config)
            return;
        this.config = {
            ...this.config,
            includeGraph: [...(includeGraph || [])],
        };
        this.projectRevision += 1;
        this.includeGraphRevision += 1;
        this.rebuildIncludeGraphMaps(this.config.includeGraph);
    }
    setDocument(index) {
        const previous = this.documents.get(index.fileId);
        this.documents.set(index.fileId, index);
        if (!previous
            || previous.ast.sourceHash !== index.ast.sourceHash
            || previous.language !== index.language) {
            this.openDocumentContentRevision += 1;
        }
    }
    getDocument(fileId) {
        return this.documents.get(fileId) || null;
    }
    deleteDocument(fileId) {
        if (this.documents.delete(fileId)) {
            this.openDocumentContentRevision += 1;
        }
    }
    getOpenDocuments() {
        return [...this.documents.values()];
    }
    getDomainSymbols(domain) {
        return this.domainRuntime[domain].symbols;
    }
    getDomainReferences(domain) {
        return this.domainRuntime[domain].references;
    }
    getDomainSymbolsByName(domain, name) {
        return this.domainRuntime[domain].symbolsByName.get(name) || [];
    }
    getDomainSymbolsByFileId(domain, fileId) {
        return this.domainRuntime[domain].symbolsByFileId.get(fileId) || [];
    }
    getDomainSymbolsByPrefix(domain, prefix, limit = 400, options) {
        const normalized = String(prefix || "").trim().toLowerCase();
        if (!normalized) {
            return options?.allowEmptyPrefix
                ? this.domainRuntime[domain].symbols.slice(0, Math.max(1, limit))
                : [];
        }
        const out = [];
        for (const [name, symbols] of this.domainRuntime[domain].symbolsByName) {
            if (!name.toLowerCase().startsWith(normalized))
                continue;
            out.push(...symbols);
            if (out.length >= limit)
                break;
        }
        return out.slice(0, Math.max(1, limit));
    }
    getDomainReferencesBySymbolId(domain, symbolId) {
        return this.domainRuntime[domain].referencesBySymbolId.get(symbolId) || [];
    }
    getProjectSymbolsByName(name) {
        return this.symbolsByName.get(name) || [];
    }
    getProjectSymbolsByFileId(fileId) {
        return this.symbolsByFileId.get(fileId) || [];
    }
    getProjectSymbolsByPrefix(prefix, limit = 400, options) {
        const normalized = String(prefix || "").trim().toLowerCase();
        if (!normalized) {
            return options?.allowEmptyPrefix ? [...this.symbolsById.values()].slice(0, Math.max(1, limit)) : [];
        }
        const out = [];
        for (const [name, symbols] of this.symbolsByName) {
            if (!name.toLowerCase().startsWith(normalized))
                continue;
            out.push(...symbols);
            if (out.length >= limit)
                break;
        }
        return out.slice(0, Math.max(1, limit));
    }
    getProjectSymbolById(symbolId) {
        return this.symbolsById.get(symbolId) || null;
    }
    getProjectReferencesBySymbolId(symbolId) {
        return this.referencesBySymbolId.get(symbolId) || [];
    }
    getStructSymbolsByName(name) {
        return this.structSymbolsByName.get(name) || [];
    }
    getFieldsByContainerSymbolId(containerSymbolId) {
        return this.fieldsByContainerSymbolId.get(containerSymbolId) || [];
    }
    getTypeRefById(typeRefId) {
        return this.typeRefById.get(typeRefId) || null;
    }
    getTypeRefIdsByName(typeName) {
        return this.typeRefIdsByName.get(String(typeName || "").trim().toLowerCase()) || [];
    }
    getProjectBindingsByName(name) {
        return this.bindingsByName.get(name) || [];
    }
    getProjectBindingsByScopeId(scopeId) {
        return this.bindingsByScopeId.get(scopeId) || [];
    }
    getProjectBindingsByFileId(fileId) {
        return this.bindingsByFileId.get(fileId) || [];
    }
    getLexicalSet() {
        return this.lexicalSet;
    }
    getKeywordSet() {
        return this.keywordSet;
    }
    getIntrinsicSet() {
        return this.intrinsicSet;
    }
    getTypeKeywordSet() {
        return this.typeKeywordSet;
    }
    getIncludeTargets(fileId) {
        return new Set(this.includeTargetsBySource.get(fileId) || []);
    }
    getIncludeTargetsTransitive(fileId) {
        const cached = this.includeTargetsTransitiveCache.get(fileId);
        if (cached)
            return new Set(cached);
        const out = new Set();
        const queue = [...(this.includeTargetsBySource.get(fileId) || [])];
        while (queue.length > 0) {
            const next = queue.shift() || "";
            if (!next || out.has(next))
                continue;
            out.add(next);
            const children = this.includeTargetsBySource.get(next);
            if (!children)
                continue;
            for (const child of children)
                queue.push(child);
        }
        this.includeTargetsTransitiveCache.set(fileId, new Set(out));
        return out;
    }
    getOpenDependentFileIds(fileId) {
        const open = new Set(this.documents.keys());
        const out = new Set();
        // BFS over reverse include graph keeps fan-out bounded and deterministic.
        const queue = [...(this.includeDependentsByTarget.get(fileId) || [])];
        while (queue.length > 0) {
            const next = queue.shift() || "";
            if (!next || out.has(next))
                continue;
            out.add(next);
            const dependents = this.includeDependentsByTarget.get(next);
            if (!dependents)
                continue;
            for (const dep of dependents)
                queue.push(dep);
        }
        return [...out].filter((id) => open.has(id));
    }
    rebuildIncludeGraphMaps(includeGraph) {
        this.includeTargetsBySource.clear();
        this.includeDependentsByTarget.clear();
        this.includeTargetsTransitiveCache.clear();
        for (const edge of includeGraph || []) {
            const source = edge.sourceFileId || edge.fileId || "";
            const target = edge.target || "";
            if (!source || !target)
                continue;
            const targets = this.includeTargetsBySource.get(source) || new Set();
            targets.add(target);
            this.includeTargetsBySource.set(source, targets);
            const dependents = this.includeDependentsByTarget.get(target) || new Set();
            dependents.add(source);
            this.includeDependentsByTarget.set(target, dependents);
        }
    }
}
exports.ProjectStore = ProjectStore;
exports.IndexStore = ProjectStore;
