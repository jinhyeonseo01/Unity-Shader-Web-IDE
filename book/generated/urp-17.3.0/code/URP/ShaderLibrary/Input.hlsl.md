---
title: "(Generated Code) <URP>/ShaderLibrary/Input.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/Input.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 239
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_INPUT_INCLUDED` | 2 | [go](#mc-universal-input-included-l2) |
| Macro | `MAX_VISIBLE_LIGHTS_UBO` | 8 | [go](#mc-max-visible-lights-ubo-l8) |
| Macro | `MAX_VISIBLE_LIGHTS_SSBO` | 9 | [go](#mc-max-visible-lights-ssbo-l9) |
| Macro | `USE_STRUCTURED_BUFFER_FOR_LIGHT_DATA` | 12 | [go](#mc-use-structured-buffer-for-light-data-l12) |
| Macro | `MAX_VISIBLE_LIGHTS` | 19 | [go](#mc-max-visible-lights-l19) |
| Macro | `MAX_VISIBLE_LIGHTS` | 22 | [go](#mc-max-visible-lights-l22) |
| Macro | `MAX_VISIBLE_LIGHTS` | 24 | [go](#mc-max-visible-lights-l24) |
| Macro | `MAX_ZBIN_VEC4S` | 28 | [go](#mc-max-zbin-vec4s-l28) |
| Macro | `MAX_LIGHTS_PER_TILE` | 30 | [go](#mc-max-lights-per-tile-l30) |
| Macro | `MAX_TILE_VEC4S` | 31 | [go](#mc-max-tile-vec4s-l31) |
| Macro | `MAX_REFLECTION_PROBES` | 32 | [go](#mc-max-reflection-probes-l32) |
| Macro | `MAX_LIGHTS_PER_TILE` | 34 | [go](#mc-max-lights-per-tile-l34) |
| Macro | `MAX_TILE_VEC4S` | 35 | [go](#mc-max-tile-vec4s-l35) |
| Macro | `MAX_REFLECTION_PROBES` | 36 | [go](#mc-max-reflection-probes-l36) |
| Macro | `MAX_LIGHTS_PER_TILE` | 38 | [go](#mc-max-lights-per-tile-l38) |
| Macro | `MAX_TILE_VEC4S` | 39 | [go](#mc-max-tile-vec4s-l39) |
| Macro | `MAX_REFLECTION_PROBES` | 40 | [go](#mc-max-reflection-probes-l40) |
| Struct | `InputData` | 43 | [go](#st-inputdata-l43) |
| Macro | `_InvCameraViewProj` | 107 | [go](#mc-invcameraviewproj-l107) |
| Macro | `URP_FP_ZBIN_SCALE` | 143 | [go](#mc-urp-fp-zbin-scale-l143) |
| Macro | `URP_FP_ZBIN_OFFSET` | 144 | [go](#mc-urp-fp-zbin-offset-l144) |
| Macro | `URP_FP_PROBES_BEGIN` | 145 | [go](#mc-urp-fp-probes-begin-l145) |
| Macro | `URP_FP_DIRECTIONAL_LIGHTS_COUNT` | 148 | [go](#mc-urp-fp-directional-lights-count-l148) |
| Macro | `URP_FP_TILE_SCALE` | 151 | [go](#mc-urp-fp-tile-scale-l151) |
| Macro | `URP_FP_TILE_COUNT_X` | 152 | [go](#mc-urp-fp-tile-count-x-l152) |
| Macro | `URP_FP_WORDS_PER_TILE` | 153 | [go](#mc-urp-fp-words-per-tile-l153) |
| Macro | `URP_FP_ZBIN_COUNT` | 155 | [go](#mc-urp-fp-zbin-count-l155) |
| Macro | `URP_FP_TILE_COUNT` | 156 | [go](#mc-urp-fp-tile-count-l156) |
| Macro | `samplerurp_ReflProbes_Atlas` | 193 | [go](#mc-samplerurp-reflprobes-atlas-l193) |
| Macro | `UNITY_MATRIX_M` | 209 | [go](#mc-unity-matrix-m-l209) |
| Macro | `UNITY_MATRIX_I_M` | 210 | [go](#mc-unity-matrix-i-m-l210) |
| Macro | `UNITY_MATRIX_V` | 211 | [go](#mc-unity-matrix-v-l211) |
| Macro | `UNITY_MATRIX_I_V` | 212 | [go](#mc-unity-matrix-i-v-l212) |
| Macro | `UNITY_MATRIX_P` | 213 | [go](#mc-unity-matrix-p-l213) |
| Macro | `UNITY_MATRIX_I_P` | 214 | [go](#mc-unity-matrix-i-p-l214) |
| Macro | `UNITY_MATRIX_VP` | 215 | [go](#mc-unity-matrix-vp-l215) |
| Macro | `UNITY_MATRIX_I_VP` | 216 | [go](#mc-unity-matrix-i-vp-l216) |
| Macro | `UNITY_MATRIX_MV` | 217 | [go](#mc-unity-matrix-mv-l217) |
| Macro | `UNITY_MATRIX_T_MV` | 218 | [go](#mc-unity-matrix-t-mv-l218) |
| Macro | `UNITY_MATRIX_IT_MV` | 219 | [go](#mc-unity-matrix-it-mv-l219) |
| Macro | `UNITY_MATRIX_MVP` | 220 | [go](#mc-unity-matrix-mvp-l220) |
| Macro | `UNITY_PREV_MATRIX_M` | 221 | [go](#mc-unity-prev-matrix-m-l221) |
| Macro | `UNITY_PREV_MATRIX_I_M` | 222 | [go](#mc-unity-prev-matrix-i-m-l222) |

## Definitions

<a id="mc-universal-input-included-l2"></a>
### Macro: `UNIVERSAL_INPUT_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_INPUT_INCLUDED`

<a id="mc-max-visible-lights-ubo-l8"></a>
### Macro: `MAX_VISIBLE_LIGHTS_UBO`

- line: 8
- snippet: `#define MAX_VISIBLE_LIGHTS_UBO  32`

<a id="mc-max-visible-lights-ssbo-l9"></a>
### Macro: `MAX_VISIBLE_LIGHTS_SSBO`

- line: 9
- snippet: `#define MAX_VISIBLE_LIGHTS_SSBO 256`

<a id="mc-use-structured-buffer-for-light-data-l12"></a>
### Macro: `USE_STRUCTURED_BUFFER_FOR_LIGHT_DATA`

- line: 12
- snippet: `#define USE_STRUCTURED_BUFFER_FOR_LIGHT_DATA 0`

<a id="mc-max-visible-lights-l19"></a>
### Macro: `MAX_VISIBLE_LIGHTS`

- line: 19
- snippet: `#define MAX_VISIBLE_LIGHTS MAX_VISIBLE_LIGHT_COUNT_LOW_END_MOBILE`

<a id="mc-max-visible-lights-l22"></a>
### Macro: `MAX_VISIBLE_LIGHTS`

- line: 22
- snippet: `#define MAX_VISIBLE_LIGHTS MAX_VISIBLE_LIGHT_COUNT_MOBILE`

<a id="mc-max-visible-lights-l24"></a>
### Macro: `MAX_VISIBLE_LIGHTS`

- line: 24
- snippet: `#define MAX_VISIBLE_LIGHTS MAX_VISIBLE_LIGHT_COUNT_DESKTOP`

<a id="mc-max-zbin-vec4s-l28"></a>
### Macro: `MAX_ZBIN_VEC4S`

- line: 28
- snippet: `#define MAX_ZBIN_VEC4S 1024`

<a id="mc-max-lights-per-tile-l30"></a>
### Macro: `MAX_LIGHTS_PER_TILE`

- line: 30
- snippet: `#define MAX_LIGHTS_PER_TILE 32`

<a id="mc-max-tile-vec4s-l31"></a>
### Macro: `MAX_TILE_VEC4S`

- line: 31
- snippet: `#define MAX_TILE_VEC4S 1024`

<a id="mc-max-reflection-probes-l32"></a>
### Macro: `MAX_REFLECTION_PROBES`

- line: 32
- snippet: `#define MAX_REFLECTION_PROBES 16`

<a id="mc-max-lights-per-tile-l34"></a>
### Macro: `MAX_LIGHTS_PER_TILE`

- line: 34
- snippet: `#define MAX_LIGHTS_PER_TILE 32`

<a id="mc-max-tile-vec4s-l35"></a>
### Macro: `MAX_TILE_VEC4S`

- line: 35
- snippet: `#define MAX_TILE_VEC4S 1024`

<a id="mc-max-reflection-probes-l36"></a>
### Macro: `MAX_REFLECTION_PROBES`

- line: 36
- snippet: `#define MAX_REFLECTION_PROBES 32`

<a id="mc-max-lights-per-tile-l38"></a>
### Macro: `MAX_LIGHTS_PER_TILE`

- line: 38
- snippet: `#define MAX_LIGHTS_PER_TILE MAX_VISIBLE_LIGHTS`

<a id="mc-max-tile-vec4s-l39"></a>
### Macro: `MAX_TILE_VEC4S`

- line: 39
- snippet: `#define MAX_TILE_VEC4S 4096`

<a id="mc-max-reflection-probes-l40"></a>
### Macro: `MAX_REFLECTION_PROBES`

- line: 40
- snippet: `#define MAX_REFLECTION_PROBES 64`

<a id="st-inputdata-l43"></a>
### Struct: `InputData`

- line: 43
- snippet: `struct InputData`

<a id="mc-invcameraviewproj-l107"></a>
### Macro: `_InvCameraViewProj`

- line: 107
- snippet: `#define _InvCameraViewProj unity_MatrixInvVP`

<a id="mc-urp-fp-zbin-scale-l143"></a>
### Macro: `URP_FP_ZBIN_SCALE`

- line: 143
- snippet: `#define URP_FP_ZBIN_SCALE (_FPParams0.x)`

<a id="mc-urp-fp-zbin-offset-l144"></a>
### Macro: `URP_FP_ZBIN_OFFSET`

- line: 144
- snippet: `#define URP_FP_ZBIN_OFFSET (_FPParams0.y)`

<a id="mc-urp-fp-probes-begin-l145"></a>
### Macro: `URP_FP_PROBES_BEGIN`

- line: 145
- snippet: `#define URP_FP_PROBES_BEGIN ((uint)_FPParams0.z)`

<a id="mc-urp-fp-directional-lights-count-l148"></a>
### Macro: `URP_FP_DIRECTIONAL_LIGHTS_COUNT`

- line: 148
- snippet: `#define URP_FP_DIRECTIONAL_LIGHTS_COUNT ((uint)_FPParams0.w)`

<a id="mc-urp-fp-tile-scale-l151"></a>
### Macro: `URP_FP_TILE_SCALE`

- line: 151
- snippet: `#define URP_FP_TILE_SCALE ((float2)_FPParams1.xy)`

<a id="mc-urp-fp-tile-count-x-l152"></a>
### Macro: `URP_FP_TILE_COUNT_X`

- line: 152
- snippet: `#define URP_FP_TILE_COUNT_X ((uint)_FPParams1.z)`

<a id="mc-urp-fp-words-per-tile-l153"></a>
### Macro: `URP_FP_WORDS_PER_TILE`

- line: 153
- snippet: `#define URP_FP_WORDS_PER_TILE ((uint)_FPParams1.w)`

<a id="mc-urp-fp-zbin-count-l155"></a>
### Macro: `URP_FP_ZBIN_COUNT`

- line: 155
- snippet: `#define URP_FP_ZBIN_COUNT ((uint)_FPParams2.x)`

<a id="mc-urp-fp-tile-count-l156"></a>
### Macro: `URP_FP_TILE_COUNT`

- line: 156
- snippet: `#define URP_FP_TILE_COUNT ((uint)_FPParams2.y)`

<a id="mc-samplerurp-reflprobes-atlas-l193"></a>
### Macro: `samplerurp_ReflProbes_Atlas`

- line: 193
- snippet: `#define samplerurp_ReflProbes_Atlas sampler_LinearClamp`

<a id="mc-unity-matrix-m-l209"></a>
### Macro: `UNITY_MATRIX_M`

- line: 209
- snippet: `#define UNITY_MATRIX_M     unity_ObjectToWorld`

<a id="mc-unity-matrix-i-m-l210"></a>
### Macro: `UNITY_MATRIX_I_M`

- line: 210
- snippet: `#define UNITY_MATRIX_I_M   unity_WorldToObject`

<a id="mc-unity-matrix-v-l211"></a>
### Macro: `UNITY_MATRIX_V`

- line: 211
- snippet: `#define UNITY_MATRIX_V     unity_MatrixV`

<a id="mc-unity-matrix-i-v-l212"></a>
### Macro: `UNITY_MATRIX_I_V`

- line: 212
- snippet: `#define UNITY_MATRIX_I_V   unity_MatrixInvV`

<a id="mc-unity-matrix-p-l213"></a>
### Macro: `UNITY_MATRIX_P`

- line: 213
- snippet: `#define UNITY_MATRIX_P     OptimizeProjectionMatrix(glstate_matrix_projection)`

<a id="mc-unity-matrix-i-p-l214"></a>
### Macro: `UNITY_MATRIX_I_P`

- line: 214
- snippet: `#define UNITY_MATRIX_I_P   unity_MatrixInvP`

<a id="mc-unity-matrix-vp-l215"></a>
### Macro: `UNITY_MATRIX_VP`

- line: 215
- snippet: `#define UNITY_MATRIX_VP    unity_MatrixVP`

<a id="mc-unity-matrix-i-vp-l216"></a>
### Macro: `UNITY_MATRIX_I_VP`

- line: 216
- snippet: `#define UNITY_MATRIX_I_VP  unity_MatrixInvVP`

<a id="mc-unity-matrix-mv-l217"></a>
### Macro: `UNITY_MATRIX_MV`

- line: 217
- snippet: `#define UNITY_MATRIX_MV    mul(UNITY_MATRIX_V, UNITY_MATRIX_M)`

<a id="mc-unity-matrix-t-mv-l218"></a>
### Macro: `UNITY_MATRIX_T_MV`

- line: 218
- snippet: `#define UNITY_MATRIX_T_MV  transpose(UNITY_MATRIX_MV)`

<a id="mc-unity-matrix-it-mv-l219"></a>
### Macro: `UNITY_MATRIX_IT_MV`

- line: 219
- snippet: `#define UNITY_MATRIX_IT_MV transpose(mul(UNITY_MATRIX_I_M, UNITY_MATRIX_I_V))`

<a id="mc-unity-matrix-mvp-l220"></a>
### Macro: `UNITY_MATRIX_MVP`

- line: 220
- snippet: `#define UNITY_MATRIX_MVP   mul(UNITY_MATRIX_VP, UNITY_MATRIX_M)`

<a id="mc-unity-prev-matrix-m-l221"></a>
### Macro: `UNITY_PREV_MATRIX_M`

- line: 221
- snippet: `#define UNITY_PREV_MATRIX_M   unity_MatrixPreviousM`

<a id="mc-unity-prev-matrix-i-m-l222"></a>
### Macro: `UNITY_PREV_MATRIX_I_M`

- line: 222
- snippet: `#define UNITY_PREV_MATRIX_I_M unity_MatrixPreviousMI`

## Code

```hlsl
#ifndef UNIVERSAL_INPUT_INCLUDED
#define UNIVERSAL_INPUT_INCLUDED
// URP package specific shader input variables and defines.
// Unity Engine specific built-in shader input variables are defined in .universal/ShaderLibrary/UnityInput.hlsl

#include "Packages/com.unity.render-pipelines.universal-config/Runtime/ShaderConfig.cs.hlsl"

#define MAX_VISIBLE_LIGHTS_UBO  32
#define MAX_VISIBLE_LIGHTS_SSBO 256

// Keep in sync with RenderingUtils.useStructuredBuffer
#define USE_STRUCTURED_BUFFER_FOR_LIGHT_DATA 0

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/ShaderTypes.cs.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Deprecated.hlsl"

// Must match: UniversalRenderPipeline.maxVisibleAdditionalLights
#if defined(SHADER_API_MOBILE) && defined(SHADER_API_GLES30)
    #define MAX_VISIBLE_LIGHTS MAX_VISIBLE_LIGHT_COUNT_LOW_END_MOBILE
// WebGPU's minimal limits are based on mobile rather than desktop, so it will need to assume mobile.
#elif defined(SHADER_API_MOBILE) || (defined(SHADER_API_GLCORE) && !defined(SHADER_API_SWITCH) && !defined(SHADER_API_SWITCH2)) || defined(SHADER_API_GLES3) || defined(SHADER_API_WEBGPU) // Workaround because SHADER_API_GLCORE is also defined when SHADER_API_SWITCH is
    #define MAX_VISIBLE_LIGHTS MAX_VISIBLE_LIGHT_COUNT_MOBILE
#else
    #define MAX_VISIBLE_LIGHTS MAX_VISIBLE_LIGHT_COUNT_DESKTOP
#endif

// Match with values in UniversalRenderPipeline.cs
#define MAX_ZBIN_VEC4S 1024
#if MAX_VISIBLE_LIGHTS <= 16
    #define MAX_LIGHTS_PER_TILE 32
    #define MAX_TILE_VEC4S 1024
    #define MAX_REFLECTION_PROBES 16
#elif MAX_VISIBLE_LIGHTS <= 32
    #define MAX_LIGHTS_PER_TILE 32
    #define MAX_TILE_VEC4S 1024
    #define MAX_REFLECTION_PROBES 32
#else
    #define MAX_LIGHTS_PER_TILE MAX_VISIBLE_LIGHTS
    #define MAX_TILE_VEC4S 4096
    #define MAX_REFLECTION_PROBES 64
#endif

struct InputData
{
    float3  positionWS;
    float4  positionCS;
    float3  normalWS;
    half3   viewDirectionWS;
    float4  shadowCoord;
    half    fogCoord;
    half3   vertexLighting;
    half3   bakedGI;
    float2  normalizedScreenSpaceUV;
    half4   shadowMask;
    half3x3 tangentToWorld;

#if defined(DEBUG_DISPLAY)
    half2   dynamicLightmapUV;
    half2   staticLightmapUV;
    float3  vertexSH;

    half3 brdfDiffuse;
    half3 brdfSpecular;

    // Mipmap Streaming Debug
    float2 uv;
    uint mipCount;

    // texelSize :
    // x = 1 / width
    // y = 1 / height
    // z = width
    // w = height
    float4 texelSize;

    // mipInfo :
    // x = quality settings minStreamingMipLevel
    // y = original mip count for texture
    // z = desired on screen mip level
    // w = loaded mip level
    float4 mipInfo;

    // streamInfo :
    // x = streaming priority
    // y = time stamp of the latest texture upload
    // z = streaming status
    // w = 0
    float4 streamInfo;

    float3 originalColor;

    float4 probeOcclusion;
#endif
};

///////////////////////////////////////////////////////////////////////////////
//                      Constant Buffers                                     //
///////////////////////////////////////////////////////////////////////////////

half4 _GlossyEnvironmentColor;
half4 _SubtractiveShadowColor;

half4 _GlossyEnvironmentCubeMap_HDR;
TEXTURECUBE(_GlossyEnvironmentCubeMap);
SAMPLER(sampler_GlossyEnvironmentCubeMap);

#define _InvCameraViewProj unity_MatrixInvVP
float4 _ScaledScreenParams;

// x = Mip Bias
// y = 2.0 ^ [Mip Bias]
float2 _GlobalMipBias;

// 1.0 if it's possible for AlphaToMask to be enabled for this draw and 0.0 otherwise
float _AlphaToMaskAvailable;

float4 _MainLightPosition;
// In Forward+, .a stores whether the main light is using subtractive mixed mode.
half4 _MainLightColor;
half4 _MainLightOcclusionProbes;
uint _MainLightLayerMask;

// x: SSAO Enabled/Disabled (Needed for situations when OFF keyword is stripped out but feature disabled in runtime)
// yz are currently unused
// w: directLightStrength
half4 _AmbientOcclusionParam;

half4 _AdditionalLightsCount;

uint _RenderingLayerMaxInt;

// Screen coord override.
float4 _ScreenCoordScaleBias;
float4 _ScreenSizeOverride;

uint _EnableProbeVolumes;

#if USE_CLUSTER_LIGHT_LOOP
float4 _FPParams0;
float4 _FPParams1;
float4 _FPParams2;

#define URP_FP_ZBIN_SCALE (_FPParams0.x)
#define URP_FP_ZBIN_OFFSET (_FPParams0.y)
#define URP_FP_PROBES_BEGIN ((uint)_FPParams0.z)
// Directional lights would be in all clusters, so they don't go into the cluster structure.
// Instead, they are stored first in the light buffer.
#define URP_FP_DIRECTIONAL_LIGHTS_COUNT ((uint)_FPParams0.w)

// Scale from screen-space UV [0, 1] to tile coordinates [0, tile resolution].
#define URP_FP_TILE_SCALE ((float2)_FPParams1.xy)
#define URP_FP_TILE_COUNT_X ((uint)_FPParams1.z)
#define URP_FP_WORDS_PER_TILE ((uint)_FPParams1.w)

#define URP_FP_ZBIN_COUNT ((uint)_FPParams2.x)
#define URP_FP_TILE_COUNT ((uint)_FPParams2.y)

#endif

#if USE_STRUCTURED_BUFFER_FOR_LIGHT_DATA
StructuredBuffer<LightData> _AdditionalLightsBuffer;
StructuredBuffer<int> _AdditionalLightsIndices;
#else
// GLES3 causes a performance regression in some devices when using CBUFFER.
#ifndef LIGHT_SHADOWS_NO_CBUFFER
CBUFFER_START(AdditionalLights)
#endif
float4 _AdditionalLightsPosition[MAX_VISIBLE_LIGHTS];
// In Forward+, .a stores whether the light is using subtractive mixed mode.
half4 _AdditionalLightsColor[MAX_VISIBLE_LIGHTS];
half4 _AdditionalLightsAttenuation[MAX_VISIBLE_LIGHTS];
half4 _AdditionalLightsSpotDir[MAX_VISIBLE_LIGHTS];
half4 _AdditionalLightsOcclusionProbes[MAX_VISIBLE_LIGHTS];
float _AdditionalLightsLayerMasks[MAX_VISIBLE_LIGHTS]; // we want uint[] but Unity api does not support it.
#ifndef LIGHT_SHADOWS_NO_CBUFFER
CBUFFER_END
#endif
#endif

#if USE_CLUSTER_LIGHT_LOOP

CBUFFER_START(urp_ZBinBuffer)
        float4 urp_ZBins[MAX_ZBIN_VEC4S];
CBUFFER_END
CBUFFER_START(urp_TileBuffer)
        float4 urp_Tiles[MAX_TILE_VEC4S];
CBUFFER_END

TEXTURE2D(urp_ReflProbes_Atlas);
float urp_ReflProbes_Count;

// 2023.3 Deprecated. This is for backwards compatibility. Remove in the future.
#define samplerurp_ReflProbes_Atlas sampler_LinearClamp

#ifndef LIGHT_SHADOWS_NO_CBUFFER
CBUFFER_START(urp_ReflectionProbeBuffer)
#endif
float4 urp_ReflProbes_BoxMax[MAX_REFLECTION_PROBES];          // w contains the blend distance
float4 urp_ReflProbes_BoxMin[MAX_REFLECTION_PROBES];          // w contains the importance
float4 urp_ReflProbes_ProbePosition[MAX_REFLECTION_PROBES];   // w is positive for box projection, |w| is max mip level
float4 urp_ReflProbes_MipScaleOffset[MAX_REFLECTION_PROBES * 7];
float4 urp_ReflProbes_Rotation[MAX_REFLECTION_PROBES];
#ifndef LIGHT_SHADOWS_NO_CBUFFER
CBUFFER_END
#endif

#endif

#define UNITY_MATRIX_M     unity_ObjectToWorld
#define UNITY_MATRIX_I_M   unity_WorldToObject
#define UNITY_MATRIX_V     unity_MatrixV
#define UNITY_MATRIX_I_V   unity_MatrixInvV
#define UNITY_MATRIX_P     OptimizeProjectionMatrix(glstate_matrix_projection)
#define UNITY_MATRIX_I_P   unity_MatrixInvP
#define UNITY_MATRIX_VP    unity_MatrixVP
#define UNITY_MATRIX_I_VP  unity_MatrixInvVP
#define UNITY_MATRIX_MV    mul(UNITY_MATRIX_V, UNITY_MATRIX_M)
#define UNITY_MATRIX_T_MV  transpose(UNITY_MATRIX_MV)
#define UNITY_MATRIX_IT_MV transpose(mul(UNITY_MATRIX_I_M, UNITY_MATRIX_I_V))
#define UNITY_MATRIX_MVP   mul(UNITY_MATRIX_VP, UNITY_MATRIX_M)
#define UNITY_PREV_MATRIX_M   unity_MatrixPreviousM
#define UNITY_PREV_MATRIX_I_M unity_MatrixPreviousMI

// Note: #include order is important here.
// UnityInput.hlsl must be included before UnityInstancing.hlsl, so constant buffer
// declarations don't fail because of instancing macros.
// UniversalDOTSInstancing.hlsl must be included after UnityInstancing.hlsl
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/UnityInput.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/UnityInstancing.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/UniversalDOTSInstancing.hlsl"

// VFX may also redefine UNITY_MATRIX_M / UNITY_MATRIX_I_M as static per-particle global matrices.
#ifdef HAVE_VFX_MODIFICATION
#include "Packages/com.unity.visualeffectgraph/Shaders/VFXMatricesOverride.hlsl"
#endif

#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/SpaceTransforms.hlsl"

#endif
```
