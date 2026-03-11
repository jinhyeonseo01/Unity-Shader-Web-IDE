"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createIntelliSenseRequestContext = createIntelliSenseRequestContext;
exports.getRequestScopeChain = getRequestScopeChain;
const include_graph_utils_1 = require("../include-graph-utils");
const intellisense_context_1 = require("./intellisense-context");
const scope_graph_1 = require("./scope-graph");
function createIntelliSenseRequestContext(store, fileId) {
    const doc = store.getDocument(fileId);
    if (!doc)
        return null;
    const includeTargets = (0, intellisense_context_1.collectReachableFileIds)(store, fileId);
    const openIncludeDocuments = store.getOpenDocuments()
        .filter((openDoc) => openDoc.fileId !== doc.fileId && includeTargets.has(openDoc.fileId));
    const knownFileIds = new Set(store.getConfig().files.map((file) => file.fileId));
    for (const openDoc of store.getOpenDocuments()) {
        knownFileIds.add(openDoc.fileId);
    }
    return {
        store,
        fileId,
        doc,
        includeTargets,
        openIncludeDocuments,
        includeLookup: (0, include_graph_utils_1.buildIncludeLookup)(store.getConfig().includeGraph || [], fileId),
        knownFileIds,
        knownFiles: [...knownFileIds],
        identifierResolverContext: {
            includeTargets,
            openIncludeDocuments,
            openIncludeBindingsByName: new Map(),
            projectBindingsByName: new Map(),
        },
        reachableTypeBuckets: (0, intellisense_context_1.collectReachableTypeNameBuckets)(store, doc),
        reachableMacroNames: (0, intellisense_context_1.collectReachableMacroNameSet)(store, doc),
        knownTypeSet: (0, intellisense_context_1.collectKnownTypeSet)(store, doc),
        memo: {
            scopeChainByLine: new Map(),
            typeRefIdByTypeName: new Map(),
            runtimeTypeRefById: new Map(),
            bestFunctionSymbolByNameAndLine: new Map(),
            structFieldTypeByStructAndMember: new Map(),
            structFieldSymbolsByTypeRefId: new Map(),
        },
    };
}
function getRequestScopeChain(context, line) {
    const cached = context.memo.scopeChainByLine.get(line);
    if (cached)
        return cached;
    const scope = (0, scope_graph_1.findInnermostScope)(context.doc.localScopes, line);
    const scopeChain = (0, scope_graph_1.collectScopeChain)(context.doc.localScopes, scope?.scopeId || null);
    context.memo.scopeChainByLine.set(line, scopeChain);
    return scopeChain;
}
