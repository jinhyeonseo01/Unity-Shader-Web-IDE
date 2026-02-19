import {
  clamp,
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

const ZERO_OFFSET: OffsetLike = { x: 0, y: 0 };
const MAX_REPULSION_DIST_SQ = 840 * 840;
const MIN_REPULSION_DIST_SQ = 18 * 18;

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

function applyRepulsionPair(
  a: ForceNodeState,
  b: ForceNodeState,
  strength: number,
  stepDt: number,
  draggedFileId: string | null,
): void {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distSq = clamp(dx * dx + dy * dy, MIN_REPULSION_DIST_SQ, MAX_REPULSION_DIST_SQ);
  if (distSq >= MAX_REPULSION_DIST_SQ) return;

  const dist = Math.sqrt(distSq) || 1;
  const force = (strength / distSq) * stepDt;
  const fx = (dx / dist) * force;
  const fy = (dy / dist) * force;

  if (a.fileId !== draggedFileId) {
    a.vx -= fx;
    a.vy -= fy;
  }
  if (b.fileId !== draggedFileId) {
    b.vx += fx;
    b.vy += fy;
  }
}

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

  return {
    nodes,
    alpha: Math.max(0.22, previous?.alpha ?? 0.92),
    stepCount: previous?.stepCount ?? 0,
  };
}

export function setForceHeat(sim: ForceSimulation | null, nextAlpha: number): void {
  if (!sim) return;
  sim.alpha = clamp(Math.max(sim.alpha, nextAlpha), 0, 1);
}

export function stepForceSimulation(sim: ForceSimulation, ctx: ForceStepContext, dtSeconds: number): number {
  if (ctx.traversalNodes.length === 0) return 0;
  syncNodeCollection(sim, ctx);

  const stepDt = clamp(dtSeconds * 60, 0.4, 1.8);
  const alpha = clamp(sim.alpha, 0, 1);
  const alphaForce = Math.pow(alpha, 1.25);
  const alphaRelax = Math.pow(alpha, 1.1);
  const rootId = ctx.rootFileId;
  const draggedId = ctx.draggedFileId;

  const radialK = (0.016 + ctx.tuning.radial * 0.082) * (0.16 + alphaForce * 1.06);
  const centerK = (0.0012 + ctx.tuning.center * 0.016) * (0.08 + alphaForce * 1.02);
  const springK = (0.005 + ctx.tuning.link * 0.048) * (0.2 + alphaRelax * 0.98);
  const repulsionK = (34 + ctx.tuning.repulsion * 320) * (0.4 + alphaRelax * 0.94);
  const damping = clamp(0.82 - ctx.tuning.link * 0.03 + (1 - alpha) * 0.11, 0.78, 0.95);
  const speedLimit = 38;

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

    const rootBoost = node.fileId === rootId ? 1.7 : 1;
    node.vx += -node.x * centerK * stepDt * rootBoost;
    node.vy += -node.y * centerK * stepDt * rootBoost;
  }

  for (const edge of ctx.traversalEdges) {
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

  const states = ctx.traversalNodes
    .map((node) => sim.nodes.get(node.fileId))
    .filter((node): node is ForceNodeState => Boolean(node));
  const count = states.length;

  if (count <= 220) {
    for (let i = 0; i < count; i += 1) {
      for (let j = i + 1; j < count; j += 1) {
        applyRepulsionPair(states[i], states[j], repulsionK, stepDt, draggedId);
      }
    }
  } else {
    const sampleCount = 12;
    for (let i = 0; i < count; i += 1) {
      const a = states[i];
      for (let s = 1; s <= sampleCount; s += 1) {
        const j = (i * 97 + sim.stepCount * 31 + s * 53) % count;
        if (j === i) continue;
        applyRepulsionPair(a, states[j], repulsionK * 0.52, stepDt, draggedId);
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
  const cooling = energyPerNode < 0.11 ? 0.93 : 0.96;
  const injection = Math.min(0.014, energyPerNode * 0.008);
  sim.alpha = clamp(sim.alpha * cooling + injection, 0, 1);
  sim.stepCount += 1;
  return totalEnergy;
}
