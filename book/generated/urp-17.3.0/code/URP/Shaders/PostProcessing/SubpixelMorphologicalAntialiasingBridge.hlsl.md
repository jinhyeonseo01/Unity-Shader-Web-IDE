---
title: "(Generated Code) <URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasingBridge.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasingBridge.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 138
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_POSTPROCESSING_SMAA_BRIDGE` | 2 | [go](#mc-universal-postprocessing-smaa-bridge-l2) |
| Macro | `SMAA_HLSL_4_1` | 8 | [go](#mc-smaa-hlsl-4-1-l8) |
| Macro | `SMAA_PRESET_LOW` | 11 | [go](#mc-smaa-preset-low-l11) |
| Macro | `SMAA_PRESET_MEDIUM` | 13 | [go](#mc-smaa-preset-medium-l13) |
| Macro | `SMAA_PRESET_HIGH` | 15 | [go](#mc-smaa-preset-high-l15) |
| Macro | `SMAA_RT_METRICS` | 24 | [go](#mc-smaa-rt-metrics-l24) |
| Macro | `SMAA_AREATEX_SELECT` | 25 | [go](#mc-smaa-areatex-select-l25) |
| Macro | `SMAA_SEARCHTEX_SELECT` | 26 | [go](#mc-smaa-searchtex-select-l26) |
| Macro | `LinearSampler` | 27 | [go](#mc-linearsampler-l27) |
| Macro | `PointSampler` | 28 | [go](#mc-pointsampler-l28) |
| Macro | `GAMMA_FOR_EDGE_DETECTION` | 31 | [go](#mc-gamma-for-edge-detection-l31) |
| Macro | `GAMMA_FOR_EDGE_DETECTION` | 33 | [go](#mc-gamma-for-edge-detection-l33) |
| Struct | `VaryingsEdge` | 41 | [go](#st-varyingsedge-l41) |
| Function | `VertEdge` | 49 | [go](#fn-vertedge-l49) |
| Function | `FragEdge` | 65 | [go](#fn-fragedge-l65) |
| Struct | `VaryingsBlend` | 74 | [go](#st-varyingsblend-l74) |
| Function | `VertBlend` | 83 | [go](#fn-vertblend-l83) |
| Function | `FragBlend` | 99 | [go](#fn-fragblend-l99) |
| Struct | `VaryingsNeighbor` | 108 | [go](#st-varyingsneighbor-l108) |
| Function | `VertNeighbor` | 116 | [go](#fn-vertneighbor-l116) |
| Function | `FragNeighbor` | 132 | [go](#fn-fragneighbor-l132) |

## Definitions

<a id="mc-universal-postprocessing-smaa-bridge-l2"></a>
### Macro: `UNIVERSAL_POSTPROCESSING_SMAA_BRIDGE`

- line: 2
- snippet: `#define UNIVERSAL_POSTPROCESSING_SMAA_BRIDGE`

<a id="mc-smaa-hlsl-4-1-l8"></a>
### Macro: `SMAA_HLSL_4_1`

- line: 8
- snippet: `#define SMAA_HLSL_4_1`

<a id="mc-smaa-preset-low-l11"></a>
### Macro: `SMAA_PRESET_LOW`

- line: 11
- snippet: `#define SMAA_PRESET_LOW`

<a id="mc-smaa-preset-medium-l13"></a>
### Macro: `SMAA_PRESET_MEDIUM`

- line: 13
- snippet: `#define SMAA_PRESET_MEDIUM`

<a id="mc-smaa-preset-high-l15"></a>
### Macro: `SMAA_PRESET_HIGH`

- line: 15
- snippet: `#define SMAA_PRESET_HIGH`

<a id="mc-smaa-rt-metrics-l24"></a>
### Macro: `SMAA_RT_METRICS`

- line: 24
- snippet: `#define SMAA_RT_METRICS _Metrics`

<a id="mc-smaa-areatex-select-l25"></a>
### Macro: `SMAA_AREATEX_SELECT`

- line: 25
- snippet: `#define SMAA_AREATEX_SELECT(s) s.rg`

<a id="mc-smaa-searchtex-select-l26"></a>
### Macro: `SMAA_SEARCHTEX_SELECT`

- line: 26
- snippet: `#define SMAA_SEARCHTEX_SELECT(s) s.a`

<a id="mc-linearsampler-l27"></a>
### Macro: `LinearSampler`

- line: 27
- snippet: `#define LinearSampler sampler_LinearClamp`

<a id="mc-pointsampler-l28"></a>
### Macro: `PointSampler`

- line: 28
- snippet: `#define PointSampler sampler_PointClamp`

<a id="mc-gamma-for-edge-detection-l31"></a>
### Macro: `GAMMA_FOR_EDGE_DETECTION`

- line: 31
- snippet: `#define GAMMA_FOR_EDGE_DETECTION (1)`

<a id="mc-gamma-for-edge-detection-l33"></a>
### Macro: `GAMMA_FOR_EDGE_DETECTION`

- line: 33
- snippet: `#define GAMMA_FOR_EDGE_DETECTION (1/2.2)`

<a id="st-varyingsedge-l41"></a>
### Struct: `VaryingsEdge`

- line: 41
- snippet: `struct VaryingsEdge`

<a id="fn-vertedge-l49"></a>
### Function: `VertEdge`

- line: 49
- snippet: `VaryingsEdge VertEdge(Attributes input)`

<a id="fn-fragedge-l65"></a>
### Function: `FragEdge`

- line: 65
- snippet: `float4 FragEdge(VaryingsEdge input) : SV_Target`

<a id="st-varyingsblend-l74"></a>
### Struct: `VaryingsBlend`

- line: 74
- snippet: `struct VaryingsBlend`

<a id="fn-vertblend-l83"></a>
### Function: `VertBlend`

- line: 83
- snippet: `VaryingsBlend VertBlend(Attributes input)`

<a id="fn-fragblend-l99"></a>
### Function: `FragBlend`

- line: 99
- snippet: `float4 FragBlend(VaryingsBlend input) : SV_Target`

<a id="st-varyingsneighbor-l108"></a>
### Struct: `VaryingsNeighbor`

- line: 108
- snippet: `struct VaryingsNeighbor`

<a id="fn-vertneighbor-l116"></a>
### Function: `VertNeighbor`

- line: 116
- snippet: `VaryingsNeighbor VertNeighbor(Attributes input)`

<a id="fn-fragneighbor-l132"></a>
### Function: `FragNeighbor`

- line: 132
- snippet: `float4 FragNeighbor(VaryingsNeighbor input) : SV_Target`

## Code

```hlsl
#ifndef UNIVERSAL_POSTPROCESSING_SMAA_BRIDGE
#define UNIVERSAL_POSTPROCESSING_SMAA_BRIDGE

#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/Common.hlsl"

#define SMAA_HLSL_4_1

#if _SMAA_PRESET_LOW
    #define SMAA_PRESET_LOW
#elif _SMAA_PRESET_MEDIUM
    #define SMAA_PRESET_MEDIUM
#else
    #define SMAA_PRESET_HIGH
#endif

TEXTURE2D_X(_BlendTexture);
TEXTURE2D(_AreaTexture);
TEXTURE2D(_SearchTexture);

float4 _Metrics;

#define SMAA_RT_METRICS _Metrics
#define SMAA_AREATEX_SELECT(s) s.rg
#define SMAA_SEARCHTEX_SELECT(s) s.a
#define LinearSampler sampler_LinearClamp
#define PointSampler sampler_PointClamp

#if UNITY_COLORSPACE_GAMMA
    #define GAMMA_FOR_EDGE_DETECTION (1)
#else
    #define GAMMA_FOR_EDGE_DETECTION (1/2.2)
#endif

#include "Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl"

// ----------------------------------------------------------------------------------------
// Edge Detection

struct VaryingsEdge
{
    float4 positionCS    : SV_POSITION;
    float2 texcoord      : TEXCOORD0;
    float4 offsets[3]    : TEXCOORD1;
    UNITY_VERTEX_OUTPUT_STEREO
};

VaryingsEdge VertEdge(Attributes input)
{
    VaryingsEdge output;
    UNITY_SETUP_INSTANCE_ID(input);
    UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output);

    float4 pos = GetFullScreenTriangleVertexPosition(input.vertexID);
    float2 uv  = GetFullScreenTriangleTexCoord(input.vertexID);

    output.positionCS = pos;
    output.texcoord   = DYNAMIC_SCALING_APPLY_SCALEBIAS(uv);

    SMAAEdgeDetectionVS(output.texcoord, output.offsets);
    return output;
}

float4 FragEdge(VaryingsEdge input) : SV_Target
{
    UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);
    return float4(SMAAColorEdgeDetectionPS(input.texcoord, input.offsets, _BlitTexture), 0.0, 0.0);
}

// ----------------------------------------------------------------------------------------
// Blend Weights Calculation

struct VaryingsBlend
{
    float4 positionCS    : SV_POSITION;
    float2 texcoord      : TEXCOORD0;
    float2 pixcoord      : TEXCOORD1;
    float4 offsets[3]    : TEXCOORD2;
    UNITY_VERTEX_OUTPUT_STEREO
};

VaryingsBlend VertBlend(Attributes input)
{
    VaryingsBlend output;
    UNITY_SETUP_INSTANCE_ID(input);
    UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output);

    float4 pos = GetFullScreenTriangleVertexPosition(input.vertexID);
    float2 uv  = GetFullScreenTriangleTexCoord(input.vertexID);

    output.positionCS = pos;
    output.texcoord   = DYNAMIC_SCALING_APPLY_SCALEBIAS(uv);

    SMAABlendingWeightCalculationVS(output.texcoord, output.pixcoord, output.offsets);
    return output;
}

float4 FragBlend(VaryingsBlend input) : SV_Target
{
    UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);
    return SMAABlendingWeightCalculationPS(input.texcoord, input.pixcoord, input.offsets, _BlitTexture, _AreaTexture, _SearchTexture, 0);
}

// ----------------------------------------------------------------------------------------
// Neighborhood Blending

struct VaryingsNeighbor
{
    float4 positionCS    : SV_POSITION;
    float2 texcoord      : TEXCOORD0;
    float4 offset        : TEXCOORD1;
    UNITY_VERTEX_OUTPUT_STEREO
};

VaryingsNeighbor VertNeighbor(Attributes input)
{
    VaryingsNeighbor output;
    UNITY_SETUP_INSTANCE_ID(input);
    UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output);

    float4 pos = GetFullScreenTriangleVertexPosition(input.vertexID);
    float2 uv  = GetFullScreenTriangleTexCoord(input.vertexID);

    output.positionCS = pos;
    output.texcoord   = DYNAMIC_SCALING_APPLY_SCALEBIAS(uv);

    SMAANeighborhoodBlendingVS(output.texcoord, output.offset);
    return output;
}

float4 FragNeighbor(VaryingsNeighbor input) : SV_Target
{
    UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);
    return SMAANeighborhoodBlendingPS(input.texcoord, input.offset, _BlitTexture, _BlendTexture);
}

#endif // UNIVERSAL_POSTPROCESSING_SMAA_BRIDGE
```
