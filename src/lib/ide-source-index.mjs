import fs from "node:fs";
import path from "node:path";
import { hasIdeFileRoute, toIdeFileRoutePath } from "./ide-file-routes.mjs";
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

function readIndexV5() {
  const root = path.join(process.cwd(), "book", "public", "generated", "v5");
  try {
    const current = JSON.parse(fs.readFileSync(path.join(root, "current.json"), "utf8"));
    const dir = path.join(root, current.root);
    const manifest = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8"));
    return { dir, files: Array.isArray(manifest.files) ? manifest.files : [] };
  } catch {
    return null; // index not generated: v2 files only
  }
}

let fileEntriesCache = null;

// Shader files with entry pages: the v2 manifest entries plus the files only
// Index v5 lists (e.g. the shader files under Runtime/), except the link-only
// built-in CGIncludes. `sourceFile` is the
// v5 plain-text source when the index has the file.
export function getShaderFileEntries() {
  if (fileEntriesCache) {
    return fileEntriesCache;
  }
  const manifest = getManifest(resolveViewerPageContext());
  const v2Files = Array.isArray(manifest.files) ? manifest.files : [];
  const v5 = readIndexV5();
  const v5ById = new Map((v5?.files ?? []).map((file) => [file.fileId, file]));
  const sourceFileOf = (fileId) => {
    const file = v5ById.get(fileId);
    return file ? path.join(v5.dir, "sources", `${file.key}.txt`) : null;
  };
  const entries = v2Files.map((entry) => ({ ...entry, sourceFile: sourceFileOf(entry.fileId) }));
  const listed = new Set(v2Files.map((entry) => entry.fileId));
  for (const file of v5?.files ?? []) {
    if (listed.has(file.fileId) || !hasIdeFileRoute(file.fileId)) continue;
    entries.push({
      fileId: file.fileId,
      fileKey: file.key,
      displayPath: file.fileId,
      language: file.language === "shaderlab" ? "shaderlab" : "hlsl",
      lineCount: Number(file.lineCount || 0),
      symbolCount: Number(file.symbols || 0),
      outlineCount: 0,
      includesCount: 0,
      filePath: "",
      sourceFile: sourceFileOf(file.fileId),
    });
  }
  fileEntriesCache = entries;
  return entries;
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
