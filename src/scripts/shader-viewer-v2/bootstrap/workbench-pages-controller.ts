import { getViewerV2Text, getViewerV2WorkbenchPages, type ViewerV2Locale } from "../i18n";
import { renderFeatureNav } from "../ui/feature-nav";
import { renderFilesPanel } from "../ui/files-panel";
import { renderOutlinePanel } from "../ui/outline-panel";
import { renderTopTabs } from "../ui/top-tabs";
import { renderDocsSitemap } from "../ui/docs-sitemap";
import {
  renderSymbolIndexEntries,
  type ViewerV2IndexSymbolEntry,
} from "../ui/symbol-index-page";
import { querySymbolIndex } from "../index/symbol-index-query";
import type { ViewerHelpDoc } from "../docs/help-doc-types";
import { hideDocsToc, renderDocsToc, resetDocsTocState, syncDocsTocActiveFromScroll } from "../docs/toc";
import { copyText } from "../../shared/clipboard";
import {
  SHARE_PAGE_QUERY_PARAM,
  SHARE_WORKSPACE_QUERY_PARAM,
} from "../workspace/share-link";
import {
  isEditorWorkbenchPageId,
  resolveViewerV2WorkbenchPageMode,
  type ViewerV2WorkbenchPageId,
  type ViewerV2WorkbenchSurfaceMode,
} from "../state/workbench-state";
import {
  normalizeTabCursor,
  safeSessionStorageGet,
  safeSessionStorageSet,
  toWorkbenchSessionStorageKey,
  type WorkbenchSessionSnapshotV1,
} from "../state/session-storage";
import {
  buildWorkbenchSessionSnapshot as buildWorkbenchSessionSnapshotCore,
  parseWorkbenchSessionSnapshot as parseWorkbenchSessionSnapshotCore,
  restoreWorkbenchSessionSnapshot as restoreWorkbenchSessionSnapshotCore,
} from "../state/workbench-session";
import { ensureTabFileOpen, moveTabFileToEnd, reorderTabFiles } from "../state/tab-strip-state";
import { dispatchShaderRefGraphSetRoot } from "../graph/events";
import { QUICK_START_TAB_ID, isQuickStartTabId, type QuickStartGroup } from "./quick-start";
import type { RuntimeState, ViewerV2NavigationEntry } from "./runtime-state";
import {
  INDEX_PAGE_MAX_VISIBLE_RESULTS,
} from "./constants";
import { normalizeRoutePath, resolveConfiguredSiteOrigin } from "./routing";
import type { WorkspaceRuntimeController } from "./workspace-runtime-controller";
import { traceRuntime } from "../runtime-trace";

type TextFn = (
  state: RuntimeState,
  key: string,
  params?: Record<string, string | number>,
) => string;

type NavigateToEntryFn = (
  state: RuntimeState,
  entry: ViewerV2NavigationEntry,
  options?: { trackHistory?: boolean; clearForward?: boolean },
) => Promise<void>;

export type WorkbenchPagesControllerDeps = {
  text: TextFn;
  setStatus: (state: RuntimeState, text: string) => void;
  openFile: (state: RuntimeState, fileId: string, focusLine?: number, focusCol?: number) => Promise<void>;
  navigateToEntry: NavigateToEntryFn;
  applyEditorModeState: (state: RuntimeState, announce?: boolean) => void;
  applyAllKnownDiagnostics: (state: RuntimeState) => void;
  requestProjectSymbolHydration: (state: RuntimeState) => Promise<void>;
  triggerFileDownload: (fileName: string, content: string, mimeType?: string) => void;
  setHighlightPopoverOpen: (open: boolean) => void;
  syncHighlightUi: () => void;
  refreshHighlightInactiveRanges: () => Promise<void>;
  updateNavigationButtons: () => void;
  applyPanelCollapseState: (state: RuntimeState) => void;
  workspace: WorkspaceRuntimeController;
};

export type WorkbenchPagesController = {
  syncUi: () => void;
  registerUiBindings: () => void;
  renderTabStrip: () => void;
  renderFilesList: (activeFileId: string | null) => void;
  syncActivePageRoutePath: () => void;
  syncActiveFileQueryParam: (fileId: string | null) => void;
  captureActiveEditorCursor: () => void;
  persistSessionSnapshot: (pageId?: ViewerV2WorkbenchPageId) => void;
  readSessionSnapshot: (pageId: ViewerV2WorkbenchPageId) => WorkbenchSessionSnapshotV1<ViewerV2WorkbenchPageId> | null;
  restoreSessionSnapshot: (snapshot: WorkbenchSessionSnapshotV1<ViewerV2WorkbenchPageId>) => boolean;
  activateQuickStartTab: (options?: { ensureTab?: boolean; focusEditor?: boolean }) => void;
  handleFileOpened: (fileId: string | null) => void;
  closeFileTab: (fileId: string) => Promise<void>;
  applyWorkbenchPageState: () => void;
  syncProjectSymbolUiState: () => void;
  focusFilesSearch: () => void;
  activateWorkspacePageForEditing: (fileId?: string) => boolean;
  isEditWorkspacePageActive: () => boolean;
};

function toFileLabel(fileId: string): string {
  const normalized = String(fileId || "").replace(/\\/g, "/");
  const segments = normalized.split("/");
  return segments[segments.length - 1] || fileId;
}

export function createWorkbenchPagesController(
  state: RuntimeState,
  deps: WorkbenchPagesControllerDeps,
): WorkbenchPagesController {
  function getActiveWorkbenchRoutePath(): string {
    return state.workbenchPageRoutes[state.workbenchState.activePageId];
  }

  function getWorkbenchSurfaceMode(): ViewerV2WorkbenchSurfaceMode {
    return resolveViewerV2WorkbenchPageMode(state.workbenchState.activePageId).surfaceMode;
  }

  function isEditWorkspacePageActive(): boolean {
    return state.workbenchState.activePageId === "edit";
  }

  function isIndexPageActive(): boolean {
    return getWorkbenchSurfaceMode() === "index";
  }

  function isGraphPageActive(): boolean {
    return getWorkbenchSurfaceMode() === "graph";
  }

  function isDocsPageActive(): boolean {
    return getWorkbenchSurfaceMode() === "docs";
  }

  function buildWorkbenchNavigationUrl(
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

  function syncActivePageRoutePath(): void {
    const before = window.location.href;
    const targetPath = normalizeRoutePath(getActiveWorkbenchRoutePath());
    const currentUrl = new URL(window.location.href);
    const currentPath = normalizeRoutePath(currentUrl.pathname);
    currentUrl.searchParams.delete(SHARE_PAGE_QUERY_PARAM);
    if (!isDocsPageActive()) {
      currentUrl.searchParams.delete("doc");
    }
    if (currentPath !== targetPath) {
      currentUrl.pathname = targetPath;
    }
    const next = currentUrl.toString();
    if (next === before) return;
    window.history.replaceState(window.history.state, "", next);
  }

  function syncActiveFileQueryParam(fileId: string | null): void {
    const before = window.location.href;
    const currentUrl = new URL(window.location.href);
    const targetPath = normalizeRoutePath(getActiveWorkbenchRoutePath());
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

  function isWorkbenchTabFileRestorable(
    pageId: ViewerV2WorkbenchPageId,
    fileId: string,
  ): boolean {
    if (isQuickStartTabId(fileId)) {
      return pageId === "code";
    }
    return state.documentState.filesById.has(fileId);
  }

  function captureActiveEditorCursor(): void {
    const model = state.editor.getModel();
    const position = state.editor.getPosition();
    if (!model || !position) return;
    try {
      const fileId = state.modelFileIdByUri.get(String(model.uri || ""));
      if (!fileId) return;
      state.tabCursorByFileId.set(fileId, normalizeTabCursor(position.lineNumber, position.column));
    } catch {
      // Ignore unmapped model while editor/model transitions are in-flight.
    }
  }

  function buildWorkbenchSessionSnapshot(
    pageId: ViewerV2WorkbenchPageId,
  ): WorkbenchSessionSnapshotV1<ViewerV2WorkbenchPageId> {
    captureActiveEditorCursor();
    return buildWorkbenchSessionSnapshotCore(
      pageId,
      state.workbenchState.openTabFileIds,
      state.workbenchState.activeTabFileId,
      state.tabCursorByFileId,
      (fileId) => isWorkbenchTabFileRestorable(pageId, fileId),
    );
  }

  function persistSessionSnapshot(
    pageId: ViewerV2WorkbenchPageId = state.workbenchState.activePageId,
  ): void {
    if (!isEditorWorkbenchPageId(pageId)) return;
    const key = toWorkbenchSessionStorageKey(state.manifest.versionDir, pageId);
    const snapshot = buildWorkbenchSessionSnapshot(pageId);
    safeSessionStorageSet(key, JSON.stringify(snapshot));
  }

  function readSessionSnapshot(
    pageId: ViewerV2WorkbenchPageId,
  ): WorkbenchSessionSnapshotV1<ViewerV2WorkbenchPageId> | null {
    if (!isEditorWorkbenchPageId(pageId)) return null;
    const key = toWorkbenchSessionStorageKey(state.manifest.versionDir, pageId);
    const raw = safeSessionStorageGet(key);
    if (!raw) return null;
    return parseWorkbenchSessionSnapshotCore(raw, pageId);
  }

  function normalizeNavEntry(fileId: string, line: number, col: number): ViewerV2NavigationEntry {
    return {
      fileId,
      line: Math.max(1, Math.floor(Number(line || 1))),
      col: Math.max(1, Math.floor(Number(col || 1))),
    };
  }

  function restoreSessionSnapshot(snapshot: WorkbenchSessionSnapshotV1<ViewerV2WorkbenchPageId>): boolean {
    if (!snapshot || !isEditorWorkbenchPageId(snapshot.pageId)) return false;
    const restored = restoreWorkbenchSessionSnapshotCore(
      snapshot,
      (fileId) => isWorkbenchTabFileRestorable(snapshot.pageId, fileId),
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

  function getQuickStartGroupTitle(kind: QuickStartGroup["kind"]): string {
    if (kind === "shader") return deps.text(state, "quickstart.group.shader");
    if (kind === "hlsl") return deps.text(state, "quickstart.group.hlsl");
    if (kind === "fullscreen") return deps.text(state, "quickstart.group.fullscreen");
    if (kind === "ui") return deps.text(state, "quickstart.group.ui");
    if (kind === "cg") return deps.text(state, "quickstart.group.cg");
    return deps.text(state, "quickstart.group.compute");
  }

  function renderEditorQuickStart(): void {
    const showQuickStart = state.workbenchState.activePageId === "code" && isQuickStartTabId(state.workbenchState.activeTabFileId);
    state.layout.quickStartEl.hidden = !showQuickStart;
    state.layout.editorEl.hidden = showQuickStart;
    if (!showQuickStart) {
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
    heading.textContent = deps.text(state, "quickstart.heading");
    card.appendChild(heading);

    const description = document.createElement("p");
    description.className = "shader-viewer-v2-quick-start-description";
    description.textContent = deps.text(state, "quickstart.description");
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
      label.textContent = getQuickStartGroupTitle(group.kind);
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
          void deps.openFile(state, fileId);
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
      empty.textContent = deps.text(state, "quickstart.empty");
      card.appendChild(empty);
    } else {
      card.appendChild(groupsWrap);
    }
    container.appendChild(card);
  }

  function activateQuickStartTab(options?: { ensureTab?: boolean; focusEditor?: boolean }): void {
    if (state.highlightSettingsPopoverOpen) {
      deps.setHighlightPopoverOpen(false);
    }
    captureActiveEditorCursor();
    if (options?.ensureTab !== false) {
      ensureTabFileOpen(state.workbenchState.openTabFileIds, QUICK_START_TAB_ID);
    }
    state.workbenchState.activeTabFileId = QUICK_START_TAB_ID;
    state.documentState.currentFileId = null;
    state.currentNav = null;
    state.editor.setModel(null);
    void deps.refreshHighlightInactiveRanges();
    renderOutlinePanel({
      outline: [],
      listEl: state.layout.outlineListEl,
      emptyText: getViewerV2Text(state.locale, "outline.empty"),
      onSelect: () => {},
    });
    renderTabStrip();
    renderFilesList(null);
    syncActiveFileQueryParam(null);
    if (state.highlightSettingsPopoverOpen) {
      state.highlightContextMacros = [];
      state.highlightContextSourceFileIds = [];
      deps.syncHighlightUi();
    }
    deps.updateNavigationButtons();
    if (options?.focusEditor) {
      state.editor.focus();
    }
    persistSessionSnapshot();
  }

  function updateSymbolLoadIndicator(): void {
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
    indicator.textContent = getViewerV2Text(state.locale, "status.symbol.loading.text");
    indicator.title = getViewerV2Text(state.locale, "status.symbol.loading.title");
    retryButton.hidden = true;
    retryButton.disabled = true;
  }

  function applyFilesPanelModeState(): void {
    const isEditPage = isEditWorkspacePageActive();
    const isDocsPage = isDocsPageActive();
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
    deps.workspace.updateWorkspaceSelectionBadge();
  }

  function resolveHelpDocById(docId: string | null): ViewerHelpDoc | null {
    const key = String(docId || "").trim();
    if (!key) return null;
    return state.helpDocsById.get(key) || null;
  }

  function renderActiveHelpDoc(): void {
    const active = resolveHelpDocById(state.activeHelpDocId)
      || state.helpCatalog.sections.flatMap((section) => section.docs)[0]
      || null;
    if (!active) {
      state.layout.docsContentEl.innerHTML = `<p>${deps.text(state, "docs.empty.notFound")}</p>`;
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
    if (isDocsPageActive()) {
      const url = new URL(window.location.href);
      url.searchParams.set("doc", active.docId);
      window.history.replaceState(window.history.state, "", url.toString());
    }
  }

  function ensureFileTabOpen(fileId: string): void {
    ensureTabFileOpen(state.workbenchState.openTabFileIds, fileId);
    state.workbenchState.activeTabFileId = fileId;
  }

  function reorderOpenTabs(
    draggedFileId: string,
    targetFileId: string,
    placement: "before" | "after",
  ): void {
    const changed = reorderTabFiles(state.workbenchState.openTabFileIds, draggedFileId, targetFileId, placement);
    if (!changed) return;
    renderTabStrip();
    persistSessionSnapshot();
  }

  function reorderOpenTabsToEnd(draggedFileId: string): void {
    const changed = moveTabFileToEnd(state.workbenchState.openTabFileIds, draggedFileId);
    if (!changed) return;
    renderTabStrip();
    persistSessionSnapshot();
  }

  function renderTabStrip(): void {
    const quickStartLabel = deps.text(state, "quickstart.tab.label");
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
          activateQuickStartTab({ ensureTab: false, focusEditor: true });
          return;
        }
        void deps.openFile(state, fileId);
      },
      onClose: (fileId) => {
        void closeFileTab(fileId);
      },
      onReorder: (draggedFileId, targetFileId, placement) => {
        reorderOpenTabs(draggedFileId, targetFileId, placement);
      },
      onReorderToEnd: (draggedFileId) => {
        reorderOpenTabsToEnd(draggedFileId);
      },
      labels: {
        emptyText: getViewerV2Text(state.locale, "tabs.empty"),
        closeTabTitle: getViewerV2Text(state.locale, "tabs.close.title"),
        closeTabAria: (tabLabel: string) => getViewerV2Text(state.locale, "tabs.close.aria", { label: tabLabel }),
      },
      onContextMenu: (fileId, point) => {
        deps.workspace.showViewerFileContextMenu(fileId, point);
      },
    });
    renderEditorQuickStart();
  }

  function ensureGraphRootDataset(): void {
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

  function selectGraphRootFromFilesPanel(fileId: string): void {
    if (!fileId || !state.documentState.filesById.has(fileId)) return;
    state.graphSelectedFileId = fileId;
    ensureGraphRootDataset();
    renderFilesList(fileId);
    dispatchShaderRefGraphSetRoot(state.layout.graphRootEl, {
      fileId,
      resetViewport: true,
      syncUrl: true,
      interactionBoost: true,
      historyMode: "push",
    });
  }

  async function ensureGraphPageMounted(): Promise<void> {
    ensureGraphRootDataset();
    if (state.graphBootstrapped) return;
    if (state.graphBootstrapPromise) {
      await state.graphBootstrapPromise;
      return;
    }
    state.graphBootstrapPromise = import("../../reference-graph/reference-graph")
      .then(({ mountShaderReferenceGraphs }) => {
        mountShaderReferenceGraphs([state.layout.graphRootEl]);
        state.graphBootstrapped = true;
      })
      .finally(() => {
        state.graphBootstrapPromise = null;
      });
    await state.graphBootstrapPromise;
  }

  function updateSymbolsPageState(): void {
    updateSymbolLoadIndicator();
    if (state.projectSymbolsReady) {
      state.layout.symbolsSummaryEl.textContent = deps.text(state, "layout.symbols.summary.ready", {
        symbolCount: state.projectSymbolCount,
        referenceCount: state.projectReferenceCount,
      });
      state.layout.symbolsDetailEl.textContent = deps.text(state, "layout.symbols.detail.ready", {
        chunkCount: state.projectChunkCount,
      });
      return;
    }
    if (state.projectSymbolsFailed) {
      state.layout.symbolsSummaryEl.textContent = getViewerV2Text(state.locale, "status.symbol.failed.text");
      state.layout.symbolsDetailEl.textContent = getViewerV2Text(state.locale, "status.symbol.failed.title");
      return;
    }
    state.layout.symbolsSummaryEl.textContent = getViewerV2Text(state.locale, "layout.symbols.summary.loading");
    state.layout.symbolsDetailEl.textContent = getViewerV2Text(state.locale, "layout.symbols.detail.loading");
  }

  function syncProjectSymbolUiState(): void {
    updateSymbolsPageState();
    if (isIndexPageActive()) {
      renderIndexPage();
    }
  }

  function syncIndexKindFilterOptions(): void {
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
          ? deps.text(state, "index.kind.all")
          : optionValue;
        select.appendChild(option);
      }
      state.indexKindOptionsRenderKey = renderKey;
    }
    state.indexKindFilter = options.includes(previous) ? previous : "all";
    select.value = state.indexKindFilter;
  }

  async function openIndexEntryInViewer(entry: ViewerV2IndexSymbolEntry): Promise<void> {
    if (!state.documentState.filesById.has(entry.fileId)) return;
    state.workbenchState.activePageId = "code";
    applyWorkbenchPageState();
    renderFeatureNavigation();
    syncActivePageRoutePath();
    await deps.navigateToEntry(state, {
      fileId: entry.fileId,
      line: entry.line,
      col: entry.col,
    }, {
      trackHistory: true,
      clearForward: true,
    });
  }

  function renderIndexPage(): void {
    state.layout.indexTitleEl.textContent = deps.text(state, "index.title");
    state.layout.indexDescriptionEl.textContent = deps.text(state, "index.description");
    syncIndexKindFilterOptions();

    const isLoading = !state.projectSymbolsReady && !state.projectSymbolsFailed && state.projectIndexEntries.length === 0;
    const isFailed = state.projectSymbolsFailed && state.projectIndexEntries.length === 0;

    if (isLoading) {
      state.layout.indexListEl.innerHTML = "";
      state.layout.indexSummaryEl.textContent = deps.text(state, "index.summary.loading");
      state.layout.indexEmptyEl.textContent = deps.text(state, "index.empty.loading");
      state.layout.indexEmptyEl.hidden = false;
      return;
    }

    if (isFailed) {
      state.layout.indexListEl.innerHTML = "";
      state.layout.indexSummaryEl.textContent = deps.text(state, "index.summary.failed");
      state.layout.indexEmptyEl.textContent = deps.text(state, "index.empty.failed");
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
        void openIndexEntryInViewer(entry);
      },
      getPositionLabel: (entry) => deps.text(state, "index.item.position", {
        fileId: entry.fileId,
        line: entry.line,
        col: entry.col,
      }),
      goToLabel: deps.text(state, "index.item.goTo"),
    });

    if (result.visible === 0) {
      state.layout.indexEmptyEl.textContent = deps.text(state, "index.empty.filtered");
      state.layout.indexEmptyEl.hidden = false;
    }

    const kindLabel = state.indexKindFilter === "all"
      ? deps.text(state, "index.kindLabel.all")
      : state.indexKindFilter;
    if (result.truncated) {
      state.layout.indexSummaryEl.textContent = deps.text(state, "index.summary.truncated", {
        visible: result.visible,
        matched: queryResult.matched,
        total: queryResult.total,
      });
    } else {
      state.layout.indexSummaryEl.textContent = deps.text(state, "index.summary.ready", {
        visible: result.visible,
        total: queryResult.total,
        kind: kindLabel,
      });
    }
  }

  function renderFilesList(activeFileId: string | null): void {
    const resolvedActiveFileId = isGraphPageActive()
      ? (state.graphSelectedFileId || activeFileId)
      : activeFileId;
    if (isDocsPageActive()) {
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
          renderFilesList(state.documentState.currentFileId);
          renderActiveHelpDoc();
        },
      });
      deps.workspace.updateWorkspaceSelectionBadge();
      return;
    }

    if (isEditWorkspacePageActive()) {
      deps.workspace.renderWorkspaceFilesPanel(resolvedActiveFileId);
      return;
    }

    state.layout.filesListEl.classList.remove("shader-viewer-v2-list--docs-sitemap");
    state.layout.filesListEl.classList.remove("shader-viewer-v2-list--workspace-tree");
    state.layout.filesListEl.oncontextmenu = null;
    deps.workspace.updateWorkspaceSelectionBadge();
    renderFilesPanel({
      files: state.manifest.files,
      query: state.uiState.filesQuery,
      activeFileId: resolvedActiveFileId,
      listEl: state.layout.filesListEl,
      emptyEl: state.layout.filesEmptyEl,
      quickStart: {
        title: deps.text(state, "quickstart.files.title"),
        label: deps.text(state, "quickstart.tab.label"),
        active: isQuickStartTabId(state.workbenchState.activeTabFileId),
        onSelect: () => {
          activateQuickStartTab({ ensureTab: true, focusEditor: true });
        },
      },
      onSelect: (fileId) => {
        if (isGraphPageActive()) {
          selectGraphRootFromFilesPanel(fileId);
          return;
        }
        void deps.openFile(state, fileId);
      },
      onContextMenu: (fileId, point) => {
        deps.workspace.showViewerFileContextMenu(fileId, point);
      },
    });
  }

  function renderFeatureNavigation(): void {
    renderFeatureNav({
      pages: getViewerV2WorkbenchPages(state.locale),
      activePageId: state.workbenchState.activePageId,
      pageRoutes: state.workbenchPageRoutes,
      containerEl: state.layout.featureNavEl,
    });
  }

  function buildLanguageSwitchUrl(targetLocale: ViewerV2Locale): string {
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

  function syncLanguageSelector(): void {
    const selectEl = state.layout.languageSelectEl;
    selectEl.innerHTML = "";
    const localeOrder: ViewerV2Locale[] = ["ko", "en", "zh", "ja"];
    const availableLocales = (Object.keys(state.localeRoutes) as ViewerV2Locale[])
      .sort((a, b) => localeOrder.indexOf(a) - localeOrder.indexOf(b));
    const nativeLocaleLabel: Record<ViewerV2Locale, string> = {
      ko: "한국어",
      en: "English",
      zh: "简体中文",
      ja: "日本語",
    };
    for (const locale of availableLocales) {
      const optionEl = document.createElement("option");
      optionEl.value = locale;
      optionEl.textContent = nativeLocaleLabel[locale];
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

  function buildShareUrl(): {
    url: string;
    workspaceMeta: { fileCount: number; rawBytes: number; compressedBytes: number } | null;
  } {
    const pageId = state.workbenchState.activePageId;
    const url = new URL(state.workbenchPageRoutes[pageId], resolveConfiguredSiteOrigin());
    const model = state.editor.getModel();
    const position = state.editor.getPosition();
    const currentModelFileId = model ? state.modelFileIdByUri.get(String(model.uri || "")) || null : null;
    const currentLine = Math.max(1, position?.lineNumber || 1);
    const currentCol = Math.max(1, position?.column || 1);

    if (isEditWorkspacePageActive()) {
      const share = deps.workspace.buildWorkspaceShareSnapshot();
      url.searchParams.set(SHARE_WORKSPACE_QUERY_PARAM, share.encodedPayload);
      if (share.preferredFileId) {
        url.searchParams.set("file", share.preferredFileId);
        const isCurrentFile = currentModelFileId === share.preferredFileId;
        url.searchParams.set("line", String(isCurrentFile ? currentLine : 1));
        url.searchParams.set("col", String(isCurrentFile ? currentCol : 1));
      }
      return {
        url: url.toString(),
        workspaceMeta: {
          fileCount: share.fileCount,
          rawBytes: share.rawBytes,
          compressedBytes: share.compressedBytes,
        },
      };
    }

    if (isDocsPageActive()) {
      if (state.activeHelpDocId) {
        url.searchParams.set("doc", state.activeHelpDocId);
      }
      return { url: url.toString(), workspaceMeta: null };
    }

    if (isIndexPageActive() || isGraphPageActive()) {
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

  async function copyShareLink(): Promise<void> {
    const share = buildShareUrl();
    const copied = await copyText(share.url);
    if (!copied) {
      deps.setStatus(state, deps.text(state, "status.share.copy.failed", { url: share.url }));
      return;
    }
    if (share.workspaceMeta) {
      deps.setStatus(state, deps.text(state, "status.share.copied.workspace", {
        fileCount: share.workspaceMeta.fileCount,
        compressedBytes: share.workspaceMeta.compressedBytes,
      }));
      return;
    }
    if (isDocsPageActive()) {
      deps.setStatus(state, deps.text(state, "status.share.copied.document"));
      return;
    }
    deps.setStatus(state, deps.text(state, "status.share.copied.code"));
  }

  function exportCurrentFile(): void {
    const model = state.editor.getModel();
    if (!model) return;
    const fileId = state.modelFileIdByUri.get(String(model.uri || ""));
    if (!fileId) return;
    const content = String(model.getValue() || "");
    deps.triggerFileDownload(fileId.split("/").at(-1) || "shader.hlsl", content);
  }

  function exportActiveHelpDoc(): void {
    const active = resolveHelpDocById(state.activeHelpDocId);
    if (!active) {
      deps.setStatus(state, deps.text(state, "status.export.doc.skipped"));
      return;
    }
    const fileName = `${active.docId || "document"}.md`;
    deps.triggerFileDownload(fileName, String(active.markdown || ""));
    deps.setStatus(state, deps.text(state, "status.export.doc.done", { fileName }));
  }

  function applyWorkbenchPageState(): void {
    traceRuntime("workbench", "apply-page-state", {
      activePageId: state.workbenchState.activePageId,
      currentFileId: state.documentState.currentFileId,
    });
    deps.workspace.hideContextMenu();
    const pageMode = resolveViewerV2WorkbenchPageMode(state.workbenchState.activePageId);
    const isIndexPage = pageMode.isIndexSurface;
    const isGraphPage = pageMode.isGraphSurface;
    const isDocsPage = pageMode.isDocsSurface;
    const isCodePage = pageMode.isCodeSurface;
    state.layout.mainEl.dataset.svv2PageMode = pageMode.surfaceMode;
    state.layout.shellEl.dataset.svv2PageMode = pageMode.surfaceMode;
    if (isGraphPage && !state.graphSelectedFileId) {
      ensureGraphRootDataset();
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
    if (isEditWorkspacePageActive() && !state.workspaceEditModeInitialized) {
      state.uiState.isEditable = true;
      state.workspaceEditModeInitialized = true;
    }
    applyFilesPanelModeState();
    deps.applyEditorModeState(state, false);
    if (isDocsPage) {
      renderActiveHelpDoc();
    } else if (isIndexPage) {
      renderIndexPage();
    } else if (isGraphPage) {
      void ensureGraphPageMounted().catch((error) => {
        console.error("[shader-viewer-v2] graph bootstrap failed", error);
        deps.setStatus(state, String(error instanceof Error ? error.message : error));
      });
    } else {
      ensureGraphRootDataset();
      deps.applyAllKnownDiagnostics(state);
    }
    renderFilesList(state.documentState.currentFileId);
    renderEditorQuickStart();
    window.requestAnimationFrame(() => {
      if (isCodePage) {
        state.editor.layout();
      }
    });
  }

  function focusFilesSearch(): void {
    traceRuntime("workbench", "focus-files-search", {
      activePageId: state.workbenchState.activePageId,
    });
    if (state.uiState.filesCollapsed) {
      state.uiState.filesCollapsed = false;
      state.layout.shellEl.classList.toggle("is-files-collapsed", false);
      state.layout.filesToggleButtonEl.textContent = "◀";
    }
    state.layout.filesSearchInputEl.focus();
    state.layout.filesSearchInputEl.select();
  }

  function handleFileOpened(fileId: string | null): void {
    traceRuntime("workbench", "handle-file-opened", {
      fileId,
      activePageId: state.workbenchState.activePageId,
    });
    if (fileId && !isGraphPageActive()) {
      state.graphSelectedFileId = fileId;
    }
    if (fileId) {
      ensureFileTabOpen(fileId);
    }
    renderTabStrip();
    renderFilesList(fileId);
    ensureGraphRootDataset();
    syncActiveFileQueryParam(fileId);
    persistSessionSnapshot();
  }

  async function closeFileTab(fileId: string): Promise<void> {
    traceRuntime("workbench", "close-file-tab", {
      fileId,
      openTabCount: state.workbenchState.openTabFileIds.length,
    });
    captureActiveEditorCursor();
    if (state.highlightSettingsPopoverOpen) {
      deps.setHighlightPopoverOpen(false);
    }
    const tabs = state.workbenchState.openTabFileIds;
    const index = tabs.indexOf(fileId);
    if (index < 0) return;

    tabs.splice(index, 1);
    if (tabs.length === 0) {
      activateQuickStartTab({ ensureTab: true });
      persistSessionSnapshot();
      return;
    }

    const activeFileId = state.workbenchState.activeTabFileId;
    if (activeFileId !== fileId) {
      renderTabStrip();
      return;
    }

    const fallbackIndex = Math.max(0, Math.min(index, tabs.length - 1));
    const nextFileId = tabs[fallbackIndex] || tabs[0];
    if (!nextFileId) {
      activateQuickStartTab({ ensureTab: true });
      return;
    }
    if (isQuickStartTabId(nextFileId)) {
      activateQuickStartTab({ ensureTab: false, focusEditor: true });
      persistSessionSnapshot();
      return;
    }
    await deps.openFile(state, nextFileId);
    persistSessionSnapshot();
  }

  function syncUi(): void {
    traceRuntime("workbench", "sync-ui", {
      activePageId: state.workbenchState.activePageId,
    });
    renderFeatureNavigation();
    syncLanguageSelector();
    updateSymbolsPageState();
    applyWorkbenchPageState();
    renderTabStrip();
  }

  function registerUiBindings(): void {
    traceRuntime("workbench", "register-ui-bindings");
    state.layout.languageSelectEl.addEventListener("change", () => {
      deps.setHighlightPopoverOpen(false);
      const nextLocale = state.layout.languageSelectEl.value as ViewerV2Locale;
      if (nextLocale === state.locale) return;
      persistSessionSnapshot();
      const url = buildLanguageSwitchUrl(nextLocale);
      window.location.assign(url);
    });

    state.layout.featureNavEl.addEventListener("click", (event) => {
      deps.setHighlightPopoverOpen(false);
      const target = event.target as HTMLElement | null;
      const link = target?.closest?.("a[data-svv2-feature]") as HTMLAnchorElement | null;
      if (!link) return;
      persistSessionSnapshot();
    });

    state.layout.filesSearchInputEl.addEventListener("input", () => {
      deps.workspace.hideContextMenu();
      state.uiState.filesQuery = state.layout.filesSearchInputEl.value || "";
      renderFilesList(state.documentState.currentFileId);
    });

    state.layout.indexSearchInputEl.addEventListener("input", () => {
      deps.setHighlightPopoverOpen(false);
      state.indexQuery = state.layout.indexSearchInputEl.value || "";
      if (!isIndexPageActive()) return;
      renderIndexPage();
    });

    state.layout.indexKindSelectEl.addEventListener("change", () => {
      deps.setHighlightPopoverOpen(false);
      state.indexKindFilter = state.layout.indexKindSelectEl.value || "all";
      if (!isIndexPageActive()) return;
      renderIndexPage();
    });

    state.layout.docsPageEl.addEventListener("scroll", () => {
      if (!isDocsPageActive()) return;
      syncDocsTocActiveFromScroll(state);
    }, { passive: true });

    state.layout.filesToggleButtonEl.addEventListener("click", () => {
      deps.workspace.hideContextMenu();
      state.uiState.filesCollapsed = !state.uiState.filesCollapsed;
      deps.applyPanelCollapseState(state);
    });

    state.layout.outlineToggleButtonEl.addEventListener("click", () => {
      state.uiState.outlineCollapsed = !state.uiState.outlineCollapsed;
      deps.applyPanelCollapseState(state);
    });

    state.layout.modeSelectEl.addEventListener("change", () => {
      deps.setHighlightPopoverOpen(false);
      if (!isEditWorkspacePageActive()) {
        state.uiState.isEditable = false;
        deps.applyEditorModeState(state, false);
        deps.setStatus(state, isDocsPageActive()
          ? deps.text(state, "editor.mode.docsReadOnly")
          : deps.text(state, "editor.mode.codeReadOnly"));
        deps.applyAllKnownDiagnostics(state);
        return;
      }
      state.uiState.isEditable = state.layout.modeSelectEl.value === "edit";
      deps.applyEditorModeState(state, true);
      if (state.uiState.isEditable && !deps.workspace.isEditorEditableContext()) {
        deps.applyAllKnownDiagnostics(state);
        return;
      }
      deps.applyAllKnownDiagnostics(state);
    });

    state.layout.exportButtonEl.addEventListener("click", () => {
      deps.workspace.hideContextMenu();
      deps.setHighlightPopoverOpen(false);
      if (isEditWorkspacePageActive()) {
        deps.workspace.exportWorkspaceZip();
        return;
      }
      if (isDocsPageActive()) {
        exportActiveHelpDoc();
        return;
      }
      exportCurrentFile();
    });

    state.layout.shareButtonEl.addEventListener("click", () => {
      deps.workspace.hideContextMenu();
      deps.setHighlightPopoverOpen(false);
      void copyShareLink();
    });

    state.layout.symbolRetryButtonEl.addEventListener("click", () => {
      void deps.requestProjectSymbolHydration(state);
    });

    window.addEventListener("pagehide", () => {
      persistSessionSnapshot();
    });
    window.addEventListener("beforeunload", () => {
      persistSessionSnapshot();
    });
  }

  function activateWorkspacePageForEditing(fileId?: string): boolean {
    if (state.workbenchState.activePageId !== "edit") {
      const url = buildWorkbenchNavigationUrl("edit", {
        fileId: fileId || null,
        line: 1,
        col: 1,
      });
      window.location.assign(url.toString());
      return false;
    }
    state.workspaceEditModeInitialized = true;
    state.uiState.isEditable = true;
    applyWorkbenchPageState();
    return true;
  }

  return {
    syncUi,
    registerUiBindings,
    renderTabStrip,
    renderFilesList,
    syncActivePageRoutePath,
    syncActiveFileQueryParam,
    captureActiveEditorCursor,
    persistSessionSnapshot,
    readSessionSnapshot,
    restoreSessionSnapshot,
    activateQuickStartTab,
    handleFileOpened,
    closeFileTab,
    applyWorkbenchPageState,
    syncProjectSymbolUiState,
    focusFilesSearch,
    activateWorkspacePageForEditing,
    isEditWorkspacePageActive,
  };
}
