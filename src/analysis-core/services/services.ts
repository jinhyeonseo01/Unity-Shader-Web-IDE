// Position-based language services over one analyzed unit:
// definition, references, hover, and the inactive-branch notice.
// Positions are (fileId, offset) in original source text.

import type { Location, PreprocessResult } from "../preprocess/preprocessor";
import { symbolTitle } from "./symbol-title";
import type { TranslationUnitAst } from "../hlsl/ast";
import type { SourceFile } from "../text/source-file";
import { bindBodyNames, bindMacros, bindUnit, type BindResult, type BodyNameOccurrence, type BoundSymbol, type MacroSymbol } from "../bind/binder";
import type { MacroDeclarationTable } from "../profile/macro-declarations";
import { parseHlsl } from "../hlsl/parser";
import { typeToString, type Type } from "../types/type";
import { docCommentAbove } from "../text/doc-comment";

export type AnalyzedUnit = {
  result: PreprocessResult;
  ast: TranslationUnitAst;
  bound: BindResult;
  macros: ReturnType<typeof bindMacros>;
  bodyNames: BodyNameOccurrence[]; // names of replacement lists the unit never expands
};

// `bodySymbolId`: a name in a body the unit never expands (bindBodyNames).
type Entry = { start: number; end: number; token?: number; macroSymbolId?: string | null; off?: boolean; bodySymbolId?: string };

/** `doc`: the comment above the declaration. `overloads`: every overload's
 *  label when a function has more than one, `overloadIndex` the hovered one.
 *  `unexpanded`: a name in a macro body the unit never expands, linked by name. */
export type HoverInfo = {
  title: string;
  kind: string;
  type: string | null;
  location: Location | null;
  doc?: string;
  overloads?: string[];
  overloadIndex?: number;
  off?: boolean;
  unexpanded?: boolean;
};

/** A function as signature help and hover show it: `half3 MixFog(half3 fragColor, half fogFactor)`. */
export function functionLabel(s: BoundSymbol): string {
  return symbolTitle("function", s.name, typeToString(s.type), `(${s.params?.labels.join(", ") ?? ""})`);
}

export class UnitServices {
  readonly unit: AnalyzedUnit;
  private readonly byFile = new Map<string, Entry[]>();
  private readonly occurrenceByToken = new Map<number, string>();
  private readonly referencesBySymbol = new Map<string, number[]>();
  private readonly bodyNamesBySymbol = new Map<string, Location[]>();

  constructor(unit: AnalyzedUnit) {
    this.unit = unit;
    const tokens = unit.result.tokens;
    for (const o of unit.bound.occurrences) {
      if (!this.occurrenceByToken.has(o.token) || o.role !== "type") this.occurrenceByToken.set(o.token, o.symbolId);
      const list = this.referencesBySymbol.get(o.symbolId) ?? [];
      list.push(o.token);
      this.referencesBySymbol.set(o.symbolId, list);
    }
    const seen = new Set<string>();
    const add = (fileId: string, entry: Entry) => {
      const key = `${fileId}:${entry.start}`;
      if (seen.has(key)) return;
      seen.add(key);
      const list = this.byFile.get(fileId) ?? [];
      list.push(entry);
      this.byFile.set(fileId, list);
    };
    // Macro names first: a macro invocation's name is not an output token.
    for (const o of unit.macros.occurrences) add(o.location.fileId, { start: o.location.start, end: o.location.end, macroSymbolId: o.symbolId, off: o.role === "off" });
    // Identifier tokens at their spelling position (macro arguments included).
    tokens.forEach((t, i) => {
      if (t.kind !== "identifier" || !this.occurrenceByToken.has(i) && !unit.bound.tokenTypes.has(i)) return;
      add(t.fileId, { start: t.start, end: t.end, token: i });
    });
    for (const o of unit.bodyNames) {
      add(o.location.fileId, { start: o.location.start, end: o.location.end, bodySymbolId: o.symbolId });
      const list = this.bodyNamesBySymbol.get(o.symbolId) ?? [];
      list.push(o.location);
      this.bodyNamesBySymbol.set(o.symbolId, list);
    }
    for (const list of this.byFile.values()) list.sort((a, b) => a.start - b.start);
  }

  /** `declarations`: the package sources' macro declaration sites (macro-declarations.ts). */
  static analyze(result: PreprocessResult, declarations?: MacroDeclarationTable | null): UnitServices {
    const ast = parseHlsl(result.tokens);
    const bound = bindUnit(ast, result.tokens);
    const macros = bindMacros(result, declarations);
    return new UnitServices({ result, ast, bound, macros, bodyNames: bindBodyNames(result, bound, macros) });
  }

  private entryAt(fileId: string, offset: number): Entry | null {
    const list = this.byFile.get(fileId);
    if (!list) return null;
    let lo = 0;
    let hi = list.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const e = list[mid];
      if (offset < e.start) hi = mid - 1;
      else if (offset >= e.end) lo = mid + 1;
      else return e;
    }
    return null;
  }

  private symbolAt(fileId: string, offset: number): { symbol?: BoundSymbol; macro?: MacroSymbol; off?: boolean; token?: number; unexpanded?: boolean } | null {
    const e = this.entryAt(fileId, offset);
    if (!e) return null;
    if (e.bodySymbolId !== undefined) return { symbol: this.unit.bound.symbols.get(e.bodySymbolId), unexpanded: true };
    if (e.macroSymbolId !== undefined) {
      const macro = e.macroSymbolId ? this.unit.macros.symbols.get(e.macroSymbolId) : undefined;
      return macro ? { macro, off: e.off } : null;
    }
    const id = e.token !== undefined ? this.occurrenceByToken.get(e.token) : undefined;
    return { symbol: id ? this.unit.bound.symbols.get(id) : undefined, token: e.token };
  }

  /** The value type the binder gave the identifier written at `offset` (a variable, a member, a call's result). */
  valueTypeAt(fileId: string, offset: number): Type | null {
    const e = this.entryAt(fileId, offset);
    return e?.token !== undefined ? this.unit.bound.tokenTypes.get(e.token) ?? null : null;
  }

  definition(fileId: string, offset: number): Location[] {
    const hit = this.symbolAt(fileId, offset);
    if (hit?.macro) return hit.macro.predefined ? [] : [hit.macro.location];
    if (hit?.symbol) return [hit.symbol.location];
    const target = this.includeTargetAt(fileId, offset);
    return target ? [{ fileId: target, start: 0, end: 0 }] : [];
  }

  /** Target file of the `#include` literal (quotes included) at `offset`, if resolved. */
  includeTargetAt(fileId: string, offset: number): string | null {
    const file = this.unit.result.files.get(fileId);
    if (!file) return null;
    const { line, col } = file.positionOf(offset);
    for (const inc of this.unit.result.includes) {
      if (inc.fromFileId !== fileId || inc.line !== line || !inc.targetFileId) continue;
      const start = file.lineText(line).indexOf(inc.literal); // 0-based column of the literal text
      if (start >= 0 && col >= start && col <= start + inc.literal.length + 1) return inc.targetFileId;
    }
    return null;
  }

  references(fileId: string, offset: number, includeDeclaration = true): Location[] {
    const hit = this.symbolAt(fileId, offset);
    if (hit?.macro) {
      return this.unit.macros.occurrences
        .filter((o) => o.symbolId === hit.macro!.id && (includeDeclaration || o.role !== "decl"))
        .map((o) => o.location);
    }
    if (!hit?.symbol) return [];
    const tokens = this.unit.result.tokens;
    const out = new Map<string, Location>();
    for (const i of this.referencesBySymbol.get(hit.symbol.id) ?? []) {
      const t = tokens[i];
      const loc = t.expansion ?? { fileId: t.fileId, start: t.start, end: t.end };
      if (!includeDeclaration && i === hit.symbol.declToken) continue;
      out.set(`${loc.fileId}:${loc.start}`, loc);
    }
    for (const loc of this.bodyNamesBySymbol.get(hit.symbol.id) ?? []) out.set(`${loc.fileId}:${loc.start}`, loc);
    return [...out.values()];
  }

  /**
   * `off`: a macro name in a conditional directive that has no definition in
   * this profile (a keyword or macro that is off); the title is then its
   * declaration.
   */
  hover(fileId: string, offset: number): HoverInfo | null {
    const hit = this.symbolAt(fileId, offset);
    if (!hit) return null;
    if (hit.macro) {
      const m = hit.macro;
      const file = m.external ? undefined : this.unit.result.files.get(m.location.fileId);
      const title = m.directive !== null
        ? `#pragma ${m.directive} ${m.name}`
        : file ? file.lineText(file.lineOf(m.location.start)).trim() : `#define ${m.name}${m.functionLike ? "(...)" : ""}`;
      const doc = m.predefined ? null : this.docAt(m.location);
      return { title, kind: "macro", type: null, location: m.predefined ? null : m.location, ...(doc ? { doc } : {}), ...(hit.off ? { off: true } : {}) };
    }
    const type = hit.token !== undefined ? this.unit.bound.tokenTypes.get(hit.token) : undefined;
    const s = hit.symbol;
    if (!s) return type ? { title: typeToString(type), kind: "expression", type: typeToString(type), location: null } : null;
    const doc = this.docAt(s.location);
    const extras = { ...(doc ? { doc } : {}), ...(hit.unexpanded ? { unexpanded: true } : {}) };
    if (s.kind === "function") {
      const title = functionLabel(s);
      // Every overload of the name in the unit, this one marked (hover lists them on request).
      const overloads = this.overloadsOf(s.name);
      return {
        title, kind: "function", type: typeToString(s.type), location: s.location, ...extras,
        ...(overloads.length > 1 ? { overloads, overloadIndex: Math.max(0, overloads.indexOf(title)) } : {}),
      };
    }
    if (s.kind === "struct") return { title: symbolTitle("struct", s.name, null, null), kind: "struct", type: null, location: s.location, ...extras };
    return { title: symbolTitle(s.kind, s.name, typeToString(s.type), null), kind: s.kind, type: typeToString(s.type), location: s.location, ...extras };
  }

  /** The comment above a declaration in one of the unit's files (doc-comment.ts). */
  docAt(location: Location): string | null {
    const file = this.unit.result.files.get(location.fileId);
    return file ? docCommentAbove(file.text, file.lineOf(location.start)) : null;
  }

  /** Labels of the functions named `name`, one per parameter list (a prototype and its definition are one). */
  overloadsOf(name: string): string[] {
    const labels = new Set<string>();
    const seen = new Set<string>();
    for (const s of this.unit.bound.symbols.values()) {
      if (s.kind !== "function" || s.name !== name || !s.params) continue;
      const key = s.params.types.map((t) => t.key).join(",");
      if (seen.has(key)) continue;
      seen.add(key);
      labels.add(functionLabel(s));
    }
    return [...labels];
  }

  // For a line inside an inactive branch: the controlling directive text,
  // so the UI can say "inactive in this variant; enabled by <condition>".
  inactiveCondition(fileId: string, line: number, file: SourceFile): string | null {
    const range = (this.unit.result.inactiveRanges.get(fileId) ?? []).find((r) => line >= r.startLine && line <= r.endLine);
    if (!range) return null;
    return file.lineText(range.startLine - 1).trim();
  }
}
