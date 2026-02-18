import type {
  Range,
  ViewerFileEntry,
  ViewerFilePayload,
  ViewerManifest,
  ViewerReference,
  ViewerSymbol,
  ViewerSymbolsChunk,
} from "./types";
import { registerShaderLanguages } from "./languages";
import { loadMonacoFromCdn } from "./monaco-cdn";

type MonacoLike = any;

type ViewerRuntimeState = {
  root: HTMLElement;
  monaco: MonacoLike;
  editor: any;
  manifest: ViewerManifest;
  chunk: ViewerSymbolsChunk;
  fileEntriesById: Map<string, ViewerFileEntry>;
  fileCache: Map<string, ViewerFilePayload>;
  modelByFileId: Map<string, any>;
  symbolsById: Map<string, ViewerSymbol>;
  symbolsByName: Map<string, ViewerSymbol[]>;
  symbolsByFileId: Map<string, ViewerSymbol[]>;
  referencesBySymbolId: Map<string, ViewerReference[]>;
  legacyAnchorToSymbolId: Map<string, string>;
  filesListEl: HTMLElement;
  outlineListEl: HTMLElement;
  refsListEl: HTMLElement;
  statusEl: HTMLElement;
  currentFileId: string;
  activeSymbolId: string | null;
  flashDecorationIds: string[];
  refDecorationIds: string[];
};

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(path, { credentials: "same-origin" });
  if (!response.ok) {
    throw new Error(`failed to fetch: ${path} (${response.status})`);
  }
  return (await response.json()) as T;
}

function toMonacoRange(monaco: MonacoLike, range: Range): any {
  return new monaco.Range(range.start.line, range.start.col, range.end.line, range.end.col);
}

function getFileIdFromModel(model: any): string {
  return decodeURIComponent(String(model?.uri?.path || "").replace(/^\//, ""));
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function kindOrder(kind: string): number {
  const order = ["properties", "subshader", "pass", "cbuffer", "struct", "function", "macro"];
  const idx = order.indexOf(kind);
  return idx >= 0 ? idx : 99;
}

function sortByRange(a: { range: Range; kind: string }, b: { range: Range; kind: string }): number {
  if (a.range.start.line !== b.range.start.line) return a.range.start.line - b.range.start.line;
  if (a.range.start.col !== b.range.start.col) return a.range.start.col - b.range.start.col;
  return kindOrder(a.kind) - kindOrder(b.kind);
}

function closestSymbolByName(candidates: ViewerSymbol[], fileId: string, line: number): ViewerSymbol | null {
  if (!candidates || candidates.length === 0) return null;
  const sameFile = candidates.filter((symbol) => symbol.fileId === fileId);
  const pool = sameFile.length > 0 ? sameFile : candidates;
  return pool
    .slice()
    .sort((a, b) => {
      const da = Math.abs(a.range.start.line - line);
      const db = Math.abs(b.range.start.line - line);
      if (da !== db) return da - db;
      return a.symbolId.localeCompare(b.symbolId);
    })[0];
}

function renderError(root: HTMLElement, message: string): void {
  root.innerHTML = `<div class="shader-viewer-error">${escapeHtml(message)}</div>`;
}

async function loadFilePayload(state: ViewerRuntimeState, fileId: string): Promise<ViewerFilePayload> {
  const cached = state.fileCache.get(fileId);
  if (cached) return cached;

  const entry = state.fileEntriesById.get(fileId);
  if (!entry) throw new Error(`file not found in manifest: ${fileId}`);

  const payload = await fetchJson<ViewerFilePayload>(
    `/generated/${state.manifest.versionDir}/viewer/files/${entry.fileKey}.json`,
  );
  state.fileCache.set(fileId, payload);
  return payload;
}

async function ensureModel(state: ViewerRuntimeState, fileId: string): Promise<any> {
  const existingModel = state.modelByFileId.get(fileId);
  if (existingModel) return existingModel;

  const payload = await loadFilePayload(state, fileId);
  const uri = state.monaco.Uri.parse(`shader:///${encodeURIComponent(fileId)}`);
  const language = payload.language === "shaderlab" ? "shaderlab" : "hlsl";
  const model = state.monaco.editor.getModel(uri) || state.monaco.editor.createModel(payload.source, language, uri);
  state.modelByFileId.set(fileId, model);
  return model;
}

function setStatus(state: ViewerRuntimeState, text: string): void {
  state.statusEl.textContent = text;
}

function updateFileList(state: ViewerRuntimeState): void {
  const rows = Array.from(state.fileEntriesById.values()).sort((a, b) => a.fileId.localeCompare(b.fileId));
  state.filesListEl.innerHTML = rows
    .map((entry) => {
      const active = entry.fileId === state.currentFileId ? " is-active" : "";
      return `<button class="shader-viewer-item${active}" data-file-id="${escapeHtml(entry.fileId)}">${escapeHtml(entry.fileId)}</button>`;
    })
    .join("");

  for (const button of state.filesListEl.querySelectorAll<HTMLButtonElement>("[data-file-id]")) {
    button.addEventListener("click", () => {
      const fileId = button.dataset.fileId || "";
      void openFile(state, fileId, { updateUrl: true });
    });
  }
}

function updateOutline(state: ViewerRuntimeState, payload: ViewerFilePayload): void {
  const outline = [...payload.outline].sort(sortByRange);
  state.outlineListEl.innerHTML = outline
    .map(
      (entry) =>
        `<button class="shader-viewer-item" data-symbol-id="${escapeHtml(entry.symbolId)}">` +
        `[${escapeHtml(entry.kind)}] ${escapeHtml(entry.name)} · L${entry.range.start.line}` +
        `</button>`,
    )
    .join("");

  for (const button of state.outlineListEl.querySelectorAll<HTMLButtonElement>("[data-symbol-id]")) {
    button.addEventListener("click", () => {
      const symbolId = button.dataset.symbolId || "";
      const symbol = state.symbolsById.get(symbolId);
      if (!symbol || symbol.fileId === "__builtin__") return;
      void navigateToRange(state, symbol.fileId, symbol.range, { symbolId, updateUrl: true });
    });
  }
}

function updateReferencesPanel(state: ViewerRuntimeState): void {
  const activeSymbolId = state.activeSymbolId;
  if (!activeSymbolId) {
    state.refsListEl.innerHTML = `<p class="shader-viewer-empty">Select symbol to view references.</p>`;
    return;
  }

  const refs = [...(state.referencesBySymbolId.get(activeSymbolId) || [])].sort((a, b) => {
    if (a.isDefinition !== b.isDefinition) return a.isDefinition ? -1 : 1;
    if (a.fileId !== b.fileId) return a.fileId.localeCompare(b.fileId);
    if (a.range.start.line !== b.range.start.line) return a.range.start.line - b.range.start.line;
    return a.range.start.col - b.range.start.col;
  });

  if (refs.length === 0) {
    state.refsListEl.innerHTML = `<p class="shader-viewer-empty">No references.</p>`;
    return;
  }

  state.refsListEl.innerHTML = refs
    .map((ref) => {
      const cls = ref.isDefinition ? " shader-viewer-ref-def" : "";
      return `<button class="shader-viewer-item${cls}" data-ref-id="${escapeHtml(ref.refId)}">` +
        `${ref.isDefinition ? "def" : "ref"} · ${escapeHtml(ref.fileId)}:${ref.range.start.line}:${ref.range.start.col}` +
        `</button>`;
    })
    .join("");

  for (const button of state.refsListEl.querySelectorAll<HTMLButtonElement>("[data-ref-id]")) {
    button.addEventListener("click", () => {
      const refId = button.dataset.refId || "";
      const refsForSymbol = state.referencesBySymbolId.get(activeSymbolId) || [];
      const ref = refsForSymbol.find((entry) => entry.refId === refId);
      if (!ref) return;
      void navigateToRange(state, ref.fileId, ref.range, {
        symbolId: ref.symbolId,
        refId: ref.refId,
        updateUrl: true,
      });
    });
  }
}

function updateUrl(fileId: string, range: Range, symbolId?: string, refId?: string): void {
  const url = new URL(window.location.href);
  url.searchParams.set("file", fileId);
  url.searchParams.set("line", String(range.start.line));
  url.searchParams.set("col", String(range.start.col));
  if (symbolId) url.searchParams.set("symbol", symbolId);
  else url.searchParams.delete("symbol");
  if (refId) url.searchParams.set("ref", refId);
  else url.searchParams.delete("ref");
  history.replaceState(null, "", `${url.pathname}?${url.searchParams.toString()}`);
}

function applyTargetDecorations(state: ViewerRuntimeState, range: Range): void {
  const monacoRange = toMonacoRange(state.monaco, range);
  state.flashDecorationIds = state.editor.deltaDecorations(state.flashDecorationIds, [
    {
      range: monacoRange,
      options: { inlineClassName: "shader-viewer-target-range" },
    },
  ]);
  window.setTimeout(() => {
    state.flashDecorationIds = state.editor.deltaDecorations(state.flashDecorationIds, []);
  }, 550);
}

async function navigateToRange(
  state: ViewerRuntimeState,
  fileId: string,
  range: Range,
  options: { symbolId?: string; refId?: string; updateUrl: boolean },
): Promise<void> {
  await openFile(state, fileId, { updateUrl: false });

  state.editor.revealLineInCenter(range.start.line);
  state.editor.setSelection(toMonacoRange(state.monaco, range));
  state.editor.setPosition({ lineNumber: range.start.line, column: range.start.col });
  state.editor.focus();
  applyTargetDecorations(state, range);

  state.activeSymbolId = options.symbolId || state.activeSymbolId;
  updateReferencesPanel(state);

  if (options.updateUrl) {
    updateUrl(fileId, range, options.symbolId, options.refId);
  }
}

function updateReferenceDecorations(state: ViewerRuntimeState): void {
  const symbolId = state.activeSymbolId;
  const model = state.editor.getModel();
  if (!model) return;
  const currentFileId = getFileIdFromModel(model);
  if (!symbolId) {
    state.refDecorationIds = state.editor.deltaDecorations(state.refDecorationIds, []);
    return;
  }

  const refs = (state.referencesBySymbolId.get(symbolId) || []).filter((ref) => ref.fileId === currentFileId);
  const decorations = refs.map((ref) => ({
    range: toMonacoRange(state.monaco, ref.range),
    options: {
      inlineClassName: ref.isDefinition ? "shader-viewer-ref-definition" : "shader-viewer-ref-highlight",
    },
  }));
  state.refDecorationIds = state.editor.deltaDecorations(state.refDecorationIds, decorations);
}

function symbolKindToMonaco(kind: string, monaco: MonacoLike): number {
  const map: Record<string, number> = {
    function: monaco.languages.SymbolKind.Function,
    struct: monaco.languages.SymbolKind.Struct,
    cbuffer: monaco.languages.SymbolKind.Constant,
    macro: monaco.languages.SymbolKind.Constant,
    pass: monaco.languages.SymbolKind.Namespace,
    subshader: monaco.languages.SymbolKind.Namespace,
    properties: monaco.languages.SymbolKind.Namespace,
  };
  return map[kind] || monaco.languages.SymbolKind.Variable;
}

function getWord(model: any, position: { lineNumber: number; column: number }): string {
  const word = model.getWordAtPosition(position);
  return word?.word || "";
}

async function openFile(
  state: ViewerRuntimeState,
  fileId: string,
  opts: { updateUrl: boolean },
): Promise<void> {
  const entry = state.fileEntriesById.get(fileId);
  if (!entry) return;
  const payload = await loadFilePayload(state, fileId);
  const model = await ensureModel(state, fileId);
  state.editor.setModel(model);
  state.currentFileId = fileId;
  setStatus(state, `${fileId} · ${payload.lineCount} lines · ${entry.symbolCount} symbols`);
  updateFileList(state);
  updateOutline(state, payload);
  updateReferenceDecorations(state);

  if (opts.updateUrl) {
    updateUrl(fileId, { start: { line: 1, col: 1 }, end: { line: 1, col: 1 } });
  }
}

function mountLayout(root: HTMLElement): {
  filesListEl: HTMLElement;
  outlineListEl: HTMLElement;
  refsListEl: HTMLElement;
  statusEl: HTMLElement;
  editorEl: HTMLElement;
} {
  root.innerHTML = `
    <div class="shader-viewer-shell">
      <aside class="shader-viewer-panel shader-viewer-files"><h3>Files</h3><div data-sv-files></div></aside>
      <aside class="shader-viewer-panel shader-viewer-outline"><h3>Outline</h3><div data-sv-outline></div></aside>
      <section class="shader-viewer-main">
        <div class="shader-viewer-toolbar"><span data-sv-status>Loading...</span></div>
        <div class="shader-viewer-editor" data-sv-editor></div>
        <div class="shader-viewer-panel shader-viewer-refs"><h3>References</h3><div data-sv-refs></div></div>
      </section>
    </div>
  `;
  return {
    filesListEl: root.querySelector<HTMLElement>("[data-sv-files]")!,
    outlineListEl: root.querySelector<HTMLElement>("[data-sv-outline]")!,
    refsListEl: root.querySelector<HTMLElement>("[data-sv-refs]")!,
    statusEl: root.querySelector<HTMLElement>("[data-sv-status]")!,
    editorEl: root.querySelector<HTMLElement>("[data-sv-editor]")!,
  };
}

async function registerProviders(state: ViewerRuntimeState): Promise<void> {
  const { monaco } = state;
  const languageIds = ["hlsl", "shaderlab"];

  const ensureDefinitionModels = async (symbols: ViewerSymbol[]) => {
    await Promise.all(symbols.filter((s) => s.fileId !== "__builtin__").map((s) => ensureModel(state, s.fileId)));
  };

  for (const languageId of languageIds) {
    monaco.languages.registerDefinitionProvider(languageId, {
      provideDefinition: async (model: any, position: any) => {
        const word = getWord(model, position);
        if (!word) return [];
        const symbols = (state.symbolsByName.get(word) || []).filter((s) => s.fileId !== "__builtin__");
        await ensureDefinitionModels(symbols);
        return symbols.map((symbol) => ({
          uri: state.modelByFileId.get(symbol.fileId).uri,
          range: toMonacoRange(monaco, symbol.range),
        }));
      },
    });

    monaco.languages.registerReferenceProvider(languageId, {
      provideReferences: async (model: any, position: any) => {
        const word = getWord(model, position);
        if (!word) return [];
        const symbol = closestSymbolByName(state.symbolsByName.get(word) || [], getFileIdFromModel(model), position.lineNumber);
        if (!symbol) return [];
        const refs = state.referencesBySymbolId.get(symbol.symbolId) || [];
        await Promise.all(refs.map((ref) => ensureModel(state, ref.fileId)));
        return refs.map((ref) => ({ uri: state.modelByFileId.get(ref.fileId).uri, range: toMonacoRange(monaco, ref.range) }));
      },
    });

    monaco.languages.registerHoverProvider(languageId, {
      provideHover: (model: any, position: any) => {
        const wordInfo = model.getWordAtPosition(position);
        const word = wordInfo?.word || "";
        if (!word) return null;
        const defs = state.symbolsByName.get(word) || [];
        const builtinSemantic = state.manifest.builtinDocs.semantics[word];
        const builtinIntrinsic = state.manifest.builtinDocs.intrinsics[word];
        const parts = defs.slice(0, 4).map((s) => `**${s.kind}** \`${s.name}\`\n\n${s.signature || s.hover || s.detail || ""}`);
        if (builtinSemantic) parts.push(`**semantic** \`${word}\`\n\n${builtinSemantic}`);
        if (builtinIntrinsic) parts.push(`**intrinsic** \`${word}\`\n\n${builtinIntrinsic}`);
        if (parts.length === 0) return null;
        return {
          range: new monaco.Range(
            position.lineNumber,
            wordInfo.startColumn,
            position.lineNumber,
            wordInfo.endColumn,
          ),
          contents: parts.map((value) => ({ value })),
        };
      },
    });

    monaco.languages.registerDocumentSymbolProvider(languageId, {
      provideDocumentSymbols: async (model: any) => {
        const fileId = getFileIdFromModel(model);
        const payload = await loadFilePayload(state, fileId);
        return payload.outline.map((item) => ({
          name: item.name,
          detail: item.kind,
          kind: symbolKindToMonaco(item.kind, monaco),
          range: toMonacoRange(monaco, item.range),
          selectionRange: toMonacoRange(monaco, item.range),
          children: [],
        }));
      },
    });
  }
}

async function mountSingle(root: HTMLElement): Promise<void> {
  const versionDir = root.dataset.viewerVersion;
  if (!versionDir) {
    renderError(root, "Missing data-viewer-version");
    return;
  }

  const monaco = await loadMonacoFromCdn();
  registerShaderLanguages(monaco);

  const manifest = await fetchJson<ViewerManifest>(`/generated/${versionDir}/viewer/manifest.json`);
  const chunkPath = manifest.symbolChunks.find((chunk) => chunk.chunkKey === "all")?.path || manifest.symbolChunks[0]?.path;
  if (!chunkPath) throw new Error("missing symbols chunk path");
  const chunk = await fetchJson<ViewerSymbolsChunk>(chunkPath);

  const ui = mountLayout(root);
  const editor = monaco.editor.create(ui.editorEl, {
    readOnly: true,
    domReadOnly: true,
    minimap: { enabled: true },
    lineNumbers: "on",
    glyphMargin: false,
    scrollBeyondLastLine: false,
    smoothScrolling: true,
    automaticLayout: true,
  });

  const state: ViewerRuntimeState = {
    root,
    monaco,
    editor,
    manifest,
    chunk,
    fileEntriesById: new Map(manifest.files.map((file) => [file.fileId, file])),
    fileCache: new Map(),
    modelByFileId: new Map(),
    symbolsById: new Map(chunk.symbols.map((symbol) => [symbol.symbolId, symbol])),
    symbolsByName: new Map(),
    symbolsByFileId: new Map(),
    referencesBySymbolId: new Map(),
    legacyAnchorToSymbolId: new Map(),
    filesListEl: ui.filesListEl,
    outlineListEl: ui.outlineListEl,
    refsListEl: ui.refsListEl,
    statusEl: ui.statusEl,
    currentFileId: "",
    activeSymbolId: null,
    flashDecorationIds: [],
    refDecorationIds: [],
  };

  for (const symbol of chunk.symbols) {
    const byName = state.symbolsByName.get(symbol.name) || [];
    byName.push(symbol);
    state.symbolsByName.set(symbol.name, byName);
    const byFile = state.symbolsByFileId.get(symbol.fileId) || [];
    byFile.push(symbol);
    state.symbolsByFileId.set(symbol.fileId, byFile);
    if (symbol.legacyAnchor) state.legacyAnchorToSymbolId.set(symbol.legacyAnchor, symbol.symbolId);
  }
  for (const ref of chunk.references) {
    const refs = state.referencesBySymbolId.get(ref.symbolId) || [];
    refs.push(ref);
    state.referencesBySymbolId.set(ref.symbolId, refs);
  }

  await registerProviders(state);

  const initialFileId =
    new URL(window.location.href).searchParams.get("file") ||
    root.dataset.fileId ||
    manifest.files[0]?.fileId;
  if (!initialFileId) throw new Error("no initial file");

  await openFile(state, initialFileId, { updateUrl: false });
  updateFileList(state);
  updateReferencesPanel(state);

  const url = new URL(window.location.href);
  const qSymbol = url.searchParams.get("symbol");
  const qRef = url.searchParams.get("ref");
  const qLine = Number(url.searchParams.get("line") || 0);
  const qCol = Number(url.searchParams.get("col") || 1);
  const hash = window.location.hash.replace(/^#/, "");
  const hashSymbolId = hash ? state.legacyAnchorToSymbolId.get(hash) : null;
  const initialSymbolId = qSymbol || hashSymbolId || null;

  if (qRef && initialSymbolId) {
    const ref = (state.referencesBySymbolId.get(initialSymbolId) || []).find((r) => r.refId === qRef);
    if (ref) await navigateToRange(state, ref.fileId, ref.range, { symbolId: ref.symbolId, refId: ref.refId, updateUrl: true });
  } else if (initialSymbolId) {
    const symbol = state.symbolsById.get(initialSymbolId);
    if (symbol && symbol.fileId !== "__builtin__") {
      await navigateToRange(state, symbol.fileId, symbol.range, { symbolId: symbol.symbolId, updateUrl: true });
    }
  } else if (qLine > 0) {
    await navigateToRange(
      state,
      state.currentFileId,
      { start: { line: qLine, col: Math.max(1, qCol) }, end: { line: qLine, col: Math.max(1, qCol + 1) } },
      { updateUrl: true },
    );
  }

  editor.onDidChangeCursorPosition((event: any) => {
    const model = editor.getModel();
    if (!model) return;
    const word = getWord(model, event.position);
    if (!word) return;
    const fileId = getFileIdFromModel(model);
    const symbol = closestSymbolByName(state.symbolsByName.get(word) || [], fileId, event.position.lineNumber);
    if (!symbol || symbol.fileId === "__builtin__") return;
    state.activeSymbolId = symbol.symbolId;
    updateReferencesPanel(state);
    updateReferenceDecorations(state);
  });
}

export function mountShaderCodeViewers(roots: HTMLElement[]): void {
  for (const root of roots) {
    void mountSingle(root).catch((error) => {
      renderError(root, `Shader viewer bootstrap failed: ${String(error?.message || error)}`);
      console.error("[shader-viewer]", error);
    });
  }
}
