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

  if (target.kind === "file") {
    actions.push({ id: "open-file", label: getViewerText(locale, "context.workspace.open-file"), enabled: true });
  }
  if (target.kind !== "file") {
    actions.push({ id: "new-file", label: getViewerText(locale, "context.workspace.new-file"), enabled: true });
    actions.push({ id: "new-folder", label: getViewerText(locale, "context.workspace.new-folder"), enabled: true });
    actions.push({ id: "collapse-all", label: getViewerText(locale, "context.workspace.collapse-all"), enabled: true });
    actions.push({ id: "expand-all", label: getViewerText(locale, "context.workspace.expand-all"), enabled: true });
  }
  if (canDuplicate) {
    actions.push({ id: "duplicate", label: getViewerText(locale, "context.workspace.duplicate"), enabled: true });
  }
  if (target.kind !== "empty") {
    actions.push({
      id: "copy-relative-path",
      label: getViewerText(locale, "context.workspace.copy-relative-path"),
      enabled: true,
    });
  }
  if (canRename) {
    actions.push({ id: "rename", label: getViewerText(locale, "context.workspace.rename"), enabled: true });
  }
  if (canDelete) {
    actions.push({ id: "delete", label: getViewerText(locale, "context.workspace.delete"), enabled: true, danger: true });
  }
  if (canCopyCut) {
    actions.push({ id: "copy", label: getViewerText(locale, "context.workspace.copy"), enabled: true });
    actions.push({ id: "cut", label: getViewerText(locale, "context.workspace.cut"), enabled: true });
  }
  actions.push({ id: "paste", label: getViewerText(locale, "context.workspace.paste"), enabled: hasClipboard });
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
