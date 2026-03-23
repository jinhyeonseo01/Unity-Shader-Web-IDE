import type { ViewerHelpDoc } from "../docs/help-doc-types";
import type { ViewerV2Locale } from "../i18n";
import type { ViewerV2WorkbenchPageId } from "../state/workbench-state";
import type { WorkbenchSessionSnapshotV1 } from "../state/session-storage";
import type { RuntimeState, ViewerV2NavigationEntry } from "./runtime-state";
import type {
  WorkspaceRuntimeController,
} from "./workspace-runtime-controller";
import {
  createWorkbenchPagesActionsController,
  type WorkbenchPagesActionsController,
} from "./workbench-pages-actions";
import {
  createWorkbenchPagesSessionController,
} from "./workbench-pages-session";
import {
  createWorkbenchPagesSurfaceController,
} from "./workbench-pages-surface";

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
  primeRecentHistoryState: () => boolean;
  persistSessionSnapshot: (
    pageId?: ViewerV2WorkbenchPageId,
    options?: { resume?: boolean },
  ) => void;
  clearEditWorkspaceRestoreState: () => void;
  readSessionSnapshot: (pageId: ViewerV2WorkbenchPageId) => WorkbenchSessionSnapshotV1<ViewerV2WorkbenchPageId> | null;
  restoreSessionSnapshot: (snapshot: WorkbenchSessionSnapshotV1<ViewerV2WorkbenchPageId>) => boolean;
  restoreRecentHistoryForCurrentPage: () => boolean;
  clearRecentHistory: () => void;
  activateQuickStartTab: (options?: { ensureTab?: boolean; focusEditor?: boolean }) => void;
  handleFileOpened: (fileId: string | null) => void;
  closeFileTab: (fileId: string) => Promise<void>;
  closeAllFileTabs: () => Promise<void>;
  applyWorkbenchPageState: () => void;
  syncToolbarTransferButtons: () => void;
  syncProjectSymbolUiState: () => void;
  focusFilesSearch: () => void;
  activateWorkspacePageForEditing: (fileId?: string) => boolean;
  isEditWorkspacePageActive: () => boolean;
  resolveHelpDocById?: (docId: string | null) => ViewerHelpDoc | null;
  buildLanguageSwitchUrl?: (targetLocale: ViewerV2Locale) => string;
};

export function createWorkbenchPagesController(
  state: RuntimeState,
  deps: WorkbenchPagesControllerDeps,
): WorkbenchPagesController {
  const session = createWorkbenchPagesSessionController(state);
  let actions!: WorkbenchPagesActionsController;
  const surface = createWorkbenchPagesSurfaceController(state, {
    text: deps.text,
    setStatus: deps.setStatus,
    openFile: deps.openFile,
    navigateToEntry: deps.navigateToEntry,
    applyEditorModeState: deps.applyEditorModeState,
    applyAllKnownDiagnostics: deps.applyAllKnownDiagnostics,
    workspace: deps.workspace,
    session,
    onActivateQuickStartTab: (options) => actions.activateQuickStartTab(options),
    onCloseFileTab: (fileId) => actions.closeFileTab(fileId),
    onCloseAllFileTabs: () => actions.closeAllFileTabs(),
  });
  actions = createWorkbenchPagesActionsController(state, {
    text: deps.text,
    setStatus: deps.setStatus,
    openFile: deps.openFile,
    requestProjectSymbolHydration: deps.requestProjectSymbolHydration,
    triggerFileDownload: deps.triggerFileDownload,
    setHighlightPopoverOpen: deps.setHighlightPopoverOpen,
    syncHighlightUi: deps.syncHighlightUi,
    refreshHighlightInactiveRanges: deps.refreshHighlightInactiveRanges,
    updateNavigationButtons: deps.updateNavigationButtons,
    applyPanelCollapseState: deps.applyPanelCollapseState,
    applyEditorModeState: deps.applyEditorModeState,
    applyAllKnownDiagnostics: deps.applyAllKnownDiagnostics,
    workspace: {
      hideContextMenu: () => deps.workspace.hideContextMenu(),
      buildWorkspaceShareSnapshot: () => deps.workspace.buildWorkspaceShareSnapshot(),
      exportWorkspaceZip: () => deps.workspace.exportWorkspaceZip(),
      isEditorEditableContext: () => deps.workspace.isEditorEditableContext(),
    },
    session,
    surface,
  });

  return {
    syncUi: () => actions.syncUi(),
    registerUiBindings: () => actions.registerUiBindings(),
    renderTabStrip: () => surface.renderTabStrip(),
    renderFilesList: (activeFileId) => surface.renderFilesList(activeFileId),
    syncActivePageRoutePath: () => session.syncActivePageRoutePath(),
    syncActiveFileQueryParam: (fileId) => session.syncActiveFileQueryParam(fileId),
    captureActiveEditorCursor: () => session.captureActiveEditorCursor(),
    primeRecentHistoryState: () => session.primeRecentHistoryState(),
    persistSessionSnapshot: (pageId, options) => session.persistSessionSnapshot(pageId, options),
    clearEditWorkspaceRestoreState: () => session.clearEditWorkspaceRestoreState(),
    readSessionSnapshot: (pageId) => session.readSessionSnapshot(pageId),
    restoreSessionSnapshot: (snapshot) => session.restoreSessionSnapshot(snapshot),
    restoreRecentHistoryForCurrentPage: () => session.restoreRecentHistoryForCurrentPage(),
    clearRecentHistory: () => session.clearRecentHistory(),
    activateQuickStartTab: (options) => actions.activateQuickStartTab(options),
    handleFileOpened: (fileId) => actions.handleFileOpened(fileId),
    closeFileTab: (fileId) => actions.closeFileTab(fileId),
    closeAllFileTabs: () => actions.closeAllFileTabs(),
    applyWorkbenchPageState: () => surface.applyWorkbenchPageState(),
    syncToolbarTransferButtons: () => surface.syncToolbarTransferButtons(),
    syncProjectSymbolUiState: () => surface.syncProjectSymbolUiState(),
    focusFilesSearch: () => actions.focusFilesSearch(),
    activateWorkspacePageForEditing: (fileId) => actions.activateWorkspacePageForEditing(fileId),
    isEditWorkspacePageActive: () => session.isEditWorkspacePageActive(),
    resolveHelpDocById: (docId) => surface.resolveHelpDocById(docId),
    buildLanguageSwitchUrl: (targetLocale) => surface.buildLanguageSwitchUrl(targetLocale),
  };
}
