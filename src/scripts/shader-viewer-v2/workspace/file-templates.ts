const INDENT = "    ";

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

// Keep `.urtshader` aligned with ShaderLab-style URP pass structure as well.
function buildUrtShaderTemplate(fileName: string): string {
  const shaderName = toShaderPathName(fileName, "Custom/URT");
  return `Shader "${shaderName}"
{
${INDENT}Properties
${INDENT}{
${INDENT}${INDENT}_Tint("Tint", Color) = (1, 1, 1, 1)
${INDENT}}

${INDENT}SubShader
${INDENT}{
${INDENT}${INDENT}Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Name "UniversalForward"
${INDENT}${INDENT}${INDENT}Tags { "LightMode" = "UniversalForward" }
${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#pragma target 3.0
${INDENT}${INDENT}${INDENT}#pragma vertex Vert
${INDENT}${INDENT}${INDENT}#pragma fragment Frag
${INDENT}${INDENT}${INDENT}#pragma multi_compile_instancing
${INDENT}${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

${INDENT}${INDENT}${INDENT}CBUFFER_START(UnityPerMaterial)
${INDENT}${INDENT}${INDENT}${INDENT}half4 _Tint;
${INDENT}${INDENT}${INDENT}CBUFFER_END

${INDENT}${INDENT}${INDENT}struct Attributes
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}float4 positionOS : POSITION;
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_VERTEX_INPUT_INSTANCE_ID
${INDENT}${INDENT}${INDENT}};

${INDENT}${INDENT}${INDENT}struct Varyings
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}float4 positionCS : SV_POSITION;
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_VERTEX_INPUT_INSTANCE_ID
${INDENT}${INDENT}${INDENT}};

${INDENT}${INDENT}${INDENT}Varyings Vert(Attributes input)
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}Varyings output;
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_SETUP_INSTANCE_ID(input);
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_TRANSFER_INSTANCE_ID(input, output);
${INDENT}${INDENT}${INDENT}${INDENT}output.positionCS = TransformObjectToHClip(input.positionOS.xyz);
${INDENT}${INDENT}${INDENT}${INDENT}return output;
${INDENT}${INDENT}${INDENT}}

${INDENT}${INDENT}${INDENT}half4 Frag(Varyings input) : SV_Target
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_SETUP_INSTANCE_ID(input);
${INDENT}${INDENT}${INDENT}${INDENT}return _Tint;
${INDENT}${INDENT}${INDENT}}
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}

${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Name "ShadowCaster"
${INDENT}${INDENT}${INDENT}Tags { "LightMode" = "ShadowCaster" }
${INDENT}${INDENT}${INDENT}ZWrite On
${INDENT}${INDENT}${INDENT}ColorMask 0

${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#pragma target 3.0
${INDENT}${INDENT}${INDENT}#pragma vertex ShadowVert
${INDENT}${INDENT}${INDENT}#pragma fragment ShadowFrag
${INDENT}${INDENT}${INDENT}#pragma multi_compile_instancing
${INDENT}${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

${INDENT}${INDENT}${INDENT}struct Attributes
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}float4 positionOS : POSITION;
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_VERTEX_INPUT_INSTANCE_ID
${INDENT}${INDENT}${INDENT}};

${INDENT}${INDENT}${INDENT}struct Varyings
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}float4 positionCS : SV_POSITION;
${INDENT}${INDENT}${INDENT}};

${INDENT}${INDENT}${INDENT}Varyings ShadowVert(Attributes input)
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}Varyings output;
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_SETUP_INSTANCE_ID(input);
${INDENT}${INDENT}${INDENT}${INDENT}output.positionCS = TransformObjectToHClip(input.positionOS.xyz);
${INDENT}${INDENT}${INDENT}${INDENT}return output;
${INDENT}${INDENT}${INDENT}}

${INDENT}${INDENT}${INDENT}half4 ShadowFrag(Varyings input) : SV_Target
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}return 0;
${INDENT}${INDENT}${INDENT}}
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}
${INDENT}}

${INDENT}Fallback "Hidden/Universal Render Pipeline/FallbackError"
}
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

function buildHlsliTemplate(fileName: string): string {
  const guard = toIncludeGuard(fileName);
  const stem = sanitizeSymbolName(trimExtension(fileName));
  return `#ifndef ${guard}
#define ${guard}

struct ${stem}Surface
{
${INDENT}half3 albedo;
${INDENT}half3 normalWS;
${INDENT}half alpha;
};

half3 ${stem}ApplyFog(half3 color, float fogFactor)
{
${INDENT}return lerp(color, half3(0.5h, 0.5h, 0.5h), saturate(fogFactor));
}

#endif // ${guard}
`;
}

function buildCgincTemplate(fileName: string): string {
  const guard = toIncludeGuard(fileName, "CGINC");
  return `#ifndef ${guard}
#define ${guard}

inline half3 SampleStylizedRamp(half ndl)
{
${INDENT}ndl = saturate(ndl);
${INDENT}return lerp(half3(0.12h, 0.14h, 0.18h), half3(1.0h, 0.95h, 0.85h), ndl);
}

#endif // ${guard}
`;
}

function buildComputeTemplate(): string {
  return `#pragma kernel CSMain

RWTexture2D<float4> _Result;
int2 _ResultSize;

[numthreads(8, 8, 1)]
void CSMain(uint3 dispatchThreadID : SV_DispatchThreadID)
{
${INDENT}if (dispatchThreadID.x >= (uint)_ResultSize.x || dispatchThreadID.y >= (uint)_ResultSize.y) return;
${INDENT}float2 uv = (dispatchThreadID.xy + 0.5) / max(float2(_ResultSize), 1.0);
${INDENT}_Result[dispatchThreadID.xy] = float4(uv, 0.0, 1.0);
}
`;
}

function buildTextTemplate(fileName: string): string {
  return `// ${fileName}
// Workspace note: replace this file with any custom text or shader notes.
`;
}

// Create extension-aware starter source so new virtual files open with
// immediately usable Unity shader syntax instead of empty buffers.
export function buildWorkspaceFileTemplate(fileName: string): string {
  const extension = resolveExtension(fileName);
  switch (extension) {
    case "shader":
      return buildShaderTemplate(fileName);
    case "urtshader":
      return buildUrtShaderTemplate(fileName);
    case "hlsl":
      return buildHlslTemplate(fileName);
    case "hlsli":
      return buildHlsliTemplate(fileName);
    case "cginc":
      return buildCgincTemplate(fileName);
    case "compute":
      return buildComputeTemplate();
    case "txt":
      return buildTextTemplate(fileName);
    default:
      return "";
  }
}
