// R11 rendering environment: settings -> URP keywords
// (docs/reviews/urp-settings-keywords-2026-12-01.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_SCENE_ASSUMPTIONS,
  MOBILE_TEMPLATE_SETTINGS,
  PC_TEMPLATE_SETTINGS,
  resolveDecalTechnique,
  resolveRenderingKeywords,
  type RenderingEnvironmentSettings,
} from "../../src/scripts/shader-viewer-v2/rendering-environment";

const keywords = (settings: RenderingEnvironmentSettings, platform: string, pass: "forward" | "gbuffer" | "depth-normals" = "forward") =>
  [...resolveRenderingKeywords({ settings, scene: DEFAULT_SCENE_ASSUMPTIONS }, platform, pass)].sort();

test("PC template on D3D11 matches the review's template table", () => {
  assert.deepEqual(keywords(PC_TEMPLATE_SETTINGS, "d3d11"), [
    "_ADDITIONAL_LIGHT_SHADOWS", "_CLUSTER_LIGHT_LOOP", "_LIGHT_LAYERS", "_MAIN_LIGHT_SHADOWS_CASCADE",
    "_REFLECTION_PROBE_ATLAS", "_REFLECTION_PROBE_BLENDING", "_REFLECTION_PROBE_BOX_PROJECTION",
    "_SCREEN_SPACE_OCCLUSION", "_SHADOWS_SOFT",
  ]);
});

test("Mobile template on Android: Forward, no atlas, SH per vertex", () => {
  assert.deepEqual(keywords(MOBILE_TEMPLATE_SETTINGS, "vulkan-android"), [
    "EVALUATE_SH_VERTEX", "_ADDITIONAL_LIGHTS", "_LIGHT_LAYERS", "_MAIN_LIGHT_SHADOWS",
    "_REFLECTION_PROBE_BLENDING", "_REFLECTION_PROBE_BOX_PROJECTION",
  ]);
});

test("atlas needs a clustered path; deferred always enables the render pass keyword", () => {
  assert.ok(!keywords({ ...PC_TEMPLATE_SETTINGS, renderingPath: "forward" }, "d3d11").includes("_REFLECTION_PROBE_ATLAS"));
  const deferred = keywords({ ...PC_TEMPLATE_SETTINGS, renderingPath: "deferred", accurateGbufferNormals: true }, "d3d11", "gbuffer");
  for (const name of ["_RENDER_PASS_ENABLED", "_GBUFFER_NORMALS_OCT", "_WRITE_RENDERING_LAYERS"]) assert.ok(deferred.includes(name), name);
  assert.ok(!deferred.includes("_SCREEN_SPACE_OCCLUSION"));
});

test("decal technique follows path and platform", () => {
  const decal = { ...PC_TEMPLATE_SETTINGS, decal: "automatic" as const };
  assert.equal(resolveDecalTechnique(decal, "d3d11"), "dbuffer");
  assert.equal(resolveDecalTechnique(decal, "vulkan-android"), "screen-space");
  assert.equal(resolveDecalTechnique({ ...decal, renderingPath: "deferred" }, "gles3-android"), "gbuffer");
  assert.equal(resolveDecalTechnique({ ...decal, renderingPath: "deferred", accurateGbufferNormals: true }, "vulkan-android"), "dbuffer");
  assert.ok(keywords(decal, "d3d11").includes("_DBUFFER_MRT3"));
  assert.ok(!keywords({ ...decal, decal: "dbuffer" }, "gles3-android").includes("_DBUFFER_MRT3"));
});

test("XR mobile uses soft shadow tiers; WebGL drops APV", () => {
  const quest = keywords({ ...PC_TEMPLATE_SETTINGS, softShadowQuality: "medium" }, "vulkan-quest");
  assert.ok(quest.includes("_SHADOWS_SOFT_MEDIUM") && !quest.includes("_SHADOWS_SOFT"));
  const apv = { ...PC_TEMPLATE_SETTINGS, adaptiveProbeVolumes: true, probeVolumeShBands: 2 as const };
  assert.ok(keywords(apv, "d3d11").includes("PROBE_VOLUMES_L2"));
  assert.ok(!keywords(apv, "gles3-web").includes("PROBE_VOLUMES_L2"));
  assert.ok(keywords(apv, "webgpu-web").includes("PROBE_VOLUMES_L2"));
});
