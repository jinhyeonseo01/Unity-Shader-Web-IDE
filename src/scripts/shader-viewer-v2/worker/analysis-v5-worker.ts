/// <reference lib="webworker" />
// Phase 5: analysis worker for editable workspace files, running the new
// analysis core (WorkspaceAnalyzer). Package include sources are fetched from
// the Index v5 `sources/` folder; workspace sources come from the editor.
//
// Request:  { id, method: "analyze" | "definition" | "references" | "hover" | "inactive", fileId, text?, line?, col? }
// Response: { id, ok, result } — positions are 1-based lines/columns.

import { WorkspaceAnalyzer } from "../../../analysis-core/unit/workspace-analyzer";
import { unitKey } from "../../../analysis-core/index-client/chunk";
import type { UnitServices } from "../../../analysis-core/services/services";
import type { Location } from "../../../analysis-core/preprocess/preprocessor";
import { conversionCost, typeToString } from "../../../analysis-core/types/type";
import { BUFFER_METHODS, TEXTURE_METHODS, intrinsicNames } from "../../../analysis-core/types/builtins";
import { SourceFile } from "../../../analysis-core/text/source-file";
import { scanShaderStructure } from "../../../analysis-core/shaderlab/shaderlab-structure";

const set4 = (n: number, letters: string) => letters.slice(0, n);

declare const self: DedicatedWorkerGlobalScope;

type Request = { id: number; method: string; fileId: string; text?: string; line?: number; col?: number };

let basePromise: Promise<string | null> | null = null;
const base = () => {
  basePromise ??= fetch("/generated/v5/current.json")
    .then((r) => (r.ok ? r.json() : null))
    .then((j: { root?: string } | null) => (j?.root ? `/generated/v5/${j.root}/` : null))
    .catch(() => null);
  return basePromise;
};

const analyzer = new WorkspaceAnalyzer({
  fetchSource: async (fileId) => {
    if (fileId.startsWith("virtual:")) return null; // workspace files arrive through setDocument
    const root = await base();
    if (!root) return null;
    const response = await fetch(`${root}sources/${unitKey(fileId)}.txt`);
    return response.ok ? response.text() : null;
  },
});

const cache = new Map<string, { text: string; line: number; services: UnitServices }>();

async function servicesFor(fileId: string, text: string | undefined, line: number): Promise<UnitServices | null> {
  const cached = cache.get(fileId);
  if (cached && text !== undefined && cached.text === text && (!fileId.endsWith(".shader") || cached.line === line)) return cached.services;
  if (text !== undefined) analyzer.setDocument(fileId, text);
  const analyzed = await analyzer.analyze(fileId, line);
  if (!analyzed) return null;
  cache.set(fileId, { text: text ?? "", line, services: analyzed.services });
  return analyzed.services;
}

function toPosition(services: UnitServices, loc: Location) {
  const file = services.unit.result.files.get(loc.fileId);
  if (!file) return null;
  const start = file.positionOf(loc.start);
  return { fileId: loc.fileId, line: start.line, col: start.col, length: Math.max(1, loc.end - loc.start) };
}

function offsetOf(services: UnitServices, fileId: string, line: number, col: number): number | null {
  const file = services.unit.result.files.get(fileId);
  return file ? file.offsetOf({ line, col }) : null;
}

type OutlineRow = { symbolId: string; kind: string; name: string; line: number; col: number; length: number };

// Top-level declarations of `fileId` in one analyzed unit (container-less
// symbols and the file's own macros), keyed by position so that same-named
// functions of different passes stay separate.
function collectTopLevel(services: UnitServices, fileId: string, out: Map<string, OutlineRow>): void {
  const file = services.unit.result.files.get(fileId);
  if (!file) return;
  const add = (symbolId: string, kind: string, name: string, loc: Location) => {
    const p = file.positionOf(loc.start);
    const key = `${p.line}:${p.col}`;
    if (!out.has(key)) out.set(key, { symbolId, kind, name, line: p.line, col: p.col, length: loc.end - loc.start });
  };
  for (const s of services.unit.bound.symbols.values()) {
    if (s.container === null && s.location.fileId === fileId) add(s.id, s.kind, s.name, s.location);
  }
  for (const m of services.unit.macros.symbols.values()) {
    if (!m.predefined && m.location.fileId === fileId) add(m.id, "macro", m.name, m.location);
  }
}

const sortRows = (rows: OutlineRow[]) => rows.sort((a, b) => a.line - b.line || a.col - b.col);

// .shader outline: SubShader / Pass structure plus the HLSL declarations of
// every pass (each pass is its own translation unit).
async function shaderOutline(fileId: string, text: string): Promise<OutlineRow[]> {
  const source = new SourceFile(fileId, text);
  const structure = scanShaderStructure(source);
  const out = new Map<string, OutlineRow>();
  const keywordAt = (line: number, keyword: string) => Math.max(1, source.lineText(line).indexOf(keyword) + 1);
  for (const sub of structure.subShaders) {
    out.set(`${sub.line}:sub`, { symbolId: `${fileId}#subshader:${sub.index}`, kind: "subshader", name: `SubShader ${sub.index}`, line: sub.line, col: keywordAt(sub.line, "SubShader"), length: 9 });
    for (const pass of sub.passes) {
      const label = pass.usePass !== null ? `UsePass "${pass.usePass}"` : (pass.name ?? `Pass ${pass.index}`);
      const keyword = pass.usePass !== null ? "UsePass" : "Pass";
      out.set(`${pass.line}:pass`, { symbolId: `${fileId}#pass:${sub.index}.${pass.index}`, kind: "pass", name: label, line: pass.line, col: keywordAt(pass.line, keyword), length: keyword.length });
      if (!pass.program) continue;
      const services = await servicesFor(fileId, text, pass.program.startLine);
      if (services) collectTopLevel(services, fileId, out);
    }
  }
  return sortRows([...out.values()]);
}

async function handle(req: Request): Promise<unknown> {
  const line = req.line ?? 1;
  if (req.method === "outline" && req.fileId.endsWith(".shader") && req.text !== undefined) {
    return shaderOutline(req.fileId, req.text);
  }
  const services = await servicesFor(req.fileId, req.text, line);
  if (!services) return null;
  if (req.method === "analyze") return { ok: true };
  if (req.method === "signature") {
    // Enclosing call: scan back from the cursor for an unmatched '(' after a name.
    const file = services.unit.result.files.get(req.fileId);
    if (!file) return null;
    const text = file.text;
    let i = file.offsetOf({ line, col: req.col ?? 1 }) - 1;
    let depth = 0;
    let commas = 0;
    for (; i >= 0; i -= 1) {
      const ch = text[i];
      if (ch === ")" || ch === "]") depth += 1;
      else if (ch === "(" || ch === "[") {
        if (depth === 0 && ch === "(") break;
        depth -= 1;
      } else if (ch === "," && depth === 0) commas += 1;
      else if (ch === ";" || ch === "{" || ch === "}") return null;
    }
    if (i < 0) return null;
    const name = /([A-Za-z_][A-Za-z0-9_]*)\s*$/.exec(text.slice(Math.max(0, i - 80), i))?.[1];
    if (!name) return null;
    const overloads = [...services.unit.bound.symbols.values()].filter((s) => s.kind === "function" && s.name === name && s.params);
    const seen = new Set<string>();
    const unique = overloads.filter((s) => { const k = s.params!.types.map((t) => t.key).join(","); if (seen.has(k)) return false; seen.add(k); return true; });
    const signatures = unique.map((s) => ({ label: `${typeToString(s.type)} ${name}(${s.params!.types.map(typeToString).join(", ")})`, parameters: s.params!.types.map(typeToString) }));
    if (signatures.length === 0) return null;
    // Types of the arguments already typed (simple identifiers / member chains of declared variables).
    const cursorOffset = file.offsetOf({ line, col: req.col ?? 1 });
    const argTexts: string[] = [];
    let current = "";
    let d = 0;
    for (const ch of text.slice(i + 1, cursorOffset)) {
      if (ch === "(" || ch === "[") d += 1;
      else if (ch === ")" || ch === "]") d -= 1;
      if (ch === "," && d === 0) { argTexts.push(current.trim()); current = ""; } else current += ch;
    }
    const symbolsByName = [...services.unit.bound.symbols.values()];
    const typeOfArg = (arg: string) => {
      const m = /^([A-Za-z_][A-Za-z0-9_]*)$/.exec(arg);
      if (!m) return null;
      const decls = symbolsByName.filter((s) => s.name === m[1] && (s.kind === "variable" || s.kind === "parameter")
        && (s.location.fileId !== req.fileId || s.location.start < cursorOffset));
      return decls.length ? decls[decls.length - 1].type : null;
    };
    const argTypes = argTexts.map(typeOfArg);
    const fits = (s: (typeof unique)[number]) => s.params!.types.length > commas
      && argTypes.every((t, k) => !t || conversionCost(t, s.params!.types[k]) < Infinity);
    const exact = unique.findIndex((s) => fits(s) && argTypes.every((t, k) => !t || conversionCost(t, s.params!.types[k]) === 0));
    const active = exact >= 0 ? exact : Math.max(0, unique.findIndex(fits));
    return { signatures, activeSignature: active, activeParameter: commas };
  }
  if (req.method === "completion") {
    const file = services.unit.result.files.get(req.fileId);
    if (!file) return [];
    const before = file.lineText(line).slice(0, Math.max(0, (req.col ?? 1) - 1));
    const cursor = file.offsetOf({ line, col: req.col ?? 1 });
    const symbols = [...services.unit.bound.symbols.values()];
    const out = new Map<string, { label: string; kind: string; detail: string }>();
    const add = (label: string, kind: string, detail: string) => { if (!out.has(label)) out.set(label, { label, kind, detail }); };
    const member = /([A-Za-z_][A-Za-z0-9_]*)\s*\.\s*([A-Za-z_0-9]*)$/.exec(before);
    if (member) {
      // nearest declaration of the object name visible at the cursor
      const candidates = symbols.filter((s) => s.name === member[1] && s.kind !== "function" && s.kind !== "struct"
        && (s.location.fileId !== req.fileId || s.location.start < cursor));
      const decl = candidates.sort((a, b) => (a.location.fileId === req.fileId ? 1 : 0) - (b.location.fileId === req.fileId ? 1 : 0) || a.location.start - b.location.start).pop();
      let type = decl?.type;
      while (type && type.k === "array") type = type.elem;
      if (type?.k === "struct") {
        for (const s of symbols) {
          if (s.container === type.symbolId && (s.kind === "field" || s.kind === "function")) add(s.name, s.kind === "field" ? "field" : "method", `${typeToString(s.type)}${s.params ? `(${s.params.types.map(typeToString).join(", ")})` : ""}`);
        }
      } else if (type && (type.k === "vector" || type.k === "scalar")) {
        const n = type.k === "vector" ? type.n : 1;
        for (const set of ["xyzw", "rgba"]) for (let k = 0; k < n; k += 1) add(set[k], "field", type.base);
        add(set4(n, "xyzw"), "field", typeToString(type));
      } else if (type?.k === "object") {
        for (const m of /Buffer/.test(type.name) ? BUFFER_METHODS : TEXTURE_METHODS) add(m, "method", type.name);
      }
      return [...out.values()].filter((c) => c.label.toLowerCase().startsWith(member[2].toLowerCase())).slice(0, 200);
    }
    const prefix = /([A-Za-z_][A-Za-z0-9_]*)$/.exec(before)?.[1] ?? "";
    const lower = prefix.toLowerCase();
    for (const s of symbols) {
      if (!s.name.toLowerCase().startsWith(lower) || s.kind === "field") continue;
      const local = s.id.includes("@");
      if (local && (s.location.fileId !== req.fileId || s.location.start >= cursor)) continue;
      if (s.kind === "function" && s.container) continue;
      add(s.name, s.kind, s.kind === "function" ? `${typeToString(s.type)}(${s.params?.types.map(typeToString).join(", ") ?? ""})` : typeToString(s.type));
    }
    for (const m of services.unit.macros.symbols.values()) if (m.name.toLowerCase().startsWith(lower)) add(m.name, "macro", "#define");
    for (const n of intrinsicNames()) if (n.toLowerCase().startsWith(lower)) add(n, "function", "intrinsic");
    return [...out.values()].slice(0, 300);
  }
  if (req.method === "semanticTokens") {
    // Same projection as the index (semantic-tokens.ts): [line, col, length, symbolId, role]
    const file = services.unit.result.files.get(req.fileId);
    if (!file) return [];
    const tokens = services.unit.result.tokens;
    const rows: Array<[number, number, number, string, number]> = [];
    const seen = new Set<number>();
    for (const o of services.unit.bound.occurrences) {
      const t = tokens[o.token];
      if (t.fileId !== req.fileId || seen.has(t.start)) continue;
      seen.add(t.start);
      const p = file.positionOf(t.start);
      rows.push([p.line, p.col, t.end - t.start, o.symbolId, o.role === "decl" ? 0 : 1]);
    }
    for (const o of services.unit.macros.occurrences) {
      if (o.location.fileId !== req.fileId || !o.symbolId || seen.has(o.location.start)) continue;
      seen.add(o.location.start);
      const p = file.positionOf(o.location.start);
      rows.push([p.line, p.col, o.location.end - o.location.start, o.symbolId, o.role === "decl" ? 0 : 5]);
    }
    return rows;
  }
  if (req.method === "diagnostics") {
    const file = services.unit.result.files.get(req.fileId);
    if (!file) return [];
    const tokens = services.unit.result.tokens;
    const out: Array<{ severity: string; code: string; message: string; line: number; col: number; endLine: number; endCol: number }> = [];
    const seen = new Set<number>();
    for (const i of services.unit.bound.unresolved) {
      const t = tokens[i];
      if (t.fileId !== req.fileId || seen.has(t.start)) continue;
      seen.add(t.start);
      const p = file.positionOf(t.start);
      out.push({ severity: "warning", code: "CORE_UNRESOLVED", message: `'${t.text}' is not declared in this unit.`, line: p.line, col: p.col, endLine: p.line, endCol: p.col + (t.end - t.start) });
    }
    for (const d of services.unit.result.diagnostics) {
      if (d.fileId !== req.fileId) continue;
      const a = file.positionOf(d.start);
      const b = file.positionOf(Math.max(d.start + 1, d.end));
      out.push({ severity: d.severity, code: "CORE_PREPROCESS", message: d.message, line: a.line, col: a.col, endLine: b.line, endCol: b.col });
    }
    return out;
  }
  if (req.method === "outline") {
    const out = new Map<string, OutlineRow>();
    collectTopLevel(services, req.fileId, out);
    return sortRows([...out.values()]);
  }
  if (req.method === "inactive") {
    return (services.unit.result.inactiveRanges.get(req.fileId) ?? []).map((r) => ({ startLine: r.startLine, endLine: r.endLine }));
  }
  const offset = offsetOf(services, req.fileId, line, req.col ?? 1);
  if (offset === null) return null;
  if (req.method === "definition") return services.definition(req.fileId, offset).map((l) => toPosition(services, l)).filter(Boolean);
  if (req.method === "references") return services.references(req.fileId, offset).map((l) => toPosition(services, l)).filter(Boolean);
  if (req.method === "hover") {
    const h = services.hover(req.fileId, offset);
    return h ? { title: h.title, kind: h.kind, location: h.location ? toPosition(services, h.location) : null } : null;
  }
  return null;
}

self.addEventListener("message", (event: MessageEvent<Request>) => {
  const req = event.data;
  handle(req)
    .then((result) => self.postMessage({ id: req.id, ok: true, result }))
    .catch((error: unknown) => self.postMessage({ id: req.id, ok: false, error: String(error) }));
});
