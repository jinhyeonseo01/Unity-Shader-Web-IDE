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
import {
  loadProjectSymbolsWithCache,
  type ViewerV2SymbolLoadMessages,
  type ViewerV2SymbolLoadProgress,
} from "./symbol-index-loader";
import {
  buildFileStatusMessage,
  buildLoadingPopupContent,
  hideLoadingPopup as hideLoadingPopupUi,
  setLoadingPopup,
} from "./viewer/loading-status";
import { getViewerV2Text, getViewerV2WorkbenchPages, type ViewerV2Locale } from "./i18n";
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
import {
  getViewerHelpCatalog,
  type ViewerHelpCatalog,
  type ViewerHelpDoc,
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
import {
  dispatchShaderRefGraphSetRoot,
} from "./graph/events";

type MonacoLike = any;

type ViewerV2NavigationEntry = {
  fileId: string;
  line: number;
  col: number;
};

type ViewerV2TabCursor = {
  line: number;
  col: number;
};

type WorkbenchSessionSnapshotV1 = {
  schemaVersion: "1";
  pageId: ViewerV2WorkbenchPageId;
  openTabFileIds: string[];
  activeTabFileId: string | null;
  tabCursorByFileId: Record<string, ViewerV2TabCursor>;
  updatedAt: string;
};

type ViewerV2LocaleRouteMap = Record<ViewerV2Locale, Record<ViewerV2WorkbenchPageId, string>>;

type QuickStartGroup = {
  kind: "shader" | "hlsl" | "compute" | "fullscreen" | "ui" | "cg";
  fileIds: string[];
};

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
const INACTIVE_SEMANTIC_DIM_STORAGE_KEY = "shader-viewer-v2.editor.dimInactiveSemantic.v1";
const DEFAULT_INACTIVE_SEMANTIC_DIMMING = false;
const WORKBENCH_SESSION_STORAGE_KEY_PREFIX = "shader-viewer-v2.workbench-session.v1";
const WORKSPACE_FILE_EXTENSIONS = listVirtualWorkspaceSupportedExtensions();
const WORKSPACE_IMPORT_EXTENSIONS = new Set<string>(WORKSPACE_FILE_EXTENSIONS);
const QUICK_START_TAB_ID = "__svv2_quick_start__";
const INDEX_PAGE_MAX_VISIBLE_RESULTS = 420;
const DEFINITION_NAV_DEBUG_STORAGE_KEY = "shader-viewer-v2.debug.definitionNavigation.v1";
const DEFINITION_NAV_COMMAND_IDS = [
  "editor.action.revealDefinition",
  "editor.action.revealDefinitionAside",
  "editor.action.revealDeclaration",
  "editor.action.revealDeclarationAside",
  "editor.action.goToDeclaration",
  "editor.action.openDeclarationToTheSide",
] as const;
let definitionNavigationDebugEnabledCache: boolean | null = null;

function toLowerPath(path: string): string {
  return String(path || "").replace(/\\/g, "/").toLowerCase();
}

function getFileExtension(fileId: string): string {
  const normalized = toLowerPath(fileId);
  const dot = normalized.lastIndexOf(".");
  return dot >= 0 ? normalized.slice(dot) : "";
}

function buildQuickStartGroups(files: ViewerV2Manifest["files"]): QuickStartGroup[] {
  const used = new Set<string>();
  const shader: string[] = [];
  const hlsl: string[] = [];
  const compute: string[] = [];
  const fullscreen: string[] = [];
  const ui: string[] = [];
  const cg: string[] = [];

  const pick = (bucket: string[], predicate: (fileId: string) => boolean): void => {
    const entry = files.find((file) => {
      const fileId = file.fileId;
      return !used.has(fileId) && predicate(fileId);
    });
    if (!entry) return;
    used.add(entry.fileId);
    bucket.push(entry.fileId);
  };

  const fillByExtension = (bucket: string[], extList: string[], maxCount: number): void => {
    for (const file of files) {
      if (bucket.length >= maxCount) break;
      const fileId = file.fileId;
      if (used.has(fileId)) continue;
      const ext = getFileExtension(fileId);
      if (!extList.includes(ext)) continue;
      used.add(fileId);
      bucket.push(fileId);
    }
  };

  const fillByPredicate = (bucket: string[], predicate: (fileId: string) => boolean, maxCount: number): void => {
    for (const file of files) {
      if (bucket.length >= maxCount) break;
      const fileId = file.fileId;
      if (used.has(fileId)) continue;
      if (!predicate(fileId)) continue;
      used.add(fileId);
      bucket.push(fileId);
    }
  };

  const pickByRegexList = (bucket: string[], patterns: RegExp[]): void => {
    for (const pattern of patterns) {
      pick(bucket, (fileId) => pattern.test(fileId));
    }
  };

  // Prefer representative files first so quick-start stays stable and useful across versions.
  pickByRegexList(fullscreen, [
    /<URP>\/Shaders\/PostProcessing\/FinalPost\.shader$/i,
    /<URP>\/Shaders\/PostProcessing\/UberPost\.shader$/i,
    /<URP>\/Shaders\/PostProcessing\/TemporalAA\.shader$/i,
    /<URP>\/Shaders\/Utils\/Blit\.shader$/i,
    /<URP>\/Shaders\/Utils\/CoreBlit\.shader$/i,
    /<URP>\/ShaderLibrary\/Debug\/DebuggingFullscreen\.hlsl$/i,
  ]);
  fillByPredicate(
    fullscreen,
    (fileId) => /postprocessing|fullscreen|(?:^|\/)blit/i.test(fileId) && /\.(shader|hlsl|hlsli)$/i.test(fileId),
    8,
  );

  pickByRegexList(ui, [
    /<URP>\/Shaders\/2D\/Sprite-Lit-Default\.shader$/i,
    /<URP>\/Shaders\/2D\/Sprite-Unlit-Default\.shader$/i,
    /<URP>\/Shaders\/2D\/Sprite-Mask\.shader$/i,
    /<URP>\/Shaders\/2D\/Shadow2D-Shadow-Sprite\.shader$/i,
    /<URP>\/Shaders\/2D\/Shadow2D-Unshadow-Sprite\.shader$/i,
    /<URP>\/Shaders\/2D\/Include\/SpriteMaskShared\.hlsl$/i,
  ]);
  fillByPredicate(
    ui,
    (fileId) => /\/2d\//i.test(fileId) && /\.(shader|hlsl|hlsli)$/i.test(fileId),
    6,
  );

  fillByExtension(cg, [".cg", ".cginc"], 4);

  pickByRegexList(shader, [
    /<URP>\/Shaders\/Lit\.shader$/i,
    /<URP>\/Shaders\/SimpleLit\.shader$/i,
    /<URP>\/Shaders\/Unlit\.shader$/i,
    /<URP>\/Shaders\/ComplexLit\.shader$/i,
    /<URP>\/Shaders\/BakedLit\.shader$/i,
    /<URP>\/Shaders\/Particles\/ParticlesLit\.shader$/i,
    /<URP>\/Shaders\/Particles\/ParticlesSimpleLit\.shader$/i,
    /<URP>\/Shaders\/Particles\/ParticlesUnlit\.shader$/i,
    /<URP>\/Shaders\/Terrain\/TerrainLit\.shader$/i,
    /<URP>\/Shaders\/Utils\/ScreenSpaceAmbientOcclusion\.shader$/i,
  ]);
  fillByExtension(shader, [".shader"], 10);

  pickByRegexList(hlsl, [
    /<URP>\/Shaders\/ShadowCasterPass\.hlsl$/i,
    /<URP>\/Shaders\/DepthOnlyPass\.hlsl$/i,
    /<URP>\/Shaders\/DepthNormalsPass\.hlsl$/i,
    /<URP>\/Shaders\/LitDepthNormalsPass\.hlsl$/i,
    /<URP>\/Shaders\/SimpleLitDepthNormalsPass\.hlsl$/i,
    /<URP>\/Shaders\/UnlitDepthNormalsPass\.hlsl$/i,
    /<URP>\/ShaderLibrary\/SSAO\.hlsl$/i,
    /<URP>\/ShaderLibrary\/Core\.hlsl$/i,
    /<URP>\/ShaderLibrary\/Lighting\.hlsl$/i,
    /<URP>\/ShaderLibrary\/Shadows\.hlsl$/i,
    /<URP>\/ShaderLibrary\/BRDF\.hlsl$/i,
    /<URP>\/ShaderLibrary\/Input\.hlsl$/i,
    /<URP>\/ShaderLibrary\/SurfaceInput\.hlsl$/i,
    /<URP>\/ShaderLibrary\/RealtimeLights\.hlsl$/i,
    /<URP>\/ShaderLibrary\/GlobalIllumination\.hlsl$/i,
    /<URP>\/ShaderLibrary\/SpaceTransforms\.hlsl$/i,
    /<URP>\/ShaderLibrary\/UnityInput\.hlsl$/i,
    /<URP>\/Shaders\/LitInput\.hlsl$/i,
    /<URP>\/Shaders\/SimpleLitInput\.hlsl$/i,
    /<URP>\/Shaders\/UnlitInput\.hlsl$/i,
    /<CORE>\/ShaderLibrary\/Common\.hlsl$/i,
    /<CORE>\/ShaderLibrary\/Color\.hlsl$/i,
  ]);
  fillByExtension(hlsl, [".hlsl", ".hlsli", ".cginc"], 12);

  pick(compute, (fileId) => /(?:^|\/).*\.compute$/i.test(fileId));
  fillByExtension(compute, [".compute"], 3);

  return [
    { kind: "shader", fileIds: shader },
    { kind: "hlsl", fileIds: hlsl },
    { kind: "fullscreen", fileIds: fullscreen },
    { kind: "ui", fileIds: ui },
    { kind: "cg", fileIds: cg },
    { kind: "compute", fileIds: compute },
  ];
}

function isQuickStartTabId(fileId: string | null | undefined): boolean {
  return String(fileId || "") === QUICK_START_TAB_ID;
}

function normalizeRoutePath(pathname: string): string {
  const normalized = String(pathname || "").trim().replace(/\\/g, "/");
  if (!normalized) return "/";
  const withLeadingSlash = normalized.startsWith("/") ? normalized : `/${normalized}`;
  const noTrailingSlash = withLeadingSlash.replace(/\/+$/, "");
  return `${noTrailingSlash || "/"}/`;
}

function parseViewerLocale(value: unknown): ViewerV2Locale {
  const normalized = String(value || "").trim().toLowerCase();
  if (normalized === "en" || normalized === "en-us" || normalized === "en-gb") return "en";
  if (normalized === "zh" || normalized === "zh-cn" || normalized === "zh-hans") return "zh";
  if (normalized === "ja" || normalized === "ja-jp") return "ja";
  return "ko";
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

function toWorkbenchSessionStorageKey(
  versionDir: string,
  pageId: ViewerV2WorkbenchPageId,
): string {
  return `${WORKBENCH_SESSION_STORAGE_KEY_PREFIX}:${String(versionDir || "")}:${pageId}`;
}

function normalizeTabCursor(line: number, col: number): ViewerV2TabCursor {
  return {
    line: Math.max(1, Math.floor(Number(line || 1))),
    col: Math.max(1, Math.floor(Number(col || 1))),
  };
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
): WorkbenchSessionSnapshotV1 {
  captureActiveEditorCursor(state);
  const dedupedOpenTabFileIds: string[] = [];
  const seen = new Set<string>();
  for (const fileId of state.workbenchState.openTabFileIds) {
    if (seen.has(fileId)) continue;
    if (!isWorkbenchTabFileRestorable(state, pageId, fileId)) continue;
    seen.add(fileId);
    dedupedOpenTabFileIds.push(fileId);
  }
  const activeTabFileId = state.workbenchState.activeTabFileId
    && isWorkbenchTabFileRestorable(state, pageId, state.workbenchState.activeTabFileId)
    ? state.workbenchState.activeTabFileId
    : (dedupedOpenTabFileIds[0] || null);
  const tabCursorByFileId: Record<string, ViewerV2TabCursor> = {};
  for (const [fileId, cursor] of state.tabCursorByFileId.entries()) {
    if (!isWorkbenchTabFileRestorable(state, pageId, fileId)) continue;
    tabCursorByFileId[fileId] = normalizeTabCursor(cursor.line, cursor.col);
  }
  return {
    schemaVersion: "1",
    pageId,
    openTabFileIds: dedupedOpenTabFileIds,
    activeTabFileId,
    tabCursorByFileId,
    updatedAt: new Date().toISOString(),
  };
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
): WorkbenchSessionSnapshotV1 | null {
  if (!isEditorWorkbenchPageId(pageId)) return null;
  const key = toWorkbenchSessionStorageKey(state.manifest.versionDir, pageId);
  const raw = safeSessionStorageGet(key);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<WorkbenchSessionSnapshotV1> | null;
    if (!parsed || parsed.schemaVersion !== "1" || parsed.pageId !== pageId) return null;
    const openTabFileIds = Array.isArray(parsed.openTabFileIds)
      ? parsed.openTabFileIds.filter((fileId) => typeof fileId === "string")
      : [];
    const activeTabFileId = typeof parsed.activeTabFileId === "string" ? parsed.activeTabFileId : null;
    const tabCursorByFileId = typeof parsed.tabCursorByFileId === "object" && parsed.tabCursorByFileId
      ? parsed.tabCursorByFileId
      : {};
    return {
      schemaVersion: "1",
      pageId,
      openTabFileIds,
      activeTabFileId,
      tabCursorByFileId: tabCursorByFileId as Record<string, ViewerV2TabCursor>,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : "",
    };
  } catch {
    return null;
  }
}

function restoreWorkbenchSessionSnapshot(
  state: RuntimeState,
  snapshot: WorkbenchSessionSnapshotV1,
): boolean {
  if (!snapshot || !isEditorWorkbenchPageId(snapshot.pageId)) return false;
  const openTabFileIds: string[] = [];
  const seen = new Set<string>();
  for (const fileId of snapshot.openTabFileIds || []) {
    if (typeof fileId !== "string") continue;
    if (seen.has(fileId)) continue;
    if (!isWorkbenchTabFileRestorable(state, snapshot.pageId, fileId)) continue;
    seen.add(fileId);
    openTabFileIds.push(fileId);
  }
  const activeTabFileId = snapshot.activeTabFileId
    && isWorkbenchTabFileRestorable(state, snapshot.pageId, snapshot.activeTabFileId)
    ? snapshot.activeTabFileId
    : (openTabFileIds[0] || null);

  state.tabCursorByFileId.clear();
  for (const [fileId, rawCursor] of Object.entries(snapshot.tabCursorByFileId || {})) {
    if (!isWorkbenchTabFileRestorable(state, snapshot.pageId, fileId)) continue;
    const line = Number((rawCursor as any)?.line);
    const col = Number((rawCursor as any)?.col);
    if (!Number.isFinite(line) || !Number.isFinite(col)) continue;
    state.tabCursorByFileId.set(fileId, normalizeTabCursor(line, col));
  }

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

function text(
  state: RuntimeState,
  key: Parameters<typeof getViewerV2Text>[1],
  params?: Record<string, string | number>,
): string {
  return getViewerV2Text(state.locale, key, params);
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
  if (options?.ensureTab !== false) {
    ensureTabFileOpen(state.workbenchState.openTabFileIds, QUICK_START_TAB_ID);
  }
  state.workbenchState.activeTabFileId = QUICK_START_TAB_ID;
  state.documentState.currentFileId = null;
  state.currentNav = null;
  state.editor.setModel(null);
  renderOutlinePanel({
    outline: [],
    listEl: state.layout.outlineListEl,
    emptyText: getViewerV2Text(state.locale, "outline.empty"),
    onSelect: () => {},
  });
  renderTabStrip(state);
  renderFilesList(state, null);
  syncActiveFileQueryParam(state, null);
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
  indicator.textContent = getViewerV2Text(state.locale, "layout.symbols.loading");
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
  ensureGraphRootDataset(state);
  syncActiveFileQueryParam(state, fileId);

  setFileStatus(state, fileId, model.getLineCount());
  applyDiagnosticsForFile(state, fileId);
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
  setLoadingPopup(
    state.layout,
    getViewerV2Text(state.locale, "loading.popup.projectTitle"),
    getViewerV2Text(state.locale, "layout.loading.detail"),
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
    hideLoadingPopupUi(state.layout);
    syncProjectSymbolUiState(state);

    const sourceLabel = loaded.source === "schema-4.0"
      ? text(state, "status.symbol.source.chunks", { count: loaded.chunkCount })
      : loaded.source;
    setStatus(state, text(state, "status.symbol.ready", {
      symbolCount: loaded.symbolCount,
      referenceCount: loaded.referenceCount,
      sourceLabel,
    }));
    if (isEditorEditableContext(state)) {
      void refreshDiagnosticsForOpenDocuments(state);
    }
    window.requestAnimationFrame(() => {
      refreshSemanticTokensForActiveModel(state);
    });
    scheduleActiveFileStatusRefresh(state, 1400);
  } catch (error) {
    applyProjectSymbolHydrationFailure(state);
    hideLoadingPopupUi(state.layout);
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
      provideDefinition: async (model: any, position: any) => {
        const fileId = tryGetModelFileId(model, "definition");
        if (!fileId) return [];
        const locations = await resolveDefinitionLocationsAtPosition(state, fileId, position, {
          source: "provider-definition",
          preloadIncludes: true,
          flushPendingUpdate: true,
        });
        return resolveMonacoLocations(locations);
      },
    });

    monaco.languages.registerReferenceProvider(languageId, {
      provideReferences: async (model: any, position: any) => {
        const fileId = tryGetModelFileId(model, "references");
        if (!fileId) return [];
        await preloadIncludeDocumentsForFile(state, fileId);
        await flushPendingDocumentUpdate(state, fileId);
        const locations = await state.lsClient.request("getReferences", {
          fileId,
          position: toWorkerPosition(position),
        });
        return resolveMonacoLocations(locations);
      },
    });

    monaco.languages.registerHoverProvider(languageId, {
      provideHover: async (model: any, position: any) => {
        const fileId = tryGetModelFileId(model, "hover");
        if (!fileId) return null;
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
        const fileId = tryGetModelFileId(model, "completion");
        if (!fileId) return { suggestions: [] };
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
        const fileId = tryGetModelFileId(model, "signature-help");
        if (!fileId) return { value: null, dispose: () => {} };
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
      provideDocumentSemanticTokens: async (model: any) => {
        const fileId = tryGetModelFileId(model, "semantic-tokens");
        if (!fileId) {
          return { data: new Uint32Array() };
        }
        const requestEpoch = state.projectConfigEpoch;
        const requestVersion = state.modelVersionByFileId.get(fileId) || 1;
        const requestUri = String(model?.uri || "");
        try {
          const semantic = await state.lsClient.request("getSemanticTokens", { fileId });
          const encoded = encodeSemanticTokens(semantic);
          const currentVersion = state.modelVersionByFileId.get(fileId) || 1;
          const currentFileIdByUri = state.modelFileIdByUri.get(requestUri) || fileId;
          const stale = state.projectConfigInFlight
            || requestEpoch !== state.projectConfigEpoch
            || requestVersion !== currentVersion
            || currentFileIdByUri !== fileId;
          if (stale) {
            return {
              data: state.semanticTokenCacheByFileId.get(fileId) || new Uint32Array(),
            };
          }
          state.semanticTokenCacheByFileId.set(fileId, encoded);
          return {
            data: encoded,
          };
        } catch (error) {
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
  fileId: string,
  position: { lineNumber: number; column: number },
  options?: {
    source?: DefinitionNavigationSource;
    preloadIncludes?: boolean;
    flushPendingUpdate?: boolean;
  },
): Promise<ViewerV2Location[]> {
  const source = options?.source || "provider-definition";
  const preloadIncludes = options?.preloadIncludes !== false;
  const flushPendingUpdate = options?.flushPendingUpdate !== false;
  if (preloadIncludes) {
    await preloadIncludeDocumentsForFile(state, fileId);
  }
  if (flushPendingUpdate) {
    await flushPendingDocumentUpdate(state, fileId);
  }
  const locations = await state.lsClient.request("getDefinitions", {
    fileId,
    position: toWorkerPosition(position),
  });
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
    const locations = await resolveDefinitionLocationsAtPosition(state, fileId, position, {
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
    persistWorkbenchSessionSnapshot(state);
    const url = buildLanguageSwitchUrl(state, nextLocale);
    window.location.assign(url);
  });

  state.layout.featureNavEl.addEventListener("click", (event) => {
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
    state.indexQuery = state.layout.indexSearchInputEl.value || "";
    if (!isIndexPageActive(state)) return;
    renderIndexPage(state);
  });

  state.layout.indexKindSelectEl.addEventListener("change", () => {
    state.indexKindFilter = state.layout.indexKindSelectEl.value || "all";
    if (!isIndexPageActive(state)) return;
    renderIndexPage(state);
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
    if (!model) return;
    const fileId = getModelFileId(state, model);
    state.documentState.currentFileId = fileId;
    setFileStatus(state, fileId, model.getLineCount());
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
  const dimInactiveSemanticTokens = resolveInactiveSemanticDimmingEnabled(root);

  registerShaderV2Languages(monaco, catalog, { dimInactiveSemanticTokens });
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

  void requestProjectSymbolHydration(state);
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
