import type { ViewerV2CompletionItem, ViewerV2Symbol } from "../../types";
import { getWordAtPosition, isPositionInComment } from "./shared";
import { IndexStore } from "../index-store";
import { collectScopeChain, findInnermostScope, symbolsInScopeChain } from "../semantic/scope-graph";
import { inferBaseIdentifierType, normalizeTypeName } from "../semantic/type-inference";
import { HLSL_INTRINSIC_NAMES } from "../../language/hlsl-intrinsics";

function toCompletion(
  label: string,
  kind: ViewerV2CompletionItem["kind"],
  detail?: string,
  priority = 500,
): ViewerV2CompletionItem {
  return {
    label,
    kind,
    detail,
    sortText: `${String(Math.max(0, priority)).padStart(4, "0")}:${kind}:${label.toLowerCase()}`,
  };
}

function dedupe(items: ViewerV2CompletionItem[]): ViewerV2CompletionItem[] {
  const seen = new Set<string>();
  const out: ViewerV2CompletionItem[] = [];
  for (const item of items) {
    const key = item.label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function inferActivePrefix(left: string): string {
  const match = /([A-Za-z_][A-Za-z0-9_]*)$/.exec(left);
  return match ? match[1] : "";
}

function matchesPrefix(label: string, prefix: string): boolean {
  if (!prefix) return true;
  return label.toLowerCase().startsWith(prefix.toLowerCase());
}

function collectIncludeTargets(store: IndexStore, fileId: string): Set<string> {
  return store.getIncludeTargetsTransitive(fileId);
}

function toSymbolCompletionKind(symbol: { kind: string }): ViewerV2CompletionItem["kind"] {
  if (symbol.kind === "function" || symbol.kind === "intrinsic") return "function";
  if (symbol.kind === "field") return "field";
  if (symbol.kind === "struct" || symbol.kind === "type-alias" || symbol.kind === "cbuffer") return "type";
  return "variable";
}

function parseMemberSegments(expression: string): string[] {
  return expression.split(".").map((part) => part.trim()).filter(Boolean);
}

function stripIndexers(segment: string): string {
  return segment.replace(/\[[^\]]*\]/g, "").trim();
}

function inferRootSegmentType(
  rootSegment: string,
  currentFileId: string,
  docSymbols: ViewerV2Symbol[],
  projectSymbols: ViewerV2Symbol[],
  line: number,
  scopeChain: string[],
  includeTargets: Set<string>,
): string | null {
  const cleaned = stripIndexers(rootSegment);
  const callMatch = /^([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(cleaned);
  if (callMatch) {
    const fnName = callMatch[1];
    const candidates = [...docSymbols, ...projectSymbols]
      .filter((symbol) => symbol.kind === "function" && symbol.name === fnName)
      .sort((a, b) => {
        const sameFileA = a.fileId === currentFileId ? 0 : 1;
        const sameFileB = b.fileId === currentFileId ? 0 : 1;
        if (sameFileA !== sameFileB) return sameFileA - sameFileB;
        return Math.abs(a.range.start.line - line) - Math.abs(b.range.start.line - line);
      });
    return normalizeTypeName(candidates[0]?.detail || null);
  }

  const idMatch = /^([A-Za-z_][A-Za-z0-9_]*)$/.exec(cleaned);
  if (!idMatch) return null;
  const identifier = idMatch[1];
  const localType = normalizeTypeName(inferBaseIdentifierType(identifier, docSymbols, line, scopeChain));
  if (localType) return localType;

  const typedCandidates = [...docSymbols, ...projectSymbols]
    .filter((symbol) => symbol.name === identifier)
    .filter((symbol) => symbol.kind === "variable" || symbol.kind === "parameter" || symbol.kind === "field")
    .filter((symbol) => Boolean(symbol.detail))
    .sort((a, b) => {
      const localA = a.fileId === currentFileId ? 0 : 1;
      const localB = b.fileId === currentFileId ? 0 : 1;
      if (localA !== localB) return localA - localB;

      const includeA = includeTargets.has(a.fileId) ? 0 : 1;
      const includeB = includeTargets.has(b.fileId) ? 0 : 1;
      if (includeA !== includeB) return includeA - includeB;

      const scopeA = a.scopeId && scopeChain.includes(a.scopeId) ? 0 : 1;
      const scopeB = b.scopeId && scopeChain.includes(b.scopeId) ? 0 : 1;
      if (scopeA !== scopeB) return scopeA - scopeB;

      return Math.abs(a.range.start.line - line) - Math.abs(b.range.start.line - line);
    });
  return normalizeTypeName(typedCandidates[0]?.detail || null);
}

function collectStructMembersByTypeName(
  store: IndexStore,
  typeName: string,
  docSymbols: ViewerV2Symbol[],
): ViewerV2Symbol[] {
  const out: ViewerV2Symbol[] = [];
  const seen = new Set<string>();
  for (const struct of store.getStructSymbolsByName(typeName)) {
    for (const member of store.getFieldsByContainerSymbolId(struct.symbolId)) {
      if (seen.has(member.symbolId)) continue;
      seen.add(member.symbolId);
      out.push(member);
    }
  }

  const localFieldsByContainer = new Map<string, ViewerV2Symbol[]>();
  const localStructs = docSymbols.filter((symbol) => symbol.kind === "struct" && symbol.name === typeName);
  for (const symbol of docSymbols) {
    if (symbol.kind !== "field" || !symbol.containerSymbolId) continue;
    const fields = localFieldsByContainer.get(symbol.containerSymbolId) || [];
    fields.push(symbol);
    localFieldsByContainer.set(symbol.containerSymbolId, fields);
  }
  for (const struct of localStructs) {
    const fields = localFieldsByContainer.get(struct.symbolId) || [];
    for (const field of fields) {
      if (seen.has(field.symbolId)) continue;
      seen.add(field.symbolId);
      out.push(field);
    }
  }
  return out;
}

function resolveMemberExpressionType(
  store: IndexStore,
  currentFileId: string,
  expression: string,
  docSymbols: ViewerV2Symbol[],
  projectSymbols: ViewerV2Symbol[],
  line: number,
  scopeChain: string[],
  includeTargets: Set<string>,
): string | null {
  const segments = parseMemberSegments(expression);
  if (segments.length === 0) return null;
  let currentType = inferRootSegmentType(
    segments[0],
    currentFileId,
    docSymbols,
    projectSymbols,
    line,
    scopeChain,
    includeTargets,
  );
  if (!currentType) return null;

  for (let i = 1; i < segments.length; i += 1) {
    const memberName = stripIndexers(segments[i]).replace(/\s*\(.*\)\s*$/, "").trim();
    if (!memberName) return null;
    const members = collectStructMembersByTypeName(store, currentType, docSymbols);
    const matched = members.find((field) => field.name === memberName);
    if (!matched) return null;
    currentType = normalizeTypeName(matched.detail || null);
    if (!currentType) return null;
  }
  return currentType;
}

function pushSymbolCompletion(
  out: ViewerV2CompletionItem[],
  symbol: ViewerV2Symbol,
  detailPrefix: string,
  priority: number,
  prefix: string,
): void {
  if (!matchesPrefix(symbol.name, prefix)) return;
  out.push(toCompletion(symbol.name, toSymbolCompletionKind(symbol), `${detailPrefix}${symbol.fileId}`, priority));
}

export function provideCompletions(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
): ViewerV2CompletionItem[] {
  const doc = store.getDocument(fileId);
  if (!doc) return [];
  if (isPositionInComment(doc, position.line, position.col)) return [];
  const config = store.getConfig();
  const line = doc.lines[position.line - 1] || "";
  const left = line.slice(0, Math.max(0, position.col - 1));
  const activePrefix = inferActivePrefix(left);
  const includeTargets = collectIncludeTargets(store, fileId);
  const items: ViewerV2CompletionItem[] = [];

  const inPragma = /^\s*#\s*pragma\b/i.test(left);
  const inAttribute = /\[[^[\]]*$/.test(left);
  const afterSemantic = /:\s*[A-Za-z0-9_]*$/.test(left);
  const scope = findInnermostScope(doc.localScopes, position.line);
  const scopeChain = collectScopeChain(doc.localScopes, scope?.scopeId || null);

  if (inPragma) {
    for (const keyword of config.catalog.keywords.pragmaDirectives) {
      if (!matchesPrefix(keyword, activePrefix)) continue;
      items.push(toCompletion(keyword, "keyword", "#pragma directive", 40));
    }
    return dedupe(items).slice(0, 250);
  }

  if (inAttribute) {
    for (const attribute of config.catalog.keywords.hlsl.attributes) {
      if (!matchesPrefix(attribute, activePrefix)) continue;
      items.push(toCompletion(attribute, "keyword", "HLSL attribute", 40));
    }
    for (const attribute of config.catalog.keywords.shaderlab.propertyAttributes) {
      if (!matchesPrefix(attribute, activePrefix)) continue;
      items.push(toCompletion(attribute, "property", "ShaderLab property attribute", 42));
    }
    return dedupe(items).slice(0, 250);
  }

  if (afterSemantic) {
    for (const semantic of config.catalog.keywords.semantics) {
      if (!matchesPrefix(semantic, activePrefix)) continue;
      items.push(toCompletion(semantic, "keyword", "semantic", 40));
    }
    return dedupe(items).slice(0, 250);
  }

  const memberMatch = /([A-Za-z_][A-Za-z0-9_.\[\]()]*)\.\s*[A-Za-z0-9_]*$/.exec(left);
  if (memberMatch) {
    const expression = memberMatch[1];
    const baseType = normalizeTypeName(
      resolveMemberExpressionType(
        store,
        fileId,
        expression,
        doc.symbols,
        config.symbols,
        position.line,
        scopeChain,
        includeTargets,
      ),
    );
    if (baseType) {
      const members = collectStructMembersByTypeName(store, baseType, doc.symbols);
      for (const member of members) {
        if (!matchesPrefix(member.name, activePrefix)) continue;
        items.push(toCompletion(member.name, "field", member.detail, 10));
      }
      return dedupe(items).slice(0, 250);
    }
  }

  // Keep scoped symbols first so Ctrl+Space surfaces practical local/global declarations.
  const scopedSymbolIds = new Set(symbolsInScopeChain(doc.symbols, scopeChain).map((symbol) => symbol.symbolId));
  for (const symbol of doc.symbols) {
    if (!scopedSymbolIds.has(symbol.symbolId)) continue;
    if (symbol.kind === "include" || symbol.kind === "pragma") continue;
    pushSymbolCompletion(items, symbol, "local symbol · ", 10, activePrefix);
  }

  for (const symbol of doc.symbols) {
    if (scopedSymbolIds.has(symbol.symbolId)) continue;
    if (symbol.kind === "include" || symbol.kind === "pragma") continue;
    pushSymbolCompletion(items, symbol, "file symbol · ", 16, activePrefix);
  }

  const activeWord = getWordAtPosition(doc, position.line, position.col)?.word || "";
  if (activeWord) {
    for (const symbol of store.getProjectSymbolsByName(activeWord)) {
      if (symbol.fileId === fileId) continue;
      pushSymbolCompletion(items, symbol, "project symbol · ", includeTargets.has(symbol.fileId) ? 20 : 34, activePrefix);
    }
  }

  if (activePrefix) {
    const projectCandidates = store.getProjectSymbolsByPrefix(activePrefix, 1200);
    for (const symbol of projectCandidates) {
      if (symbol.fileId === fileId) continue;
      if (includeTargets.has(symbol.fileId)) {
        pushSymbolCompletion(items, symbol, "include symbol · ", 22, activePrefix);
      } else {
        pushSymbolCompletion(items, symbol, "project symbol · ", 36, activePrefix);
      }
    }
  } else {
    for (const openDoc of store.getOpenDocuments()) {
      if (openDoc.fileId === fileId || !includeTargets.has(openDoc.fileId)) continue;
      for (const symbol of openDoc.symbols) {
        if (symbol.kind === "include" || symbol.kind === "pragma") continue;
        pushSymbolCompletion(items, symbol, "include symbol · ", 24, activePrefix);
      }
    }
  }

  for (const keyword of ["in", "out", "inout", "uniform", "fastopt", "unroll"]) {
    if (!matchesPrefix(keyword, activePrefix)) continue;
    items.push(toCompletion(keyword, "keyword", "priority keyword", 44));
  }
  for (const keyword of HLSL_INTRINSIC_NAMES) {
    if (!matchesPrefix(keyword, activePrefix)) continue;
    items.push(toCompletion(keyword, "function", "HLSL intrinsic", 46));
  }
  for (const symbol of config.symbols) {
    if (symbol.kind !== "intrinsic") continue;
    if (!matchesPrefix(symbol.name, activePrefix)) continue;
    items.push(toCompletion(symbol.name, "function", "HLSL intrinsic", 46));
  }
  for (const keyword of config.catalog.keywords.hlsl.types) {
    if (!matchesPrefix(keyword, activePrefix)) continue;
    items.push(toCompletion(keyword, "type", "HLSL type", 56));
  }
  for (const keyword of config.catalog.keywords.hlsl.qualifiers) {
    if (!matchesPrefix(keyword, activePrefix)) continue;
    items.push(toCompletion(keyword, "keyword", "HLSL qualifier", 58));
  }
  for (const keyword of config.catalog.keywords.hlsl.core) {
    if (!matchesPrefix(keyword, activePrefix)) continue;
    items.push(toCompletion(keyword, "keyword", "HLSL keyword", 60));
  }
  for (const keyword of config.catalog.keywords.shaderlab.commands) {
    if (!matchesPrefix(keyword, activePrefix)) continue;
    items.push(toCompletion(keyword, "keyword", "ShaderLab command", 64));
  }
  for (const keyword of config.catalog.keywords.hlsl.attributes) {
    if (!matchesPrefix(keyword, activePrefix)) continue;
    items.push(toCompletion(keyword, "keyword", "HLSL attribute", 68));
  }

  return dedupe(items).slice(0, 250);
}
