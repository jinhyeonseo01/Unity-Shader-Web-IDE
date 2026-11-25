// Lazy client over the Index v5 files (manifest, units, xref chunks).
// Answers definition / references / hover / semantic tokens / inactive
// ranges for package files without any runtime analysis. Pure TS: the
// caller supplies `fetchJson` (fetch() in the browser, fs in Node).

import { declaringFileOf, unitKey, xrefChunkOf, xrefChunkPath } from "./chunk";
import type { KeywordCatalogRow } from "../profile/keyword-selection";
import { encodeSemanticTokens, semanticTokensFromIndexUnit, symbolKindFromId, type IndexUnit } from "../services/semantic-tokens";

export type Position1 = { line: number; col: number }; // 1-based
export type IndexLocation = { fileId: string; line: number; col: number; length: number };

// Rows found in only some profiles end with a mask (see build-index.mjs):
// "-1,7" = every profile but these bits, "+3" = only these bits.
type SymbolRow = [string, string, string, number, number, number, string | null, string | null, string | null, string?];
type OccurrenceRow = [number, number, number, number, number, string?];
type XrefEntry = [number, number, number, number, string?];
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
  // bit 0 = no keywords, bit k = keyword k alone
  profiles?: Array<{ bit: number; id: string; keywords: string[] }>;
  xrefChunks: number;
  // static include graph: [fromFileIndex, line, targetFileId, literal, col, withPragmas (0|1)]
  includeGraph?: Array<[number, number, string, string, number, number]>;
};

const ROLE_NAMES = ["decl", "read", "write", "call", "type", "use", "condition"];

/**
 * Profile selection: the bits of the selected keywords ([] = bit 0, no
 * keywords). The index holds single-keyword profiles only, so a selection of
 * several keywords is approximated by treating their effects as independent:
 * a row is in it unless a selected keyword removes it ("-" mask), and a row
 * found only with some keywords ("+" mask) is in it when one of them is
 * selected. For one keyword this is exact.
 */
export type ProfileSelection = readonly number[];

export function rowInProfile(mask: string | undefined, selection: ProfileSelection): boolean {
  if (!mask) return true;
  const bits = mask.slice(1).split(",").map(Number);
  const hit = selection.some((b) => bits.includes(b));
  return mask[0] === "-" ? !hit : hit;
}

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

  /** The file's unit with only the rows of a profile selection (default: no keywords). */
  unit(fileId: string, selection: ProfileSelection = []): Promise<UnitFile | null> {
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
  async symbolIdAt(fileId: string, pos: Position1, selection: ProfileSelection = []): Promise<string | null> {
    const unit = await this.unit(fileId, selection);
    if (!unit) return null;
    const hit = (rows: OccurrenceRow[]) => rows.find(([line, col, len]) => line === pos.line && pos.col >= col && pos.col < col + len);
    const row = hit(unit.occurrences) ?? hit(unit.macroOccurrences);
    return row ? unit.refs[row[3]] : null;
  }

  async symbol(symbolId: string, selection: ProfileSelection = []): Promise<{ row: SymbolRow; fileId: string } | null> {
    const fileId = declaringFileOf(symbolId);
    const unit = await this.unit(fileId, selection);
    const row = unit?.symbols.find((s) => s[0] === symbolId);
    return row ? { row, fileId } : null;
  }

  async definition(fileId: string, pos: Position1, selection: ProfileSelection = []): Promise<IndexLocation[]> {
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

  async references(fileId: string, pos: Position1, selection: ProfileSelection = []): Promise<Array<IndexLocation & { role: string }>> {
    const id = await this.symbolIdAt(fileId, pos, selection);
    if (!id) return [];
    const [manifest, chunk] = await Promise.all([this.manifest(), this.chunk(xrefChunkOf(id))]);
    const name = id.replace(/^.*[#/:]([A-Za-z_][A-Za-z0-9_]*)(?:\(.*\))?(?:@\d+)?(?:~\d+)?$/, "$1");
    return (chunk[id] ?? []).filter((e) => rowInProfile(e[4], selection)).map(([fileIndex, line, col, role]) => ({
      fileId: manifest.files[fileIndex].fileId,
      line,
      col,
      length: name.length,
      role: ROLE_NAMES[role] ?? "read",
    }));
  }

  async hover(fileId: string, pos: Position1, selection: ProfileSelection = []): Promise<{ title: string; kind: string; location: IndexLocation } | null> {
    const id = await this.symbolIdAt(fileId, pos, selection);
    if (!id) return null;
    const s = await this.symbol(id, selection);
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
