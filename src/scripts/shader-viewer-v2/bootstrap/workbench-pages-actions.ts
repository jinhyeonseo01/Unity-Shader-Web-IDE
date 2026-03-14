import { getViewerV2Text, type ViewerV2Locale } from "../i18n";
import { renderOutlinePanel } from "../ui/outline-panel";
import { syncDocsTocActiveFromScroll } from "../docs/toc";
import { copyText } from "../../shared/clipboard";
import {
  SHARE_WORKSPACE_QUERY_PARAM,
} from "../workspace/share-link";
import { isQuickStartTabId, QUICK_START_TAB_ID } from "./quick-start";
import { traceRuntime } from "../runtime-trace";
import { tryGetModelFileId } from "./model-registry";
import type { RuntimeState } from "./runtime-state";
import type { WorkbenchPagesSessionController } from "./workbench-pages-session";
import type { WorkbenchPagesSurfaceController } from "./workbench-pages-surface";

type TextFn = (
  state: RuntimeState,
  key: string,
  params?: Record<string, string | number>,
) => string;

export type WorkbenchPagesActionsDeps = {
  text: TextFn;
  setStatus: (state: RuntimeState, text: string) => void;
  openFile: (state: RuntimeState, fileId: string, focusLine?: number, focusCol?: number) => Promise<void>;
  requestProjectSymbolHydration: (state: RuntimeState) => Promise<void>;
  triggerFileDownload: (fileName: string, content: string, mimeType?: string) => void;
  setHighlightPopoverOpen: (open: boolean) => void;
  syncHighlightUi: () => void;
  refreshHighlightInactiveRanges: () => Promise<void>;
  updateNavigationButtons: () => void;
  applyPanelCollapseState: (state: RuntimeState) => void;
  applyEditorModeState: (state: RuntimeState, announce?: boolean) => void;
  applyAllKnownDiagnostics: (state: RuntimeState) => void;
  workspace: {
    hideContextMenu: () => void;
    buildWorkspaceShareSnapshot: () => {
      encodedPayload: string;
      preferredFileId: string | null;
      fileCount: number;
      rawBytes: number;
      compressedBytes: number;
    };
    exportWorkspaceZip: () => void;
    isEditorEditableContext: () => boolean;
  };
  session: WorkbenchPagesSessionController;
  surface: WorkbenchPagesSurfaceController;
};

export type WorkbenchPagesActionsController = {
  activateQuickStartTab: (options?: { ensureTab?: boolean; focusEditor?: boolean }) => void;
  handleFileOpened: (fileId: string | null) => void;
  closeFileTab: (fileId: string) => Promise<void>;
  closeAllFileTabs: () => Promise<void>;
  focusFilesSearch: () => void;
  syncUi: () => void;
  registerUiBindings: () => void;
  activateWorkspacePageForEditing: (fileId?: string) => boolean;
};

export function createWorkbenchPagesActionsController(
  state: RuntimeState,
  deps: WorkbenchPagesActionsDeps,
): WorkbenchPagesActionsController {
  function activateQuickStartTab(options?: { ensureTab?: boolean; focusEditor?: boolean }): void {
    if (state.highlightSettingsPopoverOpen) {
      deps.setHighlightPopoverOpen(false);
    }
    deps.session.captureActiveEditorCursor();
    if (options?.ensureTab !== false) {
      deps.session.ensureFileTabOpen(QUICK_START_TAB_ID);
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
    deps.surface.renderTabStrip();
    deps.surface.renderFilesList(null);
    deps.session.syncActiveFileQueryParam(null);
    if (state.highlightSettingsPopoverOpen) {
      state.highlightContextMacros = [];
      state.highlightContextSourceFileIds = [];
      deps.syncHighlightUi();
    }
    deps.updateNavigationButtons();
    if (options?.focusEditor) {
      state.editor.focus();
    }
    deps.session.persistSessionSnapshot(undefined, { resume: true });
  }

  function buildShareUrl(): {
    url: string;
    workspaceMeta: { fileCount: number; rawBytes: number; compressedBytes: number } | null;
  } {
    const pageId = state.workbenchState.activePageId;
    const url = new URL(state.workbenchPageRoutes[pageId], window.location.origin);
    const model = state.editor.getModel();
    const position = state.editor.getPosition();
    const currentModelFileId = model ? tryGetModelFileId(state, model) : null;
    const currentLine = Math.max(1, position?.lineNumber || 1);
    const currentCol = Math.max(1, position?.column || 1);

    if (deps.session.isEditWorkspacePageActive()) {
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

    if (deps.session.isDocsPageActive()) {
      if (state.activeHelpDocId) {
        url.searchParams.set("doc", state.activeHelpDocId);
      }
      return { url: url.toString(), workspaceMeta: null };
    }

    if (deps.session.isIndexPageActive() || deps.session.isGraphPageActive()) {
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
    if (deps.session.isDocsPageActive()) {
      deps.setStatus(state, deps.text(state, "status.share.copied.document"));
      return;
    }
    deps.setStatus(state, deps.text(state, "status.share.copied.code"));
  }

  function exportCurrentFile(): void {
    const model = state.editor.getModel();
    if (!model) return;
    const fileId = tryGetModelFileId(state, model);
    if (!fileId) return;
    const content = String(model.getValue() || "");
    deps.triggerFileDownload(fileId.split("/").at(-1) || "shader.hlsl", content);
  }

  function exportActiveHelpDoc(): void {
    const active = deps.surface.resolveHelpDocById(state.activeHelpDocId);
    if (!active) {
      deps.setStatus(state, deps.text(state, "status.export.doc.skipped"));
      return;
    }
    const fileName = `${active.docId || "document"}.md`;
    deps.triggerFileDownload(fileName, String(active.markdown || ""));
    deps.setStatus(state, deps.text(state, "status.export.doc.done", { fileName }));
  }

  function handleFileOpened(fileId: string | null): void {
    traceRuntime("workbench", "handle-file-opened", {
      fileId,
      activePageId: state.workbenchState.activePageId,
    });
    if (fileId) {
      deps.session.ensureFileTabOpen(fileId);
    }
    deps.surface.renderTabStrip();
    deps.surface.renderFilesList(fileId);
    deps.session.syncActiveFileQueryParam(fileId);
    deps.session.persistSessionSnapshot(undefined, { resume: true });
  }

  async function closeFileTab(fileId: string): Promise<void> {
    traceRuntime("workbench", "close-file-tab", {
      fileId,
      openTabCount: state.workbenchState.openTabFileIds.length,
    });
    deps.session.captureActiveEditorCursor();
    if (state.highlightSettingsPopoverOpen) {
      deps.setHighlightPopoverOpen(false);
    }
    const tabs = state.workbenchState.openTabFileIds;
    const index = tabs.indexOf(fileId);
    if (index < 0) return;

    tabs.splice(index, 1);
    if (tabs.length === 0) {
      activateQuickStartTab({ ensureTab: true });
      deps.session.persistSessionSnapshot(undefined, { resume: true });
      return;
    }

    const activeFileId = state.workbenchState.activeTabFileId;
    if (activeFileId !== fileId) {
      deps.surface.renderTabStrip();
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
      deps.session.persistSessionSnapshot(undefined, { resume: true });
      return;
    }
    await deps.openFile(state, nextFileId);
    deps.session.persistSessionSnapshot(undefined, { resume: true });
  }

  async function closeAllFileTabs(): Promise<void> {
    traceRuntime("workbench", "close-all-file-tabs", {
      openTabCount: state.workbenchState.openTabFileIds.length,
    });
    deps.session.captureActiveEditorCursor();
    if (state.highlightSettingsPopoverOpen) {
      deps.setHighlightPopoverOpen(false);
    }
    state.workbenchState.openTabFileIds.splice(0, state.workbenchState.openTabFileIds.length);
    activateQuickStartTab({ ensureTab: true, focusEditor: true });
    deps.session.persistSessionSnapshot(undefined, { resume: true });
  }

  function focusFilesSearch(): void {
    traceRuntime("workbench", "focus-files-search", {
      activePageId: state.workbenchState.activePageId,
    });
    if (state.uiState.filesCollapsed) {
      state.uiState.filesCollapsed = false;
      deps.applyPanelCollapseState(state);
    }
    state.layout.filesSearchInputEl.focus();
    state.layout.filesSearchInputEl.select();
  }

  function syncUi(): void {
    traceRuntime("workbench", "sync-ui", {
      activePageId: state.workbenchState.activePageId,
    });
    deps.surface.renderFeatureNavigation();
    deps.surface.syncLanguageSelector();
    deps.surface.syncProjectSymbolUiState();
    deps.surface.applyWorkbenchPageState();
    deps.surface.renderTabStrip();
  }

  function registerUiBindings(): void {
    traceRuntime("workbench", "register-ui-bindings");
    state.layout.languageSelectEl.addEventListener("change", () => {
      deps.setHighlightPopoverOpen(false);
      const nextLocale = state.layout.languageSelectEl.value as ViewerV2Locale;
      if (nextLocale === state.locale) return;
      deps.session.persistSessionSnapshot();
      const url = deps.surface.buildLanguageSwitchUrl(nextLocale);
      window.location.assign(url);
    });

    state.layout.featureNavEl.addEventListener("click", (event) => {
      deps.setHighlightPopoverOpen(false);
      const target = event.target as HTMLElement | null;
      const link = target?.closest?.("a[data-svv2-feature]") as HTMLAnchorElement | null;
      if (!link) return;
      deps.session.persistSessionSnapshot();
    });

    state.layout.filesSearchInputEl.addEventListener("input", () => {
      deps.workspace.hideContextMenu();
      state.uiState.filesQuery = state.layout.filesSearchInputEl.value || "";
      deps.surface.renderFilesList(state.documentState.currentFileId);
    });

    state.layout.indexSearchInputEl.addEventListener("input", () => {
      deps.setHighlightPopoverOpen(false);
      state.indexQuery = state.layout.indexSearchInputEl.value || "";
      deps.session.persistSessionSnapshot(undefined, { resume: true });
      if (!deps.session.isIndexPageActive()) return;
      deps.surface.renderIndexPage();
    });

    state.layout.indexKindSelectEl.addEventListener("change", () => {
      deps.setHighlightPopoverOpen(false);
      state.indexKindFilter = state.layout.indexKindSelectEl.value || "all";
      deps.session.persistSessionSnapshot(undefined, { resume: true });
      if (!deps.session.isIndexPageActive()) return;
      deps.surface.renderIndexPage();
    });

    state.layout.docsPageEl.addEventListener("scroll", () => {
      if (!deps.session.isDocsPageActive()) return;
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
      if (!deps.session.isEditWorkspacePageActive()) {
        state.uiState.isEditable = false;
        deps.applyEditorModeState(state, false);
        deps.setStatus(state, deps.session.isDocsPageActive()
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
      if (deps.session.isGraphPageActive()) {
        return;
      }
      if (deps.session.isEditWorkspacePageActive()) {
        deps.workspace.exportWorkspaceZip();
        return;
      }
      if (deps.session.isDocsPageActive()) {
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
      deps.session.persistSessionSnapshot();
    });
    window.addEventListener("beforeunload", () => {
      deps.session.persistSessionSnapshot();
    });
  }

  function activateWorkspacePageForEditing(fileId?: string): boolean {
    if (state.workbenchState.activePageId !== "edit") {
      const url = deps.session.buildWorkbenchNavigationUrl("edit", {
        fileId: fileId || null,
        line: 1,
        col: 1,
      });
      window.location.assign(url.toString());
      return false;
    }
    state.workspaceEditModeInitialized = true;
    state.uiState.isEditable = true;
    deps.surface.applyWorkbenchPageState();
    return true;
  }

  return {
    activateQuickStartTab,
    handleFileOpened,
    closeFileTab,
    closeAllFileTabs,
    focusFilesSearch,
    syncUi,
    registerUiBindings,
    activateWorkspacePageForEditing,
  };
}
