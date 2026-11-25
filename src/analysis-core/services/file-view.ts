// File view (plan §3.11, D15-D17): the whole-file results of one analysis
// profile, built once and applied at once: semantic tokens and inactive
// ranges. Both sources build it with the same projection, so a file looks
// the same whether its view comes from the Index v5 unit (default profile)
// or from a runtime analysis (any profile, workspace files).

import type { UnitServices } from "./services";
import { SEMANTIC_TOKEN_MODIFIERS, SEMANTIC_TOKEN_TYPES, tokenTypeFor, type SemanticToken, type SemanticTokenType } from "./semantic-tokens";

/** The one semantic token legend; the editor registers it as is. */
export const SEMANTIC_LEGEND = { tokenTypes: SEMANTIC_TOKEN_TYPES, tokenModifiers: SEMANTIC_TOKEN_MODIFIERS } as const;

/** Occurrence role codes, as stored in Index v5 unit rows. */
export const ROLE_CODE = { decl: 0, read: 1, write: 2, call: 3, type: 4, use: 5, condition: 6 } as const;
export type RoleName = keyof typeof ROLE_CODE;

const DECLARATION = 1 << SEMANTIC_TOKEN_MODIFIERS.indexOf("declaration");
const INACTIVE = 1 << SEMANTIC_TOKEN_MODIFIERS.indexOf("inactive");

export type InactiveRange = { startLine: number; endLine: number }; // 1-based, inclusive

export type FileView = {
  fileId: string;
  tokens: SemanticToken[]; // sorted by position, one per position
  inactive: InactiveRange[]; // sorted, unique
};

/** Token of an identifier resolved to `symbolId` (D12); null when its kind is not highlighted. */
export function projectOccurrence(symbolId: string, role: number): Pick<SemanticToken, "type" | "modifiers"> | null {
  const type = tokenTypeFor(symbolId);
  return type ? { type, modifiers: role === ROLE_CODE.decl ? DECLARATION : 0 } : null;
}

// [line, col, length, symbolId, role code]
type Row = [number, number, number, string, number];

function buildView(fileId: string, rows: Row[], inactive: InactiveRange[]): FileView {
  const tokens: SemanticToken[] = [];
  for (const [line, col, length, symbolId, role] of rows) {
    const projected = projectOccurrence(symbolId, role);
    if (projected) tokens.push({ line, col, length, ...projected });
  }
  // Stable sort: at one position the row that came first wins.
  tokens.sort((a, b) => a.line - b.line || a.col - b.col);
  const unique = tokens.filter((t, i) => i === 0 || t.line !== tokens[i - 1].line || t.col !== tokens[i - 1].col);
  const ranges = [...new Map(inactive.map((r) => [`${r.startLine}:${r.endLine}`, r])).values()]
    .sort((a, b) => a.startLine - b.startLine || a.endLine - b.endLine);
  return { fileId, tokens: unique, inactive: ranges };
}

/**
 * View of `fileId` from the units it was analyzed in (one per pass of a
 * .shader with its own passes, else one). Identifier occurrences come before
 * macro occurrences, and earlier units before later ones.
 */
export function fileViewFromUnits(units: readonly UnitServices[], fileId: string): FileView {
  const identifiers: Row[] = [];
  const macros: Row[] = [];
  const inactive: InactiveRange[] = [];
  for (const services of units) {
    const file = services.unit.result.files.get(fileId);
    if (!file) continue;
    const tokens = services.unit.result.tokens;
    for (const o of services.unit.bound.occurrences) {
      const t = tokens[o.token];
      if (t.fileId !== fileId) continue;
      const p = file.positionOf(t.start);
      identifiers.push([p.line, p.col, t.end - t.start, o.symbolId, ROLE_CODE[o.role]]);
    }
    for (const o of services.unit.macros.occurrences) {
      if (o.location.fileId !== fileId || !o.symbolId) continue;
      const p = file.positionOf(o.location.start);
      macros.push([p.line, p.col, o.location.end - o.location.start, o.symbolId, ROLE_CODE[o.role]]);
    }
    for (const r of services.unit.result.inactiveRanges.get(fileId) ?? []) inactive.push({ startLine: r.startLine, endLine: r.endLine });
  }
  return buildView(fileId, [...identifiers, ...macros], inactive);
}

/** Index v5 unit rows (already narrowed to one profile) of a file. */
export type IndexUnitRows = {
  refs: string[];
  occurrences: Array<[number, number, number, number, number, string?]>; // line, col, length, refIndex, role, profile mask
  macroOccurrences: Array<[number, number, number, number, number, string?]>;
  inactive?: Array<[number, number]>;
};

/** View of `fileId` from its Index v5 unit (default profile: the index stores that profile's inactive ranges). */
export function fileViewFromIndexUnit(fileId: string, unit: IndexUnitRows): FileView {
  const rows = (list: IndexUnitRows["occurrences"]): Row[] => list.map(([line, col, length, ref, role]) => [line, col, length, unit.refs[ref], role]);
  const inactive = (unit.inactive ?? []).map(([startLine, endLine]) => ({ startLine, endLine }));
  return buildView(fileId, [...rows(unit.occurrences), ...rows(unit.macroOccurrences)], inactive);
}

const byPosition = (a: SemanticToken, b: SemanticToken) => a.line - b.line || a.col - b.col;

// Source lines with comments and string literals blanked (columns kept).
function codeLines(text: string): string[] {
  let inBlock = false;
  return text.split(/\r?\n/).map((line) => {
    let out = "";
    for (let i = 0; i < line.length; i += 1) {
      if (inBlock) {
        if (line.startsWith("*/", i)) { inBlock = false; out += "  "; i += 1; } else out += " ";
      } else if (line.startsWith("/*", i)) { inBlock = true; out += "  "; i += 1; }
      else if (line.startsWith("//", i)) { out += " ".repeat(line.length - i); break; }
      else if (line[i] === '"') {
        const end = line.indexOf('"', i + 1);
        const stop = end < 0 ? line.length : end + 1;
        out += " ".repeat(stop - i);
        i = stop - 1;
      } else out += line[i];
    }
    return out;
  });
}

/**
 * Tokens of a view's inactive ranges (plan §3.11.5). The view's profile does
 * not parse that code, so its identifiers are colored with the `inactive`
 * modifier from, in order: (1) `otherProfiles`, the file's Index v5 rows of
 * every profile (the resolution of a profile where the code is active);
 * (2) `kindByName`, a name lookup (kind only, for code no profile resolves
 * and for workspace files). Never outside the inactive ranges, never where
 * the view already has a token. Preprocessor lines are skipped.
 */
export function inactiveRegionTokens(view: FileView, sources: {
  otherProfiles?: IndexUnitRows | null;
  text?: string | null;
  kindByName?: ReadonlyMap<string, SemanticTokenType>;
}): SemanticToken[] {
  if (view.inactive.length === 0) return [];
  const lines = new Set<number>();
  for (const r of view.inactive) for (let l = r.startLine; l <= r.endLine; l += 1) lines.add(l);
  const taken = new Set(view.tokens.map((t) => `${t.line}:${t.col}`));
  const out = new Map<string, SemanticToken>();
  const add = (t: SemanticToken) => {
    const key = `${t.line}:${t.col}`;
    if (!taken.has(key) && !out.has(key)) out.set(key, t);
  };
  const code = sources.text ? codeLines(sources.text) : null;
  const isDirective = (line: number) => !!code && /^\s*#/.test(code[line - 1] ?? "");
  const unit = sources.otherProfiles;
  if (unit) {
    for (const [line, col, length, ref, role] of [...unit.occurrences, ...unit.macroOccurrences]) {
      if (!lines.has(line) || isDirective(line)) continue;
      const projected = projectOccurrence(unit.refs[ref], role);
      if (projected) add({ line, col, length, type: projected.type, modifiers: projected.modifiers | INACTIVE });
    }
  }
  const kindByName = sources.kindByName;
  if (code && kindByName && kindByName.size > 0) {
    for (const line of [...lines].sort((a, b) => a - b)) {
      const text = code[line - 1];
      if (text === undefined || /^\s*#/.test(text)) continue;
      for (const m of text.matchAll(/[A-Za-z_][A-Za-z0-9_]*/g)) {
        const type = kindByName.get(m[0]);
        if (type) add({ line, col: (m.index ?? 0) + 1, length: m[0].length, type, modifiers: INACTIVE });
      }
    }
  }
  return [...out.values()].sort(byPosition);
}

/**
 * Names in `text` whose every token in `tokens` has one type: a file's own
 * resolved names, for the name lookup of its inactive ranges.
 */
export function kindsOfResolvedNames(tokens: readonly SemanticToken[], text: string): Map<string, SemanticTokenType> {
  const lines = text.split(/\r?\n/);
  const kinds = new Map<string, SemanticTokenType | null>();
  for (const t of tokens) {
    const name = (lines[t.line - 1] ?? "").slice(t.col - 1, t.col - 1 + t.length);
    if (!name) continue;
    const seen = kinds.get(name);
    if (seen === undefined) kinds.set(name, t.type);
    else if (seen !== t.type) kinds.set(name, null);
  }
  return new Map([...kinds].filter((e): e is [string, SemanticTokenType] => e[1] !== null));
}
