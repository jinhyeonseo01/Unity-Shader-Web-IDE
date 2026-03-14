import fs from "node:fs/promises";
import path from "node:path";
import { pathExists } from "./viewer-v2-manifest-utils.mjs";

export function buildLocalBuildVersion(date = new Date()) {
  return date.toISOString();
}

function encodeBuildPathSegment(value) {
  return Buffer.from(String(value || "").trim() || "build", "utf8").toString("base64url");
}

export function buildStableViewerV2PublishPaths(generatedRoot, versionDir, buildVersion) {
  const versionRoot = path.join(generatedRoot, versionDir);
  const buildSegment = encodeBuildPathSegment(buildVersion);
  const stamp = `${Date.now()}-${process.pid}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    versionRoot,
    liveRoot: path.join(versionRoot, "viewer-v2"),
    stagingRoot: path.join(versionRoot, `viewer-v2.__staging__${stamp}`),
    buildSegment,
    liveBuildRoot: path.join(versionRoot, "viewer-v2", "builds", buildSegment),
    stagingBuildRoot: path.join(versionRoot, `viewer-v2.__staging__${stamp}`, "builds", buildSegment),
  };
}

async function swapPublishedViewerV2Manifest(liveManifestPath, stagedManifestPath) {
  const backupManifestPath = `${liveManifestPath}.__prev__`;
  try {
    if (await pathExists(backupManifestPath)) {
      await fs.rm(backupManifestPath, { force: true });
    }
    if (await pathExists(liveManifestPath)) {
      await fs.rename(liveManifestPath, backupManifestPath);
    }
    await fs.rename(stagedManifestPath, liveManifestPath);
  } catch (error) {
    if (!(await pathExists(liveManifestPath)) && await pathExists(backupManifestPath)) {
      try {
        await fs.rename(backupManifestPath, liveManifestPath);
      } catch {
        // Preserve original failure; recovery is best-effort only.
      }
    }
    throw error;
  }
  if (await pathExists(backupManifestPath)) {
    await fs.rm(backupManifestPath, { force: true });
  }
}

export async function publishStableViewerV2Root({
  liveRoot,
  liveBuildRoot,
  stagingRoot,
  stagingBuildRoot,
  buildSegment,
  previousBuildVersion,
}) {
  const liveBuildsRoot = path.join(liveRoot, "builds");
  await fs.mkdir(liveBuildsRoot, { recursive: true });
  if (await pathExists(liveBuildRoot)) {
    await fs.rm(liveBuildRoot, { recursive: true, force: true });
  }
  await fs.cp(stagingBuildRoot, liveBuildRoot, { recursive: true, force: true });
  await swapPublishedViewerV2Manifest(path.join(liveRoot, "manifest.json"), path.join(stagingRoot, "manifest.json"));

  const keepSegments = new Set([buildSegment]);
  if (previousBuildVersion) {
    keepSegments.add(encodeBuildPathSegment(previousBuildVersion));
  }
  if (await pathExists(liveBuildsRoot)) {
    const entries = await fs.readdir(liveBuildsRoot, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      if (keepSegments.has(entry.name)) continue;
      // eslint-disable-next-line no-await-in-loop
      await fs.rm(path.join(liveBuildsRoot, entry.name), { recursive: true, force: true });
    }
  }
  await fs.rm(stagingRoot, { recursive: true, force: true });
}

export function resolveGeneratedPublicPath(generatedRoot, publicPath) {
  const normalized = String(publicPath || "").trim().replace(/^\/+/, "");
  if (!normalized) return null;
  if (!normalized.startsWith("generated/")) return null;
  return path.join(path.resolve(generatedRoot, ".."), normalized);
}
