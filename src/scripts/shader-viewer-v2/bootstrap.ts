import { loadMonacoFromCdn } from "../shader-viewer/monaco-cdn";
import type {
  ViewerV2Diagnostic,
  ViewerV2FilePayload,
  ViewerV2Location,
  ViewerV2Manifest,
  ViewerV2OutlineItem,
  ViewerV2Reference,
  ViewerV2Symbol,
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
  projectSymbolsReady: boolean;
  projectSymbolsFailed: boolean;
  projectSymbolCount: number;
  projectReferenceCount: number;
  projectChunkCount: number;
};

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
  return model;
}

function debounceUpdateDocument(state: RuntimeState, fileId: string): void {
  const existing = state.updateTimers.get(fileId);
  if (existing) {
    window.clearTimeout(existing);
  }
  const timer = window.setTimeout(async () => {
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
  }, 160);
  state.updateTimers.set(fileId, timer);
}

function applyDiagnosticsForFile(state: RuntimeState, fileId: string): void {
  const model = state.modelByFileId.get(fileId);
  if (!model) return;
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

async function openFile(state: RuntimeState, fileId: string, focusLine?: number, focusCol?: number): Promise<void> {
  const model = await ensureModel(state, fileId);
  state.editor.setModel(model);
  state.documentState.currentFileId = fileId;
  const line = Math.max(1, focusLine || 1);
  const col = Math.max(1, focusCol || 1);
  state.editor.revealPositionInCenter({ lineNumber: line, column: col });
  state.editor.setPosition({ lineNumber: line, column: col });
  state.editor.focus();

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
  symbols: ViewerV2Symbol[],
  references: ViewerV2Reference[],
): Promise<void> {
  // Snapshot-replace project index in worker.
  // This keeps the main thread simple and allows reconfigure after background symbol hydration.
  await state.lsClient.request("configureProject", {
    catalog,
    files: toProjectFileDescriptors(state.manifest),
    symbols,
    references,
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

    await configureProjectState(state, catalog, loaded.symbols, loaded.references);

    state.projectSymbolsReady = true;
    state.projectSymbolsFailed = false;
    state.projectSymbolCount = loaded.symbolCount;
    state.projectReferenceCount = loaded.referenceCount;
    state.projectChunkCount = loaded.chunkCount;
    hideLoadingPopup(state);

    const sourceLabel = loaded.source === "legacy-table" ? "legacy fallback" : `${loaded.chunkCount} chunks`;
    setStatus(
      state,
      `Symbols ready · ${loaded.symbolCount} symbols · ${loaded.referenceCount} refs · ${sourceLabel}`,
    );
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
  const languageIds = ["hlsl", "shaderlab"];
  for (const languageId of languageIds) {
    monaco.languages.registerDefinitionProvider(languageId, {
      provideDefinition: async (model: any, position: any) => {
        const fileId = getModelFileId(state, model);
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
  }
}

function maybeNavigateToLocation(state: RuntimeState, locations: ViewerV2Location[]): void {
  if (locations.length === 0) return;
  const first = [...locations].sort((a, b) => (b.score || 0) - (a.score || 0))[0];
  void openFile(state, first.fileId, first.range.start.line, first.range.start.col);
}

function registerEditorCommands(state: RuntimeState): void {
  const monaco = state.monaco;
  state.editor.addCommand(monaco.KeyCode.F12, async () => {
    const model = state.editor.getModel();
    const position = state.editor.getPosition();
    if (!model || !position) return;
    const fileId = getModelFileId(state, model);
    const locations = await state.lsClient.request("getDefinitions", {
      fileId,
      position: toWorkerPosition(position),
    });
    maybeNavigateToLocation(state, locations);
  });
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
    state.editor.updateOptions({ readOnly: !state.uiState.isEditable, domReadOnly: !state.uiState.isEditable });
    state.layout.modeToggleEl.textContent = state.uiState.isEditable ? "Edit" : "View";
    setStatus(state, state.uiState.isEditable ? "Edit mode enabled." : "View mode enabled.");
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
    readOnly: false,
    domReadOnly: false,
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
    projectSymbolsReady: false,
    projectSymbolsFailed: false,
    projectSymbolCount: 0,
    projectReferenceCount: 0,
    projectChunkCount: 0,
  };

  lsClient.onDiagnostics((fileId, diagnostics) => {
    state.diagnosticsByFileId.set(fileId, diagnostics);
    applyDiagnosticsForFile(state, fileId);
  });

  // Load editor first with a lightweight index, then hydrate project symbols in background.
  await configureProjectState(state, catalog, [], []);

  await registerProviders(state);
  registerEditorCommands(state);
  registerUiBindings(state);
  registerModelSync(state);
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
