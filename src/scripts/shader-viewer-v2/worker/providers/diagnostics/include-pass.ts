import { createQueryEngine } from "../../semantic/query-engine";
import type { ViewerV2Diagnostic } from "../../../types";
import { makeRange, pushDiagnostic } from "./shared";

type DiagnosticsQueryEngine = NonNullable<ReturnType<typeof createQueryEngine>>;

export function resolveIncludeDiagnostics(
  engine: DiagnosticsQueryEngine,
  output: ViewerV2Diagnostic[],
  seen: Set<string>,
): void {
  for (const include of engine.doc.preprocess.includeDirectives) {
    if (!include.active) continue;
    if (engine.lineBranchState(include.line) === "inactive") continue;
    const literal = String(include.literal || "").trim();
    if (!literal) continue;
    const target = include.targetFileId || engine.resolveIncludeTarget({ line: include.line, col: 1 }, literal);
    if (target) continue;
    const rawLine = engine.doc.lines[include.line - 1] || "";
    const startCol = Math.max(1, rawLine.indexOf(literal) + 1);
    pushDiagnostic(output, seen, {
      code: "PREPROC_INCLUDE_NOT_FOUND",
      message: `Include target '${literal}' was not found in include graph.`,
      severity: "error",
      range: makeRange(include.line, startCol, startCol + literal.length),
    });
  }
}
