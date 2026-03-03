import type { ViewerV2Diagnostic, ViewerV2Symbol } from "../../types";
import { IndexStore } from "../index-store";
import type { DocumentIndex } from "../types";
import { collectScopeChain, findInnermostScope } from "../semantic/scope-graph";
import { inferBaseIdentifierType, normalizeTypeName } from "../semantic/type-inference";
import { typeDistance } from "../semantic/type-system";
import { inferExpressionTypeAtLine } from "../semantic/expression-type";
import { collectReachableFileIds } from "../semantic/intellisense-context";
import {
  parseParamCountFromSignature,
  parseParamTypesFromSignature,
  splitTopLevelCommaSegments,
} from "../semantic/signature-utils";
import { maskCommentsPreserveLayout } from "../semantic/text-mask";

// Diagnostics provider pipeline:
// 1) parser diagnostics pass-through
// 2) preprocessor integrity checks
// 3) semantic checks (include/call/identifier resolution)
const IDENTIFIER_REGEX = /\b[A-Za-z_][A-Za-z0-9_]*\b/g;
const TYPE_SET_CACHE = new Map<string, { version: number; set: Set<string> }>();
const MACRO_SET_CACHE = new Map<string, { version: number; projectMacroCount: number; set: Set<string> }>();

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
    if (ch === "(") {
      depth += 1;
    } else if (ch === ")") {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function hasSymbolName(symbols: ViewerV2Symbol[], name: string): boolean {
  return symbols.some((symbol) => symbol.name === name);
}

function collectKeywordSet(store: IndexStore): ReadonlySet<string> {
  return store.getKeywordSet();
}

function collectIntrinsicSet(store: IndexStore): ReadonlySet<string> {
  return store.getIntrinsicSet();
}

function collectTypeSet(store: IndexStore, doc: DocumentIndex): Set<string> {
  const cached = TYPE_SET_CACHE.get(doc.fileId);
  if (cached && cached.version === doc.version) {
    return cached.set;
  }

  const set = new Set<string>(store.getTypeKeywordSet());
  for (const symbol of doc.symbols) {
    if (symbol.kind === "struct" || symbol.kind === "type-alias" || symbol.kind === "cbuffer") {
      set.add(symbol.name.toLowerCase());
    }
  }
  for (const symbol of store.getDomainSymbols("type")) {
    if (symbol.kind === "struct" || symbol.kind === "type-alias" || symbol.kind === "cbuffer") {
      set.add(symbol.name.toLowerCase());
    }
  }
  TYPE_SET_CACHE.set(doc.fileId, { version: doc.version, set });
  return set;
}

function pushDiagnostic(list: ViewerV2Diagnostic[], seen: Set<string>, diagnostic: ViewerV2Diagnostic): void {
  const key = `${diagnostic.code}:${diagnostic.range.start.line}:${diagnostic.range.start.col}:${diagnostic.message}`;
  if (seen.has(key)) return;
  seen.add(key);
  list.push(diagnostic);
}

function isLineAnalyzable(doc: DocumentIndex, lineNo: number): boolean {
  if (!doc.preprocess.activeLines || doc.preprocess.activeLines.size === 0) return true;
  return doc.preprocess.activeLines.has(lineNo);
}

function collectSemanticLineSet(doc: DocumentIndex, lineCount: number): Set<number> {
  // ShaderLab host lines should not go through HLSL undefined-symbol diagnostics.
  // Only embedded HLSL content ranges are semantic-analysis targets.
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

function collectMacroSet(store: IndexStore, doc: DocumentIndex): Set<string> {
  const projectMacroCount = store.getDomainSymbols("macro").length;
  const cached = MACRO_SET_CACHE.get(doc.fileId);
  if (cached && cached.version === doc.version && cached.projectMacroCount === projectMacroCount) {
    return cached.set;
  }

  const set = new Set<string>();
  for (const symbol of doc.symbols) {
    if (symbol.kind !== "macro") continue;
    set.add(symbol.name.toLowerCase());
  }
  for (const symbol of store.getDomainSymbols("macro")) {
    if (symbol.kind !== "macro") continue;
    set.add(symbol.name.toLowerCase());
  }
  MACRO_SET_CACHE.set(doc.fileId, { version: doc.version, projectMacroCount, set });
  return set;
}

function isResolvableIdentifier(
  store: IndexStore,
  doc: DocumentIndex,
  name: string,
  lineNo: number,
  scopeChain: string[],
  reachableFileIds: ReadonlySet<string>,
  keywordSet: ReadonlySet<string>,
  intrinsicSet: ReadonlySet<string>,
): boolean {
  const normalized = name.toLowerCase();
  if (keywordSet.has(normalized) || intrinsicSet.has(normalized)) return true;
  if (/^SV_/i.test(name)) return true;
  if (normalizeTypeName(inferBaseIdentifierType(name, doc.symbols, lineNo, scopeChain))) return true;
  if (hasSymbolName(doc.symbols, name)) return true;
  return store.getProjectSymbolsByName(name).some((symbol) => reachableFileIds.has(symbol.fileId));
}

function collectFunctionCandidatesForCall(
  store: IndexStore,
  doc: DocumentIndex,
  callee: string,
  reachableFileIds: ReadonlySet<string>,
): ViewerV2Symbol[] {
  const merged = [
    ...doc.symbols.filter((symbol) => symbol.kind === "function" && symbol.name === callee),
    ...store.getProjectSymbolsByName(callee).filter((symbol) => symbol.kind === "function" && reachableFileIds.has(symbol.fileId)),
  ];
  const out: ViewerV2Symbol[] = [];
  const seen = new Set<string>();
  for (const symbol of merged) {
    const key = `${symbol.name}::${String(symbol.signature || "").trim()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(symbol);
  }
  return out;
}

function shouldSkipSemanticLine(doc: DocumentIndex, lineNo: number, line: string, semanticLines: ReadonlySet<number>): boolean {
  if (!semanticLines.has(lineNo)) return true;
  if (!isLineAnalyzable(doc, lineNo)) return true;
  if (/^\s*#/.test(line)) return true;
  return false;
}

function isMemberOrDirectiveCall(line: string, calleeStart: number): boolean {
  const prev = line[calleeStart - 1] || "";
  return prev === "." || prev === ":" || prev === "#";
}

function resolveIncludeTargetForLine(
  store: IndexStore,
  doc: DocumentIndex,
  lineNo: number,
  literal: string,
): string | null {
  const config = store.getConfig();
  const resolved = config.includeGraph.find((edge) => {
    const source = edge.sourceFileId || edge.fileId || "";
    if (source !== doc.fileId) return false;
    const edgeLiteral = String(edge.literal || "").trim();
    if (edgeLiteral && edgeLiteral === literal) return true;
    return Number(edge.range?.start?.line || 0) === lineNo;
  });
  return resolved?.target || null;
}

function collectIncludeDiagnostics(
  store: IndexStore,
  doc: DocumentIndex,
  output: ViewerV2Diagnostic[],
  seen: Set<string>,
): void {
  for (const include of doc.preprocess.includeDirectives) {
    if (!include.active) continue;
    const lineNo = include.line;
    if (!isLineAnalyzable(doc, lineNo)) continue;
    const literal = String(include.literal || "").trim();
    if (!literal) continue;
    const target = include.targetFileId || resolveIncludeTargetForLine(store, doc, lineNo, literal);
    if (target) continue;
    const rawLine = doc.lines[lineNo - 1] || "";
    const startCol = Math.max(1, rawLine.indexOf(literal) + 1);
    pushDiagnostic(output, seen, {
      code: "PREPROC_INCLUDE_NOT_FOUND",
      message: `Include target '${literal}' was not found in include graph.`,
      severity: "error",
      range: makeRange(lineNo, startCol, startCol + literal.length),
    });
  }
}

function collectCallDiagnostics(
  store: IndexStore,
  doc: DocumentIndex,
  lines: string[],
  semanticLines: ReadonlySet<number>,
  macroSet: ReadonlySet<string>,
  output: ViewerV2Diagnostic[],
  seen: Set<string>,
  keywordSet: ReadonlySet<string>,
  intrinsicSet: ReadonlySet<string>,
  typeSet: Set<string>,
): void {
  const reachableFileIds = collectReachableFileIds(store, doc.fileId);
  for (let lineNo = 1; lineNo <= lines.length; lineNo += 1) {
    const raw = lines[lineNo - 1] || "";
    const line = maskQuotedStrings(stripLineComment(raw));
    if (shouldSkipSemanticLine(doc, lineNo, line, semanticLines)) continue;

    const scope = findInnermostScope(doc.localScopes, lineNo);
    const scopeChain = collectScopeChain(doc.localScopes, scope?.scopeId || null);
    const callRegex = /\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/g;
    let callMatch: RegExpExecArray | null = null;
    while ((callMatch = callRegex.exec(line)) !== null) {
      const callee = callMatch[1];
      const calleeStartCol = callMatch.index + 1;
      const calleeEndCol = calleeStartCol + callee.length;
      if (isMemberOrDirectiveCall(line, callMatch.index)) continue;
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

      const normalizedCallee = callee.toLowerCase();
      const isTypeCtor = typeSet.has(normalizedCallee);
      if (keywordSet.has(normalizedCallee) || intrinsicSet.has(normalizedCallee) || isTypeCtor) {
        continue;
      }
      if (macroSet.has(normalizedCallee)) continue;
      if (/^_?[A-Z][A-Z0-9_]*$/.test(callee)) {
        continue;
      }

      const argText = line.slice(openIdx + 1, closeIdx);
      const argSegments = splitTopLevelCommaSegments(argText).filter((segment) => segment.text.trim().length > 0);
      const argCount = argSegments.length;
      const functionCandidates = collectFunctionCandidatesForCall(store, doc, callee, reachableFileIds);
      if (functionCandidates.length === 0) {
        pushDiagnostic(output, seen, {
          code: "SEMANTIC_UNDEFINED_FUNCTION",
          message: `'${callee}' is not defined. Add the declaration or required include.`,
          severity: "error",
          range: makeRange(lineNo, calleeStartCol, calleeEndCol),
        });
        continue;
      }

      const candidatesWithCount = functionCandidates.filter((symbol) => parseParamCountFromSignature(symbol.signature) === argCount);
      if (candidatesWithCount.length === 0) {
        const expectedCounts = [...new Set(functionCandidates.map((symbol) => parseParamCountFromSignature(symbol.signature)).filter((n) => n !== null))];
        const expected = expectedCounts.length > 0 ? expectedCounts.join(", ") : "?";
        pushDiagnostic(output, seen, {
          code: "SEMANTIC_ARG_COUNT_MISMATCH",
          message: `'${callee}' expects argument count [${expected}] but got ${argCount}.`,
          severity: "error",
          range: makeRange(lineNo, calleeStartCol, calleeEndCol),
        });
        continue;
      }

      const argTypes = argSegments.map((segment) => inferExpressionTypeAtLine({
        store,
        doc,
        expression: segment.text,
        lineNo,
        scopeChain,
        typeSet,
      }));

      let bestCandidate: ViewerV2Symbol | null = null;
      let bestDistances: number[] = [];
      let bestScore = Number.POSITIVE_INFINITY;
      for (const candidate of candidatesWithCount) {
        const paramTypes = parseParamTypesFromSignature(candidate.signature);
        if (paramTypes.length !== argTypes.length) continue;
        const distances = paramTypes.map((param, index) => typeDistance(param, argTypes[index]));
        const score = distances.reduce((sum, dist) => sum + dist, 0);
        if (score < bestScore) {
          bestScore = score;
          bestCandidate = candidate;
          bestDistances = distances;
        }
      }

      if (!bestCandidate) continue;
      const bestParamTypes = parseParamTypesFromSignature(bestCandidate.signature);
      for (let i = 0; i < bestDistances.length; i += 1) {
        const actualType = argTypes[i];
        const expectedType = bestParamTypes[i];
        const dist = bestDistances[i];
        if (!actualType || !expectedType) continue;
        if (dist < 8) continue;
        const segment = argSegments[i];
        const leading = segment.text.length - segment.text.trimStart().length;
        const trimmedLength = Math.max(1, segment.text.trim().length);
        const startCol = openIdx + 2 + segment.start + leading;
        const endCol = startCol + trimmedLength;
        pushDiagnostic(output, seen, {
          code: "SEMANTIC_ARG_TYPE_MISMATCH",
          message: `Argument ${i + 1} type mismatch: expected '${normalizeTypeName(expectedType)}' but got '${normalizeTypeName(actualType)}'.`,
          severity: "warning",
          range: makeRange(lineNo, startCol, endCol),
        });
      }
    }
  }
}

function collectUndefinedIdentifierDiagnostics(
  store: IndexStore,
  doc: DocumentIndex,
  lines: string[],
  semanticLines: ReadonlySet<number>,
  macroSet: ReadonlySet<string>,
  output: ViewerV2Diagnostic[],
  seen: Set<string>,
  keywordSet: ReadonlySet<string>,
  intrinsicSet: ReadonlySet<string>,
  typeSet: Set<string>,
): void {
  const reachableFileIds = collectReachableFileIds(store, doc.fileId);
  const definitionPos = new Set(
    doc.symbols.map((symbol) => `${symbol.range.start.line}:${symbol.range.start.col}:${symbol.name}`),
  );

  for (let lineNo = 1; lineNo <= lines.length; lineNo += 1) {
    const raw = lines[lineNo - 1] || "";
    const line = maskQuotedStrings(stripLineComment(raw));
    if (shouldSkipSemanticLine(doc, lineNo, line, semanticLines)) continue;

    const scope = findInnermostScope(doc.localScopes, lineNo);
    const scopeChain = collectScopeChain(doc.localScopes, scope?.scopeId || null);
    const callNameRanges: Array<{ start: number; end: number }> = [];
    const macroArgRanges: Array<{ start: number; end: number }> = [];
    const callRegex = /\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/g;
    let callMatch: RegExpExecArray | null = null;
    while ((callMatch = callRegex.exec(line)) !== null) {
      const start = callMatch.index;
      const end = callMatch.index + callMatch[1].length;
      callNameRanges.push({ start, end });

      const callee = callMatch[1];
      const looksLikeMacroCall = /^_?[A-Z][A-Z0-9_]*$/.test(callee);
      if (!macroSet.has(callee.toLowerCase()) && !looksLikeMacroCall) continue;
      const openIdx = callMatch.index + callMatch[0].lastIndexOf("(");
      const closeIdx = findMatchingParen(line, openIdx);
      if (openIdx < 0 || closeIdx < 0 || closeIdx <= openIdx) continue;
      macroArgRanges.push({ start: openIdx + 1, end: closeIdx });
    }

    IDENTIFIER_REGEX.lastIndex = 0;
    let idMatch: RegExpExecArray | null = null;
    while ((idMatch = IDENTIFIER_REGEX.exec(line)) !== null) {
      const name = idMatch[0];
      const start = idMatch.index;
      const end = start + name.length;
      const startCol = start + 1;
      const endCol = startCol + name.length;
      const prev = line[start - 1] || "";
      const next = line[end] || "";
      const lower = name.toLowerCase();

      if (callNameRanges.some((range) => start >= range.start && end <= range.end)) continue;
      if (macroArgRanges.some((range) => start >= range.start && end <= range.end)) continue;
      if (prev === "." || prev === ":" || prev === "#") continue;
      if (/^_?[A-Z][A-Z0-9_]*$/.test(name)) continue;
      if (macroSet.has(lower)) continue;
      if (/^SV_/i.test(name)) continue;
      if (lower === "include" && /^\s*#/.test(line)) continue;
      if (definitionPos.has(`${lineNo}:${startCol}:${name}`)) continue;
      if (/\w/.test(prev) || /\w/.test(next)) continue;
      if (typeSet.has(lower)) continue;
      if (isResolvableIdentifier(store, doc, name, lineNo, scopeChain, reachableFileIds, keywordSet, intrinsicSet)) continue;

      pushDiagnostic(output, seen, {
        code: "SEMANTIC_UNDEFINED_SYMBOL",
        message: `'${name}' is not defined in current scope/include graph.`,
        severity: "error",
        range: makeRange(lineNo, startCol, endCol),
      });
    }
  }
}

function normalizeParseDiagnosticCode(code: string): string {
  if (code.startsWith("PARSE_")) return code;
  return `PARSE_${code}`;
}

export function provideDiagnostics(store: IndexStore, fileId: string): ViewerV2Diagnostic[] {
  const doc = store.getDocument(fileId);
  if (!doc) return [];
  const maskedLines = maskCommentsPreserveLayout(doc.source).split("\n");
  const semanticLines = collectSemanticLineSet(doc, maskedLines.length);

  const keywordSet = collectKeywordSet(store);
  const intrinsicSet = collectIntrinsicSet(store);
  const typeSet = collectTypeSet(store, doc);
  const macroSet = collectMacroSet(store, doc);
  const seen = new Set<string>();
  const merged: ViewerV2Diagnostic[] = [];

  // Stage 1: parser-native diagnostics from the document index.
  for (const item of doc.diagnostics) {
    pushDiagnostic(merged, seen, {
      ...item,
      code: normalizeParseDiagnosticCode(item.code),
    });
  }

  // Stage 2: preprocessor integrity checks.
  if (doc.preprocess.hasUnbalancedConditionals) {
    pushDiagnostic(merged, seen, {
      code: "PREPROC_UNBALANCED_CONDITIONAL",
      message: "Preprocessor conditionals are not balanced. Check #if/#elif/#else/#endif pairs.",
      severity: "warning",
      range: makeRange(1, 1, 2),
    });
  }

  // Stage 3: semantic checks (include/function/identifier resolution).
  collectIncludeDiagnostics(store, doc, merged, seen);
  collectCallDiagnostics(store, doc, maskedLines, semanticLines, macroSet, merged, seen, keywordSet, intrinsicSet, typeSet);
  collectUndefinedIdentifierDiagnostics(
    store,
    doc,
    maskedLines,
    semanticLines,
    macroSet,
    merged,
    seen,
    keywordSet,
    intrinsicSet,
    typeSet,
  );

  return merged
    .sort((a, b) => {
      if (a.range.start.line !== b.range.start.line) return a.range.start.line - b.range.start.line;
      if (a.range.start.col !== b.range.start.col) return a.range.start.col - b.range.start.col;
      return a.code.localeCompare(b.code);
    })
    .slice(0, 500);
}
