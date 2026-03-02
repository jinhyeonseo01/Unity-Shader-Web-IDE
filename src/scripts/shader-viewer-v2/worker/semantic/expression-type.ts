import type { ViewerV2Symbol } from "../../types";
import type { DocumentIndex } from "../types";
import { IndexStore } from "../index-store";
import { inferBaseIdentifierType, normalizeTypeName } from "./type-inference";
import { stripOuterParens } from "./type-system";

export function isKnownTypeName(typeSet: Set<string>, typeName: string | null): boolean {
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

  const constructorOrCall = /^([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(text);
  if (constructorOrCall) {
    const callee = constructorOrCall[1];
    if (isKnownTypeName(params.typeSet, callee)) {
      return normalizeTypeName(callee);
    }
    const functions = collectSymbolsByName(params.store, params.doc, callee).filter((symbol) => symbol.kind === "function");
    if (functions.length > 0) {
      const best = functions
        .slice()
        .sort((a, b) => Math.abs(a.range.start.line - params.lineNo) - Math.abs(b.range.start.line - params.lineNo))[0];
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
    const baseType = inferExpressionTypeAtLine({
      ...params,
      expression: left,
      depth: depth + 1,
    });
    if (!baseType) return null;
    return resolveStructFieldType(params.store, params.doc, baseType, field);
  }

  const identifier = /^([A-Za-z_][A-Za-z0-9_]*)$/.exec(text);
  if (!identifier) return null;
  const name = identifier[1];
  const localType = normalizeTypeName(inferBaseIdentifierType(name, params.doc.symbols, params.lineNo, params.scopeChain));
  if (localType) return localType;

  const projectTyped = collectSymbolsByName(params.store, params.doc, name).find(
    (symbol) => symbol.kind === "variable" || symbol.kind === "parameter" || symbol.kind === "field",
  );
  if (projectTyped?.detail) return normalizeTypeName(projectTyped.detail);

  return isKnownTypeName(params.typeSet, name) ? normalizeTypeName(name) : null;
}
