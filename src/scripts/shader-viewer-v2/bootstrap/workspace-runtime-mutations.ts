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
  promptWorkspaceFileNameWithExtension as promptWorkspaceFileNameWithExtensionCore,
} from "../workspace/file-prompts";
import { buildWorkspaceFileTemplate } from "../workspace/file-templates";
import {
  type VirtualWorkspaceContextTarget,
  type VirtualWorkspaceDragEntry,
} from "../ui/virtual-workspace-panel";
import {
  createWorkspaceClipboard,
  type WorkspaceContextActionId,
} from "../workspace/context-menu";
import type { RuntimeState } from "./runtime-state";
import { WORKSPACE_FILE_EXTENSIONS, WORKSPACE_IMPORT_EXTENSIONS } from "./constants";

type TextFn = (
  state: RuntimeState,
  key: string,
  params?: Record<string, string | number>,
) => string;

type WorkspaceRuntimeMutationsDeps = {
  text: TextFn;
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
};

export type WorkspaceRuntimeMutationsController = {
  createWorkspaceFolderAt: (parentPath: string) => Promise<void>;
  createWorkspaceFileAt: (parentPath: string) => Promise<void>;
  moveWorkspaceEntryByDrag: (entry: VirtualWorkspaceDragEntry, targetFolderPath: string) => Promise<void>;
  runWorkspaceContextAction: (actionId: WorkspaceContextActionId, target: VirtualWorkspaceContextTarget) => Promise<void>;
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
    await deps.finalizeWorkspaceMutation({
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
    await deps.finalizeWorkspaceMutation({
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
    if (actionId === "create-folder") {
      deps.hideContextMenu();
      await createWorkspaceFolderAt(targetFolderPath);
      return;
    }
    if (actionId === "create-file") {
      deps.hideContextMenu();
      await createWorkspaceFileAt(targetFolderPath);
      return;
    }
    if (actionId === "toggle-folder") {
      if (target.kind !== "folder") return;
      state.virtualWorkspace.collapsedFolderPaths.has(target.folderPath)
        ? state.virtualWorkspace.collapsedFolderPaths.delete(target.folderPath)
        : state.virtualWorkspace.collapsedFolderPaths.add(target.folderPath);
      deps.renderFilesList(state.documentState.currentFileId);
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
      if (target.kind === "file") {
        const filename = target.filePath.split("/").pop() || "file.hlsl";
        const input = window.prompt(deps.text(state, "prompt.workspace.renameFile"), filename);
        if (input === null) return;
        const renamed = renameVirtualFile(state.virtualWorkspace, target.fileId, input);
        if (!renamed.ok) {
          deps.setStatus(state, deps.text(state, "status.workspace.rename.failed", { reason: renamed.reason }));
          return;
        }
        await deps.finalizeWorkspaceMutation({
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
      await deps.finalizeWorkspaceMutation({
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
  };
}
