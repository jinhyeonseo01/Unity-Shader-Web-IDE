"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.preprocessHlslSource = preprocessHlslSource;
exports.clearPreprocessEvaluationCaches = clearPreprocessEvaluationCaches;
exports.preprocessHlslSourceComposite = preprocessHlslSourceComposite;
const define_table_1 = require("./define-table");
const directive_evaluator_1 = require("./directive-evaluator");
const directive_program_cache_1 = require("./directive-program-cache");
const compositeSummaryCache = new Map();
function evaluateSingleDocumentPreprocess(params) {
    return (0, directive_evaluator_1.evaluateDirectiveProgram)({
        fileId: params.fileId,
        source: params.source,
        includeGraph: params.includeGraph,
        initialActiveDefineTable: params.initialActiveDefineTable,
        externalDefineNames: params.externalDefineNames,
        expandIncludes: false,
    });
}
function buildCompositeSummaryKey(fileId, sourceHash, reachableSourceFingerprint, initialTable) {
    const envFingerprint = (0, define_table_1.fingerprintActiveDefineTable)(initialTable);
    return {
        envFingerprint,
        summaryKey: [
            fileId,
            sourceHash,
            reachableSourceFingerprint,
            envFingerprint,
        ].join("\u0000"),
    };
}
function recordCompositeVisit(session) {
    session.recursiveVisitCount += 1;
    session.onCompositeVisit?.(session.recursiveVisitCount);
}
function evaluateCompositeDocument(session, fileId, source, initialTable) {
    const program = (0, directive_program_cache_1.getLocalDirectiveProgram)({
        fileId,
        source,
        includeGraph: session.includeGraph,
    });
    const { envFingerprint, summaryKey } = buildCompositeSummaryKey(fileId, program.sourceHash, session.reachableSourceFingerprint, initialTable);
    const cached = compositeSummaryCache.get(summaryKey);
    if (cached) {
        return cached;
    }
    const stackKey = `${fileId}\u0000${envFingerprint}`;
    if (session.inFlight.has(stackKey)) {
        return evaluateSingleDocumentPreprocess({
            fileId,
            source,
            includeGraph: session.includeGraph,
            initialActiveDefineTable: initialTable,
            externalDefineNames: session.externalDefineNames,
        });
    }
    session.inFlight.add(stackKey);
    try {
        recordCompositeVisit(session);
        const evaluated = (0, directive_evaluator_1.evaluateDirectiveProgram)({
            fileId,
            source,
            includeGraph: session.includeGraph,
            initialActiveDefineTable: initialTable,
            externalDefineNames: session.externalDefineNames,
            expandIncludes: true,
            evaluateInclude: (targetFileId, currentDefineTable) => {
                const childSource = session.resolveIncludeSource(targetFileId);
                if (!childSource) {
                    return null;
                }
                const childState = evaluateCompositeDocument(session, targetFileId, childSource, currentDefineTable);
                return childState.activeDefineTable;
            },
        });
        (0, directive_program_cache_1.setBoundedCacheEntry)(compositeSummaryCache, summaryKey, evaluated, directive_program_cache_1.MAX_PREPROCESS_CACHE_ENTRIES);
        return evaluated;
    }
    finally {
        session.inFlight.delete(stackKey);
    }
}
function preprocessHlslSource(params) {
    const { externalDefineNames, activeDefineTable } = (0, define_table_1.createInitialDefineState)(params.externalDefines);
    return evaluateSingleDocumentPreprocess({
        fileId: params.fileId,
        source: params.source,
        includeGraph: params.includeGraph || [],
        initialActiveDefineTable: activeDefineTable,
        externalDefineNames,
    });
}
function clearPreprocessEvaluationCaches() {
    (0, directive_program_cache_1.clearLocalDirectiveProgramCache)();
    compositeSummaryCache.clear();
    (0, define_table_1.clearDefineTableFingerprintCache)();
}
function preprocessHlslSourceComposite(params) {
    const includeGraph = params.includeGraph || [];
    const { externalDefineNames, activeDefineTable } = (0, define_table_1.createInitialDefineState)(params.externalDefines);
    const session = {
        includeGraph,
        externalDefineNames,
        resolveIncludeSource: params.resolveIncludeSource,
        reachableSourceFingerprint: String(params.reachableSourceFingerprint || "").trim(),
        onCompositeVisit: params.onCompositeVisit,
        inFlight: new Set(),
        recursiveVisitCount: 0,
    };
    return evaluateCompositeDocument(session, params.fileId, params.source, activeDefineTable);
}
