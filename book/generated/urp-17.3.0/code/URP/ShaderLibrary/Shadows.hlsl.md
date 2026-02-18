---
title: "(Generated Code) <URP>/ShaderLibrary/Shadows.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/Shadows.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 629
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_SHADOWS_INCLUDED` | 2 | [go](#mc-universal-shadows-included-l2) |
| Macro | `MAX_SHADOW_CASCADES` | 11 | [go](#mc-max-shadow-cascades-l11) |
| Macro | `MAIN_LIGHT_CALCULATE_SHADOWS` | 15 | [go](#mc-main-light-calculate-shadows-l15) |
| Macro | `REQUIRES_VERTEX_SHADOW_COORD_INTERPOLATOR` | 18 | [go](#mc-requires-vertex-shadow-coord-interpolator-l18) |
| Macro | `ADDITIONAL_LIGHT_CALCULATE_SHADOWS` | 23 | [go](#mc-additional-light-calculate-shadows-l23) |
| Macro | `SHADOWMASK_NAME` | 31 | [go](#mc-shadowmask-name-l31) |
| Macro | `SHADOWMASK_SAMPLER_NAME` | 32 | [go](#mc-shadowmask-sampler-name-l32) |
| Macro | `SHADOWMASK_SAMPLE_EXTRA_ARGS` | 33 | [go](#mc-shadowmask-sample-extra-args-l33) |
| Macro | `SHADOWMASK_NAME` | 38 | [go](#mc-shadowmask-name-l38) |
| Macro | `SHADOWMASK_SAMPLER_NAME` | 39 | [go](#mc-shadowmask-sampler-name-l39) |
| Macro | `SHADOWMASK_SAMPLE_EXTRA_ARGS` | 40 | [go](#mc-shadowmask-sample-extra-args-l40) |
| Macro | `SAMPLE_SHADOWMASK` | 45 | [go](#mc-sample-shadowmask-l45) |
| Macro | `SAMPLE_SHADOWMASK` | 47 | [go](#mc-sample-shadowmask-l47) |
| Macro | `SAMPLE_SHADOWMASK` | 50 | [go](#mc-sample-shadowmask-l50) |
| Macro | `SAMPLE_SHADOWMASK` | 52 | [go](#mc-sample-shadowmask-l52) |
| Macro | `REQUIRES_WORLD_SPACE_POS_INTERPOLATOR` | 55 | [go](#mc-requires-world-space-pos-interpolator-l55) |
| Macro | `CALCULATE_BAKED_SHADOWS` | 58 | [go](#mc-calculate-baked-shadows-l58) |
| Function | `IsSpotLight` | 120 | [go](#fn-isspotlight-l120) |
| Function | `IsDirectionalLight` | 125 | [go](#fn-isdirectionallight-l125) |
| Function | `IsPointLight` | 130 | [go](#fn-ispointlight-l130) |
| Macro | `BEYOND_SHADOW_FAR` | 135 | [go](#mc-beyond-shadow-far-l135) |
| Macro | `SOFT_SHADOW_QUALITY_OFF` | 138 | [go](#mc-soft-shadow-quality-off-l138) |
| Macro | `SOFT_SHADOW_QUALITY_LOW` | 139 | [go](#mc-soft-shadow-quality-low-l139) |
| Macro | `SOFT_SHADOW_QUALITY_MEDIUM` | 140 | [go](#mc-soft-shadow-quality-medium-l140) |
| Macro | `SOFT_SHADOW_QUALITY_HIGH` | 141 | [go](#mc-soft-shadow-quality-high-l141) |
| Struct | `ShadowSamplingData` | 143 | [go](#st-shadowsamplingdata-l143) |
| Function | `GetMainLightShadowSamplingData` | 151 | [go](#fn-getmainlightshadowsamplingdata-l151) |
| Function | `GetAdditionalLightShadowSamplingData` | 166 | [go](#fn-getadditionallightshadowsamplingdata-l166) |
| Function | `GetMainLightShadowParams` | 186 | [go](#fn-getmainlightshadowparams-l186) |
| Function | `GetAdditionalLightShadowParams` | 197 | [go](#fn-getadditionallightshadowparams-l197) |
| Function | `SampleScreenSpaceShadowmap` | 218 | [go](#fn-samplescreenspaceshadowmap-l218) |
| Function | `SampleShadowmapFilteredLowQuality` | 234 | [go](#fn-sampleshadowmapfilteredlowquality-l234) |
| Function | `SampleShadowmapFilteredMediumQuality` | 245 | [go](#fn-sampleshadowmapfilteredmediumquality-l245) |
| Function | `SampleShadowmapFilteredHighQuality` | 262 | [go](#fn-sampleshadowmapfilteredhighquality-l262) |
| Function | `SampleShadowmapFiltered` | 286 | [go](#fn-sampleshadowmapfiltered-l286) |
| Function | `if` | 294 | [go](#fn-if-l294) |
| Function | `SampleShadowmap` | 306 | [go](#fn-sampleshadowmap-l306) |
| Function | `ComputeCascadeIndex` | 342 | [go](#fn-computecascadeindex-l342) |
| Function | `TransformWorldToShadowCoord` | 356 | [go](#fn-transformworldtoshadowcoord-l356) |
| Function | `MainLightRealtimeShadow` | 372 | [go](#fn-mainlightrealtimeshadow-l372) |
| Function | `MainLightRealtimeShadow` | 385 | [go](#fn-mainlightrealtimeshadow-l385) |
| Function | `AdditionalLightRealtimeShadow` | 396 | [go](#fn-additionallightrealtimeshadow-l396) |
| Function | `AdditionalLightRealtimeShadow` | 425 | [go](#fn-additionallightrealtimeshadow-l425) |
| Function | `GetMainLightShadowFade` | 434 | [go](#fn-getmainlightshadowfade-l434) |
| Function | `GetAdditionalLightShadowFade` | 443 | [go](#fn-getadditionallightshadowfade-l443) |
| Function | `MixRealtimeAndBakedShadows` | 456 | [go](#fn-mixrealtimeandbakedshadows-l456) |
| Function | `BakedShadow` | 465 | [go](#fn-bakedshadow-l465) |
| Function | `MainLightShadow` | 477 | [go](#fn-mainlightshadow-l477) |
| Function | `AdditionalLightShadow` | 497 | [go](#fn-additionallightshadow-l497) |
| Function | `GetShadowCoord` | 524 | [go](#fn-getshadowcoord-l524) |
| Function | `ApplyShadowBias` | 533 | [go](#fn-applyshadowbias-l533) |
| Function | `ApplyShadowClamping` | 544 | [go](#fn-applyshadowclamping-l544) |
| Macro | `_MainLightShadowData` | 567 | [go](#mc-mainlightshadowdata-l567) |
| Function | `GetShadowFade` | 570 | [go](#fn-getshadowfade-l570) |
| Function | `ApplyShadowFade` | 580 | [go](#fn-applyshadowfade-l580) |
| Function | `GetMainLightShadowStrength` | 587 | [go](#fn-getmainlightshadowstrength-l587) |
| Function | `GetAdditionalLightShadowStrenth` | 593 | [go](#fn-getadditionallightshadowstrenth-l593) |
| Function | `SampleShadowmap` | 607 | [go](#fn-sampleshadowmap-l607) |
| Function | `AdditionalLightRealtimeShadow` | 614 | [go](#fn-additionallightrealtimeshadow-l614) |
| Function | `BakedShadow` | 620 | [go](#fn-bakedshadow-l620) |

## Definitions

<a id="mc-universal-shadows-included-l2"></a>
### Macro: `UNIVERSAL_SHADOWS_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_SHADOWS_INCLUDED`

<a id="mc-max-shadow-cascades-l11"></a>
### Macro: `MAX_SHADOW_CASCADES`

- line: 11
- snippet: `#define MAX_SHADOW_CASCADES 4`

<a id="mc-main-light-calculate-shadows-l15"></a>
### Macro: `MAIN_LIGHT_CALCULATE_SHADOWS`

- line: 15
- snippet: `#define MAIN_LIGHT_CALCULATE_SHADOWS`

<a id="mc-requires-vertex-shadow-coord-interpolator-l18"></a>
### Macro: `REQUIRES_VERTEX_SHADOW_COORD_INTERPOLATOR`

- line: 18
- snippet: `#define REQUIRES_VERTEX_SHADOW_COORD_INTERPOLATOR`

<a id="mc-additional-light-calculate-shadows-l23"></a>
### Macro: `ADDITIONAL_LIGHT_CALCULATE_SHADOWS`

- line: 23
- snippet: `#define ADDITIONAL_LIGHT_CALCULATE_SHADOWS`

<a id="mc-shadowmask-name-l31"></a>
### Macro: `SHADOWMASK_NAME`

- line: 31
- snippet: `#define SHADOWMASK_NAME unity_ShadowMasks`

<a id="mc-shadowmask-sampler-name-l32"></a>
### Macro: `SHADOWMASK_SAMPLER_NAME`

- line: 32
- snippet: `#define SHADOWMASK_SAMPLER_NAME samplerunity_ShadowMasks`

<a id="mc-shadowmask-sample-extra-args-l33"></a>
### Macro: `SHADOWMASK_SAMPLE_EXTRA_ARGS`

- line: 33
- snippet: `#define SHADOWMASK_SAMPLE_EXTRA_ARGS , unity_LightmapIndex.x`

<a id="mc-shadowmask-name-l38"></a>
### Macro: `SHADOWMASK_NAME`

- line: 38
- snippet: `#define SHADOWMASK_NAME unity_ShadowMask`

<a id="mc-shadowmask-sampler-name-l39"></a>
### Macro: `SHADOWMASK_SAMPLER_NAME`

- line: 39
- snippet: `#define SHADOWMASK_SAMPLER_NAME samplerunity_ShadowMask`

<a id="mc-shadowmask-sample-extra-args-l40"></a>
### Macro: `SHADOWMASK_SAMPLE_EXTRA_ARGS`

- line: 40
- snippet: `#define SHADOWMASK_SAMPLE_EXTRA_ARGS`

<a id="mc-sample-shadowmask-l45"></a>
### Macro: `SAMPLE_SHADOWMASK`

- line: 45
- snippet: `#define SAMPLE_SHADOWMASK(uv) SampleLightmapBicubic(SHADOWMASK_NAME, SHADOWMASK_SAMPLER_NAME, uv SHADOWMASK_SAMPLE_EXTRA_ARGS);`

<a id="mc-sample-shadowmask-l47"></a>
### Macro: `SAMPLE_SHADOWMASK`

- line: 47
- snippet: `#define SAMPLE_SHADOWMASK(uv) SAMPLE_TEXTURE2D_LIGHTMAP(SHADOWMASK_NAME, SHADOWMASK_SAMPLER_NAME, uv SHADOWMASK_SAMPLE_EXTRA_ARGS);`

<a id="mc-sample-shadowmask-l50"></a>
### Macro: `SAMPLE_SHADOWMASK`

- line: 50
- snippet: `#define SAMPLE_SHADOWMASK(uv) unity_ProbesOcclusion;`

<a id="mc-sample-shadowmask-l52"></a>
### Macro: `SAMPLE_SHADOWMASK`

- line: 52
- snippet: `#define SAMPLE_SHADOWMASK(uv) half4(1, 1, 1, 1);`

<a id="mc-requires-world-space-pos-interpolator-l55"></a>
### Macro: `REQUIRES_WORLD_SPACE_POS_INTERPOLATOR`

- line: 55
- snippet: `#define REQUIRES_WORLD_SPACE_POS_INTERPOLATOR`

<a id="mc-calculate-baked-shadows-l58"></a>
### Macro: `CALCULATE_BAKED_SHADOWS`

- line: 58
- snippet: `#define CALCULATE_BAKED_SHADOWS`

<a id="fn-isspotlight-l120"></a>
### Function: `IsSpotLight`

- line: 120
- snippet: `half IsSpotLight()`

<a id="fn-isdirectionallight-l125"></a>
### Function: `IsDirectionalLight`

- line: 125
- snippet: `half IsDirectionalLight()`

<a id="fn-ispointlight-l130"></a>
### Function: `IsPointLight`

- line: 130
- snippet: `half IsPointLight()`

<a id="mc-beyond-shadow-far-l135"></a>
### Macro: `BEYOND_SHADOW_FAR`

- line: 135
- snippet: `#define BEYOND_SHADOW_FAR(shadowCoord) shadowCoord.z <= 0.0 || shadowCoord.z >= 1.0`

<a id="mc-soft-shadow-quality-off-l138"></a>
### Macro: `SOFT_SHADOW_QUALITY_OFF`

- line: 138
- snippet: `#define SOFT_SHADOW_QUALITY_OFF    half(0.0)`

<a id="mc-soft-shadow-quality-low-l139"></a>
### Macro: `SOFT_SHADOW_QUALITY_LOW`

- line: 139
- snippet: `#define SOFT_SHADOW_QUALITY_LOW    half(1.0)`

<a id="mc-soft-shadow-quality-medium-l140"></a>
### Macro: `SOFT_SHADOW_QUALITY_MEDIUM`

- line: 140
- snippet: `#define SOFT_SHADOW_QUALITY_MEDIUM half(2.0)`

<a id="mc-soft-shadow-quality-high-l141"></a>
### Macro: `SOFT_SHADOW_QUALITY_HIGH`

- line: 141
- snippet: `#define SOFT_SHADOW_QUALITY_HIGH   half(3.0)`

<a id="st-shadowsamplingdata-l143"></a>
### Struct: `ShadowSamplingData`

- line: 143
- snippet: `struct ShadowSamplingData`

<a id="fn-getmainlightshadowsamplingdata-l151"></a>
### Function: `GetMainLightShadowSamplingData`

- line: 151
- snippet: `ShadowSamplingData GetMainLightShadowSamplingData()`

<a id="fn-getadditionallightshadowsamplingdata-l166"></a>
### Function: `GetAdditionalLightShadowSamplingData`

- line: 166
- snippet: `ShadowSamplingData GetAdditionalLightShadowSamplingData(int index)`

<a id="fn-getmainlightshadowparams-l186"></a>
### Function: `GetMainLightShadowParams`

- line: 186
- snippet: `half4 GetMainLightShadowParams()`

<a id="fn-getadditionallightshadowparams-l197"></a>
### Function: `GetAdditionalLightShadowParams`

- line: 197
- snippet: `half4 GetAdditionalLightShadowParams(int lightIndex)`

<a id="fn-samplescreenspaceshadowmap-l218"></a>
### Function: `SampleScreenSpaceShadowmap`

- line: 218
- snippet: `half SampleScreenSpaceShadowmap(float4 shadowCoord)`

<a id="fn-sampleshadowmapfilteredlowquality-l234"></a>
### Function: `SampleShadowmapFilteredLowQuality`

- line: 234
- snippet: `real SampleShadowmapFilteredLowQuality(TEXTURE2D_SHADOW_PARAM(ShadowMap, sampler_ShadowMap), float4 shadowCoord, ShadowSamplingData samplingData)`

<a id="fn-sampleshadowmapfilteredmediumquality-l245"></a>
### Function: `SampleShadowmapFilteredMediumQuality`

- line: 245
- snippet: `real SampleShadowmapFilteredMediumQuality(TEXTURE2D_SHADOW_PARAM(ShadowMap, sampler_ShadowMap), float4 shadowCoord, ShadowSamplingData samplingData)`

<a id="fn-sampleshadowmapfilteredhighquality-l262"></a>
### Function: `SampleShadowmapFilteredHighQuality`

- line: 262
- snippet: `real SampleShadowmapFilteredHighQuality(TEXTURE2D_SHADOW_PARAM(ShadowMap, sampler_ShadowMap), float4 shadowCoord, ShadowSamplingData samplingData)`

<a id="fn-sampleshadowmapfiltered-l286"></a>
### Function: `SampleShadowmapFiltered`

- line: 286
- snippet: `real SampleShadowmapFiltered(TEXTURE2D_SHADOW_PARAM(ShadowMap, sampler_ShadowMap), float4 shadowCoord, ShadowSamplingData samplingData)`

<a id="fn-if-l294"></a>
### Function: `if`

- line: 294
- snippet: `else if(samplingData.softShadowQuality == SOFT_SHADOW_QUALITY_MEDIUM)`

<a id="fn-sampleshadowmap-l306"></a>
### Function: `SampleShadowmap`

- line: 306
- snippet: `real SampleShadowmap(TEXTURE2D_SHADOW_PARAM(ShadowMap, sampler_ShadowMap), float4 shadowCoord, ShadowSamplingData samplingData, half4 shadowParams, bool isPerspectiveProjection = true)`

<a id="fn-computecascadeindex-l342"></a>
### Function: `ComputeCascadeIndex`

- line: 342
- snippet: `half ComputeCascadeIndex(float3 positionWS)`

<a id="fn-transformworldtoshadowcoord-l356"></a>
### Function: `TransformWorldToShadowCoord`

- line: 356
- snippet: `float4 TransformWorldToShadowCoord(float3 positionWS)`

<a id="fn-mainlightrealtimeshadow-l372"></a>
### Function: `MainLightRealtimeShadow`

- line: 372
- snippet: `half MainLightRealtimeShadow(float4 shadowCoord, half4 shadowParams, ShadowSamplingData shadowSamplingData)`

<a id="fn-mainlightrealtimeshadow-l385"></a>
### Function: `MainLightRealtimeShadow`

- line: 385
- snippet: `half MainLightRealtimeShadow(float4 shadowCoord)`

<a id="fn-additionallightrealtimeshadow-l396"></a>
### Function: `AdditionalLightRealtimeShadow`

- line: 396
- snippet: `half AdditionalLightRealtimeShadow(int lightIndex, float3 positionWS, half3 lightDirection, half4 shadowParams, ShadowSamplingData shadowSamplingData)`

<a id="fn-additionallightrealtimeshadow-l425"></a>
### Function: `AdditionalLightRealtimeShadow`

- line: 425
- snippet: `half AdditionalLightRealtimeShadow(int lightIndex, float3 positionWS, half3 lightDirection)`

<a id="fn-getmainlightshadowfade-l434"></a>
### Function: `GetMainLightShadowFade`

- line: 434
- snippet: `half GetMainLightShadowFade(float3 positionWS)`

<a id="fn-getadditionallightshadowfade-l443"></a>
### Function: `GetAdditionalLightShadowFade`

- line: 443
- snippet: `half GetAdditionalLightShadowFade(float3 positionWS)`

<a id="fn-mixrealtimeandbakedshadows-l456"></a>
### Function: `MixRealtimeAndBakedShadows`

- line: 456
- snippet: `half MixRealtimeAndBakedShadows(half realtimeShadow, half bakedShadow, half shadowFade)`

<a id="fn-bakedshadow-l465"></a>
### Function: `BakedShadow`

- line: 465
- snippet: `half BakedShadow(half4 shadowMask, half4 occlusionProbeChannels, half4 shadowParams)`

<a id="fn-mainlightshadow-l477"></a>
### Function: `MainLightShadow`

- line: 477
- snippet: `half MainLightShadow(float4 shadowCoord, float3 positionWS, half4 shadowMask, half4 occlusionProbeChannels)`

<a id="fn-additionallightshadow-l497"></a>
### Function: `AdditionalLightShadow`

- line: 497
- snippet: `half AdditionalLightShadow(int lightIndex, float3 positionWS, half3 lightDirection, half4 shadowMask, half4 occlusionProbeChannels)`

<a id="fn-getshadowcoord-l524"></a>
### Function: `GetShadowCoord`

- line: 524
- snippet: `float4 GetShadowCoord(VertexPositionInputs vertexInput)`

<a id="fn-applyshadowbias-l533"></a>
### Function: `ApplyShadowBias`

- line: 533
- snippet: `float3 ApplyShadowBias(float3 positionWS, float3 normalWS, float3 lightDirection)`

<a id="fn-applyshadowclamping-l544"></a>
### Function: `ApplyShadowClamping`

- line: 544
- snippet: `float4 ApplyShadowClamping(float4 positionCS)`

<a id="mc-mainlightshadowdata-l567"></a>
### Macro: `_MainLightShadowData`

- line: 567
- snippet: `#define _MainLightShadowData _MainLightShadowParams`

<a id="fn-getshadowfade-l570"></a>
### Function: `GetShadowFade`

- line: 570
- snippet: `float GetShadowFade(float3 positionWS)`

<a id="fn-applyshadowfade-l580"></a>
### Function: `ApplyShadowFade`

- line: 580
- snippet: `float ApplyShadowFade(float shadowAttenuation, float3 positionWS)`

<a id="fn-getmainlightshadowstrength-l587"></a>
### Function: `GetMainLightShadowStrength`

- line: 587
- snippet: `half GetMainLightShadowStrength()`

<a id="fn-getadditionallightshadowstrenth-l593"></a>
### Function: `GetAdditionalLightShadowStrenth`

- line: 593
- snippet: `half GetAdditionalLightShadowStrenth(int lightIndex)`

<a id="fn-sampleshadowmap-l607"></a>
### Function: `SampleShadowmap`

- line: 607
- snippet: `real SampleShadowmap(float4 shadowCoord, TEXTURE2D_SHADOW_PARAM(ShadowMap, sampler_ShadowMap), ShadowSamplingData samplingData, half shadowStrength, bool isPerspectiveProjection = true)`

<a id="fn-additionallightrealtimeshadow-l614"></a>
### Function: `AdditionalLightRealtimeShadow`

- line: 614
- snippet: `half AdditionalLightRealtimeShadow(int lightIndex, float3 positionWS)`

<a id="fn-bakedshadow-l620"></a>
### Function: `BakedShadow`

- line: 620
- snippet: `half BakedShadow(half4 shadowMask, half4 occlusionProbeChannels)`

## Code

```hlsl
#ifndef UNIVERSAL_SHADOWS_INCLUDED
#define UNIVERSAL_SHADOWS_INCLUDED

#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Shadow/ShadowSamplingTent.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/GlobalSamplers.hlsl"
#include "Core.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/CommonMaterial.hlsl"
#include "Shadows.deprecated.hlsl"

#define MAX_SHADOW_CASCADES 4

#if !defined(_RECEIVE_SHADOWS_OFF)
    #if defined(_MAIN_LIGHT_SHADOWS) || defined(_MAIN_LIGHT_SHADOWS_CASCADE) || defined(_MAIN_LIGHT_SHADOWS_SCREEN)
        #define MAIN_LIGHT_CALCULATE_SHADOWS

        #if defined(_MAIN_LIGHT_SHADOWS) || (defined(_MAIN_LIGHT_SHADOWS_SCREEN) && !defined(_SURFACE_TYPE_TRANSPARENT))
            #define REQUIRES_VERTEX_SHADOW_COORD_INTERPOLATOR
        #endif
    #endif

    #if defined(_ADDITIONAL_LIGHT_SHADOWS)
        #define ADDITIONAL_LIGHT_CALCULATE_SHADOWS
    #endif
#endif

#if defined(UNITY_DOTS_INSTANCING_ENABLED) && !defined(USE_LEGACY_LIGHTMAPS)
// ^ GPU-driven rendering is enabled, and we haven't opted-out from lightmap
// texture arrays. This minimizes batch breakages, but texture arrays aren't
// supported in a performant way on all GPUs.
#define SHADOWMASK_NAME unity_ShadowMasks
#define SHADOWMASK_SAMPLER_NAME samplerunity_ShadowMasks
#define SHADOWMASK_SAMPLE_EXTRA_ARGS , unity_LightmapIndex.x
#else
// ^ Lightmaps are not bound as texture arrays, but as individual textures. The
// batch is broken every time lightmaps are changed, but this is well-supported
// on all GPUs.
#define SHADOWMASK_NAME unity_ShadowMask
#define SHADOWMASK_SAMPLER_NAME samplerunity_ShadowMask
#define SHADOWMASK_SAMPLE_EXTRA_ARGS
#endif

#if defined(SHADOWS_SHADOWMASK) && defined(LIGHTMAP_ON)
    #if defined(LIGHTMAP_BICUBIC_SAMPLING)
    #define SAMPLE_SHADOWMASK(uv) SampleLightmapBicubic(SHADOWMASK_NAME, SHADOWMASK_SAMPLER_NAME, uv SHADOWMASK_SAMPLE_EXTRA_ARGS);
    #else
    #define SAMPLE_SHADOWMASK(uv) SAMPLE_TEXTURE2D_LIGHTMAP(SHADOWMASK_NAME, SHADOWMASK_SAMPLER_NAME, uv SHADOWMASK_SAMPLE_EXTRA_ARGS);
    #endif
#elif !defined (LIGHTMAP_ON)
    #define SAMPLE_SHADOWMASK(uv) unity_ProbesOcclusion;
#else
    #define SAMPLE_SHADOWMASK(uv) half4(1, 1, 1, 1);
#endif

#define REQUIRES_WORLD_SPACE_POS_INTERPOLATOR

#if defined(LIGHTMAP_ON) || defined(LIGHTMAP_SHADOW_MIXING) || defined(SHADOWS_SHADOWMASK)
#define CALCULATE_BAKED_SHADOWS
#endif

TEXTURE2D_X(_ScreenSpaceShadowmapTexture);

TEXTURE2D_SHADOW(_MainLightShadowmapTexture);
TEXTURE2D_SHADOW(_AdditionalLightsShadowmapTexture);
SAMPLER_CMP(sampler_LinearClampCompare);

// GLES3 causes a performance regression in some devices when using CBUFFER.
#ifndef LIGHT_SHADOWS_NO_CBUFFER
CBUFFER_START(LightShadows)
#endif

// Last cascade is initialized with a no-op matrix. It always transforms
// shadow coord to half3(0, 0, NEAR_PLANE). We use this trick to avoid
// branching since ComputeCascadeIndex can return cascade index = MAX_SHADOW_CASCADES
float4x4    _MainLightWorldToShadow[MAX_SHADOW_CASCADES + 1];
float4      _CascadeShadowSplitSpheres0;
float4      _CascadeShadowSplitSpheres1;
float4      _CascadeShadowSplitSpheres2;
float4      _CascadeShadowSplitSpheres3;
float4      _CascadeShadowSplitSphereRadii;

float4      _MainLightShadowOffset0; // xy: offset0, zw: offset1
float4      _MainLightShadowOffset1; // xy: offset2, zw: offset3
float4      _MainLightShadowParams;   // (x: shadowStrength, y: >= 1.0 if soft shadows, 0.0 otherwise, z: main light fade scale, w: main light fade bias)
float4      _MainLightShadowmapSize;  // (xy: 1/width and 1/height, zw: width and height)

float4      _AdditionalShadowOffset0; // xy: offset0, zw: offset1
float4      _AdditionalShadowOffset1; // xy: offset2, zw: offset3
float4      _AdditionalShadowFadeParams; // x: additional light fade scale, y: additional light fade bias, z: 0.0, w: 0.0)
float4      _AdditionalShadowmapSize; // (xy: 1/width and 1/height, zw: width and height)

#if defined(ADDITIONAL_LIGHT_CALCULATE_SHADOWS)
#if !USE_STRUCTURED_BUFFER_FOR_LIGHT_DATA
// Point lights can use 6 shadow slices. Some mobile GPUs performance decrease drastically with uniform
// blocks bigger than 8kb while others have a 64kb max uniform block size. This number ensures size of buffer
// AdditionalLightShadows stays reasonable. It also avoids shader compilation errors on SHADER_API_GLES30
// devices where max number of uniforms per shader GL_MAX_FRAGMENT_UNIFORM_VECTORS is low (224)
float4      _AdditionalShadowParams[MAX_VISIBLE_LIGHTS];         // Per-light data: (x: shadowStrength, y: softShadows, z: light type (Spot: 0, Point: 1), w: perLightFirstShadowSliceIndex)
float4x4    _AdditionalLightsWorldToShadow[MAX_VISIBLE_LIGHTS];  // Per-shadow-slice-data
#endif
#endif

#ifndef LIGHT_SHADOWS_NO_CBUFFER
CBUFFER_END
#endif

#if defined(ADDITIONAL_LIGHT_CALCULATE_SHADOWS)
    #if USE_STRUCTURED_BUFFER_FOR_LIGHT_DATA
        StructuredBuffer<float4>   _AdditionalShadowParams_SSBO;        // Per-light data - TODO: test if splitting _AdditionalShadowParams_SSBO[lightIndex].w into a separate StructuredBuffer<int> buffer is faster
        StructuredBuffer<float4x4> _AdditionalLightsWorldToShadow_SSBO; // Per-shadow-slice-data - A shadow casting light can have 6 shadow slices (if it's a point light)
    #endif
#endif

// x: depth bias,
// y: normal bias,
// z: light type (Spot = 0, Directional = 1, Point = 2, Area/Rectangle = 3, Disc = 4, Pyramid = 5, Box = 6, Tube = 7)
// w: unused
float4 _ShadowBias;

half IsSpotLight()
{
    return round(_ShadowBias.z) == 0.0 ? 1 : 0;
}

half IsDirectionalLight()
{
    return round(_ShadowBias.z) == 1.0 ? 1 : 0;
}

half IsPointLight()
{
    return round(_ShadowBias.z) == 2.0 ? 1 : 0;
}

#define BEYOND_SHADOW_FAR(shadowCoord) shadowCoord.z <= 0.0 || shadowCoord.z >= 1.0

// Should match: UnityEngine.Rendering.Universal + 1
#define SOFT_SHADOW_QUALITY_OFF    half(0.0)
#define SOFT_SHADOW_QUALITY_LOW    half(1.0)
#define SOFT_SHADOW_QUALITY_MEDIUM half(2.0)
#define SOFT_SHADOW_QUALITY_HIGH   half(3.0)

struct ShadowSamplingData
{
    half4 shadowOffset0;
    half4 shadowOffset1;
    float4 shadowmapSize;
    half softShadowQuality;
};

ShadowSamplingData GetMainLightShadowSamplingData()
{
    ShadowSamplingData shadowSamplingData;

    // shadowOffsets are used in SampleShadowmapFiltered for low quality soft shadows.
    shadowSamplingData.shadowOffset0 = half4(_MainLightShadowOffset0);
    shadowSamplingData.shadowOffset1 = half4(_MainLightShadowOffset1);

    // shadowmapSize is used in SampleShadowmapFiltered otherwise
    shadowSamplingData.shadowmapSize = _MainLightShadowmapSize;
    shadowSamplingData.softShadowQuality = half(_MainLightShadowParams.y);

    return shadowSamplingData;
}

ShadowSamplingData GetAdditionalLightShadowSamplingData(int index)
{
    ShadowSamplingData shadowSamplingData = (ShadowSamplingData)0;

    #if defined(ADDITIONAL_LIGHT_CALCULATE_SHADOWS)
        // shadowOffsets are used in SampleShadowmapFiltered for low quality soft shadows.
        shadowSamplingData.shadowOffset0 = _AdditionalShadowOffset0;
        shadowSamplingData.shadowOffset1 = _AdditionalShadowOffset1;

        // shadowmapSize is used in SampleShadowmapFiltered otherwise.
        shadowSamplingData.shadowmapSize = _AdditionalShadowmapSize;
        shadowSamplingData.softShadowQuality = _AdditionalShadowParams[index].y;
    #endif

    return shadowSamplingData;
}

// ShadowParams
// x: ShadowStrength
// y: 1.0 if shadow is soft, 0.0 otherwise
half4 GetMainLightShadowParams()
{
    return half4(_MainLightShadowParams);
}


// ShadowParams
// x: ShadowStrength
// y: >= 1.0 if shadow is soft, 0.0 otherwise. Higher value for higher quality. (1.0 == low, 2.0 == medium, 3.0 == high)
// z: 1.0 if cast by a point light (6 shadow slices), 0.0 if cast by a spot light (1 shadow slice)
// w: first shadow slice index for this light, there can be 6 in case of point lights. (-1 for non-shadow-casting-lights)
half4 GetAdditionalLightShadowParams(int lightIndex)
{
    half4 results;
    #if defined(ADDITIONAL_LIGHT_CALCULATE_SHADOWS)
        #if USE_STRUCTURED_BUFFER_FOR_LIGHT_DATA
            results = _AdditionalShadowParams_SSBO[lightIndex];
        #else
            results = _AdditionalShadowParams[lightIndex];
            // workaround: Avoid failing the graphics test using Terrain Shader on Android Vulkan when using dynamic branching for fog keywords.
            #if !SKIP_SHADOWS_LIGHT_INDEX_CHECK
                results.w = lightIndex < 0 ? -1 : results.w;
            #endif
        #endif
    #else
        // Same defaults as set in AdditionalLightsShadowCasterPass.cs
        return half4(0, 0, 0, -1);
    #endif

    return results;
}

half SampleScreenSpaceShadowmap(float4 shadowCoord)
{
    shadowCoord.xy /= max(0.00001, shadowCoord.w); // Prevent division by zero.

    // The stereo transform has to happen after the manual perspective divide
    shadowCoord.xy = UnityStereoTransformScreenSpaceTex(shadowCoord.xy);

#if defined(UNITY_STEREO_INSTANCING_ENABLED) || defined(UNITY_STEREO_MULTIVIEW_ENABLED)
    half attenuation = SAMPLE_TEXTURE2D_ARRAY(_ScreenSpaceShadowmapTexture, sampler_PointClamp, shadowCoord.xy, unity_StereoEyeIndex).x;
#else
    half attenuation = half(SAMPLE_TEXTURE2D(_ScreenSpaceShadowmapTexture, sampler_PointClamp, shadowCoord.xy).x);
#endif

    return attenuation;
}

real SampleShadowmapFilteredLowQuality(TEXTURE2D_SHADOW_PARAM(ShadowMap, sampler_ShadowMap), float4 shadowCoord, ShadowSamplingData samplingData)
{
    // 4-tap hardware comparison
    real4 attenuation4;
    attenuation4.x = real(SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, shadowCoord.xyz + float3(samplingData.shadowOffset0.xy, 0)));
    attenuation4.y = real(SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, shadowCoord.xyz + float3(samplingData.shadowOffset0.zw, 0)));
    attenuation4.z = real(SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, shadowCoord.xyz + float3(samplingData.shadowOffset1.xy, 0)));
    attenuation4.w = real(SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, shadowCoord.xyz + float3(samplingData.shadowOffset1.zw, 0)));
    return dot(attenuation4, real(0.25));
}

real SampleShadowmapFilteredMediumQuality(TEXTURE2D_SHADOW_PARAM(ShadowMap, sampler_ShadowMap), float4 shadowCoord, ShadowSamplingData samplingData)
{
    float fetchesWeights[9];
    float2 fetchesUV[9];
    SampleShadow_ComputeSamples_Tent_Filter_5x5(float, samplingData.shadowmapSize, shadowCoord, fetchesWeights, fetchesUV);

    return fetchesWeights[0] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[0].xy, shadowCoord.z))
                + fetchesWeights[1] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[1].xy, shadowCoord.z))
                + fetchesWeights[2] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[2].xy, shadowCoord.z))
                + fetchesWeights[3] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[3].xy, shadowCoord.z))
                + fetchesWeights[4] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[4].xy, shadowCoord.z))
                + fetchesWeights[5] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[5].xy, shadowCoord.z))
                + fetchesWeights[6] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[6].xy, shadowCoord.z))
                + fetchesWeights[7] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[7].xy, shadowCoord.z))
                + fetchesWeights[8] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[8].xy, shadowCoord.z));
}

real SampleShadowmapFilteredHighQuality(TEXTURE2D_SHADOW_PARAM(ShadowMap, sampler_ShadowMap), float4 shadowCoord, ShadowSamplingData samplingData)
{
    float fetchesWeights[16];
    float2 fetchesUV[16];
    SampleShadow_ComputeSamples_Tent_Filter_7x7(float, samplingData.shadowmapSize, shadowCoord, fetchesWeights, fetchesUV);

    return fetchesWeights[0] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[0].xy, shadowCoord.z))
                + fetchesWeights[1] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[1].xy, shadowCoord.z))
                + fetchesWeights[2] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[2].xy, shadowCoord.z))
                + fetchesWeights[3] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[3].xy, shadowCoord.z))
                + fetchesWeights[4] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[4].xy, shadowCoord.z))
                + fetchesWeights[5] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[5].xy, shadowCoord.z))
                + fetchesWeights[6] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[6].xy, shadowCoord.z))
                + fetchesWeights[7] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[7].xy, shadowCoord.z))
                + fetchesWeights[8] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[8].xy, shadowCoord.z))
                + fetchesWeights[9] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[9].xy, shadowCoord.z))
                + fetchesWeights[10] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[10].xy, shadowCoord.z))
                + fetchesWeights[11] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[11].xy, shadowCoord.z))
                + fetchesWeights[12] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[12].xy, shadowCoord.z))
                + fetchesWeights[13] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[13].xy, shadowCoord.z))
                + fetchesWeights[14] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[14].xy, shadowCoord.z))
                + fetchesWeights[15] * SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, float3(fetchesUV[15].xy, shadowCoord.z));
}

real SampleShadowmapFiltered(TEXTURE2D_SHADOW_PARAM(ShadowMap, sampler_ShadowMap), float4 shadowCoord, ShadowSamplingData samplingData)
{
    real attenuation = real(1.0);

    if (samplingData.softShadowQuality == SOFT_SHADOW_QUALITY_LOW)
    {
        attenuation = SampleShadowmapFilteredLowQuality(TEXTURE2D_SHADOW_ARGS(ShadowMap, sampler_ShadowMap), shadowCoord, samplingData);
    }
    else if(samplingData.softShadowQuality == SOFT_SHADOW_QUALITY_MEDIUM)
    {
        attenuation = SampleShadowmapFilteredMediumQuality(TEXTURE2D_SHADOW_ARGS(ShadowMap, sampler_ShadowMap), shadowCoord, samplingData);
    }
    else // SOFT_SHADOW_QUALITY_HIGH
    {
        attenuation = SampleShadowmapFilteredHighQuality(TEXTURE2D_SHADOW_ARGS(ShadowMap, sampler_ShadowMap), shadowCoord, samplingData);
    }

    return attenuation;
}

real SampleShadowmap(TEXTURE2D_SHADOW_PARAM(ShadowMap, sampler_ShadowMap), float4 shadowCoord, ShadowSamplingData samplingData, half4 shadowParams, bool isPerspectiveProjection = true)
{
    // Compiler will optimize this branch away as long as isPerspectiveProjection is known at compile time
    if (isPerspectiveProjection)
        shadowCoord.xyz /= shadowCoord.w;

    real attenuation;
    real shadowStrength = shadowParams.x;

    // Quality levels are only for platforms requiring strict static branches
    #if defined(_SHADOWS_SOFT_LOW)
        attenuation = SampleShadowmapFilteredLowQuality(TEXTURE2D_SHADOW_ARGS(ShadowMap, sampler_ShadowMap), shadowCoord, samplingData);
    #elif defined(_SHADOWS_SOFT_MEDIUM)
        attenuation = SampleShadowmapFilteredMediumQuality(TEXTURE2D_SHADOW_ARGS(ShadowMap, sampler_ShadowMap), shadowCoord, samplingData);
    #elif defined(_SHADOWS_SOFT_HIGH)
        attenuation = SampleShadowmapFilteredHighQuality(TEXTURE2D_SHADOW_ARGS(ShadowMap, sampler_ShadowMap), shadowCoord, samplingData);
    #elif defined(_SHADOWS_SOFT)
        if (shadowParams.y > SOFT_SHADOW_QUALITY_OFF)
        {
            attenuation = SampleShadowmapFiltered(TEXTURE2D_SHADOW_ARGS(ShadowMap, sampler_ShadowMap), shadowCoord, samplingData);
        }
        else
        {
            attenuation = real(SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, shadowCoord.xyz));
        }
    #else
        attenuation = real(SAMPLE_TEXTURE2D_SHADOW(ShadowMap, sampler_ShadowMap, shadowCoord.xyz));
    #endif

    attenuation = LerpWhiteTo(attenuation, shadowStrength);

    // Shadow coords that fall out of the light frustum volume must always return attenuation 1.0
    // TODO: We could use branch here to save some perf on some platforms.
    return BEYOND_SHADOW_FAR(shadowCoord) ? 1.0 : attenuation;
}

half ComputeCascadeIndex(float3 positionWS)
{
    float3 fromCenter0 = positionWS - _CascadeShadowSplitSpheres0.xyz;
    float3 fromCenter1 = positionWS - _CascadeShadowSplitSpheres1.xyz;
    float3 fromCenter2 = positionWS - _CascadeShadowSplitSpheres2.xyz;
    float3 fromCenter3 = positionWS - _CascadeShadowSplitSpheres3.xyz;
    float4 distances2 = float4(dot(fromCenter0, fromCenter0), dot(fromCenter1, fromCenter1), dot(fromCenter2, fromCenter2), dot(fromCenter3, fromCenter3));

    half4 weights = half4(distances2 < _CascadeShadowSplitSphereRadii);
    weights.yzw = saturate(weights.yzw - weights.xyz);

    return half(4.0) - dot(weights, half4(4, 3, 2, 1));
}

float4 TransformWorldToShadowCoord(float3 positionWS)
{
#if defined(_MAIN_LIGHT_SHADOWS_SCREEN) && !defined(_SURFACE_TYPE_TRANSPARENT)
    float4 shadowCoord = float4(ComputeNormalizedDeviceCoordinatesWithZ(positionWS, GetWorldToHClipMatrix()), 1.0);
#else
    #ifdef _MAIN_LIGHT_SHADOWS_CASCADE
        half cascadeIndex = ComputeCascadeIndex(positionWS);
    #else
        half cascadeIndex = half(0.0);
    #endif

    float4 shadowCoord = float4(mul(_MainLightWorldToShadow[cascadeIndex], float4(positionWS, 1.0)).xyz, 0.0);
#endif
    return shadowCoord;
}

half MainLightRealtimeShadow(float4 shadowCoord, half4 shadowParams, ShadowSamplingData shadowSamplingData)
{
    #if !defined(MAIN_LIGHT_CALCULATE_SHADOWS)
        return half(1.0);
    #endif

    #if defined(_MAIN_LIGHT_SHADOWS_SCREEN) && !defined(_SURFACE_TYPE_TRANSPARENT)
        return SampleScreenSpaceShadowmap(shadowCoord);
    #else
        return SampleShadowmap(TEXTURE2D_ARGS(_MainLightShadowmapTexture, sampler_LinearClampCompare), shadowCoord, shadowSamplingData, shadowParams, false);
    #endif
}

half MainLightRealtimeShadow(float4 shadowCoord)
{
    #if !defined(MAIN_LIGHT_CALCULATE_SHADOWS)
        return half(1.0);
    #endif

    return MainLightRealtimeShadow(shadowCoord, GetMainLightShadowParams(), GetMainLightShadowSamplingData());
}

// returns 0.0 if position is in light's shadow
// returns 1.0 if position is in light
half AdditionalLightRealtimeShadow(int lightIndex, float3 positionWS, half3 lightDirection, half4 shadowParams, ShadowSamplingData shadowSamplingData)
{
    #if defined(ADDITIONAL_LIGHT_CALCULATE_SHADOWS)
        int shadowSliceIndex = shadowParams.w;
        if (shadowSliceIndex < 0)
            return 1.0;

        half isPointLight = shadowParams.z;

        UNITY_BRANCH
        if (isPointLight)
        {
            // This is a point light, we have to find out which shadow slice to sample from
            const int cubeFaceOffset = CubeMapFaceID(-lightDirection);
            shadowSliceIndex += cubeFaceOffset;
        }

        #if USE_STRUCTURED_BUFFER_FOR_LIGHT_DATA
            float4 shadowCoord = mul(_AdditionalLightsWorldToShadow_SSBO[shadowSliceIndex], float4(positionWS, 1.0));
        #else
            float4 shadowCoord = mul(_AdditionalLightsWorldToShadow[shadowSliceIndex], float4(positionWS, 1.0));
        #endif

        return SampleShadowmap(TEXTURE2D_ARGS(_AdditionalLightsShadowmapTexture, sampler_LinearClampCompare), shadowCoord, shadowSamplingData, shadowParams, true);
    #else
        return half(1.0);
    #endif
}

half AdditionalLightRealtimeShadow(int lightIndex, float3 positionWS, half3 lightDirection)
{
    #if !defined(ADDITIONAL_LIGHT_CALCULATE_SHADOWS)
        return half(1.0);
    #endif

    return AdditionalLightRealtimeShadow(lightIndex, positionWS, lightDirection, GetAdditionalLightShadowParams(lightIndex), GetAdditionalLightShadowSamplingData(lightIndex));
}

half GetMainLightShadowFade(float3 positionWS)
{
    float3 camToPixel = positionWS - _WorldSpaceCameraPos;
    float distanceCamToPixel2 = dot(camToPixel, camToPixel);

    float fade = saturate(distanceCamToPixel2 * float(_MainLightShadowParams.z) + float(_MainLightShadowParams.w));
    return half(fade);
}

half GetAdditionalLightShadowFade(float3 positionWS)
{
    #if defined(ADDITIONAL_LIGHT_CALCULATE_SHADOWS)
        float3 camToPixel = positionWS - _WorldSpaceCameraPos;
        float distanceCamToPixel2 = dot(camToPixel, camToPixel);

        float fade = saturate(distanceCamToPixel2 * float(_AdditionalShadowFadeParams.x) + float(_AdditionalShadowFadeParams.y));
        return half(fade);
    #else
        return half(1.0);
    #endif
}

half MixRealtimeAndBakedShadows(half realtimeShadow, half bakedShadow, half shadowFade)
{
#if defined(LIGHTMAP_SHADOW_MIXING)
    return min(lerp(realtimeShadow, 1, shadowFade), bakedShadow);
#else
    return lerp(realtimeShadow, bakedShadow, shadowFade);
#endif
}

half BakedShadow(half4 shadowMask, half4 occlusionProbeChannels, half4 shadowParams)
{
    // Here occlusionProbeChannels used as mask selector to select shadows in shadowMask
    // If occlusionProbeChannels all components are zero we use default baked shadow value 1.0
    // This code is optimized for mobile platforms:
    // half bakedShadow = any(occlusionProbeChannels) ? dot(shadowMask, occlusionProbeChannels) : 1.0h;
    half bakedShadow = half(1.0) + dot(shadowMask - half(1.0), occlusionProbeChannels);
    bakedShadow = LerpWhiteTo(bakedShadow, shadowParams.x);

    return bakedShadow;
}

half MainLightShadow(float4 shadowCoord, float3 positionWS, half4 shadowMask, half4 occlusionProbeChannels)
{
    half4 shadowParams = GetMainLightShadowParams();
    half realtimeShadow = MainLightRealtimeShadow(shadowCoord, shadowParams, GetMainLightShadowSamplingData());

    #ifdef CALCULATE_BAKED_SHADOWS
        half bakedShadow = BakedShadow(shadowMask, occlusionProbeChannels, shadowParams);
    #else
        half bakedShadow = half(1.0);
    #endif

    #ifdef MAIN_LIGHT_CALCULATE_SHADOWS
        half shadowFade = GetMainLightShadowFade(positionWS);
    #else
        half shadowFade = half(1.0);
    #endif

    return MixRealtimeAndBakedShadows(realtimeShadow, bakedShadow, shadowFade);
}

half AdditionalLightShadow(int lightIndex, float3 positionWS, half3 lightDirection, half4 shadowMask, half4 occlusionProbeChannels)
{
    half4 shadowParams = GetAdditionalLightShadowParams(lightIndex);
    ShadowSamplingData samplingData = GetAdditionalLightShadowSamplingData(lightIndex);
    half realtimeShadow = AdditionalLightRealtimeShadow(lightIndex, positionWS, lightDirection, shadowParams, samplingData);

    #ifdef CALCULATE_BAKED_SHADOWS
        // This fading of the baked shadow using the light's shadow strength parameter needs
        // to be guarded against the Real-Time Shadow keyword as _AdditionalShadowParams is
        // only included in URP Shaders and updated when real time additional shadows are enabled.
        #ifndef ADDITIONAL_LIGHT_CALCULATE_SHADOWS
            shadowParams.x = half(1.0);
        #endif
        half bakedShadow = BakedShadow(shadowMask, occlusionProbeChannels, shadowParams);
    #else
        half bakedShadow = half(1.0);
    #endif

    #ifdef ADDITIONAL_LIGHT_CALCULATE_SHADOWS
        half shadowFade = GetAdditionalLightShadowFade(positionWS);
    #else
        half shadowFade = half(1.0);
    #endif

    return MixRealtimeAndBakedShadows(realtimeShadow, bakedShadow, shadowFade);
}

float4 GetShadowCoord(VertexPositionInputs vertexInput)
{
#if defined(_MAIN_LIGHT_SHADOWS_SCREEN) && !defined(_SURFACE_TYPE_TRANSPARENT)
    return ComputeScreenPos(vertexInput.positionCS);
#else
    return TransformWorldToShadowCoord(vertexInput.positionWS);
#endif
}

float3 ApplyShadowBias(float3 positionWS, float3 normalWS, float3 lightDirection)
{
    float invNdotL = 1.0 - saturate(dot(lightDirection, normalWS));
    float scale = invNdotL * _ShadowBias.y;

    // normal bias is negative since we want to apply an inset normal offset
    positionWS = lightDirection * _ShadowBias.xxx + positionWS;
    positionWS = normalWS * scale.xxx + positionWS;
    return positionWS;
}

float4 ApplyShadowClamping(float4 positionCS)
{
    #if UNITY_REVERSED_Z
        float clamped = min(positionCS.z, positionCS.w * UNITY_NEAR_CLIP_VALUE);
    #else
        float clamped = max(positionCS.z, positionCS.w * UNITY_NEAR_CLIP_VALUE);
    #endif

    // The current implementation of vertex clamping in Universal RP is the same as in Unity Built-In RP.
    // We follow the same convention in Universal RP where it's only enabled for Directional Lights
    // (see: Shadows.cpp::RenderShadowMaps() #L2161-L2162)
    // (see: Shadows.cpp::RenderShadowMaps() #L2086-L2102)
    // (see: Shadows.cpp::PrepareStateForShadowMap() #L1685-L1686)
    positionCS.z = lerp(positionCS.z, clamped, IsDirectionalLight());

    return positionCS;
}

///////////////////////////////////////////////////////////////////////////////
// Deprecated                                                                 /
///////////////////////////////////////////////////////////////////////////////

// Renamed -> _MainLightShadowParams
#define _MainLightShadowData _MainLightShadowParams

// Deprecated: Use GetMainLightShadowFade or GetAdditionalLightShadowFade instead.
float GetShadowFade(float3 positionWS)
{
    float3 camToPixel = positionWS - _WorldSpaceCameraPos;
    float distanceCamToPixel2 = dot(camToPixel, camToPixel);

    float fade = saturate(distanceCamToPixel2 * float(_MainLightShadowParams.z) + float(_MainLightShadowParams.w));
    return fade * fade;
}

// Deprecated: Use GetShadowFade instead.
float ApplyShadowFade(float shadowAttenuation, float3 positionWS)
{
    float fade = GetShadowFade(positionWS);
    return shadowAttenuation + (1 - shadowAttenuation) * fade * fade;
}

// Deprecated: Use GetMainLightShadowParams instead.
half GetMainLightShadowStrength()
{
    return half(_MainLightShadowData.x);
}

// Deprecated: Use GetAdditionalLightShadowParams instead.
half GetAdditionalLightShadowStrenth(int lightIndex)
{
    #if defined(ADDITIONAL_LIGHT_CALCULATE_SHADOWS)
        #if USE_STRUCTURED_BUFFER_FOR_LIGHT_DATA
            return half(_AdditionalShadowParams_SSBO[lightIndex].x);
        #else
            return half(_AdditionalShadowParams[lightIndex].x);
        #endif
    #else
        return half(1.0);
    #endif
}

// Deprecated: Use SampleShadowmap that takes shadowParams instead of strength.
real SampleShadowmap(float4 shadowCoord, TEXTURE2D_SHADOW_PARAM(ShadowMap, sampler_ShadowMap), ShadowSamplingData samplingData, half shadowStrength, bool isPerspectiveProjection = true)
{
    half4 shadowParams = half4(shadowStrength, 1.0, 0.0, 0.0);
    return SampleShadowmap(TEXTURE2D_SHADOW_ARGS(ShadowMap, sampler_ShadowMap), shadowCoord, samplingData, shadowParams, isPerspectiveProjection);
}

// Deprecated: Use AdditionalLightRealtimeShadow(int lightIndex, float3 positionWS, half3 lightDirection) in Shadows.hlsl instead, as it supports Point Light shadows
half AdditionalLightRealtimeShadow(int lightIndex, float3 positionWS)
{
    return AdditionalLightRealtimeShadow(lightIndex, positionWS, half3(1, 0, 0));
}

// Deprecated: Use BakedShadow(half4 shadowMask, half4 occlusionProbeChannels, half4 shadowParams) as it supports shadowStrength from the light
half BakedShadow(half4 shadowMask, half4 occlusionProbeChannels)
{
    #ifndef CALCULATE_BAKED_SHADOWS
        return half(1.0);
    #endif

    return BakedShadow(shadowMask, occlusionProbeChannels, half4(1,0,0,0));
}

#endif
```
