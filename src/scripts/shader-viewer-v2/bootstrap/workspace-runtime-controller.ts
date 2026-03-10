import type { ViewerV2FilePayload, ViewerV2Manifest } from "../types";
import {
  getViewerContextActions,
  showViewerContextMenu,
  type ViewerContextActionId,
} from "../viewer/context-menu";
import { copyText } from "../../shared/clipboard";
import {
  applyWorkspaceSharePayload as applyWorkspaceSharePayloadCore,
  buildWorkspaceSharePayload as buildWorkspaceSharePayloadCore,
  encodeWorkspaceSharePayload,
  resolveSharedWorkspaceFileId as resolveSharedWorkspaceFileIdCore,
  toWorkspaceRelativePath,
  type WorkspaceSharePayloadV1,
} from "../workspace/share-link";
import {
  getPathExtension as getPathExtensionCore,
  normalizeZipEntryPath as normalizeZipEntryPathCore,
  toWorkspaceImportPath as toWorkspaceImportPathCore,
  toWorkspaceExportPath as toWorkspaceExportPathCore,
} from "../workspace/zip-paths";
import {
  createWorkspaceClipboard,
  getWorkspaceContextActions as getWorkspaceContextActionsCore,
  getWorkspaceContextTargetFolderPath as getWorkspaceContextTargetFolderPathCore,
  hideWorkspaceContextMenu as hideWorkspaceContextMenuCore,
  isWorkspaceRootFolder as isWorkspaceRootFolderCore,
  showWorkspaceContextMenu as showWorkspaceContextMenuCore,
  type WorkspaceContextActionId,
} from "../workspace/context-menu";
import {
  promptWorkspaceFileNameWithExtension as promptWorkspaceFileNameWithExtensionCore,
  promptWorkspaceImportExtensions as promptWorkspaceImportExtensionsCore,
} from "../workspace/file-prompts";
import { buildWorkspaceFileTemplate } from "../workspace/file-templates";
import {
  buildWorkspaceZipBytes,
  collectWorkspaceZipCandidates,
  tryReadWorkspaceZipArchive,
} from "../workspace/zip-transfer";
import {
  copyVirtualFile,
  copyVirtualFolder,
  createVirtualFile,
  createVirtualFolder,
  deleteVirtualFile,
  deleteVirtualFolder,
  getVirtualFileById,
  getVirtualFileByPath,
  getVirtualFileParentPath,
  getVirtualFilePathFromId,
  isVirtualFileId,
  listVirtualWorkspaceFiles,
  listVirtualWorkspaceFolders,
  moveVirtualFile,
  moveVirtualFolder,
  persistVirtualWorkspaceState,
  renameVirtualFile,
  renameVirtualFolder,
  selectVirtualWorkspaceFolder,
  toggleVirtualWorkspaceFolderCollapsed,
  updateVirtualFileSource,
  VIRTUAL_WORKSPACE_ROOT_PATH,
  type VirtualWorkspaceFile,
  type VirtualWorkspaceFileRemap,
} from "../state/virtual-workspace-state";
import {
  normalizeWorkspaceSelectionState,
  removeWorkspaceSelectionFileId,
  remapWorkspaceSelectionFileIds,
  summarizeWorkspaceSelection,
  toWorkspaceFileSelectionKey,
  toWorkspaceFolderSelectionKey,
  type VirtualWorkspaceEntryKey,
} from "../state/workspace-selection-state";
import {
  safeSessionStorageRemove,
  type ViewerV2TabCursor,
} from "../state/session-storage";
import {
  renderVirtualWorkspacePanel,
  type VirtualWorkspaceContextTarget,
  type VirtualWorkspaceDragEntry,
} from "../ui/virtual-workspace-panel";
import { isQuickStartTabId } from "./quick-start";
import type { RuntimeState } from "./runtime-state";
import {
  WORKSPACE_FILE_EXTENSIONS,
  WORKSPACE_IMPORT_EXTENSIONS,
} from "./constants";
import { traceRuntime } from "../runtime-trace";

type TextFn = (
  state: RuntimeState,
  key: string,
  params?: Record<string, string | number>,
) => string;

type OpenFileFn = (state: RuntimeState, fileId: string, focusLine?: number, focusCol?: number) => Promise<void>;
type LoadFilePayloadFn = (state: RuntimeState, fileId: string) => Promise<ViewerV2FilePayload>;
type PersistSessionFn = (pageId?: RuntimeState["workbenchState"]["activePageId"]) => void;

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
};

export type WorkspaceRuntimeControllerDeps = {
  text: TextFn;
  setStatus: (state: RuntimeState, text: string) => void;
  openFile: OpenFileFn;
  loadFilePayload: LoadFilePayloadFn;
  syncIncludeGraphToWorker: (state: RuntimeState) => Promise<void>;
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
  createWorkspaceFolderAt: (parentPath: string) => Promise<void>;
  createWorkspaceFileAt: (parentPath: string) => Promise<void>;
  importWorkspaceZip: (file: File) => Promise<void>;
  exportWorkspaceZip: () => void;
  showViewerFileContextMenu: (fileId: string, point: { x: number; y: number }) => void;
};

function toVirtualFileEntry(file: VirtualWorkspaceFile): ViewerV2Manifest["files"][number] {
  return {
    fileId: file.fileId,
    filePath: file.path,
    displayPath: toWorkspaceRelativePath(file.path) || file.path,
    language: file.language,
    lineCount: Math.max(1, String(file.source || "").split(/\r?\n/).length),
  };
}

export function createWorkspaceRuntimeController(
  state: RuntimeState,
  deps: WorkspaceRuntimeControllerDeps,
): WorkspaceRuntimeController {
  function hideContextMenu(): void {
    hideWorkspaceContextMenuCore(state.layout.workspaceContextMenuEl);
  }

  function isWorkspaceRootFolder(folderPath: string): boolean {
    return isWorkspaceRootFolderCore(state.virtualWorkspace.rootPath, folderPath);
  }

  function isCurrentFileLocalizableVirtual(): boolean {
    const currentFileId = state.documentState.currentFileId;
    return !!currentFileId && isVirtualFileId(currentFileId);
  }

  function isEditorEditableContext(): boolean {
    return deps.isEditWorkspacePageActive() && state.uiState.isEditable && isCurrentFileLocalizableVirtual();
  }

  function normalizeRuntimeWorkspaceSelection(): void {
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

  function updateWorkspaceSelectionBadge(): void {
    const badge = state.layout.filesSelectionSummaryEl;
    if (!deps.isEditWorkspacePageActive()) {
      badge.hidden = true;
      badge.textContent = "";
      badge.removeAttribute("title");
      return;
    }

    normalizeRuntimeWorkspaceSelection();
    const summary = summarizeWorkspaceSelection(state.workspaceSelectedEntryKeys);
    if (summary.total <= 1) {
      badge.hidden = true;
      badge.textContent = "";
      badge.removeAttribute("title");
      return;
    }

    badge.hidden = false;
    badge.textContent = deps.text(state, "workspace.selection.count", { count: summary.total });
    const detailParts: string[] = [];
    if (summary.fileCount > 0) {
      detailParts.push(
        deps.text(
          state,
          summary.fileCount === 1 ? "workspace.selection.detail.file.one" : "workspace.selection.detail.file.other",
          { count: summary.fileCount },
        ),
      );
    }
    if (summary.folderCount > 0) {
      detailParts.push(
        deps.text(
          state,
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

  function getTargetFolderPath(target: VirtualWorkspaceContextTarget): string {
    return getWorkspaceContextTargetFolderPathCore(
      target,
      state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath,
    );
  }

  function getWorkspaceContextActions(target: VirtualWorkspaceContextTarget) {
    return getWorkspaceContextActionsCore(state.virtualWorkspace.rootPath, target, !!state.workspaceClipboard, state.locale);
  }

  function showWorkspaceContextMenu(
    target: VirtualWorkspaceContextTarget,
    point: { x: number; y: number },
  ): void {
    if (!deps.isEditWorkspacePageActive()) return;
    showWorkspaceContextMenuCore({
      menuEl: state.layout.workspaceContextMenuEl,
      actions: getWorkspaceContextActions(target),
      point,
      onAction: (actionId) => {
        void runWorkspaceContextAction(actionId, target);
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

  async function localizeViewerFileToWorkspace(fileId: string): Promise<void> {
    if (isVirtualFileId(fileId)) {
      const canStay = deps.activateWorkspacePageForEditing(fileId);
      if (!canStay) return;
      await deps.openFile(state, fileId);
      deps.setStatus(state, deps.text(state, "status.localize.alreadyOpened"));
      return;
    }
    const entry = state.documentState.filesById.get(fileId);
    if (!entry) {
      deps.setStatus(state, deps.text(state, "status.localize.failedNotFound"));
      return;
    }
    const payload = await deps.loadFilePayload(state, fileId);
    const localizedPath = toLocalizedWorkspacePath(fileId);
    const existing = getVirtualFileByPath(state.virtualWorkspace, localizedPath);
    if (existing) {
      const canStay = deps.activateWorkspacePageForEditing(existing.fileId);
      if (!canStay) return;
      await deps.openFile(state, existing.fileId);
      deps.setStatus(state, deps.text(state, "status.localize.alreadyExists", { path: existing.path }));
      return;
    }

    const parentPath = getVirtualFileParentPath(localizedPath);
    const filename = localizedPath.split("/").pop() || "localized.hlsl";
    const ensured = ensureVirtualFolderPath(parentPath);
    if (!ensured) {
      deps.setStatus(state, deps.text(state, "status.localize.failedEnsureFolder"));
      return;
    }
    const created = createVirtualFile(state.virtualWorkspace, parentPath, filename, String(payload.source || ""));
    if (!created.ok) {
      deps.setStatus(state, deps.text(state, "status.localize.failedReason", { reason: created.reason }));
      return;
    }
    await finalizeWorkspaceMutation({
      syncOptions: { preferredOpenFileId: created.file.fileId },
      statusText: deps.text(state, "status.localize.completed", { path: created.file.path }),
    });
    const canStay = deps.activateWorkspacePageForEditing(created.file.fileId);
    if (!canStay) return;
    await deps.openFile(state, created.file.fileId);
  }

  async function exportFileById(fileId: string): Promise<void> {
    const entry = state.documentState.filesById.get(fileId);
    if (!entry) {
      deps.setStatus(state, deps.text(state, "status.export.file.failedNotFound", { fileId }));
      return;
    }
    const model = state.modelByFileId.get(fileId);
    const content = model
      ? String(model.getValue() || "")
      : String((await deps.loadFilePayload(state, fileId)).source || "");
    const sourcePath = isVirtualFileId(fileId) ? (getVirtualFilePathFromId(fileId) || fileId) : fileId;
    const fileName = sourcePath.split("/").at(-1) || "shader.hlsl";
    deps.triggerFileDownload(fileName, content);
    deps.setStatus(state, deps.text(state, "status.export.file.done", { fileName }));
  }

  async function runViewerContextAction(
    actionId: ViewerContextActionId,
    fileId: string,
  ): Promise<void> {
    if (actionId === "copy-relative-path") {
      const includePath = toViewerRelativePathForFileId(fileId);
      hideContextMenu();
      const copied = await copyText(includePath);
      if (!copied) {
        deps.setStatus(state, deps.text(state, "status.copyRelativePath.failed", { path: includePath }));
        return;
      }
      deps.setStatus(state, deps.text(state, "status.copyRelativePath.copied", { path: includePath }));
      return;
    }
    if (actionId === "export-file") {
      hideContextMenu();
      await exportFileById(fileId);
      return;
    }
    if (actionId === "localize-to-workspace") {
      hideContextMenu();
      await localizeViewerFileToWorkspace(fileId);
    }
  }

  function showViewerFileContextMenu(fileId: string, point: { x: number; y: number }): void {
    traceRuntime("workspace", "show-viewer-file-context-menu", {
      fileId,
      x: point.x,
      y: point.y,
    });
    const entry = state.documentState.filesById.get(fileId);
    if (!entry) return;
    const canLocalize = !isVirtualFileId(fileId);
    showViewerContextMenu({
      menuEl: state.layout.workspaceContextMenuEl,
      actions: getViewerContextActions(state.locale, canLocalize),
      point,
      onAction: (actionId) => {
        void runViewerContextAction(actionId, fileId);
      },
    });
  }

  function resolveWorkspaceTargetFromSelectionKey(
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

  function resolvePrimaryWorkspaceSelectionTarget(): Exclude<VirtualWorkspaceContextTarget, { kind: "empty" }> | null {
    normalizeRuntimeWorkspaceSelection();
    const anchorKey = state.workspaceSelectionAnchorKey;
    if (anchorKey && state.workspaceSelectedEntryKeys.has(anchorKey)) {
      const fromAnchor = resolveWorkspaceTargetFromSelectionKey(anchorKey);
      if (fromAnchor) return fromAnchor;
    }
    for (const key of state.workspaceSelectedEntryKeys) {
      const target = resolveWorkspaceTargetFromSelectionKey(key);
      if (target) return target;
    }
    return null;
  }

  function setAllWorkspaceFoldersCollapsed(collapsed: boolean): void {
    const rootPath = state.virtualWorkspace.rootPath;
    state.virtualWorkspace.collapsedFolderPaths.clear();
    if (!collapsed) return;
    for (const folderPath of listVirtualWorkspaceFolders(state.virtualWorkspace)) {
      if (folderPath === rootPath) continue;
      state.virtualWorkspace.collapsedFolderPaths.add(folderPath);
    }
  }

  function applyFileRemapsToState(fileRemaps: VirtualWorkspaceFileRemap[]): void {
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

  async function dropRuntimeFile(fileId: string): Promise<void> {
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
    state.indexedWorkerDocsByFileId.delete(fileId);
    state.preciseAnalysisIndexedDocsByFileId.delete(fileId);
    state.preciseAnalysisDocVersionByFileId.delete(fileId);
    state.preciseAnalysisStateByFileId.delete(fileId);
    state.inactiveBranchRangesByFileId.delete(fileId);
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
      await Promise.all([
        state.lsClient.request("closeDocument", { fileId }),
        state.preciseAnalysisClient.request("closeDocument", { fileId }),
      ]);
    } catch (error) {
      console.warn("[shader-viewer-v2] closeDocument failed", { fileId, error });
    }
  }

  async function syncVirtualWorkspaceRuntime(options?: WorkspaceRuntimeSyncOptions): Promise<void> {
    traceRuntime("workspace", "sync-runtime-start", {
      preferredOpenFileId: options?.preferredOpenFileId || null,
      fileRemapCount: options?.fileRemaps?.length || 0,
      removedFileCount: options?.removedFileIds?.length || 0,
    });
    const remaps = options?.fileRemaps || [];
    applyFileRemapsToState(remaps);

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
      await dropRuntimeFile(fileId);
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

    deps.renderTabStrip();
    deps.renderFilesList(state.documentState.currentFileId);
    hideContextMenu();

    const preferred = options?.preferredOpenFileId && state.documentState.filesById.has(options.preferredOpenFileId)
      ? options.preferredOpenFileId
      : null;
    if (preferred) {
      await deps.openFile(state, preferred);
      return;
    }

    const current = state.documentState.currentFileId;
    if (current && state.documentState.filesById.has(current)) {
      const editorModel = state.editor.getModel();
      const currentModelFileId = editorModel ? state.modelFileIdByUri.get(String(editorModel.uri || "")) || null : null;
      if (currentModelFileId !== current) {
        await deps.openFile(state, current, state.currentNav?.line, state.currentNav?.col);
        return;
      }
      deps.syncActiveFileQueryParam(current);
      deps.persistSessionSnapshot();
      return;
    }

    const fallback = state.workbenchState.activeTabFileId
      || state.workbenchState.openTabFileIds[0]
      || state.manifest.initialFileId
      || state.manifest.files[0]?.fileId
      || null;
    if (isQuickStartTabId(fallback)) {
      deps.activateQuickStartTab({ ensureTab: false });
      return;
    }
    if (fallback && state.documentState.filesById.has(fallback)) {
      await deps.openFile(state, fallback);
      return;
    }
    deps.persistSessionSnapshot();
    traceRuntime("workspace", "sync-runtime-complete", {
      currentFileId: state.documentState.currentFileId,
      openTabCount: state.workbenchState.openTabFileIds.length,
      virtualFileCount: virtualFiles.length,
    });
  }

  function registerVirtualWorkspaceFiles(): void {
    for (const file of listVirtualWorkspaceFiles(state.virtualWorkspace)) {
      state.documentState.filesById.set(file.fileId, toVirtualFileEntry(file));
    }
  }

  async function finalizeWorkspaceMutation(
    options: {
      statusText?: string;
      syncOptions?: WorkspaceRuntimeSyncOptions;
      refreshFilesListOnly?: boolean;
    },
  ): Promise<void> {
    persistVirtualWorkspaceState(state.virtualWorkspace);
    if (options.syncOptions) {
      await syncVirtualWorkspaceRuntime(options.syncOptions);
    } else if (options.refreshFilesListOnly) {
      deps.renderFilesList(state.documentState.currentFileId);
      hideContextMenu();
    }
    if (options.statusText) {
      deps.setStatus(state, options.statusText);
    }
  }

  function setWorkspaceClipboard(
    mode: "copy" | "cut",
    target: Exclude<VirtualWorkspaceContextTarget, { kind: "empty" }>,
  ): void {
    state.workspaceClipboard = createWorkspaceClipboard(mode, target);
  }

  function resolveWorkspaceClipboardFileSource(): VirtualWorkspaceFile | null {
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
      texts: {
        fileNamePrompt: deps.text(state, "prompt.workspace.fileName"),
        extensionSelectPrompt: (optionLines: string) =>
          deps.text(state, "prompt.workspace.extension.select", { options: optionLines }),
        invalidExtensionSelection: (max: number) =>
          deps.text(state, "prompt.workspace.extension.invalid", { max }),
        importExtensionPrompt: (summary: string, total: number) =>
          deps.text(state, "prompt.workspace.importExtensions", { summary, entries: total }),
      },
    });
  }

  async function createWorkspaceFolderAt(parentPath: string): Promise<void> {
    const parent = parentPath || state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath;
    const input = window.prompt(deps.text(state, "prompt.workspace.folderName"), "new-folder");
    if (input === null) return;
    const created = createVirtualFolder(state.virtualWorkspace, parent, input);
    if (!created.ok) {
      deps.setStatus(state, deps.text(state, "status.workspace.createFolder.failed", { reason: created.reason }));
      return;
    }
    await finalizeWorkspaceMutation({
      refreshFilesListOnly: true,
      statusText: deps.text(state, "status.workspace.createFolder.created", { path: created.folderPath }),
    });
  }

  async function createWorkspaceFileAt(parentPath: string): Promise<void> {
    const parent = parentPath || state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath;
    const input = promptWorkspaceFileNameWithExtension("new-file.hlsl");
    if (input === null) return;
    const initialSource = buildWorkspaceFileTemplate(input);
    const created = createVirtualFile(state.virtualWorkspace, parent, input, initialSource);
    if (!created.ok) {
      deps.setStatus(state, deps.text(state, "status.workspace.createFile.failed", { reason: created.reason }));
      return;
    }
    await finalizeWorkspaceMutation({
      syncOptions: { preferredOpenFileId: created.file.fileId },
      statusText: deps.text(state, "status.workspace.createFile.created", { path: created.file.path }),
    });
  }

  async function moveWorkspaceEntryByDrag(
    entry: VirtualWorkspaceDragEntry,
    targetFolderPath: string,
  ): Promise<void> {
    if (entry.kind === "file") {
      const file = getVirtualFileById(state.virtualWorkspace, entry.fileId);
      if (!file) return;
      const previousPath = file.path;
      const moved = moveVirtualFile(state.virtualWorkspace, entry.fileId, targetFolderPath);
      if (!moved.ok) {
        deps.setStatus(state, deps.text(state, "status.workspace.move.failed", { reason: moved.reason }));
        return;
      }
      await finalizeWorkspaceMutation({
        syncOptions: {
          preferredOpenFileId: moved.file.fileId,
          fileRemaps: toSingleFileRemap(entry.fileId, previousPath, moved.file),
        },
        statusText: deps.text(state, "status.workspace.movedFile", { path: moved.file.path }),
      });
      return;
    }

    const moved = moveVirtualFolder(state.virtualWorkspace, entry.folderPath, targetFolderPath);
    if (!moved.ok) {
      deps.setStatus(state, deps.text(state, "status.workspace.move.failed", { reason: moved.reason }));
      return;
    }
    await finalizeWorkspaceMutation({
      syncOptions: {},
      statusText: deps.text(state, "status.workspace.movedFolder", { path: moved.folderPath }),
    });
  }

  async function runWorkspaceContextAction(
    actionId: WorkspaceContextActionId,
    target: VirtualWorkspaceContextTarget,
  ): Promise<void> {
    const targetFolderPath = getTargetFolderPath(target);
    if (actionId === "create-folder") {
      hideContextMenu();
      await createWorkspaceFolderAt(targetFolderPath);
      return;
    }
    if (actionId === "create-file") {
      hideContextMenu();
      await createWorkspaceFileAt(targetFolderPath);
      return;
    }
    if (actionId === "toggle-folder") {
      if (target.kind !== "folder") return;
      toggleVirtualWorkspaceFolderCollapsed(state.virtualWorkspace, target.folderPath);
      persistVirtualWorkspaceState(state.virtualWorkspace);
      deps.renderFilesList(state.documentState.currentFileId);
      return;
    }
    if (actionId === "copy-relative-path") {
      const relativePath = target.kind === "file"
        ? (toWorkspaceRelativePath(target.filePath) || target.filePath)
        : (toWorkspaceRelativePath(target.folderPath) || target.folderPath);
      hideContextMenu();
      const copied = await copyText(relativePath);
      if (!copied) {
        deps.setStatus(state, deps.text(state, "status.workspace.copyPath.failed", { path: relativePath }));
        return;
      }
      deps.setStatus(state, deps.text(state, "status.workspace.copyPath.copied", { path: relativePath }));
      return;
    }
    if (actionId === "expand-all" || actionId === "collapse-all") {
      setAllWorkspaceFoldersCollapsed(actionId === "collapse-all");
      persistVirtualWorkspaceState(state.virtualWorkspace);
      deps.renderFilesList(state.documentState.currentFileId);
      deps.setStatus(
        state,
        actionId === "collapse-all"
          ? deps.text(state, "status.workspace.folders.collapsed")
          : deps.text(state, "status.workspace.folders.expanded"),
      );
      return;
    }
    if (actionId === "copy" || actionId === "cut") {
      if (target.kind === "empty") return;
      setWorkspaceClipboard(actionId, target);
      hideContextMenu();
      const label = target.kind === "file"
        ? (toWorkspaceRelativePath(target.filePath) || target.filePath)
        : (toWorkspaceRelativePath(target.folderPath) || target.folderPath);
      deps.setStatus(
        state,
        actionId === "copy"
          ? deps.text(state, "status.workspace.clipboard.copied", { path: label })
          : deps.text(state, "status.workspace.clipboard.cut", { path: label }),
      );
      return;
    }
    if (actionId === "rename") {
      if (target.kind === "file") {
        const filename = target.filePath.split("/").pop() || "file.hlsl";
        const input = window.prompt(deps.text(state, "prompt.workspace.renameFile"), filename);
        if (input === null) return;
        const renamed = renameVirtualFile(state.virtualWorkspace, target.fileId, input);
        if (!renamed.ok) {
          deps.setStatus(state, deps.text(state, "status.workspace.rename.failed", { reason: renamed.reason }));
          return;
        }
        await finalizeWorkspaceMutation({
          syncOptions: {
            preferredOpenFileId: renamed.file.fileId,
            fileRemaps: toSingleFileRemap(target.fileId, target.filePath, renamed.file),
          },
          statusText: deps.text(state, "status.workspace.renamedFile", { path: renamed.file.path }),
        });
        return;
      }
      if (target.kind !== "folder") return;
      const name = target.folderPath.split("/").pop() || "folder";
      const input = window.prompt(deps.text(state, "prompt.workspace.renameFolder"), name);
      if (input === null) return;
      const renamed = renameVirtualFolder(state.virtualWorkspace, target.folderPath, input);
      if (!renamed.ok) {
        deps.setStatus(state, deps.text(state, "status.workspace.rename.failed", { reason: renamed.reason }));
        return;
      }
      await finalizeWorkspaceMutation({
        syncOptions: {},
        statusText: deps.text(state, "status.workspace.renamedFolder", { path: renamed.folderPath }),
      });
      return;
    }
    if (actionId === "delete") {
      const label = target.kind === "file"
        ? (toWorkspaceRelativePath(target.filePath) || target.filePath)
        : (toWorkspaceRelativePath(target.folderPath) || target.folderPath);
      const yes = window.confirm(deps.text(state, "prompt.workspace.deleteConfirm", { label }));
      if (!yes) return;
      if (target.kind === "file") {
        const removed = deleteVirtualFile(state.virtualWorkspace, target.fileId);
        if (!removed.ok) {
          deps.setStatus(state, deps.text(state, "status.workspace.delete.failed", { reason: removed.reason }));
          return;
        }
        await finalizeWorkspaceMutation({
          syncOptions: { removedFileIds: [target.fileId] },
          statusText: deps.text(state, "status.workspace.deletedFile", { path: label }),
        });
        return;
      }
      if (target.kind !== "folder") return;
      const removed = deleteVirtualFolder(state.virtualWorkspace, target.folderPath);
      if (!removed.ok) {
        deps.setStatus(state, deps.text(state, "status.workspace.delete.failed", { reason: removed.reason }));
        return;
      }
      await finalizeWorkspaceMutation({
        syncOptions: {},
        statusText: deps.text(state, "status.workspace.deletedFolder", { path: label }),
      });
      return;
    }
    if (actionId === "paste") {
      const clipboard = state.workspaceClipboard;
      hideContextMenu();
      if (!clipboard) return;
      if (clipboard.kind === "file") {
        const sourceFile = resolveWorkspaceClipboardFileSource();
        if (!sourceFile) {
          deps.setStatus(state, deps.text(state, "status.workspace.paste.failedSourceMissing"));
          return;
        }
        if (clipboard.mode === "copy") {
          const copied = copyVirtualFile(state.virtualWorkspace, sourceFile.fileId, targetFolderPath);
          if (!copied.ok) {
            deps.setStatus(state, deps.text(state, "status.workspace.paste.failedReason", { reason: copied.reason }));
            return;
          }
          await finalizeWorkspaceMutation({
            syncOptions: { preferredOpenFileId: copied.file.fileId },
            statusText: deps.text(state, "status.workspace.pastedFile", { path: copied.file.path }),
          });
          return;
        }
        const moved = moveVirtualFile(state.virtualWorkspace, sourceFile.fileId, targetFolderPath);
        if (!moved.ok) {
          deps.setStatus(state, deps.text(state, "status.workspace.paste.failedReason", { reason: moved.reason }));
          return;
        }
        state.workspaceClipboard = null;
        await finalizeWorkspaceMutation({
          syncOptions: {
            preferredOpenFileId: moved.file.fileId,
            fileRemaps: toSingleFileRemap(sourceFile.fileId, sourceFile.path, moved.file),
          },
          statusText: deps.text(state, "status.workspace.movedFile", { path: moved.file.path }),
        });
        return;
      }
      if (clipboard.kind !== "folder") return;
      if (clipboard.mode === "copy") {
        const copied = copyVirtualFolder(state.virtualWorkspace, clipboard.path, targetFolderPath);
        if (!copied.ok) {
          deps.setStatus(state, deps.text(state, "status.workspace.paste.failedReason", { reason: copied.reason }));
          return;
        }
        await finalizeWorkspaceMutation({
          syncOptions: {},
          statusText: deps.text(state, "status.workspace.pastedFolder", { path: copied.folderPath }),
        });
        return;
      }
      const moved = moveVirtualFolder(state.virtualWorkspace, clipboard.path, targetFolderPath);
      if (!moved.ok) {
        deps.setStatus(state, deps.text(state, "status.workspace.paste.failedReason", { reason: moved.reason }));
        return;
      }
      state.workspaceClipboard = null;
      await finalizeWorkspaceMutation({
        syncOptions: {},
        statusText: deps.text(state, "status.workspace.movedFolder", { path: moved.folderPath }),
      });
      return;
    }
    if (actionId === "duplicate") {
      hideContextMenu();
      if (target.kind === "file") {
        const copied = copyVirtualFile(state.virtualWorkspace, target.fileId, getVirtualFileParentPath(target.filePath));
        if (!copied.ok) {
          deps.setStatus(state, deps.text(state, "status.workspace.duplicate.failed", { reason: copied.reason }));
          return;
        }
        await finalizeWorkspaceMutation({
          syncOptions: { preferredOpenFileId: copied.file.fileId },
          statusText: deps.text(state, "status.workspace.duplicatedFile", { path: copied.file.path }),
        });
        return;
      }
      if (target.kind !== "folder") return;
      const parentFolderPath = target.folderPath.includes("/")
        ? target.folderPath.slice(0, target.folderPath.lastIndexOf("/"))
        : state.virtualWorkspace.rootPath;
      const copied = copyVirtualFolder(state.virtualWorkspace, target.folderPath, parentFolderPath);
      if (!copied.ok) {
        deps.setStatus(state, deps.text(state, "status.workspace.duplicate.failed", { reason: copied.reason }));
        return;
      }
      await finalizeWorkspaceMutation({
        syncOptions: {},
        statusText: deps.text(state, "status.workspace.duplicatedFolder", { path: copied.folderPath }),
      });
    }
  }

  function normalizeZipEntryPath(path: string): string {
    return normalizeZipEntryPathCore(path);
  }

  function getPathExtension(path: string): string {
    return getPathExtensionCore(path);
  }

  function toWorkspaceImportPath(entryPath: string): string | null {
    return toWorkspaceImportPathCore(state.virtualWorkspace.rootPath, entryPath);
  }

  function toWorkspaceExportPath(workspacePath: string): string {
    return toWorkspaceExportPathCore(state.virtualWorkspace.rootPath, workspacePath);
  }

  function ensureVirtualFolderPath(folderPath: string): boolean {
    let cursor = state.virtualWorkspace.rootPath;
    const relative = toWorkspaceRelativePath(folderPath);
    if (!relative) return true;
    const segments = relative.split("/").filter(Boolean);
    for (const segment of segments) {
      const next = `${cursor}/${segment}`;
      if (!state.virtualWorkspace.folders.has(next)) {
        const created = createVirtualFolder(state.virtualWorkspace, cursor, segment);
        if (!created.ok) return false;
      }
      cursor = next;
    }
    return true;
  }

  function exportWorkspaceZip(): void {
    const files = listVirtualWorkspaceFiles(state.virtualWorkspace);
    if (files.length === 0) {
      deps.setStatus(state, deps.text(state, "status.workspace.export.skipped"));
      return;
    }
    const candidates = collectWorkspaceZipCandidates(
      files,
      (workspacePath) => toWorkspaceExportPath(workspacePath),
    );
    const bytes = buildWorkspaceZipBytes(candidates);
    const blob = new Blob([bytes], { type: "application/zip" });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const filename = `${state.manifest.versionDir}-workspace-${stamp}.zip`;
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    deps.setStatus(state, deps.text(state, "status.workspace.export.done", { count: files.length }));
  }

  function promptWorkspaceImportExtensions(): Set<string> | null {
    return promptWorkspaceImportExtensionsCore({
      supportedExtensions: WORKSPACE_FILE_EXTENSIONS,
      importExtensions: WORKSPACE_IMPORT_EXTENSIONS,
      texts: {
        fileNamePrompt: deps.text(state, "prompt.workspace.fileName"),
        extensionSelectPrompt: (optionLines: string) =>
          deps.text(state, "prompt.workspace.extension.select", { options: optionLines }),
        invalidExtensionSelection: (max: number) =>
          deps.text(state, "prompt.workspace.extension.invalid", { max }),
        importExtensionPrompt: (summary: string, total: number) =>
          deps.text(state, "prompt.workspace.importExtensions", { summary, entries: total }),
      },
    });
  }

  async function importWorkspaceZip(file: File): Promise<void> {
    const readArchive = await tryReadWorkspaceZipArchive(file);
    if (!readArchive.ok) {
      deps.setStatus(state, deps.text(state, "status.workspace.import.failed", {
        message: readArchive.error || deps.text(state, "status.workspace.import.invalidArchive"),
      }));
      return;
    }

    const importExtensions = promptWorkspaceImportExtensions();
    if (!importExtensions || importExtensions.size === 0) {
      deps.setStatus(state, deps.text(state, "status.workspace.import.skippedNoReadable"));
      return;
    }

    const candidates = readArchive.entries
      .map((entry) => {
        const normalizedPath = normalizeZipEntryPath(entry.path);
        const workspacePath = toWorkspaceImportPath(normalizedPath);
        if (!workspacePath) return null;
        const ext = getPathExtension(workspacePath);
        if (!importExtensions.has(ext)) return null;
        return {
          workspacePath,
          source: entry.text,
        };
      })
      .filter((entry): entry is { workspacePath: string; source: string } => !!entry);

    if (candidates.length === 0) {
      deps.setStatus(state, deps.text(state, "status.workspace.import.skippedNoMatched"));
      return;
    }

    const importedIds: string[] = [];
    for (const candidate of candidates) {
      const slash = candidate.workspacePath.lastIndexOf("/");
      const folderPath = slash > 0 ? candidate.workspacePath.slice(0, slash) : state.virtualWorkspace.rootPath;
      const filename = slash > 0 ? candidate.workspacePath.slice(slash + 1) : candidate.workspacePath;
      ensureVirtualFolderPath(folderPath);
      const existing = getVirtualFileByPath(state.virtualWorkspace, candidate.workspacePath);
      if (existing) {
        updateVirtualFileSource(state.virtualWorkspace, existing.fileId, candidate.source);
        state.documentState.filesById.set(existing.fileId, toVirtualFileEntry(existing));
        importedIds.push(existing.fileId);
        continue;
      }

      const created = createVirtualFile(state.virtualWorkspace, folderPath, filename, candidate.source);
      if (!created.ok) continue;
      state.documentState.filesById.set(created.file.fileId, toVirtualFileEntry(created.file));
      importedIds.push(created.file.fileId);
    }

    if (importedIds.length === 0) {
      deps.setStatus(state, deps.text(state, "status.workspace.import.failedNoCreated"));
      return;
    }

    persistVirtualWorkspaceState(state.virtualWorkspace);
    await deps.syncIncludeGraphToWorker(state);
    deps.renderFilesList(importedIds[0] || state.documentState.currentFileId);
    await deps.openFile(state, importedIds[0]);
    deps.setStatus(state, deps.text(state, "status.workspace.import.done", {
      count: importedIds.length,
      name: file.name,
    }));
  }

  function buildWorkspaceShareSnapshot(): WorkspaceShareSnapshot {
    traceRuntime("workspace", "build-share-snapshot", {
      virtualFileCount: listVirtualWorkspaceFiles(state.virtualWorkspace).length,
    });
    const payload = buildWorkspaceSharePayloadCore({
      workspace: state.virtualWorkspace,
      openTabFileIds: state.workbenchState.openTabFileIds,
      activeTabFileId: state.workbenchState.activeTabFileId,
    });
    const encoded = encodeWorkspaceSharePayload(payload);
    let preferredFileId = state.documentState.currentFileId && isVirtualFileId(state.documentState.currentFileId)
      ? state.documentState.currentFileId
      : null;
    if (!preferredFileId && state.workbenchState.activeTabFileId && isVirtualFileId(state.workbenchState.activeTabFileId)) {
      preferredFileId = state.workbenchState.activeTabFileId;
    }
    if (!preferredFileId) {
      preferredFileId = listVirtualWorkspaceFiles(state.virtualWorkspace)[0]?.fileId || null;
    }
    return {
      encodedPayload: encoded.encoded,
      preferredFileId,
      fileCount: payload.f.length,
      rawBytes: encoded.rawBytes,
      compressedBytes: encoded.compressedBytes,
    };
  }

  function resolveSharedWorkspaceFileId(pathOrId: string): string | null {
    return resolveSharedWorkspaceFileIdCore(state.virtualWorkspace, pathOrId);
  }

  function applyWorkspaceSharePayload(payload: WorkspaceSharePayloadV1): {
    restored: boolean;
    preferredFileId: string | null;
    fileCount: number;
  } {
    traceRuntime("workspace", "apply-share-payload", {
      fileCount: payload.f.length,
      version: payload.v,
    });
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

  function renderWorkspaceFilesPanel(activeFileId: string | null): void {
    traceRuntime("workspace", "render-files-panel", {
      activeFileId,
      selectedFolderPath: state.virtualWorkspace.selectedFolderPath,
    });
    state.layout.filesListEl.classList.remove("shader-viewer-v2-list--docs-sitemap");
    normalizeRuntimeWorkspaceSelection();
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
        deps.renderFilesList(state.documentState.currentFileId);
      },
      onSelectionChange: (selectedEntryKeys, selectionAnchorKey) => {
        state.workspaceSelectedEntryKeys = new Set(selectedEntryKeys);
        state.workspaceSelectionAnchorKey = selectionAnchorKey;
        updateWorkspaceSelectionBadge();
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
        updateWorkspaceSelectionBadge();
        persistVirtualWorkspaceState(state.virtualWorkspace);
        deps.renderFilesList(state.documentState.currentFileId);
      },
      onSelectFile: (fileId) => {
        state.workspaceSelectedEntryKeys = new Set<VirtualWorkspaceEntryKey>([
          toWorkspaceFileSelectionKey(fileId),
        ]);
        state.workspaceSelectionAnchorKey = toWorkspaceFileSelectionKey(fileId);
        updateWorkspaceSelectionBadge();
        void deps.openFile(state, fileId);
      },
      onContextMenu: (target, point) => {
        showWorkspaceContextMenu(target, point);
      },
      onDropEntry: (entry, targetFolderPath) => {
        void moveWorkspaceEntryByDrag(entry, targetFolderPath);
      },
    });
    updateWorkspaceSelectionBadge();
  }

  function registerUiBindings(): void {
    traceRuntime("workspace", "register-ui-bindings");
    state.layout.filesCreateFolderEl.addEventListener("click", () => {
      void createWorkspaceFolderAt(state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath);
    });

    state.layout.filesCreateFileEl.addEventListener("click", () => {
      void createWorkspaceFileAt(state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath);
    });

    state.layout.filesLoadZipEl.addEventListener("click", () => {
      hideContextMenu();
      state.layout.filesZipInputEl.value = "";
      state.layout.filesZipInputEl.click();
    });

    state.layout.filesZipInputEl.addEventListener("change", () => {
      const file = state.layout.filesZipInputEl.files?.[0];
      state.layout.filesZipInputEl.value = "";
      if (!file) return;
      void importWorkspaceZip(file).catch((error) => {
        console.warn("[shader-viewer-v2] workspace zip import failed", error);
        const message = error instanceof Error ? error.message : String(error);
        deps.setStatus(state, deps.text(state, "status.workspace.import.failed", { message }));
      });
    });

    state.layout.filesExportZipEl.addEventListener("click", () => {
      hideContextMenu();
      exportWorkspaceZip();
    });

    state.layout.filesListEl.addEventListener("click", () => {
      hideContextMenu();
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

      const selectedTarget = resolvePrimaryWorkspaceSelectionTarget();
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
      hideContextMenu();
      void runWorkspaceContextAction(actionId, actionTarget);
    });

    document.addEventListener("click", (event) => {
      const target = event.target as Node | null;
      if (!state.layout.workspaceContextMenuEl.hidden) {
        if (target && state.layout.workspaceContextMenuEl.contains(target)) return;
        hideContextMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (!state.layout.workspaceContextMenuEl.hidden) {
        hideContextMenu();
      }
    });

    window.addEventListener("resize", () => {
      hideContextMenu();
    });
    window.addEventListener("scroll", () => {
      hideContextMenu();
    }, true);
  }

  return {
    registerUiBindings,
    hideContextMenu,
    isCurrentFileLocalizableVirtual,
    isEditorEditableContext,
    updateWorkspaceSelectionBadge,
    renderWorkspaceFilesPanel,
    registerVirtualWorkspaceFiles,
    resolveSharedWorkspaceFileId,
    buildWorkspaceShareSnapshot,
    applyWorkspaceSharePayload,
    syncVirtualWorkspaceRuntime,
    createWorkspaceFolderAt,
    createWorkspaceFileAt,
    importWorkspaceZip,
    exportWorkspaceZip,
    showViewerFileContextMenu,
  };
}
