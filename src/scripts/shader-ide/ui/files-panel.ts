// Package file panel of the code view (plan §9 R4): a package → folder → file
// tree drawn with the workspace tree's rows (same height, indent, icons,
// highlight), filter chips (package, file type), a ranked flat result list
// while a query is typed, the active file revealed, and keyboard navigation.
// Expanded folders and filters are kept for the browser session.
// On the Graph page the panel also lists the workspace: its files
// (`virtual:Assets/...`) make an `Assets` root above the packages, as in
// Unity's Project window. The package filter leaves them out.

import type { ViewerFileEntry } from "../types";
import { PACKAGE_SCOPE_ORDER } from "../../../lib/package-order.mjs";
import { buildTreeItemContent, createTreeTwistyGlyph, fileGlyphKind } from "./virtual-workspace-panel";

export type RenderFilesPanelOptions = {
  files: ViewerFileEntry[];
  query: string;
  activeFileId: string | null;
  listEl: HTMLElement;
  emptyEl: HTMLElement;
  filtersEl?: HTMLElement | null;
  /** Button in the search box that folds the filter panel open and closed. */
  filterToggleEl?: HTMLButtonElement | null;
  /** "{count} files" in the UI language. */
  resultCountText: (count: number) => string;
  filterLabels: { packages: string; types: string; reset: string; active: (count: number) => string };
  onSelect: (fileId: string) => void;
  onContextMenu?: (fileId: string, point: { x: number; y: number }) => void;
  quickStart?: {
    label: string;
    active: boolean;
    onSelect: () => void;
  };
};

const FILE_TYPES = [".shader", ".hlsl", ".cginc", ".compute"];
const SCOPE_LABELS: Record<string, string> = { URP: "URP", URP_CONFIG: "URP Config", CORE: "Core", BUILTIN: "Built-in" };
const EXPANDED_KEY = "shader-ide.files.expanded.v1";
const FILTERS_KEY = "shader-ide.files.filters.v1";
const FILTERS_OPEN_KEY = "shader-ide.files.filters-open.v1";

const readSession = <T>(key: string, fallback: T): T => {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};
const writeSession = (key: string, value: unknown): void => {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable: keep the state in memory only
  }
};

const expanded = new Set<string>(readSession<string[]>(EXPANDED_KEY, []));
const filters = readSession<{ scopes: string[]; types: string[] }>(FILTERS_KEY, { scopes: [], types: [] });
let filtersOpen = readSession<boolean>(FILTERS_OPEN_KEY, false);
let revealedFileId: string | null = null;
let lastOptions: RenderFilesPanelOptions | null = null;

const scopeOf = (fileId: string) => /^<([A-Z_]+)>/.exec(fileId)?.[1] ?? "";
const WORKSPACE_ID_PREFIX = "virtual:";
const typeOf = (fileId: string) => {
  const ext = /\.[a-z]+$/i.exec(fileId)?.[0].toLowerCase() ?? "";
  return ext === ".hlsli" ? ".hlsl" : ext;
};
const baseName = (path: string) => path.slice(path.lastIndexOf("/") + 1);
const parentOf = (path: string) => path.slice(0, Math.max(0, path.lastIndexOf("/")));
const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

function passesFilters(fileId: string): boolean {
  return (filters.scopes.length === 0 || filters.scopes.includes(scopeOf(fileId)))
    && (filters.types.length === 0 || filters.types.includes(typeOf(fileId)));
}

type Folder = { path: string; name: string; folders: Map<string, Folder>; files: ViewerFileEntry[] };

function buildTree(files: ViewerFileEntry[]): Folder[] {
  const roots = new Map<string, Folder>();
  for (const file of files) {
    const parts = file.fileId.split("/");
    let level = roots;
    let folder: Folder | null = null;
    for (let i = 0; i < parts.length - 1; i += 1) {
      const path = parts.slice(0, i + 1).join("/");
      let next = level.get(parts[i]);
      if (!next) {
        next = { path, name: parts[i], folders: new Map(), files: [] };
        level.set(parts[i], next);
      }
      folder = next;
      level = next.folders;
    }
    folder?.files.push(file);
  }
  // The workspace root (no package scope, index -1) comes first, then the packages in order.
  return [...roots.values()].sort((a, b) =>
    PACKAGE_SCOPE_ORDER.indexOf(scopeOf(a.path)) - PACKAGE_SCOPE_ORDER.indexOf(scopeOf(b.path)));
}

// Higher is better: name equals, name starts with, name contains, path contains.
function matchScore(file: ViewerFileEntry, query: string): number {
  const name = baseName(file.fileId).toLowerCase();
  if (name === query || name.replace(/\.[a-z]+$/, "") === query) return 4;
  if (name.startsWith(query)) return 3;
  if (name.includes(query)) return 2;
  return file.fileId.toLowerCase().includes(query) ? 1 : 0;
}

function highlighted(text: string, query: string): DocumentFragment {
  const fragment = document.createDocumentFragment();
  const at = query ? text.toLowerCase().indexOf(query) : -1;
  if (at < 0) {
    fragment.append(text);
    return fragment;
  }
  const mark = document.createElement("mark");
  mark.textContent = text.slice(at, at + query.length);
  fragment.append(text.slice(0, at), mark, text.slice(at + query.length));
  return fragment;
}

function fileRow(file: ViewerFileEntry, depth: number, options: RenderFilesPanelOptions, query: string, showPath: boolean): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "shader-ide-tree-row shader-ide-tree-row--file";
  wrap.style.setProperty("--ide-tree-depth", String(depth));
  const spacer = document.createElement("span");
  spacer.className = "shader-ide-tree-twisty shader-ide-tree-twisty--spacer";
  wrap.appendChild(spacer);

  const button = document.createElement("button");
  button.type = "button";
  const active = file.fileId === options.activeFileId;
  button.className = `shader-ide-item shader-ide-tree-item shader-ide-tree-file${active ? " is-active" : ""}`;
  button.dataset.fileId = file.fileId;
  button.setAttribute("role", "treeitem");
  if (active) button.setAttribute("aria-current", "true");
  button.title = file.fileId;
  const content = buildTreeItemContent(baseName(file.fileId), fileGlyphKind(file.fileId), "");
  const label = content.querySelector(".shader-ide-tree-label");
  if (label) label.replaceChildren(highlighted(baseName(file.fileId), query));
  if (showPath) {
    const path = document.createElement("span");
    path.className = "shader-ide-files-result-path";
    path.textContent = parentOf(file.fileId);
    content.appendChild(path);
  }
  button.appendChild(content);
  button.addEventListener("click", () => options.onSelect(file.fileId));
  if (options.onContextMenu) {
    button.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      options.onContextMenu?.(file.fileId, { x: event.clientX, y: event.clientY });
    });
  }
  wrap.appendChild(button);
  return wrap;
}

function folderRow(folder: Folder, depth: number, isOpen: boolean, fileCount: number): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "shader-ide-tree-row shader-ide-tree-row--folder";
  wrap.style.setProperty("--ide-tree-depth", String(depth));
  const twisty = document.createElement("span");
  twisty.className = "shader-ide-tree-twisty";
  twisty.setAttribute("aria-hidden", "true");
  twisty.appendChild(createTreeTwistyGlyph(isOpen ? "down" : "right"));
  // The arrow sits outside the folder button, so it needs its own click.
  twisty.addEventListener("click", () => toggleFolder(folder.path));
  wrap.appendChild(twisty);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "shader-ide-item shader-ide-tree-item shader-ide-tree-folder";
  button.dataset.folderPath = folder.path;
  button.setAttribute("role", "treeitem");
  button.setAttribute("aria-expanded", isOpen ? "true" : "false");
  button.title = folder.path;
  const name = depth !== 0
    ? folder.name
    : folder.path.startsWith(WORKSPACE_ID_PREFIX)
      ? folder.path.slice(WORKSPACE_ID_PREFIX.length)
      : SCOPE_LABELS[scopeOf(folder.path)] ?? folder.name;
  // Every folder shows how many files it holds, subfolders included.
  button.appendChild(buildTreeItemContent(name, depth === 0 ? "folder-root" : isOpen ? "folder-open" : "folder-closed", String(fileCount), "count"));
  button.addEventListener("click", () => toggleFolder(folder.path));
  wrap.appendChild(button);
  return wrap;
}

function toggleFolder(path: string, open?: boolean): void {
  const next = open ?? !expanded.has(path);
  if (next) expanded.add(path);
  else expanded.delete(path);
  writeSession(EXPANDED_KEY, [...expanded]);
  rerender();
}

const countFiles = (folder: Folder): number =>
  folder.files.length + [...folder.folders.values()].reduce((n, f) => n + countFiles(f), 0);

function appendFolder(target: HTMLElement, folder: Folder, depth: number, options: RenderFilesPanelOptions): void {
  const isOpen = expanded.has(folder.path);
  target.appendChild(folderRow(folder, depth, isOpen, countFiles(folder)));
  if (!isOpen) return;
  for (const child of [...folder.folders.values()].sort((a, b) => collator.compare(a.name, b.name))) {
    appendFolder(target, child, depth + 1, options);
  }
  for (const file of [...folder.files].sort((a, b) => collator.compare(baseName(a.fileId), baseName(b.fileId)))) {
    target.appendChild(fileRow(file, depth + 1, options, "", false));
  }
}

const rerender = () => {
  if (lastOptions) renderFilesPanel(lastOptions);
};

// Filters fold into a panel under the search box. The toggle button shows how
// many filters are on, so a closed panel still tells that the tree is narrowed.
function renderFilters(options: RenderFilesPanelOptions): void {
  const el = options.filtersEl;
  const toggle = options.filterToggleEl;
  if (!el) return;
  const activeCount = filters.scopes.length + filters.types.length;
  if (toggle) {
    if (!toggle.dataset.ideBound) {
      toggle.dataset.ideBound = "1";
      toggle.addEventListener("click", () => {
        filtersOpen = !filtersOpen;
        writeSession(FILTERS_OPEN_KEY, filtersOpen);
        rerender();
      });
    }
    toggle.setAttribute("aria-expanded", filtersOpen ? "true" : "false");
    toggle.classList.toggle("is-open", filtersOpen);
    toggle.classList.toggle("is-active", activeCount > 0);
    const badge = toggle.querySelector<HTMLElement>("[data-ide-files-filter-badge]");
    if (badge) {
      badge.hidden = activeCount === 0;
      badge.textContent = String(activeCount);
    }
    if (activeCount > 0) toggle.title = options.filterLabels.active(activeCount);
  }
  el.hidden = !filtersOpen;
  if (!filtersOpen) return;

  const group = (label: string, values: string[], selected: string[], text: (v: string) => string, key: "scopes" | "types") => {
    const section = document.createElement("div");
    section.className = "shader-ide-files-filter-section";
    const heading = document.createElement("span");
    heading.className = "shader-ide-files-filter-heading";
    heading.textContent = label;
    const row = document.createElement("div");
    row.className = "shader-ide-files-filter-group";
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", label);
    section.append(heading, row);
    for (const value of values) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `shader-ide-files-chip${selected.includes(value) ? " is-on" : ""}`;
      chip.setAttribute("aria-pressed", selected.includes(value) ? "true" : "false");
      chip.textContent = text(value);
      chip.addEventListener("click", () => {
        const list = filters[key];
        const at = list.indexOf(value);
        if (at >= 0) list.splice(at, 1);
        else list.push(value);
        writeSession(FILTERS_KEY, filters);
        rerender();
      });
      row.appendChild(chip);
    }
    return section;
  };
  const sections: HTMLElement[] = [
    group(options.filterLabels.packages, PACKAGE_SCOPE_ORDER, filters.scopes, (v) => SCOPE_LABELS[v] ?? v, "scopes"),
    group(options.filterLabels.types, FILE_TYPES, filters.types, (v) => v, "types"),
  ];
  if (activeCount > 0) {
    const reset = document.createElement("button");
    reset.type = "button";
    reset.className = "shader-ide-files-filter-reset";
    reset.textContent = options.filterLabels.reset;
    reset.addEventListener("click", () => {
      filters.scopes.length = 0;
      filters.types.length = 0;
      writeSession(FILTERS_KEY, filters);
      rerender();
    });
    sections.push(reset);
  }
  el.replaceChildren(...sections);
}

export function renderFilesPanel(options: RenderFilesPanelOptions): void {
  lastOptions = options;
  bindKeyboard(options.listEl);
  renderFilters(options);
  const query = options.query.trim().toLowerCase();
  const files = options.files.filter((file) => passesFilters(file.fileId));

  // Reveal a newly active file: open its folders, scroll to it after drawing.
  const reveal = options.activeFileId && options.activeFileId !== revealedFileId ? options.activeFileId : null;
  if (reveal) {
    revealedFileId = reveal;
    for (let path = parentOf(reveal); path; path = parentOf(path)) expanded.add(path);
    writeSession(EXPANDED_KEY, [...expanded]);
  }

  options.listEl.replaceChildren();
  options.listEl.setAttribute("role", "tree");
  if (options.quickStart && !query) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `shader-ide-item shader-ide-tree-item shader-ide-item--quickstart${options.quickStart.active ? " is-active" : ""}`;
    // A row of the tree like the files below it (a tree holds treeitems only).
    button.setAttribute("role", "treeitem");
    button.setAttribute("aria-selected", options.quickStart.active ? "true" : "false");
    button.textContent = options.quickStart.label;
    button.title = options.quickStart.label;
    button.addEventListener("click", () => options.quickStart?.onSelect());
    options.listEl.appendChild(button);
  }

  let shown = files.length;
  if (query) {
    const ranked = files
      .map((file, order) => ({ file, order, score: matchScore(file, query) }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score || a.order - b.order);
    shown = ranked.length;
    const count = document.createElement("p");
    count.className = "shader-ide-files-result-count";
    count.textContent = options.resultCountText(ranked.length);
    options.listEl.appendChild(count);
    for (const { file } of ranked) options.listEl.appendChild(fileRow(file, 0, options, query, true));
  } else {
    for (const root of buildTree(files)) appendFolder(options.listEl, root, 0, options);
  }
  options.emptyEl.hidden = shown > 0;

  if (reveal) {
    const active = options.listEl.querySelector<HTMLElement>(".shader-ide-tree-file.is-active");
    active?.scrollIntoView({ block: "nearest" });
  }
}

// ↑↓ move between rows, ← closes a folder (or goes to its parent), → opens it,
// Enter/Space activate (native button). "/" anywhere outside a text field
// focuses the search box.
function bindKeyboard(listEl: HTMLElement): void {
  if (listEl.dataset.ideKeysBound) return;
  listEl.dataset.ideKeysBound = "1";
  listEl.addEventListener("keydown", (event) => {
    if (!lastOptions || lastOptions.listEl !== listEl) return;
    const rows = [...listEl.querySelectorAll<HTMLButtonElement>("button.shader-ide-tree-item")];
    const current = document.activeElement instanceof HTMLButtonElement ? rows.indexOf(document.activeElement) : -1;
    if (current < 0) return;
    const row = rows[current];
    const folder = row.dataset.folderPath;
    const focus = (i: number) => rows[Math.max(0, Math.min(rows.length - 1, i))]?.focus();
    const focusFolder = (path: string) =>
      listEl.querySelector<HTMLButtonElement>(`button[data-folder-path="${CSS.escape(path)}"]`)?.focus();
    if (event.key === "ArrowDown") focus(current + 1);
    else if (event.key === "ArrowUp") focus(current - 1);
    else if (event.key === "ArrowRight" && folder && !expanded.has(folder)) {
      toggleFolder(folder, true); // redraws: focus the same folder again
      focusFolder(folder);
    } else if (event.key === "ArrowLeft" && folder && expanded.has(folder)) {
      toggleFolder(folder, false);
      focusFolder(folder);
    } else if (event.key === "ArrowLeft") focusFolder(parentOf(folder ?? row.dataset.fileId ?? ""));
    else return;
    event.preventDefault();
  });
}

export function bindFilesSearchShortcut(resolveInput: () => HTMLInputElement): void {
  document.addEventListener("keydown", (event) => {
    const searchInput = resolveInput();
    if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    if (!searchInput.offsetParent) return; // panel hidden
    event.preventDefault();
    searchInput.focus();
    searchInput.select();
  });
}
