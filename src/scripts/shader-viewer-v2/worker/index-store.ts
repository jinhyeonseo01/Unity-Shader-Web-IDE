import type {
  ViewerV2Reference,
  ViewerV2Symbol,
} from "../types";
import type { ProjectIndexConfig, DocumentIndex } from "./types";

export class IndexStore {
  private config: ProjectIndexConfig | null = null;

  private readonly documents = new Map<string, DocumentIndex>();

  private readonly symbolsByName = new Map<string, ViewerV2Symbol[]>();

  private readonly symbolsById = new Map<string, ViewerV2Symbol>();

  private readonly referencesBySymbolId = new Map<string, ViewerV2Reference[]>();

  private readonly structSymbolsByName = new Map<string, ViewerV2Symbol[]>();

  private readonly fieldsByContainerSymbolId = new Map<string, ViewerV2Symbol[]>();

  private readonly includeTargetsBySource = new Map<string, Set<string>>();

  // Reverse include edges are used to invalidate diagnostics/completion when
  // an included document changes.
  private readonly includeDependentsByTarget = new Map<string, Set<string>>();

  configure(config: ProjectIndexConfig): void {
    this.config = config;
    this.symbolsByName.clear();
    this.symbolsById.clear();
    this.referencesBySymbolId.clear();
    this.structSymbolsByName.clear();
    this.fieldsByContainerSymbolId.clear();
    this.includeTargetsBySource.clear();
    this.includeDependentsByTarget.clear();

    for (const symbol of config.symbols) {
      const list = this.symbolsByName.get(symbol.name) || [];
      list.push(symbol);
      this.symbolsByName.set(symbol.name, list);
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
    }

    for (const ref of config.references) {
      const list = this.referencesBySymbolId.get(ref.symbolId) || [];
      list.push(ref);
      this.referencesBySymbolId.set(ref.symbolId, list);
    }

    for (const edge of config.includeGraph) {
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

  hasConfig(): boolean {
    return this.config !== null;
  }

  getConfig(): ProjectIndexConfig {
    if (!this.config) {
      throw new Error("project is not configured");
    }
    return this.config;
  }

  setDocument(index: DocumentIndex): void {
    this.documents.set(index.fileId, index);
  }

  getDocument(fileId: string): DocumentIndex | null {
    return this.documents.get(fileId) || null;
  }

  deleteDocument(fileId: string): void {
    this.documents.delete(fileId);
  }

  getProjectSymbolsByName(name: string): ViewerV2Symbol[] {
    return this.symbolsByName.get(name) || [];
  }

  getStructSymbolsByName(name: string): ViewerV2Symbol[] {
    return this.structSymbolsByName.get(name) || [];
  }

  getFieldsByContainerSymbolId(containerSymbolId: string): ViewerV2Symbol[] {
    return this.fieldsByContainerSymbolId.get(containerSymbolId) || [];
  }

  getProjectSymbolsByPrefix(prefix: string, limit = 400): ViewerV2Symbol[] {
    const normalized = String(prefix || "").trim().toLowerCase();
    if (!normalized) return [];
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

  getIncludeTargets(fileId: string): Set<string> {
    return new Set(this.includeTargetsBySource.get(fileId) || []);
  }

  getIncludeTargetsTransitive(fileId: string): Set<string> {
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

  getOpenDocuments(): DocumentIndex[] {
    return [...this.documents.values()];
  }
}
