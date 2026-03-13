import type {
  ViewerV2AnalysisContextOverlay,
  ViewerV2Binding,
  ViewerV2DomainKind,
  ViewerV2Reference,
  ViewerV2Symbol,
  ViewerV2TypeRef,
} from "../types";
import { HLSL_INTRINSIC_NAMES } from "../language/hlsl-intrinsics";
import { normalizeMacroTokenList } from "../highlight-macro-controls";
import type { DocumentIndex, ProjectIndexConfig } from "./types";

type DomainRuntime = {
  symbols: ViewerV2Symbol[];
  references: ViewerV2Reference[];
  symbolsByName: Map<string, ViewerV2Symbol[]>;
  symbolsByFileId: Map<string, ViewerV2Symbol[]>;
  symbolsById: Map<string, ViewerV2Symbol>;
  referencesBySymbolId: Map<string, ViewerV2Reference[]>;
};

type PrefixQueryOptions = {
  allowEmptyPrefix?: boolean;
};

function createEmptyDomainRuntime(): DomainRuntime {
  return {
    symbols: [],
    references: [],
    symbolsByName: new Map<string, ViewerV2Symbol[]>(),
    symbolsByFileId: new Map<string, ViewerV2Symbol[]>(),
    symbolsById: new Map<string, ViewerV2Symbol>(),
    referencesBySymbolId: new Map<string, ViewerV2Reference[]>(),
  };
}

function createDomainRuntimeMap(): Record<ViewerV2DomainKind, DomainRuntime> {
  return {
    macro: createEmptyDomainRuntime(),
    include: createEmptyDomainRuntime(),
    type: createEmptyDomainRuntime(),
    value: createEmptyDomainRuntime(),
  };
}

function buildLexicalSet(config: ProjectIndexConfig): Set<string> {
  const names = new Set<string>();
  const push = (value: string) => {
    const key = String(value || "").trim().toLowerCase();
    if (key) names.add(key);
  };

  for (const value of config.catalog.keywords.hlsl.core) push(value);
  for (const value of config.catalog.keywords.hlsl.qualifiers) push(value);
  for (const value of config.catalog.keywords.hlsl.interpolation) push(value);
  for (const value of config.catalog.keywords.hlsl.types) push(value);
  for (const value of config.catalog.keywords.hlsl.attributes) push(value);
  for (const value of config.catalog.keywords.pragmaDirectives) push(value);
  for (const value of config.catalog.keywords.semantics) push(value);
  for (const value of config.catalog.keywords.shaderlab.commands) push(value);
  for (const value of config.catalog.keywords.shaderlab.propertyAttributes) push(value);
  for (const value of HLSL_INTRINSIC_NAMES) push(value);
  return names;
}

export class ProjectStore {
  private config: ProjectIndexConfig | null = null;

  private projectRevision = 0;

  private openDocumentContentRevision = 0;

  private includeGraphRevision = 0;

  private projectSnapshotId: string | null = null;

  private readonly documents = new Map<string, DocumentIndex>();

  private domainRuntime: Record<ViewerV2DomainKind, DomainRuntime> = createDomainRuntimeMap();

  private readonly symbolsByName = new Map<string, ViewerV2Symbol[]>();

  private readonly symbolsByFileId = new Map<string, ViewerV2Symbol[]>();

  private readonly symbolsById = new Map<string, ViewerV2Symbol>();

  private readonly referencesBySymbolId = new Map<string, ViewerV2Reference[]>();

  private readonly structSymbolsByName = new Map<string, ViewerV2Symbol[]>();

  private readonly fieldsByContainerSymbolId = new Map<string, ViewerV2Symbol[]>();

  private readonly includeTargetsBySource = new Map<string, Set<string>>();

  private readonly includeDependentsByTarget = new Map<string, Set<string>>();

  private readonly includeTargetsTransitiveCache = new Map<string, Set<string>>();

  private readonly typeRefById = new Map<string, ViewerV2TypeRef>();

  private readonly typeRefIdsByName = new Map<string, string[]>();

  private readonly bindingsByName = new Map<string, ViewerV2Binding[]>();

  private readonly bindingsByScopeId = new Map<string, ViewerV2Binding[]>();

  private readonly bindingsByFileId = new Map<string, ViewerV2Binding[]>();

  private readonly appliedAnalysisOverlayByFileId = new Map<string, ViewerV2AnalysisContextOverlay | null>();

  private lexicalSet = new Set<string>();

  private keywordSet = new Set<string>();

  private intrinsicSet = new Set<string>();

  private typeKeywordSet = new Set<string>();

  private externalMacros = new Set<string>();

  configure(config: ProjectIndexConfig): void {
    this.config = config;
    this.projectSnapshotId = typeof config.projectSnapshotId === "string" && config.projectSnapshotId.trim()
      ? config.projectSnapshotId
      : null;
    this.projectRevision += 1;
    this.includeGraphRevision += 1;
    this.domainRuntime = createDomainRuntimeMap();
    this.symbolsByName.clear();
    this.symbolsByFileId.clear();
    this.symbolsById.clear();
    this.referencesBySymbolId.clear();
    this.structSymbolsByName.clear();
    this.fieldsByContainerSymbolId.clear();
    this.includeTargetsBySource.clear();
    this.includeDependentsByTarget.clear();
    this.includeTargetsTransitiveCache.clear();
    this.typeRefById.clear();
    this.typeRefIdsByName.clear();
    this.bindingsByName.clear();
    this.bindingsByScopeId.clear();
    this.bindingsByFileId.clear();
    this.lexicalSet = buildLexicalSet(config);
    this.keywordSet = new Set<string>();
    this.intrinsicSet = new Set<string>(HLSL_INTRINSIC_NAMES.map((item) => item.toLowerCase()));
    this.typeKeywordSet = new Set<string>();

    for (const domain of ["macro", "include", "type", "value"] as const) {
      const data = config.domains[domain];
      const runtime = this.domainRuntime[domain];
      runtime.symbols = Array.isArray(data?.symbols) ? data.symbols : [];
      runtime.references = Array.isArray(data?.references) ? data.references : [];

      for (const symbol of runtime.symbols) {
        const byName = runtime.symbolsByName.get(symbol.name) || [];
        byName.push(symbol);
        runtime.symbolsByName.set(symbol.name, byName);
        const byFile = runtime.symbolsByFileId.get(symbol.fileId) || [];
        byFile.push(symbol);
        runtime.symbolsByFileId.set(symbol.fileId, byFile);
        runtime.symbolsById.set(symbol.symbolId, symbol);

        const globalByName = this.symbolsByName.get(symbol.name) || [];
        globalByName.push(symbol);
        this.symbolsByName.set(symbol.name, globalByName);
        const globalByFile = this.symbolsByFileId.get(symbol.fileId) || [];
        globalByFile.push(symbol);
        this.symbolsByFileId.set(symbol.fileId, globalByFile);
        this.symbolsById.set(symbol.symbolId, symbol);

        if (symbol.kind === "struct") {
          const structs = this.structSymbolsByName.get(symbol.name) || [];
          structs.push(symbol);
          this.structSymbolsByName.set(symbol.name, structs);
        } else if (symbol.kind === "field" && symbol.containerSymbolId) {
          const fields = this.fieldsByContainerSymbolId.get(symbol.containerSymbolId) || [];
          fields.push(symbol);
          this.fieldsByContainerSymbolId.set(symbol.containerSymbolId, fields);
        }
        if (domain === "value" && symbol.kind === "intrinsic") {
          this.intrinsicSet.add(symbol.name.toLowerCase());
        }
      }

      for (const ref of runtime.references) {
        const bySymbol = runtime.referencesBySymbolId.get(ref.symbolId) || [];
        bySymbol.push(ref);
        runtime.referencesBySymbolId.set(ref.symbolId, bySymbol);

        const globalBySymbol = this.referencesBySymbolId.get(ref.symbolId) || [];
        globalBySymbol.push(ref);
        this.referencesBySymbolId.set(ref.symbolId, globalBySymbol);
      }
    }

    for (const value of config.catalog.keywords.hlsl.core) this.keywordSet.add(value.toLowerCase());
    for (const value of config.catalog.keywords.hlsl.qualifiers) this.keywordSet.add(value.toLowerCase());
    for (const value of config.catalog.keywords.hlsl.interpolation) this.keywordSet.add(value.toLowerCase());
    for (const value of config.catalog.keywords.hlsl.attributes) this.keywordSet.add(value.toLowerCase());
    for (const value of config.catalog.keywords.shaderlab.commands) this.keywordSet.add(value.toLowerCase());
    for (const value of config.catalog.keywords.shaderlab.propertyAttributes) this.keywordSet.add(value.toLowerCase());
    for (const value of config.catalog.keywords.pragmaDirectives) this.keywordSet.add(value.toLowerCase());
    for (const value of config.catalog.keywords.semantics) this.keywordSet.add(value.toLowerCase());
    this.keywordSet.add("true");
    this.keywordSet.add("false");
    for (const value of config.catalog.keywords.hlsl.types) this.typeKeywordSet.add(value.toLowerCase());

    for (const typeRef of config.types || []) {
      this.typeRefById.set(typeRef.typeRefId, typeRef);
      const lowered = String(typeRef.name || "").trim().toLowerCase();
      if (!lowered) continue;
      const ids = this.typeRefIdsByName.get(lowered) || [];
      if (!ids.includes(typeRef.typeRefId)) ids.push(typeRef.typeRefId);
      this.typeRefIdsByName.set(lowered, ids);
    }

    for (const binding of config.bindings || []) {
      const byName = this.bindingsByName.get(binding.name) || [];
      byName.push(binding);
      this.bindingsByName.set(binding.name, byName);

      const byScope = this.bindingsByScopeId.get(binding.scopeId) || [];
      byScope.push(binding);
      this.bindingsByScopeId.set(binding.scopeId, byScope);

      const byFile = this.bindingsByFileId.get(binding.fileId) || [];
      byFile.push(binding);
      this.bindingsByFileId.set(binding.fileId, byFile);
    }

    this.rebuildIncludeGraphMaps(config.includeGraph || []);
  }

  hasConfig(): boolean {
    return this.config !== null;
  }

  getProjectRevision(): number {
    return this.projectRevision;
  }

  getOpenDocumentContentRevision(): number {
    return this.openDocumentContentRevision;
  }

  getIncludeGraphRevision(): number {
    return this.includeGraphRevision;
  }

  getProjectSnapshotId(): string | null {
    return this.projectSnapshotId;
  }

  getExternalMacros(): string[] {
    return [...this.externalMacros];
  }

  setExternalMacros(values: Iterable<string>): boolean {
    const normalized = normalizeMacroTokenList(values);
    const current = normalizeMacroTokenList(this.externalMacros);
    if (normalized.length === current.length && normalized.every((value, index) => value === current[index])) {
      return false;
    }
    this.externalMacros = new Set<string>(normalized);
    this.projectRevision += 1;
    return true;
  }

  getConfig(): ProjectIndexConfig {
    if (!this.config) {
      throw new Error("project is not configured");
    }
    return this.config;
  }

  setIncludeGraph(includeGraph: ProjectIndexConfig["includeGraph"]): void {
    if (!this.config) return;
    this.config = {
      ...this.config,
      includeGraph: [...(includeGraph || [])],
    };
    this.projectRevision += 1;
    this.includeGraphRevision += 1;
    this.rebuildIncludeGraphMaps(this.config.includeGraph);
  }

  setDocument(index: DocumentIndex): void {
    const previous = this.documents.get(index.fileId);
    this.documents.set(index.fileId, index);
    if (
      !previous
      || previous.ast.sourceHash !== index.ast.sourceHash
      || previous.language !== index.language
    ) {
      this.openDocumentContentRevision += 1;
    }
    this.appliedAnalysisOverlayByFileId.delete(index.fileId);
  }

  getDocument(fileId: string): DocumentIndex | null {
    return this.documents.get(fileId) || null;
  }

  deleteDocument(fileId: string): void {
    if (this.documents.delete(fileId)) {
      this.openDocumentContentRevision += 1;
    }
    this.appliedAnalysisOverlayByFileId.delete(fileId);
  }

  setAppliedAnalysisOverlay(fileId: string, overlay: ViewerV2AnalysisContextOverlay | null | undefined): void {
    this.appliedAnalysisOverlayByFileId.set(String(fileId || "").trim(), overlay || null);
  }

  getAppliedAnalysisOverlay(fileId: string): ViewerV2AnalysisContextOverlay | null {
    return this.appliedAnalysisOverlayByFileId.get(String(fileId || "").trim()) || null;
  }

  clearAppliedAnalysisOverlay(fileId: string): void {
    this.appliedAnalysisOverlayByFileId.delete(String(fileId || "").trim());
  }

  getOpenDocuments(): DocumentIndex[] {
    return [...this.documents.values()];
  }

  getDomainSymbols(domain: ViewerV2DomainKind): ViewerV2Symbol[] {
    return this.domainRuntime[domain].symbols;
  }

  getDomainReferences(domain: ViewerV2DomainKind): ViewerV2Reference[] {
    return this.domainRuntime[domain].references;
  }

  getDomainSymbolsByName(domain: ViewerV2DomainKind, name: string): ViewerV2Symbol[] {
    return this.domainRuntime[domain].symbolsByName.get(name) || [];
  }

  getDomainSymbolsByFileId(domain: ViewerV2DomainKind, fileId: string): ViewerV2Symbol[] {
    return this.domainRuntime[domain].symbolsByFileId.get(fileId) || [];
  }

  getDomainSymbolsByPrefix(
    domain: ViewerV2DomainKind,
    prefix: string,
    limit = 400,
    options?: PrefixQueryOptions,
  ): ViewerV2Symbol[] {
    const normalized = String(prefix || "").trim().toLowerCase();
    if (!normalized) {
      return options?.allowEmptyPrefix
        ? this.domainRuntime[domain].symbols.slice(0, Math.max(1, limit))
        : [];
    }
    const out: ViewerV2Symbol[] = [];
    for (const [name, symbols] of this.domainRuntime[domain].symbolsByName) {
      if (!name.toLowerCase().startsWith(normalized)) continue;
      out.push(...symbols);
      if (out.length >= limit) break;
    }
    return out.slice(0, Math.max(1, limit));
  }

  getDomainReferencesBySymbolId(domain: ViewerV2DomainKind, symbolId: string): ViewerV2Reference[] {
    return this.domainRuntime[domain].referencesBySymbolId.get(symbolId) || [];
  }

  getProjectSymbolsByName(name: string): ViewerV2Symbol[] {
    return this.symbolsByName.get(name) || [];
  }

  getProjectSymbolsByFileId(fileId: string): ViewerV2Symbol[] {
    return this.symbolsByFileId.get(fileId) || [];
  }

  getProjectSymbolsByPrefix(prefix: string, limit = 400, options?: PrefixQueryOptions): ViewerV2Symbol[] {
    const normalized = String(prefix || "").trim().toLowerCase();
    if (!normalized) {
      return options?.allowEmptyPrefix ? [...this.symbolsById.values()].slice(0, Math.max(1, limit)) : [];
    }
    const out: ViewerV2Symbol[] = [];
    for (const [name, symbols] of this.symbolsByName) {
      if (!name.toLowerCase().startsWith(normalized)) continue;
      out.push(...symbols);
      if (out.length >= limit) break;
    }
    return out.slice(0, Math.max(1, limit));
  }

  getProjectSymbolById(symbolId: string): ViewerV2Symbol | null {
    return this.symbolsById.get(symbolId) || null;
  }

  getProjectReferencesBySymbolId(symbolId: string): ViewerV2Reference[] {
    return this.referencesBySymbolId.get(symbolId) || [];
  }

  getStructSymbolsByName(name: string): ViewerV2Symbol[] {
    return this.structSymbolsByName.get(name) || [];
  }

  getFieldsByContainerSymbolId(containerSymbolId: string): ViewerV2Symbol[] {
    return this.fieldsByContainerSymbolId.get(containerSymbolId) || [];
  }

  getTypeRefById(typeRefId: string): ViewerV2TypeRef | null {
    return this.typeRefById.get(typeRefId) || null;
  }

  getTypeRefIdsByName(typeName: string): string[] {
    return this.typeRefIdsByName.get(String(typeName || "").trim().toLowerCase()) || [];
  }

  getProjectBindingsByName(name: string): ViewerV2Binding[] {
    return this.bindingsByName.get(name) || [];
  }

  getProjectBindingsByScopeId(scopeId: string): ViewerV2Binding[] {
    return this.bindingsByScopeId.get(scopeId) || [];
  }

  getProjectBindingsByFileId(fileId: string): ViewerV2Binding[] {
    return this.bindingsByFileId.get(fileId) || [];
  }

  getLexicalSet(): ReadonlySet<string> {
    return this.lexicalSet;
  }

  getKeywordSet(): ReadonlySet<string> {
    return this.keywordSet;
  }

  getIntrinsicSet(): ReadonlySet<string> {
    return this.intrinsicSet;
  }

  getTypeKeywordSet(): ReadonlySet<string> {
    return this.typeKeywordSet;
  }

  getIncludeTargets(fileId: string): Set<string> {
    return new Set(this.includeTargetsBySource.get(fileId) || []);
  }

  getIncludeTargetsTransitive(fileId: string): Set<string> {
    const cached = this.includeTargetsTransitiveCache.get(fileId);
    if (cached) return new Set(cached);

    const out = new Set<string>();
    const queue = [...(this.includeTargetsBySource.get(fileId) || [])];
    while (queue.length > 0) {
      const next = queue.shift() || "";
      if (!next || out.has(next)) continue;
      out.add(next);
      const children = this.includeTargetsBySource.get(next);
      if (!children) continue;
      for (const child of children) queue.push(child);
    }
    this.includeTargetsTransitiveCache.set(fileId, new Set(out));
    return out;
  }

  getOpenDependentFileIds(fileId: string): string[] {
    const open = new Set(this.documents.keys());
    const out = new Set<string>();
    // BFS over reverse include graph keeps fan-out bounded and deterministic.
    const queue = [...(this.includeDependentsByTarget.get(fileId) || [])];
    while (queue.length > 0) {
      const next = queue.shift() || "";
      if (!next || out.has(next)) continue;
      out.add(next);
      const dependents = this.includeDependentsByTarget.get(next);
      if (!dependents) continue;
      for (const dep of dependents) queue.push(dep);
    }
    return [...out].filter((id) => open.has(id));
  }

  private rebuildIncludeGraphMaps(includeGraph: ProjectIndexConfig["includeGraph"]): void {
    this.includeTargetsBySource.clear();
    this.includeDependentsByTarget.clear();
    this.includeTargetsTransitiveCache.clear();
    for (const edge of includeGraph || []) {
      const source = edge.sourceFileId || edge.fileId || "";
      const target = edge.target || "";
      if (!source || !target) continue;
      const targets = this.includeTargetsBySource.get(source) || new Set<string>();
      targets.add(target);
      this.includeTargetsBySource.set(source, targets);

      const dependents = this.includeDependentsByTarget.get(target) || new Set<string>();
      dependents.add(source);
      this.includeDependentsByTarget.set(target, dependents);
    }
  }
}

export { ProjectStore as IndexStore };
