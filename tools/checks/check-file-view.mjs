#!/usr/bin/env node
// File view consistency (plan §3.11.5, D15-D17): for every analyzed package
// file, the view built from its Index v5 unit (default profile) equals the
// view of a runtime analysis of the same units (PackageUnits, as the worker
// does). Then a file's colors and dimming do not change when the viewer
// switches between the two sources.
//
//   node --import ./tools/_lib/ts-register.mjs tools/checks/check-file-view.mjs [--index <dir>] [--filter <substring>] [--keywords K1,K2] [--profiles]
//
// `--keywords` analyzes the runtime side under those keywords instead of the
// default profile; a file they affect must then mismatch (shows the check can fail).
//
// `--profiles` (plan §3.11.7) also checks every single-keyword profile the
// index holds: for each keyword a file's units declare, the tokens of the
// index rows in that profile (its mask bit) equal the tokens of a runtime
// analysis under that keyword. Inactive-region tokens (§3.11.5) and package
// references read these rows, so they are exact only if this holds. (The
// index stores inactive ranges and spans of the default profile only.)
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
const { parseKeywordGroups } = await core("profile/build-profile.ts");
const { decodeMacroDeclarations } = await core("profile/macro-declarations.ts");

const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : null;
};
const v5 = path.join(repoRoot, "book", "public", "generated", "v5");
const indexDir = arg("--index") ?? path.join(v5, JSON.parse(fs.readFileSync(path.join(v5, "current.json"), "utf8")).root);
const filter = arg("--filter");
const keywords = (arg("--keywords") ?? "").split(",").filter(Boolean).sort();
const checkProfiles = process.argv.includes("--profiles");
const started = Date.now();

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(indexDir, rel), "utf8"));
const client = new IndexClient(async (rel) => readJson(rel));
const manifest = await client.manifest();
const packageFiles = new Set(manifest.files.map((f) => f.fileId));
// The same macro declaration table the index generator analyzed with.
const declarations = decodeMacroDeclarations(readJson("macro-declarations.json"));
const analyzer = new WorkspaceAnalyzer({
  declarations: () => declarations,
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
const spanKey = (s) => `${s.startLine}:${s.startCol}-${s.endLine}:${s.endCol}:${s.macro}@${s.definition?.fileId}:${s.definition?.line}:${s.emptyBody}:${s.otherLines.join(",")}`;
// Inactive ranges (lines) and spans (dropped macro arguments, plan §3.12.3 N1).
const inactiveKeys = (view) => [...view.inactive.map(rangeKey), ...view.inactiveSpans.map(spanKey)];
const diff = (a, b) => {
  const sa = new Set(a);
  const sb = new Set(b);
  return { onlyA: a.filter((x) => !sb.has(x)), onlyB: b.filter((x) => !sa.has(x)) };
};

const failures = [];
let tokens = 0;
let ranges = 0;
let spans = 0;
for (const e of entries) {
  const indexed = fileViewFromIndexUnit(e.fileId, e.unit);
  const runtime = fileViewFromUnits(await units.unitsFor(e.fileId, e.context, keywords), e.fileId);
  tokens += indexed.tokens.length;
  ranges += indexed.inactive.length;
  spans += indexed.inactiveSpans.length;
  const t = diff(indexed.tokens.map(tokenKey), runtime.tokens.map(tokenKey));
  const r = diff(inactiveKeys(indexed), inactiveKeys(runtime));
  if (t.onlyA.length || t.onlyB.length || r.onlyA.length || r.onlyB.length) {
    failures.push({ fileId: e.fileId, context: e.context.kind, tokens: t, inactive: r });
  }
}

// Single-keyword profiles: per analysis group, every keyword its units declare
// (not dynamic_branch) that the index has a profile bit for, as the generator does.
const bitOf = new Map((manifest.profiles ?? []).map((p) => [p.id, p.bit]));
let profileChecks = 0;
if (checkProfiles) {
  const groups = new Map();
  for (const e of entries) {
    if (!groups.has(e.group)) groups.set(e.group, []);
    groups.get(e.group).push(e);
  }
  for (const group of groups.values()) {
    const declared = new Set();
    for (const services of await units.unitsFor(group[0].fileId, group[0].context, [])) {
      for (const g of parseKeywordGroups(services.unit.result.pragmas)) {
        if (g.directive.startsWith("dynamic_branch")) continue; // never a profile of its own (generator)
        for (const o of g.options) if (o !== "_" && bitOf.has(o)) declared.add(o);
      }
    }
    for (const keyword of [...declared].sort()) {
      for (const e of group) {
        const indexed = fileViewFromIndexUnit(e.fileId, await client.unit(e.fileId, [bitOf.get(keyword)]));
        const runtime = fileViewFromUnits(await units.unitsFor(e.fileId, e.context, [keyword]), e.fileId);
        profileChecks += 1;
        const t = diff(indexed.tokens.map(tokenKey), runtime.tokens.map(tokenKey));
        if (t.onlyA.length || t.onlyB.length) {
          failures.push({ fileId: `${e.fileId} [${keyword}]`, context: e.context.kind, tokens: t, inactive: { onlyA: [], onlyB: [] } });
        }
      }
    }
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
const summary = `files=${entries.length} tokens=${tokens} inactiveRanges=${ranges} inactiveSpans=${spans}${checkProfiles ? ` profileChecks=${profileChecks}` : ""} mismatched=${failures.length} (${Date.now() - started}ms)`;
if (failures.length) {
  process.stderr.write(`[check-file-view] FAIL ${summary}\n`);
  process.exit(1);
}
process.stdout.write(`[check-file-view] ok ${summary}\n`);
