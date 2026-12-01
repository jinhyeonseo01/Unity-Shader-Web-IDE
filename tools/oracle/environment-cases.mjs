#!/usr/bin/env node
// R11 step 6: the rendering-environment cases Unity measures
// (EnvironmentOracle.cs). Each case goes through the viewer's own pipeline:
// keyword preset -> rendering environment -> profile tokens
// (profileKeywordTokens) -> keywords per pass (splitProfileKeywords), so the
// oracle answers "does the IDE dim what Unity compiles out for this setup".
//
//   node --import ./tools/_lib/ts-register.mjs tools/oracle/environment-cases.mjs
//
// Output: tools/oracle/unity-project/OracleOutput/environment-cases.json

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const outPath = path.join(repoRoot, "tools", "oracle", "unity-project", "OracleOutput", "environment-cases.json");
const load = (rel) => import(pathToFileURL(path.join(repoRoot, "src", rel)).href);

const SHADER = "Universal Render Pipeline/Lit";
// One pass per pass kind (forward, gbuffer, depth-normals, other).
const PASSES = ["ForwardLit", "GBuffer", "DepthNormals", "ShadowCaster"];
// Measured platforms (DefineProbe.Platforms ids): desktop, mobile, Apple, GL.
const PLATFORMS = ["d3d11", "vulkan-windows", "vulkan-android", "gles3-android", "metal-ios", "metal-macos"];
const PRESETS = [
  "baseline-none",
  "lit-default",
  "lit-forwardplus",
  "lit-lightmapped",
  "lit-deferred",
  "lit-deferred-plus",
  "lit-deferred-decals",
  "lit-reflection-probes",
  "lit-dots-instanced",
  "lit-probe-volumes-l2",
  "lit-mobile",
  "lit-xr-single-pass",
];
// Engine settings (DefineProbe.SettingVariations id -> UnitySettings value),
// measured with lit-default on one desktop and one mobile platform.
const SETTING_VARIATIONS = [
  ["colorspace-gamma", { colorSpace: "gamma" }],
  ["normalmap-dxt5nm", { normalMapEncoding: "dxt5nm" }],
  ["precision-unified", { shaderPrecision: "unified" }],
  ["lightmap-encoding-low", { lightmapEncoding: "low" }],
  ["lightmap-encoding-high", { lightmapEncoding: "high" }],
];
const SETTING_PLATFORMS = ["d3d11", "vulkan-android"];

export async function buildEnvironmentCases() {
  const controls = await load("scripts/shader-viewer-v2/highlight-macro-controls.ts");
  const envState = await load("scripts/shader-viewer-v2/bootstrap/rendering-environment-state.ts");
  const { splitProfileKeywords } = await load("analysis-core/unit/unity-pass-unit.ts");

  const makeCase = (presetId, platform, variation, engine) => {
    const descriptor = controls.getHighlightPresetDescriptor(presetId);
    if (!descriptor) throw new Error(`unknown preset: ${presetId}`);
    const base = envState.createDefaultRenderingEnvironment();
    const environment = { ...envState.presetRenderingEnvironment({ ...base, platform }, presetId), engine: { ...base.engine, ...engine } };
    const profileTokens = envState.profileKeywordTokens(descriptor.macroNames, environment);
    return {
      id: [presetId, platform, variation || "default"].join("|"),
      shader: SHADER,
      platform,
      variation,
      profileTokens,
      passes: PASSES.map((passName) => ({ passName, keywords: splitProfileKeywords(profileTokens, passName).keywords })),
    };
  };

  const cases = [];
  for (const platform of PLATFORMS) for (const presetId of PRESETS) cases.push(makeCase(presetId, platform, "", {}));
  for (const platform of SETTING_PLATFORMS) {
    for (const [variation, engine] of SETTING_VARIATIONS) cases.push(makeCase("lit-default", platform, variation, engine));
  }
  return cases;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const cases = await buildEnvironmentCases();
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify({ cases }, null, 2)}\n`, "utf8");
  process.stdout.write(`[environment-cases] ${cases.length} cases -> ${path.relative(repoRoot, outPath)}\n`);
}
