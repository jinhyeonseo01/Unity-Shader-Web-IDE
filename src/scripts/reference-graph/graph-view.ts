// The Graph page (plan §4): a toolbar, the neighbourhood of the focus file drawn as columns
// (rows like the IDE's file tree, curves for includes), and a status line.
// Pointer: drag to pan, wheel to zoom, click to select, double-click to center a file,
// right-click for its menu. Keyboard on the canvas: arrows move the selection, Enter
// centers it, Space opens or closes its next column, Alt+←/→ go through the history.

import { ChevronLeft, ChevronRight, LocateFixed, Maximize, Minus, Plus } from "lucide";
import { showContextMenu } from "../shared/ui/context-menu";
import { createLucideIcon, type IconNode } from "../shared/ui/lucide-icon";
import { buildTreeItemContent, fileGlyphKind } from "../shader-ide/ui/virtual-workspace-panel";
import { detectLocaleFromPathname, withLocalePrefixByCode } from "../../lib/locale-routing";
import {
  SHADER_REFGRAPH_SET_ROOT_EVENT,
  dispatchShaderRefGraphStateChanged,
  type ShaderRefGraphSetRootDetail,
} from "../shader-ide/graph/events";
import {
  DEFAULT_NEIGHBOR_DEPTH,
  FOLDER_GROUP_LIMIT,
  MAX_NEIGHBOR_DEPTH,
  includersOf,
  includesOf,
  neighborhood,
  shaderPasses,
  type IncludeGraph,
  type ShaderPass,
  type ShaderStructureRow,
} from "./include-graph-model";
import { mountIncludeTreePanel } from "./include-tree-panel";
import { ROW_HEIGHT, layoutNeighborhood, type LayoutRow, type NeighborLayout } from "./neighbor-layout";
import { clampNeighborDepth, writeReferenceGraphSettingsDataset, type ReferenceGraphSettings } from "./graph-settings";
import { formatReferenceGraphText, type RefGraphTextParams, type ReferenceGraphLocale, type ReferenceGraphTextKey } from "./i18n";

export type ReferenceGraphHost = {
  /** The IDE's context menu element. */
  menuEl: HTMLElement;
  /** SubShader/Pass rows of a `.shader` (Index v5 unit `structure`); null when unknown. */
  loadShaderStructure: (fileId: string) => Promise<ShaderStructureRow[] | null>;
  /** List element of the IDE's include hierarchy panel. */
  treeListEl?: HTMLElement;
};

type Viewport = { x: number; y: number; scale: number };
type Recenter = "auto" | "keep" | "focus";

const SVG_NS = "http://www.w3.org/2000/svg";
const MIN_SCALE = 0.2;
const MAX_SCALE = 2;
const FIT_MIN_SCALE = 0.7;
const FIT_PADDING = 48;
const LABEL_FONT_PX = 13;

function icon(node: unknown): SVGSVGElement {
  return createLucideIcon(node as IconNode, "shader-refgraph-icon");
}

function button(className: string, label: string, content: Node | string): HTMLButtonElement {
  const el = document.createElement("button");
  el.type = "button";
  el.className = className;
  el.title = label;
  el.setAttribute("aria-label", label);
  el.append(content);
  return el;
}

export function mountGraphView(
  root: HTMLElement,
  graph: IncludeGraph,
  locale: ReferenceGraphLocale,
  host: ReferenceGraphHost,
  initial: { focus: string; settings: ReferenceGraphSettings },
): void {
  const t = (key: ReferenceGraphTextKey, params?: RefGraphTextParams): string => formatReferenceGraphText(locale, key, params);
  const fileName = (fileId: string): string => graph.files.get(fileId)?.name ?? fileId;

  // ---- state ----
  let focus = initial.focus;
  const settings: ReferenceGraphSettings = { ...initial.settings };
  const expandedDown = new Set<string>();
  const expandedUp = new Set<string>();
  const openGroups = new Set<string>();
  const fullGroups = new Set<string>();
  let passes: ShaderPass[] = [];
  let passIndex = -1;
  let selected: string | null = null;
  let layout: NeighborLayout | null = null;
  const viewport: Viewport = { x: 0, y: 0, scale: 1 };
  const back: string[] = [];
  const forward: string[] = [];

  // ---- DOM ----
  root.replaceChildren();
  const shell = document.createElement("div");
  shell.className = "shader-refgraph-shell";

  const toolbar = document.createElement("div");
  toolbar.className = "shader-refgraph-toolbar";
  toolbar.setAttribute("role", "toolbar");
  toolbar.setAttribute("aria-label", t("toolbar.aria"));
  const backButton = button("shader-refgraph-tool", t("history.back"), icon(ChevronLeft));
  const forwardButton = button("shader-refgraph-tool", t("history.forward"), icon(ChevronRight));
  const crumbs = document.createElement("div");
  crumbs.className = "shader-refgraph-crumbs";
  const spacer = document.createElement("div");
  spacer.className = "shader-refgraph-toolbar-spacer";
  const passSelect = document.createElement("select");
  passSelect.className = "shader-refgraph-select";
  passSelect.setAttribute("aria-label", t("pass.label"));
  passSelect.hidden = true;

  const stepper = (side: "up" | "down"): { el: HTMLElement; value: HTMLElement; less: HTMLButtonElement; more: HTMLButtonElement } => {
    const label = t(side === "up" ? "depth.up" : "depth.down");
    const el = document.createElement("div");
    el.className = `shader-refgraph-stepper shader-refgraph-stepper--${side}`;
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", label);
    const caption = document.createElement("span");
    caption.className = "shader-refgraph-stepper-label";
    caption.textContent = side === "up" ? `← ${label}` : `${label} →`;
    const less = button("shader-refgraph-tool shader-refgraph-tool--small", t("depth.less", { side: label }), icon(Minus));
    const value = document.createElement("span");
    value.className = "shader-refgraph-stepper-value";
    const more = button("shader-refgraph-tool shader-refgraph-tool--small", t("depth.more", { side: label }), icon(Plus));
    el.append(caption, less, value, more);
    return { el, value, less, more };
  };
  const upStepper = stepper("up");
  const downStepper = stepper("down");

  const toggle = (label: string, title: string): HTMLButtonElement => {
    const el = button("shader-refgraph-chip", title, label);
    el.setAttribute("aria-label", label);
    return el;
  };
  const impliedToggle = toggle(t("toggle.implied"), t("toggle.implied.title"));
  const groupsToggle = toggle(t("toggle.groups"), t("toggle.groups.title", { limit: FOLDER_GROUP_LIMIT }));

  const zoomOut = button("shader-refgraph-tool", t("zoom.out"), icon(Minus));
  const zoomValue = button("shader-refgraph-tool shader-refgraph-zoom-value", t("zoom.reset"), "100%");
  const zoomIn = button("shader-refgraph-tool", t("zoom.in"), icon(Plus));
  const zoomFit = button("shader-refgraph-tool", t("zoom.fit"), icon(Maximize));
  const zoomFocus = button("shader-refgraph-tool", t("zoom.focus"), icon(LocateFixed));
  const zoomGroup = document.createElement("div");
  zoomGroup.className = "shader-refgraph-tool-group";
  zoomGroup.append(zoomOut, zoomValue, zoomIn, zoomFit, zoomFocus);

  toolbar.append(backButton, forwardButton, crumbs, spacer, passSelect, upStepper.el, downStepper.el, impliedToggle, groupsToggle, zoomGroup);

  const canvas = document.createElement("div");
  canvas.className = "shader-refgraph-canvas";
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "application");
  const world = document.createElement("div");
  world.className = "shader-refgraph-world";
  const edgesSvg = document.createElementNS(SVG_NS, "svg");
  edgesSvg.setAttribute("class", "shader-refgraph-edges");
  edgesSvg.setAttribute("aria-hidden", "true");
  const markerId = `shader-refgraph-arrow-${Math.random().toString(36).slice(2, 8)}`;
  edgesSvg.innerHTML = `<defs>
    <marker id="${markerId}" viewBox="0 0 8 8" refX="7.5" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0.6 L8,4 L0,7.4 z" fill="context-stroke"/>
    </marker></defs><g data-edges></g>`;
  const edgesGroup = edgesSvg.querySelector<SVGGElement>("[data-edges]")!;
  const nodesLayer = document.createElement("div");
  nodesLayer.className = "shader-refgraph-nodes";
  world.append(edgesSvg, nodesLayer);
  canvas.append(world);

  const status = document.createElement("div");
  status.className = "shader-refgraph-status";
  status.setAttribute("aria-live", "polite");

  shell.append(toolbar, canvas, status);
  root.append(shell);

  const measureContext = document.createElement("canvas").getContext("2d");
  const fontFamily = getComputedStyle(root).fontFamily || "sans-serif";
  const measure = (text: string): number => {
    if (!measureContext) return text.length * 7.4;
    measureContext.font = `${LABEL_FONT_PX}px ${fontFamily}`;
    return measureContext.measureText(text).width;
  };

  const treePanel = host.treeListEl
    ? mountIncludeTreePanel(host.treeListEl, graph, {
      aria: (file) => t("tree.aria", { file }),
      again: (file, line) => t("tree.again", { file, line }),
      empty: t("tree.empty"),
    }, (fileId, action) => {
      if (action === "focus") {
        setFocus(fileId, "push", "keep");
        return;
      }
      const key = layout?.rowOfFile.get(fileId);
      if (!key) return;
      select(key);
      const row = layout?.rowByKey.get(key);
      if (row) keepInView(row);
    })
    : null;

  // ---- persistence and URL ----
  function syncOutward(): void {
    root.dataset.fileId = focus;
    writeReferenceGraphSettingsDataset(root, settings);
    const url = new URL(window.location.href);
    url.searchParams.set("file", focus);
    const setDepth = (name: string, value: number): void => {
      if (value === DEFAULT_NEIGHBOR_DEPTH) url.searchParams.delete(name);
      else url.searchParams.set(name, String(value));
    };
    setDepth("down", settings.down);
    setDepth("up", settings.up);
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
    dispatchShaderRefGraphStateChanged(root, { fileId: focus });
  }

  // ---- viewport ----
  function applyViewport(): void {
    world.style.transform = `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.scale})`;
    zoomValue.textContent = `${Math.round(viewport.scale * 100)}%`;
    canvas.classList.toggle("is-far", viewport.scale < 0.45);
  }

  function zoomAt(scale: number, cx: number, cy: number): void {
    const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
    const wx = (cx - viewport.x) / viewport.scale;
    const wy = (cy - viewport.y) / viewport.scale;
    viewport.scale = next;
    viewport.x = cx - wx * next;
    viewport.y = cy - wy * next;
    applyViewport();
  }

  function zoomCenter(scale: number): void {
    const rect = canvas.getBoundingClientRect();
    zoomAt(scale, rect.width / 2, rect.height / 2);
  }

  function centerOn(worldX: number, worldY: number, scale = viewport.scale): void {
    const rect = canvas.getBoundingClientRect();
    viewport.scale = scale;
    viewport.x = rect.width / 2 - worldX * scale;
    viewport.y = rect.height / 2 - worldY * scale;
    applyViewport();
  }

  function fitScale(): number {
    if (!layout) return 1;
    const rect = canvas.getBoundingClientRect();
    const { minX, minY, maxX, maxY } = layout.bounds;
    const width = maxX - minX + FIT_PADDING * 2;
    const height = maxY - minY + FIT_PADDING * 2 + 24;
    return Math.min(MAX_SCALE, 1, rect.width / width, rect.height / height);
  }

  function fit(): void {
    if (!layout) return;
    const { minX, minY, maxX, maxY } = layout.bounds;
    centerOn((minX + maxX) / 2, (minY + maxY) / 2 - 12, Math.max(MIN_SCALE, fitScale()));
  }

  function centerFocus(scale = viewport.scale): void {
    const row = layout?.rowByKey.get(focus);
    if (row) centerOn(row.x + row.width / 2, row.y + ROW_HEIGHT / 2, scale);
  }

  // ---- rendering ----
  const rowElements = new Map<string, HTMLElement>();

  function focusLines(): ReadonlySet<number> | undefined {
    return passIndex >= 0 ? new Set(passes[passIndex]!.lines) : undefined;
  }

  function render(recenter: Recenter): void {
    const view = neighborhood(graph, focus, {
      down: settings.down,
      up: settings.up,
      expandedDown,
      expandedUp,
      focusLines: focusLines(),
    });
    layout = layoutNeighborhood(graph, view, {
      groupFolders: settings.groupFolders,
      showImplied: settings.showImplied,
      openGroups,
      fullGroups,
      measure,
    });
    if (selected && !layout.rowByKey.has(selected)) selected = null;
    treePanel?.show(focus, focusLines());

    // Edges.
    edgesGroup.replaceChildren();
    for (const edge of layout.edges) {
      const path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("d", edge.path);
      path.setAttribute("marker-end", `url(#${markerId})`);
      path.setAttribute("class", `shader-refgraph-edge${edge.implied ? " is-implied" : ""}`);
      path.dataset.from = edge.from;
      path.dataset.to = edge.to;
      edgesGroup.appendChild(path);
    }

    // Rows, kept by key so a file that stays slides to its new place.
    const seen = new Set<string>();
    for (const row of layout.rows) {
      seen.add(row.key);
      let el = rowElements.get(row.key);
      const entering = !el;
      if (!el) {
        el = document.createElement("div");
        el.dataset.key = row.key;
        rowElements.set(row.key, el);
        nodesLayer.appendChild(el);
      }
      fillRow(el, row, view.hiddenDown.get(row.kind === "file" ? row.fileId : "") ?? 0, view.hiddenUp.get(row.kind === "file" ? row.fileId : "") ?? 0);
      el.style.width = `${row.width}px`;
      el.style.transform = `translate(${row.x}px, ${row.y}px)`;
      if (entering) {
        el.classList.add("is-entering");
        requestAnimationFrame(() => el!.classList.remove("is-entering"));
      }
    }
    for (const [key, el] of rowElements) {
      if (seen.has(key)) continue;
      el.remove();
      rowElements.delete(key);
    }
    renderCaptions(view.columns);
    applySelection();
    syncToolbar();
    syncStatus();

    if (recenter === "focus") centerFocus();
    else if (recenter === "auto") {
      const scale = fitScale();
      if (scale >= FIT_MIN_SCALE) fit();
      else centerFocus(1);
    }
  }

  function fillRow(el: HTMLElement, row: LayoutRow, hiddenDown: number, hiddenUp: number): void {
    el.className = "shader-refgraph-node";
    el.replaceChildren();
    if (row.kind === "file") {
      const file = graph.files.get(row.fileId)!;
      el.classList.add(`is-${file.kind}`);
      el.classList.toggle("is-focus", row.fileId === focus);
      el.classList.toggle("is-workspace", file.workspace);
      el.classList.toggle("is-in-group", row.inGroup);
      el.title = file.displayPath;
      el.append(buildTreeItemContent(file.name, fileGlyphKind(file.name), row.line ? `:${row.line}` : "", "count"));
      const opened = row.column > 0 && expandedDown.has(row.fileId);
      const openedUp = row.column < 0 && expandedUp.has(row.fileId);
      if (row.column >= 0 && (hiddenDown > 0 || opened)) {
        el.append(badge("down", row.fileId, opened ? null : hiddenDown));
      }
      if (row.column <= 0 && (hiddenUp > 0 || openedUp)) {
        el.append(badge("up", row.fileId, openedUp ? null : hiddenUp));
      }
      return;
    }
    if (row.kind === "folder") {
      el.classList.add("is-folder");
      el.classList.toggle("is-open", row.open);
      el.title = t("folder.aria", { folder: row.folder, count: row.fileIds.length });
      el.append(buildTreeItemContent(row.folder, row.open ? "folder-open" : "folder-closed", String(row.fileIds.length), "count"));
      return;
    }
    el.classList.add("is-more");
    el.textContent = t("more", { count: row.count });
  }

  function badge(side: "down" | "up", fileId: string, count: number | null): HTMLButtonElement {
    const label = count === null
      ? t("badge.collapse", { file: fileName(fileId) })
      : t(side === "down" ? "badge.down" : "badge.up", { file: fileName(fileId), count });
    const el = button(`shader-refgraph-badge shader-refgraph-badge--${side}`, label, count === null ? "−" : `+${count}`);
    el.tabIndex = -1;
    el.dataset.badge = side;
    el.dataset.fileId = fileId;
    return el;
  }

  const captionEls: HTMLElement[] = [];
  function renderCaptions(columns: Map<string, number>): void {
    for (const el of captionEls) el.remove();
    captionEls.length = 0;
    if (!layout) return;
    for (const column of [1, -1]) {
      const top = layout.rows.find((row) => row.column === column);
      if (!top) continue;
      const count = column > 0
        ? (passIndex >= 0 ? [...columns.values()].filter((c) => c === 1).length : includesOf(graph, focus).length)
        : includersOf(graph, focus).length;
      const el = document.createElement("div");
      el.className = "shader-refgraph-caption";
      el.textContent = t(column > 0 ? "column.includes" : "column.includers", { count });
      el.style.width = `${top.width}px`;
      el.style.transform = `translate(${top.x}px, ${top.y - 22}px)`;
      nodesLayer.appendChild(el);
      captionEls.push(el);
    }
  }

  // Selection: the row, its edges and the rows they reach stay bright, the rest dims.
  function applySelection(): void {
    const linked = new Set<string>();
    if (selected) {
      linked.add(selected);
      for (const path of edgesGroup.querySelectorAll<SVGPathElement>("path")) {
        const on = path.dataset.from === selected || path.dataset.to === selected;
        path.classList.toggle("is-active", on);
        if (on) {
          linked.add(path.dataset.from!);
          linked.add(path.dataset.to!);
        }
      }
    } else {
      for (const path of edgesGroup.querySelectorAll("path")) path.classList.remove("is-active");
    }
    canvas.classList.toggle("has-selection", !!selected);
    for (const [key, el] of rowElements) {
      el.classList.toggle("is-selected", key === selected);
      el.classList.toggle("is-linked", linked.has(key));
    }
    if (selected) {
      const row = layout?.rowByKey.get(selected);
      const id = `shader-refgraph-row-${Math.abs(hashKey(selected))}`;
      rowElements.get(selected)!.id = id;
      canvas.setAttribute("aria-activedescendant", id);
      if (row && row.kind === "file") status.dataset.selected = graph.files.get(row.fileId)!.displayPath;
      else delete status.dataset.selected;
      treePanel?.mark(row?.kind === "file" ? row.fileId : null);
    } else {
      canvas.removeAttribute("aria-activedescendant");
      delete status.dataset.selected;
      treePanel?.mark(null);
    }
    syncStatus();
  }

  function select(key: string | null): void {
    selected = key;
    applySelection();
  }

  function syncToolbar(): void {
    backButton.disabled = back.length === 0;
    forwardButton.disabled = forward.length === 0;
    const file = graph.files.get(focus)!;
    const parts = (file.workspace ? file.displayPath : file.fileId).split("/");
    crumbs.replaceChildren(...parts.map((part, i) => {
      const span = document.createElement("span");
      span.className = i === parts.length - 1 ? "shader-refgraph-crumb is-current" : "shader-refgraph-crumb";
      span.textContent = part;
      return span;
    }));
    crumbs.title = file.displayPath;
    upStepper.value.textContent = String(settings.up);
    downStepper.value.textContent = String(settings.down);
    upStepper.less.disabled = settings.up <= 0;
    upStepper.more.disabled = settings.up >= MAX_NEIGHBOR_DEPTH;
    downStepper.less.disabled = settings.down <= 0;
    downStepper.more.disabled = settings.down >= MAX_NEIGHBOR_DEPTH;
    impliedToggle.setAttribute("aria-pressed", String(settings.showImplied));
    groupsToggle.setAttribute("aria-pressed", String(settings.groupFolders));
    canvas.setAttribute("aria-label", t("canvas.aria", { file: file.name }));
  }

  function syncStatus(): void {
    const includes = includesOf(graph, focus);
    const summary = t("status.summary", {
      file: fileName(focus),
      includes: includes.length,
      needed: includes.filter((link) => !link.implied).length,
      includers: includersOf(graph, focus).length,
      visible: layout ? layout.rowOfFile.size : 0,
    });
    const picked = status.dataset.selected;
    status.textContent = picked ? `${summary} · ${t("status.selected", { path: picked })}` : summary;
  }

  // ---- passes of a `.shader` focus ----
  let passRequest = 0;
  function loadPasses(): void {
    passes = [];
    passIndex = -1;
    passSelect.hidden = true;
    const file = graph.files.get(focus);
    if (!file || file.kind !== "shader") return;
    const request = ++passRequest;
    void host.loadShaderStructure(focus).then((rows) => {
      if (request !== passRequest || !rows) return;
      const lines = includesOf(graph, focus).flatMap((link) => link.lines);
      passes = shaderPasses(rows, lines).filter((pass) => pass.lines.length > 0);
      if (passes.length < 2) {
        passes = [];
        return;
      }
      passSelect.replaceChildren(
        new Option(t("pass.all"), "-1"),
        ...passes.map((pass, i) => new Option(pass.name, String(i))),
      );
      passSelect.value = "-1";
      passSelect.hidden = false;
    });
  }

  // ---- actions ----
  function setFocus(fileId: string, history: "push" | "none", recenter: Recenter): void {
    if (!graph.files.has(fileId)) return;
    if (fileId === focus) {
      render(recenter);
      return;
    }
    if (history === "push") {
      back.push(focus);
      forward.length = 0;
    }
    focus = fileId;
    expandedDown.clear();
    expandedUp.clear();
    openGroups.clear();
    fullGroups.clear();
    selected = fileId;
    loadPasses();
    render(recenter);
    syncOutward();
  }

  function goHistory(direction: "back" | "forward"): void {
    const from = direction === "back" ? back : forward;
    const to = direction === "back" ? forward : back;
    const fileId = from.pop();
    if (!fileId) return;
    to.push(focus);
    setFocus(fileId, "none", "keep");
  }

  function toggleExpand(side: "down" | "up", fileId: string): void {
    const set = side === "down" ? expandedDown : expandedUp;
    if (set.has(fileId)) set.delete(fileId);
    else set.add(fileId);
    render("keep");
  }

  function activateRow(key: string): void {
    const row = layout?.rowByKey.get(key);
    if (!row) return;
    if (row.kind === "file") setFocus(row.fileId, "push", "keep");
    else if (row.kind === "folder") {
      if (openGroups.has(row.groupKey)) openGroups.delete(row.groupKey);
      else openGroups.add(row.groupKey);
      render("keep");
    } else {
      fullGroups.add(row.groupKey);
      render("keep");
    }
  }

  function changeSettings(change: Partial<ReferenceGraphSettings>): void {
    Object.assign(settings, change);
    settings.down = clampNeighborDepth(settings.down);
    settings.up = clampNeighborDepth(settings.up);
    render("keep");
    syncOutward();
  }

  function openHref(fileId: string): string {
    const file = graph.files.get(fileId)!;
    const page = file.workspace ? "/ide/workspaces/" : "/ide/";
    const code = detectLocaleFromPathname(window.location.pathname || "/");
    return withLocalePrefixByCode(`${page}?file=${encodeURIComponent(fileId)}`, code);
  }

  function showRowMenu(fileId: string, point: { x: number; y: number }): void {
    const file = graph.files.get(fileId)!;
    type Action = "focus" | "open" | "copy";
    showContextMenu<Action>({
      menuEl: host.menuEl,
      point,
      actions: [
        { id: "focus", label: t("menu.focus"), enabled: fileId !== focus, shortcut: "Enter" },
        { id: "open", label: t(file.workspace ? "menu.openWorkspace" : "menu.openViewer"), enabled: true },
        { id: "copy", label: t("menu.copyPath"), enabled: true, group: "copy" },
      ],
      onAction: (action) => {
        if (action === "focus") setFocus(fileId, "push", "keep");
        else if (action === "open") window.location.assign(openHref(fileId));
        else void navigator.clipboard?.writeText(file.workspace ? file.displayPath : fileId);
      },
    });
  }

  // ---- keyboard: move through rows ----
  function rowsInColumn(column: number): LayoutRow[] {
    return layout ? layout.rows.filter((row) => row.column === column) : [];
  }

  function moveSelection(direction: "left" | "right" | "up" | "down"): void {
    if (!layout) return;
    const current = layout.rowByKey.get(selected ?? focus) ?? layout.rowByKey.get(focus);
    if (!current) return;
    if (direction === "up" || direction === "down") {
      const rows = rowsInColumn(current.column);
      const index = rows.indexOf(current) + (direction === "down" ? 1 : -1);
      if (rows[index]) select(rows[index]!.key);
      return;
    }
    const column = current.column + (direction === "right" ? 1 : -1);
    const candidates = rowsInColumn(column);
    if (candidates.length === 0) return;
    const linked = new Set(layout.edges.filter((edge) => edge.from === current.key || edge.to === current.key).flatMap((edge) => [edge.from, edge.to]));
    const pool = candidates.filter((row) => linked.has(row.key));
    const nearest = (pool.length > 0 ? pool : candidates)
      .reduce((best, row) => (Math.abs(row.y - current.y) < Math.abs(best.y - current.y) ? row : best));
    select(nearest.key);
  }

  function hashKey(key: string): number {
    let hash = 0;
    for (let i = 0; i < key.length; i += 1) hash = (hash * 31 + key.charCodeAt(i)) | 0;
    return hash;
  }

  // ---- events ----
  backButton.addEventListener("click", () => goHistory("back"));
  forwardButton.addEventListener("click", () => goHistory("forward"));
  upStepper.less.addEventListener("click", () => changeSettings({ up: settings.up - 1 }));
  upStepper.more.addEventListener("click", () => changeSettings({ up: settings.up + 1 }));
  downStepper.less.addEventListener("click", () => changeSettings({ down: settings.down - 1 }));
  downStepper.more.addEventListener("click", () => changeSettings({ down: settings.down + 1 }));
  impliedToggle.addEventListener("click", () => changeSettings({ showImplied: !settings.showImplied }));
  groupsToggle.addEventListener("click", () => changeSettings({ groupFolders: !settings.groupFolders }));
  passSelect.addEventListener("change", () => {
    passIndex = Number(passSelect.value);
    render("keep");
  });
  zoomOut.addEventListener("click", () => zoomCenter(viewport.scale / 1.2));
  zoomIn.addEventListener("click", () => zoomCenter(viewport.scale * 1.2));
  zoomValue.addEventListener("click", () => zoomCenter(1));
  zoomFit.addEventListener("click", fit);
  zoomFocus.addEventListener("click", () => centerFocus());

  const rowKeyOf = (target: EventTarget | null): string | null =>
    target instanceof Element ? (target.closest<HTMLElement>(".shader-refgraph-node")?.dataset.key ?? null) : null;

  let drag: { id: number; x: number; y: number; vx: number; vy: number; moved: boolean } | null = null;
  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    if (event.target instanceof Element && event.target.closest(".shader-refgraph-badge")) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, vx: viewport.x, vy: viewport.y, moved: false };
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    if (!drag.moved) {
      drag.moved = true;
      canvas.setPointerCapture(event.pointerId);
      canvas.classList.add("is-panning");
    }
    viewport.x = drag.vx + dx;
    viewport.y = drag.vy + dy;
    applyViewport();
  });
  const endDrag = (event: PointerEvent): void => {
    if (!drag || drag.id !== event.pointerId) return;
    const moved = drag.moved;
    drag = null;
    canvas.classList.remove("is-panning");
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    if (moved) canvas.dataset.justPanned = "1";
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  canvas.addEventListener("click", (event) => {
    if (canvas.dataset.justPanned) {
      delete canvas.dataset.justPanned;
      return;
    }
    const badgeEl = event.target instanceof Element ? event.target.closest<HTMLElement>(".shader-refgraph-badge") : null;
    if (badgeEl) {
      toggleExpand(badgeEl.dataset.badge as "down" | "up", badgeEl.dataset.fileId!);
      return;
    }
    const key = rowKeyOf(event.target);
    const row = key ? layout?.rowByKey.get(key) : null;
    if (row && row.kind !== "file") {
      select(row.key);
      activateRow(row.key);
      return;
    }
    select(key);
  });
  canvas.addEventListener("dblclick", (event) => {
    if (event.target instanceof Element && event.target.closest(".shader-refgraph-badge")) return;
    const key = rowKeyOf(event.target);
    const row = key ? layout?.rowByKey.get(key) : null;
    if (row?.kind === "file") activateRow(row.key);
    else if (!key) fit();
  });
  canvas.addEventListener("contextmenu", (event) => {
    const key = rowKeyOf(event.target);
    const row = key ? layout?.rowByKey.get(key) : null;
    if (row?.kind !== "file") return;
    event.preventDefault();
    select(row.key);
    showRowMenu(row.fileId, { x: event.clientX, y: event.clientY });
  });
  canvas.addEventListener("wheel", (event) => {
    event.preventDefault();
    const rect = canvas.getBoundingClientRect();
    zoomAt(viewport.scale * Math.exp(-event.deltaY * 0.0015), event.clientX - rect.left, event.clientY - rect.top);
  }, { passive: false });

  canvas.addEventListener("keydown", (event) => {
    if (event.altKey && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      goHistory(event.key === "ArrowLeft" ? "back" : "forward");
      return;
    }
    const arrows: Record<string, "left" | "right" | "up" | "down"> = {
      ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down",
    };
    if (arrows[event.key]) {
      event.preventDefault();
      moveSelection(arrows[event.key]!);
      const row = layout?.rowByKey.get(selected ?? "");
      if (row) keepInView(row);
      return;
    }
    const row = layout?.rowByKey.get(selected ?? "");
    if (event.key === "Enter" && row) {
      event.preventDefault();
      activateRow(row.key);
    } else if (event.key === " " && row) {
      event.preventDefault();
      if (row.kind === "file") {
        const side = row.column < 0 ? "up" : "down";
        if (row.column !== 0) toggleExpand(side, row.fileId);
      } else activateRow(row.key);
    } else if (event.key === "Escape") {
      select(null);
    } else if (event.key === "ContextMenu" && row?.kind === "file") {
      event.preventDefault();
      const rect = rowElements.get(row.key)!.getBoundingClientRect();
      showRowMenu(row.fileId, { x: rect.left + 12, y: rect.bottom });
    } else if (event.key === "+" || event.key === "=") {
      zoomCenter(viewport.scale * 1.2);
    } else if (event.key === "-") {
      zoomCenter(viewport.scale / 1.2);
    }
  });

  function keepInView(row: LayoutRow): void {
    const rect = canvas.getBoundingClientRect();
    const left = viewport.x + row.x * viewport.scale;
    const top = viewport.y + row.y * viewport.scale;
    const right = left + row.width * viewport.scale;
    const bottom = top + ROW_HEIGHT * viewport.scale;
    const margin = 24;
    if (left < margin) viewport.x += margin - left;
    else if (right > rect.width - margin) viewport.x -= right - (rect.width - margin);
    if (top < margin) viewport.y += margin - top;
    else if (bottom > rect.height - margin) viewport.y -= bottom - (rect.height - margin);
    applyViewport();
  }

  root.addEventListener(SHADER_REFGRAPH_SET_ROOT_EVENT, (event: Event) => {
    const detail = (event as CustomEvent<ShaderRefGraphSetRootDetail>).detail;
    if (detail?.fileId) setFocus(detail.fileId, "push", "auto");
  });

  // The page can mount while hidden: place the graph once the canvas has a size.
  let placed = false;
  new ResizeObserver(() => {
    const rect = canvas.getBoundingClientRect();
    if (placed || rect.width === 0 || rect.height === 0) return;
    placed = true;
    render("auto");
  }).observe(canvas);

  loadPasses();
  render("keep");
  syncOutward();
}
