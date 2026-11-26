import { comparePackageOrder } from "../../lib/package-order.mjs";
import type { ReferenceGraphFileEntry, ReferenceGraphManifest } from "./types";
import {
  detectLocaleFromPathname,
  withLocalePrefixByCode,
} from "../../lib/locale-routing";

export type GraphDirection = "downstream" | "upstream";
export type GraphFileType = "shader" | "hlsl" | "compute";
export type GraphFileTypeFilter = "all" | GraphFileType;

export type GraphFileMeta = {
  fileId: string;
  fileKey: string;
  displayPath: string;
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
  // V2 hint: preserve include-context signals so representative-edge scoring can use manifest semantics.
  kindCounts: {
    include: number;
    includeWithPragmas: number;
  };
  languageContextCounts: {
    hlsl: number;
    embeddedHlsl: number;
    shaderlab: number;
  };
  lineStats: {
    min: number;
    max: number;
    samples: number[];
  };
};

export type GraphModel = {
  filesById: Map<string, GraphFileMeta>;
  filesSorted: GraphFileMeta[];
  filesByType: Record<GraphFileTypeFilter, GraphFileMeta[]>;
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
  // V2 hint: near-tie secondary primary edge rendered as thin solid (not dashed reference).
  isAuxiliaryPrimary?: boolean;
};

export type GraphTraversalResult = {
  nodes: TraversedNode[];
  edges: TraversedEdge[];
  truncated: boolean;
};

export type TraverseGraphOptions = {
  maxDepth?: number | null;
  traversalMode?: TraverseGraphMode;
  representativeHints?: RepresentativeHints;
  previousPrimaryByChild?: Map<string, string>;
  excludedFileIds?: Set<string> | readonly string[] | null;
  allowedFileIds?: Set<string> | readonly string[] | null;
  // V2 hint: fallback toggle for quick regression checks (`?rg-primary=legacy`).
  enableRepresentativeV2?: boolean;
};

export type TraverseGraphMode = "bfs" | "dfs";

export type RepresentativeHints = {
  sectorByFileId?: Map<string, string> | Record<string, string> | null;
  sharedSectorId?: string;
  rootType?: GraphFileType;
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

export type RadialLayoutVersion = "v1" | "v2";

export type BuildRadialLayoutOptions = {
  version?: RadialLayoutVersion;
  // V2 hint: sector mapping drives deterministic block ordering inside each depth ring.
  sectorByFileId?: Map<string, string> | Record<string, string> | null;
  sectorOrderById?: Map<string, number> | Record<string, number> | null;
  sharedSectorId?: string;
};

type ResolvedRadialLayoutOptions = {
  version: RadialLayoutVersion;
  sectorByFileId: Map<string, string> | null;
  sectorOrderById: Map<string, number> | null;
  sharedSectorId: string;
};

export const MAX_GRAPH_NODES = 1000;
export const SEARCH_RESULT_LIMIT = 120;
export const INTERACTION_IDLE_MS = 150;

export const NODE_WIDTH = 244;
export const NODE_HEIGHT = 72;
const GRAPH_SEARCH_CACHE_LIMIT = 64;

const RADIAL_BASE_RADIUS = 36;
const RADIAL_RING_GAP = 224;
const NODE_X_SPACING = NODE_WIDTH + 54;
const SECTOR_FALLBACK_ID = "__default__";
const SHARED_SECTOR_FALLBACK_ID = "__shared__";
const LAYER_PLACEMENT_MIN_CENTER_X = NODE_WIDTH * 1.04;
const LAYER_PLACEMENT_MIN_CENTER_Y = NODE_HEIGHT * 1.0;
const LAYER_PLACEMENT_SOFT_CENTER_X = NODE_WIDTH * 1.6;
const LAYER_PLACEMENT_SOFT_CENTER_Y = NODE_HEIGHT * 1.65;
const LAYER_PLACEMENT_RADIAL_OFFSET = clamp(RADIAL_RING_GAP * 0.2, 28, 72);
const RING_GAP_MIN_FACTOR = 0.64;
const RING_GAP_DEEP_START = 3;
const RING_GAP_DEEP_FULL = 8;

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

function toStringMap(
  value: Map<string, string> | Record<string, string> | null | undefined,
): Map<string, string> | null {
  if (!value) return null;
  if (value instanceof Map) return value;

  const mapped = new Map<string, string>();
  for (const [key, mapValue] of Object.entries(value)) {
    const normalizedKey = String(key || "").trim();
    const normalizedValue = String(mapValue || "").trim();
    if (!normalizedKey || !normalizedValue) continue;
    mapped.set(normalizedKey, normalizedValue);
  }
  return mapped.size > 0 ? mapped : null;
}

function toNumberMap(
  value: Map<string, number> | Record<string, number> | null | undefined,
): Map<string, number> | null {
  if (!value) return null;
  if (value instanceof Map) return value;

  const mapped = new Map<string, number>();
  for (const [key, mapValue] of Object.entries(value)) {
    const normalizedKey = String(key || "").trim();
    if (!normalizedKey) continue;
    const normalizedValue = Number(mapValue);
    if (!Number.isFinite(normalizedValue)) continue;
    mapped.set(normalizedKey, normalizedValue);
  }
  return mapped.size > 0 ? mapped : null;
}

function resolveRadialLayoutOptions(options?: BuildRadialLayoutOptions): ResolvedRadialLayoutOptions {
  // V2 hint: default to v2 and only drop to v1 when explicitly requested.
  const version = options?.version === "v1" ? "v1" : "v2";
  return {
    version,
    sectorByFileId: toStringMap(options?.sectorByFileId),
    sectorOrderById: toNumberMap(options?.sectorOrderById),
    sharedSectorId: String(options?.sharedSectorId || SHARED_SECTOR_FALLBACK_ID),
  };
}

function resolveNodeSectorId(
  options: ResolvedRadialLayoutOptions,
  fileId: string,
): string {
  const sectorByFileId = options.sectorByFileId;
  if (!sectorByFileId) {
    return SECTOR_FALLBACK_ID;
  }
  const sector = String(sectorByFileId.get(fileId) || "").trim();
  return sector || SECTOR_FALLBACK_ID;
}

function resolveNodeSectorRank(
  options: ResolvedRadialLayoutOptions,
  sectorId: string,
): number {
  const orderMap = options.sectorOrderById;
  if (!orderMap) return Number.MAX_SAFE_INTEGER;
  const rank = orderMap.get(sectorId);
  return Number.isFinite(rank) ? Number(rank) : Number.MAX_SAFE_INTEGER;
}

// Select outgoing/incoming edge bucket by current traversal direction.
function getTraversalNeighbors(
  model: GraphModel,
  currentId: string,
  direction: GraphDirection,
): AggregatedIncludeEdge[] {
  return direction === "downstream" ? model.outgoing.get(currentId) || [] : model.incoming.get(currentId) || [];
}

// Normalize a directional edge into canonical {source -> target} traversal output.
function resolveTraversalEdge(
  currentId: string,
  edge: AggregatedIncludeEdge,
  direction: GraphDirection,
): { nextId: string; edgeSource: string; edgeTarget: string } {
  if (direction === "downstream") {
    return {
      nextId: edge.target,
      edgeSource: currentId,
      edgeTarget: edge.target,
    };
  }
  return {
    nextId: edge.source,
    edgeSource: edge.source,
    edgeTarget: currentId,
  };
}

// Normalize manifest files/includes into fast lookup indexes used by traversal and layout.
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
      displayPath: String(entry.displayPath || ""),
      language: entry.language,
      type: inferGraphFileType(fileId),
      basename,
      directory,
      searchText: `${fileId} ${String(entry.displayPath || "")}`.toLowerCase(),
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
    const kindKey = rawEdge.kind === "include_with_pragmas" ? "includeWithPragmas" : "include";
    const languageContextKey =
      rawEdge.languageContext === "embedded-hlsl"
        ? "embeddedHlsl"
        : rawEdge.languageContext === "shaderlab"
          ? "shaderlab"
          : "hlsl";
    const includeLine = Number(rawEdge.range?.start?.line);
    const existing = pairCounts.get(key);
    if (existing) {
      existing.count += 1;
      existing.kindCounts[kindKey] += 1;
      existing.languageContextCounts[languageContextKey] += 1;
      if (Number.isFinite(includeLine)) {
        const line = Math.max(1, Math.floor(includeLine));
        existing.lineStats.min = Math.min(existing.lineStats.min, line);
        existing.lineStats.max = Math.max(existing.lineStats.max, line);
        if (existing.lineStats.samples.length < 8) {
          existing.lineStats.samples.push(line);
        }
      }
      continue;
    }
    const initialLine = Number.isFinite(includeLine) ? Math.max(1, Math.floor(includeLine)) : 0;
    pairCounts.set(key, {
      source,
      target,
      count: 1,
      kindCounts: {
        include: kindKey === "include" ? 1 : 0,
        includeWithPragmas: kindKey === "includeWithPragmas" ? 1 : 0,
      },
      languageContextCounts: {
        hlsl: languageContextKey === "hlsl" ? 1 : 0,
        embeddedHlsl: languageContextKey === "embeddedHlsl" ? 1 : 0,
        shaderlab: languageContextKey === "shaderlab" ? 1 : 0,
      },
      lineStats: {
        min: initialLine > 0 ? initialLine : Number.POSITIVE_INFINITY,
        max: initialLine > 0 ? initialLine : 0,
        samples: initialLine > 0 ? [initialLine] : [],
      },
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

  const filesSorted = [...filesById.values()].sort((a, b) => comparePackageOrder(a.fileId, b.fileId) || a.fileId.localeCompare(b.fileId));
  const filesByType: Record<GraphFileTypeFilter, GraphFileMeta[]> = {
    all: filesSorted,
    shader: [],
    hlsl: [],
    compute: [],
  };
  for (const file of filesSorted) {
    filesByType[file.type].push(file);
  }
  return {
    filesById,
    filesSorted,
    filesByType,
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

type GraphSearchCacheBucket = {
  lastQuery: string;
  lastMatches: GraphFileMeta[];
  exact: Map<string, GraphFileMeta[]>;
};

const graphSearchCacheByModel = new WeakMap<GraphModel, Map<GraphFileTypeFilter, GraphSearchCacheBucket>>();

function getGraphSearchCache(
  model: GraphModel,
  filter: GraphFileTypeFilter,
): GraphSearchCacheBucket {
  const byFilter = graphSearchCacheByModel.get(model) || new Map<GraphFileTypeFilter, GraphSearchCacheBucket>();
  if (!graphSearchCacheByModel.has(model)) {
    graphSearchCacheByModel.set(model, byFilter);
  }
  const existing = byFilter.get(filter);
  if (existing) return existing;
  const created: GraphSearchCacheBucket = {
    lastQuery: "",
    lastMatches: [],
    exact: new Map<string, GraphFileMeta[]>(),
  };
  byFilter.set(filter, created);
  return created;
}

function cacheExactGraphSearch(
  cache: GraphSearchCacheBucket,
  key: string,
  matches: GraphFileMeta[],
): void {
  if (cache.exact.has(key)) {
    cache.exact.delete(key);
  }
  cache.exact.set(key, matches);
  while (cache.exact.size > GRAPH_SEARCH_CACHE_LIMIT) {
    const first = cache.exact.keys().next().value;
    if (!first) break;
    cache.exact.delete(first);
  }
}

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

function representativeEdgeScoreLegacy(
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

type RepresentativeSelection = {
  primaryEdgeIndexes: Set<number>;
  auxiliaryEdgeIndexes: Set<number>;
  primaryParentByChild: Map<string, string>;
};

type GraphRole =
  | "core"
  | "api"
  | "input"
  | "lighting"
  | "material"
  | "shadow"
  | "postfx"
  | "utility"
  | "entry-shader";

type RepresentativeWeightProfile = {
  pass: number;
  role: number;
  dir: number;
  count: number;
  specificity: number;
  language: number;
  hub: number;
};

type ResolvedRepresentativeHints = {
  sectorByFileId: Map<string, string> | null;
  sharedSectorId: string;
  rootType: GraphFileType;
};

type ScoredRepresentativeCandidate = RepresentativeCandidate & {
  score: number;
  parentRole: GraphRole;
};

const REPRESENTATIVE_HYSTERESIS_MARGIN = 0.11;
const AUXILIARY_PRIMARY_NEAR_TIE_RATIO = 0.94;
// V2 hint: keep hub penalty static/deterministic so score changes are predictable across runs.
const STATIC_HUB_PATTERNS: RegExp[] = [/\/shaderlibrary\/api\//i, /\/core\.hlsl$/i, /\/common\.hlsl$/i];

const ROLE_PARENT_COMPATIBILITY: Record<GraphRole, Partial<Record<GraphRole, number>>> = {
  "entry-shader": {
    material: 1,
    input: 0.92,
    lighting: 0.9,
    shadow: 0.84,
    core: 0.8,
    api: 0.66,
  },
  material: {
    input: 0.94,
    lighting: 0.9,
    shadow: 0.82,
    core: 0.78,
    api: 0.64,
    utility: 0.58,
  },
  lighting: {
    input: 0.88,
    core: 0.9,
    shadow: 0.82,
    material: 0.72,
    api: 0.7,
    utility: 0.52,
  },
  shadow: {
    input: 0.86,
    core: 0.88,
    lighting: 0.8,
    api: 0.7,
    utility: 0.5,
  },
  input: {
    core: 0.9,
    api: 0.82,
    utility: 0.56,
  },
  core: {
    api: 0.74,
    utility: 0.6,
  },
  api: {
    core: 0.72,
    utility: 0.58,
  },
  postfx: {
    core: 0.86,
    input: 0.78,
    lighting: 0.68,
    utility: 0.6,
  },
  utility: {
    core: 0.62,
    api: 0.58,
    input: 0.54,
  },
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

function compareScoredRepresentativeCandidates(a: ScoredRepresentativeCandidate, b: ScoredRepresentativeCandidate): number {
  if (Math.abs(a.score - b.score) > 1e-9) return b.score - a.score;
  if (a.parentId !== b.parentId) return a.parentId.localeCompare(b.parentId);
  return a.edgeIndex - b.edgeIndex;
}

function isPassSectorId(sectorId: string): boolean {
  return sectorId.startsWith("pass:");
}

function resolveRepresentativeHints(
  model: GraphModel,
  rootFileId: string,
  options?: TraverseGraphOptions,
): ResolvedRepresentativeHints {
  const sectorByFileId = toStringMap(options?.representativeHints?.sectorByFileId);
  const rootMeta = model.filesById.get(rootFileId);
  return {
    sectorByFileId,
    sharedSectorId: String(options?.representativeHints?.sharedSectorId || SHARED_SECTOR_FALLBACK_ID),
    rootType: options?.representativeHints?.rootType || rootMeta?.type || "hlsl",
  };
}

function inferGraphRole(file: GraphFileMeta): GraphRole {
  const normalizedPath = `${file.directory}/${file.basename}`.toLowerCase();
  if (file.type === "shader") return "entry-shader";
  if (normalizedPath.includes("/shaderlibrary/api/")) return "api";
  if (normalizedPath.endsWith("/core.hlsl") || normalizedPath.includes("/shaderlibrary/core/")) return "core";
  if (normalizedPath.includes("/postprocessing/") || normalizedPath.includes("postprocess")) return "postfx";
  if (normalizedPath.includes("input")) return "input";
  if (normalizedPath.includes("light") || normalizedPath.includes("brdf") || normalizedPath.includes("illumination")) {
    return "lighting";
  }
  if (normalizedPath.includes("shadow")) return "shadow";
  if (
    normalizedPath.includes("material") ||
    normalizedPath.includes("surface") ||
    normalizedPath.endsWith("/lit.hlsl") ||
    normalizedPath.includes("litinput")
  ) {
    return "material";
  }
  if (normalizedPath.includes("common") || normalizedPath.includes("utility")) return "utility";
  return "utility";
}

function resolveRoleCompatibilityScore(childRole: GraphRole, parentRole: GraphRole): number {
  if (childRole === parentRole) return 1;
  const mapped = ROLE_PARENT_COMPATIBILITY[childRole][parentRole];
  if (typeof mapped === "number") return mapped;
  if (childRole === "utility" || parentRole === "utility") return 0.46;
  return 0.24;
}

function isStaticHubFile(fileId: string): boolean {
  const normalized = String(fileId || "").replace(/\\/g, "/").toLowerCase();
  return STATIC_HUB_PATTERNS.some((pattern) => pattern.test(normalized));
}

function resolveIncludeObservationCount(edge: AggregatedIncludeEdge): number {
  return edge.kindCounts.include + edge.kindCounts.includeWithPragmas;
}

function resolveLanguageSignal(edge: AggregatedIncludeEdge): number {
  const totalContextCount =
    edge.languageContextCounts.hlsl +
    edge.languageContextCounts.embeddedHlsl +
    edge.languageContextCounts.shaderlab;
  if (totalContextCount <= 0) return 0;
  const contextScore =
    (edge.languageContextCounts.hlsl * 0.62 +
      edge.languageContextCounts.embeddedHlsl * 1 +
      edge.languageContextCounts.shaderlab * 0.84) /
    totalContextCount;
  const pragmaRatio =
    edge.kindCounts.includeWithPragmas / Math.max(1, resolveIncludeObservationCount(edge));
  return clamp(contextScore * 0.72 + pragmaRatio * 0.28, 0, 1);
}

function resolvePassMatchScore(
  childId: string,
  parentId: string,
  hints: ResolvedRepresentativeHints,
): number {
  const sectorByFileId = hints.sectorByFileId;
  if (!sectorByFileId) return 0;
  const childSectorId = String(sectorByFileId.get(childId) || "");
  const parentSectorId = String(sectorByFileId.get(parentId) || "");
  if (!childSectorId || !parentSectorId) return 0;
  if (isPassSectorId(childSectorId)) {
    return parentSectorId === childSectorId ? 1 : 0;
  }
  if (childSectorId === hints.sharedSectorId) {
    return isPassSectorId(parentSectorId) ? 0.7 : 0;
  }
  return 0;
}

function resolveSpecificityScore(model: GraphModel, parentId: string): number {
  const parentOutDegree = model.outgoing.get(parentId)?.length ?? 0;
  return 1 / (1 + Math.log1p(Math.max(0, parentOutDegree)));
}

function resolveRepresentativeProfile(rootType: GraphFileType): RepresentativeWeightProfile {
  if (rootType === "shader") {
    return {
      pass: 0.34,
      role: 0.2,
      dir: 0.11,
      count: 0.1,
      specificity: 0.09,
      language: 0.16,
      hub: 0.24,
    };
  }
  return {
    pass: 0.06,
    role: 0.18,
    dir: 0.24,
    count: 0.18,
    specificity: 0.2,
    language: 0.14,
    hub: 0.22,
  };
}

function representativeEdgeScoreV2(
  model: GraphModel,
  nodeId: string,
  parentId: string,
  edge: AggregatedIncludeEdge,
  hints: ResolvedRepresentativeHints,
  roleByFileId: Map<string, GraphRole>,
): number {
  const nodeMeta = model.filesById.get(nodeId);
  const parentMeta = model.filesById.get(parentId);
  if (!nodeMeta || !parentMeta) {
    return Number.NEGATIVE_INFINITY;
  }

  const profile = resolveRepresentativeProfile(hints.rootType);
  const childRole = roleByFileId.get(nodeId) || inferGraphRole(nodeMeta);
  const parentRole = roleByFileId.get(parentId) || inferGraphRole(parentMeta);
  const passMatch = resolvePassMatchScore(nodeId, parentId, hints);
  const roleCompat = resolveRoleCompatibilityScore(childRole, parentRole);
  const dirAffinity = directoryAffinityScore(nodeMeta.directory, parentMeta.directory);
  const countScore = countStrengthScore(edge.count);
  const specificity = resolveSpecificityScore(model, parentId);
  const languageSignal = resolveLanguageSignal(edge);
  const hubPenalty = isStaticHubFile(parentId) ? 1 : 0;

  return (
    passMatch * profile.pass +
    roleCompat * profile.role +
    dirAffinity * profile.dir +
    countScore * profile.count +
    specificity * profile.specificity +
    languageSignal * profile.language -
    hubPenalty * profile.hub
  );
}

function buildRepresentativeCandidatesByNode(
  rootFileId: string,
  edges: TraversedEdge[],
  depthById: Map<string, number>,
): Map<string, RepresentativeCandidate[]> {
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

    if (targetDepth === sourceDepth + 1) {
      pushCandidate(edge.target, edge.source, edgeIndex);
      continue;
    }
    if (sourceDepth === targetDepth + 1) {
      pushCandidate(edge.source, edge.target, edgeIndex);
    }
  }

  return candidatesByNode;
}

function filterPassPriorityCandidates(
  nodeId: string,
  candidates: RepresentativeCandidate[],
  hints: ResolvedRepresentativeHints,
): RepresentativeCandidate[] {
  if (hints.rootType !== "shader" || !hints.sectorByFileId || candidates.length <= 1) {
    return candidates;
  }

  const childSectorId = String(hints.sectorByFileId.get(nodeId) || "");
  if (!childSectorId) return candidates;

  if (isPassSectorId(childSectorId)) {
    // Depth1 shader include children should prefer exact pass-aligned parents when available.
    const exactPassMatches = candidates.filter((candidate) => {
      return String(hints.sectorByFileId?.get(candidate.parentId) || "") === childSectorId;
    });
    if (exactPassMatches.length > 0) {
      return exactPassMatches;
    }
  }

  if (childSectorId === hints.sharedSectorId) {
    // Shared-sector children still prefer pass parents over package-only parents.
    const passParents = candidates.filter((candidate) => {
      const parentSectorId = String(hints.sectorByFileId?.get(candidate.parentId) || "");
      return isPassSectorId(parentSectorId);
    });
    if (passParents.length > 0) {
      return passParents;
    }
  }

  return candidates;
}

function buildPrimaryParentByChildFromIndexes(
  selectedIndexes: Set<number>,
  edges: TraversedEdge[],
  depthById: Map<string, number>,
): Map<string, string> {
  const primaryParentByChild = new Map<string, string>();
  for (const edgeIndex of selectedIndexes) {
    const edge = edges[edgeIndex];
    if (!edge) continue;
    const sourceDepth = depthById.get(edge.source);
    const targetDepth = depthById.get(edge.target);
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

    const existingParentId = primaryParentByChild.get(childId);
    if (!existingParentId || parentId.localeCompare(existingParentId) < 0) {
      primaryParentByChild.set(childId, parentId);
    }
  }
  return primaryParentByChild;
}

function selectPrimaryEdgeIndexesLegacy(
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
      const score = representativeEdgeScoreLegacy(model, nodeId, candidate.parentId, edge);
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

function selectRepresentativeEdgeIndexesV2(
  model: GraphModel,
  rootFileId: string,
  edges: TraversedEdge[],
  depthById: Map<string, number>,
  options?: TraverseGraphOptions,
): RepresentativeSelection {
  const hints = resolveRepresentativeHints(model, rootFileId, options);
  const candidatesByNode = buildRepresentativeCandidatesByNode(rootFileId, edges, depthById);
  const primaryEdgeIndexes = new Set<number>();
  const auxiliaryEdgeIndexes = new Set<number>();
  const primaryParentByChild = new Map<string, string>();
  const roleByFileId = new Map<string, GraphRole>();
  for (const file of model.filesSorted) {
    roleByFileId.set(file.fileId, inferGraphRole(file));
  }

  for (const [nodeId, nodeCandidates] of candidatesByNode.entries()) {
    const preferredCandidates = filterPassPriorityCandidates(nodeId, nodeCandidates, hints);
    const scored: ScoredRepresentativeCandidate[] = [];
    for (const candidate of preferredCandidates) {
      const edge = edges[candidate.edgeIndex];
      if (!edge) continue;
      const aggregateEdge = model.outgoing
        .get(edge.source)
        ?.find((outgoingEdge) => outgoingEdge.target === edge.target);
      if (!aggregateEdge) continue;
      const score = representativeEdgeScoreV2(
        model,
        nodeId,
        candidate.parentId,
        aggregateEdge,
        hints,
        roleByFileId,
      );
      scored.push({
        ...candidate,
        score,
        parentRole: roleByFileId.get(candidate.parentId) || "utility",
      });
    }
    if (scored.length <= 0) continue;

    scored.sort(compareScoredRepresentativeCandidates);
    let primary = scored[0];
    const previousParentId = options?.previousPrimaryByChild?.get(nodeId) || "";
    if (previousParentId && primary.parentId !== previousParentId) {
      const previousCandidate = scored.find((candidate) => candidate.parentId === previousParentId);
      if (previousCandidate) {
        // Hysteresis: avoid frequent parent flips unless newcomer is meaningfully better.
        const replacementThreshold =
          previousCandidate.score + Math.max(0.05, Math.abs(previousCandidate.score)) * REPRESENTATIVE_HYSTERESIS_MARGIN;
        if (primary.score < replacementThreshold) {
          primary = previousCandidate;
        }
      }
    }

    primaryEdgeIndexes.add(primary.edgeIndex);
    primaryParentByChild.set(nodeId, primary.parentId);

    const primaryBaseline = Math.max(0.01, primary.score);
    for (const candidate of scored) {
      if (candidate.parentId === primary.parentId) continue;
      if (candidate.parentRole === primary.parentRole) continue;
      // Near-tie candidate with different role becomes thin solid auxiliary-primary.
      if (candidate.score / primaryBaseline < AUXILIARY_PRIMARY_NEAR_TIE_RATIO) continue;
      auxiliaryEdgeIndexes.add(candidate.edgeIndex);
      break;
    }
  }

  return {
    primaryEdgeIndexes,
    auxiliaryEdgeIndexes,
    primaryParentByChild,
  };
}

function selectRepresentativeEdgeIndexes(
  model: GraphModel,
  rootFileId: string,
  edges: TraversedEdge[],
  depthById: Map<string, number>,
  options?: TraverseGraphOptions,
): RepresentativeSelection {
  if (options?.enableRepresentativeV2 === false) {
    const primaryEdgeIndexes = selectPrimaryEdgeIndexesLegacy(model, rootFileId, edges, depthById);
    return {
      primaryEdgeIndexes,
      auxiliaryEdgeIndexes: new Set<number>(),
      primaryParentByChild: buildPrimaryParentByChildFromIndexes(primaryEdgeIndexes, edges, depthById),
    };
  }
  return selectRepresentativeEdgeIndexesV2(model, rootFileId, edges, depthById, options);
}

export function getSearchMatches(
  model: GraphModel,
  searchQuery: string,
  fileTypeFilter: GraphFileTypeFilter,
): GraphFileMeta[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const cache = getGraphSearchCache(model, fileTypeFilter);
  const cacheKey = `${fileTypeFilter}\u0000${normalizedQuery}`;
  const cached = cache.exact.get(cacheKey);
  if (cached) {
    cache.lastQuery = normalizedQuery;
    cache.lastMatches = cached;
    return cached;
  }

  const baseCandidates =
    // Incremental typing narrows the candidate set monotonically; reuse last match
    // list when query extends the previous query to skip full rescans.
    cache.lastQuery && normalizedQuery.startsWith(cache.lastQuery)
      ? cache.lastMatches
      : (model.filesByType[fileTypeFilter] || model.filesByType.all);

  const matched = baseCandidates
    .filter((file) => matchesFileTypeFilter(file.type, fileTypeFilter))
    .map((file) => ({
      file,
      score: scoreFileMatch(file, normalizedQuery),
    }))
    .filter((entry) => entry.score >= 0)
    .sort((a, b) => b.score - a.score || a.file.fileId.localeCompare(b.file.fileId))
    .map((entry) => entry.file);

  cache.lastQuery = normalizedQuery;
  cache.lastMatches = matched;
  cacheExactGraphSearch(cache, cacheKey, matched);
  return matched;
}

function resolveTraversalMode(options?: TraverseGraphOptions): TraverseGraphMode {
  return options?.traversalMode === "dfs" ? "dfs" : "bfs";
}

// Accept either Set or array-shaped filters so runtime callers can pass lightweight snapshots.
function normalizeFileIdFilter(
  value: Set<string> | readonly string[] | null | undefined,
): Set<string> | null {
  if (!value) return null;
  if (value instanceof Set) return value;
  const normalized = new Set<string>();
  for (const entry of value) {
    const fileId = String(entry || "").trim();
    if (!fileId) continue;
    normalized.add(fileId);
  }
  return normalized.size > 0 ? normalized : null;
}

// Traverse directed includes and classify edges into solid(primary) vs dashed(secondary).
export function traverseGraph(
  model: GraphModel,
  rootFileId: string,
  direction: GraphDirection,
  options?: TraverseGraphOptions,
): GraphTraversalResult {
  const traversalMode = resolveTraversalMode(options);
  const maxDepth =
    typeof options?.maxDepth === "number" && Number.isFinite(options.maxDepth)
      ? Math.max(0, Math.floor(options.maxDepth))
      : null;
  const excludedFileIds = normalizeFileIdFilter(options?.excludedFileIds);
  const allowedFileIds = normalizeFileIdFilter(options?.allowedFileIds);
  const canVisitFile = (fileId: string): boolean => {
    // `allowed` is an optional hard boundary; `excluded` always wins.
    if (excludedFileIds?.has(fileId)) return false;
    if (allowedFileIds && !allowedFileIds.has(fileId)) return false;
    return true;
  };
  const visited = new Set<string>();
  const depthById = new Map<string, number>();
  const frontier: string[] = [];
  const edges: TraversedEdge[] = [];
  let truncated = false;

  if (!model.filesById.has(rootFileId) || !canVisitFile(rootFileId)) {
    return {
      nodes: [],
      edges: [],
      truncated: false,
    };
  }

  visited.add(rootFileId);
  depthById.set(rootFileId, 0);
  frontier.push(rootFileId);

  let head = 0;
  while ((traversalMode === "bfs" && head < frontier.length) || (traversalMode === "dfs" && frontier.length > 0)) {
    const currentId =
      traversalMode === "bfs"
        ? frontier[head]
        : (frontier.pop() as string);
    if (traversalMode === "bfs") {
      head += 1;
    }

    const depth = depthById.get(currentId) || 0;
    if (maxDepth !== null && depth >= maxDepth) {
      continue;
    }

    const neighbors = getTraversalNeighbors(model, currentId, direction);
    // DFS should keep lexical first-neighbor bias, so stack push order is reversed.
    const orderedNeighbors = traversalMode === "dfs" ? neighbors.slice().reverse() : neighbors;

    for (const edge of orderedNeighbors) {
      const { nextId, edgeSource, edgeTarget } = resolveTraversalEdge(currentId, edge, direction);
      const nextDepth = depth + 1;
      if (maxDepth !== null && nextDepth > maxDepth) {
        continue;
      }
      if (!model.filesById.has(nextId)) {
        continue;
      }
      if (!canVisitFile(nextId)) {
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
      frontier.push(nextId);
    }
  }

  // Classify representative edges with V2 context/hub/hysteresis scoring (legacy fallback optional).
  const representativeSelection = selectRepresentativeEdgeIndexes(
    model,
    rootFileId,
    edges,
    depthById,
    options,
  );
  const classifiedEdges = edges.map((edge, edgeIndex) => ({
    ...edge,
    isCycle:
      !representativeSelection.primaryEdgeIndexes.has(edgeIndex) &&
      !representativeSelection.auxiliaryEdgeIndexes.has(edgeIndex),
    isAuxiliaryPrimary: representativeSelection.auxiliaryEdgeIndexes.has(edgeIndex) || undefined,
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

// Compute root-centric relevance with a lightweight GraphSAGE-like neighborhood mixing pass.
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

function symmetricFanOffset(index: number): number {
  if (index <= 0) return 0;
  const step = Math.ceil(index / 2);
  return index % 2 === 1 ? step : -step;
}

function projectHeadingToRingAngle(
  originX: number,
  originY: number,
  headingAngle: number,
  ringRadius: number,
): number | null {
  const dx = Math.cos(headingAngle);
  const dy = Math.sin(headingAngle);

  // Ray-circle intersection: |O + tD| = R, with t > 0.
  const b = 2 * (originX * dx + originY * dy);
  const c = originX * originX + originY * originY - ringRadius * ringRadius;
  const discriminant = b * b - 4 * c;
  if (!Number.isFinite(discriminant) || discriminant < 0) {
    return null;
  }

  const sqrtD = Math.sqrt(discriminant);
  const t1 = (-b - sqrtD) / 2;
  const t2 = (-b + sqrtD) / 2;
  const candidateTs = [t1, t2]
    .filter((value) => Number.isFinite(value) && value > 1e-6)
    .sort((a, b) => b - a);
  if (candidateTs.length === 0) {
    return null;
  }

  const t = candidateTs[0];
  const x = originX + dx * t;
  const y = originY + dy * t;
  return Math.atan2(y, x);
}

// Main layout pipeline: build a solid-tree scaffold, then place nodes in radial layers.
export function buildRadialLayout(
  nodes: TraversedNode[],
  edges: TraversedEdge[] = [],
  options?: BuildRadialLayoutOptions,
): GraphLayout {
  if (nodes.length === 0) {
    return createEmptyLayout();
  }

  const resolvedOptions = resolveRadialLayoutOptions(options);
  const { layerMap, depthById, nodeOrderIndex, maxDepth, rootNodeId } = indexLayoutLayers(nodes);
  const { solidParentByChild, solidChildrenByParent, childRankById } = buildSolidHierarchy(
    edges,
    depthById,
    nodeOrderIndex,
  );

  const positions = new Map<string, PositionedNode>();
  const outwardHeadingById = new Map<string, number>();
  const bounds = createBoundsState();
  const placedNodes: PlacedLayerNode[] = [];
  let previousLayerRadius = 0;
  let previousLayerDepth = 0;

  for (let depth = 0; depth <= maxDepth; depth += 1) {
    const layer = getSortedLayer(layerMap, depth);
    if (layer.length === 0) continue;

    if (depth === 0) {
      placeRootNode(layer, positions, outwardHeadingById, bounds, placedNodes);
      previousLayerRadius = 0;
      previousLayerDepth = 0;
      continue;
    }

    const ordered = buildOrderedLayerEntries(
      layer,
      solidParentByChild,
      positions,
      childRankById,
      resolvedOptions,
    );
    const radius = computeLayerRadius(depth, ordered.length, previousLayerRadius, previousLayerDepth);
    const inheritedAnchorAngles = buildInheritedAnchorAngles(
      ordered,
      solidChildrenByParent,
      positions,
      outwardHeadingById,
      rootNodeId,
      radius,
    );
    const layerAngles = buildLayerAngles(depth, ordered, inheritedAnchorAngles, radius, resolvedOptions);
    relaxLayerAngles(depth, ordered.length, layerAngles, inheritedAnchorAngles, radius);
    placeLayerNodes(
      depth,
      ordered,
      layerAngles,
      radius,
      positions,
      outwardHeadingById,
      bounds,
      placedNodes,
    );

    previousLayerRadius = radius;
    previousLayerDepth = depth;
  }

  return finalizeLayoutBounds(positions, bounds);
}

type OrderedLayerEntry = {
  node: TraversedNode;
  parentId: string | null;
  sortAnchorAngle: number | null;
  sectorId: string;
  sectorRank: number;
  isSharedSector: boolean;
};

type BoundsState = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
};

function createEmptyLayout(): GraphLayout {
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

function indexLayoutLayers(nodes: TraversedNode[]): {
  layerMap: Map<number, TraversedNode[]>;
  depthById: Map<string, number>;
  nodeOrderIndex: Map<string, number>;
  maxDepth: number;
  rootNodeId: string;
} {
  const layerMap = new Map<number, TraversedNode[]>();
  const depthById = new Map<string, number>();
  const nodeOrderIndex = new Map<string, number>();
  let maxDepth = 0;

  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    const list = layerMap.get(node.depth);
    if (list) {
      list.push(node);
    } else {
      layerMap.set(node.depth, [node]);
    }
    depthById.set(node.fileId, node.depth);
    nodeOrderIndex.set(node.fileId, i);
    maxDepth = Math.max(maxDepth, node.depth);
  }

  const rootNodeId =
    (layerMap.get(0) || []).slice().sort((a, b) => a.fileId.localeCompare(b.fileId))[0]?.fileId ||
    nodes[0].fileId;

  return {
    layerMap,
    depthById,
    nodeOrderIndex,
    maxDepth,
    rootNodeId,
  };
}

function resolveSolidParentChild(
  edge: TraversedEdge,
  depthById: Map<string, number>,
): { parentId: string; childId: string } | null {
  // Angle anchoring should follow representative (solid) relations only.
  if (edge.isCycle || edge.isAuxiliaryPrimary) return null;

  const sourceDepth = depthById.get(edge.source);
  const targetDepth = depthById.get(edge.target);
  if (sourceDepth === undefined || targetDepth === undefined) {
    return null;
  }

  if (targetDepth === sourceDepth + 1) {
    return { parentId: edge.source, childId: edge.target };
  }
  if (sourceDepth === targetDepth + 1) {
    return { parentId: edge.target, childId: edge.source };
  }
  return null;
}

// Build deterministic solid parent/child relations and child order by subtree size.
function buildSolidHierarchy(
  edges: TraversedEdge[],
  depthById: Map<string, number>,
  nodeOrderIndex: Map<string, number>,
): {
  solidParentByChild: Map<string, string>;
  solidChildrenByParent: Map<string, string[]>;
  childRankById: Map<string, number>;
} {
  const solidParentByChild = new Map<string, string>();
  const solidChildrenByParent = new Map<string, string[]>();

  for (const edge of edges) {
    const relation = resolveSolidParentChild(edge, depthById);
    if (!relation) continue;

    const { parentId, childId } = relation;
    const existingParent = solidParentByChild.get(childId);
    if (!existingParent) {
      solidParentByChild.set(childId, parentId);
      continue;
    }

    const existingOrder = nodeOrderIndex.get(existingParent) ?? Number.MAX_SAFE_INTEGER;
    const nextOrder = nodeOrderIndex.get(parentId) ?? Number.MAX_SAFE_INTEGER;
    if (nextOrder < existingOrder || (nextOrder === existingOrder && parentId < existingParent)) {
      solidParentByChild.set(childId, parentId);
    }
  }

  for (const [childId, parentId] of solidParentByChild.entries()) {
    const existing = solidChildrenByParent.get(parentId);
    if (existing) {
      existing.push(childId);
    } else {
      solidChildrenByParent.set(parentId, [childId]);
    }
  }

  const subtreeDescendantCountMemo = new Map<string, number>();
  const computeSubtreeDescendantCount = (fileId: string): number => {
    const cached = subtreeDescendantCountMemo.get(fileId);
    if (cached !== undefined) {
      return cached;
    }
    const children = solidChildrenByParent.get(fileId) || [];
    let descendantCount = 0;
    for (const childId of children) {
      descendantCount += 1 + computeSubtreeDescendantCount(childId);
    }
    subtreeDescendantCountMemo.set(fileId, descendantCount);
    return descendantCount;
  };

  const childRankById = new Map<string, number>();
  for (const children of solidChildrenByParent.values()) {
    children.sort((a, b) => {
      const subtreeA = computeSubtreeDescendantCount(a);
      const subtreeB = computeSubtreeDescendantCount(b);
      if (subtreeA !== subtreeB) return subtreeB - subtreeA;
      const orderA = nodeOrderIndex.get(a) ?? Number.MAX_SAFE_INTEGER;
      const orderB = nodeOrderIndex.get(b) ?? Number.MAX_SAFE_INTEGER;
      if (orderA !== orderB) return orderA - orderB;
      return a.localeCompare(b);
    });
    for (let i = 0; i < children.length; i += 1) {
      childRankById.set(children[i], i);
    }
  }

  return {
    solidParentByChild,
    solidChildrenByParent,
    childRankById,
  };
}

function createBoundsState(): BoundsState {
  return {
    minX: Number.POSITIVE_INFINITY,
    minY: Number.POSITIVE_INFINITY,
    maxX: Number.NEGATIVE_INFINITY,
    maxY: Number.NEGATIVE_INFINITY,
  };
}

function expandBounds(bounds: BoundsState, x: number, y: number): void {
  bounds.minX = Math.min(bounds.minX, x - NODE_WIDTH / 2);
  bounds.maxX = Math.max(bounds.maxX, x + NODE_WIDTH / 2);
  bounds.minY = Math.min(bounds.minY, y - NODE_HEIGHT / 2);
  bounds.maxY = Math.max(bounds.maxY, y + NODE_HEIGHT / 2);
}

function finalizeLayoutBounds(positions: Map<string, PositionedNode>, bounds: BoundsState): GraphLayout {
  let { minX, minY, maxX, maxY } = bounds;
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

function getSortedLayer(layerMap: Map<number, TraversedNode[]>, depth: number): TraversedNode[] {
  return (layerMap.get(depth) || []).slice().sort((a, b) => a.fileId.localeCompare(b.fileId));
}

function placeRootNode(
  layer: TraversedNode[],
  positions: Map<string, PositionedNode>,
  outwardHeadingById: Map<string, number>,
  bounds: BoundsState,
  placedNodes: PlacedLayerNode[],
): void {
  const rootNode = layer[0];
  positions.set(rootNode.fileId, { x: 0, y: 0, depth: 0 });
  placedNodes.push({ fileId: rootNode.fileId, x: 0, y: 0, depth: 0 });
  // Screen-space "down" direction for first root generation.
  outwardHeadingById.set(rootNode.fileId, Math.PI / 2);
  expandBounds(bounds, 0, 0);
}

function buildOrderedLayerEntries(
  layer: TraversedNode[],
  solidParentByChild: Map<string, string>,
  positions: Map<string, PositionedNode>,
  childRankById: Map<string, number>,
  options: ResolvedRadialLayoutOptions,
): OrderedLayerEntry[] {
  return layer
    .map((node) => {
      const parentId = solidParentByChild.get(node.fileId) || null;
      const sectorId = resolveNodeSectorId(options, node.fileId);
      const sectorRank = resolveNodeSectorRank(options, sectorId);
      const isSharedSector = sectorId === options.sharedSectorId;
      if (!parentId) {
        return {
          node,
          parentId,
          sortAnchorAngle: null as number | null,
          sectorId,
          sectorRank,
          isSharedSector,
        };
      }

      const parentPos = positions.get(parentId);
      return {
        node,
        parentId,
        sortAnchorAngle: parentPos ? Math.atan2(parentPos.y, parentPos.x) : null,
        sectorId,
        sectorRank,
        isSharedSector,
      };
    })
    .sort((a, b) => compareLayerEntries(a, b, childRankById, options));
}

function compareLayerEntries(
  a: OrderedLayerEntry,
  b: OrderedLayerEntry,
  childRankById: Map<string, number>,
  options: ResolvedRadialLayoutOptions,
): number {
  if (options.version === "v2") {
    const rankDelta = a.sectorRank - b.sectorRank;
    if (rankDelta !== 0) return rankDelta;

    if (a.sectorRank === Number.MAX_SAFE_INTEGER || b.sectorRank === Number.MAX_SAFE_INTEGER) {
      const sectorIdDelta = a.sectorId.localeCompare(b.sectorId);
      if (sectorIdDelta !== 0) return sectorIdDelta;
    }
  }

  const aHasAnchor = a.sortAnchorAngle !== null;
  const bHasAnchor = b.sortAnchorAngle !== null;
  if (aHasAnchor !== bHasAnchor) {
    return aHasAnchor ? -1 : 1;
  }

  if (!aHasAnchor || !bHasAnchor) {
    if (a.parentId && b.parentId && a.parentId === b.parentId) {
      const rankA = childRankById.get(a.node.fileId) ?? Number.MAX_SAFE_INTEGER;
      const rankB = childRankById.get(b.node.fileId) ?? Number.MAX_SAFE_INTEGER;
      if (rankA !== rankB) return rankA - rankB;
    }
    return a.node.fileId.localeCompare(b.node.fileId);
  }

  const angleDelta = normalizeAngle((a.sortAnchorAngle as number) - (b.sortAnchorAngle as number));
  if (Math.abs(angleDelta) > 1e-6) return angleDelta;
  if (a.parentId && b.parentId && a.parentId === b.parentId) {
    const rankA = childRankById.get(a.node.fileId) ?? Number.MAX_SAFE_INTEGER;
    const rankB = childRankById.get(b.node.fileId) ?? Number.MAX_SAFE_INTEGER;
    if (rankA !== rankB) return rankA - rankB;
  }
  return a.node.fileId.localeCompare(b.node.fileId);
}

type SectorWindowGroup = {
  sectorId: string;
  entryIndexes: number[];
  weight: number;
  isShared: boolean;
};

function buildSectorWindowGroups(
  ordered: OrderedLayerEntry[],
  options: ResolvedRadialLayoutOptions,
): SectorWindowGroup[] {
  const groups: SectorWindowGroup[] = [];
  let active: SectorWindowGroup | null = null;

  for (let i = 0; i < ordered.length; i += 1) {
    const entry = ordered[i];
    const sectorId = entry.sectorId || SECTOR_FALLBACK_ID;
    if (!active || active.sectorId !== sectorId) {
      active = {
        sectorId,
        entryIndexes: [i],
        weight: 1,
        isShared: sectorId === options.sharedSectorId,
      };
      groups.push(active);
      continue;
    }
    active.entryIndexes.push(i);
    active.weight += 1;
  }

  return groups;
}

function resolveLayerFallbackStartAngle(depth: number, count: number, inheritedAnchorAngles: Array<number | null>): number {
  const angleStep = count > 1 ? (Math.PI * 2) / count : Math.PI * 2;
  const anchoredStart = inheritedAnchorAngles.find((angle) => angle !== null);
  if (depth === 1) {
    return Math.PI / 2;
  }
  if (anchoredStart !== undefined && anchoredStart !== null && depth >= 2) {
    return normalizeAngle(anchoredStart);
  }
  return Math.PI / 2 + (depth % 2 === 0 ? 0 : angleStep * 0.5);
}

function clampAngleToWindow(angle: number, start: number, end: number): number {
  if (end <= start) return start;
  return clamp(angle, start, end);
}

function buildLayerAnglesV2(
  depth: number,
  ordered: OrderedLayerEntry[],
  inheritedAnchorAngles: Array<number | null>,
  radius: number,
  options: ResolvedRadialLayoutOptions,
): number[] {
  // V2 hint: allocate arc windows by sector blocks first, then nudge nodes toward parent anchors.
  const count = ordered.length;
  if (count <= 1) {
    return [resolveLayerFallbackStartAngle(depth, count, inheritedAnchorAngles)];
  }

  const groups = buildSectorWindowGroups(ordered, options);
  if (groups.length <= 1) {
    return buildLayerAnglesV1(depth, count, inheritedAnchorAngles);
  }

  const fallbackStart = resolveLayerFallbackStartAngle(depth, count, inheritedAnchorAngles);
  const baseAngleStep = (Math.PI * 2) / count;
  const sharedGapBoost = 1.45;
  const baseGap = clamp((NODE_X_SPACING * 0.28) / Math.max(1, radius), 0.05, 0.22);

  let totalGap = 0;
  for (let i = 0; i < groups.length; i += 1) {
    const current = groups[i];
    const next = groups[(i + 1) % groups.length];
    const isSharedBoundary = current.isShared || next.isShared;
    totalGap += baseGap * (isSharedBoundary ? sharedGapBoost : 1);
  }
  totalGap = clamp(totalGap, 0, Math.PI * 1.16);

  const angleBudget = Math.max(Math.PI * 0.84, Math.PI * 2 - totalGap);
  const weightSum = groups.reduce((sum, group) => sum + Math.max(1, group.weight), 0);
  const layerAngles = new Array<number>(count);
  let cursor = fallbackStart;

  for (let i = 0; i < groups.length; i += 1) {
    const group = groups[i];
    const next = groups[(i + 1) % groups.length];
    const boundaryIsShared = group.isShared || next.isShared;
    const boundaryGap = baseGap * (boundaryIsShared ? sharedGapBoost : 1);

    const groupArc = (angleBudget * Math.max(1, group.weight)) / Math.max(1, weightSum);
    const groupStart = cursor;
    const groupEnd = cursor + groupArc;
    const groupCount = group.entryIndexes.length;
    const slotStep = groupArc / Math.max(1, groupCount);

    for (let slot = 0; slot < groupCount; slot += 1) {
      const index = group.entryIndexes[slot];
      const center = groupStart + slotStep * (slot + 0.5);
      const anchor = inheritedAnchorAngles[index];
      if (anchor === null) {
        layerAngles[index] = center;
        continue;
      }
      const aligned = alignAngleNear(anchor, center);
      const minAllowed = groupStart + Math.min(slotStep * 0.1, baseAngleStep * 0.12);
      const maxAllowed = groupEnd - Math.min(slotStep * 0.1, baseAngleStep * 0.12);
      layerAngles[index] = clampAngleToWindow(aligned, minAllowed, maxAllowed);
    }

    cursor = groupEnd + boundaryGap;
  }

  return layerAngles;
}

function computeLayerRadius(
  depth: number,
  count: number,
  previousLayerRadius: number,
  previousLayerDepth: number,
): number {
  const baseRadius = RADIAL_BASE_RADIUS + depth * RADIAL_RING_GAP;
  const requiredRadius =
    count > 1 ? Math.max(baseRadius, (count * NODE_X_SPACING) / (Math.PI * 2)) : baseRadius;
  const depthDelta = Math.max(1, depth - previousLayerDepth);
  // V2 hint: deep sparse layers can stay closer when nearby angular space is available.
  const deepProgress = clamp(
    (depth - RING_GAP_DEEP_START) / Math.max(1, RING_GAP_DEEP_FULL - RING_GAP_DEEP_START),
    0,
    1,
  );
  const densityProgress = clamp(count / 18, 0, 1);
  const sparseAllowance = deepProgress * (1 - densityProgress);
  const ringGap = RADIAL_RING_GAP * (1 - sparseAllowance * (1 - RING_GAP_MIN_FACTOR));
  const uniformGap = ringGap * depthDelta;
  const minRadiusByDepth = previousLayerRadius + uniformGap;
  return Math.max(requiredRadius, minRadiusByDepth);
}

function resolveInheritedAnchorAngle(
  entry: OrderedLayerEntry,
  solidChildrenByParent: Map<string, string[]>,
  positions: Map<string, PositionedNode>,
  outwardHeadingById: Map<string, number>,
  rootNodeId: string,
  radius: number,
): number | null {
  if (!entry.parentId) {
    return null;
  }

  const parentId = entry.parentId;
  const parentPos = positions.get(parentId);
  if (!parentPos) {
    return null;
  }

  const siblings = solidChildrenByParent.get(parentId) || [];
  const siblingCount = siblings.length;
  const siblingIndex = Math.max(0, siblings.indexOf(entry.node.fileId));
  const parentHeading = outwardHeadingById.get(parentId) ?? Math.atan2(parentPos.y, parentPos.x);

  let childHeading = parentHeading;
  if (siblingCount > 1) {
    const fanRange =
      parentId === rootNodeId ? Math.PI * 2 - 0.24 : clamp(0.56 + (siblingCount - 1) * 0.21, 0.56, 2.6);
    // First child keeps exact parent heading; others spread symmetrically.
    const maxSlot = Math.max(1, Math.ceil((siblingCount - 1) / 2));
    const fanStep = (fanRange * 0.5) / maxSlot;
    const offsetSlot = symmetricFanOffset(siblingIndex);
    childHeading = parentHeading + fanStep * offsetSlot;
  }

  const projected = projectHeadingToRingAngle(parentPos.x, parentPos.y, childHeading, radius);
  if (projected !== null) {
    return projected;
  }
  return Math.atan2(parentPos.y, parentPos.x);
}

function buildInheritedAnchorAngles(
  ordered: OrderedLayerEntry[],
  solidChildrenByParent: Map<string, string[]>,
  positions: Map<string, PositionedNode>,
  outwardHeadingById: Map<string, number>,
  rootNodeId: string,
  radius: number,
): Array<number | null> {
  return ordered.map((entry) =>
    resolveInheritedAnchorAngle(
      entry,
      solidChildrenByParent,
      positions,
      outwardHeadingById,
      rootNodeId,
      radius,
    ),
  );
}

// Initialize per-layer angles around inherited parent headings.
function buildLayerAnglesV1(
  depth: number,
  count: number,
  inheritedAnchorAngles: Array<number | null>,
): number[] {
  const angleStep = count > 1 ? (Math.PI * 2) / count : Math.PI * 2;
  const anchoredStart = inheritedAnchorAngles.find((angle) => angle !== null);
  const fallbackStartAngle =
    depth === 1
      ? Math.PI / 2
      : anchoredStart !== undefined && anchoredStart !== null && depth >= 2
        ? normalizeAngle(anchoredStart)
        : Math.PI / 2 + (depth % 2 === 0 ? 0 : angleStep * 0.5);

  // Bias angles toward solid-parent directions while keeping arc spacing.
  // Depth 1 (root children) also follows symmetric fan-out anchors.
  const layerAngles: number[] = [];
  for (let i = 0; i < count; i += 1) {
    layerAngles.push(fallbackStartAngle + i * angleStep);
  }
  if (depth >= 1) {
    for (let i = 0; i < count; i += 1) {
      const anchorAngle = inheritedAnchorAngles[i];
      if (anchorAngle === null) continue;
      layerAngles[i] = alignAngleNear(anchorAngle, layerAngles[i]);
    }
  }

  return layerAngles;
}

function buildLayerAngles(
  depth: number,
  ordered: OrderedLayerEntry[],
  inheritedAnchorAngles: Array<number | null>,
  radius: number,
  options: ResolvedRadialLayoutOptions,
): number[] {
  const count = ordered.length;
  if (count <= 0) return [];
  // V2 hint: keep v1 path intact for URL fallback/debug parity.
  if (options.version === "v1") {
    return buildLayerAnglesV1(depth, count, inheritedAnchorAngles);
  }
  return buildLayerAnglesV2(depth, ordered, inheritedAnchorAngles, radius, options);
}

// Relax angles to preserve minimum separation while staying close to inherited anchors.
function relaxLayerAngles(
  depth: number,
  count: number,
  layerAngles: number[],
  inheritedAnchorAngles: Array<number | null>,
  radius: number,
): void {
  if (depth < 1 || count <= 2) return;

  const angleStep = count > 1 ? (Math.PI * 2) / count : Math.PI * 2;
  const minGap = Math.min(
    angleStep * 0.96,
    Math.max(angleStep * 0.42, (NODE_X_SPACING * 0.64) / Math.max(1, radius)),
  );
  const lastIndex = count - 1;
  const relaxIterations = 7;

  for (let iter = 0; iter < relaxIterations; iter += 1) {
    for (let i = 0; i < count; i += 1) {
      const anchorAngle = inheritedAnchorAngles[i];
      if (anchorAngle === null) continue;
      const anchored = alignAngleNear(anchorAngle, layerAngles[i]);
      layerAngles[i] += (anchored - layerAngles[i]) * 0.74;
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

type PlacedLayerNode = {
  fileId: string;
  x: number;
  y: number;
  depth: number;
};

type CandidatePlacement = {
  x: number;
  y: number;
  angle: number;
  radius: number;
  score: number;
};

function scorePlacementCandidate(
  x: number,
  y: number,
  angleDelta: number,
  radiusDelta: number,
  placedNodes: PlacedLayerNode[],
): number {
  let score = Math.abs(angleDelta) * 22 + Math.abs(radiusDelta) * 0.02;
  for (const placed of placedNodes) {
    const dx = Math.abs(x - placed.x);
    const dy = Math.abs(y - placed.y);
    if (dx < LAYER_PLACEMENT_MIN_CENTER_X && dy < LAYER_PLACEMENT_MIN_CENTER_Y) {
      const overlapX = 1 - dx / LAYER_PLACEMENT_MIN_CENTER_X;
      const overlapY = 1 - dy / LAYER_PLACEMENT_MIN_CENTER_Y;
      score += 3200 + (overlapX + overlapY) * 1500;
      continue;
    }
    if (dx < LAYER_PLACEMENT_SOFT_CENTER_X && dy < LAYER_PLACEMENT_SOFT_CENTER_Y) {
      const proximityX = 1 - dx / LAYER_PLACEMENT_SOFT_CENTER_X;
      const proximityY = 1 - dy / LAYER_PLACEMENT_SOFT_CENTER_Y;
      score += proximityX * proximityY * 58;
    }
  }
  return score;
}

function resolveLayerPlacement(
  baseAngle: number,
  baseRadius: number,
  placedNodes: PlacedLayerNode[],
): CandidatePlacement {
  if (placedNodes.length <= 0) {
    return {
      x: Math.cos(baseAngle) * baseRadius,
      y: Math.sin(baseAngle) * baseRadius,
      angle: baseAngle,
      radius: baseRadius,
      score: 0,
    };
  }

  const angleStep = clamp((NODE_X_SPACING * 0.64) / Math.max(1, baseRadius), 0.08, 0.34);
  const angleOffsets = [0, angleStep, -angleStep, angleStep * 2, -angleStep * 2, angleStep * 3, -angleStep * 3];
  const radiusOffsets = [0, -LAYER_PLACEMENT_RADIAL_OFFSET, LAYER_PLACEMENT_RADIAL_OFFSET];

  let best: CandidatePlacement | null = null;
  for (const radiusOffset of radiusOffsets) {
    const candidateRadius = Math.max(40, baseRadius + radiusOffset);
    for (const angleOffset of angleOffsets) {
      const candidateAngle = baseAngle + angleOffset;
      const x = Math.cos(candidateAngle) * candidateRadius;
      const y = Math.sin(candidateAngle) * candidateRadius;
      const score = scorePlacementCandidate(x, y, angleOffset, radiusOffset, placedNodes);
      if (!best || score < best.score) {
        best = { x, y, angle: candidateAngle, radius: candidateRadius, score };
      }
    }
  }

  if (best) return best;
  return {
    x: Math.cos(baseAngle) * baseRadius,
    y: Math.sin(baseAngle) * baseRadius,
    angle: baseAngle,
    radius: baseRadius,
    score: 0,
  };
}

function placeLayerNodes(
  depth: number,
  ordered: OrderedLayerEntry[],
  layerAngles: number[],
  radius: number,
  positions: Map<string, PositionedNode>,
  outwardHeadingById: Map<string, number>,
  bounds: BoundsState,
  placedNodes: PlacedLayerNode[],
): void {
  const count = ordered.length;
  for (let i = 0; i < count; i += 1) {
    const baseAngle = depth >= 2 ? normalizeAngle(layerAngles[i]) : layerAngles[i];
    // V2 hint: choose the nearest low-density slot (angle + small radial offset) before force starts.
    const placement = resolveLayerPlacement(baseAngle, radius, placedNodes);
    const x = placement.x;
    const y = placement.y;
    const nodeId = ordered[i].node.fileId;
    positions.set(nodeId, { x, y, depth });
    placedNodes.push({ fileId: nodeId, x, y, depth });
    expandBounds(bounds, x, y);

    const parentId = ordered[i].parentId;
    if (!parentId) {
      outwardHeadingById.set(nodeId, Math.atan2(y, x));
      continue;
    }
    const parentPos = positions.get(parentId);
    if (!parentPos) {
      outwardHeadingById.set(nodeId, Math.atan2(y, x));
      continue;
    }
    outwardHeadingById.set(nodeId, Math.atan2(y - parentPos.y, x - parentPos.x));
  }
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

// Render-friendly curved edge geometry with distance + direction-aware bend.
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
  const midX = (start.x + end.x) / 2;
  const midY = (start.y + end.y) / 2;

  const nx = -dy / length;
  const ny = dx / length;
  const fallbackOrientation = isCycle ? 1 : sourcePos.depth <= targetPos.depth ? 1 : -1;
  const orientation = resolveEdgeOrientation(dx, dy, length, midX, midY, fallbackOrientation);
  const directionalScale = resolveDirectionalCurvatureScale(dx, dy, length, midX, midY, isCycle);
  const curvature = resolveEdgeCurvature(length, isCycle) * directionalScale;

  const cx = midX + nx * curvature * orientation;
  const cy = midY + ny * curvature * orientation;

  const labelX = start.x * 0.25 + cx * 0.5 + end.x * 0.25;
  const labelY = start.y * 0.25 + cy * 0.5 + end.y * 0.25;

  const path = `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
  return { path, labelX, labelY };
}

// Curvature side selection:
// - Prefer geometry-derived side from world direction (midpoint radial frame).
// - Fall back to depth-based orientation when the signal is unstable near center/aligned edges.
function resolveEdgeOrientation(
  dx: number,
  dy: number,
  length: number,
  midX: number,
  midY: number,
  fallback: number,
): number {
  const radialLength = Math.hypot(midX, midY);
  if (radialLength < 1e-3 || length < 1e-3) return fallback;
  const ex = dx / length;
  const ey = dy / length;
  const rx = midX / radialLength;
  const ry = midY / radialLength;
  const signedPerp = ex * ry - ey * rx;
  if (!Number.isFinite(signedPerp) || Math.abs(signedPerp) < 0.12) {
    return fallback;
  }
  return Math.sign(signedPerp) || fallback;
}

// Direction-aware curvature scaling:
// - Tangential edges get a stronger bend.
// - Radial edges stay closer to straight.
function resolveDirectionalCurvatureScale(
  dx: number,
  dy: number,
  length: number,
  midX: number,
  midY: number,
  isCycle: boolean,
): number {
  const radialLength = Math.hypot(midX, midY);
  if (radialLength < 1e-3 || length < 1e-3) {
    return isCycle ? 1 : 0.9;
  }

  const ex = dx / length;
  const ey = dy / length;
  const rx = midX / radialLength;
  const ry = midY / radialLength;
  const alignment = Math.abs(ex * rx + ey * ry); // 1: radial, 0: tangential
  const tangentiality = 1 - clamp(alignment, 0, 1);

  if (isCycle) {
    return clamp(0.78 + tangentiality * 0.72, 0.68, 1.62);
  }
  return clamp(0.64 + tangentiality * 0.82, 0.56, 1.52);
}

// Distance-aware base curvature:
// - Keep nearby edges legible with a clear bend.
// - Gradually damp bend for long edges so arrowheads do not get visually buried near nodes.
function resolveEdgeCurvature(length: number, isCycle: boolean): number {
  const safeLength = Math.max(1, Number.isFinite(length) ? length : 1);
  if (isCycle) {
    const base = 34 + safeLength * 0.17;
    const nearDistanceFactor = clamp((safeLength - 120) / 260, 0, 1);
    const nearBoosted = base * (0.38 + 0.62 * nearDistanceFactor);
    const longDistanceFactor = clamp((safeLength - 420) / 980, 0, 1);
    const damped = nearBoosted * (1 - 0.22 * longDistanceFactor);
    return clamp(damped, 52, 236);
  }

  const base = 5 + safeLength * 0.048;
  // Keep close nodes almost straight, then smoothly allow more bend with distance.
  const nearDistanceFactor = clamp((safeLength - 120) / 280, 0, 1);
  const nearBoosted = base * (0.26 + 0.74 * nearDistanceFactor);
  const longDistanceFactor = clamp((safeLength - 340) / 860, 0, 1);
  const damped = nearBoosted * (1 - 0.34 * longDistanceFactor);
  return clamp(damped, 2, 64);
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
  const locale = detectLocaleFromPathname(window.location.pathname || "/");
  return withLocalePrefixByCode(routePath, locale);
}

// Utility for undirected adjacency maps used by hover and drag influence BFS.
function addUndirectedNeighbor(
  adjacency: Map<string, Set<string>>,
  source: string,
  target: string,
): void {
  const set = adjacency.get(source) ?? new Set<string>();
  set.add(target);
  adjacency.set(source, set);
}

export function buildUndirectedAdjacency(edges: TraversedEdge[]): Map<string, string[]> {
  const adjacency = new Map<string, Set<string>>();
  for (const edge of edges) {
    addUndirectedNeighbor(adjacency, edge.source, edge.target);
    addUndirectedNeighbor(adjacency, edge.target, edge.source);
  }

  const normalized = new Map<string, string[]>();
  for (const [nodeId, neighbors] of adjacency.entries()) {
    normalized.set(nodeId, [...neighbors].sort((a, b) => a.localeCompare(b)));
  }
  return normalized;
}

const DRAG_DEPTH_WEIGHTS = [1, 0.24, 0.12, 0.06];

// Build drag influence falloff map by undirected BFS depth from the dragged node.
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
