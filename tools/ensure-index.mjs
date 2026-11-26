// Builds Index v5 only when its inputs changed (plan Phase 7: no index
// generation in the deploy build). The inputs are the synced Unity sources
// (Packages/), the analyzer (src/analysis-core/) and the generator; their
// fingerprint is stored next to the cache (.cache/index-v5-stamp.json). With
// an index whose fingerprint matches, `prebuild` skips the ~2 minute, 8 GB
// generation; deploying a locally built dist (`pnpm deploy:pages`) never runs it.
//
//   node tools/ensure-index.mjs [--force]

import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const INPUT_ROOTS = ["Packages", "src/analysis-core", "tools/build-index.mjs", "tools/_lib"];
const INDEX_ROOT = path.join(repoRoot, "book", "public", "generated", "v5");
const STAMP_PATH = path.join(repoRoot, ".cache", "index-v5-stamp.json");

function listFiles(target) {
  const stat = fs.statSync(target, { throwIfNoEntry: false });
  if (!stat) return [];
  if (stat.isFile()) return [target];
  return fs.readdirSync(target, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((entry) => listFiles(path.join(target, entry.name)));
}

function fingerprint() {
  const hash = crypto.createHash("sha1");
  for (const root of INPUT_ROOTS) {
    for (const file of listFiles(path.join(repoRoot, root))) {
      hash.update(path.relative(repoRoot, file).replace(/\\/g, "/"));
      hash.update("\0");
      // Line endings depend on the checkout (core.autocrlf), not the content.
      hash.update(fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n"));
      hash.update("\0");
    }
  }
  return hash.digest("hex");
}

const hasIndex = () => fs.existsSync(INDEX_ROOT)
  && fs.readdirSync(INDEX_ROOT).some((dir) => fs.existsSync(path.join(INDEX_ROOT, dir, "manifest.json")));

const readStamp = () => {
  try {
    return JSON.parse(fs.readFileSync(STAMP_PATH, "utf8")).fingerprint ?? null;
  } catch {
    return null;
  }
};

const current = fingerprint();
if (!process.argv.includes("--force") && hasIndex() && readStamp() === current) {
  process.stdout.write(`[ensure-index] up to date (${current.slice(0, 12)}), skipping build-index\n`);
  process.exit(0);
}

process.stdout.write("[ensure-index] index missing or inputs changed, running build-index\n");
const result = spawnSync(process.execPath, [
  "--max-old-space-size=8192",
  "--disable-warning=ExperimentalWarning",
  "--disable-warning=MODULE_TYPELESS_PACKAGE_JSON",
  "--import", "./tools/_lib/ts-register.mjs",
  "tools/build-index.mjs",
], { cwd: repoRoot, stdio: "inherit" });
if (result.status !== 0) process.exit(result.status ?? 1);
fs.mkdirSync(path.dirname(STAMP_PATH), { recursive: true });
fs.writeFileSync(STAMP_PATH, `${JSON.stringify({ fingerprint: current, builtAt: new Date().toISOString() }, null, 2)}\n`);
