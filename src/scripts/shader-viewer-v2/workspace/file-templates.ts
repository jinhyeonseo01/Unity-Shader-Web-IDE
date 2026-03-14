const INDENT = "    ";

export type WorkspaceFileTemplateId =
  | "hlsl-urp-include"
  | "hlsl-shadergraph-custom-function"
  | "hlsli-shared-include"
  | "shader-urp-forward"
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
    id: "hlsl-urp-include",
    extension: "hlsl",
    defaultFileName: "LightingHelpers.hlsl",
  },
  {
    id: "hlsl-shadergraph-custom-function",
    extension: "hlsl",
    defaultFileName: "ShaderGraphCustomFunction.hlsl",
  },
  {
    id: "hlsli-shared-include",
    extension: "hlsli",
    defaultFileName: "SharedLighting.hlsli",
  },
  {
    id: "shader-urp-forward",
    extension: "shader",
    defaultFileName: "NewSurface.shader",
  },
  {
    id: "urtshader-unified-rt",
    extension: "urtshader",
    defaultFileName: "NewRayTracingShader.urtshader",
  },
  {
    id: "compute-rwtexture-kernel",
    extension: "compute",
    defaultFileName: "NewComputeKernel.compute",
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
  ["shader", "shader-urp-forward"],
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
  return `SVV2_${stem.toUpperCase()}_${suffix}`;
}

function toShaderPathName(fileName: string, prefix: string): string {
  const stem = sanitizeSymbolName(trimExtension(fileName));
  return `${prefix}/${stem}`;
}

// Unity 6 / URP 17.3 forward-only baseline:
// - `UniversalForwardOnly` + `DepthNormalsOnly` so the starter works in both Forward and Deferred renderers
// - `_CLUSTER_LIGHT_LOOP` instead of the older `_FORWARD_PLUS` keyword
// - built-in Shadow/Depth/DepthNormals/Meta helper passes so alpha clipping and pass parity stay aligned
function buildShaderTemplate(fileName: string): string {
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
${INDENT}${INDENT}${INDENT}inputData.bakedGI = SampleSH(inputData.normalWS);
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
${INDENT}${INDENT}${INDENT}#pragma multi_compile_fragment _ _SHADOWS_SOFT
${INDENT}${INDENT}${INDENT}#include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"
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
${INDENT}${INDENT}// Optional Unity 6 / URP 17.3 extensions per project feature:
${INDENT}${INDENT}// - Add a UniversalGBuffer pass and switch this forward pass to UniversalForward if you need a real deferred path.
${INDENT}${INDENT}// - Add MotionVectors / XRMotionVectors only when TAA, XR, or motion-vector consumers matter.
${INDENT}${INDENT}// - Add Universal2D only for the 2D Renderer.
${INDENT}}

${INDENT}Fallback "Hidden/Universal Render Pipeline/FallbackError"
}
`;
}

// Keep `.urtshader` aligned with the vendored Unity 6 / URP 17.3 Unified RT wrapper shape.
function buildUrtShaderTemplate(fileName: string): string {
  const includeStem = sanitizeWorkspaceStem(trimExtension(fileName));
  const rayGenName = `${sanitizeSymbolName(trimExtension(fileName))}RayGen`;
  return `#pragma only_renderers d3d11 playstation xboxone xboxseries vulkan metal glcore ps5

// Unity 6 / URP 17.3 Unified RT wrapper.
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
// Unity 6 / URP 17.3 helper include for forward-only custom shaders.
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
    case "shader-urp-forward":
      return buildShaderTemplate(fileName);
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
