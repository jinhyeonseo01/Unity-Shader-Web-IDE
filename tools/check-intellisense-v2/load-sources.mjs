import fs from "node:fs/promises";
import path from "node:path";

function toRepoPath(repoRoot, relativePath) {
  return path.join(repoRoot, ...String(relativePath || "").split("/"));
}

export async function loadSources(repoRoot, relativePaths) {
  const uniquePaths = [...new Set(relativePaths)];
  const entries = await Promise.all(
    uniquePaths.map(async (relativePath) => {
      const source = await fs.readFile(toRepoPath(repoRoot, relativePath), "utf8");
      return [relativePath, source];
    }),
  );
  return Object.fromEntries(entries);
}

export async function loadJson(repoRoot, relativePath) {
  const raw = await fs.readFile(toRepoPath(repoRoot, relativePath), "utf8");
  return JSON.parse(raw);
}

export function resolveRepoPath(repoRoot, relativePath) {
  return toRepoPath(repoRoot, relativePath);
}
