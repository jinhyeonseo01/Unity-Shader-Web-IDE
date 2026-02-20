import {
  clamp,
  NODE_HEIGHT,
  NODE_WIDTH,
  type GraphLayout,
  type RadialLayoutVersion,
  type TraversedEdge,
  type TraversedNode,
} from "./reference-graph-core";

export type OffsetLike = {
  x: number;
  y: number;
};

export type ForceTuning = {
  center: number;
  repulsion: number;
  link: number;
  radial: number;
  linkDistance: number;
};

export type ForceNodeState = {
  fileId: string;
  depth: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
};

export type ForceSimulation = {
  nodes: Map<string, ForceNodeState>;
  alpha: number;
  stepCount: number;
  repulsionRampElapsedSeconds: number;
  rootFileId: string;
  traversalNodeCount: number;
  traversalEdgeCount: number;
};

export type ForceStepContext = {
  traversalNodes: TraversedNode[];
  traversalEdges: TraversedEdge[];
  layout: GraphLayout;
  offsets: Map<string, OffsetLike>;
  tuning: ForceTuning;
  rootFileId: string;
  draggedFileId: string | null;
  // V2 hint: additional sector/transition knobs are optional to preserve v1 compatibility.
  layoutVersion?: RadialLayoutVersion;
  sectorByFileId?: Map<string, string>;
  sectorWeightByFileId?: Map<string, number>;
  sharedSectorId?: string;
  transitionFromByFileId?: Map<string, { x: number; y: number }> | null;
  transitionProgress?: number;
  resetLargeOutliers?: boolean;
};

// Shared force-system constants for pair interaction, root keep-out, and collision thresholds.
const ZERO_OFFSET: OffsetLike = { x: 0, y: 0 };
const MAX_REPULSION_DIST_SQ = 980 * 980;
const MIN_REPULSION_DIST_SQ = 24 * 24;
const ROOT_KEEP_OUT_RADIUS = 420;
const ROOT_KEEP_OUT_RADIUS_SQ = ROOT_KEEP_OUT_RADIUS * ROOT_KEEP_OUT_RADIUS;
const ROOT_KEEP_OUT_OUTER_RADIUS = 640;
const ROOT_KEEP_OUT_OUTER_RADIUS_SQ = ROOT_KEEP_OUT_OUTER_RADIUS * ROOT_KEEP_OUT_OUTER_RADIUS;
const COLLISION_MIN_CENTER_X = NODE_WIDTH * 1.12;
const COLLISION_MIN_CENTER_Y = NODE_HEIGHT * 1.08;
const COLLISION_POSITION_CORRECTION_RATIO = 0.5;
const COLLISION_POSITION_CORRECTION_MAX = 16;
const COLLISION_RESIDUAL_STRENGTH = 0.72;
const COLLISION_RESIDUAL_PASSES = 2;
const REPULSION_RAMP_DURATION_SECONDS = 2;
const LEAF_RADIAL_TETHER_BOOST = 1.72;
const LEAF_MAX_TARGET_OFFSET_BASE = 112;
const LEAF_MAX_TARGET_OFFSET_PER_DEPTH = 4;
const LEAF_OUTLIER_VELOCITY_DAMP = 0.66;
const LEAF_EXTRA_DAMPING = 0.8;
const LEAF_PARENT_MAX_DISTANCE_MULTIPLIER = 1.28;
const LEAF_PARENT_MAX_DISTANCE_PAD = 28;
const LEAF_SOFT_LIMIT_BASE_RESPONSE = 0.22;
const LEAF_SOFT_LIMIT_OVERFLOW_RESPONSE = 0.32;
const SOFT_LIMIT_MAX_CORRECTION = 34;
const SPRING_DISTANCE_MIN = 112;
const SPRING_DISTANCE_MAX_BASE = 360;
const SPRING_DISTANCE_MAX_DEPTH_SCALE = 18;
const SPRING_DISTANCE_MAX_CAP = 480;
const ORIENTATION_ANCHOR_BASE = 0.0028;
const ORIENTATION_ANCHOR_RADIAL_SCALE = 0.0105;
const ORIENTATION_ANCHOR_TANGENTIAL_DAMP = 0.18;
const MAX_STEP_MOVE_PER_TICK = 18;
const TARGET_SOFT_LIMIT_BASE = 220;
const TARGET_SOFT_LIMIT_PER_DEPTH = 10;
const TARGET_SOFT_LIMIT_MAX = 340;
const TARGET_SOFT_LIMIT_RESPONSE = 0.38;
const TARGET_SOFT_LIMIT_VELOCITY_DAMP = 0.66;
const PARENT_SOFT_LIMIT_BASE_MULTIPLIER = 1.24;
const PARENT_SOFT_LIMIT_DEPTH_MULTIPLIER = 0.02;
const PARENT_SOFT_LIMIT_ABS_PADDING = 26;
const PARENT_SOFT_LIMIT_RESPONSE = 0.46;
const PARENT_SOFT_LIMIT_VELOCITY_DAMP = 0.68;
const LARGE_OUTLIER_RESET_DISTANCE = 460;
// V2 hint: switch to spatial neighbor interaction on large traversals to avoid sampled-pair instability.
const SPATIAL_INTERACTION_THRESHOLD = 240;
const SPATIAL_CELL_SIZE = 220;
const SPATIAL_REPULSION_CELL_RADIUS = 5;

// Convert static layout + runtime offset into current force target position.
function resolveTargetPosition(
  layout: GraphLayout,
  offsets: Map<string, OffsetLike>,
  fileId: string,
  transitionFromByFileId: Map<string, { x: number; y: number }> | null = null,
  transitionProgress = 1,
): { x: number; y: number; depth: number } | null {
  const base = layout.positions.get(fileId);
  if (!base) return null;
  const offset = offsets.get(fileId) || ZERO_OFFSET;
  const clampedProgress = clamp(transitionProgress, 0, 1);
  const toX = base.x + offset.x;
  const toY = base.y + offset.y;
  const from = transitionFromByFileId?.get(fileId);
  if (from && clampedProgress < 1) {
    return {
      x: from.x + (toX - from.x) * clampedProgress,
      y: from.y + (toY - from.y) * clampedProgress,
      depth: base.depth,
    };
  }
  return {
    x: toX,
    y: toY,
    depth: base.depth,
  };
}

// Depth-aware spring-distance cap to avoid long-range outliers on deep/leaf nodes.
function resolveSpringDistanceUpper(depthA: number, depthB: number): number {
  const depth = Math.max(0, Math.max(depthA, depthB));
  return clamp(
    SPRING_DISTANCE_MAX_BASE + depth * SPRING_DISTANCE_MAX_DEPTH_SCALE,
    SPRING_DISTANCE_MIN,
    SPRING_DISTANCE_MAX_CAP,
  );
}

function resolveDesiredSpringDistance(
  baseDistance: number,
  linkDistance: number,
  depthA: number,
  depthB: number,
): number {
  const upper = resolveSpringDistanceUpper(depthA, depthB);
  return clamp(baseDistance * linkDistance, SPRING_DISTANCE_MIN, upper);
}

// Softly constrain distance to avoid hard snap/pop when crossing a limit.
function applySoftDistanceLimit(
  node: ForceNodeState,
  anchorX: number,
  anchorY: number,
  maxDistance: number,
  baseResponse: number,
  velocityDamp: number,
): void {
  if (!Number.isFinite(maxDistance) || maxDistance <= 0) return;

  const dx = node.x - anchorX;
  const dy = node.y - anchorY;
  const dist = Math.hypot(dx, dy);
  if (dist <= maxDistance) return;

  const overflowNorm = clamp((dist - maxDistance) / Math.max(1, maxDistance), 0, 1);
  const limitedRatio = maxDistance / Math.max(1, dist);
  const limitedX = anchorX + dx * limitedRatio;
  const limitedY = anchorY + dy * limitedRatio;
  const response = clamp(
    baseResponse + overflowNorm * LEAF_SOFT_LIMIT_OVERFLOW_RESPONSE,
    baseResponse,
    0.92,
  );

  const correctionX = (limitedX - node.x) * response;
  const correctionY = (limitedY - node.y) * response;
  const correctionLength = Math.hypot(correctionX, correctionY);
  const correctionScale =
    correctionLength > SOFT_LIMIT_MAX_CORRECTION
      ? SOFT_LIMIT_MAX_CORRECTION / Math.max(1e-6, correctionLength)
      : 1;

  node.x += correctionX * correctionScale;
  node.y += correctionY * correctionScale;

  const damp = 1 - overflowNorm * (1 - velocityDamp);
  node.vx *= damp;
  node.vy *= damp;
}

// Pairwise inverse-square repulsion with depth/root-aware scaling.
function applyRepulsionPair(
  a: ForceNodeState,
  b: ForceNodeState,
  strength: number,
  stepDt: number,
  draggedFileId: string | null,
  maxDepth: number,
  rootFileId: string,
  sectorByFileId: Map<string, string> | undefined,
  sectorWeightByFileId: Map<string, number> | undefined,
  sharedSectorId: string,
  directNeighborsById: Map<string, Set<string>>,
): void {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distSq = clamp(dx * dx + dy * dy, MIN_REPULSION_DIST_SQ, MAX_REPULSION_DIST_SQ);
  if (distSq >= MAX_REPULSION_DIST_SQ) return;

  const depthSpan = Math.max(1, maxDepth);
  const shallowA = 1 - clamp(a.depth / depthSpan, 0, 1);
  const shallowB = 1 - clamp(b.depth / depthSpan, 0, 1);
  const involvesRoot = a.fileId === rootFileId || b.fileId === rootFileId;
  const sectorA = String(sectorByFileId?.get(a.fileId) || "");
  const sectorB = String(sectorByFileId?.get(b.fileId) || "");
  const sameSector = sectorA !== "" && sectorA === sectorB;
  const sectorAWeight = clamp(sectorWeightByFileId?.get(a.fileId) ?? 0, 0, 1);
  const sectorBWeight = clamp(sectorWeightByFileId?.get(b.fileId) ?? 0, 0, 1);
  const sectorMixWeight = Math.max(sectorAWeight, sectorBWeight);
  const hasShared =
    (sectorA !== "" && sectorA === sharedSectorId) || (sectorB !== "" && sectorB === sharedSectorId);
  const sectorRepulsionScale = hasShared
    ? 1
    : sameSector
      ? 1 - sectorMixWeight * 0.28
      : 1 + sectorMixWeight * 0.24;
  const directNeighbors = directNeighborsById.get(a.fileId);
  // V2 hint: unrelated pairs get extra separation to reduce non-linked card overlap.
  const areDirectNeighbors = Boolean(directNeighbors && directNeighbors.has(b.fileId));
  const relationRepulsionScale = areDirectNeighbors ? 0.92 : 1.24;
  // Shallow nodes repel more strongly than deep nodes.
  const pairBoost =
    (0.82 + (shallowA + shallowB) * 0.24) *
    (involvesRoot ? 1.38 : 1) *
    sectorRepulsionScale *
    relationRepulsionScale;
  const responseScaleA = 0.78 + shallowA * 0.62;
  const responseScaleB = 0.78 + shallowB * 0.62;

  const dist = Math.sqrt(distSq) || 1;
  const force = (strength / distSq) * stepDt * pairBoost;
  const fx = (dx / dist) * force;
  const fy = (dy / dist) * force;

  if (a.fileId !== draggedFileId) {
    a.vx -= fx * responseScaleA;
    a.vy -= fy * responseScaleA;
  }
  if (b.fileId !== draggedFileId) {
    b.vx += fx * responseScaleB;
    b.vy += fy * responseScaleB;
  }
}

// Axis-separated overlap resolution to keep node cards from visually intersecting.
function applyCollisionPair(
  a: ForceNodeState,
  b: ForceNodeState,
  strength: number,
  stepDt: number,
  draggedFileId: string | null,
  rootFileId: string,
): void {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);

  const overlapX = COLLISION_MIN_CENTER_X - absDx;
  const overlapY = COLLISION_MIN_CENTER_Y - absDy;
  if (overlapX <= 0 || overlapY <= 0) return;

  const axisIsX = overlapX <= overlapY;
  const axisOverlap = axisIsX ? overlapX : overlapY;
  if (axisOverlap <= 0) return;

  const axisLimit = axisIsX ? COLLISION_MIN_CENTER_X : COLLISION_MIN_CENTER_Y;
  const overlapRatio = clamp(axisOverlap / Math.max(1, axisLimit), 0, 1);
  const correctionMagnitude = Math.min(
    COLLISION_POSITION_CORRECTION_MAX,
    axisOverlap * COLLISION_POSITION_CORRECTION_RATIO * (0.7 + overlapRatio * 0.6),
  );
  // Stronger push only when nodes are very close (deep overlap).
  const severityBoost = 1 + overlapRatio * 1.25 + overlapRatio * overlapRatio * 1.5;
  const impulse = Math.min(14, axisOverlap * strength * stepDt * severityBoost);

  const dirX = dx >= 0 ? 1 : -1;
  const dirY = dy >= 0 ? 1 : -1;
  const correctionX = axisIsX ? dirX * correctionMagnitude : 0;
  const correctionY = axisIsX ? 0 : dirY * correctionMagnitude;
  const pushX = axisIsX ? dirX * impulse : 0;
  const pushY = axisIsX ? 0 : dirY * impulse;

  const aLocked = a.fileId === draggedFileId || a.fileId === rootFileId;
  const bLocked = b.fileId === draggedFileId || b.fileId === rootFileId;

  // V2 hint: apply direct position correction so overlaps are resolved even when velocity is nearly settled.
  if (correctionMagnitude > 0) {
    if (!aLocked && !bLocked) {
      a.x -= correctionX * 0.5;
      a.y -= correctionY * 0.5;
      b.x += correctionX * 0.5;
      b.y += correctionY * 0.5;
    } else if (!aLocked) {
      a.x -= correctionX;
      a.y -= correctionY;
    } else if (!bLocked) {
      b.x += correctionX;
      b.y += correctionY;
    }
  }

  if (impulse <= 0) return;

  if (!aLocked && !bLocked) {
    a.vx -= pushX * 0.5;
    a.vy -= pushY * 0.5;
    b.vx += pushX * 0.5;
    b.vy += pushY * 0.5;
    return;
  }

  if (!aLocked) {
    a.vx -= pushX;
    a.vy -= pushY;
  }
  if (!bLocked) {
    b.vx += pushX;
    b.vy += pushY;
  }
}

function resolveCollisionAxisSign(delta: number, aFileId: string, bFileId: string): number {
  if (delta > 0) return 1;
  if (delta < 0) return -1;
  return aFileId.localeCompare(bFileId) <= 0 ? 1 : -1;
}

// Final overlap cleanup after integration to eliminate residual card intersections.
function resolveResidualCollisionPair(
  a: ForceNodeState,
  b: ForceNodeState,
  draggedFileId: string | null,
  rootFileId: string,
): boolean {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);

  const overlapX = COLLISION_MIN_CENTER_X - absDx;
  const overlapY = COLLISION_MIN_CENTER_Y - absDy;
  if (overlapX <= 0 || overlapY <= 0) return false;

  const axisIsX = overlapX <= overlapY;
  const axisOverlap = axisIsX ? overlapX : overlapY;
  if (axisOverlap <= 0) return false;

  const correctionMagnitude = Math.min(
    COLLISION_POSITION_CORRECTION_MAX,
    axisOverlap * COLLISION_RESIDUAL_STRENGTH + 0.7,
  );
  const signX = resolveCollisionAxisSign(dx, a.fileId, b.fileId);
  const signY = resolveCollisionAxisSign(dy, a.fileId, b.fileId);
  const correctionX = axisIsX ? signX * correctionMagnitude : 0;
  const correctionY = axisIsX ? 0 : signY * correctionMagnitude;

  const aLocked = a.fileId === draggedFileId || a.fileId === rootFileId;
  const bLocked = b.fileId === draggedFileId || b.fileId === rootFileId;
  if (aLocked && bLocked) return false;
  if (!aLocked && !bLocked) {
    a.x -= correctionX * 0.5;
    a.y -= correctionY * 0.5;
    b.x += correctionX * 0.5;
    b.y += correctionY * 0.5;
  } else if (!aLocked) {
    a.x -= correctionX;
    a.y -= correctionY;
  } else if (!bLocked) {
    b.x += correctionX;
    b.y += correctionY;
  }

  if (!aLocked) {
    if (axisIsX) {
      a.vx *= 0.84;
    } else {
      a.vy *= 0.84;
    }
  }
  if (!bLocked) {
    if (axisIsX) {
      b.vx *= 0.84;
    } else {
      b.vy *= 0.84;
    }
  }
  return true;
}

function resolveResidualOverlaps(
  states: ForceNodeState[],
  draggedFileId: string | null,
  rootFileId: string,
): void {
  if (states.length <= 1) return;
  const collisionCellSize = Math.max(COLLISION_MIN_CENTER_X, COLLISION_MIN_CENTER_Y);
  for (let pass = 0; pass < COLLISION_RESIDUAL_PASSES; pass += 1) {
    let overlapResolvedCount = 0;
    const cells = buildSpatialCells(states, collisionCellSize);
    forEachSpatialPair(states, cells, 1, (a, b) => {
      if (resolveResidualCollisionPair(a, b, draggedFileId, rootFileId)) {
        overlapResolvedCount += 1;
      }
    });
    if (overlapResolvedCount <= 0) break;
  }
}

// Keep simulation node states in sync with the current traversal set.
function syncNodeCollection(sim: ForceSimulation, ctx: ForceStepContext): void {
  const nextIds = new Set(ctx.traversalNodes.map((node) => node.fileId));
  for (const nodeId of sim.nodes.keys()) {
    if (!nextIds.has(nodeId)) {
      sim.nodes.delete(nodeId);
    }
  }

  for (const traversedNode of ctx.traversalNodes) {
    const target = resolveTargetPosition(
      ctx.layout,
      ctx.offsets,
      traversedNode.fileId,
      ctx.transitionFromByFileId || null,
      ctx.transitionProgress ?? 1,
    );
    if (!target) continue;
    const existing = sim.nodes.get(traversedNode.fileId);
    if (existing) {
      existing.depth = traversedNode.depth;
      continue;
    }
    sim.nodes.set(traversedNode.fileId, {
      fileId: traversedNode.fileId,
      depth: traversedNode.depth,
      x: target.x,
      y: target.y,
      vx: 0,
      vy: 0,
    });
  }
}

// Build or reuse simulation state, resetting repulsion ramp on topology/root changes.
export function createForceSimulation(
  ctx: ForceStepContext,
  previous: ForceSimulation | null,
): ForceSimulation {
  const nodes = new Map<string, ForceNodeState>();
  for (const traversedNode of ctx.traversalNodes) {
    const target = resolveTargetPosition(
      ctx.layout,
      ctx.offsets,
      traversedNode.fileId,
      ctx.transitionFromByFileId || null,
      ctx.transitionProgress ?? 1,
    );
    if (!target) continue;

    const prev = previous?.nodes.get(traversedNode.fileId);
    nodes.set(traversedNode.fileId, {
      fileId: traversedNode.fileId,
      depth: traversedNode.depth,
      x: prev?.x ?? target.x,
      y: prev?.y ?? target.y,
      vx: prev?.vx ?? 0,
      vy: prev?.vy ?? 0,
    });
  }

  const shouldResetRepulsionRamp =
    !previous ||
    previous.rootFileId !== ctx.rootFileId ||
    previous.traversalNodeCount !== ctx.traversalNodes.length ||
    previous.traversalEdgeCount !== ctx.traversalEdges.length;
  const shouldResetLargeOutliers = Boolean(ctx.resetLargeOutliers ?? shouldResetRepulsionRamp);

  if (previous && shouldResetLargeOutliers) {
    for (const node of nodes.values()) {
      const finalTarget = resolveTargetPosition(ctx.layout, ctx.offsets, node.fileId, null, 1);
      if (!finalTarget) continue;
      const dx = node.x - finalTarget.x;
      const dy = node.y - finalTarget.y;
      if (Math.hypot(dx, dy) <= LARGE_OUTLIER_RESET_DISTANCE) continue;
      node.x = finalTarget.x;
      node.y = finalTarget.y;
      node.vx *= 0.18;
      node.vy *= 0.18;
    }
  }

  return {
    nodes,
    alpha: Math.max(0.16, previous?.alpha ?? 0.64),
    stepCount: previous?.stepCount ?? 0,
    repulsionRampElapsedSeconds: shouldResetRepulsionRamp
      ? 0
      : clamp(previous.repulsionRampElapsedSeconds, 0, REPULSION_RAMP_DURATION_SECONDS),
    rootFileId: ctx.rootFileId,
    traversalNodeCount: ctx.traversalNodes.length,
    traversalEdgeCount: ctx.traversalEdges.length,
  };
}

export function setForceHeat(sim: ForceSimulation | null, nextAlpha: number): void {
  if (!sim) return;
  sim.alpha = clamp(Math.max(sim.alpha, nextAlpha), 0, 1);
}

function isLeafNode(fileId: string, degree: number, rootFileId: string): boolean {
  return fileId !== rootFileId && degree <= 1;
}

// Keep per-tick displacement bounded to avoid sudden "teleport-like" jumps.
function applyVelocityLimits(node: ForceNodeState, stepDt: number, speedLimit: number): void {
  const speed = Math.hypot(node.vx, node.vy);
  if (speed > speedLimit) {
    const scale = speedLimit / speed;
    node.vx *= scale;
    node.vy *= scale;
  }

  const stepMoveLength = Math.hypot(node.vx * stepDt, node.vy * stepDt);
  if (stepMoveLength > MAX_STEP_MOVE_PER_TICK) {
    const stepScale = MAX_STEP_MOVE_PER_TICK / Math.max(1e-6, stepMoveLength);
    node.vx *= stepScale;
    node.vy *= stepScale;
  }
}

function resolveSectorWeight(fileId: string, sectorWeightByFileId: Map<string, number> | undefined): number {
  return clamp(sectorWeightByFileId?.get(fileId) ?? 0, 0, 1);
}

function buildDirectNeighborIndex(edges: TraversedEdge[]): Map<string, Set<string>> {
  const neighborMap = new Map<string, Set<string>>();
  for (const edge of edges) {
    const source = String(edge.source || "");
    const target = String(edge.target || "");
    if (!source || !target || source === target) continue;
    const out = neighborMap.get(source) || new Set<string>();
    out.add(target);
    neighborMap.set(source, out);
    const inc = neighborMap.get(target) || new Set<string>();
    inc.add(source);
    neighborMap.set(target, inc);
  }
  return neighborMap;
}

type SpatialCellEntry = {
  cx: number;
  cy: number;
  indices: number[];
};

function createSpatialCellKey(cx: number, cy: number): string {
  return `${cx},${cy}`;
}

function buildSpatialCells(states: ForceNodeState[], cellSize: number): Map<string, SpatialCellEntry> {
  const cells = new Map<string, SpatialCellEntry>();
  const safeCellSize = Math.max(1, cellSize);
  for (let i = 0; i < states.length; i += 1) {
    const state = states[i];
    const cx = Math.floor(state.x / safeCellSize);
    const cy = Math.floor(state.y / safeCellSize);
    const key = createSpatialCellKey(cx, cy);
    const existing = cells.get(key);
    if (existing) {
      existing.indices.push(i);
      continue;
    }
    cells.set(key, { cx, cy, indices: [i] });
  }
  return cells;
}

function forEachSpatialPair(
  states: ForceNodeState[],
  cells: Map<string, SpatialCellEntry>,
  neighborRadius: number,
  applyPair: (a: ForceNodeState, b: ForceNodeState) => void,
): void {
  // V2 hint: run pair interactions only across local grid neighborhoods.
  for (const cell of cells.values()) {
    const indices = cell.indices;
    for (let i = 0; i < indices.length; i += 1) {
      for (let j = i + 1; j < indices.length; j += 1) {
        applyPair(states[indices[i]], states[indices[j]]);
      }
    }

    for (let dx = -neighborRadius; dx <= neighborRadius; dx += 1) {
      for (let dy = -neighborRadius; dy <= neighborRadius; dy += 1) {
        if (dx === 0 && dy === 0) continue;
        const nx = cell.cx + dx;
        const ny = cell.cy + dy;
        if (nx < cell.cx || (nx === cell.cx && ny < cell.cy)) {
          continue;
        }

        const neighbor = cells.get(createSpatialCellKey(nx, ny));
        if (!neighbor) continue;

        for (const aIndex of cell.indices) {
          for (const bIndex of neighbor.indices) {
            applyPair(states[aIndex], states[bIndex]);
          }
        }
      }
    }
  }
}

// Pair interaction strategy: full N^2 for small sets, spatial-neighbor scan for larger traversals.
function applyPairInteractions(
  states: ForceNodeState[],
  repulsionK: number,
  collisionK: number,
  stepDt: number,
  draggedId: string | null,
  maxTraversalDepth: number,
  rootId: string,
  sectorByFileId: Map<string, string> | undefined,
  sectorWeightByFileId: Map<string, number> | undefined,
  sharedSectorId: string,
  directNeighborsById: Map<string, Set<string>>,
): void {
  const count = states.length;
  if (count <= SPATIAL_INTERACTION_THRESHOLD) {
    for (let i = 0; i < count; i += 1) {
      for (let j = i + 1; j < count; j += 1) {
        applyRepulsionPair(
          states[i],
          states[j],
          repulsionK,
          stepDt,
          draggedId,
          maxTraversalDepth,
          rootId,
          sectorByFileId,
          sectorWeightByFileId,
          sharedSectorId,
          directNeighborsById,
        );
        applyCollisionPair(states[i], states[j], collisionK, stepDt, draggedId, rootId);
      }
    }
    return;
  }

  const cells = buildSpatialCells(states, SPATIAL_CELL_SIZE);
  forEachSpatialPair(
    states,
    cells,
    SPATIAL_REPULSION_CELL_RADIUS,
    (a, b) => {
      applyRepulsionPair(
        a,
        b,
        repulsionK,
        stepDt,
        draggedId,
        maxTraversalDepth,
        rootId,
        sectorByFileId,
        sectorWeightByFileId,
        sharedSectorId,
        directNeighborsById,
      );
    },
  );

  forEachSpatialPair(states, cells, 1, (a, b) => {
    applyCollisionPair(a, b, collisionK, stepDt, draggedId, rootId);
  });
}

// One force tick: spring (solid edges), repulsion, collision, damping, and adaptive cooling.
export function stepForceSimulation(sim: ForceSimulation, ctx: ForceStepContext, dtSeconds: number): number {
  if (ctx.traversalNodes.length === 0) return 0;
  syncNodeCollection(sim, ctx);

  const stepDt = clamp(dtSeconds * 60, 0.4, 1.35);
  const repulsionRampProgress = clamp(
    sim.repulsionRampElapsedSeconds / REPULSION_RAMP_DURATION_SECONDS,
    0,
    1,
  );
  // Smooth 0->1 easing over the initial ramp window to prevent an initial violent repulsion kick.
  const repulsionRamp =
    repulsionRampProgress * repulsionRampProgress * (3 - 2 * repulsionRampProgress);
  const alpha = clamp(sim.alpha, 0, 1);
  const alphaForce = Math.pow(alpha, 1.25);
  const alphaRelax = Math.pow(alpha, 1.1);
  const rootId = ctx.rootFileId;
  const draggedId = ctx.draggedFileId;
  const useV2Layout = (ctx.layoutVersion || "v2") === "v2";
  const sectorByFileId = useV2Layout ? ctx.sectorByFileId : undefined;
  const sectorWeightByFileId = useV2Layout ? ctx.sectorWeightByFileId : undefined;
  const sharedSectorId = String(ctx.sharedSectorId || "__shared__");

  // Conservative force profile: weaker attraction, faster stabilization.
  const radialK = (0.0105 + ctx.tuning.radial * 0.052) * (0.11 + alphaForce * 0.68);
  const centerK = (0.00072 + ctx.tuning.center * 0.0105) * (0.05 + alphaForce * 0.62);
  const springK = (0.003 + ctx.tuning.link * 0.028) * (0.13 + alphaRelax * 0.62);
  const repulsionK =
    (56 + ctx.tuning.repulsion * 380) * (0.44 + alphaRelax * 0.88) * repulsionRamp;
  const collisionK = (0.042 + ctx.tuning.repulsion * 0.17) * (0.5 + alphaRelax * 0.74);
  const damping = clamp(0.89 - ctx.tuning.link * 0.014 + (1 - alpha) * 0.06, 0.88, 0.98);
  const speedLimit = 20;
  const targetById = new Map<string, { x: number; y: number; depth: number }>();
  const solidDegreeById = new Map<string, number>();
  const solidParentByChild = new Map<string, string>();
  const solidDesiredDistanceByChild = new Map<string, number>();
  const solidDesiredDirByChild = new Map<string, { x: number; y: number }>();
  const sectorCenterAccumulator = new Map<string, { x: number; y: number; weight: number }>();
  let maxTraversalDepth = 0;

  for (const traversedNode of ctx.traversalNodes) {
    const target = resolveTargetPosition(
      ctx.layout,
      ctx.offsets,
      traversedNode.fileId,
      ctx.transitionFromByFileId || null,
      ctx.transitionProgress ?? 1,
    );
    if (target) {
      targetById.set(traversedNode.fileId, target);
      // V2 hint: pre-accumulate sector centers from current targets for soft cohesion force.
      if (useV2Layout && sectorByFileId) {
        const sectorId = String(sectorByFileId.get(traversedNode.fileId) || "");
        const sectorWeight = resolveSectorWeight(traversedNode.fileId, sectorWeightByFileId);
        if (sectorId && sectorWeight > 0) {
          const accumulationWeight = 0.35 + sectorWeight * 0.65;
          const existing = sectorCenterAccumulator.get(sectorId) || { x: 0, y: 0, weight: 0 };
          existing.x += target.x * accumulationWeight;
          existing.y += target.y * accumulationWeight;
          existing.weight += accumulationWeight;
          sectorCenterAccumulator.set(sectorId, existing);
        }
      }
    }
    solidDegreeById.set(traversedNode.fileId, 0);
    if (traversedNode.depth > maxTraversalDepth) {
      maxTraversalDepth = traversedNode.depth;
    }
  }
  for (const edge of ctx.traversalEdges) {
    if (edge.isCycle || edge.isAuxiliaryPrimary) continue;
    solidDegreeById.set(edge.source, (solidDegreeById.get(edge.source) ?? 0) + 1);
    solidDegreeById.set(edge.target, (solidDegreeById.get(edge.target) ?? 0) + 1);

    const sourceTarget = targetById.get(edge.source);
    const targetTarget = targetById.get(edge.target);
    if (!sourceTarget || !targetTarget) continue;

    let parentId: string | null = null;
    let childId: string | null = null;
    let parentTarget = sourceTarget;
    let childTarget = targetTarget;
    if (targetTarget.depth === sourceTarget.depth + 1) {
      parentId = edge.source;
      childId = edge.target;
    } else if (sourceTarget.depth === targetTarget.depth + 1) {
      parentId = edge.target;
      childId = edge.source;
      parentTarget = targetTarget;
      childTarget = sourceTarget;
    }
    if (!parentId || !childId || solidParentByChild.has(childId)) continue;

    const baseDx = childTarget.x - parentTarget.x;
    const baseDy = childTarget.y - parentTarget.y;
    const baseDist = Math.hypot(baseDx, baseDy) || 1;
    const dirLen = Math.max(1e-6, Math.hypot(baseDx, baseDy));
    const dirX = baseDx / dirLen;
    const dirY = baseDy / dirLen;
    const desired = resolveDesiredSpringDistance(
      baseDist,
      ctx.tuning.linkDistance,
      parentTarget.depth,
      childTarget.depth,
    );
    solidParentByChild.set(childId, parentId);
    solidDesiredDistanceByChild.set(childId, desired);
    solidDesiredDirByChild.set(childId, { x: dirX, y: dirY });
  }

  for (const traversedNode of ctx.traversalNodes) {
    const node = sim.nodes.get(traversedNode.fileId);
    if (!node) continue;
    const target = targetById.get(traversedNode.fileId);
    if (!target) continue;

    if (node.fileId === draggedId) {
      node.x = target.x;
      node.y = target.y;
      node.vx = 0;
      node.vy = 0;
      continue;
    }

    const degree = solidDegreeById.get(node.fileId) ?? 0;
    const isLeaf = isLeafNode(node.fileId, degree, rootId);
    const sectorWeight = resolveSectorWeight(node.fileId, sectorWeightByFileId);
    const depthSectorBoost = node.depth <= 2 ? 1 : 0.62;
    const radialBoost = (isLeaf ? LEAF_RADIAL_TETHER_BOOST : 1) * (1 + sectorWeight * depthSectorBoost * 0.32);

    node.vx += (target.x - node.x) * radialK * radialBoost * stepDt;
    node.vy += (target.y - node.y) * radialK * radialBoost * stepDt;

    if (useV2Layout && sectorByFileId && sectorWeight > 0) {
      // V2 hint: depth-aware sector cohesion keeps related nodes close without collapsing layers.
      const sectorId = String(sectorByFileId.get(node.fileId) || "");
      const sectorCenter = sectorCenterAccumulator.get(sectorId);
      if (sectorCenter && sectorCenter.weight > 0) {
        const centerX = sectorCenter.x / sectorCenter.weight;
        const centerY = sectorCenter.y / sectorCenter.weight;
        const sectorCohesionK =
          (0.0018 + ctx.tuning.radial * 0.012) *
          (0.14 + alphaRelax * 0.86) *
          (node.depth <= 2 ? 1.22 : 0.66) *
          sectorWeight;
        node.vx += (centerX - node.x) * sectorCohesionK * stepDt;
        node.vy += (centerY - node.y) * sectorCohesionK * stepDt;
      }
    }

    const parentId = solidParentByChild.get(node.fileId);
    if (parentId) {
      const parentNode = sim.nodes.get(parentId);
      const desiredDistance = solidDesiredDistanceByChild.get(node.fileId);
      const desiredDir = solidDesiredDirByChild.get(node.fileId);
      if (parentNode && desiredDistance && desiredDir) {
        const depthNorm = clamp(node.depth / Math.max(1, maxTraversalDepth), 0, 1);
        const orientationK =
          (ORIENTATION_ANCHOR_BASE + ctx.tuning.radial * ORIENTATION_ANCHOR_RADIAL_SCALE) *
          (0.2 + alphaRelax * 0.9) *
          (isLeaf ? 1.18 : 1) *
          (1 - depthNorm * 0.28);
        const anchorX = parentNode.x + desiredDir.x * desiredDistance;
        const anchorY = parentNode.y + desiredDir.y * desiredDistance;
        node.vx += (anchorX - node.x) * orientationK * stepDt;
        node.vy += (anchorY - node.y) * orientationK * stepDt;

        // Damp tangential spin around parent to reduce sudden opposite-side flips.
        const relX = node.x - parentNode.x;
        const relY = node.y - parentNode.y;
        const relDist = Math.hypot(relX, relY);
        if (relDist > 1e-6) {
          const tx = -relY / relDist;
          const ty = relX / relDist;
          const tangentSpeed = node.vx * tx + node.vy * ty;
          node.vx -= tangentSpeed * tx * ORIENTATION_ANCHOR_TANGENTIAL_DAMP;
          node.vy -= tangentSpeed * ty * ORIENTATION_ANCHOR_TANGENTIAL_DAMP;
        }
      }
    }

    const rootBoost = node.fileId === rootId ? 1.3 : 1;
    node.vx += -node.x * centerK * stepDt * rootBoost;
    node.vy += -node.y * centerK * stepDt * rootBoost;
  }

  for (const edge of ctx.traversalEdges) {
    // Dashed(secondary) edges are visual references only: no spring force.
    if (edge.isCycle || edge.isAuxiliaryPrimary) continue;
    const source = sim.nodes.get(edge.source);
    const target = sim.nodes.get(edge.target);
    if (!source || !target) continue;

    const sx = targetById.get(edge.source);
    const tx = targetById.get(edge.target);
    if (!sx || !tx) continue;

    const dx = target.x - source.x;
    const dy = target.y - source.y;
    const dist = Math.hypot(dx, dy) || 1;

    const baseDx = tx.x - sx.x;
    const baseDy = tx.y - sx.y;
    const baseDist = Math.hypot(baseDx, baseDy) || 1;
    const desired = resolveDesiredSpringDistance(
      baseDist,
      ctx.tuning.linkDistance,
      sx.depth,
      tx.depth,
    );
    const delta = dist - desired;

    const force = delta * springK * stepDt;
    const fx = (dx / dist) * force;
    const fy = (dy / dist) * force;

    if (source.fileId !== draggedId) {
      source.vx += fx;
      source.vy += fy;
    }
    if (target.fileId !== draggedId) {
      target.vx -= fx;
      target.vy -= fy;
    }
  }

  const rootNode = sim.nodes.get(rootId);
  if (rootNode && rootNode.fileId !== draggedId) {
    const keepOutStrength =
      (0.092 + ctx.tuning.repulsion * 0.46) * (0.62 + alphaForce * 1.42) * repulsionRamp;
    for (const traversedNode of ctx.traversalNodes) {
      const node = sim.nodes.get(traversedNode.fileId);
      if (!node || node.fileId === rootId || node.fileId === draggedId) continue;

      const dx = node.x - rootNode.x;
      const dy = node.y - rootNode.y;
      const distSq = dx * dx + dy * dy;
      if (distSq >= ROOT_KEEP_OUT_OUTER_RADIUS_SQ) continue;

      const dist = Math.max(1, Math.sqrt(distSq));
      const nx = dx / dist;
      const ny = dy / dist;
      let proximityWeight = 0;
      if (distSq <= ROOT_KEEP_OUT_RADIUS_SQ) {
        const proximity = clamp(1 - dist / ROOT_KEEP_OUT_RADIUS, 0, 1);
        proximityWeight =
          proximity * 0.45 +
          proximity * proximity * 2.4 +
          proximity * proximity * proximity * 3.4;
      } else {
        const outerSpan = Math.max(1, ROOT_KEEP_OUT_OUTER_RADIUS - ROOT_KEEP_OUT_RADIUS);
        const outerProximity = clamp((ROOT_KEEP_OUT_OUTER_RADIUS - dist) / outerSpan, 0, 1);
        proximityWeight = outerProximity * outerProximity * 0.16;
      }
      const degree = solidDegreeById.get(node.fileId) ?? 0;
      const depthNorm = clamp(node.depth / Math.max(1, maxTraversalDepth), 0, 1);
      const pushScale = clamp((1 - depthNorm * 0.26) * (degree <= 1 ? 0.78 : 1), 0.45, 1);
      const push = keepOutStrength * proximityWeight * stepDt * pushScale;

      node.vx += nx * push;
      node.vy += ny * push;
    }
  }

  const states = ctx.traversalNodes
    .map((node) => sim.nodes.get(node.fileId))
    .filter((node): node is ForceNodeState => Boolean(node));
  const directNeighborsById = buildDirectNeighborIndex(ctx.traversalEdges);
  applyPairInteractions(
    states,
    repulsionK,
    collisionK,
    stepDt,
    draggedId,
    maxTraversalDepth,
    rootId,
    sectorByFileId,
    sectorWeightByFileId,
    sharedSectorId,
    directNeighborsById,
  );

  for (const node of states) {
    if (node.fileId === draggedId) continue;

    node.vx *= damping;
    node.vy *= damping;
    applyVelocityLimits(node, stepDt, speedLimit);

    node.x += node.vx * stepDt;
    node.y += node.vy * stepDt;

    if (node.fileId !== rootId) {
      // V2 hint: global soft limits cap extreme drift before leaf-only guards run.
      const target = targetById.get(node.fileId);
      if (target) {
        const targetSoftLimit = clamp(
          TARGET_SOFT_LIMIT_BASE + node.depth * TARGET_SOFT_LIMIT_PER_DEPTH,
          TARGET_SOFT_LIMIT_BASE,
          TARGET_SOFT_LIMIT_MAX,
        );
        applySoftDistanceLimit(
          node,
          target.x,
          target.y,
          targetSoftLimit,
          TARGET_SOFT_LIMIT_RESPONSE,
          TARGET_SOFT_LIMIT_VELOCITY_DAMP,
        );
      }

      const parentId = solidParentByChild.get(node.fileId);
      if (parentId) {
        const parentNode = sim.nodes.get(parentId);
        if (parentNode) {
          const desiredDistance = solidDesiredDistanceByChild.get(node.fileId) ?? 180;
          const parentLimitMultiplier =
            PARENT_SOFT_LIMIT_BASE_MULTIPLIER + node.depth * PARENT_SOFT_LIMIT_DEPTH_MULTIPLIER;
          const maxParentDistance = desiredDistance * parentLimitMultiplier + PARENT_SOFT_LIMIT_ABS_PADDING;
          applySoftDistanceLimit(
            node,
            parentNode.x,
            parentNode.y,
            maxParentDistance,
            PARENT_SOFT_LIMIT_RESPONSE,
            PARENT_SOFT_LIMIT_VELOCITY_DAMP,
          );
        }
      }
    }

    const degree = solidDegreeById.get(node.fileId) ?? 0;
    if (isLeafNode(node.fileId, degree, rootId)) {
      const target = targetById.get(node.fileId);
      if (target) {
        const maxOffset = LEAF_MAX_TARGET_OFFSET_BASE + node.depth * LEAF_MAX_TARGET_OFFSET_PER_DEPTH;
        applySoftDistanceLimit(
          node,
          target.x,
          target.y,
          maxOffset,
          LEAF_SOFT_LIMIT_BASE_RESPONSE,
          LEAF_EXTRA_DAMPING,
        );
      }

      const parentId = solidParentByChild.get(node.fileId);
      if (parentId) {
        const parentNode = sim.nodes.get(parentId);
        if (parentNode) {
          const parentDx = node.x - parentNode.x;
          const parentDy = node.y - parentNode.y;
          const parentDist = Math.hypot(parentDx, parentDy);
          const desiredDistance = solidDesiredDistanceByChild.get(node.fileId) ?? 180;
          const maxParentDistance =
            desiredDistance * LEAF_PARENT_MAX_DISTANCE_MULTIPLIER + LEAF_PARENT_MAX_DISTANCE_PAD;
          if (parentDist > maxParentDistance) {
            const nx = parentDx / Math.max(1, parentDist);
            const ny = parentDy / Math.max(1, parentDist);
            const outwardSpeed = node.vx * nx + node.vy * ny;
            applySoftDistanceLimit(
              node,
              parentNode.x,
              parentNode.y,
              maxParentDistance,
              0.5,
              LEAF_OUTLIER_VELOCITY_DAMP,
            );
            if (outwardSpeed > 0) {
              node.vx -= outwardSpeed * nx * 0.58;
              node.vy -= outwardSpeed * ny * 0.58;
            }
          }
        }
      }
    }

  }
  // V2 hint: run an extra short spatial overlap cleanup pass after integration.
  resolveResidualOverlaps(states, draggedId, rootId);

  let totalEnergy = 0;
  for (const node of states) {
    if (node.fileId === draggedId) continue;
    totalEnergy += Math.hypot(node.vx, node.vy);
  }

  const energyPerNode = states.length > 0 ? totalEnergy / states.length : 0;
  const cooling = energyPerNode < 0.11 ? 0.9 : 0.945;
  const injection = Math.min(0.006, energyPerNode * 0.0045);
  sim.alpha = clamp(sim.alpha * cooling + injection, 0, 1);
  sim.stepCount += 1;
  sim.repulsionRampElapsedSeconds = clamp(
    sim.repulsionRampElapsedSeconds + dtSeconds,
    0,
    REPULSION_RAMP_DURATION_SECONDS,
  );
  return totalEnergy;
}
