import {
  INTERACTION_IDLE_MS,
  NODE_HEIGHT,
  NODE_WIDTH,
  buildDragInfluenceMap,
  buildRadialLayout,
  buildUndirectedAdjacency,
  clamp,
  computeRootRelevanceScores,
  edgePath,
  traverseGraph,
  type GraphFileType,
  type BuildRadialLayoutOptions,
  type GraphTraversalResult,
  type PositionedNode,
} from "./reference-graph-core";
import {
  createForceSimulation,
  setForceHeat,
  stepForceSimulation,
  type ForceStepContext,
} from "./reference-graph-force";
import type {
  ReferenceGraphIncludeEdge,
  ReferenceGraphManifest,
  ReferenceGraphShaderPassRange,
} from "./types";
import {
  MAX_VIEW_SCALE,
  MIN_VIEW_SCALE,
  FAR_VIEW_SCALE,
  NODE_DOUBLE_PRESS_MS,
  READABLE_VIEW_SCALE,
  type GraphRuntimeState,
  type GraphSectorContext,
  type NodeOffset,
  type TouchPinchState,
  type TouchPointerState,
} from "./reference-graph-runtime-types";
import {
  applyCycleReferenceVisibility,
  closeSearchOverlay,
  selectRootFromInteraction,
  syncStatusText,
} from "./reference-graph-controls";
import { renderTraversalScene } from "./reference-graph-scene";

const NODE_DRAG_MOVE_THRESHOLD_PX = 12;
const MIDDLE_PAN_MOVE_THRESHOLD_PX = NODE_DRAG_MOVE_THRESHOLD_PX * 2;
const TOUCH_PINCH_MIN_DISTANCE_PX = 14;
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
const LAYOUT_TRANSITION_DURATION_MS = 220;
const SHARED_SECTOR_ID = "__shared__";
const ZERO_OFFSET: NodeOffset = { x: 0, y: 0 };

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

function resolvePackageScope(fileId: string): string {
  const normalized = String(fileId || "").replace(/\\/g, "/");
  const firstSegment = normalized.split("/").find((segment) => segment.trim().length > 0);
  return firstSegment ? firstSegment.trim() : "(unknown)";
}

function resolvePackageDirSectorId(state: GraphRuntimeState, fileId: string): string {
  const meta = state.model.filesById.get(fileId);
  const directory = (meta?.directory || "").trim() || "(root)";
  const packageScope = resolvePackageScope(fileId);
  return `pkg:${packageScope}::dir:${directory}`;
}

function toPassSectorId(passName: string): string {
  return `pass:${passName}`;
}

function isPassSectorId(sectorId: string): boolean {
  return sectorId.startsWith("pass:");
}

function resolveIncludeSourceFileId(edge: ReferenceGraphIncludeEdge): string {
  return String(edge.sourceFileId || edge.fileId || "").trim();
}

function inferPassRangesFromRootIncludes(includes: ReferenceGraphIncludeEdge[]): ReferenceGraphShaderPassRange[] {
  // Compatibility fallback for old manifest data without `shaderPassRanges`.
  const includeLines = includes
    .map((edge) => Number(edge.range?.start?.line))
    .filter((line) => Number.isFinite(line))
    .map((line) => Math.max(1, Math.floor(line)))
    .sort((a, b) => a - b);
  if (includeLines.length === 0) {
    return [];
  }

  const clusters: Array<{ startLine: number; endLine: number }> = [];
  let clusterStart = includeLines[0];
  let clusterEnd = includeLines[0];
  for (let i = 1; i < includeLines.length; i += 1) {
    const line = includeLines[i];
    if (line - clusterEnd > 120) {
      clusters.push({ startLine: clusterStart, endLine: clusterEnd });
      clusterStart = line;
      clusterEnd = line;
      continue;
    }
    clusterEnd = line;
  }
  clusters.push({ startLine: clusterStart, endLine: clusterEnd });

  return clusters.map((cluster, index) => ({
    name: `Pass ${index + 1}`,
    startLine: cluster.startLine,
    endLine: Math.max(cluster.startLine, cluster.endLine + 60),
  }));
}

function resolvePassRangesForRoot(
  manifest: ReferenceGraphManifest,
  rootFileId: string,
  rootIncludes: ReferenceGraphIncludeEdge[],
): ReferenceGraphShaderPassRange[] {
  // Prefer generated pass metadata, then fallback to include-line clustering.
  const explicit = manifest.shaderPassRanges?.[rootFileId] || [];
  const normalizedExplicit = explicit
    .map((range: ReferenceGraphShaderPassRange) => ({
      name: String(range.name || "").trim(),
      startLine: Math.max(1, Math.floor(Number(range.startLine) || 0)),
      endLine: Math.max(1, Math.floor(Number(range.endLine) || 0)),
    }))
    .filter((range: ReferenceGraphShaderPassRange) => range.name.length > 0 && range.endLine >= range.startLine)
    .sort((a: ReferenceGraphShaderPassRange, b: ReferenceGraphShaderPassRange) => a.startLine - b.startLine);
  if (normalizedExplicit.length > 0) {
    return normalizedExplicit;
  }

  return inferPassRangesFromRootIncludes(rootIncludes);
}

function resolvePassNameForIncludeLine(
  passRanges: ReferenceGraphShaderPassRange[],
  line: number,
): string | null {
  const lineNo = Math.max(1, Math.floor(Number(line) || 0));
  for (const passRange of passRanges) {
    if (lineNo >= passRange.startLine && lineNo <= passRange.endLine) {
      return passRange.name;
    }
  }
  return null;
}

function buildTraversalDepthByFileId(traversal: GraphTraversalResult): Map<string, number> {
  const depthByFileId = new Map<string, number>();
  for (const node of traversal.nodes) {
    depthByFileId.set(node.fileId, node.depth);
  }
  return depthByFileId;
}

function buildTraversalParentSets(
  traversal: GraphTraversalResult,
  depthByFileId: Map<string, number>,
): Map<string, Set<string>> {
  const parentSetByChild = new Map<string, Set<string>>();
  for (const edge of traversal.edges) {
    if (edge.isCycle || edge.isAuxiliaryPrimary) continue;
    const sourceDepth = depthByFileId.get(edge.source);
    const targetDepth = depthByFileId.get(edge.target);
    if (sourceDepth === undefined || targetDepth === undefined) continue;

    if (targetDepth === sourceDepth + 1) {
      const set = parentSetByChild.get(edge.target) || new Set<string>();
      set.add(edge.source);
      parentSetByChild.set(edge.target, set);
      continue;
    }
    if (sourceDepth === targetDepth + 1) {
      const set = parentSetByChild.get(edge.source) || new Set<string>();
      set.add(edge.target);
      parentSetByChild.set(edge.source, set);
    }
  }
  return parentSetByChild;
}

function buildPrimaryParentByChild(traversal: GraphTraversalResult): Map<string, string> {
  const depthByFileId = buildTraversalDepthByFileId(traversal);
  const primaryParentByChild = new Map<string, string>();
  for (const edge of traversal.edges) {
    if (edge.isCycle || edge.isAuxiliaryPrimary) continue;
    const sourceDepth = depthByFileId.get(edge.source);
    const targetDepth = depthByFileId.get(edge.target);
    if (sourceDepth === undefined || targetDepth === undefined) continue;

    let childId = "";
    let parentId = "";
    if (targetDepth === sourceDepth + 1) {
      childId = edge.target;
      parentId = edge.source;
    } else if (sourceDepth === targetDepth + 1) {
      childId = edge.source;
      parentId = edge.target;
    } else {
      continue;
    }

    const existingParent = primaryParentByChild.get(childId);
    if (!existingParent || parentId.localeCompare(existingParent) < 0) {
      primaryParentByChild.set(childId, parentId);
    }
  }
  return primaryParentByChild;
}

function createEmptySectorContext(sharedSectorId = SHARED_SECTOR_ID): GraphSectorContext {
  return {
    sharedSectorId,
    sectorByFileId: new Map<string, string>(),
    sectorWeightByFileId: new Map<string, number>(),
    sectorOrderById: new Map<string, number>(),
  };
}

function buildPackageDirSectorMap(
  state: GraphRuntimeState,
  traversal: GraphTraversalResult,
): Map<string, string> {
  const sectorByFileId = new Map<string, string>();
  for (const node of traversal.nodes) {
    sectorByFileId.set(node.fileId, resolvePackageDirSectorId(state, node.fileId));
  }
  return sectorByFileId;
}

function applyPackageDirSectorPolicy(
  traversal: GraphTraversalResult,
  packageSectorByFileId: Map<string, string>,
  context: GraphSectorContext,
): void {
  const allSectors = new Set<string>();
  for (const node of traversal.nodes) {
    const sectorId = packageSectorByFileId.get(node.fileId) || "pkg:(unknown)::dir:(root)";
    context.sectorByFileId.set(node.fileId, sectorId);
    context.sectorWeightByFileId.set(node.fileId, node.depth === 0 ? 0 : node.depth <= 2 ? 0.2 : 0.12);
    allSectors.add(sectorId);
  }
  [...allSectors].sort((a, b) => a.localeCompare(b)).forEach((sectorId, index) => {
    context.sectorOrderById.set(sectorId, index);
  });
}

function buildRootIncludeEdgeIndexByTarget(
  includes: ReferenceGraphIncludeEdge[],
): Map<string, ReferenceGraphIncludeEdge[]> {
  const includesByTarget = new Map<string, ReferenceGraphIncludeEdge[]>();
  for (const includeEdge of includes) {
    const target = String(includeEdge.target || "").trim();
    if (!target) continue;
    const list = includesByTarget.get(target);
    if (list) {
      list.push(includeEdge);
    } else {
      includesByTarget.set(target, [includeEdge]);
    }
  }
  return includesByTarget;
}

function resolveDepthOneShaderSector(
  fileId: string,
  packageSectorId: string,
  rootIncludeEdgesByTarget: Map<string, ReferenceGraphIncludeEdge[]>,
  passRanges: ReferenceGraphShaderPassRange[],
  sharedSectorId: string,
): { sectorId: string; weight: number } {
  const candidatePassNames = new Set<string>();
  const rootIncludesToNode = rootIncludeEdgesByTarget.get(fileId) || [];
  for (const includeEdge of rootIncludesToNode) {
    const includeLine = Number(includeEdge.range?.start?.line);
    if (!Number.isFinite(includeLine)) continue;
    const passName = resolvePassNameForIncludeLine(passRanges, includeLine);
    if (passName) {
      candidatePassNames.add(passName);
    }
  }

  if (candidatePassNames.size === 1) {
    return {
      sectorId: toPassSectorId([...candidatePassNames][0]),
      weight: 1,
    };
  }
  if (candidatePassNames.size > 1) {
    return {
      sectorId: sharedSectorId,
      weight: 0.62,
    };
  }
  return {
    sectorId: packageSectorId,
    weight: 0.2,
  };
}

function resolveDeepShaderSector(
  fileId: string,
  depth: number,
  packageSectorId: string,
  parentSetByChild: Map<string, Set<string>>,
  sectorByFileId: Map<string, string>,
  sharedSectorId: string,
): { sectorId: string; weight: number } {
  const parentIds = [...(parentSetByChild.get(fileId) || [])].sort((a, b) => a.localeCompare(b));
  const passParentSectors = new Set<string>();
  for (const parentId of parentIds) {
    const parentSectorId = sectorByFileId.get(parentId) || "";
    if (isPassSectorId(parentSectorId)) {
      passParentSectors.add(parentSectorId);
    }
  }

  if (passParentSectors.size > 1) {
    return {
      sectorId: sharedSectorId,
      weight: depth <= 2 ? 0.6 : 0.34,
    };
  }
  if (passParentSectors.size === 1) {
    return {
      sectorId: [...passParentSectors][0],
      weight: depth <= 2 ? (depth === 2 ? 0.74 : 1) : 0.42,
    };
  }
  return {
    sectorId: packageSectorId,
    weight: depth <= 2 ? 0.2 : 0.12,
  };
}

function finalizeSectorOrder(
  context: GraphSectorContext,
  passSectorIdsInDeclaredOrder: string[],
): void {
  const usedSectorIds = new Set<string>(context.sectorByFileId.values());
  let order = 0;
  for (const passSectorId of passSectorIdsInDeclaredOrder) {
    if (!usedSectorIds.has(passSectorId)) continue;
    context.sectorOrderById.set(passSectorId, order);
    order += 1;
  }

  if (usedSectorIds.has(context.sharedSectorId)) {
    context.sectorOrderById.set(context.sharedSectorId, order);
    order += 1;
  }

  const packageSectorIds = [...usedSectorIds]
    .filter((sectorId) => !isPassSectorId(sectorId) && sectorId !== context.sharedSectorId)
    .sort((a, b) => a.localeCompare(b));
  for (const sectorId of packageSectorIds) {
    context.sectorOrderById.set(sectorId, order);
    order += 1;
  }
}

// Topology-first sector assignment before radial scaffold build.
function resolveSectorContext(state: GraphRuntimeState, traversal: GraphTraversalResult): GraphSectorContext {
  const context = createEmptySectorContext();
  if (traversal.nodes.length === 0) {
    return context;
  }

  const rootId = state.selectedRootId;
  const rootMeta = state.model.filesById.get(rootId);
  const rootIsShader = rootMeta?.type === "shader";
  const depthByFileId = buildTraversalDepthByFileId(traversal);
  const parentSetByChild = buildTraversalParentSets(traversal, depthByFileId);
  const packageSectorByFileId = buildPackageDirSectorMap(state, traversal);

  if (!rootIsShader) {
    // Non-shader roots stay on package+dir sectors only.
    applyPackageDirSectorPolicy(traversal, packageSectorByFileId, context);
    return context;
  }

  const rootIncludes = (state.manifest.includeGraph || []).filter((edge) => {
    return resolveIncludeSourceFileId(edge) === rootId;
  });
  const rootIncludeEdgesByTarget = buildRootIncludeEdgeIndexByTarget(rootIncludes);
  const passRanges = resolvePassRangesForRoot(state.manifest, rootId, rootIncludes);
  const passSectorIdsInDeclaredOrder = passRanges.map((range) => toPassSectorId(range.name));

  const orderedNodes = traversal.nodes.slice().sort((a, b) => {
    if (a.depth !== b.depth) return a.depth - b.depth;
    return a.fileId.localeCompare(b.fileId);
  });

  for (const node of orderedNodes) {
    const packageSectorId = packageSectorByFileId.get(node.fileId) || "pkg:(unknown)::dir:(root)";
    if (node.depth === 0) {
      context.sectorByFileId.set(node.fileId, packageSectorId);
      context.sectorWeightByFileId.set(node.fileId, 0);
      continue;
    }

    const resolved =
      node.depth === 1
        ? resolveDepthOneShaderSector(
            node.fileId,
            packageSectorId,
            rootIncludeEdgesByTarget,
            passRanges,
            context.sharedSectorId,
          )
        : resolveDeepShaderSector(
            node.fileId,
            node.depth,
            packageSectorId,
            parentSetByChild,
            context.sectorByFileId,
            context.sharedSectorId,
          );

    context.sectorByFileId.set(node.fileId, resolved.sectorId);
    context.sectorWeightByFileId.set(node.fileId, resolved.weight);
  }

  finalizeSectorOrder(context, passSectorIdsInDeclaredOrder);
  return context;
}

function captureRenderedPositionsForTraversal(
  state: GraphRuntimeState,
  traversal: GraphTraversalResult,
): Map<string, { x: number; y: number }> {
  // Capture pre-rerender positions to interpolate root/filter transitions in 220ms.
  const fromByFileId = new Map<string, { x: number; y: number }>();
  for (const node of traversal.nodes) {
    const rendered = getRenderedPosition(state, node.fileId);
    if (!rendered) continue;
    fromByFileId.set(node.fileId, { x: rendered.x, y: rendered.y });
  }
  return fromByFileId;
}

function updateLayoutTransitionProgress(state: GraphRuntimeState, now = performance.now()): number {
  const transition = state.layoutTransition;
  if (!transition) return 1;
  const progress = clamp((now - transition.startedAt) / Math.max(1, transition.durationMs), 0, 1);
  if (progress >= 1) {
    state.layoutTransition = null;
    return 1;
  }
  return progress;
}

function resolveRadialLayoutOptions(state: GraphRuntimeState): BuildRadialLayoutOptions {
  if (!state.currentSectorContext) return {};

  // Pass sector ordering/options into core radial scaffold builder.
  return {
    sectorByFileId: state.currentSectorContext.sectorByFileId,
    sectorOrderById: state.currentSectorContext.sectorOrderById,
    sharedSectorId: state.currentSectorContext.sharedSectorId,
  };
}

function enqueueReachableFile(
  state: GraphRuntimeState,
  reachable: Set<string>,
  queue: string[],
  fileId: string,
): void {
  if (!state.model.filesById.has(fileId)) return;
  if (state.transientRemovedNodeIds.has(fileId)) return;
  if (reachable.has(fileId)) return;
  reachable.add(fileId);
  queue.push(fileId);
}

function buildRootReachableFileSet(state: GraphRuntimeState): Set<string> {
  const reachable = new Set<string>();
  const rootFileId = state.selectedRootId;
  if (!rootFileId) return reachable;
  if (!state.model.filesById.has(rootFileId)) return reachable;
  if (state.transientRemovedNodeIds.has(rootFileId)) return reachable;

  const queue: string[] = [rootFileId];
  reachable.add(rootFileId);

  let head = 0;
  while (head < queue.length) {
    const currentFileId = queue[head];
    head += 1;

    const outgoingEdges = state.model.outgoing.get(currentFileId) || [];
    for (const edge of outgoingEdges) {
      // Connectivity pruning is undirected: include outgoing neighbors.
      enqueueReachableFile(state, reachable, queue, edge.target);
    }

    const incomingEdges = state.model.incoming.get(currentFileId) || [];
    for (const edge of incomingEdges) {
      // Connectivity pruning is undirected: include incoming neighbors as well.
      enqueueReachableFile(state, reachable, queue, edge.source);
    }
  }

  return reachable;
}

function isNodeActionTarget(target: Element | null): boolean {
  return Boolean(
    target?.closest("a") ||
      target?.closest(".shader-refgraph-node-root-button") ||
      target?.closest(".shader-refgraph-node-remove-button"),
  );
}

export function shouldClearPinnedHoverFromPointer(event: PointerEvent): boolean {
  return event.pointerType === "mouse" && event.button === 2;
}

// Keep a specific node visually on top by appending it as the last child.
function promoteNodeToFront(state: GraphRuntimeState, fileId: string | null): void {
  if (!fileId) return;
  const nodeEl = state.nodeElements.get(fileId);
  if (!nodeEl) return;
  state.layout.nodesLayerEl.appendChild(nodeEl);
}

export function clearPinnedHover(state: GraphRuntimeState): void {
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

export function markInteracting(state: GraphRuntimeState): void {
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

export function boostInteractiveFrameRate(state: GraphRuntimeState): void {
  state.lastInteractionAt = performance.now();
  state.simulationLastEnergy = SIMULATION_LOW_MOTION_ENERGY * 2;
  markInteracting(state);
}

// Build one force-step context from current traversal/layout/runtime knobs.
function buildForceStepContext(state: GraphRuntimeState): ForceStepContext | null {
  if (!state.currentTraversal || !state.currentLayout) return null;
  const transitionProgress = updateLayoutTransitionProgress(state);
  const transitionFromByFileId =
    transitionProgress < 1 ? state.layoutTransition?.fromByFileId || null : null;
  // Activate force-lock only after drag threshold crossing to avoid pre-drag snapback.
  const activeDraggedFileId = state.nodeDragState?.moved ? state.nodeDragState.fileId : null;
  return {
    traversalNodes: state.currentTraversal.nodes,
    traversalEdges: state.currentTraversal.edges,
    layout: state.currentLayout,
    offsets: state.nodeOffsets,
    tuning: state.forceTuning,
    rootFileId: state.selectedRootId,
    draggedFileId: activeDraggedFileId,
    sectorByFileId: state.currentSectorContext?.sectorByFileId,
    sectorWeightByFileId: state.currentSectorContext?.sectorWeightByFileId,
    sharedSectorId: state.currentSectorContext?.sharedSectorId || SHARED_SECTOR_ID,
    transitionFromByFileId,
    transitionProgress,
    // Re-center severe outliers when topology changes (root/depth/filter).
    resetLargeOutliers: true,
  };
}

function stopSimulationLoop(state: GraphRuntimeState): void {
  if (state.simulationRaf !== null) {
    window.cancelAnimationFrame(state.simulationRaf);
    state.simulationRaf = null;
  }
}

export function freezeSimulationMotion(state: GraphRuntimeState): void {
  stopSimulationLoop(state);
  state.layoutTransition = null;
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

  const transitionInProgress = state.layoutTransition !== null;
  const keepRunning =
    transitionInProgress ||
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

export function reheatSimulation(state: GraphRuntimeState, alpha = 0.6): void {
  setForceHeat(state.simulation, alpha);
  ensureSimulationLoop(state);
}

export function syncSimulatedPositionsToTargets(state: GraphRuntimeState, fileIds: Iterable<string>): void {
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

export function applyViewportTransform(state: GraphRuntimeState): void {
  const { x, y, scale } = state.viewport;
  state.layout.panZoomEl.setAttribute("transform", `translate(${x} ${y}) scale(${scale})`);
  state.layout.zoomResetButton.textContent = `${Math.round(scale * 100)}%`;
  state.layout.zoomOutButton.disabled = scale <= MIN_VIEW_SCALE;
  state.layout.zoomInButton.disabled = scale >= MAX_VIEW_SCALE;
  state.root.classList.toggle("is-zoomed-out", scale < FAR_VIEW_SCALE);
}

/** Zoom by `factor` keeping the canvas point (`canvasX`, `canvasY`) still; the canvas center by default. */
export function zoomViewportBy(state: GraphRuntimeState, factor: number, canvasX?: number, canvasY?: number): void {
  const rect = state.layout.canvasWrapEl.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  setViewportScale(state, state.viewport.scale * factor, canvasX ?? rect.width / 2, canvasY ?? rect.height / 2);
}

function setViewportScale(state: GraphRuntimeState, scale: number, canvasX: number, canvasY: number): void {
  const nextScale = clamp(scale, MIN_VIEW_SCALE, MAX_VIEW_SCALE);
  if (nextScale === state.viewport.scale) return;
  const worldX = (canvasX - state.viewport.x) / state.viewport.scale;
  const worldY = (canvasY - state.viewport.y) / state.viewport.scale;
  state.viewport.scale = nextScale;
  state.viewport.x = canvasX - worldX * nextScale;
  state.viewport.y = canvasY - worldY * nextScale;
  applyViewportTransform(state);
}

/** 100% around the canvas center. */
export function resetViewportZoom(state: GraphRuntimeState): void {
  const rect = state.layout.canvasWrapEl.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  setViewportScale(state, 1, rect.width / 2, rect.height / 2);
}

// Where nodes are drawn now, or where the layout is taking them: a new graph animates
// from the old positions, so its first view aims at the targets.
type ViewTargets = "rendered" | "layout";

function viewPosition(state: GraphRuntimeState, fileId: string, targets: ViewTargets): PositionedNode | null {
  return targets === "layout" ? getNodeTargetPosition(state, fileId) : getRenderedPosition(state, fileId);
}

/** The root in the middle of the canvas, at least readable. */
export function centerViewportOnRoot(state: GraphRuntimeState, targets: ViewTargets = "rendered"): void {
  const pos = viewPosition(state, state.selectedRootId, targets);
  const rect = state.layout.canvasWrapEl.getBoundingClientRect();
  if (!pos || rect.width <= 0 || rect.height <= 0) return;
  const scale = clamp(Math.max(state.viewport.scale, READABLE_VIEW_SCALE), MIN_VIEW_SCALE, MAX_VIEW_SCALE);
  state.viewport.scale = scale;
  state.viewport.x = Math.round(rect.width / 2 - pos.x * scale);
  state.viewport.y = Math.round(rect.height / 2 - pos.y * scale);
  applyViewportTransform(state);
}

// A new graph: everything when it fits at a readable scale, else the root.
function showNewGraph(state: GraphRuntimeState): void {
  fitViewportToBounds(state, "layout");
  if (state.viewport.scale < READABLE_VIEW_SCALE) centerViewportOnRoot(state, "layout");
}

export function toWorldPointFromClient(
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

function computeVisibleBounds(state: GraphRuntimeState, targets: ViewTargets): {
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
    const pos = viewPosition(state, fileId, targets);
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

export function fitViewportToBounds(state: GraphRuntimeState, targets: ViewTargets = "rendered"): void {
  const bounds = computeVisibleBounds(state, targets);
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

// Keep arrow marker layer behind nodes by default, and move it above nodes only in focused state.
function syncArrowLayerOrder(state: GraphRuntimeState, showAboveNodes: boolean): void {
  const { panZoomEl, nodesLayerEl, arrowsLayerEl } = state.layout;
  if (showAboveNodes) {
    if (panZoomEl.lastElementChild !== arrowsLayerEl) {
      panZoomEl.appendChild(arrowsLayerEl);
    }
    return;
  }
  if (arrowsLayerEl.nextElementSibling !== nodesLayerEl) {
    panZoomEl.insertBefore(arrowsLayerEl, nodesLayerEl);
  }
}

// Apply relation-focused classes from pinned/hovered node to nodes and edges.
function applyHoverState(state: GraphRuntimeState): void {
  const focusedFileId = state.pinnedHoverFileId ?? state.hoveredFileId;
  if (!focusedFileId) {
    state.root.classList.remove("has-focus");
    syncArrowLayerOrder(state, false);
    for (const nodeEl of state.nodeElements.values()) {
      nodeEl.classList.remove("is-hover-root", "is-hover-incoming", "is-hover-outgoing", "is-dimmed");
    }
    for (const binding of state.renderedEdges) {
      binding.pathEl.classList.remove("is-hover-incoming", "is-hover-outgoing", "is-dimmed");
      binding.arrowEl.classList.remove("is-hover-incoming", "is-hover-outgoing", "is-dimmed");
      if (binding.labelEl) {
        binding.labelEl.classList.remove("is-dimmed");
      }
    }
    return;
  }
  state.root.classList.add("has-focus");
  syncArrowLayerOrder(state, true);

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
    binding.arrowEl.classList.toggle("is-hover-incoming", isIncoming);
    binding.arrowEl.classList.toggle("is-hover-outgoing", isOutgoing);
    binding.arrowEl.classList.toggle("is-dimmed", !isActive);
    if (binding.labelEl) {
      binding.labelEl.classList.toggle("is-dimmed", !isActive);
    }
  }
}

export function setHoveredNode(state: GraphRuntimeState, fileId: string | null): void {
  if (state.hoveredFileId === fileId) return;
  state.hoveredFileId = fileId;
  applyHoverState(state);
}

export function refreshGraphGeometry(state: GraphRuntimeState): void {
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
      binding.arrowEl.setAttribute("d", "");
      if (binding.labelEl) {
        binding.labelEl.setAttribute("x", "-9999");
        binding.labelEl.setAttribute("y", "-9999");
      }
      continue;
    }

    // Reverse path endpoints so arrow direction and attachment endpoint both flip.
    const geometry = edgePath(targetPos, sourcePos, binding.edge.isCycle);
    binding.pathEl.setAttribute("d", geometry.path);
    binding.arrowEl.setAttribute("d", geometry.path);
    if (binding.labelEl) {
      binding.labelEl.setAttribute("x", geometry.labelX.toFixed(2));
      binding.labelEl.setAttribute("y", geometry.labelY.toFixed(2));
    }
  }

  syncStatusText(state);
}

export function buildDragInfluenceFor(state: GraphRuntimeState, fileId: string): Map<string, number> {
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

export function buildDragBaseOffsets(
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

export function startNodeDrag(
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
export function updateNodeDrag(state: GraphRuntimeState, event: PointerEvent): boolean {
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

export function stopNodeDrag(state: GraphRuntimeState, event: PointerEvent): boolean {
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
    // A pointer up below the drag threshold is the node's click (the canvas holds the
    // pointer capture, so the browser fires no click or dblclick on the node itself):
    // the first pins its neighbourhood, a second soon after makes it the root.
    const now = performance.now();
    const previous = state.lastNodePress;
    if (
      previous &&
      previous.fileId === drag.fileId &&
      now - previous.timestamp < NODE_DOUBLE_PRESS_MS &&
      drag.fileId !== state.selectedRootId
    ) {
      state.lastNodePress = null;
      selectRootFromInteraction(state, drag.fileId, { resetViewport: true, freezeMotion: true, syncUrl: true });
    } else {
      state.lastNodePress = { fileId: drag.fileId, timestamp: now };
      pinHoverToNode(state, drag.fileId);
    }
  }
  event.preventDefault();
  return true;
}

export function startPan(state: GraphRuntimeState, event: PointerEvent): boolean {
  if (state.nodeDragState || state.panState) {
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

export function updatePan(state: GraphRuntimeState, event: PointerEvent): boolean {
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

export function stopPan(state: GraphRuntimeState, event: PointerEvent): boolean {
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

export function cancelActivePointerInteractions(state: GraphRuntimeState): void {
  const canvasWrap = state.layout.canvasWrapEl;

  const drag = state.nodeDragState;
  if (drag) {
    if (canvasWrap.hasPointerCapture(drag.pointerId)) {
      canvasWrap.releasePointerCapture(drag.pointerId);
    }
    drag.nodeEl.classList.remove("is-dragging");
    state.nodeDragState = null;
  }

  const pan = state.panState;
  if (pan) {
    if (canvasWrap.hasPointerCapture(pan.pointerId)) {
      canvasWrap.releasePointerCapture(pan.pointerId);
    }
    state.panState = null;
  }

  setInteractionModeClass(state);
}

export function performSecondaryPointerAction(state: GraphRuntimeState): void {
  clearPinnedHover(state);
  setHoveredNode(state, null);
  freezeSimulationMotion(state);
  markInteracting(state);
}

function distanceBetweenTouchPointers(a: TouchPointerState, b: TouchPointerState): number {
  return Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
}

export function createTouchPinchState(
  state: GraphRuntimeState,
  pointerAId: number,
  pointerBId: number,
  activeTouches: Map<number, TouchPointerState>,
): TouchPinchState | null {
  const pointerA = activeTouches.get(pointerAId);
  const pointerB = activeTouches.get(pointerBId);
  if (!pointerA || !pointerB) {
    return null;
  }

  const rect = state.layout.canvasWrapEl.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    return null;
  }

  const startDistance = Math.max(
    TOUCH_PINCH_MIN_DISTANCE_PX,
    distanceBetweenTouchPointers(pointerA, pointerB),
  );
  if (!Number.isFinite(startDistance) || startDistance <= 0) {
    return null;
  }

  const centerCanvasX = (pointerA.clientX + pointerB.clientX) * 0.5 - rect.left;
  const centerCanvasY = (pointerA.clientY + pointerB.clientY) * 0.5 - rect.top;
  return {
    pointerAId,
    pointerBId,
    startDistance,
    startScale: state.viewport.scale,
    anchorWorldX: (centerCanvasX - state.viewport.x) / state.viewport.scale,
    anchorWorldY: (centerCanvasY - state.viewport.y) / state.viewport.scale,
  };
}

export function applyTouchPinch(
  state: GraphRuntimeState,
  pinch: TouchPinchState,
  activeTouches: Map<number, TouchPointerState>,
): boolean {
  const pointerA = activeTouches.get(pinch.pointerAId);
  const pointerB = activeTouches.get(pinch.pointerBId);
  if (!pointerA || !pointerB) {
    return false;
  }

  const rect = state.layout.canvasWrapEl.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    return false;
  }

  const distance = distanceBetweenTouchPointers(pointerA, pointerB);
  if (!Number.isFinite(distance) || distance <= 0) {
    return false;
  }

  const centerCanvasX = (pointerA.clientX + pointerB.clientX) * 0.5 - rect.left;
  const centerCanvasY = (pointerA.clientY + pointerB.clientY) * 0.5 - rect.top;
  const nextScale = clamp(
    pinch.startScale * (distance / pinch.startDistance),
    MIN_VIEW_SCALE,
    MAX_VIEW_SCALE,
  );
  const nextX = centerCanvasX - pinch.anchorWorldX * nextScale;
  const nextY = centerCanvasY - pinch.anchorWorldY * nextScale;

  const changed =
    Math.abs(nextScale - state.viewport.scale) > 0.0001 ||
    Math.abs(nextX - state.viewport.x) > 0.01 ||
    Math.abs(nextY - state.viewport.y) > 0.01;
  if (!changed) {
    return false;
  }

  state.viewport.scale = nextScale;
  state.viewport.x = nextX;
  state.viewport.y = nextY;
  applyViewportTransform(state);
  markInteracting(state);
  return true;
}

// Full graph render pipeline for root/direction/depth changes.
export function renderGraph(state: GraphRuntimeState, options: { resetViewport: boolean }): void {
  stopSimulationLoop(state);
  const rootType: GraphFileType = state.model.filesById.get(state.selectedRootId)?.type || "hlsl";
  const rootReachableFileIds = buildRootReachableFileSet(state);
  // Keep traversal confined to the alive connected component from the current root.
  const baseTraverseOptions = {
    maxDepth: state.maxDepth,
    traversalMode: state.traversalMode,
    previousPrimaryByChild: state.previousPrimaryByChild,
    excludedFileIds: state.transientRemovedNodeIds,
    allowedFileIds: rootReachableFileIds,
    representativeHints: {
      rootType,
    },
  };

  const provisionalTraversal = traverseGraph(
    state.model,
    state.selectedRootId,
    state.direction,
    baseTraverseOptions,
  );
  // Pass A traversal seeds sector context, pass B applies pass/sector-aware representative scoring.
  const provisionalSectorContext = resolveSectorContext(state, provisionalTraversal);
  const nextTraversal = traverseGraph(state.model, state.selectedRootId, state.direction, {
    ...baseTraverseOptions,
    representativeHints: {
      rootType,
      sectorByFileId: provisionalSectorContext.sectorByFileId,
      sharedSectorId: provisionalSectorContext.sharedSectorId,
    },
  });

  const transitionFromByFileId = captureRenderedPositionsForTraversal(state, nextTraversal);

  state.currentTraversal = nextTraversal;
  state.previousPrimaryByChild = buildPrimaryParentByChild(nextTraversal);
  // Sector context is resolved once per traversal and reused by layout+force.
  state.currentSectorContext = resolveSectorContext(state, nextTraversal);
  state.currentLayout = buildRadialLayout(
    nextTraversal.nodes,
    nextTraversal.edges,
    resolveRadialLayoutOptions(state),
  );
  state.rootScores = computeRootRelevanceScores(nextTraversal, state.selectedRootId, 2);
  state.layoutTransition =
    transitionFromByFileId.size > 0
      ? {
          startedAt: performance.now(),
          durationMs: LAYOUT_TRANSITION_DURATION_MS,
          fromByFileId: transitionFromByFileId,
        }
      : null;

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
  renderTraversalScene(state);
  applyCycleReferenceVisibility(state);

  const simCtx = buildForceStepContext(state);
  const previousSimulation = options.resetViewport ? null : state.simulation;
  state.simulation = simCtx ? createForceSimulation(simCtx, previousSimulation) : null;
  setForceHeat(state.simulation, 0.56);

  refreshGraphGeometry(state);
  applyHoverState(state);

  if (options.resetViewport) {
    showNewGraph(state);
  } else {
    applyViewportTransform(state);
  }

  syncStatusText(state);
  ensureSimulationLoop(state);
}
// Register pan/zoom and pointer arbitration for canvas interactions.

