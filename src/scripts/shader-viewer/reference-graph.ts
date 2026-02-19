import {
  INTERACTION_IDLE_MS,
  MAX_GRAPH_NODES,
  NODE_HEIGHT,
  NODE_WIDTH,
  SEARCH_RESULT_LIMIT,
  buildDragInfluenceMap,
  buildGraphModel,
  buildRadialLayout,
  buildUndirectedAdjacency,
  clamp,
  edgePath,
  getSearchMatches,
  traverseGraph,
  truncateMiddle,
  withLocalePrefix,
  type GraphDirection,
  type GraphFileMeta,
  type GraphFileTypeFilter,
  type GraphLayout,
  type GraphModel,
  type GraphTraversalResult,
  type PositionedNode,
  type TraversedEdge,
} from "./reference-graph-core";
import type { ViewerManifest } from "./types";

// Design and maintenance notes: ./REFERENCE_GRAPH_IMPLEMENTATION.md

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

type PanState = {
  pointerId: number;
  startClientX: number;
  startClientY: number;
  baseX: number;
  baseY: number;
};

type NodeOffset = {
  x: number;
  y: number;
};

type NodeDragState = {
  pointerId: number;
  fileId: string;
  startClientX: number;
  startClientY: number;
  baseOffsets: Map<string, NodeOffset>;
  influenceByFileId: Map<string, number>;
  nodeEl: SVGGElement;
  moved: boolean;
};

type RenderedEdgeBinding = {
  edge: TraversedEdge;
  pathEl: SVGPathElement;
  labelEl: SVGTextElement | null;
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
  currentLayout: GraphLayout | null;
  viewport: GraphViewport;
  panState: PanState | null;
  nodeDragState: NodeDragState | null;
  nodeOffsets: Map<string, NodeOffset>;
  renderedEdges: RenderedEdgeBinding[];
  nodeElements: Map<string, SVGGElement>;
  lastDraggedNode: { fileId: string; timestamp: number } | null;
  interactionTimer: number | null;
};

const SVG_NS = "http://www.w3.org/2000/svg";

const MIN_VIEW_SCALE = 0.3;
const MAX_VIEW_SCALE = 2.5;
const NODE_DRAG_MOVE_THRESHOLD_PX = 3;
const NODE_DRAG_CLICK_SUPPRESS_MS = 260;

const ZERO_OFFSET: NodeOffset = { x: 0, y: 0 };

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

function copyNodeOffsets(source: Map<string, NodeOffset>): Map<string, NodeOffset> {
  const copied = new Map<string, NodeOffset>();
  for (const [fileId, offset] of source.entries()) {
    copied.set(fileId, { x: offset.x, y: offset.y });
  }
  return copied;
}

function composePosition(base: PositionedNode, offset: NodeOffset): PositionedNode {
  return {
    x: base.x + offset.x,
    y: base.y + offset.y,
    depth: base.depth,
  };
}

function getNodeOffset(state: GraphRuntimeState, fileId: string): NodeOffset {
  return state.nodeOffsets.get(fileId) || ZERO_OFFSET;
}

function getRenderedPosition(state: GraphRuntimeState, fileId: string): PositionedNode | null {
  const base = state.currentLayout?.positions.get(fileId);
  if (!base) return null;
  return composePosition(base, getNodeOffset(state, fileId));
}

function applyNodeTransform(nodeEl: SVGGElement, pos: PositionedNode): void {
  nodeEl.setAttribute(
    "transform",
    `translate(${(pos.x - NODE_WIDTH / 2).toFixed(2)} ${(pos.y - NODE_HEIGHT / 2).toFixed(2)})`,
  );
}

function setInteractionModeClass(state: GraphRuntimeState): void {
  state.root.classList.toggle("is-panning", state.panState !== null);
  state.root.classList.toggle("is-node-dragging", state.nodeDragState !== null);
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

function computeVisibleBounds(state: GraphRuntimeState): {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
} | null {
  const layout = state.currentLayout;
  if (!layout) return null;

  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const [fileId, basePos] of layout.positions.entries()) {
    const pos = composePosition(basePos, getNodeOffset(state, fileId));
    minX = Math.min(minX, pos.x - NODE_WIDTH / 2);
    minY = Math.min(minY, pos.y - NODE_HEIGHT / 2);
    maxX = Math.max(maxX, pos.x + NODE_WIDTH / 2);
    maxY = Math.max(maxY, pos.y + NODE_HEIGHT / 2);
  }

  if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
    return null;
  }

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: Math.max(1, maxX - minX),
    height: Math.max(1, maxY - minY),
  };
}

function fitViewportToBounds(state: GraphRuntimeState): void {
  const bounds = computeVisibleBounds(state);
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
  const matches = getSearchMatches(state.model, state.searchQuery, state.fileTypeFilter);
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

function pruneNodeOffsets(state: GraphRuntimeState): void {
  const traversal = state.currentTraversal;
  if (!traversal) {
    state.nodeOffsets.clear();
    return;
  }

  const visibleFiles = new Set(traversal.nodes.map((node) => node.fileId));
  for (const fileId of state.nodeOffsets.keys()) {
    if (!visibleFiles.has(fileId)) {
      state.nodeOffsets.delete(fileId);
    }
  }
}

function refreshGraphGeometry(state: GraphRuntimeState): void {
  if (!state.currentLayout) return;

  for (const [fileId, nodeEl] of state.nodeElements.entries()) {
    const pos = getRenderedPosition(state, fileId);
    if (!pos) continue;
    applyNodeTransform(nodeEl, pos);
  }

  for (const binding of state.renderedEdges) {
    const sourcePos = getRenderedPosition(state, binding.edge.source);
    const targetPos = getRenderedPosition(state, binding.edge.target);
    if (!sourcePos || !targetPos) {
      binding.pathEl.setAttribute("d", "");
      if (binding.labelEl) {
        binding.labelEl.setAttribute("x", "-9999");
        binding.labelEl.setAttribute("y", "-9999");
      }
      continue;
    }

    const geometry = edgePath(sourcePos, targetPos, binding.edge.isCycle);
    binding.pathEl.setAttribute("d", geometry.path);
    if (binding.labelEl) {
      binding.labelEl.setAttribute("x", geometry.labelX.toFixed(2));
      binding.labelEl.setAttribute("y", geometry.labelY.toFixed(2));
    }
  }
}

function buildDragInfluenceFor(state: GraphRuntimeState, fileId: string): Map<string, number> {
  const traversal = state.currentTraversal;
  if (!traversal) {
    return new Map<string, number>([[fileId, 1]]);
  }

  const adjacency = buildUndirectedAdjacency(traversal.edges);
  const influence = buildDragInfluenceMap(adjacency, fileId, 3);
  if (!influence.has(fileId)) {
    influence.set(fileId, 1);
  }
  return influence;
}

function startNodeDrag(
  state: GraphRuntimeState,
  event: PointerEvent,
  nodeEl: SVGGElement,
  fileId: string,
): boolean {
  if (event.button !== 0) return false;

  const target = event.target as Element | null;
  if (target?.closest("a")) {
    return false;
  }

  if (state.nodeDragState || state.panState) {
    return false;
  }

  state.nodeDragState = {
    pointerId: event.pointerId,
    fileId,
    startClientX: event.clientX,
    startClientY: event.clientY,
    baseOffsets: copyNodeOffsets(state.nodeOffsets),
    influenceByFileId: buildDragInfluenceFor(state, fileId),
    nodeEl,
    moved: false,
  };

  nodeEl.classList.add("is-dragging");
  state.layout.canvasWrapEl.setPointerCapture(event.pointerId);
  setInteractionModeClass(state);
  markInteracting(state);
  event.preventDefault();
  event.stopPropagation();
  return true;
}

function updateNodeDrag(state: GraphRuntimeState, event: PointerEvent): boolean {
  const drag = state.nodeDragState;
  if (!drag || event.pointerId !== drag.pointerId) {
    return false;
  }

  const deltaX = event.clientX - drag.startClientX;
  const deltaY = event.clientY - drag.startClientY;
  if (!drag.moved && Math.hypot(deltaX, deltaY) >= NODE_DRAG_MOVE_THRESHOLD_PX) {
    drag.moved = true;
  }

  for (const [fileId, weight] of drag.influenceByFileId.entries()) {
    const base = drag.baseOffsets.get(fileId) || ZERO_OFFSET;
    state.nodeOffsets.set(fileId, {
      x: base.x + deltaX * weight,
      y: base.y + deltaY * weight,
    });
  }

  refreshGraphGeometry(state);
  markInteracting(state);
  event.preventDefault();
  return true;
}

function stopNodeDrag(state: GraphRuntimeState, event: PointerEvent): boolean {
  const drag = state.nodeDragState;
  if (!drag || event.pointerId !== drag.pointerId) {
    return false;
  }

  if (state.layout.canvasWrapEl.hasPointerCapture(event.pointerId)) {
    state.layout.canvasWrapEl.releasePointerCapture(event.pointerId);
  }

  if (drag.moved) {
    state.lastDraggedNode = {
      fileId: drag.fileId,
      timestamp: performance.now(),
    };
  }
  drag.nodeEl.classList.remove("is-dragging");
  state.nodeDragState = null;
  setInteractionModeClass(state);
  markInteracting(state);
  event.preventDefault();
  return true;
}

function startPan(state: GraphRuntimeState, event: PointerEvent): boolean {
  if (state.nodeDragState) {
    return false;
  }

  const isMiddleButton = event.button === 1;
  if (!isMiddleButton && event.button !== 0) {
    return false;
  }

  if (!isMiddleButton) {
    const target = event.target as Element | null;
    if (target?.closest("[data-rg-node]")) {
      return false;
    }
  }

  state.panState = {
    pointerId: event.pointerId,
    startClientX: event.clientX,
    startClientY: event.clientY,
    baseX: state.viewport.x,
    baseY: state.viewport.y,
  };

  state.layout.canvasWrapEl.setPointerCapture(event.pointerId);
  setInteractionModeClass(state);
  markInteracting(state);
  event.preventDefault();
  return true;
}

function updatePan(state: GraphRuntimeState, event: PointerEvent): boolean {
  const pan = state.panState;
  if (!pan || event.pointerId !== pan.pointerId) {
    return false;
  }

  const deltaX = event.clientX - pan.startClientX;
  const deltaY = event.clientY - pan.startClientY;
  state.viewport.x = pan.baseX + deltaX;
  state.viewport.y = pan.baseY + deltaY;
  applyViewportTransform(state);
  markInteracting(state);
  event.preventDefault();
  return true;
}

function stopPan(state: GraphRuntimeState, event: PointerEvent): boolean {
  const pan = state.panState;
  if (!pan || event.pointerId !== pan.pointerId) {
    return false;
  }

  if (state.layout.canvasWrapEl.hasPointerCapture(event.pointerId)) {
    state.layout.canvasWrapEl.releasePointerCapture(event.pointerId);
  }
  state.panState = null;
  setInteractionModeClass(state);
  markInteracting(state);
  event.preventDefault();
  return true;
}

function renderGraph(state: GraphRuntimeState, options: { resetViewport: boolean }): void {
  state.currentTraversal = traverseGraph(state.model, state.selectedRootId, state.direction);
  state.currentLayout = buildRadialLayout(state.currentTraversal.nodes);

  if (options.resetViewport) {
    state.nodeOffsets.clear();
  }
  pruneNodeOffsets(state);

  state.renderedEdges = [];
  state.nodeElements.clear();
  state.layout.edgesLayerEl.replaceChildren();
  state.layout.nodesLayerEl.replaceChildren();

  for (const edge of state.currentTraversal.edges) {
    const pathEl = createSvgElement("path");
    pathEl.setAttribute("class", edge.isCycle ? "shader-refgraph-edge is-cycle" : "shader-refgraph-edge");
    pathEl.setAttribute("marker-end", `url(#${state.layout.markerId})`);
    state.layout.edgesLayerEl.appendChild(pathEl);

    let labelEl: SVGTextElement | null = null;
    if (edge.count > 1) {
      labelEl = createSvgElement("text");
      labelEl.setAttribute("class", "shader-refgraph-edge-label");
      labelEl.setAttribute("text-anchor", "middle");
      labelEl.textContent = `x${edge.count}`;
      state.layout.edgesLayerEl.appendChild(labelEl);
    }

    state.renderedEdges.push({
      edge,
      pathEl,
      labelEl,
    });
  }

  for (const traversedNode of state.currentTraversal.nodes) {
    const meta = state.model.filesById.get(traversedNode.fileId);
    if (!meta) continue;

    const nodeEl = createSvgElement("g");
    const classNames = ["shader-refgraph-node", `is-${meta.type}`];
    if (meta.fileId === state.selectedRootId) {
      classNames.push("is-root");
    }
    nodeEl.setAttribute("class", classNames.join(" "));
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

    nodeEl.addEventListener("pointerdown", (event: PointerEvent) => {
      startNodeDrag(state, event, nodeEl, meta.fileId);
    });

    nodeEl.addEventListener("click", (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (target?.closest("a")) {
        return;
      }

      const lastDraggedNode = state.lastDraggedNode;
      if (
        lastDraggedNode &&
        lastDraggedNode.fileId === meta.fileId &&
        performance.now() - lastDraggedNode.timestamp < NODE_DRAG_CLICK_SUPPRESS_MS
      ) {
        return;
      }

      selectRootFile(state, meta.fileId, { resetViewport: true, syncUrl: true });
    });

    nodeEl.addEventListener("keydown", (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      selectRootFile(state, meta.fileId, { resetViewport: true, syncUrl: true });
    });

    state.nodeElements.set(meta.fileId, nodeEl);
    state.layout.nodesLayerEl.appendChild(nodeEl);
  }

  refreshGraphGeometry(state);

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
  state.lastDraggedNode = null;
  if (options.syncUrl) {
    syncRootToUrl(fileId);
  }
  renderGraph(state, { resetViewport: options.resetViewport });
  renderSearchResults(state);
}

function registerPanZoomHandlers(state: GraphRuntimeState): void {
  const canvasWrap = state.layout.canvasWrapEl;

  canvasWrap.addEventListener("mousedown", (event: MouseEvent) => {
    if (event.button === 1) {
      event.preventDefault();
    }
  });

  canvasWrap.addEventListener("auxclick", (event: MouseEvent) => {
    if (event.button === 1) {
      event.preventDefault();
    }
  });

  canvasWrap.addEventListener("pointerdown", (event: PointerEvent) => {
    startPan(state, event);
  });

  canvasWrap.addEventListener("pointermove", (event: PointerEvent) => {
    if (updateNodeDrag(state, event)) return;
    updatePan(state, event);
  });

  const stopPointerInteraction = (event: PointerEvent) => {
    stopNodeDrag(state, event);
    stopPan(state, event);
  };

  canvasWrap.addEventListener("pointerup", stopPointerInteraction);
  canvasWrap.addEventListener("pointercancel", stopPointerInteraction);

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
    viewport: { x: 0, y: 0, scale: 1 },
    panState: null,
    nodeDragState: null,
    nodeOffsets: new Map<string, NodeOffset>(),
    renderedEdges: [],
    nodeElements: new Map<string, SVGGElement>(),
    lastDraggedNode: null,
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
    const first = state.lastSearchResults[0];
    if (!first) return;
    selectRootFile(state, first.fileId, { resetViewport: true, syncUrl: true });
  });

  for (const button of state.layout.directionButtons) {
    button.addEventListener("click", () => {
      const next = button.dataset.rgDirection;
      if (next !== "downstream" && next !== "upstream") return;
      if (next === state.direction) return;
      state.direction = next;
      syncTabState(state);
      renderGraph(state, { resetViewport: true });
    });
  }

  for (const button of state.layout.typeButtons) {
    button.addEventListener("click", () => {
      const next = button.dataset.rgFileType;
      if (next !== "all" && next !== "shader" && next !== "hlsl" && next !== "compute") return;
      if (next === state.fileTypeFilter) return;
      state.fileTypeFilter = next;
      syncTabState(state);
      renderSearchResults(state);
    });
  }

  window.addEventListener("resize", () => {
    if (!state.currentLayout) return;
    fitViewportToBounds(state);
  });
}

async function bootstrapRoot(root: HTMLElement): Promise<void> {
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

  const initialRoot = resolveInitialRootFileId(model, root);
  if (!initialRoot) {
    throw new Error("Unable to resolve initial root file");
  }
  state.selectedRootId = initialRoot;

  syncTabState(state);
  registerUiHandlers(state);
  registerPanZoomHandlers(state);
  renderSearchResults(state);
  renderGraph(state, { resetViewport: true });
}

export function mountShaderReferenceGraphs(roots: HTMLElement[]): void {
  for (const root of roots) {
    void bootstrapRoot(root).catch((error: unknown) => {
      const reason = error instanceof Error ? error.message : String(error);
      renderError(root, `Shader reference graph bootstrap failed: ${reason}`);
      console.error("[shader-refgraph]", error);
    });
  }
}
