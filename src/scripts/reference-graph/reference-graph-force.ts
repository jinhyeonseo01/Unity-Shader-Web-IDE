import {
  clamp,
  NODE_HEIGHT,
  NODE_WIDTH,
  type GraphLayout,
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
};

// Shared force-system constants for pair interaction, root keep-out, and collision thresholds.
const ZERO_OFFSET: OffsetLike = { x: 0, y: 0 };
const MAX_REPULSION_DIST_SQ = 840 * 840;
const MIN_REPULSION_DIST_SQ = 18 * 18;
const ROOT_KEEP_OUT_RADIUS = 420;
const ROOT_KEEP_OUT_RADIUS_SQ = ROOT_KEEP_OUT_RADIUS * ROOT_KEEP_OUT_RADIUS;
const ROOT_KEEP_OUT_OUTER_RADIUS = 640;
const ROOT_KEEP_OUT_OUTER_RADIUS_SQ = ROOT_KEEP_OUT_OUTER_RADIUS * ROOT_KEEP_OUT_OUTER_RADIUS;
const COLLISION_MIN_CENTER_X = NODE_WIDTH * 0.92;
const COLLISION_MIN_CENTER_Y = NODE_HEIGHT * 0.86;
const REPULSION_RAMP_DURATION_SECONDS = 2;

// Convert static layout + runtime offset into current force target position.
function resolveTargetPosition(
  layout: GraphLayout,
  offsets: Map<string, OffsetLike>,
  fileId: string,
): { x: number; y: number; depth: number } | null {
  const base = layout.positions.get(fileId);
  if (!base) return null;
  const offset = offsets.get(fileId) || ZERO_OFFSET;
  return {
    x: base.x + offset.x,
    y: base.y + offset.y,
    depth: base.depth,
  };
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
): void {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distSq = clamp(dx * dx + dy * dy, MIN_REPULSION_DIST_SQ, MAX_REPULSION_DIST_SQ);
  if (distSq >= MAX_REPULSION_DIST_SQ) return;

  const depthSpan = Math.max(1, maxDepth);
  const shallowA = 1 - clamp(a.depth / depthSpan, 0, 1);
  const shallowB = 1 - clamp(b.depth / depthSpan, 0, 1);
  const involvesRoot = a.fileId === rootFileId || b.fileId === rootFileId;
  // Shallow nodes repel more strongly than deep nodes.
  const pairBoost = (0.82 + (shallowA + shallowB) * 0.24) * (involvesRoot ? 1.38 : 1);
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
  // Stronger push only when nodes are very close (deep overlap).
  const severityBoost = 1 + overlapRatio * 1.8 + overlapRatio * overlapRatio * 2.6;
  const impulse = Math.min(24, axisOverlap * strength * stepDt * severityBoost);
  if (impulse <= 0) return;

  const dirX = dx >= 0 ? 1 : -1;
  const dirY = dy >= 0 ? 1 : -1;
  const pushX = axisIsX ? dirX * impulse : 0;
  const pushY = axisIsX ? 0 : dirY * impulse;

  const aLocked = a.fileId === draggedFileId || a.fileId === rootFileId;
  const bLocked = b.fileId === draggedFileId || b.fileId === rootFileId;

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

// Keep simulation node states in sync with the current traversal set.
function syncNodeCollection(sim: ForceSimulation, ctx: ForceStepContext): void {
  const nextIds = new Set(ctx.traversalNodes.map((node) => node.fileId));
  for (const nodeId of sim.nodes.keys()) {
    if (!nextIds.has(nodeId)) {
      sim.nodes.delete(nodeId);
    }
  }

  for (const traversedNode of ctx.traversalNodes) {
    const target = resolveTargetPosition(ctx.layout, ctx.offsets, traversedNode.fileId);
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
    const target = resolveTargetPosition(ctx.layout, ctx.offsets, traversedNode.fileId);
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

// One force tick: spring (solid edges), repulsion, collision, damping, and adaptive cooling.
export function stepForceSimulation(sim: ForceSimulation, ctx: ForceStepContext, dtSeconds: number): number {
  if (ctx.traversalNodes.length === 0) return 0;
  syncNodeCollection(sim, ctx);

  const stepDt = clamp(dtSeconds * 60, 0.4, 1.8);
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

  // Conservative force profile: weaker attraction, faster stabilization.
  const radialK = (0.0105 + ctx.tuning.radial * 0.052) * (0.11 + alphaForce * 0.68);
  const centerK = (0.00072 + ctx.tuning.center * 0.0105) * (0.05 + alphaForce * 0.62);
  const springK = (0.003 + ctx.tuning.link * 0.028) * (0.13 + alphaRelax * 0.62);
  const repulsionK =
    (56 + ctx.tuning.repulsion * 380) * (0.44 + alphaRelax * 0.88) * repulsionRamp;
  const collisionK = (0.042 + ctx.tuning.repulsion * 0.17) * (0.5 + alphaRelax * 0.74);
  const damping = clamp(0.89 - ctx.tuning.link * 0.014 + (1 - alpha) * 0.06, 0.88, 0.98);
  const speedLimit = 22;

  for (const traversedNode of ctx.traversalNodes) {
    const node = sim.nodes.get(traversedNode.fileId);
    if (!node) continue;
    const target = resolveTargetPosition(ctx.layout, ctx.offsets, traversedNode.fileId);
    if (!target) continue;

    if (node.fileId === draggedId) {
      node.x = target.x;
      node.y = target.y;
      node.vx = 0;
      node.vy = 0;
      continue;
    }

    node.vx += (target.x - node.x) * radialK * stepDt;
    node.vy += (target.y - node.y) * radialK * stepDt;

    const rootBoost = node.fileId === rootId ? 1.3 : 1;
    node.vx += -node.x * centerK * stepDt * rootBoost;
    node.vy += -node.y * centerK * stepDt * rootBoost;
  }

  for (const edge of ctx.traversalEdges) {
    // Dashed(secondary) edges are visual references only: no spring force.
    if (edge.isCycle) continue;
    const source = sim.nodes.get(edge.source);
    const target = sim.nodes.get(edge.target);
    if (!source || !target) continue;

    const sx = resolveTargetPosition(ctx.layout, ctx.offsets, edge.source);
    const tx = resolveTargetPosition(ctx.layout, ctx.offsets, edge.target);
    if (!sx || !tx) continue;

    const dx = target.x - source.x;
    const dy = target.y - source.y;
    const dist = Math.hypot(dx, dy) || 1;

    const baseDx = tx.x - sx.x;
    const baseDy = tx.y - sx.y;
    const baseDist = Math.hypot(baseDx, baseDy) || 1;
    const desired = clamp(baseDist * ctx.tuning.linkDistance, 112, 760);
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
      const push = keepOutStrength * proximityWeight * stepDt;

      node.vx += nx * push;
      node.vy += ny * push;
    }
  }

  const states = ctx.traversalNodes
    .map((node) => sim.nodes.get(node.fileId))
    .filter((node): node is ForceNodeState => Boolean(node));
  const count = states.length;
  let maxTraversalDepth = 0;
  for (const node of states) {
    if (node.depth > maxTraversalDepth) {
      maxTraversalDepth = node.depth;
    }
  }

  if (count <= 220) {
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
        );
        applyCollisionPair(states[i], states[j], collisionK, stepDt, draggedId, rootId);
      }
    }
  } else {
    const sampleCount = 12;
    for (let i = 0; i < count; i += 1) {
      const a = states[i];
      for (let s = 1; s <= sampleCount; s += 1) {
        const j = (i * 97 + sim.stepCount * 31 + s * 53) % count;
        if (j === i) continue;
        applyRepulsionPair(
          a,
          states[j],
          repulsionK * 0.48,
          stepDt,
          draggedId,
          maxTraversalDepth,
          rootId,
        );
        applyCollisionPair(a, states[j], collisionK * 0.72, stepDt, draggedId, rootId);
      }
    }
  }

  let totalEnergy = 0;
  for (const node of states) {
    if (node.fileId === draggedId) continue;

    node.vx *= damping;
    node.vy *= damping;

    const speed = Math.hypot(node.vx, node.vy);
    if (speed > speedLimit) {
      const scale = speedLimit / speed;
      node.vx *= scale;
      node.vy *= scale;
    }

    node.x += node.vx * stepDt;
    node.y += node.vy * stepDt;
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
