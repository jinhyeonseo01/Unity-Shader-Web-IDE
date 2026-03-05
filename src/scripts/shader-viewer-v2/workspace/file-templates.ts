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

// Unity 6 URP baseline pass set (Forward + ShadowCaster + DepthOnly + DepthNormals + Meta)
// so new `.shader` files align with common Lit-compatible LightMode contracts.
function buildShaderTemplate(fileName: string): string {
  const shaderName = toShaderPathName(fileName, "Custom");
  return `Shader "${shaderName}"
{
${INDENT}Properties
${INDENT}{
${INDENT}${INDENT}[MainTexture] _BaseMap("Base Map", 2D) = "white" {}
${INDENT}${INDENT}[MainColor] _BaseColor("Base Color", Color) = (1, 1, 1, 1)
${INDENT}${INDENT}_Cutoff("Alpha Cutoff", Range(0.0, 1.0)) = 0.5
${INDENT}}

${INDENT}SubShader
${INDENT}{
${INDENT}${INDENT}Tags { "RenderType" = "Opaque" "RenderPipeline" = "UniversalPipeline" "Queue" = "Geometry" }
${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Name "UniversalForward"
${INDENT}${INDENT}${INDENT}Tags { "LightMode" = "UniversalForward" }
${INDENT}${INDENT}${INDENT}Cull Back
${INDENT}${INDENT}${INDENT}ZWrite On
${INDENT}${INDENT}${INDENT}ZTest LEqual

${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#pragma target 3.0
${INDENT}${INDENT}${INDENT}#pragma vertex ForwardVertex
${INDENT}${INDENT}${INDENT}#pragma fragment ForwardFragment
${INDENT}${INDENT}${INDENT}#pragma multi_compile_instancing
${INDENT}${INDENT}${INDENT}#pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE _MAIN_LIGHT_SHADOWS_SCREEN
${INDENT}${INDENT}${INDENT}#pragma multi_compile_fragment _ _SHADOWS_SOFT
${INDENT}${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
${INDENT}${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

${INDENT}${INDENT}${INDENT}TEXTURE2D(_BaseMap);
${INDENT}${INDENT}${INDENT}SAMPLER(sampler_BaseMap);

${INDENT}${INDENT}${INDENT}CBUFFER_START(UnityPerMaterial)
${INDENT}${INDENT}${INDENT}${INDENT}float4 _BaseMap_ST;
${INDENT}${INDENT}${INDENT}${INDENT}float4 _BaseColor;
${INDENT}${INDENT}${INDENT}${INDENT}half _Cutoff;
${INDENT}${INDENT}${INDENT}CBUFFER_END

${INDENT}${INDENT}${INDENT}struct Attributes
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}float4 positionOS : POSITION;
${INDENT}${INDENT}${INDENT}${INDENT}float3 normalOS : NORMAL;
${INDENT}${INDENT}${INDENT}${INDENT}float2 uv : TEXCOORD0;
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_VERTEX_INPUT_INSTANCE_ID
${INDENT}${INDENT}${INDENT}};

${INDENT}${INDENT}${INDENT}struct Varyings
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}float4 positionCS : SV_POSITION;
${INDENT}${INDENT}${INDENT}${INDENT}float3 normalWS : TEXCOORD0;
${INDENT}${INDENT}${INDENT}${INDENT}float2 uv : TEXCOORD1;
${INDENT}${INDENT}${INDENT}${INDENT}float3 positionWS : TEXCOORD2;
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_VERTEX_INPUT_INSTANCE_ID
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_VERTEX_OUTPUT_STEREO
${INDENT}${INDENT}${INDENT}};

${INDENT}${INDENT}${INDENT}Varyings ForwardVertex(Attributes input)
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}Varyings output;
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_SETUP_INSTANCE_ID(input);
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_TRANSFER_INSTANCE_ID(input, output);
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output);
${INDENT}${INDENT}${INDENT}${INDENT}VertexPositionInputs posInput = GetVertexPositionInputs(input.positionOS.xyz);
${INDENT}${INDENT}${INDENT}${INDENT}VertexNormalInputs nrmInput = GetVertexNormalInputs(input.normalOS);
${INDENT}${INDENT}${INDENT}${INDENT}output.positionCS = posInput.positionCS;
${INDENT}${INDENT}${INDENT}${INDENT}output.positionWS = posInput.positionWS;
${INDENT}${INDENT}${INDENT}${INDENT}output.normalWS = nrmInput.normalWS;
${INDENT}${INDENT}${INDENT}${INDENT}output.uv = TRANSFORM_TEX(input.uv, _BaseMap);
${INDENT}${INDENT}${INDENT}${INDENT}return output;
${INDENT}${INDENT}${INDENT}}

${INDENT}${INDENT}${INDENT}half4 ForwardFragment(Varyings input) : SV_Target
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_SETUP_INSTANCE_ID(input);
${INDENT}${INDENT}${INDENT}${INDENT}half4 baseSample = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, input.uv) * _BaseColor;
${INDENT}${INDENT}${INDENT}${INDENT}clip(baseSample.a - _Cutoff);
${INDENT}${INDENT}${INDENT}${INDENT}half3 normalWS = NormalizeNormalPerPixel(input.normalWS);
${INDENT}${INDENT}${INDENT}${INDENT}Light mainLight = GetMainLight(TransformWorldToShadowCoord(input.positionWS));
${INDENT}${INDENT}${INDENT}${INDENT}half ndl = saturate(dot(normalWS, mainLight.direction));
${INDENT}${INDENT}${INDENT}${INDENT}half3 diffuse = baseSample.rgb * (0.2h + ndl * mainLight.shadowAttenuation * mainLight.color);
${INDENT}${INDENT}${INDENT}${INDENT}return half4(diffuse, baseSample.a);
${INDENT}${INDENT}${INDENT}}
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
${INDENT}${INDENT}${INDENT}#pragma vertex ShadowVertex
${INDENT}${INDENT}${INDENT}#pragma fragment ShadowFragment
${INDENT}${INDENT}${INDENT}#pragma multi_compile_instancing
${INDENT}${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

${INDENT}${INDENT}${INDENT}TEXTURE2D(_BaseMap);
${INDENT}${INDENT}${INDENT}SAMPLER(sampler_BaseMap);

${INDENT}${INDENT}${INDENT}CBUFFER_START(UnityPerMaterial)
${INDENT}${INDENT}${INDENT}${INDENT}float4 _BaseMap_ST;
${INDENT}${INDENT}${INDENT}${INDENT}half4 _BaseColor;
${INDENT}${INDENT}${INDENT}${INDENT}half _Cutoff;
${INDENT}${INDENT}${INDENT}CBUFFER_END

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
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_VERTEX_INPUT_INSTANCE_ID
${INDENT}${INDENT}${INDENT}};

${INDENT}${INDENT}${INDENT}Varyings ShadowVertex(Attributes input)
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}Varyings output;
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_SETUP_INSTANCE_ID(input);
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_TRANSFER_INSTANCE_ID(input, output);
${INDENT}${INDENT}${INDENT}${INDENT}output.positionCS = TransformObjectToHClip(input.positionOS.xyz);
${INDENT}${INDENT}${INDENT}${INDENT}output.uv = TRANSFORM_TEX(input.uv, _BaseMap);
${INDENT}${INDENT}${INDENT}${INDENT}return output;
${INDENT}${INDENT}${INDENT}}

${INDENT}${INDENT}${INDENT}half4 ShadowFragment(Varyings input) : SV_Target
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_SETUP_INSTANCE_ID(input);
${INDENT}${INDENT}${INDENT}${INDENT}half alpha = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, input.uv).a * _BaseColor.a;
${INDENT}${INDENT}${INDENT}${INDENT}clip(alpha - _Cutoff);
${INDENT}${INDENT}${INDENT}${INDENT}return 0;
${INDENT}${INDENT}${INDENT}}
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
${INDENT}${INDENT}${INDENT}#pragma multi_compile_instancing
${INDENT}${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

${INDENT}${INDENT}${INDENT}TEXTURE2D(_BaseMap);
${INDENT}${INDENT}${INDENT}SAMPLER(sampler_BaseMap);

${INDENT}${INDENT}${INDENT}CBUFFER_START(UnityPerMaterial)
${INDENT}${INDENT}${INDENT}${INDENT}float4 _BaseMap_ST;
${INDENT}${INDENT}${INDENT}${INDENT}half4 _BaseColor;
${INDENT}${INDENT}${INDENT}${INDENT}half _Cutoff;
${INDENT}${INDENT}${INDENT}CBUFFER_END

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
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_VERTEX_INPUT_INSTANCE_ID
${INDENT}${INDENT}${INDENT}};

${INDENT}${INDENT}${INDENT}Varyings DepthOnlyVertex(Attributes input)
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}Varyings output;
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_SETUP_INSTANCE_ID(input);
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_TRANSFER_INSTANCE_ID(input, output);
${INDENT}${INDENT}${INDENT}${INDENT}output.positionCS = TransformObjectToHClip(input.positionOS.xyz);
${INDENT}${INDENT}${INDENT}${INDENT}output.uv = TRANSFORM_TEX(input.uv, _BaseMap);
${INDENT}${INDENT}${INDENT}${INDENT}return output;
${INDENT}${INDENT}${INDENT}}

${INDENT}${INDENT}${INDENT}half4 DepthOnlyFragment(Varyings input) : SV_Target
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_SETUP_INSTANCE_ID(input);
${INDENT}${INDENT}${INDENT}${INDENT}half alpha = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, input.uv).a * _BaseColor.a;
${INDENT}${INDENT}${INDENT}${INDENT}clip(alpha - _Cutoff);
${INDENT}${INDENT}${INDENT}${INDENT}return 0;
${INDENT}${INDENT}${INDENT}}
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}

${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Name "DepthNormals"
${INDENT}${INDENT}${INDENT}Tags { "LightMode" = "DepthNormals" }
${INDENT}${INDENT}${INDENT}Cull Back
${INDENT}${INDENT}${INDENT}ZWrite On

${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#pragma target 3.0
${INDENT}${INDENT}${INDENT}#pragma vertex DepthNormalsVertex
${INDENT}${INDENT}${INDENT}#pragma fragment DepthNormalsFragment
${INDENT}${INDENT}${INDENT}#pragma multi_compile_instancing
${INDENT}${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

${INDENT}${INDENT}${INDENT}TEXTURE2D(_BaseMap);
${INDENT}${INDENT}${INDENT}SAMPLER(sampler_BaseMap);

${INDENT}${INDENT}${INDENT}CBUFFER_START(UnityPerMaterial)
${INDENT}${INDENT}${INDENT}${INDENT}float4 _BaseMap_ST;
${INDENT}${INDENT}${INDENT}${INDENT}half4 _BaseColor;
${INDENT}${INDENT}${INDENT}${INDENT}half _Cutoff;
${INDENT}${INDENT}${INDENT}CBUFFER_END

${INDENT}${INDENT}${INDENT}struct Attributes
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}float4 positionOS : POSITION;
${INDENT}${INDENT}${INDENT}${INDENT}float3 normalOS : NORMAL;
${INDENT}${INDENT}${INDENT}${INDENT}float2 uv : TEXCOORD0;
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_VERTEX_INPUT_INSTANCE_ID
${INDENT}${INDENT}${INDENT}};

${INDENT}${INDENT}${INDENT}struct Varyings
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}float4 positionCS : SV_POSITION;
${INDENT}${INDENT}${INDENT}${INDENT}float3 normalWS : TEXCOORD0;
${INDENT}${INDENT}${INDENT}${INDENT}float2 uv : TEXCOORD1;
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_VERTEX_INPUT_INSTANCE_ID
${INDENT}${INDENT}${INDENT}};

${INDENT}${INDENT}${INDENT}Varyings DepthNormalsVertex(Attributes input)
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}Varyings output;
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_SETUP_INSTANCE_ID(input);
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_TRANSFER_INSTANCE_ID(input, output);
${INDENT}${INDENT}${INDENT}${INDENT}output.positionCS = TransformObjectToHClip(input.positionOS.xyz);
${INDENT}${INDENT}${INDENT}${INDENT}output.normalWS = TransformObjectToWorldNormal(input.normalOS);
${INDENT}${INDENT}${INDENT}${INDENT}output.uv = TRANSFORM_TEX(input.uv, _BaseMap);
${INDENT}${INDENT}${INDENT}${INDENT}return output;
${INDENT}${INDENT}${INDENT}}

${INDENT}${INDENT}${INDENT}half4 DepthNormalsFragment(Varyings input) : SV_Target
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_SETUP_INSTANCE_ID(input);
${INDENT}${INDENT}${INDENT}${INDENT}half alpha = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, input.uv).a * _BaseColor.a;
${INDENT}${INDENT}${INDENT}${INDENT}clip(alpha - _Cutoff);
${INDENT}${INDENT}${INDENT}${INDENT}half3 normalWS = normalize(input.normalWS);
${INDENT}${INDENT}${INDENT}${INDENT}return half4(normalWS * 0.5h + 0.5h, 0.0h);
${INDENT}${INDENT}${INDENT}}
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}

${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Name "Meta"
${INDENT}${INDENT}${INDENT}Tags { "LightMode" = "Meta" }
${INDENT}${INDENT}${INDENT}Cull Off

${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#pragma target 3.0
${INDENT}${INDENT}${INDENT}#pragma vertex MetaVertex
${INDENT}${INDENT}${INDENT}#pragma fragment MetaFragment
${INDENT}${INDENT}${INDENT}#pragma multi_compile_instancing
${INDENT}${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

${INDENT}${INDENT}${INDENT}TEXTURE2D(_BaseMap);
${INDENT}${INDENT}${INDENT}SAMPLER(sampler_BaseMap);

${INDENT}${INDENT}${INDENT}CBUFFER_START(UnityPerMaterial)
${INDENT}${INDENT}${INDENT}${INDENT}float4 _BaseMap_ST;
${INDENT}${INDENT}${INDENT}${INDENT}half4 _BaseColor;
${INDENT}${INDENT}${INDENT}${INDENT}half _Cutoff;
${INDENT}${INDENT}${INDENT}CBUFFER_END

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
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_VERTEX_INPUT_INSTANCE_ID
${INDENT}${INDENT}${INDENT}};

${INDENT}${INDENT}${INDENT}Varyings MetaVertex(Attributes input)
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}Varyings output;
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_SETUP_INSTANCE_ID(input);
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_TRANSFER_INSTANCE_ID(input, output);
${INDENT}${INDENT}${INDENT}${INDENT}output.positionCS = TransformObjectToHClip(input.positionOS.xyz);
${INDENT}${INDENT}${INDENT}${INDENT}output.uv = TRANSFORM_TEX(input.uv, _BaseMap);
${INDENT}${INDENT}${INDENT}${INDENT}return output;
${INDENT}${INDENT}${INDENT}}

${INDENT}${INDENT}${INDENT}half4 MetaFragment(Varyings input) : SV_Target
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}UNITY_SETUP_INSTANCE_ID(input);
${INDENT}${INDENT}${INDENT}${INDENT}half4 baseSample = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, input.uv) * _BaseColor;
${INDENT}${INDENT}${INDENT}${INDENT}clip(baseSample.a - _Cutoff);
${INDENT}${INDENT}${INDENT}${INDENT}return half4(baseSample.rgb, 1.0h);
${INDENT}${INDENT}${INDENT}}
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}
${INDENT}${INDENT}// Optional Unity 6 URP passes per project feature:
${INDENT}${INDENT}// UniversalGBuffer (Deferred), MotionVectors/XRMotionVectors (TAA/XR), Universal2D (2D Renderer)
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
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

struct ${stem}Input
{
${INDENT}float3 positionOS;
${INDENT}float3 normalOS;
};

half3 ${stem}LitColor(half3 albedo, half3 normalWS)
{
${INDENT}half ndl = saturate(dot(normalWS, normalize(half3(0.3, 0.8, 0.4))));
${INDENT}return albedo * (0.2h + ndl);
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
