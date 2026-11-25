/// <reference lib="webworker" />
// Phase 5: analysis worker for editable workspace files, running the new
// analysis core (WorkspaceAnalyzer). Package include sources are fetched from
// the Index v5 `sources/` folder; workspace sources come from the editor.
//
// Request:  { id, method, fileId, text?, line?, col?, workspace?, keywords? }
//           Workspace files, at a position: "definition" | "references" | "hover" | "signature" | "completion".
//           Workspace files, whole file: "inactive" | "outline" | "semanticTokens" | "diagnostics".
//           Package files: "packageInactive" | "packageDefinition" | "packageHover".
//           Any file: "keywordContext" (keywords declared by the file's units).
//           `workspace` is the current [fileId, text] list of all workspace files, so that
//           includes between workspace files resolve and edits invalidate dependents.
//           `keywords` is the selected keyword profile (default: none).
// Response: { id, ok, result } — positions are 1-based lines/columns.

import { WorkspaceAnalyzer } from "../../../analysis-core/unit/workspace-analyzer";
import { unitKey } from "../../../analysis-core/index-client/chunk";
import type { UnitServices } from "../../../analysis-core/services/services";
import type { Location } from "../../../analysis-core/preprocess/preprocessor";
import { conversionCost, typeToString } from "../../../analysis-core/types/type";
import { BUFFER_METHODS, TEXTURE_METHODS, intrinsicNames } from "../../../analysis-core/types/builtins";
import { SourceFile } from "../../../analysis-core/text/source-file";
import { scanShaderStructure } from "../../../analysis-core/shaderlab/shaderlab-structure";
import { shaderStructureOutline } from "../../../analysis-core/shaderlab/shaderlab-outline";
import { parseKeywordGroups } from "../../../analysis-core/profile/build-profile";

const set4 = (n: number, letters: string) => letters.slice(0, n);

declare const self: DedicatedWorkerGlobalScope;

type Request = {
  id: number; method: string; fileId: string; text?: string; line?: number; col?: number;
  workspace?: Array<[string, string]>;
  keywords?: string[]; // selected keyword profile (default: none)
};

let basePromise: Promise<string | null> | null = null;
const base = () => {
  basePromise ??= fetch("/generated/v5/current.json")
    .then((r) => (r.ok ? r.json() : null))
    .then((j: { root?: string } | null) => (j?.root ? `/generated/v5/${j.root}/` : null))
    .catch(() => null);
  return basePromise;
};

// Package files listed in the v5 manifest; null until loaded (or when it fails).
let packageFiles: Set<string> | null = null;
let packageFilesPromise: Promise<void> | null = null;
const loadPackageFiles = () => {
  packageFilesPromise ??= base()
    .then((root) => (root ? fetch(`${root}manifest.json`) : null))
    .then((r) => (r?.ok ? r.json() : null))
    .then((m: { files?: Array<{ fileId: string }> } | null) => {
      if (m?.files) packageFiles = new Set(m.files.map((f) => f.fileId));
    })
    .catch(() => undefined);
  return packageFilesPromise;
};

// Workspace files as last reported by the editor (null: never reported).
let workspaceTexts: Map<string, string> | null = null;

const analyzer = new WorkspaceAnalyzer({
  exists: (fileId) => {
    if (fileId.startsWith("virtual:")) return workspaceTexts ? workspaceTexts.has(fileId) : true;
    return packageFiles ? packageFiles.has(fileId) : true;
  },
  fetchSource: async (fileId) => {
    if (fileId.startsWith("virtual:")) return null; // workspace files arrive through setDocument
    const root = await base();
    if (!root) return null;
    const response = await fetch(`${root}sources/${unitKey(fileId)}.txt`);
    return response.ok ? response.text() : null;
  },
});

// Analysis results by unit: `fileId` for .hlsl, `fileId@<pass program start line>` for .shader.
const cache = new Map<string, { text: string; services: UnitServices }>();

// .shader pass programs (each is its own translation unit), by file text.
type PassProgram = { startLine: number; endLine: number; cg: boolean };
const passCache = new Map<string, { text: string; passes: PassProgram[] }>();
function shaderPasses(fileId: string, text: string): PassProgram[] {
  const cached = passCache.get(fileId);
  if (cached?.text === text) return cached.passes;
  const passes = scanShaderStructure(new SourceFile(fileId, text)).subShaders
    .flatMap((sub) => sub.passes.flatMap((pass) => (pass.program ? [{ startLine: pass.program.startLine, endLine: pass.program.endLine, cg: pass.program.language === "cg" }] : [])));
  passCache.set(fileId, { text, passes });
  return passes;
}

// The pass containing `line` (else the first pass), as its program start line.
function unitLineOf(fileId: string, text: string | undefined, line: number): number {
  if (!fileId.endsWith(".shader") || text === undefined) return line;
  const passes = shaderPasses(fileId, text);
  return (passes.find((p) => line >= p.startLine && line <= p.endLine) ?? passes[0])?.startLine ?? line;
}

// Apply the editor's workspace snapshot. The requested file's own text comes
// with the request (it may be newer than the snapshot). Any change drops all
// cached results, since any unit may include the changed file.
function syncWorkspace(files: Array<[string, string]>, requestFileId: string): void {
  const next = new Map(files);
  let changed = workspaceTexts === null;
  for (const [fileId, text] of next) {
    if (fileId === requestFileId || workspaceTexts?.get(fileId) === text) continue;
    analyzer.setDocument(fileId, text);
    changed = true;
  }
  for (const fileId of workspaceTexts?.keys() ?? []) {
    if (next.has(fileId)) continue;
    analyzer.removeDocument(fileId);
    changed = true;
  }
  workspaceTexts = next;
  if (changed) cache.clear();
}

async function servicesFor(fileId: string, text: string | undefined, line: number, keywords: string[] = []): Promise<UnitServices | null> {
  const unitLine = unitLineOf(fileId, text, line);
  const key = `${fileId.endsWith(".shader") ? `${fileId}@${unitLine}` : fileId}|${keywords.join(",")}`;
  const cached = cache.get(key);
  if (cached && text !== undefined && cached.text === text) return cached.services;
  if (text !== undefined) analyzer.setDocument(fileId, text);
  await loadPackageFiles();
  const analyzed = await analyzer.analyze(fileId, unitLine, { keywords });
  if (!analyzed) return null;
  cache.set(key, { text: text ?? "", services: analyzed.services });
  return analyzed.services;
}

// Every unit of a file: one per .shader pass, else the file itself.
// `cg`: a CGPROGRAM pass, which Unity compiles with HLSLSupport.cginc and
// UnityShaderVariables.cginc included implicitly (built-in, link-only here).
async function allUnits(fileId: string, text: string | undefined, line: number, keywords: string[] = []): Promise<Array<{ services: UnitServices; cg: boolean }>> {
  const passes = fileId.endsWith(".shader") && text !== undefined ? shaderPasses(fileId, text) : [{ startLine: line, cg: false }];
  const out: Array<{ services: UnitServices; cg: boolean }> = [];
  for (const pass of passes) {
    const services = await servicesFor(fileId, text, pass.startLine, keywords);
    if (services) out.push({ services, cg: pass.cg });
  }
  return out;
}

function toPosition(services: UnitServices, loc: Location) {
  const file = services.unit.result.files.get(loc.fileId);
  // Files outside the unit (link-only include targets) open at their top.
  if (!file) return loc.start === 0 && loc.end === 0 ? { fileId: loc.fileId, line: 1, col: 1, length: 1 } : null;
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
async function shaderOutline(fileId: string, text: string, keywords: string[]): Promise<OutlineRow[]> {
  const source = new SourceFile(fileId, text);
  const structure = scanShaderStructure(source);
  const out = new Map<string, OutlineRow>();
  for (const row of shaderStructureOutline(source, structure)) out.set(`${row.line}:${row.kind}`, row);
  for (const sub of structure.subShaders) {
    for (const pass of sub.passes) {
      if (!pass.program) continue;
      const services = await servicesFor(fileId, text, pass.program.startLine, keywords);
      if (services) collectTopLevel(services, fileId, out);
    }
  }
  return sortRows([...out.values()]);
}

// ---- package files under a keyword profile ----
// The index holds the default profile only; for another keyword selection a
// package file is re-analyzed in the same context the index used (its host
// pass, its own passes, or standalone).
type UnitContext = { kind: string; shader?: string; subShader?: number; pass?: number };
const contextCache = new Map<string, Promise<UnitContext | null>>();
function unitContextOf(fileId: string): Promise<UnitContext | null> {
  if (!contextCache.has(fileId)) {
    contextCache.set(fileId, base()
      .then((root) => (root ? fetch(`${root}units/${unitKey(fileId)}.json`) : null))
      .then((r) => (r?.ok ? r.json() : null))
      .then((u: { context?: UnitContext } | null) => u?.context ?? null)
      .catch(() => null));
  }
  return contextCache.get(fileId)!;
}

const packageInactiveCache = new Map<string, Array<{ startLine: number; endLine: number }> | null>();
// The unit a package file is analyzed in under a keyword set, the same
// context the index used: its host pass, itself (standalone), or the pass of
// `line` (a .shader with its own passes). Null for link-only files.
async function packageUnitFor(fileId: string, keywords: string[], line: number): Promise<UnitServices | null> {
  const context = await unitContextOf(fileId);
  if (!context) return null;
  await loadPackageFiles();
  if (context.kind === "host" && context.shader !== undefined) {
    const pass = { subShader: context.subShader ?? 0, pass: context.pass ?? 0 };
    return (await analyzer.analyze(context.shader, 1, { keywords, pass }))?.services ?? null;
  }
  if (context.kind === "standalone" || context.kind === "own-passes") {
    return (await analyzer.analyze(fileId, line, { keywords }))?.services ?? null;
  }
  return null;
}

async function packageInactive(fileId: string, keywords: string[]): Promise<Array<{ startLine: number; endLine: number }> | null> {
  const key = `${fileId}|${keywords.join(",")}`;
  if (packageInactiveCache.has(key)) return packageInactiveCache.get(key)!;
  const context = await unitContextOf(fileId);
  if (!context) return null;
  const rangesOf = (services: UnitServices | null) =>
    (services?.unit.result.inactiveRanges.get(fileId) ?? []).map((r) => ({ startLine: r.startLine, endLine: r.endLine }));
  let ranges: Array<{ startLine: number; endLine: number }> | null = null;
  if (context.kind === "own-passes") {
    // Each pass program is only in its own unit: the union is the file's view.
    const text = await analyzer.sourceText(fileId);
    if (text !== null) {
      ranges = [];
      for (const pass of shaderPasses(fileId, text)) ranges.push(...rangesOf(await packageUnitFor(fileId, keywords, pass.startLine)));
    }
  } else {
    const services = await packageUnitFor(fileId, keywords, 1);
    ranges = services ? rangesOf(services) : null;
  }
  if (packageInactiveCache.size > 64) packageInactiveCache.clear();
  packageInactiveCache.set(key, ranges);
  return ranges;
}

// Definition and hover in a package file under a keyword set (the index
// answers these for the default profile).
async function packageQuery(req: Request, keywords: string[]): Promise<unknown> {
  const line = req.line ?? 1;
  const services = await packageUnitFor(req.fileId, keywords, line);
  if (!services) return null;
  const offset = offsetOf(services, req.fileId, line, req.col ?? 1);
  if (offset === null) return null;
  if (req.method === "packageDefinition") {
    return services.definition(req.fileId, offset).map((l) => toPosition(services, l)).filter(Boolean);
  }
  const h = services.hover(req.fileId, offset);
  return h ? { title: h.title, kind: h.kind, location: h.location ? toPosition(services, h.location) : null } : null;
}

// Keywords the file's units declare (`#pragma multi_compile*/shader_feature*/
// dynamic_branch*`), and the files declaring them: the settings' "current
// context" section. Package files use their index context, workspace files
// every pass.
async function keywordContext(req: Request, keywords: string[]): Promise<{ keywords: string[]; sourceFileIds: string[] }> {
  let units: UnitServices[] = [];
  if (req.fileId.startsWith("virtual:")) {
    units = (await allUnits(req.fileId, req.text, req.line ?? 1, keywords)).map((u) => u.services);
  } else {
    const context = await unitContextOf(req.fileId);
    const text = context?.kind === "own-passes" ? await analyzer.sourceText(req.fileId) : null;
    const lines = text !== null ? shaderPasses(req.fileId, text).map((p) => p.startLine) : [1];
    for (const line of lines) {
      const services = await packageUnitFor(req.fileId, keywords, line);
      if (services) units.push(services);
    }
  }
  const names = new Set<string>();
  const sources = new Set<string>();
  for (const services of units) {
    for (const group of parseKeywordGroups(services.unit.result.pragmas)) {
      const options = group.options.filter((o) => o !== "_");
      if (options.length === 0) continue;
      options.forEach((o) => names.add(o));
      sources.add(group.fileId);
    }
  }
  return { keywords: [...names].sort(), sourceFileIds: [...sources].sort() };
}

type SemanticRow = [number, number, number, string, number];
type DiagnosticRow = { severity: string; code: string; message: string; line: number; col: number; endLine: number; endCol: number };

// Same projection as the index (semantic-tokens.ts): [line, col, length, symbolId, role]
function collectSemanticRows(services: UnitServices, fileId: string, rows: SemanticRow[], seen: Set<string>): void {
  const file = services.unit.result.files.get(fileId);
  if (!file) return;
  const tokens = services.unit.result.tokens;
  for (const o of services.unit.bound.occurrences) {
    const t = tokens[o.token];
    if (t.fileId !== fileId || seen.has(`${t.start}`)) continue;
    seen.add(`${t.start}`);
    const p = file.positionOf(t.start);
    rows.push([p.line, p.col, t.end - t.start, o.symbolId, o.role === "decl" ? 0 : 1]);
  }
  for (const o of services.unit.macros.occurrences) {
    if (o.location.fileId !== fileId || !o.symbolId || seen.has(`${o.location.start}`)) continue;
    seen.add(`${o.location.start}`);
    const p = file.positionOf(o.location.start);
    rows.push([p.line, p.col, o.location.end - o.location.start, o.symbolId, o.role === "decl" ? 0 : 5]);
  }
}

function collectDiagnostics(services: UnitServices, cg: boolean, fileId: string, out: DiagnosticRow[], seen: Set<string>): void {
  const file = services.unit.result.files.get(fileId);
  if (!file) return;
  const tokens = services.unit.result.tokens;
  const add = (key: string, row: DiagnosticRow) => {
    if (seen.has(key)) return;
    seen.add(key);
    out.push(row);
  };
  // Unresolved names and syntax errors are skipped when the unit uses the
  // built-in CGIncludes (a link-only include, or a CGPROGRAM pass): their types
  // and macros are unknown by design, so names like `fixed4` would be false
  // warnings and the parser misreads code using them (check:core-preprocess
  // "errors inside .shader text").
  if (!cg && !services.unit.result.includes.some((inc) => inc.linkOnly)) {
    for (const i of services.unit.bound.unresolved) {
      const t = tokens[i];
      if (t.fileId !== fileId) continue;
      const p = file.positionOf(t.start);
      add(`${t.start}`, { severity: "warning", code: "CORE_UNRESOLVED", message: `'${t.text}' is not declared in this unit.`, line: p.line, col: p.col, endLine: p.line, endCol: p.col + (t.end - t.start) });
    }
    for (const e of services.unit.ast.errors) {
      const t = tokens[e.token];
      if (!t || t.fileId !== fileId) continue;
      const p = file.positionOf(t.start);
      add(`${t.start}`, { severity: "warning", code: "CORE_PARSE", message: e.message, line: p.line, col: p.col, endLine: p.line, endCol: p.col + Math.max(1, t.end - t.start) });
    }
  }
  for (const d of services.unit.result.diagnostics) {
    if (d.fileId !== fileId) continue;
    const a = file.positionOf(d.start);
    const b = file.positionOf(Math.max(d.start + 1, d.end));
    add(`${d.start}:${d.message}`, { severity: d.severity, code: "CORE_PREPROCESS", message: d.message, line: a.line, col: a.col, endLine: b.line, endCol: b.col });
  }
}

async function handle(req: Request): Promise<unknown> {
  const line = req.line ?? 1;
  const keywords = [...new Set(req.keywords ?? [])].sort();
  if (req.method === "packageInactive") return packageInactive(req.fileId, keywords);
  if (req.method === "packageDefinition" || req.method === "packageHover") return packageQuery(req, keywords);
  if (req.method === "keywordContext") return keywordContext(req, keywords);
  if (req.method === "outline" && req.fileId.endsWith(".shader") && req.text !== undefined) {
    return shaderOutline(req.fileId, req.text, keywords);
  }
  // Whole-file results: merged over every pass of a .shader.
  if (req.method === "semanticTokens") {
    const rows: SemanticRow[] = [];
    const seen = new Set<string>();
    for (const { services } of await allUnits(req.fileId, req.text, line, keywords)) collectSemanticRows(services, req.fileId, rows, seen);
    return rows;
  }
  if (req.method === "diagnostics") {
    const out: DiagnosticRow[] = [];
    const seen = new Set<string>();
    for (const { services, cg } of await allUnits(req.fileId, req.text, line, keywords)) collectDiagnostics(services, cg, req.fileId, out, seen);
    return out;
  }
  const services = await servicesFor(req.fileId, req.text, line, keywords);
  if (!services) return null;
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
  if (req.workspace) syncWorkspace(req.workspace, req.fileId);
  handle(req)
    .then((result) => self.postMessage({ id: req.id, ok: true, result }))
    .catch((error: unknown) => self.postMessage({ id: req.id, ok: false, error: String(error) }));
});
