import { loadMonacoFromCdn } from "../shared/monaco/monaco-cdn";
import type {
  ViewerV2Binding,
  ViewerV2DomainKind,
  ViewerV2Manifest,
  ViewerV2Reference,
  ViewerV2Symbol,
  ViewerV2TypeRef,
} from "./types";
import type { UnityLanguageCatalog } from "./language/catalog";
import { loadUnityLanguageCatalog } from "./language/catalog";
import { registerShaderV2Languages } from "./language/monaco-languages";
import { isLsRequestCancelledError } from "./ls/client";
import {
  loadProjectSymbolsWithCache,
  type ViewerV2SymbolLoadMessages,
  type ViewerV2SymbolLoadProgress,
} from "./symbol-index-loader";
import {
  buildFileStatusMessage,
  buildLoadingPopupContent,
  removeLoadingPopup as removeLoadingPopupUi,
  upsertLoadingPopup,
} from "./viewer/loading-status";
import { getViewerV2Text, type ViewerV2Locale } from "./i18n";
import {
  DEFAULT_HIGHLIGHT_MACRO_PRESET_ID,
  detectHighlightMacroPresetId,
  HIGHLIGHT_EXTERNAL_MACRO_SCHEMA_VERSION,
  HIGHLIGHT_EXTERNAL_MACRO_STORAGE_KEY,
  isBuiltInHighlightMacro,
  normalizeMacroTokenList,
  type HighlightMacroPresetId,
  type PersistedHighlightMacroSettings,
} from "./highlight-macro-controls";
import {
  isEditorWorkbenchPageId,
  resolveViewerV2WorkbenchPageMode,
} from "./state/workbench-state";
import { mountViewerV2Layout } from "./ui/layout";
import {
  type ViewerV2IndexSymbolEntry,
} from "./ui/symbol-index-page";
import {
  buildProjectIndexEntries as buildProjectIndexEntriesFromDomains,
  collectIndexKindOptions,
} from "./index/symbol-index-model";
import {
  resetSymbolIndexQueryCache,
} from "./index/symbol-index-query";
import {
  registerDocsTocResizeObserver,
} from "./docs/toc";
import { refreshTopbarCounter } from "./ui/topbar-counter";
import {
  getVirtualFileById,
  getVirtualFileByPath,
  getVirtualFilePathFromId,
  isVirtualFileId,
  listVirtualWorkspaceFiles,
  type VirtualWorkspaceFile,
} from "./state/virtual-workspace-state";
import { fetchJsonNoStore } from "../shared/http/fetch-json";
import { traceRuntime, traceRuntimeError } from "./runtime-trace";
import {
  buildQuickStartGroups,
} from "./bootstrap/quick-start";
import {
  CODE_VIEWER_TAB_SIZE,
  INDEX_PAGE_MAX_VISIBLE_RESULTS,
  LOADING_POPUP_OWNER_PROJECT_SYMBOLS,
  MAX_EDITOR_ZOOM_PERCENT,
  MIN_EDITOR_ZOOM_PERCENT,
  PREPROCESS_SNAPSHOT_VERIFY_DEBUG_STORAGE_KEY,
  PROJECT_SYMBOL_HYDRATION_DELAY_FALLBACK_MS,
  PROJECT_SYMBOL_HYDRATION_IDLE_TIMEOUT_MS,
  WORKSPACE_EDITOR_TAB_SIZE,
  WORKSPACE_FILE_EXTENSIONS,
  WORKSPACE_IMPORT_EXTENSIONS,
} from "./bootstrap/constants";
import {
  createRuntimeState,
  type RuntimeState,
  markPreciseAnalysisState,
} from "./bootstrap/runtime-state";
import {
  resolveBootstrapRouting,
} from "./bootstrap/routing";
import {
  editorFontSizeFromZoomPercent,
  resolveBootstrapSettings,
  storeEditorZoomPercent,
} from "./bootstrap/settings";
import {
  createHighlightPreprocessController,
  type HighlightPreprocessController,
} from "./bootstrap/highlight-preprocess-controller";
import {
  createWorkbenchController,
  type WorkbenchController,
} from "./bootstrap/workbench-controller";
import {
  createEditorDocumentController,
  type EditorDocumentController,
} from "./bootstrap/editor-document-controller";
import {
  createMonacoRegistrationController,
  type MonacoRegistrationController,
} from "./bootstrap/monaco-registration-controller";
import { createWorkerClients, initializeWorkerClients } from "./bootstrap/worker-clients";
import { getLiveModelForFile } from "./bootstrap/model-registry";
let preprocessSnapshotVerifyDebugEnabledCache: boolean | null = null;
const highlightControllerByState = new WeakMap<RuntimeState, HighlightPreprocessController>();
const workbenchControllerByState = new WeakMap<RuntimeState, WorkbenchController>();
const editorDocumentControllerByState = new WeakMap<RuntimeState, EditorDocumentController>();

function requireHighlightController(state: RuntimeState): HighlightPreprocessController {
  const controller = highlightControllerByState.get(state);
  if (!controller) {
    throw new Error("Highlight preprocess controller has not been initialized.");
  }
  return controller;
}

function requireWorkbenchController(state: RuntimeState): WorkbenchController {
  const controller = workbenchControllerByState.get(state);
  if (!controller) {
    throw new Error("Workbench controller has not been initialized.");
  }
  return controller;
}

function requireEditorDocumentController(state: RuntimeState): EditorDocumentController {
  const controller = editorDocumentControllerByState.get(state);
  if (!controller) {
    throw new Error("Editor document controller has not been initialized.");
  }
  return controller;
}

function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderBootstrapError(root: HTMLElement, reason: string): void {
  traceRuntimeError("bootstrap", "render-error", reason);
  root.innerHTML = `
    <main class="shader-viewer-ide-error-wrap">
      <p class="shader-viewer-error">Shader Viewer V2 bootstrap failed: ${escapeHtml(reason)}</p>
    </main>
  `;
}

function triggerFileDownload(fileName: string, content: string, mimeType = "text/plain;charset=utf-8"): void {
  traceRuntime("download", "trigger", {
    fileName,
    mimeType,
    contentLength: String(content || "").length,
  });
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 0);
}

function toMonacoRange(monaco: MonacoLike, range: { start: { line: number; col: number }; end: { line: number; col: number } }) {
  return new monaco.Range(range.start.line, range.start.col, range.end.line, range.end.col);
}

function toWorkerPosition(position: { lineNumber: number; column: number }) {
  return { line: position.lineNumber, col: position.column };
}

function setStatus(state: RuntimeState, text: string): void {
  state.layout.toolbarStatusEl.textContent = text;
}

function text(
  state: RuntimeState,
  key: Parameters<typeof getViewerV2Text>[1],
  params?: Record<string, string | number>,
): string {
  return getViewerV2Text(state.locale, key, params);
}

function renderLoadingLabelContent(target: HTMLElement, label: string): void {
  const spinnerEl = document.createElement("span");
  spinnerEl.className = "shader-viewer-v2-inline-spinner";
  spinnerEl.setAttribute("aria-hidden", "true");
  const textEl = document.createElement("span");
  textEl.textContent = label;
  target.replaceChildren(spinnerEl, textEl);
}

function normalizeHighlightMacroSet(values: Iterable<unknown> | null | undefined): Set<string> {
  return new Set<string>(normalizeMacroTokenList(values));
}

function getEnabledHighlightMacroList(state: RuntimeState): string[] {
  return normalizeMacroTokenList(state.highlightEnabledMacros);
}

function isEffectiveInactiveSemanticDimmingEnabled(state: RuntimeState): boolean {
  return state.preciseBranchTrackingEnabled && state.inactiveSemanticDimmingEnabled;
}

function isEffectiveInactiveBranchRangeDimmingEnabled(state: RuntimeState): boolean {
  return state.preciseBranchTrackingEnabled && state.inactiveBranchRangeDimmingEnabled;
}

function syncHighlightMacroPresetId(state: RuntimeState): HighlightMacroPresetId {
  const presetId = detectHighlightMacroPresetId(state.highlightEnabledMacros);
  state.highlightMacroPresetId = presetId;
  return presetId;
}

function rememberSavedCustomHighlightMacros(state: RuntimeState, values: Iterable<unknown> | null | undefined): void {
  for (const value of normalizeMacroTokenList(values)) {
    if (isBuiltInHighlightMacro(value)) continue;
    state.highlightSavedCustomMacros.add(value);
  }
}

function serializeHighlightMacroSettings(state: RuntimeState): PersistedHighlightMacroSettings {
  return {
    schemaVersion: HIGHLIGHT_EXTERNAL_MACRO_SCHEMA_VERSION,
    selectedPresetId: syncHighlightMacroPresetId(state),
    enabledMacros: getEnabledHighlightMacroList(state),
    savedCustomMacros: normalizeMacroTokenList(state.highlightSavedCustomMacros),
  };
}

function persistHighlightMacroSettings(state: RuntimeState): void {
  try {
    window.localStorage.setItem(
      HIGHLIGHT_EXTERNAL_MACRO_STORAGE_KEY,
      JSON.stringify(serializeHighlightMacroSettings(state)),
    );
  } catch {
    // Ignore storage failures; runtime state still applies for the current session.
  }
}

function createDefaultHighlightMacroSettings(): {
  presetId: HighlightMacroPresetId;
  enabledMacros: Set<string>;
  savedCustomMacros: Set<string>;
} {
  const defaultMacros = resolveHighlightPresetMacros(DEFAULT_HIGHLIGHT_MACRO_PRESET_ID as HighlightMacroPresetId);
  return {
    presetId: DEFAULT_HIGHLIGHT_MACRO_PRESET_ID as HighlightMacroPresetId,
    enabledMacros: new Set<string>(defaultMacros),
    savedCustomMacros: new Set<string>(),
  };
}

function readStoredHighlightMacroSettings(): {
  presetId: HighlightMacroPresetId;
  enabledMacros: Set<string>;
  savedCustomMacros: Set<string>;
} {
  try {
    const raw = window.localStorage.getItem(HIGHLIGHT_EXTERNAL_MACRO_STORAGE_KEY);
    if (!raw) {
      return createDefaultHighlightMacroSettings();
    }
    const parsed = JSON.parse(raw) as Partial<PersistedHighlightMacroSettings> | null;
    const enabledMacros = normalizeHighlightMacroSet(parsed?.enabledMacros || []);
    const savedCustomMacros = normalizeHighlightMacroSet([
      ...(parsed?.savedCustomMacros || []),
      ...enabledMacros,
    ]);
    const schemaVersion = Number(parsed?.schemaVersion || 0);
    const shouldMigrateLegacyEmptyState = schemaVersion > 0
      && schemaVersion < HIGHLIGHT_EXTERNAL_MACRO_SCHEMA_VERSION
      && enabledMacros.size === 0
      && savedCustomMacros.length === 0;
    if (shouldMigrateLegacyEmptyState) {
      return createDefaultHighlightMacroSettings();
    }
    const presetId = detectHighlightMacroPresetId(enabledMacros);
    return {
      presetId,
      enabledMacros,
      savedCustomMacros: new Set(
        [...savedCustomMacros].filter((name) => !isBuiltInHighlightMacro(name)),
      ),
    };
  } catch {
    return createDefaultHighlightMacroSettings();
  }
}

function normalizeIncludeLiteral(value: string): string {
  return String(value || "").trim().replace(/\\/g, "/");
}

function composeIncludeGraph(state: RuntimeState): ViewerV2Manifest["includeGraph"] {
  const merged = [...state.baseIncludeGraph];
  for (const edges of state.virtualIncludeEdgesBySource.values()) {
    merged.push(...edges);
  }
  return merged;
}

function buildIncludeTargetsMap(
  includeGraph: ViewerV2Manifest["includeGraph"],
): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>();
  for (const edge of includeGraph) {
    const source = edge.sourceFileId || edge.fileId || "";
    const target = edge.target || "";
    if (!source || !target) continue;
    const set = map.get(source) || new Set<string>();
    set.add(target);
    map.set(source, set);
  }
  return map;
}

function getPathBaseName(path: string): string {
  const normalized = normalizeIncludeLiteral(path);
  const index = normalized.lastIndexOf("/");
  return index >= 0 ? normalized.slice(index + 1) : normalized;
}

function rankIncludeTargetCandidate(fileId: string, normalizedLiteral: string): number {
  const normalizedFileId = normalizeIncludeLiteral(fileId);
  const literalBase = getPathBaseName(normalizedLiteral);
  const fileBase = getPathBaseName(normalizedFileId);
  let score = 0;
  if (normalizedFileId === normalizedLiteral) score += 400;
  else if (normalizedFileId.endsWith(`/${normalizedLiteral}`)) score += 280;
  else if (normalizedLiteral.endsWith(`/${normalizedFileId}`)) score += 240;
  if (fileBase === literalBase) score += 120;
  if (normalizedFileId.includes("/ShaderLibrary/")) score += 24;
  if (normalizedFileId.includes("/Runtime/")) score += 8;
  return score;
}

function collectIncludeTargetCandidates(
  state: RuntimeState,
  normalizedLiteral: string,
): string[] {
  const out = new Set<string>();
  const addCandidate = (fileId: string) => {
    if (!fileId) return;
    if (!state.documentState.filesById.has(fileId) && !isVirtualFileId(fileId)) return;
    out.add(fileId);
  };

  for (const fileId of state.includeLiteralToTargets.get(normalizedLiteral) || []) {
    addCandidate(fileId);
  }
  if (state.documentState.filesById.has(normalizedLiteral)) {
    addCandidate(normalizedLiteral);
  }

  // Fallback for workspace includes where literal can be shorter than generated include literals.
  const literalBase = getPathBaseName(normalizedLiteral);
  for (const [key, targets] of state.includeLiteralToTargets) {
    const normalizedKey = normalizeIncludeLiteral(key);
    if (!normalizedKey) continue;
    const keyBase = getPathBaseName(normalizedKey);
    const matches =
      normalizedKey.endsWith(`/${normalizedLiteral}`)
      || normalizedLiteral.endsWith(`/${normalizedKey}`)
      || keyBase === literalBase;
    if (!matches) continue;
    for (const target of targets) addCandidate(target);
  }

  if (out.size === 0) {
    for (const fileId of state.documentState.filesById.keys()) {
      const normalizedFileId = normalizeIncludeLiteral(fileId);
      const fileBase = getPathBaseName(normalizedFileId);
      const matches =
        normalizedFileId === normalizedLiteral
        || normalizedFileId.endsWith(`/${normalizedLiteral}`)
        || fileBase === literalBase;
      if (matches) addCandidate(fileId);
    }
  }

  return [...out].sort((a, b) => {
    const scoreDiff = rankIncludeTargetCandidate(b, normalizedLiteral) - rankIncludeTargetCandidate(a, normalizedLiteral);
    if (scoreDiff !== 0) return scoreDiff;
    return a.localeCompare(b);
  });
}

function resolveVirtualIncludeTarget(
  state: RuntimeState,
  sourceFileId: string,
  literal: string,
): string | null {
  const normalized = normalizeIncludeLiteral(literal);
  if (!normalized) return null;

  const directVirtual = getVirtualFileByPath(state.virtualWorkspace, normalized);
  if (directVirtual) return directVirtual.fileId;

  const sourcePath = getVirtualFilePathFromId(sourceFileId);
  if (sourcePath) {
    const folderIndex = sourcePath.lastIndexOf("/");
    const sourceFolder = folderIndex >= 0 ? sourcePath.slice(0, folderIndex) : "";
    // Preserve ./ and ../ segments; workspace path normalization resolves them safely.
    const joined = sourceFolder ? `${sourceFolder}/${normalized}` : normalized;
    const relativeVirtual = getVirtualFileByPath(state.virtualWorkspace, joined);
    if (relativeVirtual) return relativeVirtual.fileId;
  }

  const candidates = collectIncludeTargetCandidates(state, normalized);
  if (candidates.length > 0) return candidates[0];

  if (state.documentState.filesById.has(normalized)) return normalized;
  return null;
}

function collectVirtualIncludeEdgesFromSource(
  state: RuntimeState,
  sourceFileId: string,
  source: string,
): ViewerV2Manifest["includeGraph"] {
  const out: ViewerV2Manifest["includeGraph"] = [];
  const lines = String(source || "").replace(/\r\n/g, "\n").split("\n");
  for (let lineNo = 1; lineNo <= lines.length; lineNo += 1) {
    const line = lines[lineNo - 1] || "";
    const match = /^\s*#\s*(include|include_with_pragmas)\s+(?:"([^"]+)"|<([^>]+)>)/.exec(line);
    if (!match) continue;
    const literal = normalizeIncludeLiteral(match[2] || match[3] || "");
    if (!literal) continue;
    const target = resolveVirtualIncludeTarget(state, sourceFileId, literal);
    if (!target) continue;
    const literalIndex = line.indexOf(literal);
    const startCol = literalIndex >= 0 ? literalIndex + 1 : 1;
    out.push({
      sourceFileId,
      literal,
      target,
      kind: match[1] === "include_with_pragmas" ? "include_with_pragmas" : "include",
      languageContext: "hlsl",
      range: {
        start: { line: lineNo, col: startCol },
        end: { line: lineNo, col: startCol + literal.length },
      },
    });
  }
  return out;
}

function rebuildVirtualIncludeEdgesForFile(state: RuntimeState, fileId: string): void {
  const file = getVirtualFileById(state.virtualWorkspace, fileId);
  if (!file) {
    state.virtualIncludeEdgesBySource.delete(fileId);
    return;
  }
  const edges = collectVirtualIncludeEdgesFromSource(state, fileId, file.source);
  state.virtualIncludeEdgesBySource.set(fileId, edges);
}

function rebuildAllVirtualIncludeEdges(state: RuntimeState): void {
  state.virtualIncludeEdgesBySource.clear();
  for (const file of listVirtualWorkspaceFiles(state.virtualWorkspace)) {
    const edges = collectVirtualIncludeEdgesFromSource(state, file.fileId, file.source);
    state.virtualIncludeEdgesBySource.set(file.fileId, edges);
  }
}

async function syncIncludeGraphToWorker(state: RuntimeState): Promise<void> {
  const includeGraph = composeIncludeGraph(state);
  state.includeTargetsBySource = buildIncludeTargetsMap(includeGraph);
  await Promise.all([
    state.lsClient.request("setIncludeGraph", { includeGraph }),
    state.preciseAnalysisClient.request("setIncludeGraph", { includeGraph }),
  ]);
  for (const [fileId, version] of state.modelVersionByFileId.entries()) {
    markPreciseAnalysisState(
      state,
      fileId,
      state.preciseBranchTrackingEnabled ? "stale" : "fast-ready",
      null,
      version,
    );
  }
}

function toVirtualFileEntry(file: VirtualWorkspaceFile): ViewerV2Manifest["files"][number] {
  const lineCount = Math.max(1, String(file.source || "").split(/\r?\n/).length);
  return {
    fileId: file.fileId,
    fileKey: file.fileId.replace(/[^A-Za-z0-9_-]/g, "_"),
    displayPath: file.path,
    language: file.language,
    lineCount,
    symbolCount: 0,
    outlineCount: 0,
    includesCount: 0,
    filePath: "",
  };
}

function syncEditorZoomUi(state: RuntimeState): void {
  state.layout.zoomValueEl.textContent = `${state.codeZoomPercent}%`;
  state.layout.zoomOutEl.disabled = state.codeZoomPercent <= MIN_EDITOR_ZOOM_PERCENT;
  state.layout.zoomInEl.disabled = state.codeZoomPercent >= MAX_EDITOR_ZOOM_PERCENT;
}

function setEditorZoomPercent(
  state: RuntimeState,
  nextPercent: number,
  opts: { persist: boolean },
): void {
  const normalized = normalizeEditorZoomPercent(nextPercent);
  if (normalized === state.codeZoomPercent) {
    syncEditorZoomUi(state);
    return;
  }
  state.codeZoomPercent = normalized;
  state.editor.updateOptions({
    fontSize: editorFontSizeFromZoomPercent(normalized),
  });
  if (opts.persist) {
    storeEditorZoomPercent(normalized);
  }
  syncEditorZoomUi(state);
}

function applyEditorModeState(state: RuntimeState, announce = false): void {
  const workbenchController = requireWorkbenchController(state);
  const isEditWorkspacePage = workbenchController.isEditWorkspacePageActive();
  const canToggleMode = isEditWorkspacePage && workbenchController.isCurrentFileLocalizableVirtual();
  const wantsEditMode = canToggleMode && state.uiState.isEditable;
  const editable = wantsEditMode;
  const diagnosticsEnabled = isEditWorkspacePage && state.uiState.isEditable;
  const isDocsMode = resolveViewerV2WorkbenchPageMode(state.workbenchState.activePageId).isDocsSurface;
  const tabSize = isEditWorkspacePage ? WORKSPACE_EDITOR_TAB_SIZE : CODE_VIEWER_TAB_SIZE;
  state.editor.updateOptions({
    readOnly: !editable,
    domReadOnly: !editable,
    tabSize,
    // Keep diagnostics visible in Workspaces edit mode even when current file is read-only (non-virtual source).
    renderValidationDecorations: diagnosticsEnabled ? "on" : "off",
    "semanticHighlighting.enabled": true,
  });
  state.layout.modeSelectEl.value = wantsEditMode ? "edit" : "view";
  state.layout.modeSelectEl.disabled = !canToggleMode;
  state.layout.modeSelectEl.title = canToggleMode
    ? (
      wantsEditMode
        ? (
          editable
            ? text(state, "editor.mode.switchToView")
            : text(state, "editor.mode.viewerReadOnlyHint")
          )
        : text(state, "editor.mode.switchToEdit")
    )
    : (
      isEditWorkspacePage
        ? text(state, "editor.mode.viewerReadOnlyHint")
        : (isDocsMode ? text(state, "editor.mode.docsReadOnly") : text(state, "editor.mode.codeReadOnly"))
    );
  if (announce) {
    if (state.uiState.isEditable && !canToggleMode) {
      setStatus(state, text(state, "editor.mode.viewerReadOnlyHint"));
      return;
    }
    setStatus(
      state,
      wantsEditMode
        ? text(state, "editor.mode.edit")
        : text(state, "editor.mode.view"),
    );
  }
}

function refreshActiveFileStatus(state: RuntimeState): void {
  const fileId = state.documentState.currentFileId;
  if (!fileId) return;
  const model = getLiveModelForFile(state, fileId);
  if (!model) return;
  setStatus(state, buildFileStatusMessage(fileId, model.getLineCount(), {
    projectSymbolsReady: state.projectSymbolsReady,
    projectSymbolsFailed: state.projectSymbolsFailed,
  }, state.locale));
}

function scheduleActiveFileStatusRefresh(state: RuntimeState, delayMs: number): void {
  window.setTimeout(() => {
    refreshActiveFileStatus(state);
  }, Math.max(0, delayMs));
}

function updateLoadingPopupFromProgress(state: RuntimeState, progress: ViewerV2SymbolLoadProgress): void {
  const content = buildLoadingPopupContent(progress, state.locale);
  upsertLoadingPopup(state.layout, LOADING_POPUP_OWNER_PROJECT_SYMBOLS, {
    title: content.title,
    detail: content.detail,
  });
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

async function loadManifest(versionDir: string): Promise<ViewerV2Manifest> {
  return fetchJsonNoStore<ViewerV2Manifest>(`/generated/${versionDir}/viewer-v2/manifest.json`);
}

function resolveInitialFileId(state: RuntimeState, preferredFileId: string | null = null): string {
  if (preferredFileId && state.documentState.filesById.has(preferredFileId)) return preferredFileId;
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

function toProjectFileDescriptors(state: RuntimeState): Array<{
  fileId: string;
  language: "hlsl" | "shaderlab";
  lineCount: number;
}> {
  const staticFiles = state.manifest.files.map((file) => ({
    fileId: file.fileId,
    language: file.language,
    lineCount: file.lineCount,
  }));
  const virtualFiles = listVirtualWorkspaceFiles(state.virtualWorkspace).map((file) => ({
    fileId: file.fileId,
    language: file.language,
    lineCount: Math.max(1, String(file.source || "").split(/\r?\n/).length),
  }));
  return [...staticFiles, ...virtualFiles];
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
  // Keep a monotonic epoch so stale semantic-token responses are discarded after hydration/reconfigure.
  state.projectConfigInFlight = true;
  state.projectConfigEpoch += 1;
  try {
    const request = {
      schemaVersion: "4.0" as const,
      catalog,
      files: toProjectFileDescriptors(state),
      domains: payload.domains,
      types: payload.types,
      bindings: payload.bindings,
      includeGraph: composeIncludeGraph(state),
    };
    await Promise.all([
      state.lsClient.request("configureProject", request),
      state.preciseAnalysisClient.request("configureProject", request),
    ]);
  } finally {
    state.projectConfigInFlight = false;
    state.projectConfigEpoch += 1;
  }
}

function createProjectSymbolLoadMessages(locale: ViewerV2Locale): ViewerV2SymbolLoadMessages {
  return {
    indexMetadata: (loaded, total) => getViewerV2Text(locale, "loading.progress.indexMetadata", { loaded, total }),
    chunkPayloads: () => getViewerV2Text(locale, "loading.progress.chunksPayload"),
    chunks: (loaded, total) => getViewerV2Text(locale, "loading.progress.chunks", { loaded, total }),
  };
}

function applyProjectIndexEntries(state: RuntimeState, entries: ViewerV2IndexSymbolEntry[]): void {
  state.projectIndexEntries = entries;
  state.indexKindOptions = collectIndexKindOptions(entries);
  state.indexKindOptionsRenderKey = "";
  resetSymbolIndexQueryCache(state.indexQueryCache, entries);
}

function applyProjectSymbolHydrationSuccess(
  state: RuntimeState,
  loaded: Awaited<ReturnType<typeof loadProjectSymbolsWithCache>>,
): void {
  state.projectSymbolsReady = true;
  state.projectSymbolsFailed = false;
  state.projectSymbolCount = loaded.symbolCount;
  state.projectReferenceCount = loaded.referenceCount;
  state.projectChunkCount = loaded.chunkCount;
  applyProjectIndexEntries(
    state,
    buildProjectIndexEntriesFromDomains(loaded.domains, {
      isFileVisible: (fileId) => state.documentState.filesById.has(fileId),
    }),
  );
}

function applyProjectSymbolHydrationFailure(state: RuntimeState): void {
  state.projectSymbolsReady = false;
  state.projectSymbolsFailed = true;
  state.projectSymbolCount = 0;
  state.projectReferenceCount = 0;
  state.projectChunkCount = 0;
  applyProjectIndexEntries(state, []);
}

function syncProjectSymbolUiState(state: RuntimeState): void {
  requireWorkbenchController(state).syncProjectSymbolUiState();
}

async function hydrateProjectSymbolsInBackground(state: RuntimeState, catalog: UnityLanguageCatalog): Promise<void> {
  // Non-blocking initialization: editor is already usable while project-wide symbols stream in.
  upsertLoadingPopup(
    state.layout,
    LOADING_POPUP_OWNER_PROJECT_SYMBOLS,
    {
      title: getViewerV2Text(state.locale, "loading.popup.projectTitle"),
      detail: getViewerV2Text(state.locale, "layout.loading.detail"),
    },
  );
  syncProjectSymbolUiState(state);
  const progressMessages = createProjectSymbolLoadMessages(state.locale);
  try {
    const loaded = await loadProjectSymbolsWithCache(state.manifest, (progress) => {
      updateLoadingPopupFromProgress(state, progress);
    }, progressMessages);

    await configureProjectState(state, catalog, {
      domains: loaded.domains,
      types: loaded.types,
      bindings: loaded.bindings,
    });

    applyProjectSymbolHydrationSuccess(state, loaded);
    removeLoadingPopupUi(state.layout, LOADING_POPUP_OWNER_PROJECT_SYMBOLS);
    syncProjectSymbolUiState(state);

    const sourceLabel = loaded.source === "schema-4.0"
      ? text(state, "status.symbol.source.chunks", { count: loaded.chunkCount })
      : loaded.source;
    setStatus(state, text(state, "status.symbol.ready", {
      symbolCount: loaded.symbolCount,
      referenceCount: loaded.referenceCount,
      sourceLabel,
    }));
    window.requestAnimationFrame(() => {
      requireEditorDocumentController(state).refreshSemanticTokensForActiveModel();
    });
    scheduleActiveFileStatusRefresh(state, 1400);
  } catch (error) {
    applyProjectSymbolHydrationFailure(state);
    removeLoadingPopupUi(state.layout, LOADING_POPUP_OWNER_PROJECT_SYMBOLS);
    syncProjectSymbolUiState(state);
    const message = error instanceof Error ? error.message : String(error);
    setStatus(state, text(state, "status.symbol.failed.withReason", { message }));
    scheduleActiveFileStatusRefresh(state, 1800);
    console.warn("[shader-viewer-v2] symbol chunk loading failed", error);
  }
}

async function requestProjectSymbolHydration(state: RuntimeState): Promise<void> {
  if (state.projectSymbolHydrationInFlight) return;
  const isRetry = state.projectSymbolsFailed;
  state.projectSymbolHydrationInFlight = true;
  state.projectSymbolsReady = false;
  state.projectSymbolsFailed = false;
  syncProjectSymbolUiState(state);
  if (isRetry) {
    setStatus(state, text(state, "status.symbol.retrying"));
  }
  try {
    await hydrateProjectSymbolsInBackground(state, state.catalog);
  } finally {
    state.projectSymbolHydrationInFlight = false;
    syncProjectSymbolUiState(state);
  }
}

function scheduleProjectSymbolHydration(state: RuntimeState): void {
  const requestIdle =
    "requestIdleCallback" in window
      ? (window.requestIdleCallback?.bind(window) as
          | ((callback: IdleRequestCallback, options?: IdleRequestOptions) => number)
          | undefined)
      : undefined;
  if (requestIdle) {
    requestIdle(
      () => {
        void requestProjectSymbolHydration(state);
      },
      { timeout: PROJECT_SYMBOL_HYDRATION_IDLE_TIMEOUT_MS },
    );
    return;
  }

  window.setTimeout(() => {
    void requestProjectSymbolHydration(state);
  }, PROJECT_SYMBOL_HYDRATION_DELAY_FALLBACK_MS);
}

function isPreprocessSnapshotVerifyDebugEnabled(): boolean {
  if (preprocessSnapshotVerifyDebugEnabledCache !== null) {
    return preprocessSnapshotVerifyDebugEnabledCache;
  }
  try {
    const raw = window.localStorage.getItem(PREPROCESS_SNAPSHOT_VERIFY_DEBUG_STORAGE_KEY);
    preprocessSnapshotVerifyDebugEnabledCache = raw === "1" || raw === "true";
    return preprocessSnapshotVerifyDebugEnabledCache;
  } catch {
    preprocessSnapshotVerifyDebugEnabledCache = false;
    return false;
  }
}

async function mountSingle(root: HTMLElement): Promise<void> {
  traceRuntime("bootstrap", "mount-start");
  const versionDir = root.dataset.viewerVersion;
  if (!versionDir) {
    throw new Error("Missing data-viewer-version for viewer-v2 root.");
  }
  const routing = await resolveBootstrapRouting(root);
  traceRuntime("bootstrap", "routing-resolved", {
    locale: routing.locale,
    routePageId: routing.routePageId,
    deepLinkPageId: routing.deepLink.pageId,
    deepLinkFileId: routing.deepLink.fileId,
    activeHelpDocId: routing.activeHelpDocId,
  });
  root.setAttribute("data-svv2-locale", routing.locale);
  const settings = resolveBootstrapSettings(root);
  traceRuntime("bootstrap", "settings-resolved", {
    preciseBranchTrackingEnabled: settings.preciseBranchTrackingEnabled,
    backgroundPrecisePreparationEnabled: settings.backgroundPrecisePreparationEnabled,
    inactiveSemanticDimmingEnabled: settings.inactiveSemanticDimmingEnabled,
    inactiveBranchRangeDimmingEnabled: settings.inactiveBranchRangeDimmingEnabled,
    initialZoomPercent: settings.initialZoomPercent,
  });

  const [monaco, manifest] = await Promise.all([loadMonacoFromCdn(), loadManifest(versionDir)]);
  const catalog = await loadUnityLanguageCatalog(manifest);
  const quickStartGroups = buildQuickStartGroups(manifest.files);
  traceRuntime("bootstrap", "assets-loaded", {
    versionDir,
    manifestFileCount: manifest.files.length,
    quickStartGroupCount: quickStartGroups.length,
  });

  registerShaderV2Languages(monaco, catalog, {
    dimInactiveSemanticTokens: settings.inactiveSemanticDimmingEnabled,
  });
  const layout = mountViewerV2Layout(root, routing.locale);
  const editor = monaco.editor.create(layout.editorEl, {
    language: "hlsl",
    theme: "shader-v2-dark",
    minimap: { enabled: true },
    fontFamily: "IBM Plex Mono, Consolas, monospace",
    fontSize: editorFontSizeFromZoomPercent(settings.initialZoomPercent),
    scrollBeyondLastLine: false,
    automaticLayout: true,
    mouseWheelZoom: false,
    // Start safe as read-only; effective editability is applied after page state is resolved.
    readOnly: true,
    domReadOnly: true,
    tabSize: CODE_VIEWER_TAB_SIZE,
    insertSpaces: true,
  });

  const workerClients = createWorkerClients();
  const state = createRuntimeState({
    root,
    monaco,
    editor,
    locale: routing.locale,
    localeRoutes: routing.localeRoutes,
    workbenchPageRoutes: routing.workbenchPageRoutes,
    helpCatalog: routing.helpCatalog,
    helpDocsById: routing.helpDocsById,
    activeHelpDocId: routing.activeHelpDocId,
    manifest,
    catalog,
    layout,
    lsClient: workerClients.lsClient,
    preciseAnalysisClient: workerClients.preciseAnalysisClient,
    routePageId: routing.routePageId,
    storedHighlightMacroSettings: settings.storedHighlightMacroSettings,
    preciseBranchTrackingEnabled: settings.preciseBranchTrackingEnabled,
    backgroundPrecisePreparationEnabled: settings.backgroundPrecisePreparationEnabled,
    inactiveSemanticDimmingEnabled: settings.inactiveSemanticDimmingEnabled,
    inactiveBranchRangeDimmingEnabled: settings.inactiveBranchRangeDimmingEnabled,
    quickStartGroups,
    initialZoomPercent: settings.initialZoomPercent,
  });
  let editorDocumentController: EditorDocumentController | null = null;
  const requireMountedEditorDocumentController = (): EditorDocumentController => {
    if (!editorDocumentController) {
      throw new Error("Editor document controller has not been initialized.");
    }
    return editorDocumentController;
  };
  const highlightController = createHighlightPreprocessController(state, {
    text,
    setStatus,
    flushPendingDocumentUpdate: (_state, fileId) => requireMountedEditorDocumentController().flushPendingDocumentUpdate(fileId),
    captureDocumentSnapshot: (_state, fileId) => requireMountedEditorDocumentController().captureDocumentSnapshot(fileId),
    syncDocumentToWorkerTarget: (_state, target, fileId, options) =>
      requireMountedEditorDocumentController().syncDocumentToWorkerTarget(target, fileId, options),
    applyDiagnosticsForFile: (_state, fileId) => requireMountedEditorDocumentController().applyDiagnosticsForFile(fileId),
    refreshSemanticTokensForActiveModel: () => requireMountedEditorDocumentController().refreshSemanticTokensForActiveModel(),
    registerShaderV2Languages,
    triggerFileDownload,
    isLsRequestCancelledError,
  });
  highlightControllerByState.set(state, highlightController);
  traceRuntime("bootstrap", "controller-created", {
    controller: "highlight-preprocess",
  });
  const workbenchController = createWorkbenchController(state, {
    text,
    setStatus,
    openFile: (_state, fileId, focusLine, focusCol) =>
      requireMountedEditorDocumentController().openFile(fileId, focusLine, focusCol),
    loadFilePayload: (_state, fileId) => requireMountedEditorDocumentController().loadFilePayload(fileId),
    navigateToEntry: (_state, entry, options) => requireMountedEditorDocumentController().navigateToEntry(entry, options),
    applyEditorModeState,
    applyAllKnownDiagnostics: () => requireMountedEditorDocumentController().applyAllKnownDiagnostics(),
    syncIncludeGraphToWorker,
    requestProjectSymbolHydration,
    triggerFileDownload,
    registerHighlightUiBindings: () => highlightController.registerUiBindings(),
    setHighlightPopoverOpen: (open) => highlightController.setPopoverOpen(open),
    syncHighlightUi: () => highlightController.syncUi(),
    refreshHighlightInactiveRanges: () => highlightController.refreshInactiveRangesForActiveFile(),
    updateNavigationButtons: () => requireMountedEditorDocumentController().updateNavigationButtons(),
    applyPanelCollapseState,
  });
  workbenchControllerByState.set(state, workbenchController);
  traceRuntime("bootstrap", "controller-created", {
    controller: "workbench",
  });
  editorDocumentController = createEditorDocumentController(state, {
    text,
    setStatus,
    syncIncludeGraphToWorker,
    rebuildVirtualIncludeEdgesForFile,
    applyEditorModeState,
    highlight: {
      setPopoverOpen: (open) => highlightController.setPopoverOpen(open),
      refreshInactiveRangesForActiveFile: (options) => highlightController.refreshInactiveRangesForActiveFile(options),
      handleActiveFileChanged: (fileId, options) => highlightController.handleActiveFileChanged(fileId, options),
      handleDocumentUpdated: (fileId) => highlightController.handleDocumentUpdated(fileId),
    },
    workbench: {
      captureActiveEditorCursor: () => workbenchController.captureActiveEditorCursor(),
      handleFileOpened: (fileId) => workbenchController.handleFileOpened(fileId),
      isEditWorkspacePageActive: () => workbenchController.isEditWorkspacePageActive(),
    },
  });
  editorDocumentControllerByState.set(state, editorDocumentController);
  traceRuntime("bootstrap", "controller-created", {
    controller: "editor-document",
  });
  const monacoRegistrationController: MonacoRegistrationController = createMonacoRegistrationController(state, {
    text,
    setStatus,
    editorDocument: editorDocumentController,
    highlight: {
      ensureNavigationReady: (fileId, cancelToken) => highlightController.ensureNavigationReady(fileId, cancelToken),
      setPopoverOpen: (open) => highlightController.setPopoverOpen(open),
    },
    workbench: {
      isEditorEditableContext: () => workbenchController.isEditorEditableContext(),
      focusFilesSearch: () => workbenchController.focusFilesSearch(),
      closeFileTab: (fileId) => workbenchController.closeFileTab(fileId),
    },
    isLsRequestCancelledError,
    scheduleActiveFileStatusRefresh: (delayMs) => scheduleActiveFileStatusRefresh(state, delayMs),
    setEditorZoomPercent: (nextPercent, options) => setEditorZoomPercent(state, nextPercent, options),
    syncEditorZoomUi: () => syncEditorZoomUi(state),
  });
  traceRuntime("bootstrap", "controller-created", {
    controller: "monaco-registration",
  });
  state.root.dataset.preciseBranchTracking = state.preciseBranchTrackingEnabled ? "true" : "false";
  state.root.dataset.semanticInactiveDimming = isEffectiveInactiveSemanticDimmingEnabled(state) ? "true" : "false";
  state.root.dataset.inactiveBranchRangeDimming = isEffectiveInactiveBranchRangeDimmingEnabled(state) ? "true" : "false";
  rememberSavedCustomHighlightMacros(state, state.highlightEnabledMacros);
  highlightController.syncUi();
  traceRuntime("bootstrap", "highlight-ui-synced");
  await initializeWorkerClients(state, {
    enabledMacros: getEnabledHighlightMacroList(state),
    verifyPersistedPreciseSnapshots: isPreprocessSnapshotVerifyDebugEnabled(),
  });
  traceRuntime("bootstrap", "workers-ready");
  void refreshTopbarCounter(state.layout.topbarCounterEl);

  let preferredDeepLinkFileId = routing.deepLink.fileId;
  if (routing.deepLink.workspacePayload) {
    const restored = workbenchController.applyWorkspaceSharePayload(routing.deepLink.workspacePayload);
    if (restored.restored) {
      // Shared workspace links should land in Workspaces with editable context.
      state.workbenchState.activePageId = "edit";
      state.uiState.isEditable = true;
      if (!preferredDeepLinkFileId && restored.preferredFileId) {
        preferredDeepLinkFileId = restored.preferredFileId;
      }
      setStatus(state, text(state, "status.workspace.sharedRestored", { count: restored.fileCount }));
      traceRuntime("bootstrap", "workspace-share-restored", {
        fileCount: restored.fileCount,
        preferredFileId: restored.preferredFileId,
      });
    } else {
      console.warn("[shader-viewer-v2] workspace share payload decode failed");
    }
  } else if (routing.deepLink.pageId) {
    state.workbenchState.activePageId = routing.deepLink.pageId;
  }
  workbenchController.syncActivePageRoutePath();
  traceRuntime("bootstrap", "active-page-route-synced", {
    activePageId: state.workbenchState.activePageId,
  });

  workbenchController.registerVirtualWorkspaceFiles();
  const hasExplicitDeepLinkLocation = !!preferredDeepLinkFileId
    || !!routing.deepLink.line
    || !!routing.deepLink.col
    || !!routing.deepLink.workspacePayload;
  if (!hasExplicitDeepLinkLocation && isEditorWorkbenchPageId(state.workbenchState.activePageId)) {
    const savedSession = workbenchController.readSessionSnapshot(state.workbenchState.activePageId);
    if (savedSession) {
      workbenchController.restoreSessionSnapshot(savedSession);
      traceRuntime("bootstrap", "session-restored", {
        pageId: state.workbenchState.activePageId,
      });
    }
  }
  rebuildAllVirtualIncludeEdges(state);
  state.includeTargetsBySource = buildIncludeTargetsMap(composeIncludeGraph(state));
  traceRuntime("bootstrap", "include-graph-built", {
    sourceCount: state.includeTargetsBySource.size,
  });

  highlightController.registerWorkerListeners();
  traceRuntime("bootstrap", "worker-listeners-registered");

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

  await monacoRegistrationController.registerProviders();
  monacoRegistrationController.registerEditorCommands();
  workbenchController.registerUiBindings();
  registerDocsTocResizeObserver(state);
  editorDocumentController.registerModelSync();
  monacoRegistrationController.registerEditorMetricsSync();
  monacoRegistrationController.registerEditorZoomControls();
  traceRuntime("bootstrap", "registrations-complete");
  applyEditorModeState(state, false);
  applyPanelCollapseState(state);
  workbenchController.syncUi();
  traceRuntime("bootstrap", "workbench-ui-synced");

  if (preferredDeepLinkFileId && !state.documentState.filesById.has(preferredDeepLinkFileId)) {
    const workspaceResolved = workbenchController.resolveSharedWorkspaceFileId(preferredDeepLinkFileId);
    if (workspaceResolved) {
      preferredDeepLinkFileId = workspaceResolved;
    }
  }
  const hasExplicitLocationRequest = !!preferredDeepLinkFileId
    || !!routing.deepLink.line
    || !!routing.deepLink.col;
  const preferredTabFileId = state.workbenchState.activeTabFileId && state.documentState.filesById.has(state.workbenchState.activeTabFileId)
    ? state.workbenchState.activeTabFileId
    : (state.workbenchState.openTabFileIds.find((fileId) => state.documentState.filesById.has(fileId)) || null);
  // Workspaces should start with no forced file open unless URL/session explicitly requested one.
  const shouldAutoOpenInitialFile = hasExplicitLocationRequest || !!preferredTabFileId;
  const initialFileId = shouldAutoOpenInitialFile
    ? (preferredTabFileId || resolveInitialFileId(state, preferredDeepLinkFileId))
    : null;

  if (initialFileId) {
    traceRuntime("bootstrap", "initial-open-dispatch", {
      initialFileId,
      deepLinkLine: routing.deepLink.line,
      deepLinkCol: routing.deepLink.col,
    });
    await editorDocumentController.openFile(initialFileId, routing.deepLink.line || undefined, routing.deepLink.col || undefined);
    editorDocumentController.applyAllKnownDiagnostics();
  } else {
    if (state.workbenchState.activePageId === "code") {
      workbenchController.activateQuickStartTab({ ensureTab: true });
      setStatus(state, text(state, "quickstart.tab.label"));
    } else {
      workbenchController.handleFileOpened(null);
    }
  }

  scheduleProjectSymbolHydration(state);
  traceRuntime("bootstrap", "mount-complete", {
    currentFileId: state.documentState.currentFileId,
    activePageId: state.workbenchState.activePageId,
  });
}

export async function mountShaderCodeViewersV2(roots: HTMLElement[]): Promise<void> {
  for (const root of roots) {
    // Keep each viewer isolated so one failing root doesn't block others.
    try {
      // eslint-disable-next-line no-await-in-loop
      await mountSingle(root);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      traceRuntimeError("bootstrap", "mount-failed", error);
      renderBootstrapError(root, reason);
      console.error("[shader-viewer-v2]", error);
    }
  }
}

