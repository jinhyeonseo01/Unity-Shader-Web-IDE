// Include hierarchy of the graph's file in the IDE side panel (plan §4.2 C, decision 3):
// the files in the order the preprocessor reads them, with include guards assumed. A file
// met again is listed where it is included but greyed, with where it came in first.
// Click selects the file in the graph, double-click or Enter centers the graph on it.

import { ChevronDown, ChevronRight } from "lucide";
import { createLucideIcon, type IconNode } from "../shared/ui/lucide-icon";
import { buildTreeItemContent, fileGlyphKind } from "../shader-ide/ui/virtual-workspace-panel";
import { includeTree, type IncludeGraph, type TreeEntry } from "./include-graph-model";

/** Levels open when a tree is drawn for a new file. */
const OPEN_LEVELS = 2;

export type IncludeTreePanel = {
  /** Draw the tree of `root` (only the include lines in `rootLines` when given: one Pass). */
  show: (root: string, rootLines: ReadonlySet<number> | undefined) => void;
  /** Mark the file selected in the graph. */
  mark: (fileId: string | null) => void;
};

type Labels = {
  aria: (file: string) => string;
  again: (file: string, line: number) => string;
  empty: string;
};

type Row = { key: string; entry: TreeEntry; level: number; parentKey: string | null; hasChildren: boolean };

export function mountIncludeTreePanel(
  listEl: HTMLElement,
  graph: IncludeGraph,
  labels: Labels,
  onPick: (fileId: string, action: "select" | "focus") => void,
): IncludeTreePanel {
  let rows: Row[] = [];
  const open = new Set<string>();
  let activeKey: string | null = null;
  let marked: string | null = null;
  let treeKey = "";

  const treeEl = document.createElement("div");
  treeEl.className = "shader-ide-include-tree";
  treeEl.setAttribute("role", "tree");
  listEl.replaceChildren(treeEl);

  function visibleRows(): Row[] {
    const shown: Row[] = [];
    const hidden = new Set<string>();
    for (const row of rows) {
      if (row.parentKey && (hidden.has(row.parentKey) || !open.has(row.parentKey))) {
        hidden.add(row.key);
        continue;
      }
      shown.push(row);
    }
    return shown;
  }

  function draw(): void {
    const shown = visibleRows();
    if (!activeKey || !shown.some((row) => row.key === activeKey)) activeKey = shown[0]?.key ?? null;
    treeEl.replaceChildren();
    if (shown.length === 0) {
      const empty = document.createElement("p");
      empty.className = "shader-ide-empty";
      empty.textContent = labels.empty;
      treeEl.appendChild(empty);
      return;
    }
    for (const row of shown) {
      const file = graph.files.get(row.entry.fileId);
      const item = document.createElement("div");
      item.className = "shader-ide-item shader-ide-include-tree-row";
      item.setAttribute("role", "treeitem");
      item.setAttribute("aria-level", String(row.level + 1));
      item.setAttribute("aria-selected", String(row.entry.fileId === marked && row.entry.first));
      item.tabIndex = row.key === activeKey ? 0 : -1;
      item.dataset.key = row.key;
      item.style.paddingLeft = `${0.3 + row.level * 0.75}rem`;
      item.classList.toggle("is-again", !row.entry.first);
      item.classList.toggle("is-marked", row.entry.fileId === marked);
      const twisty = document.createElement("span");
      twisty.className = "shader-ide-include-tree-twisty";
      if (row.hasChildren) {
        const expanded = open.has(row.key);
        item.setAttribute("aria-expanded", String(expanded));
        twisty.appendChild(createLucideIcon((expanded ? ChevronDown : ChevronRight) as IconNode, "shader-ide-tree-twisty-icon"));
      }
      const name = file?.name ?? row.entry.fileId;
      const meta = row.entry.line > 0 ? String(row.entry.line) : "";
      item.append(twisty, buildTreeItemContent(name, fileGlyphKind(name), meta, "count"));
      item.title = row.entry.first
        ? (file?.displayPath ?? row.entry.fileId)
        : labels.again(graph.files.get(row.entry.firstAt.parent)?.name ?? row.entry.firstAt.parent, row.entry.firstAt.line);
      treeEl.appendChild(item);
    }
  }

  function rowOf(target: EventTarget | null): Row | null {
    const key = target instanceof Element ? target.closest<HTMLElement>("[data-key]")?.dataset.key : undefined;
    return key ? (rows.find((row) => row.key === key) ?? null) : null;
  }

  function toggle(row: Row): void {
    if (!row.hasChildren) return;
    if (open.has(row.key)) open.delete(row.key);
    else open.add(row.key);
    draw();
    treeEl.querySelector<HTMLElement>(`[data-key="${CSS.escape(row.key)}"]`)?.focus();
  }

  function activate(key: string, focusEl: boolean): void {
    activeKey = key;
    for (const el of treeEl.querySelectorAll<HTMLElement>("[data-key]")) el.tabIndex = el.dataset.key === key ? 0 : -1;
    const el = treeEl.querySelector<HTMLElement>(`[data-key="${CSS.escape(key)}"]`);
    if (focusEl) el?.focus();
    el?.scrollIntoView({ block: "nearest" });
  }

  treeEl.addEventListener("click", (event) => {
    const row = rowOf(event.target);
    if (!row) return;
    activate(row.key, false);
    if (event.target instanceof Element && event.target.closest(".shader-ide-include-tree-twisty")) {
      toggle(row);
      return;
    }
    onPick(row.entry.fileId, "select");
  });
  treeEl.addEventListener("dblclick", (event) => {
    const row = rowOf(event.target);
    if (row && row.level > 0) onPick(row.entry.fileId, "focus");
  });
  treeEl.addEventListener("keydown", (event) => {
    const shown = visibleRows();
    const index = shown.findIndex((row) => row.key === activeKey);
    const row = shown[index];
    if (!row) return;
    const go = (next: Row | undefined): void => {
      if (!next) return;
      event.preventDefault();
      activate(next.key, true);
      onPick(next.entry.fileId, "select");
    };
    switch (event.key) {
      case "ArrowDown": go(shown[index + 1]); break;
      case "ArrowUp": go(shown[index - 1]); break;
      case "Home": go(shown[0]); break;
      case "End": go(shown[shown.length - 1]); break;
      case "ArrowRight":
        event.preventDefault();
        if (row.hasChildren && !open.has(row.key)) toggle(row);
        else if (row.hasChildren) go(shown[index + 1]);
        break;
      case "ArrowLeft":
        event.preventDefault();
        if (row.hasChildren && open.has(row.key)) toggle(row);
        else go(shown.find((other) => other.key === row.parentKey));
        break;
      case "Enter":
        event.preventDefault();
        if (row.level > 0) onPick(row.entry.fileId, "focus");
        break;
    }
  });

  return {
    show(root, rootLines) {
      const key = `${root}\u0000${rootLines ? [...rootLines].join(",") : "*"}`;
      if (key === treeKey) return;
      treeKey = key;
      const tree = includeTree(graph, root, rootLines);
      rows = [];
      open.clear();
      const walk = (entry: TreeEntry, level: number, parentKey: string | null, path: string): void => {
        const children = entry.first ? (tree.children.get(entry.fileId) ?? []) : [];
        const rowKey = `${path}/${entry.fileId}:${entry.line}`;
        rows.push({ key: rowKey, entry, level, parentKey, hasChildren: children.length > 0 });
        if (children.length > 0 && level < OPEN_LEVELS) open.add(rowKey);
        for (const child of children) walk(child, level + 1, rowKey, rowKey);
      };
      walk({ fileId: root, line: 0, first: true, firstAt: { parent: root, line: 0 } }, 0, null, "");
      treeEl.setAttribute("aria-label", labels.aria(graph.files.get(root)?.name ?? root));
      activeKey = null;
      draw();
    },
    mark(fileId) {
      if (fileId === marked) return;
      marked = fileId;
      for (const el of treeEl.querySelectorAll<HTMLElement>("[data-key]")) {
        const row = rows.find((candidate) => candidate.key === el.dataset.key);
        const on = !!row && row.entry.fileId === fileId;
        el.classList.toggle("is-marked", on);
        el.setAttribute("aria-selected", String(on && row!.entry.first));
      }
      treeEl.querySelector<HTMLElement>(".is-marked:not(.is-again)")?.scrollIntoView({ block: "nearest" });
    },
  };
}
