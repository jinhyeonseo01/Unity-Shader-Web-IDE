const INDENT = "    ";

export type WorkspaceFileTemplateId =
  | "hlsl-urp-include"
  | "hlsl-shadergraph-custom-function"
  | "hlsli-shared-include"
  | "shader-urp-unlit"
  | "shader-urp-simplelit"
  | "shader-urp-ugui-image"
  | "shader-urp-fullscreen-blit"
  | "shader-urp-particles-unlit"
  | "urtshader-unified-rt"
  | "compute-rwtexture-kernel"
  | "cginc-legacy-include"
  | "txt-empty";

export type WorkspaceFileTemplateDefinition = {
  id: WorkspaceFileTemplateId;
  extension: string;
  defaultFileName: string;
};

const WORKSPACE_FILE_TEMPLATE_DEFINITIONS: readonly WorkspaceFileTemplateDefinition[] = [
  {
    id: "shader-urp-unlit",
    extension: "shader",
    defaultFileName: "NewUnlit.shader",
  },
  {
    id: "shader-urp-simplelit",
    extension: "shader",
    defaultFileName: "NewSimpleLit.shader",
  },
  {
    id: "shader-urp-fullscreen-blit",
    extension: "shader",
    defaultFileName: "FullscreenBlit.shader",
  },
  {
    id: "shader-urp-ugui-image",
    extension: "shader",
    defaultFileName: "CanvasImage.shader",
  },
  {
    id: "shader-urp-particles-unlit",
    extension: "shader",
    defaultFileName: "ParticlesUnlit.shader",
  },
  {
    id: "hlsl-shadergraph-custom-function",
    extension: "hlsl",
    defaultFileName: "ShaderGraphCustomFunction.hlsl",
  },
  {
    id: "hlsl-urp-include",
    extension: "hlsl",
    defaultFileName: "LightingHelpers.hlsl",
  },
  {
    id: "compute-rwtexture-kernel",
    extension: "compute",
    defaultFileName: "NewComputeKernel.compute",
  },
  {
    id: "urtshader-unified-rt",
    extension: "urtshader",
    defaultFileName: "NewRayTracingShader.urtshader",
  },
  {
    id: "hlsli-shared-include",
    extension: "hlsli",
    defaultFileName: "SharedLighting.hlsli",
  },
  {
    id: "cginc-legacy-include",
    extension: "cginc",
    defaultFileName: "LegacyLighting.cginc",
  },
  {
    id: "txt-empty",
    extension: "txt",
    defaultFileName: "Notes.txt",
  },
] as const;

const DEFAULT_TEMPLATE_BY_EXTENSION = new Map<string, WorkspaceFileTemplateId>([
  ["shader", "shader-urp-unlit"],
  ["urtshader", "urtshader-unified-rt"],
  ["hlsl", "hlsl-urp-include"],
  ["hlsli", "hlsli-shared-include"],
  ["cginc", "cginc-legacy-include"],
  ["compute", "compute-rwtexture-kernel"],
  ["txt", "txt-empty"],
]);

const WORKSPACE_FILE_TEMPLATE_BY_ID = new Map<WorkspaceFileTemplateId, WorkspaceFileTemplateDefinition>(
  WORKSPACE_FILE_TEMPLATE_DEFINITIONS.map((definition) => [definition.id, definition]),
);

function trimExtension(fileName: string): string {
  const normalized = String(fileName || "").trim();
  const index = normalized.lastIndexOf(".");
  if (index <= 0) return normalized || "NewFile";
  return normalized.slice(0, index) || "NewFile";
}

function resolveExtension(fileName: string): string {
  const normalized = String(fileName || "").trim();
  const index = normalized.lastIndexOf(".");
  if (index < 0 || index >= normalized.length - 1) return "";
  return normalized.slice(index + 1).toLowerCase();
}

function sanitizeSymbolName(raw: string): string {
  const collapsed = String(raw || "")
    .replace(/[^A-Za-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "");
  if (!collapsed) return "NewFile";
  if (/^[0-9]/.test(collapsed)) return `F_${collapsed}`;
  return collapsed;
}

function sanitizeWorkspaceStem(raw: string): string {
  const collapsed = String(raw || "")
    .trim()
    .replace(/[\\/]+/g, "_")
    .replace(/[^A-Za-z0-9._-]+/g, "_");
  return collapsed || "NewFile";
}

function toIncludeGuard(fileName: string, suffix = "HLSLI"): string {
  const stem = sanitizeSymbolName(trimExtension(fileName));
  return `${stem.toUpperCase()}_${suffix}`;
}

function toShaderPathName(fileName: string, prefix: string): string {
  const stem = sanitizeSymbolName(trimExtension(fileName));
  return `${prefix}/${stem}`;
}

// Unity 6 / URP 17 unlit baseline, shaped like URP Unlit.shader:
// - one color pass with texture, tint, alpha clip and fog written out in this file
// - DepthOnly / DepthNormalsOnly reuse the package passes so depth prepass, SSAO and decals see the object
function buildUnlitShaderTemplate(fileName: string): string {
  const shaderName = toShaderPathName(fileName, "Custom");
  return `Shader "${shaderName}"
{
${INDENT}Properties
${INDENT}{
${INDENT}${INDENT}[MainTexture] _BaseMap("Base Map", 2D) = "white" {}
${INDENT}${INDENT}[MainColor] _BaseColor("Base Color", Color) = (1, 1, 1, 1)
${INDENT}${INDENT}[Toggle(_ALPHATEST_ON)] _AlphaClip("Alpha Clip", Float) = 0
${INDENT}${INDENT}_Cutoff("Alpha Cutoff", Range(0.0, 1.0)) = 0.5
${INDENT}}

${INDENT}SubShader
${INDENT}{
${INDENT}${INDENT}Tags { "RenderType" = "Opaque" "Queue" = "Geometry" "RenderPipeline" = "UniversalPipeline" "UniversalMaterialType" = "Unlit" }

${INDENT}${INDENT}HLSLINCLUDE
${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceInput.hlsl"

${INDENT}${INDENT}// Every material property except textures goes in UnityPerMaterial (SRP Batcher).
${INDENT}${INDENT}CBUFFER_START(UnityPerMaterial)
${INDENT}${INDENT}${INDENT}float4 _BaseMap_ST;
${INDENT}${INDENT}${INDENT}half4 _BaseColor;
${INDENT}${INDENT}${INDENT}half _Cutoff;
${INDENT}${INDENT}CBUFFER_END
${INDENT}${INDENT}ENDHLSL

${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Name "Unlit"

${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#pragma target 2.0
${INDENT}${INDENT}${INDENT}#pragma vertex UnlitVertex
${INDENT}${INDENT}${INDENT}#pragma fragment UnlitFragment
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local_fragment _ALPHATEST_ON
${INDENT}${INDENT}${INDENT}#pragma multi_compile_instancing
${INDENT}${INDENT}${INDENT}#include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"

${INDENT}${INDENT}${INDENT}struct Attributes
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}float4 positionOS : POSITION;
${INDENT}${INDENT}${INDENT}${INDENT}float2 uv : TEXCOORD0;
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_VERTEX_INPUT_INSTANCE_ID
${INDENT}${INDENT}${INDENT}};

${INDENT}${INDENT}${INDENT}struct Varyings
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}float4 positionCS : SV_POSITION;
${INDENT}${INDENT}${INDENT}${INDENT}float2 uv : TEXCOORD0;
${INDENT}${INDENT}${INDENT}${INDENT}float3 positionWS : TEXCOORD1;
${INDENT}${INDENT}${INDENT}${INDENT}half fogFactor : TEXCOORD2;
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_VERTEX_INPUT_INSTANCE_ID
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_VERTEX_OUTPUT_STEREO
${INDENT}${INDENT}${INDENT}};

${INDENT}${INDENT}${INDENT}Varyings UnlitVertex(Attributes input)
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}Varyings output = (Varyings)0;
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_SETUP_INSTANCE_ID(input);
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_TRANSFER_INSTANCE_ID(input, output);
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output);
${INDENT}${INDENT}${INDENT}${INDENT}VertexPositionInputs positionInputs = GetVertexPositionInputs(input.positionOS.xyz);
${INDENT}${INDENT}${INDENT}${INDENT}output.positionCS = positionInputs.positionCS;
${INDENT}${INDENT}${INDENT}${INDENT}output.positionWS = positionInputs.positionWS;
${INDENT}${INDENT}${INDENT}${INDENT}output.uv = TRANSFORM_TEX(input.uv, _BaseMap);
${INDENT}${INDENT}${INDENT}${INDENT}output.fogFactor = ComputeFogFactor(positionInputs.positionCS.z);
${INDENT}${INDENT}${INDENT}${INDENT}return output;
${INDENT}${INDENT}${INDENT}}

${INDENT}${INDENT}${INDENT}half4 UnlitFragment(Varyings input) : SV_Target
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_SETUP_INSTANCE_ID(input);
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);
${INDENT}${INDENT}${INDENT}${INDENT}half4 texColor = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, input.uv);
${INDENT}${INDENT}${INDENT}${INDENT}half3 color = texColor.rgb * _BaseColor.rgb;
${INDENT}${INDENT}${INDENT}${INDENT}half alpha = AlphaDiscard(texColor.a * _BaseColor.a, _Cutoff);
${INDENT}${INDENT}${INDENT}${INDENT}color = MixFog(color, InitializeInputDataFog(float4(input.positionWS, 1.0), input.fogFactor));
${INDENT}${INDENT}${INDENT}${INDENT}return half4(color, alpha);
${INDENT}${INDENT}${INDENT}}
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}

${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Name "DepthOnly"
${INDENT}${INDENT}${INDENT}Tags { "LightMode" = "DepthOnly" }
${INDENT}${INDENT}${INDENT}ZWrite On
${INDENT}${INDENT}${INDENT}ColorMask R

${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#pragma target 2.0
${INDENT}${INDENT}${INDENT}#pragma vertex DepthOnlyVertex
${INDENT}${INDENT}${INDENT}#pragma fragment DepthOnlyFragment
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local _ALPHATEST_ON
${INDENT}${INDENT}${INDENT}#pragma multi_compile_instancing
${INDENT}${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/Shaders/DepthOnlyPass.hlsl"
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}

${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Name "DepthNormalsOnly"
${INDENT}${INDENT}${INDENT}Tags { "LightMode" = "DepthNormalsOnly" }
${INDENT}${INDENT}${INDENT}ZWrite On

${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#pragma target 2.0
${INDENT}${INDENT}${INDENT}#pragma vertex DepthNormalsVertex
${INDENT}${INDENT}${INDENT}#pragma fragment DepthNormalsFragment
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local _ALPHATEST_ON
${INDENT}${INDENT}${INDENT}#pragma multi_compile_fragment _ _GBUFFER_NORMALS_OCT
${INDENT}${INDENT}${INDENT}#pragma multi_compile_instancing
${INDENT}${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/Shaders/UnlitDepthNormalsPass.hlsl"
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}
${INDENT}${INDENT}// Next steps:
${INDENT}${INDENT}// - Transparent: Tags "RenderType" = "Transparent" "Queue" = "Transparent", Blend SrcAlpha OneMinusSrcAlpha, ZWrite Off, drop DepthOnly / DepthNormalsOnly.
${INDENT}${INDENT}// - Lighting: start from the "Simple Lit" template instead (shadows, additional lights, GI).
${INDENT}${INDENT}// - LOD_FADE_CROSSFADE, DOTS.hlsl (GPU Resident Drawer) and a UniversalGBuffer pass: copy the pragmas and pass from URP Unlit.shader.
${INDENT}}

${INDENT}Fallback "Hidden/Universal Render Pipeline/FallbackError"
}
`;
}

// Unity 6 / URP 17 Simple Lit (Blinn-Phong) forward-only baseline:
// - `UniversalForwardOnly` + `DepthNormalsOnly` so the starter works in both Forward and Deferred renderers
// - `_CLUSTER_LIGHT_LOOP` instead of the older `_FORWARD_PLUS` keyword
// - built-in Shadow/Depth/DepthNormals/Meta helper passes so alpha clipping and pass parity stay aligned
function buildSimpleLitShaderTemplate(fileName: string): string {
  const shaderName = toShaderPathName(fileName, "Custom");
  return `Shader "${shaderName}"
{
${INDENT}Properties
${INDENT}{
${INDENT}${INDENT}[MainTexture] _BaseMap("Base Map", 2D) = "white" {}
${INDENT}${INDENT}[MainColor] _BaseColor("Base Color", Color) = (1, 1, 1, 1)
${INDENT}${INDENT}[Toggle(_ALPHATEST_ON)] _AlphaClip("Alpha Clip", Float) = 0
${INDENT}${INDENT}_Cutoff("Alpha Cutoff", Range(0.0, 1.0)) = 0.5
${INDENT}}

${INDENT}SubShader
${INDENT}{
${INDENT}${INDENT}Tags { "RenderType" = "Opaque" "RenderPipeline" = "UniversalPipeline" "Queue" = "Geometry" "IgnoreProjector" = "True" }
${INDENT}${INDENT}LOD 200

${INDENT}${INDENT}HLSLINCLUDE
${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceInput.hlsl"

${INDENT}${INDENT}CBUFFER_START(UnityPerMaterial)
${INDENT}${INDENT}${INDENT}float4 _BaseMap_ST;
${INDENT}${INDENT}${INDENT}half4 _BaseColor;
${INDENT}${INDENT}${INDENT}half _Cutoff;
${INDENT}${INDENT}CBUFFER_END

${INDENT}${INDENT}struct StarterAttributes
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}float4 positionOS : POSITION;
${INDENT}${INDENT}${INDENT}float3 normalOS : NORMAL;
${INDENT}${INDENT}${INDENT}float4 tangentOS : TANGENT;
${INDENT}${INDENT}${INDENT}float2 uv : TEXCOORD0;
${INDENT}${INDENT}${INDENT}UNITY_VERTEX_INPUT_INSTANCE_ID
${INDENT}${INDENT}};

${INDENT}${INDENT}struct StarterVaryings
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}float4 positionCS : SV_POSITION;
${INDENT}${INDENT}${INDENT}float2 uv : TEXCOORD0;
${INDENT}${INDENT}${INDENT}float3 positionWS : TEXCOORD1;
${INDENT}${INDENT}${INDENT}half3 normalWS : TEXCOORD2;
${INDENT}${INDENT}#if defined(REQUIRES_VERTEX_SHADOW_COORD_INTERPOLATOR)
${INDENT}${INDENT}${INDENT}float4 shadowCoord : TEXCOORD3;
${INDENT}${INDENT}#endif
${INDENT}${INDENT}#ifdef _ADDITIONAL_LIGHTS_VERTEX
${INDENT}${INDENT}${INDENT}half4 fogFactorAndVertexLight : TEXCOORD4;
${INDENT}${INDENT}#else
${INDENT}${INDENT}${INDENT}half fogFactor : TEXCOORD4;
${INDENT}${INDENT}#endif
${INDENT}${INDENT}${INDENT}UNITY_VERTEX_INPUT_INSTANCE_ID
${INDENT}${INDENT}${INDENT}UNITY_VERTEX_OUTPUT_STEREO
${INDENT}${INDENT}};

${INDENT}${INDENT}void InitializeStarterSurfaceData(float2 uv, out SurfaceData surfaceData)
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}surfaceData = (SurfaceData)0;
${INDENT}${INDENT}${INDENT}half4 albedoAlpha = SampleAlbedoAlpha(uv, TEXTURE2D_ARGS(_BaseMap, sampler_BaseMap));
${INDENT}${INDENT}${INDENT}surfaceData.alpha = Alpha(albedoAlpha.a, _BaseColor, _Cutoff);
${INDENT}${INDENT}${INDENT}surfaceData.albedo = AlphaModulate(albedoAlpha.rgb * _BaseColor.rgb, surfaceData.alpha);
${INDENT}${INDENT}${INDENT}surfaceData.specular = half3(0.08h, 0.08h, 0.08h);
${INDENT}${INDENT}${INDENT}surfaceData.metallic = 0.0h;
${INDENT}${INDENT}${INDENT}surfaceData.smoothness = 0.2h;
${INDENT}${INDENT}${INDENT}surfaceData.normalTS = half3(0.0h, 0.0h, 1.0h);
${INDENT}${INDENT}${INDENT}surfaceData.emission = half3(0.0h, 0.0h, 0.0h);
${INDENT}${INDENT}${INDENT}surfaceData.occlusion = 1.0h;
${INDENT}${INDENT}${INDENT}surfaceData.clearCoatMask = 0.0h;
${INDENT}${INDENT}${INDENT}surfaceData.clearCoatSmoothness = 0.0h;
${INDENT}${INDENT}}

${INDENT}${INDENT}void InitializeStarterInputData(StarterVaryings input, out InputData inputData)
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}inputData = (InputData)0;
${INDENT}${INDENT}${INDENT}inputData.positionWS = input.positionWS;
${INDENT}${INDENT}${INDENT}inputData.normalWS = NormalizeNormalPerPixel(input.normalWS);
${INDENT}${INDENT}${INDENT}inputData.viewDirectionWS = GetWorldSpaceNormalizeViewDir(input.positionWS);
${INDENT}${INDENT}#if defined(REQUIRES_VERTEX_SHADOW_COORD_INTERPOLATOR)
${INDENT}${INDENT}${INDENT}inputData.shadowCoord = input.shadowCoord;
${INDENT}${INDENT}#elif defined(MAIN_LIGHT_CALCULATE_SHADOWS)
${INDENT}${INDENT}${INDENT}inputData.shadowCoord = TransformWorldToShadowCoord(input.positionWS);
${INDENT}${INDENT}#else
${INDENT}${INDENT}${INDENT}inputData.shadowCoord = float4(0.0, 0.0, 0.0, 0.0);
${INDENT}${INDENT}#endif
${INDENT}${INDENT}#ifdef _ADDITIONAL_LIGHTS_VERTEX
${INDENT}${INDENT}${INDENT}inputData.vertexLighting = input.fogFactorAndVertexLight.yzw;
${INDENT}${INDENT}${INDENT}inputData.fogCoord = InitializeInputDataFog(float4(input.positionWS, 1.0), input.fogFactorAndVertexLight.x);
${INDENT}${INDENT}#else
${INDENT}${INDENT}${INDENT}inputData.vertexLighting = half3(0.0h, 0.0h, 0.0h);
${INDENT}${INDENT}${INDENT}inputData.fogCoord = InitializeInputDataFog(float4(input.positionWS, 1.0), input.fogFactor);
${INDENT}${INDENT}#endif
${INDENT}${INDENT}${INDENT}inputData.normalizedScreenSpaceUV = GetNormalizedScreenSpaceUV(input.positionCS);
${INDENT}${INDENT}${INDENT}inputData.shadowMask = half4(1.0h, 1.0h, 1.0h, 1.0h);
${INDENT}${INDENT}#if !defined(LIGHTMAP_ON) && (defined(PROBE_VOLUMES_L1) || defined(PROBE_VOLUMES_L2))
${INDENT}${INDENT}${INDENT}// Adaptive Probe Volumes (ProbeVolumeVariants.hlsl below), per pixel like SimpleLit.
${INDENT}${INDENT}${INDENT}inputData.bakedGI = SampleProbeVolumePixel(half3(0.0h, 0.0h, 0.0h), GetAbsolutePositionWS(inputData.positionWS),
${INDENT}${INDENT}${INDENT}${INDENT}inputData.normalWS, inputData.viewDirectionWS, input.positionCS.xy);
${INDENT}${INDENT}#else
${INDENT}${INDENT}${INDENT}inputData.bakedGI = SampleSH(inputData.normalWS);
${INDENT}${INDENT}#endif
${INDENT}${INDENT}}

${INDENT}${INDENT}StarterVaryings ForwardVertex(StarterAttributes input)
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}StarterVaryings output = (StarterVaryings)0;
${INDENT}${INDENT}${INDENT}UNITY_SETUP_INSTANCE_ID(input);
${INDENT}${INDENT}${INDENT}UNITY_TRANSFER_INSTANCE_ID(input, output);
${INDENT}${INDENT}${INDENT}UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output);
${INDENT}${INDENT}${INDENT}VertexPositionInputs positionInputs = GetVertexPositionInputs(input.positionOS.xyz);
${INDENT}${INDENT}${INDENT}VertexNormalInputs normalInputs = GetVertexNormalInputs(input.normalOS, input.tangentOS);
${INDENT}${INDENT}${INDENT}output.positionCS = positionInputs.positionCS;
${INDENT}${INDENT}${INDENT}output.positionWS = positionInputs.positionWS;
${INDENT}${INDENT}${INDENT}output.normalWS = NormalizeNormalPerVertex(normalInputs.normalWS);
${INDENT}${INDENT}${INDENT}output.uv = TRANSFORM_TEX(input.uv, _BaseMap);
${INDENT}${INDENT}#if defined(REQUIRES_VERTEX_SHADOW_COORD_INTERPOLATOR)
${INDENT}${INDENT}${INDENT}output.shadowCoord = GetShadowCoord(positionInputs);
${INDENT}${INDENT}#endif
${INDENT}${INDENT}#ifdef _ADDITIONAL_LIGHTS_VERTEX
${INDENT}${INDENT}${INDENT}output.fogFactorAndVertexLight = half4(
${INDENT}${INDENT}${INDENT}${INDENT}ComputeFogFactor(positionInputs.positionCS.z),
${INDENT}${INDENT}${INDENT}${INDENT}VertexLighting(positionInputs.positionWS, normalInputs.normalWS)
${INDENT}${INDENT}${INDENT});
${INDENT}${INDENT}#else
${INDENT}${INDENT}${INDENT}output.fogFactor = ComputeFogFactor(positionInputs.positionCS.z);
${INDENT}${INDENT}#endif
${INDENT}${INDENT}${INDENT}return output;
${INDENT}${INDENT}}

${INDENT}${INDENT}half4 ForwardFragment(StarterVaryings input) : SV_Target
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}UNITY_SETUP_INSTANCE_ID(input);
${INDENT}${INDENT}${INDENT}UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);
${INDENT}${INDENT}${INDENT}SurfaceData surfaceData;
${INDENT}${INDENT}${INDENT}InitializeStarterSurfaceData(input.uv, surfaceData);
${INDENT}${INDENT}${INDENT}InputData inputData;
${INDENT}${INDENT}${INDENT}InitializeStarterInputData(input, inputData);
${INDENT}${INDENT}${INDENT}half4 color = UniversalFragmentBlinnPhong(inputData, surfaceData);
${INDENT}${INDENT}${INDENT}color.rgb = MixFog(color.rgb, inputData.fogCoord);
${INDENT}${INDENT}${INDENT}return color;
${INDENT}${INDENT}}

${INDENT}${INDENT}ENDHLSL

${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Name "ForwardLit"
${INDENT}${INDENT}${INDENT}Tags { "LightMode" = "UniversalForwardOnly" }
${INDENT}${INDENT}${INDENT}Cull Back
${INDENT}${INDENT}${INDENT}ZWrite On
${INDENT}${INDENT}${INDENT}ZTest LEqual

${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#pragma target 3.0
${INDENT}${INDENT}${INDENT}#pragma vertex ForwardVertex
${INDENT}${INDENT}${INDENT}#pragma fragment ForwardFragment
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local_fragment _ALPHATEST_ON
${INDENT}${INDENT}${INDENT}#pragma multi_compile_instancing
${INDENT}${INDENT}${INDENT}#pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE _MAIN_LIGHT_SHADOWS_SCREEN
${INDENT}${INDENT}${INDENT}#pragma multi_compile _ _ADDITIONAL_LIGHTS_VERTEX _ADDITIONAL_LIGHTS
${INDENT}${INDENT}${INDENT}#pragma multi_compile _ _CLUSTER_LIGHT_LOOP
${INDENT}${INDENT}${INDENT}#pragma multi_compile_fragment _ _ADDITIONAL_LIGHT_SHADOWS
${INDENT}${INDENT}${INDENT}#pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
${INDENT}${INDENT}${INDENT}#pragma multi_compile_fragment _ _SCREEN_SPACE_OCCLUSION
${INDENT}${INDENT}${INDENT}#pragma multi_compile _ _LIGHT_LAYERS
${INDENT}${INDENT}${INDENT}#include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"
${INDENT}${INDENT}${INDENT}#include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl"
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}

${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Name "ShadowCaster"
${INDENT}${INDENT}${INDENT}Tags { "LightMode" = "ShadowCaster" }
${INDENT}${INDENT}${INDENT}Cull Back
${INDENT}${INDENT}${INDENT}ZWrite On
${INDENT}${INDENT}${INDENT}ZTest LEqual
${INDENT}${INDENT}${INDENT}ColorMask 0

${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#pragma target 3.0
${INDENT}${INDENT}${INDENT}#pragma vertex ShadowPassVertex
${INDENT}${INDENT}${INDENT}#pragma fragment ShadowPassFragment
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local _ALPHATEST_ON
${INDENT}${INDENT}${INDENT}#pragma multi_compile_instancing
${INDENT}${INDENT}${INDENT}#pragma multi_compile_vertex _ _CASTING_PUNCTUAL_LIGHT_SHADOW
${INDENT}${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/Shaders/ShadowCasterPass.hlsl"
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}

${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Name "DepthOnly"
${INDENT}${INDENT}${INDENT}Tags { "LightMode" = "DepthOnly" }
${INDENT}${INDENT}${INDENT}Cull Back
${INDENT}${INDENT}${INDENT}ZWrite On
${INDENT}${INDENT}${INDENT}ColorMask 0

${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#pragma target 3.0
${INDENT}${INDENT}${INDENT}#pragma vertex DepthOnlyVertex
${INDENT}${INDENT}${INDENT}#pragma fragment DepthOnlyFragment
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local _ALPHATEST_ON
${INDENT}${INDENT}${INDENT}#pragma multi_compile_instancing
${INDENT}${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/Shaders/DepthOnlyPass.hlsl"
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}

${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Name "DepthNormalsOnly"
${INDENT}${INDENT}${INDENT}Tags { "LightMode" = "DepthNormalsOnly" }
${INDENT}${INDENT}${INDENT}Cull Back
${INDENT}${INDENT}${INDENT}ZWrite On

${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#pragma target 3.0
${INDENT}${INDENT}${INDENT}#pragma vertex DepthNormalsVertex
${INDENT}${INDENT}${INDENT}#pragma fragment DepthNormalsFragment
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local _ALPHATEST_ON
${INDENT}${INDENT}${INDENT}#pragma multi_compile_fragment _ _GBUFFER_NORMALS_OCT
${INDENT}${INDENT}${INDENT}#pragma multi_compile_instancing
${INDENT}${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/Shaders/DepthNormalsPass.hlsl"
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}

${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Name "Meta"
${INDENT}${INDENT}${INDENT}Tags { "LightMode" = "Meta" }
${INDENT}${INDENT}${INDENT}Cull Off

${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#pragma target 3.0
${INDENT}${INDENT}${INDENT}#pragma vertex UniversalVertexMeta
${INDENT}${INDENT}${INDENT}#pragma fragment StarterMetaFragment
${INDENT}${INDENT}${INDENT}#pragma shader_feature EDITOR_VISUALIZATION
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local_fragment _ALPHATEST_ON
${INDENT}${INDENT}${INDENT}#pragma multi_compile_instancing
${INDENT}${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/UniversalMetaPass.hlsl"
${INDENT}${INDENT}${INDENT}half4 StarterMetaFragment(Varyings input) : SV_Target
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}half4 albedoAlpha = SampleAlbedoAlpha(input.uv, TEXTURE2D_ARGS(_BaseMap, sampler_BaseMap));
${INDENT}${INDENT}${INDENT}${INDENT}half alpha = Alpha(albedoAlpha.a, _BaseColor, _Cutoff);
${INDENT}${INDENT}${INDENT}${INDENT}MetaInput metaInput = (MetaInput)0;
${INDENT}${INDENT}${INDENT}${INDENT}metaInput.Albedo = AlphaModulate(albedoAlpha.rgb * _BaseColor.rgb, alpha);
${INDENT}${INDENT}${INDENT}${INDENT}metaInput.Emission = half3(0.0h, 0.0h, 0.0h);
${INDENT}${INDENT}${INDENT}${INDENT}return UniversalFragmentMeta(input, metaInput);
${INDENT}${INDENT}${INDENT}}
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}
${INDENT}${INDENT}// Optional Unity 6 / URP 17 extensions per project feature:
${INDENT}${INDENT}// - Add a UniversalGBuffer pass and switch this forward pass to UniversalForward if you need a real deferred path.
${INDENT}${INDENT}// - Add MotionVectors / XRMotionVectors only when TAA, XR, or motion-vector consumers matter.
${INDENT}${INDENT}// - Add Universal2D only for the 2D Renderer.
${INDENT}${INDENT}// - Lightmaps (LIGHTMAP_ON, DIRLIGHTMAP_COMBINED, ...), LOD_FADE_CROSSFADE and DOTS.hlsl (GPU Resident Drawer): copy the pragmas from URP Lit.shader into every pass when you need them.
${INDENT}}

${INDENT}Fallback "Hidden/Universal Render Pipeline/FallbackError"
}
`;
}

function buildUguiImageShaderTemplate(fileName: string): string {
  const shaderName = toShaderPathName(fileName, "UI/Custom");
  return `Shader "${shaderName}"
{
${INDENT}Properties
${INDENT}{
${INDENT}${INDENT}[PerRendererData] _MainTex("Sprite Texture", 2D) = "white" {}
${INDENT}${INDENT}_Color("Tint", Color) = (1, 1, 1, 1)

${INDENT}${INDENT}[HideInInspector] _StencilComp("Stencil Comparison", Float) = 8
${INDENT}${INDENT}[HideInInspector] _Stencil("Stencil ID", Float) = 0
${INDENT}${INDENT}[HideInInspector] _StencilOp("Stencil Operation", Float) = 0
${INDENT}${INDENT}[HideInInspector] _StencilWriteMask("Stencil Write Mask", Float) = 255
${INDENT}${INDENT}[HideInInspector] _StencilReadMask("Stencil Read Mask", Float) = 255
${INDENT}${INDENT}[HideInInspector] _ColorMask("Color Mask", Float) = 15
${INDENT}${INDENT}[Toggle(UNITY_UI_ALPHACLIP)] _UseUIAlphaClip("Use Alpha Clip", Float) = 0
${INDENT}}

${INDENT}SubShader
${INDENT}{
${INDENT}${INDENT}Tags
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}"Queue" = "Transparent"
${INDENT}${INDENT}${INDENT}"IgnoreProjector" = "True"
${INDENT}${INDENT}${INDENT}"RenderType" = "Transparent"
${INDENT}${INDENT}${INDENT}"PreviewType" = "Plane"
${INDENT}${INDENT}${INDENT}"CanUseSpriteAtlas" = "True"
${INDENT}${INDENT}${INDENT}"RenderPipeline" = "UniversalPipeline"
${INDENT}${INDENT}}

${INDENT}${INDENT}Stencil
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Ref [_Stencil]
${INDENT}${INDENT}${INDENT}Comp [_StencilComp]
${INDENT}${INDENT}${INDENT}Pass [_StencilOp]
${INDENT}${INDENT}${INDENT}ReadMask [_StencilReadMask]
${INDENT}${INDENT}${INDENT}WriteMask [_StencilWriteMask]
${INDENT}${INDENT}}

${INDENT}${INDENT}Cull Off
${INDENT}${INDENT}ZWrite Off
${INDENT}${INDENT}ZTest [unity_GUIZTestMode]
${INDENT}${INDENT}Blend SrcAlpha OneMinusSrcAlpha
${INDENT}${INDENT}ColorMask [_ColorMask]

${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Name "UI"

${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#pragma target 2.0
${INDENT}${INDENT}${INDENT}#pragma vertex UIVertex
${INDENT}${INDENT}${INDENT}#pragma fragment UIFragment
${INDENT}${INDENT}${INDENT}#pragma multi_compile_local _ UNITY_UI_CLIP_RECT
${INDENT}${INDENT}${INDENT}#pragma multi_compile_local _ UNITY_UI_ALPHACLIP

${INDENT}${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

${INDENT}${INDENT}${INDENT}TEXTURE2D(_MainTex);
${INDENT}${INDENT}${INDENT}SAMPLER(sampler_MainTex);

${INDENT}${INDENT}${INDENT}CBUFFER_START(UnityPerMaterial)
${INDENT}${INDENT}${INDENT}${INDENT}half4 _Color;
${INDENT}${INDENT}${INDENT}CBUFFER_END

${INDENT}${INDENT}${INDENT}float4 _ClipRect;
${INDENT}${INDENT}${INDENT}float _UIMaskSoftnessX;
${INDENT}${INDENT}${INDENT}float _UIMaskSoftnessY;

${INDENT}${INDENT}${INDENT}struct Attributes
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}float4 positionOS : POSITION;
${INDENT}${INDENT}${INDENT}${INDENT}half4 color : COLOR;
${INDENT}${INDENT}${INDENT}${INDENT}float2 uv : TEXCOORD0;
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_VERTEX_INPUT_INSTANCE_ID
${INDENT}${INDENT}${INDENT}};

${INDENT}${INDENT}${INDENT}struct Varyings
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}float4 positionCS : SV_POSITION;
${INDENT}${INDENT}${INDENT}${INDENT}half4 color : COLOR;
${INDENT}${INDENT}${INDENT}${INDENT}float2 uv : TEXCOORD0;
${INDENT}${INDENT}${INDENT}${INDENT}float4 mask : TEXCOORD1;
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_VERTEX_OUTPUT_STEREO
${INDENT}${INDENT}${INDENT}};

${INDENT}${INDENT}${INDENT}Varyings UIVertex(Attributes input)
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}Varyings output = (Varyings)0;
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_SETUP_INSTANCE_ID(input);
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output);
${INDENT}${INDENT}${INDENT}${INDENT}output.positionCS = TransformObjectToHClip(input.positionOS.xyz);
${INDENT}${INDENT}${INDENT}${INDENT}output.uv = input.uv;
${INDENT}${INDENT}${INDENT}${INDENT}output.color = input.color * _Color;
${INDENT}${INDENT}${INDENT}#ifdef UNITY_UI_CLIP_RECT
${INDENT}${INDENT}${INDENT}${INDENT}float2 pixelSize = output.positionCS.w;
${INDENT}${INDENT}${INDENT}${INDENT}pixelSize /= abs(mul((float2x2)UNITY_MATRIX_P, _ScreenParams.xy));
${INDENT}${INDENT}${INDENT}${INDENT}float4 clampedRect = clamp(_ClipRect, -2e10, 2e10);
${INDENT}${INDENT}${INDENT}${INDENT}output.mask = float4(
${INDENT}${INDENT}${INDENT}${INDENT}${INDENT}input.positionOS.xy * 2.0 - clampedRect.xy - clampedRect.zw,
${INDENT}${INDENT}${INDENT}${INDENT}${INDENT}0.25 / (0.25 * half2(_UIMaskSoftnessX, _UIMaskSoftnessY) + abs(pixelSize.xy))
${INDENT}${INDENT}${INDENT}${INDENT});
${INDENT}${INDENT}${INDENT}#endif
${INDENT}${INDENT}${INDENT}${INDENT}return output;
${INDENT}${INDENT}${INDENT}}

${INDENT}${INDENT}${INDENT}half4 UIFragment(Varyings input) : SV_Target
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);
${INDENT}${INDENT}${INDENT}${INDENT}half4 color = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, input.uv) * input.color;
${INDENT}${INDENT}${INDENT}#ifdef UNITY_UI_CLIP_RECT
${INDENT}${INDENT}${INDENT}${INDENT}half2 m = saturate((_ClipRect.zw - _ClipRect.xy - abs(input.mask.xy)) * input.mask.zw);
${INDENT}${INDENT}${INDENT}${INDENT}color.a *= m.x * m.y;
${INDENT}${INDENT}${INDENT}#endif
${INDENT}${INDENT}${INDENT}#ifdef UNITY_UI_ALPHACLIP
${INDENT}${INDENT}${INDENT}${INDENT}clip(color.a - 0.001h);
${INDENT}${INDENT}${INDENT}#endif
${INDENT}${INDENT}${INDENT}${INDENT}return color;
${INDENT}${INDENT}${INDENT}}
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}
${INDENT}}
}
`;
}

function buildFullscreenBlitShaderTemplate(fileName: string): string {
  const shaderName = toShaderPathName(fileName, "Hidden/Custom/Fullscreen");
  return `Shader "${shaderName}"
{
${INDENT}Properties
${INDENT}{
${INDENT}${INDENT}[HideInInspector] _BlitTexture("Blit Texture", 2D) = "white" {}
${INDENT}${INDENT}_Tint("Tint", Color) = (1, 1, 1, 1)
${INDENT}${INDENT}_EffectStrength("Effect Strength", Range(0.0, 1.0)) = 1.0
${INDENT}}

${INDENT}SubShader
${INDENT}{
${INDENT}${INDENT}Tags { "RenderType" = "Opaque" "RenderPipeline" = "UniversalPipeline" }
${INDENT}${INDENT}ZWrite Off
${INDENT}${INDENT}Cull Off

${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Name "Fullscreen Blit"
${INDENT}${INDENT}${INDENT}ZTest Always

${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#pragma target 2.0
${INDENT}${INDENT}${INDENT}#pragma vertex Vert
${INDENT}${INDENT}${INDENT}#pragma fragment FullscreenFragment

${INDENT}${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
${INDENT}${INDENT}${INDENT}// Blit.hlsl declares _BlitTexture, _BlitScaleBias, Attributes/Varyings and the Vert
${INDENT}${INDENT}${INDENT}// full-screen triangle vertex shader that Blitter and the Full Screen Pass Renderer Feature use.
${INDENT}${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl"

${INDENT}${INDENT}${INDENT}CBUFFER_START(UnityPerMaterial)
${INDENT}${INDENT}${INDENT}${INDENT}half4 _Tint;
${INDENT}${INDENT}${INDENT}${INDENT}half _EffectStrength;
${INDENT}${INDENT}${INDENT}CBUFFER_END

${INDENT}${INDENT}${INDENT}half4 FullscreenFragment(Varyings input) : SV_Target
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);
${INDENT}${INDENT}${INDENT}${INDENT}half4 source = SAMPLE_TEXTURE2D_X(_BlitTexture, sampler_LinearClamp, input.texcoord);
${INDENT}${INDENT}${INDENT}${INDENT}half luminance = dot(source.rgb, half3(0.2126h, 0.7152h, 0.0722h));
${INDENT}${INDENT}${INDENT}${INDENT}half3 effect = lerp(source.rgb, luminance.xxx * _Tint.rgb, _EffectStrength);
${INDENT}${INDENT}${INDENT}${INDENT}return half4(effect, source.a);
${INDENT}${INDENT}${INDENT}}
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}
${INDENT}}
}
`;
}

function buildParticlesUnlitShaderTemplate(fileName: string): string {
  const shaderName = toShaderPathName(fileName, "Custom/Particles");
  return `Shader "${shaderName}"
{
${INDENT}Properties
${INDENT}{
${INDENT}${INDENT}[MainTexture] _BaseMap("Base Map", 2D) = "white" {}
${INDENT}${INDENT}[MainColor] _BaseColor("Base Color", Color) = (1,1,1,1)
${INDENT}${INDENT}_Cutoff("Alpha Cutoff", Range(0.0, 1.0)) = 0.5
${INDENT}${INDENT}_BumpMap("Normal Map", 2D) = "bump" {}
${INDENT}${INDENT}[HDR] _EmissionColor("Color", Color) = (0,0,0)
${INDENT}${INDENT}_EmissionMap("Emission", 2D) = "white" {}

${INDENT}${INDENT}// Particle-specific runtime controls
${INDENT}${INDENT}_SoftParticlesNearFadeDistance("Soft Particles Near Fade", Float) = 0.0
${INDENT}${INDENT}_SoftParticlesFarFadeDistance("Soft Particles Far Fade", Float) = 1.0
${INDENT}${INDENT}_CameraNearFadeDistance("Camera Near Fade", Float) = 1.0
${INDENT}${INDENT}_CameraFarFadeDistance("Camera Far Fade", Float) = 2.0
${INDENT}${INDENT}_DistortionBlend("Distortion Blend", Range(0.0, 1.0)) = 0.5
${INDENT}${INDENT}_DistortionStrength("Distortion Strength", Float) = 1.0

${INDENT}${INDENT}// Hidden URP particle material state
${INDENT}${INDENT}_Surface("__surface", Float) = 0.0
${INDENT}${INDENT}_Blend("__mode", Float) = 0.0
${INDENT}${INDENT}_Cull("__cull", Float) = 2.0
${INDENT}${INDENT}[ToggleUI] _AlphaClip("__clip", Float) = 0.0
${INDENT}${INDENT}[HideInInspector] _BlendOp("__blendop", Float) = 0.0
${INDENT}${INDENT}[HideInInspector] _SrcBlend("__src", Float) = 1.0
${INDENT}${INDENT}[HideInInspector] _DstBlend("__dst", Float) = 0.0
${INDENT}${INDENT}[HideInInspector] _SrcBlendAlpha("__srcA", Float) = 1.0
${INDENT}${INDENT}[HideInInspector] _DstBlendAlpha("__dstA", Float) = 0.0
${INDENT}${INDENT}[HideInInspector] _ZWrite("__zw", Float) = 1.0
${INDENT}${INDENT}[HideInInspector] _AlphaToMask("__alphaToMask", Float) = 0.0

${INDENT}${INDENT}_ColorMode("_ColorMode", Float) = 0.0
${INDENT}${INDENT}[HideInInspector] _BaseColorAddSubDiff("_ColorMode", Vector) = (0,0,0,0)
${INDENT}${INDENT}[ToggleOff] _FlipbookBlending("__flipbookblending", Float) = 0.0
${INDENT}${INDENT}[ToggleUI] _SoftParticlesEnabled("__softparticlesenabled", Float) = 0.0
${INDENT}${INDENT}[ToggleUI] _CameraFadingEnabled("__camerafadingenabled", Float) = 0.0
${INDENT}${INDENT}[ToggleUI] _DistortionEnabled("__distortionenabled", Float) = 0.0
${INDENT}${INDENT}[HideInInspector] _SoftParticleFadeParams("__softparticlefadeparams", Vector) = (0,0,0,0)
${INDENT}${INDENT}[HideInInspector] _CameraFadeParams("__camerafadeparams", Vector) = (0,0,0,0)
${INDENT}${INDENT}[HideInInspector] _DistortionStrengthScaled("Distortion Strength Scaled", Float) = 0.1
${INDENT}${INDENT}_QueueOffset("Queue offset", Float) = 0.0

${INDENT}${INDENT}// Obsolete properties kept for URP particle GUI compatibility
${INDENT}${INDENT}[HideInInspector] _FlipbookMode("flipbook", Float) = 0
${INDENT}${INDENT}[HideInInspector] _Mode("mode", Float) = 0
${INDENT}${INDENT}[HideInInspector] _Color("color", Color) = (1,1,1,1)
${INDENT}}

${INDENT}SubShader
${INDENT}{
${INDENT}${INDENT}Tags
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}"RenderType" = "Opaque"
${INDENT}${INDENT}${INDENT}"IgnoreProjector" = "True"
${INDENT}${INDENT}${INDENT}"PreviewType" = "Plane"
${INDENT}${INDENT}${INDENT}"PerformanceChecks" = "False"
${INDENT}${INDENT}${INDENT}"RenderPipeline" = "UniversalPipeline"
${INDENT}${INDENT}}

${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Name "ForwardLit"
${INDENT}${INDENT}${INDENT}BlendOp[_BlendOp]
${INDENT}${INDENT}${INDENT}Blend[_SrcBlend][_DstBlend], [_SrcBlendAlpha][_DstBlendAlpha]
${INDENT}${INDENT}${INDENT}ZWrite[_ZWrite]
${INDENT}${INDENT}${INDENT}Cull[_Cull]
${INDENT}${INDENT}${INDENT}AlphaToMask[_AlphaToMask]

${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#pragma target 2.0
${INDENT}${INDENT}${INDENT}#pragma vertex vertParticleUnlit
${INDENT}${INDENT}${INDENT}#pragma fragment fragParticleUnlit
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local _NORMALMAP
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local_fragment _EMISSION
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local _FLIPBOOKBLENDING_ON
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local _SOFTPARTICLES_ON
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local _FADING_ON
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local _DISTORTION_ON
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local_fragment _ALPHATEST_ON
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local_fragment _SURFACE_TYPE_TRANSPARENT
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local_fragment _ _ALPHAPREMULTIPLY_ON _ALPHAMODULATE_ON
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local_fragment _ _COLOROVERLAY_ON _COLORCOLOR_ON _COLORADDSUBDIFF_ON
${INDENT}${INDENT}${INDENT}#pragma multi_compile_instancing
${INDENT}${INDENT}${INDENT}#pragma multi_compile_fragment _ _SCREEN_SPACE_OCCLUSION
${INDENT}${INDENT}${INDENT}#pragma multi_compile_fragment _ DEBUG_DISPLAY
${INDENT}${INDENT}${INDENT}#include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"
${INDENT}${INDENT}${INDENT}#include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl"
${INDENT}${INDENT}${INDENT}#include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl"
${INDENT}${INDENT}${INDENT}#pragma instancing_options procedural:ParticleInstancingSetup
${INDENT}${INDENT}${INDENT}#include_with_pragmas "Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesUnlitInput.hlsl"
${INDENT}${INDENT}${INDENT}#include_with_pragmas "Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesUnlitForwardPass.hlsl"
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}

${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Name "DepthOnly"
${INDENT}${INDENT}${INDENT}Tags { "LightMode" = "DepthOnly" }
${INDENT}${INDENT}${INDENT}ZWrite On
${INDENT}${INDENT}${INDENT}ColorMask R
${INDENT}${INDENT}${INDENT}Cull[_Cull]

${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#pragma target 2.0
${INDENT}${INDENT}${INDENT}#pragma vertex DepthOnlyVertex
${INDENT}${INDENT}${INDENT}#pragma fragment DepthOnlyFragment
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local _ _ALPHATEST_ON
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local _ _FLIPBOOKBLENDING_ON
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local_fragment _ _COLOROVERLAY_ON _COLORCOLOR_ON _COLORADDSUBDIFF_ON
${INDENT}${INDENT}${INDENT}#pragma multi_compile_instancing
${INDENT}${INDENT}${INDENT}#pragma instancing_options procedural:ParticleInstancingSetup
${INDENT}${INDENT}${INDENT}#include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl"
${INDENT}${INDENT}${INDENT}#include_with_pragmas "Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesUnlitInput.hlsl"
${INDENT}${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesDepthOnlyPass.hlsl"
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}

${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Name "DepthNormalsOnly"
${INDENT}${INDENT}${INDENT}Tags { "LightMode" = "DepthNormalsOnly" }
${INDENT}${INDENT}${INDENT}ZWrite On
${INDENT}${INDENT}${INDENT}Cull[_Cull]

${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#pragma target 2.0
${INDENT}${INDENT}${INDENT}#pragma vertex DepthNormalsVertex
${INDENT}${INDENT}${INDENT}#pragma fragment DepthNormalsFragment
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local _ _NORMALMAP
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local _ _ALPHATEST_ON
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local_fragment _ _COLOROVERLAY_ON _COLORCOLOR_ON _COLORADDSUBDIFF_ON
${INDENT}${INDENT}${INDENT}#pragma multi_compile_fragment _ _GBUFFER_NORMALS_OCT
${INDENT}${INDENT}${INDENT}#pragma multi_compile_instancing
${INDENT}${INDENT}${INDENT}#pragma instancing_options procedural:ParticleInstancingSetup
${INDENT}${INDENT}${INDENT}#include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl"
${INDENT}${INDENT}${INDENT}#include_with_pragmas "Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesUnlitInput.hlsl"
${INDENT}${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesDepthNormalsPass.hlsl"
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}

${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Name "SceneSelectionPass"
${INDENT}${INDENT}${INDENT}Tags { "LightMode" = "SceneSelectionPass" }
${INDENT}${INDENT}${INDENT}BlendOp Add
${INDENT}${INDENT}${INDENT}Blend One Zero
${INDENT}${INDENT}${INDENT}ZWrite On
${INDENT}${INDENT}${INDENT}Cull Off

${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#define PARTICLES_EDITOR_META_PASS
${INDENT}${INDENT}${INDENT}#pragma target 2.0
${INDENT}${INDENT}${INDENT}#pragma vertex vertParticleEditor
${INDENT}${INDENT}${INDENT}#pragma fragment fragParticleSceneHighlight
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local_fragment _ALPHATEST_ON
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local _FLIPBOOKBLENDING_ON
${INDENT}${INDENT}${INDENT}#pragma multi_compile_instancing
${INDENT}${INDENT}${INDENT}#pragma instancing_options procedural:ParticleInstancingSetup
${INDENT}${INDENT}${INDENT}#include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl"
${INDENT}${INDENT}${INDENT}#include_with_pragmas "Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesUnlitInput.hlsl"
${INDENT}${INDENT}${INDENT}#include_with_pragmas "Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesEditorPass.hlsl"
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}

${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Name "ScenePickingPass"
${INDENT}${INDENT}${INDENT}Tags { "LightMode" = "Picking" }
${INDENT}${INDENT}${INDENT}BlendOp Add
${INDENT}${INDENT}${INDENT}Blend One Zero
${INDENT}${INDENT}${INDENT}ZWrite On
${INDENT}${INDENT}${INDENT}Cull Off

${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#define PARTICLES_EDITOR_META_PASS
${INDENT}${INDENT}${INDENT}#pragma target 2.0
${INDENT}${INDENT}${INDENT}#pragma vertex vertParticleEditor
${INDENT}${INDENT}${INDENT}#pragma fragment fragParticleScenePicking
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local_fragment _ALPHATEST_ON
${INDENT}${INDENT}${INDENT}#pragma shader_feature_local _FLIPBOOKBLENDING_ON
${INDENT}${INDENT}${INDENT}#pragma multi_compile_instancing
${INDENT}${INDENT}${INDENT}#pragma instancing_options procedural:ParticleInstancingSetup
${INDENT}${INDENT}${INDENT}#include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl"
${INDENT}${INDENT}${INDENT}#include_with_pragmas "Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesUnlitInput.hlsl"
${INDENT}${INDENT}${INDENT}#include_with_pragmas "Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesEditorPass.hlsl"
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}
${INDENT}}

${INDENT}Fallback "Hidden/Universal Render Pipeline/FallbackError"
${INDENT}CustomEditor "UnityEditor.Rendering.Universal.ShaderGUI.ParticlesUnlitShader"
}
`;
}

// Keep `.urtshader` aligned with the vendored Unity 6 / URP 17 Unified RT wrapper shape.
function buildUrtShaderTemplate(fileName: string): string {
  const includeStem = sanitizeWorkspaceStem(trimExtension(fileName));
  const rayGenName = `${sanitizeSymbolName(trimExtension(fileName))}RayGen`;
  return `#pragma only_renderers d3d11 playstation xboxone xboxseries vulkan metal glcore ps5

// Unity 6 / URP 17 Unified RT wrapper.
// Pair this file with "${includeStem}.hlsl" and implement ${rayGenName} there.
#define UNIFIED_RT_GROUP_SIZE_X 64
#define UNIFIED_RT_GROUP_SIZE_Y 1
#define UNIFIED_RT_GROUP_SIZE_Z 1
#define UNIFIED_RT_RAYGEN_FUNC ${rayGenName}

#include "${includeStem}.hlsl"
`;
}

function buildHlslTemplate(fileName: string): string {
  const guard = toIncludeGuard(fileName, "HLSL");
  const stem = sanitizeSymbolName(trimExtension(fileName));
  return `#ifndef ${guard}
#define ${guard}

// ${fileName}
// Unity 6 / URP 17 helper include for forward-only custom shaders.
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

struct ${stem}Surface
{
${INDENT}float3 positionWS;
${INDENT}half3 normalWS;
${INDENT}half3 albedo;
};

inline half3 ${stem}EvaluateMainLight(${stem}Surface surface)
{
${INDENT}half3 normalWS = NormalizeNormalPerPixel(surface.normalWS);
${INDENT}Light mainLight = GetMainLight(TransformWorldToShadowCoord(surface.positionWS));
${INDENT}half ndl = saturate(dot(normalWS, mainLight.direction));
${INDENT}half3 indirect = SampleSH(normalWS) * surface.albedo;
${INDENT}half3 direct = surface.albedo * mainLight.color * (ndl * mainLight.shadowAttenuation);
${INDENT}return indirect + direct;
}

#endif // ${guard}
`;
}

function buildShaderGraphCustomFunctionTemplate(fileName: string): string {
  const guard = toIncludeGuard(fileName, "SHADERGRAPH_HLSL");
  const stem = sanitizeSymbolName(trimExtension(fileName));
  return `#ifndef ${guard}
#define ${guard}

// ${fileName}
// Unity 6 Shader Graph Custom Function (File mode) starter.
// Shader Graph setup:
// - Source: File
// - File: this .hlsl
// - Name: ${stem}
// Shader Graph appends the precision suffix automatically and calls:
// - ${stem}_float
// - ${stem}_half
// Keep the node Name and the function base name synchronized when you rename the file.

inline float ${stem}PreviewMask_float(float2 uv)
{
${INDENT}float2 centered = uv * 2.0 - 1.0;
${INDENT}return saturate(1.0 - dot(centered, centered));
}

inline half ${stem}PreviewMask_half(half2 uv)
{
${INDENT}half2 centered = uv * 2.0h - 1.0h;
${INDENT}return saturate(1.0h - dot(centered, centered));
}

inline float ${stem}RuntimeMask_float(float2 uv, float tiling)
{
${INDENT}float safeTiling = max(tiling, 1e-4);
${INDENT}float2 tiled = frac(uv * safeTiling);
${INDENT}float2 centered = tiled * 2.0 - 1.0;
${INDENT}return saturate(1.0 - dot(centered, centered));
}

inline half ${stem}RuntimeMask_half(half2 uv, half tiling)
{
${INDENT}half safeTiling = max(tiling, 1e-4h);
${INDENT}half2 tiled = frac(uv * safeTiling);
${INDENT}half2 centered = tiled * 2.0h - 1.0h;
${INDENT}return saturate(1.0h - dot(centered, centered));
}

void ${stem}_float(float2 UV, float Tiling, float3 Tint, out float3 Color, out float Alpha)
{
${INDENT}float mask = 0.0;
#if defined(SHADERGRAPH_PREVIEW)
${INDENT}mask = ${stem}PreviewMask_float(UV);
#else
${INDENT}mask = ${stem}RuntimeMask_float(UV, Tiling);
#endif
${INDENT}Color = Tint * mask;
${INDENT}Alpha = mask;
}

void ${stem}_half(half2 UV, half Tiling, half3 Tint, out half3 Color, out half Alpha)
{
${INDENT}half mask = 0.0h;
#if defined(SHADERGRAPH_PREVIEW)
${INDENT}mask = ${stem}PreviewMask_half(UV);
#else
${INDENT}mask = ${stem}RuntimeMask_half(UV, Tiling);
#endif
${INDENT}Color = Tint * mask;
${INDENT}Alpha = mask;
}

#endif // ${guard}
`;
}

function buildHlsliTemplate(fileName: string): string {
  const guard = toIncludeGuard(fileName);
  const stem = sanitizeSymbolName(trimExtension(fileName));
  return `#ifndef ${guard}
#define ${guard}

struct ${stem}SurfaceData
{
${INDENT}float3 positionWS;
${INDENT}half3 albedo;
${INDENT}half3 normalWS;
${INDENT}half alpha;
};

inline half3 ${stem}SafeNormal(half3 normalWS)
{
${INDENT}return normalize(normalWS + half3(0.0h, 0.0h, 1e-5h));
}

inline half ${stem}HalfLambert(half3 normalWS, half3 lightDirWS)
{
${INDENT}return saturate(dot(${stem}SafeNormal(normalWS), normalize(lightDirWS)) * 0.5h + 0.5h);
}

#endif // ${guard}
`;
}

function buildCgincTemplate(fileName: string): string {
  const guard = toIncludeGuard(fileName, "CGINC");
  const stem = sanitizeSymbolName(trimExtension(fileName));
  return `#ifndef ${guard}
#define ${guard}

struct ${stem}CgSurface
{
${INDENT}fixed3 albedo;
${INDENT}fixed3 normalWS;
${INDENT}fixed alpha;
};

inline fixed ${stem}Lambert(fixed3 normalWS, fixed3 lightDirWS)
{
${INDENT}return saturate(dot(normalize(normalWS), normalize(lightDirWS)));
}

inline fixed3 ${stem}ApplyRamp(${stem}CgSurface surface, fixed3 lightDirWS, fixed3 shadowTint)
{
${INDENT}fixed ramp = step(0.5h, ${stem}Lambert(surface.normalWS, lightDirWS));
${INDENT}return surface.albedo * lerp(shadowTint, fixed3(1.0h, 1.0h, 1.0h), ramp);
}

#endif // ${guard}
`;
}

function buildComputeTemplate(fileName: string): string {
  const stem = sanitizeSymbolName(trimExtension(fileName));
  return `#pragma kernel CSMain

RWTexture2D<float4> _Result;
uint2 _ResultSize;
float _TimeValue;

float4 ${stem}EvaluateColor(float2 uv, float timeValue)
{
${INDENT}float wave = 0.5 + 0.5 * sin(timeValue + (uv.x + uv.y) * 6.2831853);
${INDENT}return float4(uv, wave, 1.0);
}

[numthreads(8, 8, 1)]
void CSMain(uint3 dispatchThreadID : SV_DispatchThreadID)
{
${INDENT}if (any(dispatchThreadID.xy >= _ResultSize)) return;
${INDENT}float2 uv = (dispatchThreadID.xy + 0.5) / max(float2(_ResultSize), 1.0);
${INDENT}_Result[dispatchThreadID.xy] = ${stem}EvaluateColor(uv, _TimeValue);
}
`;
}

function buildTextTemplate(): string {
  return "";
}

export function listWorkspaceFileTemplates(): readonly WorkspaceFileTemplateDefinition[] {
  return WORKSPACE_FILE_TEMPLATE_DEFINITIONS;
}

function resolveWorkspaceFileTemplateDefinition(
  fileName: string,
  templateId?: WorkspaceFileTemplateId,
): WorkspaceFileTemplateDefinition | null {
  if (templateId) {
    return WORKSPACE_FILE_TEMPLATE_BY_ID.get(templateId) || null;
  }
  const extension = resolveExtension(fileName);
  const defaultTemplateId = DEFAULT_TEMPLATE_BY_EXTENSION.get(extension);
  return defaultTemplateId ? (WORKSPACE_FILE_TEMPLATE_BY_ID.get(defaultTemplateId) || null) : null;
}

// Create extension-aware starter source so new virtual files open with
// immediately usable Unity shader syntax instead of empty buffers.
export function buildWorkspaceFileTemplate(fileName: string, templateId?: WorkspaceFileTemplateId): string {
  const template = resolveWorkspaceFileTemplateDefinition(fileName, templateId);
  switch (template?.id) {
    case "shader-urp-unlit":
      return buildUnlitShaderTemplate(fileName);
    case "shader-urp-simplelit":
      return buildSimpleLitShaderTemplate(fileName);
    case "shader-urp-ugui-image":
      return buildUguiImageShaderTemplate(fileName);
    case "shader-urp-fullscreen-blit":
      return buildFullscreenBlitShaderTemplate(fileName);
    case "shader-urp-particles-unlit":
      return buildParticlesUnlitShaderTemplate(fileName);
    case "urtshader-unified-rt":
      return buildUrtShaderTemplate(fileName);
    case "hlsl-urp-include":
      return buildHlslTemplate(fileName);
    case "hlsl-shadergraph-custom-function":
      return buildShaderGraphCustomFunctionTemplate(fileName);
    case "hlsli-shared-include":
      return buildHlsliTemplate(fileName);
    case "cginc-legacy-include":
      return buildCgincTemplate(fileName);
    case "compute-rwtexture-kernel":
      return buildComputeTemplate(fileName);
    case "txt-empty":
      return buildTextTemplate();
    default:
      return "";
  }
}
