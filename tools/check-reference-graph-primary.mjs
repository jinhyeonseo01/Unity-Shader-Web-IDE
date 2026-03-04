import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  getVersionDirRegex,
  listVersionDirs,
  loadGeneratedPipelineConfig,
  sortVersionDirNames,
  toPosixPath,
} from "./_lib/generated-pipeline-config.mjs";

const MAX_GRAPH_NODES = 1000;
const SHARED_SECTOR_ID = "__shared__";
const REPRESENTATIVE_HYSTERESIS_MARGIN = 0.11;
const AUXILIARY_PRIMARY_NEAR_TIE_RATIO = 0.94;
const STATIC_HUB_PATTERNS = [/\/shaderlibrary\/api\//i, /\/core\.hlsl$/i, /\/common\.hlsl$/i];

const ROOT_PROFILE = {
  shader: {
    pass: 0.34,
    role: 0.2,
    dir: 0.11,
    count: 0.1,
    specificity: 0.09,
    language: 0.16,
    hub: 0.24,
  },
  hlsl: {
    pass: 0.06,
    role: 0.18,
    dir: 0.24,
    count: 0.18,
    specificity: 0.2,
    language: 0.14,
    hub: 0.22,
  },
};

const ROLE_PARENT_COMPATIBILITY = {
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

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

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
      continue;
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

function normalizePath(fileId) {
  return String(fileId || "").replace(/\\/g, "/");
}

function resolvePackageDirSectorId(fileId) {
  const normalized = normalizePath(fileId);
  const idx = normalized.lastIndexOf("/");
  const directory = idx >= 0 ? normalized.slice(0, idx) : "(root)";
  const packageScope = normalized.split("/").find((segment) => segment.trim().length > 0) || "(unknown)";
  return `pkg:${packageScope}::dir:${directory || "(root)"}`;
}

function toPassSectorId(passName) {
  return `pass:${passName}`;
}

function isPassSectorId(sectorId) {
  return String(sectorId || "").startsWith("pass:");
}

function buildGraphModel(manifest) {
  const filesById = new Map();
  for (const entry of manifest.files || []) {
    const fileId = String(entry.fileId || "").trim();
    if (!fileId || filesById.has(fileId)) continue;
    const split = splitFileId(fileId);
    filesById.set(fileId, {
      fileId,
      type: inferGraphFileType(fileId),
      basename: split.basename,
      directory: split.directory,
    });
  }

  const pairMap = new Map();
  for (const rawEdge of manifest.includeGraph || []) {
    const source = String(rawEdge.sourceFileId || rawEdge.fileId || "").trim();
    const target = String(rawEdge.target || "").trim();
    if (!source || !target) continue;
    if (!filesById.has(source) || !filesById.has(target)) continue;
    const key = `${source}\u0000${target}`;
    const kindKey = rawEdge.kind === "include_with_pragmas" ? "includeWithPragmas" : "include";
    const languageContextKey =
      rawEdge.languageContext === "embedded-hlsl"
        ? "embeddedHlsl"
        : rawEdge.languageContext === "shaderlab"
          ? "shaderlab"
          : "hlsl";
    const includeLine = Number(rawEdge.range?.start?.line);
    const existing = pairMap.get(key);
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
    pairMap.set(key, {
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

  const outgoing = new Map();
  const incoming = new Map();
  for (const edge of pairMap.values()) {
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
  if (preferredRoot && model.filesById.has(preferredRoot)) return preferredRoot;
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
  const edges = [];
  let truncated = false;

  while (head < queue.length) {
    const current = queue[head];
    head += 1;
    const depth = depthById.get(current) || 0;
    if (depth >= maxDepth) continue;
    const neighbors = model.outgoing.get(current) || [];
    for (const edge of neighbors) {
      const nextDepth = depth + 1;
      if (nextDepth > maxDepth) continue;
      const alreadyVisited = depthById.has(edge.target);
      if (!alreadyVisited && depthById.size >= MAX_GRAPH_NODES) {
        truncated = true;
        continue;
      }
      edges.push(edge);
      if (alreadyVisited) continue;
      depthById.set(edge.target, nextDepth);
      queue.push(edge.target);
    }
  }

  const nodes = [...depthById.entries()]
    .map(([fileId, depth]) => ({ fileId, depth }))
    .sort((a, b) => (a.depth !== b.depth ? a.depth - b.depth : a.fileId.localeCompare(b.fileId)));
  return { nodes, edges, depthById, truncated };
}

function splitPathSegments(pathValue) {
  return String(pathValue || "")
    .split("/")
    .map((segment) => segment.trim())
    .filter(Boolean);
}

function directoryAffinityScore(aDirectory, bDirectory) {
  const aSegments = splitPathSegments(String(aDirectory || "").toLowerCase());
  const bSegments = splitPathSegments(String(bDirectory || "").toLowerCase());
  const maxLength = Math.max(aSegments.length, bSegments.length);
  if (maxLength <= 0) return 1;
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

function countStrengthScore(count) {
  return clamp(Math.log1p(Math.max(0, count)) / Math.log(6), 0, 1);
}

function inferGraphRole(file) {
  const normalizedPath = `${file.directory}/${file.basename}`.toLowerCase();
  if (file.type === "shader") return "entry-shader";
  if (normalizedPath.includes("/shaderlibrary/api/")) return "api";
  if (normalizedPath.endsWith("/core.hlsl") || normalizedPath.includes("/shaderlibrary/core/")) return "core";
  if (normalizedPath.includes("/postprocessing/") || normalizedPath.includes("postprocess")) return "postfx";
  if (normalizedPath.includes("input")) return "input";
  if (normalizedPath.includes("light") || normalizedPath.includes("brdf") || normalizedPath.includes("illumination")) return "lighting";
  if (normalizedPath.includes("shadow")) return "shadow";
  if (
    normalizedPath.includes("material") ||
    normalizedPath.includes("surface") ||
    normalizedPath.endsWith("/lit.hlsl") ||
    normalizedPath.includes("litinput")
  ) {
    return "material";
  }
  return "utility";
}

function roleCompatibilityScore(childRole, parentRole) {
  if (childRole === parentRole) return 1;
  const mapped = ROLE_PARENT_COMPATIBILITY[childRole]?.[parentRole];
  if (typeof mapped === "number") return mapped;
  if (childRole === "utility" || parentRole === "utility") return 0.46;
  return 0.24;
}

function isStaticHubFile(fileId) {
  const normalized = normalizePath(fileId).toLowerCase();
  return STATIC_HUB_PATTERNS.some((pattern) => pattern.test(normalized));
}

function includeObservationCount(edge) {
  return edge.kindCounts.include + edge.kindCounts.includeWithPragmas;
}

function languageSignal(edge) {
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
  const pragmaRatio = edge.kindCounts.includeWithPragmas / Math.max(1, includeObservationCount(edge));
  return clamp(contextScore * 0.72 + pragmaRatio * 0.28, 0, 1);
}

function specificityScore(model, parentId) {
  const outDegree = model.outgoing.get(parentId)?.length ?? 0;
  return 1 / (1 + Math.log1p(Math.max(0, outDegree)));
}

function buildCandidatesByChild(traversal) {
  const candidatesByChild = new Map();
  for (let edgeIndex = 0; edgeIndex < traversal.edges.length; edgeIndex += 1) {
    const edge = traversal.edges[edgeIndex];
    const sourceDepth = traversal.depthById.get(edge.source);
    const targetDepth = traversal.depthById.get(edge.target);
    if (sourceDepth === undefined || targetDepth === undefined) continue;
    if (targetDepth !== sourceDepth + 1) continue;
    const list = candidatesByChild.get(edge.target) || [];
    list.push({
      edgeIndex,
      parentId: edge.source,
      edge,
    });
    candidatesByChild.set(edge.target, list);
  }
  return candidatesByChild;
}

function compareScoredCandidates(a, b) {
  if (Math.abs(a.score - b.score) > 1e-9) return b.score - a.score;
  if (a.parentId !== b.parentId) return a.parentId.localeCompare(b.parentId);
  return a.edgeIndex - b.edgeIndex;
}

function resolvePassRangesForRoot(manifest, rootFileId) {
  const explicit = (manifest.shaderPassRanges || {})[rootFileId] || [];
  const normalizedExplicit = explicit
    .map((range) => ({
      name: String(range.name || "").trim(),
      startLine: Math.max(1, Math.floor(Number(range.startLine) || 0)),
      endLine: Math.max(1, Math.floor(Number(range.endLine) || 0)),
    }))
    .filter((range) => range.name.length > 0 && range.endLine >= range.startLine)
    .sort((a, b) => a.startLine - b.startLine);
  if (normalizedExplicit.length > 0) return normalizedExplicit;

  const includeLines = (manifest.includeGraph || [])
    .filter((edge) => String(edge.sourceFileId || edge.fileId || "").trim() === rootFileId)
    .map((edge) => Number(edge.range?.start?.line))
    .filter((line) => Number.isFinite(line))
    .map((line) => Math.max(1, Math.floor(line)))
    .sort((a, b) => a - b);
  if (includeLines.length <= 0) return [];

  const clusters = [];
  let start = includeLines[0];
  let end = includeLines[0];
  for (let i = 1; i < includeLines.length; i += 1) {
    const line = includeLines[i];
    if (line - end > 120) {
      clusters.push({ start, end });
      start = line;
      end = line;
      continue;
    }
    end = line;
  }
  clusters.push({ start, end });

  return clusters.map((cluster, index) => ({
    name: `Pass ${index + 1}`,
    startLine: cluster.start,
    endLine: Math.max(cluster.start, cluster.end + 60),
  }));
}

function resolvePassNameForLine(passRanges, line) {
  const lineNo = Math.max(1, Math.floor(Number(line) || 0));
  for (const range of passRanges) {
    if (lineNo >= range.startLine && lineNo <= range.endLine) {
      return range.name;
    }
  }
  return null;
}

function resolveSectorContext(manifest, model, traversal, rootFileId, primaryByChild) {
  const sectorByFileId = new Map();
  const sharedSectorId = SHARED_SECTOR_ID;
  const rootType = model.filesById.get(rootFileId)?.type || "hlsl";
  const packageSectorByFileId = new Map();
  for (const node of traversal.nodes) {
    packageSectorByFileId.set(node.fileId, resolvePackageDirSectorId(node.fileId));
  }

  if (rootType !== "shader") {
    for (const node of traversal.nodes) {
      sectorByFileId.set(node.fileId, packageSectorByFileId.get(node.fileId));
    }
    return { sectorByFileId, sharedSectorId };
  }

  const rootIncludesByTarget = new Map();
  for (const edge of manifest.includeGraph || []) {
    const source = String(edge.sourceFileId || edge.fileId || "").trim();
    if (source !== rootFileId) continue;
    const target = String(edge.target || "").trim();
    if (!target) continue;
    const list = rootIncludesByTarget.get(target) || [];
    list.push(edge);
    rootIncludesByTarget.set(target, list);
  }
  const passRanges = resolvePassRangesForRoot(manifest, rootFileId);
  const orderedNodes = traversal.nodes.slice().sort((a, b) => (a.depth !== b.depth ? a.depth - b.depth : a.fileId.localeCompare(b.fileId)));

  for (const node of orderedNodes) {
    const packageSector = packageSectorByFileId.get(node.fileId);
    if (node.depth === 0) {
      sectorByFileId.set(node.fileId, packageSector);
      continue;
    }
    if (node.depth === 1) {
      const includes = rootIncludesByTarget.get(node.fileId) || [];
      const passNames = new Set();
      for (const include of includes) {
        const line = Number(include.range?.start?.line);
        if (!Number.isFinite(line)) continue;
        const passName = resolvePassNameForLine(passRanges, line);
        if (passName) passNames.add(passName);
      }
      if (passNames.size === 1) {
        sectorByFileId.set(node.fileId, toPassSectorId([...passNames][0]));
      } else if (passNames.size > 1) {
        sectorByFileId.set(node.fileId, sharedSectorId);
      } else {
        sectorByFileId.set(node.fileId, packageSector);
      }
      continue;
    }

    const parentId = primaryByChild.get(node.fileId) || "";
    const parentSector = sectorByFileId.get(parentId) || "";
    if (isPassSectorId(parentSector)) {
      sectorByFileId.set(node.fileId, parentSector);
    } else {
      sectorByFileId.set(node.fileId, packageSector);
    }
  }

  return { sectorByFileId, sharedSectorId };
}

function passMatchScore(childId, parentId, hints) {
  if (!hints?.sectorByFileId) return 0;
  const childSector = String(hints.sectorByFileId.get(childId) || "");
  const parentSector = String(hints.sectorByFileId.get(parentId) || "");
  if (!childSector || !parentSector) return 0;
  if (isPassSectorId(childSector)) {
    return childSector === parentSector ? 1 : 0;
  }
  if (childSector === hints.sharedSectorId) {
    return isPassSectorId(parentSector) ? 0.7 : 0;
  }
  return 0;
}

function filterPassPriorityCandidates(childId, candidates, hints, rootType) {
  if (rootType !== "shader" || !hints?.sectorByFileId || candidates.length <= 1) return candidates;
  const childSector = String(hints.sectorByFileId.get(childId) || "");
  if (!childSector) return candidates;
  if (isPassSectorId(childSector)) {
    const exact = candidates.filter((candidate) => String(hints.sectorByFileId.get(candidate.parentId) || "") === childSector);
    if (exact.length > 0) return exact;
  }
  if (childSector === hints.sharedSectorId) {
    const passParents = candidates.filter((candidate) => isPassSectorId(String(hints.sectorByFileId.get(candidate.parentId) || "")));
    if (passParents.length > 0) return passParents;
  }
  return candidates;
}

function classifyLegacy(model, traversal) {
  const candidatesByChild = buildCandidatesByChild(traversal);
  const primaryByChild = new Map();
  const primaryEdges = [];
  const auxiliaryEdges = [];

  for (const [childId, candidates] of candidatesByChild.entries()) {
    let best = null;
    for (const candidate of candidates) {
      const child = model.filesById.get(childId);
      const parent = model.filesById.get(candidate.parentId);
      if (!child || !parent) continue;
      const directory = directoryAffinityScore(child.directory, parent.directory);
      const repeat = countStrengthScore(candidate.edge.count);
      const typeAffinity = child.type === parent.type ? 1 : 0;
      const score = directory * 0.48 + repeat * 0.22 + typeAffinity * 0.16;
      const ranked = { ...candidate, score };
      if (!best) {
        best = ranked;
        continue;
      }
      if (compareScoredCandidates(ranked, best) < 0) {
        best = ranked;
      }
    }
    if (!best) continue;
    primaryByChild.set(childId, best.parentId);
    primaryEdges.push(best.edgeIndex);
  }

  return { primaryByChild, primaryEdges, auxiliaryEdges, sectorHints: null };
}

function classifyV2(model, manifest, traversal, rootFileId, previousPrimaryByChild) {
  const rootType = model.filesById.get(rootFileId)?.type || "hlsl";
  const roleByFileId = new Map();
  for (const file of model.filesSorted) {
    roleByFileId.set(file.fileId, inferGraphRole(file));
  }

  const classify = (hints) => {
    const candidatesByChild = buildCandidatesByChild(traversal);
    const primaryByChild = new Map();
    const primaryEdges = [];
    const auxiliaryEdges = [];
    const profile = rootType === "shader" ? ROOT_PROFILE.shader : ROOT_PROFILE.hlsl;

    for (const [childId, rawCandidates] of candidatesByChild.entries()) {
      const candidates = filterPassPriorityCandidates(childId, rawCandidates, hints, rootType);
      const scored = [];
      for (const candidate of candidates) {
        const child = model.filesById.get(childId);
        const parent = model.filesById.get(candidate.parentId);
        if (!child || !parent) continue;

        const childRole = roleByFileId.get(childId) || inferGraphRole(child);
        const parentRole = roleByFileId.get(candidate.parentId) || inferGraphRole(parent);
        const passMatch = passMatchScore(childId, candidate.parentId, hints);
        const roleCompat = roleCompatibilityScore(childRole, parentRole);
        const dirAffinity = directoryAffinityScore(child.directory, parent.directory);
        const count = countStrengthScore(candidate.edge.count);
        const specificity = specificityScore(model, candidate.parentId);
        const lang = languageSignal(candidate.edge);
        const hub = isStaticHubFile(candidate.parentId) ? 1 : 0;
        const score =
          passMatch * profile.pass +
          roleCompat * profile.role +
          dirAffinity * profile.dir +
          count * profile.count +
          specificity * profile.specificity +
          lang * profile.language -
          hub * profile.hub;
        scored.push({
          ...candidate,
          score,
          parentRole,
        });
      }
      if (scored.length <= 0) continue;
      scored.sort(compareScoredCandidates);

      let primary = scored[0];
      const previousParent = previousPrimaryByChild.get(childId) || "";
      if (previousParent && previousParent !== primary.parentId) {
        const previousCandidate = scored.find((candidate) => candidate.parentId === previousParent);
        if (previousCandidate) {
          const threshold =
            previousCandidate.score + Math.max(0.05, Math.abs(previousCandidate.score)) * REPRESENTATIVE_HYSTERESIS_MARGIN;
          if (primary.score < threshold) {
            primary = previousCandidate;
          }
        }
      }

      primaryByChild.set(childId, primary.parentId);
      primaryEdges.push(primary.edgeIndex);
      const baseline = Math.max(0.01, primary.score);
      for (const candidate of scored) {
        if (candidate.parentId === primary.parentId) continue;
        if (candidate.parentRole === primary.parentRole) continue;
        if (candidate.score / baseline < AUXILIARY_PRIMARY_NEAR_TIE_RATIO) continue;
        auxiliaryEdges.push(candidate.edgeIndex);
        break;
      }
    }
    return { primaryByChild, primaryEdges, auxiliaryEdges };
  };

  const passA = classify(null);
  const passASectorHints = resolveSectorContext(manifest, model, traversal, rootFileId, passA.primaryByChild);
  const passB = classify(passASectorHints);
  return {
    ...passB,
    sectorHints: passASectorHints,
  };
}

function computePrimaryMetrics(rootType, primaryByChild, auxiliaryEdges, sectorHints) {
  let hubPrimaryCount = 0;
  for (const parentId of primaryByChild.values()) {
    if (isStaticHubFile(parentId)) {
      hubPrimaryCount += 1;
    }
  }
  const primaryCount = primaryByChild.size;
  const hubPrimaryRatio = primaryCount > 0 ? hubPrimaryCount / primaryCount : 0;
  const auxiliaryPrimaryRatio = primaryCount > 0 ? auxiliaryEdges.length / primaryCount : 0;

  let passTotal = 0;
  let passMatch = 0;
  if (rootType === "shader" && sectorHints?.sectorByFileId) {
    for (const [childId, parentId] of primaryByChild.entries()) {
      const childSector = String(sectorHints.sectorByFileId.get(childId) || "");
      const parentSector = String(sectorHints.sectorByFileId.get(parentId) || "");
      if (!childSector) continue;
      if (isPassSectorId(childSector)) {
        passTotal += 1;
        if (childSector === parentSector) passMatch += 1;
        continue;
      }
      if (childSector === sectorHints.sharedSectorId) {
        passTotal += 1;
        if (isPassSectorId(parentSector)) passMatch += 1;
      }
    }
  }
  const passConsistentPrimaryRatio = passTotal > 0 ? passMatch / passTotal : 1;

  return {
    hubPrimaryRatio,
    auxiliaryPrimaryRatio,
    passConsistentPrimaryRatio,
  };
}

function computeChurnRatio(previousPrimaryByChild, nextPrimaryByChild) {
  const children = [...previousPrimaryByChild.keys()].filter((childId) => nextPrimaryByChild.has(childId));
  if (children.length <= 0) return 0;
  let changed = 0;
  for (const childId of children) {
    if (previousPrimaryByChild.get(childId) !== nextPrimaryByChild.get(childId)) {
      changed += 1;
    }
  }
  return changed / children.length;
}

function average(values) {
  if (values.length <= 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function formatNumber(value, digits = 3) {
  return Number(value || 0).toFixed(digits);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");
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
  const rootType = model.filesById.get(rootFileId)?.type || "hlsl";

  const legacy = {
    churn: [],
    hub: [],
    pass: [],
    aux: [],
    lastPrimaryByChild: new Map(),
    lastMetrics: null,
  };
  const v2 = {
    churn: [],
    hub: [],
    pass: [],
    aux: [],
    lastPrimaryByChild: new Map(),
    lastMetrics: null,
  };

  for (let depth = 1; depth <= args.depth; depth += 1) {
    const traversal = traverseGraph(model, rootFileId, depth);
    const legacyClassified = classifyLegacy(model, traversal);
    const v2Classified = classifyV2(model, manifest, traversal, rootFileId, v2.lastPrimaryByChild);

    const legacyMetrics = computePrimaryMetrics(
      rootType,
      legacyClassified.primaryByChild,
      legacyClassified.auxiliaryEdges,
      legacyClassified.sectorHints,
    );
    const v2Metrics = computePrimaryMetrics(
      rootType,
      v2Classified.primaryByChild,
      v2Classified.auxiliaryEdges,
      v2Classified.sectorHints,
    );

    if (legacy.lastPrimaryByChild.size > 0) {
      legacy.churn.push(computeChurnRatio(legacy.lastPrimaryByChild, legacyClassified.primaryByChild));
    }
    if (v2.lastPrimaryByChild.size > 0) {
      v2.churn.push(computeChurnRatio(v2.lastPrimaryByChild, v2Classified.primaryByChild));
    }
    legacy.hub.push(legacyMetrics.hubPrimaryRatio);
    legacy.pass.push(legacyMetrics.passConsistentPrimaryRatio);
    legacy.aux.push(legacyMetrics.auxiliaryPrimaryRatio);
    v2.hub.push(v2Metrics.hubPrimaryRatio);
    v2.pass.push(v2Metrics.passConsistentPrimaryRatio);
    v2.aux.push(v2Metrics.auxiliaryPrimaryRatio);

    legacy.lastPrimaryByChild = legacyClassified.primaryByChild;
    v2.lastPrimaryByChild = v2Classified.primaryByChild;
    legacy.lastMetrics = legacyMetrics;
    v2.lastMetrics = v2Metrics;
  }

  process.stdout.write(
    `[check-refgraph-primary] version=${selectedVersion} root=${rootFileId} rootType=${rootType} depth=${args.depth}\n`,
  );
  process.stdout.write(
    `legacy: churn(avg)=${formatNumber(average(legacy.churn))} hub(avg)=${formatNumber(average(legacy.hub))} pass(avg)=${formatNumber(average(legacy.pass))} aux(avg)=${formatNumber(average(legacy.aux))}\n`,
  );
  process.stdout.write(
    `v2: churn(avg)=${formatNumber(average(v2.churn))} hub(avg)=${formatNumber(average(v2.hub))} pass(avg)=${formatNumber(average(v2.pass))} aux(avg)=${formatNumber(average(v2.aux))}\n`,
  );

  const churnDelta = average(legacy.churn) - average(v2.churn);
  const hubDelta = average(legacy.hub) - average(v2.hub);
  const passDelta = average(v2.pass) - average(legacy.pass);
  const auxDelta = average(v2.aux) - average(legacy.aux);
  process.stdout.write(
    `[check-refgraph-primary] delta: churn=${formatNumber(churnDelta)} hub=${formatNumber(hubDelta)} pass=${formatNumber(passDelta)} aux=${formatNumber(auxDelta)}\n`,
  );

  if (legacy.lastMetrics && v2.lastMetrics) {
    process.stdout.write(
      `[check-refgraph-primary] last-depth: legacy(hub=${formatNumber(
        legacy.lastMetrics.hubPrimaryRatio,
      )}, pass=${formatNumber(legacy.lastMetrics.passConsistentPrimaryRatio)}, aux=${formatNumber(
        legacy.lastMetrics.auxiliaryPrimaryRatio,
      )}) v2(hub=${formatNumber(v2.lastMetrics.hubPrimaryRatio)}, pass=${formatNumber(
        v2.lastMetrics.passConsistentPrimaryRatio,
      )}, aux=${formatNumber(v2.lastMetrics.auxiliaryPrimaryRatio)})\n`,
    );
  }
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`[check-refgraph-primary] error: ${message}\n`);
  process.exitCode = 1;
});
