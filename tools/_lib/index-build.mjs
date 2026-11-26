// Index v5 build state, shared by the generator, `ensure-index`, `check:index`
// and the core tests.
//
// The index is a pure function of its inputs (`INDEX_INPUTS`: the synced
// Unity sources, the analyzer, the generator and the tool libraries it
// loads; not the other tools in tools/_lib, so changing a check or a suite
// runner does not force a rebuild). `build-index` writes the inputs' fingerprint next to the cache
// (.cache/index-v5-stamp.json) when it builds the default output, so an index
// whose stamp matches the current inputs is exactly what a new build would
// write (`check:index` verifies that builds are deterministic). Tools that
// need a current index call `ensureIndex()`: no build when the stamp matches.

import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const INDEX_INPUTS = [
  "Packages", "src/analysis-core", "src/lib/package-source-files.mjs", "tools/build-index.mjs",
  "tools/_lib/index-build.mjs", "tools/_lib/parallel-tasks.mjs", "tools/_lib/ts-register.mjs", "tools/_lib/ts-resolve-hook.mjs",
];
export const INDEX_ROOT = path.join(repoRoot, "book", "public", "generated", "v5");
const STAMP_PATH = path.join(repoRoot, ".cache", "index-v5-stamp.json");

function listFiles(target) {
  const stat = fs.statSync(target, { throwIfNoEntry: false });
  if (!stat) return [];
  if (stat.isFile()) return [target];
  return fs.readdirSync(target, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((entry) => listFiles(path.join(target, entry.name)));
}

/** sha1 over the input files' paths and contents (line endings normalized: they depend on the checkout). */
export function indexFingerprint() {
  const hash = crypto.createHash("sha1");
  for (const root of INDEX_INPUTS) {
    for (const file of listFiles(path.join(repoRoot, root))) {
      hash.update(path.relative(repoRoot, file).replace(/\\/g, "/"));
      hash.update("\0");
      hash.update(fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n"));
      hash.update("\0");
    }
  }
  return hash.digest("hex");
}

/** The default output directory named by current.json, or null. */
export function currentIndexDir() {
  try {
    const { root } = JSON.parse(fs.readFileSync(path.join(INDEX_ROOT, "current.json"), "utf8"));
    const dir = path.join(INDEX_ROOT, root);
    return fs.existsSync(path.join(dir, "manifest.json")) ? dir : null;
  } catch {
    return null;
  }
}

const readStamp = () => {
  try {
    return JSON.parse(fs.readFileSync(STAMP_PATH, "utf8")).fingerprint ?? null;
  } catch {
    return null;
  }
};

export function writeIndexStamp(fingerprint) {
  fs.mkdirSync(path.dirname(STAMP_PATH), { recursive: true });
  fs.writeFileSync(STAMP_PATH, `${JSON.stringify({ fingerprint, builtAt: new Date().toISOString() }, null, 2)}\n`);
}

/** True when the default index exists and was built from the current inputs. */
export const isIndexCurrent = (fingerprint = indexFingerprint()) => currentIndexDir() !== null && readStamp() === fingerprint;

/** Runs the generator (`--out <dir>` when given; default output otherwise). Throws on failure. */
export function runBuildIndex({ out = null, quiet = false } = {}) {
  const result = spawnSync(process.execPath, [
    "--max-old-space-size=8192",
    "--import", "./tools/_lib/ts-register.mjs", "tools/build-index.mjs", ...(out ? ["--out", out] : []),
  ], { cwd: repoRoot, encoding: "utf8", stdio: quiet ? "pipe" : "inherit" });
  if (result.status !== 0) throw new Error(`build-index failed (exit ${result.status})${quiet ? `: ${result.stderr}` : ""}`);
  return (result.stdout ?? "").trim();
}

/** Builds the default index unless it is current; returns its directory. */
export function ensureIndex({ force = false, quiet = false } = {}) {
  const fingerprint = indexFingerprint();
  const log = (line) => (quiet ? process.stderr : process.stdout).write(`[ensure-index] ${line}\n`);
  if (!force && isIndexCurrent(fingerprint)) {
    log(`up to date (${fingerprint.slice(0, 12)}), skipping build-index`);
  } else {
    log("index missing or inputs changed, running build-index");
    runBuildIndex({ quiet });
  }
  return currentIndexDir();
}
