import type { ViewerV2Diagnostic, ViewerV2Symbol } from "../../types";
import { IndexStore } from "../index-store";
import { createQueryEngine } from "../semantic/query-engine";
import { collectReachableMacroNameSet, collectReachableTypeNameSet } from "../semantic/intellisense-context";
import {
  parseParamCountFromSignature,
  parseParamTypesFromSignature,
  splitTopLevelCommaSegments,
} from "../semantic/signature-utils";
import { typeDistance } from "../semantic/type-system";
import { maskCommentsPreserveLayout } from "../semantic/text-mask";
import type { DocumentIndex } from "../types";

const IDENTIFIER_REGEX = /\b[A-Za-z_][A-Za-z0-9_]*\b/g;

function makeRange(line: number, startCol: number, endCol: number) {
  return {
    start: { line, col: Math.max(1, startCol) },
    end: { line, col: Math.max(Math.max(1, startCol), endCol) },
  };
}

function stripLineComment(line: string): string {
  const idx = line.indexOf("//");
  return idx >= 0 ? line.slice(0, idx) : line;
}

function maskQuotedStrings(input: string): string {
  let out = "";
  let inString = false;
  let escaped = false;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (inString) {
      out += " ";
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
      } else if (ch === "\"") {
        inString = false;
      }
      continue;
    }
    if (ch === "\"") {
      out += " ";
      inString = true;
      escaped = false;
      continue;
    }
    out += ch;
  }
  return out;
}

function findMatchingParen(text: string, openIndex: number): number {
  let depth = 0;
  for (let i = openIndex; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === "(") depth += 1;
    else if (ch === ")") {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function pushDiagnostic(list: ViewerV2Diagnostic[], seen: Set<string>, diagnostic: ViewerV2Diagnostic): void {
  const key = `${diagnostic.code}:${diagnostic.range.start.line}:${diagnostic.range.start.col}:${diagnostic.message}`;
  if (seen.has(key)) return;
  seen.add(key);
  list.push(diagnostic);
}

function collectSemanticLineSet(
  doc: DocumentIndex,
  lineCount: number,
): Set<number> {
  if (doc.language !== "shaderlab") {
    const all = new Set<number>();
    for (let lineNo = 1; lineNo <= lineCount; lineNo += 1) all.add(lineNo);
    return all;
  }
  const set = new Set<number>();
  for (const block of doc.blockMap || []) {
    const start = Math.max(1, Number(block.contentStartLine || 0));
    const end = Math.min(lineCount, Math.max(start, Number(block.contentEndLine || 0)));
    for (let lineNo = start; lineNo <= end; lineNo += 1) {
      set.add(lineNo);
    }
  }
  return set;
}

function shouldSkipSemanticLine(
  engine: NonNullable<ReturnType<typeof createQueryEngine>>,
  lineNo: number,
  line: string,
  semanticLines: ReadonlySet<number>,
): boolean {
  if (!semanticLines.has(lineNo)) return true;
  if (engine.lineBranchState(lineNo) === "inactive") return true;
  if (/^\s*#/.test(line)) return true;
  return false;
}

function normalizeParseDiagnosticCode(code: string): string {
  if (code.startsWith("PARSE_")) return code;
  return `PARSE_${code}`;
}

function resolveIncludeDiagnostics(
  engine: NonNullable<ReturnType<typeof createQueryEngine>>,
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

function collectFunctionCandidates(engine: NonNullable<ReturnType<typeof createQueryEngine>>, line: number, col: number, callee: string): ViewerV2Symbol[] {
  return engine.resolveIdentifierCandidates({ line, col }, callee)
    .filter((symbol) => symbol.kind === "function" || symbol.kind === "intrinsic");
}

function resolveCallDiagnostics(
  engine: NonNullable<ReturnType<typeof createQueryEngine>>,
  lines: string[],
  semanticLines: ReadonlySet<number>,
  keywordSet: ReadonlySet<string>,
  intrinsicSet: ReadonlySet<string>,
  typeSet: ReadonlySet<string>,
  macroSet: ReadonlySet<string>,
  output: ViewerV2Diagnostic[],
  seen: Set<string>,
): void {
  for (let lineNo = 1; lineNo <= lines.length; lineNo += 1) {
    const raw = lines[lineNo - 1] || "";
    const line = maskQuotedStrings(stripLineComment(raw));
    if (shouldSkipSemanticLine(engine, lineNo, line, semanticLines)) continue;

    const callRegex = /\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/g;
    let callMatch: RegExpExecArray | null = null;
    while ((callMatch = callRegex.exec(line)) !== null) {
      const callee = callMatch[1];
      const calleeStart = callMatch.index;
      const calleeStartCol = calleeStart + 1;
      const calleeEndCol = calleeStartCol + callee.length;
      const prev = line[calleeStart - 1] || "";
      if (prev === "." || prev === ":" || prev === "#") continue;

      const lower = callee.toLowerCase();
      if (keywordSet.has(lower) || intrinsicSet.has(lower) || typeSet.has(lower) || macroSet.has(lower)) continue;

      const openIdx = callMatch.index + callMatch[0].lastIndexOf("(");
      const closeIdx = findMatchingParen(line, openIdx);
      if (closeIdx < 0) {
        pushDiagnostic(output, seen, {
          code: "SEMANTIC_CALL_PAREN_UNCLOSED",
          message: `Call expression '${callee}(' has no closing parenthesis.`,
          severity: "error",
          range: makeRange(lineNo, calleeStartCol, calleeEndCol),
        });
        continue;
      }

      const argText = line.slice(openIdx + 1, closeIdx);
      const argSegments = splitTopLevelCommaSegments(argText).filter((segment) => segment.text.trim().length > 0);
      const argCount = argSegments.length;
      const candidates = collectFunctionCandidates(engine, lineNo, calleeEndCol, callee);
      if (candidates.length === 0) {
        pushDiagnostic(output, seen, {
          code: "SEMANTIC_UNDEFINED_FUNCTION",
          message: `'${callee}' is not defined. Add the declaration or required include.`,
          severity: "error",
          range: makeRange(lineNo, calleeStartCol, calleeEndCol),
        });
        continue;
      }

      const callResolution = engine.resolveCall({ line: lineNo, col: calleeEndCol + 1 });
      const argTypes = callResolution?.call.name === callee ? callResolution.argTypes : null;
      const ranked = engine.rankOverloads(candidates, { line: lineNo, col: calleeEndCol + 1 }, argCount, argTypes);
      const best = ranked[0] || null;
      if (!best) continue;

      const expectedCounts = [...new Set(candidates
        .map((symbol) => parseParamCountFromSignature(symbol.signature))
        .filter((count): count is number => count !== null))]
        .sort((a, b) => a - b);
      const bestParamCount = parseParamCountFromSignature(best.signature);
      if (bestParamCount !== null && bestParamCount !== argCount) {
        const expected = expectedCounts.length > 0 ? expectedCounts.join(", ") : "?";
        pushDiagnostic(output, seen, {
          code: "SEMANTIC_ARG_COUNT_MISMATCH",
          message: `'${callee}' expects argument count [${expected}] but got ${argCount}.`,
          severity: "error",
          range: makeRange(lineNo, calleeStartCol, calleeEndCol),
        });
        continue;
      }

      if (!argTypes || argTypes.length === 0) continue;
      const paramTypes = parseParamTypesFromSignature(best.signature);
      if (paramTypes.length !== argTypes.length) continue;
      for (let i = 0; i < argTypes.length; i += 1) {
        const expectedType = paramTypes[i];
        const actualType = argTypes[i];
        if (!expectedType || !actualType) continue;
        const dist = typeDistance(expectedType, actualType);
        if (dist < 8) continue;
        const segment = argSegments[i];
        const leading = segment.text.length - segment.text.trimStart().length;
        const trimmedLength = Math.max(1, segment.text.trim().length);
        const startCol = openIdx + 2 + segment.start + leading;
        const endCol = startCol + trimmedLength;
        pushDiagnostic(output, seen, {
          code: "SEMANTIC_ARG_TYPE_MISMATCH",
          message: `Argument ${i + 1} type mismatch: expected '${expectedType}' but got '${actualType}'.`,
          severity: "warning",
          range: makeRange(lineNo, startCol, endCol),
        });
      }
    }
  }
}

function resolveUndefinedIdentifierDiagnostics(
  engine: NonNullable<ReturnType<typeof createQueryEngine>>,
  lines: string[],
  semanticLines: ReadonlySet<number>,
  keywordSet: ReadonlySet<string>,
  intrinsicSet: ReadonlySet<string>,
  typeSet: ReadonlySet<string>,
  macroSet: ReadonlySet<string>,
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

      const candidates = engine.resolveIdentifierCandidates({ line: lineNo, col: startCol + 1 }, name);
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

export function provideDiagnostics(store: IndexStore, fileId: string): ViewerV2Diagnostic[] {
  const engine = createQueryEngine(store, fileId);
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
  resolveUndefinedIdentifierDiagnostics(engine, maskedLines, semanticLines, keywordSet, intrinsicSet, typeSet, macroSet, merged, seen);

  return merged
    .sort((a, b) => {
      if (a.range.start.line !== b.range.start.line) return a.range.start.line - b.range.start.line;
      if (a.range.start.col !== b.range.start.col) return a.range.start.col - b.range.start.col;
      return a.code.localeCompare(b.code);
    })
    .slice(0, 500);
}
