import type { VirtualWorkspaceFile } from "../state/virtual-workspace-state";
import { getVirtualFileDisplayName, getVirtualFolderDisplayName } from "../state/virtual-workspace-state";
import {
  resolveWorkspaceSelectionGesture,
  toWorkspaceFileSelectionKey,
  toWorkspaceFolderSelectionKey,
  type VirtualWorkspaceEntryKey,
} from "../state/workspace-selection-state";

export type VirtualWorkspaceContextTarget =
  | { kind: "empty"; folderPath: string }
  | { kind: "folder"; folderPath: string }
  | { kind: "file"; fileId: string; filePath: string };

export type RenderVirtualWorkspacePanelOptions = {
  folders: string[];
  files: VirtualWorkspaceFile[];
  query: string;
  activeFileId: string | null;
  selectedFolderPath: string;
  selectedEntryKeys: ReadonlySet<VirtualWorkspaceEntryKey>;
  selectionAnchorKey: VirtualWorkspaceEntryKey | null;
  collapsedFolderPaths: Set<string>;
  listEl: HTMLElement;
  emptyEl: HTMLElement;
  onToggleFolder: (folderPath: string) => void;
  onSelectionChange: (
    selectedEntryKeys: Set<VirtualWorkspaceEntryKey>,
    selectionAnchorKey: VirtualWorkspaceEntryKey | null,
  ) => void;
  onSelectFolder: (folderPath: string) => void;
  onSelectFile: (fileId: string) => void;
  onContextMenu: (target: VirtualWorkspaceContextTarget, point: { x: number; y: number }) => void;
};

type TreeRow =
  | {
    kind: "folder";
    path: string;
    depth: number;
    hasChildren: boolean;
    isCollapsed: boolean;
  }
  | {
    kind: "file";
    file: VirtualWorkspaceFile;
    depth: number;
  };

function normalize(value: string): string {
  return String(value || "").trim().toLowerCase();
}

function folderDepth(path: string): number {
  const parts = String(path || "").split("/").filter((item) => item.length > 0);
  return Math.max(0, parts.length - 1);
}

function parentPath(path: string): string | null {
  const normalized = String(path || "");
  const index = normalized.lastIndexOf("/");
  if (index <= 0) return null;
  return normalized.slice(0, index);
}

export function renderVirtualWorkspacePanel(options: RenderVirtualWorkspacePanelOptions): void {
  const query = normalize(options.query);
  const folderSet = new Set(options.folders);
  const filesByParent = new Map<string, VirtualWorkspaceFile[]>();
  const folderChildren = new Map<string, string[]>();

  for (const folder of options.folders) {
    const parent = parentPath(folder);
    if (!parent || !folderSet.has(parent)) continue;
    const list = folderChildren.get(parent) || [];
    list.push(folder);
    folderChildren.set(parent, list);
  }

  for (const file of options.files) {
    const parent = parentPath(file.path) || "";
    const list = filesByParent.get(parent) || [];
    list.push(file);
    filesByParent.set(parent, list);
  }

  for (const list of folderChildren.values()) {
    list.sort((a, b) => a.localeCompare(b));
  }
  for (const list of filesByParent.values()) {
    list.sort((a, b) => a.path.localeCompare(b.path));
  }

  const rootPath = options.folders.find((item) => !parentPath(item)) || options.folders[0] || "Assets";
  const inQueryMode = query.length > 0;

  function folderMatches(folderPath: string): boolean {
    if (!inQueryMode) return true;
    return folderPath.toLowerCase().includes(query);
  }

  function fileMatches(file: VirtualWorkspaceFile): boolean {
    if (!inQueryMode) return true;
    return file.path.toLowerCase().includes(query);
  }

  function collectRows(folderPath: string): TreeRow[] {
    const depth = folderDepth(folderPath);
    const childFolders = folderChildren.get(folderPath) || [];
    const childFiles = filesByParent.get(folderPath) || [];
    const nestedFolderRows: TreeRow[] = [];
    const fileRows: TreeRow[] = [];

    for (const childFolder of childFolders) {
      nestedFolderRows.push(...collectRows(childFolder));
    }
    for (const childFile of childFiles) {
      if (!fileMatches(childFile)) continue;
      fileRows.push({ kind: "file", file: childFile, depth: depth + 1 });
    }

    const hasDescendantRows = nestedFolderRows.length > 0 || fileRows.length > 0;
    const includeFolder = folderMatches(folderPath) || hasDescendantRows;
    if (!includeFolder) return [];

    const hasChildren = childFolders.length > 0 || childFiles.length > 0;
    const isCollapsed = !inQueryMode && folderPath !== rootPath && options.collapsedFolderPaths.has(folderPath);
    const rows: TreeRow[] = [
      { kind: "folder", path: folderPath, depth, hasChildren, isCollapsed },
    ];
    if (!isCollapsed) {
      rows.push(...nestedFolderRows);
      rows.push(...fileRows);
    }
    return rows;
  }

  const rows = collectRows(rootPath);
  options.listEl.innerHTML = "";
  let liveSelection = new Set<VirtualWorkspaceEntryKey>(options.selectedEntryKeys);
  let liveAnchor = options.selectionAnchorKey;
  const orderedEntryKeys: VirtualWorkspaceEntryKey[] = rows.map((row) => (
    row.kind === "folder" ? toWorkspaceFolderSelectionKey(row.path) : toWorkspaceFileSelectionKey(row.file.fileId)
  ));

  const applySelectionClasses = (selection: ReadonlySet<VirtualWorkspaceEntryKey>) => {
    const items = options.listEl.querySelectorAll<HTMLElement>(".shader-viewer-v2-tree-item[data-entry-key]");
    for (const item of items) {
      const key = item.dataset.entryKey as VirtualWorkspaceEntryKey | undefined;
      item.classList.toggle("is-selected", !!key && selection.has(key));
    }
  };

  const selectWithGesture = (
    key: VirtualWorkspaceEntryKey,
    event: MouseEvent,
  ): { selectedEntryKeys: Set<VirtualWorkspaceEntryKey>; anchorKey: VirtualWorkspaceEntryKey | null } => {
    const next = resolveWorkspaceSelectionGesture(
      orderedEntryKeys,
      liveSelection,
      liveAnchor,
      key,
      {
        toggle: event.ctrlKey || event.metaKey,
        range: event.shiftKey,
      },
    );
    liveSelection = next.selectedEntryKeys;
    liveAnchor = next.anchorKey;
    options.onSelectionChange(next.selectedEntryKeys, next.anchorKey);
    applySelectionClasses(next.selectedEntryKeys);
    return next;
  };

  const selectSingleForContextMenu = (key: VirtualWorkspaceEntryKey): void => {
    if (liveSelection.has(key)) return;
    const next = new Set<VirtualWorkspaceEntryKey>([key]);
    liveSelection = next;
    liveAnchor = key;
    options.onSelectionChange(next, key);
    applySelectionClasses(next);
  };

  for (const row of rows) {
    if (row.kind === "folder") {
      const wrap = document.createElement("div");
      wrap.className = "shader-viewer-v2-tree-row shader-viewer-v2-tree-row--folder";
      wrap.style.setProperty("--svv2-tree-depth", String(row.depth));
      const isRootRow = row.path === rootPath;
      const canToggle = row.hasChildren && !isRootRow;

      const twisty = document.createElement("button");
      twisty.type = "button";
      twisty.className = "shader-viewer-v2-tree-twisty";
      twisty.title = canToggle ? (row.isCollapsed ? "Expand folder" : "Collapse folder") : "Folder";
      twisty.textContent = row.hasChildren ? (row.isCollapsed ? "▸" : "▾") : " ";
      if (!canToggle && row.hasChildren) {
        twisty.classList.add("is-static");
      }
      twisty.disabled = !canToggle;
      twisty.addEventListener("click", (event) => {
        event.stopPropagation();
        if (!canToggle) return;
        options.onToggleFolder(row.path);
      });
      wrap.appendChild(twisty);

      const button = document.createElement("button");
      button.type = "button";
      const folderEntryKey = toWorkspaceFolderSelectionKey(row.path);
      button.className = `shader-viewer-v2-item shader-viewer-v2-tree-item shader-viewer-v2-tree-folder${
        options.selectedEntryKeys.has(folderEntryKey) ? " is-selected" : ""
      }`;
      button.dataset.entryKey = folderEntryKey;
      button.textContent = getVirtualFolderDisplayName(row.path);
      button.title = row.path;
      button.addEventListener("click", (event) => {
        selectWithGesture(folderEntryKey, event);
        options.onSelectFolder(row.path);
      });
      button.addEventListener("dblclick", () => {
        if (!canToggle) return;
        options.onToggleFolder(row.path);
      });
      button.addEventListener("contextmenu", (event) => {
        event.preventDefault();
        selectSingleForContextMenu(folderEntryKey);
        options.onSelectFolder(row.path);
        options.onContextMenu({ kind: "folder", folderPath: row.path }, { x: event.clientX, y: event.clientY });
      });
      wrap.appendChild(button);
      options.listEl.appendChild(wrap);
      continue;
    }

    const wrap = document.createElement("div");
    wrap.className = "shader-viewer-v2-tree-row shader-viewer-v2-tree-row--file";
    wrap.style.setProperty("--svv2-tree-depth", String(row.depth));

    const spacer = document.createElement("span");
    spacer.className = "shader-viewer-v2-tree-twisty shader-viewer-v2-tree-twisty--spacer";
    spacer.textContent = " ";
    wrap.appendChild(spacer);

    const button = document.createElement("button");
    button.type = "button";
    const fileEntryKey = toWorkspaceFileSelectionKey(row.file.fileId);
    const isSelected = options.selectedEntryKeys.has(fileEntryKey);
    button.className = `shader-viewer-v2-item shader-viewer-v2-tree-item shader-viewer-v2-tree-file${
      isSelected ? " is-selected" : ""
    }${
      row.file.fileId === options.activeFileId ? " is-active" : ""
    }`;
    button.dataset.entryKey = fileEntryKey;
    button.textContent = getVirtualFileDisplayName(row.file.path);
    button.title = row.file.path;
    button.addEventListener("click", (event) => {
      const selection = selectWithGesture(fileEntryKey, event);
      const hasModifiers = !!(event.ctrlKey || event.metaKey || event.shiftKey);
      if (!hasModifiers && selection.selectedEntryKeys.size === 1) {
        options.onSelectFile(row.file.fileId);
      }
    });
    button.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      selectSingleForContextMenu(fileEntryKey);
      options.onContextMenu(
        { kind: "file", fileId: row.file.fileId, filePath: row.file.path },
        { x: event.clientX, y: event.clientY },
      );
    });
    wrap.appendChild(button);
    options.listEl.appendChild(wrap);
  }

  options.listEl.classList.add("shader-viewer-v2-list--workspace-tree");
  options.listEl.oncontextmenu = (event) => {
    if (event.target !== options.listEl) return;
    event.preventDefault();
    const fallbackFolder = options.selectedFolderPath || rootPath;
    options.onContextMenu({ kind: "empty", folderPath: fallbackFolder }, { x: event.clientX, y: event.clientY });
  };

  options.emptyEl.hidden = rows.length > 0;
}
