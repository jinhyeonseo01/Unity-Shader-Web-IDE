#!/usr/bin/env node
// Keyword list and preset check: the keyword sections and presets of the
// preprocess settings (`highlight-macro-controls.ts`) against the keyword
// groups the packages actually declare (`#pragma multi_compile*`,
// `shader_feature*`, `dynamic_branch*`).
//
// - every listed keyword is declared by some package pass (platform defines
//   such as SHADER_API_* are not keywords)
// - every keyword of the main surface shaders' passes is listed
// - every preset: its target pass exists, declares each of its keywords, and
//   gets at most one option per keyword group
//
//   node --import ./tools/_lib/ts-register.mjs tools/checks/check-keyword-presets.mjs

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const core = (rel) => import(pathToFileURL(path.join(repoRoot, "src", "analysis-core", rel)).href);
const { SourceFile } = await core("text/source-file.ts");
const { createIncludeResolver, PACKAGE_SOURCE_DIRS, isLinkOnlyIncludeFileId } = await core("preprocess/include-resolver.ts");
const { scanShaderStructure } = await core("shaderlab/shaderlab-structure.ts");
const { preprocessUnityPass } = await core("unit/unity-pass-unit.ts");
const { parseKeywordGroups } = await core("profile/build-profile.ts");
const controls = await import(pathToFileURL(path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "highlight-macro-controls.ts")).href);

// Shaders whose every pass keyword must be in the lists.
const MAIN_SHADERS = [
  "<URP>/Shaders/Lit.shader",
  "<URP>/Shaders/ComplexLit.shader",
  "<URP>/Shaders/SimpleLit.shader",
  "<URP>/Shaders/BakedLit.shader",
  "<URP>/Shaders/Unlit.shader",
  "<URP>/Shaders/Terrain/TerrainLit.shader",
];

const cache = new Map();
const load = (id) => {
  if (cache.has(id)) return cache.get(id);
  const alias = Object.keys(PACKAGE_SOURCE_DIRS).find((a) => id.startsWith(`${a}/`));
  const abs = alias ? path.join(repoRoot, PACKAGE_SOURCE_DIRS[alias], id.slice(alias.length + 1)) : "";
  const file = alias && fs.existsSync(abs) ? new SourceFile(id, fs.readFileSync(abs, "utf8")) : null;
  cache.set(id, file);
  return file;
};
const resolveInclude = createIncludeResolver({ exists: (id) => load(id) !== null });

const shaders = [];
for (const [alias, dir] of Object.entries(PACKAGE_SOURCE_DIRS)) {
  const walk = (abs, rel) => {
    for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
      const childRel = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(path.join(abs, e.name), childRel);
      else if (e.name.endsWith(".shader")) shaders.push(`${alias}/${childRel}`);
    }
  };
  walk(path.join(repoRoot, dir), "");
}

const passes = []; // { shader, name, groups }
for (const shader of shaders.sort()) {
  if (isLinkOnlyIncludeFileId(shader)) continue;
  const file = load(shader);
  const structure = scanShaderStructure(file);
  for (const sub of structure.subShaders) {
    for (const pass of sub.passes) {
      if (!pass.program) continue;
      const unit = preprocessUnityPass({ file, structure, subShaderIndex: sub.index, passIndex: pass.index, platform: "d3d", stage: "fragment", keywords: [], resolveInclude, loadFile: load });
      if (!unit) continue;
      passes.push({ shader, sub: sub.index, name: pass.name, groups: parseKeywordGroups(unit.result.pragmas) });
    }
  }
}
const declared = new Set(passes.flatMap((p) => p.groups.flatMap((g) => g.options)).filter((o) => o !== "_"));
const listed = new Set(controls.HIGHLIGHT_BUILTIN_MACRO_NAMES);

const failures = [];
for (const name of listed) {
  if (!declared.has(name)) failures.push(`listed but declared by no package pass: ${name}`);
}
for (const shader of MAIN_SHADERS) {
  const own = passes.filter((p) => p.shader === shader);
  if (own.length === 0) failures.push(`main shader not found: ${shader}`);
  for (const pass of own) {
    for (const group of pass.groups) {
      for (const option of group.options) {
        if (option !== "_" && !listed.has(option)) failures.push(`not listed: ${option} (${shader} ${pass.name}, ${group.directive})`);
      }
    }
  }
}
for (const preset of controls.HIGHLIGHT_MACRO_PRESETS) {
  if (!preset.target) {
    if (preset.macroNames.length > 0) failures.push(`preset ${preset.presetId}: keywords without a target pass`);
    continue;
  }
  // The first SubShader's pass of that name (URP shaders list the main SubShader first).
  const pass = passes.find((p) => p.shader === preset.target.shader && p.name === preset.target.pass);
  if (!pass) {
    failures.push(`preset ${preset.presetId}: target pass not found: ${preset.target.shader} ${preset.target.pass}`);
    continue;
  }
  for (const name of preset.macroNames) {
    if (!pass.groups.some((g) => g.options.includes(name))) failures.push(`preset ${preset.presetId}: ${name} is not declared by ${preset.target.pass}`);
  }
  for (const group of pass.groups) {
    const chosen = [...new Set(preset.macroNames.filter((name) => group.options.includes(name)))];
    if (chosen.length > 1) failures.push(`preset ${preset.presetId}: one group, several options: ${chosen.join(" + ")} (${group.directive})`);
  }
}

if (failures.length > 0) {
  for (const failure of failures) console.error(`[check-keyword-presets] ${failure}`);
  console.error(`[check-keyword-presets] FAILED (${failures.length})`);
  process.exit(1);
}
console.log(`[check-keyword-presets] ok passes=${passes.length} declared=${declared.size} listed=${listed.size} presets=${controls.HIGHLIGHT_MACRO_PRESETS.length}`);
