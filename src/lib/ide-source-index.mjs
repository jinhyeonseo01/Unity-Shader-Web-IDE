import { hasIdeFileRoute, toIdeFileRoutePath } from "./ide-file-routes.mjs";
import { resolveViewerPageContext } from "./viewer-page";
import { readIndexV5 } from "./index-v5.mjs";

const PREFERRED_FILE_IDS = [
  "<URP>/Shaders/Lit.shader",
  "<URP>/Shaders/SimpleLit.shader",
  "<URP>/Shaders/Unlit.shader",
  "<URP>/ShaderLibrary/Core.hlsl",
  "<URP>/ShaderLibrary/Lighting.hlsl",
  "<URP>/ShaderLibrary/Shadows.hlsl",
  "<CORE>/ShaderLibrary/Common.hlsl",
  "<CORE>/ShaderLibrary/Packing.hlsl",
  "<URP>/Shaders/PostProcessing/UberPost.shader",
  "<URP>/Shaders/Utils/Fullscreen.shader",
];

let sourceIndexCache = null;

function getBaseName(displayPath) {
  const normalized = String(displayPath || "").replace(/\\/g, "/");
  return normalized.split("/").filter(Boolean).at(-1) || normalized;
}

function getScopeLabel(fileId) {
  const match = /^<([^>]+)>/.exec(String(fileId || ""));
  return match?.[1] || "SOURCE";
}

function getCategoryLabel(displayPath) {
  const parts = String(displayPath || "").replace(/\\/g, "/").split("/").filter(Boolean);
  if (parts[0] && /^<[^>]+>$/.test(parts[0])) {
    return parts[1] || "Root";
  }
  return parts[0] || "Root";
}

let fileEntriesCache = null;

// Shader files with entry pages: the Index v5 files except the link-only
// built-in CGIncludes. `sourceFile` is the v5 plain-text source.
export function getShaderFileEntries() {
  if (fileEntriesCache) {
    return fileEntriesCache;
  }
  const v5 = readIndexV5();
  if (!v5) throw new Error("Index v5 not found. Run `pnpm build:index` first.");
  const files = v5.manifest.files ?? [];
  // static include graph rows: [fromFileIndex, line, targetFileId, literal, col, withPragmas]
  const includesCount = new Map();
  for (const [fromIndex] of v5.manifest.includeGraph ?? []) includesCount.set(fromIndex, (includesCount.get(fromIndex) ?? 0) + 1);
  fileEntriesCache = files.flatMap((file, index) => (hasIdeFileRoute(file.fileId)
    ? [{
      fileId: file.fileId,
      displayPath: file.fileId,
      language: file.language === "shaderlab" ? "shaderlab" : "hlsl",
      lineCount: Number(file.lineCount || 0),
      symbolCount: Number(file.symbols || 0),
      includesCount: includesCount.get(index) ?? 0,
      sourceFile: v5.sourcePath(file.key),
    }]
    : []));
  return fileEntriesCache;
}

export function getShaderSourceIndex() {
  if (sourceIndexCache) {
    return sourceIndexCache;
  }

  const context = resolveViewerPageContext();
  const files = getShaderFileEntries();
  const collator = new Intl.Collator("en", {
    numeric: true,
    sensitivity: "base",
  });

  const entries = files
    .filter((entry) => typeof entry.fileId === "string" && entry.fileId.trim())
    .map((entry) => ({
      fileId: entry.fileId,
      fileName: getBaseName(entry.displayPath || entry.fileId),
      displayPath: entry.displayPath || entry.fileId,
      routePath: toIdeFileRoutePath(entry.fileId),
      scopeLabel: getScopeLabel(entry.fileId),
      categoryLabel: getCategoryLabel(entry.displayPath || entry.fileId),
      language: entry.language === "shaderlab" ? "ShaderLab / HLSL" : "HLSL",
      lineCount: Number(entry.lineCount || 0),
      symbolCount: Number(entry.symbolCount || 0),
      includesCount: Number(entry.includesCount || 0),
    }))
    .sort((a, b) =>
      collator.compare(a.scopeLabel, b.scopeLabel)
      || collator.compare(a.displayPath, b.displayPath)
      || collator.compare(a.fileId, b.fileId),
    );

  sourceIndexCache = {
    indexRoot: context.indexRoot,
    files: entries,
    totalLineCount: entries.reduce((sum, entry) => sum + entry.lineCount, 0),
    totalSymbolCount: entries.reduce((sum, entry) => sum + entry.symbolCount, 0),
  };
  return sourceIndexCache;
}

export function getRepresentativeShaderSourceLinks(limit = 10) {
  const index = getShaderSourceIndex();
  const byFileId = new Map(index.files.map((entry) => [entry.fileId, entry]));
  const selected = [];
  const seen = new Set();

  for (const fileId of PREFERRED_FILE_IDS) {
    const entry = byFileId.get(fileId);
    if (!entry || seen.has(entry.fileId)) continue;
    selected.push(entry);
    seen.add(entry.fileId);
    if (selected.length >= limit) return selected;
  }

  for (const entry of index.files) {
    if (seen.has(entry.fileId)) continue;
    selected.push(entry);
    seen.add(entry.fileId);
    if (selected.length >= limit) return selected;
  }

  return selected;
}
