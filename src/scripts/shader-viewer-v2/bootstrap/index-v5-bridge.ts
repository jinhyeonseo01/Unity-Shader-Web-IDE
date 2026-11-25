// Phase 5 (first wiring): answer navigation for read-only package files from
// the Index v5 files produced by tools/build-index.mjs. Results come from the
// new analysis core (preprocessor + parser + binder); when the index has no
// answer, callers fall back to the existing v2 worker path.

import { IndexClient, type IndexLocation, type ProfileSelection } from "../../../analysis-core/index-client/index-client";
import { createKeywordCatalog, type KeywordCatalog } from "../../../analysis-core/profile/keyword-selection";
import type { ViewerV2Location, ViewerV2Manifest, ViewerV2OutlineItem, ViewerV2SymbolKind } from "../types";
import type { ViewerV2IndexSymbolEntry } from "../ui/symbol-index-page";

const PACKAGE_FILE_RE = /^<(URP|CORE|URP_CONFIG)>\//;

let clientPromise: Promise<IndexClient | null> | null = null;

async function fetchJson(url: string): Promise<unknown> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`index v5: ${response.status} ${url}`);
  return response.json();
}

let indexBase: string | null = null;

function getClient(): Promise<IndexClient | null> {
  clientPromise ??= (async () => {
    try {
      const current = (await fetchJson("/generated/v5/current.json")) as { root?: string };
      if (!current.root) return null;
      const base = `/generated/v5/${current.root}/`;
      indexBase = base;
      return new IndexClient((rel) => fetchJson(`${base}${rel}`));
    } catch {
      return null; // index not generated: keep the v2 path only
    }
  })();
  return clientPromise;
}

export function isIndexedPackageFile(fileId: string): boolean {
  return PACKAGE_FILE_RE.test(fileId);
}

function toViewerLocation(location: IndexLocation): ViewerV2Location {
  return {
    fileId: location.fileId,
    range: {
      start: { line: location.line, col: location.col },
      end: { line: location.line, col: location.col + Math.max(1, location.length) },
    },
  } as ViewerV2Location;
}

// With keywords selected, package definition and hover come from the new
// core re-analyzing the file's unit under them; the index answers when that
// finds nothing. References come from the index rows of the selected
// keywords' profiles (single-keyword profiles; several keywords approximate,
// see `ProfileSelection`).
function hasSelectedKeywords(): boolean {
  return (selectedKeywords?.().length ?? 0) > 0;
}

function profileSelection(client: IndexClient): Promise<ProfileSelection> {
  return client.profileSelection(selectedKeywords?.() ?? []);
}

export async function indexDefinition(fileId: string, line: number, col: number): Promise<ViewerV2Location[]> {
  if (!isIndexedPackageFile(fileId)) return [];
  if (hasSelectedKeywords()) {
    const result = await requestWorkspace<IndexLocation[]>("packageDefinition", fileId, "", line, col);
    if (result && result.length > 0) return result.map(toViewerLocation);
  }
  const client = await getClient();
  if (!client) return [];
  try {
    return (await client.definition(fileId, { line, col }, await profileSelection(client))).map(toViewerLocation);
  } catch {
    return [];
  }
}

export async function indexReferences(fileId: string, line: number, col: number): Promise<ViewerV2Location[]> {
  if (!isIndexedPackageFile(fileId)) return [];
  const client = await getClient();
  if (!client) return [];
  try {
    return (await client.references(fileId, { line, col }, await profileSelection(client))).map(toViewerLocation);
  } catch {
    return [];
  }
}

export async function indexHover(fileId: string, line: number, col: number): Promise<{ title: string; kind: string; location: IndexLocation } | null> {
  if (!isIndexedPackageFile(fileId)) return null;
  if (hasSelectedKeywords()) {
    const result = await requestWorkspace<{ title: string; kind: string; location: IndexLocation | null }>("packageHover", fileId, "", line, col);
    if (result?.location) return result as { title: string; kind: string; location: IndexLocation };
  }
  const client = await getClient();
  if (!client) return null;
  try {
    return await client.hover(fileId, { line, col }, await profileSelection(client));
  } catch {
    return null;
  }
}

// Semantic tokens for package files from the index, encoded against the
// viewer's existing legend (`method` maps to `function`). Builtin types and
// keywords keep their lexical (Monarch) colors.
export async function indexSemanticTokens(
  fileId: string,
  legend: { tokenTypes: readonly string[]; tokenModifiers: readonly string[] },
): Promise<Uint32Array | null> {
  if (!isIndexedPackageFile(fileId)) return null;
  const client = await getClient();
  if (!client) return null;
  try {
    const unit = await client.unit(fileId);
    if (!unit) return null;
    const { semanticTokensFromIndexUnit } = await import("../../../analysis-core/services/semantic-tokens");
    const declarationBit = 1 << Math.max(0, legend.tokenModifiers.indexOf("declaration"));
    const tokens = semanticTokensFromIndexUnit(unit);
    if (tokens.length === 0) return null;
    const data: number[] = [];
    let prevLine = 0;
    let prevChar = 0;
    for (const t of tokens) {
      const typeIndex = legend.tokenTypes.indexOf(t.type === "method" ? "function" : t.type);
      if (typeIndex < 0) continue;
      const line = t.line - 1;
      const char = t.col - 1;
      const deltaLine = line - prevLine;
      data.push(deltaLine, deltaLine === 0 ? char - prevChar : char, t.length, typeIndex, t.modifiers & 1 ? declarationBit : 0);
      prevLine = line;
      prevChar = char;
    }
    return new Uint32Array(data);
  } catch {
    return null;
  }
}

// Inactive branch ranges for package files from the index (1-based lines).
export async function indexInactiveRanges(fileId: string): Promise<Array<{ startLine: number; endLine: number }> | null> {
  if (!isIndexedPackageFile(fileId)) return null;
  const client = await getClient();
  if (!client) return null;
  try {
    const unit = await client.unit(fileId);
    return unit ? unit.inactive.map(([startLine, endLine]) => ({ startLine, endLine })) : null;
  } catch {
    return null;
  }
}

// ---- outline (top-level declarations), shared by both sources ----
type CoreOutlineRow = { symbolId: string; kind: string; name: string; line: number; col: number; length: number };
const OUTLINE_KIND: Record<string, ViewerV2SymbolKind> = {
  function: "function",
  macro: "macro",
  struct: "struct",
  cbuffer: "cbuffer",
  variable: "variable",
  typedef: "type-alias",
  subshader: "subshader",
  pass: "pass",
};

function toOutlineItems(rows: CoreOutlineRow[]): ViewerV2OutlineItem[] {
  return rows
    .filter((r) => OUTLINE_KIND[r.kind])
    .map((r) => ({
      symbolId: r.symbolId,
      kind: OUTLINE_KIND[r.kind],
      name: r.name,
      range: { start: { line: r.line, col: r.col }, end: { line: r.line, col: r.col + r.length } },
    }));
}

// Outline for package files from the index unit (symbols without a container).
export async function indexOutline(fileId: string): Promise<ViewerV2OutlineItem[] | null> {
  if (!isIndexedPackageFile(fileId)) return null;
  const client = await getClient();
  if (!client) return null;
  try {
    const unit = await client.unit(fileId);
    if (!unit) return null;
    const rows = [...(unit.structure ?? []), ...unit.symbols.filter((s) => s[8] === null)]
      .map(([symbolId, kind, name, line, col, length]) => ({ symbolId, kind, name, line, col, length }))
      .sort((a, b) => a.line - b.line || a.col - b.col);
    return toOutlineItems(rows);
  } catch {
    return null;
  }
}

// ---- file list and sources from Index v5 ----
export async function indexFileEntries(): Promise<Array<{ fileId: string; key: string; language: "hlsl" | "shaderlab"; lineCount: number }> | null> {
  const client = await getClient();
  if (!client) return null;
  try {
    const manifest = await client.manifest();
    return manifest.files.map((f) => ({
      fileId: f.fileId,
      key: f.key,
      language: f.language === "shaderlab" ? ("shaderlab" as const) : ("hlsl" as const),
      lineCount: f.lineCount,
    }));
  } catch {
    return null;
  }
}

export async function indexSourceText(fileId: string): Promise<string | null> {
  const client = await getClient();
  if (!client || !indexBase) return null;
  const manifest = await client.manifest();
  const entry = manifest.files.find((f) => f.fileId === fileId);
  if (!entry) return null;
  const response = await fetch(`${indexBase}sources/${entry.key}.txt`);
  return response.ok ? response.text() : null;
}

// ---- include graph (graph page, include literal navigation) from Index v5 ----
// Static graph of every #include line, resolved with the preprocessor's rules,
// in the legacy manifest edge shape.
export async function indexIncludeGraph(): Promise<ViewerV2Manifest["includeGraph"] | null> {
  const client = await getClient();
  if (!client) return null;
  try {
    const manifest = await client.manifest();
    if (!manifest.includeGraph) return null;
    const out: ViewerV2Manifest["includeGraph"] = [];
    for (const [fromIndex, line, target, literal, col, withPragmas] of manifest.includeGraph) {
      const sourceFileId = manifest.files[fromIndex]?.fileId;
      if (!sourceFileId || typeof literal !== "string") continue;
      out.push({
        sourceFileId,
        literal,
        target,
        kind: withPragmas ? "include_with_pragmas" : "include",
        languageContext: sourceFileId.endsWith(".shader") ? "embedded-hlsl" : "hlsl",
        range: { start: { line, col }, end: { line, col: col + literal.length } },
      });
    }
    return out;
  } catch {
    return null;
  }
}

// ---- symbol search (Index page) from Index v5 search rows ----
const SEARCH_KIND: Record<string, ViewerV2SymbolKind> = { ...OUTLINE_KIND, field: "field" };
const SEARCH_DOMAIN: Record<string, string> = { macro: "macro", struct: "type", typedef: "type" };

let keywordCatalogPromise: Promise<KeywordCatalog | null> | null = null;
/** Keywords declared in the packages, with the keywords each is exclusive with (null: no index). */
export function indexKeywordCatalog(): Promise<KeywordCatalog | null> {
  keywordCatalogPromise ??= (async () => {
    const client = await getClient();
    if (!client) return null;
    try {
      return createKeywordCatalog(await client.keywordRows());
    } catch {
      return null;
    }
  })();
  return keywordCatalogPromise;
}

export async function indexSearchEntries(): Promise<ViewerV2IndexSymbolEntry[] | null> {
  const client = await getClient();
  if (!client) return null;
  try {
    const [manifest, rows] = await Promise.all([client.manifest(), client.searchRows()]);
    const entries: ViewerV2IndexSymbolEntry[] = [];
    for (const [name, kind, fileIndex, line, col, detail] of rows) {
      const fileId = manifest.files[fileIndex]?.fileId;
      const viewerKind = SEARCH_KIND[kind];
      if (!fileId || !viewerKind) continue;
      const domain = SEARCH_DOMAIN[kind] ?? "value";
      entries.push({
        id: `${fileId}:${kind}:${name}:${line}:${col}`,
        name,
        kind: viewerKind,
        fileId,
        line,
        col,
        domain,
        detail,
        searchText: [name, viewerKind, domain, fileId, detail].join("\n").toLowerCase(),
      });
    }
    return entries;
  } catch {
    return null;
  }
}

// ---- workspace (editable) files: new analysis core in a module worker ----
const WORKSPACE_FILE_RE = /^virtual:.*\.(hlsl|hlsli|cginc|shader|compute)$/i;
let worker: Worker | null = null;
let nextRequestId = 1;
const pending = new Map<number, (value: unknown) => void>();

function workspaceWorker(): Worker | null {
  if (worker) return worker;
  try {
    worker = new Worker(new URL("../worker/analysis-v5-worker.ts", import.meta.url), { type: "module" });
    worker.addEventListener("message", (event: MessageEvent<{ id: number; ok: boolean; result?: unknown }>) => {
      const resolve = pending.get(event.data.id);
      pending.delete(event.data.id);
      resolve?.(event.data.ok ? event.data.result : null);
    });
    return worker;
  } catch {
    return null;
  }
}

// Current [fileId, text] of every workspace file, sent with each request so the
// worker can resolve includes between workspace files (set by bootstrap).
let workspaceSources: (() => Array<[string, string]>) | null = null;
export function setWorkspaceSourceProvider(provider: () => Array<[string, string]>): void {
  workspaceSources = provider;
}

// Selected keyword profile (the keyword toggles), sent with each request: the
// worker analyzes under it (Phase 6 §3.9 2).
let selectedKeywords: (() => string[]) | null = null;
export function setKeywordProvider(provider: () => string[]): void {
  selectedKeywords = provider;
}

export function isWorkspaceAnalyzableFile(fileId: string): boolean {
  return WORKSPACE_FILE_RE.test(fileId);
}

function requestWorkspace<T>(method: string, fileId: string, text: string, line: number, col: number): Promise<T | null> {
  const w = workspaceWorker();
  if (!w) return Promise.resolve(null);
  const id = nextRequestId++;
  return new Promise<T | null>((resolve) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      resolve(null);
    }, 15000);
    pending.set(id, (value) => {
      clearTimeout(timer);
      resolve((value ?? null) as T | null);
    });
    const workspace = workspaceSources?.().filter(([id]) => WORKSPACE_FILE_RE.test(id));
    w.postMessage({ id, method, fileId, text, line, col, workspace, keywords: selectedKeywords?.() ?? [] });
  });
}

export async function workspaceDefinition(fileId: string, text: string, line: number, col: number): Promise<ViewerV2Location[]> {
  if (!isWorkspaceAnalyzableFile(fileId)) return [];
  const result = await requestWorkspace<IndexLocation[]>("definition", fileId, text, line, col);
  return (result ?? []).map(toViewerLocation);
}

export async function workspaceReferences(fileId: string, text: string, line: number, col: number): Promise<ViewerV2Location[]> {
  if (!isWorkspaceAnalyzableFile(fileId)) return [];
  const result = await requestWorkspace<IndexLocation[]>("references", fileId, text, line, col);
  return (result ?? []).map(toViewerLocation);
}

export async function workspaceHover(fileId: string, text: string, line: number, col: number): Promise<{ title: string; kind: string; location: IndexLocation | null } | null> {
  if (!isWorkspaceAnalyzableFile(fileId)) return null;
  return requestWorkspace("hover", fileId, text, line, col);
}

export async function workspaceInactiveRanges(fileId: string, text: string): Promise<Array<{ startLine: number; endLine: number }> | null> {
  if (!isWorkspaceAnalyzableFile(fileId)) return null;
  return requestWorkspace("inactive", fileId, text, 1, 1);
}

/** Inactive ranges of a package file under the selected keywords (the index has the default profile only). */
export async function packageInactiveRanges(fileId: string): Promise<Array<{ startLine: number; endLine: number }> | null> {
  if (!isIndexedPackageFile(fileId)) return null;
  return requestWorkspace("packageInactive", fileId, "", 1, 1);
}

/** Keywords declared by the file's units and the files declaring them (package or workspace file). */
export async function keywordContext(fileId: string, text: string): Promise<{ keywords: string[]; sourceFileIds: string[] } | null> {
  if (!isIndexedPackageFile(fileId) && !isWorkspaceAnalyzableFile(fileId)) return null;
  return requestWorkspace("keywordContext", fileId, text, 1, 1);
}

export async function workspaceOutline(fileId: string, text: string): Promise<ViewerV2OutlineItem[] | null> {
  if (!isWorkspaceAnalyzableFile(fileId)) return null;
  const rows = await requestWorkspace<CoreOutlineRow[]>("outline", fileId, text, 1, 1);
  return rows ? toOutlineItems(rows) : null;
}

export type CoreDiagnostic = { severity: string; code: string; message: string; line: number; col: number; endLine: number; endCol: number };

// Several editor events apply diagnostics for the same edit. The last request
// per file is kept with everything its result depends on (file text,
// workspace contents, keywords); an identical call reuses it, in flight or
// done. A failed request (null) is not reused.
const lastDiagnostics = new Map<string, { key: string; result: Promise<CoreDiagnostic[] | null> }>();

export async function workspaceDiagnostics(fileId: string, text: string): Promise<CoreDiagnostic[] | null> {
  if (!isWorkspaceAnalyzableFile(fileId)) return null;
  const workspace = (workspaceSources?.() ?? []).map(([id, source]) => `${id}\u0001${source}`).join("\u0002");
  const key = [text, (selectedKeywords?.() ?? []).join(","), workspace].join("\u0000");
  const last = lastDiagnostics.get(fileId);
  if (last?.key === key) return last.result;
  const result = requestWorkspace<CoreDiagnostic[]>("diagnostics", fileId, text, 1, 1).then((items) => {
    if (items === null && lastDiagnostics.get(fileId)?.key === key) lastDiagnostics.delete(fileId);
    return items;
  });
  lastDiagnostics.set(fileId, { key, result });
  return result;
}

// Workspace semantic tokens: rows from the worker, projected like the index.
export async function workspaceSemanticTokens(
  fileId: string,
  text: string,
  legend: { tokenTypes: readonly string[]; tokenModifiers: readonly string[] },
): Promise<Uint32Array | null> {
  if (!isWorkspaceAnalyzableFile(fileId)) return null;
  const rows = await requestWorkspace<Array<[number, number, number, string, number]>>("semanticTokens", fileId, text, 1, 1);
  if (!rows || rows.length === 0) return null;
  const refs: string[] = [];
  const refIndex = new Map<string, number>();
  const occurrences = rows.map(([line, col, length, id, role]) => {
    if (!refIndex.has(id)) {
      refIndex.set(id, refs.length);
      refs.push(id);
    }
    return [line, col, length, refIndex.get(id)!, role] as [number, number, number, number, number];
  });
  const { semanticTokensFromIndexUnit } = await import("../../../analysis-core/services/semantic-tokens");
  const tokens = semanticTokensFromIndexUnit({ refs, occurrences, macroOccurrences: [] });
  const declarationBit = 1 << Math.max(0, legend.tokenModifiers.indexOf("declaration"));
  const data: number[] = [];
  let prevLine = 0;
  let prevChar = 0;
  for (const t of tokens) {
    const typeIndex = legend.tokenTypes.indexOf(t.type === "method" ? "function" : t.type);
    if (typeIndex < 0) continue;
    const line = t.line - 1;
    const char = t.col - 1;
    const deltaLine = line - prevLine;
    data.push(deltaLine, deltaLine === 0 ? char - prevChar : char, t.length, typeIndex, t.modifiers & 1 ? declarationBit : 0);
    prevLine = line;
    prevChar = char;
  }
  return new Uint32Array(data);
}

export type CoreCompletion = { label: string; kind: string; detail: string };

export async function workspaceCompletions(fileId: string, text: string, line: number, col: number): Promise<CoreCompletion[] | null> {
  if (!isWorkspaceAnalyzableFile(fileId)) return null;
  return requestWorkspace<CoreCompletion[]>("completion", fileId, text, line, col);
}

export type CoreSignatureHelp = { signatures: Array<{ label: string; parameters: string[] }>; activeSignature: number; activeParameter: number };

export async function workspaceSignatureHelp(fileId: string, text: string, line: number, col: number): Promise<CoreSignatureHelp | null> {
  if (!isWorkspaceAnalyzableFile(fileId)) return null;
  return requestWorkspace<CoreSignatureHelp>("signature", fileId, text, line, col);
}
