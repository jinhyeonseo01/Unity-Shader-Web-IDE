import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

async function exists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

function toPosix(value) {
  return String(value || "").replace(/\\/g, "/");
}

async function listVersionDirs(generatedRoot) {
  let entries = [];
  try {
    entries = await fs.readdir(generatedRoot, { withFileTypes: true });
  } catch {
    return [];
  }
  const out = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (!/^urp-[^/]+$/i.test(entry.name)) continue;
    const manifestPath = path.join(generatedRoot, entry.name, "viewer-v2", "manifest.json");
    // eslint-disable-next-line no-await-in-loop
    if (await exists(manifestPath)) {
      out.push(entry.name);
    }
  }
  return out.sort((a, b) => a.localeCompare(b, "en", { numeric: true, sensitivity: "base" }));
}

async function verifyVersion(generatedRoot, versionDir) {
  const root = path.join(generatedRoot, versionDir, "viewer-v2");
  const manifestPath = path.join(root, "manifest.json");
  const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
  if (!Array.isArray(manifest.files) || manifest.files.length === 0) {
    throw new Error(`no files in manifest (${versionDir})`);
  }
  if (typeof manifest.languageCatalogPath !== "string" || !manifest.languageCatalogPath.startsWith("/")) {
    throw new Error(`invalid languageCatalogPath (${versionDir})`);
  }
  if (manifest.symbolIndexPath !== undefined && (typeof manifest.symbolIndexPath !== "string" || !manifest.symbolIndexPath.startsWith("/"))) {
    throw new Error(`invalid symbolIndexPath (${versionDir})`);
  }
  if (manifest.symbolTablePath !== undefined && (typeof manifest.symbolTablePath !== "string" || !manifest.symbolTablePath.startsWith("/"))) {
    throw new Error(`invalid symbolTablePath (${versionDir})`);
  }

  const publicRoot = path.resolve(generatedRoot, "..");
  const symbolIndexPathRel = typeof manifest.symbolIndexPath === "string" && manifest.symbolIndexPath.trim()
    ? manifest.symbolIndexPath
    : `/${toPosix(path.join("generated", versionDir, "viewer-v2", "symbols", "symbol-index.json"))}`;
  const symbolIndexPath = path.join(publicRoot, symbolIndexPathRel.replace(/^\/+/, ""));
  const catalogPath = path.join(publicRoot, manifest.languageCatalogPath.replace(/^\/+/, ""));
  if (!(await exists(symbolIndexPath))) {
    throw new Error(`missing symbol index (${versionDir})`);
  }
  if (!(await exists(catalogPath))) {
    throw new Error(`missing language catalog (${versionDir})`);
  }

  const symbolIndex = JSON.parse(await fs.readFile(symbolIndexPath, "utf8"));
  if (!Array.isArray(symbolIndex.chunks) || symbolIndex.chunks.length === 0) {
    throw new Error(`symbol index chunks is empty (${versionDir})`);
  }

  let chunkSymbolCount = 0;
  let chunkReferenceCount = 0;
  const seenChunkPaths = new Set();
  for (const chunkEntry of symbolIndex.chunks) {
    const chunkPathRel = String(chunkEntry.path || "");
    if (!chunkPathRel.startsWith("/")) {
      throw new Error(`chunk path must be absolute (${versionDir})`);
    }
    if (seenChunkPaths.has(chunkPathRel)) {
      throw new Error(`duplicated chunk path ${chunkPathRel} (${versionDir})`);
    }
    seenChunkPaths.add(chunkPathRel);
    const chunkPath = path.join(publicRoot, chunkPathRel.replace(/^\/+/, ""));
    // eslint-disable-next-line no-await-in-loop
    if (!(await exists(chunkPath))) {
      throw new Error(`missing symbol chunk ${chunkPathRel} (${versionDir})`);
    }
    // eslint-disable-next-line no-await-in-loop
    const chunk = JSON.parse(await fs.readFile(chunkPath, "utf8"));
    if (!Array.isArray(chunk.symbols)) {
      throw new Error(`chunk symbols is not an array (${versionDir})`);
    }
    if (!Array.isArray(chunk.references)) {
      throw new Error(`chunk references is not an array (${versionDir})`);
    }
    chunkSymbolCount += chunk.symbols.length;
    chunkReferenceCount += chunk.references.length;
  }

  if (Number(symbolIndex.symbolCount || 0) !== chunkSymbolCount) {
    throw new Error(`symbol index count mismatch (${versionDir})`);
  }
  if (Number(symbolIndex.referenceCount || 0) !== chunkReferenceCount) {
    throw new Error(`reference index count mismatch (${versionDir})`);
  }

  if (typeof manifest.symbolTablePath === "string" && manifest.symbolTablePath.trim()) {
    const symbolTablePath = path.join(publicRoot, manifest.symbolTablePath.replace(/^\/+/, ""));
    if (!(await exists(symbolTablePath))) {
      throw new Error(`missing legacy symbol table (${versionDir})`);
    }
  }

  let totalFileSymbols = 0;
  for (const file of manifest.files) {
    if (typeof file.filePath !== "string" || !file.filePath.startsWith("/")) {
      throw new Error(`invalid filePath for ${file.fileId} (${versionDir})`);
    }
    const filePath = path.join(publicRoot, file.filePath.replace(/^\/+/, ""));
    // eslint-disable-next-line no-await-in-loop
    if (!(await exists(filePath))) {
      throw new Error(`missing file payload ${file.fileId} (${versionDir})`);
    }
    // eslint-disable-next-line no-await-in-loop
    const payload = JSON.parse(await fs.readFile(filePath, "utf8"));
    if (!Array.isArray(payload.symbolIds)) {
      throw new Error(`invalid symbolIds in ${file.fileId} (${versionDir})`);
    }
    totalFileSymbols += payload.symbolIds.length;
  }

  return {
    versionDir,
    fileCount: manifest.files.length,
    symbolCount: chunkSymbolCount,
    referenceCount: chunkReferenceCount,
    chunkCount: symbolIndex.chunks.length,
    fileSymbolLinks: totalFileSymbols,
    manifestPath,
  };
}

async function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");
  const generatedRoot = path.join(repoRoot, "book", "public", "generated");
  const versionDirs = await listVersionDirs(generatedRoot);
  if (versionDirs.length === 0) {
    process.stdout.write("[verify-shader-viewer-index-v2] skip: no viewer-v2 manifests\n");
    return;
  }

  for (const versionDir of versionDirs) {
    // eslint-disable-next-line no-await-in-loop
    const result = await verifyVersion(generatedRoot, versionDir);
    process.stdout.write(
      `[verify-shader-viewer-index-v2] ok version=${result.versionDir} `
      + `files=${result.fileCount} chunks=${result.chunkCount} symbols=${result.symbolCount} refs=${result.referenceCount} `
      + `symbolLinks=${result.fileSymbolLinks} path=${toPosix(path.relative(repoRoot, result.manifestPath))}\n`,
    );
  }
}

main().catch((error) => {
  process.stderr.write(`[verify-shader-viewer-index-v2] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
