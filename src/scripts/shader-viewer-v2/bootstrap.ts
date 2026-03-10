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
import { isLsRequestCancelledError, ShaderViewerV2LsClient } from "./ls/client";
import type {
  LSHighlightAnalysisProgressPayload,
  LSInactiveBranchRangesResponse,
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
  type ViewerV2LoadingPopupOwner,
} from "./viewer/loading-status";
import { getViewerV2Text, getViewerV2WorkbenchPages, type ViewerV2Locale } from "./i18n";
import {
  DEFAULT_HIGHLIGHT_MACRO_PRESET_ID,
  detectHighlightMacroPresetId,
  HIGHLIGHT_BUILTIN_MACRO_GROUPS,
  HIGHLIGHT_EXTERNAL_MACRO_SCHEMA_VERSION,
  HIGHLIGHT_EXTERNAL_MACRO_STORAGE_KEY,
  HIGHLIGHT_MACRO_EXPORT_FILE_NAME,
  HIGHLIGHT_MACRO_PRESETS,
  HIGHLIGHT_MACRO_SECTION_ORDER,
  isBuiltInHighlightMacro,
  normalizeMacroTokenList,
  resolveHighlightPresetMacros,
  type HighlightMacroPresetId,
  type PersistedHighlightMacroSettings,
} from "./highlight-macro-controls";
import {
  getViewerContextActions,
  showViewerContextMenu,
  type ViewerContextActionId,
} from "./viewer/context-menu";
import { createDocumentState } from "./state/document-state";
import { createInitialUiState, parseCollapsedDataset } from "./state/ui-state";
import {
  createInitialWorkbenchState,
  isEditorWorkbenchPageId,
  parseViewerV2WorkbenchPageId,
  resolveViewerV2WorkbenchPageMode,
  type ViewerV2WorkbenchSurfaceMode,
  type ViewerV2WorkbenchPageId,
} from "./state/workbench-state";
import {
  normalizeTabCursor,
  safeSessionStorageGet,
  safeSessionStorageRemove,
  safeSessionStorageSet,
  toWorkbenchSessionStorageKey,
  type ViewerV2TabCursor,
  type WorkbenchSessionSnapshotV1,
} from "./state/session-storage";
import {
  buildWorkbenchSessionSnapshot as buildWorkbenchSessionSnapshotCore,
  parseWorkbenchSessionSnapshot as parseWorkbenchSessionSnapshotCore,
  restoreWorkbenchSessionSnapshot as restoreWorkbenchSessionSnapshotCore,
} from "./state/workbench-session";
import { ensureTabFileOpen, moveTabFileToEnd, reorderTabFiles } from "./state/tab-strip-state";
import { mountViewerV2Layout } from "./ui/layout";
import { renderFeatureNav } from "./ui/feature-nav";
import { renderFilesPanel } from "./ui/files-panel";
import { renderOutlinePanel } from "./ui/outline-panel";
import { renderTopTabs } from "./ui/top-tabs";
import { renderDocsSitemap } from "./ui/docs-sitemap";
import {
  renderSymbolIndexEntries,
  type ViewerV2IndexSymbolEntry,
} from "./ui/symbol-index-page";
import {
  buildProjectIndexEntries as buildProjectIndexEntriesFromDomains,
  collectIndexKindOptions,
} from "./index/symbol-index-model";
import {
  createSymbolIndexQueryCache,
  querySymbolIndex,
  resetSymbolIndexQueryCache,
  type SymbolIndexQueryCache,
} from "./index/symbol-index-query";
import type {
  ViewerHelpCatalog,
  ViewerHelpDoc,
  ViewerHelpLocale,
} from "./docs/help-doc-types";
import {
  hideDocsToc,
  registerDocsTocResizeObserver,
  renderDocsToc,
  resetDocsTocState,
  syncDocsTocActiveFromScroll,
  type ViewerV2DocsTocEntry,
} from "./docs/toc";
import {
  renderVirtualWorkspacePanel,
  type VirtualWorkspaceContextTarget,
  type VirtualWorkspaceDragEntry,
} from "./ui/virtual-workspace-panel";
import { refreshTopbarCounter } from "./ui/topbar-counter";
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
import {
  dispatchShaderRefGraphSetRoot,
} from "./graph/events";
import { copyText } from "../shared/clipboard";
import { fetchJsonNoStore } from "../shared/http/fetch-json";
import { normalizeLocaleCode } from "../../lib/locale-core";
import {
  buildQuickStartGroups,
  isQuickStartTabId,
  QUICK_START_TAB_ID,
  type QuickStartGroup,
} from "./bootstrap/quick-start";

type MonacoLike = any;

type ViewerV2NavigationEntry = {
  fileId: string;
  line: number;
  col: number;
};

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
  catalog: UnityLanguageCatalog;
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
  projectSymbolHydrationInFlight: boolean;
  projectSymbolCount: number;
  projectReferenceCount: number;
  projectChunkCount: number;
  projectIndexEntries: ViewerV2IndexSymbolEntry[];
  indexQueryCache: SymbolIndexQueryCache;
  indexKindOptions: string[];
  indexKindOptionsRenderKey: string;
  indexQuery: string;
  indexKindFilter: string;
  projectConfigEpoch: number;
  projectConfigInFlight: boolean;
  semanticTokenCacheByFileId: Map<string, Uint32Array>;
  preciseBranchTrackingEnabled: boolean;
  inactiveSemanticDimmingEnabled: boolean;
  inactiveBranchRangeDimmingEnabled: boolean;
  highlightSettingsPopoverOpen: boolean;
  highlightMacroPresetId: HighlightMacroPresetId;
  highlightEnabledMacros: Set<string>;
  highlightSavedCustomMacros: Set<string>;
  highlightContextMacros: string[];
  highlightContextSourceFileIds: string[];
  highlightAnalysisBusy: boolean;
  highlightAnalysisPopupTimerId: number | null;
  highlightAnalysisPopupShownAt: number;
  highlightAnalysisPopupVisible: boolean;
  highlightAnalysisProgressToken: string | null;
  highlightAnalysisPreloadStepCount: number;
  highlightAnalysisRecursiveVisitCount: number;
  highlightAnalysisWarmupRunner: Promise<void> | null;
  highlightAnalysisWarmupPendingFileId: string | null;
  highlightAnalysisWarmedKeyByFileId: Map<string, string>;
  inactiveBranchRangesByFileId: Map<string, LSInactiveBranchRangesResponse>;
  inactiveBranchRangeDecorationIdsByFileId: Map<string, string[]>;
  codeZoomPercent: number;
  navBack: ViewerV2NavigationEntry[];
  navForward: ViewerV2NavigationEntry[];
  currentNav: ViewerV2NavigationEntry | null;
  tabCursorByFileId: Map<string, ViewerV2TabCursor>;
  workspaceClipboard: WorkspaceClipboard | null;
  workspaceSelectedEntryKeys: Set<VirtualWorkspaceEntryKey>;
  workspaceSelectionAnchorKey: VirtualWorkspaceEntryKey | null;
  workspaceEditModeInitialized: boolean;
  quickStartGroups: QuickStartGroup[];
  graphSelectedFileId: string | null;
  graphBootstrapped: boolean;
  graphBootstrapPromise: Promise<void> | null;
  docsTocEntries: ViewerV2DocsTocEntry[];
  docsTocActiveId: string | null;
  docsTocResizeObserver: ResizeObserver | null;
};

type MonacoCommandService = {
  executeCommand: (commandId: string, ...args: unknown[]) => Promise<unknown>;
  __svv2DefinitionBridgeInstalled?: boolean;
};

type DefinitionNavigationSource =
  | "provider-definition"
  | "editor-keyboard"
  | "editor-mouse-modifier"
  | "editor-context-menu";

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
  tokenModifiers: ["declaration", "readonly", "static", "defaultLibrary", "inactive"],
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
const PRECISE_HIGHLIGHT_PREPROCESS_SESSION_KEY = "shader-viewer-v2.highlight.precisePreprocess.v1";
const INACTIVE_SEMANTIC_DIM_STORAGE_KEY = "shader-viewer-v2.editor.dimInactiveSemantic.v1";
const INACTIVE_BRANCH_RANGE_DIM_STORAGE_KEY = "shader-viewer-v2.editor.dimInactiveBranchRanges.v1";
const DEFAULT_PRECISE_BRANCH_TRACKING = false;
const DEFAULT_INACTIVE_SEMANTIC_DIMMING = true;
const DEFAULT_INACTIVE_BRANCH_RANGE_DIMMING = true;
const WORKSPACE_FILE_EXTENSIONS = listVirtualWorkspaceSupportedExtensions();
const WORKSPACE_IMPORT_EXTENSIONS = new Set<string>(WORKSPACE_FILE_EXTENSIONS);
const INDEX_PAGE_MAX_VISIBLE_RESULTS = 420;
const DEFINITION_NAV_DEBUG_STORAGE_KEY = "shader-viewer-v2.debug.definitionNavigation.v1";
const PREPROCESS_SNAPSHOT_VERIFY_DEBUG_STORAGE_KEY = "shader-viewer-v2.debug.preprocessSnapshotVerify.v1";
const DEFINITION_NAV_COMMAND_IDS = [
  "editor.action.revealDefinition",
  "editor.action.revealDefinitionAside",
  "editor.action.revealDeclaration",
  "editor.action.revealDeclarationAside",
  "editor.action.goToDeclaration",
  "editor.action.openDeclarationToTheSide",
] as const;

let highlightAnalysisProgressSequence = 0;
const PROJECT_SYMBOL_HYDRATION_IDLE_TIMEOUT_MS = 3000;
const PROJECT_SYMBOL_HYDRATION_DELAY_FALLBACK_MS = 1200;
const LOADING_POPUP_OWNER_PROJECT_SYMBOLS: ViewerV2LoadingPopupOwner = "project-symbols";
const LOADING_POPUP_OWNER_HIGHLIGHT_ANALYSIS: ViewerV2LoadingPopupOwner = "highlight-analysis";
let definitionNavigationDebugEnabledCache: boolean | null = null;
let preprocessSnapshotVerifyDebugEnabledCache: boolean | null = null;

function normalizeRoutePath(pathname: string): string {
  const normalized = String(pathname || "").trim().replace(/\\/g, "/");
  if (!normalized) return "/";
  const withLeadingSlash = normalized.startsWith("/") ? normalized : `/${normalized}`;
  const noTrailingSlash = withLeadingSlash.replace(/\/+$/, "");
  return `${noTrailingSlash || "/"}/`;
}

function parseViewerLocale(value: unknown): ViewerV2Locale {
  return normalizeLocaleCode(value);
}

function resolveLocaleRouteMap(root: HTMLElement): ViewerV2LocaleRouteMap {
  const koCode = normalizeRoutePath(root.dataset.routeKoCode || "/ide/");
  const koEdit = normalizeRoutePath(root.dataset.routeKoEdit || "/ide/workspaces/");
  const koIndex = normalizeRoutePath(root.dataset.routeKoIndex || "/ide/index/");
  const koGraph = normalizeRoutePath(root.dataset.routeKoGraph || "/ide/graph/");
  const koDocs = normalizeRoutePath(root.dataset.routeKoDocs || "/ide/docs/");
  const enCode = normalizeRoutePath(root.dataset.routeEnCode || "/en/ide/");
  const enEdit = normalizeRoutePath(root.dataset.routeEnEdit || "/en/ide/workspaces/");
  const enIndex = normalizeRoutePath(root.dataset.routeEnIndex || "/en/ide/index/");
  const enGraph = normalizeRoutePath(root.dataset.routeEnGraph || "/en/ide/graph/");
  const enDocs = normalizeRoutePath(root.dataset.routeEnDocs || "/en/ide/docs/");
  const zhCode = normalizeRoutePath(root.dataset.routeZhCode || "/zh/ide/");
  const zhEdit = normalizeRoutePath(root.dataset.routeZhEdit || "/zh/ide/workspaces/");
  const zhIndex = normalizeRoutePath(root.dataset.routeZhIndex || "/zh/ide/index/");
  const zhGraph = normalizeRoutePath(root.dataset.routeZhGraph || "/zh/ide/graph/");
  const zhDocs = normalizeRoutePath(root.dataset.routeZhDocs || "/zh/ide/docs/");
  const jaCode = normalizeRoutePath(root.dataset.routeJaCode || "/ja/ide/");
  const jaEdit = normalizeRoutePath(root.dataset.routeJaEdit || "/ja/ide/workspaces/");
  const jaIndex = normalizeRoutePath(root.dataset.routeJaIndex || "/ja/ide/index/");
  const jaGraph = normalizeRoutePath(root.dataset.routeJaGraph || "/ja/ide/graph/");
  const jaDocs = normalizeRoutePath(root.dataset.routeJaDocs || "/ja/ide/docs/");
  return {
    ko: { code: koCode, edit: koEdit, index: koIndex, graph: koGraph, docs: koDocs },
    en: { code: enCode, edit: enEdit, index: enIndex, graph: enGraph, docs: enDocs },
    zh: { code: zhCode, edit: zhEdit, index: zhIndex, graph: zhGraph, docs: zhDocs },
    ja: { code: jaCode, edit: jaEdit, index: jaIndex, graph: jaGraph, docs: jaDocs },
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
  if (!isDocsPageActive(state)) {
    currentUrl.searchParams.delete("doc");
  }
  if (currentPath !== targetPath) {
    currentUrl.pathname = targetPath;
  }
  const next = currentUrl.toString();
  if (next === before) return;
  window.history.replaceState(window.history.state, "", next);
}

function syncActiveFileQueryParam(state: RuntimeState, fileId: string | null): void {
  const before = window.location.href;
  const currentUrl = new URL(window.location.href);
  const targetPath = normalizeRoutePath(getActiveWorkbenchRoutePath(state));
  const currentPath = normalizeRoutePath(currentUrl.pathname);
  if (currentPath !== targetPath) {
    currentUrl.pathname = targetPath;
  }
  if (!isEditorWorkbenchPageId(state.workbenchState.activePageId)) {
    currentUrl.searchParams.delete("file");
  } else if (fileId && state.documentState.filesById.has(fileId)) {
    currentUrl.searchParams.set("file", fileId);
  } else {
    currentUrl.searchParams.delete("file");
  }
  currentUrl.searchParams.delete(SHARE_PAGE_QUERY_PARAM);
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

function isWorkbenchTabFileRestorable(
  state: RuntimeState,
  pageId: ViewerV2WorkbenchPageId,
  fileId: string,
): boolean {
  if (isQuickStartTabId(fileId)) {
    return pageId === "code";
  }
  return state.documentState.filesById.has(fileId);
}

function captureActiveEditorCursor(state: RuntimeState): void {
  const model = state.editor.getModel();
  const position = state.editor.getPosition();
  if (!model || !position) return;
  try {
    const fileId = getModelFileId(state, model);
    state.tabCursorByFileId.set(fileId, normalizeTabCursor(position.lineNumber, position.column));
  } catch {
    // Ignore unmapped model while editor/model transitions are in-flight.
  }
}

function buildWorkbenchSessionSnapshot(
  state: RuntimeState,
  pageId: ViewerV2WorkbenchPageId,
): WorkbenchSessionSnapshotV1<ViewerV2WorkbenchPageId> {
  captureActiveEditorCursor(state);
  return buildWorkbenchSessionSnapshotCore(
    pageId,
    state.workbenchState.openTabFileIds,
    state.workbenchState.activeTabFileId,
    state.tabCursorByFileId,
    (fileId) => isWorkbenchTabFileRestorable(state, pageId, fileId),
  );
}

function persistWorkbenchSessionSnapshot(
  state: RuntimeState,
  pageId: ViewerV2WorkbenchPageId = state.workbenchState.activePageId,
): void {
  if (!isEditorWorkbenchPageId(pageId)) return;
  const key = toWorkbenchSessionStorageKey(state.manifest.versionDir, pageId);
  const snapshot = buildWorkbenchSessionSnapshot(state, pageId);
  safeSessionStorageSet(key, JSON.stringify(snapshot));
}

function readWorkbenchSessionSnapshot(
  state: RuntimeState,
  pageId: ViewerV2WorkbenchPageId,
): WorkbenchSessionSnapshotV1<ViewerV2WorkbenchPageId> | null {
  if (!isEditorWorkbenchPageId(pageId)) return null;
  const key = toWorkbenchSessionStorageKey(state.manifest.versionDir, pageId);
  const raw = safeSessionStorageGet(key);
  if (!raw) return null;
  return parseWorkbenchSessionSnapshotCore(raw, pageId);
}

function restoreWorkbenchSessionSnapshot(
  state: RuntimeState,
  snapshot: WorkbenchSessionSnapshotV1<ViewerV2WorkbenchPageId>,
): boolean {
  if (!snapshot || !isEditorWorkbenchPageId(snapshot.pageId)) return false;
  const restored = restoreWorkbenchSessionSnapshotCore(
    snapshot,
    (fileId) => isWorkbenchTabFileRestorable(state, snapshot.pageId, fileId),
  );
  const { openTabFileIds, activeTabFileId, tabCursorByFileId } = restored;
  state.tabCursorByFileId = tabCursorByFileId;

  state.workbenchState.openTabFileIds = openTabFileIds;
  state.workbenchState.activeTabFileId = activeTabFileId;
  state.documentState.currentFileId = activeTabFileId && !isQuickStartTabId(activeTabFileId)
    ? activeTabFileId
    : null;
  if (state.documentState.currentFileId) {
    const cursor = state.tabCursorByFileId.get(state.documentState.currentFileId);
    state.currentNav = cursor
      ? normalizeNavEntry(state.documentState.currentFileId, cursor.line, cursor.col)
      : null;
  } else {
    state.currentNav = null;
  }
  return openTabFileIds.length > 0 || !!activeTabFileId;
}

// URL deep-link parsing and workspace payload codecs live in `workspace/share-link.ts`.
function parseDeepLinkStateFromUrl(): ParsedDeepLinkState {
  return parseDeepLinkStateFromUrlCore();
}

function parseHelpDocIdFromUrl(url: URL = new URL(window.location.href)): string | null {
  const raw = String(url.searchParams.get("doc") || "").trim();
  return raw || null;
}

function parsePreloadedHelpCatalog(root: HTMLElement, locale: ViewerV2Locale): ViewerHelpCatalog | null {
  const payloadEl = root.querySelector<HTMLScriptElement>("[data-svv2-help-catalog]");
  const raw = String(payloadEl?.textContent || "").trim();
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<ViewerHelpCatalog>;
    if (!parsed || parsed.locale !== locale || !Array.isArray(parsed.sections)) {
      return null;
    }

    return {
      locale,
      sections: parsed.sections
        .map((section) => {
          const sectionId = String((section as any)?.sectionId || "").trim();
          const label = String((section as any)?.label || "").trim();
          const docsRaw = Array.isArray((section as any)?.docs) ? (section as any).docs : [];
          if (!sectionId || !label) return null;

          const docs = docsRaw
            .map((doc: any): ViewerHelpCatalog["sections"][number]["docs"][number] => ({
              docId: String(doc?.docId || "").trim(),
              title: String(doc?.title || "").trim(),
              summary: String(doc?.summary || "").trim(),
              markdown: String(doc?.markdown || ""),
              html: String(doc?.html || ""),
            }))
            .filter((doc: ViewerHelpCatalog["sections"][number]["docs"][number]) => !!doc.docId && !!doc.title);

          if (docs.length === 0) return null;
          return { sectionId, label, docs };
        })
        .filter((section): section is ViewerHelpCatalog["sections"][number] => !!section),
    };
  } catch (error) {
    console.warn("[shader-viewer-v2] failed to parse preloaded help catalog", error);
    return null;
  }
}

async function loadHelpCatalogFallback(locale: ViewerHelpLocale): Promise<ViewerHelpCatalog> {
  return {
    locale,
    sections: [],
  };
}

function resolveConfiguredSiteOrigin(): string {
  return resolveConfiguredSiteOriginCore();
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

function createHighlightAnalysisProgressToken(): string {
  highlightAnalysisProgressSequence += 1;
  return `highlight-analysis-${Date.now()}-${highlightAnalysisProgressSequence}`;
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

function toFileLabel(fileId: string): string {
  const normalized = String(fileId || "").replace(/\\/g, "/");
  const segments = normalized.split("/");
  return segments[segments.length - 1] || fileId;
}

function getQuickStartGroupTitle(state: RuntimeState, kind: QuickStartGroup["kind"]): string {
  if (kind === "shader") return text(state, "quickstart.group.shader");
  if (kind === "hlsl") return text(state, "quickstart.group.hlsl");
  if (kind === "fullscreen") return text(state, "quickstart.group.fullscreen");
  if (kind === "ui") return text(state, "quickstart.group.ui");
  if (kind === "cg") return text(state, "quickstart.group.cg");
  return text(state, "quickstart.group.compute");
}

function renderEditorQuickStart(state: RuntimeState): void {
  const showQuickStart = state.workbenchState.activePageId === "code" && isQuickStartTabId(state.workbenchState.activeTabFileId);
  state.layout.quickStartEl.hidden = !showQuickStart;
  state.layout.editorEl.hidden = showQuickStart;
  if (!showQuickStart) {
    // Re-layout Monaco after returning from empty-state surface.
    window.requestAnimationFrame(() => {
      state.editor.layout();
    });
    return;
  }

  const container = state.layout.quickStartEl;
  container.innerHTML = "";
  const card = document.createElement("div");
  card.className = "shader-viewer-v2-quick-start-card";

  const heading = document.createElement("h2");
  heading.className = "shader-viewer-v2-quick-start-title";
  heading.textContent = text(state, "quickstart.heading");
  card.appendChild(heading);

  const description = document.createElement("p");
  description.className = "shader-viewer-v2-quick-start-description";
  description.textContent = text(state, "quickstart.description");
  card.appendChild(description);

  const groupsWrap = document.createElement("div");
  groupsWrap.className = "shader-viewer-v2-quick-start-groups";

  let renderedButtonCount = 0;
  for (const group of state.quickStartGroups) {
    if (group.fileIds.length === 0) continue;
    const section = document.createElement("section");
    section.className = "shader-viewer-v2-quick-start-group";

    const label = document.createElement("h3");
    label.className = "shader-viewer-v2-quick-start-group-title";
    label.textContent = getQuickStartGroupTitle(state, group.kind);
    section.appendChild(label);

    const row = document.createElement("div");
    row.className = "shader-viewer-v2-quick-start-actions";
    for (const fileId of group.fileIds) {
      if (!state.documentState.filesById.has(fileId)) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "shader-viewer-v2-quick-start-btn";
      button.textContent = toFileLabel(fileId);
      button.title = fileId;
      button.addEventListener("click", () => {
        void openFile(state, fileId);
      });
      row.appendChild(button);
      renderedButtonCount += 1;
    }
    if (row.childElementCount > 0) {
      section.appendChild(row);
      groupsWrap.appendChild(section);
    }
  }

  if (renderedButtonCount === 0) {
    const empty = document.createElement("p");
    empty.className = "shader-viewer-v2-quick-start-empty";
    empty.textContent = text(state, "quickstart.empty");
    card.appendChild(empty);
  } else {
    card.appendChild(groupsWrap);
  }
  container.appendChild(card);
}

function activateQuickStartTab(
  state: RuntimeState,
  options?: { ensureTab?: boolean; focusEditor?: boolean },
): void {
  captureActiveEditorCursor(state);
  if (state.highlightSettingsPopoverOpen) {
    setHighlightSettingsPopoverOpen(state, false);
  }
  if (options?.ensureTab !== false) {
    ensureTabFileOpen(state.workbenchState.openTabFileIds, QUICK_START_TAB_ID);
  }
  state.workbenchState.activeTabFileId = QUICK_START_TAB_ID;
  state.documentState.currentFileId = null;
  state.currentNav = null;
  state.editor.setModel(null);
  clearAllInactiveBranchRangeDecorations(state);
  renderOutlinePanel({
    outline: [],
    listEl: state.layout.outlineListEl,
    emptyText: getViewerV2Text(state.locale, "outline.empty"),
    onSelect: () => {},
  });
  renderTabStrip(state);
  renderFilesList(state, null);
  syncActiveFileQueryParam(state, null);
  if (state.highlightSettingsPopoverOpen) {
    state.highlightContextMacros = [];
    state.highlightContextSourceFileIds = [];
    syncHighlightSettingsUi(state);
  }
  updateNavigationButtons(state);
  if (options?.focusEditor) {
    state.editor.focus();
  }
  persistWorkbenchSessionSnapshot(state);
}

function updateSymbolLoadIndicator(state: RuntimeState): void {
  const indicator = state.layout.symbolLoadIndicatorEl;
  const retryButton = state.layout.symbolRetryButtonEl;
  if (state.projectSymbolsReady) {
    indicator.hidden = true;
    indicator.classList.remove("is-error");
    retryButton.hidden = true;
    retryButton.disabled = false;
    return;
  }
  indicator.hidden = false;
  if (state.projectSymbolsFailed && !state.projectSymbolHydrationInFlight) {
    indicator.classList.add("is-error");
    indicator.textContent = getViewerV2Text(state.locale, "status.symbol.failed.text");
    indicator.title = getViewerV2Text(state.locale, "status.symbol.failed.title");
    retryButton.hidden = false;
    retryButton.disabled = false;
    retryButton.textContent = getViewerV2Text(state.locale, "status.symbol.retry.button.label");
    retryButton.title = getViewerV2Text(state.locale, "status.symbol.retry.button.title");
    return;
  }
  indicator.classList.remove("is-error");
  renderLoadingLabelContent(indicator, getViewerV2Text(state.locale, "layout.symbols.loading"));
  indicator.title = getViewerV2Text(state.locale, "status.symbol.loading.title");
  retryButton.hidden = true;
  retryButton.disabled = state.projectSymbolHydrationInFlight;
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
  await state.lsClient.request("setIncludeGraph", { includeGraph });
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

function registerVirtualWorkspaceFiles(state: RuntimeState): void {
  for (const file of listVirtualWorkspaceFiles(state.virtualWorkspace)) {
    state.documentState.filesById.set(file.fileId, toVirtualFileEntry(file));
  }
}

function isEditWorkspacePageActive(state: RuntimeState): boolean {
  return state.workbenchState.activePageId === "edit";
}

function getWorkbenchSurfaceMode(state: RuntimeState): ViewerV2WorkbenchSurfaceMode {
  return resolveViewerV2WorkbenchPageMode(state.workbenchState.activePageId).surfaceMode;
}

function isIndexPageActive(state: RuntimeState): boolean {
  return getWorkbenchSurfaceMode(state) === "index";
}

function isGraphPageActive(state: RuntimeState): boolean {
  return getWorkbenchSurfaceMode(state) === "graph";
}

function isDocsPageActive(state: RuntimeState): boolean {
  return getWorkbenchSurfaceMode(state) === "docs";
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
  state.layout.filesTitleEl.textContent = isEditPage
    ? getViewerV2Text(state.locale, "files.mode.explorer.title")
    : (isDocsPage ? getViewerV2Text(state.locale, "files.mode.sitemap.title") : getViewerV2Text(state.locale, "layout.files.title"));
  state.layout.filesSubtitleEl.textContent = isEditPage
    ? state.virtualWorkspace.rootPath
    : (isDocsPage ? getViewerV2Text(state.locale, "files.mode.help.subtitle") : getViewerV2Text(state.locale, "layout.files.subtitle.generated"));
  state.layout.filesActionsEl.hidden = !isEditPage;
  state.layout.filesSearchInputEl.placeholder = isEditPage
    ? getViewerV2Text(state.locale, "files.mode.workspace.search")
    : (isDocsPage
      ? getViewerV2Text(state.locale, "files.mode.docs.search")
      : getViewerV2Text(state.locale, "layout.files.search.generated"));
  state.layout.filesEmptyEl.textContent = isEditPage
    ? getViewerV2Text(state.locale, "files.mode.workspace.empty")
    : (isDocsPage
      ? getViewerV2Text(state.locale, "files.mode.docs.empty")
      : getViewerV2Text(state.locale, "layout.files.empty.generated"));
  state.layout.exportButtonEl.textContent = isEditPage
    ? getViewerV2Text(state.locale, "files.mode.workspace.export")
    : (isDocsPage ? getViewerV2Text(state.locale, "files.mode.docs.export") : getViewerV2Text(state.locale, "layout.toolbar.export"));
  state.layout.exportButtonEl.title = isEditPage
    ? getViewerV2Text(state.locale, "files.mode.workspace.exportTitle")
    : (isDocsPage ? getViewerV2Text(state.locale, "files.mode.docs.exportTitle") : getViewerV2Text(state.locale, "files.mode.file.exportTitle"));
  state.layout.shareButtonEl.textContent = getViewerV2Text(state.locale, "layout.toolbar.share");
  state.layout.shareButtonEl.title = isEditPage
    ? getViewerV2Text(state.locale, "files.mode.workspace.shareTitle")
    : (isDocsPage ? getViewerV2Text(state.locale, "files.mode.docs.shareTitle") : getViewerV2Text(state.locale, "files.mode.code.shareTitle"));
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
  badge.textContent = getViewerV2Text(state.locale, "workspace.selection.count", { count: summary.total });
  const detailParts: string[] = [];
  if (summary.fileCount > 0) {
    detailParts.push(
      getViewerV2Text(
        state.locale,
        summary.fileCount === 1 ? "workspace.selection.detail.file.one" : "workspace.selection.detail.file.other",
        { count: summary.fileCount },
      ),
    );
  }
  if (summary.folderCount > 0) {
    detailParts.push(
      getViewerV2Text(
        state.locale,
        summary.folderCount === 1 ? "workspace.selection.detail.folder.one" : "workspace.selection.detail.folder.other",
        { count: summary.folderCount },
      ),
    );
  }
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
  return getWorkspaceContextActionsCore(state.virtualWorkspace.rootPath, target, !!state.workspaceClipboard, state.locale);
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
    setStatus(state, text(state, "status.localize.alreadyOpened"));
    return;
  }
  const entry = state.documentState.filesById.get(fileId);
  if (!entry) {
    setStatus(state, text(state, "status.localize.failedNotFound"));
    return;
  }
  const payload = await loadFilePayload(state, fileId);
  const localizedPath = toLocalizedWorkspacePath(fileId);
  const existing = getVirtualFileByPath(state.virtualWorkspace, localizedPath);
  if (existing) {
    const canStay = activateWorkspacePageForEditing(state, existing.fileId);
    if (!canStay) return;
    await openFile(state, existing.fileId);
    setStatus(state, text(state, "status.localize.alreadyExists", { path: existing.path }));
    return;
  }

  const parentPath = getVirtualFileParentPath(localizedPath);
  const filename = localizedPath.split("/").pop() || "localized.hlsl";
  const ensured = ensureVirtualFolderPath(state, parentPath);
  if (!ensured) {
    setStatus(state, text(state, "status.localize.failedEnsureFolder"));
    return;
  }
  const created = createVirtualFile(state.virtualWorkspace, parentPath, filename, String(payload.source || ""));
  if (!created.ok) {
    setStatus(state, text(state, "status.localize.failedReason", { reason: created.reason }));
    return;
  }
  await finalizeWorkspaceMutation(state, {
    syncOptions: { preferredOpenFileId: created.file.fileId },
    statusText: text(state, "status.localize.completed", { path: created.file.path }),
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
      setStatus(state, text(state, "status.copyRelativePath.failed", { path: includePath }));
      return;
    }
    setStatus(state, text(state, "status.copyRelativePath.copied", { path: includePath }));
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
    actions: getViewerContextActions(state.locale, canLocalize),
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
  if (state.tabCursorByFileId.size > 0) {
    const next = new Map<string, ViewerV2TabCursor>();
    for (const [fileId, cursor] of state.tabCursorByFileId.entries()) {
      next.set(remapMap.get(fileId) || fileId, cursor);
    }
    state.tabCursorByFileId = next;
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
  state.semanticTokenCacheByFileId.delete(fileId);
  state.tabCursorByFileId.delete(fileId);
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
    .filter((fileId) => isQuickStartTabId(fileId) || state.documentState.filesById.has(fileId));
  if (
    state.workbenchState.activeTabFileId
    && !isQuickStartTabId(state.workbenchState.activeTabFileId)
    && !state.documentState.filesById.has(state.workbenchState.activeTabFileId)
  ) {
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
    const editorModel = state.editor.getModel();
    const currentModelFileId = editorModel ? state.modelFileIdByUri.get(String(editorModel.uri || "")) || null : null;
    if (currentModelFileId !== current) {
      await openFile(state, current, state.currentNav?.line, state.currentNav?.col);
      return;
    }
    syncActiveFileQueryParam(state, current);
    persistWorkbenchSessionSnapshot(state);
    return;
  }
  const fallback = state.workbenchState.activeTabFileId
    || state.workbenchState.openTabFileIds[0]
    || state.manifest.initialFileId
    || state.manifest.files[0]?.fileId
    || null;
  if (isQuickStartTabId(fallback)) {
    activateQuickStartTab(state, { ensureTab: false });
    return;
  }
  if (fallback && state.documentState.filesById.has(fallback)) {
    await openFile(state, fallback);
    return;
  }
  persistWorkbenchSessionSnapshot(state);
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

function promptWorkspaceFileNameWithExtension(
  state: RuntimeState,
  defaultFilename = "new-file.hlsl",
): string | null {
  const locale = state.locale;
  return promptWorkspaceFileNameWithExtensionCore({
    defaultFilename,
    supportedExtensions: WORKSPACE_FILE_EXTENSIONS,
    importExtensions: WORKSPACE_IMPORT_EXTENSIONS,
    texts: {
      fileNamePrompt: getViewerV2Text(locale, "prompt.workspace.fileName"),
      extensionSelectPrompt: (optionLines: string) =>
        getViewerV2Text(locale, "prompt.workspace.extension.select", { options: optionLines }),
      invalidExtensionSelection: (max: number) =>
        getViewerV2Text(locale, "prompt.workspace.extension.invalid", { max }),
      importExtensionPrompt: (summary: string, total: number) =>
        getViewerV2Text(locale, "prompt.workspace.importExtensions", { summary, entries: total }),
    },
  });
}

async function createWorkspaceFolderAt(state: RuntimeState, parentPath: string): Promise<void> {
  const parent = parentPath || state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath;
  const input = window.prompt(text(state, "prompt.workspace.folderName"), "new-folder");
  if (input === null) return;
  const created = createVirtualFolder(state.virtualWorkspace, parent, input);
  if (!created.ok) {
    setStatus(state, text(state, "status.workspace.createFolder.failed", { reason: created.reason }));
    return;
  }
  await finalizeWorkspaceMutation(state, {
    refreshFilesListOnly: true,
    statusText: text(state, "status.workspace.createFolder.created", { path: created.folderPath }),
  });
}

async function createWorkspaceFileAt(state: RuntimeState, parentPath: string): Promise<void> {
  const parent = parentPath || state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath;
  const input = promptWorkspaceFileNameWithExtension(state, "new-file.hlsl");
  if (input === null) return;
  const initialSource = buildWorkspaceFileTemplate(input);
  const created = createVirtualFile(state.virtualWorkspace, parent, input, initialSource);
  if (!created.ok) {
    setStatus(state, text(state, "status.workspace.createFile.failed", { reason: created.reason }));
    return;
  }
  await finalizeWorkspaceMutation(state, {
    syncOptions: { preferredOpenFileId: created.file.fileId },
    statusText: text(state, "status.workspace.createFile.created", { path: created.file.path }),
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
      setStatus(state, text(state, "status.workspace.move.failed", { reason: moved.reason }));
      return;
    }
    await finalizeWorkspaceMutation(state, {
      syncOptions: {
        preferredOpenFileId: moved.file.fileId,
        fileRemaps: toSingleFileRemap(moved.previousFileId, moved.previousPath, moved.file),
      },
      statusText: text(state, "status.workspace.movedFile", { path: moved.file.path }),
    });
    return;
  }

  const moved = moveVirtualFolder(state.virtualWorkspace, entry.folderPath, targetFolderPath);
  if (!moved.ok) {
    setStatus(state, text(state, "status.workspace.move.failed", { reason: moved.reason }));
    return;
  }
  await finalizeWorkspaceMutation(state, {
    syncOptions: { fileRemaps: moved.fileRemaps },
    statusText: text(state, "status.workspace.movedFolder", { path: moved.folderPath }),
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
          setStatus(state, text(state, "status.workspace.duplicate.failed", { reason: copied.reason }));
          return;
        }
        await finalizeWorkspaceMutation(state, {
          syncOptions: { preferredOpenFileId: copied.file.fileId },
          statusText: text(state, "status.workspace.duplicatedFile", { path: copied.file.path }),
        });
        return;
      }
      if (isWorkspaceRootFolder(state, target.folderPath)) return;
      const parentPath = getVirtualFolderParentPath(target.folderPath) || state.virtualWorkspace.rootPath;
      const copied = copyVirtualFolder(state.virtualWorkspace, target.folderPath, parentPath);
      if (!copied.ok) {
        setStatus(state, text(state, "status.workspace.duplicate.failed", { reason: copied.reason }));
        return;
      }
      await finalizeWorkspaceMutation(state, {
        syncOptions: { preferredOpenFileId: copied.files[0]?.fileId || null },
        statusText: text(state, "status.workspace.duplicatedFolder", { path: copied.folderPath }),
      });
      return;
    }
    case "copy-relative-path": {
      if (target.kind === "empty") return;
      const absolutePath = target.kind === "file" ? target.filePath : target.folderPath;
      // Workspace copy path keeps the root folder name so pasted include paths stay explicit (`Assets/...`).
      const normalizedPath = String(absolutePath || "").replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
      const relativePath = normalizedPath || state.virtualWorkspace.rootPath;
      hideWorkspaceContextMenu(state);
      const copied = await copyText(relativePath);
      if (!copied) {
        setStatus(state, text(state, "status.workspace.copyPath.failed", { path: relativePath }));
        return;
      }
      setStatus(state, text(state, "status.workspace.copyPath.copied", { path: relativePath }));
      return;
    }
    case "collapse-all":
    case "expand-all": {
      setAllWorkspaceFoldersCollapsed(state, actionId === "collapse-all");
      await finalizeWorkspaceMutation(state, {
        refreshFilesListOnly: true,
        statusText: actionId === "collapse-all"
          ? text(state, "status.workspace.folders.collapsed")
          : text(state, "status.workspace.folders.expanded"),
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
      setStatus(state, actionId === "copy"
        ? text(state, "status.workspace.clipboard.copied", { path: label })
        : text(state, "status.workspace.clipboard.cut", { path: label }));
      return;
    }
    case "rename": {
      if (target.kind === "empty") return;
      if (target.kind === "file") {
        const filename = target.filePath.split("/").pop() || "renamed.hlsl";
        const input = window.prompt(text(state, "prompt.workspace.renameFile"), filename);
        if (input === null) return;
        const renamed = renameVirtualFile(state.virtualWorkspace, target.fileId, input);
        if (!renamed.ok) {
          setStatus(state, text(state, "status.workspace.rename.failed", { reason: renamed.reason }));
          return;
        }
        await finalizeWorkspaceMutation(state, {
          syncOptions: {
            preferredOpenFileId: renamed.file.fileId,
            fileRemaps: toSingleFileRemap(renamed.previousFileId, renamed.previousPath, renamed.file),
          },
          statusText: text(state, "status.workspace.renamedFile", { path: renamed.file.path }),
        });
        return;
      }

      const name = target.folderPath.split("/").pop() || "renamed-folder";
      const input = window.prompt(text(state, "prompt.workspace.renameFolder"), name);
      if (input === null) return;
      const renamed = renameVirtualFolder(state.virtualWorkspace, target.folderPath, input);
      if (!renamed.ok) {
        setStatus(state, text(state, "status.workspace.rename.failed", { reason: renamed.reason }));
        return;
      }
      await finalizeWorkspaceMutation(state, {
        syncOptions: { fileRemaps: renamed.fileRemaps },
        statusText: text(state, "status.workspace.renamedFolder", { path: renamed.folderPath }),
      });
      return;
    }
    case "delete": {
      if (target.kind === "empty") return;
      const label = target.kind === "file" ? target.filePath : target.folderPath;
      const yes = window.confirm(text(state, "prompt.workspace.deleteConfirm", { label }));
      if (!yes) return;

      if (target.kind === "file") {
        const removed = deleteVirtualFile(state.virtualWorkspace, target.fileId);
        if (!removed.ok) {
          setStatus(state, text(state, "status.workspace.delete.failed", { reason: removed.reason }));
          return;
        }
        await finalizeWorkspaceMutation(state, {
          syncOptions: { removedFileIds: [removed.fileId] },
          statusText: text(state, "status.workspace.deletedFile", { path: label }),
        });
        return;
      }

      const removed = deleteVirtualFolder(state.virtualWorkspace, target.folderPath);
      if (!removed.ok) {
        setStatus(state, text(state, "status.workspace.delete.failed", { reason: removed.reason }));
        return;
      }
      await finalizeWorkspaceMutation(state, {
        syncOptions: { removedFileIds: removed.removedFileIds },
        statusText: text(state, "status.workspace.deletedFolder", { path: label }),
      });
      return;
    }
    case "paste": {
      const clipboard = state.workspaceClipboard;
      if (!clipboard) return;
      if (clipboard.kind === "file") {
        const source = resolveWorkspaceClipboardFileSource(state);
        if (!source) {
          setStatus(state, text(state, "status.workspace.paste.failedSourceMissing"));
          return;
        }

        if (clipboard.mode === "copy") {
          const copied = copyVirtualFile(state.virtualWorkspace, source.fileId, targetFolder);
          if (!copied.ok) {
            setStatus(state, text(state, "status.workspace.paste.failedReason", { reason: copied.reason }));
            return;
          }
          await finalizeWorkspaceMutation(state, {
            syncOptions: { preferredOpenFileId: copied.file.fileId },
            statusText: text(state, "status.workspace.pastedFile", { path: copied.file.path }),
          });
          return;
        }

        const moved = moveVirtualFile(state.virtualWorkspace, source.fileId, targetFolder);
        if (!moved.ok) {
          setStatus(state, text(state, "status.workspace.paste.failedReason", { reason: moved.reason }));
          return;
        }
        state.workspaceClipboard = null;
        await finalizeWorkspaceMutation(state, {
          syncOptions: {
            preferredOpenFileId: moved.file.fileId,
            fileRemaps: toSingleFileRemap(moved.previousFileId, moved.previousPath, moved.file),
          },
          statusText: text(state, "status.workspace.movedFile", { path: moved.file.path }),
        });
        return;
      }

      const sourceFolder = clipboard.path;
      if (clipboard.mode === "copy") {
        const copied = copyVirtualFolder(state.virtualWorkspace, sourceFolder, targetFolder);
        if (!copied.ok) {
          setStatus(state, text(state, "status.workspace.paste.failedReason", { reason: copied.reason }));
          return;
        }
        await finalizeWorkspaceMutation(state, {
          syncOptions: { preferredOpenFileId: copied.files[0]?.fileId || null },
          statusText: text(state, "status.workspace.pastedFolder", { path: copied.folderPath }),
        });
        return;
      }

      const moved = moveVirtualFolder(state.virtualWorkspace, sourceFolder, targetFolder);
      if (!moved.ok) {
        setStatus(state, text(state, "status.workspace.paste.failedReason", { reason: moved.reason }));
        return;
      }
      state.workspaceClipboard = null;
      await finalizeWorkspaceMutation(state, {
        syncOptions: { fileRemaps: moved.fileRemaps },
        statusText: text(state, "status.workspace.movedFolder", { path: moved.folderPath }),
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
    setStatus(state, text(state, "status.workspace.export.skipped"));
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
  setStatus(state, text(state, "status.workspace.export.done", { count: files.length }));
}

function promptWorkspaceImportExtensions(
  state: RuntimeState,
  candidates: WorkspaceZipCandidate[],
): Set<string> | null {
  return promptWorkspaceImportExtensionsCore(candidates, undefined, {
    fileNamePrompt: getViewerV2Text(state.locale, "prompt.workspace.fileName"),
    extensionSelectPrompt: (optionLines: string) =>
      getViewerV2Text(state.locale, "prompt.workspace.extension.select", { options: optionLines }),
    invalidExtensionSelection: (max: number) =>
      getViewerV2Text(state.locale, "prompt.workspace.extension.invalid", { max }),
    importExtensionPrompt: (summary: string, total: number) =>
      getViewerV2Text(state.locale, "prompt.workspace.importExtensions", { summary, entries: total }),
  });
}

async function importWorkspaceZip(state: RuntimeState, file: File): Promise<void> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const readArchive = tryReadWorkspaceZipArchive(bytes);
  if (!readArchive.ok || !readArchive.archive) {
    setStatus(state, text(state, "status.workspace.import.failed", {
      message: readArchive.error || text(state, "status.workspace.import.invalidArchive"),
    }));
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
    setStatus(state, text(state, "status.workspace.import.skippedNoReadable"));
    return;
  }

  const selectedExtensions = promptWorkspaceImportExtensions(state, candidates);
  if (!selectedExtensions || selectedExtensions.size === 0) {
    setStatus(state, text(state, "status.workspace.import.canceled"));
    return;
  }

  const selected = candidates.filter((candidate) => selectedExtensions.has(candidate.extension));
  if (selected.length === 0) {
    setStatus(state, text(state, "status.workspace.import.skippedNoMatched"));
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
    setStatus(state, text(state, "status.workspace.import.failedNoCreated"));
    return;
  }

  persistVirtualWorkspaceState(state.virtualWorkspace);
  await syncIncludeGraphToWorker(state);
  renderFilesList(state, importedIds[0] || state.documentState.currentFileId);
  await openFile(state, importedIds[0]);
  setStatus(state, text(state, "status.workspace.import.done", {
    count: importedIds.length,
    name: file.name,
  }));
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

  if (isIndexPageActive(state) || isGraphPageActive(state)) {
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
    setStatus(state, text(state, "status.share.copy.failed", { url: share.url }));
    return;
  }
  if (share.workspaceMeta) {
    setStatus(state, text(state, "status.share.copied.workspace", {
      fileCount: share.workspaceMeta.fileCount,
      compressedBytes: share.workspaceMeta.compressedBytes,
    }));
    return;
  }
  if (isDocsPageActive(state)) {
    setStatus(state, text(state, "status.share.copied.document"));
    return;
  }
  if (isIndexPageActive(state) || isGraphPageActive(state)) {
    setStatus(state, text(state, "status.share.copied.code"));
    return;
  }
  setStatus(state, text(state, "status.share.copied.code"));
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
    state.layout.docsContentEl.innerHTML = `<p>${text(state, "docs.empty.notFound")}</p>`;
    resetDocsTocState(state);
    hideDocsToc(state);
    return;
  }
  state.activeHelpDocId = active.docId;
  const html = String(active.html || "").trim();
  if (html) {
    state.layout.docsContentEl.innerHTML = html;
  } else {
    state.layout.docsContentEl.innerHTML = "";
    const fallback = document.createElement("pre");
    fallback.textContent = active.markdown;
    state.layout.docsContentEl.append(fallback);
  }
  renderDocsToc(state);
  if (isDocsPageActive(state)) {
    const url = new URL(window.location.href);
    url.searchParams.set("doc", active.docId);
    window.history.replaceState(window.history.state, "", url.toString());
  }
}

function renderFilesList(state: RuntimeState, activeFileId: string | null): void {
  const resolvedActiveFileId = isGraphPageActive(state)
    ? (state.graphSelectedFileId || activeFileId)
    : activeFileId;
  if (isDocsPageActive(state)) {
    state.layout.filesListEl.classList.remove("shader-viewer-v2-list--workspace-tree");
    state.layout.filesListEl.classList.add("shader-viewer-v2-list--docs-sitemap");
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
    state.layout.filesListEl.classList.remove("shader-viewer-v2-list--docs-sitemap");
    normalizeRuntimeWorkspaceSelection(state);
    renderVirtualWorkspacePanel({
      folders: listVirtualWorkspaceFolders(state.virtualWorkspace),
      files: listVirtualWorkspaceFiles(state.virtualWorkspace),
      query: state.uiState.filesQuery,
      activeFileId: resolvedActiveFileId,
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

  state.layout.filesListEl.classList.remove("shader-viewer-v2-list--docs-sitemap");
  state.layout.filesListEl.classList.remove("shader-viewer-v2-list--workspace-tree");
  state.layout.filesListEl.oncontextmenu = null;
  updateWorkspaceSelectionBadge(state);
  renderFilesPanel({
    files: state.manifest.files,
    query: state.uiState.filesQuery,
    activeFileId: resolvedActiveFileId,
    listEl: state.layout.filesListEl,
    emptyEl: state.layout.filesEmptyEl,
    quickStart: {
      title: text(state, "quickstart.files.title"),
      label: text(state, "quickstart.tab.label"),
      active: isQuickStartTabId(state.workbenchState.activeTabFileId),
      onSelect: () => {
        activateQuickStartTab(state, { ensureTab: true, focusEditor: true });
      },
    },
    onSelect: (fileId) => {
      if (isGraphPageActive(state)) {
        selectGraphRootFromFilesPanel(state, fileId);
        return;
      }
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
  persistWorkbenchSessionSnapshot(state);
}

function reorderOpenTabsToEnd(state: RuntimeState, draggedFileId: string): void {
  const changed = moveTabFileToEnd(state.workbenchState.openTabFileIds, draggedFileId);
  if (!changed) return;
  renderTabStrip(state);
  persistWorkbenchSessionSnapshot(state);
}

function renderTabStrip(state: RuntimeState): void {
  const quickStartLabel = text(state, "quickstart.tab.label");
  renderTopTabs({
    tabFileIds: state.workbenchState.openTabFileIds,
    activeFileId: state.workbenchState.activeTabFileId,
    filesById: state.documentState.filesById,
    containerEl: state.layout.tabStripEl,
    tabLabelById: {
      [QUICK_START_TAB_ID]: quickStartLabel,
    },
    isTabClosable: (fileId, tabCount) => !isQuickStartTabId(fileId) || tabCount > 1,
    onSelect: (fileId) => {
      if (isQuickStartTabId(fileId)) {
        activateQuickStartTab(state, { ensureTab: false, focusEditor: true });
        return;
      }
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
    labels: {
      emptyText: getViewerV2Text(state.locale, "tabs.empty"),
      closeTabTitle: getViewerV2Text(state.locale, "tabs.close.title"),
      closeTabAria: (tabLabel: string) => getViewerV2Text(state.locale, "tabs.close.aria", { label: tabLabel }),
    },
    onContextMenu: (fileId, point) => {
      showViewerFileContextMenu(state, fileId, point);
    },
  });
  renderEditorQuickStart(state);
}

function ensureWorkspaceDefaultEditMode(state: RuntimeState): void {
  if (!isEditWorkspacePageActive(state)) return;
  if (state.workspaceEditModeInitialized) return;
  // Workspaces should start in edit mode on first entry.
  state.uiState.isEditable = true;
  state.workspaceEditModeInitialized = true;
}

function ensureGraphRootDataset(state: RuntimeState): void {
  state.layout.graphRootEl.dataset.viewerVersion = state.manifest.versionDir;
  const fileId = state.graphSelectedFileId
    || state.documentState.currentFileId
    || state.root.dataset.fileId
    || state.manifest.initialFileId
    || state.manifest.files[0]?.fileId
    || "";
  if (fileId) {
    state.layout.graphRootEl.dataset.fileId = fileId;
  } else {
    delete state.layout.graphRootEl.dataset.fileId;
  }
}

function selectGraphRootFromFilesPanel(state: RuntimeState, fileId: string): void {
  if (!fileId || !state.documentState.filesById.has(fileId)) return;
  state.graphSelectedFileId = fileId;
  ensureGraphRootDataset(state);
  renderFilesList(state, fileId);
  dispatchShaderRefGraphSetRoot(state.layout.graphRootEl, {
    fileId,
    resetViewport: true,
    syncUrl: true,
    interactionBoost: true,
    historyMode: "push",
  });
}

async function ensureGraphPageMounted(state: RuntimeState): Promise<void> {
  ensureGraphRootDataset(state);
  if (state.graphBootstrapped) return;
  if (state.graphBootstrapPromise) {
    await state.graphBootstrapPromise;
    return;
  }
  state.graphBootstrapPromise = import("../reference-graph/reference-graph")
    .then(({ mountShaderReferenceGraphs }) => {
      mountShaderReferenceGraphs([state.layout.graphRootEl]);
      state.graphBootstrapped = true;
    })
    .finally(() => {
      state.graphBootstrapPromise = null;
    });
  await state.graphBootstrapPromise;
}

function applyWorkbenchPageState(state: RuntimeState): void {
  // Shader Viewer/Workspaces use Monaco page. Index/Graph/Documents are non-editor pages.
  hideWorkspaceContextMenu(state);
  const pageMode = resolveViewerV2WorkbenchPageMode(state.workbenchState.activePageId);
  const isIndexPage = pageMode.isIndexSurface;
  const isGraphPage = pageMode.isGraphSurface;
  const isDocsPage = pageMode.isDocsSurface;
  const isCodePage = pageMode.isCodeSurface;
  // Keep page-mode state in one place so CSS row ownership is deterministic across hidden tabs/pages.
  state.layout.mainEl.dataset.svv2PageMode = pageMode.surfaceMode;
  state.layout.shellEl.dataset.svv2PageMode = pageMode.surfaceMode;
  if (isGraphPage && !state.graphSelectedFileId) {
    ensureGraphRootDataset(state);
    state.graphSelectedFileId = String(state.layout.graphRootEl.dataset.fileId || "").trim() || null;
  }
  state.layout.shellEl.classList.remove("is-graph-focus");
  state.layout.shellEl.classList.toggle("is-graph-layout", isGraphPage);
  state.layout.codePageEl.classList.toggle("is-active", isCodePage);
  state.layout.codePageEl.hidden = !isCodePage;
  state.layout.indexPageEl.classList.toggle("is-active", isIndexPage);
  state.layout.indexPageEl.hidden = !isIndexPage;
  state.layout.graphPageEl.classList.toggle("is-active", isGraphPage);
  state.layout.graphPageEl.hidden = !isGraphPage;
  state.layout.docsPageEl.classList.toggle("is-active", isDocsPage);
  state.layout.docsPageEl.hidden = !isDocsPage;
  if (!isDocsPage) {
    hideDocsToc(state);
  }
  state.layout.tabStripEl.hidden = !isCodePage;
  state.layout.symbolsPageEl.classList.remove("is-active");
  state.layout.shortcutsPageEl.classList.remove("is-active");
  state.layout.symbolsPageEl.hidden = true;
  state.layout.shortcutsPageEl.hidden = true;
  ensureWorkspaceDefaultEditMode(state);
  applyFilesPanelModeState(state);
  applyEditorModeState(state, false);
  if (isDocsPage) {
    renderActiveHelpDoc(state);
  } else if (isIndexPage) {
    renderIndexPage(state);
  } else if (isGraphPage) {
    void ensureGraphPageMounted(state).catch((error) => {
      console.error("[shader-viewer-v2] graph bootstrap failed", error);
      setStatus(state, String(error instanceof Error ? error.message : error));
    });
  } else {
    ensureGraphRootDataset(state);
    applyAllKnownDiagnostics(state);
  }
  renderFilesList(state, state.documentState.currentFileId);
  renderEditorQuickStart(state);
  // Page visibility changes impact Monaco viewport size.
  window.requestAnimationFrame(() => {
    if (isCodePage) {
      state.editor.layout();
    }
  });
}

function renderFeatureNavigation(state: RuntimeState): void {
  renderFeatureNav({
    pages: getViewerV2WorkbenchPages(state.locale),
    activePageId: state.workbenchState.activePageId,
    pageRoutes: state.workbenchPageRoutes,
    containerEl: state.layout.featureNavEl,
  });
}

function buildLanguageSwitchUrl(state: RuntimeState, targetLocale: ViewerV2Locale): string {
  const targetPath = state.localeRoutes[targetLocale][state.workbenchState.activePageId];
  const currentUrl = new URL(window.location.href);
  const nextParams = new URLSearchParams();
  currentUrl.searchParams.forEach((value, key) => {
    if (key === SHARE_PAGE_QUERY_PARAM) return;
    nextParams.append(key, value);
  });
  const query = nextParams.toString();
  const hash = currentUrl.hash || "";
  return `${targetPath}${query ? `?${query}` : ""}${hash}`;
}

const NATIVE_LOCALE_LABEL: Record<ViewerV2Locale, string> = {
  ko: "한국어",
  en: "English",
  zh: "简体中文",
  ja: "日本語",
};

function syncLanguageSelector(state: RuntimeState): void {
  const selectEl = state.layout.languageSelectEl;
  selectEl.innerHTML = "";
  const localeOrder: ViewerV2Locale[] = ["ko", "en", "zh", "ja"];
  const availableLocales = (Object.keys(state.localeRoutes) as ViewerV2Locale[])
    .sort((a, b) => localeOrder.indexOf(a) - localeOrder.indexOf(b));
  for (const locale of availableLocales) {
    const optionEl = document.createElement("option");
    optionEl.value = locale;
    optionEl.textContent = NATIVE_LOCALE_LABEL[locale];
    if (locale === state.locale) {
      optionEl.selected = true;
    }
    selectEl.appendChild(optionEl);
  }
  selectEl.value = state.locale;
  const labelTextEl = state.layout.languageLabelEl.querySelector<HTMLElement>(".shader-viewer-v2-language-label-text");
  if (labelTextEl) {
    labelTextEl.textContent = getViewerV2Text(state.locale, "language.label");
  }
}

function updateSymbolsPageState(state: RuntimeState): void {
  updateSymbolLoadIndicator(state);
  if (state.projectSymbolsReady) {
    state.layout.symbolsSummaryEl.textContent = text(state, "layout.symbols.summary.ready", {
      symbolCount: state.projectSymbolCount,
      referenceCount: state.projectReferenceCount,
    });
    state.layout.symbolsDetailEl.textContent = text(state, "layout.symbols.detail.ready", {
      chunkCount: state.projectChunkCount,
    });
    return;
  }
  if (state.projectSymbolsFailed) {
    state.layout.symbolsSummaryEl.textContent =
      getViewerV2Text(state.locale, "status.symbol.failed.text");
    state.layout.symbolsDetailEl.textContent = getViewerV2Text(state.locale, "status.symbol.failed.title");
    return;
  }
  state.layout.symbolsSummaryEl.textContent = getViewerV2Text(state.locale, "layout.symbols.summary.loading");
  state.layout.symbolsDetailEl.textContent = getViewerV2Text(state.locale, "layout.symbols.detail.loading");
}

function syncIndexKindFilterOptions(state: RuntimeState): void {
  const select = state.layout.indexKindSelectEl;
  const previous = String(state.indexKindFilter || "all").trim().toLowerCase() || "all";
  const options = state.indexKindOptions.length > 0 ? state.indexKindOptions : ["all"];
  const renderKey = `${state.locale}\u0000${options.join("\u0001")}`;
  if (state.indexKindOptionsRenderKey !== renderKey || select.options.length !== options.length) {
    select.innerHTML = "";
    for (const optionValue of options) {
      const option = document.createElement("option");
      option.value = optionValue;
      option.textContent = optionValue === "all"
        ? text(state, "index.kind.all")
        : optionValue;
      select.appendChild(option);
    }
    state.indexKindOptionsRenderKey = renderKey;
  }
  state.indexKindFilter = options.includes(previous) ? previous : "all";
  select.value = state.indexKindFilter;
}

async function openIndexEntryInViewer(state: RuntimeState, entry: ViewerV2IndexSymbolEntry): Promise<void> {
  if (!state.documentState.filesById.has(entry.fileId)) return;
  state.workbenchState.activePageId = "code";
  applyWorkbenchPageState(state);
  renderFeatureNavigation(state);
  syncActivePageRoutePath(state);
  await navigateToEntry(state, {
    fileId: entry.fileId,
    line: entry.line,
    col: entry.col,
  }, {
    trackHistory: true,
    clearForward: true,
  });
}

function renderIndexPage(state: RuntimeState): void {
  state.layout.indexTitleEl.textContent = text(state, "index.title");
  state.layout.indexDescriptionEl.textContent = text(state, "index.description");
  syncIndexKindFilterOptions(state);

  const isLoading = !state.projectSymbolsReady && !state.projectSymbolsFailed && state.projectIndexEntries.length === 0;
  const isFailed = state.projectSymbolsFailed && state.projectIndexEntries.length === 0;

  if (isLoading) {
    state.layout.indexListEl.innerHTML = "";
    state.layout.indexSummaryEl.textContent = text(state, "index.summary.loading");
    state.layout.indexEmptyEl.textContent = text(state, "index.empty.loading");
    state.layout.indexEmptyEl.hidden = false;
    return;
  }

  if (isFailed) {
    state.layout.indexListEl.innerHTML = "";
    state.layout.indexSummaryEl.textContent = text(state, "index.summary.failed");
    state.layout.indexEmptyEl.textContent = text(state, "index.empty.failed");
    state.layout.indexEmptyEl.hidden = false;
    return;
  }

  const queryResult = querySymbolIndex(
    state.indexQueryCache,
    state.projectIndexEntries,
    state.indexQuery,
    state.indexKindFilter,
  );
  const result = renderSymbolIndexEntries({
    entries: queryResult.entries,
    maxItems: INDEX_PAGE_MAX_VISIBLE_RESULTS,
    listEl: state.layout.indexListEl,
    emptyEl: state.layout.indexEmptyEl,
    onNavigate: (entry) => {
      void openIndexEntryInViewer(state, entry);
    },
    getPositionLabel: (entry) => text(state, "index.item.position", {
      fileId: entry.fileId,
      line: entry.line,
      col: entry.col,
    }),
    goToLabel: text(state, "index.item.goTo"),
  });

  if (result.visible === 0) {
    state.layout.indexEmptyEl.textContent = text(state, "index.empty.filtered");
    state.layout.indexEmptyEl.hidden = false;
  }

  const kindLabel = state.indexKindFilter === "all"
    ? text(state, "index.kindLabel.all")
    : state.indexKindFilter;
  if (result.truncated) {
    state.layout.indexSummaryEl.textContent = text(state, "index.summary.truncated", {
      visible: result.visible,
      matched: queryResult.matched,
      total: queryResult.total,
    });
  } else {
    state.layout.indexSummaryEl.textContent = text(state, "index.summary.ready", {
      visible: result.visible,
      total: queryResult.total,
      kind: kindLabel,
    });
  }
}

function focusFilesSearch(state: RuntimeState): void {
  if (state.uiState.filesCollapsed) {
    state.uiState.filesCollapsed = false;
    applyPanelCollapseState(state);
  }
  state.layout.filesSearchInputEl.focus();
  state.layout.filesSearchInputEl.select();
}

function triggerFileDownload(fileName: string, content: string, mimeType = "text/plain;charset=utf-8"): void {
  const blob = new Blob([content], { type: mimeType });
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
    setStatus(state, text(state, "status.export.file.failedNotFound", { fileId }));
    return;
  }
  const model = state.modelByFileId.get(fileId);
  const content = model
    ? String(model.getValue() || "")
    : String((await loadFilePayload(state, fileId)).source || "");
  const sourcePath = isVirtualFileId(fileId) ? (getVirtualFilePathFromId(fileId) || fileId) : fileId;
  const fileName = sourcePath.split("/").at(-1) || "shader.hlsl";
  triggerFileDownload(fileName, content);
  setStatus(state, text(state, "status.export.file.done", { fileName }));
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
    setStatus(state, text(state, "status.export.doc.skipped"));
    return;
  }
  const fileName = `${active.docId || "document"}.md`;
  triggerFileDownload(fileName, String(active.markdown || ""));
  setStatus(state, text(state, "status.export.doc.done", { fileName }));
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function normalizeEditorZoomPercent(raw: unknown): number {
  if (raw === null || raw === undefined) return DEFAULT_EDITOR_ZOOM_PERCENT;
  if (typeof raw === "string" && raw.trim().length === 0) return DEFAULT_EDITOR_ZOOM_PERCENT;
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

function resolvePreciseBranchTrackingEnabled(root: HTMLElement): boolean {
  const datasetValue = root.dataset.preciseBranchTracking;
  if (typeof datasetValue === "string" && datasetValue.trim() !== "") {
    return parseCollapsedDataset(datasetValue, DEFAULT_PRECISE_BRANCH_TRACKING);
  }
  try {
    return parseCollapsedDataset(
      window.sessionStorage.getItem(PRECISE_HIGHLIGHT_PREPROCESS_SESSION_KEY),
      DEFAULT_PRECISE_BRANCH_TRACKING,
    );
  } catch {
    return DEFAULT_PRECISE_BRANCH_TRACKING;
  }
}

function persistPreciseBranchTrackingEnabled(enabled: boolean): void {
  try {
    window.sessionStorage.setItem(PRECISE_HIGHLIGHT_PREPROCESS_SESSION_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage failures; runtime state still updates for the current session.
  }
}

function resolveInactiveSemanticDimmingEnabled(root: HTMLElement): boolean {
  const datasetValue = root.dataset.semanticInactiveDimming;
  if (typeof datasetValue === "string" && datasetValue.trim() !== "") {
    return parseCollapsedDataset(datasetValue, DEFAULT_INACTIVE_SEMANTIC_DIMMING);
  }
  try {
    return parseCollapsedDataset(
      window.localStorage.getItem(INACTIVE_SEMANTIC_DIM_STORAGE_KEY),
      DEFAULT_INACTIVE_SEMANTIC_DIMMING,
    );
  } catch {
    return DEFAULT_INACTIVE_SEMANTIC_DIMMING;
  }
}

function persistInactiveSemanticDimmingEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(INACTIVE_SEMANTIC_DIM_STORAGE_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage failures; runtime state still updates for the current session.
  }
}

function resolveInactiveBranchRangeDimmingEnabled(root: HTMLElement): boolean {
  const datasetValue = root.dataset.inactiveBranchRangeDimming;
  if (typeof datasetValue === "string" && datasetValue.trim() !== "") {
    return parseCollapsedDataset(datasetValue, DEFAULT_INACTIVE_BRANCH_RANGE_DIMMING);
  }
  try {
    return parseCollapsedDataset(
      window.localStorage.getItem(INACTIVE_BRANCH_RANGE_DIM_STORAGE_KEY),
      DEFAULT_INACTIVE_BRANCH_RANGE_DIMMING,
    );
  } catch {
    return DEFAULT_INACTIVE_BRANCH_RANGE_DIMMING;
  }
}

function persistInactiveBranchRangeDimmingEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(INACTIVE_BRANCH_RANGE_DIM_STORAGE_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage failures; runtime state still updates for the current session.
  }
}

function formatHighlightAnalysisProgressMeta(state: RuntimeState, recursiveVisitCount: number): string {
  return text(state, "loading.popup.highlightAnalysisProgress", {
    count: recursiveVisitCount,
  });
}

function getHighlightAnalysisProgressCount(state: RuntimeState): number {
  return Math.max(0, state.highlightAnalysisPreloadStepCount + state.highlightAnalysisRecursiveVisitCount);
}

function bumpHighlightAnalysisProgressCount(state: RuntimeState, delta = 1): void {
  if (!state.highlightAnalysisBusy) {
    return;
  }
  const normalizedDelta = Math.max(0, Math.floor(Number(delta) || 0));
  if (normalizedDelta <= 0) {
    return;
  }
  state.highlightAnalysisPreloadStepCount += normalizedDelta;
  if (state.highlightAnalysisPopupVisible) {
    syncHighlightAnalysisLoadingPopup(state);
  }
}

function syncHighlightAnalysisLoadingPopup(state: RuntimeState): void {
  upsertLoadingPopup(
    state.layout,
    LOADING_POPUP_OWNER_HIGHLIGHT_ANALYSIS,
    {
      title: text(state, "loading.popup.highlightAnalysisTitle"),
      detail: text(state, "loading.popup.highlightAnalysisDetail"),
      meta: formatHighlightAnalysisProgressMeta(state, getHighlightAnalysisProgressCount(state)),
    },
  );
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, Math.max(0, Math.floor(ms)));
  });
}

type HighlightAnalysisBusyUiOptions = {
  trackProgress?: boolean;
  popupMode?: "auto" | "immediate";
};

async function runWithHighlightAnalysisBusyUi<T>(
  state: RuntimeState,
  task: () => Promise<T>,
  options?: HighlightAnalysisBusyUiOptions,
): Promise<T> {
  const popupDelayMs = 120;
  const minVisibleMs = 180;
  const popupMode = options?.popupMode || "auto";
  const previousStatus = state.layout.toolbarStatusEl.textContent || "";
  const syncingStatus = text(state, "status.highlightSettings.analysisSyncing");
  const progressToken = options?.trackProgress ? createHighlightAnalysisProgressToken() : null;
  const showHighlightAnalysisPopup = () => {
    state.highlightAnalysisPopupTimerId = null;
    state.highlightAnalysisPopupShownAt = performance.now();
    state.highlightAnalysisPopupVisible = true;
    syncHighlightAnalysisLoadingPopup(state);
  };

  state.highlightAnalysisBusy = true;
  state.highlightAnalysisProgressToken = progressToken;
  state.highlightAnalysisPreloadStepCount = 0;
  state.highlightAnalysisRecursiveVisitCount = 0;
  state.highlightAnalysisPopupVisible = false;
  setStatus(state, syncingStatus);
  syncHighlightSettingsUi(state);

  if (popupMode === "immediate") {
    showHighlightAnalysisPopup();
  } else {
    state.highlightAnalysisPopupTimerId = window.setTimeout(() => {
      showHighlightAnalysisPopup();
    }, popupDelayMs);
  }

  try {
    return await task();
  } finally {
    if (state.highlightAnalysisPopupTimerId !== null) {
      window.clearTimeout(state.highlightAnalysisPopupTimerId);
      state.highlightAnalysisPopupTimerId = null;
    }
    if (state.highlightAnalysisPopupVisible) {
      const visibleForMs = performance.now() - state.highlightAnalysisPopupShownAt;
      if (visibleForMs < minVisibleMs) {
        await delay(minVisibleMs - visibleForMs);
      }
      removeLoadingPopupUi(state.layout, LOADING_POPUP_OWNER_HIGHLIGHT_ANALYSIS);
      state.highlightAnalysisPopupVisible = false;
      state.highlightAnalysisPopupShownAt = 0;
    }
    if (state.layout.toolbarStatusEl.textContent === syncingStatus) {
      setStatus(state, previousStatus);
    }
    state.highlightAnalysisProgressToken = null;
    state.highlightAnalysisPreloadStepCount = 0;
    state.highlightAnalysisRecursiveVisitCount = 0;
    state.highlightAnalysisBusy = false;
    syncHighlightSettingsUi(state);
  }
}

const HIGHLIGHT_PRESET_LABEL_KEY_BY_ID: Record<HighlightMacroPresetId, Parameters<typeof getViewerV2Text>[1]> = {
  "default-engine": "layout.highlightSettings.presets.default-engine.label",
  "baseline-none": "layout.highlightSettings.presets.baseline-none.label",
  "lit-default": "layout.highlightSettings.presets.lit-default.label",
  "complexlit-default": "layout.highlightSettings.presets.complexlit-default.label",
  "terrain-lit-default": "layout.highlightSettings.presets.terrain-lit-default.label",
  "lit-lightmapped": "layout.highlightSettings.presets.lit-lightmapped.label",
  "lit-forwardplus": "layout.highlightSettings.presets.lit-forwardplus.label",
  "lit-deferred-decals": "layout.highlightSettings.presets.lit-deferred-decals.label",
  "lit-reflection-probes": "layout.highlightSettings.presets.lit-reflection-probes.label",
  "lit-dots-instanced": "layout.highlightSettings.presets.lit-dots-instanced.label",
  "lit-motion-vectors": "layout.highlightSettings.presets.lit-motion-vectors.label",
  "lit-probe-volumes-l1": "layout.highlightSettings.presets.lit-probe-volumes-l1.label",
  "lit-probe-volumes-l2": "layout.highlightSettings.presets.lit-probe-volumes-l2.label",
  custom: "layout.highlightSettings.presets.custom.label",
};

const HIGHLIGHT_SECTION_TITLE_KEY_BY_ID: Record<
  typeof HIGHLIGHT_MACRO_SECTION_ORDER[number],
  Parameters<typeof getViewerV2Text>[1]
> = {
  "current-context": "layout.highlightSettings.sections.currentContext.title",
  "urp-lighting": "layout.highlightSettings.sections.urpLighting.title",
  "gi-probe": "layout.highlightSettings.sections.giProbe.title",
  "material-surface": "layout.highlightSettings.sections.materialSurface.title",
  "engine-platform": "layout.highlightSettings.sections.enginePlatform.title",
  "saved-custom": "layout.highlightSettings.sections.savedCustom.title",
};

const HIGHLIGHT_SECTION_DESCRIPTION_KEY_BY_ID: Record<
  typeof HIGHLIGHT_MACRO_SECTION_ORDER[number],
  Parameters<typeof getViewerV2Text>[1]
> = {
  "current-context": "layout.highlightSettings.sections.currentContext.description",
  "urp-lighting": "layout.highlightSettings.sections.urpLighting.description",
  "gi-probe": "layout.highlightSettings.sections.giProbe.description",
  "material-surface": "layout.highlightSettings.sections.materialSurface.description",
  "engine-platform": "layout.highlightSettings.sections.enginePlatform.description",
  "saved-custom": "layout.highlightSettings.sections.savedCustom.description",
};

const HIGHLIGHT_SECTION_EMPTY_KEY_BY_ID: Record<
  "current-context" | "saved-custom",
  Parameters<typeof getViewerV2Text>[1]
> = {
  "current-context": "layout.highlightSettings.sections.currentContext.empty",
  "saved-custom": "layout.highlightSettings.sections.savedCustom.empty",
};

const HIGHLIGHT_MACRO_ROW_DESCRIPTION_KEY_BY_SECTION_ID: Record<
  typeof HIGHLIGHT_MACRO_SECTION_ORDER[number],
  Parameters<typeof getViewerV2Text>[1]
> = {
  "current-context": "layout.highlightSettings.macroDescription.currentContext",
  "urp-lighting": "layout.highlightSettings.macroDescription.urpLighting",
  "gi-probe": "layout.highlightSettings.macroDescription.giProbe",
  "material-surface": "layout.highlightSettings.macroDescription.materialSurface",
  "engine-platform": "layout.highlightSettings.macroDescription.enginePlatform",
  "saved-custom": "layout.highlightSettings.macroDescription.savedCustom",
};

function getHighlightPresetLabel(state: RuntimeState, presetId: HighlightMacroPresetId): string {
  return text(state, HIGHLIGHT_PRESET_LABEL_KEY_BY_ID[presetId]);
}

function createHighlightSettingsSwitch(
  state: RuntimeState,
  enabled: boolean,
  disabled: boolean,
  ariaLabel: string,
  onClick: () => void | Promise<void>,
): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "shader-viewer-v2-switch";
  button.disabled = disabled;
  button.setAttribute("aria-label", ariaLabel);
  button.setAttribute("aria-pressed", enabled ? "true" : "false");
  button.classList.toggle("is-enabled", enabled);

  const track = document.createElement("span");
  track.className = "shader-viewer-v2-switch-track";
  const thumb = document.createElement("span");
  thumb.className = "shader-viewer-v2-switch-thumb";
  track.appendChild(thumb);

  const label = document.createElement("span");
  label.className = "shader-viewer-v2-switch-label";
  label.textContent = text(state, enabled ? "layout.highlightSettings.state.on" : "layout.highlightSettings.state.off");

  button.appendChild(track);
  button.appendChild(label);
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    void onClick();
  });
  return button;
}

function renderHighlightMacroControls(state: RuntimeState): void {
  syncHighlightMacroPresetId(state);

  const presetSelectEl = state.layout.highlightSettingsPresetSelectEl;
  const nextPresetOptions = [
    { presetId: "default-engine" as HighlightMacroPresetId, label: getHighlightPresetLabel(state, "default-engine") },
    { presetId: "baseline-none" as HighlightMacroPresetId, label: getHighlightPresetLabel(state, "baseline-none") },
    { presetId: "custom" as HighlightMacroPresetId, label: getHighlightPresetLabel(state, "custom") },
    ...HIGHLIGHT_MACRO_PRESETS
      .filter((preset) => preset.presetId !== "default-engine" && preset.presetId !== "baseline-none")
      .map((preset) => ({ presetId: preset.presetId as HighlightMacroPresetId, label: getHighlightPresetLabel(state, preset.presetId) })),
  ];
  const currentOptionsKey = nextPresetOptions.map((option) => `${option.presetId}:${option.label}`).join("|");
  if ((presetSelectEl.dataset.renderKey || "") !== currentOptionsKey) {
    presetSelectEl.replaceChildren();
    for (const option of nextPresetOptions) {
      const optionEl = document.createElement("option");
      optionEl.value = option.presetId;
      optionEl.textContent = option.label;
      presetSelectEl.appendChild(optionEl);
    }
    presetSelectEl.dataset.renderKey = currentOptionsKey;
  }
  presetSelectEl.value = state.highlightMacroPresetId;
  presetSelectEl.disabled = state.highlightAnalysisBusy;

  const sectionsEl = state.layout.highlightSettingsMacroSectionsEl;
  sectionsEl.replaceChildren();
  const contextMacroSet = new Set(state.highlightContextMacros);
  const savedCustomMacros = normalizeMacroTokenList(
    [...state.highlightSavedCustomMacros].filter((name) => !contextMacroSet.has(name)),
  );

  for (const sectionId of HIGHLIGHT_MACRO_SECTION_ORDER) {
    let macroNames: string[] = [];
    if (sectionId === "current-context") {
      macroNames = normalizeMacroTokenList(state.highlightContextMacros.filter((name) => !isBuiltInHighlightMacro(name)));
    } else if (sectionId === "saved-custom") {
      macroNames = savedCustomMacros;
    } else {
      macroNames = [...(HIGHLIGHT_BUILTIN_MACRO_GROUPS.find((group) => group.groupId === sectionId)?.macroNames || [])];
    }

    const sectionEl = document.createElement("section");
    sectionEl.className = "shader-viewer-v2-highlight-settings-macro-group";

    const headEl = document.createElement("div");
    headEl.className = "shader-viewer-v2-highlight-settings-macro-group-head";
    const titleEl = document.createElement("p");
    titleEl.className = "shader-viewer-v2-highlight-settings-macro-group-title";
    titleEl.textContent = text(state, HIGHLIGHT_SECTION_TITLE_KEY_BY_ID[sectionId]);
    const descriptionEl = document.createElement("p");
    descriptionEl.className = "shader-viewer-v2-highlight-settings-macro-group-description";
    descriptionEl.textContent = text(state, HIGHLIGHT_SECTION_DESCRIPTION_KEY_BY_ID[sectionId]);
    headEl.appendChild(titleEl);
    headEl.appendChild(descriptionEl);
    sectionEl.appendChild(headEl);

    if (sectionId === "current-context" && state.highlightContextSourceFileIds.length > 0) {
      const sourceSummaryEl = document.createElement("p");
      sourceSummaryEl.className = "shader-viewer-v2-highlight-settings-macro-group-meta";
      sourceSummaryEl.textContent = text(state, "layout.highlightSettings.sections.currentContext.sources", {
        count: state.highlightContextSourceFileIds.length,
        files: state.highlightContextSourceFileIds.join(", "),
      });
      sectionEl.appendChild(sourceSummaryEl);
    }

    if (macroNames.length === 0) {
      if (sectionId === "current-context" || sectionId === "saved-custom") {
        const emptyEl = document.createElement("p");
        emptyEl.className = "shader-viewer-v2-highlight-settings-empty";
        emptyEl.textContent = text(state, HIGHLIGHT_SECTION_EMPTY_KEY_BY_ID[sectionId]);
        sectionEl.appendChild(emptyEl);
      }
      sectionsEl.appendChild(sectionEl);
      continue;
    }

    const listEl = document.createElement("div");
    listEl.className = "shader-viewer-v2-highlight-settings-macro-list";
    const rowDescription = text(state, HIGHLIGHT_MACRO_ROW_DESCRIPTION_KEY_BY_SECTION_ID[sectionId]);
    for (const macroName of macroNames) {
      const rowEl = document.createElement("div");
      rowEl.className = "shader-viewer-v2-highlight-settings-macro-row";

      const copyEl = document.createElement("div");
      copyEl.className = "shader-viewer-v2-highlight-settings-copy";
      const rowTitleEl = document.createElement("p");
      rowTitleEl.className = "shader-viewer-v2-highlight-settings-row-title";
      rowTitleEl.textContent = macroName;
      const rowDescriptionEl = document.createElement("p");
      rowDescriptionEl.className = "shader-viewer-v2-highlight-settings-row-description";
      rowDescriptionEl.textContent = rowDescription;
      copyEl.appendChild(rowTitleEl);
      copyEl.appendChild(rowDescriptionEl);

      const enabled = state.highlightEnabledMacros.has(macroName);
      const toggleEl = createHighlightSettingsSwitch(
        state,
        enabled,
        state.highlightAnalysisBusy,
        text(state, "layout.highlightSettings.macros.toggle.aria", { macro: macroName }),
        () => toggleHighlightMacro(state, macroName),
      );

      rowEl.appendChild(copyEl);
      rowEl.appendChild(toggleEl);
      listEl.appendChild(rowEl);
    }
    sectionEl.appendChild(listEl);
    sectionsEl.appendChild(sectionEl);
  }
}

function positionHighlightSettingsPopover(state: RuntimeState): void {
  const popover = state.layout.highlightSettingsPopoverEl;
  const anchor = state.layout.highlightSettingsButtonEl;
  if (popover.hidden) return;

  const rootRect = state.root.getBoundingClientRect();
  const anchorRect = anchor.getBoundingClientRect();
  const gap = 10;
  const margin = 12;
  const maxLeft = Math.max(margin, state.root.clientWidth - popover.offsetWidth - margin);
  const preferredLeft = anchorRect.right - rootRect.left - popover.offsetWidth;
  const fallbackTop = anchorRect.top - rootRect.top - popover.offsetHeight - gap;
  const preferredTop = anchorRect.bottom - rootRect.top + gap;
  const maxTop = Math.max(margin, state.root.clientHeight - popover.offsetHeight - margin);

  const left = clamp(preferredLeft, margin, maxLeft);
  const top = preferredTop <= maxTop ? preferredTop : Math.max(margin, fallbackTop);

  popover.style.left = `${Math.round(left)}px`;
  popover.style.top = `${Math.round(top)}px`;
}

async function refreshHighlightMacroContextCatalog(state: RuntimeState): Promise<void> {
  const currentFileId = state.documentState.currentFileId;
  if (!currentFileId || !state.documentState.filesById.has(currentFileId)) {
    state.highlightContextMacros = [];
    state.highlightContextSourceFileIds = [];
    syncHighlightSettingsUi(state);
    return;
  }
  try {
    await flushPendingDocumentUpdate(state, currentFileId);
    const catalog = await state.lsClient.request("getMacroControlCatalog", { fileId: currentFileId }, {
      requestKey: "highlight-macro-catalog",
      dropStale: true,
    });
    state.highlightContextMacros = normalizeMacroTokenList(
      catalog.contextMacros.filter((name) => !isBuiltInHighlightMacro(name)),
    );
    state.highlightContextSourceFileIds = [...catalog.sourceFileIds];
    rememberSavedCustomHighlightMacros(state, state.highlightContextMacros.filter((name) => state.highlightEnabledMacros.has(name)));
    syncHighlightSettingsUi(state);
  } catch (error) {
    if (isLsRequestCancelledError(error)) return;
    console.warn("[shader-viewer-v2] getMacroControlCatalog failed", { fileId: currentFileId, error });
  }
}

function buildHighlightAnalysisWarmupKey(state: RuntimeState, fileId: string): string {
  const version = state.modelVersionByFileId.get(fileId) || 1;
  const enabledMacros = getEnabledHighlightMacroList(state).join("\u0001");
  return `${state.preciseBranchTrackingEnabled ? "precise" : "fast"}\u0000${fileId}\u0000${version}\u0000${enabledMacros}`;
}

async function warmHighlightAnalysisForFile(state: RuntimeState, fileId: string): Promise<void> {
  if (!fileId || !state.documentState.filesById.has(fileId)) {
    return;
  }
  if (state.preciseBranchTrackingEnabled) {
    await preloadIncludeDocumentsForFile(state, fileId);
  }
  await flushPendingDocumentUpdate(state, fileId);
  bumpHighlightAnalysisProgressCount(state);
  if (!state.modelByFileId.has(fileId)) {
    return;
  }
  const diagnostics = await state.lsClient.request("getDiagnostics", { fileId });
  bumpHighlightAnalysisProgressCount(state);
  state.diagnosticsByFileId.set(fileId, diagnostics);
  applyDiagnosticsForFile(state, fileId);
  state.highlightAnalysisWarmedKeyByFileId.set(fileId, buildHighlightAnalysisWarmupKey(state, fileId));
  if (state.documentState.currentFileId !== fileId) {
    return;
  }
  await refreshInactiveBranchRangeDecorationsForActiveFile(state, { forceRequest: true });
  state.semanticTokenCacheByFileId.clear();
  refreshSemanticTokensForActiveModel(state);
}

function requestHighlightAnalysisWarmupForFile(state: RuntimeState, fileId: string): void {
  if (!state.preciseBranchTrackingEnabled) {
    state.highlightAnalysisWarmupPendingFileId = null;
    return;
  }
  if (!fileId || !state.documentState.filesById.has(fileId)) {
    return;
  }

  const currentWarmKey = buildHighlightAnalysisWarmupKey(state, fileId);
  if (state.highlightAnalysisWarmedKeyByFileId.get(fileId) === currentWarmKey) {
    return;
  }

  state.highlightAnalysisWarmupPendingFileId = fileId;
  if (state.highlightAnalysisWarmupRunner) {
    return;
  }

  state.highlightAnalysisWarmupRunner = (async () => {
    try {
      while (state.highlightAnalysisWarmupPendingFileId) {
        const nextFileId = state.highlightAnalysisWarmupPendingFileId;
        state.highlightAnalysisWarmupPendingFileId = null;
        if (!nextFileId || !state.preciseBranchTrackingEnabled) {
          continue;
        }
        if (state.documentState.currentFileId !== nextFileId) {
          continue;
        }

        const nextWarmKey = buildHighlightAnalysisWarmupKey(state, nextFileId);
        if (state.highlightAnalysisWarmedKeyByFileId.get(nextFileId) === nextWarmKey) {
          continue;
        }

        while (state.highlightAnalysisBusy) {
          await delay(30);
        }
        if (!state.preciseBranchTrackingEnabled || state.documentState.currentFileId !== nextFileId) {
          continue;
        }

        try {
          await runWithHighlightAnalysisBusyUi(state, async () => {
            await warmHighlightAnalysisForFile(state, nextFileId);
          }, {
            trackProgress: true,
            popupMode: "auto",
          });
        } catch (error) {
          console.warn("[shader-viewer-v2] highlight warm-up failed", { fileId: nextFileId, error });
        }
      }
    } finally {
      state.highlightAnalysisWarmupRunner = null;
      if (state.highlightAnalysisWarmupPendingFileId) {
        requestHighlightAnalysisWarmupForFile(state, state.highlightAnalysisWarmupPendingFileId);
      }
    }
  })();
}

async function syncHighlightAnalysisModeToWorker(
  state: RuntimeState,
  options?: {
    preloadIncludes?: boolean;
    progressToken?: string | null;
  },
): Promise<void> {
  const currentFileId = state.documentState.currentFileId;
  if (currentFileId && options?.preloadIncludes) {
    await preloadIncludeDocumentsForFile(state, currentFileId);
  }
  if (currentFileId) {
    await flushPendingDocumentUpdate(state, currentFileId);
  }

  state.inactiveBranchRangesByFileId.clear();
  clearAllInactiveBranchRangeDecorations(state);
  state.projectConfigInFlight = true;
  state.projectConfigEpoch += 1;
  try {
    await state.lsClient.request("setHighlightAnalysisMode", {
      preciseBranchTracking: state.preciseBranchTrackingEnabled,
      progressToken: options?.progressToken || null,
    });
  } finally {
    state.projectConfigInFlight = false;
    state.projectConfigEpoch += 1;
  }

  if (currentFileId && state.modelByFileId.has(currentFileId)) {
    const diagnostics = await state.lsClient.request("getDiagnostics", { fileId: currentFileId });
    state.diagnosticsByFileId.set(currentFileId, diagnostics);
    applyDiagnosticsForFile(state, currentFileId);
    await refreshInactiveBranchRangeDecorationsForActiveFile(state, { forceRequest: true });
    state.highlightAnalysisWarmedKeyByFileId.set(currentFileId, buildHighlightAnalysisWarmupKey(state, currentFileId));
  }

  state.semanticTokenCacheByFileId.clear();
  refreshSemanticTokensForActiveModel(state);
}

async function syncExternalHighlightMacrosToWorker(
  state: RuntimeState,
  options?: {
    preloadIncludes?: boolean;
    progressToken?: string | null;
  },
): Promise<void> {
  const currentFileId = state.documentState.currentFileId;
  if (currentFileId && options?.preloadIncludes) {
    await preloadIncludeDocumentsForFile(state, currentFileId);
  }
  if (currentFileId) {
    await flushPendingDocumentUpdate(state, currentFileId);
  }

  state.inactiveBranchRangesByFileId.clear();
  clearAllInactiveBranchRangeDecorations(state);
  state.projectConfigInFlight = true;
  state.projectConfigEpoch += 1;
  try {
    await state.lsClient.request("setExternalMacros", {
      enabledMacros: getEnabledHighlightMacroList(state),
      progressToken: options?.progressToken || null,
    });
  } finally {
    state.projectConfigInFlight = false;
    state.projectConfigEpoch += 1;
  }

  if (currentFileId && state.modelByFileId.has(currentFileId)) {
    const diagnostics = await state.lsClient.request("getDiagnostics", { fileId: currentFileId });
    state.diagnosticsByFileId.set(currentFileId, diagnostics);
    applyDiagnosticsForFile(state, currentFileId);
    await refreshInactiveBranchRangeDecorationsForActiveFile(state, { forceRequest: true });
    state.highlightAnalysisWarmedKeyByFileId.set(currentFileId, buildHighlightAnalysisWarmupKey(state, currentFileId));
  }

  state.semanticTokenCacheByFileId.clear();
  refreshSemanticTokensForActiveModel(state);
}

async function commitHighlightMacroSelection(
  state: RuntimeState,
  nextEnabledMacros: Iterable<unknown>,
  options?: {
    nextSavedCustomMacros?: Iterable<unknown>;
    statusText?: string | null;
  },
): Promise<void> {
  const previousEnabled = new Set(state.highlightEnabledMacros);
  const previousSavedCustom = new Set(state.highlightSavedCustomMacros);
  const previousPresetId = state.highlightMacroPresetId;
  const normalizedEnabled = normalizeHighlightMacroSet(nextEnabledMacros);
  const savedCustom = options?.nextSavedCustomMacros
    ? normalizeHighlightMacroSet(options.nextSavedCustomMacros)
    : new Set(previousSavedCustom);

  state.highlightEnabledMacros = normalizedEnabled;
  state.highlightSavedCustomMacros = new Set(
    [...savedCustom].filter((name) => !isBuiltInHighlightMacro(name)),
  );
  rememberSavedCustomHighlightMacros(state, state.highlightEnabledMacros);
  syncHighlightMacroPresetId(state);
  syncHighlightSettingsUi(state);

  try {
    await runWithHighlightAnalysisBusyUi(state, async () => {
      await syncExternalHighlightMacrosToWorker(state, {
        preloadIncludes: state.preciseBranchTrackingEnabled,
        progressToken: state.highlightAnalysisProgressToken,
      });
    }, {
      trackProgress: state.preciseBranchTrackingEnabled,
      popupMode: "immediate",
    });
    persistHighlightMacroSettings(state);
    if (options?.statusText) {
      setStatus(state, options.statusText);
    }
  } catch (error) {
    state.highlightEnabledMacros = previousEnabled;
    state.highlightSavedCustomMacros = previousSavedCustom;
    state.highlightMacroPresetId = previousPresetId;
    syncHighlightSettingsUi(state);
    throw error;
  }
}

async function applyHighlightMacroPreset(
  state: RuntimeState,
  presetId: Exclude<HighlightMacroPresetId, "custom">,
): Promise<void> {
  try {
    await commitHighlightMacroSelection(state, resolveHighlightPresetMacros(presetId), {
      statusText: text(state, "status.highlightSettings.macros.presetApplied", {
        preset: getHighlightPresetLabel(state, presetId),
      }),
    });
  } catch (error) {
    console.warn("[shader-viewer-v2] highlight preset apply failed", { presetId, error });
    setStatus(state, text(state, "status.highlightSettings.macros.updateFailed", {
      reason: error instanceof Error ? error.message : String(error),
    }));
  }
}

async function toggleHighlightMacro(state: RuntimeState, macroName: string): Promise<void> {
  const next = new Set(state.highlightEnabledMacros);
  if (next.has(macroName)) next.delete(macroName);
  else next.add(macroName);
  try {
    await commitHighlightMacroSelection(state, next);
  } catch (error) {
    console.warn("[shader-viewer-v2] highlight macro toggle failed", { macroName, error });
    setStatus(state, text(state, "status.highlightSettings.macros.updateFailed", {
      reason: error instanceof Error ? error.message : String(error),
    }));
  }
}

async function exportHighlightMacroSettings(state: RuntimeState): Promise<void> {
  triggerFileDownload(
    HIGHLIGHT_MACRO_EXPORT_FILE_NAME,
    JSON.stringify(serializeHighlightMacroSettings(state), null, 2),
    "application/json;charset=utf-8",
  );
  setStatus(state, text(state, "status.highlightSettings.macros.exported", {
    count: getEnabledHighlightMacroList(state).length,
  }));
}

async function importHighlightMacroSettings(state: RuntimeState, file: File | null | undefined): Promise<void> {
  if (!file) return;
  try {
    const raw = await file.text();
    const parsed = JSON.parse(raw) as Partial<PersistedHighlightMacroSettings> | null;
    const enabledMacros = normalizeMacroTokenList(parsed?.enabledMacros || []);
    const savedCustomMacros = normalizeMacroTokenList([
      ...(parsed?.savedCustomMacros || []),
      ...enabledMacros,
    ]);
    await commitHighlightMacroSelection(state, enabledMacros, {
      nextSavedCustomMacros: savedCustomMacros,
      statusText: text(state, "status.highlightSettings.macros.imported", {
        count: enabledMacros.length,
      }),
    });
  } catch (error) {
    console.warn("[shader-viewer-v2] highlight macro import failed", { error });
    setStatus(state, text(state, "status.highlightSettings.macros.importFailed", {
      reason: error instanceof Error ? error.message : String(error),
    }));
  }
}

function syncHighlightSettingsUi(state: RuntimeState): void {
  const isOpen = state.highlightSettingsPopoverOpen;
  const preciseEnabled = state.preciseBranchTrackingEnabled;
  const storedDimEnabled = state.inactiveSemanticDimmingEnabled;
  const storedRangeDimEnabled = state.inactiveBranchRangeDimmingEnabled;
  const effectiveDimEnabled = isEffectiveInactiveSemanticDimmingEnabled(state);
  const effectiveRangeDimEnabled = isEffectiveInactiveBranchRangeDimmingEnabled(state);
  const button = state.layout.highlightSettingsButtonEl;
  const precisionToggle = state.layout.highlightSettingsPrecisionToggleEl;
  const precisionToggleState = state.layout.highlightSettingsPrecisionToggleStateEl;
  const toggle = state.layout.highlightSettingsToggleEl;
  const toggleState = state.layout.highlightSettingsToggleStateEl;
  const rangeToggle = state.layout.highlightSettingsRangeToggleEl;
  const rangeToggleState = state.layout.highlightSettingsRangeToggleStateEl;
  const popover = state.layout.highlightSettingsPopoverEl;

  button.setAttribute("aria-expanded", isOpen ? "true" : "false");
  button.classList.toggle("is-active", isOpen);
  precisionToggle.setAttribute("aria-pressed", preciseEnabled ? "true" : "false");
  precisionToggle.classList.toggle("is-enabled", preciseEnabled);
  precisionToggle.disabled = state.highlightAnalysisBusy;
  precisionToggleState.textContent = text(
    state,
    preciseEnabled ? "layout.highlightSettings.state.on" : "layout.highlightSettings.state.off",
  );
  toggle.setAttribute("aria-pressed", storedDimEnabled ? "true" : "false");
  toggle.classList.toggle("is-enabled", storedDimEnabled);
  toggle.classList.toggle("is-suspended", !preciseEnabled && storedDimEnabled);
  toggle.disabled = state.highlightAnalysisBusy || !preciseEnabled;
  toggleState.textContent = text(
    state,
    storedDimEnabled ? "layout.highlightSettings.state.on" : "layout.highlightSettings.state.off",
  );
  rangeToggle.setAttribute("aria-pressed", storedRangeDimEnabled ? "true" : "false");
  rangeToggle.classList.toggle("is-enabled", storedRangeDimEnabled);
  rangeToggle.classList.toggle("is-suspended", !preciseEnabled && storedRangeDimEnabled);
  rangeToggle.disabled = state.highlightAnalysisBusy || !preciseEnabled;
  rangeToggleState.textContent = text(
    state,
    storedRangeDimEnabled ? "layout.highlightSettings.state.on" : "layout.highlightSettings.state.off",
  );
  state.layout.highlightSettingsPresetSelectEl.disabled = state.highlightAnalysisBusy;
  state.layout.highlightSettingsExportEl.disabled = state.highlightAnalysisBusy;
  state.layout.highlightSettingsImportEl.disabled = state.highlightAnalysisBusy;
  state.layout.highlightSettingsImportInputEl.disabled = state.highlightAnalysisBusy;
  popover.classList.toggle("is-busy", state.highlightAnalysisBusy);
  popover.setAttribute("aria-busy", state.highlightAnalysisBusy ? "true" : "false");
  state.root.dataset.preciseBranchTracking = preciseEnabled ? "true" : "false";
  state.root.dataset.semanticInactiveDimming = effectiveDimEnabled ? "true" : "false";
  state.root.dataset.inactiveBranchRangeDimming = effectiveRangeDimEnabled ? "true" : "false";
  renderHighlightMacroControls(state);
  popover.hidden = !isOpen;
  if (isOpen) {
    positionHighlightSettingsPopover(state);
  } else {
    popover.style.removeProperty("left");
    popover.style.removeProperty("top");
  }
}

async function applyInactiveSemanticDimmingSetting(
  state: RuntimeState,
  enabled: boolean,
  options?: { persist?: boolean; announce?: boolean },
): Promise<void> {
  const nextEnabled = !!enabled;
  const changed = state.inactiveSemanticDimmingEnabled !== nextEnabled;
  const previousEffective = isEffectiveInactiveSemanticDimmingEnabled(state);
  state.inactiveSemanticDimmingEnabled = nextEnabled;
  const nextEffective = isEffectiveInactiveSemanticDimmingEnabled(state);
  state.root.dataset.semanticInactiveDimming = nextEffective ? "true" : "false";
  if (options?.persist !== false) {
    persistInactiveSemanticDimmingEnabled(nextEnabled);
  }
  if (previousEffective !== nextEffective) {
    registerShaderV2Languages(state.monaco, state.catalog, { dimInactiveSemanticTokens: nextEffective });
  }
  syncHighlightSettingsUi(state);
  if (changed && options?.announce !== false) {
    setStatus(
      state,
      text(state, nextEnabled ? "status.highlightSettings.inactiveDim.enabled" : "status.highlightSettings.inactiveDim.disabled"),
    );
  }
}

async function applyInactiveBranchRangeDimmingSetting(
  state: RuntimeState,
  enabled: boolean,
  options?: { persist?: boolean; announce?: boolean },
): Promise<void> {
  const nextEnabled = !!enabled;
  const changed = state.inactiveBranchRangeDimmingEnabled !== nextEnabled;
  state.inactiveBranchRangeDimmingEnabled = nextEnabled;
  state.root.dataset.inactiveBranchRangeDimming = nextEnabled ? "true" : "false";
  if (options?.persist !== false) {
    persistInactiveBranchRangeDimmingEnabled(nextEnabled);
  }
  if (!nextEnabled) {
    clearAllInactiveBranchRangeDecorations(state);
  } else {
    await refreshInactiveBranchRangeDecorationsForActiveFile(state, { forceRequest: true });
  }
  syncHighlightSettingsUi(state);
  if (changed && options?.announce !== false) {
    setStatus(
      state,
      text(
        state,
        nextEnabled
          ? "status.highlightSettings.inactiveRange.enabled"
          : "status.highlightSettings.inactiveRange.disabled",
      ),
    );
  }
}

async function applyPreciseBranchTrackingSetting(
  state: RuntimeState,
  enabled: boolean,
  options?: { persist?: boolean; announce?: boolean },
): Promise<void> {
  const nextEnabled = !!enabled;
  const changed = state.preciseBranchTrackingEnabled !== nextEnabled;
  if (!changed) {
    syncHighlightSettingsUi(state);
    return;
  }

  const previousEffective = isEffectiveInactiveSemanticDimmingEnabled(state);
  state.preciseBranchTrackingEnabled = nextEnabled;
  state.root.dataset.preciseBranchTracking = nextEnabled ? "true" : "false";

  try {
    await runWithHighlightAnalysisBusyUi(state, async () => {
      await syncHighlightAnalysisModeToWorker(state, {
        preloadIncludes: nextEnabled,
        progressToken: state.highlightAnalysisProgressToken,
      });
    }, {
      trackProgress: nextEnabled,
      popupMode: "immediate",
    });
  } catch (error) {
    state.preciseBranchTrackingEnabled = !nextEnabled;
    state.root.dataset.preciseBranchTracking = state.preciseBranchTrackingEnabled ? "true" : "false";
    syncHighlightSettingsUi(state);
    console.warn("[shader-viewer-v2] highlight precision mode update failed", { error });
    setStatus(state, text(state, "status.highlightSettings.macros.updateFailed", {
      reason: error instanceof Error ? error.message : String(error),
    }));
    return;
  }

  if (options?.persist !== false) {
    persistPreciseBranchTrackingEnabled(nextEnabled);
  }
  const nextEffective = isEffectiveInactiveSemanticDimmingEnabled(state);
  if (previousEffective !== nextEffective) {
    registerShaderV2Languages(state.monaco, state.catalog, { dimInactiveSemanticTokens: nextEffective });
  }
  syncHighlightSettingsUi(state);
  await refreshInactiveBranchRangeDecorationsForActiveFile(state, { forceRequest: true });
  if (options?.announce !== false) {
    setStatus(
      state,
      text(
        state,
        nextEnabled
          ? "status.highlightSettings.preciseTracking.enabled"
          : "status.highlightSettings.preciseTracking.disabled",
      ),
    );
  }
}

function setHighlightSettingsPopoverOpen(state: RuntimeState, open: boolean): void {
  const nextOpen = !!open;
  const wasOpen = state.highlightSettingsPopoverOpen;
  state.highlightSettingsPopoverOpen = nextOpen;
  syncHighlightSettingsUi(state);
  if (nextOpen) {
    void refreshHighlightMacroContextCatalog(state);
    window.requestAnimationFrame(() => {
      if (state.highlightSettingsPopoverOpen) {
        state.layout.highlightSettingsPrecisionToggleEl.focus({ preventScroll: true });
      }
    });
    return;
  }
  if (!wasOpen) return;
  const activeEl = document.activeElement;
  if (activeEl instanceof HTMLElement && state.layout.highlightSettingsPopoverEl.contains(activeEl)) {
    state.layout.highlightSettingsButtonEl.focus({ preventScroll: true });
  }
}

function isHighlightSettingsPopoverTarget(state: RuntimeState, target: EventTarget | null): boolean {
  return target instanceof Node && state.layout.highlightSettingsPopoverEl.contains(target);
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
  const canToggleMode = isEditWorkspacePageActive(state) && isCurrentFileLocalizableVirtual(state);
  const wantsEditMode = canToggleMode && state.uiState.isEditable;
  const editable = wantsEditMode;
  const diagnosticsEnabled = isEditWorkspacePageActive(state) && state.uiState.isEditable;
  const isDocsMode = isDocsPageActive(state);
  const tabSize = isEditWorkspacePageActive(state) ? WORKSPACE_EDITOR_TAB_SIZE : CODE_VIEWER_TAB_SIZE;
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
      isEditWorkspacePageActive(state)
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
        } finally {
          bumpHighlightAnalysisProgressCount(state);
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
    state.inactiveBranchRangesByFileId.delete(fileId);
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
    if (state.highlightSettingsPopoverOpen && state.documentState.currentFileId === fileId) {
      void refreshHighlightMacroContextCatalog(state);
    }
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

type MonacoCancellationTokenLike = {
  isCancellationRequested?: boolean;
};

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

async function prepareInteractiveFileRequest(
  state: RuntimeState,
  fileId: string,
  token: MonacoCancellationTokenLike | null | undefined,
  options?: {
    preloadIncludes?: boolean;
    flushPendingUpdate?: boolean;
  },
): Promise<boolean> {
  if (isCancellationRequested(token)) return false;
  if (options?.preloadIncludes) {
    await preloadIncludeDocumentsForFile(state, fileId);
    if (isCancellationRequested(token)) return false;
  }
  if (options?.flushPendingUpdate !== false) {
    await flushPendingDocumentUpdate(state, fileId);
    if (isCancellationRequested(token)) return false;
  }
  return !isCancellationRequested(token);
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
    const promise = state.lsClient.request(method, payload, {
      cancelToken: token,
      requestKey,
      dropStale: true,
    });
    const snapshot = captureInteractiveRequestSnapshot(
      state,
      model,
      payload.fileId,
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
  const diagnosticsEnabled = isEditWorkspacePageActive(state) && state.uiState.isEditable;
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

function clearInactiveBranchRangeDecorationsForFile(state: RuntimeState, fileId: string): void {
  const model = state.modelByFileId.get(fileId);
  const previous = state.inactiveBranchRangeDecorationIdsByFileId.get(fileId) || [];
  if (model && typeof model.deltaDecorations === "function" && previous.length > 0) {
    model.deltaDecorations(previous, []);
  }
  state.inactiveBranchRangeDecorationIdsByFileId.delete(fileId);
}

function clearAllInactiveBranchRangeDecorations(state: RuntimeState): void {
  const fileIds = new Set<string>([
    ...state.inactiveBranchRangeDecorationIdsByFileId.keys(),
    ...state.modelByFileId.keys(),
  ]);
  for (const fileId of fileIds) {
    clearInactiveBranchRangeDecorationsForFile(state, fileId);
  }
}

function applyInactiveBranchRangeDecorationsForFile(
  state: RuntimeState,
  fileId: string,
  payload: LSInactiveBranchRangesResponse | null | undefined,
): void {
  const model = state.modelByFileId.get(fileId);
  if (!model || typeof model.deltaDecorations !== "function") {
    state.inactiveBranchRangeDecorationIdsByFileId.delete(fileId);
    return;
  }
  const previous = state.inactiveBranchRangeDecorationIdsByFileId.get(fileId) || [];
  if (!isEffectiveInactiveBranchRangeDimmingEnabled(state) || !payload || payload.ranges.length === 0) {
    const nextIds = model.deltaDecorations(previous, []);
    if (nextIds.length > 0) {
      state.inactiveBranchRangeDecorationIdsByFileId.set(fileId, nextIds);
    } else {
      state.inactiveBranchRangeDecorationIdsByFileId.delete(fileId);
    }
    return;
  }

  const lineCount = Math.max(1, Number(model.getLineCount?.() || 1));
  const stickiness = state.monaco.editor?.TrackedRangeStickiness?.NeverGrowsWhenTypingAtEdges;
  const decorations = payload.ranges
    .map((range) => {
      const startLine = clamp(Math.floor(Number(range.startLine || 0)), 1, lineCount);
      const endLine = clamp(Math.floor(Number(range.endLine || 0)), startLine, lineCount);
      const endColumn = Math.max(1, Number(model.getLineMaxColumn?.(endLine) || 1));
      return {
        range: new state.monaco.Range(startLine, 1, endLine, endColumn),
        options: {
          inlineClassName: "shader-viewer-v2-inactive-branch-range",
          stickiness,
        },
      };
    });
  const nextIds = model.deltaDecorations(previous, decorations);
  if (nextIds.length > 0) {
    state.inactiveBranchRangeDecorationIdsByFileId.set(fileId, nextIds);
  } else {
    state.inactiveBranchRangeDecorationIdsByFileId.delete(fileId);
  }
}

async function requestInactiveBranchRangesForFile(
  state: RuntimeState,
  fileId: string,
): Promise<LSInactiveBranchRangesResponse | null> {
  if (!fileId || !state.modelByFileId.has(fileId)) {
    return null;
  }
  const requestVersion = state.modelVersionByFileId.get(fileId) || 1;
  const requestEpoch = state.projectConfigEpoch;
  const result = await state.lsClient.request("getInactiveBranchRanges", { fileId }, {
    requestKey: `inactive-branch-ranges:${fileId}`,
    dropStale: true,
  });
  const currentVersion = state.modelVersionByFileId.get(fileId) || 1;
  if (
    result.fileId !== fileId
    || currentVersion !== requestVersion
    || requestEpoch !== state.projectConfigEpoch
    || result.docVersion !== currentVersion
  ) {
    return null;
  }
  return result;
}

async function refreshInactiveBranchRangeDecorationsForFile(
  state: RuntimeState,
  fileId: string,
  options?: { forceRequest?: boolean },
): Promise<void> {
  if (!fileId) {
    return;
  }
  if (!isEffectiveInactiveBranchRangeDimmingEnabled(state)) {
    clearInactiveBranchRangeDecorationsForFile(state, fileId);
    return;
  }
  const cached = state.inactiveBranchRangesByFileId.get(fileId);
  const currentVersion = state.modelVersionByFileId.get(fileId) || 1;
  if (!options?.forceRequest && cached && cached.docVersion === currentVersion) {
    applyInactiveBranchRangeDecorationsForFile(state, fileId, cached);
    return;
  }
  try {
    const payload = await requestInactiveBranchRangesForFile(state, fileId);
    if (!payload) {
      return;
    }
    state.inactiveBranchRangesByFileId.set(fileId, payload);
    if (state.documentState.currentFileId === fileId) {
      applyInactiveBranchRangeDecorationsForFile(state, fileId, payload);
    }
  } catch (error) {
    if (!isLsRequestCancelledError(error)) {
      console.warn("[shader-viewer-v2] getInactiveBranchRanges failed", { fileId, error });
    }
  }
}

async function refreshInactiveBranchRangeDecorationsForActiveFile(
  state: RuntimeState,
  options?: { forceRequest?: boolean },
): Promise<void> {
  const currentFileId = state.documentState.currentFileId;
  if (!currentFileId) {
    clearAllInactiveBranchRangeDecorations(state);
    return;
  }
  await refreshInactiveBranchRangeDecorationsForFile(state, currentFileId, options);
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

async function closeFileTab(state: RuntimeState, fileId: string): Promise<void> {
  captureActiveEditorCursor(state);
  if (state.highlightSettingsPopoverOpen) {
    setHighlightSettingsPopoverOpen(state, false);
  }
  const tabs = state.workbenchState.openTabFileIds;
  const index = tabs.indexOf(fileId);
  if (index < 0) return;

  tabs.splice(index, 1);
  if (tabs.length === 0) {
    activateQuickStartTab(state, { ensureTab: true });
    persistWorkbenchSessionSnapshot(state);
    return;
  }

  const activeFileId = state.workbenchState.activeTabFileId;
  if (activeFileId !== fileId) {
    renderTabStrip(state);
    return;
  }

  const fallbackIndex = Math.max(0, Math.min(index, tabs.length - 1));
  const nextFileId = tabs[fallbackIndex] || tabs[0];
  if (!nextFileId) {
    activateQuickStartTab(state, { ensureTab: true });
    return;
  }
  if (isQuickStartTabId(nextFileId)) {
    activateQuickStartTab(state, { ensureTab: false, focusEditor: true });
    persistWorkbenchSessionSnapshot(state);
    return;
  }
  await openFile(state, nextFileId);
  persistWorkbenchSessionSnapshot(state);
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
  captureActiveEditorCursor(state);
  if (state.highlightSettingsPopoverOpen) {
    setHighlightSettingsPopoverOpen(state, false);
  }
  clearAllInactiveBranchRangeDecorations(state);
  const model = await ensureModel(state, fileId);
  void preloadIncludeDocumentsForFile(state, fileId);
  state.editor.setModel(model);
  state.documentState.currentFileId = fileId;
  if (!isGraphPageActive(state)) {
    state.graphSelectedFileId = fileId;
  }
  // Re-apply mode after model switch so Workspaces first-open reflects editable state immediately.
  applyEditorModeState(state, false);
  ensureFileTabOpen(state, fileId);
  renderTabStrip(state);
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

  renderFilesList(state, fileId);
  if (state.highlightSettingsPopoverOpen) {
    void refreshHighlightMacroContextCatalog(state);
  }
  ensureGraphRootDataset(state);
  syncActiveFileQueryParam(state, fileId);

  setFileStatus(state, fileId, model.getLineCount());
  applyDiagnosticsForFile(state, fileId);
  await refreshInactiveBranchRangeDecorationsForFile(state, fileId);
  requestHighlightAnalysisWarmupForFile(state, fileId);
  updateNavigationButtons(state);
  persistWorkbenchSessionSnapshot(state);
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
    await state.lsClient.request("configureProject", {
      schemaVersion: "4.0",
      catalog,
      files: toProjectFileDescriptors(state),
      domains: payload.domains,
      types: payload.types,
      bindings: payload.bindings,
      includeGraph: composeIncludeGraph(state),
    });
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
  syncIndexKindFilterOptions(state);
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
  updateSymbolsPageState(state);
  renderIndexPage(state);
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
  updateSymbolsPageState(state);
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
    updateSymbolsPageState(state);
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
          preloadIncludes: true,
          flushPendingUpdate: true,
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
        const ready = await prepareInteractiveFileRequest(state, fileId, token, {
          preloadIncludes: true,
          flushPendingUpdate: true,
        });
        if (!ready) return [];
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
        const ready = await prepareInteractiveFileRequest(state, fileId, token, {
          flushPendingUpdate: true,
        });
        if (!ready) return null;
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
        const ready = await prepareInteractiveFileRequest(state, fileId, token, {
          preloadIncludes: true,
          flushPendingUpdate: true,
        });
        if (!ready) return { suggestions: [] };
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
        const ready = await prepareInteractiveFileRequest(state, fileId, token, {
          flushPendingUpdate: true,
        });
        if (!ready) return { value: null, dispose: () => {} };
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
    preloadIncludes?: boolean;
    flushPendingUpdate?: boolean;
    cancelToken?: MonacoCancellationTokenLike | null;
    requestKey?: string;
  },
): Promise<ViewerV2Location[]> {
  const source = options?.source || "provider-definition";
  const preloadIncludes = options?.preloadIncludes !== false;
  const flushPendingUpdate = options?.flushPendingUpdate !== false;
  const cancelToken = options?.cancelToken || null;
  const requestKey = options?.requestKey || `definition:${fileId}`;
  const ready = await prepareInteractiveFileRequest(state, fileId, cancelToken, {
    preloadIncludes,
    flushPendingUpdate,
  });
  if (!ready) {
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
      preloadIncludes: true,
      flushPendingUpdate: true,
    });
    await maybeNavigateToLocation(state, locations, { trackHistory: true });
  } catch (error) {
    console.warn("[shader-viewer-v2] go-to-definition failed", { source, fileId, error });
  }
}

function registerEditorCommands(state: RuntimeState): void {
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
      setHighlightSettingsPopoverOpen(state, false);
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
    setHighlightSettingsPopoverOpen(state, false);
    void navigateHistory(state, "back");
  });
  state.layout.navForwardEl.addEventListener("click", () => {
    setHighlightSettingsPopoverOpen(state, false);
    void navigateHistory(state, "forward");
  });
  updateNavigationButtons(state);
}

function registerUiBindings(state: RuntimeState): void {
  state.layout.languageSelectEl.addEventListener("change", () => {
    setHighlightSettingsPopoverOpen(state, false);
    const nextLocale = parseViewerLocale(state.layout.languageSelectEl.value);
    if (nextLocale === state.locale) return;
    persistWorkbenchSessionSnapshot(state);
    const url = buildLanguageSwitchUrl(state, nextLocale);
    window.location.assign(url);
  });

  state.layout.featureNavEl.addEventListener("click", (event) => {
    setHighlightSettingsPopoverOpen(state, false);
    const target = event.target as HTMLElement | null;
    const link = target?.closest?.("a[data-svv2-feature]") as HTMLAnchorElement | null;
    if (!link) return;
    persistWorkbenchSessionSnapshot(state);
  });

  state.layout.filesSearchInputEl.addEventListener("input", () => {
    hideWorkspaceContextMenu(state);
    state.uiState.filesQuery = state.layout.filesSearchInputEl.value || "";
    renderFilesList(state, state.documentState.currentFileId);
  });

  state.layout.indexSearchInputEl.addEventListener("input", () => {
    setHighlightSettingsPopoverOpen(state, false);
    state.indexQuery = state.layout.indexSearchInputEl.value || "";
    if (!isIndexPageActive(state)) return;
    renderIndexPage(state);
  });

  state.layout.indexKindSelectEl.addEventListener("change", () => {
    setHighlightSettingsPopoverOpen(state, false);
    state.indexKindFilter = state.layout.indexKindSelectEl.value || "all";
    if (!isIndexPageActive(state)) return;
    renderIndexPage(state);
  });

  state.layout.docsPageEl.addEventListener("scroll", () => {
    if (!isDocsPageActive(state)) return;
    syncDocsTocActiveFromScroll(state);
  }, { passive: true });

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
      setStatus(state, text(state, "status.workspace.import.failed", { message }));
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

  state.layout.modeSelectEl.addEventListener("change", () => {
    setHighlightSettingsPopoverOpen(state, false);
    if (!isEditWorkspacePageActive(state)) {
      state.uiState.isEditable = false;
      applyEditorModeState(state, false);
      setStatus(state, isDocsPageActive(state)
        ? text(state, "editor.mode.docsReadOnly")
        : text(state, "editor.mode.codeReadOnly"));
      applyAllKnownDiagnostics(state);
      return;
    }
    state.uiState.isEditable = state.layout.modeSelectEl.value === "edit";
    applyEditorModeState(state, true);
    if (state.uiState.isEditable && !isEditorEditableContext(state)) {
      applyAllKnownDiagnostics(state);
      return;
    }
    applyAllKnownDiagnostics(state);
  });

  state.layout.exportButtonEl.addEventListener("click", () => {
    hideWorkspaceContextMenu(state);
    setHighlightSettingsPopoverOpen(state, false);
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
    setHighlightSettingsPopoverOpen(state, false);
    void copyShareLink(state);
  });

  state.layout.highlightSettingsButtonEl.addEventListener("click", (event) => {
    event.stopPropagation();
    hideWorkspaceContextMenu(state);
    setHighlightSettingsPopoverOpen(state, !state.highlightSettingsPopoverOpen);
  });

  state.layout.highlightSettingsCloseEl.addEventListener("click", (event) => {
    event.stopPropagation();
    setHighlightSettingsPopoverOpen(state, false);
  });

  state.layout.highlightSettingsPrecisionToggleEl.addEventListener("click", (event) => {
    event.stopPropagation();
    void applyPreciseBranchTrackingSetting(state, !state.preciseBranchTrackingEnabled);
  });

  state.layout.highlightSettingsToggleEl.addEventListener("click", (event) => {
    event.stopPropagation();
    void applyInactiveSemanticDimmingSetting(state, !state.inactiveSemanticDimmingEnabled);
  });

  state.layout.highlightSettingsRangeToggleEl.addEventListener("click", (event) => {
    event.stopPropagation();
    void applyInactiveBranchRangeDimmingSetting(state, !state.inactiveBranchRangeDimmingEnabled);
  });

  state.layout.highlightSettingsPresetSelectEl.addEventListener("change", (event) => {
    event.stopPropagation();
    const nextPresetId = state.layout.highlightSettingsPresetSelectEl.value as HighlightMacroPresetId;
    if (nextPresetId === "custom") {
      syncHighlightSettingsUi(state);
      return;
    }
    void applyHighlightMacroPreset(state, nextPresetId);
  });

  state.layout.highlightSettingsExportEl.addEventListener("click", (event) => {
    event.stopPropagation();
    void exportHighlightMacroSettings(state);
  });

  state.layout.highlightSettingsImportEl.addEventListener("click", (event) => {
    event.stopPropagation();
    state.layout.highlightSettingsImportInputEl.click();
  });

  state.layout.highlightSettingsImportInputEl.addEventListener("change", () => {
    const file = state.layout.highlightSettingsImportInputEl.files?.[0] || null;
    state.layout.highlightSettingsImportInputEl.value = "";
    void importHighlightMacroSettings(state, file);
  });

  state.layout.highlightSettingsPopoverEl.addEventListener("pointerdown", (event) => {
    event.stopPropagation();
  });
  state.layout.highlightSettingsPopoverEl.addEventListener("click", (event) => {
    event.stopPropagation();
  });
  state.layout.highlightSettingsPopoverEl.addEventListener("wheel", (event) => {
    event.stopPropagation();
  }, { passive: true });

  state.layout.symbolRetryButtonEl.addEventListener("click", () => {
    void requestProjectSymbolHydration(state);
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
    const target = event.target as Node | null;
    if (!state.layout.workspaceContextMenuEl.hidden) {
      if (target && state.layout.workspaceContextMenuEl.contains(target)) return;
      hideWorkspaceContextMenu(state);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!state.layout.workspaceContextMenuEl.hidden) {
      hideWorkspaceContextMenu(state);
    }
    if (!state.layout.highlightSettingsPopoverEl.hidden) {
      setHighlightSettingsPopoverOpen(state, false);
    }
  });

  window.addEventListener("resize", () => {
    hideWorkspaceContextMenu(state);
    if (!state.layout.highlightSettingsPopoverEl.hidden) {
      positionHighlightSettingsPopover(state);
    }
  });
  window.addEventListener("scroll", (event) => {
    hideWorkspaceContextMenu(state);
    if (!state.layout.highlightSettingsPopoverEl.hidden) {
      if (!isHighlightSettingsPopoverTarget(state, event.target)) {
        positionHighlightSettingsPopover(state);
      }
    }
  }, true);
  window.addEventListener("pagehide", () => {
    persistWorkbenchSessionSnapshot(state);
  });
  window.addEventListener("beforeunload", () => {
    persistWorkbenchSessionSnapshot(state);
  });
}

function registerModelSync(state: RuntimeState): void {
  state.editor.onDidChangeModel(() => {
    const model = state.editor.getModel();
    if (!model) {
      clearAllInactiveBranchRangeDecorations(state);
      return;
    }
    const fileId = getModelFileId(state, model);
    state.documentState.currentFileId = fileId;
    setFileStatus(state, fileId, model.getLineCount());
    void refreshInactiveBranchRangeDecorationsForFile(state, fileId);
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
  root.setAttribute("data-svv2-locale", locale);
  const localeRoutes = resolveLocaleRouteMap(root);
  const routePageId = parseViewerV2WorkbenchPageId(root.dataset.workbenchPage) || "code";
  const workbenchPageRoutes = localeRoutes[locale];

  const [monaco, manifest] = await Promise.all([loadMonacoFromCdn(), loadManifest(versionDir)]);
  const catalog = await loadUnityLanguageCatalog(manifest);
  const quickStartGroups = buildQuickStartGroups(manifest.files);
  const deepLink = parseDeepLinkStateFromUrl();
  const deepLinkHelpDocId = parseHelpDocIdFromUrl();
  const preloadedHelpCatalog = parsePreloadedHelpCatalog(root, locale);
  const helpCatalog = preloadedHelpCatalog || await loadHelpCatalogFallback(locale);
  const helpDocsById = new Map<string, ViewerHelpDoc>();
  for (const section of helpCatalog.sections) {
    for (const doc of section.docs) {
      helpDocsById.set(doc.docId, doc);
    }
  }
  let activeHelpDocId = deepLinkHelpDocId && helpDocsById.has(deepLinkHelpDocId)
    ? deepLinkHelpDocId
    : (helpCatalog.sections.flatMap((section) => section.docs)[0]?.docId || null);
  const preciseBranchTrackingEnabled = resolvePreciseBranchTrackingEnabled(root);
  const dimInactiveSemanticTokens = resolveInactiveSemanticDimmingEnabled(root);
  const dimInactiveBranchRanges = resolveInactiveBranchRangeDimmingEnabled(root);
  const storedHighlightMacroSettings = readStoredHighlightMacroSettings();

  registerShaderV2Languages(monaco, catalog, {
    dimInactiveSemanticTokens,
  });
  const layout = mountViewerV2Layout(root, locale);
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
  if (routePageId === "edit") {
    // Pre-sync UI mode before first render pass to avoid initial "View" flash on Workspaces route.
    uiState.isEditable = true;
  }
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
    catalog,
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
    projectSymbolHydrationInFlight: false,
    projectSymbolCount: 0,
    projectReferenceCount: 0,
    projectChunkCount: 0,
    projectIndexEntries: [],
    indexQueryCache: createSymbolIndexQueryCache(),
    indexKindOptions: ["all"],
    indexKindOptionsRenderKey: "",
    indexQuery: "",
    indexKindFilter: "all",
    projectConfigEpoch: 0,
    projectConfigInFlight: false,
    semanticTokenCacheByFileId: new Map(),
    preciseBranchTrackingEnabled,
    inactiveSemanticDimmingEnabled: dimInactiveSemanticTokens,
    inactiveBranchRangeDimmingEnabled: dimInactiveBranchRanges,
    highlightSettingsPopoverOpen: false,
    highlightMacroPresetId: storedHighlightMacroSettings.presetId,
    highlightEnabledMacros: new Set(storedHighlightMacroSettings.enabledMacros),
    highlightSavedCustomMacros: new Set(storedHighlightMacroSettings.savedCustomMacros),
    highlightContextMacros: [],
    highlightContextSourceFileIds: [],
    highlightAnalysisBusy: false,
    highlightAnalysisPopupTimerId: null,
    highlightAnalysisPopupShownAt: 0,
    highlightAnalysisPopupVisible: false,
    highlightAnalysisProgressToken: null,
    highlightAnalysisPreloadStepCount: 0,
    highlightAnalysisRecursiveVisitCount: 0,
    highlightAnalysisWarmupRunner: null,
    highlightAnalysisWarmupPendingFileId: null,
    highlightAnalysisWarmedKeyByFileId: new Map(),
    inactiveBranchRangesByFileId: new Map(),
    inactiveBranchRangeDecorationIdsByFileId: new Map(),
    codeZoomPercent: initialZoomPercent,
    navBack: [],
    navForward: [],
    currentNav: null,
    tabCursorByFileId: new Map(),
    workspaceClipboard: null,
    workspaceSelectedEntryKeys: new Set<VirtualWorkspaceEntryKey>([
      toWorkspaceFolderSelectionKey(virtualWorkspace.selectedFolderPath || virtualWorkspace.rootPath),
    ]),
    workspaceSelectionAnchorKey: toWorkspaceFolderSelectionKey(
      virtualWorkspace.selectedFolderPath || virtualWorkspace.rootPath,
    ),
    workspaceEditModeInitialized: false,
    quickStartGroups,
    graphSelectedFileId: null,
    graphBootstrapped: false,
    graphBootstrapPromise: null,
    docsTocEntries: [],
    docsTocActiveId: null,
    docsTocResizeObserver: null,
  };
  state.root.dataset.preciseBranchTracking = state.preciseBranchTrackingEnabled ? "true" : "false";
  state.root.dataset.semanticInactiveDimming = isEffectiveInactiveSemanticDimmingEnabled(state) ? "true" : "false";
  state.root.dataset.inactiveBranchRangeDimming = isEffectiveInactiveBranchRangeDimmingEnabled(state) ? "true" : "false";
  rememberSavedCustomHighlightMacros(state, state.highlightEnabledMacros);
  syncHighlightSettingsUi(state);
  await state.lsClient.request("setPreprocessSnapshotCacheDebugMode", {
    verifyPersistedPreciseSnapshots: isPreprocessSnapshotVerifyDebugEnabled(),
  });
  await state.lsClient.request("setHighlightAnalysisMode", {
    preciseBranchTracking: state.preciseBranchTrackingEnabled,
  });
  await state.lsClient.request("setExternalMacros", {
    enabledMacros: getEnabledHighlightMacroList(state),
    progressToken: null,
  });
  void refreshTopbarCounter(state.layout.topbarCounterEl);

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
      setStatus(state, text(state, "status.workspace.sharedRestored", { count: restored.fileCount }));
    } else {
      console.warn("[shader-viewer-v2] workspace share payload decode failed");
    }
  } else if (deepLink.pageId) {
    state.workbenchState.activePageId = deepLink.pageId;
  }
  syncActivePageRoutePath(state);

  registerVirtualWorkspaceFiles(state);
  const hasExplicitDeepLinkLocation = !!preferredDeepLinkFileId || !!deepLink.line || !!deepLink.col || !!deepLink.workspacePayload;
  if (!hasExplicitDeepLinkLocation && isEditorWorkbenchPageId(state.workbenchState.activePageId)) {
    const savedSession = readWorkbenchSessionSnapshot(state, state.workbenchState.activePageId);
    if (savedSession) {
      restoreWorkbenchSessionSnapshot(state, savedSession);
    }
  }
  rebuildAllVirtualIncludeEdges(state);
  state.includeTargetsBySource = buildIncludeTargetsMap(composeIncludeGraph(state));

  lsClient.onDiagnostics((fileId, diagnostics) => {
    state.inactiveBranchRangesByFileId.delete(fileId);
    state.diagnosticsByFileId.set(fileId, diagnostics);
    applyDiagnosticsForFile(state, fileId);
    if (fileId === state.documentState.currentFileId) {
      void refreshInactiveBranchRangeDecorationsForFile(state, fileId, { forceRequest: true });
    }
  });
  lsClient.onHighlightAnalysisProgress((payload: LSHighlightAnalysisProgressPayload) => {
    if (!payload.progressToken || payload.progressToken !== state.highlightAnalysisProgressToken) {
      return;
    }
    state.highlightAnalysisRecursiveVisitCount = Math.max(0, Math.floor(Number(payload.recursiveVisitCount || 0)));
    if (state.highlightAnalysisPopupVisible) {
      syncHighlightAnalysisLoadingPopup(state);
    }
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
  registerDocsTocResizeObserver(state);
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
  const hasExplicitLocationRequest = !!preferredDeepLinkFileId || !!deepLink.line || !!deepLink.col;
  const preferredTabFileId = state.workbenchState.activeTabFileId && state.documentState.filesById.has(state.workbenchState.activeTabFileId)
    ? state.workbenchState.activeTabFileId
    : (state.workbenchState.openTabFileIds.find((fileId) => state.documentState.filesById.has(fileId)) || null);
  // Workspaces should start with no forced file open unless URL/session explicitly requested one.
  const shouldAutoOpenInitialFile = hasExplicitLocationRequest || !!preferredTabFileId;
  const initialFileId = shouldAutoOpenInitialFile
    ? (preferredTabFileId || resolveInitialFileId(state, preferredDeepLinkFileId))
    : null;

  if (initialFileId) {
    await openFile(state, initialFileId, deepLink.line || undefined, deepLink.col || undefined);
    applyAllKnownDiagnostics(state);
  } else {
    if (state.workbenchState.activePageId === "code") {
      activateQuickStartTab(state, { ensureTab: true });
      setStatus(state, text(state, "quickstart.tab.label"));
    } else {
      renderTabStrip(state);
      renderFilesList(state, null);
      syncActiveFileQueryParam(state, null);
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
