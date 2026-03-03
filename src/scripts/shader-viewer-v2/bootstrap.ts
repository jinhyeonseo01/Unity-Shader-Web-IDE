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
import {
  buildFileStatusMessage,
  buildLoadingPopupContent,
  hideLoadingPopup as hideLoadingPopupUi,
  setLoadingPopup,
} from "./viewer/loading-status";
import {
  getViewerContextActions,
  showViewerContextMenu,
  type ViewerContextActionId,
} from "./viewer/context-menu";
import { createDocumentState } from "./state/document-state";
import { createInitialUiState } from "./state/ui-state";
import {
  createInitialWorkbenchState,
  VIEWER_V2_WORKBENCH_PAGES,
  type ViewerV2WorkbenchPageId,
} from "./state/workbench-state";
import { ensureTabFileOpen, moveTabFileToEnd, reorderTabFiles } from "./state/tab-strip-state";
import { mountViewerV2Layout } from "./ui/layout";
import { renderFeatureNav } from "./ui/feature-nav";
import { renderFilesPanel } from "./ui/files-panel";
import { renderOutlinePanel } from "./ui/outline-panel";
import { renderTopTabs } from "./ui/top-tabs";
import { renderDocsSitemap } from "./ui/docs-sitemap";
import {
  getViewerHelpCatalog,
  type ViewerHelpCatalog,
  type ViewerHelpDoc,
  type ViewerHelpLocale,
} from "./docs/help-docs";
import { renderHelpMarkdown } from "./docs/markdown-renderer";
import {
  renderVirtualWorkspacePanel,
  type VirtualWorkspaceContextTarget,
  type VirtualWorkspaceDragEntry,
} from "./ui/virtual-workspace-panel";
import {
  applyWorkspaceSharePayload as applyWorkspaceSharePayloadCore,
  buildWorkspaceSharePayload as buildWorkspaceSharePayloadCore,
  encodeWorkspaceSharePayload,
  parseDeepLinkStateFromUrl as parseDeepLinkStateFromUrlCore,
  resolveConfiguredSiteOrigin as resolveConfiguredSiteOriginCore,
  resolveSharedWorkspaceFileId as resolveSharedWorkspaceFileIdCore,
  SHARE_PAGE_QUERY_PARAM,
  SHARE_WORKSPACE_QUERY_PARAM,
  toWorkspaceRelativePath,
  type ParsedDeepLinkState,
  type WorkspaceSharePayloadV1,
} from "./workspace/share-link";
import {
  getPathExtension as getPathExtensionCore,
  normalizeZipEntryPath as normalizeZipEntryPathCore,
  toWorkspaceExportPath as toWorkspaceExportPathCore,
  toWorkspaceImportPath as toWorkspaceImportPathCore,
} from "./workspace/zip-paths";
import {
  createWorkspaceClipboard,
  getWorkspaceContextActions as getWorkspaceContextActionsCore,
  getWorkspaceContextTargetFolderPath as getWorkspaceContextTargetFolderPathCore,
  hideWorkspaceContextMenu as hideWorkspaceContextMenuCore,
  isWorkspaceRootFolder as isWorkspaceRootFolderCore,
  showWorkspaceContextMenu as showWorkspaceContextMenuCore,
  type WorkspaceClipboard,
  type WorkspaceContextActionId,
} from "./workspace/context-menu";
import {
  promptWorkspaceFileNameWithExtension as promptWorkspaceFileNameWithExtensionCore,
  promptWorkspaceImportExtensions as promptWorkspaceImportExtensionsCore,
} from "./workspace/file-prompts";
import { buildWorkspaceFileTemplate } from "./workspace/file-templates";
import {
  buildWorkspaceZipBytes,
  collectWorkspaceZipCandidates,
  tryReadWorkspaceZipArchive,
  type WorkspaceZipCandidate,
} from "./workspace/zip-transfer";
import {
  createInitialVirtualWorkspaceState,
  copyVirtualFile,
  copyVirtualFolder,
  createVirtualFile,
  createVirtualFolder,
  deleteVirtualFile,
  deleteVirtualFolder,
  getVirtualFileById,
  getVirtualFileByPath,
  getVirtualFilePathFromId,
  getVirtualFileParentPath,
  getVirtualFolderParentPath,
  isVirtualFileId,
  listVirtualWorkspaceFiles,
  listVirtualWorkspaceFolders,
  listVirtualWorkspaceSupportedExtensions,
  moveVirtualFile,
  moveVirtualFolder,
  persistVirtualWorkspaceState,
  renameVirtualFile,
  renameVirtualFolder,
  selectVirtualWorkspaceFolder,
  toggleVirtualWorkspaceFolderCollapsed,
  updateVirtualFileSource,
  VIRTUAL_WORKSPACE_ROOT_PATH,
  type VirtualWorkspaceFileRemap,
  type VirtualWorkspaceState,
  type VirtualWorkspaceFile,
} from "./state/virtual-workspace-state";
import {
  normalizeWorkspaceSelectionState,
  removeWorkspaceSelectionFileId,
  remapWorkspaceSelectionFileIds,
  summarizeWorkspaceSelection,
  toWorkspaceFileSelectionKey,
  toWorkspaceFolderSelectionKey,
  type VirtualWorkspaceEntryKey,
} from "./state/workspace-selection-state";

type MonacoLike = any;

type ViewerV2NavigationEntry = {
  fileId: string;
  line: number;
  col: number;
};

type ViewerV2Locale = "ko" | "en";
type ViewerV2LocaleRouteMap = Record<ViewerV2Locale, Record<ViewerV2WorkbenchPageId, string>>;

type RuntimeState = {
  root: HTMLElement;
  monaco: MonacoLike;
  editor: any;
  locale: ViewerV2Locale;
  localeRoutes: ViewerV2LocaleRouteMap;
  workbenchPageRoutes: Record<ViewerV2WorkbenchPageId, string>;
  helpCatalog: ViewerHelpCatalog;
  helpDocsById: Map<string, ViewerHelpDoc>;
  activeHelpDocId: string | null;
  manifest: ViewerV2Manifest;
  layout: ReturnType<typeof mountViewerV2Layout>;
  lsClient: ShaderViewerV2LsClient;
  documentState: ReturnType<typeof createDocumentState>;
  uiState: ReturnType<typeof createInitialUiState>;
  workbenchState: ReturnType<typeof createInitialWorkbenchState>;
  modelByFileId: Map<string, any>;
  modelFileIdByUri: Map<string, string>;
  modelVersionByFileId: Map<string, number>;
  filePayloadPromises: Map<string, Promise<ViewerV2FilePayload>>;
  diagnosticsByFileId: Map<string, ViewerV2Diagnostic[]>;
  updateTimers: Map<string, number>;
  updateInFlightByFileId: Map<string, Promise<void>>;
  indexedWorkerDocsByFileId: Set<string>;
  includeTargetsBySource: Map<string, Set<string>>;
  baseIncludeGraph: ViewerV2Manifest["includeGraph"];
  includeLiteralToTargets: Map<string, string[]>;
  virtualWorkspace: VirtualWorkspaceState;
  virtualIncludeEdgesBySource: Map<string, ViewerV2Manifest["includeGraph"]>;
  includePreloadPromises: Map<string, Promise<void>>;
  projectSymbolsReady: boolean;
  projectSymbolsFailed: boolean;
  projectSymbolCount: number;
  projectReferenceCount: number;
  projectChunkCount: number;
  codeZoomPercent: number;
  navBack: ViewerV2NavigationEntry[];
  navForward: ViewerV2NavigationEntry[];
  currentNav: ViewerV2NavigationEntry | null;
  workspaceClipboard: WorkspaceClipboard | null;
  workspaceSelectedEntryKeys: Set<VirtualWorkspaceEntryKey>;
  workspaceSelectionAnchorKey: VirtualWorkspaceEntryKey | null;
  workspaceEditModeInitialized: boolean;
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

const DEFAULT_EDITOR_ZOOM_PERCENT = 100;
const MIN_EDITOR_ZOOM_PERCENT = 40;
const MAX_EDITOR_ZOOM_PERCENT = 200;
const EDITOR_ZOOM_STEP_PERCENT = 8;
const DEFAULT_EDITOR_FONT_SIZE_PX = 13;
const MIN_EDITOR_FONT_SIZE_PX = 8;
const CODE_VIEWER_TAB_SIZE = 2;
const WORKSPACE_EDITOR_TAB_SIZE = 4;
// Bump storage key to reset legacy persisted zoom and ensure default starts at 100%.
const EDITOR_ZOOM_STORAGE_KEY = "shader-viewer-v2.editor.zoomPercent.v2";
const WORKSPACE_FILE_EXTENSIONS = listVirtualWorkspaceSupportedExtensions();
const WORKSPACE_IMPORT_EXTENSIONS = new Set<string>(WORKSPACE_FILE_EXTENSIONS);
const WORKBENCH_PAGE_IDS = new Set<ViewerV2WorkbenchPageId>(["code", "edit", "docs"]);

function normalizeRoutePath(pathname: string): string {
  const normalized = String(pathname || "").trim().replace(/\\/g, "/");
  if (!normalized) return "/";
  const withLeadingSlash = normalized.startsWith("/") ? normalized : `/${normalized}`;
  const noTrailingSlash = withLeadingSlash.replace(/\/+$/, "");
  return `${noTrailingSlash || "/"}/`;
}

function parseWorkbenchPageId(value: unknown): ViewerV2WorkbenchPageId | null {
  const normalized = String(value || "").trim().toLowerCase();
  if (!normalized) return null;
  if (normalized === "viewer" || normalized === "shader-viewer") return "code";
  if (normalized === "workspace" || normalized === "workspaces") return "edit";
  if (normalized === "document" || normalized === "documents") return "docs";
  return WORKBENCH_PAGE_IDS.has(normalized as ViewerV2WorkbenchPageId)
    ? (normalized as ViewerV2WorkbenchPageId)
    : null;
}

function parseViewerLocale(value: unknown): ViewerHelpLocale {
  return String(value || "").trim().toLowerCase() === "en" ? "en" : "ko";
}

function resolveLocaleRouteMap(root: HTMLElement): ViewerV2LocaleRouteMap {
  const koCode = normalizeRoutePath(root.dataset.routeKoCode || "/ide/");
  const koEdit = normalizeRoutePath(root.dataset.routeKoEdit || "/ide/workspaces/");
  const koDocs = normalizeRoutePath(root.dataset.routeKoDocs || "/ide/docs/");
  const enCode = normalizeRoutePath(root.dataset.routeEnCode || "/en/ide/");
  const enEdit = normalizeRoutePath(root.dataset.routeEnEdit || "/en/ide/workspaces/");
  const enDocs = normalizeRoutePath(root.dataset.routeEnDocs || "/en/ide/docs/");
  return {
    ko: { code: koCode, edit: koEdit, docs: koDocs },
    en: { code: enCode, edit: enEdit, docs: enDocs },
  };
}

function getActiveWorkbenchRoutePath(state: RuntimeState): string {
  return state.workbenchPageRoutes[state.workbenchState.activePageId];
}

function buildWorkbenchNavigationUrl(
  state: RuntimeState,
  pageId: ViewerV2WorkbenchPageId,
  options?: { fileId?: string | null; line?: number | null; col?: number | null },
): URL {
  const url = new URL(state.workbenchPageRoutes[pageId], resolveConfiguredSiteOrigin());
  if (options?.fileId) {
    url.searchParams.set("file", String(options.fileId));
  }
  if (options?.line && Number.isFinite(options.line) && options.line > 0) {
    url.searchParams.set("line", String(Math.max(1, Math.floor(options.line))));
  }
  if (options?.col && Number.isFinite(options.col) && options.col > 0) {
    url.searchParams.set("col", String(Math.max(1, Math.floor(options.col))));
  }
  return url;
}

function syncActivePageRoutePath(state: RuntimeState): void {
  const before = window.location.href;
  const targetPath = normalizeRoutePath(getActiveWorkbenchRoutePath(state));
  const currentUrl = new URL(window.location.href);
  const currentPath = normalizeRoutePath(currentUrl.pathname);
  currentUrl.searchParams.delete(SHARE_PAGE_QUERY_PARAM);
  if (state.workbenchState.activePageId !== "docs") {
    currentUrl.searchParams.delete("doc");
  }
  if (currentPath !== targetPath) {
    currentUrl.pathname = targetPath;
  }
  const next = currentUrl.toString();
  if (next === before) return;
  window.history.replaceState(window.history.state, "", next);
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

function safeSessionStorageRemove(key: string): void {
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // Ignore storage failures in private mode or strict browser settings.
  }
}

// URL deep-link parsing and workspace payload codecs live in `workspace/share-link.ts`.
function parseDeepLinkStateFromUrl(): ParsedDeepLinkState {
  return parseDeepLinkStateFromUrlCore();
}

function parseHelpDocIdFromUrl(url: URL = new URL(window.location.href)): string | null {
  const raw = String(url.searchParams.get("doc") || "").trim();
  return raw || null;
}

function resolveConfiguredSiteOrigin(): string {
  return resolveConfiguredSiteOriginCore();
}

async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fallback
    }
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "true");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";
  document.body.appendChild(textarea);
  textarea.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  textarea.remove();
  return copied;
}

function setStatus(state: RuntimeState, text: string): void {
  state.layout.toolbarStatusEl.textContent = text;
}

function updateSymbolLoadIndicator(state: RuntimeState): void {
  const indicator = state.layout.symbolLoadIndicatorEl;
  if (state.projectSymbolsReady) {
    indicator.hidden = true;
    indicator.classList.remove("is-error");
    return;
  }
  indicator.hidden = false;
  if (state.projectSymbolsFailed) {
    indicator.classList.add("is-error");
    indicator.textContent = "Symbol load failed · IntelliSense limited";
    indicator.title = "Project symbol loading failed. Cross-file IntelliSense is limited.";
    return;
  }
  indicator.classList.remove("is-error");
  indicator.textContent = "Loading symbols... IntelliSense limited";
  indicator.title = "Project symbols are loading. Workspace->Viewer completion/definition can be limited until ready.";
}

function normalizeIncludeLiteral(value: string): string {
  return String(value || "").trim().replace(/\\/g, "/");
}

function buildIncludeLiteralTargetIndex(
  includeGraph: ViewerV2Manifest["includeGraph"],
): Map<string, string[]> {
  const map = new Map<string, string[]>();
  for (const edge of includeGraph || []) {
    const literal = normalizeIncludeLiteral(edge.literal || "");
    if (!literal || !edge.target) continue;
    const list = map.get(literal) || [];
    if (!list.includes(edge.target)) list.push(edge.target);
    map.set(literal, list);
  }
  return map;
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

  const candidates = state.includeLiteralToTargets.get(normalized) || [];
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
  await state.lsClient.request("setIncludeGraph", { includeGraph });
}

function toVirtualFileEntry(file: VirtualWorkspaceFile): ViewerV2Manifest["files"][number] {
  const lineCount = Math.max(1, String(file.source || "").split(/\r?\n/).length);
  return {
    fileId: file.fileId,
    fileKey: file.fileId.replace(/[^A-Za-z0-9_-]/g, "_"),
    routePath: `/ide/${encodeURIComponent(file.path)}`,
    language: file.language,
    lineCount,
    symbolCount: 0,
    outlineCount: 0,
    includesCount: 0,
    filePath: "",
  };
}

function registerVirtualWorkspaceFiles(state: RuntimeState): void {
  for (const file of listVirtualWorkspaceFiles(state.virtualWorkspace)) {
    state.documentState.filesById.set(file.fileId, toVirtualFileEntry(file));
  }
}

function isEditWorkspacePageActive(state: RuntimeState): boolean {
  return state.workbenchState.activePageId === "edit";
}

function isDocsPageActive(state: RuntimeState): boolean {
  return state.workbenchState.activePageId === "docs";
}

function isCurrentFileLocalizableVirtual(state: RuntimeState): boolean {
  const currentFileId = state.documentState.currentFileId;
  return !!currentFileId && isVirtualFileId(currentFileId);
}

function isEditorEditableContext(state: RuntimeState): boolean {
  return isEditWorkspacePageActive(state) && state.uiState.isEditable && isCurrentFileLocalizableVirtual(state);
}

function applyFilesPanelModeState(state: RuntimeState): void {
  const isEditPage = isEditWorkspacePageActive(state);
  const isDocsPage = isDocsPageActive(state);
  state.layout.filesTitleEl.textContent = isEditPage ? "Explorer" : (isDocsPage ? "Sitemap" : "Files");
  state.layout.filesSubtitleEl.textContent = isEditPage
    ? state.virtualWorkspace.rootPath
    : (isDocsPage ? "Help Documents" : "Generated Source");
  state.layout.filesActionsEl.hidden = !isEditPage;
  state.layout.filesSearchInputEl.placeholder = isEditPage
    ? "Search workspace files/folders"
    : (isDocsPage ? "Search help docs" : "Search files (.shader / .hlsl / .compute)");
  state.layout.filesEmptyEl.textContent = isEditPage
    ? "No workspace entries matched."
    : (isDocsPage ? "No documents matched." : "No files matched.");
  state.layout.exportButtonEl.textContent = isEditPage ? "Export ZIP" : (isDocsPage ? "Export MD" : "Export");
  state.layout.exportButtonEl.title = isEditPage
    ? "Export workspace as ZIP"
    : (isDocsPage ? "Export current document markdown" : "Export current file");
  state.layout.shareButtonEl.textContent = "Share";
  state.layout.shareButtonEl.title = isEditPage
    ? "Copy link with compressed workspace snapshot"
    : (isDocsPage ? "Copy link to current document" : "Copy link to current code position");
  updateWorkspaceSelectionBadge(state);
}

function hideWorkspaceContextMenu(state: RuntimeState): void {
  hideWorkspaceContextMenuCore(state.layout.workspaceContextMenuEl);
}

function isWorkspaceRootFolder(state: RuntimeState, folderPath: string): boolean {
  return isWorkspaceRootFolderCore(state.virtualWorkspace.rootPath, folderPath);
}

function normalizeRuntimeWorkspaceSelection(state: RuntimeState): void {
  const selectionState = {
    selectedEntryKeys: state.workspaceSelectedEntryKeys,
    anchorKey: state.workspaceSelectionAnchorKey,
  };
  normalizeWorkspaceSelectionState(
    state.virtualWorkspace,
    selectionState,
    state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath,
  );
  state.workspaceSelectedEntryKeys = selectionState.selectedEntryKeys;
  state.workspaceSelectionAnchorKey = selectionState.anchorKey;
}

function updateWorkspaceSelectionBadge(state: RuntimeState): void {
  const badge = state.layout.filesSelectionSummaryEl;
  if (!isEditWorkspacePageActive(state)) {
    badge.hidden = true;
    badge.textContent = "";
    badge.removeAttribute("title");
    return;
  }

  normalizeRuntimeWorkspaceSelection(state);
  const summary = summarizeWorkspaceSelection(state.workspaceSelectedEntryKeys);
  if (summary.total <= 1) {
    badge.hidden = true;
    badge.textContent = "";
    badge.removeAttribute("title");
    return;
  }

  badge.hidden = false;
  badge.textContent = `${summary.total} selected`;
  const detailParts: string[] = [];
  if (summary.fileCount > 0) detailParts.push(`${summary.fileCount} file${summary.fileCount === 1 ? "" : "s"}`);
  if (summary.folderCount > 0) detailParts.push(`${summary.folderCount} folder${summary.folderCount === 1 ? "" : "s"}`);
  badge.title = detailParts.join(", ");
}

function toSingleFileRemap(
  previousFileId: string,
  previousPath: string,
  file: VirtualWorkspaceFile,
): VirtualWorkspaceFileRemap[] {
  return [{ previousFileId, previousPath, file }];
}

function getTargetFolderPath(state: RuntimeState, target: VirtualWorkspaceContextTarget): string {
  return getWorkspaceContextTargetFolderPathCore(
    target,
    state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath,
  );
}

function getWorkspaceContextActions(state: RuntimeState, target: VirtualWorkspaceContextTarget) {
  return getWorkspaceContextActionsCore(state.virtualWorkspace.rootPath, target, !!state.workspaceClipboard);
}

function showWorkspaceContextMenu(
  state: RuntimeState,
  target: VirtualWorkspaceContextTarget,
  point: { x: number; y: number },
): void {
  if (!isEditWorkspacePageActive(state)) return;
  showWorkspaceContextMenuCore({
    menuEl: state.layout.workspaceContextMenuEl,
    actions: getWorkspaceContextActions(state, target),
    point,
    onAction: (actionId) => {
      void runWorkspaceContextAction(state, actionId, target);
    },
  });
}

function toViewerRelativePathForFileId(fileId: string): string {
  if (!isVirtualFileId(fileId)) return fileId;
  const virtualPath = getVirtualFilePathFromId(fileId);
  if (!virtualPath) return fileId;
  return toWorkspaceRelativePath(virtualPath) || virtualPath;
}

function toLocalizedWorkspacePath(fileId: string): string {
  const normalized = String(fileId || "").trim().replace(/\\/g, "/").replace(/^\/+/, "");
  const withoutMarker = normalized
    .replace(/^<([^>]+)>\//, "$1/")
    .replace(/^<([^>]+)>$/, "$1");
  const relative = withoutMarker || "localized.hlsl";
  return `${VIRTUAL_WORKSPACE_ROOT_PATH}/Localized/${relative}`;
}

function activateWorkspacePageForEditing(state: RuntimeState, fileId?: string): boolean {
  if (state.workbenchState.activePageId !== "edit") {
    const url = buildWorkbenchNavigationUrl(state, "edit", {
      fileId: fileId || null,
      line: 1,
      col: 1,
    });
    window.location.assign(url.toString());
    return false;
  }
  state.workspaceEditModeInitialized = true;
  state.uiState.isEditable = true;
  applyWorkbenchPageState(state);
  return true;
}

async function localizeViewerFileToWorkspace(state: RuntimeState, fileId: string): Promise<void> {
  if (isVirtualFileId(fileId)) {
    const canStay = activateWorkspacePageForEditing(state, fileId);
    if (!canStay) return;
    await openFile(state, fileId);
    setStatus(state, "Already localized · opened in Workspaces");
    return;
  }
  const entry = state.documentState.filesById.get(fileId);
  if (!entry) {
    setStatus(state, "Localize failed · file not found.");
    return;
  }
  const payload = await loadFilePayload(state, fileId);
  const localizedPath = toLocalizedWorkspacePath(fileId);
  const existing = getVirtualFileByPath(state.virtualWorkspace, localizedPath);
  if (existing) {
    const canStay = activateWorkspacePageForEditing(state, existing.fileId);
    if (!canStay) return;
    await openFile(state, existing.fileId);
    setStatus(state, `Already localized · ${existing.path}`);
    return;
  }

  const parentPath = getVirtualFileParentPath(localizedPath);
  const filename = localizedPath.split("/").pop() || "localized.hlsl";
  const ensured = ensureVirtualFolderPath(state, parentPath);
  if (!ensured) {
    setStatus(state, "Localize failed · workspace folder creation failed.");
    return;
  }
  const created = createVirtualFile(state.virtualWorkspace, parentPath, filename, String(payload.source || ""));
  if (!created.ok) {
    setStatus(state, `Localize failed · ${created.reason}`);
    return;
  }
  await finalizeWorkspaceMutation(state, {
    syncOptions: { preferredOpenFileId: created.file.fileId },
    statusText: `Localized to Workspaces · ${created.file.path}`,
  });
  const canStay = activateWorkspacePageForEditing(state, created.file.fileId);
  if (!canStay) return;
  await openFile(state, created.file.fileId);
}

async function runViewerContextAction(
  state: RuntimeState,
  actionId: ViewerContextActionId,
  fileId: string,
): Promise<void> {
  if (actionId === "copy-relative-path") {
    const includePath = toViewerRelativePathForFileId(fileId);
    hideWorkspaceContextMenu(state);
    const copied = await copyText(includePath);
    if (!copied) {
      setStatus(state, `Copy relative path failed · ${includePath}`);
      return;
    }
    setStatus(state, `Relative path copied · ${includePath}`);
    return;
  }
  if (actionId === "export-file") {
    hideWorkspaceContextMenu(state);
    await exportFileById(state, fileId);
    return;
  }
  if (actionId === "localize-to-workspace") {
    hideWorkspaceContextMenu(state);
    await localizeViewerFileToWorkspace(state, fileId);
  }
}

function showViewerFileContextMenu(
  state: RuntimeState,
  fileId: string,
  point: { x: number; y: number },
): void {
  const entry = state.documentState.filesById.get(fileId);
  if (!entry) return;
  const canLocalize = !isVirtualFileId(fileId);
  showViewerContextMenu({
    menuEl: state.layout.workspaceContextMenuEl,
    actions: getViewerContextActions(canLocalize),
    point,
    onAction: (actionId) => {
      void runViewerContextAction(state, actionId, fileId);
    },
  });
}

function resolveWorkspaceTargetFromSelectionKey(
  state: RuntimeState,
  key: VirtualWorkspaceEntryKey,
): Exclude<VirtualWorkspaceContextTarget, { kind: "empty" }> | null {
  if (key.startsWith("file:")) {
    const fileId = key.slice("file:".length);
    const file = getVirtualFileById(state.virtualWorkspace, fileId);
    if (!file) return null;
    return { kind: "file", fileId, filePath: file.path };
  }
  if (key.startsWith("folder:")) {
    const folderPath = key.slice("folder:".length);
    if (!state.virtualWorkspace.folders.has(folderPath)) return null;
    return { kind: "folder", folderPath };
  }
  return null;
}

function resolvePrimaryWorkspaceSelectionTarget(
  state: RuntimeState,
): Exclude<VirtualWorkspaceContextTarget, { kind: "empty" }> | null {
  normalizeRuntimeWorkspaceSelection(state);
  const anchorKey = state.workspaceSelectionAnchorKey;
  if (anchorKey && state.workspaceSelectedEntryKeys.has(anchorKey)) {
    const fromAnchor = resolveWorkspaceTargetFromSelectionKey(state, anchorKey);
    if (fromAnchor) return fromAnchor;
  }
  for (const key of state.workspaceSelectedEntryKeys) {
    const target = resolveWorkspaceTargetFromSelectionKey(state, key);
    if (target) return target;
  }
  return null;
}

function setAllWorkspaceFoldersCollapsed(state: RuntimeState, collapsed: boolean): void {
  const rootPath = state.virtualWorkspace.rootPath;
  state.virtualWorkspace.collapsedFolderPaths.clear();
  if (!collapsed) return;
  // Keep root visible and collapse only descendants to match IDE explorer behavior.
  for (const folderPath of listVirtualWorkspaceFolders(state.virtualWorkspace)) {
    if (folderPath === rootPath) continue;
    state.virtualWorkspace.collapsedFolderPaths.add(folderPath);
  }
}

function applyFileRemapsToState(
  state: RuntimeState,
  fileRemaps: VirtualWorkspaceFileRemap[],
): void {
  if (fileRemaps.length === 0) return;
  const remapMap = new Map<string, string>(fileRemaps.map((item) => [item.previousFileId, item.file.fileId]));
  state.workbenchState.openTabFileIds = state.workbenchState.openTabFileIds.map((fileId) => remapMap.get(fileId) || fileId);
  state.workbenchState.activeTabFileId = state.workbenchState.activeTabFileId
    ? (remapMap.get(state.workbenchState.activeTabFileId) || state.workbenchState.activeTabFileId)
    : null;
  state.documentState.currentFileId = remapMap.get(state.documentState.currentFileId || "") || state.documentState.currentFileId;
  state.navBack = state.navBack.map((entry) => ({
    ...entry,
    fileId: remapMap.get(entry.fileId) || entry.fileId,
  }));
  state.navForward = state.navForward.map((entry) => ({
    ...entry,
    fileId: remapMap.get(entry.fileId) || entry.fileId,
  }));
  if (state.currentNav) {
    state.currentNav = {
      ...state.currentNav,
      fileId: remapMap.get(state.currentNav.fileId) || state.currentNav.fileId,
    };
  }
  const selectionState = {
    selectedEntryKeys: state.workspaceSelectedEntryKeys,
    anchorKey: state.workspaceSelectionAnchorKey,
  };
  remapWorkspaceSelectionFileIds(selectionState, remapMap);
  state.workspaceSelectedEntryKeys = selectionState.selectedEntryKeys;
  state.workspaceSelectionAnchorKey = selectionState.anchorKey;
}

async function dropRuntimeFile(state: RuntimeState, fileId: string): Promise<void> {
  if (!isVirtualFileId(fileId)) return;

  const timer = state.updateTimers.get(fileId);
  if (timer) {
    window.clearTimeout(timer);
    state.updateTimers.delete(fileId);
  }
  state.updateInFlightByFileId.delete(fileId);
  state.filePayloadPromises.delete(fileId);
  state.documentState.filePayloadCache.delete(fileId);
  state.diagnosticsByFileId.delete(fileId);
  state.virtualIncludeEdgesBySource.delete(fileId);
  state.includePreloadPromises.delete(fileId);
  state.indexedWorkerDocsByFileId.delete(fileId);
  safeSessionStorageRemove(state.documentState.sessionStoragePrefix + fileId);

  const model = state.modelByFileId.get(fileId);
  if (model) {
    if (state.editor.getModel() === model) {
      state.editor.setModel(null);
    }
    state.modelByFileId.delete(fileId);
    state.modelVersionByFileId.delete(fileId);
    state.modelFileIdByUri.delete(String(model.uri || ""));
    model.dispose?.();
  }

  state.documentState.filesById.delete(fileId);
  state.workbenchState.openTabFileIds = state.workbenchState.openTabFileIds.filter((tabFileId) => tabFileId !== fileId);
  if (state.workbenchState.activeTabFileId === fileId) {
    state.workbenchState.activeTabFileId = null;
  }
  if (state.documentState.currentFileId === fileId) {
    state.documentState.currentFileId = null;
  }
  state.navBack = state.navBack.filter((entry) => entry.fileId !== fileId);
  state.navForward = state.navForward.filter((entry) => entry.fileId !== fileId);
  if (state.currentNav?.fileId === fileId) {
    state.currentNav = null;
  }
  const selectionState = {
    selectedEntryKeys: state.workspaceSelectedEntryKeys,
    anchorKey: state.workspaceSelectionAnchorKey,
  };
  removeWorkspaceSelectionFileId(selectionState, fileId);
  state.workspaceSelectedEntryKeys = selectionState.selectedEntryKeys;
  state.workspaceSelectionAnchorKey = selectionState.anchorKey;

  try {
    await state.lsClient.request("closeDocument", { fileId });
  } catch (error) {
    console.warn("[shader-viewer-v2] closeDocument failed", { fileId, error });
  }
}

async function syncVirtualWorkspaceRuntime(
  state: RuntimeState,
  options?: {
    preferredOpenFileId?: string | null;
    fileRemaps?: VirtualWorkspaceFileRemap[];
    removedFileIds?: string[];
  },
): Promise<void> {
  const remaps = options?.fileRemaps || [];
  // Rename/move can change virtual file IDs; remap open tabs/history before syncing live docs.
  applyFileRemapsToState(state, remaps);

  const virtualFiles = listVirtualWorkspaceFiles(state.virtualWorkspace);
  const liveVirtualIds = new Set(virtualFiles.map((file) => file.fileId));
  const removed = new Set(options?.removedFileIds || []);
  for (const remap of remaps) {
    if (remap.previousFileId !== remap.file.fileId) {
      removed.add(remap.previousFileId);
    }
  }

  for (const fileId of state.documentState.filesById.keys()) {
    if (!isVirtualFileId(fileId)) continue;
    if (!liveVirtualIds.has(fileId)) {
      removed.add(fileId);
    }
  }

  for (const file of virtualFiles) {
    state.documentState.filesById.set(file.fileId, toVirtualFileEntry(file));
  }

  for (const fileId of removed) {
    // eslint-disable-next-line no-await-in-loop
    await dropRuntimeFile(state, fileId);
  }

  state.workbenchState.openTabFileIds = state.workbenchState.openTabFileIds
    .filter((fileId) => state.documentState.filesById.has(fileId));
  if (state.workbenchState.activeTabFileId && !state.documentState.filesById.has(state.workbenchState.activeTabFileId)) {
    state.workbenchState.activeTabFileId = state.workbenchState.openTabFileIds[0] || null;
  }

  rebuildAllVirtualIncludeEdges(state);
  await syncIncludeGraphToWorker(state);
  normalizeRuntimeWorkspaceSelection(state);
  renderTabStrip(state);
  renderFilesList(state, state.documentState.currentFileId);
  hideWorkspaceContextMenu(state);

  const preferred = options?.preferredOpenFileId && state.documentState.filesById.has(options.preferredOpenFileId)
    ? options.preferredOpenFileId
    : null;
  if (preferred) {
    await openFile(state, preferred);
    return;
  }

  const current = state.documentState.currentFileId;
  if (current && state.documentState.filesById.has(current)) {
    return;
  }
  const fallback = state.workbenchState.activeTabFileId
    || state.workbenchState.openTabFileIds[0]
    || state.manifest.initialFileId
    || state.manifest.files[0]?.fileId
    || null;
  if (fallback && state.documentState.filesById.has(fallback)) {
    await openFile(state, fallback);
  }
}

async function finalizeWorkspaceMutation(
  state: RuntimeState,
  options: {
    statusText?: string;
    syncOptions?: Parameters<typeof syncVirtualWorkspaceRuntime>[1];
    refreshFilesListOnly?: boolean;
  },
): Promise<void> {
  // Persist first so reload/share keeps the latest workspace mutation.
  persistVirtualWorkspaceState(state.virtualWorkspace);
  if (options.syncOptions) {
    await syncVirtualWorkspaceRuntime(state, options.syncOptions);
  } else if (options.refreshFilesListOnly) {
    renderFilesList(state, state.documentState.currentFileId);
    hideWorkspaceContextMenu(state);
  }
  if (options.statusText) {
    setStatus(state, options.statusText);
  }
}

function setWorkspaceClipboard(
  state: RuntimeState,
  mode: "copy" | "cut",
  target: Exclude<VirtualWorkspaceContextTarget, { kind: "empty" }>,
): void {
  state.workspaceClipboard = createWorkspaceClipboard(mode, target);
}

function resolveWorkspaceClipboardFileSource(state: RuntimeState): VirtualWorkspaceFile | null {
  const clipboard = state.workspaceClipboard;
  if (!clipboard || clipboard.kind !== "file") return null;
  if (clipboard.fileId) {
    return getVirtualFileById(state.virtualWorkspace, clipboard.fileId);
  }
  return getVirtualFileByPath(state.virtualWorkspace, clipboard.path);
}

function promptWorkspaceFileNameWithExtension(defaultFilename = "new-file.hlsl"): string | null {
  return promptWorkspaceFileNameWithExtensionCore({
    defaultFilename,
    supportedExtensions: WORKSPACE_FILE_EXTENSIONS,
    importExtensions: WORKSPACE_IMPORT_EXTENSIONS,
  });
}

async function createWorkspaceFolderAt(state: RuntimeState, parentPath: string): Promise<void> {
  const parent = parentPath || state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath;
  const input = window.prompt("Folder name", "new-folder");
  if (input === null) return;
  const created = createVirtualFolder(state.virtualWorkspace, parent, input);
  if (!created.ok) {
    setStatus(state, `Create folder failed · ${created.reason}`);
    return;
  }
  await finalizeWorkspaceMutation(state, {
    refreshFilesListOnly: true,
    statusText: `Folder created · ${created.folderPath}`,
  });
}

async function createWorkspaceFileAt(state: RuntimeState, parentPath: string): Promise<void> {
  const parent = parentPath || state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath;
  const input = promptWorkspaceFileNameWithExtension("new-file.hlsl");
  if (input === null) return;
  const initialSource = buildWorkspaceFileTemplate(input);
  const created = createVirtualFile(state.virtualWorkspace, parent, input, initialSource);
  if (!created.ok) {
    setStatus(state, `Create file failed · ${created.reason}`);
    return;
  }
  await finalizeWorkspaceMutation(state, {
    syncOptions: { preferredOpenFileId: created.file.fileId },
    statusText: `File created · ${created.file.path}`,
  });
}

async function moveWorkspaceEntryByDrag(
  state: RuntimeState,
  entry: VirtualWorkspaceDragEntry,
  targetFolderPath: string,
): Promise<void> {
  // DnD in explorer is modeled as move-only to stay consistent with VS Code file tree drag behavior.
  if (entry.kind === "file") {
    const moved = moveVirtualFile(state.virtualWorkspace, entry.fileId, targetFolderPath);
    if (!moved.ok) {
      setStatus(state, `Move failed · ${moved.reason}`);
      return;
    }
    await finalizeWorkspaceMutation(state, {
      syncOptions: {
        preferredOpenFileId: moved.file.fileId,
        fileRemaps: toSingleFileRemap(moved.previousFileId, moved.previousPath, moved.file),
      },
      statusText: `Moved file · ${moved.file.path}`,
    });
    return;
  }

  const moved = moveVirtualFolder(state.virtualWorkspace, entry.folderPath, targetFolderPath);
  if (!moved.ok) {
    setStatus(state, `Move failed · ${moved.reason}`);
    return;
  }
  await finalizeWorkspaceMutation(state, {
    syncOptions: { fileRemaps: moved.fileRemaps },
    statusText: `Moved folder · ${moved.folderPath}`,
  });
}

async function runWorkspaceContextAction(
  state: RuntimeState,
  actionId: WorkspaceContextActionId,
  target: VirtualWorkspaceContextTarget,
): Promise<void> {
  const targetFolder = getTargetFolderPath(state, target);
  switch (actionId) {
    case "open-file": {
      if (target.kind !== "file") return;
      hideWorkspaceContextMenu(state);
      await openFile(state, target.fileId);
      return;
    }
    case "new-folder": {
      await createWorkspaceFolderAt(state, targetFolder);
      return;
    }
    case "new-file": {
      await createWorkspaceFileAt(state, targetFolder);
      return;
    }
    case "duplicate": {
      if (target.kind === "empty") return;
      if (target.kind === "file") {
        const parentPath = getVirtualFileParentPath(target.filePath);
        const copied = copyVirtualFile(state.virtualWorkspace, target.fileId, parentPath);
        if (!copied.ok) {
          setStatus(state, `Duplicate failed · ${copied.reason}`);
          return;
        }
        await finalizeWorkspaceMutation(state, {
          syncOptions: { preferredOpenFileId: copied.file.fileId },
          statusText: `Duplicated file · ${copied.file.path}`,
        });
        return;
      }
      if (isWorkspaceRootFolder(state, target.folderPath)) return;
      const parentPath = getVirtualFolderParentPath(target.folderPath) || state.virtualWorkspace.rootPath;
      const copied = copyVirtualFolder(state.virtualWorkspace, target.folderPath, parentPath);
      if (!copied.ok) {
        setStatus(state, `Duplicate failed · ${copied.reason}`);
        return;
      }
      await finalizeWorkspaceMutation(state, {
        syncOptions: { preferredOpenFileId: copied.files[0]?.fileId || null },
        statusText: `Duplicated folder · ${copied.folderPath}`,
      });
      return;
    }
    case "copy-relative-path": {
      if (target.kind === "empty") return;
      const absolutePath = target.kind === "file" ? target.filePath : target.folderPath;
      const relativePath = toWorkspaceRelativePath(absolutePath) || ".";
      hideWorkspaceContextMenu(state);
      const copied = await copyText(relativePath);
      if (!copied) {
        setStatus(state, `Copy path failed · ${relativePath}`);
        return;
      }
      setStatus(state, `Path copied · ${relativePath}`);
      return;
    }
    case "collapse-all":
    case "expand-all": {
      setAllWorkspaceFoldersCollapsed(state, actionId === "collapse-all");
      await finalizeWorkspaceMutation(state, {
        refreshFilesListOnly: true,
        statusText: actionId === "collapse-all" ? "Folders collapsed" : "Folders expanded",
      });
      return;
    }
    case "copy":
    case "cut": {
      if (target.kind === "empty") return;
      if (target.kind === "folder" && isWorkspaceRootFolder(state, target.folderPath)) return;
      setWorkspaceClipboard(state, actionId, target);
      hideWorkspaceContextMenu(state);
      const label = target.kind === "file" ? target.filePath : target.folderPath;
      setStatus(state, `${actionId === "copy" ? "Copied" : "Cut"} · ${label}`);
      return;
    }
    case "rename": {
      if (target.kind === "empty") return;
      if (target.kind === "file") {
        const filename = target.filePath.split("/").pop() || "renamed.hlsl";
        const input = window.prompt("Rename file", filename);
        if (input === null) return;
        const renamed = renameVirtualFile(state.virtualWorkspace, target.fileId, input);
        if (!renamed.ok) {
          setStatus(state, `Rename failed · ${renamed.reason}`);
          return;
        }
        await finalizeWorkspaceMutation(state, {
          syncOptions: {
            preferredOpenFileId: renamed.file.fileId,
            fileRemaps: toSingleFileRemap(renamed.previousFileId, renamed.previousPath, renamed.file),
          },
          statusText: `Renamed file · ${renamed.file.path}`,
        });
        return;
      }

      const name = target.folderPath.split("/").pop() || "renamed-folder";
      const input = window.prompt("Rename folder", name);
      if (input === null) return;
      const renamed = renameVirtualFolder(state.virtualWorkspace, target.folderPath, input);
      if (!renamed.ok) {
        setStatus(state, `Rename failed · ${renamed.reason}`);
        return;
      }
      await finalizeWorkspaceMutation(state, {
        syncOptions: { fileRemaps: renamed.fileRemaps },
        statusText: `Renamed folder · ${renamed.folderPath}`,
      });
      return;
    }
    case "delete": {
      if (target.kind === "empty") return;
      const label = target.kind === "file" ? target.filePath : target.folderPath;
      const yes = window.confirm(`Delete "${label}"?`);
      if (!yes) return;

      if (target.kind === "file") {
        const removed = deleteVirtualFile(state.virtualWorkspace, target.fileId);
        if (!removed.ok) {
          setStatus(state, `Delete failed · ${removed.reason}`);
          return;
        }
        await finalizeWorkspaceMutation(state, {
          syncOptions: { removedFileIds: [removed.fileId] },
          statusText: `Deleted file · ${label}`,
        });
        return;
      }

      const removed = deleteVirtualFolder(state.virtualWorkspace, target.folderPath);
      if (!removed.ok) {
        setStatus(state, `Delete failed · ${removed.reason}`);
        return;
      }
      await finalizeWorkspaceMutation(state, {
        syncOptions: { removedFileIds: removed.removedFileIds },
        statusText: `Deleted folder · ${label}`,
      });
      return;
    }
    case "paste": {
      const clipboard = state.workspaceClipboard;
      if (!clipboard) return;
      if (clipboard.kind === "file") {
        const source = resolveWorkspaceClipboardFileSource(state);
        if (!source) {
          setStatus(state, "Paste failed · source file not found.");
          return;
        }

        if (clipboard.mode === "copy") {
          const copied = copyVirtualFile(state.virtualWorkspace, source.fileId, targetFolder);
          if (!copied.ok) {
            setStatus(state, `Paste failed · ${copied.reason}`);
            return;
          }
          await finalizeWorkspaceMutation(state, {
            syncOptions: { preferredOpenFileId: copied.file.fileId },
            statusText: `Pasted file · ${copied.file.path}`,
          });
          return;
        }

        const moved = moveVirtualFile(state.virtualWorkspace, source.fileId, targetFolder);
        if (!moved.ok) {
          setStatus(state, `Paste failed · ${moved.reason}`);
          return;
        }
        state.workspaceClipboard = null;
        await finalizeWorkspaceMutation(state, {
          syncOptions: {
            preferredOpenFileId: moved.file.fileId,
            fileRemaps: toSingleFileRemap(moved.previousFileId, moved.previousPath, moved.file),
          },
          statusText: `Moved file · ${moved.file.path}`,
        });
        return;
      }

      const sourceFolder = clipboard.path;
      if (clipboard.mode === "copy") {
        const copied = copyVirtualFolder(state.virtualWorkspace, sourceFolder, targetFolder);
        if (!copied.ok) {
          setStatus(state, `Paste failed · ${copied.reason}`);
          return;
        }
        await finalizeWorkspaceMutation(state, {
          syncOptions: { preferredOpenFileId: copied.files[0]?.fileId || null },
          statusText: `Pasted folder · ${copied.folderPath}`,
        });
        return;
      }

      const moved = moveVirtualFolder(state.virtualWorkspace, sourceFolder, targetFolder);
      if (!moved.ok) {
        setStatus(state, `Paste failed · ${moved.reason}`);
        return;
      }
      state.workspaceClipboard = null;
      await finalizeWorkspaceMutation(state, {
        syncOptions: { fileRemaps: moved.fileRemaps },
        statusText: `Moved folder · ${moved.folderPath}`,
      });
      return;
    }
    default:
      return;
  }
}

function normalizeZipEntryPath(path: string): string {
  return normalizeZipEntryPathCore(path);
}

function getPathExtension(path: string): string {
  return getPathExtensionCore(path);
}

function toWorkspaceImportPath(state: RuntimeState, entryPath: string): string | null {
  return toWorkspaceImportPathCore(state.virtualWorkspace.rootPath, entryPath);
}

function toWorkspaceExportPath(state: RuntimeState, workspacePath: string): string {
  return toWorkspaceExportPathCore(state.virtualWorkspace.rootPath, workspacePath);
}

function ensureVirtualFolderPath(state: RuntimeState, folderPath: string): boolean {
  const normalized = normalizeZipEntryPath(folderPath || state.virtualWorkspace.rootPath);
  if (!normalized) return false;
  const parts = normalized.split("/");
  let cursor = state.virtualWorkspace.rootPath;
  const start = (parts[0] || "").toLowerCase() === state.virtualWorkspace.rootPath.toLowerCase() ? 1 : 0;
  for (let index = start; index < parts.length; index += 1) {
    const segment = parts[index];
    if (!segment) continue;
    const next = `${cursor}/${segment}`;
    if (!state.virtualWorkspace.folders.has(next)) {
      const created = createVirtualFolder(state.virtualWorkspace, cursor, segment);
      if (!created.ok) return false;
    }
    cursor = next;
  }
  return true;
}

function exportWorkspaceZip(state: RuntimeState): void {
  const files = listVirtualWorkspaceFiles(state.virtualWorkspace);
  if (files.length === 0) {
    setStatus(state, "Workspace export skipped · no files.");
    return;
  }
  const zipped = buildWorkspaceZipBytes(
    files.map((file) => ({ path: file.path, source: String(file.source || "") })),
    (workspacePath) => toWorkspaceExportPath(state, workspacePath),
  );
  const blobBytes = new Uint8Array(zipped);
  const blob = new Blob([blobBytes], { type: "application/zip" });
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  const filename = `${state.manifest.versionDir}-workspace-${stamp}.zip`;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
  setStatus(state, `Workspace ZIP exported · ${files.length} files`);
}

function promptWorkspaceImportExtensions(candidates: WorkspaceZipCandidate[]): Set<string> | null {
  return promptWorkspaceImportExtensionsCore(candidates);
}

async function importWorkspaceZip(state: RuntimeState, file: File): Promise<void> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const readArchive = tryReadWorkspaceZipArchive(bytes);
  if (!readArchive.ok || !readArchive.archive) {
    setStatus(state, `ZIP import failed · ${readArchive.error || "Invalid ZIP archive."}`);
    return;
  }

  const candidates = collectWorkspaceZipCandidates({
    archive: readArchive.archive,
    importExtensions: WORKSPACE_IMPORT_EXTENSIONS,
    normalizeZipEntryPath,
    getPathExtension,
    toWorkspaceImportPath: (zipPath) => toWorkspaceImportPath(state, zipPath),
  });

  if (candidates.length === 0) {
    setStatus(state, "ZIP import skipped · no readable shader/text files.");
    return;
  }

  const selectedExtensions = promptWorkspaceImportExtensions(candidates);
  if (!selectedExtensions || selectedExtensions.size === 0) {
    setStatus(state, "ZIP import canceled.");
    return;
  }

  const selected = candidates.filter((candidate) => selectedExtensions.has(candidate.extension));
  if (selected.length === 0) {
    setStatus(state, "ZIP import skipped · no files matched selected extensions.");
    return;
  }

  const importedIds: string[] = [];
  for (const candidate of selected) {
    const slash = candidate.workspacePath.lastIndexOf("/");
    const folderPath = slash > 0 ? candidate.workspacePath.slice(0, slash) : state.virtualWorkspace.rootPath;
    const filename = slash > 0 ? candidate.workspacePath.slice(slash + 1) : candidate.workspacePath;
    if (!ensureVirtualFolderPath(state, folderPath)) continue;

    const existing = getVirtualFileByPath(state.virtualWorkspace, candidate.workspacePath);
    if (existing) {
      updateVirtualFileSource(state.virtualWorkspace, existing.fileId, candidate.source);
      state.documentState.filesById.set(existing.fileId, toVirtualFileEntry(existing));
      rebuildVirtualIncludeEdgesForFile(state, existing.fileId);
      importedIds.push(existing.fileId);
      continue;
    }

    const created = createVirtualFile(state.virtualWorkspace, folderPath, filename, candidate.source);
    if (!created.ok) continue;
    state.documentState.filesById.set(created.file.fileId, toVirtualFileEntry(created.file));
    rebuildVirtualIncludeEdgesForFile(state, created.file.fileId);
    importedIds.push(created.file.fileId);
  }

  if (importedIds.length === 0) {
    setStatus(state, "ZIP import failed · no files were created.");
    return;
  }

  persistVirtualWorkspaceState(state.virtualWorkspace);
  await syncIncludeGraphToWorker(state);
  renderFilesList(state, importedIds[0] || state.documentState.currentFileId);
  await openFile(state, importedIds[0]);
  setStatus(state, `ZIP imported · ${importedIds.length} files (${file.name})`);
}

// Build/share/apply workspace snapshots through the dedicated workspace share module.
function buildWorkspaceSharePayload(state: RuntimeState): WorkspaceSharePayloadV1 {
  return buildWorkspaceSharePayloadCore({
    workspace: state.virtualWorkspace,
    openTabFileIds: state.workbenchState.openTabFileIds,
    activeTabFileId: state.workbenchState.activeTabFileId,
  });
}

function resolveSharedWorkspaceFileId(state: RuntimeState, pathOrId: string): string | null {
  return resolveSharedWorkspaceFileIdCore(state.virtualWorkspace, pathOrId);
}

function applyWorkspaceSharePayload(
  state: RuntimeState,
  payload: WorkspaceSharePayloadV1,
): { restored: boolean; preferredFileId: string | null; fileCount: number } {
  const restored = applyWorkspaceSharePayloadCore(state.virtualWorkspace, payload);
  state.workbenchState.openTabFileIds = [...restored.openTabFileIds];
  state.workbenchState.activeTabFileId = restored.activeTabFileId;
  state.documentState.currentFileId = restored.preferredFileId;
  state.workspaceSelectedEntryKeys = new Set<VirtualWorkspaceEntryKey>([
    toWorkspaceFolderSelectionKey(state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath),
  ]);
  state.workspaceSelectionAnchorKey = toWorkspaceFolderSelectionKey(
    state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath,
  );
  persistVirtualWorkspaceState(state.virtualWorkspace);
  return {
    restored: restored.restored,
    preferredFileId: restored.preferredFileId,
    fileCount: restored.fileCount,
  };
}

function buildShareUrl(state: RuntimeState): {
  url: string;
  workspaceMeta: { fileCount: number; rawBytes: number; compressedBytes: number } | null;
} {
  const pageId = state.workbenchState.activePageId;
  const url = new URL(state.workbenchPageRoutes[pageId], resolveConfiguredSiteOrigin());
  const model = state.editor.getModel();
  const position = state.editor.getPosition();
  const currentModelFileId = model ? getModelFileId(state, model) : null;
  const currentLine = Math.max(1, position?.lineNumber || 1);
  const currentCol = Math.max(1, position?.column || 1);

  if (isEditWorkspacePageActive(state)) {
    const payload = buildWorkspaceSharePayload(state);
    const encoded = encodeWorkspaceSharePayload(payload);
    url.searchParams.set(SHARE_WORKSPACE_QUERY_PARAM, encoded.encoded);
    let shareFileId = currentModelFileId && isVirtualFileId(currentModelFileId) ? currentModelFileId : null;
    if (!shareFileId && state.workbenchState.activeTabFileId && isVirtualFileId(state.workbenchState.activeTabFileId)) {
      shareFileId = state.workbenchState.activeTabFileId;
    }
    if (!shareFileId) {
      shareFileId = listVirtualWorkspaceFiles(state.virtualWorkspace)[0]?.fileId || null;
    }
    if (shareFileId) {
      url.searchParams.set("file", shareFileId);
      const isCurrentFile = currentModelFileId === shareFileId;
      url.searchParams.set("line", String(isCurrentFile ? currentLine : 1));
      url.searchParams.set("col", String(isCurrentFile ? currentCol : 1));
    }
    return {
      url: url.toString(),
      workspaceMeta: {
        fileCount: payload.f.length,
        rawBytes: encoded.rawBytes,
        compressedBytes: encoded.compressedBytes,
      },
    };
  }

  if (isDocsPageActive(state)) {
    if (state.activeHelpDocId) {
      url.searchParams.set("doc", state.activeHelpDocId);
    }
    return { url: url.toString(), workspaceMeta: null };
  }

  let shareFileId = currentModelFileId || state.documentState.currentFileId || "";
  if (!shareFileId || !state.documentState.filesById.has(shareFileId)) {
    shareFileId = state.manifest.initialFileId || state.manifest.files[0]?.fileId || "";
  }
  if (shareFileId) {
    url.searchParams.set("file", shareFileId);
    url.searchParams.set("line", String(currentLine));
    url.searchParams.set("col", String(currentCol));
  }
  return { url: url.toString(), workspaceMeta: null };
}

async function copyShareLink(state: RuntimeState): Promise<void> {
  const share = buildShareUrl(state);
  const copied = await copyText(share.url);
  if (!copied) {
    setStatus(state, `Share copy failed · ${share.url}`);
    return;
  }
  if (share.workspaceMeta) {
    setStatus(
      state,
      `Share copied · workspace ${share.workspaceMeta.fileCount} files · ${share.workspaceMeta.compressedBytes}B compressed`,
    );
    return;
  }
  if (isDocsPageActive(state)) {
    setStatus(state, "Share copied · current document");
    return;
  }
  setStatus(state, "Share copied · current code position");
}

function resolveHelpDocById(state: RuntimeState, docId: string | null): ViewerHelpDoc | null {
  const key = String(docId || "").trim();
  if (!key) return null;
  return state.helpDocsById.get(key) || null;
}

function renderActiveHelpDoc(state: RuntimeState): void {
  const active = resolveHelpDocById(state, state.activeHelpDocId)
    || state.helpCatalog.sections.flatMap((section) => section.docs)[0]
    || null;
  if (!active) {
    state.layout.docsContentEl.innerHTML = "<p>No help document found.</p>";
    return;
  }
  state.activeHelpDocId = active.docId;
  state.layout.docsContentEl.innerHTML = renderHelpMarkdown(active.markdown);
  if (isDocsPageActive(state)) {
    const url = new URL(window.location.href);
    url.searchParams.set("doc", active.docId);
    window.history.replaceState(window.history.state, "", url.toString());
  }
}

function renderFilesList(state: RuntimeState, activeFileId: string | null): void {
  if (isDocsPageActive(state)) {
    state.layout.filesListEl.classList.remove("shader-viewer-v2-list--workspace-tree");
    state.layout.filesListEl.oncontextmenu = null;
    renderDocsSitemap({
      sections: state.helpCatalog.sections,
      query: state.uiState.filesQuery,
      activeDocId: state.activeHelpDocId,
      listEl: state.layout.filesListEl,
      emptyEl: state.layout.filesEmptyEl,
      onSelect: (docId) => {
        state.activeHelpDocId = docId;
        renderFilesList(state, state.documentState.currentFileId);
        renderActiveHelpDoc(state);
      },
    });
    updateWorkspaceSelectionBadge(state);
    return;
  }

  if (isEditWorkspacePageActive(state)) {
    normalizeRuntimeWorkspaceSelection(state);
    renderVirtualWorkspacePanel({
      folders: listVirtualWorkspaceFolders(state.virtualWorkspace),
      files: listVirtualWorkspaceFiles(state.virtualWorkspace),
      query: state.uiState.filesQuery,
      activeFileId,
      selectedFolderPath: state.virtualWorkspace.selectedFolderPath,
      selectedEntryKeys: state.workspaceSelectedEntryKeys,
      selectionAnchorKey: state.workspaceSelectionAnchorKey,
      collapsedFolderPaths: state.virtualWorkspace.collapsedFolderPaths,
      listEl: state.layout.filesListEl,
      emptyEl: state.layout.filesEmptyEl,
      onToggleFolder: (folderPath) => {
        toggleVirtualWorkspaceFolderCollapsed(state.virtualWorkspace, folderPath);
        persistVirtualWorkspaceState(state.virtualWorkspace);
        renderFilesList(state, state.documentState.currentFileId);
      },
      onSelectionChange: (selectedEntryKeys, selectionAnchorKey) => {
        state.workspaceSelectedEntryKeys = new Set(selectedEntryKeys);
        state.workspaceSelectionAnchorKey = selectionAnchorKey;
        updateWorkspaceSelectionBadge(state);
      },
      onSelectFolder: (folderPath) => {
        selectVirtualWorkspaceFolder(state.virtualWorkspace, folderPath);
        state.workspaceSelectedEntryKeys = new Set<VirtualWorkspaceEntryKey>([
          ...state.workspaceSelectedEntryKeys,
          toWorkspaceFolderSelectionKey(folderPath),
        ]);
        if (!state.workspaceSelectionAnchorKey) {
          state.workspaceSelectionAnchorKey = toWorkspaceFolderSelectionKey(folderPath);
        }
        updateWorkspaceSelectionBadge(state);
        persistVirtualWorkspaceState(state.virtualWorkspace);
        renderFilesList(state, state.documentState.currentFileId);
      },
      onSelectFile: (fileId) => {
        state.workspaceSelectedEntryKeys = new Set<VirtualWorkspaceEntryKey>([
          toWorkspaceFileSelectionKey(fileId),
        ]);
        state.workspaceSelectionAnchorKey = toWorkspaceFileSelectionKey(fileId);
        updateWorkspaceSelectionBadge(state);
        void openFile(state, fileId);
      },
      onContextMenu: (target, point) => {
        showWorkspaceContextMenu(state, target, point);
      },
      onDropEntry: (entry, targetFolderPath) => {
        void moveWorkspaceEntryByDrag(state, entry, targetFolderPath);
      },
    });
    updateWorkspaceSelectionBadge(state);
    return;
  }

  state.layout.filesListEl.classList.remove("shader-viewer-v2-list--workspace-tree");
  state.layout.filesListEl.oncontextmenu = null;
  updateWorkspaceSelectionBadge(state);
  renderFilesPanel({
    files: state.manifest.files,
    query: state.uiState.filesQuery,
    activeFileId,
    listEl: state.layout.filesListEl,
    emptyEl: state.layout.filesEmptyEl,
    onSelect: (fileId) => {
      void openFile(state, fileId);
    },
    onContextMenu: (fileId, point) => {
      showViewerFileContextMenu(state, fileId, point);
    },
  });
}

function ensureFileTabOpen(state: RuntimeState, fileId: string): void {
  ensureTabFileOpen(state.workbenchState.openTabFileIds, fileId);
  state.workbenchState.activeTabFileId = fileId;
}

function reorderOpenTabs(
  state: RuntimeState,
  draggedFileId: string,
  targetFileId: string,
  placement: "before" | "after",
): void {
  const changed = reorderTabFiles(state.workbenchState.openTabFileIds, draggedFileId, targetFileId, placement);
  if (!changed) return;
  renderTabStrip(state);
}

function reorderOpenTabsToEnd(state: RuntimeState, draggedFileId: string): void {
  const changed = moveTabFileToEnd(state.workbenchState.openTabFileIds, draggedFileId);
  if (!changed) return;
  renderTabStrip(state);
}

function renderTabStrip(state: RuntimeState): void {
  renderTopTabs({
    tabFileIds: state.workbenchState.openTabFileIds,
    activeFileId: state.workbenchState.activeTabFileId,
    filesById: state.documentState.filesById,
    containerEl: state.layout.tabStripEl,
    onSelect: (fileId) => {
      void openFile(state, fileId);
    },
    onClose: (fileId) => {
      void closeFileTab(state, fileId);
    },
    onReorder: (draggedFileId, targetFileId, placement) => {
      reorderOpenTabs(state, draggedFileId, targetFileId, placement);
    },
    onReorderToEnd: (draggedFileId) => {
      reorderOpenTabsToEnd(state, draggedFileId);
    },
    onContextMenu: (fileId, point) => {
      showViewerFileContextMenu(state, fileId, point);
    },
  });
}

function ensureWorkspaceDefaultEditMode(state: RuntimeState): void {
  if (!isEditWorkspacePageActive(state)) return;
  if (state.workspaceEditModeInitialized) return;
  // Workspaces should start in edit mode on first entry.
  state.uiState.isEditable = true;
  state.workspaceEditModeInitialized = true;
}

function applyWorkbenchPageState(state: RuntimeState): void {
  // Shader Viewer/Workspaces use Monaco page. Documents uses markdown page.
  hideWorkspaceContextMenu(state);
  const isDocsPage = isDocsPageActive(state);
  state.layout.codePageEl.classList.toggle("is-active", !isDocsPage);
  state.layout.codePageEl.hidden = isDocsPage;
  state.layout.docsPageEl.classList.toggle("is-active", isDocsPage);
  state.layout.docsPageEl.hidden = !isDocsPage;
  state.layout.tabStripEl.hidden = isDocsPage;
  state.layout.symbolsPageEl.classList.remove("is-active");
  state.layout.shortcutsPageEl.classList.remove("is-active");
  state.layout.symbolsPageEl.hidden = true;
  state.layout.shortcutsPageEl.hidden = true;
  ensureWorkspaceDefaultEditMode(state);
  applyFilesPanelModeState(state);
  applyEditorModeState(state, false);
  if (isDocsPage) {
    renderActiveHelpDoc(state);
  } else {
    applyAllKnownDiagnostics(state);
  }
  renderFilesList(state, state.documentState.currentFileId);
  // Page visibility changes impact Monaco viewport size.
  window.requestAnimationFrame(() => {
    if (!isDocsPage) {
      state.editor.layout();
    }
  });
}

function renderFeatureNavigation(state: RuntimeState): void {
  renderFeatureNav({
    pages: VIEWER_V2_WORKBENCH_PAGES,
    activePageId: state.workbenchState.activePageId,
    pageRoutes: state.workbenchPageRoutes,
    containerEl: state.layout.featureNavEl,
  });
}

function buildLanguageSwitchUrl(state: RuntimeState, targetLocale: ViewerV2Locale): URL {
  const targetPath = state.localeRoutes[targetLocale][state.workbenchState.activePageId];
  const nextUrl = new URL(targetPath, resolveConfiguredSiteOrigin());
  const currentUrl = new URL(window.location.href);
  currentUrl.searchParams.forEach((value, key) => {
    if (key === SHARE_PAGE_QUERY_PARAM) return;
    nextUrl.searchParams.append(key, value);
  });
  return nextUrl;
}

function syncLanguageSelector(state: RuntimeState): void {
  const selectEl = state.layout.languageSelectEl;
  selectEl.innerHTML = "";
  const options = (Object.keys(state.localeRoutes) as ViewerV2Locale[])
    .map((locale) => ({
      value: locale,
      label: locale === "ko" ? "한국어" : "English",
    }))
    .sort((a, b) => (a.value === "ko" ? -1 : b.value === "ko" ? 1 : a.value.localeCompare(b.value)));
  for (const option of options) {
    const item = document.createElement("option");
    item.value = option.value;
    item.textContent = option.label;
    if (option.value === state.locale) item.selected = true;
    selectEl.appendChild(item);
  }
  const labelTextEl = state.layout.languageLabelEl.querySelector<HTMLElement>(".shader-viewer-v2-language-label-text");
  if (labelTextEl) {
    labelTextEl.textContent = state.locale === "en" ? "Language" : "언어";
  }
}

function updateSymbolsPageState(state: RuntimeState): void {
  updateSymbolLoadIndicator(state);
  if (state.projectSymbolsReady) {
    state.layout.symbolsSummaryEl.textContent =
      `${state.projectSymbolCount} symbols, ${state.projectReferenceCount} refs loaded.`;
    state.layout.symbolsDetailEl.textContent =
      `Chunks loaded: ${state.projectChunkCount}. Domain indexes are available for completion/definition.`;
    return;
  }
  if (state.projectSymbolsFailed) {
    state.layout.symbolsSummaryEl.textContent = "Project symbol loading failed.";
    state.layout.symbolsDetailEl.textContent =
      "Worker runs with document-local fallback only. Open files still provide basic intellisense.";
    return;
  }
  state.layout.symbolsSummaryEl.textContent = "Project symbols are loading in background...";
  state.layout.symbolsDetailEl.textContent =
    "Language service merges macro/include/type/value domains after chunk hydration.";
}

function focusFilesSearch(state: RuntimeState): void {
  if (state.uiState.filesCollapsed) {
    state.uiState.filesCollapsed = false;
    applyPanelCollapseState(state);
  }
  state.layout.filesSearchInputEl.focus();
  state.layout.filesSearchInputEl.select();
}

function triggerFileDownload(fileName: string, content: string): void {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

async function exportFileById(state: RuntimeState, fileId: string): Promise<void> {
  const entry = state.documentState.filesById.get(fileId);
  if (!entry) {
    setStatus(state, `Export failed · file not found (${fileId})`);
    return;
  }
  const model = state.modelByFileId.get(fileId);
  const content = model
    ? String(model.getValue() || "")
    : String((await loadFilePayload(state, fileId)).source || "");
  const sourcePath = isVirtualFileId(fileId) ? (getVirtualFilePathFromId(fileId) || fileId) : fileId;
  const fileName = sourcePath.split("/").at(-1) || "shader.hlsl";
  triggerFileDownload(fileName, content);
  setStatus(state, `File exported · ${fileName}`);
}

function exportCurrentFile(state: RuntimeState): void {
  const model = state.editor.getModel();
  if (!model) return;
  const fileId = getModelFileId(state, model);
  const content = String(model.getValue() || "");
  triggerFileDownload(fileId.split("/").at(-1) || "shader.hlsl", content);
}

function exportActiveHelpDoc(state: RuntimeState): void {
  const active = resolveHelpDocById(state, state.activeHelpDocId);
  if (!active) {
    setStatus(state, "Export skipped · no document selected.");
    return;
  }
  const fileName = `${active.docId || "document"}.md`;
  triggerFileDownload(fileName, String(active.markdown || ""));
  setStatus(state, `Document exported · ${fileName}`);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function normalizeEditorZoomPercent(raw: unknown): number {
  const parsed = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(parsed)) return DEFAULT_EDITOR_ZOOM_PERCENT;
  return clamp(Math.round(parsed), MIN_EDITOR_ZOOM_PERCENT, MAX_EDITOR_ZOOM_PERCENT);
}

function editorFontSizeFromZoomPercent(percent: number): number {
  return Math.max(
    MIN_EDITOR_FONT_SIZE_PX,
    Math.round((DEFAULT_EDITOR_FONT_SIZE_PX * percent) / DEFAULT_EDITOR_ZOOM_PERCENT),
  );
}

function loadStoredEditorZoomPercent(): number {
  try {
    return normalizeEditorZoomPercent(window.localStorage.getItem(EDITOR_ZOOM_STORAGE_KEY));
  } catch {
    return DEFAULT_EDITOR_ZOOM_PERCENT;
  }
}

function storeEditorZoomPercent(percent: number): void {
  try {
    window.localStorage.setItem(EDITOR_ZOOM_STORAGE_KEY, String(normalizeEditorZoomPercent(percent)));
  } catch {
    // Ignore storage errors in private mode/restricted environments.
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
  const wantsEditMode = isEditWorkspacePageActive(state) && state.uiState.isEditable;
  const editable = isEditorEditableContext(state);
  const canToggleMode = isEditWorkspacePageActive(state);
  const isDocsMode = isDocsPageActive(state);
  const tabSize = isEditWorkspacePageActive(state) ? WORKSPACE_EDITOR_TAB_SIZE : CODE_VIEWER_TAB_SIZE;
  state.editor.updateOptions({
    readOnly: !editable,
    domReadOnly: !editable,
    tabSize,
    renderValidationDecorations: editable ? "on" : "off",
    "semanticHighlighting.enabled": true,
  });
  state.layout.modeToggleEl.textContent = wantsEditMode ? "Edit" : "View";
  state.layout.modeToggleEl.disabled = !canToggleMode;
  state.layout.modeToggleEl.title = canToggleMode
    ? (
      wantsEditMode
        ? (
          editable
            ? "Switch to view mode"
            : "Built-in viewer files are read-only. Localize to Workspaces to edit."
        )
        : "Switch to edit mode"
    )
    : (isDocsMode ? "Documents page is read-only." : "Shader Viewer page is read-only.");
  if (announce) {
    if (wantsEditMode && !editable) {
      setStatus(state, "Built-in file is read-only. Use Localize To Workspace to edit.");
      return;
    }
    setStatus(state, wantsEditMode ? "Edit mode enabled." : "View mode enabled.");
  }
}

function setFileStatus(state: RuntimeState, fileId: string, lineCount: number): void {
  setStatus(state, buildFileStatusMessage(fileId, lineCount, {
    projectSymbolsReady: state.projectSymbolsReady,
    projectSymbolsFailed: state.projectSymbolsFailed,
  }));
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
  const content = buildLoadingPopupContent(progress);
  setLoadingPopup(state.layout, content.title, content.detail);
}

function applyPanelCollapseState(state: RuntimeState): void {
  state.layout.shellEl.classList.toggle("is-files-collapsed", state.uiState.filesCollapsed);
  state.layout.shellEl.classList.toggle("is-outline-collapsed", state.uiState.outlineCollapsed);
  state.layout.filesToggleButtonEl.textContent = state.uiState.filesCollapsed ? "▶" : "◀";
  state.layout.outlineToggleButtonEl.textContent = state.uiState.outlineCollapsed ? "▶" : "◀";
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

function createVirtualFilePayload(state: RuntimeState, file: VirtualWorkspaceFile): ViewerV2FilePayload {
  const source = String(file.source || "");
  const lineCount = Math.max(1, source.split(/\r?\n/).length);
  return {
    schemaVersion: state.manifest.schemaVersion,
    generatedAt: new Date().toISOString(),
    versionDir: state.manifest.versionDir,
    fileId: file.fileId,
    fileKey: file.fileId.replace(/[^A-Za-z0-9_-]/g, "_"),
    routePath: `/ide/${encodeURIComponent(file.path)}`,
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
    if (isVirtualFileId(fileId)) {
      updateVirtualFileSource(state.virtualWorkspace, fileId, source);
      persistVirtualWorkspaceState(state.virtualWorkspace);
      rebuildVirtualIncludeEdgesForFile(state, fileId);
      await syncIncludeGraphToWorker(state);
    }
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
  if (!isEditorEditableContext(state)) {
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

async function closeFileTab(state: RuntimeState, fileId: string): Promise<void> {
  const tabs = state.workbenchState.openTabFileIds;
  const index = tabs.indexOf(fileId);
  if (index < 0) return;
  if (tabs.length <= 1) return;

  tabs.splice(index, 1);
  const activeFileId = state.workbenchState.activeTabFileId;
  if (activeFileId !== fileId) {
    renderTabStrip(state);
    return;
  }

  const fallbackIndex = Math.max(0, Math.min(index, tabs.length - 1));
  const nextFileId = tabs[fallbackIndex] || tabs[0];
  if (!nextFileId) {
    state.workbenchState.activeTabFileId = null;
    renderTabStrip(state);
    return;
  }
  await openFile(state, nextFileId);
}

async function openFile(state: RuntimeState, fileId: string, focusLine?: number, focusCol?: number): Promise<void> {
  const model = await ensureModel(state, fileId);
  void preloadIncludeDocumentsForFile(state, fileId);
  state.editor.setModel(model);
  state.documentState.currentFileId = fileId;
  ensureFileTabOpen(state, fileId);
  renderTabStrip(state);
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

  renderFilesList(state, fileId);

  setFileStatus(state, fileId, model.getLineCount());
  applyDiagnosticsForFile(state, fileId);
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
  // This keeps the main thread simple and allows reconfigure after background symbol hydration.
  await state.lsClient.request("configureProject", {
    schemaVersion: "3.0",
    catalog,
    files: toProjectFileDescriptors(state),
    domains: payload.domains,
    types: payload.types,
    bindings: payload.bindings,
    includeGraph: composeIncludeGraph(state),
  });
}

async function hydrateProjectSymbolsInBackground(state: RuntimeState, catalog: UnityLanguageCatalog): Promise<void> {
  // Non-blocking initialization: editor is already usable while project-wide symbols stream in.
  setLoadingPopup(state.layout, "Loading Project Symbols", "Preparing project symbol chunks...");
  updateSymbolsPageState(state);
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
    hideLoadingPopupUi(state.layout);
    updateSymbolsPageState(state);

    const sourceLabel = loaded.source === "schema-3.0" ? `${loaded.chunkCount} chunks` : loaded.source;
    setStatus(
      state,
      `Symbols ready · ${loaded.symbolCount} symbols · ${loaded.referenceCount} refs · ${sourceLabel}`,
    );
    if (isEditorEditableContext(state)) {
      void refreshDiagnosticsForOpenDocuments(state);
    }
    scheduleActiveFileStatusRefresh(state, 1400);
  } catch (error) {
    state.projectSymbolsReady = false;
    state.projectSymbolsFailed = true;
    state.projectSymbolCount = 0;
    state.projectReferenceCount = 0;
    state.projectChunkCount = 0;
    hideLoadingPopupUi(state.layout);
    updateSymbolsPageState(state);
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
  const runEditorAction = (actionId: string, payload: unknown = null) => {
    state.editor.trigger("keyboard", actionId, payload);
  };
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
  const runSave = async () => {
    const model = state.editor.getModel();
    if (!model) return;
    const fileId = getModelFileId(state, model);
    await flushPendingDocumentUpdate(state, fileId);
    setStatus(state, `Saved session snapshot · ${fileId}`);
    scheduleActiveFileStatusRefresh(state, 1300);
  };
  const runExport = () => {
    if (isEditWorkspacePageActive(state)) {
      exportWorkspaceZip(state);
      return;
    }
    exportCurrentFile(state);
  };
  const runFind = () => {
    runEditorAction("actions.find");
  };
  const runReplace = () => {
    if (!isEditorEditableContext(state)) return;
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
    if (!isEditorEditableContext(state)) return;
    runEditorAction("editor.action.commentLine");
  };
  const runMoveLineUp = () => {
    if (!isEditorEditableContext(state)) return;
    runEditorAction("editor.action.moveLinesUpAction");
  };
  const runMoveLineDown = () => {
    if (!isEditorEditableContext(state)) return;
    runEditorAction("editor.action.moveLinesDownAction");
  };
  const runCopyLineUp = () => {
    if (!isEditorEditableContext(state)) return;
    runEditorAction("editor.action.copyLinesUpAction");
  };
  const runCopyLineDown = () => {
    if (!isEditorEditableContext(state)) return;
    runEditorAction("editor.action.copyLinesDownAction");
  };
  const runDeleteLine = () => {
    if (!isEditorEditableContext(state)) return;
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
    focusFilesSearch(state);
  };
  const runCloseCurrentTab = () => {
    const currentFileId = state.documentState.currentFileId;
    if (!currentFileId) return;
    void closeFileTab(state, currentFileId);
  };

  const runUndo = () => {
    if (!isEditorEditableContext(state)) return;
    state.editor.trigger("keyboard", "undo", null);
  };

  const runRedo = () => {
    if (!isEditorEditableContext(state)) return;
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
      if (isGoDef) {
        void runGoToDefinition();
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
    void navigateHistory(state, "back");
  });
  state.layout.navForwardEl.addEventListener("click", () => {
    void navigateHistory(state, "forward");
  });
  updateNavigationButtons(state);
}

function registerUiBindings(state: RuntimeState): void {
  state.layout.languageSelectEl.addEventListener("change", () => {
    const nextLocale = parseViewerLocale(state.layout.languageSelectEl.value);
    if (nextLocale === state.locale) return;
    const url = buildLanguageSwitchUrl(state, nextLocale);
    window.location.assign(url.toString());
  });

  state.layout.filesSearchInputEl.addEventListener("input", () => {
    hideWorkspaceContextMenu(state);
    state.uiState.filesQuery = state.layout.filesSearchInputEl.value || "";
    renderFilesList(state, state.documentState.currentFileId);
  });

  state.layout.filesToggleButtonEl.addEventListener("click", () => {
    hideWorkspaceContextMenu(state);
    state.uiState.filesCollapsed = !state.uiState.filesCollapsed;
    applyPanelCollapseState(state);
  });

  state.layout.filesCreateFolderEl.addEventListener("click", () => {
    void createWorkspaceFolderAt(state, state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath);
  });

  state.layout.filesCreateFileEl.addEventListener("click", () => {
    void createWorkspaceFileAt(state, state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath);
  });

  state.layout.filesLoadZipEl.addEventListener("click", () => {
    hideWorkspaceContextMenu(state);
    state.layout.filesZipInputEl.value = "";
    state.layout.filesZipInputEl.click();
  });

  state.layout.filesZipInputEl.addEventListener("change", () => {
    const file = state.layout.filesZipInputEl.files?.[0];
    state.layout.filesZipInputEl.value = "";
    if (!file) return;
    void importWorkspaceZip(state, file).catch((error) => {
      console.warn("[shader-viewer-v2] workspace zip import failed", error);
      const message = error instanceof Error ? error.message : String(error);
      setStatus(state, `ZIP import failed · ${message}`);
    });
  });

  state.layout.filesExportZipEl.addEventListener("click", () => {
    hideWorkspaceContextMenu(state);
    exportWorkspaceZip(state);
  });

  state.layout.outlineToggleButtonEl.addEventListener("click", () => {
    state.uiState.outlineCollapsed = !state.uiState.outlineCollapsed;
    applyPanelCollapseState(state);
  });

  state.layout.modeToggleEl.addEventListener("click", () => {
    if (!isEditWorkspacePageActive(state)) {
      state.uiState.isEditable = false;
      applyEditorModeState(state, false);
      setStatus(state, isDocsPageActive(state) ? "Documents is read-only." : "Shader Viewer is read-only.");
      applyAllKnownDiagnostics(state);
      return;
    }
    state.uiState.isEditable = !state.uiState.isEditable;
    applyEditorModeState(state, true);
    if (state.uiState.isEditable && !isEditorEditableContext(state)) {
      applyAllKnownDiagnostics(state);
      return;
    }
    if (isEditorEditableContext(state)) {
      void refreshDiagnosticsForOpenDocuments(state);
    } else {
      applyAllKnownDiagnostics(state);
    }
  });

  state.layout.exportButtonEl.addEventListener("click", () => {
    hideWorkspaceContextMenu(state);
    if (isEditWorkspacePageActive(state)) {
      exportWorkspaceZip(state);
      return;
    }
    if (isDocsPageActive(state)) {
      exportActiveHelpDoc(state);
      return;
    }
    exportCurrentFile(state);
  });

  state.layout.shareButtonEl.addEventListener("click", () => {
    hideWorkspaceContextMenu(state);
    void copyShareLink(state);
  });

  state.layout.filesListEl.addEventListener("click", () => {
    hideWorkspaceContextMenu(state);
  });

  state.layout.filesPanelEl.addEventListener("keydown", (event) => {
    if (!isEditWorkspacePageActive(state)) return;
    if (!state.layout.filesListEl.classList.contains("shader-viewer-v2-list--workspace-tree")) return;
    const targetEl = event.target as HTMLElement | null;
    const isTextInput = !!targetEl
      && (targetEl.tagName === "INPUT" || targetEl.tagName === "TEXTAREA" || targetEl.isContentEditable);
    if (isTextInput) return;

    const lower = event.key.toLowerCase();
    const hasPrimaryModifier = event.ctrlKey || event.metaKey;
    const isRename = !hasPrimaryModifier && !event.altKey && !event.shiftKey && event.key === "F2";
    const isDelete = !hasPrimaryModifier && !event.altKey && !event.shiftKey
      && (event.key === "Delete" || event.key === "Backspace");
    const isCopy = hasPrimaryModifier && !event.altKey && !event.shiftKey && lower === "c";
    const isCut = hasPrimaryModifier && !event.altKey && !event.shiftKey && lower === "x";
    const isPaste = hasPrimaryModifier && !event.altKey && !event.shiftKey && lower === "v";
    const isDuplicate = hasPrimaryModifier && !event.altKey && !event.shiftKey && lower === "d";
    const isCopyRelativePath = hasPrimaryModifier && !event.altKey && event.shiftKey && lower === "c";
    if (
      !isRename
      && !isDelete
      && !isCopy
      && !isCut
      && !isPaste
      && !isDuplicate
      && !isCopyRelativePath
    ) return;

    const selectedTarget = resolvePrimaryWorkspaceSelectionTarget(state);
    const fallbackEmptyTarget: VirtualWorkspaceContextTarget = {
      kind: "empty",
      folderPath: state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath,
    };
    const actionTarget = selectedTarget || fallbackEmptyTarget;
    let actionId: WorkspaceContextActionId | null = null;
    if (isRename) actionId = "rename";
    if (isDelete) actionId = "delete";
    if (isCopy) actionId = "copy";
    if (isCut) actionId = "cut";
    if (isPaste) actionId = "paste";
    if (isDuplicate) actionId = "duplicate";
    if (isCopyRelativePath) actionId = "copy-relative-path";
    if (!actionId) return;
    if (actionTarget.kind === "empty" && actionId !== "paste") return;

    event.preventDefault();
    event.stopPropagation();
    hideWorkspaceContextMenu(state);
    void runWorkspaceContextAction(state, actionId, actionTarget);
  });

  document.addEventListener("click", (event) => {
    if (state.layout.workspaceContextMenuEl.hidden) return;
    const target = event.target as Node | null;
    if (target && state.layout.workspaceContextMenuEl.contains(target)) return;
    hideWorkspaceContextMenu(state);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (state.layout.workspaceContextMenuEl.hidden) return;
    hideWorkspaceContextMenu(state);
  });

  window.addEventListener("resize", () => {
    hideWorkspaceContextMenu(state);
  });
  window.addEventListener("scroll", () => {
    hideWorkspaceContextMenu(state);
  }, true);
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

function createLanguageServiceWorker(): Worker {
  // Keep worker entry as a static `new URL()` expression so bundlers emit a JS worker chunk.
  return new Worker(new URL("./worker/ls-worker.ts", import.meta.url), { type: "module" });
}

async function mountSingle(root: HTMLElement): Promise<void> {
  const versionDir = root.dataset.viewerVersion;
  if (!versionDir) {
    throw new Error("Missing data-viewer-version for viewer-v2 root.");
  }
  const locale = parseViewerLocale(root.dataset.locale);
  const localeRoutes = resolveLocaleRouteMap(root);
  const routePageId = parseWorkbenchPageId(root.dataset.workbenchPage) || "code";
  const workbenchPageRoutes = localeRoutes[locale];

  const [monaco, manifest] = await Promise.all([loadMonacoFromCdn(), loadManifest(versionDir)]);
  const catalog = await loadUnityLanguageCatalog(manifest);
  const deepLink = parseDeepLinkStateFromUrl();
  const deepLinkHelpDocId = parseHelpDocIdFromUrl();
  const helpCatalog = getViewerHelpCatalog(locale);
  const helpDocsById = new Map<string, ViewerHelpDoc>();
  for (const section of helpCatalog.sections) {
    for (const doc of section.docs) {
      helpDocsById.set(doc.docId, doc);
    }
  }
  let activeHelpDocId = deepLinkHelpDocId && helpDocsById.has(deepLinkHelpDocId)
    ? deepLinkHelpDocId
    : (helpCatalog.sections.flatMap((section) => section.docs)[0]?.docId || null);

  registerShaderV2Languages(monaco, catalog);
  const layout = mountViewerV2Layout(root);
  const uiState = createInitialUiState(root);
  const initialZoomPercent = loadStoredEditorZoomPercent();
  const editor = monaco.editor.create(layout.editorEl, {
    language: "hlsl",
    theme: "shader-v2-dark",
    minimap: { enabled: true },
    fontFamily: "IBM Plex Mono, Consolas, monospace",
    fontSize: editorFontSizeFromZoomPercent(initialZoomPercent),
    scrollBeyondLastLine: false,
    automaticLayout: true,
    mouseWheelZoom: false,
    // Start safe as read-only; effective editability is applied after page state is resolved.
    readOnly: true,
    domReadOnly: true,
    tabSize: CODE_VIEWER_TAB_SIZE,
    insertSpaces: true,
  });

  const lsClient = new ShaderViewerV2LsClient(createLanguageServiceWorker());
  const documentState = createDocumentState(manifest);
  const workbenchState = createInitialWorkbenchState();
  workbenchState.activePageId = routePageId;
  const virtualWorkspace = createInitialVirtualWorkspaceState(manifest.versionDir);
  const state: RuntimeState = {
    root,
    monaco,
    editor,
    locale,
    localeRoutes,
    workbenchPageRoutes,
    helpCatalog,
    helpDocsById,
    activeHelpDocId,
    manifest,
    layout,
    lsClient,
    documentState,
    uiState,
    workbenchState,
    modelByFileId: new Map(),
    modelFileIdByUri: new Map(),
    modelVersionByFileId: new Map(),
    filePayloadPromises: new Map(),
    diagnosticsByFileId: new Map(),
    updateTimers: new Map(),
    updateInFlightByFileId: new Map(),
    indexedWorkerDocsByFileId: new Set(),
    includeTargetsBySource: new Map(),
    baseIncludeGraph: manifest.includeGraph || [],
    includeLiteralToTargets: buildIncludeLiteralTargetIndex(manifest.includeGraph || []),
    virtualWorkspace,
    virtualIncludeEdgesBySource: new Map(),
    includePreloadPromises: new Map(),
    projectSymbolsReady: false,
    projectSymbolsFailed: false,
    projectSymbolCount: 0,
    projectReferenceCount: 0,
    projectChunkCount: 0,
    codeZoomPercent: initialZoomPercent,
    navBack: [],
    navForward: [],
    currentNav: null,
    workspaceClipboard: null,
    workspaceSelectedEntryKeys: new Set<VirtualWorkspaceEntryKey>([
      toWorkspaceFolderSelectionKey(virtualWorkspace.selectedFolderPath || virtualWorkspace.rootPath),
    ]),
    workspaceSelectionAnchorKey: toWorkspaceFolderSelectionKey(
      virtualWorkspace.selectedFolderPath || virtualWorkspace.rootPath,
    ),
    workspaceEditModeInitialized: false,
  };

  let preferredDeepLinkFileId = deepLink.fileId;
  if (deepLink.workspacePayload) {
    const restored = applyWorkspaceSharePayload(state, deepLink.workspacePayload);
    if (restored.restored) {
      // Shared workspace links should land in Workspaces with editable context.
      state.workbenchState.activePageId = "edit";
      state.uiState.isEditable = true;
      if (!preferredDeepLinkFileId && restored.preferredFileId) {
        preferredDeepLinkFileId = restored.preferredFileId;
      }
      setStatus(state, `Shared workspace restored · ${restored.fileCount} files`);
    } else {
      console.warn("[shader-viewer-v2] workspace share payload decode failed");
    }
  } else if (deepLink.pageId) {
    state.workbenchState.activePageId = deepLink.pageId;
  }
  syncActivePageRoutePath(state);

  registerVirtualWorkspaceFiles(state);
  rebuildAllVirtualIncludeEdges(state);
  state.includeTargetsBySource = buildIncludeTargetsMap(composeIncludeGraph(state));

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
  registerEditorZoomControls(state);
  applyEditorModeState(state, false);
  applyPanelCollapseState(state);
  renderFeatureNavigation(state);
  syncLanguageSelector(state);
  applyWorkbenchPageState(state);
  renderTabStrip(state);
  renderFilesList(state, null);
  updateSymbolsPageState(state);

  if (preferredDeepLinkFileId && !state.documentState.filesById.has(preferredDeepLinkFileId)) {
    const workspaceResolved = resolveSharedWorkspaceFileId(state, preferredDeepLinkFileId);
    if (workspaceResolved) {
      preferredDeepLinkFileId = workspaceResolved;
    }
  }
  const initialFileId = resolveInitialFileId(state, preferredDeepLinkFileId);
  await openFile(state, initialFileId, deepLink.line || undefined, deepLink.col || undefined);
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
