// File view (plan §3.11, D15-D17): the whole-file results of one analysis
// profile, built once and applied at once: semantic tokens and inactive
// ranges. Both sources build it with the same projection, so a file looks
// the same whether its view comes from the Index v5 unit (default profile)
// or from a runtime analysis (any profile, workspace files).

import type { UnitServices } from "./services";
import { SEMANTIC_TOKEN_MODIFIERS, SEMANTIC_TOKEN_TYPES, tokenTypeFor, type SemanticToken } from "./semantic-tokens";

/** The one semantic token legend; the editor registers it as is. */
export const SEMANTIC_LEGEND = { tokenTypes: SEMANTIC_TOKEN_TYPES, tokenModifiers: SEMANTIC_TOKEN_MODIFIERS } as const;

/** Occurrence role codes, as stored in Index v5 unit rows. */
export const ROLE_CODE = { decl: 0, read: 1, write: 2, call: 3, type: 4, use: 5, condition: 6 } as const;
export type RoleName = keyof typeof ROLE_CODE;

const DECLARATION = 1 << SEMANTIC_TOKEN_MODIFIERS.indexOf("declaration");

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
