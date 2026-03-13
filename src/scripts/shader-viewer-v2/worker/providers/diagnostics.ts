import type { ViewerV2Diagnostic } from "../../types";
import { IndexStore } from "../index-store";
import { createQueryEngineSync } from "../semantic/query-engine";
import { maskCommentsPreserveLayout } from "../semantic/text-mask";
import { resolveCallDiagnostics } from "./diagnostics/call-pass";
import { resolveIncludeDiagnostics } from "./diagnostics/include-pass";
import { resolveUndefinedIdentifierDiagnostics } from "./diagnostics/undefined-pass";
import {
  collectSemanticLineSet,
  makeRange,
  normalizeParseDiagnosticCode,
  pushDiagnostic,
} from "./diagnostics/shared";

type DiagnosticsInputCacheEntry = {
  key: string;
  maskedLines: string[];
  semanticLines: Set<number>;
};

const diagnosticsInputCache = new Map<string, DiagnosticsInputCacheEntry>();

export function provideDiagnostics(store: IndexStore, fileId: string): ViewerV2Diagnostic[] {
  const engine = createQueryEngineSync(store, fileId);
  if (!engine) return [];

  const doc = engine.doc;
  const { maskedLines, semanticLines } = getDiagnosticsInputs(doc);
  const { mergedSemanticContext } = engine.requestContext;
  const keywordSet = store.getKeywordSet();
  const intrinsicSet = store.getIntrinsicSet();
  const typeSet = new Set<string>([
    ...store.getTypeKeywordSet(),
    ...mergedSemanticContext.typeBuckets.allNames,
  ]);
  const macroSet = mergedSemanticContext.macroNames;
  const identifierCandidateCache = new Map<string, ReturnType<typeof engine.resolveIdentifierCandidates>>();

  const merged: ViewerV2Diagnostic[] = [];
  const seen = new Set<string>();

  for (const item of doc.diagnostics) {
    pushDiagnostic(merged, seen, {
      ...item,
      code: normalizeParseDiagnosticCode(item.code),
    });
  }

  if (doc.preprocess.hasUnbalancedConditionals) {
    pushDiagnostic(merged, seen, {
      code: "PREPROC_UNBALANCED_CONDITIONAL",
      message: "Preprocessor conditionals are not balanced. Check #if/#elif/#else/#endif pairs.",
      severity: "warning",
      range: makeRange(1, 1, 2),
    });
  }

  resolveIncludeDiagnostics(engine, merged, seen);
  resolveCallDiagnostics(engine, maskedLines, semanticLines, keywordSet, intrinsicSet, typeSet, macroSet, merged, seen);
  resolveUndefinedIdentifierDiagnostics(
    engine,
    maskedLines,
    semanticLines,
    keywordSet,
    intrinsicSet,
    typeSet,
    macroSet,
    identifierCandidateCache,
    merged,
    seen,
  );

  return merged
    .sort((a, b) => {
      if (a.range.start.line !== b.range.start.line) return a.range.start.line - b.range.start.line;
      if (a.range.start.col !== b.range.start.col) return a.range.start.col - b.range.start.col;
      return a.code.localeCompare(b.code);
    })
    .slice(0, 500);
}

export function clearDiagnosticsComputationCache(fileId?: string): void {
  if (typeof fileId === "string" && fileId.trim()) {
    diagnosticsInputCache.delete(fileId);
    return;
  }
  diagnosticsInputCache.clear();
}

function getDiagnosticsInputs(doc: Parameters<typeof collectSemanticLineSet>[0]): DiagnosticsInputCacheEntry {
  const key = `${doc.version}:${doc.ast.sourceHash}:${doc.language}:${doc.blockMap.length}`;
  const cached = diagnosticsInputCache.get(doc.fileId);
  if (cached && cached.key === key) {
    return cached;
  }

  const maskedLines = maskCommentsPreserveLayout(doc.source).split("\n");
  const semanticLines = collectSemanticLineSet(doc, maskedLines.length);
  const next = {
    key,
    maskedLines,
    semanticLines,
  };
  diagnosticsInputCache.set(doc.fileId, next);
  return next;
}
