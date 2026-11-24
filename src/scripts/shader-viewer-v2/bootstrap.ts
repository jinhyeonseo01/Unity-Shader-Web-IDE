import { loadMonacoFromCdn } from "../shared/monaco/monaco-cdn";
import { indexFileEntries, indexIncludeGraph, setKeywordProvider, setWorkspaceSourceProvider } from "./bootstrap/index-v5-bridge";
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
  type ViewerV2SymbolLoadProgress,
} from "./symbol-index-loader";
import {
  buildFileStatusMessage,
  buildLoadingPopupContent,
  removeLoadingPopupTask,
  upsertLoadingPopupTask,
} from "./viewer/loading-status";
import { getViewerV2Text } from "./i18n";
import type { ViewerV2TextParams } from "./i18n-types";
import {
  resolveViewerV2WorkbenchPageMode,
} from "./state/workbench-state";
import { mountViewerV2Layout } from "./ui/layout";
import { setPanelToggleIcon } from "./ui/layout-icons";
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
} from "./state/virtual-workspace-state";
import { fetchJsonNoStore } from "../shared/http/fetch-json";
import { traceRuntime, traceRuntimeError } from "./runtime-trace";
import {
  buildQuickStartGroups,
} from "./bootstrap/quick-start";
import {
  CODE_VIEWER_TAB_SIZE,
  MAX_EDITOR_ZOOM_PERCENT,
  MIN_EDITOR_ZOOM_PERCENT,
  WORKSPACE_EDITOR_TAB_SIZE,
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
  normalizeEditorZoomPercent,
  resolvePreprocessSnapshotVerifyDebugEnabled,
  resolveBootstrapSettings,
  storeEditorZoomPercent,
} from "./bootstrap/settings";
import {
  getEnabledHighlightMacroList,
  isEffectiveInactiveBranchRangeDimmingEnabled,
  isEffectiveInactiveSemanticDimmingEnabled,
  rememberSavedCustomHighlightMacros,
} from "./bootstrap/highlight-macro-state";
import { clearHydrationCheckpoint } from "./symbol-index-loader-checkpoint";
import { clearSymbolTableCache } from "./symbol-index-loader-cache";
import {
  createHighlightPreprocessController,
} from "./bootstrap/highlight-preprocess-controller";
import {
  createWorkbenchController,
  type WorkbenchController,
} from "./bootstrap/workbench-controller";
import { createWorkspaceDialogController } from "./bootstrap/workspace-dialog-controller";
import {
  createEditorDocumentController,
  type EditorDocumentController,
} from "./bootstrap/editor-document-controller";
import {
  createMonacoRegistrationController,
  type MonacoRegistrationController,
} from "./bootstrap/monaco-registration-controller";
import {
  createDocumentSourceController,
} from "./bootstrap/document-source-controller";
import {
  createModelLifecycleController,
  type ModelLifecycleController,
} from "./bootstrap/model-lifecycle-controller";
import {
  createProjectSymbolHydrationController,
} from "./bootstrap/project-symbol-hydration-controller";
import { bumpProjectConfigEpochWithTrace, type ProjectConfigEpochReason } from "./bootstrap/project-config-epoch";
import { createWorkerClients, initializeWorkerClients } from "./bootstrap/worker-clients";
import { getLiveModelForFile, getTrackedModelVersionEntries } from "./bootstrap/model-registry";
import { runBootstrapStartupFlow } from "./bootstrap/startup-flow";
const workbenchControllerByState = new WeakMap<RuntimeState, WorkbenchController>();
const PROJECT_SYMBOL_HYDRATION_POPUP_TASK_ID = "project-symbol-hydration";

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

function setStatus(state: RuntimeState, text: string): void {
  state.layout.toolbarStatusEl.textContent = text;
}

function text(
  state: RuntimeState,
  key: string,
  params?: Record<string, unknown>,
): string {
  const normalizedParams: ViewerV2TextParams | undefined = params
    ? Object.fromEntries(
        Object.entries(params)
          .filter(([, value]) => value !== undefined && value !== null)
          .map(([token, value]) => [
            token,
            typeof value === "number" || typeof value === "string" ? value : String(value),
          ]),
      ) as ViewerV2TextParams
    : undefined;
  return getViewerV2Text(
    state.locale,
    key as Parameters<typeof getViewerV2Text>[1],
    normalizedParams,
  );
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
  for (const [fileId, version] of getTrackedModelVersionEntries(state)) {
    markPreciseAnalysisState(
      state,
      fileId,
      state.preciseBranchTrackingEnabled ? "stale" : "fast-ready",
      null,
      version,
    );
  }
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
  upsertLoadingPopupTask(state.layout, PROJECT_SYMBOL_HYDRATION_POPUP_TASK_ID, "project-symbols", {
    title: content.title,
    detail: content.detail,
  });
}

function applyPanelCollapseState(state: RuntimeState): void {
  const isMobilePanelLayout = window.matchMedia("(max-width: 980px)").matches;
  const filesDirection = isMobilePanelLayout
    ? (state.uiState.filesCollapsed ? "down" : "up")
    : (state.uiState.filesCollapsed ? "right" : "left");
  const outlineDirection = isMobilePanelLayout
    ? (state.uiState.outlineCollapsed ? "down" : "up")
    : (state.uiState.outlineCollapsed ? "left" : "right");
  state.layout.shellEl.classList.toggle("is-files-collapsed", state.uiState.filesCollapsed);
  state.layout.shellEl.classList.toggle("is-outline-collapsed", state.uiState.outlineCollapsed);
  setPanelToggleIcon(state.layout.filesToggleIconEl, filesDirection);
  setPanelToggleIcon(state.layout.outlineToggleIconEl, outlineDirection);
  // Grid track changes can cause transient cursor-hit mismatch until editor layout settles.
  window.requestAnimationFrame(() => {
    state.editor.layout();
  });
}

async function loadManifest(versionDir: string): Promise<ViewerV2Manifest> {
  const [manifest, v5IncludeGraph, v5Files] = await Promise.all([
    fetchJsonNoStore<ViewerV2Manifest>(`/generated/${versionDir}/viewer-v2/manifest.json`),
    indexIncludeGraph(),
    indexFileEntries(),
  ]);
  // Files only Index v5 knows (e.g. the shader files under Runtime/): listed
  // with an empty filePath, which makes the payload load from v5 sources.
  if (v5Files) {
    const listed = new Set(manifest.files.map((file) => file.fileId));
    const extra = v5Files
      .filter((file) => !listed.has(file.fileId))
      .map((file) => ({
        fileId: file.fileId,
        fileKey: file.key,
        displayPath: file.fileId,
        language: file.language,
        lineCount: file.lineCount,
        symbolCount: 0,
        outlineCount: 0,
        includesCount: 0,
        filePath: "",
      }));
    if (extra.length > 0) manifest.files = [...manifest.files, ...extra].sort((a, b) => a.fileId.localeCompare(b.fileId));
  }
  // Include graph from Index v5 (static, preprocessor resolution rules),
  // limited to files the viewer can open; the v2 graph only as a fallback.
  if (v5IncludeGraph) {
    const known = new Set(manifest.files.map((file) => file.fileId));
    manifest.includeGraph = v5IncludeGraph.filter((edge) => known.has(edge.sourceFileId ?? "") && known.has(edge.target));
  }
  return manifest;
}

function resolveInitialFileId(state: RuntimeState, preferredFileId: string | null = null): string {
  if (preferredFileId && state.documentState.filesById.has(preferredFileId)) return preferredFileId;
  const fromDataset = decodeFileIdDatasetValue(state.root.dataset.fileId || "");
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

function decodeFileIdDatasetValue(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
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
  reason: ProjectConfigEpochReason,
  projectSnapshotId: string | null = null,
): Promise<void> {
  // Snapshot-replace project index in worker.
  // Keep a monotonic epoch so stale semantic-token responses are discarded after hydration/reconfigure.
  state.projectConfigInFlight = true;
  state.semanticWorkerConfigInFlight = true;
  bumpProjectConfigEpochWithTrace(state, "begin", reason, {
    domainCount: Object.keys(payload.domains).length,
    typeCount: payload.types.length,
    bindingCount: payload.bindings.length,
    projectSnapshotId,
  });
  try {
    const request = {
      schemaVersion: "4.0" as const,
      projectSnapshotId,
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
    state.semanticWorkerConfigInFlight = false;
    bumpProjectConfigEpochWithTrace(state, "end", reason, {
      domainCount: Object.keys(payload.domains).length,
      typeCount: payload.types.length,
      bindingCount: payload.bindings.length,
      projectSnapshotId,
    });
  }
}

function syncProjectSymbolUiState(state: RuntimeState): void {
  requireWorkbenchController(state).syncProjectSymbolUiState();
}

function parseEmbedSurfaceDataset(value: string | undefined): "none" | "code" {
  return value === "code" ? "code" : "none";
}

function parseEmbedModeDataset(value: string | undefined): "readonly" | "editable" {
  return value === "editable" ? "editable" : "readonly";
}

async function mountSingle(root: HTMLElement): Promise<void> {
  traceRuntime("bootstrap", "mount-start");
  const versionDir = root.dataset.viewerVersion;
  if (!versionDir) {
    throw new Error("Missing data-viewer-version for viewer-v2 root.");
  }
  const routing = await resolveBootstrapRouting(root);
  const embedSurface = parseEmbedSurfaceDataset(root.dataset.svv2EmbedSurface);
  const embedMode = parseEmbedModeDataset(root.dataset.svv2EmbedMode);
  traceRuntime("bootstrap", "routing-resolved", {
    locale: routing.locale,
    routePageId: routing.routePageId,
    deepLinkPageId: routing.deepLink.pageId,
    deepLinkFileId: routing.deepLink.fileId,
    activeHelpDocId: routing.activeHelpDocId,
    embedSurface,
    embedMode,
    embedLineRange: routing.deepLink.embedLineRange,
  });
  root.setAttribute("data-svv2-locale", routing.locale);
  root.setAttribute("data-svv2-version-dir", versionDir);
  const settings = resolveBootstrapSettings(root);
  traceRuntime("bootstrap", "settings-resolved", {
    runtimeTraceEnabled: settings.runtimeTraceEnabled,
    disableSymbolCacheEnabled: settings.disableSymbolCacheEnabled,
    disablePersistedPreprocessCacheEnabled: settings.disablePersistedPreprocessCacheEnabled,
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
  const mobilePanelLayoutMedia = window.matchMedia("(max-width: 980px)");
  const syncPanelToggleIconsForViewport = () => {
    applyPanelCollapseState(state);
  };
  const { dialogApi } = createWorkspaceDialogController(layout);
  const editor = monaco.editor.create(layout.editorEl, {
    language: "hlsl",
    theme: "shader-v2-dark",
    minimap: { enabled: embedSurface !== "code" },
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
    glyphMargin: embedSurface !== "code",
    folding: embedSurface !== "code",
    lineDecorationsWidth: embedSurface === "code" ? 8 : undefined,
    overviewRulerLanes: embedSurface === "code" ? 0 : undefined,
    hideCursorInOverviewRuler: embedSurface === "code",
    renderLineHighlight: embedSurface === "code" ? "none" : "line",
    occurrencesHighlight: embedSurface === "code" ? "off" : "singleFile",
    selectionHighlight: embedSurface !== "code",
  });

  const workerClients = createWorkerClients();
  const state = createRuntimeState({
    root,
    monaco,
    editor,
    locale: routing.locale,
    embedSurface,
    embedMode,
    embedLineRange: routing.deepLink.embedLineRange,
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
    storedAnalysisBridgeSettings: settings.storedAnalysisBridgeSettings,
    runtimeTraceEnabled: settings.runtimeTraceEnabled,
    disableSymbolCacheEnabled: settings.disableSymbolCacheEnabled,
    disablePersistedPreprocessCacheEnabled: settings.disablePersistedPreprocessCacheEnabled,
    preciseBranchTrackingEnabled: settings.preciseBranchTrackingEnabled,
    backgroundPrecisePreparationEnabled: settings.backgroundPrecisePreparationEnabled,
    inactiveSemanticDimmingEnabled: settings.inactiveSemanticDimmingEnabled,
    inactiveBranchRangeDimmingEnabled: settings.inactiveBranchRangeDimmingEnabled,
    quickStartGroups,
    initialZoomPercent: settings.initialZoomPercent,
  });
  setWorkspaceSourceProvider(() =>
    listVirtualWorkspaceFiles(state.virtualWorkspace).map((file) => [file.fileId, String(file.source || "")]));
  setKeywordProvider(() => [...state.highlightEnabledMacros]);
  if (typeof mobilePanelLayoutMedia.addEventListener === "function") {
    mobilePanelLayoutMedia.addEventListener("change", syncPanelToggleIconsForViewport);
  } else if (typeof (mobilePanelLayoutMedia as any).addListener === "function") {
    (mobilePanelLayoutMedia as any).addListener(syncPanelToggleIconsForViewport);
  }
  let editorDocumentController: EditorDocumentController | null = null;
  let modelLifecycleController: ModelLifecycleController | null = null;
  let projectSymbolHydrationController: ReturnType<typeof createProjectSymbolHydrationController> | null = null;
  let workbenchController: WorkbenchController | null = null;
  const requireMountedEditorDocumentController = (): EditorDocumentController => {
    if (!editorDocumentController) {
      throw new Error("Editor document controller has not been initialized.");
    }
    return editorDocumentController;
  };
  const requireMountedModelLifecycleController = (): ModelLifecycleController => {
    if (!modelLifecycleController) {
      throw new Error("Model lifecycle controller has not been initialized.");
    }
    return modelLifecycleController;
  };
  const requireMountedWorkbenchController = (): WorkbenchController => {
    if (!workbenchController) {
      throw new Error("Workbench controller has not been initialized.");
    }
    return workbenchController;
  };
  const documentSourceController = createDocumentSourceController(state);
  const highlightController = createHighlightPreprocessController(state, {
    text,
    setStatus,
    flushPendingDocumentUpdate: (_state, fileId) => requireMountedEditorDocumentController().flushPendingDocumentUpdate(fileId),
    captureLiveModelSnapshot: (_state, fileId) => requireMountedModelLifecycleController().captureLiveModelSnapshot(fileId),
    captureStaticDocumentSnapshot: (_state, fileId) => documentSourceController.captureStaticDocumentSnapshot(fileId),
    loadFilePayload: (_state, fileId) => documentSourceController.loadFilePayload(fileId),
    syncDocumentToWorkerTarget: (_state, target, fileId, options) =>
      requireMountedEditorDocumentController().syncDocumentToWorkerTarget(target, fileId, options),
    applyDiagnosticsForFile: (_state, fileId) => requireMountedEditorDocumentController().applyDiagnosticsForFile(fileId),
    refreshSemanticTokensForActiveModel: () => requireMountedEditorDocumentController().refreshSemanticTokensForActiveModel(),
    registerShaderV2Languages,
    triggerFileDownload,
    clearProjectSymbolCaches: async () => {
      await clearSymbolTableCache();
      clearHydrationCheckpoint(state.manifest.versionDir);
    },
    requestProjectSymbolHydration: () => projectSymbolHydrationController
      ? projectSymbolHydrationController.requestProjectSymbolHydration()
      : Promise.reject(new Error("Project symbol hydration controller has not been initialized.")),
    clearRecentHistory: () => requireMountedWorkbenchController().clearRecentHistory(),
    resetWorkspaceData: () => requireMountedWorkbenchController().resetWorkspaceData(),
    resolvePreprocessSnapshotVerifyDebugEnabled,
    isLsRequestCancelledError,
  });
  traceRuntime("bootstrap", "controller-created", {
    controller: "highlight-preprocess",
  });
  projectSymbolHydrationController = createProjectSymbolHydrationController(state, {
    text,
    setStatus,
    configureProjectState: (nextState, payload, reason, projectSnapshotId) =>
      configureProjectState(nextState, catalog, payload, reason, projectSnapshotId),
    syncProjectSymbolUiState,
    refreshSemanticTokensForActiveModel: () => requireMountedEditorDocumentController().refreshSemanticTokensForActiveModel(),
    scheduleActiveFileStatusRefresh,
    showProjectSymbolsLoadingPopup: (nextState) => {
      upsertLoadingPopupTask(
        nextState.layout,
        PROJECT_SYMBOL_HYDRATION_POPUP_TASK_ID,
        "project-symbols",
        {
          title: getViewerV2Text(nextState.locale, "loading.popup.projectTitle"),
          detail: getViewerV2Text(nextState.locale, "loading.popup.projectDetail"),
        },
      );
    },
    updateProjectSymbolsLoadingProgress: updateLoadingPopupFromProgress,
    removeProjectSymbolsLoadingPopup: (nextState) => {
      removeLoadingPopupTask(nextState.layout, PROJECT_SYMBOL_HYDRATION_POPUP_TASK_ID);
    },
  });
  traceRuntime("bootstrap", "controller-created", {
    controller: "project-symbol-hydration",
  });
  workbenchController = createWorkbenchController(state, {
    text,
    dialogApi,
    setStatus,
    openFile: (_state, fileId, focusLine, focusCol) =>
      requireMountedEditorDocumentController().openFile(fileId, focusLine, focusCol),
    loadFilePayload: (_state, fileId) => documentSourceController.loadFilePayload(fileId),
    navigateToEntry: (_state, entry, options) => requireMountedEditorDocumentController().navigateToEntry(entry, options),
    applyEditorModeState,
    applyAllKnownDiagnostics: () => requireMountedEditorDocumentController().applyAllKnownDiagnostics(),
    refreshWorkspaceIncludeGraph: async (nextState) => {
      rebuildAllVirtualIncludeEdges(nextState);
      await syncIncludeGraphToWorker(nextState);
    },
    requestProjectSymbolHydration: () => projectSymbolHydrationController
      ? projectSymbolHydrationController.requestProjectSymbolHydration()
      : Promise.reject(new Error("Project symbol hydration controller has not been initialized.")),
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
  modelLifecycleController = createModelLifecycleController(state, {
    setStatus,
    documentSource: documentSourceController,
    syncDocumentToWorkerTarget: (target, fileId, options) =>
      requireMountedEditorDocumentController().syncDocumentToWorkerTarget(target, fileId, options),
    syncIncludeGraphToWorker,
    rebuildVirtualIncludeEdgesForFile,
    onLiveModelContentChanged: (fileId, version) =>
      requireMountedEditorDocumentController().handleLiveModelContentChanged(fileId, version),
  });
  traceRuntime("bootstrap", "controller-created", {
    controller: "model-lifecycle",
  });
  editorDocumentController = createEditorDocumentController(state, {
    text,
    setStatus,
    documentSource: documentSourceController,
    modelLifecycle: modelLifecycleController,
    syncIncludeGraphToWorker,
    rebuildVirtualIncludeEdgesForFile,
    applyEditorModeState,
    highlight: {
      setPopoverOpen: (open) => highlightController.setPopoverOpen(open),
      detachVisiblePresentationOwner: () => highlightController.detachVisiblePresentationOwner(),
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
  traceRuntime("bootstrap", "controller-created", {
    controller: "editor-document",
  });
  const monacoRegistrationController: MonacoRegistrationController = createMonacoRegistrationController(state, {
    text,
    setStatus,
    editorDocument: editorDocumentController,
    modelLifecycle: modelLifecycleController,
    highlight: {
      beginProgressiveInteractiveAccuracy: (fileId, interactionKind, cancelToken) =>
        highlightController.beginProgressiveInteractiveAccuracy(fileId, interactionKind, cancelToken),
      ensureRootPreciseReady: (fileId, cancelToken) =>
        highlightController.ensureRootPreciseReady(fileId, cancelToken),
      ensureStrictInteractiveAccuracyReady: (fileId, interactionKind, requestedOverlayTargets, cancelToken) =>
        highlightController.ensureStrictInteractiveAccuracyReady(fileId, interactionKind, requestedOverlayTargets, cancelToken),
      ensureInteractiveAccuracyReady: (fileId, interactionKind, cancelToken) =>
        highlightController.ensureInteractiveAccuracyReady(fileId, interactionKind, cancelToken),
      ensureNavigationReady: (fileId, cancelToken) => highlightController.ensureNavigationReady(fileId, cancelToken),
      awaitVisibleSemanticTokensForCurrentFile: (fileId, cancelToken) =>
        highlightController.awaitVisibleSemanticTokensForCurrentFile(fileId, cancelToken),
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
  await runBootstrapStartupFlow(state, {
    routing,
    text: (key, params) => text(state, key, params),
    workbenchController,
    highlightController,
    editorDocumentController,
    initializeWorkers: () => initializeWorkerClients(state, {
      enabledMacros: getEnabledHighlightMacroList(state),
      verifyPersistedPreciseSnapshots: resolvePreprocessSnapshotVerifyDebugEnabled(),
    }),
    refreshTopbarCounter: () => {
      void refreshTopbarCounter(state.layout.topbarCounterEl);
    },
    rebuildIncludeGraph: () => {
      rebuildAllVirtualIncludeEdges(state);
      state.includeTargetsBySource = buildIncludeTargetsMap(composeIncludeGraph(state));
    },
    configureEmptyProjectState: () => configureProjectState(state, catalog, {
      domains: {
        macro: { symbols: [], references: [] },
        include: { symbols: [], references: [] },
        type: { symbols: [], references: [] },
        value: { symbols: [], references: [] },
      },
      types: [],
      bindings: [],
    }, "empty-project-state", null),
    registerRuntime: async () => {
      await monacoRegistrationController.registerProviders();
      monacoRegistrationController.registerEditorCommands();
      workbenchController.registerUiBindings();
      registerDocsTocResizeObserver(state);
      modelLifecycleController.registerEditorModelListeners();
      monacoRegistrationController.registerEditorMetricsSync();
      monacoRegistrationController.registerEditorZoomControls();
      applyEditorModeState(state, false);
      applyPanelCollapseState(state);
      workbenchController.syncUi();
    },
    resolveInitialFileId: (preferredFileId) => resolveInitialFileId(state, preferredFileId),
    scheduleProjectSymbolHydration: () => {
      if (!projectSymbolHydrationController) {
        throw new Error("Project symbol hydration controller has not been initialized.");
      }
      projectSymbolHydrationController.scheduleProjectSymbolHydration();
    },
    setStatus: (nextText) => {
      setStatus(state, nextText);
    },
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

