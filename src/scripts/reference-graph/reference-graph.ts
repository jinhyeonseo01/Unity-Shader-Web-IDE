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
  computeRootRelevanceScores,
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
  type RootRelevanceScore,
  type TraversedEdge,
} from "./reference-graph-core";
import {
  createForceSimulation,
  setForceHeat,
  stepForceSimulation,
  type ForceSimulation,
  type ForceStepContext,
  type ForceTuning,
} from "./reference-graph-force";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  LocateFixed,
  RefreshCw,
  Settings2,
} from "lucide";
import type { ReferenceGraphManifest } from "./types";

// Design and maintenance notes: ./REFERENCE_GRAPH_IMPLEMENTATION.md

type MountedRefGraphLayout = {
  markerId: string;
  shellEl: HTMLElement;
  controlsEl: HTMLElement;
  historyBackButton: HTMLButtonElement;
  historyForwardButton: HTMLButtonElement;
  resetControlsButton: HTMLButtonElement;
  cornerControlsEl: HTMLElement;
  settingsPanelEl: HTMLElement;
  settingsToggleButton: HTMLButtonElement;
  settingsToggleLabelEl: HTMLElement;
  searchInputEl: HTMLInputElement;
  searchMetaEl: HTMLElement;
  statusEl: HTMLElement;
  resultsEl: HTMLElement;
  depthRangeEl: HTMLInputElement;
  depthValueEl: HTMLElement;
  frameRateRangeEl: HTMLInputElement;
  frameRateValueEl: HTMLElement;
  centerRangeEl: HTMLInputElement;
  centerValueEl: HTMLElement;
  repulsionRangeEl: HTMLInputElement;
  repulsionValueEl: HTMLElement;
  linkRangeEl: HTMLInputElement;
  linkValueEl: HTMLElement;
  radialRangeEl: HTMLInputElement;
  radialValueEl: HTMLElement;
  linkDistanceRangeEl: HTMLInputElement;
  linkDistanceValueEl: HTMLElement;
  directionButtons: HTMLButtonElement[];
  cycleReferenceToggleButton: HTMLButtonElement;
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
  moved: boolean;
  moveThresholdPx: number;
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
  startWorldX: number;
  startWorldY: number;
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
  showCycleReferences: boolean;
  settingsUiOpen: boolean;
  simulationActiveFps: number;
  fileTypeFilter: GraphFileTypeFilter;
  maxDepth: number;
  forceTuning: ForceTuning;
  searchQuery: string;
  searchUiFocused: boolean;
  lastSearchResults: GraphFileMeta[];
  currentTraversal: GraphTraversalResult | null;
  currentLayout: GraphLayout | null;
  rootScores: Map<string, RootRelevanceScore>;
  adjacencyOut: Map<string, Set<string>>;
  adjacencyIn: Map<string, Set<string>>;
  hoveredFileId: string | null;
  pinnedHoverFileId: string | null;
  viewport: GraphViewport;
  panState: PanState | null;
  nodeDragState: NodeDragState | null;
  nodeOffsets: Map<string, NodeOffset>;
  simulation: ForceSimulation | null;
  simulationRaf: number | null;
  simulationLastTime: number;
  simulationLastEnergy: number;
  lastInteractionAt: number;
  renderedEdges: RenderedEdgeBinding[];
  nodeElements: Map<string, SVGGElement>;
  lastDraggedNode: { fileId: string; timestamp: number } | null;
  interactionTimer: number | null;
  rootHistoryBackStack: string[];
  rootHistoryForwardStack: string[];
};

type RootHistoryMode = "push" | "none";

type SelectRootOptions = {
  resetViewport: boolean;
  syncUrl: boolean;
  interactionBoost?: boolean;
  historyMode?: RootHistoryMode;
};

type SelectRootFromInteractionOptions = {
  resetViewport?: boolean;
  syncUrl?: boolean;
  freezeMotion?: boolean;
};

const SVG_NS = "http://www.w3.org/2000/svg";
type IconNode = Array<[tag: string, attrs: Record<string, string | number | undefined>]>;

const MIN_VIEW_SCALE = 0.3;
const MAX_VIEW_SCALE = 2.5;
const NODE_DRAG_MOVE_THRESHOLD_PX = 8;
const MIDDLE_PAN_MOVE_THRESHOLD_PX = NODE_DRAG_MOVE_THRESHOLD_PX * 2;
const NODE_DRAG_CLICK_SUPPRESS_MS = 260;
const DEFAULT_MAX_DEPTH = 7;
const MIN_MAX_DEPTH = 1;
const MAX_MAX_DEPTH = 10;
const DEFAULT_SIMULATION_ACTIVE_FPS = 30;
const MIN_SIMULATION_ACTIVE_FPS = 5;
const MAX_SIMULATION_ACTIVE_FPS = 45;
const SIMULATION_IDLE_FPS_RATIO = 0.45;
const SIMULATION_MIN_IDLE_FPS = 3;
const MIN_SIM_DT_SECONDS = 1 / 120;
const MAX_SIM_DT_SECONDS = 1 / 20;
const SIMULATION_IDLE_AFTER_MS = 7000;
const SIMULATION_LOW_MOTION_ENERGY = 0.16;
const SIMULATION_SETTLE_ENERGY = 0.05;
const SIMULATION_SETTLE_ALPHA = 0.115;

const DEFAULT_FORCE_TUNING: ForceTuning = {
  center: 0.24,
  repulsion: 0.76,
  link: 0.28,
  radial: 0.32,
  linkDistance: 1.34,
};

const ZERO_OFFSET: NodeOffset = { x: 0, y: 0 };

function createSvgElement<K extends keyof SVGElementTagNameMap>(tagName: K): SVGElementTagNameMap[K] {
  return document.createElementNS(SVG_NS, tagName);
}

// Render Lucide icon-node data into a namespaced SVG for both HTML and SVG UI.
function createLucideIcon(iconNode: IconNode, className: string): SVGSVGElement {
  const iconEl = createSvgElement("svg");
  iconEl.setAttribute("viewBox", "0 0 24 24");
  iconEl.setAttribute("fill", "none");
  iconEl.setAttribute("stroke", "currentColor");
  iconEl.setAttribute("stroke-width", "2");
  iconEl.setAttribute("stroke-linecap", "round");
  iconEl.setAttribute("stroke-linejoin", "round");
  iconEl.setAttribute("aria-hidden", "true");
  iconEl.setAttribute("class", className);

  for (const [tagName, attrs] of iconNode) {
    const child = document.createElementNS(SVG_NS, tagName);
    for (const [name, value] of Object.entries(attrs)) {
      if (value === undefined) continue;
      child.setAttribute(name, String(value));
    }
    iconEl.appendChild(child);
  }
  return iconEl;
}

function mountControlIcons(root: HTMLElement): void {
  const historyBackIconHost = root.querySelector<HTMLElement>("[data-rg-history-back-icon]");
  if (historyBackIconHost) {
    historyBackIconHost.replaceChildren(createLucideIcon(ChevronLeft as IconNode, "shader-refgraph-control-icon"));
  }

  const historyForwardIconHost = root.querySelector<HTMLElement>("[data-rg-history-forward-icon]");
  if (historyForwardIconHost) {
    historyForwardIconHost.replaceChildren(
      createLucideIcon(ChevronRight as IconNode, "shader-refgraph-control-icon"),
    );
  }

  const resetIconHost = root.querySelector<HTMLElement>("[data-rg-reset-icon]");
  if (resetIconHost) {
    resetIconHost.replaceChildren(createLucideIcon(RefreshCw as IconNode, "shader-refgraph-control-icon"));
  }

  const settingsIconHost = root.querySelector<HTMLElement>("[data-rg-settings-icon]");
  if (settingsIconHost) {
    settingsIconHost.replaceChildren(createLucideIcon(Settings2 as IconNode, "shader-refgraph-control-icon"));
  }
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

function getNodeTargetPosition(state: GraphRuntimeState, fileId: string): PositionedNode | null {
  const base = state.currentLayout?.positions.get(fileId);
  if (!base) return null;
  return composePosition(base, getNodeOffset(state, fileId));
}

function getRenderedPosition(state: GraphRuntimeState, fileId: string): PositionedNode | null {
  const simulated = state.simulation?.nodes.get(fileId);
  if (simulated) {
    return {
      x: simulated.x,
      y: simulated.y,
      depth: simulated.depth,
    };
  }
  return getNodeTargetPosition(state, fileId);
}

function formatPercent(value: number): string {
  return `${Math.round(clamp(value, 0, 1) * 100)}%`;
}

function readRangePercent(input: HTMLInputElement): number {
  const raw = Number.parseFloat(input.value);
  if (!Number.isFinite(raw)) return 0;
  return clamp(raw / 100, 0, 1);
}

function writeRangePercent(input: HTMLInputElement, value: number): void {
  input.value = String(Math.round(clamp(value, 0, 1) * 100));
}

function syncForceControlText(state: GraphRuntimeState): void {
  state.layout.depthValueEl.textContent = String(state.maxDepth);
  state.layout.frameRateValueEl.textContent = `${Math.round(state.simulationActiveFps)} fps`;
  state.layout.centerValueEl.textContent = formatPercent(state.forceTuning.center);
  state.layout.repulsionValueEl.textContent = formatPercent(state.forceTuning.repulsion);
  state.layout.linkValueEl.textContent = formatPercent(state.forceTuning.link);
  state.layout.radialValueEl.textContent = formatPercent(state.forceTuning.radial);
  state.layout.linkDistanceValueEl.textContent = `${state.forceTuning.linkDistance.toFixed(2)}x`;
}

function syncForceControlInputs(state: GraphRuntimeState): void {
  state.layout.depthRangeEl.value = String(state.maxDepth);
  state.layout.frameRateRangeEl.value = String(Math.round(state.simulationActiveFps));
  writeRangePercent(state.layout.centerRangeEl, state.forceTuning.center);
  writeRangePercent(state.layout.repulsionRangeEl, state.forceTuning.repulsion);
  writeRangePercent(state.layout.linkRangeEl, state.forceTuning.link);
  writeRangePercent(state.layout.radialRangeEl, state.forceTuning.radial);
  state.layout.linkDistanceRangeEl.value = String(Math.round(state.forceTuning.linkDistance * 100));
  syncForceControlText(state);
}

function syncSearchUiState(state: GraphRuntimeState): void {
  state.root.classList.toggle("is-search-active", state.searchUiFocused);
}

function syncSettingsUiState(state: GraphRuntimeState): void {
  state.root.classList.toggle("is-settings-open", state.settingsUiOpen);
  state.layout.settingsToggleButton.classList.toggle("is-active", state.settingsUiOpen);
  state.layout.settingsToggleButton.setAttribute("aria-expanded", String(state.settingsUiOpen));
  state.layout.settingsToggleLabelEl.textContent = state.settingsUiOpen
    ? "Graph Controls: On"
    : "Graph Controls: Off";
}

// Keep root-history buttons in sync with current back/forward stack availability.
function syncRootHistoryUi(state: GraphRuntimeState): void {
  const canGoBack = state.rootHistoryBackStack.length > 0;
  const canGoForward = state.rootHistoryForwardStack.length > 0;

  state.layout.historyBackButton.disabled = !canGoBack;
  state.layout.historyBackButton.setAttribute("aria-disabled", String(!canGoBack));
  state.layout.historyForwardButton.disabled = !canGoForward;
  state.layout.historyForwardButton.setAttribute("aria-disabled", String(!canGoForward));
}

function pushRootHistory(state: GraphRuntimeState, nextRootFileId: string): void {
  const currentRootFileId = state.selectedRootId;
  if (!currentRootFileId || currentRootFileId === nextRootFileId) return;
  state.rootHistoryBackStack.push(currentRootFileId);
  state.rootHistoryForwardStack.length = 0;
}

function popBackRootHistory(state: GraphRuntimeState): string | null {
  const previous = state.rootHistoryBackStack.pop();
  if (!previous) return null;
  if (state.selectedRootId) {
    state.rootHistoryForwardStack.push(state.selectedRootId);
  }
  return previous;
}

function popForwardRootHistory(state: GraphRuntimeState): string | null {
  const next = state.rootHistoryForwardStack.pop();
  if (!next) return null;
  if (state.selectedRootId) {
    state.rootHistoryBackStack.push(state.selectedRootId);
  }
  return next;
}

// Blur currently focused control only when it belongs to the given overlay/container.
function blurActiveElementInside(container: HTMLElement): void {
  const active = document.activeElement;
  if (active instanceof HTMLElement && container.contains(active)) {
    active.blur();
  }
}

function closeSearchOverlay(state: GraphRuntimeState): void {
  blurActiveElementInside(state.layout.controlsEl);
  if (!state.searchUiFocused) return;
  state.searchUiFocused = false;
  syncSearchUiState(state);
}

// Collapse right controls overlay while safely releasing focus from inner controls.
function closeSettingsOverlay(state: GraphRuntimeState): void {
  if (!state.settingsUiOpen) return;
  blurActiveElementInside(state.layout.settingsPanelEl);
  state.settingsUiOpen = false;
  syncSettingsUiState(state);
}

// Restore graph-view knobs to default traversal/render tuning and rerender from scratch.
function resetGraphControls(state: GraphRuntimeState): void {
  state.direction = "downstream";
  state.showCycleReferences = true;
  state.fileTypeFilter = "all";
  state.maxDepth = DEFAULT_MAX_DEPTH;
  state.simulationActiveFps = DEFAULT_SIMULATION_ACTIVE_FPS;
  state.forceTuning = { ...DEFAULT_FORCE_TUNING };
  state.nodeOffsets.clear();
  state.lastInteractionAt = performance.now();
  state.simulationLastEnergy = SIMULATION_LOW_MOTION_ENERGY * 2;
  clearPinnedHover(state);
  setHoveredNode(state, null);

  syncForceControlInputs(state);
  syncTabState(state);
  renderSearchResults(state);
  markInteracting(state);
  renderGraph(state, { resetViewport: true });
}

function isNodeActionTarget(target: Element | null): boolean {
  return Boolean(target?.closest("a") || target?.closest(".shader-refgraph-node-root-button"));
}

function shouldClearPinnedHoverFromPointer(event: PointerEvent): boolean {
  return event.pointerType === "mouse" && event.button === 2;
}

// Keep a specific node visually on top by appending it as the last child.
function promoteNodeToFront(state: GraphRuntimeState, fileId: string | null): void {
  if (!fileId) return;
  const nodeEl = state.nodeElements.get(fileId);
  if (!nodeEl) return;
  state.layout.nodesLayerEl.appendChild(nodeEl);
}

function clearPinnedHover(state: GraphRuntimeState): void {
  if (state.pinnedHoverFileId === null) return;
  state.pinnedHoverFileId = null;
  promoteNodeToFront(state, state.selectedRootId);
  applyHoverState(state);
}

function pinHoverToNode(state: GraphRuntimeState, fileId: string): void {
  state.pinnedHoverFileId = fileId;
  // Ensure click-pinned node stays above overlapping neighbors.
  promoteNodeToFront(state, fileId);
  setHoveredNode(state, fileId);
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
  state.lastInteractionAt = performance.now();
  state.root.classList.add("is-interacting");
  if (state.interactionTimer !== null) {
    window.clearTimeout(state.interactionTimer);
  }
  state.interactionTimer = window.setTimeout(() => {
    state.root.classList.remove("is-interacting");
    state.interactionTimer = null;
  }, INTERACTION_IDLE_MS);
}

function boostInteractiveFrameRate(state: GraphRuntimeState): void {
  state.lastInteractionAt = performance.now();
  state.simulationLastEnergy = SIMULATION_LOW_MOTION_ENERGY * 2;
  markInteracting(state);
}

// Build one force-step context from current traversal/layout/runtime knobs.
function buildForceStepContext(state: GraphRuntimeState): ForceStepContext | null {
  if (!state.currentTraversal || !state.currentLayout) return null;
  return {
    traversalNodes: state.currentTraversal.nodes,
    traversalEdges: state.currentTraversal.edges,
    layout: state.currentLayout,
    offsets: state.nodeOffsets,
    tuning: state.forceTuning,
    rootFileId: state.selectedRootId,
    draggedFileId: state.nodeDragState?.fileId || null,
  };
}

function stopSimulationLoop(state: GraphRuntimeState): void {
  if (state.simulationRaf !== null) {
    window.cancelAnimationFrame(state.simulationRaf);
    state.simulationRaf = null;
  }
}

function freezeSimulationMotion(state: GraphRuntimeState): void {
  stopSimulationLoop(state);
  const simulation = state.simulation;
  if (!simulation) return;
  simulation.alpha = 0;
  state.simulationLastEnergy = 0;
  for (const node of simulation.nodes.values()) {
    node.vx = 0;
    node.vy = 0;
  }
}

// Adaptive simulation ticker: active cadence on interaction, idle cadence on low motion.
function runSimulationStep(state: GraphRuntimeState, now: number): void {
  state.simulationRaf = null;
  const simulation = state.simulation;
  const ctx = simulation ? buildForceStepContext(state) : null;
  if (!simulation || !ctx) {
    return;
  }

  if (state.simulationLastTime <= 0) {
    state.simulationLastTime = now;
  }
  const elapsedMs = now - state.simulationLastTime;
  const elapsedSinceInteraction = now - state.lastInteractionAt;
  const idleByTimeout = elapsedSinceInteraction >= SIMULATION_IDLE_AFTER_MS;
  const idleByLowMotion =
    state.simulationLastEnergy > 0 && state.simulationLastEnergy <= SIMULATION_LOW_MOTION_ENERGY;
  const useIdleRate = idleByTimeout || idleByLowMotion;
  // Timeout is treated as a hard-stop guard: end simulation instead of running at idle FPS.
  if (idleByTimeout && state.nodeDragState === null) {
    freezeSimulationMotion(state);
    return;
  }
  const activeFps = clamp(
    Math.round(state.simulationActiveFps),
    MIN_SIMULATION_ACTIVE_FPS,
    MAX_SIMULATION_ACTIVE_FPS,
  );
  const idleFps = Math.max(
    SIMULATION_MIN_IDLE_FPS,
    Math.min(activeFps, Math.round(activeFps * SIMULATION_IDLE_FPS_RATIO)),
  );
  const frameIntervalMs = 1000 / (useIdleRate ? idleFps : activeFps);

  if (elapsedMs < frameIntervalMs) {
    state.simulationRaf = window.requestAnimationFrame((tickNow) => {
      runSimulationStep(state, tickNow);
    });
    return;
  }
  state.simulationLastTime = now;
  const dtSeconds = clamp(elapsedMs / 1000, MIN_SIM_DT_SECONDS, MAX_SIM_DT_SECONDS);
  const energy = stepForceSimulation(simulation, ctx, dtSeconds);
  state.simulationLastEnergy = energy;
  refreshGraphGeometry(state);

  const keepRunning =
    energy > SIMULATION_SETTLE_ENERGY ||
    simulation.alpha > SIMULATION_SETTLE_ALPHA ||
    state.nodeDragState !== null;
  if (keepRunning) {
    state.simulationRaf = window.requestAnimationFrame((tickNow) => {
      runSimulationStep(state, tickNow);
    });
    return;
  }

  syncSimulatedPositionsToTargets(
    state,
    ctx.traversalNodes.map((node) => node.fileId),
  );
  refreshGraphGeometry(state);
}

function ensureSimulationLoop(state: GraphRuntimeState): void {
  if (!state.simulation || state.simulationRaf !== null) {
    return;
  }
  state.simulationLastTime = performance.now();
  state.simulationRaf = window.requestAnimationFrame((now) => {
    runSimulationStep(state, now);
  });
}

function reheatSimulation(state: GraphRuntimeState, alpha = 0.6): void {
  setForceHeat(state.simulation, alpha);
  ensureSimulationLoop(state);
}

function syncSimulatedPositionsToTargets(state: GraphRuntimeState, fileIds: Iterable<string>): void {
  const simulation = state.simulation;
  if (!simulation) return;
  for (const fileId of fileIds) {
    const node = simulation.nodes.get(fileId);
    if (!node) continue;
    const target = getNodeTargetPosition(state, fileId);
    if (!target) continue;
    node.x = target.x;
    node.y = target.y;
    node.vx = 0;
    node.vy = 0;
  }
}

function applyViewportTransform(state: GraphRuntimeState): void {
  const { x, y, scale } = state.viewport;
  state.layout.panZoomEl.setAttribute("transform", `translate(${x} ${y}) scale(${scale})`);
}

function toWorldPointFromClient(
  state: GraphRuntimeState,
  clientX: number,
  clientY: number,
): { x: number; y: number } {
  const rect = state.layout.canvasWrapEl.getBoundingClientRect();
  const canvasX = clientX - rect.left;
  const canvasY = clientY - rect.top;
  return {
    x: (canvasX - state.viewport.x) / state.viewport.scale,
    y: (canvasY - state.viewport.y) / state.viewport.scale,
  };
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

  for (const fileId of layout.positions.keys()) {
    const pos = getRenderedPosition(state, fileId);
    if (!pos) continue;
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
  const heat = state.simulation ? Math.round(state.simulation.alpha * 100) : 0;
  state.layout.statusEl.textContent =
    `${directionLabel} · depth ${state.maxDepth} · nodes ${traversal.nodes.length}/${MAX_GRAPH_NODES} · edges ${traversal.edges.length} · sim ${heat}%${truncatedSuffix}`;
}

function syncTabState(state: GraphRuntimeState): void {
  for (const button of state.layout.directionButtons) {
    const active = button.dataset.rgDirection === state.direction;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  }
  const showCycleReferences = state.showCycleReferences;
  state.layout.cycleReferenceToggleButton.classList.toggle("is-active", showCycleReferences);
  state.layout.cycleReferenceToggleButton.setAttribute("aria-pressed", String(showCycleReferences));
  state.layout.cycleReferenceToggleButton.textContent = showCycleReferences
    ? "Reference (Dashed): On"
    : "Reference (Dashed): Off";
  for (const button of state.layout.typeButtons) {
    const active = button.dataset.rgFileType === state.fileTypeFilter;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  }
}

function applyCycleReferenceVisibility(state: GraphRuntimeState): void {
  for (const binding of state.renderedEdges) {
    const hidden = binding.edge.isCycle && !state.showCycleReferences;
    binding.pathEl.classList.toggle("is-hidden", hidden);
    if (binding.labelEl) {
      binding.labelEl.classList.toggle("is-hidden", hidden);
    }
  }
}

function renderSearchResults(state: GraphRuntimeState): void {
  const query = state.searchQuery.trim();
  if (!query) {
    state.lastSearchResults = [];
    state.layout.searchMetaEl.textContent = `Root ${state.selectedRootId} · Type to search`;
    state.layout.resultsEl.innerHTML = "";
    return;
  }

  const matches = getSearchMatches(state.model, query, state.fileTypeFilter);
  state.lastSearchResults = matches.slice(0, SEARCH_RESULT_LIMIT);

  const total = matches.length;
  const shown = state.lastSearchResults.length;
  state.layout.searchMetaEl.textContent =
    total > shown
      ? `Search results ${shown} / ${total} · Root ${state.selectedRootId} · Depth ${state.maxDepth}`
      : `Search results ${total} · Root ${state.selectedRootId} · Depth ${state.maxDepth}`;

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
      selectRootFromInteraction(state, file.fileId, { resetViewport: true });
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

function rebuildDirectionAdjacency(state: GraphRuntimeState): void {
  state.adjacencyOut.clear();
  state.adjacencyIn.clear();
  const traversal = state.currentTraversal;
  if (!traversal) return;

  for (const edge of traversal.edges) {
    const outSet = state.adjacencyOut.get(edge.source) || new Set<string>();
    outSet.add(edge.target);
    state.adjacencyOut.set(edge.source, outSet);

    const inSet = state.adjacencyIn.get(edge.target) || new Set<string>();
    inSet.add(edge.source);
    state.adjacencyIn.set(edge.target, inSet);
  }
}

// Apply relation-focused classes from pinned/hovered node to nodes and edges.
function applyHoverState(state: GraphRuntimeState): void {
  const focusedFileId = state.pinnedHoverFileId ?? state.hoveredFileId;
  if (!focusedFileId) {
    for (const nodeEl of state.nodeElements.values()) {
      nodeEl.classList.remove("is-hover-root", "is-hover-incoming", "is-hover-outgoing", "is-dimmed");
    }
    for (const binding of state.renderedEdges) {
      binding.pathEl.classList.remove("is-hover-incoming", "is-hover-outgoing", "is-dimmed");
      if (binding.labelEl) {
        binding.labelEl.classList.remove("is-dimmed");
      }
    }
    return;
  }

  const incoming = state.adjacencyIn.get(focusedFileId) || new Set<string>();
  const outgoing = state.adjacencyOut.get(focusedFileId) || new Set<string>();

  for (const [fileId, nodeEl] of state.nodeElements.entries()) {
    const isRoot = fileId === focusedFileId;
    const isIncoming = incoming.has(fileId);
    const isOutgoing = outgoing.has(fileId);
    const isRelated = isRoot || isIncoming || isOutgoing;

    nodeEl.classList.toggle("is-hover-root", isRoot);
    nodeEl.classList.toggle("is-hover-incoming", isIncoming);
    nodeEl.classList.toggle("is-hover-outgoing", isOutgoing);
    nodeEl.classList.toggle("is-dimmed", !isRelated);
  }

  for (const binding of state.renderedEdges) {
    const isIncoming = binding.edge.target === focusedFileId;
    const isOutgoing = binding.edge.source === focusedFileId;
    const isActive = isIncoming || isOutgoing;

    binding.pathEl.classList.toggle("is-hover-incoming", isIncoming);
    binding.pathEl.classList.toggle("is-hover-outgoing", isOutgoing);
    binding.pathEl.classList.toggle("is-dimmed", !isActive);
    if (binding.labelEl) {
      binding.labelEl.classList.toggle("is-dimmed", !isActive);
    }
  }
}

function setHoveredNode(state: GraphRuntimeState, fileId: string | null): void {
  if (state.hoveredFileId === fileId) return;
  state.hoveredFileId = fileId;
  applyHoverState(state);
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

    // Reverse path endpoints so arrow direction and attachment endpoint both flip.
    const geometry = edgePath(targetPos, sourcePos, binding.edge.isCycle);
    binding.pathEl.setAttribute("d", geometry.path);
    if (binding.labelEl) {
      binding.labelEl.setAttribute("x", geometry.labelX.toFixed(2));
      binding.labelEl.setAttribute("y", geometry.labelY.toFixed(2));
    }
  }

  syncStatusText(state);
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

function buildDragBaseOffsets(
  state: GraphRuntimeState,
  influenceByFileId: Map<string, number>,
): Map<string, NodeOffset> {
  const baseOffsets = copyNodeOffsets(state.nodeOffsets);
  for (const fileId of influenceByFileId.keys()) {
    const rendered = getRenderedPosition(state, fileId);
    const layoutPos = state.currentLayout?.positions.get(fileId);
    if (!rendered || !layoutPos) continue;
    baseOffsets.set(fileId, {
      x: rendered.x - layoutPos.x,
      y: rendered.y - layoutPos.y,
    });
  }
  return baseOffsets;
}

function startNodeDrag(
  state: GraphRuntimeState,
  event: PointerEvent,
  nodeEl: SVGGElement,
  fileId: string,
): boolean {
  if (event.button !== 0) return false;

  const target = event.target as Element | null;
  if (isNodeActionTarget(target)) {
    return false;
  }

  if (state.nodeDragState || state.panState) {
    return false;
  }

  closeSearchOverlay(state);
  clearPinnedHover(state);
  const influenceByFileId = buildDragInfluenceFor(state, fileId);
  const startWorld = toWorldPointFromClient(state, event.clientX, event.clientY);
  state.nodeDragState = {
    pointerId: event.pointerId,
    fileId,
    startClientX: event.clientX,
    startClientY: event.clientY,
    startWorldX: startWorld.x,
    startWorldY: startWorld.y,
    baseOffsets: buildDragBaseOffsets(state, influenceByFileId),
    influenceByFileId,
    nodeEl,
    moved: false,
  };

  setHoveredNode(state, fileId);
  nodeEl.classList.add("is-dragging");
  state.layout.canvasWrapEl.setPointerCapture(event.pointerId);
  setInteractionModeClass(state);
  markInteracting(state);
  event.preventDefault();
  event.stopPropagation();
  return true;
}

// Threshold-gated drag with stable client->world conversion and neighbor influence smoothing.
function updateNodeDrag(state: GraphRuntimeState, event: PointerEvent): boolean {
  const drag = state.nodeDragState;
  if (!drag || event.pointerId !== drag.pointerId) {
    return false;
  }

  let deltaX = event.clientX - drag.startClientX;
  let deltaY = event.clientY - drag.startClientY;
  if (!drag.moved) {
    if (Math.hypot(deltaX, deltaY) < NODE_DRAG_MOVE_THRESHOLD_PX) {
      event.preventDefault();
      return true;
    }
    drag.moved = true;
    // Rebase drag baseline at threshold crossing to avoid an initial jump.
    drag.startClientX = event.clientX;
    drag.startClientY = event.clientY;
    const rebaseWorld = toWorldPointFromClient(state, event.clientX, event.clientY);
    drag.startWorldX = rebaseWorld.x;
    drag.startWorldY = rebaseWorld.y;
    // Rebase from currently rendered node positions, not stale offset cache.
    // This keeps drag baseline aligned with what users actually see on screen.
    drag.baseOffsets = buildDragBaseOffsets(state, drag.influenceByFileId);
    deltaX = 0;
    deltaY = 0;
  }

  const pointerWorld = toWorldPointFromClient(state, event.clientX, event.clientY);
  const worldDeltaX = pointerWorld.x - drag.startWorldX;
  const worldDeltaY = pointerWorld.y - drag.startWorldY;

  for (const [fileId, weight] of drag.influenceByFileId.entries()) {
    const base = drag.baseOffsets.get(fileId) || ZERO_OFFSET;
    const current = state.nodeOffsets.get(fileId) || base;
    const targetX = base.x + worldDeltaX * weight;
    const targetY = base.y + worldDeltaY * weight;
    const smoothing = fileId === drag.fileId ? 1 : 0.45;
    state.nodeOffsets.set(fileId, {
      x: current.x + (targetX - current.x) * smoothing,
      y: current.y + (targetY - current.y) * smoothing,
    });
  }

  // Keep dragged neighborhood aligned to offset targets while dragging.
  // We intentionally avoid live force-step reheating here to prevent
  // center/radial tension snaps on far-from-center nodes.
  syncSimulatedPositionsToTargets(state, drag.influenceByFileId.keys());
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
  if (drag.moved) {
    setHoveredNode(state, null);
    reheatSimulation(state, 0.32);
  } else {
    // Treat pointer up below drag threshold as a click-like activation for focus lock.
    pinHoverToNode(state, drag.fileId);
  }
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

  closeSearchOverlay(state);
  state.panState = {
    pointerId: event.pointerId,
    startClientX: event.clientX,
    startClientY: event.clientY,
    baseX: state.viewport.x,
    baseY: state.viewport.y,
    moved: false,
    moveThresholdPx: isMiddleButton ? MIDDLE_PAN_MOVE_THRESHOLD_PX : 0,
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
  if (!pan.moved && pan.moveThresholdPx > 0) {
    if (Math.hypot(deltaX, deltaY) < pan.moveThresholdPx) {
      event.preventDefault();
      return true;
    }
    pan.moved = true;
    // Rebase baseline at threshold crossing to avoid a visible jump.
    pan.startClientX = event.clientX;
    pan.startClientY = event.clientY;
    pan.baseX = state.viewport.x;
    pan.baseY = state.viewport.y;
    event.preventDefault();
    return true;
  }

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

function createRootActionButton(state: GraphRuntimeState, fileId: string): SVGGElement {
  const rootButtonEl = createSvgElement("g");
  const isCurrentRoot = fileId === state.selectedRootId;
  rootButtonEl.setAttribute(
    "class",
    `shader-refgraph-node-root-button${isCurrentRoot ? " is-current-root" : ""}`,
  );
  rootButtonEl.setAttribute("transform", `translate(${NODE_WIDTH - 52} 7)`);
  rootButtonEl.setAttribute("role", "button");
  rootButtonEl.setAttribute("tabindex", "0");
  rootButtonEl.setAttribute("focusable", "true");
  rootButtonEl.setAttribute(
    "aria-label",
    isCurrentRoot ? `Current root: ${fileId}` : `Set as root node: ${fileId}`,
  );
  if (isCurrentRoot) {
    rootButtonEl.setAttribute("aria-disabled", "true");
  }

  const rootButtonHitEl = createSvgElement("rect");
  rootButtonHitEl.setAttribute("x", "0");
  rootButtonHitEl.setAttribute("y", "0");
  rootButtonHitEl.setAttribute("rx", "5");
  rootButtonHitEl.setAttribute("ry", "5");
  rootButtonHitEl.setAttribute("width", "20");
  rootButtonHitEl.setAttribute("height", "20");
  rootButtonHitEl.setAttribute("class", "shader-refgraph-node-root-button-hit");
  rootButtonEl.appendChild(rootButtonHitEl);

  const rootButtonIconEl = createLucideIcon(
    (isCurrentRoot ? CircleDot : LocateFixed) as IconNode,
    "shader-refgraph-node-root-button-icon",
  );
  rootButtonIconEl.setAttribute("x", "4");
  rootButtonIconEl.setAttribute("y", "4");
  rootButtonIconEl.setAttribute("width", "12");
  rootButtonIconEl.setAttribute("height", "12");
  rootButtonEl.appendChild(rootButtonIconEl);

  const setNodeAsRoot = () => {
    if (isCurrentRoot) return;
    clearPinnedHover(state);
    setHoveredNode(state, null);
    selectRootFromInteraction(state, fileId, { resetViewport: true });
  };

  rootButtonEl.addEventListener("pointerdown", (event: PointerEvent) => {
    event.preventDefault();
    event.stopPropagation();
  });
  rootButtonEl.addEventListener("click", (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setNodeAsRoot();
  });
  rootButtonEl.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    event.stopPropagation();
    setNodeAsRoot();
  });

  return rootButtonEl;
}

function appendRouteLink(nodeEl: SVGGElement, file: GraphFileMeta): void {
  if (!file.routePath) return;

  const linkEl = createSvgElement("a");
  linkEl.setAttribute("class", "shader-refgraph-node-link");
  linkEl.setAttribute("href", withLocalePrefix(file.routePath));
  linkEl.setAttribute("aria-label", `Open code page: ${file.fileId}`);

  const hitEl = createSvgElement("rect");
  hitEl.setAttribute("x", String(NODE_WIDTH - 28));
  hitEl.setAttribute("y", "6");
  hitEl.setAttribute("rx", "5");
  hitEl.setAttribute("ry", "5");
  hitEl.setAttribute("width", "20");
  hitEl.setAttribute("height", "20");
  hitEl.setAttribute("class", "shader-refgraph-node-link-hit");
  linkEl.appendChild(hitEl);

  const iconEl = createLucideIcon(ArrowUpRight as IconNode, "shader-refgraph-node-link-icon");
  iconEl.setAttribute("x", String(NODE_WIDTH - 24));
  iconEl.setAttribute("y", "10");
  iconEl.setAttribute("width", "12");
  iconEl.setAttribute("height", "12");

  linkEl.appendChild(iconEl);
  linkEl.addEventListener("pointerdown", (event: PointerEvent) => {
    event.stopPropagation();
  });
  linkEl.addEventListener("click", (event: MouseEvent) => {
    event.stopPropagation();
  });
  nodeEl.appendChild(linkEl);
}

// Full graph render pipeline for root/direction/depth changes.
function renderGraph(state: GraphRuntimeState, options: { resetViewport: boolean }): void {
  stopSimulationLoop(state);
  state.currentTraversal = traverseGraph(state.model, state.selectedRootId, state.direction, {
    maxDepth: state.maxDepth,
  });
  state.currentLayout = buildRadialLayout(state.currentTraversal.nodes, state.currentTraversal.edges);
  state.rootScores = computeRootRelevanceScores(state.currentTraversal, state.selectedRootId, 2);

  if (options.resetViewport) {
    state.nodeOffsets.clear();
    // Always clear pinned focus on refresh-style rerender.
    state.pinnedHoverFileId = null;
  }
  pruneNodeOffsets(state);
  rebuildDirectionAdjacency(state);
  if (!options.resetViewport && state.pinnedHoverFileId) {
    const hasPinned = state.currentTraversal.nodes.some((node) => node.fileId === state.pinnedHoverFileId);
    if (!hasPinned) {
      state.pinnedHoverFileId = null;
    }
  }
  state.hoveredFileId = null;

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
  applyCycleReferenceVisibility(state);

  for (const traversedNode of state.currentTraversal.nodes) {
    const meta = state.model.filesById.get(traversedNode.fileId);
    if (!meta) continue;
    const relevanceScore = state.rootScores.get(meta.fileId)?.combined ?? 0;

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
    nodeEl.style.setProperty("--rg-score", relevanceScore.toFixed(3));
    nodeEl.setAttribute("aria-label", `${meta.fileId} (focus node, relevance ${Math.round(relevanceScore * 100)})`);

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

    const scoreEl = createSvgElement("text");
    scoreEl.setAttribute("x", String(NODE_WIDTH - 10));
    scoreEl.setAttribute("y", "57");
    scoreEl.setAttribute("text-anchor", "end");
    scoreEl.setAttribute("class", "shader-refgraph-node-score");
    scoreEl.textContent = String(Math.round(relevanceScore * 100));
    nodeEl.appendChild(scoreEl);

    nodeEl.appendChild(createRootActionButton(state, meta.fileId));
    appendRouteLink(nodeEl, meta);

    nodeEl.addEventListener("pointerdown", (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (isNodeActionTarget(target)) {
        return;
      }
      startNodeDrag(state, event, nodeEl, meta.fileId);
    });

    nodeEl.addEventListener("pointerenter", () => {
      setHoveredNode(state, meta.fileId);
    });
    nodeEl.addEventListener("pointerleave", () => {
      setHoveredNode(state, null);
    });
    nodeEl.addEventListener("focus", () => {
      setHoveredNode(state, meta.fileId);
    });
    nodeEl.addEventListener("blur", () => {
      setHoveredNode(state, null);
    });

    nodeEl.addEventListener("click", (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (isNodeActionTarget(target)) {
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

      freezeSimulationMotion(state);
      pinHoverToNode(state, meta.fileId);
      markInteracting(state);
    });

    nodeEl.addEventListener("keydown", (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      freezeSimulationMotion(state);
      pinHoverToNode(state, meta.fileId);
      markInteracting(state);
    });

    state.nodeElements.set(meta.fileId, nodeEl);
    state.layout.nodesLayerEl.appendChild(nodeEl);
  }

  // Keep selected root node visually on top of other nodes.
  promoteNodeToFront(state, state.selectedRootId);
  // Click-pinned node should remain the front-most layer.
  promoteNodeToFront(state, state.pinnedHoverFileId);

  const simCtx = buildForceStepContext(state);
  const previousSimulation = options.resetViewport ? null : state.simulation;
  state.simulation = simCtx ? createForceSimulation(simCtx, previousSimulation) : null;
  setForceHeat(state.simulation, 0.56);

  refreshGraphGeometry(state);
  applyHoverState(state);

  if (options.resetViewport) {
    fitViewportToBounds(state);
  } else {
    applyViewportTransform(state);
  }

  syncStatusText(state);
  ensureSimulationLoop(state);
}

function selectRootFile(
  state: GraphRuntimeState,
  fileId: string,
  options: SelectRootOptions,
): void {
  if (!state.model.filesById.has(fileId)) return;
  if ((options.historyMode ?? "none") === "push") {
    pushRootHistory(state, fileId);
  }
  if (state.selectedRootId === fileId) {
    if (options.syncUrl) {
      syncRootToUrl(fileId);
    }
    syncRootHistoryUi(state);
    renderSearchResults(state);
    return;
  }
  state.selectedRootId = fileId;
  state.lastDraggedNode = null;
  if (options.interactionBoost) {
    state.lastInteractionAt = performance.now();
    state.simulationLastEnergy = SIMULATION_LOW_MOTION_ENERGY * 2;
  }
  if (options.syncUrl) {
    syncRootToUrl(fileId);
  }
  renderGraph(state, { resetViewport: options.resetViewport });
  syncRootHistoryUi(state);
  renderSearchResults(state);
}

// Interaction-facing root selection entry point (search results, node actions, etc.).
function selectRootFromInteraction(
  state: GraphRuntimeState,
  fileId: string,
  options: SelectRootFromInteractionOptions = {},
): void {
  if (options.freezeMotion) {
    freezeSimulationMotion(state);
  }
  selectRootFile(state, fileId, {
    resetViewport: options.resetViewport ?? false,
    syncUrl: options.syncUrl ?? true,
    interactionBoost: true,
    historyMode: "push",
  });
}

// Shared history navigation handler for back/forward root transitions.
function selectRootFromHistory(
  state: GraphRuntimeState,
  popHistoryTarget: (state: GraphRuntimeState) => string | null,
): void {
  const historyRootFileId = popHistoryTarget(state);
  if (!historyRootFileId) {
    syncRootHistoryUi(state);
    return;
  }
  clearPinnedHover(state);
  setHoveredNode(state, null);
  selectRootFile(state, historyRootFileId, {
    resetViewport: true,
    syncUrl: true,
    interactionBoost: true,
    historyMode: "none",
  });
}

function selectPreviousRootFromHistory(state: GraphRuntimeState): void {
  selectRootFromHistory(state, popBackRootHistory);
}

function selectNextRootFromHistory(state: GraphRuntimeState): void {
  selectRootFromHistory(state, popForwardRootHistory);
}

// Register pan/zoom and pointer arbitration for canvas interactions.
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

  // Disable native browser context menu inside the graph surface.
  canvasWrap.addEventListener("contextmenu", (event: MouseEvent) => {
    event.preventDefault();
  });

  canvasWrap.addEventListener("pointerdown", (event: PointerEvent) => {
    if (event.button === 2) {
      clearPinnedHover(state);
      setHoveredNode(state, null);
      freezeSimulationMotion(state);
      markInteracting(state);
      event.preventDefault();
      return;
    }

    const target = event.target as Element | null;
    if (!target?.closest("[data-rg-node]") && shouldClearPinnedHoverFromPointer(event)) {
      clearPinnedHover(state);
      setHoveredNode(state, null);
    }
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
  canvasWrap.addEventListener("pointerleave", () => {
    setHoveredNode(state, null);
  });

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
    freezeSimulationMotion(state);
    fitViewportToBounds(state);
  });
}

// Mount static graph-view DOM and cache typed element handles.
function mountLayout(root: HTMLElement): MountedRefGraphLayout {
  const markerId = `shader-refgraph-arrow-${Math.random().toString(36).slice(2, 10)}`;
  const searchInputId = `shader-refgraph-search-${markerId}`;
  const depthRangeId = `shader-refgraph-depth-${markerId}`;
  const frameRateRangeId = `shader-refgraph-framerate-${markerId}`;
  const centerRangeId = `shader-refgraph-center-${markerId}`;
  const repulsionRangeId = `shader-refgraph-repulsion-${markerId}`;
  const linkRangeId = `shader-refgraph-link-${markerId}`;
  const radialRangeId = `shader-refgraph-radial-${markerId}`;
  const linkDistanceRangeId = `shader-refgraph-linkdistance-${markerId}`;
  const defaultCenterPct = Math.round(DEFAULT_FORCE_TUNING.center * 100);
  const defaultRepulsionPct = Math.round(DEFAULT_FORCE_TUNING.repulsion * 100);
  const defaultLinkPct = Math.round(DEFAULT_FORCE_TUNING.link * 100);
  const defaultRadialPct = Math.round(DEFAULT_FORCE_TUNING.radial * 100);
  const defaultLinkDistancePct = Math.round(DEFAULT_FORCE_TUNING.linkDistance * 100);
  root.innerHTML = `
    <div class="shader-refgraph-shell">
      <section class="shader-refgraph-controls">
        <div class="shader-refgraph-search-row">
          <div class="shader-refgraph-search-head">
            <label class="shader-refgraph-input-label" for="${searchInputId}">File search</label>
          </div>
          <input
            id="${searchInputId}"
            class="shader-refgraph-input"
            type="search"
            autocomplete="off"
            spellcheck="false"
            placeholder="Search by file path (.shader / .hlsl / .compute)"
          />
        </div>
        <div class="shader-refgraph-search-panel">
          <div class="shader-refgraph-tab-row">
            <div class="shader-refgraph-tabs" role="tablist" aria-label="File type filter">
              <button type="button" class="shader-refgraph-tab is-active" data-rg-file-type="all" aria-selected="true">All</button>
              <button type="button" class="shader-refgraph-tab" data-rg-file-type="shader" aria-selected="false">Shader</button>
              <button type="button" class="shader-refgraph-tab" data-rg-file-type="hlsl" aria-selected="false">HLSL</button>
              <button type="button" class="shader-refgraph-tab" data-rg-file-type="compute" aria-selected="false">Compute</button>
            </div>
          </div>
          <p class="shader-refgraph-search-meta" data-rg-search-meta></p>
          <div class="shader-refgraph-search-results" data-rg-results></div>
        </div>
      </section>

      <div class="shader-refgraph-corner-controls" data-rg-corner-controls>
        <div class="shader-refgraph-corner-actions">
          <button
            type="button"
            class="shader-refgraph-icon-button shader-refgraph-history-button"
            data-rg-history-back
            aria-label="Go to previous root"
            title="Previous root"
            disabled
          >
            <span class="shader-refgraph-icon-slot" data-rg-history-back-icon></span>
          </button>
          <button
            type="button"
            class="shader-refgraph-icon-button shader-refgraph-history-button"
            data-rg-history-forward
            aria-label="Go to next root"
            title="Next root"
            disabled
          >
            <span class="shader-refgraph-icon-slot" data-rg-history-forward-icon></span>
          </button>
          <button
            type="button"
            class="shader-refgraph-icon-button shader-refgraph-reset-controls"
            data-rg-reset-controls
            aria-label="Reset graph controls"
            title="Reset graph controls"
          >
            <span class="shader-refgraph-icon-slot" data-rg-reset-icon></span>
          </button>
          <button
            type="button"
            class="shader-refgraph-tab shader-refgraph-settings-toggle"
            data-rg-toggle-settings
            aria-expanded="false"
          >
            <span class="shader-refgraph-tab-icon" data-rg-settings-icon></span>
            <span data-rg-settings-label>Graph Controls: Off</span>
          </button>
        </div>
        <section class="shader-refgraph-settings-panel" data-rg-settings-panel>
          <div class="shader-refgraph-tab-row">
            <div class="shader-refgraph-tabs" role="tablist" aria-label="Graph direction">
              <button type="button" class="shader-refgraph-tab is-active" data-rg-direction="downstream" aria-selected="true">Downstream</button>
              <button type="button" class="shader-refgraph-tab" data-rg-direction="upstream" aria-selected="false">Upstream</button>
            </div>
            <button
              type="button"
              class="shader-refgraph-tab shader-refgraph-cycle-toggle is-active"
              data-rg-toggle-cycle-references
              aria-pressed="true"
            >
              Reference (Dashed): On
            </button>
          </div>
          <div class="shader-refgraph-force-grid">
            <label class="shader-refgraph-range-label" for="${depthRangeId}">
              Depth <span data-rg-depth-value>${DEFAULT_MAX_DEPTH}</span>
            </label>
            <input
              id="${depthRangeId}"
              class="shader-refgraph-range"
              type="range"
              min="${MIN_MAX_DEPTH}"
              max="${MAX_MAX_DEPTH}"
              step="1"
              value="${DEFAULT_MAX_DEPTH}"
              data-rg-depth-range
            />

            <label class="shader-refgraph-range-label" for="${centerRangeId}">
              Center <span data-rg-center-value>${defaultCenterPct}%</span>
            </label>
            <input
              id="${centerRangeId}"
              class="shader-refgraph-range"
              type="range"
              min="0"
              max="100"
              step="1"
              value="${defaultCenterPct}"
              data-rg-center-range
            />

            <label class="shader-refgraph-range-label" for="${repulsionRangeId}">
              Repel <span data-rg-repulsion-value>${defaultRepulsionPct}%</span>
            </label>
            <input
              id="${repulsionRangeId}"
              class="shader-refgraph-range"
              type="range"
              min="0"
              max="100"
              step="1"
              value="${defaultRepulsionPct}"
              data-rg-repulsion-range
            />

            <label class="shader-refgraph-range-label" for="${linkRangeId}">
              Link <span data-rg-link-value>${defaultLinkPct}%</span>
            </label>
            <input
              id="${linkRangeId}"
              class="shader-refgraph-range"
              type="range"
              min="0"
              max="100"
              step="1"
              value="${defaultLinkPct}"
              data-rg-link-range
            />

            <label class="shader-refgraph-range-label" for="${radialRangeId}">
              Radial <span data-rg-radial-value>${defaultRadialPct}%</span>
            </label>
            <input
              id="${radialRangeId}"
              class="shader-refgraph-range"
              type="range"
              min="0"
              max="100"
              step="1"
              value="${defaultRadialPct}"
              data-rg-radial-range
            />

            <label class="shader-refgraph-range-label" for="${linkDistanceRangeId}">
              Link Dist <span data-rg-linkdistance-value>${DEFAULT_FORCE_TUNING.linkDistance.toFixed(2)}x</span>
            </label>
            <input
              id="${linkDistanceRangeId}"
              class="shader-refgraph-range"
              type="range"
              min="60"
              max="180"
              step="1"
              value="${defaultLinkDistancePct}"
              data-rg-linkdistance-range
            />
          </div>
          <div class="shader-refgraph-fps-block">
            <label class="shader-refgraph-range-label" for="${frameRateRangeId}">
              FPS <span data-rg-framerate-value>${DEFAULT_SIMULATION_ACTIVE_FPS} fps</span>
            </label>
            <input
              id="${frameRateRangeId}"
              class="shader-refgraph-range"
              type="range"
              min="${MIN_SIMULATION_ACTIVE_FPS}"
              max="${MAX_SIMULATION_ACTIVE_FPS}"
              step="1"
              value="${DEFAULT_SIMULATION_ACTIVE_FPS}"
              data-rg-framerate-range
            />
          </div>
          <p class="shader-refgraph-status" data-rg-status></p>
        </section>
      </div>

      <section class="shader-refgraph-canvas-wrap" data-rg-canvas-wrap>
        <svg class="shader-refgraph-canvas" data-rg-canvas aria-label="Shader include reference graph" role="graphics-document">
          <defs>
            <marker
              id="${markerId}"
              markerWidth="9"
              markerHeight="9"
              refX="8"
              refY="4.5"
              orient="auto"
              markerUnits="strokeWidth"
            >
              <path d="M0,0 L9,4.5 L0,9 Z" class="shader-refgraph-arrow-head"></path>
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
    controlsEl: root.querySelector<HTMLElement>(".shader-refgraph-controls")!,
    historyBackButton: root.querySelector<HTMLButtonElement>("[data-rg-history-back]")!,
    historyForwardButton: root.querySelector<HTMLButtonElement>("[data-rg-history-forward]")!,
    resetControlsButton: root.querySelector<HTMLButtonElement>("[data-rg-reset-controls]")!,
    cornerControlsEl: root.querySelector<HTMLElement>("[data-rg-corner-controls]")!,
    settingsPanelEl: root.querySelector<HTMLElement>("[data-rg-settings-panel]")!,
    settingsToggleButton: root.querySelector<HTMLButtonElement>("[data-rg-toggle-settings]")!,
    settingsToggleLabelEl: root.querySelector<HTMLElement>("[data-rg-settings-label]")!,
    searchInputEl: root.querySelector<HTMLInputElement>(".shader-refgraph-input")!,
    searchMetaEl: root.querySelector<HTMLElement>("[data-rg-search-meta]")!,
    statusEl: root.querySelector<HTMLElement>("[data-rg-status]")!,
    resultsEl: root.querySelector<HTMLElement>("[data-rg-results]")!,
    depthRangeEl: root.querySelector<HTMLInputElement>("[data-rg-depth-range]")!,
    depthValueEl: root.querySelector<HTMLElement>("[data-rg-depth-value]")!,
    frameRateRangeEl: root.querySelector<HTMLInputElement>("[data-rg-framerate-range]")!,
    frameRateValueEl: root.querySelector<HTMLElement>("[data-rg-framerate-value]")!,
    centerRangeEl: root.querySelector<HTMLInputElement>("[data-rg-center-range]")!,
    centerValueEl: root.querySelector<HTMLElement>("[data-rg-center-value]")!,
    repulsionRangeEl: root.querySelector<HTMLInputElement>("[data-rg-repulsion-range]")!,
    repulsionValueEl: root.querySelector<HTMLElement>("[data-rg-repulsion-value]")!,
    linkRangeEl: root.querySelector<HTMLInputElement>("[data-rg-link-range]")!,
    linkValueEl: root.querySelector<HTMLElement>("[data-rg-link-value]")!,
    radialRangeEl: root.querySelector<HTMLInputElement>("[data-rg-radial-range]")!,
    radialValueEl: root.querySelector<HTMLElement>("[data-rg-radial-value]")!,
    linkDistanceRangeEl: root.querySelector<HTMLInputElement>("[data-rg-linkdistance-range]")!,
    linkDistanceValueEl: root.querySelector<HTMLElement>("[data-rg-linkdistance-value]")!,
    directionButtons: Array.from(root.querySelectorAll<HTMLButtonElement>("[data-rg-direction]")),
    cycleReferenceToggleButton: root.querySelector<HTMLButtonElement>("[data-rg-toggle-cycle-references]")!,
    typeButtons: Array.from(root.querySelectorAll<HTMLButtonElement>("[data-rg-file-type]")),
    canvasWrapEl: root.querySelector<HTMLElement>("[data-rg-canvas-wrap]")!,
    panZoomEl: root.querySelector<SVGGElement>("[data-rg-panzoom]")!,
    edgesLayerEl: root.querySelector<SVGGElement>("[data-rg-edges]")!,
    nodesLayerEl: root.querySelector<SVGGElement>("[data-rg-nodes]")!,
  };
  mountControlIcons(root);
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
    showCycleReferences: true,
    settingsUiOpen: false,
    simulationActiveFps: DEFAULT_SIMULATION_ACTIVE_FPS,
    fileTypeFilter: "all",
    maxDepth: DEFAULT_MAX_DEPTH,
    forceTuning: { ...DEFAULT_FORCE_TUNING },
    searchQuery: "",
    searchUiFocused: false,
    lastSearchResults: [],
    currentTraversal: null,
    currentLayout: null,
    rootScores: new Map<string, RootRelevanceScore>(),
    adjacencyOut: new Map<string, Set<string>>(),
    adjacencyIn: new Map<string, Set<string>>(),
    hoveredFileId: null,
    pinnedHoverFileId: null,
    viewport: { x: 0, y: 0, scale: 1 },
    panState: null,
    nodeDragState: null,
    nodeOffsets: new Map<string, NodeOffset>(),
    simulation: null,
    simulationRaf: null,
    simulationLastTime: 0,
    simulationLastEnergy: 0,
    lastInteractionAt: performance.now(),
    renderedEdges: [],
    nodeElements: new Map<string, SVGGElement>(),
    lastDraggedNode: null,
    interactionTimer: null,
    rootHistoryBackStack: [],
    rootHistoryForwardStack: [],
  };
}

function parseClampedInt(value: string, fallback: number, min: number, max: number): number {
  const parsed = Number.parseInt(value, 10);
  return clamp(Number.isFinite(parsed) ? parsed : fallback, min, max);
}

// Unified interaction bump for UI control changes (mark active + reheat).
function bumpSimulationFromControlInput(state: GraphRuntimeState, alpha = 0.52): void {
  boostInteractiveFrameRate(state);
  reheatSimulation(state, alpha);
}

// Bind 0..100 range input into a force tuning slot with shared redraw/reheat behavior.
function bindPercentForceControl(
  state: GraphRuntimeState,
  input: HTMLInputElement,
  applyValue: (value: number) => void,
): void {
  input.addEventListener("input", () => {
    applyValue(readRangePercent(input));
    syncForceControlText(state);
    bumpSimulationFromControlInput(state);
  });
}

// Bind UI events for search/toggles/controls and outside-click overlay handling.
function registerUiHandlers(state: GraphRuntimeState): void {
  document.addEventListener("pointerdown", (event: PointerEvent) => {
    const target = event.target as Node | null;
    const targetElement = target instanceof Element ? target : null;
    const clickedNode = Boolean(targetElement?.closest("[data-rg-node]"));
    if (!clickedNode && shouldClearPinnedHoverFromPointer(event)) {
      clearPinnedHover(state);
      setHoveredNode(state, null);
    }
    if (target && state.layout.controlsEl.contains(target)) {
      return;
    }
    if (target && state.layout.cornerControlsEl.contains(target)) {
      return;
    }
    closeSearchOverlay(state);
    closeSettingsOverlay(state);
  });

  state.layout.controlsEl.addEventListener("focusin", () => {
    state.searchUiFocused = true;
    syncSearchUiState(state);
  });
  state.layout.controlsEl.addEventListener("focusout", (event: FocusEvent) => {
    const next = event.relatedTarget as Node | null;
    if (next && state.layout.controlsEl.contains(next)) return;
    closeSearchOverlay(state);
  });

  state.layout.searchInputEl.addEventListener("input", () => {
    state.searchQuery = state.layout.searchInputEl.value;
    renderSearchResults(state);
    syncSearchUiState(state);
  });

  state.layout.searchInputEl.addEventListener("keydown", (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      state.searchQuery = "";
      state.layout.searchInputEl.value = "";
      renderSearchResults(state);
      closeSearchOverlay(state);
      state.layout.searchInputEl.blur();
      return;
    }
    if (event.key !== "Enter") return;
    event.preventDefault();
    const first = state.lastSearchResults[0];
    if (!first) return;
    selectRootFromInteraction(state, first.fileId);
  });

  state.layout.resetControlsButton.addEventListener("click", () => {
    resetGraphControls(state);
  });
  state.layout.historyBackButton.addEventListener("click", () => {
    selectPreviousRootFromHistory(state);
  });
  state.layout.historyForwardButton.addEventListener("click", () => {
    selectNextRootFromHistory(state);
  });

  for (const button of state.layout.directionButtons) {
    button.addEventListener("click", () => {
      const next = button.dataset.rgDirection;
      if (next !== "downstream" && next !== "upstream") return;
      if (next === state.direction) return;
      boostInteractiveFrameRate(state);
      state.direction = next;
      syncTabState(state);
      renderGraph(state, { resetViewport: true });
    });
  }

  state.layout.cycleReferenceToggleButton.addEventListener("click", () => {
    state.showCycleReferences = !state.showCycleReferences;
    syncTabState(state);
    applyCycleReferenceVisibility(state);
  });
  state.layout.settingsToggleButton.addEventListener("click", () => {
    state.settingsUiOpen = !state.settingsUiOpen;
    syncSettingsUiState(state);
  });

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

  state.layout.depthRangeEl.addEventListener("input", () => {
    const nextDepth = parseClampedInt(
      state.layout.depthRangeEl.value,
      DEFAULT_MAX_DEPTH,
      MIN_MAX_DEPTH,
      MAX_MAX_DEPTH,
    );
    if (nextDepth === state.maxDepth) return;
    state.maxDepth = nextDepth;
    syncForceControlText(state);
    boostInteractiveFrameRate(state);
    renderGraph(state, { resetViewport: true });
    renderSearchResults(state);
  });
  state.layout.frameRateRangeEl.addEventListener("input", () => {
    const nextFps = parseClampedInt(
      state.layout.frameRateRangeEl.value,
      DEFAULT_SIMULATION_ACTIVE_FPS,
      MIN_SIMULATION_ACTIVE_FPS,
      MAX_SIMULATION_ACTIVE_FPS,
    );
    if (nextFps === state.simulationActiveFps) return;
    state.simulationActiveFps = nextFps;
    syncForceControlText(state);
    bumpSimulationFromControlInput(state, 0.34);
  });

  bindPercentForceControl(state, state.layout.centerRangeEl, (value) => {
    state.forceTuning.center = value;
  });
  bindPercentForceControl(state, state.layout.repulsionRangeEl, (value) => {
    state.forceTuning.repulsion = value;
  });
  bindPercentForceControl(state, state.layout.linkRangeEl, (value) => {
    state.forceTuning.link = value;
  });
  bindPercentForceControl(state, state.layout.radialRangeEl, (value) => {
    state.forceTuning.radial = value;
  });
  state.layout.linkDistanceRangeEl.addEventListener("input", () => {
    const raw = Number.parseFloat(state.layout.linkDistanceRangeEl.value);
    state.forceTuning.linkDistance = clamp((Number.isFinite(raw) ? raw : 100) / 100, 0.6, 1.8);
    syncForceControlText(state);
    bumpSimulationFromControlInput(state);
  });

  window.addEventListener("resize", () => {
    if (!state.currentLayout) return;
    fitViewportToBounds(state);
  });
}

// Bootstrap a single graph root: load data, initialize state, bind handlers, and render.
async function bootstrapRoot(root: HTMLElement): Promise<void> {
  const versionDir = String(root.dataset.viewerVersion || "").trim();
  if (!versionDir) {
    renderError(root, "Missing data-viewer-version");
    return;
  }

  const manifestPath = `/generated/${versionDir}/viewer/manifest.json`;
  const manifest = await fetchJson<ReferenceGraphManifest>(manifestPath);
  const model = buildGraphModel(manifest);
  if (model.filesSorted.length === 0) {
    throw new Error("No files found in shader viewer manifest");
  }

  const layout = mountLayout(root);
  const state = createRuntimeState(root, model, layout);
  syncForceControlInputs(state);
  syncSearchUiState(state);
  syncSettingsUiState(state);
  syncRootHistoryUi(state);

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
