import fs from "node:fs";
import path from "node:path";
import { toIdeFileRoutePath } from "./ide-file-routes.mjs";
import { resolveViewerPageContext } from "./viewer-page";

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

function getManifest(context) {
  const manifestPath = path.join(
    process.cwd(),
    "book",
    "public",
    "generated",
    context.versionDir,
    "viewer-v2",
    "manifest.json",
  );
  return JSON.parse(fs.readFileSync(manifestPath, "utf8"));
}

export function getShaderSourceIndex() {
  if (sourceIndexCache) {
    return sourceIndexCache;
  }

  const context = resolveViewerPageContext();
  const manifest = getManifest(context);
  const files = Array.isArray(manifest.files) ? manifest.files : [];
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
    versionDir: context.versionDir,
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
