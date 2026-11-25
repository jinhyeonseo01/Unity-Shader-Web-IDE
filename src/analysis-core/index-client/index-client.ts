// Lazy client over the Index v5 files (manifest, units, xref chunks).
// Answers definition / references / hover for package files, and serves the
// unit rows their default-profile file view is built from (file-view.ts),
// without any runtime analysis. Pure TS: the
// caller supplies `fetchJson` (fetch() in the browser, fs in Node).

import { declaringFileOf, rowInProfile, unitKey, xrefChunkOf, xrefChunkPath } from "./chunk";
import type { KeywordCatalogRow } from "../profile/keyword-selection";
import { symbolKindFromId } from "../services/semantic-tokens";
import type { IndexUnitRows } from "../services/file-view";

export type Position1 = { line: number; col: number }; // 1-based
export type IndexLocation = { fileId: string; line: number; col: number; length: number };

// Rows found in only some profiles end with a mask (`encodeProfileMask`).
type SymbolRow = [string, string, string, number, number, number, string | null, string | null, string | null, string?];
type OccurrenceRow = [number, number, number, number, number, string?];
type XrefEntry = [number, number, number, number, string?];
type UnitFile = IndexUnitRows & {
  fileId: string;
  context: Record<string, unknown>;
  symbols: SymbolRow[];
  occurrences: OccurrenceRow[];
  macroOccurrences: OccurrenceRow[];
  inactive: Array<[number, number]>;
  inactiveSpans?: Array<[number, number, number, number, string]>; // dropped macro arguments, default profile
  structure?: Array<[string, string, string, number, number, number]>; // .shader: SubShader/Pass entries
};
type Manifest = {
  files: Array<{ fileId: string; key: string; lineCount: number; language?: string }>;
  // bit 0 = no keywords, bit k = keyword k alone
  profiles?: Array<{ bit: number; id: string; keywords: string[] }>;
  xrefChunks: number;
  // static include graph: [fromFileIndex, line, targetFileId, literal, col, withPragmas (0|1)]
  includeGraph?: Array<[number, number, string, string, number, number]>;
};

const ROLE_NAMES = ["decl", "read", "write", "call", "type", "use", "condition", "off"];
const ROLE_OFF = ROLE_NAMES.indexOf("off");

/** Profile bits of the selected keywords ([] = bit 0, no keywords); see `rowInProfile`. */
export type ProfileSelection = readonly number[];
/** A profile selection, or "all": the rows of every profile (code inactive in one profile, active in another). */
export type RowSelection = ProfileSelection | "all";

const inSelection = (mask: string | undefined, selection: RowSelection) => selection === "all" || rowInProfile(mask, selection);

export { rowInProfile };

export class IndexClient {
  private readonly fetchJson: (relPath: string) => Promise<unknown>;
  private manifestPromise: Promise<Manifest> | null = null;
  private searchPromise: Promise<Array<[string, string, number, number, number, string]>> | null = null;
  private keywordsPromise: Promise<KeywordCatalogRow[]> | null = null;
  private readonly units = new Map<string, Promise<UnitFile | null>>();
  private readonly views = new Map<string, Promise<UnitFile | null>>();
  private readonly chunks = new Map<number, Promise<Record<string, XrefEntry[]>>>();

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

  /** Profile bits of the keywords that have a profile in the index. */
  async profileSelection(keywords: readonly string[]): Promise<ProfileSelection> {
    if (keywords.length === 0) return [];
    const bitOf = new Map((await this.manifest()).profiles?.map((p) => [p.id, p.bit]) ?? []);
    return [...new Set(keywords.flatMap((k) => (bitOf.has(k) ? [bitOf.get(k)!] : [])))].sort((a, b) => a - b);
  }

  private rawUnit(fileId: string): Promise<UnitFile | null> {
    if (!this.units.has(fileId)) {
      this.units.set(fileId, (this.fetchJson(`units/${unitKey(fileId)}.json`) as Promise<UnitFile>).catch(() => null));
    }
    return this.units.get(fileId)!;
  }

  /** The file's unit with only the rows of a profile selection (default: no keywords; "all": every row). */
  unit(fileId: string, selection: RowSelection = []): Promise<UnitFile | null> {
    if (selection === "all") return this.rawUnit(fileId);
    const key = `${fileId}|${selection.join(",")}`;
    if (!this.views.has(key)) {
      this.views.set(key, this.rawUnit(fileId).then((unit) => unit && {
        ...unit,
        symbols: unit.symbols.filter((r) => rowInProfile(r[9], selection)),
        occurrences: unit.occurrences.filter((r) => rowInProfile(r[5], selection)),
        macroOccurrences: unit.macroOccurrences.filter((r) => rowInProfile(r[5], selection)),
      }));
    }
    return this.views.get(key)!;
  }

  private chunk(n: number) {
    if (!this.chunks.has(n)) this.chunks.set(n, this.fetchJson(xrefChunkPath(n)) as Promise<Record<string, XrefEntry[]>>);
    return this.chunks.get(n)!;
  }

  // Occurrence covering a 1-based position (identifiers and macro names).
  private async occurrenceAt(fileId: string, pos: Position1, selection: RowSelection): Promise<{ id: string; role: number } | null> {
    const unit = await this.unit(fileId, selection);
    if (!unit) return null;
    const hit = (rows: OccurrenceRow[]) => rows.find(([line, col, len]) => line === pos.line && pos.col >= col && pos.col < col + len);
    const row = hit(unit.occurrences) ?? hit(unit.macroOccurrences);
    return row ? { id: unit.refs[row[3]], role: row[4] } : null;
  }

  async symbolIdAt(fileId: string, pos: Position1, selection: RowSelection = []): Promise<string | null> {
    return (await this.occurrenceAt(fileId, pos, selection))?.id ?? null;
  }

  async symbol(symbolId: string, selection: RowSelection = []): Promise<{ row: SymbolRow; fileId: string } | null> {
    const fileId = declaringFileOf(symbolId);
    const unit = await this.unit(fileId, selection);
    const row = unit?.symbols.find((s) => s[0] === symbolId);
    return row ? { row, fileId } : null;
  }

  async definition(fileId: string, pos: Position1, selection: RowSelection = []): Promise<IndexLocation[]> {
    const id = await this.symbolIdAt(fileId, pos, selection);
    if (!id) {
      const target = await this.includeTargetAt(fileId, pos);
      return target ? [{ fileId: target, line: 1, col: 1, length: 1 }] : [];
    }
    const s = await this.symbol(id, selection);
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

  async references(fileId: string, pos: Position1, selection: RowSelection = []): Promise<Array<IndexLocation & { role: string }>> {
    const id = await this.symbolIdAt(fileId, pos, selection);
    if (!id) return [];
    const [manifest, chunk] = await Promise.all([this.manifest(), this.chunk(xrefChunkOf(id))]);
    const name = id.replace(/^.*[#/:]([A-Za-z_][A-Za-z0-9_]*)(?:\(.*\))?(?:@\d+)?(?:~\d+)?$/, "$1");
    return (chunk[id] ?? []).filter((e) => inSelection(e[4], selection)).map(([fileIndex, line, col, role]) => ({
      fileId: manifest.files[fileIndex].fileId,
      line,
      col,
      length: name.length,
      role: ROLE_NAMES[role] ?? "read",
    }));
  }

  /** `off`: a macro name the profile does not define (role `off`, plan §3.12.3). */
  async hover(fileId: string, pos: Position1, selection: RowSelection = []): Promise<{ title: string; kind: string; location: IndexLocation; off?: boolean } | null> {
    const hit = await this.occurrenceAt(fileId, pos, selection);
    if (!hit) return null;
    const s = await this.symbol(hit.id, selection);
    let kind = symbolKindFromId(hit.id) ?? "symbol";
    if (!s) return null;
    const [, , name, line, col, length, type, sig] = s.row;
    const title = kind === "function"
      ? `${type} ${name}${sig ?? "()"}`
      : kind === "macro"
        ? `#define ${name}${sig ?? ""}`
        : kind === "keyword"
          ? `#pragma ${type} ${name}`
          : kind === "struct"
            ? `struct ${name}`
            : `${type ?? ""} ${name}`.trim();
    if (kind === "keyword") kind = "macro"; // a shader keyword is a macro when enabled
    return { title, kind, location: { fileId: s.fileId, line, col, length }, ...(hit.role === ROLE_OFF ? { off: true } : {}) };
  }
}
