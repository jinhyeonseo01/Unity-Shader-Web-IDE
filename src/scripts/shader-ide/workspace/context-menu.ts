import { getVirtualFileParentPath } from "../state/virtual-workspace-state";
import type { VirtualWorkspaceContextTarget } from "../ui/virtual-workspace-panel";
import { getViewerText, type ViewerLocale } from "../i18n";
import { showContextMenu } from "../../shared/ui/context-menu";

export type WorkspaceClipboard = {
  mode: "copy" | "cut";
  kind: "file" | "folder";
  fileId?: string;
  path: string;
};

export type WorkspaceContextActionId =
  | "open-file"
  | "new-file"
  | "new-folder"
  | "duplicate"
  | "copy-relative-path"
  | "rename"
  | "delete"
  | "copy"
  | "cut"
  | "collapse-all"
  | "expand-all"
  | "paste";

export type WorkspaceContextAction = {
  id: WorkspaceContextActionId;
  label: string;
  enabled: boolean;
  danger?: boolean;
  group?: string;
};

export function hideWorkspaceContextMenu(menuEl: HTMLElement): void {
  menuEl.hidden = true;
  menuEl.innerHTML = "";
}

export function isWorkspaceRootFolder(rootPath: string, folderPath: string): boolean {
  return folderPath === rootPath;
}

export function getWorkspaceContextTargetFolderPath(
  target: VirtualWorkspaceContextTarget,
  fallbackFolderPath: string,
): string {
  if (target.kind === "folder") return target.folderPath;
  if (target.kind === "empty") return target.folderPath || fallbackFolderPath;
  return getVirtualFileParentPath(target.filePath);
}

export function getWorkspaceContextActions(
  rootPath: string,
  target: VirtualWorkspaceContextTarget,
  hasClipboard: boolean,
  locale: ViewerLocale,
): WorkspaceContextAction[] {
  const isRootFolder = target.kind === "folder" && isWorkspaceRootFolder(rootPath, target.folderPath);
  const canDuplicate = target.kind !== "empty" && !isRootFolder;
  const canRename = target.kind !== "empty" && !isRootFolder;
  const canDelete = target.kind !== "empty" && !isRootFolder;
  const canCopyCut = target.kind !== "empty" && !isRootFolder;
  const actions: WorkspaceContextAction[] = [];
  const add = (id: WorkspaceContextActionId, group: string, enabled = true, danger = false) => {
    actions.push({ id, label: getViewerText(locale, `context.workspace.${id}`), enabled, group, ...(danger ? { danger } : {}) });
  };

  // VS Code explorer order: create | open | clipboard | paths | rename & delete | tree view.
  // Delete stays last of the edit actions so it is never next to Copy.
  if (target.kind !== "file") {
    add("new-file", "create");
    add("new-folder", "create");
  }
  if (target.kind === "file") {
    add("open-file", "open");
  }
  if (canCopyCut) {
    add("cut", "clipboard");
    add("copy", "clipboard");
  }
  add("paste", "clipboard", hasClipboard);
  if (canDuplicate) {
    add("duplicate", "clipboard");
  }
  if (target.kind !== "empty") {
    add("copy-relative-path", "path");
  }
  if (canRename) {
    add("rename", "modify");
  }
  if (canDelete) {
    add("delete", "modify", true, true);
  }
  if (target.kind !== "file") {
    add("collapse-all", "tree");
    add("expand-all", "tree");
  }
  return actions;
}

// Keep menu rendering in one place so action ordering/style can evolve
// without touching workspace business logic in bootstrap.
export function showWorkspaceContextMenu(options: {
  menuEl: HTMLElement;
  actions: ReadonlyArray<WorkspaceContextAction>;
  point: { x: number; y: number };
  onAction: (actionId: WorkspaceContextActionId) => void;
}): void {
  showContextMenu<WorkspaceContextActionId>(options);
}

export function createWorkspaceClipboard(
  mode: "copy" | "cut",
  target: Exclude<VirtualWorkspaceContextTarget, { kind: "empty" }>,
): WorkspaceClipboard {
  return target.kind === "file"
    ? { mode, kind: "file", fileId: target.fileId, path: target.filePath }
    : { mode, kind: "folder", path: target.folderPath };
}
