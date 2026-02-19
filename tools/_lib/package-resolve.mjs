import fs from "node:fs/promises";
import path from "node:path";

async function exists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

function parseVersionTuple(version) {
  if (!version || typeof version !== "string") {
    return [0, 0, 0, 0];
  }

  const [core] = version.split("-");
  const parts = core.split(".").map((part) => Number.parseInt(part, 10));
  return [
    Number.isFinite(parts[0]) ? parts[0] : 0,
    Number.isFinite(parts[1]) ? parts[1] : 0,
    Number.isFinite(parts[2]) ? parts[2] : 0,
    Number.isFinite(parts[3]) ? parts[3] : 0,
  ];
}

function compareVersionTupleDesc(a, b) {
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    const av = Number.isFinite(a[i]) ? a[i] : 0;
    const bv = Number.isFinite(b[i]) ? b[i] : 0;
    if (av !== bv) {
      return bv - av;
    }
  }
  return 0;
}

export async function readPackageJsonVersion(packageRoot) {
  if (!packageRoot) {
    return null;
  }

  const packageJsonPath = path.join(packageRoot, "package.json");
  if (!(await exists(packageJsonPath))) {
    return null;
  }

  try {
    const raw = await fs.readFile(packageJsonPath, "utf8");
    const parsed = JSON.parse(raw);
    return parsed?.version ? String(parsed.version) : null;
  } catch {
    return null;
  }
}

export async function resolveEmbeddedOrCachePackagePath({ projectRoot, packageName }) {
  const root = path.resolve(projectRoot || ".");
  const embeddedPath = path.join(root, "Packages", packageName);
  if (await exists(embeddedPath)) {
    return embeddedPath;
  }

  const cacheRoot = path.join(root, "Library", "PackageCache");
  if (!(await exists(cacheRoot))) {
    return null;
  }

  let entries = [];
  try {
    entries = await fs.readdir(cacheRoot, { withFileTypes: true });
  } catch {
    return null;
  }

  const candidates = entries
    .filter((entry) => entry.isDirectory() && entry.name.startsWith(`${packageName}@`))
    .map((entry) => ({
      name: entry.name,
      fullPath: path.join(cacheRoot, entry.name),
      versionHint: entry.name.slice(packageName.length + 1),
    }));

  if (candidates.length === 0) {
    return null;
  }

  const rows = [];
  for (const candidate of candidates) {
    // Read package.json version if available. Fallback to dirname suffix.
    // This mirrors the old PS1 behavior while staying resilient.
    // eslint-disable-next-line no-await-in-loop
    const version = (await readPackageJsonVersion(candidate.fullPath)) || candidate.versionHint;
    rows.push({
      ...candidate,
      version,
      versionTuple: parseVersionTuple(version),
    });
  }

  rows.sort((a, b) => {
    const versionDiff = compareVersionTupleDesc(a.versionTuple, b.versionTuple);
    if (versionDiff !== 0) {
      return versionDiff;
    }
    return b.name.localeCompare(a.name, undefined, { sensitivity: "base", numeric: true });
  });

  return rows[0]?.fullPath || null;
}

