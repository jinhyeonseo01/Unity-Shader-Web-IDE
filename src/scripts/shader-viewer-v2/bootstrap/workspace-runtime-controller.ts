import type { ViewerV2FilePayload } from "../types";
import type { ViewerContextActionId } from "../viewer/context-menu";
import {
  getWorkspaceContextTargetFolderPath as getWorkspaceContextTargetFolderPathCore,
  type WorkspaceContextActionId,
} from "../workspace/context-menu";
import type { WorkspaceSharePayloadV1 } from "../workspace/share-link";
import {
  clearPersistedVirtualWorkspaceState,
  getVirtualFileById,
  getVirtualFileByPath,
  isVirtualFileId,
  listVirtualWorkspaceFolders,
  listVirtualWorkspaceFiles,
  persistVirtualWorkspaceState,
  resetVirtualWorkspaceState,
  type VirtualWorkspaceFile,
  type VirtualWorkspaceFileRemap,
} from "../state/virtual-workspace-state";
import {
  safeSessionStorageRemove,
  toWorkbenchSessionStorageKey,
} from "../state/session-storage";
import { persistAnalysisBridgeSettings } from "./settings";
import type { VirtualWorkspaceContextTarget } from "../ui/virtual-workspace-panel";
import { traceRuntime } from "../runtime-trace";
import { confirmWorkspaceDanger, type WorkspaceDialogApi } from "../workspace/file-prompts";
import { createWorkspaceRuntimeSelectionContextController } from "./workspace-runtime-selection-context";
import { createWorkspaceRuntimeSyncController } from "./workspace-runtime-sync";
import { createWorkspaceRuntimeTransferController } from "./workspace-runtime-transfer";
import { createWorkspaceRuntimeMutationsController } from "./workspace-runtime-mutations";
import type { RuntimeState } from "./runtime-state";

type TextFn = (
  state: RuntimeState,
  key: string,
  params?: Record<string, string | number>,
) => string;

type OpenFileFn = (state: RuntimeState, fileId: string, focusLine?: number, focusCol?: number) => Promise<void>;
type LoadFilePayloadFn = (state: RuntimeState, fileId: string) => Promise<ViewerV2FilePayload>;
type PersistSessionFn = (
  pageId?: RuntimeState["workbenchState"]["activePageId"],
  options?: { resume?: boolean },
) => void;

export type WorkspaceShareSnapshot = {
  encodedPayload: string;
  preferredFileId: string | null;
  fileCount: number;
  rawBytes: number;
  compressedBytes: number;
};

export type WorkspaceRuntimeSyncOptions = {
  preferredOpenFileId?: string | null;
  fileRemaps?: VirtualWorkspaceFileRemap[];
  removedFileIds?: string[];
  ignoreOpenFileFailure?: boolean;
};

export type WorkspaceRuntimeControllerDeps = {
  text: TextFn;
  dialogApi: WorkspaceDialogApi;
  setStatus: (state: RuntimeState, text: string) => void;
  openFile: OpenFileFn;
  loadFilePayload: LoadFilePayloadFn;
  refreshWorkspaceIncludeGraph: (state: RuntimeState) => Promise<void>;
  triggerFileDownload: (fileName: string, content: string, mimeType?: string) => void;
  renderTabStrip: () => void;
  renderFilesList: (activeFileId: string | null) => void;
  syncActiveFileQueryParam: (fileId: string | null) => void;
  persistSessionSnapshot: PersistSessionFn;
  activateQuickStartTab: (options?: { ensureTab?: boolean; focusEditor?: boolean }) => void;
  activateWorkspacePageForEditing: (fileId?: string) => boolean;
  isEditWorkspacePageActive: () => boolean;
};

export type WorkspaceRuntimeController = {
  registerUiBindings: () => void;
  hideContextMenu: () => void;
  isCurrentFileLocalizableVirtual: () => boolean;
  isEditorEditableContext: () => boolean;
  updateWorkspaceSelectionBadge: () => void;
  renderWorkspaceFilesPanel: (activeFileId: string | null) => void;
  registerVirtualWorkspaceFiles: () => void;
  resolveSharedWorkspaceFileId: (pathOrId: string) => string | null;
  buildWorkspaceShareSnapshot: () => WorkspaceShareSnapshot;
  applyWorkspaceSharePayload: (
    payload: WorkspaceSharePayloadV1,
  ) => { restored: boolean; preferredFileId: string | null; fileCount: number };
  syncVirtualWorkspaceRuntime: (options?: WorkspaceRuntimeSyncOptions) => Promise<void>;
  resetWorkspaceData: () => Promise<void>;
  createWorkspaceFolderAt: (parentPath: string) => Promise<void>;
  createWorkspaceFileAt: (parentPath: string) => Promise<void>;
  importWorkspaceZip: (file: File) => Promise<void>;
  exportWorkspaceZip: () => void;
  showViewerFileContextMenu: (fileId: string, point: { x: number; y: number }) => void;
  runViewerContextAction: (actionId: ViewerContextActionId, fileId: string) => Promise<void>;
};

export function createWorkspaceRuntimeController(
  state: RuntimeState,
  deps: WorkspaceRuntimeControllerDeps,
): WorkspaceRuntimeController {
  function getTargetFolderPath(target: VirtualWorkspaceContextTarget): string {
    return getWorkspaceContextTargetFolderPathCore(
      target,
      state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath,
    );
  }

  function setAllWorkspaceFoldersCollapsed(collapsed: boolean): void {
    const rootPath = state.virtualWorkspace.rootPath;
    state.virtualWorkspace.collapsedFolderPaths.clear();
    if (!collapsed) return;
    for (const folderPath of listVirtualWorkspaceFolders(state.virtualWorkspace)) {
      if (folderPath === rootPath) continue;
      state.virtualWorkspace.collapsedFolderPaths.add(folderPath);
    }
    persistVirtualWorkspaceState(state.virtualWorkspace);
  }

  function resolveWorkspaceClipboardFileSource(): VirtualWorkspaceFile | null {
    const clipboard = state.workspaceClipboard;
    if (!clipboard || clipboard.kind !== "file") return null;
    if (clipboard.fileId) {
      return getVirtualFileById(state.virtualWorkspace, clipboard.fileId);
    }
    return getVirtualFileByPath(state.virtualWorkspace, clipboard.path);
  }

  let mutations!: ReturnType<typeof createWorkspaceRuntimeMutationsController>;
  let transfer!: ReturnType<typeof createWorkspaceRuntimeTransferController>;
  const selection = createWorkspaceRuntimeSelectionContextController(state, {
    text: deps.text,
    openFile: deps.openFile,
    renderFilesList: deps.renderFilesList,
    isEditWorkspacePageActive: () => deps.isEditWorkspacePageActive(),
    onRunWorkspaceContextAction: (actionId, target) => mutations.runWorkspaceContextAction(actionId, target),
    onRunViewerContextAction: (actionId, fileId) => transfer.runViewerContextAction(actionId, fileId),
    onMoveWorkspaceEntryByDrag: (entry, targetFolderPath) => mutations.moveWorkspaceEntryByDrag(entry, targetFolderPath),
    persistVirtualWorkspaceState: () => persistVirtualWorkspaceState(state.virtualWorkspace),
  });
  const sync = createWorkspaceRuntimeSyncController(state, {
    openFile: deps.openFile,
    refreshWorkspaceIncludeGraph: () => deps.refreshWorkspaceIncludeGraph(state),
    renderTabStrip: deps.renderTabStrip,
    renderFilesList: deps.renderFilesList,
    syncActiveFileQueryParam: deps.syncActiveFileQueryParam,
    persistSessionSnapshot: (pageId, options) => deps.persistSessionSnapshot(pageId, options),
    activateQuickStartTab: deps.activateQuickStartTab,
    hideContextMenu: () => selection.hideContextMenu(),
    setStatus: (text) => deps.setStatus(state, text),
  });
  transfer = createWorkspaceRuntimeTransferController(state, {
    text: deps.text,
    dialogApi: deps.dialogApi,
    setStatus: deps.setStatus,
    openFile: deps.openFile,
    loadFilePayload: deps.loadFilePayload,
    refreshWorkspaceIncludeGraph: deps.refreshWorkspaceIncludeGraph,
    triggerFileDownload: deps.triggerFileDownload,
    activateWorkspacePageForEditing: deps.activateWorkspacePageForEditing,
    finalizeWorkspaceMutation: (options) => sync.finalizeWorkspaceMutation(options),
    renderFilesList: deps.renderFilesList,
  });
  mutations = createWorkspaceRuntimeMutationsController(state, {
    text: deps.text,
    dialogApi: deps.dialogApi,
    setStatus: deps.setStatus,
    hideContextMenu: () => selection.hideContextMenu(),
    getTargetFolderPath,
    setAllWorkspaceFoldersCollapsed,
    renderFilesList: deps.renderFilesList,
    finalizeWorkspaceMutation: (options) => sync.finalizeWorkspaceMutation(options),
    resolveWorkspaceClipboardFileSource,
  });

  function registerUiBindings(): void {
    traceRuntime("workspace", "register-ui-bindings");
    state.layout.filesCreateFolderEl.addEventListener("click", () => {
      void mutations.createWorkspaceFolderAt(state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath);
    });

    state.layout.filesCreateFileEl.addEventListener("click", () => {
      void mutations.createWorkspaceFileAt(state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath);
    });

    state.layout.filesLoadZipEl.addEventListener("click", () => {
      selection.hideContextMenu();
      state.layout.filesZipInputEl.value = "";
      state.layout.filesZipInputEl.click();
    });

    state.layout.filesZipInputEl.addEventListener("change", () => {
      const file = state.layout.filesZipInputEl.files?.[0];
      state.layout.filesZipInputEl.value = "";
      if (!file) return;
      void transfer.importWorkspaceZip(file).catch((error) => {
        console.warn("[shader-viewer-v2] workspace zip import failed", error);
        const message = error instanceof Error ? error.message : String(error);
        deps.setStatus(state, deps.text(state, "status.workspace.import.failed", { message }));
      });
    });

    state.layout.filesExportZipEl.addEventListener("click", () => {
      selection.hideContextMenu();
      transfer.exportWorkspaceZip();
    });

    state.layout.filesListEl.addEventListener("click", () => {
      selection.hideContextMenu();
    });

    state.layout.filesPanelEl.addEventListener("keydown", (event) => {
      if (!deps.isEditWorkspacePageActive()) return;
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

      const selectedTarget = selection.resolvePrimaryWorkspaceSelectionTarget();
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
      selection.hideContextMenu();
      void mutations.runWorkspaceContextAction(actionId, actionTarget);
    });

    document.addEventListener("click", (event) => {
      const target = event.target as Node | null;
      if (!state.layout.workspaceContextMenuEl.hidden) {
        if (target && state.layout.workspaceContextMenuEl.contains(target)) return;
        selection.hideContextMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (!state.layout.workspaceContextMenuEl.hidden) {
        selection.hideContextMenu();
      }
    });

    window.addEventListener("resize", () => {
      selection.hideContextMenu();
    });
    window.addEventListener("scroll", () => {
      selection.hideContextMenu();
    }, true);
  }

  async function resetWorkspaceData(): Promise<void> {
    const virtualFiles = listVirtualWorkspaceFiles(state.virtualWorkspace);
    const hasWorkspaceState = virtualFiles.length > 0
      || state.workspaceClipboard !== null
      || state.workspaceSelectedEntryKeys.size > 1
      || state.workbenchState.openTabFileIds.some((fileId) => isVirtualFileId(fileId))
      || (state.documentState.currentFileId ? isVirtualFileId(state.documentState.currentFileId) : false)
      || state.navBack.some((entry) => isVirtualFileId(entry.fileId))
      || state.navForward.some((entry) => isVirtualFileId(entry.fileId))
      || !!(state.currentNav && isVirtualFileId(state.currentNav.fileId))
      || [...state.analysisBridgeSettingsByFileId.keys()].some((fileId) => isVirtualFileId(fileId));
    if (!hasWorkspaceState) {
      deps.setStatus(state, deps.text(state, "status.workspace.reset.skipped"));
      return;
    }
    const confirmed = await confirmWorkspaceDanger({
      title: deps.text(state, "layout.highlightSettings.workspaceReset.title"),
      description: deps.text(state, "prompt.workspace.reset.confirm"),
      submitLabel: deps.text(state, "layout.highlightSettings.workspaceReset.button"),
      dialog: deps.dialogApi,
      texts: {
        actionCancel: deps.text(state, "layout.workspaceDialog.action.cancel"),
      },
    });
    if (!confirmed) {
      deps.setStatus(state, deps.text(state, "status.workspace.reset.canceled"));
      return;
    }

    const removedVirtualFileIds = virtualFiles.map((file) => file.fileId);
    const remainingBridgeSettings = new Map(
      [...state.analysisBridgeSettingsByFileId.entries()].filter(([fileId]) => !isVirtualFileId(fileId)),
    );
    const remainingResolvedBridgeState = new Map(
      [...state.analysisBridgeResolvedStateByFileId.entries()].filter(([fileId]) => !isVirtualFileId(fileId)),
    );

    clearPersistedVirtualWorkspaceState(state.virtualWorkspace.storageKey);
    resetVirtualWorkspaceState(state.virtualWorkspace);
    state.workspaceClipboard = null;
    state.workspaceSelectedEntryKeys.clear();
    state.workspaceSelectionAnchorKey = null;
    state.analysisBridgeSettingsByFileId = remainingBridgeSettings;
    state.analysisBridgeResolvedStateByFileId = remainingResolvedBridgeState;
    persistAnalysisBridgeSettings(state.manifest.versionDir, state.analysisBridgeSettingsByFileId);

    safeSessionStorageRemove(toWorkbenchSessionStorageKey(state.manifest.versionDir, "code"));
    safeSessionStorageRemove(toWorkbenchSessionStorageKey(state.manifest.versionDir, "edit"));

    await deps.refreshWorkspaceIncludeGraph(state);
    await sync.syncVirtualWorkspaceRuntime({
      removedFileIds: removedVirtualFileIds,
      ignoreOpenFileFailure: true,
    });
    selection.updateWorkspaceSelectionBadge();
    deps.setStatus(state, deps.text(state, "status.workspace.reset.completed"));
    traceRuntime("workspace", "reset-data-complete", {
      removedVirtualFileCount: removedVirtualFileIds.length,
    });
  }

  return {
    registerUiBindings,
    hideContextMenu: () => selection.hideContextMenu(),
    isCurrentFileLocalizableVirtual: () => selection.isCurrentFileLocalizableVirtual(),
    isEditorEditableContext: () => selection.isEditorEditableContext(),
    updateWorkspaceSelectionBadge: () => selection.updateWorkspaceSelectionBadge(),
    renderWorkspaceFilesPanel: (activeFileId) => selection.renderWorkspaceFilesPanel(activeFileId),
    registerVirtualWorkspaceFiles: () => sync.registerVirtualWorkspaceFiles(),
    resolveSharedWorkspaceFileId: (pathOrId) => transfer.resolveSharedWorkspaceFileId(pathOrId),
    buildWorkspaceShareSnapshot: () => transfer.buildWorkspaceShareSnapshot(),
    applyWorkspaceSharePayload: (payload) => transfer.applyWorkspaceSharePayload(payload),
    syncVirtualWorkspaceRuntime: (options) => sync.syncVirtualWorkspaceRuntime(options),
    resetWorkspaceData,
    createWorkspaceFolderAt: (parentPath) => mutations.createWorkspaceFolderAt(parentPath),
    createWorkspaceFileAt: (parentPath) => mutations.createWorkspaceFileAt(parentPath),
    importWorkspaceZip: (file) => transfer.importWorkspaceZip(file),
    exportWorkspaceZip: () => transfer.exportWorkspaceZip(),
    showViewerFileContextMenu: (fileId, point) => selection.showViewerFileContextMenu(fileId, point),
    runViewerContextAction: (actionId, fileId) => transfer.runViewerContextAction(actionId, fileId),
  };
}
