import type { IncludeGraphEdge } from "../include-graph-utils";
import type { PreprocessState } from "../types";
import {
  clearDefineTableFingerprintCache,
  createInitialDefineState,
  fingerprintActiveDefineTable,
  type DefineTable,
} from "./define-table";
import { evaluateDirectiveProgram } from "./directive-evaluator";
import {
  clearLocalDirectiveProgramCache,
  getLocalDirectiveProgram,
  MAX_PREPROCESS_CACHE_ENTRIES,
  setBoundedCacheEntry,
} from "./directive-program-cache";

const compositeSummaryCache = new Map<string, PreprocessState>();

type SingleDocumentPreprocessParams = {
  fileId: string;
  source: string;
  includeGraph: IncludeGraphEdge[];
  initialActiveDefineTable: DefineTable;
  externalDefineNames: Set<string>;
};

type CompositeEvaluationSession = {
  includeGraph: IncludeGraphEdge[];
  externalDefineNames: Set<string>;
  resolveIncludeSource: (fileId: string) => string | null;
  reachableSourceFingerprint: string;
  onCompositeVisit?: (recursiveVisitCount: number) => void;
  inFlight: Set<string>;
  recursiveVisitCount: number;
  requiredSourceFileIds: Set<string>;
  missingRequiredSourceFileIds: Set<string>;
};

export type CompositePreprocessDemandMetadata = {
  requiredSourceComplete: boolean;
  requiredSourceMissingCount: number;
  requiredSourceFileIds: string[];
  missingRequiredSourceFileIds: string[];
};

export type CompositePreprocessResult = {
  state: PreprocessState;
  demand: CompositePreprocessDemandMetadata;
};

function evaluateSingleDocumentPreprocess(params: SingleDocumentPreprocessParams): PreprocessState {
  return evaluateDirectiveProgram({
    fileId: params.fileId,
    source: params.source,
    includeGraph: params.includeGraph,
    initialActiveDefineTable: params.initialActiveDefineTable,
    externalDefineNames: params.externalDefineNames,
    expandIncludes: false,
  });
}

function buildCompositeSummaryKey(
  fileId: string,
  sourceHash: string,
  reachableSourceFingerprint: string,
  initialTable: DefineTable,
): { summaryKey: string; envFingerprint: string } {
  const envFingerprint = fingerprintActiveDefineTable(initialTable);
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

function recordCompositeVisit(session: CompositeEvaluationSession): void {
  session.recursiveVisitCount += 1;
  session.onCompositeVisit?.(session.recursiveVisitCount);
}

function evaluateCompositeDocument(
  session: CompositeEvaluationSession,
  fileId: string,
  source: string,
  initialTable: DefineTable,
): PreprocessState {
  if (fileId) {
    session.requiredSourceFileIds.add(fileId);
    session.missingRequiredSourceFileIds.delete(fileId);
  }
  const program = getLocalDirectiveProgram({
    fileId,
    source,
    includeGraph: session.includeGraph,
  });
  const { envFingerprint, summaryKey } = buildCompositeSummaryKey(
    fileId,
    program.sourceHash,
    session.reachableSourceFingerprint,
    initialTable,
  );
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
    const evaluated = evaluateDirectiveProgram({
      fileId,
      source,
      includeGraph: session.includeGraph,
      initialActiveDefineTable: initialTable,
      externalDefineNames: session.externalDefineNames,
      expandIncludes: true,
      evaluateInclude: (targetFileId, currentDefineTable) => {
        const childSource = session.resolveIncludeSource(targetFileId);
        if (!childSource) {
          if (targetFileId) {
            session.missingRequiredSourceFileIds.add(targetFileId);
          }
          return null;
        }
        if (targetFileId) {
          session.requiredSourceFileIds.add(targetFileId);
          session.missingRequiredSourceFileIds.delete(targetFileId);
        }
        const childState = evaluateCompositeDocument(
          session,
          targetFileId,
          childSource,
          currentDefineTable,
        );
        return childState.activeDefineTable;
      },
    });
    setBoundedCacheEntry(
      compositeSummaryCache,
      summaryKey,
      evaluated,
      MAX_PREPROCESS_CACHE_ENTRIES,
    );
    return evaluated;
  } finally {
    session.inFlight.delete(stackKey);
  }
}

export function preprocessHlslSource(params: {
  fileId: string;
  source: string;
  includeGraph?: IncludeGraphEdge[];
  externalDefines?: Iterable<string>;
}): PreprocessState {
  const { externalDefineNames, activeDefineTable } = createInitialDefineState(params.externalDefines);
  return evaluateSingleDocumentPreprocess({
    fileId: params.fileId,
    source: params.source,
    includeGraph: params.includeGraph || [],
    initialActiveDefineTable: activeDefineTable,
    externalDefineNames,
  });
}

export function clearPreprocessEvaluationCaches(): void {
  clearLocalDirectiveProgramCache();
  compositeSummaryCache.clear();
  clearDefineTableFingerprintCache();
}

export function preprocessHlslSourceComposite(params: {
  fileId: string;
  source: string;
  includeGraph?: IncludeGraphEdge[];
  externalDefines?: Iterable<string>;
  resolveIncludeSource: (fileId: string) => string | null;
  reachableSourceFingerprint?: string;
  onCompositeVisit?: (recursiveVisitCount: number) => void;
}): PreprocessState {
  return preprocessHlslSourceCompositeWithMetadata(params).state;
}

export function preprocessHlslSourceCompositeWithMetadata(params: {
  fileId: string;
  source: string;
  includeGraph?: IncludeGraphEdge[];
  externalDefines?: Iterable<string>;
  resolveIncludeSource: (fileId: string) => string | null;
  reachableSourceFingerprint?: string;
  onCompositeVisit?: (recursiveVisitCount: number) => void;
}): CompositePreprocessResult {
  const includeGraph = params.includeGraph || [];
  const { externalDefineNames, activeDefineTable } = createInitialDefineState(params.externalDefines);
  const session: CompositeEvaluationSession = {
    includeGraph,
    externalDefineNames,
    resolveIncludeSource: params.resolveIncludeSource,
    reachableSourceFingerprint: String(params.reachableSourceFingerprint || "").trim(),
    onCompositeVisit: params.onCompositeVisit,
    inFlight: new Set<string>(),
    recursiveVisitCount: 0,
    requiredSourceFileIds: new Set<string>(),
    missingRequiredSourceFileIds: new Set<string>(),
  };
  const state = evaluateCompositeDocument(
    session,
    params.fileId,
    params.source,
    activeDefineTable,
  );
  session.requiredSourceFileIds.delete(params.fileId);
  session.missingRequiredSourceFileIds.delete(params.fileId);
  return {
    state,
    demand: {
      requiredSourceComplete: session.missingRequiredSourceFileIds.size === 0,
      requiredSourceMissingCount: session.missingRequiredSourceFileIds.size,
      requiredSourceFileIds: [...session.requiredSourceFileIds].sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" })),
      missingRequiredSourceFileIds: [...session.missingRequiredSourceFileIds].sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" })),
    },
  };
}
