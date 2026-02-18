import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

function toPosixPath(value) {
  return value.replace(/\\/g, "/");
}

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
  return versionDirs
    .slice()
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }))
    .at(-1);
}

async function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");
  const publicGeneratedRoot = path.join(repoRoot, "book", "public", "generated");

  assert(await exists(publicGeneratedRoot), `missing: ${toPosixPath(publicGeneratedRoot)}`);

  const entries = await fs.readdir(publicGeneratedRoot, { withFileTypes: true });
  const versions = entries
    .filter((entry) => entry.isDirectory() && /^urp-[^/]+$/.test(entry.name))
    .map((entry) => entry.name);

  assert(versions.length > 0, "no urp-* directories under book/public/generated");
  const versionDir = pickLatestVersion(versions);
  assert(versionDir, "failed to select version directory");

  const manifestPath = path.join(publicGeneratedRoot, versionDir, "viewer", "manifest.json");
  assert(await exists(manifestPath), `missing manifest: ${toPosixPath(manifestPath)}`);

  const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
  assert(Array.isArray(manifest.files) && manifest.files.length > 0, "manifest.files is empty");
  assert(Array.isArray(manifest.symbolChunks) && manifest.symbolChunks.length > 0, "manifest.symbolChunks is empty");

  const allChunk = manifest.symbolChunks.find((chunk) => chunk.chunkKey === "all") || manifest.symbolChunks[0];
  const chunkPath = path.join(
    repoRoot,
    "book",
    "public",
    allChunk.path.replace(/^\//, "").replace(/\//g, path.sep),
  );
  assert(await exists(chunkPath), `missing symbols chunk: ${toPosixPath(chunkPath)}`);

  const chunk = JSON.parse(await fs.readFile(chunkPath, "utf8"));
  assert(Array.isArray(chunk.symbols) && chunk.symbols.length > 0, "symbols chunk has no symbols");
  assert(Array.isArray(chunk.references) && chunk.references.length > 0, "symbols chunk has no references");

  const ssaoFile = manifest.files.find((file) =>
    file.fileId === "<URP>/Shaders/Utils/ScreenSpaceAmbientOcclusion.shader",
  );
  assert(ssaoFile, "missing sample file: ScreenSpaceAmbientOcclusion.shader");

  const ssaoFileJsonPath = path.join(
    publicGeneratedRoot,
    versionDir,
    "viewer",
    "files",
    `${ssaoFile.fileKey}.json`,
  );
  assert(await exists(ssaoFileJsonPath), `missing file payload: ${toPosixPath(ssaoFileJsonPath)}`);

  const ssaoFilePayload = JSON.parse(await fs.readFile(ssaoFileJsonPath, "utf8"));
  assert(Array.isArray(ssaoFilePayload.embeddedBlocks), "embeddedBlocks missing on shader file");
  assert(ssaoFilePayload.embeddedBlocks.length > 0, "expected embedded HLSL blocks in sample shader");

  const targetSymbol = chunk.symbols.find(
    (symbol) =>
      symbol.fileId === ssaoFile.fileId &&
      symbol.kind === "function" &&
      symbol.name === "FragBilateralAfterOpaque",
  );
  assert(targetSymbol, "missing sample function symbol FragBilateralAfterOpaque");

  const sourceLines = String(ssaoFilePayload.source || "").split("\n");
  assert(sourceLines.length > 0, "sample file payload has empty source");
  const lineText = sourceLines[targetSymbol.range.start.line - 1] || "";
  assert(
    lineText.includes(targetSymbol.name),
    `function symbol line mismatch: line=${targetSymbol.range.start.line}`,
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

  const includeTargets = new Set((ssaoFilePayload.includes || []).map((entry) => entry.target));
  assert(includeTargets.has("<URP>/ShaderLibrary/SSAO.hlsl"), "include target mapping failed for SSAO include");

  const hasLegacyAnchor = (ssaoFilePayload.legacyAnchors || []).some(
    (entry) => entry.symbolId === targetSymbol.symbolId,
  );
  assert(hasLegacyAnchor, "legacy anchor mapping missing for sample function");

  const shaderWithProperties = manifest.files.find((file) => {
    if (file.language !== "shaderlab") return false;
    const maybePayloadPath = path.join(
      publicGeneratedRoot,
      versionDir,
      "viewer",
      "files",
      `${file.fileKey}.json`,
    );
    return maybePayloadPath;
  });
  assert(shaderWithProperties, "no shaderlab files found for properties check");

  const propertyCheckPayloadPath = path.join(
    publicGeneratedRoot,
    versionDir,
    "viewer",
    "files",
    `${shaderWithProperties.fileKey}.json`,
  );
  const propertyCheckPayload = JSON.parse(await fs.readFile(propertyCheckPayloadPath, "utf8"));
  const hasPropertiesKeyword = /\bProperties\b/.test(propertyCheckPayload.source || "");
  if (hasPropertiesKeyword) {
    const hasPropertiesOutline = (propertyCheckPayload.outline || []).some(
      (item) => item.kind === "properties",
    );
    assert(hasPropertiesOutline, "outline missing Properties block for shader containing Properties");
  }

  process.stdout.write(
    `[verify-shader-viewer-index] ok version=${versionDir} files=${manifest.files.length} symbols=${chunk.symbols.length} refs=${chunk.references.length}\n`,
  );
}

main().catch((error) => {
  process.stderr.write(`[verify-shader-viewer-index] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
