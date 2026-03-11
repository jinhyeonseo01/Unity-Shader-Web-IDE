import type { ViewerV2Symbol } from "../../types";
import type { DocumentIndex } from "../types";
import { IndexStore } from "../index-store";
import { inferBaseIdentifierType, normalizeTypeName } from "./type-inference";
import { stripOuterParens } from "./type-system";
import { collectScopeChain, findInnermostScope } from "./scope-graph";
import {
  analyzeTypeCompatibility,
  inferBinaryExpressionResultType,
  inferConditionalExpressionResultType,
} from "./implicit-cast-heuristics";
import {
  parseParamCountFromSignature,
  parseParamTypesFromSignature,
  splitTopLevelCommaSegments,
} from "./signature-utils";
import { isSymbolActive } from "./symbol-visibility";

export function isKnownTypeName(typeSet: Set<string>, typeName: string | null): boolean {
  const normalized = normalizeTypeName(typeName);
  if (!normalized) return false;
  return typeSet.has(normalized.toLowerCase());
}

function collectSymbolsByName(store: IndexStore, doc: DocumentIndex, name: string): ViewerV2Symbol[] {
  const reachable = store.getIncludeTargetsTransitive(doc.fileId);
  reachable.add(doc.fileId);
  return [
    ...doc.symbols.filter((symbol) => symbol.name === name && isSymbolActive(symbol)),
    ...store.getProjectSymbolsByName(name).filter((symbol) => reachable.has(symbol.fileId) && isSymbolActive(symbol)),
  ];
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

function scopeDistance(scopeChain: string[], scopeId: string): number {
  const idx = scopeChain.indexOf(scopeId);
  return idx >= 0 ? idx : Number.MAX_SAFE_INTEGER;
}

function resolveTypeNameByTypeRefId(store: IndexStore, doc: DocumentIndex, typeRefId: string | null | undefined): string | null {
  const id = String(typeRefId || "").trim();
  if (!id) return null;
  const local = doc.semanticIr.typeRefById.get(id);
  if (local?.name) return normalizeTypeName(local.name);
  const project = store.getTypeRefById(id);
  if (project?.name) return normalizeTypeName(project.name);
  if (id.startsWith("type:")) return normalizeTypeName(id.slice("type:".length));
  return null;
}

function tryResolveTypeFromBindingList(
  store: IndexStore,
  doc: DocumentIndex,
  bindings: Array<{ typeRefId: string }>,
): string | null {
  if (!bindings || bindings.length === 0) return null;
  return resolveTypeNameByTypeRefId(store, doc, bindings[0].typeRefId);
}

function findMatchingParenIndex(text: string, openIndex: number): number {
  let depth = 0;
  let inString = false;
  let quote = "";
  let escaped = false;
  for (let index = Math.max(0, openIndex); index < text.length; index += 1) {
    const ch = text[index];
    if (inString) {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === quote) {
        inString = false;
        quote = "";
      }
      continue;
    }
    if (ch === "\"" || ch === "'") {
      inString = true;
      quote = ch;
      escaped = false;
      continue;
    }
    if (ch === "(") {
      depth += 1;
      continue;
    }
    if (ch === ")") {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  return -1;
}

function isUnarySplitPosition(text: string, index: number): boolean {
  const previous = text.slice(0, index).trimEnd();
  if (!previous) return true;
  const prevChar = previous[previous.length - 1];
  return /[+\-*/%&|^<>=!?:,([]/.test(prevChar);
}

function findTopLevelBinarySplit(
  text: string,
  operators: string[],
  options?: {
    skipUnary?: boolean;
  },
): { left: string; right: string; operator: string } | null {
  let paren = 0;
  let bracket = 0;
  let brace = 0;
  let inString = false;
  let quote = "";
  let escaped = false;
  const sorted = [...operators].sort((a, b) => b.length - a.length);

  for (let index = text.length - 1; index >= 0; index -= 1) {
    const ch = text[index];
    if (inString) {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === quote) {
        inString = false;
        quote = "";
      }
      continue;
    }
    if (ch === "\"" || ch === "'") {
      inString = true;
      quote = ch;
      escaped = false;
      continue;
    }
    if (ch === ")") {
      paren += 1;
      continue;
    }
    if (ch === "(") {
      paren = Math.max(0, paren - 1);
      continue;
    }
    if (ch === "]") {
      bracket += 1;
      continue;
    }
    if (ch === "[") {
      bracket = Math.max(0, bracket - 1);
      continue;
    }
    if (ch === "}") {
      brace += 1;
      continue;
    }
    if (ch === "{") {
      brace = Math.max(0, brace - 1);
      continue;
    }
    if (paren !== 0 || bracket !== 0 || brace !== 0) continue;

    for (const operator of sorted) {
      const start = index - operator.length + 1;
      if (start < 0) continue;
      if (text.slice(start, index + 1) !== operator) continue;
      if (options?.skipUnary && (operator === "+" || operator === "-") && isUnarySplitPosition(text, start)) {
        continue;
      }
      const left = text.slice(0, start).trim();
      const right = text.slice(index + 1).trim();
      if (!left || !right) continue;
      return {
        left,
        right,
        operator,
      };
    }
  }
  return null;
}

function findTopLevelTernarySplit(
  text: string,
): { condition: string; whenTrue: string; whenFalse: string } | null {
  let paren = 0;
  let bracket = 0;
  let brace = 0;
  let inString = false;
  let quote = "";
  let escaped = false;
  let ternaryDepth = 0;
  let questionIndex = -1;

  for (let index = 0; index < text.length; index += 1) {
    const ch = text[index];
    if (inString) {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === quote) {
        inString = false;
        quote = "";
      }
      continue;
    }
    if (ch === "\"" || ch === "'") {
      inString = true;
      quote = ch;
      escaped = false;
      continue;
    }
    if (ch === "(") {
      paren += 1;
      continue;
    }
    if (ch === ")") {
      paren = Math.max(0, paren - 1);
      continue;
    }
    if (ch === "[") {
      bracket += 1;
      continue;
    }
    if (ch === "]") {
      bracket = Math.max(0, bracket - 1);
      continue;
    }
    if (ch === "{") {
      brace += 1;
      continue;
    }
    if (ch === "}") {
      brace = Math.max(0, brace - 1);
      continue;
    }
    if (paren !== 0 || bracket !== 0 || brace !== 0) continue;

    if (ch === "?") {
      if (questionIndex < 0) questionIndex = index;
      ternaryDepth += 1;
      continue;
    }
    if (ch === ":" && ternaryDepth > 0) {
      ternaryDepth -= 1;
      if (ternaryDepth === 0 && questionIndex >= 0) {
        const condition = text.slice(0, questionIndex).trim();
        const whenTrue = text.slice(questionIndex + 1, index).trim();
        const whenFalse = text.slice(index + 1).trim();
        if (!condition || !whenTrue || !whenFalse) return null;
        return { condition, whenTrue, whenFalse };
      }
    }
  }
  return null;
}

type FunctionCallScoreTuple = [number, number, number, number];

function compareFunctionCallScoreTuple(a: FunctionCallScoreTuple, b: FunctionCallScoreTuple): number {
  if (a[0] !== b[0]) return a[0] - b[0];
  if (a[1] !== b[1]) return a[1] - b[1];
  if (a[2] !== b[2]) return a[2] - b[2];
  return a[3] - b[3];
}

function scoreFunctionCallCandidate(
  symbol: ViewerV2Symbol,
  argTypes: Array<string | null>,
): FunctionCallScoreTuple {
  const paramCount = parseParamCountFromSignature(symbol.signature);
  if (paramCount === null) return [50, 0, 1, 0];
  if (paramCount !== argTypes.length) return [100 + Math.abs(paramCount - argTypes.length) * 10, 0, 0, 0];
  const paramTypes = parseParamTypesFromSignature(symbol.signature);
  if (paramTypes.length !== argTypes.length) return [0, 0, 1, 0];
  let strongMismatchCount = 0;
  let unknownEvidenceCount = 0;
  let numericConversionCost = 0;
  for (let index = 0; index < argTypes.length; index += 1) {
    const compatibility = analyzeTypeCompatibility(paramTypes[index], argTypes[index]);
    strongMismatchCount += compatibility.strongMismatch;
    unknownEvidenceCount += compatibility.unknownEvidence;
    numericConversionCost += compatibility.numericConversionCost;
  }
  return [0, strongMismatchCount, unknownEvidenceCount, numericConversionCost];
}

function resolveFunctionCallReturnType(params: {
  store: IndexStore;
  doc: DocumentIndex;
  text: string;
  lineNo: number;
  scopeChain: string[];
  typeSet: Set<string>;
  depth: number;
}): string | null {
  const callMatch = /^([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(params.text);
  if (!callMatch) return null;
  const callee = callMatch[1];
  const openIndex = params.text.indexOf("(", callMatch[0].length - 1);
  if (openIndex < 0) return null;
  const closeIndex = findMatchingParenIndex(params.text, openIndex);
  if (closeIndex < 0 || closeIndex !== params.text.length - 1) return null;
  if (isKnownTypeName(params.typeSet, callee)) {
    return normalizeTypeName(callee);
  }

  const argText = params.text.slice(openIndex + 1, closeIndex).trim();
  const argTypes = !argText
    ? []
    : splitTopLevelCommaSegments(argText)
      .map((segment) => segment.text.trim())
      .filter(Boolean)
      .map((expression) => inferExpressionTypeAtLine({
        ...params,
        expression,
        depth: params.depth + 1,
      }));
  const functions = collectSymbolsByName(params.store, params.doc, callee)
    .filter((symbol) => symbol.kind === "function")
    .slice()
    .sort((left, right) => {
      const scoreDiff = compareFunctionCallScoreTuple(
        scoreFunctionCallCandidate(left, argTypes),
        scoreFunctionCallCandidate(right, argTypes),
      );
      if (scoreDiff !== 0) return scoreDiff;
      return Math.abs(left.range.start.line - params.lineNo) - Math.abs(right.range.start.line - params.lineNo);
    });
  const best = functions[0] || null;
  if (!best) return null;
  return normalizeTypeName(best.detail || resolveTypeNameByTypeRefId(params.store, params.doc, best.typeRefId));
}

export function inferExpressionTypeAtLine(params: {
  store: IndexStore;
  doc: DocumentIndex;
  expression: string;
  lineNo: number;
  scopeChain: string[];
  typeSet: Set<string>;
  depth?: number;
}): string | null {
  // Best-effort resolver for completion/diagnostics. This stays lightweight
  // until tree-sitter AST + richer semantic graph is fully integrated.
  const depth = params.depth || 0;
  if (depth > 4) return null;
  let text = stripOuterParens(params.expression.trim());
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
  if (cStyleCast && isKnownTypeName(params.typeSet, cStyleCast[1])) {
    return normalizeTypeName(cStyleCast[1]);
  }

  const ternary = findTopLevelTernarySplit(text);
  if (ternary) {
    const trueType = inferExpressionTypeAtLine({
      ...params,
      expression: ternary.whenTrue,
      depth: depth + 1,
    });
    const falseType = inferExpressionTypeAtLine({
      ...params,
      expression: ternary.whenFalse,
      depth: depth + 1,
    });
    return inferConditionalExpressionResultType(trueType, falseType);
  }

  for (const operators of [
    ["||"],
    ["&&"],
    ["==", "!=", "<=", ">=", "<", ">"],
    ["+", "-"],
    ["*", "/", "%"],
    ["<<", ">>", "&", "|", "^"],
  ]) {
    const binary = findTopLevelBinarySplit(text, operators, {
      skipUnary: operators.includes("+") || operators.includes("-"),
    });
    if (!binary) continue;
    const leftType = inferExpressionTypeAtLine({
      ...params,
      expression: binary.left,
      depth: depth + 1,
    });
    const rightType = inferExpressionTypeAtLine({
      ...params,
      expression: binary.right,
      depth: depth + 1,
    });
    const resultType = inferBinaryExpressionResultType(leftType, rightType, binary.operator);
    if (resultType) return resultType;
  }

  const member = /^(.*)\.([A-Za-z_][A-Za-z0-9_]*)$/.exec(text);
  if (member) {
    const left = member[1].trim();
    const field = member[2];
    const baseType = inferExpressionTypeAtLine({
      ...params,
      expression: left,
      depth: depth + 1,
    });
    if (!baseType) return null;
    return resolveStructFieldType(params.store, params.doc, baseType, field);
  }

  const swizzle = /\.([xyzwrgba]{1,4})$/i.exec(text);
  if (swizzle) {
    const size = swizzle[1].length;
    return size <= 1 ? "float" : `float${Math.min(4, size)}`;
  }

  const functionCallType = resolveFunctionCallReturnType({
    ...params,
    text,
    depth,
  });
  if (functionCallType) return functionCallType;

  const identifier = /^([A-Za-z_][A-Za-z0-9_]*)$/.exec(text);
  if (!identifier) return null;
  const name = identifier[1];
  const scope = findInnermostScope(params.doc.localScopes, params.lineNo);
  const currentScopeChain = params.scopeChain && params.scopeChain.length > 0
    ? params.scopeChain
    : collectScopeChain(params.doc.localScopes, scope?.scopeId || null);
  const localBindings = (params.doc.semanticIr.bindingsByName.get(name) || [])
    .filter((binding) => binding.declRange.start.line <= params.lineNo)
    .sort((a, b) => {
      const distA = scopeDistance(currentScopeChain, a.scopeId);
      const distB = scopeDistance(currentScopeChain, b.scopeId);
      if (distA !== distB) return distA - distB;
      return b.declRange.start.line - a.declRange.start.line;
    });
  const localTypeByBinding = tryResolveTypeFromBindingList(params.store, params.doc, localBindings);
  if (localTypeByBinding) return localTypeByBinding;

  const localType = normalizeTypeName(inferBaseIdentifierType(name, params.doc.symbols, params.lineNo, params.scopeChain));
  if (localType) return localType;

  const projectBindings = params.store.getProjectBindingsByName(name)
    .sort((a, b) => {
      const sameFileA = a.fileId === params.doc.fileId ? 0 : 1;
      const sameFileB = b.fileId === params.doc.fileId ? 0 : 1;
      if (sameFileA !== sameFileB) return sameFileA - sameFileB;
      return Math.abs(a.declRange.start.line - params.lineNo) - Math.abs(b.declRange.start.line - params.lineNo);
    });
  const projectTypeByBinding = tryResolveTypeFromBindingList(params.store, params.doc, projectBindings);
  if (projectTypeByBinding) return projectTypeByBinding;

  const projectTyped = collectSymbolsByName(params.store, params.doc, name).find(
    (symbol) => symbol.kind === "variable" || symbol.kind === "parameter" || symbol.kind === "field",
  );
  if (projectTyped?.detail) return normalizeTypeName(projectTyped.detail);

  return isKnownTypeName(params.typeSet, name) ? normalizeTypeName(name) : null;
}
