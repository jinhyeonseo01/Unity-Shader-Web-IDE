import type { ViewerV2Manifest } from "../types";

// Start page (Quick start tab): hand-picked files grouped by topic, the ones
// people read most when learning URP shaders. Paths that a URP version lacks
// are dropped, so a topic may show fewer files or none.
export type QuickStartGroupKind =
  | "surface"
  | "lighting"
  | "shadows"
  | "foundations"
  | "math"
  | "screen"
  | "post"
  | "deferred"
  | "special"
  | "compute"
  | "legacy";

export type QuickStartGroup = {
  kind: QuickStartGroupKind;
  fileIds: string[];
};

export const QUICK_START_TAB_ID = "__svv2_quick_start__";

const TOPICS: ReadonlyArray<readonly [QuickStartGroupKind, readonly string[]]> = [
  ["surface", [
    "<URP>/Shaders/Lit.shader",
    "<URP>/Shaders/LitInput.hlsl",
    "<URP>/Shaders/LitForwardPass.hlsl",
    "<URP>/Shaders/SimpleLit.shader",
    "<URP>/Shaders/Unlit.shader",
    "<URP>/Shaders/ComplexLit.shader",
    "<URP>/Shaders/BakedLit.shader",
  ]],
  ["lighting", [
    "<URP>/ShaderLibrary/Lighting.hlsl",
    "<URP>/ShaderLibrary/BRDF.hlsl",
    "<URP>/ShaderLibrary/RealtimeLights.hlsl",
    "<URP>/ShaderLibrary/GlobalIllumination.hlsl",
    "<URP>/ShaderLibrary/AmbientOcclusion.hlsl",
    "<CORE>/ShaderLibrary/BSDF.hlsl",
    "<CORE>/ShaderLibrary/ImageBasedLighting.hlsl",
    "<CORE>/ShaderLibrary/CommonLighting.hlsl",
  ]],
  ["shadows", [
    "<URP>/ShaderLibrary/Shadows.hlsl",
    "<URP>/Shaders/ShadowCasterPass.hlsl",
    "<CORE>/ShaderLibrary/Shadow/ShadowSamplingTent.hlsl",
  ]],
  ["foundations", [
    "<URP>/ShaderLibrary/Core.hlsl",
    "<CORE>/ShaderLibrary/SpaceTransforms.hlsl",
    "<URP>/ShaderLibrary/Input.hlsl",
    "<URP>/ShaderLibrary/UnityInput.hlsl",
    "<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl",
    "<URP>/ShaderLibrary/SurfaceInput.hlsl",
  ]],
  ["math", [
    "<CORE>/ShaderLibrary/Common.hlsl",
    "<CORE>/ShaderLibrary/Color.hlsl",
    "<CORE>/ShaderLibrary/Packing.hlsl",
    "<CORE>/ShaderLibrary/CommonMaterial.hlsl",
    "<CORE>/ShaderLibrary/Texture.hlsl",
    "<CORE>/ShaderLibrary/Macros.hlsl",
    "<CORE>/ShaderLibrary/Random.hlsl",
  ]],
  ["screen", [
    "<URP>/Shaders/DepthOnlyPass.hlsl",
    "<URP>/Shaders/DepthNormalsPass.hlsl",
    "<URP>/ShaderLibrary/DeclareDepthTexture.hlsl",
    "<URP>/ShaderLibrary/DeclareNormalsTexture.hlsl",
    "<URP>/ShaderLibrary/DeclareOpaqueTexture.hlsl",
    "<URP>/ShaderLibrary/SSAO.hlsl",
    "<URP>/ShaderLibrary/Fog.hlsl",
  ]],
  ["post", [
    "<URP>/Shaders/PostProcessing/UberPost.shader",
    "<URP>/Shaders/PostProcessing/Common.hlsl",
    "<URP>/Shaders/PostProcessing/Bloom.shader",
    "<URP>/Shaders/PostProcessing/TemporalAA.shader",
    "<URP>/Shaders/PostProcessing/BokehDepthOfField.shader",
    "<URP>/Shaders/PostProcessing/FinalPost.shader",
    "<CORE>/Runtime/Utilities/Blit.hlsl",
  ]],
  ["deferred", [
    "<URP>/Shaders/LitGBufferPass.hlsl",
    "<URP>/ShaderLibrary/UnityGBuffer.hlsl",
    "<URP>/ShaderLibrary/GBufferCommon.hlsl",
    "<URP>/ShaderLibrary/GBufferInput.hlsl",
  ]],
  ["special", [
    "<URP>/Shaders/Particles/ParticlesLit.shader",
    "<URP>/Shaders/Particles/ParticlesLitForwardPass.hlsl",
    "<URP>/Shaders/Terrain/TerrainLit.shader",
    "<URP>/Shaders/2D/Sprite-Lit-Default.shader",
    "<URP>/Shaders/2D/Include/Lit2DCommon.hlsl",
  ]],
  ["compute", [
    "<URP>/Runtime/MipGen/Shaders/DepthPyramid.compute",
    "<URP>/Runtime/MipGen/Shaders/ColorPyramid.compute",
    "<CORE>/Runtime/STP/StpTaa.compute",
  ]],
  ["legacy", [
    "<BUILTIN>/UnityCG.cginc",
    "<BUILTIN>/Lighting.cginc",
    "<BUILTIN>/AutoLight.cginc",
    "<BUILTIN>/UnityGlobalIllumination.cginc",
  ]],
];

export function buildQuickStartGroups(files: ViewerV2Manifest["files"]): QuickStartGroup[] {
  const known = new Set(files.map((file) => file.fileId));
  return TOPICS
    .map(([kind, ids]) => ({ kind, fileIds: ids.filter((id) => known.has(id)) }))
    .filter((group) => group.fileIds.length > 0);
}

export function isQuickStartTabId(fileId: string | null | undefined): boolean {
  return String(fileId || "") === QUICK_START_TAB_ID;
}
