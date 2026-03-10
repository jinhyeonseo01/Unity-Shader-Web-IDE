import { loadMonacoFromCdn } from "../shared/monaco/monaco-cdn";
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
import { isLsRequestCancelledError, type ShaderViewerV2LsClient } from "./ls/client";
import type {
  LSDocumentSnapshot,
  LSRequestMap,
} from "./ls/protocol";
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
import {
  normalizeTabCursor,
  safeSessionStorageGet,
  safeSessionStorageSet,
} from "./state/session-storage";
import { mountViewerV2Layout } from "./ui/layout";
import { renderOutlinePanel } from "./ui/outline-panel";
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
  persistVirtualWorkspaceState,
  updateVirtualFileSource,
  type VirtualWorkspaceFile,
} from "./state/virtual-workspace-state";
import { fetchJsonNoStore } from "../shared/http/fetch-json";
import {
  buildQuickStartGroups,
} from "./bootstrap/quick-start";
import {
  CODE_VIEWER_TAB_SIZE,
  DEFAULT_EDITOR_ZOOM_PERCENT,
  DEFINITION_NAV_COMMAND_IDS,
  DEFINITION_NAV_DEBUG_STORAGE_KEY,
  EDITOR_ZOOM_STEP_PERCENT,
  INDEX_PAGE_MAX_VISIBLE_RESULTS,
  LOADING_POPUP_OWNER_PROJECT_SYMBOLS,
  MAX_EDITOR_ZOOM_PERCENT,
  MIN_EDITOR_ZOOM_PERCENT,
  PREPROCESS_SNAPSHOT_VERIFY_DEBUG_STORAGE_KEY,
  PROJECT_SYMBOL_HYDRATION_DELAY_FALLBACK_MS,
  PROJECT_SYMBOL_HYDRATION_IDLE_TIMEOUT_MS,
  SEMANTIC_TOKEN_LEGEND,
  WORKSPACE_EDITOR_TAB_SIZE,
  WORKSPACE_FILE_EXTENSIONS,
  WORKSPACE_IMPORT_EXTENSIONS,
} from "./bootstrap/constants";
import {
  createRuntimeState,
  type DefinitionNavigationSource,
  type MonacoCommandService,
  type MonacoLike,
  type RuntimeState,
  type ViewerV2NavigationEntry,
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
  type MonacoCancellationTokenLike,
} from "./bootstrap/highlight-preprocess-controller";
import {
  createWorkbenchController,
  type WorkbenchController,
} from "./bootstrap/workbench-controller";
import { createWorkerClients, initializeWorkerClients } from "./bootstrap/worker-clients";
let definitionNavigationDebugEnabledCache: boolean | null = null;
let preprocessSnapshotVerifyDebugEnabledCache: boolean | null = null;
const highlightControllerByState = new WeakMap<RuntimeState, HighlightPreprocessController>();
const workbenchControllerByState = new WeakMap<RuntimeState, WorkbenchController>();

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

function setFileStatus(state: RuntimeState, fileId: string, lineCount: number): void {
  setStatus(state, buildFileStatusMessage(fileId, lineCount, {
    projectSymbolsReady: state.projectSymbolsReady,
    projectSymbolsFailed: state.projectSymbolsFailed,
  }, state.locale));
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

function getModelFileId(state: RuntimeState, model: any): string {
  const uri = String(model?.uri || "");
  const fileId = state.modelFileIdByUri.get(uri);
  if (!fileId) {
    throw new Error(`Unmapped model uri: ${uri}`);
  }
  return fileId;
}

async function loadManifest(versionDir: string): Promise<ViewerV2Manifest> {
  return fetchJsonNoStore<ViewerV2Manifest>(`/generated/${versionDir}/viewer-v2/manifest.json`);
}

function toModelUri(monaco: MonacoLike, fileId: string): any {
  return monaco.Uri.parse(`inmemory://shader-v2/${encodeURIComponent(fileId)}`);
}

function createVirtualFilePayload(state: RuntimeState, file: VirtualWorkspaceFile): ViewerV2FilePayload {
  const source = String(file.source || "");
  const lineCount = Math.max(1, source.split(/\r?\n/).length);
  return {
    schemaVersion: state.manifest.schemaVersion,
    generatedAt: new Date().toISOString(),
    versionDir: state.manifest.versionDir,
    fileId: file.fileId,
    fileKey: file.fileId.replace(/[^A-Za-z0-9_-]/g, "_"),
    displayPath: file.path,
    language: file.language,
    lineCount,
    source,
    blockMap: [],
    sourceMap: [],
    localScopes: [
      {
        scopeId: `scope:file:${file.fileId}`,
        fileId: file.fileId,
        parentScopeId: null,
        startLine: 1,
        endLine: lineCount,
        kind: "file",
      },
    ],
    tokenContexts: [
      {
        startLine: 1,
        endLine: lineCount,
        languageContext: "hlsl",
        blockId: null,
      },
    ],
    symbolIds: [],
  };
}

async function loadFilePayload(state: RuntimeState, fileId: string): Promise<ViewerV2FilePayload> {
  if (isVirtualFileId(fileId)) {
    const virtual = getVirtualFileById(state.virtualWorkspace, fileId);
    if (!virtual) {
      throw new Error(`Unknown virtual fileId: ${fileId}`);
    }
    const payload = createVirtualFilePayload(state, virtual);
    state.documentState.filePayloadCache.set(fileId, payload);
    return payload;
  }

  const cached = state.documentState.filePayloadCache.get(fileId);
  if (cached) return cached;
  const pending = state.filePayloadPromises.get(fileId);
  if (pending) return pending;

  const entry = state.documentState.filesById.get(fileId);
  if (!entry) {
    throw new Error(`Unknown fileId: ${fileId}`);
  }

  const promise = fetchJsonNoStore<ViewerV2FilePayload>(entry.filePath).then((payload) => {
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
  state.modelVersionByFileId.set(fileId, getModelDocumentVersion(model));
  await syncDocumentToWorkerTarget(
    state,
    {
      client: state.lsClient,
      indexedFileIds: state.indexedWorkerDocsByFileId,
    },
    fileId,
    {
      snapshot: captureDocumentSnapshotFromModel(state, fileId, model),
      analysisMode: "fast",
      force: true,
    },
  );
  markPreciseAnalysisState(state, fileId, "fast-ready", null, state.modelVersionByFileId.get(fileId) || 1);
  return model;
}

type WorkerDocumentSyncTarget = {
  client: ShaderViewerV2LsClient;
  indexedFileIds: Set<string>;
  syncedVersionByFileId?: Map<string, number>;
};

function getModelDocumentVersion(model: any): number {
  const version = Number(model?.getVersionId?.() || model?.getAlternativeVersionId?.() || 1);
  return Number.isFinite(version) && version > 0 ? Math.floor(version) : 1;
}

function captureDocumentSnapshotFromModel(
  state: RuntimeState,
  fileId: string,
  model: any,
): LSDocumentSnapshot {
  const version = getModelDocumentVersion(model);
  state.modelVersionByFileId.set(fileId, version);
  return {
    source: String(model?.getValue?.() || ""),
    version,
  };
}

async function captureDocumentSnapshot(state: RuntimeState, fileId: string): Promise<LSDocumentSnapshot> {
  const model = state.modelByFileId.get(fileId);
  if (model) {
    return captureDocumentSnapshotFromModel(state, fileId, model);
  }
  const payload = await loadFilePayload(state, fileId);
  return {
    source: String(payload.source || ""),
    version: 1,
  };
}

async function syncDocumentToWorkerTarget(
  state: RuntimeState,
  target: WorkerDocumentSyncTarget,
  fileId: string,
  options?: {
    snapshot?: LSDocumentSnapshot | null;
    analysisMode?: "current" | "fast";
    force?: boolean;
  },
): Promise<void> {
  const entry = state.documentState.filesById.get(fileId);
  if (!entry) {
    return;
  }
  const hasModel = state.modelByFileId.has(fileId);
  const snapshot = options?.snapshot || await captureDocumentSnapshot(state, fileId);
  const syncedVersion = target.syncedVersionByFileId?.get(fileId) || 0;
  const isIndexed = target.indexedFileIds.has(fileId);
  if (!options?.force) {
    if (!hasModel && isIndexed && !target.syncedVersionByFileId) {
      return;
    }
    if (isIndexed && target.syncedVersionByFileId && syncedVersion >= snapshot.version) {
      return;
    }
  }
  await target.client.request(isIndexed ? "updateDocument" : "openDocument", {
    fileId,
    language: entry.language,
    source: snapshot.source,
    version: snapshot.version,
    analysisMode: options?.analysisMode || "fast",
  });
  target.indexedFileIds.add(fileId);
  target.syncedVersionByFileId?.set(fileId, snapshot.version);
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
    state.inactiveBranchRangesByFileId.delete(fileId);
    const snapshot = captureDocumentSnapshotFromModel(state, fileId, model);
    const source = snapshot.source;
    safeSessionStorageSet(state.documentState.sessionStoragePrefix + fileId, source);
    if (isVirtualFileId(fileId)) {
      updateVirtualFileSource(state.virtualWorkspace, fileId, source);
      persistVirtualWorkspaceState(state.virtualWorkspace);
      rebuildVirtualIncludeEdgesForFile(state, fileId);
      await syncIncludeGraphToWorker(state);
    }
    await Promise.all([
      syncDocumentToWorkerTarget(
        state,
        {
          client: state.lsClient,
          indexedFileIds: state.indexedWorkerDocsByFileId,
        },
        fileId,
        {
          snapshot,
          analysisMode: "fast",
          force: true,
        },
      ),
      syncDocumentToWorkerTarget(
        state,
        {
          client: state.preciseAnalysisClient,
          indexedFileIds: state.preciseAnalysisIndexedDocsByFileId,
          syncedVersionByFileId: state.preciseAnalysisDocVersionByFileId,
        },
        fileId,
        {
          snapshot,
          analysisMode: "fast",
          force: true,
        },
      ),
    ]);
    requireHighlightController(state).handleDocumentUpdated(fileId);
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

type InteractiveRequestSnapshot = {
  fileId: string;
  requestKey: string;
  requestGeneration: number;
  requestEpoch: number;
  requestVersion: number;
  requestUri: string;
};

type InteractiveLsMethod =
  | "getCompletions"
  | "getHover"
  | "getDefinitions"
  | "getReferences"
  | "getSignatureHelp"
  | "getSemanticTokens";

function isCancellationRequested(token: MonacoCancellationTokenLike | null | undefined): boolean {
  return token?.isCancellationRequested === true;
}

function captureInteractiveRequestSnapshot(
  state: RuntimeState,
  model: any,
  fileId: string,
  requestKey: string,
  requestGeneration: number,
): InteractiveRequestSnapshot {
  return {
    fileId,
    requestKey,
    requestGeneration,
    requestEpoch: state.projectConfigEpoch,
    requestVersion: state.modelVersionByFileId.get(fileId) || 1,
    requestUri: String(model?.uri || ""),
  };
}

function isInteractiveRequestStale(
  state: RuntimeState,
  snapshot: InteractiveRequestSnapshot,
): boolean {
  const currentVersion = state.modelVersionByFileId.get(snapshot.fileId) || 1;
  const currentFileIdByUri = state.modelFileIdByUri.get(snapshot.requestUri) || snapshot.fileId;
  return state.projectConfigInFlight
    || snapshot.requestEpoch !== state.projectConfigEpoch
    || snapshot.requestVersion !== currentVersion
    || currentFileIdByUri !== snapshot.fileId
    || state.lsClient.getLatestGeneration(snapshot.requestKey) !== snapshot.requestGeneration;
}

async function requestInteractiveLs<M extends InteractiveLsMethod>(
  state: RuntimeState,
  model: any,
  requestKey: string,
  method: M,
  payload: LSRequestMap[M]["payload"],
  token: MonacoCancellationTokenLike | null | undefined,
): Promise<LSRequestMap[M]["result"] | null> {
  if (isCancellationRequested(token)) return null;
  try {
    const payloadWithSnapshot = {
      ...payload,
      documentSnapshot: await captureDocumentSnapshot(state, payload.fileId),
    } as LSRequestMap[M]["payload"];
    const promise = state.lsClient.request(method, payloadWithSnapshot, {
      cancelToken: token,
      requestKey,
      dropStale: true,
    });
    const snapshot = captureInteractiveRequestSnapshot(
      state,
      model,
      payloadWithSnapshot.fileId,
      requestKey,
      state.lsClient.getLatestGeneration(requestKey),
    );
    const result = await promise;
    if (isInteractiveRequestStale(state, snapshot)) {
      return null;
    }
    return result;
  } catch (error) {
    if (isLsRequestCancelledError(error) || isCancellationRequested(token)) {
      return null;
    }
    throw error;
  }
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
  const diagnosticsEnabled = requireWorkbenchController(state).isEditWorkspacePageActive() && state.uiState.isEditable;
  if (!diagnosticsEnabled) {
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

function refreshSemanticTokensForActiveModel(state: RuntimeState): void {
  const model = state.editor.getModel();
  if (!model) return;
  const viewState = state.editor.saveViewState();
  state.editor.setModel(null);
  state.editor.setModel(model);
  if (viewState) {
    state.editor.restoreViewState(viewState);
  }
  state.editor.focus();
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

function clampEditorPositionForModel(
  model: MonacoLike["editor"]["ITextModel"],
  line: number,
  col: number,
): { lineNumber: number; column: number } {
  const safeLine = Math.max(1, Math.min(Math.floor(Number(line || 1)), model.getLineCount()));
  const maxCol = Math.max(1, model.getLineMaxColumn(safeLine));
  const safeCol = Math.max(1, Math.min(Math.floor(Number(col || 1)), maxCol));
  return { lineNumber: safeLine, column: safeCol };
}

function focusEditorPosition(
  state: RuntimeState,
  model: MonacoLike["editor"]["ITextModel"],
  line: number,
  col: number,
): { line: number; col: number } {
  const target = clampEditorPositionForModel(model, line, col);
  state.editor.revealPositionInCenter(target);
  state.editor.setPosition(target);
  state.editor.setSelection({
    startLineNumber: target.lineNumber,
    startColumn: target.column,
    endLineNumber: target.lineNumber,
    endColumn: target.column,
  });
  state.editor.focus();

  // Monaco can apply model/view-state restoration one frame later after setModel().
  // Re-apply deep-link cursor once to keep shared line/col landing deterministic.
  window.requestAnimationFrame(() => {
    const currentModel = state.editor.getModel();
    if (!currentModel || currentModel !== model) return;
    state.editor.revealPositionInCenter(target);
    state.editor.setPosition(target);
    state.editor.setSelection({
      startLineNumber: target.lineNumber,
      startColumn: target.column,
      endLineNumber: target.lineNumber,
      endColumn: target.column,
    });
  });

  return { line: target.lineNumber, col: target.column };
}

async function openFile(state: RuntimeState, fileId: string, focusLine?: number, focusCol?: number): Promise<void> {
  const highlightController = requireHighlightController(state);
  const workbenchController = requireWorkbenchController(state);
  workbenchController.captureActiveEditorCursor();
  if (state.highlightSettingsPopoverOpen) {
    highlightController.setPopoverOpen(false);
  }
  await highlightController.refreshInactiveRangesForActiveFile();
  const model = await ensureModel(state, fileId);
  state.editor.setModel(model);
  state.documentState.currentFileId = fileId;
  // Re-apply mode after model switch so Workspaces first-open reflects editable state immediately.
  applyEditorModeState(state, false);
  const explicitLine = Number(focusLine);
  const explicitCol = Number(focusCol);
  const hasExplicitLine = Number.isFinite(explicitLine) && explicitLine > 0;
  const hasExplicitCol = Number.isFinite(explicitCol) && explicitCol > 0;
  const storedCursor = state.tabCursorByFileId.get(fileId);
  const line = hasExplicitLine
    ? Math.max(1, Math.floor(explicitLine))
    : Math.max(1, Math.floor(Number(storedCursor?.line || 1)));
  const col = hasExplicitCol
    ? Math.max(1, Math.floor(explicitCol))
    : (hasExplicitLine ? 1 : Math.max(1, Math.floor(Number(storedCursor?.col || 1))));
  const focused = focusEditorPosition(state, model, line, col);
  state.tabCursorByFileId.set(fileId, normalizeTabCursor(focused.line, focused.col));
  state.currentNav = normalizeNavEntry(fileId, focused.line, focused.col);

  const outline = await state.lsClient.request("getDocumentSymbols", { fileId });
  renderOutlinePanel({
    outline,
    listEl: state.layout.outlineListEl,
    emptyText: getViewerV2Text(state.locale, "outline.empty"),
    onSelect: (nextLine, nextCol) => {
      state.editor.revealPositionInCenter({ lineNumber: nextLine, column: nextCol });
      state.editor.setPosition({ lineNumber: nextLine, column: nextCol });
      state.editor.focus();
    },
  });
  workbenchController.handleFileOpened(fileId);

  setFileStatus(state, fileId, model.getLineCount());
  applyDiagnosticsForFile(state, fileId);
  await highlightController.handleActiveFileChanged(fileId, {
    awaitDecorations: true,
    refreshContextIfOpen: true,
  });
  updateNavigationButtons(state);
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
      refreshSemanticTokensForActiveModel(state);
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

async function registerProviders(state: RuntimeState): Promise<void> {
  const highlightController = requireHighlightController(state);
  const monaco = state.monaco;
  const tokenTypeIndex = new Map<string, number>(SEMANTIC_TOKEN_LEGEND.tokenTypes.map((item, index) => [item, index]));
  const tokenModifierIndex = new Map<string, number>(SEMANTIC_TOKEN_LEGEND.tokenModifiers.map((item, index) => [item, index]));
  const tryGetModelFileId = (model: any, providerId: string): string | null => {
    try {
      return getModelFileId(state, model);
    } catch {
      if (isDefinitionNavigationDebugEnabled()) {
        console.debug("[shader-viewer-v2] provider skipped for unmapped model", {
          providerId,
          modelUri: String(model?.uri || ""),
        });
      }
      return null;
    }
  };

  const resolveMonacoLocations = async (locations: ViewerV2Location[]) => {
    const resolved: Array<{ uri: any; range: any }> = [];
    for (const item of locations) {
      try {
        // Keep provider resilient: unresolved targets must not drop the whole definition/reference response.
        // This is especially important for right-click Go to Definition where Monaco expects a best-effort list.
        // eslint-disable-next-line no-await-in-loop
        const targetModel = await ensureModel(state, item.fileId);
        resolved.push({
          uri: targetModel.uri,
          range: toMonacoRange(monaco, item.range),
        });
      } catch (error) {
        console.warn("[shader-viewer-v2] skipped unresolved navigation target", { fileId: item.fileId, error });
      }
    }
    return resolved;
  };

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
      provideDefinition: async (model: any, position: any, token: MonacoCancellationTokenLike) => {
        const fileId = tryGetModelFileId(model, "definition");
        if (!fileId) return [];
        const locations = await resolveDefinitionLocationsAtPosition(state, model, fileId, position, {
          source: "provider-definition",
          cancelToken: token,
          requestKey: `definition:${fileId}`,
        });
        return resolveMonacoLocations(locations);
      },
    });

    monaco.languages.registerReferenceProvider(languageId, {
      provideReferences: async (model: any, position: any, _context: any, token: MonacoCancellationTokenLike) => {
        const fileId = tryGetModelFileId(model, "references");
        if (!fileId) return [];
        const requestKey = `references:${fileId}`;
        if (!await highlightController.ensureNavigationReady(fileId, token)) return [];
        const locations = await requestInteractiveLs(state, model, requestKey, "getReferences", {
          fileId,
          position: toWorkerPosition(position),
        }, token);
        if (!locations) return [];
        return resolveMonacoLocations(locations);
      },
    });

    monaco.languages.registerHoverProvider(languageId, {
      provideHover: async (model: any, position: any, token: MonacoCancellationTokenLike) => {
        const fileId = tryGetModelFileId(model, "hover");
        if (!fileId) return null;
        const hover = await requestInteractiveLs(state, model, `hover:${fileId}`, "getHover", {
          fileId,
          position: toWorkerPosition(position),
        }, token);
        if (!hover) return null;
        return {
          range: toMonacoRange(monaco, hover.range),
          contents: hover.markdown.map((value) => ({ value })),
        };
      },
    });

    monaco.languages.registerCompletionItemProvider(languageId, {
      triggerCharacters: [".", ":", "[", "#", "_"],
      provideCompletionItems: async (model: any, position: any, _context: any, token: MonacoCancellationTokenLike) => {
        const fileId = tryGetModelFileId(model, "completion");
        if (!fileId) return { suggestions: [] };
        const items = await requestInteractiveLs(state, model, `completion:${fileId}`, "getCompletions", {
          fileId,
          position: toWorkerPosition(position),
        }, token);
        if (!items) return { suggestions: [] };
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
      provideSignatureHelp: async (
        model: any,
        position: any,
        token: MonacoCancellationTokenLike,
      ) => {
        const fileId = tryGetModelFileId(model, "signature-help");
        if (!fileId) return { value: null, dispose: () => {} };
        const help = await requestInteractiveLs(state, model, `signature-help:${fileId}`, "getSignatureHelp", {
          fileId,
          position: toWorkerPosition(position),
        }, token);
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
        const fileId = tryGetModelFileId(model, "document-symbols");
        if (!fileId) return [];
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
      provideDocumentSemanticTokens: async (
        model: any,
        _lastResultId: any,
        token: MonacoCancellationTokenLike,
      ) => {
        const fileId = tryGetModelFileId(model, "semantic-tokens");
        if (!fileId) {
          return { data: new Uint32Array() };
        }
        try {
          const semantic = await requestInteractiveLs(state, model, `semantic-tokens:${fileId}`, "getSemanticTokens", { fileId }, token);
          if (!semantic) {
            return {
              data: state.semanticTokenCacheByFileId.get(fileId) || new Uint32Array(),
            };
          }
          const encoded = encodeSemanticTokens(semantic);
          state.semanticTokenCacheByFileId.set(fileId, encoded);
          return {
            data: encoded,
          };
        } catch (error) {
          if (isLsRequestCancelledError(error) || isCancellationRequested(token)) {
            return {
              data: state.semanticTokenCacheByFileId.get(fileId) || new Uint32Array(),
            };
          }
          console.warn("[shader-viewer-v2] semantic token request failed", { fileId, error });
          return {
            data: state.semanticTokenCacheByFileId.get(fileId) || new Uint32Array(),
          };
        }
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

function isDefinitionNavigationDebugEnabled(): boolean {
  if (definitionNavigationDebugEnabledCache !== null) {
    return definitionNavigationDebugEnabledCache;
  }
  try {
    const raw = window.localStorage.getItem(DEFINITION_NAV_DEBUG_STORAGE_KEY);
    definitionNavigationDebugEnabledCache = raw === "1" || raw === "true";
    return definitionNavigationDebugEnabledCache;
  } catch {
    definitionNavigationDebugEnabledCache = false;
    return false;
  }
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

function traceDefinitionNavigation(
  source: DefinitionNavigationSource,
  event: string,
  detail?: Record<string, unknown>,
): void {
  if (!isDefinitionNavigationDebugEnabled()) return;
  console.debug("[shader-viewer-v2][definition-nav]", {
    source,
    event,
    ...(detail || {}),
  });
}

async function resolveDefinitionLocationsAtPosition(
  state: RuntimeState,
  model: any,
  fileId: string,
  position: { lineNumber: number; column: number },
  options?: {
    source?: DefinitionNavigationSource;
    cancelToken?: MonacoCancellationTokenLike | null;
    requestKey?: string;
  },
): Promise<ViewerV2Location[]> {
  const highlightController = requireHighlightController(state);
  const source = options?.source || "provider-definition";
  const cancelToken = options?.cancelToken || null;
  const requestKey = options?.requestKey || `definition:${fileId}`;
  if (!await highlightController.ensureNavigationReady(fileId, cancelToken)) {
    return [];
  }
  const locations = await requestInteractiveLs(state, model, requestKey, "getDefinitions", {
    fileId,
    position: toWorkerPosition(position),
  }, cancelToken);
  if (!locations) {
    return [];
  }
  traceDefinitionNavigation(source, "resolve", {
    fileId,
    line: position.lineNumber,
    col: position.column,
    count: locations.length,
  });
  return locations;
}

async function runGoToDefinitionFromEditor(state: RuntimeState, source: DefinitionNavigationSource): Promise<void> {
  const model = state.editor.getModel();
  const position = state.editor.getPosition();
  if (!model || !position) {
    traceDefinitionNavigation(source, "skip-no-model-or-position");
    return;
  }
  let fileId = "";
  try {
    fileId = getModelFileId(state, model);
  } catch (error) {
    traceDefinitionNavigation(source, "skip-unmapped-model", {
      modelUri: String(model?.uri || ""),
      error: error instanceof Error ? error.message : String(error),
    });
    return;
  }
  try {
    const locations = await resolveDefinitionLocationsAtPosition(state, model, fileId, position, {
      source,
    });
    await maybeNavigateToLocation(state, locations, { trackHistory: true });
  } catch (error) {
    console.warn("[shader-viewer-v2] go-to-definition failed", { source, fileId, error });
  }
}

function registerEditorCommands(state: RuntimeState): void {
  const highlightController = requireHighlightController(state);
  const workbenchController = requireWorkbenchController(state);
  const monaco = state.monaco;
  const runEditorAction = (actionId: string, payload: unknown = null) => {
    state.editor.trigger("keyboard", actionId, payload);
  };
  const syncCursorToPosition = (position: { lineNumber: number; column: number } | null | undefined): void => {
    if (!position) return;
    state.editor.setPosition(position);
    state.editor.setSelection({
      startLineNumber: position.lineNumber,
      startColumn: position.column,
      endLineNumber: position.lineNumber,
      endColumn: position.column,
    });
    // Keep Monaco focused so context-menu actions resolve at the clicked caret.
    state.editor.focus();
  };
  const runGoToDefinition = (source: DefinitionNavigationSource) => {
    void runGoToDefinitionFromEditor(state, source);
  };
  const runSave = async () => {
    const model = state.editor.getModel();
    if (!model) return;
    const fileId = getModelFileId(state, model);
    await flushPendingDocumentUpdate(state, fileId);
    setStatus(state, text(state, "status.session.saved", { fileId }));
    scheduleActiveFileStatusRefresh(state, 1300);
  };
  const runExport = () => {
    state.layout.exportButtonEl.click();
  };
  const runFind = () => {
    runEditorAction("actions.find");
  };
  const runReplace = () => {
    if (!workbenchController.isEditorEditableContext()) return;
    runEditorAction("editor.action.startFindReplaceAction");
  };
  const runGoToLine = () => {
    runEditorAction("editor.action.gotoLine");
  };
  const runQuickCommand = () => {
    runEditorAction("editor.action.quickCommand");
  };
  const runPeekDefinition = () => {
    runEditorAction("editor.action.peekDefinition");
  };
  const runFindReferences = () => {
    runEditorAction("editor.action.referenceSearch.trigger");
  };
  const runToggleComment = () => {
    if (!workbenchController.isEditorEditableContext()) return;
    runEditorAction("editor.action.commentLine");
  };
  const runMoveLineUp = () => {
    if (!workbenchController.isEditorEditableContext()) return;
    runEditorAction("editor.action.moveLinesUpAction");
  };
  const runMoveLineDown = () => {
    if (!workbenchController.isEditorEditableContext()) return;
    runEditorAction("editor.action.moveLinesDownAction");
  };
  const runCopyLineUp = () => {
    if (!workbenchController.isEditorEditableContext()) return;
    runEditorAction("editor.action.copyLinesUpAction");
  };
  const runCopyLineDown = () => {
    if (!workbenchController.isEditorEditableContext()) return;
    runEditorAction("editor.action.copyLinesDownAction");
  };
  const runDeleteLine = () => {
    if (!workbenchController.isEditorEditableContext()) return;
    runEditorAction("editor.action.deleteLines");
  };
  const runZoomIn = () => {
    setEditorZoomPercent(state, state.codeZoomPercent + EDITOR_ZOOM_STEP_PERCENT, { persist: true });
  };
  const runZoomOut = () => {
    setEditorZoomPercent(state, state.codeZoomPercent - EDITOR_ZOOM_STEP_PERCENT, { persist: true });
  };
  const runZoomReset = () => {
    setEditorZoomPercent(state, DEFAULT_EDITOR_ZOOM_PERCENT, { persist: true });
  };
  const runFocusFilesSearch = () => {
    workbenchController.focusFilesSearch();
  };
  const runCloseCurrentTab = () => {
    const currentFileId = state.documentState.currentFileId;
    if (!currentFileId) return;
    void workbenchController.closeFileTab(currentFileId);
  };

  const runUndo = () => {
    if (!workbenchController.isEditorEditableContext()) return;
    state.editor.trigger("keyboard", "undo", null);
  };

  const runRedo = () => {
    if (!workbenchController.isEditorEditableContext()) return;
    state.editor.trigger("keyboard", "redo", null);
  };

  const installDefinitionCommandBridge = (): void => {
    const definitionCommandIds = new Set<string>(DEFINITION_NAV_COMMAND_IDS);
    const commandService = ((state.editor as any)?._commandService || null) as MonacoCommandService | null;
    if (!commandService || typeof commandService.executeCommand !== "function") {
      console.warn("[shader-viewer-v2] definition command bridge unavailable");
      return;
    }
    if (commandService.__svv2DefinitionBridgeInstalled) return;
    const originalExecuteCommand = commandService.executeCommand.bind(commandService);
    commandService.executeCommand = (commandId: string, ...args: unknown[]) => {
      if (definitionCommandIds.has(String(commandId || ""))) {
        runGoToDefinition("editor-context-menu");
        return Promise.resolve(undefined);
      }
      return originalExecuteCommand(commandId, ...args);
    };
    commandService.__svv2DefinitionBridgeInstalled = true;
  };
  // Route Monaco context-menu definition/declaration commands to the same path as F12.
  installDefinitionCommandBridge();

  state.editor.addCommand(monaco.KeyCode.F12, () => {
    runGoToDefinition("editor-keyboard");
  });
  state.editor.addCommand(monaco.KeyCode.F2, () => {
    runGoToDefinition("editor-keyboard");
  });
  state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
    runGoToDefinition("editor-keyboard");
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
  // VS/VSCode-style quality-of-life shortcuts for viewer-v2 editor workflow.
  state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
    void runSave();
  });
  state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyS, () => {
    runExport();
  });
  state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyF, () => {
    runFind();
  });
  state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyH, () => {
    runReplace();
  });
  state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyG, () => {
    runGoToLine();
  });
  state.editor.addCommand(monaco.KeyCode.F1, () => {
    runQuickCommand();
  });
  state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyP, () => {
    runQuickCommand();
  });
  state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyP, () => {
    runFocusFilesSearch();
  });
  state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyW, () => {
    runCloseCurrentTab();
  });
  state.editor.addCommand(monaco.KeyMod.Shift | monaco.KeyCode.F12, () => {
    runFindReferences();
  });
  state.editor.addCommand(monaco.KeyMod.Alt | monaco.KeyCode.F12, () => {
    runPeekDefinition();
  });
  state.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyK, () => {
    runDeleteLine();
  });
  const plusKeyCode = typeof monaco.KeyCode.Equal === "number"
    ? monaco.KeyCode.Equal
    : (typeof monaco.KeyCode.US_EQUAL === "number" ? monaco.KeyCode.US_EQUAL : null);
  const minusKeyCode = typeof monaco.KeyCode.Minus === "number"
    ? monaco.KeyCode.Minus
    : (typeof monaco.KeyCode.US_MINUS === "number" ? monaco.KeyCode.US_MINUS : null);
  const zeroKeyCode = typeof monaco.KeyCode.Digit0 === "number" ? monaco.KeyCode.Digit0 : monaco.KeyCode.KEY_0;
  if (typeof plusKeyCode === "number") {
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | plusKeyCode, () => {
      runZoomIn();
    });
  }
  if (typeof minusKeyCode === "number") {
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | minusKeyCode, () => {
      runZoomOut();
    });
  }
  if (typeof zeroKeyCode === "number") {
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | zeroKeyCode, () => {
      runZoomReset();
    });
  }
  state.editor.addCommand(monaco.KeyMod.Alt | monaco.KeyCode.UpArrow, () => {
    runMoveLineUp();
  });
  state.editor.addCommand(monaco.KeyMod.Alt | monaco.KeyCode.DownArrow, () => {
    runMoveLineDown();
  });
  state.editor.addCommand(monaco.KeyMod.Alt | monaco.KeyMod.Shift | monaco.KeyCode.UpArrow, () => {
    runCopyLineUp();
  });
  state.editor.addCommand(monaco.KeyMod.Alt | monaco.KeyMod.Shift | monaco.KeyCode.DownArrow, () => {
    runCopyLineDown();
  });
  const slashKeyCode = typeof monaco.KeyCode.US_SLASH === "number" ? monaco.KeyCode.US_SLASH : monaco.KeyCode.Slash;
  if (typeof slashKeyCode === "number") {
    state.editor.addCommand(monaco.KeyMod.CtrlCmd | slashKeyCode, () => {
      runToggleComment();
    });
  }

  state.editor.onMouseDown((event: any) => {
    const browserEvent = event.event?.browserEvent as MouseEvent | undefined;
    const position = event.target?.position;
    const targetType = event.target?.type;
    const isCodeTarget =
      targetType === monaco.editor.MouseTargetType.CONTENT_TEXT
      || targetType === monaco.editor.MouseTargetType.CONTENT_EMPTY;
    if (browserEvent?.button === 2 && isCodeTarget) {
      // Sync at mouse-down timing so Monaco context menu actions bind to the clicked token.
      syncCursorToPosition(position);
      return;
    }
    if (targetType !== monaco.editor.MouseTargetType.CONTENT_TEXT) return;
    const hasModifier = !!browserEvent && (browserEvent.ctrlKey || browserEvent.metaKey);
    if (!hasModifier || !position) return;
    browserEvent.preventDefault();
    browserEvent.stopPropagation();
    state.editor.setPosition(position);
    runGoToDefinition("editor-mouse-modifier");
  });

  state.editor.onContextMenu((event: any) => {
    // Safety sync (mousedown path above handles primary timing).
    syncCursorToPosition(event.target?.position);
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
      const lower = event.key.toLowerCase();
      const isSave = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && lower === "s";
      const isExport = (event.ctrlKey || event.metaKey) && !event.altKey && event.shiftKey && lower === "s";
      const isFind = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && lower === "f";
      const isReplace = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && lower === "h";
      const isGoLine = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && lower === "g";
      const isQuickCommand = (event.ctrlKey || event.metaKey) && !event.altKey && event.shiftKey && lower === "p";
      const isFocusFiles = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && lower === "p";
      const isCloseTab = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && lower === "w";
      const isZoomReset = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && lower === "0";
      const isZoomIn = (event.ctrlKey || event.metaKey)
        && !event.altKey
        && ((event.shiftKey && lower === "=") || lower === "+" || lower === "add");
      const isZoomOut = (event.ctrlKey || event.metaKey)
        && !event.altKey
        && !event.shiftKey
        && (lower === "-" || lower === "_" || lower === "subtract");
      if (
        !isGoDef
        && !isHistoryBack
        && !isHistoryForward
        && !isSave
        && !isExport
        && !isFind
        && !isReplace
        && !isGoLine
        && !isQuickCommand
        && !isFocusFiles
        && !isCloseTab
        && !isZoomIn
        && !isZoomOut
        && !isZoomReset
      ) return;

      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      highlightController.setPopoverOpen(false);
      if (isGoDef) {
        runGoToDefinition("editor-keyboard");
      } else if (isHistoryBack) {
        void navigateHistory(state, "back");
      } else if (isHistoryForward) {
        void navigateHistory(state, "forward");
      } else if (isSave) {
        void runSave();
      } else if (isExport) {
        runExport();
      } else if (isFind) {
        runFind();
      } else if (isReplace) {
        runReplace();
      } else if (isGoLine) {
        runGoToLine();
      } else if (isQuickCommand) {
        runQuickCommand();
      } else if (isFocusFiles) {
        runFocusFilesSearch();
      } else if (isCloseTab) {
        runCloseCurrentTab();
      } else if (isZoomIn) {
        runZoomIn();
      } else if (isZoomOut) {
        runZoomOut();
      } else if (isZoomReset) {
        runZoomReset();
      }
    },
    true,
  );

  state.layout.navBackEl.addEventListener("click", () => {
    highlightController.setPopoverOpen(false);
    void navigateHistory(state, "back");
  });
  state.layout.navForwardEl.addEventListener("click", () => {
    highlightController.setPopoverOpen(false);
    void navigateHistory(state, "forward");
  });
  updateNavigationButtons(state);
}

function registerModelSync(state: RuntimeState): void {
  const highlightController = requireHighlightController(state);
  state.editor.onDidChangeModel(() => {
    const model = state.editor.getModel();
    if (!model) {
      void highlightController.refreshInactiveRangesForActiveFile();
      return;
    }
    const fileId = getModelFileId(state, model);
    state.modelVersionByFileId.set(fileId, getModelDocumentVersion(model));
    state.documentState.currentFileId = fileId;
    setFileStatus(state, fileId, model.getLineCount());
    void highlightController.handleActiveFileChanged(fileId, {
      awaitDecorations: false,
      refreshContextIfOpen: false,
    });
  });

  state.editor.onDidChangeCursorPosition((event: any) => {
    const model = state.editor.getModel();
    if (!model) return;
    let fileId = "";
    try {
      fileId = getModelFileId(state, model);
    } catch {
      return;
    }
    const line = Number(event?.position?.lineNumber);
    const col = Number(event?.position?.column);
    if (!Number.isFinite(line) || !Number.isFinite(col)) return;
    const cursor = normalizeTabCursor(line, col);
    state.tabCursorByFileId.set(fileId, cursor);
    state.currentNav = normalizeNavEntry(fileId, cursor.line, cursor.col);
  });

  state.editor.onDidChangeModelContent(() => {
    const model = state.editor.getModel();
    if (!model) return;
    const fileId = getModelFileId(state, model);
    const version = getModelDocumentVersion(model);
    state.modelVersionByFileId.set(fileId, version);
    markPreciseAnalysisState(state, fileId, "stale", null, version);
    state.inactiveBranchRangesByFileId.delete(fileId);
    state.semanticTokenCacheByFileId.delete(fileId);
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

function registerEditorZoomControls(state: RuntimeState): void {
  const zoomStep = EDITOR_ZOOM_STEP_PERCENT;
  state.layout.zoomOutEl.addEventListener("click", () => {
    setEditorZoomPercent(state, state.codeZoomPercent - zoomStep, { persist: true });
  });
  state.layout.zoomInEl.addEventListener("click", () => {
    setEditorZoomPercent(state, state.codeZoomPercent + zoomStep, { persist: true });
  });
  state.layout.zoomResetEl.addEventListener("click", () => {
    setEditorZoomPercent(state, DEFAULT_EDITOR_ZOOM_PERCENT, { persist: true });
  });

  const editorDomNode = state.editor.getDomNode?.() as HTMLElement | null;
  const wheelTarget = editorDomNode || state.layout.editorEl;
  if (wheelTarget) {
    // Keep browser page-zoom from hijacking Ctrl/Cmd+Wheel while pointer is over editor.
    wheelTarget.addEventListener(
      "wheel",
      (event) => {
        if (!(event.ctrlKey || event.metaKey)) return;
        if (event.deltaY === 0) return;
        event.preventDefault();
        const direction = event.deltaY < 0 ? 1 : -1;
        setEditorZoomPercent(state, state.codeZoomPercent + direction * zoomStep, { persist: true });
      },
      { passive: false },
    );
  }

  syncEditorZoomUi(state);
}

async function mountSingle(root: HTMLElement): Promise<void> {
  const versionDir = root.dataset.viewerVersion;
  if (!versionDir) {
    throw new Error("Missing data-viewer-version for viewer-v2 root.");
  }
  const routing = await resolveBootstrapRouting(root);
  root.setAttribute("data-svv2-locale", routing.locale);
  const settings = resolveBootstrapSettings(root);

  const [monaco, manifest] = await Promise.all([loadMonacoFromCdn(), loadManifest(versionDir)]);
  const catalog = await loadUnityLanguageCatalog(manifest);
  const quickStartGroups = buildQuickStartGroups(manifest.files);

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
  const highlightController = createHighlightPreprocessController(state, {
    text,
    setStatus,
    flushPendingDocumentUpdate,
    captureDocumentSnapshot,
    syncDocumentToWorkerTarget,
    applyDiagnosticsForFile,
    refreshSemanticTokensForActiveModel,
    registerShaderV2Languages,
    triggerFileDownload,
    isLsRequestCancelledError,
  });
  highlightControllerByState.set(state, highlightController);
  const workbenchController = createWorkbenchController(state, {
    text,
    setStatus,
    openFile,
    loadFilePayload,
    navigateToEntry,
    applyEditorModeState,
    applyAllKnownDiagnostics,
    syncIncludeGraphToWorker,
    requestProjectSymbolHydration,
    triggerFileDownload,
    registerHighlightUiBindings: () => highlightController.registerUiBindings(),
    setHighlightPopoverOpen: (open) => highlightController.setPopoverOpen(open),
    syncHighlightUi: () => highlightController.syncUi(),
    refreshHighlightInactiveRanges: () => highlightController.refreshInactiveRangesForActiveFile(),
    updateNavigationButtons: () => updateNavigationButtons(state),
    applyPanelCollapseState,
  });
  workbenchControllerByState.set(state, workbenchController);
  state.root.dataset.preciseBranchTracking = state.preciseBranchTrackingEnabled ? "true" : "false";
  state.root.dataset.semanticInactiveDimming = isEffectiveInactiveSemanticDimmingEnabled(state) ? "true" : "false";
  state.root.dataset.inactiveBranchRangeDimming = isEffectiveInactiveBranchRangeDimmingEnabled(state) ? "true" : "false";
  rememberSavedCustomHighlightMacros(state, state.highlightEnabledMacros);
  highlightController.syncUi();
  await initializeWorkerClients(state, {
    enabledMacros: getEnabledHighlightMacroList(state),
    verifyPersistedPreciseSnapshots: isPreprocessSnapshotVerifyDebugEnabled(),
  });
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
    } else {
      console.warn("[shader-viewer-v2] workspace share payload decode failed");
    }
  } else if (routing.deepLink.pageId) {
    state.workbenchState.activePageId = routing.deepLink.pageId;
  }
  workbenchController.syncActivePageRoutePath();

  workbenchController.registerVirtualWorkspaceFiles();
  const hasExplicitDeepLinkLocation = !!preferredDeepLinkFileId
    || !!routing.deepLink.line
    || !!routing.deepLink.col
    || !!routing.deepLink.workspacePayload;
  if (!hasExplicitDeepLinkLocation && isEditorWorkbenchPageId(state.workbenchState.activePageId)) {
    const savedSession = workbenchController.readSessionSnapshot(state.workbenchState.activePageId);
    if (savedSession) {
      workbenchController.restoreSessionSnapshot(savedSession);
    }
  }
  rebuildAllVirtualIncludeEdges(state);
  state.includeTargetsBySource = buildIncludeTargetsMap(composeIncludeGraph(state));

  highlightController.registerWorkerListeners();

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
  workbenchController.registerUiBindings();
  registerDocsTocResizeObserver(state);
  registerModelSync(state);
  registerEditorMetricsSync(state);
  registerEditorZoomControls(state);
  applyEditorModeState(state, false);
  applyPanelCollapseState(state);
  workbenchController.syncUi();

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
    await openFile(state, initialFileId, routing.deepLink.line || undefined, routing.deepLink.col || undefined);
    applyAllKnownDiagnostics(state);
  } else {
    if (state.workbenchState.activePageId === "code") {
      workbenchController.activateQuickStartTab({ ensureTab: true });
      setStatus(state, text(state, "quickstart.tab.label"));
    } else {
      workbenchController.handleFileOpened(null);
    }
  }

  scheduleProjectSymbolHydration(state);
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

