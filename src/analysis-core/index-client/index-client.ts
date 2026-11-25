// Lazy client over the Index v5 files (manifest, units, xref chunks).
// Answers definition / references / hover / semantic tokens / inactive
// ranges for package files without any runtime analysis. Pure TS: the
// caller supplies `fetchJson` (fetch() in the browser, fs in Node).

import { declaringFileOf, unitKey, xrefChunkOf, xrefChunkPath } from "./chunk";
import type { KeywordCatalogRow } from "../profile/keyword-selection";
import { encodeSemanticTokens, semanticTokensFromIndexUnit, symbolKindFromId, type IndexUnit } from "../services/semantic-tokens";

export type Position1 = { line: number; col: number }; // 1-based
export type IndexLocation = { fileId: string; line: number; col: number; length: number };

type SymbolRow = [string, string, string, number, number, number, string | null, string | null, string | null];
type OccurrenceRow = [number, number, number, number, number];
type UnitFile = IndexUnit & {
  fileId: string;
  context: Record<string, unknown>;
  symbols: SymbolRow[];
  occurrences: OccurrenceRow[];
  macroOccurrences: OccurrenceRow[];
  inactive: Array<[number, number]>;
  structure?: Array<[string, string, string, number, number, number]>; // .shader: SubShader/Pass entries
};
type Manifest = {
  files: Array<{ fileId: string; key: string; lineCount: number; language?: string }>;
  xrefChunks: number;
  // static include graph: [fromFileIndex, line, targetFileId, literal, col, withPragmas (0|1)]
  includeGraph?: Array<[number, number, string, string, number, number]>;
};

const ROLE_NAMES = ["decl", "read", "write", "call", "type", "use", "condition"];

export class IndexClient {
  private readonly fetchJson: (relPath: string) => Promise<unknown>;
  private manifestPromise: Promise<Manifest> | null = null;
  private searchPromise: Promise<Array<[string, string, number, number, number, string]>> | null = null;
  private keywordsPromise: Promise<KeywordCatalogRow[]> | null = null;
  private readonly units = new Map<string, Promise<UnitFile | null>>();
  private readonly chunks = new Map<number, Promise<Record<string, Array<[number, number, number, number]>>>>();

  constructor(fetchJson: (relPath: string) => Promise<unknown>) {
    this.fetchJson = fetchJson;
  }

  // Declared keywords: [name, directives, shaderCount, exclusive keywords].
  keywordRows(): Promise<KeywordCatalogRow[]> {
    this.keywordsPromise ??= (this.fetchJson("keywords.json") as Promise<{ keywords?: KeywordCatalogRow[] }>).then((j) => j.keywords ?? []);
    return this.keywordsPromise;
  }

  // Symbol search rows: [name, kind, fileIndex (manifest order), line, col, detail].
  searchRows(): Promise<Array<[string, string, number, number, number, string]>> {
    this.searchPromise ??= (this.fetchJson("search.json") as Promise<{ rows: Array<[string, string, number, number, number, string]> }>).then((j) => j.rows ?? []);
    return this.searchPromise;
  }

  manifest(): Promise<Manifest> {
    this.manifestPromise ??= this.fetchJson("manifest.json") as Promise<Manifest>;
    return this.manifestPromise;
  }

  unit(fileId: string): Promise<UnitFile | null> {
    if (!this.units.has(fileId)) {
      this.units.set(fileId, (this.fetchJson(`units/${unitKey(fileId)}.json`) as Promise<UnitFile>).catch(() => null));
    }
    return this.units.get(fileId)!;
  }

  private chunk(n: number) {
    if (!this.chunks.has(n)) this.chunks.set(n, this.fetchJson(xrefChunkPath(n)) as Promise<Record<string, Array<[number, number, number, number]>>>);
    return this.chunks.get(n)!;
  }

  // Occurrence covering a 1-based position (identifiers and macro names).
  async symbolIdAt(fileId: string, pos: Position1): Promise<string | null> {
    const unit = await this.unit(fileId);
    if (!unit) return null;
    const hit = (rows: OccurrenceRow[]) => rows.find(([line, col, len]) => line === pos.line && pos.col >= col && pos.col < col + len);
    const row = hit(unit.occurrences) ?? hit(unit.macroOccurrences);
    return row ? unit.refs[row[3]] : null;
  }

  async symbol(symbolId: string): Promise<{ row: SymbolRow; fileId: string } | null> {
    const fileId = declaringFileOf(symbolId);
    const unit = await this.unit(fileId);
    const row = unit?.symbols.find((s) => s[0] === symbolId);
    return row ? { row, fileId } : null;
  }

  async definition(fileId: string, pos: Position1): Promise<IndexLocation[]> {
    const id = await this.symbolIdAt(fileId, pos);
    if (!id) {
      const target = await this.includeTargetAt(fileId, pos);
      return target ? [{ fileId: target, line: 1, col: 1, length: 1 }] : [];
    }
    const s = await this.symbol(id);
    return s ? [{ fileId: s.fileId, line: s.row[3], col: s.row[4], length: s.row[5] }] : [];
  }

  /** Target file of the `#include` literal (quotes included) at a 1-based position. */
  async includeTargetAt(fileId: string, pos: Position1): Promise<string | null> {
    const manifest = await this.manifest();
    const fileIndex = manifest.files.findIndex((f) => f.fileId === fileId);
    if (fileIndex < 0) return null;
    const edge = (manifest.includeGraph ?? []).find(([from, line, , literal, col]) =>
      from === fileIndex && line === pos.line && pos.col >= col - 1 && pos.col <= col + literal.length);
    return edge ? edge[2] : null;
  }

  async references(fileId: string, pos: Position1): Promise<Array<IndexLocation & { role: string }>> {
    const id = await this.symbolIdAt(fileId, pos);
    if (!id) return [];
    const [manifest, chunk] = await Promise.all([this.manifest(), this.chunk(xrefChunkOf(id))]);
    const name = id.replace(/^.*[#/:]([A-Za-z_][A-Za-z0-9_]*)(?:\(.*\))?(?:@\d+)?(?:~\d+)?$/, "$1");
    return (chunk[id] ?? []).map(([fileIndex, line, col, role]) => ({
      fileId: manifest.files[fileIndex].fileId,
      line,
      col,
      length: name.length,
      role: ROLE_NAMES[role] ?? "read",
    }));
  }

  async hover(fileId: string, pos: Position1): Promise<{ title: string; kind: string; location: IndexLocation } | null> {
    const id = await this.symbolIdAt(fileId, pos);
    if (!id) return null;
    const s = await this.symbol(id);
    const kind = symbolKindFromId(id) ?? "symbol";
    if (!s) return null;
    const [, , name, line, col, length, type, sig] = s.row;
    const title = kind === "function"
      ? `${type} ${name}${sig ?? "()"}`
      : kind === "macro"
        ? `#define ${name}${sig ?? ""}`
        : kind === "struct"
          ? `struct ${name}`
          : `${type ?? ""} ${name}`.trim();
    return { title, kind, location: { fileId: s.fileId, line, col, length } };
  }

  async semanticTokens(fileId: string): Promise<number[]> {
    const unit = await this.unit(fileId);
    return unit ? encodeSemanticTokens(semanticTokensFromIndexUnit(unit)) : [];
  }

  async inactiveRanges(fileId: string): Promise<Array<[number, number]>> {
    return (await this.unit(fileId))?.inactive ?? [];
  }
}
