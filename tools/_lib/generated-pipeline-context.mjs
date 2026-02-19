import path from "node:path";
import { buildVersionDir, loadGeneratedPipelineConfig } from "./generated-pipeline-config.mjs";
import { readPackageJsonVersion, resolveEmbeddedOrCachePackagePath } from "./package-resolve.mjs";

export async function getGeneratedPipelineConfig(repoRoot) {
  return loadGeneratedPipelineConfig(repoRoot);
}

export function getGeneratedPipelinePackage(packages, scope) {
  return (packages || []).find((pkg) => String(pkg.scope) === String(scope)) || null;
}

export async function resolveGeneratedPipelineContext({ projectRoot, repoRoot, config }) {
  const resolvedProjectRoot = path.resolve(projectRoot || ".");
  const resolvedRepoRoot = path.resolve(repoRoot || ".");
  const cfg = config || (await loadGeneratedPipelineConfig(resolvedRepoRoot));

  const packages = [];
  for (const pkg of cfg.packages || []) {
    // Keep the same package discovery strategy as the previous PS1 scripts.
    // eslint-disable-next-line no-await-in-loop
    const root = await resolveEmbeddedOrCachePackagePath({
      projectRoot: resolvedProjectRoot,
      packageName: pkg.packageName,
    });
    // eslint-disable-next-line no-await-in-loop
    const version = root ? await readPackageJsonVersion(root) : null;
    packages.push({
      ...pkg,
      root,
      version,
    });
  }

  const primaryPackage = packages.find((pkg) => pkg.isPrimary) || packages[0] || null;
  const versionDirName = buildVersionDir(cfg, primaryPackage?.version || "unknown");

  return {
    projectRoot: resolvedProjectRoot,
    packages,
    primaryPackage,
    versionDirName,
    generatedRootPath: path.join(resolvedRepoRoot, ...String(cfg.generatedRoot || "book/generated").split("/")),
    publicGeneratedRootPath: path.join(
      resolvedRepoRoot,
      ...String(cfg.publicGeneratedRoot || "book/public/generated").split("/"),
    ),
  };
}

