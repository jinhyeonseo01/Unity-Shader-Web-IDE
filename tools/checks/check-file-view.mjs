#!/usr/bin/env node
// File view consistency (plan §3.11.5, D15-D17): for every analyzed package
// file, the view built from its Index v5 unit (default profile) equals the
// view of a runtime analysis of the same units (PackageUnits, as the worker
// does). Then a file's colors and dimming do not change when the viewer
// switches between the two sources.
//
//   node --import ./tools/_lib/ts-register.mjs tools/checks/check-file-view.mjs [--index <dir>] [--filter <substring>] [--keywords K1,K2]
//
// `--keywords` analyzes the runtime side under those keywords instead of the
// default profile; a file they affect must then mismatch (shows the check can fail).
//
// Reads the built index (default: book/public/generated/v5/<current root>);
// run `pnpm build:index` first after changing the analysis core.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const core = (rel) => import(pathToFileURL(path.join(repoRoot, "src", "analysis-core", rel)).href);
const { IndexClient } = await core("index-client/index-client.ts");
const { unitKey } = await core("index-client/chunk.ts");
const { WorkspaceAnalyzer } = await core("unit/workspace-analyzer.ts");
const { PackageUnits } = await core("unit/package-units.ts");
const { fileViewFromIndexUnit, fileViewFromUnits } = await core("services/file-view.ts");

const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : null;
};
const v5 = path.join(repoRoot, "book", "public", "generated", "v5");
const indexDir = arg("--index") ?? path.join(v5, JSON.parse(fs.readFileSync(path.join(v5, "current.json"), "utf8")).root);
const filter = arg("--filter");
const keywords = (arg("--keywords") ?? "").split(",").filter(Boolean).sort();
const started = Date.now();

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(indexDir, rel), "utf8"));
const client = new IndexClient(async (rel) => readJson(rel));
const manifest = await client.manifest();
const packageFiles = new Set(manifest.files.map((f) => f.fileId));
const analyzer = new WorkspaceAnalyzer({
  exists: (fileId) => packageFiles.has(fileId),
  fetchSource: async (fileId) => {
    const p = path.join(indexDir, "sources", `${unitKey(fileId)}.txt`);
    return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null;
  },
});
const units = new PackageUnits(analyzer, { maxEntries: 16 });

// Files grouped by analysis unit, so a host pass is analyzed once for all its headers.
const ANALYZED = new Set(["host", "own-passes", "standalone"]);
const entries = [];
for (const f of manifest.files) {
  if (filter && !f.fileId.includes(filter)) continue;
  const unit = await client.unit(f.fileId);
  const context = unit?.context;
  if (!context || !ANALYZED.has(context.kind)) continue;
  entries.push({ fileId: f.fileId, unit, context, group: context.kind === "host" ? `${context.shader}#${context.subShader}.${context.pass}` : f.fileId });
}
entries.sort((a, b) => a.group.localeCompare(b.group) || a.fileId.localeCompare(b.fileId));

const tokenKey = (t) => `${t.line}:${t.col}:${t.length}:${t.type}:${t.modifiers}`;
const rangeKey = (r) => `${r.startLine}-${r.endLine}`;
const diff = (a, b) => {
  const sa = new Set(a);
  const sb = new Set(b);
  return { onlyA: a.filter((x) => !sb.has(x)), onlyB: b.filter((x) => !sa.has(x)) };
};

const failures = [];
let tokens = 0;
let ranges = 0;
for (const e of entries) {
  const indexed = fileViewFromIndexUnit(e.fileId, e.unit);
  const runtime = fileViewFromUnits(await units.unitsFor(e.fileId, e.context, keywords), e.fileId);
  tokens += indexed.tokens.length;
  ranges += indexed.inactive.length;
  const t = diff(indexed.tokens.map(tokenKey), runtime.tokens.map(tokenKey));
  const r = diff(indexed.inactive.map(rangeKey), runtime.inactive.map(rangeKey));
  if (t.onlyA.length || t.onlyB.length || r.onlyA.length || r.onlyB.length) {
    failures.push({ fileId: e.fileId, context: e.context.kind, tokens: t, inactive: r });
  }
}

for (const f of failures.slice(0, 20)) {
  process.stderr.write(`[check-file-view] MISMATCH ${f.fileId} (${f.context})\n`);
  const show = (label, list) => list.length && process.stderr.write(`    ${label} (${list.length}): ${list.slice(0, 6).join(" ")}\n`);
  show("tokens only in index", f.tokens.onlyA);
  show("tokens only at runtime", f.tokens.onlyB);
  show("inactive only in index", f.inactive.onlyA);
  show("inactive only at runtime", f.inactive.onlyB);
}
const summary = `files=${entries.length} tokens=${tokens} inactiveRanges=${ranges} mismatched=${failures.length} (${Date.now() - started}ms)`;
if (failures.length) {
  process.stderr.write(`[check-file-view] FAIL ${summary}\n`);
  process.exit(1);
}
process.stdout.write(`[check-file-view] ok ${summary}\n`);
