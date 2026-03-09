import type { ViewerV2Diagnostic } from "../../types";
import { IndexStore } from "../index-store";
import { createQueryEngineSync } from "../semantic/query-engine";
import { collectReachableMacroNameSet, collectReachableTypeNameSet } from "../semantic/intellisense-context";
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

export function provideDiagnostics(store: IndexStore, fileId: string): ViewerV2Diagnostic[] {
  const engine = createQueryEngineSync(store, fileId);
  if (!engine) return [];

  const doc = engine.doc;
  const maskedLines = maskCommentsPreserveLayout(doc.source).split("\n");
  const semanticLines = collectSemanticLineSet(doc, maskedLines.length);
  const keywordSet = store.getKeywordSet();
  const intrinsicSet = store.getIntrinsicSet();
  const typeSet = new Set<string>([
    ...store.getTypeKeywordSet(),
    ...collectReachableTypeNameSet(store, doc),
  ]);
  const macroSet = collectReachableMacroNameSet(store, doc);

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
