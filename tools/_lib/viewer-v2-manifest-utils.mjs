import fs from "node:fs/promises";
import path from "node:path";

export async function pathExists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

export function toPosixPath(value) {
  return String(value || "").replace(/\\/g, "/");
}

export async function listViewerV2VersionDirs(generatedRoot) {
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
    if (await pathExists(manifestPath)) out.push(entry.name);
  }
  return out.sort((a, b) => a.localeCompare(b, "en", { numeric: true, sensitivity: "base" }));
}
