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

function toIncludeGuard(fileName: string): string {
  const stem = sanitizeSymbolName(trimExtension(fileName));
  return `SVV2_${stem.toUpperCase()}_HLSLI`;
}

function toShaderPathName(fileName: string, prefix: string): string {
  const stem = sanitizeSymbolName(trimExtension(fileName));
  return `${prefix}/${stem}`;
}

function buildShaderTemplate(fileName: string): string {
  const shaderName = toShaderPathName(fileName, "Custom");
  return `Shader "${shaderName}"
{
${INDENT}Properties
${INDENT}{
${INDENT}${INDENT}_BaseColor("Base Color", Color) = (1, 1, 1, 1)
${INDENT}}

${INDENT}SubShader
${INDENT}{
${INDENT}${INDENT}Tags { "RenderType" = "Opaque" "RenderPipeline" = "UniversalPipeline" "Queue" = "Geometry" }
${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}Name "Forward"
${INDENT}${INDENT}${INDENT}Tags { "LightMode" = "UniversalForward" }

${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#pragma vertex Vert
${INDENT}${INDENT}${INDENT}#pragma fragment Frag
${INDENT}${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

${INDENT}${INDENT}${INDENT}CBUFFER_START(UnityPerMaterial)
${INDENT}${INDENT}${INDENT}${INDENT}float4 _BaseColor;
${INDENT}${INDENT}${INDENT}CBUFFER_END

${INDENT}${INDENT}${INDENT}struct Attributes
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}float4 positionOS : POSITION;
${INDENT}${INDENT}${INDENT}};

${INDENT}${INDENT}${INDENT}struct Varyings
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}float4 positionCS : SV_POSITION;
${INDENT}${INDENT}${INDENT}};

${INDENT}${INDENT}${INDENT}Varyings Vert(Attributes input)
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}Varyings output;
${INDENT}${INDENT}${INDENT}${INDENT}VertexPositionInputs pos = GetVertexPositionInputs(input.positionOS.xyz);
${INDENT}${INDENT}${INDENT}${INDENT}output.positionCS = pos.positionCS;
${INDENT}${INDENT}${INDENT}${INDENT}return output;
${INDENT}${INDENT}${INDENT}}

${INDENT}${INDENT}${INDENT}half4 Frag(Varyings input) : SV_Target
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}return _BaseColor;
${INDENT}${INDENT}${INDENT}}
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}
${INDENT}}
}
`;
}

function buildUrtShaderTemplate(fileName: string): string {
  const shaderName = toShaderPathName(fileName, "Custom/URT");
  return `Shader "${shaderName}"
{
${INDENT}SubShader
${INDENT}{
${INDENT}${INDENT}Tags { "RenderPipeline" = "UniversalPipeline" }
${INDENT}${INDENT}Pass
${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}HLSLPROGRAM
${INDENT}${INDENT}${INDENT}#pragma vertex Vert
${INDENT}${INDENT}${INDENT}#pragma fragment Frag
${INDENT}${INDENT}${INDENT}#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

${INDENT}${INDENT}${INDENT}struct Attributes
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}float4 positionOS : POSITION;
${INDENT}${INDENT}${INDENT}};

${INDENT}${INDENT}${INDENT}struct Varyings
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}float4 positionCS : SV_POSITION;
${INDENT}${INDENT}${INDENT}};

${INDENT}${INDENT}${INDENT}Varyings Vert(Attributes input)
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}Varyings output;
${INDENT}${INDENT}${INDENT}${INDENT}VertexPositionInputs pos = GetVertexPositionInputs(input.positionOS.xyz);
${INDENT}${INDENT}${INDENT}${INDENT}output.positionCS = pos.positionCS;
${INDENT}${INDENT}${INDENT}${INDENT}return output;
${INDENT}${INDENT}${INDENT}}

${INDENT}${INDENT}${INDENT}half4 Frag(Varyings input) : SV_Target
${INDENT}${INDENT}${INDENT}{
${INDENT}${INDENT}${INDENT}${INDENT}return half4(1, 1, 1, 1);
${INDENT}${INDENT}${INDENT}}
${INDENT}${INDENT}${INDENT}ENDHLSL
${INDENT}${INDENT}}
${INDENT}}
}
`;
}

function buildHlslTemplate(fileName: string): string {
  const stem = sanitizeSymbolName(trimExtension(fileName));
  return `// ${fileName}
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
  const guard = `${toIncludeGuard(fileName)}_CGINC`;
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
