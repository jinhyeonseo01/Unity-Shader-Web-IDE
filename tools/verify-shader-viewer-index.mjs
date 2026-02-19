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

async function exists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function pickLatestVersion(versionDirs) {
  return sortVersionDirNames(versionDirs).at(-1);
}

async function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");
  const config = await loadGeneratedPipelineConfig(repoRoot);
  const publicGeneratedRoot = path.join(repoRoot, config.publicGeneratedRoot);

  assert(await exists(publicGeneratedRoot), `missing: ${toPosixPath(publicGeneratedRoot)}`);

  const versions = await listVersionDirs(publicGeneratedRoot, getVersionDirRegex(config));

  assert(versions.length > 0, "no matching version directories under public generated root");
  const versionDir = pickLatestVersion(versions);
  assert(versionDir, "failed to select version directory");

  const manifestPath = path.join(publicGeneratedRoot, versionDir, "viewer", "manifest.json");
  assert(await exists(manifestPath), `missing manifest: ${toPosixPath(manifestPath)}`);

  const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
  assert(Array.isArray(manifest.files) && manifest.files.length > 0, "manifest.files is empty");
  assert(Array.isArray(manifest.symbolChunks) && manifest.symbolChunks.length > 0, "manifest.symbolChunks is empty");

  const symbolIndexRelativePath =
    typeof manifest.symbolIndexPath === "string" && manifest.symbolIndexPath.trim()
      ? manifest.symbolIndexPath
      : `/generated/${versionDir}/viewer/symbols/symbol-index.json`;
  const symbolIndexPath = path.join(
    repoRoot,
    "book",
    "public",
    symbolIndexRelativePath.replace(/^\//, "").replace(/\//g, path.sep),
  );
  assert(await exists(symbolIndexPath), `missing symbol-index: ${toPosixPath(symbolIndexPath)}`);

  const symbolIndex = JSON.parse(await fs.readFile(symbolIndexPath, "utf8"));
  const chunkEntries = Array.isArray(symbolIndex.chunks) && symbolIndex.chunks.length > 0
    ? symbolIndex.chunks
    : manifest.symbolChunks;
  assert(Array.isArray(chunkEntries) && chunkEntries.length > 0, "symbol chunk entries are empty");

  const chunkPayloads = [];
  for (const chunkEntry of chunkEntries) {
    const chunkPath = path.join(
      repoRoot,
      "book",
      "public",
      String(chunkEntry.path || "").replace(/^\//, "").replace(/\//g, path.sep),
    );
    assert(await exists(chunkPath), `missing symbols chunk: ${toPosixPath(chunkPath)}`);
    const chunkPayload = JSON.parse(await fs.readFile(chunkPath, "utf8"));
    assert(Array.isArray(chunkPayload.symbols), `invalid symbols list in chunk: ${chunkEntry.chunkKey}`);
    assert(Array.isArray(chunkPayload.references), `invalid references list in chunk: ${chunkEntry.chunkKey}`);
    chunkPayloads.push(chunkPayload);
  }

  const symbols = chunkPayloads.flatMap((chunkPayload) => chunkPayload.symbols || []);
  const references = chunkPayloads.flatMap((chunkPayload) => chunkPayload.references || []);
  assert(symbols.length > 0, "all symbol chunks combined have no symbols");
  assert(references.length > 0, "all symbol chunks combined have no references");

  const shaderFile = manifest.files.find((file) => file.language === "shaderlab");
  assert(shaderFile, "no shaderlab file found in manifest");

  const ssaoFileJsonPath = path.join(
    publicGeneratedRoot,
    versionDir,
    "viewer",
    "files",
    `${shaderFile.fileKey}.json`,
  );
  assert(await exists(ssaoFileJsonPath), `missing file payload: ${toPosixPath(ssaoFileJsonPath)}`);

  const ssaoFilePayload = JSON.parse(await fs.readFile(ssaoFileJsonPath, "utf8"));
  assert(Array.isArray(ssaoFilePayload.embeddedBlocks), "embeddedBlocks missing on shader file");
  assert(ssaoFilePayload.embeddedBlocks.length > 0, "expected embedded HLSL blocks in sample shader");

  const targetSymbol = symbols.find(
    (symbol) =>
      symbol.fileId === shaderFile.fileId &&
      symbol.kind === "function" &&
      symbol.languageContext === "embedded-hlsl",
  );
  assert(targetSymbol, "missing embedded HLSL function symbol in shader file");

  const sourceLines = String(ssaoFilePayload.source || "").split("\n");
  assert(sourceLines.length > 0, "sample file payload has empty source");
  const lineText = sourceLines[targetSymbol.range.start.line - 1] || "";
  assert(
    lineText.includes(targetSymbol.name),
    `function symbol line mismatch: ${targetSymbol.name} @ line=${targetSymbol.range.start.line}`,
  );

  const inEmbeddedHostRange = ssaoFilePayload.embeddedBlocks.some((block) => {
    const start = block.hostRange?.start?.line || 0;
    const end = block.hostRange?.end?.line || 0;
    return targetSymbol.range.start.line >= start && targetSymbol.range.start.line <= end;
  });
  assert(inEmbeddedHostRange, "embedded-hlsl symbol is not mapped to host shader coordinates");

  const hasSubShader = (ssaoFilePayload.outline || []).some((item) => item.kind === "subshader");
  const hasPass = (ssaoFilePayload.outline || []).some((item) => item.kind === "pass");
  assert(hasSubShader, "outline missing SubShader block");
  assert(hasPass, "outline missing Pass block");

  const includeTargets = (ssaoFilePayload.includes || []).map((entry) => String(entry.target || ""));
  const hasAliasIncludeTarget = includeTargets.some((target) => /^<[^>]+>\//.test(target));
  assert(hasAliasIncludeTarget, "include target mapping failed: no alias-mapped include target found");

  const hasLegacyAnchor = (ssaoFilePayload.legacyAnchors || []).some(
    (entry) => entry.symbolId === targetSymbol.symbolId,
  );
  assert(hasLegacyAnchor, "legacy anchor mapping missing for sample function");

  const hasPropertiesKeyword = /\bProperties\b/.test(ssaoFilePayload.source || "");
  if (hasPropertiesKeyword) {
    const hasPropertiesOutline = (ssaoFilePayload.outline || []).some(
      (item) => item.kind === "properties",
    );
    assert(hasPropertiesOutline, "outline missing Properties block for shader containing Properties");
  }

  process.stdout.write(
    `[verify-shader-viewer-index] ok version=${versionDir} files=${manifest.files.length} chunks=${chunkEntries.length} symbols=${symbols.length} refs=${references.length}\n`,
  );
}

main().catch((error) => {
  process.stderr.write(`[verify-shader-viewer-index] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
