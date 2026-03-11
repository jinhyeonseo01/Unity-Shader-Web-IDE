import type { PreprocessState } from "../types";
import type { IncludeGraphEdge } from "../include-graph-utils";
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

export function preprocessHlslSource(params: {
  fileId: string;
  source: string;
  includeGraph?: IncludeGraphEdge[];
  externalDefines?: Iterable<string>;
}): PreprocessState {
  const { externalDefineNames, activeDefineTable } = createInitialDefineState(params.externalDefines);
  return evaluateDirectiveProgram({
    fileId: params.fileId,
    source: params.source,
    includeGraph: params.includeGraph || [],
    initialActiveDefineTable: activeDefineTable,
    externalDefineNames,
    expandIncludes: false,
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
  const includeGraph = params.includeGraph || [];
  const { externalDefineNames, activeDefineTable } = createInitialDefineState(params.externalDefines);
  const reachableSourceFingerprint = String(params.reachableSourceFingerprint || "").trim();
  const inFlight = new Set<string>();
  let recursiveVisitCount = 0;

  const evaluateComposite = (fileId: string, source: string, initialTable: DefineTable): PreprocessState => {
    const program = getLocalDirectiveProgram({ fileId, source, includeGraph });
    const envFingerprint = fingerprintActiveDefineTable(initialTable);
    const summaryKey = [
      fileId,
      program.sourceHash,
      reachableSourceFingerprint,
      envFingerprint,
    ].join("\u0000");
    const cached = compositeSummaryCache.get(summaryKey);
    if (cached) {
      return cached;
    }

    const stackKey = `${fileId}\u0000${envFingerprint}`;
    if (inFlight.has(stackKey)) {
      return evaluateDirectiveProgram({
        fileId,
        source,
        includeGraph,
        initialActiveDefineTable: initialTable,
        externalDefineNames,
        expandIncludes: false,
      });
    }

    inFlight.add(stackKey);
    try {
      recursiveVisitCount += 1;
      params.onCompositeVisit?.(recursiveVisitCount);
      const evaluated = evaluateDirectiveProgram({
        fileId,
        source,
        includeGraph,
        initialActiveDefineTable: initialTable,
        externalDefineNames,
        expandIncludes: true,
        evaluateInclude: (targetFileId, currentDefineTable) => {
          const childSource = params.resolveIncludeSource(targetFileId);
          if (!childSource) {
            return null;
          }
          const childState = evaluateComposite(targetFileId, childSource, currentDefineTable);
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
      inFlight.delete(stackKey);
    }
  };

  return evaluateComposite(params.fileId, params.source, activeDefineTable);
}
