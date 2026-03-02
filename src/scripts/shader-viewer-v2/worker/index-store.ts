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

  configure(config: ProjectIndexConfig): void {
    this.config = config;
    this.symbolsByName.clear();
    this.symbolsById.clear();
    this.referencesBySymbolId.clear();

    for (const symbol of config.symbols) {
      const list = this.symbolsByName.get(symbol.name) || [];
      list.push(symbol);
      this.symbolsByName.set(symbol.name, list);
      this.symbolsById.set(symbol.symbolId, symbol);
    }

    for (const ref of config.references) {
      const list = this.referencesBySymbolId.get(ref.symbolId) || [];
      list.push(ref);
      this.referencesBySymbolId.set(ref.symbolId, list);
    }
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

  getProjectSymbolById(symbolId: string): ViewerV2Symbol | null {
    return this.symbolsById.get(symbolId) || null;
  }

  getProjectReferencesBySymbolId(symbolId: string): ViewerV2Reference[] {
    return this.referencesBySymbolId.get(symbolId) || [];
  }

  getOpenDocuments(): DocumentIndex[] {
    return [...this.documents.values()];
  }
}

