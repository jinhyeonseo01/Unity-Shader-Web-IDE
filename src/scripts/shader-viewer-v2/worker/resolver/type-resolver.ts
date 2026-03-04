import type { ViewerV2Binding, ViewerV2Symbol, ViewerV2TypeRef } from "../../types";
import { collectScopeChain, findInnermostScope } from "../semantic/scope-graph";
import { normalizeTypeName } from "../semantic/type-system";
import type { MemberResolveResult } from "../semantic-ir/types";
import { IndexStore } from "../index-store";
import type { DocumentIndex } from "../types";

export type IdentifierResolveResult = {
  binding: ViewerV2Binding | null;
  scopeChain: string[];
};

export type IdentifierResolverContext = {
  includeTargets: Set<string>;
  openIncludeDocuments: DocumentIndex[];
  openIncludeBindingsByName: Map<string, ViewerV2Binding[]>;
  projectBindingsByName: Map<string, ViewerV2Binding[]>;
};

function toRuntimeTypeRef(record: any): ViewerV2TypeRef {
  return {
    typeRefId: record.typeRefId,
    kind: record.kind,
    name: record.name,
    elementTypeId: record.elementTypeId ?? null,
    rows: record.rows ?? null,
    cols: record.cols ?? null,
    arraySize: record.arraySize ?? null,
    targetTypeId: record.targetTypeId ?? null,
    qualifiedKey: record.qualifiedKey,
    sourceFileId: record.sourceFileId ?? null,
    sourceScopeId: record.sourceScopeId ?? null,
  };
}

function collectOpenIncludeDocuments(store: IndexStore, doc: DocumentIndex): DocumentIndex[] {
  const includeTargets = store.getIncludeTargetsTransitive(doc.fileId);
  includeTargets.add(doc.fileId);
  return store.getOpenDocuments().filter((openDoc) => includeTargets.has(openDoc.fileId));
}

export function createIdentifierResolverContext(
  store: IndexStore,
  doc: DocumentIndex,
): IdentifierResolverContext {
  const includeTargets = store.getIncludeTargetsTransitive(doc.fileId);
  includeTargets.add(doc.fileId);
  return {
    includeTargets,
    openIncludeDocuments: store.getOpenDocuments().filter((openDoc) => includeTargets.has(openDoc.fileId)),
    openIncludeBindingsByName: new Map<string, ViewerV2Binding[]>(),
    projectBindingsByName: new Map<string, ViewerV2Binding[]>(),
  };
}

function compareScopeDistance(scopeChain: string[], scopeId: string): number {
  const index = scopeChain.indexOf(scopeId);
  if (index < 0) return Number.MAX_SAFE_INTEGER;
  return index;
}

function normalizeBindingTypeRefId(binding: ViewerV2Binding | null): string | null {
  if (!binding) return null;
  return binding.typeRefId || null;
}

function typeRefIdFromTypeName(store: IndexStore, doc: DocumentIndex, typeName: string | null): string | null {
  const normalized = normalizeTypeName(typeName || "");
  if (!normalized) return null;
  const localCandidates = doc.semanticIr.typeRefByName.get(normalized.toLowerCase()) || [];
  if (localCandidates.length > 0) return localCandidates[0];
  for (const openDoc of collectOpenIncludeDocuments(store, doc)) {
    if (openDoc.fileId === doc.fileId) continue;
    const openCandidates = openDoc.semanticIr.typeRefByName.get(normalized.toLowerCase()) || [];
    if (openCandidates.length > 0) return openCandidates[0];
  }
  const projectCandidates = store.getTypeRefIdsByName(normalized);
  if (projectCandidates.length > 0) return projectCandidates[0];
  return `type:${normalized}`;
}

function resolveTypeRefById(store: IndexStore, doc: DocumentIndex, typeRefId: string | null): ViewerV2TypeRef | null {
  if (!typeRefId) return null;
  const local = doc.semanticIr.typeRefById.get(typeRefId);
  if (local) return toRuntimeTypeRef(local);
  for (const openDoc of collectOpenIncludeDocuments(store, doc)) {
    if (openDoc.fileId === doc.fileId) continue;
    const open = openDoc.semanticIr.typeRefById.get(typeRefId);
    if (open) return toRuntimeTypeRef(open);
  }
  return store.getTypeRefById(typeRefId);
}

function unwrapTypeAlias(
  store: IndexStore,
  doc: DocumentIndex,
  typeRefId: string | null,
  seen: Set<string>,
): { typeRefId: string | null; cyclic: boolean } {
  let current = typeRefId;
  while (current) {
    if (seen.has(current)) return { typeRefId: current, cyclic: true };
    seen.add(current);
    const typeRef = resolveTypeRefById(store, doc, current);
    if (!typeRef) break;
    if (typeRef.kind !== "alias" && typeRef.kind !== "functionReturn") break;
    current = typeRef.targetTypeId || null;
  }
  return { typeRefId: current, cyclic: false };
}

function parseMemberSegments(expression: string): string[] {
  return expression.split(".").map((part) => part.trim()).filter(Boolean);
}

function stripIndexers(segment: string): string {
  return segment.replace(/\[[^\]]*\]/g, "").trim();
}

function stripCallSuffix(segment: string): string {
  return segment.replace(/\s*\(.*\)\s*$/, "").trim();
}

function findBestFunctionSymbol(
  store: IndexStore,
  doc: DocumentIndex,
  functionName: string,
  line: number,
): ViewerV2Symbol | null {
  const includeTargets = store.getIncludeTargetsTransitive(doc.fileId);
  const candidates = [...doc.symbols, ...store.getProjectSymbolsByName(functionName)]
    .filter((symbol) => symbol.kind === "function")
    .filter((symbol) => symbol.name === functionName)
    .sort((a, b) => {
      const sameFileA = a.fileId === doc.fileId ? 0 : 1;
      const sameFileB = b.fileId === doc.fileId ? 0 : 1;
      if (sameFileA !== sameFileB) return sameFileA - sameFileB;

      const includeA = includeTargets.has(a.fileId) ? 0 : 1;
      const includeB = includeTargets.has(b.fileId) ? 0 : 1;
      if (includeA !== includeB) return includeA - includeB;

      return Math.abs(a.range.start.line - line) - Math.abs(b.range.start.line - line);
    });
  return candidates[0] || null;
}

function resolveFieldTypeFromStruct(
  store: IndexStore,
  doc: DocumentIndex,
  structTypeName: string,
  memberName: string,
): string | null {
  const findFieldType = (
    entries: Array<{ fields: Array<{ name: string; typeRefId: string }> }>,
    field: string,
  ): string | null => {
    for (const entry of entries) {
      const matched = entry.fields.find((item) => item.name === field);
      if (matched) return matched.typeRefId;
    }
    return null;
  };

  const localStructs = doc.semanticIr.structByName.get(structTypeName) || [];
  const localFieldType = findFieldType(localStructs, memberName);
  if (localFieldType) return localFieldType;

  for (const openDoc of collectOpenIncludeDocuments(store, doc)) {
    if (openDoc.fileId === doc.fileId) continue;
    const openStructs = openDoc.semanticIr.structByName.get(structTypeName) || [];
    const openFieldType = findFieldType(openStructs, memberName);
    if (openFieldType) return openFieldType;
  }

  const projectStructs = store.getStructSymbolsByName(structTypeName);
  for (const struct of projectStructs) {
    const fields = store.getFieldsByContainerSymbolId(struct.symbolId);
    const field = fields.find((item) => item.name === memberName);
    if (!field) continue;
    return typeRefIdFromTypeName(store, doc, field.detail || null);
  }

  return null;
}

function resolveBindingCandidates(
  store: IndexStore,
  doc: DocumentIndex,
  name: string,
  line: number,
  context?: IdentifierResolverContext,
): ViewerV2Binding[] {
  const scope = findInnermostScope(doc.localScopes, line);
  const scopeChain = collectScopeChain(doc.localScopes, scope?.scopeId || null);
  const includeTargets = context?.includeTargets || (() => {
    const targets = store.getIncludeTargetsTransitive(doc.fileId);
    targets.add(doc.fileId);
    return targets;
  })();

  const local = (doc.semanticIr.bindingsByName.get(name) || [])
    // Functions can be forward-referenced in HLSL/C-style languages.
    // Keep line-gating for value-like bindings, but allow function bindings regardless of declaration line.
    .filter((binding) => binding.declKind === "function" || binding.declRange.start.line <= line)
    .sort((a, b) => {
      const aScope = compareScopeDistance(scopeChain, a.scopeId);
      const bScope = compareScopeDistance(scopeChain, b.scopeId);
      if (aScope !== bScope) return aScope - bScope;
      const aForward = a.declKind === "function" ? 0 : (a.declRange.start.line <= line ? 0 : 1);
      const bForward = b.declKind === "function" ? 0 : (b.declRange.start.line <= line ? 0 : 1);
      if (aForward !== bForward) return aForward - bForward;
      if (a.declKind === "function" && b.declKind === "function") {
        return Math.abs(a.declRange.start.line - line) - Math.abs(b.declRange.start.line - line);
      }
      return b.declRange.start.line - a.declRange.start.line;
    });

  const projectBase = context
    ? (() => {
      const cached = context.projectBindingsByName.get(name);
      if (cached) return cached;
      const resolved = store.getProjectBindingsByName(name)
        .filter((binding) => includeTargets.has(binding.fileId));
      context.projectBindingsByName.set(name, resolved);
      return resolved;
    })()
    : store.getProjectBindingsByName(name).filter((binding) => includeTargets.has(binding.fileId));
  const project = [...projectBase]
    .sort((a, b) => {
      const sameFileA = a.fileId === doc.fileId ? 0 : 1;
      const sameFileB = b.fileId === doc.fileId ? 0 : 1;
      if (sameFileA !== sameFileB) return sameFileA - sameFileB;
      return Math.abs(a.declRange.start.line - line) - Math.abs(b.declRange.start.line - line);
    });

  const openIncludeBindings = context
    ? (() => {
      const cached = context.openIncludeBindingsByName.get(name);
      if (cached) return cached;
      const resolved: ViewerV2Binding[] = [];
      for (const openDoc of context.openIncludeDocuments) {
        if (openDoc.fileId === doc.fileId) continue;
        const entries = openDoc.semanticIr.bindingsByName.get(name) || [];
        for (const entry of entries) {
          resolved.push({
            bindingId: entry.bindingId,
            fileId: entry.fileId,
            name: entry.name,
            scopeId: entry.scopeId,
            declKind: entry.declKind,
            typeRefId: entry.typeRefId,
            declRange: entry.declRange,
            symbolId: entry.symbolId ?? null,
          });
        }
      }
      context.openIncludeBindingsByName.set(name, resolved);
      return resolved;
    })()
    : (() => {
      const resolved: ViewerV2Binding[] = [];
      for (const openDoc of collectOpenIncludeDocuments(store, doc)) {
        if (openDoc.fileId === doc.fileId) continue;
        const entries = openDoc.semanticIr.bindingsByName.get(name) || [];
        for (const entry of entries) {
          resolved.push({
            bindingId: entry.bindingId,
            fileId: entry.fileId,
            name: entry.name,
            scopeId: entry.scopeId,
            declKind: entry.declKind,
            typeRefId: entry.typeRefId,
            declRange: entry.declRange,
            symbolId: entry.symbolId ?? null,
          });
        }
      }
      return resolved;
    })();

  const merged = [...local];
  const seen = new Set(local.map((item) => item.bindingId));
  for (const binding of openIncludeBindings) {
    if (seen.has(binding.bindingId)) continue;
    seen.add(binding.bindingId);
    merged.push(binding);
  }
  for (const binding of project) {
    if (seen.has(binding.bindingId)) continue;
    seen.add(binding.bindingId);
    merged.push(binding);
  }
  return merged;
}

export function resolveIdentifierBinding(
  store: IndexStore,
  doc: DocumentIndex,
  name: string,
  line: number,
  context?: IdentifierResolverContext,
): IdentifierResolveResult {
  const scope = findInnermostScope(doc.localScopes, line);
  const scopeChain = collectScopeChain(doc.localScopes, scope?.scopeId || null);
  const candidates = resolveBindingCandidates(store, doc, name, line, context);
  return {
    binding: candidates[0] || null,
    scopeChain,
  };
}

export function resolveMemberChain(
  store: IndexStore,
  doc: DocumentIndex,
  expression: string,
  line: number,
): MemberResolveResult {
  const segments = parseMemberSegments(expression);
  if (segments.length === 0) {
    return { ok: false, reason: "unknown-base" };
  }

  const root = stripIndexers(segments[0]);
  let currentTypeRefId: string | null = null;

  const rootCall = /^([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(root);
  if (rootCall) {
    const fn = findBestFunctionSymbol(store, doc, rootCall[1], line);
    currentTypeRefId = typeRefIdFromTypeName(store, doc, fn?.detail || null);
  } else {
    const rootName = stripCallSuffix(root);
    const binding = resolveIdentifierBinding(store, doc, rootName, line).binding;
    currentTypeRefId = normalizeBindingTypeRefId(binding);
  }

  if (!currentTypeRefId) {
    return { ok: false, reason: "unknown-base" };
  }

  const unwrappedRoot = unwrapTypeAlias(store, doc, currentTypeRefId, new Set<string>());
  if (unwrappedRoot.cyclic) {
    return { ok: false, reason: "cyclic-alias", typeRefId: currentTypeRefId };
  }
  currentTypeRefId = unwrappedRoot.typeRefId;

  for (let index = 1; index < segments.length; index += 1) {
    const memberName = stripCallSuffix(stripIndexers(segments[index]));
    if (!memberName) {
      return { ok: false, reason: "unknown-member", typeRefId: currentTypeRefId };
    }

    const currentTypeRef = resolveTypeRefById(store, doc, currentTypeRefId);
    const structTypeName = normalizeTypeName(currentTypeRef?.name || "");
    if (!structTypeName) {
      return { ok: false, reason: "not-struct", typeRefId: currentTypeRefId };
    }

    const nextTypeRefId = resolveFieldTypeFromStruct(store, doc, structTypeName, memberName);
    if (!nextTypeRefId) {
      return { ok: false, reason: "unknown-member", typeRefId: currentTypeRefId };
    }

    const unwrapped = unwrapTypeAlias(store, doc, nextTypeRefId, new Set<string>());
    if (unwrapped.cyclic) {
      return { ok: false, reason: "cyclic-alias", typeRefId: nextTypeRefId };
    }
    currentTypeRefId = unwrapped.typeRefId;
  }

  const finalType = resolveTypeRefById(store, doc, currentTypeRefId);
  if (!finalType) {
    return { ok: false, reason: "unknown-member", typeRefId: currentTypeRefId };
  }
  if (finalType.kind !== "struct") {
    const normalized = normalizeTypeName(finalType.name);
    const hasStruct = normalized
      ? (
        (doc.semanticIr.structByName.get(normalized)?.length || 0) > 0
        || collectOpenIncludeDocuments(store, doc).some((openDoc) => (openDoc.semanticIr.structByName.get(normalized)?.length || 0) > 0)
        || store.getStructSymbolsByName(normalized).length > 0
      )
      : false;
    if (!hasStruct) {
      return { ok: false, reason: "not-struct", typeRefId: currentTypeRefId };
    }
  }

  return {
    ok: true,
    reason: "ok",
    typeRefId: currentTypeRefId,
    structTypeRefId: currentTypeRefId,
  };
}

export function collectStructFieldSymbols(
  store: IndexStore,
  doc: DocumentIndex,
  structTypeRefId: string | null,
): ViewerV2Symbol[] {
  if (!structTypeRefId) return [];
  const out: ViewerV2Symbol[] = [];
  const seen = new Set<string>();

  const appendStructFieldSymbols = (
    structs: Array<{ fields: Array<{ symbolId?: string | null }> }>,
    resolver: (symbolId: string) => ViewerV2Symbol | undefined,
  ) => {
    for (const entry of structs) {
      for (const field of entry.fields) {
        if (!field.symbolId || seen.has(field.symbolId)) continue;
        const symbol = resolver(field.symbolId);
        if (!symbol) continue;
        seen.add(symbol.symbolId);
        out.push(symbol);
      }
    }
  };

  appendStructFieldSymbols(
    doc.semanticIr.structByTypeRefId.get(structTypeRefId) || [],
    (symbolId) => doc.symbols.find((item) => item.symbolId === symbolId),
  );

  for (const openDoc of collectOpenIncludeDocuments(store, doc)) {
    if (openDoc.fileId === doc.fileId) continue;
    appendStructFieldSymbols(
      openDoc.semanticIr.structByTypeRefId.get(structTypeRefId) || [],
      (symbolId) => openDoc.symbols.find((item) => item.symbolId === symbolId),
    );
  }

  const typeRef = resolveTypeRefById(store, doc, structTypeRefId);
  const typeName = normalizeTypeName(typeRef?.name || "");
  if (!typeName) return out;
  for (const openDoc of collectOpenIncludeDocuments(store, doc)) {
    if (openDoc.fileId === doc.fileId) continue;
    appendStructFieldSymbols(
      openDoc.semanticIr.structByName.get(typeName) || [],
      (symbolId) => openDoc.symbols.find((item) => item.symbolId === symbolId),
    );
  }
  for (const structSymbol of store.getStructSymbolsByName(typeName)) {
    for (const field of store.getFieldsByContainerSymbolId(structSymbol.symbolId)) {
      if (seen.has(field.symbolId)) continue;
      seen.add(field.symbolId);
      out.push(field);
    }
  }
  return out;
}
