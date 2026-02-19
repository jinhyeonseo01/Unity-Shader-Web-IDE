import type { ViewerFileEntry, ViewerManifest } from "./types";

type GraphDirection = "downstream" | "upstream";
type GraphFileType = "shader" | "hlsl" | "compute";
type GraphFileTypeFilter = "all" | GraphFileType;

type GraphFileMeta = {
  fileId: string;
  fileKey: string;
  routePath: string;
  language: ViewerFileEntry["language"];
  type: GraphFileType;
  basename: string;
  directory: string;
  searchText: string;
};

type AggregatedIncludeEdge = {
  source: string;
  target: string;
  count: number;
};

type GraphModel = {
  filesById: Map<string, GraphFileMeta>;
  filesSorted: GraphFileMeta[];
  outgoing: Map<string, AggregatedIncludeEdge[]>;
  incoming: Map<string, AggregatedIncludeEdge[]>;
};

type TraversedNode = {
  fileId: string;
  depth: number;
};

type TraversedEdge = {
  source: string;
  target: string;
  count: number;
  isCycle: boolean;
};

type GraphTraversalResult = {
  nodes: TraversedNode[];
  edges: TraversedEdge[];
  truncated: boolean;
};

type GraphBounds = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
};

type PositionedNode = {
  x: number;
  y: number;
  depth: number;
};

type LayeredLayout = {
  positions: Map<string, PositionedNode>;
  bounds: GraphBounds;
};

type MountedRefGraphLayout = {
  markerId: string;
  shellEl: HTMLElement;
  searchInputEl: HTMLInputElement;
  searchMetaEl: HTMLElement;
  statusEl: HTMLElement;
  resultsEl: HTMLElement;
  directionButtons: HTMLButtonElement[];
  typeButtons: HTMLButtonElement[];
  canvasWrapEl: HTMLElement;
  panZoomEl: SVGGElement;
  edgesLayerEl: SVGGElement;
  nodesLayerEl: SVGGElement;
};

type GraphViewport = {
  x: number;
  y: number;
  scale: number;
};

type DragState = {
  pointerId: number;
  startClientX: number;
  startClientY: number;
  baseX: number;
  baseY: number;
};

type GraphRuntimeState = {
  root: HTMLElement;
  model: GraphModel;
  layout: MountedRefGraphLayout;
  selectedRootId: string;
  direction: GraphDirection;
  fileTypeFilter: GraphFileTypeFilter;
  searchQuery: string;
  lastSearchResults: GraphFileMeta[];
  currentTraversal: GraphTraversalResult | null;
  currentLayout: LayeredLayout | null;
  viewport: GraphViewport;
  dragState: DragState | null;
  interactionTimer: number | null;
};

const SVG_NS = "http://www.w3.org/2000/svg";

const MAX_GRAPH_NODES = 1000;
const SEARCH_RESULT_LIMIT = 120;
const INTERACTION_IDLE_MS = 150;

const NODE_WIDTH = 244;
const NODE_HEIGHT = 72;
const TOP_PADDING = 46;
const HORIZONTAL_PADDING = 56;
const LAYER_GAP = 132;

const MIN_VIEW_SCALE = 0.3;
const MAX_VIEW_SCALE = 2.5;

function createSvgElement<K extends keyof SVGElementTagNameMap>(tagName: K): SVGElementTagNameMap[K] {
  return document.createElementNS(SVG_NS, tagName);
}

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(path, { credentials: "same-origin" });
  if (!response.ok) {
    throw new Error(`failed to fetch: ${path} (${response.status})`);
  }
  return (await response.json()) as T;
}

function renderError(root: HTMLElement, message: string): void {
  root.innerHTML = "";
  const error = document.createElement("div");
  error.className = "shader-viewer-error";
  error.textContent = message;
  root.appendChild(error);
}

function splitFileId(fileId: string): { basename: string; directory: string } {
  const normalized = fileId.replace(/\\/g, "/");
  const idx = normalized.lastIndexOf("/");
  if (idx < 0) {
    return { basename: normalized, directory: "" };
  }
  return {
    basename: normalized.slice(idx + 1),
    directory: normalized.slice(0, idx),
  };
}

function inferGraphFileType(fileId: string): GraphFileType {
  const lower = fileId.toLowerCase();
  if (lower.endsWith(".shader")) return "shader";
  if (lower.endsWith(".compute")) return "compute";
  return "hlsl";
}

function addEdgeToMap(
  map: Map<string, AggregatedIncludeEdge[]>,
  key: string,
  edge: AggregatedIncludeEdge,
): void {
  const list = map.get(key);
  if (list) {
    list.push(edge);
    return;
  }
  map.set(key, [edge]);
}

function buildGraphModel(manifest: ViewerManifest): GraphModel {
  const filesById = new Map<string, GraphFileMeta>();
  for (const entry of manifest.files) {
    const fileId = String(entry.fileId || "").trim();
    if (!fileId || filesById.has(fileId)) {
      continue;
    }

    const { basename, directory } = splitFileId(fileId);
    filesById.set(fileId, {
      fileId,
      fileKey: String(entry.fileKey || ""),
      routePath: String(entry.routePath || ""),
      language: entry.language,
      type: inferGraphFileType(fileId),
      basename,
      directory,
      searchText: fileId.toLowerCase(),
    });
  }

  const pairCounts = new Map<string, AggregatedIncludeEdge>();
  for (const rawEdge of manifest.includeGraph || []) {
    const source = String(rawEdge.sourceFileId || rawEdge.fileId || "").trim();
    const target = String(rawEdge.target || "").trim();
    if (!source || !target) {
      continue;
    }
    if (!filesById.has(source) || !filesById.has(target)) {
      continue;
    }
    const key = `${source}\u0000${target}`;
    const existing = pairCounts.get(key);
    if (existing) {
      existing.count += 1;
      continue;
    }
    pairCounts.set(key, {
      source,
      target,
      count: 1,
    });
  }

  const outgoing = new Map<string, AggregatedIncludeEdge[]>();
  const incoming = new Map<string, AggregatedIncludeEdge[]>();
  for (const edge of pairCounts.values()) {
    addEdgeToMap(outgoing, edge.source, edge);
    addEdgeToMap(incoming, edge.target, edge);
  }

  for (const list of outgoing.values()) {
    list.sort((a, b) => a.target.localeCompare(b.target));
  }
  for (const list of incoming.values()) {
    list.sort((a, b) => a.source.localeCompare(b.source));
  }

  const filesSorted = [...filesById.values()].sort((a, b) => a.fileId.localeCompare(b.fileId));
  return {
    filesById,
    filesSorted,
    outgoing,
    incoming,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function withLocalePrefix(routePath: string): string {
  const normalized = String(routePath || "").trim();
  if (!normalized.startsWith("/") || normalized.startsWith("/en/")) {
    return normalized;
  }
  const pathname = window.location.pathname || "/";
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    return `/en${normalized}`;
  }
  return normalized;
}

function scoreFileMatch(file: GraphFileMeta, query: string): number {
  if (!query) return 1;
  const target = file.searchText;
  if (target === query) return 1200;

  const basename = file.basename.toLowerCase();
  if (basename === query) return 1100;
  if (basename.startsWith(query)) return 1000;
  if (target.startsWith(query)) return 930;

  const idx = target.indexOf(query);
  if (idx >= 0) {
    return 760 - Math.min(idx, 420) * 0.45;
  }

  const tokens = query.split(/\s+/).filter(Boolean);
  if (tokens.length > 1 && tokens.every((token) => target.includes(token))) {
    return 560;
  }

  return -1;
}

function matchesFileTypeFilter(fileType: GraphFileType, filter: GraphFileTypeFilter): boolean {
  if (filter === "all") return true;
  return fileType === filter;
}

function getSearchMatches(state: GraphRuntimeState): GraphFileMeta[] {
  const normalizedQuery = state.searchQuery.trim().toLowerCase();
  const scored = state.model.filesSorted
    .filter((file) => matchesFileTypeFilter(file.type, state.fileTypeFilter))
    .map((file) => ({
      file,
      score: scoreFileMatch(file, normalizedQuery),
    }))
    .filter((entry) => entry.score >= 0)
    .sort((a, b) => b.score - a.score || a.file.fileId.localeCompare(b.file.fileId))
    .map((entry) => entry.file);
  return scored;
}

function buildLayeredLayout(nodes: TraversedNode[]): LayeredLayout {
  if (nodes.length === 0) {
    return {
      positions: new Map(),
      bounds: {
        minX: 0,
        minY: 0,
        maxX: 0,
        maxY: 0,
        width: 1,
        height: 1,
      },
    };
  }

  const layerMap = new Map<number, TraversedNode[]>();
  let maxDepth = 0;
  for (const node of nodes) {
    const list = layerMap.get(node.depth);
    if (list) {
      list.push(node);
    } else {
      layerMap.set(node.depth, [node]);
    }
    maxDepth = Math.max(maxDepth, node.depth);
  }

  let maxLayerCount = 1;
  for (const list of layerMap.values()) {
    maxLayerCount = Math.max(maxLayerCount, list.length);
  }

  const spacingX =
    maxLayerCount <= 10 ? 242 : maxLayerCount <= 24 ? 182 : maxLayerCount <= 48 ? 136 : 102;
  const graphWidth = Math.max(
    920,
    HORIZONTAL_PADDING * 2 + NODE_WIDTH + Math.max(0, maxLayerCount - 1) * spacingX,
  );
  const centerX = graphWidth / 2;

  const positions = new Map<string, PositionedNode>();

  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (let depth = 0; depth <= maxDepth; depth += 1) {
    const layer = (layerMap.get(depth) || []).slice();
    layer.sort((a, b) => a.fileId.localeCompare(b.fileId));
    const span = Math.max(0, layer.length - 1) * spacingX;
    const startX = centerX - span / 2;

    for (let idx = 0; idx < layer.length; idx += 1) {
      const node = layer[idx];
      const x = startX + idx * spacingX;
      const y = TOP_PADDING + depth * LAYER_GAP + NODE_HEIGHT / 2;
      positions.set(node.fileId, { x, y, depth });

      minX = Math.min(minX, x - NODE_WIDTH / 2);
      maxX = Math.max(maxX, x + NODE_WIDTH / 2);
      minY = Math.min(minY, y - NODE_HEIGHT / 2);
      maxY = Math.max(maxY, y + NODE_HEIGHT / 2);
    }
  }

  if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
    minX = 0;
    minY = 0;
    maxX = 1;
    maxY = 1;
  }

  return {
    positions,
    bounds: {
      minX,
      minY,
      maxX,
      maxY,
      width: Math.max(1, maxX - minX),
      height: Math.max(1, maxY - minY),
    },
  };
}

function traverseGraph(
  model: GraphModel,
  rootFileId: string,
  direction: GraphDirection,
): GraphTraversalResult {
  const visited = new Set<string>();
  const depthById = new Map<string, number>();
  const queue: string[] = [];
  const edges: TraversedEdge[] = [];
  let truncated = false;

  visited.add(rootFileId);
  depthById.set(rootFileId, 0);
  queue.push(rootFileId);

  let head = 0;
  while (head < queue.length) {
    const currentId = queue[head];
    head += 1;

    const depth = depthById.get(currentId) || 0;
    const neighbors =
      direction === "downstream"
        ? model.outgoing.get(currentId) || []
        : model.incoming.get(currentId) || [];

    for (const edge of neighbors) {
      const nextId = direction === "downstream" ? edge.target : edge.source;
      if (!model.filesById.has(nextId)) {
        continue;
      }

      const isCycle = visited.has(nextId);
      if (!isCycle && visited.size >= MAX_GRAPH_NODES) {
        truncated = true;
        continue;
      }

      edges.push({
        source: currentId,
        target: nextId,
        count: edge.count,
        isCycle,
      });

      if (isCycle) {
        continue;
      }

      visited.add(nextId);
      depthById.set(nextId, depth + 1);
      queue.push(nextId);
    }
  }

  const nodes = [...depthById.entries()]
    .map(([fileId, depth]) => ({ fileId, depth }))
    .sort((a, b) => a.depth - b.depth || a.fileId.localeCompare(b.fileId));

  edges.sort((a, b) => {
    if (a.source !== b.source) return a.source.localeCompare(b.source);
    if (a.target !== b.target) return a.target.localeCompare(b.target);
    return a.count - b.count;
  });

  return {
    nodes,
    edges,
    truncated,
  };
}

function edgePath(
  sourcePos: PositionedNode,
  targetPos: PositionedNode,
  isCycle: boolean,
): { path: string; labelX: number; labelY: number } {
  const sx = sourcePos.x;
  const sy = sourcePos.y + NODE_HEIGHT / 2 - 4;
  const tx = targetPos.x;
  const ty = targetPos.y - NODE_HEIGHT / 2 + 4;

  if (isCycle || ty <= sy) {
    const bend = Math.max(108, Math.abs(tx - sx) * 0.66 + 72);
    const path = `M ${sx} ${sy} C ${sx + bend} ${sy + 36} ${tx + bend} ${ty - 36} ${tx} ${ty}`;
    return {
      path,
      labelX: (sx + tx) / 2 + bend * 0.28,
      labelY: (sy + ty) / 2,
    };
  }

  const lift = Math.max(42, (ty - sy) * 0.38);
  const path = `M ${sx} ${sy} C ${sx} ${sy + lift} ${tx} ${ty - lift} ${tx} ${ty}`;
  return {
    path,
    labelX: (sx + tx) / 2,
    labelY: (sy + ty) / 2 - 6,
  };
}

function truncateMiddle(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;
  const side = Math.max(1, Math.floor((maxLength - 3) / 2));
  return `${value.slice(0, side)}...${value.slice(-side)}`;
}

function markInteracting(state: GraphRuntimeState): void {
  state.root.classList.add("is-interacting");
  if (state.interactionTimer !== null) {
    window.clearTimeout(state.interactionTimer);
  }
  state.interactionTimer = window.setTimeout(() => {
    state.root.classList.remove("is-interacting");
    state.interactionTimer = null;
  }, INTERACTION_IDLE_MS);
}

function applyViewportTransform(state: GraphRuntimeState): void {
  const { x, y, scale } = state.viewport;
  state.layout.panZoomEl.setAttribute("transform", `translate(${x} ${y}) scale(${scale})`);
}

function fitViewportToBounds(state: GraphRuntimeState): void {
  const bounds = state.currentLayout?.bounds;
  if (!bounds) {
    return;
  }

  const rect = state.layout.canvasWrapEl.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    state.viewport = { x: 28, y: 28, scale: 1 };
    applyViewportTransform(state);
    return;
  }

  const pad = 28;
  const fitScaleX = (rect.width - pad * 2) / Math.max(bounds.width, 1);
  const fitScaleY = (rect.height - pad * 2) / Math.max(bounds.height, 1);
  const scale = clamp(Math.min(fitScaleX, fitScaleY, 1), MIN_VIEW_SCALE, MAX_VIEW_SCALE);
  const contentWidth = bounds.width * scale;
  const contentHeight = bounds.height * scale;

  state.viewport.scale = scale;
  state.viewport.x = Math.round((rect.width - contentWidth) / 2 - bounds.minX * scale);
  state.viewport.y = Math.round((rect.height - contentHeight) / 2 - bounds.minY * scale);
  applyViewportTransform(state);
}

function syncStatusText(state: GraphRuntimeState): void {
  const traversal = state.currentTraversal;
  if (!traversal) {
    state.layout.statusEl.textContent = "No graph data";
    return;
  }

  const directionLabel = state.direction === "downstream" ? "Downstream" : "Upstream";
  const truncatedSuffix = traversal.truncated ? ` · truncated at ${MAX_GRAPH_NODES}` : "";
  state.layout.statusEl.textContent =
    `${directionLabel} · nodes ${traversal.nodes.length}/${MAX_GRAPH_NODES} · edges ${traversal.edges.length}${truncatedSuffix}`;
}

function syncTabState(state: GraphRuntimeState): void {
  for (const button of state.layout.directionButtons) {
    const active = button.dataset.rgDirection === state.direction;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  }
  for (const button of state.layout.typeButtons) {
    const active = button.dataset.rgFileType === state.fileTypeFilter;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  }
}

function renderSearchResults(state: GraphRuntimeState): void {
  const matches = getSearchMatches(state);
  state.lastSearchResults = matches.slice(0, SEARCH_RESULT_LIMIT);

  const total = matches.length;
  const shown = state.lastSearchResults.length;
  state.layout.searchMetaEl.textContent =
    total > shown
      ? `Search results ${shown} / ${total} · Root ${state.selectedRootId}`
      : `Search results ${total} · Root ${state.selectedRootId}`;

  state.layout.resultsEl.innerHTML = "";
  if (state.lastSearchResults.length === 0) {
    const empty = document.createElement("p");
    empty.className = "shader-refgraph-empty";
    empty.textContent = "No files matched.";
    state.layout.resultsEl.appendChild(empty);
    return;
  }

  for (const file of state.lastSearchResults) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "shader-refgraph-result-item";
    if (file.fileId === state.selectedRootId) {
      button.classList.add("is-active");
    }

    const pathEl = document.createElement("span");
    pathEl.className = "shader-refgraph-result-path";
    pathEl.textContent = file.fileId;

    const badgeEl = document.createElement("span");
    badgeEl.className = "shader-refgraph-result-type";
    badgeEl.textContent = file.type.toUpperCase();

    button.append(pathEl, badgeEl);
    button.addEventListener("click", () => {
      selectRootFile(state, file.fileId, { resetViewport: true, syncUrl: true });
    });
    state.layout.resultsEl.appendChild(button);
  }
}

function syncRootToUrl(rootFileId: string): void {
  const url = new URL(window.location.href);
  url.searchParams.set("file", rootFileId);
  window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
}

function renderGraph(state: GraphRuntimeState, options: { resetViewport: boolean }): void {
  state.currentTraversal = traverseGraph(state.model, state.selectedRootId, state.direction);
  state.currentLayout = buildLayeredLayout(state.currentTraversal.nodes);

  state.layout.edgesLayerEl.replaceChildren();
  state.layout.nodesLayerEl.replaceChildren();

  for (const edge of state.currentTraversal.edges) {
    const sourcePos = state.currentLayout.positions.get(edge.source);
    const targetPos = state.currentLayout.positions.get(edge.target);
    if (!sourcePos || !targetPos) {
      continue;
    }

    const edgeGeometry = edgePath(sourcePos, targetPos, edge.isCycle);
    const pathEl = createSvgElement("path");
    pathEl.setAttribute("d", edgeGeometry.path);
    pathEl.setAttribute("class", edge.isCycle ? "shader-refgraph-edge is-cycle" : "shader-refgraph-edge");
    pathEl.setAttribute("marker-end", `url(#${state.layout.markerId})`);
    state.layout.edgesLayerEl.appendChild(pathEl);

    if (edge.count > 1) {
      const labelEl = createSvgElement("text");
      labelEl.setAttribute("x", edgeGeometry.labelX.toFixed(2));
      labelEl.setAttribute("y", edgeGeometry.labelY.toFixed(2));
      labelEl.setAttribute("class", "shader-refgraph-edge-label");
      labelEl.setAttribute("text-anchor", "middle");
      labelEl.textContent = `x${edge.count}`;
      state.layout.edgesLayerEl.appendChild(labelEl);
    }
  }

  for (const traversedNode of state.currentTraversal.nodes) {
    const meta = state.model.filesById.get(traversedNode.fileId);
    const pos = state.currentLayout.positions.get(traversedNode.fileId);
    if (!meta || !pos) continue;

    const nodeEl = createSvgElement("g");
    const classNames = ["shader-refgraph-node", `is-${meta.type}`];
    if (meta.fileId === state.selectedRootId) {
      classNames.push("is-root");
    }
    nodeEl.setAttribute("class", classNames.join(" "));
    nodeEl.setAttribute(
      "transform",
      `translate(${(pos.x - NODE_WIDTH / 2).toFixed(2)} ${(pos.y - NODE_HEIGHT / 2).toFixed(2)})`,
    );
    nodeEl.setAttribute("data-rg-node", "true");
    nodeEl.setAttribute("data-file-id", meta.fileId);
    nodeEl.setAttribute("tabindex", "0");
    nodeEl.setAttribute("role", "button");
    nodeEl.setAttribute("aria-label", `${meta.fileId} (set as root)`);

    const titleEl = createSvgElement("title");
    titleEl.textContent = meta.fileId;
    nodeEl.appendChild(titleEl);

    const cardEl = createSvgElement("rect");
    cardEl.setAttribute("x", "0");
    cardEl.setAttribute("y", "0");
    cardEl.setAttribute("rx", "12");
    cardEl.setAttribute("ry", "12");
    cardEl.setAttribute("width", String(NODE_WIDTH));
    cardEl.setAttribute("height", String(NODE_HEIGHT));
    nodeEl.appendChild(cardEl);

    const typeEl = createSvgElement("text");
    typeEl.setAttribute("x", "12");
    typeEl.setAttribute("y", "18");
    typeEl.setAttribute("class", "shader-refgraph-node-kind");
    typeEl.textContent = meta.type.toUpperCase();
    nodeEl.appendChild(typeEl);

    const nameEl = createSvgElement("text");
    nameEl.setAttribute("x", "12");
    nameEl.setAttribute("y", "38");
    nameEl.setAttribute("class", "shader-refgraph-node-name");
    nameEl.textContent = truncateMiddle(meta.basename, 35);
    nodeEl.appendChild(nameEl);

    const dirEl = createSvgElement("text");
    dirEl.setAttribute("x", "12");
    dirEl.setAttribute("y", "57");
    dirEl.setAttribute("class", "shader-refgraph-node-dir");
    dirEl.textContent = truncateMiddle(meta.directory || "(root)", 40);
    nodeEl.appendChild(dirEl);

    if (meta.routePath) {
      const linkEl = createSvgElement("a");
      linkEl.setAttribute("class", "shader-refgraph-node-link");
      linkEl.setAttribute("href", withLocalePrefix(meta.routePath));
      linkEl.setAttribute("aria-label", `Open code page: ${meta.fileId}`);

      const iconEl = createSvgElement("text");
      iconEl.setAttribute("x", String(NODE_WIDTH - 18));
      iconEl.setAttribute("y", "19");
      iconEl.setAttribute("text-anchor", "middle");
      iconEl.setAttribute("class", "shader-refgraph-node-link-icon");
      iconEl.textContent = "↗";

      linkEl.appendChild(iconEl);
      nodeEl.appendChild(linkEl);
    }

    nodeEl.addEventListener("click", (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (target?.closest("a")) {
        return;
      }
      selectRootFile(state, meta.fileId, { resetViewport: true, syncUrl: true });
    });

    nodeEl.addEventListener("keydown", (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      selectRootFile(state, meta.fileId, { resetViewport: true, syncUrl: true });
    });

    state.layout.nodesLayerEl.appendChild(nodeEl);
  }

  if (options.resetViewport) {
    fitViewportToBounds(state);
  } else {
    applyViewportTransform(state);
  }

  syncStatusText(state);
}

function selectRootFile(
  state: GraphRuntimeState,
  fileId: string,
  options: { resetViewport: boolean; syncUrl: boolean },
): void {
  if (!state.model.filesById.has(fileId)) return;
  state.selectedRootId = fileId;
  if (options.syncUrl) {
    syncRootToUrl(fileId);
  }
  renderGraph(state, { resetViewport: options.resetViewport });
  renderSearchResults(state);
}

function registerPanZoomHandlers(state: GraphRuntimeState): void {
  const canvasWrap = state.layout.canvasWrapEl;

  canvasWrap.addEventListener("pointerdown", (event: PointerEvent) => {
    if (event.button !== 0) return;
    const target = event.target as Element | null;
    if (target?.closest("[data-rg-node]")) {
      return;
    }

    state.dragState = {
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      baseX: state.viewport.x,
      baseY: state.viewport.y,
    };
    canvasWrap.setPointerCapture(event.pointerId);
    markInteracting(state);
    event.preventDefault();
  });

  canvasWrap.addEventListener("pointermove", (event: PointerEvent) => {
    const drag = state.dragState;
    if (!drag || event.pointerId !== drag.pointerId) return;

    const deltaX = event.clientX - drag.startClientX;
    const deltaY = event.clientY - drag.startClientY;
    state.viewport.x = drag.baseX + deltaX;
    state.viewport.y = drag.baseY + deltaY;
    applyViewportTransform(state);
    markInteracting(state);
  });

  const stopDrag = (event: PointerEvent) => {
    const drag = state.dragState;
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (canvasWrap.hasPointerCapture(event.pointerId)) {
      canvasWrap.releasePointerCapture(event.pointerId);
    }
    state.dragState = null;
    markInteracting(state);
  };

  canvasWrap.addEventListener("pointerup", stopDrag);
  canvasWrap.addEventListener("pointercancel", stopDrag);

  canvasWrap.addEventListener(
    "wheel",
    (event: WheelEvent) => {
      event.preventDefault();
      const rect = canvasWrap.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const cursorX = event.clientX - rect.left;
      const cursorY = event.clientY - rect.top;
      const zoomFactor = event.deltaY < 0 ? 1.1 : 1 / 1.1;
      const nextScale = clamp(state.viewport.scale * zoomFactor, MIN_VIEW_SCALE, MAX_VIEW_SCALE);
      if (nextScale === state.viewport.scale) return;

      const worldX = (cursorX - state.viewport.x) / state.viewport.scale;
      const worldY = (cursorY - state.viewport.y) / state.viewport.scale;
      state.viewport.scale = nextScale;
      state.viewport.x = cursorX - worldX * nextScale;
      state.viewport.y = cursorY - worldY * nextScale;
      applyViewportTransform(state);
      markInteracting(state);
    },
    { passive: false },
  );

  canvasWrap.addEventListener("dblclick", (event: MouseEvent) => {
    const target = event.target as Element | null;
    if (target?.closest("[data-rg-node]")) return;
    fitViewportToBounds(state);
  });
}

function mountLayout(root: HTMLElement): MountedRefGraphLayout {
  const markerId = `shader-refgraph-arrow-${Math.random().toString(36).slice(2, 10)}`;
  const searchInputId = `shader-refgraph-search-${markerId}`;
  root.innerHTML = `
    <div class="shader-refgraph-shell">
      <section class="shader-refgraph-controls">
        <div class="shader-refgraph-search-row">
          <label class="shader-refgraph-input-label" for="${searchInputId}">File search</label>
          <input
            id="${searchInputId}"
            class="shader-refgraph-input"
            type="search"
            autocomplete="off"
            spellcheck="false"
            placeholder="Search by file path (.shader / .hlsl / .compute)"
          />
        </div>
        <div class="shader-refgraph-tab-row">
          <div class="shader-refgraph-tabs" role="tablist" aria-label="Graph direction">
            <button type="button" class="shader-refgraph-tab is-active" data-rg-direction="downstream" aria-selected="true">Downstream</button>
            <button type="button" class="shader-refgraph-tab" data-rg-direction="upstream" aria-selected="false">Upstream</button>
          </div>
          <div class="shader-refgraph-tabs" role="tablist" aria-label="File type filter">
            <button type="button" class="shader-refgraph-tab is-active" data-rg-file-type="all" aria-selected="true">All</button>
            <button type="button" class="shader-refgraph-tab" data-rg-file-type="shader" aria-selected="false">Shader</button>
            <button type="button" class="shader-refgraph-tab" data-rg-file-type="hlsl" aria-selected="false">HLSL</button>
            <button type="button" class="shader-refgraph-tab" data-rg-file-type="compute" aria-selected="false">Compute</button>
          </div>
        </div>
        <p class="shader-refgraph-search-meta" data-rg-search-meta></p>
        <p class="shader-refgraph-status" data-rg-status></p>
        <div class="shader-refgraph-search-results" data-rg-results></div>
      </section>

      <section class="shader-refgraph-canvas-wrap" data-rg-canvas-wrap>
        <svg class="shader-refgraph-canvas" data-rg-canvas aria-label="Shader include reference graph" role="graphics-document">
          <defs>
            <marker
              id="${markerId}"
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="4"
              orient="auto"
              markerUnits="strokeWidth"
            >
              <path d="M0,0 L8,4 L0,8 Z" class="shader-refgraph-arrow-head"></path>
            </marker>
          </defs>
          <g data-rg-panzoom>
            <g data-rg-edges></g>
            <g data-rg-nodes></g>
          </g>
        </svg>
      </section>
    </div>
  `;

  const layout: MountedRefGraphLayout = {
    markerId,
    shellEl: root.querySelector<HTMLElement>(".shader-refgraph-shell")!,
    searchInputEl: root.querySelector<HTMLInputElement>(".shader-refgraph-input")!,
    searchMetaEl: root.querySelector<HTMLElement>("[data-rg-search-meta]")!,
    statusEl: root.querySelector<HTMLElement>("[data-rg-status]")!,
    resultsEl: root.querySelector<HTMLElement>("[data-rg-results]")!,
    directionButtons: Array.from(root.querySelectorAll<HTMLButtonElement>("[data-rg-direction]")),
    typeButtons: Array.from(root.querySelectorAll<HTMLButtonElement>("[data-rg-file-type]")),
    canvasWrapEl: root.querySelector<HTMLElement>("[data-rg-canvas-wrap]")!,
    panZoomEl: root.querySelector<SVGGElement>("[data-rg-panzoom]")!,
    edgesLayerEl: root.querySelector<SVGGElement>("[data-rg-edges]")!,
    nodesLayerEl: root.querySelector<SVGGElement>("[data-rg-nodes]")!,
  };
  return layout;
}

function resolveInitialRootFileId(model: GraphModel, root: HTMLElement): string | null {
  const queryFile = new URL(window.location.href).searchParams.get("file");
  if (queryFile && model.filesById.has(queryFile)) {
    return queryFile;
  }

  const dataFileId = String(root.dataset.fileId || "").trim();
  if (dataFileId && model.filesById.has(dataFileId)) {
    return dataFileId;
  }

  const preferred = "<URP>/Shaders/Lit.shader";
  if (model.filesById.has(preferred)) {
    return preferred;
  }

  const firstShader = model.filesSorted.find((file) => file.type === "shader");
  if (firstShader) {
    return firstShader.fileId;
  }

  return model.filesSorted[0]?.fileId || null;
}

function createRuntimeState(root: HTMLElement, model: GraphModel, layout: MountedRefGraphLayout): GraphRuntimeState {
  return {
    root,
    model,
    layout,
    selectedRootId: "",
    direction: "downstream",
    fileTypeFilter: "all",
    searchQuery: "",
    lastSearchResults: [],
    currentTraversal: null,
    currentLayout: null,
    viewport: { x: 28, y: 28, scale: 1 },
    dragState: null,
    interactionTimer: null,
  };
}

function registerUiHandlers(state: GraphRuntimeState): void {
  state.layout.searchInputEl.addEventListener("input", () => {
    state.searchQuery = state.layout.searchInputEl.value;
    renderSearchResults(state);
  });

  state.layout.searchInputEl.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const firstMatch = state.lastSearchResults[0];
    if (!firstMatch) return;
    selectRootFile(state, firstMatch.fileId, { resetViewport: true, syncUrl: true });
  });

  for (const button of state.layout.directionButtons) {
    button.addEventListener("click", () => {
      const next = button.dataset.rgDirection;
      if (next !== "downstream" && next !== "upstream") return;
      if (state.direction === next) return;
      state.direction = next;
      syncTabState(state);
      renderGraph(state, { resetViewport: true });
    });
  }

  for (const button of state.layout.typeButtons) {
    button.addEventListener("click", () => {
      const next = button.dataset.rgFileType;
      if (next !== "all" && next !== "shader" && next !== "hlsl" && next !== "compute") return;
      if (state.fileTypeFilter === next) return;
      state.fileTypeFilter = next;
      syncTabState(state);
      renderSearchResults(state);
    });
  }

  window.addEventListener("resize", () => {
    if (!state.currentLayout) return;
    applyViewportTransform(state);
  });
}

async function mountSingle(root: HTMLElement): Promise<void> {
  const versionDir = String(root.dataset.viewerVersion || "").trim();
  if (!versionDir) {
    renderError(root, "Missing data-viewer-version");
    return;
  }

  const manifestPath = `/generated/${versionDir}/viewer/manifest.json`;
  const manifest = await fetchJson<ViewerManifest>(manifestPath);
  const model = buildGraphModel(manifest);
  if (model.filesSorted.length === 0) {
    throw new Error("No files found in shader viewer manifest");
  }

  const layout = mountLayout(root);
  const state = createRuntimeState(root, model, layout);

  const initialRootId = resolveInitialRootFileId(model, root);
  if (!initialRootId) {
    throw new Error("No selectable root file in manifest");
  }
  state.selectedRootId = initialRootId;

  registerUiHandlers(state);
  registerPanZoomHandlers(state);
  syncTabState(state);
  renderGraph(state, { resetViewport: true });
  renderSearchResults(state);
}

export function mountShaderReferenceGraphs(roots: HTMLElement[]): void {
  for (const root of roots) {
    void mountSingle(root).catch((error: unknown) => {
      const reason = error instanceof Error ? error.message : String(error);
      renderError(root, `Shader reference graph bootstrap failed: ${reason}`);
      console.error("[shader-refgraph]", error);
    });
  }
}
