#!/usr/bin/env node
// Index v5 checks (plan Phase 4 exit criteria):
//   - determinism: two builds produce byte-identical output
//   - manifest file count == shader files in Packages/ (incl. link-only built-in CGIncludes)
//   - no duplicate symbol ids inside a unit file within one profile (the same
//     id may name another declaration in another profile, e.g. an #if branch)
//   - golden lookups answered from the index alone (no analysis at runtime)
//
//   node --import ./tools/_lib/ts-register.mjs tools/checks/check-index.mjs

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const errors = [];

const build = (out) => {
  const r = spawnSync(process.execPath, [
    "--max-old-space-size=8192", "--disable-warning=ExperimentalWarning", "--disable-warning=MODULE_TYPELESS_PACKAGE_JSON",
    "--import", "./tools/_lib/ts-register.mjs", "tools/build-index.mjs", "--out", out,
  ], { cwd: repoRoot, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`build-index failed: ${r.stderr}`);
  return r.stdout.trim();
};
const digest = (dir) => {
  const h = crypto.createHash("sha1");
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else h.update(`${path.relative(dir, p)}\n`).update(fs.readFileSync(p));
    }
  };
  walk(dir);
  return h.digest("hex");
};

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "index-v5-"));
const a = path.join(tmp, "a");
const b = path.join(tmp, "b");
const log = build(a);
build(b);
const da = digest(a);
const db = digest(b);
if (da !== db) errors.push(`non-deterministic output: ${da} != ${db}`);

const manifest = JSON.parse(fs.readFileSync(path.join(a, "manifest.json"), "utf8"));
const { PACKAGE_SOURCE_DIRS } = await import(pathToFileURL(path.join(repoRoot, "src/analysis-core/preprocess/include-resolver.ts")).href);
let shaderFiles = 0;
for (const dir of Object.values(PACKAGE_SOURCE_DIRS)) {
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.isDirectory()) walk(path.join(d, e.name));
      else if (/\.(hlsl|hlsli|cginc|shader|compute)$/i.test(e.name)) shaderFiles += 1;
    }
  };
  walk(path.join(repoRoot, dir));
}
if (manifest.files.length !== shaderFiles) errors.push(`manifest files ${manifest.files.length} != shader files ${shaderFiles}`);

const unitOf = (fileId) => JSON.parse(fs.readFileSync(path.join(a, "units", `${Buffer.from(fileId).toString("base64url")}.json`), "utf8"));
// Same rule as IndexClient `rowInProfile` for one profile bit (0 = no keywords).
const inProfile = (mask, bit) => !mask || (mask[0] === "-") !== mask.slice(1).split(",").map(Number).includes(bit);
const profileBits = (manifest.profiles ?? [{ bit: 0 }]).map((p) => p.bit);
let duplicates = 0;
for (const f of manifest.files) {
  const u = unitOf(f.fileId);
  for (const bit of profileBits) {
    const ids = new Set();
    for (const s of u.symbols) {
      if (!inProfile(s[9], bit)) continue;
      if (ids.has(s[0])) duplicates += 1;
      ids.add(s[0]);
    }
  }
}
if (duplicates > 0) errors.push(`duplicate symbol ids inside units: ${duplicates}`);

// Golden lookups through the index: occurrence -> symbol id -> declaring unit -> line.
const declaringFile = (id) => id.split("#")[0].split("/").length > 1 ? id.slice(0, id.indexOf("#")) : null;
const definition = (fileId, line, name) => {
  const u = unitOf(fileId);
  const src = fs.readFileSync(path.join(repoRoot, "Packages", fileId.startsWith("<URP>") ? "com.unity.render-pipelines.universal" : "com.unity.render-pipelines.core", fileId.replace(/^<[A-Z_]+>\//, "")), "utf8").replace(/\r\n/g, "\n").split("\n");
  const col = src[line - 1].indexOf(name) + 1;
  const occ = [...u.occurrences, ...u.macroOccurrences].find((o) => o[0] === line && o[1] === col);
  if (!occ) return null;
  const id = u.refs[occ[3]];
  const declFile = declaringFile(id.includes("@") ? id.slice(0, id.indexOf("/", id.indexOf("#"))) : id);
  const sym = unitOf(declFile).symbols.find((s) => s[0] === id);
  return sym ? `${declFile}:${sym[3]}` : null;
};
const expect = (label, actual, expected) => { if (actual !== expected) errors.push(`${label}: ${actual} != ${expected}`); };
expect("InitializeStandardLitSurfaceData", definition("<URP>/Shaders/LitForwardPass.hlsl", 247, "InitializeStandardLitSurfaceData"), "<URP>/Shaders/LitInput.hlsl:248");
expect("_BaseMap", definition("<URP>/Shaders/LitInput.hlsl", 250, "_BaseMap"), "<URP>/ShaderLibrary/SurfaceInput.hlsl:10");
expect("GetMainLight (3 args)", definition("<URP>/ShaderLibrary/Lighting.hlsl", 336, "GetMainLight"), "<URP>/ShaderLibrary/RealtimeLights.hlsl:141");

const bytes = (() => { let n = 0; const w = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) w(p); else n += fs.statSync(p).size; } }; w(a); return n; })();
fs.rmSync(tmp, { recursive: true, force: true });
process.stdout.write(`${log}\n[check-index] deterministic=${da === db} files=${manifest.files.length}/${shaderFiles} duplicates=${duplicates} bytes=${bytes} errors=${errors.length}\n`);
for (const e of errors) process.stdout.write(`  ${e}\n`);
if (errors.length > 0) process.exitCode = 1;
