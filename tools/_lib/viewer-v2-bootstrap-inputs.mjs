import fs from "node:fs/promises";
import path from "node:path";
import { pathExists } from "./viewer-v2-manifest-utils.mjs";
import { resolveGeneratedPublicPath } from "./viewer-v2-generator-publish.mjs";

const DEFAULT_DOMAIN_KINDS = ["macro", "include", "type", "value"];

function dedupeBy(items, keyFn) {
  const out = [];
  const seen = new Set();
  for (const item of items) {
    const key = keyFn(item);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function deriveBootstrapFileKey(fileId) {
  return Buffer.from(String(fileId || "").trim() || "file", "utf8").toString("base64url");
}

function normalizeBootstrapFileLanguage(fileId, rawLanguage) {
  const normalized = String(rawLanguage || "").trim().toLowerCase();
  if (normalized === "shaderlab" || normalized === "hlsl") return normalized;
  if (/\.shader$/i.test(String(fileId || ""))) return "shaderlab";
  return "hlsl";
}

function buildEmbeddedBlocksFromPayload(filePayload, lines) {
  const rawBlocks = Array.isArray(filePayload.blockMap)
    ? filePayload.blockMap
    : (Array.isArray(filePayload.embeddedBlocks) ? filePayload.embeddedBlocks : []);
  return rawBlocks.map((block) => ({
    blockId: block.blockId,
    kind: "embedded-hlsl",
    hostStartLine: block.hostStartLine || block.hostRange?.start?.line || block.contentStartLine || 1,
    hostEndLine: block.hostEndLine || block.hostRange?.end?.line || block.contentEndLine || lines.length,
    contentStartLine: block.contentStartLine || 1,
    contentEndLine: block.contentEndLine || lines.length,
    startKeyword: block.startKeyword || "HLSLPROGRAM",
    endKeyword: block.endKeyword || "ENDHLSL",
  }));
}

function buildSourceMapFromPayload(filePayload, embeddedBlocks) {
  if (Array.isArray(filePayload.sourceMap) && filePayload.sourceMap.length > 0) {
    return filePayload.sourceMap.map((entry) => ({
      blockId: entry.blockId,
      embeddedStartLine: Number(entry.embeddedStartLine || 1),
      hostStartLine: Number(entry.hostStartLine || 1),
    }));
  }
  return embeddedBlocks.map((block) => ({
    blockId: block.blockId,
    embeddedStartLine: block.contentStartLine,
    hostStartLine: block.contentStartLine,
  }));
}

function buildTokenContextsFromPayload(filePayload, language, lineCount, embeddedBlocks) {
  if (Array.isArray(filePayload.tokenContexts) && filePayload.tokenContexts.length > 0) {
    return filePayload.tokenContexts
      .map((context) => ({
        startLine: Math.max(1, Number(context.startLine || 1)),
        endLine: Math.max(1, Number(context.endLine || lineCount)),
        languageContext: context.languageContext === "shaderlab"
          ? "shaderlab"
          : (context.languageContext === "embedded-hlsl" ? "embedded-hlsl" : "hlsl"),
        blockId: context.blockId || null,
      }))
      .sort((a, b) => a.startLine - b.startLine || a.endLine - b.endLine);
  }
  if (language === "shaderlab") {
    return [
      { startLine: 1, endLine: lineCount, languageContext: "shaderlab", blockId: null },
      ...embeddedBlocks.map((block) => ({
        startLine: block.contentStartLine,
        endLine: block.contentEndLine,
        languageContext: "embedded-hlsl",
        blockId: block.blockId,
      })),
    ];
  }
  return [{ startLine: 1, endLine: lineCount, languageContext: "hlsl", blockId: null }];
}

export async function loadBootstrapFilePayloadPlans(viewerV2Root) {
  const fileRoot = path.join(viewerV2Root, "files");
  let entries = [];
  try {
    entries = await fs.readdir(fileRoot, { withFileTypes: true });
  } catch {
    throw new Error(`bootstrap file payload root is missing: ${fileRoot}`);
  }

  const plans = [];
  const seenFileIds = new Set();
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".json")) continue;
    const payloadPath = path.join(fileRoot, entry.name);
    // eslint-disable-next-line no-await-in-loop
    const filePayload = JSON.parse(await fs.readFile(payloadPath, "utf8"));
    const fileId = String(filePayload.fileId || "").trim();
    if (!fileId) throw new Error(`bootstrap file payload is missing fileId: ${payloadPath}`);
    if (seenFileIds.has(fileId)) {
      throw new Error(`duplicate bootstrap file payload fileId: ${fileId}`);
    }
    seenFileIds.add(fileId);
    const source = String(filePayload.source || "");
    const lines = source.replace(/\r\n/g, "\n").split("\n");
    const lineCount = Number.isFinite(Number(filePayload.lineCount)) && Number(filePayload.lineCount) > 0
      ? Number(filePayload.lineCount)
      : Math.max(1, lines.length);
    const language = normalizeBootstrapFileLanguage(fileId, filePayload.language);
    const embeddedBlocks = buildEmbeddedBlocksFromPayload(filePayload, lines);
    const sourceMap = buildSourceMapFromPayload(filePayload, embeddedBlocks);
    const tokenContexts = buildTokenContextsFromPayload(filePayload, language, Math.max(1, lines.length), embeddedBlocks);
    plans.push({
      fileId,
      fileKey: String(filePayload.fileKey || "").trim() || deriveBootstrapFileKey(fileId),
      displayPath: String(filePayload.displayPath || "").trim() || fileId,
      language,
      lineCount,
      source,
      lines,
      embeddedBlocks,
      sourceMap,
      tokenContexts,
      bootstrapPayload: filePayload,
    });
  }

  if (plans.length === 0) {
    throw new Error(`bootstrap file payload root is empty: ${fileRoot}`);
  }

  return plans.sort((a, b) => {
    return a.displayPath.localeCompare(b.displayPath, "en", { numeric: true, sensitivity: "base" })
      || a.fileId.localeCompare(b.fileId, "en", { numeric: true, sensitivity: "base" });
  });
}

function normalizeIncludeLiteral(value) {
  return String(value || "").trim().replace(/\\/g, "/");
}

function normalizeBootstrapPath(value) {
  const normalized = normalizeIncludeLiteral(value);
  if (!normalized) return "";
  return path.posix.normalize(normalized);
}

function getPathBaseName(pathValue) {
  const normalized = normalizeBootstrapPath(pathValue);
  const index = normalized.lastIndexOf("/");
  return index >= 0 ? normalized.slice(index + 1) : normalized;
}

function buildBootstrapFileLookup(filePayloadPlans) {
  const entries = filePayloadPlans.map((plan) => ({
    fileId: plan.fileId,
    normalizedFileId: normalizeBootstrapPath(plan.fileId),
  }));
  return {
    entries,
    byExactPath: new Map(entries.map((entry) => [entry.normalizedFileId, entry.fileId])),
  };
}

function resolveRelativeIncludeTarget(sourceFileId, literal) {
  const normalizedLiteral = normalizeBootstrapPath(literal);
  const normalizedSource = normalizeBootstrapPath(sourceFileId);
  if (!normalizedLiteral || !normalizedSource) return null;
  if (normalizedLiteral.startsWith("<") || normalizedLiteral.startsWith("/")) return null;
  return path.posix.normalize(path.posix.join(path.posix.dirname(normalizedSource), normalizedLiteral));
}

function rankBootstrapIncludeTargetCandidate(fileId, normalizedLiteral, relativeCandidate) {
  const normalizedFileId = normalizeBootstrapPath(fileId);
  const literalBase = getPathBaseName(normalizedLiteral);
  const fileBase = getPathBaseName(normalizedFileId);
  let score = 0;
  if (relativeCandidate && normalizedFileId === relativeCandidate) score += 420;
  if (normalizedFileId === normalizedLiteral) score += 400;
  else if (normalizedFileId.endsWith(`/${normalizedLiteral}`)) score += 280;
  else if (normalizedLiteral.endsWith(`/${normalizedFileId}`)) score += 240;
  if (fileBase === literalBase) score += 120;
  if (normalizedFileId.includes("/ShaderLibrary/")) score += 24;
  if (normalizedFileId.includes("/Runtime/")) score += 8;
  return score;
}

function resolveBootstrapIncludeTarget(lookup, sourceFileId, literal) {
  const normalizedLiteral = normalizeBootstrapPath(literal);
  if (!normalizedLiteral) return null;

  const relativeCandidate = resolveRelativeIncludeTarget(sourceFileId, normalizedLiteral);
  const literalBase = getPathBaseName(normalizedLiteral);
  const candidates = new Set();

  if (lookup.byExactPath.has(normalizedLiteral)) {
    candidates.add(lookup.byExactPath.get(normalizedLiteral));
  }
  if (relativeCandidate && lookup.byExactPath.has(relativeCandidate)) {
    candidates.add(lookup.byExactPath.get(relativeCandidate));
  }

  for (const entry of lookup.entries) {
    const fileBase = getPathBaseName(entry.normalizedFileId);
    const matches =
      entry.normalizedFileId === normalizedLiteral
      || entry.normalizedFileId.endsWith(`/${normalizedLiteral}`)
      || normalizedLiteral.endsWith(`/${entry.normalizedFileId}`)
      || fileBase === literalBase;
    if (matches) candidates.add(entry.fileId);
  }

  return [...candidates].sort((a, b) => {
    const scoreDiff =
      rankBootstrapIncludeTargetCandidate(b, normalizedLiteral, relativeCandidate)
      - rankBootstrapIncludeTargetCandidate(a, normalizedLiteral, relativeCandidate);
    if (scoreDiff !== 0) return scoreDiff;
    return a.localeCompare(b, "en", { numeric: true, sensitivity: "base" });
  })[0] || null;
}

function resolveLineLanguageContext(tokenContexts, lineNo, language) {
  let best = null;
  for (const context of tokenContexts || []) {
    if (lineNo < context.startLine || lineNo > context.endLine) continue;
    if (!best) {
      best = context;
      continue;
    }
    const bestSpan = best.endLine - best.startLine;
    const currentSpan = context.endLine - context.startLine;
    if (currentSpan < bestSpan) best = context;
  }
  if (best) return best.languageContext;
  return language === "shaderlab" ? "shaderlab" : "hlsl";
}

export function rebuildIncludeGraph(filePayloadPlans) {
  const lookup = buildBootstrapFileLookup(filePayloadPlans);
  const includeGraph = [];
  for (const plan of filePayloadPlans) {
    for (let lineNo = 1; lineNo <= plan.lines.length; lineNo += 1) {
      const line = plan.lines[lineNo - 1] || "";
      const match = /^\s*#\s*(include|include_with_pragmas)\s+(?:"([^"]+)"|<([^>]+)>)/.exec(line);
      if (!match) continue;
      const literal = normalizeIncludeLiteral(match[2] || match[3] || "");
      if (!literal) continue;
      const target = resolveBootstrapIncludeTarget(lookup, plan.fileId, literal);
      if (!target) continue;
      const literalIndex = line.indexOf(literal);
      const startCol = literalIndex >= 0 ? literalIndex + 1 : 1;
      includeGraph.push({
        sourceFileId: plan.fileId,
        literal,
        target,
        kind: match[1] === "include_with_pragmas" ? "include_with_pragmas" : "include",
        languageContext: resolveLineLanguageContext(plan.tokenContexts, lineNo, plan.language),
        range: {
          start: { line: lineNo, col: startCol },
          end: { line: lineNo, col: startCol + literal.length },
        },
      });
    }
  }
  return dedupeBy(
    includeGraph,
    (edge) => `${edge.sourceFileId}|${edge.target}|${edge.kind}|${edge.range.start.line}|${edge.range.start.col}`,
  );
}

export function buildRootLocalScope(fileId, lineCount) {
  return {
    scopeId: `scope:file:${fileId}`,
    fileId,
    parentScopeId: null,
    startLine: 1,
    endLine: Math.max(1, lineCount),
    kind: "file",
  };
}

async function readDomainPayloadFromIndexPath(indexPath, generatedRoot) {
  if (!indexPath || !(await pathExists(indexPath))) return null;
  const index = JSON.parse(await fs.readFile(indexPath, "utf8"));
  const chunkEntries = Array.isArray(index.chunks) ? index.chunks : [];
  const symbols = [];
  const references = [];
  for (const entry of chunkEntries) {
    const resolvedChunkPath = resolveGeneratedPublicPath(generatedRoot, entry.path);
    const localChunkPath = path.join(path.dirname(indexPath), path.basename(String(entry.path || "")));
    // Flat bootstrap indexes can be moved to a new version directory before regeneration.
    // In that case their public paths still name the previous version, but the sibling
    // chunk files are the correct bootstrap source.
    const chunkPath = resolvedChunkPath && await pathExists(resolvedChunkPath)
      ? resolvedChunkPath
      : localChunkPath;
    // eslint-disable-next-line no-await-in-loop
    if (!(await pathExists(chunkPath))) return null;
    // eslint-disable-next-line no-await-in-loop
    const chunk = JSON.parse(await fs.readFile(chunkPath, "utf8"));
    if (Array.isArray(chunk.symbols)) symbols.push(...chunk.symbols);
    if (Array.isArray(chunk.references)) references.push(...chunk.references);
  }
  return { symbols, references };
}

async function loadBootstrapDomainPayload(viewerV2Root, generatedRoot, manifest, domain) {
  const manifestIndexPath = resolveGeneratedPublicPath(generatedRoot, manifest?.domainIndexPaths?.[domain]);
  const manifestPayload = await readDomainPayloadFromIndexPath(manifestIndexPath, generatedRoot);
  if (manifestPayload && (manifestPayload.symbols.length > 0 || manifestPayload.references.length > 0)) {
    return manifestPayload;
  }
  const flatIndexPath = path.join(viewerV2Root, "domains", `${domain}-index.json`);
  const flatPayload = await readDomainPayloadFromIndexPath(flatIndexPath, generatedRoot);
  if (flatPayload && (flatPayload.symbols.length > 0 || flatPayload.references.length > 0)) {
    return flatPayload;
  }
  throw new Error(`bootstrap domain payload is unavailable for ${domain} (${path.basename(flatIndexPath)})`);
}

export async function loadBootstrapDomainSymbols(
  viewerV2Root,
  generatedRoot,
  manifest,
  domainKinds = DEFAULT_DOMAIN_KINDS,
) {
  const symbols = [];
  const references = [];
  for (const domain of domainKinds) {
    // eslint-disable-next-line no-await-in-loop
    const payload = await loadBootstrapDomainPayload(viewerV2Root, generatedRoot, manifest, domain);
    symbols.push(...payload.symbols);
    references.push(...payload.references);
  }
  return { symbols, references };
}

async function readTableEntriesFromIndexPath(indexPath, generatedRoot, entriesKey) {
  if (!indexPath || !(await pathExists(indexPath))) return null;
  const index = JSON.parse(await fs.readFile(indexPath, "utf8"));
  const chunkEntries = Array.isArray(index.chunks) ? index.chunks : [];
  const entries = [];
  for (const chunkEntry of chunkEntries) {
    const resolvedChunkPath = resolveGeneratedPublicPath(generatedRoot, chunkEntry.path);
    const localChunkPath = path.join(path.dirname(indexPath), path.basename(String(chunkEntry.path || "")));
    const chunkPath = resolvedChunkPath && await pathExists(resolvedChunkPath)
      ? resolvedChunkPath
      : localChunkPath;
    // eslint-disable-next-line no-await-in-loop
    if (!(await pathExists(chunkPath))) return null;
    // eslint-disable-next-line no-await-in-loop
    const chunk = JSON.parse(await fs.readFile(chunkPath, "utf8"));
    if (Array.isArray(chunk[entriesKey])) entries.push(...chunk[entriesKey]);
  }
  return entries;
}

export async function loadBootstrapTableEntries({
  viewerV2Root,
  generatedRoot,
  manifestPaths,
  flatIndexPath,
  entriesKey,
  label,
}) {
  const resolvedManifestPaths = Array.isArray(manifestPaths)
    ? manifestPaths
      .map((item) => resolveGeneratedPublicPath(generatedRoot, item))
      .filter(Boolean)
    : [];
  if (resolvedManifestPaths.length > 0) {
    const manifestEntries = [];
    let manifestUsable = true;
    for (const indexPath of resolvedManifestPaths) {
      // eslint-disable-next-line no-await-in-loop
      const entries = await readTableEntriesFromIndexPath(indexPath, generatedRoot, entriesKey);
      if (!entries) {
        manifestUsable = false;
        break;
      }
      manifestEntries.push(...entries);
    }
    if (manifestUsable && manifestEntries.length > 0) {
      return manifestEntries;
    }
  }

  const flatEntries = await readTableEntriesFromIndexPath(
    path.join(viewerV2Root, flatIndexPath),
    generatedRoot,
    entriesKey,
  );
  if (flatEntries && flatEntries.length > 0) return flatEntries;
  throw new Error(`bootstrap ${label} payload is unavailable (${flatIndexPath})`);
}
