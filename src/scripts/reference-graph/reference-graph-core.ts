import type { ReferenceGraphFileEntry, ReferenceGraphManifest } from "./types";

export type GraphDirection = "downstream" | "upstream";
export type GraphFileType = "shader" | "hlsl" | "compute";
export type GraphFileTypeFilter = "all" | GraphFileType;

export type GraphFileMeta = {
  fileId: string;
  fileKey: string;
  routePath: string;
  language: ReferenceGraphFileEntry["language"];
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

export type GraphModel = {
  filesById: Map<string, GraphFileMeta>;
  filesSorted: GraphFileMeta[];
  outgoing: Map<string, AggregatedIncludeEdge[]>;
  incoming: Map<string, AggregatedIncludeEdge[]>;
};

export type TraversedNode = {
  fileId: string;
  depth: number;
};

export type TraversedEdge = {
  source: string;
  target: string;
  count: number;
  // Legacy field name. In practice this now means "secondary dashed edge".
  isCycle: boolean;
};

export type GraphTraversalResult = {
  nodes: TraversedNode[];
  edges: TraversedEdge[];
  truncated: boolean;
};

export type TraverseGraphOptions = {
  maxDepth?: number | null;
};

export type RootRelevanceScore = {
  structural: number;
  sage: number;
  combined: number;
};

export type GraphBounds = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
};

export type PositionedNode = {
  x: number;
  y: number;
  depth: number;
};

export type GraphLayout = {
  positions: Map<string, PositionedNode>;
  bounds: GraphBounds;
};

export const MAX_GRAPH_NODES = 1000;
export const SEARCH_RESULT_LIMIT = 120;
export const INTERACTION_IDLE_MS = 150;

export const NODE_WIDTH = 244;
export const NODE_HEIGHT = 72;

const RADIAL_BASE_RADIUS = 36;
const RADIAL_RING_GAP = 224;
const NODE_X_SPACING = NODE_WIDTH + 54;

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

export function buildGraphModel(manifest: ReferenceGraphManifest): GraphModel {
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

const FILE_TYPE_PRIORITY: Record<GraphFileType, number> = {
  shader: 1,
  compute: 0.82,
  hlsl: 0.68,
};

function splitPathSegments(pathValue: string): string[] {
  return String(pathValue || "")
    .split("/")
    .map((segment) => segment.trim())
    .filter(Boolean);
}

function directoryAffinityScore(aDirectory: string, bDirectory: string): number {
  const aSegments = splitPathSegments(aDirectory.toLowerCase());
  const bSegments = splitPathSegments(bDirectory.toLowerCase());
  const maxLength = Math.max(aSegments.length, bSegments.length);
  if (maxLength === 0) return 1;

  let sharedPrefixLength = 0;
  const compareLength = Math.min(aSegments.length, bSegments.length);
  while (
    sharedPrefixLength < compareLength &&
    aSegments[sharedPrefixLength] === bSegments[sharedPrefixLength]
  ) {
    sharedPrefixLength += 1;
  }

  if (sharedPrefixLength <= 0) return 0;
  const ratio = sharedPrefixLength / maxLength;
  const sameDirBonus = aDirectory === bDirectory ? 0.25 : 0;
  return clamp(ratio + sameDirBonus, 0, 1);
}

function countStrengthScore(count: number): number {
  // Saturates quickly so repeated include count helps but does not dominate.
  return clamp(Math.log1p(Math.max(0, count)) / Math.log(6), 0, 1);
}

function representativeEdgeScore(
  model: GraphModel,
  nodeId: string,
  parentId: string,
  edge: Pick<TraversedEdge, "count">,
): number {
  const nodeMeta = model.filesById.get(nodeId);
  const parentMeta = model.filesById.get(parentId);
  if (!nodeMeta || !parentMeta) {
    return Number.NEGATIVE_INFINITY;
  }

  const directoryScore = directoryAffinityScore(nodeMeta.directory, parentMeta.directory);
  const repeatScore = countStrengthScore(edge.count);
  const typeAffinity = nodeMeta.type === parentMeta.type ? 1 : 0;
  const parentTypeScore = FILE_TYPE_PRIORITY[parentMeta.type];
  const nodeTypeScore = FILE_TYPE_PRIORITY[nodeMeta.type];

  return (
    directoryScore * 0.48 +
    repeatScore * 0.22 +
    typeAffinity * 0.16 +
    parentTypeScore * 0.09 +
    nodeTypeScore * 0.05
  );
}

type RepresentativeCandidate = {
  edgeIndex: number;
  parentId: string;
};

function compareRepresentativeCandidates(
  a: RepresentativeCandidate,
  b: RepresentativeCandidate,
  edges: TraversedEdge[],
): number {
  const edgeA = edges[a.edgeIndex];
  const edgeB = edges[b.edgeIndex];
  if (edgeA.count !== edgeB.count) return edgeB.count - edgeA.count;
  if (edgeA.source !== edgeB.source) return edgeA.source.localeCompare(edgeB.source);
  return edgeA.target.localeCompare(edgeB.target);
}

function selectPrimaryEdgeIndexes(
  model: GraphModel,
  rootFileId: string,
  edges: TraversedEdge[],
  depthById: Map<string, number>,
): Set<number> {
  const candidatesByNode = new Map<string, RepresentativeCandidate[]>();

  const pushCandidate = (nodeId: string, parentId: string, edgeIndex: number): void => {
    if (nodeId === rootFileId) return;
    const list = candidatesByNode.get(nodeId);
    if (list) {
      list.push({ edgeIndex, parentId });
      return;
    }
    candidatesByNode.set(nodeId, [{ edgeIndex, parentId }]);
  };

  for (let edgeIndex = 0; edgeIndex < edges.length; edgeIndex += 1) {
    const edge = edges[edgeIndex];
    const sourceDepth = depthById.get(edge.source);
    const targetDepth = depthById.get(edge.target);
    if (sourceDepth === undefined || targetDepth === undefined) continue;

    // Candidate parent relation is based on adjacent BFS layers, independent of edge orientation.
    if (targetDepth === sourceDepth + 1) {
      pushCandidate(edge.target, edge.source, edgeIndex);
      continue;
    }
    if (sourceDepth === targetDepth + 1) {
      pushCandidate(edge.source, edge.target, edgeIndex);
    }
  }

  const selected = new Set<number>();
  for (const [nodeId, candidates] of candidatesByNode.entries()) {
    let bestCandidate: RepresentativeCandidate | null = null;
    let bestScore = Number.NEGATIVE_INFINITY;
    for (const candidate of candidates) {
      const edge = edges[candidate.edgeIndex];
      const score = representativeEdgeScore(model, nodeId, candidate.parentId, edge);
      if (score > bestScore + 1e-9) {
        bestCandidate = candidate;
        bestScore = score;
        continue;
      }
      if (Math.abs(score - bestScore) > 1e-9 || !bestCandidate) {
        continue;
      }
      if (compareRepresentativeCandidates(candidate, bestCandidate, edges) < 0) {
        bestCandidate = candidate;
      }
    }

    if (bestCandidate) {
      selected.add(bestCandidate.edgeIndex);
    }
  }

  return selected;
}

export function getSearchMatches(
  model: GraphModel,
  searchQuery: string,
  fileTypeFilter: GraphFileTypeFilter,
): GraphFileMeta[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  return model.filesSorted
    .filter((file) => matchesFileTypeFilter(file.type, fileTypeFilter))
    .map((file) => ({
      file,
      score: scoreFileMatch(file, normalizedQuery),
    }))
    .filter((entry) => entry.score >= 0)
    .sort((a, b) => b.score - a.score || a.file.fileId.localeCompare(b.file.fileId))
    .map((entry) => entry.file);
}

export function traverseGraph(
  model: GraphModel,
  rootFileId: string,
  direction: GraphDirection,
  options?: TraverseGraphOptions,
): GraphTraversalResult {
  const maxDepth =
    typeof options?.maxDepth === "number" && Number.isFinite(options.maxDepth)
      ? Math.max(0, Math.floor(options.maxDepth))
      : null;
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
    if (maxDepth !== null && depth >= maxDepth) {
      continue;
    }

    const neighbors =
      direction === "downstream"
        ? model.outgoing.get(currentId) || []
        : model.incoming.get(currentId) || [];

    for (const edge of neighbors) {
      const nextId = direction === "downstream" ? edge.target : edge.source;
      const edgeSource = direction === "downstream" ? currentId : nextId;
      const edgeTarget = direction === "downstream" ? nextId : currentId;
      const nextDepth = depth + 1;
      if (maxDepth !== null && nextDepth > maxDepth) {
        continue;
      }
      if (!model.filesById.has(nextId)) {
        continue;
      }

      const alreadyVisited = visited.has(nextId);
      if (!alreadyVisited && visited.size >= MAX_GRAPH_NODES) {
        truncated = true;
        continue;
      }

      edges.push({
        source: edgeSource,
        target: edgeTarget,
        count: edge.count,
        isCycle: true,
      });

      if (alreadyVisited) {
        continue;
      }

      visited.add(nextId);
      depthById.set(nextId, nextDepth);
      queue.push(nextId);
    }
  }

  // Keep BFS for depth stability, then classify representative (solid) edges per node.
  const primaryEdgeIndexes = selectPrimaryEdgeIndexes(model, rootFileId, edges, depthById);
  const classifiedEdges = edges.map((edge, edgeIndex) => ({
    ...edge,
    isCycle: !primaryEdgeIndexes.has(edgeIndex),
  }));

  const nodes = [...depthById.entries()]
    .map(([fileId, depth]) => ({ fileId, depth }))
    .sort((a, b) => a.depth - b.depth || a.fileId.localeCompare(b.fileId));

  classifiedEdges.sort((a, b) => {
    if (a.source !== b.source) return a.source.localeCompare(b.source);
    if (a.target !== b.target) return a.target.localeCompare(b.target);
    return a.count - b.count;
  });

  return {
    nodes,
    edges: classifiedEdges,
    truncated,
  };
}

function normalizeVector(values: number[]): number[] {
  const norm = Math.hypot(...values);
  if (norm <= 1e-9) {
    return values.map(() => 0);
  }
  return values.map((value) => value / norm);
}

function dotProduct(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length);
  let sum = 0;
  for (let i = 0; i < n; i += 1) {
    sum += a[i] * b[i];
  }
  return sum;
}

export function computeRootRelevanceScores(
  traversal: GraphTraversalResult,
  rootFileId: string,
  steps = 2,
): Map<string, RootRelevanceScore> {
  const scoreByFileId = new Map<string, RootRelevanceScore>();
  if (traversal.nodes.length === 0) {
    return scoreByFileId;
  }

  const depthById = new Map<string, number>();
  const outCountById = new Map<string, number>();
  const inCountById = new Map<string, number>();
  let maxDepth = 0;

  for (const node of traversal.nodes) {
    depthById.set(node.fileId, node.depth);
    maxDepth = Math.max(maxDepth, node.depth);
  }

  for (const edge of traversal.edges) {
    outCountById.set(edge.source, (outCountById.get(edge.source) || 0) + edge.count);
    inCountById.set(edge.target, (inCountById.get(edge.target) || 0) + edge.count);
  }

  let maxOut = 0;
  let maxIn = 0;
  for (const fileId of depthById.keys()) {
    maxOut = Math.max(maxOut, outCountById.get(fileId) || 0);
    maxIn = Math.max(maxIn, inCountById.get(fileId) || 0);
  }

  const adjacency = buildUndirectedAdjacency(traversal.edges);
  const baseFeatureById = new Map<string, number[]>();
  for (const fileId of depthById.keys()) {
    const depth = depthById.get(fileId) || 0;
    const depthNorm = maxDepth <= 0 ? 1 : 1 - depth / maxDepth;
    const outNorm = maxOut <= 0 ? 0 : (outCountById.get(fileId) || 0) / maxOut;
    const inNorm = maxIn <= 0 ? 0 : (inCountById.get(fileId) || 0) / maxIn;
    const rootBias = fileId === rootFileId ? 1 : 0;
    baseFeatureById.set(fileId, [depthNorm, outNorm, inNorm, rootBias]);
  }

  let embeddingById = new Map<string, number[]>();
  for (const [fileId, features] of baseFeatureById.entries()) {
    embeddingById.set(fileId, normalizeVector(features));
  }

  const iterSteps = Math.max(1, Math.floor(steps));
  for (let step = 0; step < iterSteps; step += 1) {
    const nextEmbeddings = new Map<string, number[]>();
    for (const fileId of depthById.keys()) {
      const self = embeddingById.get(fileId) || [0, 0, 0, 0];
      const neighbors = adjacency.get(fileId) || [];

      const neighborMean = [0, 0, 0, 0];
      if (neighbors.length > 0) {
        for (const neighborId of neighbors) {
          const neighborEmb = embeddingById.get(neighborId) || [0, 0, 0, 0];
          for (let k = 0; k < neighborMean.length; k += 1) {
            neighborMean[k] += neighborEmb[k];
          }
        }
        for (let k = 0; k < neighborMean.length; k += 1) {
          neighborMean[k] /= neighbors.length;
        }
      }

      const mixed = [0, 0, 0, 0];
      for (let k = 0; k < mixed.length; k += 1) {
        mixed[k] = self[k] * 0.58 + neighborMean[k] * 0.42;
      }
      if (fileId === rootFileId) {
        mixed[3] += 0.08;
      }
      nextEmbeddings.set(fileId, normalizeVector(mixed));
    }
    embeddingById = nextEmbeddings;
  }

  const rootEmbedding = embeddingById.get(rootFileId) || [1, 0, 0, 1];
  for (const [fileId, features] of baseFeatureById.entries()) {
    const depthNorm = features[0];
    const outNorm = features[1];
    const inNorm = features[2];
    const structural = clamp(depthNorm * 0.56 + outNorm * 0.22 + inNorm * 0.22, 0, 1);

    const embedding = embeddingById.get(fileId) || [0, 0, 0, 0];
    const cosine = dotProduct(rootEmbedding, embedding);
    const sage = clamp((cosine + 1) * 0.5, 0, 1);

    let combined = clamp(structural * 0.55 + sage * 0.45, 0, 1);
    if (fileId === rootFileId) {
      combined = 1;
    }

    scoreByFileId.set(fileId, {
      structural,
      sage,
      combined,
    });
  }

  return scoreByFileId;
}

function normalizeAngle(angle: number): number {
  const twoPi = Math.PI * 2;
  let normalized = angle;
  while (normalized <= -Math.PI) normalized += twoPi;
  while (normalized > Math.PI) normalized -= twoPi;
  return normalized;
}

function alignAngleNear(targetAngle: number, referenceAngle: number): number {
  const twoPi = Math.PI * 2;
  let aligned = targetAngle;
  while (aligned - referenceAngle > Math.PI) aligned -= twoPi;
  while (aligned - referenceAngle < -Math.PI) aligned += twoPi;
  return aligned;
}

function circularMean(angles: number[]): number | null {
  if (angles.length === 0) return null;
  let sinSum = 0;
  let cosSum = 0;
  for (const angle of angles) {
    sinSum += Math.sin(angle);
    cosSum += Math.cos(angle);
  }
  if (Math.abs(sinSum) < 1e-9 && Math.abs(cosSum) < 1e-9) {
    return null;
  }
  return Math.atan2(sinSum / angles.length, cosSum / angles.length);
}

export function buildRadialLayout(nodes: TraversedNode[], edges: TraversedEdge[] = []): GraphLayout {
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
  const depthById = new Map<string, number>();
  let maxDepth = 0;
  for (const node of nodes) {
    const list = layerMap.get(node.depth);
    if (list) {
      list.push(node);
    } else {
      layerMap.set(node.depth, [node]);
    }
    depthById.set(node.fileId, node.depth);
    maxDepth = Math.max(maxDepth, node.depth);
  }

  const prevLayerNeighbors = new Map<string, Set<string>>();
  const addPrevLayerNeighbor = (fileId: string, prevId: string): void => {
    const existing = prevLayerNeighbors.get(fileId) || new Set<string>();
    existing.add(prevId);
    prevLayerNeighbors.set(fileId, existing);
  };

  for (const edge of edges) {
    const sourceDepth = depthById.get(edge.source);
    const targetDepth = depthById.get(edge.target);
    if (sourceDepth === undefined || targetDepth === undefined) {
      continue;
    }

    if (targetDepth === sourceDepth + 1) {
      addPrevLayerNeighbor(edge.target, edge.source);
      continue;
    }
    if (sourceDepth === targetDepth + 1) {
      addPrevLayerNeighbor(edge.source, edge.target);
    }
  }

  const positions = new Map<string, PositionedNode>();

  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  const expandBounds = (x: number, y: number): void => {
    minX = Math.min(minX, x - NODE_WIDTH / 2);
    maxX = Math.max(maxX, x + NODE_WIDTH / 2);
    minY = Math.min(minY, y - NODE_HEIGHT / 2);
    maxY = Math.max(maxY, y + NODE_HEIGHT / 2);
  };

  for (let depth = 0; depth <= maxDepth; depth += 1) {
    const layer = (layerMap.get(depth) || []).slice().sort((a, b) => a.fileId.localeCompare(b.fileId));
    if (layer.length === 0) continue;

    if (depth === 0) {
      const rootNode = layer[0];
      positions.set(rootNode.fileId, { x: 0, y: 0, depth: 0 });
      expandBounds(0, 0);
      continue;
    }

    const ordered = layer
      .map((node) => {
        const prevIds = prevLayerNeighbors.get(node.fileId);
        if (!prevIds || prevIds.size === 0) {
          return { node, anchorAngle: null as number | null };
        }

        const parentAngles: number[] = [];
        for (const prevId of prevIds) {
          const prevPos = positions.get(prevId);
          if (!prevPos) continue;
          parentAngles.push(Math.atan2(prevPos.y, prevPos.x));
        }
        return {
          node,
          anchorAngle: circularMean(parentAngles),
        };
      })
      .sort((a, b) => {
        const aHasAnchor = a.anchorAngle !== null;
        const bHasAnchor = b.anchorAngle !== null;
        if (aHasAnchor !== bHasAnchor) {
          return aHasAnchor ? -1 : 1;
        }
        if (!aHasAnchor || !bHasAnchor) {
          return a.node.fileId.localeCompare(b.node.fileId);
        }
        const angleDelta = normalizeAngle((a.anchorAngle as number) - (b.anchorAngle as number));
        if (Math.abs(angleDelta) > 1e-6) return angleDelta;
        return a.node.fileId.localeCompare(b.node.fileId);
      });

    const count = ordered.length;
    const baseRadius = RADIAL_BASE_RADIUS + depth * RADIAL_RING_GAP;
    const requiredRadius =
      count > 1 ? Math.max(baseRadius, (count * NODE_X_SPACING) / (Math.PI * 2)) : baseRadius;
    const radius = requiredRadius;
    const angleStep = count > 1 ? (Math.PI * 2) / count : Math.PI * 2;
    const anchoredStart = ordered.find((entry) => entry.anchorAngle !== null)?.anchorAngle;
    const fallbackStartAngle =
      anchoredStart !== undefined && anchoredStart !== null
        ? normalizeAngle(anchoredStart - angleStep * 0.5)
        : -Math.PI / 2 + (depth % 2 === 0 ? 0 : angleStep * 0.5);

    // Keep 1-depth as classic circular ring.
    // For depth >= 2, bias angles toward parent anchors while keeping arc spacing.
    const layerAngles: number[] = [];
    for (let i = 0; i < count; i += 1) {
      layerAngles.push(fallbackStartAngle + i * angleStep);
    }
    if (depth >= 2 && count > 2) {
      const minGap = Math.min(
        angleStep * 0.96,
        Math.max(angleStep * 0.46, (NODE_X_SPACING * 0.72) / Math.max(1, radius)),
      );
      const lastIndex = count - 1;
      const relaxIterations = 7;

      for (let iter = 0; iter < relaxIterations; iter += 1) {
        for (let i = 0; i < count; i += 1) {
          const anchorAngle = ordered[i].anchorAngle;
          if (anchorAngle === null) continue;
          const anchored = alignAngleNear(anchorAngle, layerAngles[i]);
          layerAngles[i] += (anchored - layerAngles[i]) * 0.52;
        }

        for (let i = 1; i < count; i += 1) {
          const minAllowed = layerAngles[i - 1] + minGap;
          if (layerAngles[i] < minAllowed) {
            layerAngles[i] = minAllowed;
          }
        }

        const maxLast = layerAngles[0] + Math.PI * 2 - minGap;
        const overflow = layerAngles[lastIndex] - maxLast;
        if (overflow > 0) {
          for (let i = 1; i < count; i += 1) {
            layerAngles[i] -= overflow * (i / lastIndex);
          }
        }
      }
    }

    for (let i = 0; i < count; i += 1) {
      const angle = depth >= 2 ? normalizeAngle(layerAngles[i]) : layerAngles[i];
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      positions.set(ordered[i].node.fileId, { x, y, depth });
      expandBounds(x, y);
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

function projectToNodeBoundary(from: PositionedNode, toward: PositionedNode): { x: number; y: number } {
  const dx = toward.x - from.x;
  const dy = toward.y - from.y;
  if (dx === 0 && dy === 0) {
    return { x: from.x, y: from.y };
  }

  const halfW = NODE_WIDTH / 2 - 4;
  const halfH = NODE_HEIGHT / 2 - 4;
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);

  if (absDx * halfH > absDy * halfW) {
    const sign = Math.sign(dx) || 1;
    const x = from.x + sign * halfW;
    const y = absDx === 0 ? from.y : from.y + (dy / absDx) * halfW;
    return { x, y };
  }

  const sign = Math.sign(dy) || 1;
  const y = from.y + sign * halfH;
  const x = absDy === 0 ? from.x : from.x + (dx / absDy) * halfH;
  return { x, y };
}

export function edgePath(
  sourcePos: PositionedNode,
  targetPos: PositionedNode,
  isCycle: boolean,
): { path: string; labelX: number; labelY: number } {
  const start = projectToNodeBoundary(sourcePos, targetPos);
  const end = projectToNodeBoundary(targetPos, sourcePos);
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.hypot(dx, dy) || 1;

  const nx = -dy / length;
  const ny = dx / length;
  const curvature = isCycle
    ? Math.min(208, 88 + length * 0.24)
    : Math.min(124, 26 + length * 0.14);
  const orientation = isCycle ? 1 : sourcePos.depth <= targetPos.depth ? 1 : -1;

  const cx = (start.x + end.x) / 2 + nx * curvature * orientation;
  const cy = (start.y + end.y) / 2 + ny * curvature * orientation;

  const labelX = start.x * 0.25 + cx * 0.5 + end.x * 0.25;
  const labelY = start.y * 0.25 + cy * 0.5 + end.y * 0.25;

  const path = `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
  return { path, labelX, labelY };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function truncateMiddle(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;
  const side = Math.max(1, Math.floor((maxLength - 3) / 2));
  return `${value.slice(0, side)}...${value.slice(-side)}`;
}

export function withLocalePrefix(routePath: string): string {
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

export function buildUndirectedAdjacency(edges: TraversedEdge[]): Map<string, string[]> {
  const adjacency = new Map<string, Set<string>>();
  for (const edge of edges) {
    const sourceSet = adjacency.get(edge.source) ?? new Set<string>();
    sourceSet.add(edge.target);
    adjacency.set(edge.source, sourceSet);

    const targetSet = adjacency.get(edge.target) ?? new Set<string>();
    targetSet.add(edge.source);
    adjacency.set(edge.target, targetSet);
  }

  const normalized = new Map<string, string[]>();
  for (const [nodeId, neighbors] of adjacency.entries()) {
    normalized.set(nodeId, [...neighbors].sort((a, b) => a.localeCompare(b)));
  }
  return normalized;
}

const DRAG_DEPTH_WEIGHTS = [1, 0.24, 0.12, 0.06];

export function buildDragInfluenceMap(
  adjacency: Map<string, string[]>,
  startFileId: string,
  maxDepth = 3,
): Map<string, number> {
  const influence = new Map<string, number>();
  const visited = new Set<string>();
  const queue: Array<{ fileId: string; depth: number }> = [{ fileId: startFileId, depth: 0 }];

  influence.set(startFileId, 1);
  visited.add(startFileId);

  let head = 0;
  while (head < queue.length) {
    const current = queue[head];
    head += 1;

    if (current.depth >= maxDepth) {
      continue;
    }

    const neighbors = adjacency.get(current.fileId) || [];
    for (const neighbor of neighbors) {
      if (visited.has(neighbor)) continue;
      visited.add(neighbor);

      const depth = current.depth + 1;
      const weight =
        DRAG_DEPTH_WEIGHTS[depth] ??
        Math.max(0.03, DRAG_DEPTH_WEIGHTS[DRAG_DEPTH_WEIGHTS.length - 1] / (depth + 1));
      influence.set(neighbor, weight);
      queue.push({ fileId: neighbor, depth });
    }
  }

  return influence;
}
