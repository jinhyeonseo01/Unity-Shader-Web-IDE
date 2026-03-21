import type { ViewerV2AnalysisContextOverlay, ViewerV2CompletionItem, ViewerV2Symbol } from "../../types";
import { HLSL_INTRINSIC_NAMES } from "../../language/hlsl-intrinsics";
import { IndexStore } from "../index-store";
import { collectScopeChain, findInnermostScope, symbolsInScopeChain } from "../semantic/scope-graph";
import { getSymbolVisibilityBucket, isSymbolVisibleInRequestContext } from "../semantic/symbol-visibility";
import type { RequestControl } from "../request-control";
import type { DocumentIndex } from "../types";
import { createQueryEngine, type QueryEngine } from "../semantic/query-engine";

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

function toFunctionCompletionLabel(symbol: ViewerV2Symbol): string {
  const signature = String(symbol.signature || "").trim();
  if (!signature) return `${symbol.name}(...)`;
  const open = signature.indexOf("(");
  const close = signature.lastIndexOf(")");
  if (open < 0 || close <= open) return `${symbol.name}(...)`;
  const params = signature.slice(open + 1, close).trim();
  return `${symbol.name}(${params})`;
}

function dedupe(items: ViewerV2CompletionItem[]): ViewerV2CompletionItem[] {
  const seen = new Set<string>();
  const out: ViewerV2CompletionItem[] = [];
  for (const item of items) {
    const key = item.kind === "function"
      ? `${item.kind}:${item.label.toLowerCase()}:${String(item.detail || "").toLowerCase()}`
      : `${item.kind}:${item.label.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function matchesPrefix(label: string, prefix: string): boolean {
  if (!prefix) return true;
  return label.toLowerCase().startsWith(prefix.toLowerCase());
}

function toSymbolCompletionKind(symbol: { kind: string }): ViewerV2CompletionItem["kind"] {
  if (symbol.kind === "function" || symbol.kind === "intrinsic") return "function";
  if (symbol.kind === "field") return "field";
  if (symbol.kind === "struct" || symbol.kind === "type-alias" || symbol.kind === "cbuffer") return "type";
  if (symbol.kind === "include") return "module";
  return "variable";
}

function pushSymbolCompletion(
  out: ViewerV2CompletionItem[],
  symbol: ViewerV2Symbol,
  detailPrefix: string,
  priority: number,
  prefix: string,
): void {
  if (!matchesPrefix(symbol.name, prefix)) return;
  const kind = toSymbolCompletionKind(symbol);
  if (kind === "function") {
    const signature = String(symbol.signature || `${symbol.name}(...)`).trim();
    out.push({
      ...toCompletion(toFunctionCompletionLabel(symbol), kind, `${signature} · ${detailPrefix}${symbol.fileId}`, priority),
      // Keep insertion stable (`GetMainLight`) while showing overload-disambiguated labels in the list.
      insertText: symbol.name,
    });
    return;
  }
  out.push(toCompletion(symbol.name, kind, `${detailPrefix}${symbol.fileId}`, priority));
}

function collectScopedDocSymbols(doc: DocumentIndex, line: number): ViewerV2Symbol[] {
  const scope = findInnermostScope(doc.localScopes, line);
  const scopeChain = collectScopeChain(doc.localScopes, scope?.scopeId || null);
  return symbolsInScopeChain(doc.symbols, scopeChain);
}

function collectValueCandidates(
  engine: QueryEngine,
  prefix: string,
  line: number,
): ViewerV2CompletionItem[] {
  const { store, doc, requestContext } = engine;
  const out: ViewerV2CompletionItem[] = [];
  const { openIncludeDocuments } = requestContext;

  const scopedSymbolIds = new Set(collectScopedDocSymbols(doc, line).map((symbol) => symbol.symbolId));
  for (const symbol of doc.symbols) {
    if (!scopedSymbolIds.has(symbol.symbolId)) continue;
    if (symbol.kind === "include" || symbol.kind === "pragma") continue;
    pushSymbolCompletion(out, symbol, "local symbol · ", 8, prefix);
  }
  for (const symbol of doc.symbols) {
    if (scopedSymbolIds.has(symbol.symbolId)) continue;
    if (symbol.kind === "include" || symbol.kind === "pragma") continue;
    pushSymbolCompletion(out, symbol, "file symbol · ", 14, prefix);
  }

  for (const openDoc of openIncludeDocuments) {
    for (const symbol of openDoc.symbols) {
      if (symbol.kind === "include" || symbol.kind === "pragma" || symbol.kind === "field" || symbol.kind === "parameter") continue;
      if (!isSymbolVisibleInRequestContext(symbol, requestContext)) continue;
      pushSymbolCompletion(out, symbol, "include symbol · ", 18, prefix);
    }
  }

  const projectValueSymbols = prefix
    ? store.getDomainSymbolsByPrefix("value", prefix, 1200)
    : store.getDomainSymbols("value").slice(0, 1200);
  projectValueSymbols.sort((a, b) => {
    const bucketDiff = getSymbolVisibilityBucket(a, requestContext) - getSymbolVisibilityBucket(b, requestContext);
    if (bucketDiff !== 0) return bucketDiff;
    return a.symbolId.localeCompare(b.symbolId);
  });
  for (const symbol of projectValueSymbols) {
    if (symbol.fileId === doc.fileId) continue;
    if (!isSymbolVisibleInRequestContext(symbol, requestContext)) {
      continue;
    }
    if (requestContext.includeTargets.has(symbol.fileId)) {
      pushSymbolCompletion(out, symbol, "include symbol · ", 20, prefix);
    } else {
      pushSymbolCompletion(out, symbol, "project symbol · ", 34, prefix);
    }
  }

  for (const keyword of ["in", "out", "inout", "uniform", "fastopt", "unroll"]) {
    if (!matchesPrefix(keyword, prefix)) continue;
    out.push(toCompletion(keyword, "keyword", "priority keyword", 46));
  }
  for (const intrinsic of HLSL_INTRINSIC_NAMES) {
    if (!matchesPrefix(intrinsic, prefix)) continue;
    out.push(toCompletion(intrinsic, "function", "HLSL intrinsic", 48));
  }
  for (const intrinsic of store.getDomainSymbolsByPrefix("value", prefix, 500)) {
    if (intrinsic.kind !== "intrinsic") continue;
    out.push(toCompletion(intrinsic.name, "function", "HLSL intrinsic", 48));
  }

  return dedupe(out).slice(0, 250);
}

function collectTypeCandidates(engine: QueryEngine, prefix: string): ViewerV2CompletionItem[] {
  const { store, doc, requestContext } = engine;
  const out: ViewerV2CompletionItem[] = [];
  for (const symbol of doc.symbols) {
    if (symbol.kind !== "struct" && symbol.kind !== "type-alias" && symbol.kind !== "cbuffer") continue;
    pushSymbolCompletion(out, symbol, "local type · ", 10, prefix);
  }
  const projectTypeSymbols = store.getDomainSymbolsByPrefix("type", prefix, 1200, { allowEmptyPrefix: true });
  projectTypeSymbols.sort((a, b) => {
    const bucketDiff = getSymbolVisibilityBucket(a, requestContext) - getSymbolVisibilityBucket(b, requestContext);
    if (bucketDiff !== 0) return bucketDiff;
    return a.symbolId.localeCompare(b.symbolId);
  });
  for (const symbol of projectTypeSymbols) {
    if (symbol.fileId === doc.fileId) continue;
    if (!isSymbolVisibleInRequestContext(symbol, requestContext)) continue;
    pushSymbolCompletion(out, symbol, "project type · ", 20, prefix);
  }

  const config = store.getConfig();
  for (const keyword of config.catalog.keywords.hlsl.types) {
    if (!matchesPrefix(keyword, prefix)) continue;
    out.push(toCompletion(keyword, "type", "HLSL type", 50));
  }
  for (const keyword of config.catalog.keywords.hlsl.qualifiers) {
    if (!matchesPrefix(keyword, prefix)) continue;
    out.push(toCompletion(keyword, "keyword", "HLSL qualifier", 54));
  }

  return dedupe(out).slice(0, 250);
}

function collectDirectiveCandidates(engine: QueryEngine, prefix: string): ViewerV2CompletionItem[] {
  const { store, requestContext } = engine;
  const out: ViewerV2CompletionItem[] = [];
  const macroSymbols = store.getDomainSymbolsByPrefix("macro", prefix, 1000, { allowEmptyPrefix: true });
  macroSymbols.sort((a, b) => {
    const bucketDiff = getSymbolVisibilityBucket(a, requestContext) - getSymbolVisibilityBucket(b, requestContext);
    if (bucketDiff !== 0) return bucketDiff;
    return a.symbolId.localeCompare(b.symbolId);
  });
  for (const symbol of macroSymbols) {
    if (!isSymbolVisibleInRequestContext(symbol, requestContext)) continue;
    pushSymbolCompletion(out, symbol, "macro · ", 8, prefix);
  }
  const config = store.getConfig();
  for (const keyword of config.catalog.keywords.pragmaDirectives) {
    if (!matchesPrefix(keyword, prefix)) continue;
    out.push(toCompletion(keyword, "keyword", "#pragma directive", 16));
  }
  return dedupe(out).slice(0, 250);
}

function collectIncludeCandidates(store: IndexStore, prefix: string): ViewerV2CompletionItem[] {
  const out: ViewerV2CompletionItem[] = [];
  for (const symbol of store.getDomainSymbolsByPrefix("include", prefix, 1000, { allowEmptyPrefix: true })) {
    const insertText = symbol.name.includes("/")
      ? `"${symbol.name}"`
      : symbol.name;
    out.push({
      ...toCompletion(symbol.name, "module", "include target", 8),
      insertText,
    });
  }
  return dedupe(out).slice(0, 250);
}

function collectAttributeCandidates(store: IndexStore, prefix: string): ViewerV2CompletionItem[] {
  const out: ViewerV2CompletionItem[] = [];
  const config = store.getConfig();
  for (const attribute of config.catalog.keywords.hlsl.attributes) {
    if (!matchesPrefix(attribute, prefix)) continue;
    out.push(toCompletion(attribute, "keyword", "HLSL attribute", 10));
  }
  for (const attribute of config.catalog.keywords.shaderlab.propertyAttributes) {
    if (!matchesPrefix(attribute, prefix)) continue;
    out.push(toCompletion(attribute, "property", "ShaderLab property attribute", 12));
  }
  return dedupe(out).slice(0, 250);
}

function collectSemanticCandidates(store: IndexStore, prefix: string): ViewerV2CompletionItem[] {
  const out: ViewerV2CompletionItem[] = [];
  const config = store.getConfig();
  for (const semantic of config.catalog.keywords.semantics) {
    if (!matchesPrefix(semantic, prefix)) continue;
    out.push(toCompletion(semantic, "keyword", "semantic", 10));
  }
  return dedupe(out).slice(0, 250);
}

function pushAnnotationCompletion(
  out: ViewerV2CompletionItem[],
  label: string,
  detail: string,
  priority: number,
  prefix: string,
  insertText?: string,
): void {
  if (!matchesPrefix(label, prefix)) return;
  out.push({
    ...toCompletion(label, "snippet", detail, priority),
    insertText: insertText || label,
  });
}

const RESOURCE_REGISTER_DECLARATION_REGEX = /^(?:cbuffer\b|(?:RW)?(?:Texture(?:1D|2D|3D|Cube|2DArray|CubeArray|2DMS|2DMSArray)?|Buffer|StructuredBuffer|ByteAddressBuffer|AppendStructuredBuffer|ConsumeStructuredBuffer|ConstantBuffer|SamplerState|SamplerComparisonState|RasterizerOrdered(?:Texture\w*|Buffer)))\b/i;

type AnnotationCompletionKind = "semantic" | "packoffset" | "register";

function classifyAnnotationCompletionKind(
  engine: QueryEngine,
  line: number,
  lineText: string,
): AnnotationCompletionKind {
  const scope = findInnermostScope(engine.doc.localScopes, line);
  const trimmedLine = String(lineText || "").trimStart();
  if (scope?.kind === "cbuffer" && !/^cbuffer\b/i.test(trimmedLine)) {
    return "packoffset";
  }
  if (RESOURCE_REGISTER_DECLARATION_REGEX.test(trimmedLine)) {
    return "register";
  }
  return "semantic";
}

function collectAnnotationCandidates(
  engine: QueryEngine,
  prefix: string,
  line: number,
  lineText: string,
): ViewerV2CompletionItem[] {
  const out: ViewerV2CompletionItem[] = [];
  const annotationKind = classifyAnnotationCompletionKind(engine, line, lineText);
  if (annotationKind === "semantic") {
    out.push(...collectSemanticCandidates(engine.store, prefix));
  } else if (annotationKind === "packoffset") {
    pushAnnotationCompletion(out, "packoffset(...)", "cbuffer field annotation", 12, prefix, "packoffset(");
  } else if (annotationKind === "register") {
    pushAnnotationCompletion(out, "register(...)", "resource/cbuffer register annotation", 14, prefix, "register(");
  }
  return dedupe(out).slice(0, 250);
}

function collectMemberCandidates(
  engine: QueryEngine,
  expression: string,
  prefix: string,
  line: number,
  col: number,
): ViewerV2CompletionItem[] {
  const normalizedMemberName = String(prefix || "").trim();
  const fields = engine.resolveMemberCandidates({ line, col }, expression, normalizedMemberName)
    .filter((field) => field.kind === "field");
  if (fields.length === 0) return [];
  const out: ViewerV2CompletionItem[] = [];
  for (const field of fields) {
    if (!matchesPrefix(field.name, prefix)) continue;
    out.push({
      ...toCompletion(field.name, "field", field.detail || "struct field", 6),
      labelDetails: {
        description: "member",
      },
      documentation: `domain=member`,
    });
  }
  return dedupe(out).slice(0, 250);
}

export async function resolveCompletions(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
  control?: RequestControl,
  options?: {
    analysisOverlay?: ViewerV2AnalysisContextOverlay | null;
    bridgeSafetyMode?: "safe-under-bridge-ambiguity" | null;
  },
): Promise<ViewerV2CompletionItem[]> {
  control?.throwIfCanceled("completion:start");
  const engine = await createQueryEngine(store, fileId, {
    control,
    analysisOverlay: options?.analysisOverlay || null,
  });
  if (!engine) return [];
  await control?.yieldCheckpoint("completion:engine-ready");
  const context = engine.getContext(position);
  if (context.kind === "Comment") return [];
  await control?.yieldCheckpoint("completion:context-ready");

  if (context.kind === "IncludeLiteral") {
    return collectIncludeCandidates(store, context.activePrefix);
  }
  if (context.kind === "Directive") {
    return collectDirectiveCandidates(engine, context.activePrefix);
  }
  if (context.kind === "Attribute") {
    return collectAttributeCandidates(store, context.activePrefix);
  }
  if (context.kind === "SemanticSlot") {
    return collectAnnotationCandidates(engine, context.activePrefix, position.line, context.lineText);
  }
  if (context.kind === "MemberAccess" && context.memberExpression) {
    await control?.yieldCheckpoint("completion:member-access");
    return collectMemberCandidates(engine, context.memberExpression, context.activePrefix, position.line, position.col);
  }
  if (context.kind === "TypePos") {
    await control?.yieldCheckpoint("completion:type-candidates");
    return collectTypeCandidates(engine, context.activePrefix);
  }
  await control?.yieldCheckpoint("completion:value-candidates");
  return collectValueCandidates(engine, context.activePrefix, position.line);
}
