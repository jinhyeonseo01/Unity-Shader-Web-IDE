import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCAN_ROOTS = [
  "src/pages",
  "src/layouts",
  "src/components",
  "src/scripts",
];

const RUNTIME_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".mjs", ".astro", ".html"]);

const EXCLUDED_PATH_PREFIXES = [
  "src/scripts/shader-viewer/",
];

const CHECKS = [
  {
    key: "data-shader-viewer-root",
    test: (source) => source.includes("data-shader-viewer-root"),
  },
  {
    key: "mountShaderViewerRoots",
    test: (source) => source.includes("mountShaderViewerRoots"),
  },
  {
    key: "shader-viewer/bootstrap import",
    test: (source) => source.includes("scripts/shader-viewer/bootstrap")
      || source.includes("./shader-viewer/bootstrap")
      || source.includes("../shader-viewer/bootstrap"),
  },
];

function toPosix(value) {
  return String(value || "").replace(/\\/g, "/");
}

function isExcluded(relativePath) {
  const normalized = toPosix(relativePath);
  return EXCLUDED_PATH_PREFIXES.some((prefix) => normalized.startsWith(prefix));
}

function isRuntimeFile(relativePath) {
  const extension = path.extname(relativePath).toLowerCase();
  return RUNTIME_EXTENSIONS.has(extension);
}

async function walkFiles(dirPath, basePath, out) {
  let entries = [];
  try {
    entries = await fs.readdir(dirPath, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    const relativePath = toPosix(path.relative(basePath, fullPath));
    if (entry.isDirectory()) {
      // eslint-disable-next-line no-await-in-loop
      await walkFiles(fullPath, basePath, out);
      continue;
    }
    if (!isRuntimeFile(relativePath)) continue;
    if (isExcluded(relativePath)) continue;
    out.push({ fullPath, relativePath });
  }
}

async function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");
  const files = [];

  for (const scanRoot of SCAN_ROOTS) {
    // eslint-disable-next-line no-await-in-loop
    await walkFiles(path.join(repoRoot, scanRoot), repoRoot, files);
  }

  const violations = [];
  for (const file of files) {
    // eslint-disable-next-line no-await-in-loop
    const source = await fs.readFile(file.fullPath, "utf8");
    for (const check of CHECKS) {
      if (!check.test(source)) continue;
      violations.push(`${file.relativePath}: ${check.key}`);
    }
  }

  if (violations.length > 0) {
    process.stderr.write("[check-no-v1-viewer-runtime] detected legacy v1 runtime usage outside legacy module:\n");
    for (const violation of violations) {
      process.stderr.write(` - ${violation}\n`);
    }
    process.exitCode = 1;
    return;
  }

  process.stdout.write(`[check-no-v1-viewer-runtime] ok scanned=${files.length}\n`);
}

main().catch((error) => {
  process.stderr.write(`[check-no-v1-viewer-runtime] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
