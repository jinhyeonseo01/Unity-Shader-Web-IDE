import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { SourceFile } from "../../src/analysis-core/text/source-file";
import { createIncludeResolver } from "../../src/analysis-core/preprocess/include-resolver";
import { preprocessUnityPass } from "../../src/analysis-core/unit/unity-pass-unit";
import { scanShaderStructure } from "../../src/analysis-core/shaderlab/shaderlab-structure";
import {
  defaultSelection,
  enabledKeywords,
  parseKeywordGroups,
  singleToggleProfiles,
  withKeyword,
} from "../../src/analysis-core/profile/build-profile";

const pragma = (text: string, line: number) => ({ fileId: "a.shader", line, text, honored: true });

test("keyword groups: options, implicit off, stage, shortcuts", () => {
  const groups = parseKeywordGroups([
    pragma("multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE", 1),
    pragma("shader_feature_local _NORMALMAP", 2),
    pragma("multi_compile_fragment _ _SHADOWS_SOFT", 3),
    pragma("dynamic_branch _ FOG_LINEAR FOG_EXP", 4),
    pragma("multi_compile_fog", 5),
    pragma("target 4.5", 6),
    { ...pragma("multi_compile IGNORED", 7), honored: false },
  ]);
  assert.deepEqual(groups.map((g) => [g.kind, g.local, g.stage, g.options.join(" ")]), [
    ["multi_compile", false, "all", "_ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE"],
    ["shader_feature", true, "all", "_ _NORMALMAP"],
    ["multi_compile", false, "fragment", "_ _SHADOWS_SOFT"],
    ["dynamic_branch", false, "all", "_ FOG_LINEAR FOG_EXP"],
    ["multi_compile", false, "all", "_ FOG_LINEAR FOG_EXP FOG_EXP2"],
  ]);
});

test("selection is one option per group; dynamic_branch never defines", () => {
  const groups = parseKeywordGroups([
    pragma("multi_compile _ A B", 1),
    pragma("multi_compile_fragment _ SOFT", 2),
    pragma("dynamic_branch _ DYN", 3),
    pragma("multi_compile ALWAYS", 4),
  ]);
  let selection = defaultSelection(groups);
  assert.deepEqual(enabledKeywords(groups, selection), ["ALWAYS"]);
  selection = withKeyword(groups, selection, "A");
  selection = withKeyword(groups, selection, "B"); // replaces A: same group
  selection = withKeyword(groups, selection, "SOFT");
  selection = withKeyword(groups, selection, "DYN");
  assert.deepEqual(enabledKeywords(groups, selection), ["ALWAYS", "B", "SOFT"]);
  assert.deepEqual(enabledKeywords(groups, selection, "vertex"), ["ALWAYS", "B"]);
  assert.deepEqual(singleToggleProfiles(groups).map((p) => p.id), ["default", "A", "B", "SOFT"]);
});

test("Lit ForwardLit pass: real keyword groups from URP 17.6.0", () => {
  const repo = process.cwd();
  const dirs: Record<string, string> = {
    "<URP_CONFIG>": "Packages/com.unity.render-pipelines.universal-config",
    "<URP>": "Packages/com.unity.render-pipelines.universal",
    "<CORE>": "Packages/com.unity.render-pipelines.core",
  };
  const load = (id: string) => {
    const alias = Object.keys(dirs).find((a) => id.startsWith(`${a}/`));
    if (!alias) return null;
    const abs = path.join(repo, dirs[alias], id.slice(alias.length + 1));
    return fs.existsSync(abs) ? new SourceFile(id, fs.readFileSync(abs, "utf8")) : null;
  };
  const file = load("<URP>/Shaders/Lit.shader")!;
  const structure = scanShaderStructure(file);
  assert.equal(structure.name, "Universal Render Pipeline/Lit");
  const unit = preprocessUnityPass({
    file, structure, subShaderIndex: 0, passIndex: 0, platform: "d3d", stage: "fragment", keywords: [],
    resolveInclude: createIncludeResolver({ exists: (id) => load(id) !== null }), loadFile: load,
  })!;
  assert.equal(unit.facts.shaderTarget, 20); // ForwardLit: #pragma target 2.0 (DOTS.hlsl targets are conditional)
  const groups = parseKeywordGroups(unit.result.pragmas);
  const all = new Set(groups.flatMap((g) => g.options));
  for (const keyword of ["_NORMALMAP", "_MAIN_LIGHT_SHADOWS", "_ADDITIONAL_LIGHTS", "LIGHTMAP_ON", "_CLUSTER_LIGHT_LOOP", "FOG_LINEAR"]) {
    assert.ok(all.has(keyword), `missing keyword ${keyword}`);
  }
  const normalmap = groups.find((g) => g.options.includes("_NORMALMAP"))!;
  assert.equal(normalmap.kind, "shader_feature");
  assert.equal(defaultSelection(groups)[normalmap.id], "_");
});
