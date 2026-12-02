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
  promptWorkspaceFileNameWithTemplate as promptWorkspaceFileNameWithTemplateCore,
  promptWorkspaceTextInput,
  type PartialWorkspacePromptTexts,
  type WorkspaceDialogApi,
} from "../workspace/file-prompts";
import {
  buildWorkspaceFileTemplate,
  listWorkspaceFileTemplates,
  type WorkspaceFileTemplateId,
} from "../workspace/file-templates";
import {
  type VirtualWorkspaceContextTarget,
  type VirtualWorkspaceDragEntry,
} from "../ui/virtual-workspace-panel";
import {
  createWorkspaceClipboard,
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
  function buildWorkspacePromptTexts(): PartialWorkspacePromptTexts {
    return {
      fileNamePrompt: deps.text(state, "prompt.workspace.fileName"),
      fileTemplateSelectTitle: deps.text(state, "layout.workspaceDialog.fileTemplate.title"),
      fileTemplateSelectDescription: deps.text(state, "layout.workspaceDialog.fileTemplate.description"),
      importExtensionTitle: deps.text(state, "layout.workspaceDialog.importExtensions.title"),
      importExtensionPrompt: (summary: string, total: number) =>
        deps.text(state, "prompt.workspace.importExtensions", { summary, entries: total }),
      invalidFileTemplateSelection: (max: number) =>
        deps.text(state, "prompt.workspace.fileTemplate.invalid", { max }),
      actionCreate: deps.text(state, "layout.workspaceDialog.action.create"),
      actionChoose: deps.text(state, "layout.workspaceDialog.action.choose"),
      actionImport: deps.text(state, "layout.workspaceDialog.action.import"),
      actionCancel: deps.text(state, "layout.workspaceDialog.action.cancel"),
      actionOk: deps.text(state, "layout.workspaceDialog.action.ok"),
      validationRequired: deps.text(state, "layout.workspaceDialog.validation.required"),
      importSelectionRequired: deps.text(state, "layout.workspaceDialog.validation.importSelectionRequired"),
    };
  }

  function buildFolderNamePromptTexts(): PartialWorkspacePromptTexts {
    return {
      ...buildWorkspacePromptTexts(),
      validationRequired: deps.text(state, "layout.workspaceDialog.validation.required"),
    };
  }

  async function promptWorkspaceFileWithTemplate(
    defaultTemplateId: WorkspaceFileTemplateId = "shader-urp-unlit",
  ): Promise<{ fileName: string; templateId: WorkspaceFileTemplateId } | null> {
    const selection = await promptWorkspaceFileNameWithTemplateCore({
      defaultTemplateId,
      templates: listWorkspaceFileTemplates().map((template) => ({
        templateId: template.id,
        extension: template.extension,
        defaultFilename: template.defaultFileName,
        label: deps.text(state, `workspace.template.${template.id}.label`),
        description: deps.text(state, `workspace.template.${template.id}.description`),
      })),
      dialog: deps.dialogApi,
      texts: buildWorkspacePromptTexts(),
    });
    if (!selection) return null;
    return {
      fileName: selection.fileName,
      templateId: selection.templateId as WorkspaceFileTemplateId,
    };
  }

  async function createWorkspaceFolderAt(parentPath: string): Promise<void> {
    const parent = parentPath || state.virtualWorkspace.selectedFolderPath || state.virtualWorkspace.rootPath;
    const input = await promptWorkspaceTextInput({
      title: deps.text(state, "prompt.workspace.folderName"),
      defaultValue: "new-folder",
      submitLabel: deps.text(state, "layout.workspaceDialog.action.create"),
      dialog: deps.dialogApi,
      texts: buildFolderNamePromptTexts(),
      validate: (value) => String(value || "").trim() ? null : deps.text(state, "layout.workspaceDialog.validation.required"),
    });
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
    const input = await promptWorkspaceFileWithTemplate();
    if (input === null) return;
    const initialSource = buildWorkspaceFileTemplate(input.fileName, input.templateId);
    const created = createVirtualFile(state.virtualWorkspace, parent, input.fileName, initialSource);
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
    if (actionId === "new-folder") {
      deps.hideContextMenu();
      await createWorkspaceFolderAt(targetFolderPath);
      return;
    }
    if (actionId === "new-file") {
      deps.hideContextMenu();
      await createWorkspaceFileAt(targetFolderPath);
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
        const input = await promptWorkspaceTextInput({
          title: deps.text(state, "prompt.workspace.renameFile"),
          defaultValue: filename,
          submitLabel: deps.text(state, "layout.workspaceDialog.action.ok"),
          dialog: deps.dialogApi,
          texts: buildWorkspacePromptTexts(),
          validate: (value) => String(value || "").trim() ? null : deps.text(state, "layout.workspaceDialog.validation.required"),
        });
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
      const input = await promptWorkspaceTextInput({
        title: deps.text(state, "prompt.workspace.renameFolder"),
        defaultValue: name,
        submitLabel: deps.text(state, "layout.workspaceDialog.action.ok"),
        dialog: deps.dialogApi,
        texts: buildWorkspacePromptTexts(),
        validate: (value) => String(value || "").trim() ? null : deps.text(state, "layout.workspaceDialog.validation.required"),
      });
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
  };
}
