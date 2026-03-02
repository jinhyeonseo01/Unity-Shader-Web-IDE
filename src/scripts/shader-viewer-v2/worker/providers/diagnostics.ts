import type { ViewerV2Diagnostic, ViewerV2Symbol } from "../../types";
import { HLSL_INTRINSIC_NAMES_LOWER } from "../../language/hlsl-intrinsics";
import { IndexStore } from "../index-store";
import type { DocumentIndex } from "../types";
import { collectScopeChain, findInnermostScope } from "../semantic/scope-graph";
import { inferBaseIdentifierType, normalizeTypeName } from "../semantic/type-inference";
import { typeDistance } from "../semantic/type-system";
import { inferExpressionTypeAtLine } from "../semantic/expression-type";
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

function collectKeywordSet(store: IndexStore): Set<string> {
  const config = store.getConfig();
  return new Set([
    ...config.catalog.keywords.hlsl.core,
    ...config.catalog.keywords.hlsl.qualifiers,
    ...config.catalog.keywords.hlsl.interpolation,
    ...config.catalog.keywords.hlsl.attributes,
    ...config.catalog.keywords.hlsl.types,
    ...config.catalog.keywords.shaderlab.commands,
    ...config.catalog.keywords.shaderlab.propertyAttributes,
    ...config.catalog.keywords.pragmaDirectives,
    ...config.catalog.keywords.semantics,
    "true",
    "false",
  ].map((item) => item.toLowerCase()));
}

function collectIntrinsicSet(store: IndexStore): Set<string> {
  const config = store.getConfig();
  const set = new Set(HLSL_INTRINSIC_NAMES_LOWER);
  for (const symbol of config.symbols) {
    if (symbol.kind === "intrinsic") {
      set.add(symbol.name.toLowerCase());
    }
  }
  return set;
}

function collectTypeSet(store: IndexStore, doc: DocumentIndex): Set<string> {
  const config = store.getConfig();
  const set = new Set(config.catalog.keywords.hlsl.types.map((item) => item.toLowerCase()));
  for (const symbol of doc.symbols) {
    if (symbol.kind === "struct" || symbol.kind === "type-alias" || symbol.kind === "cbuffer") {
      set.add(symbol.name.toLowerCase());
    }
  }
  for (const symbol of config.symbols) {
    if (symbol.kind === "struct" || symbol.kind === "type-alias" || symbol.kind === "cbuffer") {
      set.add(symbol.name.toLowerCase());
    }
  }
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

function isResolvableIdentifier(
  store: IndexStore,
  doc: DocumentIndex,
  name: string,
  lineNo: number,
  scopeChain: string[],
  keywordSet: Set<string>,
  intrinsicSet: Set<string>,
): boolean {
  const normalized = name.toLowerCase();
  if (keywordSet.has(normalized) || intrinsicSet.has(normalized)) return true;
  if (/^SV_/i.test(name)) return true;
  if (normalizeTypeName(inferBaseIdentifierType(name, doc.symbols, lineNo, scopeChain))) return true;
  if (hasSymbolName(doc.symbols, name)) return true;
  return store.getProjectSymbolsByName(name).length > 0;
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
  output: ViewerV2Diagnostic[],
  seen: Set<string>,
  keywordSet: Set<string>,
  intrinsicSet: Set<string>,
  typeSet: Set<string>,
): void {
  for (let lineNo = 1; lineNo <= lines.length; lineNo += 1) {
    if (!isLineAnalyzable(doc, lineNo)) continue;
    const raw = lines[lineNo - 1] || "";
    const line = maskQuotedStrings(stripLineComment(raw));
    if (/^\s*#/.test(line)) continue;

    const scope = findInnermostScope(doc.localScopes, lineNo);
    const scopeChain = collectScopeChain(doc.localScopes, scope?.scopeId || null);
    const callRegex = /\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/g;
    let callMatch: RegExpExecArray | null = null;
    while ((callMatch = callRegex.exec(line)) !== null) {
      const callee = callMatch[1];
      const calleeStartCol = callMatch.index + 1;
      const calleeEndCol = calleeStartCol + callee.length;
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
      if (/^_?[A-Z][A-Z0-9_]*$/.test(callee)) {
        continue;
      }

      const argText = line.slice(openIdx + 1, closeIdx);
      const argSegments = splitTopLevelCommaSegments(argText).filter((segment) => segment.text.trim().length > 0);
      const argCount = argSegments.length;
      const functionCandidates = [...doc.symbols.filter((symbol) => symbol.name === callee), ...store.getProjectSymbolsByName(callee)]
        .filter((symbol) => symbol.kind === "function");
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
  output: ViewerV2Diagnostic[],
  seen: Set<string>,
  keywordSet: Set<string>,
  intrinsicSet: Set<string>,
  typeSet: Set<string>,
): void {
  const definitionPos = new Set(
    doc.symbols.map((symbol) => `${symbol.range.start.line}:${symbol.range.start.col}:${symbol.name}`),
  );

  for (let lineNo = 1; lineNo <= lines.length; lineNo += 1) {
    if (!isLineAnalyzable(doc, lineNo)) continue;
    const raw = lines[lineNo - 1] || "";
    const line = maskQuotedStrings(stripLineComment(raw));
    if (/^\s*#/.test(line)) continue;

    const scope = findInnermostScope(doc.localScopes, lineNo);
    const scopeChain = collectScopeChain(doc.localScopes, scope?.scopeId || null);
    const callNameRanges: Array<{ start: number; end: number }> = [];
    const callRegex = /\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/g;
    let callMatch: RegExpExecArray | null = null;
    while ((callMatch = callRegex.exec(line)) !== null) {
      const start = callMatch.index;
      const end = callMatch.index + callMatch[1].length;
      callNameRanges.push({ start, end });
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
      if (prev === "." || prev === ":" || prev === "#") continue;
      if (/^_?[A-Z][A-Z0-9_]*$/.test(name)) continue;
      if (/^SV_/i.test(name)) continue;
      if (lower === "include" && /^\s*#/.test(line)) continue;
      if (definitionPos.has(`${lineNo}:${startCol}:${name}`)) continue;
      if (/\w/.test(prev) || /\w/.test(next)) continue;
      if (typeSet.has(lower)) continue;
      if (isResolvableIdentifier(store, doc, name, lineNo, scopeChain, keywordSet, intrinsicSet)) continue;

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

  const keywordSet = collectKeywordSet(store);
  const intrinsicSet = collectIntrinsicSet(store);
  const typeSet = collectTypeSet(store, doc);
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
  collectCallDiagnostics(store, doc, maskedLines, merged, seen, keywordSet, intrinsicSet, typeSet);
  collectUndefinedIdentifierDiagnostics(store, doc, maskedLines, merged, seen, keywordSet, intrinsicSet, typeSet);

  return merged
    .sort((a, b) => {
      if (a.range.start.line !== b.range.start.line) return a.range.start.line - b.range.start.line;
      if (a.range.start.col !== b.range.start.col) return a.range.start.col - b.range.start.col;
      return a.code.localeCompare(b.code);
    })
    .slice(0, 500);
}
