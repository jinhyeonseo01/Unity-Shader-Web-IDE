import fs from "node:fs/promises";
import path from "node:path";
import { resolveRepoRootFromTool } from "../_lib/tool-paths.mjs";
import {
  getVersionDirRegex,
  listVersionDirs,
  loadGeneratedPipelineConfig,
  sortVersionDirNames,
  toPosixPath,
} from "../_lib/generated-pipeline-config.mjs";

// V2 hint: deterministic offline layout/force comparison for v1 vs v2 quality regression checks.
const MAX_GRAPH_NODES = 1000;
const NODE_WIDTH = 244;
const NODE_HEIGHT = 72;
const RADIAL_BASE_RADIUS = 36;
const RADIAL_RING_GAP = 224;
const NODE_X_SPACING = NODE_WIDTH + 54;
const SHARED_SECTOR_ID = "__shared__";
const SPATIAL_THRESHOLD = 240;
const SPATIAL_CELL_SIZE = 220;
const REPULSION_RADIUS_CELLS = 5;
const COLLISION_MIN_CENTER_X = NODE_WIDTH * 1.12;
const COLLISION_MIN_CENTER_Y = NODE_HEIGHT * 1.08;
const COLLISION_POSITION_CORRECTION_RATIO = 0.5;
const COLLISION_POSITION_CORRECTION_MAX = 16;
const COLLISION_RESIDUAL_STRENGTH = 0.72;
const COLLISION_RESIDUAL_PASSES = 2;

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function exists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function assertReferenceGraphRouteContract(repoRoot) {
  const scenePath = path.join(repoRoot, "src", "scripts", "reference-graph", "reference-graph-scene.ts");
  const sceneSource = await fs.readFile(scenePath, "utf8");
  assert(!sceneSource.includes("/ide/code/"), "reference-graph node links must not emit retired /ide/code/ routes");
  assert(!sceneSource.includes("/ide/edit/"), "reference-graph node links must not emit retired /ide/edit/ routes");
  assert(sceneSource.includes("/ide/?file="), "reference-graph node links must target the canonical /ide/?file= route");
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function normalizeAngle(angle) {
  const twoPi = Math.PI * 2;
  let normalized = angle;
  while (normalized <= -Math.PI) normalized += twoPi;
  while (normalized > Math.PI) normalized -= twoPi;
  return normalized;
}

function alignAngleNear(targetAngle, referenceAngle) {
  let aligned = targetAngle;
  while (aligned - referenceAngle > Math.PI) aligned -= Math.PI * 2;
  while (aligned - referenceAngle < -Math.PI) aligned += Math.PI * 2;
  return aligned;
}

function parseArgs(argv) {
  const values = {
    version: "",
    root: "",
    depth: 7,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--version") {
      values.version = String(argv[i + 1] || "").trim();
      i += 1;
      continue;
    }
    if (token === "--root") {
      values.root = String(argv[i + 1] || "").trim();
      i += 1;
      continue;
    }
    if (token === "--depth") {
      const parsed = Number.parseInt(String(argv[i + 1] || ""), 10);
      values.depth = Number.isFinite(parsed) ? Math.max(1, Math.min(10, parsed)) : values.depth;
      i += 1;
    }
  }
  return values;
}

function splitFileId(fileId) {
  const normalized = String(fileId || "").replace(/\\/g, "/");
  const idx = normalized.lastIndexOf("/");
  if (idx < 0) {
    return { basename: normalized, directory: "" };
  }
  return {
    basename: normalized.slice(idx + 1),
    directory: normalized.slice(0, idx),
  };
}

function inferGraphFileType(fileId) {
  const lower = String(fileId || "").toLowerCase();
  if (lower.endsWith(".shader")) return "shader";
  if (lower.endsWith(".compute")) return "compute";
  return "hlsl";
}

function commonDirectoryPrefixScore(a, b) {
  const aSegments = String(a || "").split("/").filter(Boolean);
  const bSegments = String(b || "").split("/").filter(Boolean);
  const compareLength = Math.min(aSegments.length, bSegments.length);
  let sharedPrefixLength = 0;
  while (
    sharedPrefixLength < compareLength &&
    aSegments[sharedPrefixLength] === bSegments[sharedPrefixLength]
  ) {
    sharedPrefixLength += 1;
  }
  if (sharedPrefixLength <= 0) return 0;
  return sharedPrefixLength / Math.max(aSegments.length, bSegments.length);
}

function buildGraphModel(manifest) {
  const filesById = new Map();
  for (const entry of manifest.files || []) {
    const fileId = String(entry.fileId || "").trim();
    if (!fileId || filesById.has(fileId)) continue;
    const split = splitFileId(fileId);
    filesById.set(fileId, {
      fileId,
      fileKey: String(entry.fileKey || ""),
      displayPath: String(entry.displayPath || ""),
      language: entry.language,
      type: inferGraphFileType(fileId),
      basename: split.basename,
      directory: split.directory,
    });
  }

  const pairCounts = new Map();
  for (const edge of manifest.includeGraph || []) {
    const source = String(edge.sourceFileId || edge.fileId || "").trim();
    const target = String(edge.target || "").trim();
    if (!source || !target) continue;
    if (!filesById.has(source) || !filesById.has(target)) continue;
    const key = `${source}\u0000${target}`;
    const existing = pairCounts.get(key);
    if (existing) {
      existing.count += 1;
      continue;
    }
    pairCounts.set(key, { source, target, count: 1 });
  }

  const outgoing = new Map();
  const incoming = new Map();
  for (const edge of pairCounts.values()) {
    const out = outgoing.get(edge.source) || [];
    out.push(edge);
    outgoing.set(edge.source, out);

    const inc = incoming.get(edge.target) || [];
    inc.push(edge);
    incoming.set(edge.target, inc);
  }
  for (const list of outgoing.values()) {
    list.sort((a, b) => a.target.localeCompare(b.target));
  }
  for (const list of incoming.values()) {
    list.sort((a, b) => a.source.localeCompare(b.source));
  }

  const filesSorted = [...filesById.values()].sort((a, b) => a.fileId.localeCompare(b.fileId));
  return { filesById, filesSorted, outgoing, incoming };
}

function resolveInitialRootFileId(model, preferredRoot = "") {
  if (preferredRoot && model.filesById.has(preferredRoot)) {
    return preferredRoot;
  }
  const preferred = "<URP>/Shaders/Lit.shader";
  if (model.filesById.has(preferred)) return preferred;
  const firstShader = model.filesSorted.find((file) => file.type === "shader");
  if (firstShader) return firstShader.fileId;
  return model.filesSorted[0]?.fileId || "";
}

function traverseGraph(model, rootFileId, maxDepth) {
  const depthById = new Map([[rootFileId, 0]]);
  const queue = [rootFileId];
  let head = 0;

  while (head < queue.length && depthById.size < MAX_GRAPH_NODES) {
    const currentId = queue[head];
    head += 1;
    const depth = depthById.get(currentId) ?? 0;
    if (depth >= maxDepth) continue;

    for (const edge of model.outgoing.get(currentId) || []) {
      const nextDepth = depth + 1;
      if (nextDepth > maxDepth) continue;
      if (!depthById.has(edge.target)) {
        depthById.set(edge.target, nextDepth);
        queue.push(edge.target);
      }
      if (depthById.size >= MAX_GRAPH_NODES) break;
    }
  }

  const nodes = [...depthById.entries()]
    .map(([fileId, depth]) => ({ fileId, depth }))
    .sort((a, b) => (a.depth !== b.depth ? a.depth - b.depth : a.fileId.localeCompare(b.fileId)));
  const included = new Set(nodes.map((node) => node.fileId));

  const allEdges = [];
  for (const [source, list] of model.outgoing.entries()) {
    if (!included.has(source)) continue;
    for (const edge of list) {
      if (!included.has(edge.target)) continue;
      allEdges.push({
        source,
        target: edge.target,
        count: edge.count,
        isCycle: true,
      });
    }
  }
  allEdges.sort((a, b) => {
    if (a.source !== b.source) return a.source.localeCompare(b.source);
    return a.target.localeCompare(b.target);
  });

  const edgeByChild = new Map();
  for (const edge of allEdges) {
    const sourceDepth = depthById.get(edge.source);
    const targetDepth = depthById.get(edge.target);
    if (sourceDepth === undefined || targetDepth === undefined) continue;
    if (targetDepth !== sourceDepth + 1) continue;
    const candidates = edgeByChild.get(edge.target) || [];
    candidates.push(edge);
    edgeByChild.set(edge.target, candidates);
  }

  const primaryEdgeKeys = new Set();
  for (const node of nodes) {
    if (node.depth <= 0) continue;
    const candidates = edgeByChild.get(node.fileId) || [];
    if (candidates.length === 0) continue;
    candidates.sort((a, b) => {
      const sourceA = model.filesById.get(a.source);
      const sourceB = model.filesById.get(b.source);
      const targetMeta = model.filesById.get(node.fileId);
      const scoreA =
        a.count * 1.6 + commonDirectoryPrefixScore(sourceA?.directory || "", targetMeta?.directory || "") * 1.25;
      const scoreB =
        b.count * 1.6 + commonDirectoryPrefixScore(sourceB?.directory || "", targetMeta?.directory || "") * 1.25;
      if (scoreA !== scoreB) return scoreB - scoreA;
      if (a.source !== b.source) return a.source.localeCompare(b.source);
      return a.target.localeCompare(b.target);
    });
    const winner = candidates[0];
    primaryEdgeKeys.add(`${winner.source}\u0000${winner.target}`);
  }

  const edges = allEdges.map((edge) => ({
    ...edge,
    isCycle: !primaryEdgeKeys.has(`${edge.source}\u0000${edge.target}`),
  }));

  return {
    nodes,
    edges,
    truncated: nodes.length >= MAX_GRAPH_NODES,
  };
}

function resolvePackageScope(fileId) {
  const normalized = String(fileId || "").replace(/\\/g, "/");
  const firstSegment = normalized.split("/").find((segment) => segment.trim().length > 0);
  return firstSegment ? firstSegment.trim() : "(unknown)";
}

function resolvePackageDirSectorId(fileId, model) {
  const meta = model.filesById.get(fileId);
  const directory = String(meta?.directory || "").trim() || "(root)";
  return `pkg:${resolvePackageScope(fileId)}::dir:${directory}`;
}

function toPassSectorId(passName) {
  return `pass:${passName}`;
}

function isPassSectorId(sectorId) {
  return String(sectorId || "").startsWith("pass:");
}

function resolveIncludeSource(edge) {
  return String(edge.sourceFileId || edge.fileId || "").trim();
}

function inferPassRangesFromRootIncludes(includes) {
  const lines = includes
    .map((edge) => Number(edge?.range?.start?.line))
    .filter((line) => Number.isFinite(line))
    .map((line) => Math.max(1, Math.floor(line)))
    .sort((a, b) => a - b);
  if (lines.length === 0) return [];

  const clusters = [];
  let start = lines[0];
  let end = lines[0];
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i] - end > 120) {
      clusters.push({ startLine: start, endLine: end });
      start = lines[i];
      end = lines[i];
      continue;
    }
    end = lines[i];
  }
  clusters.push({ startLine: start, endLine: end });

  return clusters.map((cluster, index) => ({
    name: `Pass ${index + 1}`,
    startLine: cluster.startLine,
    endLine: Math.max(cluster.startLine, cluster.endLine + 60),
  }));
}

function resolveSectorContext(manifest, model, traversal, rootFileId) {
  // V2 hint: mirror runtime sector policy for reproducible metric output.
  const sectorByFileId = new Map();
  const sectorWeightByFileId = new Map();
  const sectorOrderById = new Map();
  const rootMeta = model.filesById.get(rootFileId);
  const rootIsShader = rootMeta?.type === "shader";

  const depthById = new Map(traversal.nodes.map((node) => [node.fileId, node.depth]));
  const parentSetByChild = new Map();
  for (const edge of traversal.edges) {
    if (edge.isCycle) continue;
    const sourceDepth = depthById.get(edge.source);
    const targetDepth = depthById.get(edge.target);
    if (sourceDepth === undefined || targetDepth === undefined) continue;
    if (targetDepth !== sourceDepth + 1) continue;
    const set = parentSetByChild.get(edge.target) || new Set();
    set.add(edge.source);
    parentSetByChild.set(edge.target, set);
  }

  const packageSectorByFileId = new Map();
  for (const node of traversal.nodes) {
    packageSectorByFileId.set(node.fileId, resolvePackageDirSectorId(node.fileId, model));
  }

  if (!rootIsShader) {
    const allSectors = new Set();
    for (const node of traversal.nodes) {
      const sectorId = packageSectorByFileId.get(node.fileId);
      sectorByFileId.set(node.fileId, sectorId);
      sectorWeightByFileId.set(node.fileId, node.depth === 0 ? 0 : node.depth <= 2 ? 0.2 : 0.12);
      allSectors.add(sectorId);
    }
    [...allSectors].sort((a, b) => a.localeCompare(b)).forEach((sectorId, index) => {
      sectorOrderById.set(sectorId, index);
    });
    return {
      sharedSectorId: SHARED_SECTOR_ID,
      sectorByFileId,
      sectorWeightByFileId,
      sectorOrderById,
    };
  }

  const rootIncludes = (manifest.includeGraph || []).filter((edge) => resolveIncludeSource(edge) === rootFileId);
  const passRangesRaw = (manifest.shaderPassRanges?.[rootFileId] || [])
    .map((range) => ({
      name: String(range.name || "").trim(),
      startLine: Math.max(1, Math.floor(Number(range.startLine) || 0)),
      endLine: Math.max(1, Math.floor(Number(range.endLine) || 0)),
    }))
    .filter((range) => range.name && range.endLine >= range.startLine)
    .sort((a, b) => a.startLine - b.startLine);
  const passRanges = passRangesRaw.length > 0 ? passRangesRaw : inferPassRangesFromRootIncludes(rootIncludes);
  const passSectorIds = passRanges.map((range) => toPassSectorId(range.name));

  const rootIncludesByTarget = new Map();
  for (const edge of rootIncludes) {
    const target = String(edge.target || "").trim();
    if (!target) continue;
    const list = rootIncludesByTarget.get(target) || [];
    list.push(edge);
    rootIncludesByTarget.set(target, list);
  }

  const orderedNodes = traversal.nodes
    .slice()
    .sort((a, b) => (a.depth !== b.depth ? a.depth - b.depth : a.fileId.localeCompare(b.fileId)));
  for (const node of orderedNodes) {
    const packageSectorId = packageSectorByFileId.get(node.fileId);
    if (node.depth === 0) {
      sectorByFileId.set(node.fileId, packageSectorId);
      sectorWeightByFileId.set(node.fileId, 0);
      continue;
    }

    if (node.depth === 1) {
      const passNames = new Set();
      for (const includeEdge of rootIncludesByTarget.get(node.fileId) || []) {
        const line = Number(includeEdge?.range?.start?.line);
        if (!Number.isFinite(line)) continue;
        for (const passRange of passRanges) {
          if (line >= passRange.startLine && line <= passRange.endLine) {
            passNames.add(passRange.name);
            break;
          }
        }
      }
      if (passNames.size === 1) {
        sectorByFileId.set(node.fileId, toPassSectorId([...passNames][0]));
        sectorWeightByFileId.set(node.fileId, 1);
        continue;
      }
      if (passNames.size > 1) {
        sectorByFileId.set(node.fileId, SHARED_SECTOR_ID);
        sectorWeightByFileId.set(node.fileId, 0.62);
        continue;
      }
      sectorByFileId.set(node.fileId, packageSectorId);
      sectorWeightByFileId.set(node.fileId, 0.2);
      continue;
    }

    const parentIds = [...(parentSetByChild.get(node.fileId) || [])].sort((a, b) => a.localeCompare(b));
    const passParentSectors = new Set();
    for (const parentId of parentIds) {
      const parentSector = sectorByFileId.get(parentId) || "";
      if (isPassSectorId(parentSector)) {
        passParentSectors.add(parentSector);
      }
    }

    if (passParentSectors.size > 1) {
      sectorByFileId.set(node.fileId, SHARED_SECTOR_ID);
      sectorWeightByFileId.set(node.fileId, node.depth <= 2 ? 0.6 : 0.34);
      continue;
    }
    if (passParentSectors.size === 1) {
      const passSectorId = [...passParentSectors][0];
      sectorByFileId.set(node.fileId, passSectorId);
      sectorWeightByFileId.set(node.fileId, node.depth <= 2 ? 0.74 : 0.42);
      continue;
    }

    sectorByFileId.set(node.fileId, packageSectorId);
    sectorWeightByFileId.set(node.fileId, node.depth <= 2 ? 0.2 : 0.12);
  }

  const usedSectors = new Set(sectorByFileId.values());
  let order = 0;
  for (const passSectorId of passSectorIds) {
    if (!usedSectors.has(passSectorId)) continue;
    sectorOrderById.set(passSectorId, order);
    order += 1;
  }
  if (usedSectors.has(SHARED_SECTOR_ID)) {
    sectorOrderById.set(SHARED_SECTOR_ID, order);
    order += 1;
  }
  const packageSectors = [...usedSectors]
    .filter((sectorId) => !isPassSectorId(sectorId) && sectorId !== SHARED_SECTOR_ID)
    .sort((a, b) => a.localeCompare(b));
  for (const sectorId of packageSectors) {
    sectorOrderById.set(sectorId, order);
    order += 1;
  }

  return {
    sharedSectorId: SHARED_SECTOR_ID,
    sectorByFileId,
    sectorWeightByFileId,
    sectorOrderById,
  };
}

function buildRadialLayout(traversal, options) {
  // V2 hint: this checker keeps a simplified deterministic scaffold, not full UI runtime code.
  const layerMap = new Map();
  const depthById = new Map();
  const nodesOrdered = traversal.nodes
    .slice()
    .sort((a, b) => (a.depth !== b.depth ? a.depth - b.depth : a.fileId.localeCompare(b.fileId)));
  for (const node of nodesOrdered) {
    const list = layerMap.get(node.depth) || [];
    list.push(node);
    layerMap.set(node.depth, list);
    depthById.set(node.fileId, node.depth);
  }

  const solidParentByChild = new Map();
  for (const edge of traversal.edges) {
    if (edge.isCycle) continue;
    const sourceDepth = depthById.get(edge.source);
    const targetDepth = depthById.get(edge.target);
    if (sourceDepth === undefined || targetDepth === undefined) continue;
    if (targetDepth === sourceDepth + 1 && !solidParentByChild.has(edge.target)) {
      solidParentByChild.set(edge.target, edge.source);
    }
  }

  const positions = new Map();
  positions.set(nodesOrdered[0].fileId, { x: 0, y: 0, depth: 0 });

  const maxDepth = Math.max(...nodesOrdered.map((node) => node.depth), 0);
  let previousLayerRadius = 0;
  let previousLayerDepth = 0;

  for (let depth = 1; depth <= maxDepth; depth += 1) {
    const layer = (layerMap.get(depth) || []).slice();
    if (layer.length === 0) continue;

    const entries = layer.map((node) => {
      const parentId = solidParentByChild.get(node.fileId) || null;
      const parentPos = parentId ? positions.get(parentId) : null;
      const sectorId = options.sectorByFileId?.get(node.fileId) || "__default__";
      return {
        node,
        parentId,
        anchor: parentPos ? Math.atan2(parentPos.y, parentPos.x) : null,
        sectorId,
        sectorRank: options.sectorOrderById?.get(sectorId) ?? Number.MAX_SAFE_INTEGER,
      };
    });

    entries.sort((a, b) => {
      if (options.version === "v2") {
        if (a.sectorRank !== b.sectorRank) return a.sectorRank - b.sectorRank;
        if (a.sectorRank === Number.MAX_SAFE_INTEGER) {
          const idDelta = a.sectorId.localeCompare(b.sectorId);
          if (idDelta !== 0) return idDelta;
        }
      }
      const aHasAnchor = a.anchor !== null;
      const bHasAnchor = b.anchor !== null;
      if (aHasAnchor !== bHasAnchor) return aHasAnchor ? -1 : 1;
      if (!aHasAnchor || !bHasAnchor) return a.node.fileId.localeCompare(b.node.fileId);
      const delta = normalizeAngle(a.anchor - b.anchor);
      if (Math.abs(delta) > 1e-6) return delta;
      return a.node.fileId.localeCompare(b.node.fileId);
    });

    const baseRadius = RADIAL_BASE_RADIUS + depth * RADIAL_RING_GAP;
    const requiredRadius = Math.max(baseRadius, (entries.length * NODE_X_SPACING) / (Math.PI * 2));
    const minRadius = previousLayerRadius + RADIAL_RING_GAP * Math.max(1, depth - previousLayerDepth);
    const radius = Math.max(requiredRadius, minRadius);

    const angleStep = entries.length > 1 ? (Math.PI * 2) / entries.length : Math.PI * 2;
    const fallbackStart = Math.PI / 2 + (depth % 2 === 0 ? 0 : angleStep * 0.5);
    const angles = new Array(entries.length);
    const anchors = entries.map((entry) => entry.anchor);

    if (options.version === "v2") {
      const groups = [];
      for (let i = 0; i < entries.length; i += 1) {
        const sectorId = entries[i].sectorId;
        const last = groups[groups.length - 1];
        if (!last || last.sectorId !== sectorId) {
          groups.push({ sectorId, indexes: [i], isShared: sectorId === options.sharedSectorId });
        } else {
          last.indexes.push(i);
        }
      }

      const baseGap = clamp((NODE_X_SPACING * 0.28) / Math.max(1, radius), 0.05, 0.22);
      const sharedBoost = 1.45;
      let totalGap = 0;
      for (let i = 0; i < groups.length; i += 1) {
        const current = groups[i];
        const next = groups[(i + 1) % groups.length];
        totalGap += baseGap * (current.isShared || next.isShared ? sharedBoost : 1);
      }
      totalGap = clamp(totalGap, 0, Math.PI * 1.16);

      const angleBudget = Math.max(Math.PI * 0.84, Math.PI * 2 - totalGap);
      let cursor = fallbackStart;
      for (let g = 0; g < groups.length; g += 1) {
        const group = groups[g];
        const next = groups[(g + 1) % groups.length];
        const boundaryGap = baseGap * (group.isShared || next.isShared ? sharedBoost : 1);
        const groupArc = (angleBudget * group.indexes.length) / entries.length;
        const slotStep = groupArc / Math.max(1, group.indexes.length);
        for (let slot = 0; slot < group.indexes.length; slot += 1) {
          const index = group.indexes[slot];
          const center = cursor + slotStep * (slot + 0.5);
          angles[index] = anchors[index] === null ? center : alignAngleNear(anchors[index], center);
        }
        cursor += groupArc + boundaryGap;
      }
    } else {
      for (let i = 0; i < entries.length; i += 1) {
        const base = fallbackStart + i * angleStep;
        angles[i] = anchors[i] === null ? base : alignAngleNear(anchors[i], base);
      }
    }

    for (let i = 0; i < entries.length; i += 1) {
      const angle = depth >= 2 ? normalizeAngle(angles[i]) : angles[i];
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      positions.set(entries[i].node.fileId, { x, y, depth });
    }

    previousLayerRadius = radius;
    previousLayerDepth = depth;
  }

  return positions;
}

function buildSpatialCells(states, cellSize = SPATIAL_CELL_SIZE) {
  const cells = new Map();
  const safeCellSize = Math.max(1, cellSize);
  for (let i = 0; i < states.length; i += 1) {
    const state = states[i];
    const cx = Math.floor(state.x / safeCellSize);
    const cy = Math.floor(state.y / safeCellSize);
    const key = `${cx},${cy}`;
    const existing = cells.get(key);
    if (existing) {
      existing.indices.push(i);
    } else {
      cells.set(key, { cx, cy, indices: [i] });
    }
  }
  return cells;
}

function forEachSpatialPair(states, cells, neighborRadius, callback) {
  for (const cell of cells.values()) {
    for (let i = 0; i < cell.indices.length; i += 1) {
      for (let j = i + 1; j < cell.indices.length; j += 1) {
        callback(states[cell.indices[i]], states[cell.indices[j]]);
      }
    }
    for (let dx = -neighborRadius; dx <= neighborRadius; dx += 1) {
      for (let dy = -neighborRadius; dy <= neighborRadius; dy += 1) {
        if (dx === 0 && dy === 0) continue;
        const nx = cell.cx + dx;
        const ny = cell.cy + dy;
        if (nx < cell.cx || (nx === cell.cx && ny < cell.cy)) continue;
        const neighbor = cells.get(`${nx},${ny}`);
        if (!neighbor) continue;
        for (const aIndex of cell.indices) {
          for (const bIndex of neighbor.indices) {
            callback(states[aIndex], states[bIndex]);
          }
        }
      }
    }
  }
}

function applySoftDistanceLimit(node, anchorX, anchorY, maxDistance, response, velocityDamp) {
  const dx = node.x - anchorX;
  const dy = node.y - anchorY;
  const dist = Math.hypot(dx, dy);
  if (dist <= maxDistance) return;
  const ratio = maxDistance / Math.max(1, dist);
  const limitedX = anchorX + dx * ratio;
  const limitedY = anchorY + dy * ratio;
  node.x += (limitedX - node.x) * response;
  node.y += (limitedY - node.y) * response;
  node.vx *= velocityDamp;
  node.vy *= velocityDamp;
}

function runForceSimulation(traversal, layoutPositions, rootFileId, sectorContext, version) {
  // V2 hint: use the same constrained-force intent (sector cohesion + soft limits + spatial pairs).
  const states = traversal.nodes.map((node) => {
    const target = layoutPositions.get(node.fileId);
    return {
      fileId: node.fileId,
      depth: node.depth,
      x: target.x,
      y: target.y,
      vx: 0,
      vy: 0,
    };
  });
  const stateById = new Map(states.map((state) => [state.fileId, state]));
  const depthById = new Map(traversal.nodes.map((node) => [node.fileId, node.depth]));
  const targetById = new Map(layoutPositions.entries());
  const sharedSectorId = sectorContext.sharedSectorId;

  const solidEdges = traversal.edges.filter((edge) => !edge.isCycle);
  const solidParentByChild = new Map();
  for (const edge of solidEdges) {
    const sourceDepth = depthById.get(edge.source);
    const targetDepth = depthById.get(edge.target);
    if (sourceDepth === undefined || targetDepth === undefined) continue;
    if (targetDepth === sourceDepth + 1 && !solidParentByChild.has(edge.target)) {
      solidParentByChild.set(edge.target, edge.source);
    }
  }

  for (let step = 0; step < 170; step += 1) {
    const alpha = 1 - step / 170;
    const radialK = version === "v2" ? 0.034 : 0.025;
    const centerK = 0.0022;
    const springK = 0.012;
    const repulsionK = 230 * (0.45 + alpha * 0.55);
    const damping = 0.9;

    const sectorCenters = new Map();
    if (version === "v2") {
      for (const state of states) {
        const sectorId = sectorContext.sectorByFileId.get(state.fileId) || "";
        const weight = sectorContext.sectorWeightByFileId.get(state.fileId) || 0;
        if (!sectorId || weight <= 0) continue;
        const target = targetById.get(state.fileId);
        if (!target) continue;
        const center = sectorCenters.get(sectorId) || { x: 0, y: 0, w: 0 };
        const weighted = 0.35 + weight * 0.65;
        center.x += target.x * weighted;
        center.y += target.y * weighted;
        center.w += weighted;
        sectorCenters.set(sectorId, center);
      }
    }

    for (const state of states) {
      if (state.fileId === rootFileId) continue;
      const target = targetById.get(state.fileId);
      if (!target) continue;
      const sectorWeight =
        version === "v2" ? clamp(sectorContext.sectorWeightByFileId.get(state.fileId) || 0, 0, 1) : 0;
      const depthBoost = state.depth <= 2 ? 1 : 0.62;
      state.vx += (target.x - state.x) * radialK * (1 + sectorWeight * depthBoost * 0.32);
      state.vy += (target.y - state.y) * radialK * (1 + sectorWeight * depthBoost * 0.32);
      state.vx += -state.x * centerK;
      state.vy += -state.y * centerK;

      if (version === "v2" && sectorWeight > 0) {
        const sectorId = sectorContext.sectorByFileId.get(state.fileId) || "";
        const sectorCenter = sectorCenters.get(sectorId);
        if (sectorCenter && sectorCenter.w > 0) {
          const centerX = sectorCenter.x / sectorCenter.w;
          const centerY = sectorCenter.y / sectorCenter.w;
          const cohesionK = (state.depth <= 2 ? 0.012 : 0.0064) * sectorWeight;
          state.vx += (centerX - state.x) * cohesionK;
          state.vy += (centerY - state.y) * cohesionK;
        }
      }
    }

    for (const edge of solidEdges) {
      const source = stateById.get(edge.source);
      const target = stateById.get(edge.target);
      const sourceTarget = targetById.get(edge.source);
      const targetTarget = targetById.get(edge.target);
      if (!source || !target || !sourceTarget || !targetTarget) continue;
      const dx = target.x - source.x;
      const dy = target.y - source.y;
      const dist = Math.hypot(dx, dy) || 1;
      const baseDx = targetTarget.x - sourceTarget.x;
      const baseDy = targetTarget.y - sourceTarget.y;
      const desired = clamp(Math.hypot(baseDx, baseDy) * 1.34, 112, 620);
      const delta = dist - desired;
      const force = delta * springK;
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;
      source.vx += fx;
      source.vy += fy;
      target.vx -= fx;
      target.vy -= fy;
    }

    const resolveCollisionAxisSign = (delta, aFileId, bFileId) => {
      if (delta > 0) return 1;
      if (delta < 0) return -1;
      return aFileId.localeCompare(bFileId) <= 0 ? 1 : -1;
    };

    const applyRepulsionPair = (a, b) => {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const distSq = clamp(dx * dx + dy * dy, 24 * 24, 980 * 980);
      if (distSq >= 980 * 980) return;
      const dist = Math.sqrt(distSq) || 1;
      let scale = 1;
      if (version === "v2") {
        const sectorA = sectorContext.sectorByFileId.get(a.fileId) || "";
        const sectorB = sectorContext.sectorByFileId.get(b.fileId) || "";
        const sameSector = sectorA && sectorA === sectorB;
        const shared = sectorA === sharedSectorId || sectorB === sharedSectorId;
        const weight = Math.max(
          sectorContext.sectorWeightByFileId.get(a.fileId) || 0,
          sectorContext.sectorWeightByFileId.get(b.fileId) || 0,
        );
        scale = shared ? 1 : sameSector ? 1 - weight * 0.28 : 1 + weight * 0.24;
      }
      const force = (repulsionK / distSq) * scale;
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;
      a.vx -= fx;
      a.vy -= fy;
      b.vx += fx;
      b.vy += fy;
    };

    const applyCollisionPair = (a, b, correctionScale = 1) => {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const overlapX = COLLISION_MIN_CENTER_X - Math.abs(dx);
      const overlapY = COLLISION_MIN_CENTER_Y - Math.abs(dy);
      if (overlapX <= 0 || overlapY <= 0) return false;

      const axisIsX = overlapX <= overlapY;
      const axisOverlap = axisIsX ? overlapX : overlapY;
      const axisLimit = axisIsX ? COLLISION_MIN_CENTER_X : COLLISION_MIN_CENTER_Y;
      const overlapRatio = clamp(axisOverlap / Math.max(1, axisLimit), 0, 1);
      const correctionMagnitude = Math.min(
        COLLISION_POSITION_CORRECTION_MAX,
        axisOverlap * COLLISION_POSITION_CORRECTION_RATIO * correctionScale * (0.7 + overlapRatio * 0.6),
      );
      if (correctionMagnitude <= 0) return false;

      const signX = resolveCollisionAxisSign(dx, a.fileId, b.fileId);
      const signY = resolveCollisionAxisSign(dy, a.fileId, b.fileId);
      const correctionX = axisIsX ? signX * correctionMagnitude : 0;
      const correctionY = axisIsX ? 0 : signY * correctionMagnitude;
      const aLocked = a.fileId === rootFileId;
      const bLocked = b.fileId === rootFileId;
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

      const severityBoost = 1 + overlapRatio * 1.25 + overlapRatio * overlapRatio * 1.5;
      const impulse = Math.min(14, axisOverlap * 0.05 * correctionScale * severityBoost);
      if (impulse > 0) {
        const pushX = axisIsX ? signX * impulse : 0;
        const pushY = axisIsX ? 0 : signY * impulse;
        if (!aLocked && !bLocked) {
          a.vx -= pushX * 0.5;
          a.vy -= pushY * 0.5;
          b.vx += pushX * 0.5;
          b.vy += pushY * 0.5;
        } else if (!aLocked) {
          a.vx -= pushX;
          a.vy -= pushY;
        } else if (!bLocked) {
          b.vx += pushX;
          b.vy += pushY;
        }
      }
      return true;
    };

    if (states.length <= SPATIAL_THRESHOLD) {
      for (let i = 0; i < states.length; i += 1) {
        for (let j = i + 1; j < states.length; j += 1) {
          applyRepulsionPair(states[i], states[j]);
          applyCollisionPair(states[i], states[j]);
        }
      }
    } else {
      const cells = buildSpatialCells(states);
      forEachSpatialPair(states, cells, REPULSION_RADIUS_CELLS, applyRepulsionPair);
      forEachSpatialPair(states, cells, 1, (a, b) => {
        applyCollisionPair(a, b);
      });
    }

    for (const state of states) {
      if (state.fileId === rootFileId) {
        state.vx = 0;
        state.vy = 0;
        state.x = 0;
        state.y = 0;
        continue;
      }

      state.vx *= damping;
      state.vy *= damping;
      const speed = Math.hypot(state.vx, state.vy);
      if (speed > 20) {
        const ratio = 20 / speed;
        state.vx *= ratio;
        state.vy *= ratio;
      }

      state.x += state.vx;
      state.y += state.vy;

      const target = targetById.get(state.fileId);
      if (version === "v2" && target) {
        const maxTargetDistance = clamp(250 + state.depth * 24, 250, 540);
        applySoftDistanceLimit(state, target.x, target.y, maxTargetDistance, 0.3, 0.72);

        const parentId = solidParentByChild.get(state.fileId);
        if (parentId) {
          const parent = stateById.get(parentId);
          if (parent) {
            const parentTarget = targetById.get(parentId);
            const desired = parentTarget
              ? Math.hypot(target.x - parentTarget.x, target.y - parentTarget.y)
              : 180;
            const maxParentDistance = desired * (1.36 + state.depth * 0.05) + 42;
            applySoftDistanceLimit(state, parent.x, parent.y, maxParentDistance, 0.4, 0.74);
          }
        }
      }
    }

    const collisionCellSize = Math.max(COLLISION_MIN_CENTER_X, COLLISION_MIN_CENTER_Y);
    for (let collisionPass = 0; collisionPass < COLLISION_RESIDUAL_PASSES; collisionPass += 1) {
      let resolvedCount = 0;
      const collisionCells = buildSpatialCells(states, collisionCellSize);
      forEachSpatialPair(states, collisionCells, 1, (a, b) => {
        if (applyCollisionPair(a, b, COLLISION_RESIDUAL_STRENGTH)) {
          resolvedCount += 1;
        }
      });
      if (resolvedCount <= 0) break;
    }
  }

  for (const state of states) {
    assert(Number.isFinite(state.x) && Number.isFinite(state.y), `non-finite state detected: ${state.fileId}`);
  }
  return new Map(states.map((state) => [state.fileId, state]));
}

function percentile(sortedValues, ratio) {
  if (sortedValues.length === 0) return 0;
  const index = clamp(ratio, 0, 1) * (sortedValues.length - 1);
  const low = Math.floor(index);
  const high = Math.ceil(index);
  if (low === high) return sortedValues[low];
  const t = index - low;
  return sortedValues[low] * (1 - t) + sortedValues[high] * t;
}

function variance(values) {
  if (values.length === 0) return 0;
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const sumSq = values.reduce((sum, value) => sum + (value - mean) * (value - mean), 0);
  return sumSq / values.length;
}

function computeMetrics(stateById, traversal, layoutPositions, sectorContext) {
  const deviations = [];
  for (const node of traversal.nodes) {
    const state = stateById.get(node.fileId);
    const target = layoutPositions.get(node.fileId);
    if (!state || !target) continue;
    deviations.push(Math.hypot(state.x - target.x, state.y - target.y));
  }
  deviations.sort((a, b) => a - b);

  const p95 = percentile(deviations, 0.95);
  const outlierThreshold = Math.max(360, p95 * 1.25);
  const outlierCount = deviations.filter((value) => value >= outlierThreshold).length;

  const states = traversal.nodes
    .map((node) => stateById.get(node.fileId))
    .filter(Boolean);
  const pairCount = (states.length * (states.length - 1)) / 2;
  let overlapCount = 0;
  for (let i = 0; i < states.length; i += 1) {
    for (let j = i + 1; j < states.length; j += 1) {
      const dx = Math.abs(states[i].x - states[j].x);
      const dy = Math.abs(states[i].y - states[j].y);
      if (dx < NODE_WIDTH * 0.96 && dy < NODE_HEIGHT * 0.92) {
        overlapCount += 1;
      }
    }
  }

  const edgeLengths = [];
  for (const edge of traversal.edges) {
    const source = stateById.get(edge.source);
    const target = stateById.get(edge.target);
    if (!source || !target) continue;
    edgeLengths.push(Math.hypot(target.x - source.x, target.y - source.y));
  }

  const nonRootNodes = traversal.nodes.filter((node) => node.depth > 0);
  const sharedCount = nonRootNodes.filter(
    (node) => (sectorContext.sectorByFileId.get(node.fileId) || "") === sectorContext.sharedSectorId,
  ).length;

  return {
    targetDeviation: {
      p50: percentile(deviations, 0.5),
      p90: percentile(deviations, 0.9),
      p95,
      p99: percentile(deviations, 0.99),
      max: deviations[deviations.length - 1] || 0,
    },
    outlierCount,
    overlapRatio: pairCount > 0 ? overlapCount / pairCount : 0,
    edgeLengthVariance: variance(edgeLengths),
    sectorAssignedRatio: nonRootNodes.length > 0 ? 1 : 0,
    sharedRatio: nonRootNodes.length > 0 ? sharedCount / nonRootNodes.length : 0,
    nodeCount: traversal.nodes.length,
    edgeCount: traversal.edges.length,
  };
}

function improvementPercent(from, to) {
  if (!Number.isFinite(from) || from === 0) return 0;
  return ((from - to) / from) * 100;
}

function formatNumber(value, digits = 2) {
  return Number(value || 0).toFixed(digits);
}

function printMetricBlock(label, metrics) {
  process.stdout.write(
    `${label}: target-dev p50=${formatNumber(metrics.targetDeviation.p50)} p90=${formatNumber(metrics.targetDeviation.p90)} p95=${formatNumber(metrics.targetDeviation.p95)} p99=${formatNumber(metrics.targetDeviation.p99)} max=${formatNumber(metrics.targetDeviation.max)}\n`,
  );
  process.stdout.write(
    `${label}: outliers=${metrics.outlierCount} overlap=${formatNumber(metrics.overlapRatio * 100, 3)}% edgeVar=${formatNumber(metrics.edgeLengthVariance)} sectorAssigned=${formatNumber(metrics.sectorAssignedRatio * 100, 2)}% shared=${formatNumber(metrics.sharedRatio * 100, 2)}%\n`,
  );
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const repoRoot = resolveRepoRootFromTool(import.meta.url);
  await assertReferenceGraphRouteContract(repoRoot);
  const config = await loadGeneratedPipelineConfig(repoRoot);
  const publicGeneratedRoot = path.join(repoRoot, config.publicGeneratedRoot);

  assert(await exists(publicGeneratedRoot), `missing: ${toPosixPath(publicGeneratedRoot)}`);
  const versions = await listVersionDirs(publicGeneratedRoot, getVersionDirRegex(config));
  assert(versions.length > 0, "no matching version directories under public generated root");
  const selectedVersion = args.version || sortVersionDirNames(versions).at(-1);
  assert(selectedVersion, "failed to resolve version directory");

  const manifestPath = path.join(publicGeneratedRoot, selectedVersion, "viewer-v2", "manifest.json");
  assert(await exists(manifestPath), `missing manifest: ${toPosixPath(manifestPath)}`);
  const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
  const model = buildGraphModel(manifest);
  assert(model.filesSorted.length > 0, "manifest.files is empty");

  const rootFileId = resolveInitialRootFileId(model, args.root);
  assert(rootFileId, "failed to resolve root file id");

  const traversal = traverseGraph(model, rootFileId, args.depth);
  assert(traversal.nodes.length > 0, "traversal produced no nodes");
  const sectorContext = resolveSectorContext(manifest, model, traversal, rootFileId);

  const layoutV1 = buildRadialLayout(traversal, {
    version: "v1",
    sectorByFileId: null,
    sectorOrderById: null,
    sharedSectorId: SHARED_SECTOR_ID,
  });
  const layoutV2 = buildRadialLayout(traversal, {
    version: "v2",
    sectorByFileId: sectorContext.sectorByFileId,
    sectorOrderById: sectorContext.sectorOrderById,
    sharedSectorId: sectorContext.sharedSectorId,
  });

  const stateV1 = runForceSimulation(traversal, layoutV1, rootFileId, sectorContext, "v1");
  const stateV2 = runForceSimulation(traversal, layoutV2, rootFileId, sectorContext, "v2");
  const metricsV1 = computeMetrics(stateV1, traversal, layoutV1, sectorContext);
  const metricsV2 = computeMetrics(stateV2, traversal, layoutV2, sectorContext);

  const p95Improve = improvementPercent(metricsV1.targetDeviation.p95, metricsV2.targetDeviation.p95);
  const maxImprove = improvementPercent(metricsV1.targetDeviation.max, metricsV2.targetDeviation.max);
  const overlapImprove = improvementPercent(metricsV1.overlapRatio, metricsV2.overlapRatio);

  process.stdout.write(
    `[check-refgraph-layout] version=${selectedVersion} root=${rootFileId} depth=${args.depth} nodes=${metricsV1.nodeCount} edges=${metricsV1.edgeCount}\n`,
  );
  printMetricBlock("V1", metricsV1);
  printMetricBlock("V2", metricsV2);
  process.stdout.write(
    `[check-refgraph-layout] delta: p95=${formatNumber(p95Improve, 2)}% max=${formatNumber(maxImprove, 2)}% overlap=${formatNumber(overlapImprove, 2)}% (target: ~25% / ~35% / ~30%)\n`,
  );
  process.stdout.write(
    `[check-refgraph-layout] stability-goal: transition 220ms (runtime), no NaN, fallback ?rg-layout=v1\n`,
  );
}

main().catch((error) => {
  process.stderr.write(`[check-refgraph-layout] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
