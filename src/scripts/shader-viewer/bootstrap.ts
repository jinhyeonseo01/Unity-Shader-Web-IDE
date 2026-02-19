import type {
  IncludeEdge,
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

type ViewerNavigationEntry = {
  fileId: string;
  range: Range;
  symbolId?: string;
  refId?: string;
};

type SemanticHighlightEntry = {
  kind: "function" | "macro" | "struct";
  range: Range;
  isDefinition: boolean;
};

type ViewerRuntimeState = {
  root: HTMLElement;
  shellEl: HTMLElement;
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
  navBackButtonEl: HTMLButtonElement;
  navForwardButtonEl: HTMLButtonElement;
  goDefButtonEl: HTMLButtonElement;
  findRefsButtonEl: HTMLButtonElement;
  outlineToggleButtonEl: HTMLButtonElement;
  currentFileId: string;
  activeSymbolId: string | null;
  isOutlineCollapsed: boolean;
  navBack: ViewerNavigationEntry[];
  navForward: ViewerNavigationEntry[];
  currentNav: ViewerNavigationEntry | null;
  flashDecorationIds: string[];
  refDecorationIds: string[];
  semanticDecorationIds: string[];
  semanticHighlightsByFileId: Map<string, SemanticHighlightEntry[]>;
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
  const order = ["properties", "subshader", "pass", "include", "cbuffer", "struct", "function", "macro"];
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
      void navigateToRange(state, fileId, lineRange(1, 1), { updateUrl: true });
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

function cloneRange(range: Range): Range {
  return {
    start: { line: range.start.line, col: range.start.col },
    end: { line: range.end.line, col: range.end.col },
  };
}

function makeNavigationEntry(
  fileId: string,
  range: Range,
  symbolId?: string,
  refId?: string,
): ViewerNavigationEntry {
  return {
    fileId,
    range: cloneRange(range),
    symbolId,
    refId,
  };
}

function isSameNavigationEntry(a: ViewerNavigationEntry | null, b: ViewerNavigationEntry | null): boolean {
  if (!a || !b) return false;
  return (
    a.fileId === b.fileId &&
    a.range.start.line === b.range.start.line &&
    a.range.start.col === b.range.start.col &&
    a.range.end.line === b.range.end.line &&
    a.range.end.col === b.range.end.col &&
    (a.symbolId || "") === (b.symbolId || "") &&
    (a.refId || "") === (b.refId || "")
  );
}

function updateNavigationButtons(state: ViewerRuntimeState): void {
  state.navBackButtonEl.disabled = state.navBack.length === 0;
  state.navForwardButtonEl.disabled = state.navForward.length === 0;
}

function captureCurrentEditorEntry(state: ViewerRuntimeState): ViewerNavigationEntry | null {
  const model = state.editor.getModel();
  const position = state.editor.getPosition();
  if (!model || !position) return null;
  const fileId = getFileIdFromModel(model);
  const col = Math.max(1, position.column);
  return makeNavigationEntry(
    fileId,
    {
      start: { line: position.lineNumber, col },
      end: { line: position.lineNumber, col: col + 1 },
    },
    state.activeSymbolId || undefined,
  );
}

function lineRange(line: number, col: number): Range {
  const safeLine = Math.max(1, line);
  const safeCol = Math.max(1, col);
  return {
    start: { line: safeLine, col: safeCol },
    end: { line: safeLine, col: safeCol + 1 },
  };
}

function isPositionInsideRange(position: { lineNumber: number; column: number }, range: Range): boolean {
  if (position.lineNumber < range.start.line || position.lineNumber > range.end.line) {
    return false;
  }
  if (position.lineNumber === range.start.line && position.column < range.start.col) {
    return false;
  }
  if (position.lineNumber === range.end.line && position.column >= range.end.col) {
    return false;
  }
  return true;
}

function rangeSpan(range: Range): number {
  const lineSpan = Math.max(0, range.end.line - range.start.line);
  const colSpan = Math.max(0, range.end.col - range.start.col);
  return lineSpan * 10_000 + colSpan;
}

function findRangeSymbolAtPosition(
  state: ViewerRuntimeState,
  fileId: string,
  position: { lineNumber: number; column: number },
  kinds?: Set<string>,
): ViewerSymbol | null {
  const symbols = state.symbolsByFileId.get(fileId) || [];
  const matches = symbols.filter((symbol) => {
    if (kinds && !kinds.has(symbol.kind)) {
      return false;
    }
    return isPositionInsideRange(position, symbol.range);
  });
  if (matches.length === 0) {
    return null;
  }

  return matches
    .slice()
    .sort((a, b) => {
      const spanDiff = rangeSpan(a.range) - rangeSpan(b.range);
      if (spanDiff !== 0) {
        return spanDiff;
      }
      return sortByRange(a, b);
    })[0];
}

function findIncludeSymbolAtOrNearPosition(
  state: ViewerRuntimeState,
  fileId: string,
  position: { lineNumber: number; column: number },
): ViewerSymbol | null {
  const exact = findRangeSymbolAtPosition(state, fileId, position, new Set(["include"]));
  if (exact) {
    return exact;
  }

  const sameLine = (state.symbolsByFileId.get(fileId) || [])
    .filter((symbol) => symbol.kind === "include" && symbol.range.start.line === position.lineNumber)
    .sort((a, b) => {
      const da = Math.abs(a.range.start.col - position.column);
      const db = Math.abs(b.range.start.col - position.column);
      return da - db;
    });
  return sameLine[0] || null;
}

function findIncludeAtOrNearPosition(
  includes: IncludeEdge[],
  position: { lineNumber: number; column: number },
): IncludeEdge | null {
  const exact = includes.find((inc) => isPositionInsideRange(position, inc.range));
  if (exact) {
    return exact;
  }

  const sameLine = includes.filter((inc) => inc.range.start.line === position.lineNumber);
  if (sameLine.length === 0) {
    return null;
  }
  sameLine.sort((a, b) => {
    const da = Math.abs(a.range.start.col - position.column);
    const db = Math.abs(b.range.start.col - position.column);
    return da - db;
  });
  return sameLine[0];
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
  options: { symbolId?: string; refId?: string; updateUrl: boolean; trackHistory?: boolean },
): Promise<void> {
  const nextNav = makeNavigationEntry(fileId, range, options.symbolId, options.refId);
  if (options.trackHistory !== false) {
    if (state.currentNav && !isSameNavigationEntry(state.currentNav, nextNav)) {
      state.navBack.push(state.currentNav);
      state.navForward = [];
    }
    state.currentNav = nextNav;
    updateNavigationButtons(state);
  }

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

function updateSemanticDecorations(state: ViewerRuntimeState): void {
  const model = state.editor.getModel();
  if (!model) return;
  const currentFileId = getFileIdFromModel(model);
  const entries = state.semanticHighlightsByFileId.get(currentFileId) || [];
  if (entries.length === 0) {
    state.semanticDecorationIds = state.editor.deltaDecorations(state.semanticDecorationIds, []);
    return;
  }

  const seen = new Set<string>();
  const decorations = [];
  for (const entry of entries) {
    let className = "shader-viewer-semantic-macro";
    if (entry.kind === "function") {
      className = entry.isDefinition
        ? "shader-viewer-semantic-function-definition"
        : "shader-viewer-semantic-function";
    } else if (entry.kind === "struct") {
      className = entry.isDefinition
        ? "shader-viewer-semantic-struct-definition"
        : "shader-viewer-semantic-struct";
    } else {
      className = entry.isDefinition
        ? "shader-viewer-semantic-macro-definition"
        : "shader-viewer-semantic-macro";
    }
    const key = `${className}:${entry.range.start.line}:${entry.range.start.col}:${entry.range.end.line}:${entry.range.end.col}`;
    if (seen.has(key)) continue;
    seen.add(key);
    decorations.push({
      range: toMonacoRange(state.monaco, entry.range),
      options: {
        inlineClassName: className,
      },
    });
  }

  state.semanticDecorationIds = state.editor.deltaDecorations(state.semanticDecorationIds, decorations);
}

function symbolKindToMonaco(kind: string, monaco: MonacoLike): number {
  const map: Record<string, number> = {
    include: monaco.languages.SymbolKind.File,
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

function getSymbolAtPosition(
  state: ViewerRuntimeState,
  model: any,
  position: { lineNumber: number; column: number },
): ViewerSymbol | null {
  const fileId = getFileIdFromModel(model);
  const includeSymbol = findIncludeSymbolAtOrNearPosition(state, fileId, position);
  if (includeSymbol) {
    return includeSymbol;
  }

  const word = getWord(model, position);
  if (!word) return null;
  return closestSymbolByName(state.symbolsByName.get(word) || [], fileId, position.lineNumber);
}

async function goToDefinitionFromPosition(
  state: ViewerRuntimeState,
  position: { lineNumber: number; column: number },
): Promise<boolean> {
  const model = state.editor.getModel();
  if (!model) return false;
  const fileId = getFileIdFromModel(model);

  const payload = await loadFilePayload(state, fileId);
  const includeAtPosition = findIncludeAtOrNearPosition(payload.includes, position);
  if (includeAtPosition && state.fileEntriesById.has(includeAtPosition.target)) {
    const includeSymbol = findIncludeSymbolAtOrNearPosition(state, fileId, position);
    await navigateToRange(state, includeAtPosition.target, lineRange(1, 1), {
      symbolId: includeSymbol?.symbolId,
      updateUrl: true,
    });
    return true;
  }

  const symbol = getSymbolAtPosition(state, model, position);
  if (!symbol || symbol.fileId === "__builtin__") return false;

  await navigateToRange(state, symbol.fileId, symbol.range, {
    symbolId: symbol.symbolId,
    updateUrl: true,
  });
  return true;
}

function focusReferencesForCurrentSymbol(state: ViewerRuntimeState): boolean {
  const model = state.editor.getModel();
  const position = state.editor.getPosition();
  if (!model || !position) return false;
  const fileId = getFileIdFromModel(model);

  const includeSymbol = findIncludeSymbolAtOrNearPosition(state, fileId, position);
  if (includeSymbol) {
    state.activeSymbolId = includeSymbol.symbolId;
    updateReferencesPanel(state);
    updateReferenceDecorations(state);
    state.refsListEl.scrollTop = 0;
    return true;
  }

  const symbol = getSymbolAtPosition(state, model, position);
  if (!symbol) return false;
  state.activeSymbolId = symbol.symbolId;
  updateReferencesPanel(state);
  updateReferenceDecorations(state);
  state.refsListEl.scrollTop = 0;
  return true;
}

function setOutlineCollapsed(state: ViewerRuntimeState, collapsed: boolean): void {
  state.isOutlineCollapsed = collapsed;
  state.shellEl.classList.toggle("is-outline-collapsed", collapsed);
  state.outlineToggleButtonEl.textContent = collapsed ? ">" : "<";
  const label = collapsed ? "Expand outline panel" : "Collapse outline panel";
  state.outlineToggleButtonEl.setAttribute("aria-label", label);
  state.outlineToggleButtonEl.setAttribute("aria-expanded", collapsed ? "false" : "true");
  state.outlineToggleButtonEl.title = label;
}

function registerLayoutControls(state: ViewerRuntimeState): void {
  state.outlineToggleButtonEl.addEventListener("click", () => {
    setOutlineCollapsed(state, !state.isOutlineCollapsed);
  });
  // Default to collapsed to maximize code viewport space.
  setOutlineCollapsed(state, true);
}

async function navigateHistory(state: ViewerRuntimeState, direction: "back" | "forward"): Promise<void> {
  if (direction === "back") {
    const target = state.navBack.pop();
    if (!target) {
      updateNavigationButtons(state);
      return;
    }
    if (state.currentNav) state.navForward.push(state.currentNav);
    state.currentNav = target;
    updateNavigationButtons(state);
    await navigateToRange(state, target.fileId, target.range, {
      symbolId: target.symbolId,
      refId: target.refId,
      updateUrl: true,
      trackHistory: false,
    });
    return;
  }

  const target = state.navForward.pop();
  if (!target) {
    updateNavigationButtons(state);
    return;
  }
  if (state.currentNav) state.navBack.push(state.currentNav);
  state.currentNav = target;
  updateNavigationButtons(state);
  await navigateToRange(state, target.fileId, target.range, {
    symbolId: target.symbolId,
    refId: target.refId,
    updateUrl: true,
    trackHistory: false,
  });
}

function registerNavigationControls(state: ViewerRuntimeState): void {
  state.navBackButtonEl.addEventListener("click", () => {
    void navigateHistory(state, "back");
  });
  state.navForwardButtonEl.addEventListener("click", () => {
    void navigateHistory(state, "forward");
  });
  updateNavigationButtons(state);
}

async function navigateFromLegacyAnchor(state: ViewerRuntimeState, rawHash: string): Promise<boolean> {
  const hash = rawHash.replace(/^#/, "");
  if (!hash) return false;

  const symbolId = state.legacyAnchorToSymbolId.get(hash);
  if (symbolId) {
    const symbol = state.symbolsById.get(symbolId);
    if (!symbol || symbol.fileId === "__builtin__") return false;
    await navigateToRange(state, symbol.fileId, symbol.range, {
      symbolId: symbol.symbolId,
      updateUrl: true,
    });
    return true;
  }

  const lineMatch = /-l(\d+)$/.exec(hash);
  if (!lineMatch) return false;
  const line = Number(lineMatch[1]);
  if (!Number.isFinite(line) || line <= 0) return false;

  const url = new URL(window.location.href);
  const fileIdFromQuery = url.searchParams.get("file");
  const fallbackFileId = state.root.dataset.fileId || fileIdFromQuery || state.currentFileId || "";
  if (!fallbackFileId) return false;
  await navigateToRange(state, fallbackFileId, lineRange(line, 1), { updateUrl: true });
  return true;
}

function registerLegacyAnchorBridge(state: ViewerRuntimeState): void {
  const onAnchorClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement | null;
    const anchor = target?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
    if (!anchor) return;
    const raw = anchor.getAttribute("href") || "";
    const hash = raw.replace(/^#/, "");
    const isLegacy = state.legacyAnchorToSymbolId.has(hash) || /-l\d+$/.test(hash);
    if (!isLegacy) return;

    event.preventDefault();
    event.stopPropagation();
    void navigateFromLegacyAnchor(state, hash);
  };

  const onHashChange = () => {
    void navigateFromLegacyAnchor(state, window.location.hash);
  };

  document.addEventListener("click", onAnchorClick, true);
  window.addEventListener("hashchange", onHashChange);
}

function registerInteractionBindings(state: ViewerRuntimeState): void {
  const { monaco, editor } = state;
  const runGoToDefinition = async () => {
    const position = editor.getPosition();
    if (!position) return;
    await goToDefinitionFromPosition(state, position);
  };
  const runFindReferences = () => {
    focusReferencesForCurrentSymbol(state);
  };

  editor.addAction({
    id: "shader-viewer.go-to-definition-fallback",
    label: "Go to Definition",
    keybindings: [monaco.KeyCode.F12, monaco.KeyCode.F2, monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter],
    precondition: "editorTextFocus",
    run: runGoToDefinition,
  });

  editor.addAction({
    id: "shader-viewer.find-references-fallback",
    label: "Find References",
    keybindings: [
      monaco.KeyMod.Shift | monaco.KeyCode.F12,
      monaco.KeyMod.Shift | monaco.KeyCode.F2,
      monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter,
    ],
    precondition: "editorTextFocus",
    run: runFindReferences,
  });

  state.goDefButtonEl.addEventListener("click", () => {
    void runGoToDefinition();
  });
  state.findRefsButtonEl.addEventListener("click", () => {
    runFindReferences();
  });

  editor.onMouseDown((event: any) => {
    if (event.target?.type !== monaco.editor.MouseTargetType.CONTENT_TEXT) return;
    const browserEvent = event.event?.browserEvent as MouseEvent | undefined;
    const hasTriggerModifier = !!browserEvent && (browserEvent.ctrlKey || browserEvent.metaKey);
    if (!hasTriggerModifier) return;
    if (!event.target.position) return;

    browserEvent.preventDefault();
    browserEvent.stopPropagation();
    void goToDefinitionFromPosition(state, event.target.position);
  });

  window.addEventListener(
    "keydown",
    (event) => {
      const inViewerContext = editor.hasTextFocus() || state.root.contains(document.activeElement);
      if (!inViewerContext) return;

      const isGoToDefinition =
        !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey && (event.key === "F12" || event.key === "F2");
      const isFindReferences =
        !event.ctrlKey && !event.metaKey && !event.altKey && event.shiftKey && (event.key === "F12" || event.key === "F2");
      if (!isGoToDefinition && !isFindReferences) return;

      // Some browsers reserve F12. Use the same in-view fallback flow whenever keydown reaches the page.
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      if (isGoToDefinition) {
        void runGoToDefinition();
      } else {
        runFindReferences();
      }
    },
    true,
  );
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
  updateSemanticDecorations(state);
  updateReferenceDecorations(state);

  if (opts.updateUrl) {
    updateUrl(fileId, { start: { line: 1, col: 1 }, end: { line: 1, col: 1 } });
  }
}

function mountLayout(root: HTMLElement): {
  shellEl: HTMLElement;
  filesListEl: HTMLElement;
  outlineListEl: HTMLElement;
  refsListEl: HTMLElement;
  statusEl: HTMLElement;
  navBackButtonEl: HTMLButtonElement;
  navForwardButtonEl: HTMLButtonElement;
  goDefButtonEl: HTMLButtonElement;
  findRefsButtonEl: HTMLButtonElement;
  outlineToggleButtonEl: HTMLButtonElement;
  editorEl: HTMLElement;
} {
  root.innerHTML = `
    <div class="shader-viewer-shell is-outline-collapsed" data-sv-shell>
      <aside class="shader-viewer-panel shader-viewer-files"><h3>Files</h3><div data-sv-files></div></aside>
      <aside class="shader-viewer-panel shader-viewer-outline">
        <div class="shader-viewer-outline-head">
          <span class="shader-viewer-outline-title">Outline</span>
          <button
            type="button"
            class="shader-viewer-outline-toggle"
            data-sv-outline-toggle
            aria-label="Expand outline panel"
            aria-expanded="false"
            title="Expand outline panel"
          >&gt;</button>
        </div>
        <div data-sv-outline></div>
      </aside>
      <section class="shader-viewer-main">
        <div class="shader-viewer-toolbar">
          <span data-sv-status>Loading...</span>
          <div class="shader-viewer-toolbar-actions">
            <button type="button" class="shader-viewer-toolbar-btn" data-sv-nav-back title="Back">Back</button>
            <button type="button" class="shader-viewer-toolbar-btn" data-sv-nav-forward title="Forward">Forward</button>
            <button type="button" class="shader-viewer-toolbar-btn" data-sv-go-def>Go To Definition</button>
            <button type="button" class="shader-viewer-toolbar-btn" data-sv-find-refs>Find References</button>
            <span class="shader-viewer-hint">Definition: F12 or F2 / Ctrl(Cmd)+Click / Ctrl(Cmd)+Enter</span>
          </div>
        </div>
        <div class="shader-viewer-editor" data-sv-editor></div>
        <div class="shader-viewer-panel shader-viewer-refs"><h3>References</h3><div data-sv-refs></div></div>
      </section>
    </div>
  `;
  return {
    shellEl: root.querySelector<HTMLElement>("[data-sv-shell]")!,
    filesListEl: root.querySelector<HTMLElement>("[data-sv-files]")!,
    outlineListEl: root.querySelector<HTMLElement>("[data-sv-outline]")!,
    refsListEl: root.querySelector<HTMLElement>("[data-sv-refs]")!,
    statusEl: root.querySelector<HTMLElement>("[data-sv-status]")!,
    navBackButtonEl: root.querySelector<HTMLButtonElement>("[data-sv-nav-back]")!,
    navForwardButtonEl: root.querySelector<HTMLButtonElement>("[data-sv-nav-forward]")!,
    goDefButtonEl: root.querySelector<HTMLButtonElement>("[data-sv-go-def]")!,
    findRefsButtonEl: root.querySelector<HTMLButtonElement>("[data-sv-find-refs]")!,
    outlineToggleButtonEl: root.querySelector<HTMLButtonElement>("[data-sv-outline-toggle]")!,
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
        const currentFileId = getFileIdFromModel(model);
        const payload = await loadFilePayload(state, currentFileId);
        const includeAtPosition = findIncludeAtOrNearPosition(payload.includes, position);
        if (includeAtPosition && state.fileEntriesById.has(includeAtPosition.target)) {
          await ensureModel(state, includeAtPosition.target);
          return [
            {
              uri: state.modelByFileId.get(includeAtPosition.target).uri,
              range: toMonacoRange(monaco, lineRange(1, 1)),
            },
          ];
        }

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
      provideHover: async (model: any, position: any) => {
        const fileId = getFileIdFromModel(model);
        const includeSymbol = findIncludeSymbolAtOrNearPosition(state, fileId, position);
        if (includeSymbol) {
          const payload = await loadFilePayload(state, fileId);
          const includeAtPosition = findIncludeAtOrNearPosition(payload.includes, position);
          if (includeAtPosition) {
            const status = state.fileEntriesById.has(includeAtPosition.target) ? "Indexed target" : "Unresolved target";
            return {
              range: toMonacoRange(monaco, includeAtPosition.range),
              contents: [
                { value: `**include** \`${includeAtPosition.literal}\`` },
                { value: `**target** \`${includeAtPosition.target}\`` },
                { value: `_${status}_` },
              ],
            };
          }
        }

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
    shellEl: ui.shellEl,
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
    navBackButtonEl: ui.navBackButtonEl,
    navForwardButtonEl: ui.navForwardButtonEl,
    goDefButtonEl: ui.goDefButtonEl,
    findRefsButtonEl: ui.findRefsButtonEl,
    outlineToggleButtonEl: ui.outlineToggleButtonEl,
    currentFileId: "",
    activeSymbolId: null,
    isOutlineCollapsed: true,
    navBack: [],
    navForward: [],
    currentNav: null,
    flashDecorationIds: [],
    refDecorationIds: [],
    semanticDecorationIds: [],
    semanticHighlightsByFileId: new Map(),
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
  for (const symbol of chunk.symbols) {
    if (symbol.kind !== "function" && symbol.kind !== "macro" && symbol.kind !== "struct") continue;
    const refs = state.referencesBySymbolId.get(symbol.symbolId) || [];
    for (const ref of refs) {
      if (ref.fileId === "__builtin__") continue;
      const highlightRange =
        ref.isDefinition && symbol.kind === "struct"
          ? {
              start: { line: ref.range.start.line, col: ref.range.start.col },
              end: {
                line: ref.range.start.line,
                col: ref.range.start.col + symbol.name.length,
              },
            }
          : ref.range;
      const entries = state.semanticHighlightsByFileId.get(ref.fileId) || [];
      entries.push({
        kind: symbol.kind,
        range: highlightRange,
        isDefinition: ref.isDefinition,
      });
      state.semanticHighlightsByFileId.set(ref.fileId, entries);
    }
  }

  await registerProviders(state);
  registerLayoutControls(state);
  registerNavigationControls(state);
  registerInteractionBindings(state);
  registerLegacyAnchorBridge(state);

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
  const initialSymbolId = qSymbol || null;

  if (qRef && initialSymbolId) {
    const ref = (state.referencesBySymbolId.get(initialSymbolId) || []).find((r) => r.refId === qRef);
    if (ref) {
      await navigateToRange(state, ref.fileId, ref.range, {
        symbolId: ref.symbolId,
        refId: ref.refId,
        updateUrl: true,
        trackHistory: false,
      });
    }
  } else if (initialSymbolId) {
    const symbol = state.symbolsById.get(initialSymbolId);
    if (symbol && symbol.fileId !== "__builtin__") {
      await navigateToRange(state, symbol.fileId, symbol.range, {
        symbolId: symbol.symbolId,
        updateUrl: true,
        trackHistory: false,
      });
    }
  } else if (qLine > 0) {
    await navigateToRange(
      state,
      state.currentFileId,
      lineRange(qLine, qCol),
      { updateUrl: true, trackHistory: false },
    );
  } else if (hash) {
    await navigateFromLegacyAnchor(state, hash);
  }

  if (!state.currentNav) {
    state.currentNav = captureCurrentEditorEntry(state);
    updateNavigationButtons(state);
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
