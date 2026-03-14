import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generateVersion } from "../generate-shader-viewer-index-v2.mjs";
import { verifyVersion } from "../verify-shader-viewer-index-v2.mjs";
import { listViewerV2VersionDirs } from "../_lib/viewer-v2-manifest-utils.mjs";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "../..");
  const generatedRoot = path.join(repoRoot, "book", "public", "generated");
  const versionDirs = await listViewerV2VersionDirs(generatedRoot);
  if (versionDirs.length === 0) {
    throw new Error("no viewer-v2 manifests found");
  }

  const versionDir = versionDirs[versionDirs.length - 1];
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), "svv2-clean-deploy-"));
  const tempGeneratedRoot = path.join(tempRoot, "generated");
  const sourceVersionRoot = path.join(generatedRoot, versionDir);
  const tempVersionRoot = path.join(tempGeneratedRoot, versionDir);

  try {
    await fs.mkdir(tempGeneratedRoot, { recursive: true });
    await fs.cp(sourceVersionRoot, tempVersionRoot, { recursive: true, force: true });
    await fs.rm(path.join(tempVersionRoot, "viewer-v2", "builds"), { recursive: true, force: true });

    const result = await generateVersion({
      repoRoot,
      unityProjectRoot: repoRoot,
      generatedRoot: tempGeneratedRoot,
      versionDir,
    });
    assert(result.ok, `clean-deploy synthetic generation failed: ${String(result.reason || "unknown")}`);

    const verification = await verifyVersion(tempGeneratedRoot, versionDir);
    const manifestPath = path.join(tempVersionRoot, "viewer-v2", "manifest.json");
    const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
    assert(Array.isArray(manifest.files) && manifest.files.length > 0, "synthetic clean-deploy manifest is empty");
    assert(verification.fileCount > 0, "synthetic clean-deploy verification reports zero files");

    const publicRoot = path.resolve(tempGeneratedRoot, "..");
    const valueIndex = JSON.parse(
      await fs.readFile(path.join(publicRoot, String(manifest.domainIndexPaths.value || "").replace(/^\/+/, "")), "utf8"),
    );
    const typeIndex = JSON.parse(
      await fs.readFile(path.join(publicRoot, String(manifest.typeTablePaths?.[0] || "").replace(/^\/+/, "")), "utf8"),
    );
    const bindingIndex = JSON.parse(
      await fs.readFile(path.join(publicRoot, String(manifest.bindingTablePaths?.[0] || "").replace(/^\/+/, "")), "utf8"),
    );
    assert(Number(valueIndex.symbolCount || 0) > 0, "synthetic clean-deploy value domain collapsed to zero symbols");
    assert(Number(typeIndex.typeCount || 0) > 0, "synthetic clean-deploy type table collapsed to zero entries");
    assert(Number(bindingIndex.bindingCount || 0) > 0, "synthetic clean-deploy binding table collapsed to zero entries");

    process.stdout.write(
      `[check-clean-deploy-generator] ok version=${versionDir} files=${manifest.files.length} `
      + `valueSymbols=${valueIndex.symbolCount} types=${typeIndex.typeCount} bindings=${bindingIndex.bindingCount}\n`,
    );
  } finally {
    await fs.rm(tempRoot, { recursive: true, force: true });
  }
}

main().catch((error) => {
  process.stderr.write(`[check-clean-deploy-generator] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
