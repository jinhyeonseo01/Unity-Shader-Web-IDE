import type { ViewerV2Binding, ViewerV2Symbol, ViewerV2TypeRef } from "../../types";
import { normalizeTypeName } from "../semantic/type-system";
import type { MemberResolveResult } from "../semantic-ir/types";
import type { IdentifierResolverContext, IntelliSenseRequestContext } from "../semantic/request-context";
import { getRequestScopeChain } from "../semantic/request-context";
import {
  getSymbolVisibilityBucket,
  isDeclarationLineVisibleInRequestContext,
  isSymbolVisibleInRequestContext,
} from "../semantic/symbol-visibility";

export type IdentifierResolveResult = {
  binding: ViewerV2Binding | null;
  scopeChain: string[];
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

function compareScopeDistance(scopeChain: string[], scopeId: string): number {
  const index = scopeChain.indexOf(scopeId);
  if (index < 0) return Number.MAX_SAFE_INTEGER;
  return index;
}

function normalizeBindingTypeRefId(binding: ViewerV2Binding | null): string | null {
  if (!binding) return null;
  return binding.typeRefId || null;
}

function typeRefIdFromTypeName(context: IntelliSenseRequestContext, typeName: string | null): string | null {
  const normalized = normalizeTypeName(typeName || "");
  if (!normalized) return null;
  const cacheKey = normalized.toLowerCase();
  if (context.memo.typeRefIdByTypeName.has(cacheKey)) {
    return context.memo.typeRefIdByTypeName.get(cacheKey) || null;
  }

  const localCandidates = context.doc.semanticIr.typeRefByName.get(cacheKey) || [];
  if (localCandidates.length > 0) {
    context.memo.typeRefIdByTypeName.set(cacheKey, localCandidates[0]);
    return localCandidates[0];
  }
  for (const openDoc of context.openIncludeDocuments) {
    const openCandidates = openDoc.semanticIr.typeRefByName.get(normalized.toLowerCase()) || [];
    if (openCandidates.length > 0) {
      context.memo.typeRefIdByTypeName.set(cacheKey, openCandidates[0]);
      return openCandidates[0];
    }
  }
  const projectCandidates = context.store.getTypeRefIdsByName(normalized);
  const resolved = projectCandidates.length > 0 ? projectCandidates[0] : `type:${normalized}`;
  context.memo.typeRefIdByTypeName.set(cacheKey, resolved);
  return resolved;
}

function resolveTypeRefById(context: IntelliSenseRequestContext, typeRefId: string | null): ViewerV2TypeRef | null {
  if (!typeRefId) return null;
  if (context.memo.runtimeTypeRefById.has(typeRefId)) {
    return context.memo.runtimeTypeRefById.get(typeRefId) || null;
  }

  const local = context.doc.semanticIr.typeRefById.get(typeRefId);
  if (local) {
    const resolved = toRuntimeTypeRef(local);
    context.memo.runtimeTypeRefById.set(typeRefId, resolved);
    return resolved;
  }
  for (const openDoc of context.openIncludeDocuments) {
    const open = openDoc.semanticIr.typeRefById.get(typeRefId);
    if (open) {
      const resolved = toRuntimeTypeRef(open);
      context.memo.runtimeTypeRefById.set(typeRefId, resolved);
      return resolved;
    }
  }
  const resolved = context.store.getTypeRefById(typeRefId);
  context.memo.runtimeTypeRefById.set(typeRefId, resolved);
  return resolved;
}

function unwrapTypeAlias(
  context: IntelliSenseRequestContext,
  typeRefId: string | null,
  seen: Set<string>,
): { typeRefId: string | null; cyclic: boolean } {
  let current = typeRefId;
  while (current) {
    if (seen.has(current)) return { typeRefId: current, cyclic: true };
    seen.add(current);
    const typeRef = resolveTypeRefById(context, current);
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
  context: IntelliSenseRequestContext,
  functionName: string,
  line: number,
): ViewerV2Symbol | null {
  const cacheKey = `${functionName}:${line}`;
  if (context.memo.bestFunctionSymbolByNameAndLine.has(cacheKey)) {
    return context.memo.bestFunctionSymbolByNameAndLine.get(cacheKey) || null;
  }

  const candidates = [...context.doc.symbols, ...context.store.getProjectSymbolsByName(functionName)]
    .filter((symbol) => symbol.kind === "function")
    .filter((symbol) => symbol.name === functionName)
    .filter((symbol) => isSymbolVisibleInRequestContext(symbol, context))
    .sort((a, b) => {
      const visibilityA = getSymbolVisibilityBucket(a, context);
      const visibilityB = getSymbolVisibilityBucket(b, context);
      if (visibilityA !== visibilityB) return visibilityA - visibilityB;

      return Math.abs(a.range.start.line - line) - Math.abs(b.range.start.line - line);
    });
  const resolved = candidates[0] || null;
  context.memo.bestFunctionSymbolByNameAndLine.set(cacheKey, resolved);
  return resolved;
}

function resolveFieldTypeFromStruct(
  context: IntelliSenseRequestContext,
  structTypeName: string,
  memberName: string,
): string | null {
  const cacheKey = `${structTypeName.toLowerCase()}:${memberName}`;
  if (context.memo.structFieldTypeByStructAndMember.has(cacheKey)) {
    return context.memo.structFieldTypeByStructAndMember.get(cacheKey) || null;
  }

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

  const localStructs = context.doc.semanticIr.structByName.get(structTypeName) || [];
  const localFieldType = findFieldType(localStructs, memberName);
  if (localFieldType) {
    context.memo.structFieldTypeByStructAndMember.set(cacheKey, localFieldType);
    return localFieldType;
  }

  for (const openDoc of context.openIncludeDocuments) {
    const openStructs = openDoc.semanticIr.structByName.get(structTypeName) || [];
    const openFieldType = findFieldType(openStructs, memberName);
    if (openFieldType) {
      context.memo.structFieldTypeByStructAndMember.set(cacheKey, openFieldType);
      return openFieldType;
    }
  }

  const projectStructs = context.store.getStructSymbolsByName(structTypeName);
  for (const struct of projectStructs) {
    if (!isSymbolVisibleInRequestContext(struct, context)) continue;
    const fields = context.store.getFieldsByContainerSymbolId(struct.symbolId);
    const field = fields.find((item) => item.name === memberName);
    if (!field) continue;
    const resolved = typeRefIdFromTypeName(context, field.detail || null);
    context.memo.structFieldTypeByStructAndMember.set(cacheKey, resolved);
    return resolved;
  }

  context.memo.structFieldTypeByStructAndMember.set(cacheKey, null);
  return null;
}

function resolveBindingCandidates(
  context: IntelliSenseRequestContext,
  name: string,
  line: number,
  resolverContext?: IdentifierResolverContext,
): ViewerV2Binding[] {
  const scopeChain = getRequestScopeChain(context, line);
  const activeResolverContext = resolverContext || context.identifierResolverContext;

  const local = (context.doc.semanticIr.bindingsByName.get(name) || [])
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

  const projectBase = (() => {
    const cached = activeResolverContext.projectBindingsByName.get(name);
    if (cached) return cached;
    const resolved = context.store.getProjectBindingsByName(name)
      .filter((binding) => isDeclarationLineVisibleInRequestContext(binding.fileId, binding.declRange.start.line, context));
    activeResolverContext.projectBindingsByName.set(name, resolved);
    return resolved;
  })();
  const project = [...projectBase]
    .sort((a, b) => {
      const sameFileA = a.fileId === context.doc.fileId ? 0 : 1;
      const sameFileB = b.fileId === context.doc.fileId ? 0 : 1;
      if (sameFileA !== sameFileB) return sameFileA - sameFileB;
      return Math.abs(a.declRange.start.line - line) - Math.abs(b.declRange.start.line - line);
    });

  const openIncludeBindings = (() => {
    const cached = activeResolverContext.openIncludeBindingsByName.get(name);
    if (cached) return cached;
    const resolved: ViewerV2Binding[] = [];
    for (const openDoc of activeResolverContext.openIncludeDocuments) {
      const entries = openDoc.semanticIr.bindingsByName.get(name) || [];
      for (const entry of entries) {
        if (!isDeclarationLineVisibleInRequestContext(entry.fileId, entry.declRange.start.line, context)) {
          continue;
        }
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
    activeResolverContext.openIncludeBindingsByName.set(name, resolved);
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
  context: IntelliSenseRequestContext,
  name: string,
  line: number,
  resolverContext?: IdentifierResolverContext,
): IdentifierResolveResult {
  const scopeChain = getRequestScopeChain(context, line);
  const candidates = resolveBindingCandidates(context, name, line, resolverContext);
  return {
    binding: candidates[0] || null,
    scopeChain,
  };
}

export function resolveMemberChain(
  context: IntelliSenseRequestContext,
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
    const fn = findBestFunctionSymbol(context, rootCall[1], line);
    currentTypeRefId = typeRefIdFromTypeName(context, fn?.detail || null);
  } else {
    const rootName = stripCallSuffix(root);
    const binding = resolveIdentifierBinding(context, rootName, line).binding;
    currentTypeRefId = normalizeBindingTypeRefId(binding);
  }

  if (!currentTypeRefId) {
    return { ok: false, reason: "unknown-base" };
  }

  const unwrappedRoot = unwrapTypeAlias(context, currentTypeRefId, new Set<string>());
  if (unwrappedRoot.cyclic) {
    return { ok: false, reason: "cyclic-alias", typeRefId: currentTypeRefId };
  }
  currentTypeRefId = unwrappedRoot.typeRefId;

  for (let index = 1; index < segments.length; index += 1) {
    const memberName = stripCallSuffix(stripIndexers(segments[index]));
    if (!memberName) {
      return { ok: false, reason: "unknown-member", typeRefId: currentTypeRefId };
    }

    const currentTypeRef = resolveTypeRefById(context, currentTypeRefId);
    const structTypeName = normalizeTypeName(currentTypeRef?.name || "");
    if (!structTypeName) {
      return { ok: false, reason: "not-struct", typeRefId: currentTypeRefId };
    }

    const nextTypeRefId = resolveFieldTypeFromStruct(context, structTypeName, memberName);
    if (!nextTypeRefId) {
      return { ok: false, reason: "unknown-member", typeRefId: currentTypeRefId };
    }

    const unwrapped = unwrapTypeAlias(context, nextTypeRefId, new Set<string>());
    if (unwrapped.cyclic) {
      return { ok: false, reason: "cyclic-alias", typeRefId: nextTypeRefId };
    }
    currentTypeRefId = unwrapped.typeRefId;
  }

  const finalType = resolveTypeRefById(context, currentTypeRefId);
  if (!finalType) {
    return { ok: false, reason: "unknown-member", typeRefId: currentTypeRefId };
  }
  if (finalType.kind !== "struct") {
    const normalized = normalizeTypeName(finalType.name);
    const hasStruct = normalized
      ? (
        (context.doc.semanticIr.structByName.get(normalized)?.length || 0) > 0
        || context.openIncludeDocuments.some((openDoc) => (openDoc.semanticIr.structByName.get(normalized)?.length || 0) > 0)
        || context.store.getStructSymbolsByName(normalized).length > 0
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
  context: IntelliSenseRequestContext,
  structTypeRefId: string | null,
): ViewerV2Symbol[] {
  if (!structTypeRefId) return [];
  const cached = context.memo.structFieldSymbolsByTypeRefId.get(structTypeRefId);
  if (cached) return cached;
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
        if (!symbol || !isSymbolVisibleInRequestContext(symbol, context)) continue;
        seen.add(symbol.symbolId);
        out.push(symbol);
      }
    }
  };

  appendStructFieldSymbols(
    context.doc.semanticIr.structByTypeRefId.get(structTypeRefId) || [],
    (symbolId) => context.doc.symbols.find((item) => item.symbolId === symbolId),
  );

  for (const openDoc of context.openIncludeDocuments) {
    appendStructFieldSymbols(
      openDoc.semanticIr.structByTypeRefId.get(structTypeRefId) || [],
      (symbolId) => openDoc.symbols.find((item) => item.symbolId === symbolId),
    );
  }

  const typeRef = resolveTypeRefById(context, structTypeRefId);
  const typeName = normalizeTypeName(typeRef?.name || "");
  if (!typeName) {
    context.memo.structFieldSymbolsByTypeRefId.set(structTypeRefId, out);
    return out;
  }
  for (const openDoc of context.openIncludeDocuments) {
    appendStructFieldSymbols(
      openDoc.semanticIr.structByName.get(typeName) || [],
      (symbolId) => openDoc.symbols.find((item) => item.symbolId === symbolId),
    );
  }
  for (const structSymbol of context.store.getStructSymbolsByName(typeName)) {
    if (!isSymbolVisibleInRequestContext(structSymbol, context)) continue;
    for (const field of context.store.getFieldsByContainerSymbolId(structSymbol.symbolId)) {
      if (!isSymbolVisibleInRequestContext(field, context)) continue;
      if (seen.has(field.symbolId)) continue;
      seen.add(field.symbolId);
      out.push(field);
    }
  }
  context.memo.structFieldSymbolsByTypeRefId.set(structTypeRefId, out);
  return out;
}
