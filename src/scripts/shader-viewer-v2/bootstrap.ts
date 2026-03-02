import { loadMonacoFromCdn } from "../shader-viewer/monaco-cdn";
import type {
  ViewerV2Binding,
  ViewerV2DomainKind,
  ViewerV2Diagnostic,
  ViewerV2FilePayload,
  ViewerV2Location,
  ViewerV2Manifest,
  ViewerV2OutlineItem,
  ViewerV2Reference,
  ViewerV2SemanticTokens,
  ViewerV2Symbol,
  ViewerV2TypeRef,
} from "./types";
import type { UnityLanguageCatalog } from "./language/catalog";
import { loadUnityLanguageCatalog } from "./language/catalog";
import { registerShaderV2Languages } from "./language/monaco-languages";
import { ShaderViewerV2LsClient } from "./ls/client";
import { loadProjectSymbolsWithCache, type ViewerV2SymbolLoadProgress } from "./symbol-index-loader";
import { createDocumentState } from "./state/document-state";
import { createInitialUiState } from "./state/ui-state";
import { mountViewerV2Layout } from "./ui/layout";
import { renderFilesPanel } from "./ui/files-panel";
import { renderOutlinePanel } from "./ui/outline-panel";

type MonacoLike = any;

type ViewerV2NavigationEntry = {
  fileId: string;
  line: number;
  col: number;
};

type RuntimeState = {
  root: HTMLElement;
  monaco: MonacoLike;
  editor: any;
  manifest: ViewerV2Manifest;
  layout: ReturnType<typeof mountViewerV2Layout>;
  lsClient: ShaderViewerV2LsClient;
  documentState: ReturnType<typeof createDocumentState>;
  uiState: ReturnType<typeof createInitialUiState>;
  modelByFileId: Map<string, any>;
  modelFileIdByUri: Map<string, string>;
  modelVersionByFileId: Map<string, number>;
  filePayloadPromises: Map<string, Promise<ViewerV2FilePayload>>;
  diagnosticsByFileId: Map<string, ViewerV2Diagnostic[]>;
  updateTimers: Map<string, number>;
  updateInFlightByFileId: Map<string, Promise<void>>;
  indexedWorkerDocsByFileId: Set<string>;
  includeTargetsBySource: Map<string, Set<string>>;
  includePreloadPromises: Map<string, Promise<void>>;
  projectSymbolsReady: boolean;
  projectSymbolsFailed: boolean;
  projectSymbolCount: number;
  projectReferenceCount: number;
  projectChunkCount: number;
  navBack: ViewerV2NavigationEntry[];
  navForward: ViewerV2NavigationEntry[];
  currentNav: ViewerV2NavigationEntry | null;
};

const SEMANTIC_TOKEN_LEGEND = {
  tokenTypes: [
    "namespace",
    "type",
    "struct",
    "function",
    "variable",
    "parameter",
    "property",
    "macro",
    "keyword",
    "string",
    "number",
  ],
  tokenModifiers: ["declaration", "readonly", "static", "defaultLibrary"],
} as const;

function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderBootstrapError(root: HTMLElement, reason: string): void {
  root.innerHTML = `
    <main class="shader-viewer-ide-error-wrap">
      <p class="shader-viewer-error">Shader Viewer V2 bootstrap failed: ${escapeHtml(reason)}</p>
    </main>
  `;
}

function toMonacoRange(monaco: MonacoLike, range: { start: { line: number; col: number }; end: { line: number; col: number } }) {
  return new monaco.Range(range.start.line, range.start.col, range.end.line, range.end.col);
}

function toWorkerPosition(position: { lineNumber: number; column: number }) {
  return { line: position.lineNumber, col: position.column };
}

function safeSessionStorageGet(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSessionStorageSet(key: string, value: string): void {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Ignore storage failures in private mode or strict browser settings.
  }
}

function setStatus(state: RuntimeState, text: string): void {
  state.layout.toolbarStatusEl.textContent = text;
}

function buildIncludeTargetsBySource(manifest: ViewerV2Manifest): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>();
  for (const edge of manifest.includeGraph || []) {
    const source = edge.sourceFileId || edge.fileId || "";
    const target = edge.target || "";
    if (!source || !target) continue;
    const set = map.get(source) || new Set<string>();
    set.add(target);
    map.set(source, set);
  }
  return map;
}

function collectTransitiveIncludeTargets(
  includeTargetsBySource: Map<string, Set<string>>,
  rootFileId: string,
  maxTargets = 220,
): string[] {
  const out = new Set<string>();
  const queue = [...(includeTargetsBySource.get(rootFileId) || [])];
  while (queue.length > 0 && out.size < maxTargets) {
    const next = queue.shift() || "";
    if (!next || out.has(next)) continue;
    out.add(next);
    const children = includeTargetsBySource.get(next);
    if (!children) continue;
    for (const child of children) queue.push(child);
  }
  return [...out];
}

function applyEditorModeState(state: RuntimeState, announce = false): void {
  state.editor.updateOptions({
    readOnly: !state.uiState.isEditable,
    domReadOnly: !state.uiState.isEditable,
    renderValidationDecorations: state.uiState.isEditable ? "on" : "off",
    "semanticHighlighting.enabled": true,
  });
  state.layout.modeToggleEl.textContent = state.uiState.isEditable ? "Edit" : "View";
  if (announce) {
    setStatus(state, state.uiState.isEditable ? "Edit mode enabled." : "View mode enabled.");
  }
}

function formatCompactBytes(bytes: number): string {
  const safe = Math.max(0, Number(bytes || 0));
  if (safe < 1024) return `${safe} B`;
  if (safe < 1024 * 1024) return `${(safe / 1024).toFixed(1)} KB`;
  return `${(safe / (1024 * 1024)).toFixed(2)} MB`;
}

function buildFileStatus(state: RuntimeState, fileId: string, lineCount: number): string {
  if (state.projectSymbolsReady) {
    return `${fileId} (${lineCount} lines)`;
  }
  if (state.projectSymbolsFailed) {
    return `${fileId} (${lineCount} lines) · symbols unavailable`;
  }
  return `${fileId} (${lineCount} lines) · symbols loading...`;
}

function setFileStatus(state: RuntimeState, fileId: string, lineCount: number): void {
  setStatus(state, buildFileStatus(state, fileId, lineCount));
}

function refreshActiveFileStatus(state: RuntimeState): void {
  const fileId = state.documentState.currentFileId;
  if (!fileId) return;
  const model = state.modelByFileId.get(fileId);
  if (!model) return;
  setFileStatus(state, fileId, model.getLineCount());
}

function scheduleActiveFileStatusRefresh(state: RuntimeState, delayMs: number): void {
  window.setTimeout(() => {
    refreshActiveFileStatus(state);
  }, Math.max(0, delayMs));
}

function showLoadingPopup(state: RuntimeState, title: string, detail: string): void {
  state.layout.loadingTitleEl.textContent = title;
  state.layout.loadingDetailEl.textContent = detail;
  state.layout.loadingEl.hidden = false;
}

function hideLoadingPopup(state: RuntimeState): void {
  state.layout.loadingEl.hidden = true;
}

function updateLoadingPopupFromProgress(state: RuntimeState, progress: ViewerV2SymbolLoadProgress): void {
  const title = progress.phase === "index" ? "Loading Symbol Index" : "Loading Project Symbols";
  const bytesLabel =
    progress.totalBytes > 0 ? ` · ${formatCompactBytes(progress.loadedBytes)} / ${formatCompactBytes(progress.totalBytes)}` : "";
  const chunksLabel =
    progress.totalChunks > 0 ? ` · chunks ${progress.loadedChunks}/${progress.totalChunks}` : "";
  const detail = `${progress.message || "Loading..."}${chunksLabel}${bytesLabel}`;
  showLoadingPopup(state, title, detail);
}

function applyPanelCollapseState(state: RuntimeState): void {
  state.layout.shellEl.classList.toggle("is-files-collapsed", state.uiState.filesCollapsed);
  state.layout.shellEl.classList.toggle("is-outline-collapsed", state.uiState.outlineCollapsed);
  state.layout.filesToggleButtonEl.textContent = state.uiState.filesCollapsed ? "▶" : "◀";
  state.layout.outlineToggleButtonEl.textContent = state.uiState.outlineCollapsed ? "◀" : "▶";
  // Grid track changes can cause transient cursor-hit mismatch until editor layout settles.
  window.requestAnimationFrame(() => {
    state.editor.layout();
  });
}

function getModelFileId(state: RuntimeState, model: any): string {
  const uri = String(model?.uri || "");
  const fileId = state.modelFileIdByUri.get(uri);
  if (!fileId) {
    throw new Error(`Unmapped model uri: ${uri}`);
  }
  return fileId;
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`failed to load ${url} (${response.status})`);
  }
  return (await response.json()) as T;
}

async function loadManifest(versionDir: string): Promise<ViewerV2Manifest> {
  return fetchJson<ViewerV2Manifest>(`/generated/${versionDir}/viewer-v2/manifest.json`);
}

function toModelUri(monaco: MonacoLike, fileId: string): any {
  return monaco.Uri.parse(`inmemory://shader-v2/${encodeURIComponent(fileId)}`);
}

async function loadFilePayload(state: RuntimeState, fileId: string): Promise<ViewerV2FilePayload> {
  const cached = state.documentState.filePayloadCache.get(fileId);
  if (cached) return cached;
  const pending = state.filePayloadPromises.get(fileId);
  if (pending) return pending;

  const entry = state.documentState.filesById.get(fileId);
  if (!entry) {
    throw new Error(`Unknown fileId: ${fileId}`);
  }

  const promise = fetchJson<ViewerV2FilePayload>(entry.filePath).then((payload) => {
    state.documentState.filePayloadCache.set(fileId, payload);
    state.filePayloadPromises.delete(fileId);
    return payload;
  });
  state.filePayloadPromises.set(fileId, promise);
  return promise;
}

async function ensureModel(state: RuntimeState, fileId: string): Promise<any> {
  const existing = state.modelByFileId.get(fileId);
  if (existing) return existing;

  const entry = state.documentState.filesById.get(fileId);
  if (!entry) {
    throw new Error(`Unknown file entry: ${fileId}`);
  }
  const payload = await loadFilePayload(state, fileId);
  const sessionKey = state.documentState.sessionStoragePrefix + fileId;
  const sessionValue = safeSessionStorageGet(sessionKey);
  const source = typeof sessionValue === "string" ? sessionValue : payload.source;
  const uri = toModelUri(state.monaco, fileId);
  const model = state.monaco.editor.getModel(uri) || state.monaco.editor.createModel(source, entry.language, uri);
  state.modelByFileId.set(fileId, model);
  state.modelFileIdByUri.set(String(model.uri), fileId);
  state.modelVersionByFileId.set(fileId, 1);
  await state.lsClient.request("openDocument", {
    fileId,
    language: entry.language,
    source: String(model.getValue() || ""),
    version: 1,
  });
  state.indexedWorkerDocsByFileId.add(fileId);
  return model;
}

async function ensureWorkerDocumentIndexed(state: RuntimeState, fileId: string): Promise<void> {
  if (state.indexedWorkerDocsByFileId.has(fileId)) return;
  if (state.modelByFileId.has(fileId)) {
    state.indexedWorkerDocsByFileId.add(fileId);
    return;
  }
  const entry = state.documentState.filesById.get(fileId);
  if (!entry) return;
  const payload = await loadFilePayload(state, fileId);
  await state.lsClient.request("openDocument", {
    fileId,
    language: entry.language,
    source: String(payload.source || ""),
    version: 1,
  });
  state.indexedWorkerDocsByFileId.add(fileId);
}

async function preloadIncludeDocumentsForFile(state: RuntimeState, fileId: string): Promise<void> {
  const existing = state.includePreloadPromises.get(fileId);
  if (existing) return existing;
  const task = (async () => {
    const targets = collectTransitiveIncludeTargets(state.includeTargetsBySource, fileId, 240)
      .filter((target) => target !== fileId);
    const queue = [...targets];
    const workers = Math.max(1, Math.min(4, queue.length));
    const jobs = Array.from({ length: workers }, async () => {
      while (queue.length > 0) {
        const next = queue.shift() || "";
        if (!next) continue;
        try {
          // Pre-index include chain docs in worker to stabilize member completion/definition.
          // Keep this detached from Monaco model creation to limit UI memory growth.
          // eslint-disable-next-line no-await-in-loop
          await ensureWorkerDocumentIndexed(state, next);
        } catch (error) {
          console.warn("[shader-viewer-v2] include preload failed", { fileId: next, error });
        }
      }
    });
    await Promise.all(jobs);
  })();
  state.includePreloadPromises.set(fileId, task);
  await task.finally(() => {
    state.includePreloadPromises.delete(fileId);
  });
}

async function sendDocumentUpdate(state: RuntimeState, fileId: string): Promise<void> {
  const inFlight = state.updateInFlightByFileId.get(fileId);
  if (inFlight) {
    await inFlight;
    return;
  }
  const run = (async () => {
    const model = state.modelByFileId.get(fileId);
    const entry = state.documentState.filesById.get(fileId);
    if (!model || !entry) return;
    const version = (state.modelVersionByFileId.get(fileId) || 0) + 1;
    state.modelVersionByFileId.set(fileId, version);
    const source = String(model.getValue() || "");
    safeSessionStorageSet(state.documentState.sessionStoragePrefix + fileId, source);
    await state.lsClient.request("updateDocument", {
      fileId,
      language: entry.language,
      source,
      version,
    });
  })().finally(() => {
    state.updateInFlightByFileId.delete(fileId);
  });
  state.updateInFlightByFileId.set(fileId, run);
  await run;
}

async function flushPendingDocumentUpdate(state: RuntimeState, fileId: string): Promise<void> {
  const existing = state.updateTimers.get(fileId);
  if (!existing) return;
  window.clearTimeout(existing);
  state.updateTimers.delete(fileId);
  await sendDocumentUpdate(state, fileId);
}

function debounceUpdateDocument(state: RuntimeState, fileId: string): void {
  const existing = state.updateTimers.get(fileId);
  if (existing) {
    window.clearTimeout(existing);
  }
  const timer = window.setTimeout(() => {
    state.updateTimers.delete(fileId);
    void sendDocumentUpdate(state, fileId).catch((error) => {
      console.warn("[shader-viewer-v2] updateDocument failed", { fileId, error });
    });
  }, 160);
  state.updateTimers.set(fileId, timer);
}

function applyDiagnosticsForFile(state: RuntimeState, fileId: string): void {
  const model = state.modelByFileId.get(fileId);
  if (!model) return;
  if (!state.uiState.isEditable) {
    state.monaco.editor.setModelMarkers(model, "shader-viewer-v2", []);
    return;
  }
  const diagnostics = state.diagnosticsByFileId.get(fileId) || [];
  const markers = diagnostics.map((item) => ({
    severity:
      item.severity === "error"
        ? state.monaco.MarkerSeverity.Error
        : item.severity === "warning"
          ? state.monaco.MarkerSeverity.Warning
          : item.severity === "info"
            ? state.monaco.MarkerSeverity.Info
            : state.monaco.MarkerSeverity.Hint,
    code: item.code,
    message: item.message,
    startLineNumber: item.range.start.line,
    startColumn: item.range.start.col,
    endLineNumber: item.range.end.line,
    endColumn: item.range.end.col,
  }));
  state.monaco.editor.setModelMarkers(model, "shader-viewer-v2", markers);
}

function applyAllKnownDiagnostics(state: RuntimeState): void {
  for (const fileId of state.modelByFileId.keys()) {
    applyDiagnosticsForFile(state, fileId);
  }
}

async function refreshDiagnosticsForOpenDocuments(state: RuntimeState): Promise<void> {
  const fileIds = [...state.modelByFileId.keys()];
  for (const fileId of fileIds) {
    try {
      // Re-resolve diagnostics after project symbol hydration or mode toggles.
      // eslint-disable-next-line no-await-in-loop
      const diagnostics = await state.lsClient.request("getDiagnostics", { fileId });
      state.diagnosticsByFileId.set(fileId, diagnostics);
      applyDiagnosticsForFile(state, fileId);
    } catch (error) {
      console.warn("[shader-viewer-v2] diagnostics refresh failed", { fileId, error });
    }
  }
}

function normalizeNavEntry(fileId: string, line: number, col: number): ViewerV2NavigationEntry {
  return {
    fileId,
    line: Math.max(1, Math.floor(Number(line || 1))),
    col: Math.max(1, Math.floor(Number(col || 1))),
  };
}

function isSameNavEntry(a: ViewerV2NavigationEntry | null, b: ViewerV2NavigationEntry | null): boolean {
  if (!a || !b) return false;
  return a.fileId === b.fileId && a.line === b.line && a.col === b.col;
}

function updateNavigationButtons(state: RuntimeState): void {
  state.layout.navBackEl.disabled = state.navBack.length === 0;
  state.layout.navForwardEl.disabled = state.navForward.length === 0;
}

function pushNavBack(state: RuntimeState, entry: ViewerV2NavigationEntry): void {
  const MAX_NAV_STACK = 240;
  state.navBack.push(entry);
  if (state.navBack.length > MAX_NAV_STACK) {
    state.navBack.splice(0, state.navBack.length - MAX_NAV_STACK);
  }
}

function captureCurrentNavigationEntry(state: RuntimeState): ViewerV2NavigationEntry | null {
  const model = state.editor.getModel();
  const position = state.editor.getPosition();
  if (!model || !position) {
    return state.currentNav;
  }
  try {
    const fileId = getModelFileId(state, model);
    return normalizeNavEntry(fileId, position.lineNumber, position.column);
  } catch {
    return state.currentNav;
  }
}

async function navigateToEntry(
  state: RuntimeState,
  entry: ViewerV2NavigationEntry,
  options?: {
    trackHistory?: boolean;
    clearForward?: boolean;
  },
): Promise<void> {
  const normalized = normalizeNavEntry(entry.fileId, entry.line, entry.col);
  if (options?.trackHistory) {
    const current = captureCurrentNavigationEntry(state);
    if (current && !isSameNavEntry(current, normalized)) {
      pushNavBack(state, current);
      if (options?.clearForward !== false) {
        state.navForward = [];
      }
    }
  }
  await openFile(state, normalized.fileId, normalized.line, normalized.col);
  state.currentNav = normalized;
  updateNavigationButtons(state);
}

async function navigateHistory(state: RuntimeState, direction: "back" | "forward"): Promise<void> {
  const current = captureCurrentNavigationEntry(state);
  if (direction === "back") {
    const target = state.navBack.pop() || null;
    if (!target) {
      updateNavigationButtons(state);
      return;
    }
    if (current && !isSameNavEntry(current, target)) {
      state.navForward.push(current);
    }
    await navigateToEntry(state, target, { trackHistory: false, clearForward: false });
    return;
  }

  const target = state.navForward.pop() || null;
  if (!target) {
    updateNavigationButtons(state);
    return;
  }
  if (current && !isSameNavEntry(current, target)) {
    pushNavBack(state, current);
  }
  await navigateToEntry(state, target, { trackHistory: false, clearForward: false });
}

async function openFile(state: RuntimeState, fileId: string, focusLine?: number, focusCol?: number): Promise<void> {
  const model = await ensureModel(state, fileId);
  void preloadIncludeDocumentsForFile(state, fileId);
  state.editor.setModel(model);
  state.documentState.currentFileId = fileId;
  const line = Math.max(1, focusLine || 1);
  const col = Math.max(1, focusCol || 1);
  state.editor.revealPositionInCenter({ lineNumber: line, column: col });
  state.editor.setPosition({ lineNumber: line, column: col });
  state.editor.focus();
  state.currentNav = normalizeNavEntry(fileId, line, col);

  const outline = await state.lsClient.request("getDocumentSymbols", { fileId });
  renderOutlinePanel({
    outline,
    listEl: state.layout.outlineListEl,
    onSelect: (nextLine, nextCol) => {
      state.editor.revealPositionInCenter({ lineNumber: nextLine, column: nextCol });
      state.editor.setPosition({ lineNumber: nextLine, column: nextCol });
      state.editor.focus();
    },
  });

  renderFilesPanel({
    files: state.manifest.files,
    query: state.uiState.filesQuery,
    activeFileId: fileId,
    listEl: state.layout.filesListEl,
    emptyEl: state.layout.filesEmptyEl,
    onSelect: (nextFileId) => {
      void openFile(state, nextFileId);
    },
  });

  setFileStatus(state, fileId, model.getLineCount());
  applyDiagnosticsForFile(state, fileId);
  updateNavigationButtons(state);
}

function resolveInitialFileId(state: RuntimeState): string {
  const fromDataset = state.root.dataset.fileId || "";
  if (fromDataset && state.documentState.filesById.has(fromDataset)) return fromDataset;
  if (state.manifest.initialFileId && state.documentState.filesById.has(state.manifest.initialFileId)) {
    return state.manifest.initialFileId;
  }
  const first = state.manifest.files[0]?.fileId;
  if (!first) {
    throw new Error("No files found in viewer-v2 manifest");
  }
  return first;
}

function toProjectFileDescriptors(manifest: ViewerV2Manifest): Array<{
  fileId: string;
  language: "hlsl" | "shaderlab";
  lineCount: number;
}> {
  return manifest.files.map((file) => ({
    fileId: file.fileId,
    language: file.language,
    lineCount: file.lineCount,
  }));
}

async function configureProjectState(
  state: RuntimeState,
  catalog: UnityLanguageCatalog,
  payload: {
    domains: Record<ViewerV2DomainKind, { symbols: ViewerV2Symbol[]; references: ViewerV2Reference[] }>;
    types: ViewerV2TypeRef[];
    bindings: ViewerV2Binding[];
  },
): Promise<void> {
  // Snapshot-replace project index in worker.
  // This keeps the main thread simple and allows reconfigure after background symbol hydration.
  await state.lsClient.request("configureProject", {
    schemaVersion: "3.0",
    catalog,
    files: toProjectFileDescriptors(state.manifest),
    domains: payload.domains,
    types: payload.types,
    bindings: payload.bindings,
    includeGraph: state.manifest.includeGraph,
  });
}

async function hydrateProjectSymbolsInBackground(state: RuntimeState, catalog: UnityLanguageCatalog): Promise<void> {
  // Non-blocking initialization: editor is already usable while project-wide symbols stream in.
  showLoadingPopup(state, "Loading Project Symbols", "Preparing project symbol chunks...");
  try {
    const loaded = await loadProjectSymbolsWithCache(state.manifest, (progress) => {
      updateLoadingPopupFromProgress(state, progress);
    });

    await configureProjectState(state, catalog, {
      domains: loaded.domains,
      types: loaded.types,
      bindings: loaded.bindings,
    });

    state.projectSymbolsReady = true;
    state.projectSymbolsFailed = false;
    state.projectSymbolCount = loaded.symbolCount;
    state.projectReferenceCount = loaded.referenceCount;
    state.projectChunkCount = loaded.chunkCount;
    hideLoadingPopup(state);

    const sourceLabel = loaded.source === "schema-3.0" ? `${loaded.chunkCount} chunks` : loaded.source;
    setStatus(
      state,
      `Symbols ready · ${loaded.symbolCount} symbols · ${loaded.referenceCount} refs · ${sourceLabel}`,
    );
    if (state.uiState.isEditable) {
      void refreshDiagnosticsForOpenDocuments(state);
    }
    scheduleActiveFileStatusRefresh(state, 1400);
  } catch (error) {
    state.projectSymbolsReady = false;
    state.projectSymbolsFailed = true;
    state.projectSymbolCount = 0;
    state.projectReferenceCount = 0;
    state.projectChunkCount = 0;
    hideLoadingPopup(state);
    const message = error instanceof Error ? error.message : String(error);
    setStatus(state, `Symbol load failed · ${message}`);
    scheduleActiveFileStatusRefresh(state, 1800);
    console.warn("[shader-viewer-v2] symbol chunk loading failed", error);
  }
}

async function registerProviders(state: RuntimeState): Promise<void> {
  const monaco = state.monaco;
  const tokenTypeIndex = new Map<string, number>(SEMANTIC_TOKEN_LEGEND.tokenTypes.map((item, index) => [item, index]));
  const tokenModifierIndex = new Map<string, number>(SEMANTIC_TOKEN_LEGEND.tokenModifiers.map((item, index) => [item, index]));

  const encodeSemanticTokens = (payload: ViewerV2SemanticTokens): Uint32Array => {
    const sorted = [...payload.tokens].sort((a, b) => {
      if (a.line !== b.line) return a.line - b.line;
      if (a.startCol !== b.startCol) return a.startCol - b.startCol;
      return a.length - b.length;
    });
    const data: number[] = [];
    let lastLine = 1;
    let lastStart = 1;
    for (const token of sorted) {
      const line = Math.max(1, Math.floor(token.line));
      const startCol = Math.max(1, Math.floor(token.startCol));
      const length = Math.max(1, Math.floor(token.length));
      const type = tokenTypeIndex.get(token.tokenType) ?? tokenTypeIndex.get("variable") ?? 0;
      let modifierMask = 0;
      for (const modifier of token.tokenModifiers || []) {
        const bit = tokenModifierIndex.get(modifier);
        if (bit === undefined) continue;
        modifierMask |= (1 << bit);
      }

      const deltaLine = line - lastLine;
      const deltaStart = deltaLine === 0 ? startCol - lastStart : startCol - 1;
      data.push(deltaLine, Math.max(0, deltaStart), length, type, modifierMask);
      lastLine = line;
      lastStart = startCol;
    }
    return Uint32Array.from(data);
  };

  const languageIds = ["hlsl", "shaderlab"];
  for (const languageId of languageIds) {
    monaco.languages.registerDefinitionProvider(languageId, {
      provideDefinition: async (model: any, position: any) => {
        const fileId = getModelFileId(state, model);
        await preloadIncludeDocumentsForFile(state, fileId);
        await flushPendingDocumentUpdate(state, fileId);
        const locations = await state.lsClient.request("getDefinitions", {
          fileId,
          position: toWorkerPosition(position),
        });
        const resolved = await Promise.all(
          locations.map(async (item) => {
            const targetModel = await ensureModel(state, item.fileId);
            return {
              uri: targetModel.uri,
              range: toMonacoRange(monaco, item.range),
            };
          }),
        );
        return resolved;
      },
    });

    monaco.languages.registerReferenceProvider(languageId, {
      provideReferences: async (model: any, position: any) => {
        const fileId = getModelFileId(state, model);
        await preloadIncludeDocumentsForFile(state, fileId);
        await flushPendingDocumentUpdate(state, fileId);
        const locations = await state.lsClient.request("getReferences", {
          fileId,
          position: toWorkerPosition(position),
        });
        const resolved = await Promise.all(
          locations.map(async (item) => {
            const targetModel = await ensureModel(state, item.fileId);
            return {
              uri: targetModel.uri,
              range: toMonacoRange(monaco, item.range),
            };
          }),
        );
        return resolved;
      },
    });

    monaco.languages.registerHoverProvider(languageId, {
      provideHover: async (model: any, position: any) => {
        const fileId = getModelFileId(state, model);
        await flushPendingDocumentUpdate(state, fileId);
        const hover = await state.lsClient.request("getHover", {
          fileId,
          position: toWorkerPosition(position),
        });
        if (!hover) return null;
        return {
          range: toMonacoRange(monaco, hover.range),
          contents: hover.markdown.map((value) => ({ value })),
        };
      },
    });

    monaco.languages.registerCompletionItemProvider(languageId, {
      triggerCharacters: [".", ":", "[", "#", "_"],
      provideCompletionItems: async (model: any, position: any) => {
        const fileId = getModelFileId(state, model);
        await preloadIncludeDocumentsForFile(state, fileId);
        await flushPendingDocumentUpdate(state, fileId);
        const items = await state.lsClient.request("getCompletions", {
          fileId,
          position: toWorkerPosition(position),
        });
        const suggestions = items.map((item) => ({
          label: item.label,
          kind:
            item.kind === "function"
              ? monaco.languages.CompletionItemKind.Function
              : item.kind === "type"
                ? monaco.languages.CompletionItemKind.Struct
                : item.kind === "field"
                  ? monaco.languages.CompletionItemKind.Field
                  : item.kind === "property"
                    ? monaco.languages.CompletionItemKind.Property
                    : item.kind === "module"
                      ? monaco.languages.CompletionItemKind.Module
                      : item.kind === "snippet"
                        ? monaco.languages.CompletionItemKind.Snippet
                        : item.kind === "variable"
                          ? monaco.languages.CompletionItemKind.Variable
                          : monaco.languages.CompletionItemKind.Keyword,
          insertText: item.insertText || item.label,
          detail: item.detail,
          documentation: item.documentation,
          sortText: item.sortText,
        }));
        return { suggestions };
      },
    });

    monaco.languages.registerSignatureHelpProvider(languageId, {
      signatureHelpTriggerCharacters: ["(", ","],
      signatureHelpRetriggerCharacters: [","],
      provideSignatureHelp: async (model: any, position: any) => {
        const fileId = getModelFileId(state, model);
        await flushPendingDocumentUpdate(state, fileId);
        const help = await state.lsClient.request("getSignatureHelp", {
          fileId,
          position: toWorkerPosition(position),
        });
        if (!help) return { value: null, dispose: () => {} };
        return {
          value: {
            signatures: help.signatures,
            activeSignature: help.activeSignature,
            activeParameter: help.activeParameter,
          },
          dispose: () => {},
        };
      },
    });

    monaco.languages.registerDocumentSymbolProvider(languageId, {
      provideDocumentSymbols: async (model: any) => {
        const fileId = getModelFileId(state, model);
        const symbols = await state.lsClient.request("getDocumentSymbols", { fileId });
        return symbols.map((item: ViewerV2OutlineItem) => ({
          name: item.name,
          detail: item.kind,
          kind:
            item.kind === "function"
              ? monaco.languages.SymbolKind.Function
              : item.kind === "struct"
                ? monaco.languages.SymbolKind.Struct
                : item.kind === "field"
                  ? monaco.languages.SymbolKind.Field
                  : item.kind === "parameter"
                    ? monaco.languages.SymbolKind.Variable
                    : item.kind === "variable"
                      ? monaco.languages.SymbolKind.Variable
                      : item.kind === "macro" || item.kind === "pragma"
                        ? monaco.languages.SymbolKind.Constant
                        : monaco.languages.SymbolKind.Namespace,
          range: toMonacoRange(monaco, item.range),
          selectionRange: toMonacoRange(monaco, item.range),
          children: [],
        }));
      },
    });

    monaco.languages.registerDocumentSemanticTokensProvider(languageId, {
      getLegend: () => ({
        tokenTypes: [...SEMANTIC_TOKEN_LEGEND.tokenTypes],
        tokenModifiers: [...SEMANTIC_TOKEN_LEGEND.tokenModifiers],
      }),
      provideDocumentSemanticTokens: async (model: any) => {
        const fileId = getModelFileId(state, model);
        const semantic = await state.lsClient.request("getSemanticTokens", { fileId });
        return {
          data: encodeSemanticTokens(semantic),
        };
      },
      releaseDocumentSemanticTokens: () => {},
    });
  }
}

async function maybeNavigateToLocation(
  state: RuntimeState,
  locations: ViewerV2Location[],
  options?: { trackHistory?: boolean },
): Promise<void> {
  if (locations.length === 0) return;
  const first = [...locations].sort((a, b) => (b.score || 0) - (a.score || 0))[0];
  await navigateToEntry(
    state,
    normalizeNavEntry(first.fileId, first.range.start.line, first.range.start.col),
    { trackHistory: options?.trackHistory === true, clearForward: true },
  );
}

function registerEditorCommands(state: RuntimeState): void {
  const monaco = state.monaco;
  const runGoToDefinition = async () => {
    const model = state.editor.getModel();
    const position = state.editor.getPosition();
    if (!model || !position) return;
    const fileId = getModelFileId(state, model);
    await preloadIncludeDocumentsForFile(state, fileId);
    await flushPendingDocumentUpdate(state, fileId);
    const locations = await state.lsClient.request("getDefinitions", {
      fileId,
      position: toWorkerPosition(position),
    });
    await maybeNavigateToLocation(state, locations, { trackHistory: true });
  };

  const runUndo = () => {
    if (!state.uiState.isEditable) return;
    state.editor.trigger("keyboard", "undo", null);
  };

  const runRedo = () => {
    if (!state.uiState.isEditable) return;
    state.editor.trigger("keyboard", "redo", null);
  };

  state.editor.addCommand(monaco.KeyCode.F12, () => {
    void runGoToDefinition();
  });
  state.editor.addCommand(monaco.KeyCode.F2, () => {
    void runGoToDefinition();
  });
  state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
    void runGoToDefinition();
  });
  state.editor.addCommand(monaco.KeyMod.Alt | monaco.KeyCode.LeftArrow, () => {
    void navigateHistory(state, "back");
  });
  state.editor.addCommand(monaco.KeyMod.Alt | monaco.KeyCode.RightArrow, () => {
    void navigateHistory(state, "forward");
  });
  state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyZ, () => {
    runUndo();
  });
  state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyZ, () => {
    runRedo();
  });
  state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyY, () => {
    runRedo();
  });
  state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Space, () => {
    state.editor.trigger("keyboard", "editor.action.triggerSuggest", {});
  });

  state.editor.onMouseDown((event: any) => {
    if (event.target?.type !== monaco.editor.MouseTargetType.CONTENT_TEXT) return;
    const browserEvent = event.event?.browserEvent as MouseEvent | undefined;
    const hasModifier = !!browserEvent && (browserEvent.ctrlKey || browserEvent.metaKey);
    if (!hasModifier || !event.target.position) return;
    browserEvent.preventDefault();
    browserEvent.stopPropagation();
    state.editor.setPosition(event.target.position);
    void runGoToDefinition();
  });

  window.addEventListener(
    "keydown",
    (event) => {
      const inViewerContext = state.editor.hasTextFocus() || state.root.contains(document.activeElement);
      if (!inViewerContext) return;

      const isGoDef = !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey
        && (event.key === "F12" || event.key === "F2");
      const isHistoryBack = event.altKey && !event.shiftKey && !event.ctrlKey && !event.metaKey && event.key === "ArrowLeft";
      const isHistoryForward = event.altKey && !event.shiftKey && !event.ctrlKey && !event.metaKey && event.key === "ArrowRight";
      if (!isGoDef && !isHistoryBack && !isHistoryForward) return;

      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      if (isGoDef) {
        void runGoToDefinition();
      } else if (isHistoryBack) {
        void navigateHistory(state, "back");
      } else {
        void navigateHistory(state, "forward");
      }
    },
    true,
  );

  state.layout.navBackEl.addEventListener("click", () => {
    void navigateHistory(state, "back");
  });
  state.layout.navForwardEl.addEventListener("click", () => {
    void navigateHistory(state, "forward");
  });
  updateNavigationButtons(state);
}

function registerUiBindings(state: RuntimeState): void {
  state.layout.filesSearchInputEl.addEventListener("input", () => {
    state.uiState.filesQuery = state.layout.filesSearchInputEl.value || "";
    renderFilesPanel({
      files: state.manifest.files,
      query: state.uiState.filesQuery,
      activeFileId: state.documentState.currentFileId,
      listEl: state.layout.filesListEl,
      emptyEl: state.layout.filesEmptyEl,
      onSelect: (fileId) => {
        void openFile(state, fileId);
      },
    });
  });

  state.layout.filesToggleButtonEl.addEventListener("click", () => {
    state.uiState.filesCollapsed = !state.uiState.filesCollapsed;
    applyPanelCollapseState(state);
  });

  state.layout.outlineToggleButtonEl.addEventListener("click", () => {
    state.uiState.outlineCollapsed = !state.uiState.outlineCollapsed;
    applyPanelCollapseState(state);
  });

  state.layout.modeToggleEl.addEventListener("click", () => {
    state.uiState.isEditable = !state.uiState.isEditable;
    applyEditorModeState(state, true);
    if (state.uiState.isEditable) {
      void refreshDiagnosticsForOpenDocuments(state);
    } else {
      applyAllKnownDiagnostics(state);
    }
  });

  state.layout.exportButtonEl.addEventListener("click", () => {
    const model = state.editor.getModel();
    if (!model) return;
    const fileId = getModelFileId(state, model);
    const content = String(model.getValue() || "");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileId.split("/").at(-1) || "shader.hlsl";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  });
}

function registerModelSync(state: RuntimeState): void {
  state.editor.onDidChangeModel(() => {
    const model = state.editor.getModel();
    if (!model) return;
    const fileId = getModelFileId(state, model);
    state.documentState.currentFileId = fileId;
    setFileStatus(state, fileId, model.getLineCount());
  });

  state.editor.onDidChangeModelContent(() => {
    const model = state.editor.getModel();
    if (!model) return;
    const fileId = getModelFileId(state, model);
    debounceUpdateDocument(state, fileId);
  });
}

function registerEditorMetricsSync(state: RuntimeState): void {
  const remeasure = () => {
    try {
      // Web-font load is async; force Monaco to re-measure glyph width/line metrics after it settles.
      state.monaco.editor.remeasureFonts?.();
    } catch {
      // Ignore platform-specific font API failures.
    }
    state.editor.layout();
  };

  // Initial pass helps when editor mounts before font rendering stabilizes.
  window.requestAnimationFrame(remeasure);

  const fontSet = (document as any).fonts;
  if (!fontSet) return;

  if (typeof fontSet.ready?.then === "function") {
    fontSet.ready
      .then(() => {
        window.requestAnimationFrame(remeasure);
      })
      .catch(() => {
        // Ignore readiness errors and keep the current metrics.
      });
  }

  if (typeof fontSet.addEventListener === "function") {
    const onFontEvent = () => {
      window.requestAnimationFrame(remeasure);
    };
    fontSet.addEventListener("loadingdone", onFontEvent);
    fontSet.addEventListener("loadingerror", onFontEvent);
  }
}

async function mountSingle(root: HTMLElement): Promise<void> {
  const versionDir = root.dataset.viewerVersion;
  if (!versionDir) {
    throw new Error("Missing data-viewer-version for viewer-v2 root.");
  }

  const [monaco, manifest] = await Promise.all([loadMonacoFromCdn(), loadManifest(versionDir)]);
  const catalog = await loadUnityLanguageCatalog(manifest);

  registerShaderV2Languages(monaco, catalog);
  const layout = mountViewerV2Layout(root);
  const uiState = createInitialUiState(root);
  const editor = monaco.editor.create(layout.editorEl, {
    language: "hlsl",
    theme: "shader-v2-dark",
    minimap: { enabled: true },
    fontFamily: "IBM Plex Mono, Consolas, monospace",
    fontSize: 13,
    scrollBeyondLastLine: false,
    automaticLayout: true,
    readOnly: !uiState.isEditable,
    domReadOnly: !uiState.isEditable,
    tabSize: 2,
    insertSpaces: true,
  });

  const lsClient = new ShaderViewerV2LsClient(new URL("./worker/ls-worker.ts", import.meta.url));
  const documentState = createDocumentState(manifest);
  const state: RuntimeState = {
    root,
    monaco,
    editor,
    manifest,
    layout,
    lsClient,
    documentState,
    uiState,
    modelByFileId: new Map(),
    modelFileIdByUri: new Map(),
    modelVersionByFileId: new Map(),
    filePayloadPromises: new Map(),
    diagnosticsByFileId: new Map(),
    updateTimers: new Map(),
    updateInFlightByFileId: new Map(),
    indexedWorkerDocsByFileId: new Set(),
    includeTargetsBySource: buildIncludeTargetsBySource(manifest),
    includePreloadPromises: new Map(),
    projectSymbolsReady: false,
    projectSymbolsFailed: false,
    projectSymbolCount: 0,
    projectReferenceCount: 0,
    projectChunkCount: 0,
    navBack: [],
    navForward: [],
    currentNav: null,
  };

  lsClient.onDiagnostics((fileId, diagnostics) => {
    state.diagnosticsByFileId.set(fileId, diagnostics);
    applyDiagnosticsForFile(state, fileId);
  });

  // Load editor first with a lightweight index, then hydrate project symbols in background.
  await configureProjectState(state, catalog, {
    domains: {
      macro: { symbols: [], references: [] },
      include: { symbols: [], references: [] },
      type: { symbols: [], references: [] },
      value: { symbols: [], references: [] },
    },
    types: [],
    bindings: [],
  });

  await registerProviders(state);
  registerEditorCommands(state);
  registerUiBindings(state);
  registerModelSync(state);
  registerEditorMetricsSync(state);
  applyEditorModeState(state, false);
  applyPanelCollapseState(state);

  renderFilesPanel({
    files: manifest.files,
    query: "",
    activeFileId: null,
    listEl: layout.filesListEl,
    emptyEl: layout.filesEmptyEl,
    onSelect: (fileId) => {
      void openFile(state, fileId);
    },
  });

  const initialFileId = resolveInitialFileId(state);
  await openFile(state, initialFileId);
  applyAllKnownDiagnostics(state);

  void hydrateProjectSymbolsInBackground(state, catalog);
}

export async function mountShaderCodeViewersV2(roots: HTMLElement[]): Promise<void> {
  for (const root of roots) {
    // Keep each viewer isolated so one failing root doesn't block others.
    try {
      // eslint-disable-next-line no-await-in-loop
      await mountSingle(root);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      renderBootstrapError(root, reason);
      console.error("[shader-viewer-v2]", error);
    }
  }
}
