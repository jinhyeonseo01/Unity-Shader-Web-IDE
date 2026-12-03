import { copyText } from "../../shared/clipboard";
import {
  copyVirtualFile,
  copyVirtualFolder,
  createVirtualFile,
  createVirtualFolder,
  deleteVirtualFile,
  deleteVirtualFolder,
  getVirtualFileById,
  getVirtualFileParentPath,
  moveVirtualFile,
  moveVirtualFolder,
  renameVirtualFile,
  renameVirtualFolder,
  type VirtualWorkspaceFile,
  type VirtualWorkspaceFileRemap,
} from "../state/virtual-workspace-state";
import { toWorkspaceRelativePath } from "../workspace/share-link";
import {
  confirmWorkspaceDanger,
  type PartialWorkspacePromptTexts,
  type WorkspaceDialogApi,
} from "../workspace/file-prompts";
import {
  buildWorkspaceFileTemplate,
  listWorkspaceFileTemplates,
  type WorkspaceFileTemplateId,
} from "../workspace/file-templates";
import { resolveVirtualEntryName } from "../state/virtual-workspace-state";
import {
  type VirtualWorkspaceContextTarget,
  type VirtualWorkspaceDragEntry,
  type WorkspaceInlineEdit,
} from "../ui/virtual-workspace-panel";
import {
  toWorkspaceFileSelectionKey,
  toWorkspaceFolderSelectionKey,
  type VirtualWorkspaceEntryKey,
} from "../state/workspace-selection-state";
import {
  createWorkspaceClipboard,
  templateIdOfAction,
  type WorkspaceContextActionId,
} from "../workspace/context-menu";
import type { RuntimeState } from "./runtime-state";

type TextFn = (
  state: RuntimeState,
  key: string,
  params?: Record<string, string | number>,
) => string;

type WorkspaceRuntimeMutationsDeps = {
  text: TextFn;
  dialogApi: WorkspaceDialogApi;
  setStatus: (state: RuntimeState, text: string) => void;
  hideContextMenu: () => void;
  getTargetFolderPath: (target: VirtualWorkspaceContextTarget) => string;
  setAllWorkspaceFoldersCollapsed: (collapsed: boolean) => void;
  renderFilesList: (activeFileId: string | null) => void;
  finalizeWorkspaceMutation: (
    options: {
      statusText?: string;
      syncOptions?: {
        preferredOpenFileId?: string | null;
        fileRemaps?: VirtualWorkspaceFileRemap[];
        removedFileIds?: string[];
      };
      refreshFilesListOnly?: boolean;
    },
  ) => Promise<void>;
  resolveWorkspaceClipboardFileSource: () => VirtualWorkspaceFile | null;
  focusWorkspaceEntry: (key: VirtualWorkspaceEntryKey) => void;
};

export type WorkspaceRuntimeMutationsController = {
  createWorkspaceFolderAt: (parentPath: string) => void;
  createWorkspaceFileAt: (parentPath: string, templateId?: WorkspaceFileTemplateId) => void;
  moveWorkspaceEntryByDrag: (entry: VirtualWorkspaceDragEntry, targetFolderPath: string) => Promise<void>;
  runWorkspaceContextAction: (actionId: WorkspaceContextActionId, target: VirtualWorkspaceContextTarget) => Promise<void>;
  commitInlineEdit: (name: string, refocus: boolean) => Promise<void>;
  cancelInlineEdit: (refocus: boolean) => void;
};

function toSingleFileRemap(
  previousFileId: string,
  previousPath: string,
  file: VirtualWorkspaceFile,
): VirtualWorkspaceFileRemap[] {
  return [{ previousFileId, previousPath, file }];
}

export function createWorkspaceRuntimeMutationsController(
  state: RuntimeState,
  deps: WorkspaceRuntimeMutationsDeps,
): WorkspaceRuntimeMutationsController {
  function buildWorkspacePromptTexts(): PartialWorkspacePromptTexts {
    return {
      importExtensionTitle: deps.text(state, "layout.workspaceDialog.importExtensions.title"),
      importExtensionPrompt: (summary: string, total: number) =>
        deps.text(state, "prompt.workspace.importExtensions", { summary, entries: total }),
      actionImport: deps.text(state, "layout.workspaceDialog.action.import"),
      actionCancel: deps.text(state, "layout.workspaceDialog.action.cancel"),
      importSelectionRequired: deps.text(state, "layout.workspaceDialog.validation.importSelectionRequired"),
    };
  }

  // New folder and rename are typed in the tree (VS Code style): the edit is
  // state the explorer render draws as an input; Enter or leaving it commits.
  function startInlineEdit(edit: WorkspaceInlineEdit): void {
    deps.hideContextMenu();
    state.workspaceInlineEdit = edit;
    if (edit.kind !== "rename") state.virtualWorkspace.collapsedFolderPaths.delete(edit.parentPath);
    deps.renderFilesList(state.documentState.currentFileId);
  }

  function selectEntry(key: VirtualWorkspaceEntryKey): void {
    state.workspaceSelectedEntryKeys = new Set([key]);
    state.workspaceSelectionAnchorKey = key;
  }

  function inlineEditEntryKey(edit: WorkspaceInlineEdit): VirtualWorkspaceEntryKey {
    if (edit.kind !== "rename") return toWorkspaceFolderSelectionKey(edit.parentPath);
    return edit.target.kind === "file"
      ? toWorkspaceFileSelectionKey(edit.target.fileId)
      : toWorkspaceFolderSelectionKey(edit.target.folderPath);
  }

  function cancelInlineEdit(refocus: boolean): void {
    const edit = state.workspaceInlineEdit;
    if (!edit) return;
    state.workspaceInlineEdit = null;
    deps.renderFilesList(state.documentState.currentFileId);
    if (refocus) deps.focusWorkspaceEntry(inlineEditEntryKey(edit));
  }

  async function commitInlineEdit(name: string, refocus: boolean): Promise<void> {
    const edit = state.workspaceInlineEdit;
    if (!edit) return;
    state.workspaceInlineEdit = null;
    const failed = (key: string, reason: string): void => {
      deps.renderFilesList(state.documentState.currentFileId);
      deps.setStatus(state, deps.text(state, key, { reason }));
      if (refocus) deps.focusWorkspaceEntry(inlineEditEntryKey(edit));
    };

    if (edit.kind === "create-folder") {
      const created = createVirtualFolder(state.virtualWorkspace, edit.parentPath, name);
      if (!created.ok) return failed("status.workspace.createFolder.failed", created.reason);
      const key = toWorkspaceFolderSelectionKey(created.folderPath);
      selectEntry(key);
      await deps.finalizeWorkspaceMutation({
        refreshFilesListOnly: true,
        statusText: deps.text(state, "status.workspace.createFolder.created", { path: created.folderPath }),
      });
      if (refocus) deps.focusWorkspaceEntry(key);
      return;
    }

    if (edit.kind === "create-file") {
      const fileName = resolveVirtualEntryName("file", name);
      const source = buildWorkspaceFileTemplate(fileName, edit.templateId ?? undefined);
      const created = createVirtualFile(state.virtualWorkspace, edit.parentPath, fileName, source);
      if (!created.ok) return failed("status.workspace.createFile.failed", created.reason);
      const key = toWorkspaceFileSelectionKey(created.file.fileId);
      selectEntry(key);
      await deps.finalizeWorkspaceMutation({
        syncOptions: { preferredOpenFileId: created.file.fileId },
        statusText: deps.text(state, "status.workspace.createFile.created", { path: created.file.path }),
      });
      if (refocus) deps.focusWorkspaceEntry(key);
      return;
    }

    const target = edit.target;
    if (target.kind === "file") {
      const renamed = renameVirtualFile(state.virtualWorkspace, target.fileId, name);
      if (!renamed.ok) return failed("status.workspace.rename.failed", renamed.reason);
      const key = toWorkspaceFileSelectionKey(renamed.file.fileId);
      selectEntry(key);
      await deps.finalizeWorkspaceMutation({
        syncOptions: {
          preferredOpenFileId: renamed.file.fileId,
          fileRemaps: toSingleFileRemap(target.fileId, target.filePath, renamed.file),
        },
        statusText: deps.text(state, "status.workspace.renamedFile", { path: renamed.file.path }),
      });
      if (refocus) deps.focusWorkspaceEntry(key);
      return;
    }

    const renamed = renameVirtualFolder(state.virtualWorkspace, target.folderPath, name);
    if (!renamed.ok) return failed("status.workspace.rename.failed", renamed.reason);
    const key = toWorkspaceFolderSelectionKey(renamed.folderPath);
    selectEntry(key);
    await deps.finalizeWorkspaceMutation({
      syncOptions: {},
      statusText: deps.text(state, "status.workspace.renamedFolder", { path: renamed.folderPath }),
    });
    if (refocus) deps.focusWorkspaceEntry(key);
  }

  function createWorkspaceFolderAt(parentPath: string): void {
    const parent = parentPath || state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath;
    startInlineEdit({ kind: "create-folder", parentPath: parent, draft: "" });
  }

  // "New File..." starts empty; a template from "New from Template ▸" starts
  // with its file name, the part before the extension selected.
  function createWorkspaceFileAt(parentPath: string, templateId?: WorkspaceFileTemplateId): void {
    const parent = parentPath || state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath;
    const template = templateId ? listWorkspaceFileTemplates().find((item) => item.id === templateId) : undefined;
    const initialName = template?.defaultFileName ?? "";
    startInlineEdit({ kind: "create-file", parentPath: parent, draft: initialName, initialName, templateId: template?.id ?? null });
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
      await deps.finalizeWorkspaceMutation({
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
    await deps.finalizeWorkspaceMutation({
      syncOptions: {},
      statusText: deps.text(state, "status.workspace.movedFolder", { path: moved.folderPath }),
    });
  }

  async function runWorkspaceContextAction(
    actionId: WorkspaceContextActionId,
    target: VirtualWorkspaceContextTarget,
  ): Promise<void> {
    const targetFolderPath = deps.getTargetFolderPath(target);
    if (actionId === "new-folder") {
      createWorkspaceFolderAt(targetFolderPath);
      return;
    }
    const templateId = templateIdOfAction(actionId);
    if (actionId === "new-file" || templateId) {
      createWorkspaceFileAt(targetFolderPath, templateId ?? undefined);
      return;
    }
    if (actionId === "copy-relative-path") {
      const relativePath = target.kind === "file"
        ? (toWorkspaceRelativePath(target.filePath) || target.filePath)
        : (toWorkspaceRelativePath(target.folderPath) || target.folderPath);
      deps.hideContextMenu();
      const copied = await copyText(relativePath);
      if (!copied) {
        deps.setStatus(state, deps.text(state, "status.workspace.copyPath.failed", { path: relativePath }));
        return;
      }
      deps.setStatus(state, deps.text(state, "status.workspace.copyPath.copied", { path: relativePath }));
      return;
    }
    if (actionId === "expand-all" || actionId === "collapse-all") {
      deps.setAllWorkspaceFoldersCollapsed(actionId === "collapse-all");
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
      state.workspaceClipboard = createWorkspaceClipboard(actionId, target);
      deps.hideContextMenu();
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
      if (target.kind === "empty") return;
      const currentName = (target.kind === "file" ? target.filePath : target.folderPath).split("/").pop() || "";
      startInlineEdit({ kind: "rename", target, draft: currentName });
      return;
    }
    if (actionId === "delete") {
      const label = target.kind === "file"
        ? (toWorkspaceRelativePath(target.filePath) || target.filePath)
        : (toWorkspaceRelativePath(target.folderPath) || target.folderPath);
      const yes = await confirmWorkspaceDanger({
        title: deps.text(state, "context.workspace.delete"),
        description: deps.text(state, "prompt.workspace.deleteConfirm", { label }),
        submitLabel: deps.text(state, "context.workspace.delete"),
        dialog: deps.dialogApi,
        texts: buildWorkspacePromptTexts(),
      });
      if (!yes) return;
      if (target.kind === "file") {
        const removed = deleteVirtualFile(state.virtualWorkspace, target.fileId);
        if (!removed.ok) {
          deps.setStatus(state, deps.text(state, "status.workspace.delete.failed", { reason: removed.reason }));
          return;
        }
        await deps.finalizeWorkspaceMutation({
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
      await deps.finalizeWorkspaceMutation({
        syncOptions: {},
        statusText: deps.text(state, "status.workspace.deletedFolder", { path: label }),
      });
      return;
    }
    if (actionId === "paste") {
      const clipboard = state.workspaceClipboard;
      deps.hideContextMenu();
      if (!clipboard) return;
      if (clipboard.kind === "file") {
        const sourceFile = deps.resolveWorkspaceClipboardFileSource();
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
          await deps.finalizeWorkspaceMutation({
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
        await deps.finalizeWorkspaceMutation({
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
        await deps.finalizeWorkspaceMutation({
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
      await deps.finalizeWorkspaceMutation({
        syncOptions: {},
        statusText: deps.text(state, "status.workspace.movedFolder", { path: moved.folderPath }),
      });
      return;
    }
    if (actionId === "duplicate") {
      deps.hideContextMenu();
      if (target.kind === "file") {
        const copied = copyVirtualFile(state.virtualWorkspace, target.fileId, getVirtualFileParentPath(target.filePath));
        if (!copied.ok) {
          deps.setStatus(state, deps.text(state, "status.workspace.duplicate.failed", { reason: copied.reason }));
          return;
        }
        await deps.finalizeWorkspaceMutation({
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
      await deps.finalizeWorkspaceMutation({
        syncOptions: {},
        statusText: deps.text(state, "status.workspace.duplicatedFolder", { path: copied.folderPath }),
      });
    }
  }

  return {
    createWorkspaceFolderAt,
    createWorkspaceFileAt,
    moveWorkspaceEntryByDrag,
    runWorkspaceContextAction,
    commitInlineEdit,
    cancelInlineEdit,
  };
}
