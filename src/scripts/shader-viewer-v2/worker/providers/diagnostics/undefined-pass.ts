import type { ViewerV2Diagnostic } from "../../../types";
import type { QueryEngine } from "../../semantic/query-engine";
import {
  findMatchingParen,
  IDENTIFIER_REGEX,
  makeRange,
  maskQuotedStrings,
  pushDiagnostic,
  shouldSkipSemanticLine,
  stripLineComment,
} from "./shared";

type DiagnosticsQueryEngine = QueryEngine;

export function resolveUndefinedIdentifierDiagnostics(
  engine: DiagnosticsQueryEngine,
  lines: string[],
  semanticLines: ReadonlySet<number>,
  keywordSet: ReadonlySet<string>,
  intrinsicSet: ReadonlySet<string>,
  typeSet: ReadonlySet<string>,
  macroSet: ReadonlySet<string>,
  identifierCandidateCache: Map<string, ReturnType<DiagnosticsQueryEngine["resolveIdentifierCandidates"]>>,
  output: ViewerV2Diagnostic[],
  seen: Set<string>,
): void {
  const definitionPos = new Set(
    engine.doc.symbols.map((symbol) => `${symbol.range.start.line}:${symbol.range.start.col}:${symbol.name}`),
  );

  for (let lineNo = 1; lineNo <= lines.length; lineNo += 1) {
    const raw = lines[lineNo - 1] || "";
    const line = maskQuotedStrings(stripLineComment(raw));
    if (shouldSkipSemanticLine(engine, lineNo, line, semanticLines)) continue;
    const callNameRanges: Array<{ start: number; end: number }> = [];
    const macroArgRanges: Array<{ start: number; end: number }> = [];
    const callRegex = /\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/g;
    let callMatch: RegExpExecArray | null = null;
    while ((callMatch = callRegex.exec(line)) !== null) {
      const callee = callMatch[1];
      callNameRanges.push({
        start: callMatch.index,
        end: callMatch.index + callee.length,
      });
      const looksMacroCall = macroSet.has(callee.toLowerCase()) || /^_?[A-Z][A-Z0-9_]*$/.test(callee);
      if (!looksMacroCall) continue;
      const openIdx = callMatch.index + callMatch[0].lastIndexOf("(");
      const closeIdx = findMatchingParen(line, openIdx);
      if (openIdx < 0 || closeIdx < 0 || closeIdx <= openIdx) continue;
      macroArgRanges.push({ start: openIdx + 1, end: closeIdx });
    }

    IDENTIFIER_REGEX.lastIndex = 0;
    let match: RegExpExecArray | null = null;
    while ((match = IDENTIFIER_REGEX.exec(line)) !== null) {
      const name = match[0];
      const start = match.index;
      const end = start + name.length;
      const startCol = start + 1;
      const endCol = startCol + name.length;
      const prev = line[start - 1] || "";
      const next = line[end] || "";
      const lower = name.toLowerCase();

      if (callNameRanges.some((range) => start >= range.start && end <= range.end)) continue;
      if (macroArgRanges.some((range) => start >= range.start && end <= range.end)) continue;
      if (prev === "." || prev === ":" || prev === "#") continue;
      if (/\w/.test(prev) || /\w/.test(next)) continue;
      if (/^_?[A-Z][A-Z0-9_]*$/.test(name)) continue;
      if (/^SV_/i.test(name)) continue;
      if (keywordSet.has(lower) || intrinsicSet.has(lower) || typeSet.has(lower) || macroSet.has(lower)) continue;
      if (definitionPos.has(`${lineNo}:${startCol}:${name}`)) continue;

      const candidateCacheKey = `${lineNo}:${startCol}:${name}`;
      const cachedCandidates = identifierCandidateCache.get(candidateCacheKey);
      const candidates = cachedCandidates
        || engine.resolveIdentifierCandidates({ line: lineNo, col: startCol + 1 }, name);
      if (!cachedCandidates) {
        identifierCandidateCache.set(candidateCacheKey, candidates);
      }
      if (candidates.length > 0) continue;

      pushDiagnostic(output, seen, {
        code: "SEMANTIC_UNDEFINED_SYMBOL",
        message: `'${name}' is not defined in current scope/include graph.`,
        severity: "error",
        range: makeRange(lineNo, startCol, endCol),
      });
    }
  }
}
