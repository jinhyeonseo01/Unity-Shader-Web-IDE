import type { ViewerV2Diagnostic } from "../../../types";
import type { QueryEngine } from "../../semantic/query-engine";
import {
  findNamePosition,
  parseStructHeaderAtLine,
  parseVariableDeclarationAtLine,
} from "../../hlsl-parser-declarations";
import { parseFunction } from "../../hlsl-parser-signatures";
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

type LineSyntaxHints = {
  declarationPosKeys: Set<string>;
  annotationPosKeys: Set<string>;
};

function buildIdentifierPosKey(startCol: number, name: string): string {
  return `${Math.max(1, startCol)}:${String(name || "")}`;
}

function collectAnnotationPosKeys(lineText: string): Set<string> {
  const out = new Set<string>();
  if (lineText.includes("?")) return out;
  const annotationRegex = /:\s*([A-Za-z_][A-Za-z0-9_]*)/g;
  let match: RegExpExecArray | null = null;
  while ((match = annotationRegex.exec(lineText)) !== null) {
    const name = String(match[1] || "").trim();
    if (!name) continue;
    const startCol = match.index + match[0].lastIndexOf(name) + 1;
    out.add(buildIdentifierPosKey(startCol, name));
  }
  return out;
}

function getLineSyntaxHints(
  lines: string[],
  lineNo: number,
  cache: Map<number, LineSyntaxHints>,
): LineSyntaxHints {
  const cached = cache.get(lineNo);
  if (cached) return cached;

  const lineText = stripLineComment(lines[lineNo - 1] || "");
  const declarationPosKeys = new Set<string>();

  const variableDecl = parseVariableDeclarationAtLine(lines, lineNo, lines.length);
  for (const item of variableDecl?.names || []) {
    if (item.line !== lineNo) continue;
    declarationPosKeys.add(buildIdentifierPosKey(item.col, item.name));
  }

  const structHeader = parseStructHeaderAtLine(lineText);
  if (structHeader?.tagName) {
    const position = findNamePosition(lines, lineNo, lineNo, structHeader.tagName);
    declarationPosKeys.add(buildIdentifierPosKey(position.col, structHeader.tagName));
  }

  const cbufferMatch = /^\s*cbuffer\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(lineText);
  if (cbufferMatch?.[1]) {
    declarationPosKeys.add(buildIdentifierPosKey(lineText.indexOf(cbufferMatch[1]) + 1, cbufferMatch[1]));
  }

  const functionDecl = parseFunction(lines, lineNo, lines.length);
  if (functionDecl?.nameLine === lineNo) {
    declarationPosKeys.add(buildIdentifierPosKey(functionDecl.nameCol, functionDecl.name));
  }

  const next: LineSyntaxHints = {
    declarationPosKeys,
    annotationPosKeys: collectAnnotationPosKeys(lineText),
  };
  cache.set(lineNo, next);
  return next;
}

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
  const lineSyntaxHintCache = new Map<number, LineSyntaxHints>();

  for (let lineNo = 1; lineNo <= lines.length; lineNo += 1) {
    const raw = lines[lineNo - 1] || "";
    const line = maskQuotedStrings(stripLineComment(raw));
    if (shouldSkipSemanticLine(engine, lineNo, line, semanticLines)) continue;
    const lineSyntaxHints = getLineSyntaxHints(lines, lineNo, lineSyntaxHintCache);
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
      if (lineSyntaxHints.declarationPosKeys.has(buildIdentifierPosKey(startCol, name))) continue;
      if (lineSyntaxHints.annotationPosKeys.has(buildIdentifierPosKey(startCol, name))) continue;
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
