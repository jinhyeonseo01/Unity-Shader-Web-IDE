import { getVirtualFileParentPath } from "../state/virtual-workspace-state";
import type { VirtualWorkspaceContextTarget } from "../ui/virtual-workspace-panel";
import { getViewerText, type ViewerLocale } from "../i18n";
import {
  ChevronsDownUp,
  ChevronsUpDown,
  ClipboardPaste,
  Copy,
  CopyPlus,
  FileBox,
  FileCode,
  FilePlus,
  FolderPlus,
  Link,
  PencilLine,
  Scissors,
  Trash2,
  Waypoints,
} from "lucide";
import type { ContextMenuAction } from "../../shared/ui/context-menu";
import type { IconNode } from "../../shared/ui/lucide-icon";
import { listWorkspaceFileTemplates, type WorkspaceFileTemplateId } from "./file-templates";

export type WorkspaceClipboard = {
  mode: "copy" | "cut";
  kind: "file" | "folder";
  fileId?: string;
  path: string;
};

export type WorkspaceNewFromTemplateActionId = `new-from-template:${WorkspaceFileTemplateId}`;

export type WorkspaceContextActionId =
  | "open-file"
  | "show-in-graph"
  | "new-file"
  | "new-from-template"
  | WorkspaceNewFromTemplateActionId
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

export type WorkspaceContextAction = ContextMenuAction<WorkspaceContextActionId>;

const NEW_FROM_TEMPLATE_PREFIX = "new-from-template:";

/** The template a "New from Template ▸" item creates, or null for other actions. */
export function templateIdOfAction(actionId: WorkspaceContextActionId): WorkspaceFileTemplateId | null {
  return actionId.startsWith(NEW_FROM_TEMPLATE_PREFIX)
    ? actionId.slice(NEW_FROM_TEMPLATE_PREFIX.length) as WorkspaceFileTemplateId
    : null;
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

// The explorer keydown handler in workspace-runtime-controller binds these same keys.
const WORKSPACE_ACTION_SHORTCUTS: Partial<Record<WorkspaceContextActionId, string>> = {
  cut: "Mod+X",
  copy: "Mod+C",
  paste: "Mod+V",
  duplicate: "Mod+D",
  "copy-relative-path": "Mod+Shift+C",
  rename: "F2",
  delete: "Delete",
};

const WORKSPACE_ACTION_ICONS: Record<Exclude<WorkspaceContextActionId, WorkspaceNewFromTemplateActionId>, IconNode> = {
  "open-file": FileCode as IconNode,
  "show-in-graph": Waypoints as IconNode,
  "new-file": FilePlus as IconNode,
  "new-from-template": FileBox as IconNode,
  "new-folder": FolderPlus as IconNode,
  duplicate: CopyPlus as IconNode,
  "copy-relative-path": Link as IconNode,
  rename: PencilLine as IconNode,
  delete: Trash2 as IconNode,
  copy: Copy as IconNode,
  cut: Scissors as IconNode,
  "collapse-all": ChevronsDownUp as IconNode,
  "expand-all": ChevronsUpDown as IconNode,
  paste: ClipboardPaste as IconNode,
};

function formatShortcut(shortcut: string): string {
  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || "");
  return shortcut.replace("Mod", isMac ? "⌘" : "Ctrl");
}

export function getWorkspaceContextActions(
  rootPath: string,
  target: VirtualWorkspaceContextTarget,
  hasClipboard: boolean,
  locale: ViewerLocale,
): WorkspaceContextAction[] {
  const isRootFolder = target.kind === "folder" && isWorkspaceRootFolder(rootPath, target.folderPath);
  const canDuplicate = target.kind !== "empty" && !isRootFolder;
  // On the root it renames the workspace.
  const canRename = target.kind !== "empty";
  const canDelete = target.kind !== "empty" && !isRootFolder;
  const canCopyCut = target.kind !== "empty" && !isRootFolder;
  const actions: WorkspaceContextAction[] = [];
  const add = (
    id: Exclude<WorkspaceContextActionId, WorkspaceNewFromTemplateActionId>,
    group: string,
    enabled = true,
    danger = false,
  ) => {
    const shortcut = WORKSPACE_ACTION_SHORTCUTS[id];
    actions.push({
      id,
      label: getViewerText(locale, `context.workspace.${id}`),
      enabled,
      group,
      icon: WORKSPACE_ACTION_ICONS[id],
      ...(danger ? { danger } : {}),
      ...(shortcut ? { shortcut: formatShortcut(shortcut) } : {}),
    });
  };

  // VS Code explorer order: create | open | clipboard | paths | rename & delete | tree view.
  // Delete stays last of the edit actions so it is never next to Copy.
  if (target.kind !== "file") {
    add("new-file", "create");
    add("new-from-template", "create");
    actions[actions.length - 1].submenu = buildTemplateSubmenu(locale);
    add("new-folder", "create");
  }
  if (target.kind === "file") {
    add("open-file", "open");
    add("show-in-graph", "open");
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

// Starter files by type (.shader, .hlsl, ...), one group per extension. The
// empty .txt is left out: "New File..." makes any plain file.
function buildTemplateSubmenu(locale: ViewerLocale): WorkspaceContextAction[] {
  return listWorkspaceFileTemplates()
    .filter((template) => template.id !== "txt-empty")
    .map((template) => ({
      id: `${NEW_FROM_TEMPLATE_PREFIX}${template.id}` as WorkspaceNewFromTemplateActionId,
      label: getViewerText(locale, `workspace.template.${template.id}.label`),
      title: getViewerText(locale, `workspace.template.${template.id}.description`),
      enabled: true,
      group: template.extension,
    }));
}

export function createWorkspaceClipboard(
  mode: "copy" | "cut",
  target: Exclude<VirtualWorkspaceContextTarget, { kind: "empty" }>,
): WorkspaceClipboard {
  return target.kind === "file"
    ? { mode, kind: "file", fileId: target.fileId, path: target.filePath }
    : { mode, kind: "folder", path: target.folderPath };
}
