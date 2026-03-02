import type { ViewerV2Diagnostic, ViewerV2Symbol } from "../../types";
import { IndexStore } from "../index-store";
import type { DocumentIndex } from "../types";
import { collectScopeChain, findInnermostScope } from "../semantic/scope-graph";
import { inferBaseIdentifierType, normalizeTypeName } from "../semantic/type-inference";
import { HLSL_INTRINSIC_NAMES_LOWER } from "../../language/hlsl-intrinsics";

const IDENTIFIER_REGEX = /\b[A-Za-z_][A-Za-z0-9_]*\b/g;

type ParsedTypeShape = {
  base: string;
  rows: number;
  cols: number;
};

type TopLevelSegment = {
  text: string;
  start: number;
  end: number;
};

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

function splitTopLevelSegments(input: string): TopLevelSegment[] {
  const out: TopLevelSegment[] = [];
  let current = "";
  let segmentStart = 0;
  let paren = 0;
  let bracket = 0;
  let brace = 0;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (ch === "(") paren += 1;
    else if (ch === ")") paren = Math.max(0, paren - 1);
    else if (ch === "[") bracket += 1;
    else if (ch === "]") bracket = Math.max(0, bracket - 1);
    else if (ch === "{") brace += 1;
    else if (ch === "}") brace = Math.max(0, brace - 1);

    if (ch === "," && paren === 0 && bracket === 0 && brace === 0) {
      out.push({ text: current, start: segmentStart, end: i });
      current = "";
      segmentStart = i + 1;
      continue;
    }
    current += ch;
  }
  if (current.length > 0 || out.length === 0) {
    out.push({ text: current, start: segmentStart, end: input.length });
  }
  return out;
}

function parseParamCount(signature: string | undefined): number | null {
  const text = (signature || "").trim();
  if (!text) return null;
  const start = text.indexOf("(");
  const end = text.lastIndexOf(")");
  if (start < 0 || end <= start) return null;
  const inside = text.slice(start + 1, end).trim();
  if (!inside || inside === "void") return 0;
  return splitTopLevelSegments(inside)
    .map((item) => item.text.trim())
    .filter(Boolean).length;
}

function parseParamTypes(signature: string | undefined): Array<string | null> {
  const text = (signature || "").trim();
  if (!text) return [];
  const start = text.indexOf("(");
  const end = text.lastIndexOf(")");
  if (start < 0 || end <= start) return [];
  const inside = text.slice(start + 1, end).trim();
  if (!inside || inside === "void") return [];
  return splitTopLevelSegments(inside)
    .map((item) => item.text.trim())
    .filter(Boolean)
    .map((raw) => {
      const noDefault = raw.replace(/\s*=\s*.+$/, "").trim();
      const noSemantic = noDefault.replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?\s*$/, "").trim();
      const noAttrs = noSemantic.replace(/\[[^\]]+\]\s*/g, "").trim();
      const words = noAttrs.split(/\s+/).filter(Boolean);
      if (words.length === 0) return null;
      const paramName = words.at(-1) || "";
      const typeWords = words
        .slice(0, -1)
        .filter((word) => !/^(in|out|inout|uniform|const|precise|volatile|row_major|column_major|nointerpolation|linear|centroid|sample)$/i.test(word));
      if (typeWords.length === 0) {
        return /^[A-Za-z_][A-Za-z0-9_]*$/.test(paramName) ? normalizeTypeName(paramName) : null;
      }
      return normalizeTypeName(typeWords.join(" "));
    });
}

function parseNumericType(typeName: string | null): ParsedTypeShape | null {
  const normalized = normalizeTypeName(typeName);
  if (!normalized) return null;
  const matrix = /^(bool|int|uint|half|float|double|min16float|min16int|min16uint)([2-4])x([2-4])$/i.exec(normalized);
  if (matrix) {
    return {
      base: matrix[1].toLowerCase(),
      rows: Number(matrix[2]),
      cols: Number(matrix[3]),
    };
  }
  const vector = /^(bool|int|uint|half|float|double|min16float|min16int|min16uint)([2-4])$/i.exec(normalized);
  if (vector) {
    const size = Number(vector[2]);
    return {
      base: vector[1].toLowerCase(),
      rows: size,
      cols: 1,
    };
  }
  const scalar = /^(bool|int|uint|half|float|double|min16float|min16int|min16uint)$/i.exec(normalized);
  if (scalar) {
    return {
      base: scalar[1].toLowerCase(),
      rows: 1,
      cols: 1,
    };
  }
  return null;
}

function isNumericFamily(base: string): boolean {
  return /^(half|float|double|min16float|int|uint|min16int|min16uint)$/.test(base);
}

function typeDistance(expectedType: string | null, actualType: string | null): number {
  const expected = normalizeTypeName(expectedType);
  const actual = normalizeTypeName(actualType);
  if (!expected || !actual) return 4;
  if (expected === actual) return 0;
  const expectedShape = parseNumericType(expected);
  const actualShape = parseNumericType(actual);
  if (!expectedShape || !actualShape) return 8;
  if (expectedShape.rows !== actualShape.rows || expectedShape.cols !== actualShape.cols) return 10;
  if (expectedShape.base === actualShape.base) return 0;
  if (isNumericFamily(expectedShape.base) && isNumericFamily(actualShape.base)) return 2;
  return 8;
}

function stripOuterParens(input: string): string {
  let text = input.trim();
  while (text.startsWith("(") && text.endsWith(")")) {
    let depth = 0;
    let wrapsWhole = true;
    for (let i = 0; i < text.length; i += 1) {
      const ch = text[i];
      if (ch === "(") depth += 1;
      else if (ch === ")") depth -= 1;
      if (depth === 0 && i < text.length - 1) {
        wrapsWhole = false;
        break;
      }
    }
    if (!wrapsWhole) break;
    text = text.slice(1, -1).trim();
  }
  return text;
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

function isKnownType(typeSet: Set<string>, typeName: string | null): boolean {
  const normalized = normalizeTypeName(typeName);
  if (!normalized) return false;
  return typeSet.has(normalized.toLowerCase());
}

function collectSymbolsByName(store: IndexStore, doc: DocumentIndex, name: string): ViewerV2Symbol[] {
  return [...doc.symbols.filter((symbol) => symbol.name === name), ...store.getProjectSymbolsByName(name)];
}

function resolveStructFieldType(
  store: IndexStore,
  doc: DocumentIndex,
  structType: string,
  fieldName: string,
): string | null {
  const normalizedStruct = normalizeTypeName(structType);
  if (!normalizedStruct) return null;

  const localStructs = doc.symbols.filter((symbol) => symbol.kind === "struct" && symbol.name === normalizedStruct);
  for (const struct of localStructs) {
    const localField = doc.symbols.find(
      (symbol) => symbol.kind === "field" && symbol.containerSymbolId === struct.symbolId && symbol.name === fieldName,
    );
    if (localField) return normalizeTypeName(localField.detail || null);
  }

  for (const struct of store.getStructSymbolsByName(normalizedStruct)) {
    const fields = store.getFieldsByContainerSymbolId(struct.symbolId);
    const field = fields.find((item) => item.name === fieldName);
    if (field) return normalizeTypeName(field.detail || null);
  }
  return null;
}

function inferExpressionType(
  store: IndexStore,
  doc: DocumentIndex,
  expression: string,
  lineNo: number,
  scopeChain: string[],
  typeSet: Set<string>,
  depth = 0,
): string | null {
  if (depth > 4) return null;
  let text = stripOuterParens(expression.trim());
  if (!text) return null;
  text = text.replace(/^[!~+\-]+/, "").trim();
  if (!text) return null;

  if (/^(true|false)$/i.test(text)) return "bool";
  if (/^\d+(?:\.\d+)?(?:[eE][+-]?\d+)?h$/i.test(text)) return "half";
  if (/^\d+(?:\.\d+)?(?:[eE][+-]?\d+)?f$/i.test(text)) return "float";
  if (/^\d+\.\d+(?:[eE][+-]?\d+)?$/.test(text)) return "float";
  if (/^\d+[uU]$/.test(text)) return "uint";
  if (/^\d+$/.test(text)) return "int";

  const cStyleCast = /^\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)\s*(.+)$/.exec(text);
  if (cStyleCast && isKnownType(typeSet, cStyleCast[1])) {
    return normalizeTypeName(cStyleCast[1]);
  }

  const constructorOrCall = /^([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(text);
  if (constructorOrCall) {
    const callee = constructorOrCall[1];
    if (isKnownType(typeSet, callee)) {
      return normalizeTypeName(callee);
    }
    const functions = collectSymbolsByName(store, doc, callee).filter((symbol) => symbol.kind === "function");
    if (functions.length > 0) {
      const best = functions
        .slice()
        .sort((a, b) => Math.abs(a.range.start.line - lineNo) - Math.abs(b.range.start.line - lineNo))[0];
      return normalizeTypeName(best?.detail || null);
    }
  }

  const swizzle = /\.([xyzwrgba]{1,4})$/i.exec(text);
  if (swizzle) {
    const size = swizzle[1].length;
    return size <= 1 ? "float" : `float${Math.min(4, size)}`;
  }

  const member = /^(.*)\.([A-Za-z_][A-Za-z0-9_]*)$/.exec(text);
  if (member) {
    const left = member[1].trim();
    const field = member[2];
    const baseType = inferExpressionType(store, doc, left, lineNo, scopeChain, typeSet, depth + 1);
    if (!baseType) return null;
    return resolveStructFieldType(store, doc, baseType, field);
  }

  const identifier = /^([A-Za-z_][A-Za-z0-9_]*)$/.exec(text);
  if (!identifier) return null;
  const name = identifier[1];
  const localType = normalizeTypeName(inferBaseIdentifierType(name, doc.symbols, lineNo, scopeChain));
  if (localType) return localType;

  const projectTyped = collectSymbolsByName(store, doc, name).find(
    (symbol) => symbol.kind === "variable" || symbol.kind === "parameter" || symbol.kind === "field",
  );
  if (projectTyped?.detail) return normalizeTypeName(projectTyped.detail);

  return isKnownType(typeSet, name) ? normalizeTypeName(name) : null;
}

function pushDiagnostic(list: ViewerV2Diagnostic[], seen: Set<string>, diagnostic: ViewerV2Diagnostic): void {
  const key = `${diagnostic.code}:${diagnostic.range.start.line}:${diagnostic.range.start.col}:${diagnostic.message}`;
  if (seen.has(key)) return;
  seen.add(key);
  list.push(diagnostic);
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

function collectIncludeDiagnostics(
  store: IndexStore,
  doc: DocumentIndex,
  output: ViewerV2Diagnostic[],
  seen: Set<string>,
): void {
  const config = store.getConfig();
  for (let lineNo = 1; lineNo <= doc.lines.length; lineNo += 1) {
    const line = stripLineComment(doc.lines[lineNo - 1] || "");
    const match = /^\s*#\s*include(?:_with_pragmas)?\s+(?:"([^"]+)"|<([^>]+)>)/.exec(line);
    if (!match) continue;
    const literal = (match[1] || match[2] || "").trim();
    if (!literal) continue;
    const col = Math.max(1, line.indexOf(literal) + 1);
    const resolved = config.includeGraph.find((edge) => {
      const source = edge.sourceFileId || edge.fileId || "";
      if (source !== doc.fileId) return false;
      const edgeLiteral = String(edge.literal || "").trim();
      if (edgeLiteral && edgeLiteral === literal) return true;
      return Number(edge.range?.start?.line || 0) === lineNo;
    });
    if (resolved?.target) continue;
    pushDiagnostic(output, seen, {
      code: "INCLUDE_NOT_FOUND",
      message: `Include target '${literal}' was not found in include graph.`,
      severity: "error",
      range: makeRange(lineNo, col, col + literal.length),
    });
  }
}

function collectCallDiagnostics(
  store: IndexStore,
  doc: DocumentIndex,
  output: ViewerV2Diagnostic[],
  seen: Set<string>,
  keywordSet: Set<string>,
  intrinsicSet: Set<string>,
  typeSet: Set<string>,
): void {
  for (let lineNo = 1; lineNo <= doc.lines.length; lineNo += 1) {
    const raw = doc.lines[lineNo - 1] || "";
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
          code: "CALL_PAREN_UNCLOSED",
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
      const argSegments = splitTopLevelSegments(argText).filter((segment) => segment.text.trim().length > 0);
      const argCount = argSegments.length;
      const functionCandidates = collectSymbolsByName(store, doc, callee).filter((symbol) => symbol.kind === "function");
      if (functionCandidates.length === 0) {
        pushDiagnostic(output, seen, {
          code: "UNDEFINED_FUNCTION",
          message: `'${callee}' is not defined. Add the declaration or required include.`,
          severity: "error",
          range: makeRange(lineNo, calleeStartCol, calleeEndCol),
        });
        continue;
      }

      const candidatesWithCount = functionCandidates.filter((symbol) => parseParamCount(symbol.signature) === argCount);
      if (candidatesWithCount.length === 0) {
        const expectedCounts = [...new Set(functionCandidates.map((symbol) => parseParamCount(symbol.signature)).filter((n) => n !== null))];
        const expected = expectedCounts.length > 0 ? expectedCounts.join(", ") : "?";
        pushDiagnostic(output, seen, {
          code: "ARG_COUNT_MISMATCH",
          message: `'${callee}' expects argument count [${expected}] but got ${argCount}.`,
          severity: "error",
          range: makeRange(lineNo, calleeStartCol, calleeEndCol),
        });
        continue;
      }

      const argTypes = argSegments.map((segment) => inferExpressionType(
        store,
        doc,
        segment.text,
        lineNo,
        scopeChain,
        typeSet,
      ));

      let bestCandidate: ViewerV2Symbol | null = null;
      let bestDistances: number[] = [];
      let bestScore = Number.POSITIVE_INFINITY;
      for (const candidate of candidatesWithCount) {
        const paramTypes = parseParamTypes(candidate.signature);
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
      const bestParamTypes = parseParamTypes(bestCandidate.signature);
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
          code: "ARG_TYPE_MISMATCH",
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
  output: ViewerV2Diagnostic[],
  seen: Set<string>,
  keywordSet: Set<string>,
  intrinsicSet: Set<string>,
): void {
  const definitionPos = new Set(
    doc.symbols.map((symbol) => `${symbol.range.start.line}:${symbol.range.start.col}:${symbol.name}`),
  );

  for (let lineNo = 1; lineNo <= doc.lines.length; lineNo += 1) {
    const raw = doc.lines[lineNo - 1] || "";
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

      if (callNameRanges.some((range) => start >= range.start && end <= range.end)) continue;
      if (prev === "." || prev === ":" || prev === "#") continue;
      if (/^_?[A-Z][A-Z0-9_]*$/.test(name)) continue;
      if (/^SV_/i.test(name)) continue;
      if (name.toLowerCase() === "include" && /^\s*#/.test(line)) continue;
      if (definitionPos.has(`${lineNo}:${startCol}:${name}`)) continue;
      if (/\w/.test(prev) || /\w/.test(next)) continue;
      if (isResolvableIdentifier(store, doc, name, lineNo, scopeChain, keywordSet, intrinsicSet)) continue;

      pushDiagnostic(output, seen, {
        code: "UNDEFINED_SYMBOL",
        message: `'${name}' is not defined in current scope/include graph.`,
        severity: "error",
        range: makeRange(lineNo, startCol, endCol),
      });
    }
  }
}

export function provideDiagnostics(store: IndexStore, fileId: string): ViewerV2Diagnostic[] {
  const doc = store.getDocument(fileId);
  if (!doc) return [];

  const keywordSet = collectKeywordSet(store);
  const intrinsicSet = collectIntrinsicSet(store);
  const typeSet = collectTypeSet(store, doc);
  const seen = new Set<string>();
  const merged: ViewerV2Diagnostic[] = [];

  for (const item of doc.diagnostics) {
    pushDiagnostic(merged, seen, item);
  }

  collectIncludeDiagnostics(store, doc, merged, seen);
  collectCallDiagnostics(store, doc, merged, seen, keywordSet, intrinsicSet, typeSet);
  collectUndefinedIdentifierDiagnostics(store, doc, merged, seen, keywordSet, intrinsicSet);

  return merged
    .sort((a, b) => {
      if (a.range.start.line !== b.range.start.line) return a.range.start.line - b.range.start.line;
      if (a.range.start.col !== b.range.start.col) return a.range.start.col - b.range.start.col;
      return a.code.localeCompare(b.code);
    })
    .slice(0, 500);
}
