---
title: "(Generated Code) <URP>/Shaders/LitInput.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/LitInput.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 291
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_LIT_INPUT_INCLUDED` | 2 | [go](#mc-universal-lit-input-included-l2) |
| Macro | `_DETAIL` | 12 | [go](#mc-detail-l12) |
| Function | `SetupDOTSLitMaterialPropertyCaches` | 84 | [go](#fn-setupdotslitmaterialpropertycaches-l84) |
| Macro | `UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES` | 103 | [go](#mc-unity-setup-dots-material-property-caches-l103) |
| Macro | `_BaseColor` | 105 | [go](#mc-basecolor-l105) |
| Macro | `_SpecColor` | 106 | [go](#mc-speccolor-l106) |
| Macro | `_EmissionColor` | 107 | [go](#mc-emissioncolor-l107) |
| Macro | `_Cutoff` | 108 | [go](#mc-cutoff-l108) |
| Macro | `_Smoothness` | 109 | [go](#mc-smoothness-l109) |
| Macro | `_Metallic` | 110 | [go](#mc-metallic-l110) |
| Macro | `_BumpScale` | 111 | [go](#mc-bumpscale-l111) |
| Macro | `_Parallax` | 112 | [go](#mc-parallax-l112) |
| Macro | `_OcclusionStrength` | 113 | [go](#mc-occlusionstrength-l113) |
| Macro | `_ClearCoatMask` | 114 | [go](#mc-clearcoatmask-l114) |
| Macro | `_ClearCoatSmoothness` | 115 | [go](#mc-clearcoatsmoothness-l115) |
| Macro | `_DetailAlbedoMapScale` | 116 | [go](#mc-detailalbedomapscale-l116) |
| Macro | `_DetailNormalMapScale` | 117 | [go](#mc-detailnormalmapscale-l117) |
| Macro | `_Surface` | 118 | [go](#mc-surface-l118) |
| Macro | `SAMPLE_METALLICSPECULAR` | 132 | [go](#mc-sample-metallicspecular-l132) |
| Macro | `SAMPLE_METALLICSPECULAR` | 134 | [go](#mc-sample-metallicspecular-l134) |
| Function | `SampleMetallicSpecGloss` | 137 | [go](#fn-samplemetallicspecgloss-l137) |
| Function | `SampleOcclusion` | 165 | [go](#fn-sampleocclusion-l165) |
| Function | `SampleClearCoat` | 179 | [go](#fn-sampleclearcoat-l179) |
| Function | `ApplyPerPixelDisplacement` | 194 | [go](#fn-applyperpixeldisplacement-l194) |
| Function | `ScaleDetailAlbedo` | 204 | [go](#fn-scaledetailalbedo-l204) |
| Function | `ApplyDetailAlbedo` | 215 | [go](#fn-applydetailalbedo-l215) |
| Function | `ApplyDetailNormal` | 233 | [go](#fn-applydetailnormal-l233) |
| Function | `InitializeStandardLitSurfaceData` | 252 | [go](#fn-initializestandardlitsurfacedata-l252) |

## Definitions

<a id="mc-universal-lit-input-included-l2"></a>
### Macro: `UNIVERSAL_LIT_INPUT_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_LIT_INPUT_INCLUDED`

<a id="mc-detail-l12"></a>
### Macro: `_DETAIL`

- line: 12
- snippet: `#define _DETAIL`

<a id="fn-setupdotslitmaterialpropertycaches-l84"></a>
### Function: `SetupDOTSLitMaterialPropertyCaches`

- line: 84
- snippet: `void SetupDOTSLitMaterialPropertyCaches()`

<a id="mc-unity-setup-dots-material-property-caches-l103"></a>
### Macro: `UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES`

- line: 103
- snippet: `#define UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES() SetupDOTSLitMaterialPropertyCaches()`

<a id="mc-basecolor-l105"></a>
### Macro: `_BaseColor`

- line: 105
- snippet: `#define _BaseColor              unity_DOTS_Sampled_BaseColor`

<a id="mc-speccolor-l106"></a>
### Macro: `_SpecColor`

- line: 106
- snippet: `#define _SpecColor              unity_DOTS_Sampled_SpecColor`

<a id="mc-emissioncolor-l107"></a>
### Macro: `_EmissionColor`

- line: 107
- snippet: `#define _EmissionColor          unity_DOTS_Sampled_EmissionColor`

<a id="mc-cutoff-l108"></a>
### Macro: `_Cutoff`

- line: 108
- snippet: `#define _Cutoff                 unity_DOTS_Sampled_Cutoff`

<a id="mc-smoothness-l109"></a>
### Macro: `_Smoothness`

- line: 109
- snippet: `#define _Smoothness             unity_DOTS_Sampled_Smoothness`

<a id="mc-metallic-l110"></a>
### Macro: `_Metallic`

- line: 110
- snippet: `#define _Metallic               unity_DOTS_Sampled_Metallic`

<a id="mc-bumpscale-l111"></a>
### Macro: `_BumpScale`

- line: 111
- snippet: `#define _BumpScale              unity_DOTS_Sampled_BumpScale`

<a id="mc-parallax-l112"></a>
### Macro: `_Parallax`

- line: 112
- snippet: `#define _Parallax               unity_DOTS_Sampled_Parallax`

<a id="mc-occlusionstrength-l113"></a>
### Macro: `_OcclusionStrength`

- line: 113
- snippet: `#define _OcclusionStrength      unity_DOTS_Sampled_OcclusionStrength`

<a id="mc-clearcoatmask-l114"></a>
### Macro: `_ClearCoatMask`

- line: 114
- snippet: `#define _ClearCoatMask          unity_DOTS_Sampled_ClearCoatMask`

<a id="mc-clearcoatsmoothness-l115"></a>
### Macro: `_ClearCoatSmoothness`

- line: 115
- snippet: `#define _ClearCoatSmoothness    unity_DOTS_Sampled_ClearCoatSmoothness`

<a id="mc-detailalbedomapscale-l116"></a>
### Macro: `_DetailAlbedoMapScale`

- line: 116
- snippet: `#define _DetailAlbedoMapScale   unity_DOTS_Sampled_DetailAlbedoMapScale`

<a id="mc-detailnormalmapscale-l117"></a>
### Macro: `_DetailNormalMapScale`

- line: 117
- snippet: `#define _DetailNormalMapScale   unity_DOTS_Sampled_DetailNormalMapScale`

<a id="mc-surface-l118"></a>
### Macro: `_Surface`

- line: 118
- snippet: `#define _Surface                unity_DOTS_Sampled_Surface`

<a id="mc-sample-metallicspecular-l132"></a>
### Macro: `SAMPLE_METALLICSPECULAR`

- line: 132
- snippet: `#define SAMPLE_METALLICSPECULAR(uv) SAMPLE_TEXTURE2D(_SpecGlossMap, sampler_SpecGlossMap, uv)`

<a id="mc-sample-metallicspecular-l134"></a>
### Macro: `SAMPLE_METALLICSPECULAR`

- line: 134
- snippet: `#define SAMPLE_METALLICSPECULAR(uv) SAMPLE_TEXTURE2D(_MetallicGlossMap, sampler_MetallicGlossMap, uv)`

<a id="fn-samplemetallicspecgloss-l137"></a>
### Function: `SampleMetallicSpecGloss`

- line: 137
- snippet: `half4 SampleMetallicSpecGloss(float2 uv, half albedoAlpha)`

<a id="fn-sampleocclusion-l165"></a>
### Function: `SampleOcclusion`

- line: 165
- snippet: `half SampleOcclusion(float2 uv)`

<a id="fn-sampleclearcoat-l179"></a>
### Function: `SampleClearCoat`

- line: 179
- snippet: `half2 SampleClearCoat(float2 uv)`

<a id="fn-applyperpixeldisplacement-l194"></a>
### Function: `ApplyPerPixelDisplacement`

- line: 194
- snippet: `void ApplyPerPixelDisplacement(half3 viewDirTS, inout float2 uv)`

<a id="fn-scaledetailalbedo-l204"></a>
### Function: `ScaleDetailAlbedo`

- line: 204
- snippet: `half3 ScaleDetailAlbedo(half3 detailAlbedo, half scale)`

<a id="fn-applydetailalbedo-l215"></a>
### Function: `ApplyDetailAlbedo`

- line: 215
- snippet: `half3 ApplyDetailAlbedo(float2 detailUv, half3 albedo, half detailMask)`

<a id="fn-applydetailnormal-l233"></a>
### Function: `ApplyDetailNormal`

- line: 233
- snippet: `half3 ApplyDetailNormal(float2 detailUv, half3 normalTS, half detailMask)`

<a id="fn-initializestandardlitsurfacedata-l252"></a>
### Function: `InitializeStandardLitSurfaceData`

- line: 252
- snippet: `inline void InitializeStandardLitSurfaceData(float2 uv, out SurfaceData outSurfaceData)`

## Code

```hlsl
#ifndef UNIVERSAL_LIT_INPUT_INCLUDED
#define UNIVERSAL_LIT_INPUT_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/CommonMaterial.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceInput.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/ParallaxMapping.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DBuffer.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/DebugMipmapStreamingMacros.hlsl"

#if defined(_DETAIL_MULX2) || defined(_DETAIL_SCALED)
#define _DETAIL
#endif

// NOTE: Do not ifdef the properties here as SRP batcher can not handle different layouts.
CBUFFER_START(UnityPerMaterial)
float4 _BaseMap_ST;
float4 _BaseMap_TexelSize;
float4 _DetailAlbedoMap_ST;
half4 _BaseColor;
half4 _SpecColor;
half4 _EmissionColor;
half _Cutoff;
half _Smoothness;
half _Metallic;
half _BumpScale;
half _Parallax;
half _OcclusionStrength;
half _ClearCoatMask;
half _ClearCoatSmoothness;
half _DetailAlbedoMapScale;
half _DetailNormalMapScale;
half _Surface;
UNITY_TEXTURE_STREAMING_DEBUG_VARS;
CBUFFER_END

// NOTE: Do not ifdef the properties for dots instancing, but ifdef the actual usage.
// Otherwise you might break CPU-side as property constant-buffer offsets change per variant.
// NOTE: Dots instancing is orthogonal to the constant buffer above.
#ifdef UNITY_DOTS_INSTANCING_ENABLED

UNITY_DOTS_INSTANCING_START(MaterialPropertyMetadata)
    UNITY_DOTS_INSTANCED_PROP(float4, _BaseColor)
    UNITY_DOTS_INSTANCED_PROP(float4, _SpecColor)
    UNITY_DOTS_INSTANCED_PROP(float4, _EmissionColor)
    UNITY_DOTS_INSTANCED_PROP(float , _Cutoff)
    UNITY_DOTS_INSTANCED_PROP(float , _Smoothness)
    UNITY_DOTS_INSTANCED_PROP(float , _Metallic)
    UNITY_DOTS_INSTANCED_PROP(float , _BumpScale)
    UNITY_DOTS_INSTANCED_PROP(float , _Parallax)
    UNITY_DOTS_INSTANCED_PROP(float , _OcclusionStrength)
    UNITY_DOTS_INSTANCED_PROP(float , _ClearCoatMask)
    UNITY_DOTS_INSTANCED_PROP(float , _ClearCoatSmoothness)
    UNITY_DOTS_INSTANCED_PROP(float , _DetailAlbedoMapScale)
    UNITY_DOTS_INSTANCED_PROP(float , _DetailNormalMapScale)
    UNITY_DOTS_INSTANCED_PROP(float , _Surface)
UNITY_DOTS_INSTANCING_END(MaterialPropertyMetadata)

// Here, we want to avoid overriding a property like e.g. _BaseColor with something like this:
// #define _BaseColor UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float4, _BaseColor0)
//
// It would be simpler, but it can cause the compiler to regenerate the property loading code for each use of _BaseColor.
//
// To avoid this, the property loads are cached in some static values at the beginning of the shader.
// The properties such as _BaseColor are then overridden so that it expand directly to the static value like this:
// #define _BaseColor unity_DOTS_Sampled_BaseColor
//
// This simple fix happened to improve GPU performances by ~10% on Meta Quest 2 with URP on some scenes.
static float4 unity_DOTS_Sampled_BaseColor;
static float4 unity_DOTS_Sampled_SpecColor;
static float4 unity_DOTS_Sampled_EmissionColor;
static float  unity_DOTS_Sampled_Cutoff;
static float  unity_DOTS_Sampled_Smoothness;
static float  unity_DOTS_Sampled_Metallic;
static float  unity_DOTS_Sampled_BumpScale;
static float  unity_DOTS_Sampled_Parallax;
static float  unity_DOTS_Sampled_OcclusionStrength;
static float  unity_DOTS_Sampled_ClearCoatMask;
static float  unity_DOTS_Sampled_ClearCoatSmoothness;
static float  unity_DOTS_Sampled_DetailAlbedoMapScale;
static float  unity_DOTS_Sampled_DetailNormalMapScale;
static float  unity_DOTS_Sampled_Surface;

void SetupDOTSLitMaterialPropertyCaches()
{
    unity_DOTS_Sampled_BaseColor            = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float4, _BaseColor);
    unity_DOTS_Sampled_SpecColor            = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float4, _SpecColor);
    unity_DOTS_Sampled_EmissionColor        = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float4, _EmissionColor);
    unity_DOTS_Sampled_Cutoff               = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float , _Cutoff);
    unity_DOTS_Sampled_Smoothness           = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float , _Smoothness);
    unity_DOTS_Sampled_Metallic             = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float , _Metallic);
    unity_DOTS_Sampled_BumpScale            = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float , _BumpScale);
    unity_DOTS_Sampled_Parallax             = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float , _Parallax);
    unity_DOTS_Sampled_OcclusionStrength    = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float , _OcclusionStrength);
    unity_DOTS_Sampled_ClearCoatMask        = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float , _ClearCoatMask);
    unity_DOTS_Sampled_ClearCoatSmoothness  = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float , _ClearCoatSmoothness);
    unity_DOTS_Sampled_DetailAlbedoMapScale = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float , _DetailAlbedoMapScale);
    unity_DOTS_Sampled_DetailNormalMapScale = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float , _DetailNormalMapScale);
    unity_DOTS_Sampled_Surface              = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float , _Surface);
}

#undef UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES
#define UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES() SetupDOTSLitMaterialPropertyCaches()

#define _BaseColor              unity_DOTS_Sampled_BaseColor
#define _SpecColor              unity_DOTS_Sampled_SpecColor
#define _EmissionColor          unity_DOTS_Sampled_EmissionColor
#define _Cutoff                 unity_DOTS_Sampled_Cutoff
#define _Smoothness             unity_DOTS_Sampled_Smoothness
#define _Metallic               unity_DOTS_Sampled_Metallic
#define _BumpScale              unity_DOTS_Sampled_BumpScale
#define _Parallax               unity_DOTS_Sampled_Parallax
#define _OcclusionStrength      unity_DOTS_Sampled_OcclusionStrength
#define _ClearCoatMask          unity_DOTS_Sampled_ClearCoatMask
#define _ClearCoatSmoothness    unity_DOTS_Sampled_ClearCoatSmoothness
#define _DetailAlbedoMapScale   unity_DOTS_Sampled_DetailAlbedoMapScale
#define _DetailNormalMapScale   unity_DOTS_Sampled_DetailNormalMapScale
#define _Surface                unity_DOTS_Sampled_Surface

#endif

TEXTURE2D(_ParallaxMap);        SAMPLER(sampler_ParallaxMap);
TEXTURE2D(_OcclusionMap);       SAMPLER(sampler_OcclusionMap);
TEXTURE2D(_DetailMask);         SAMPLER(sampler_DetailMask);
TEXTURE2D(_DetailAlbedoMap);    SAMPLER(sampler_DetailAlbedoMap);
TEXTURE2D(_DetailNormalMap);    SAMPLER(sampler_DetailNormalMap);
TEXTURE2D(_MetallicGlossMap);   SAMPLER(sampler_MetallicGlossMap);
TEXTURE2D(_SpecGlossMap);       SAMPLER(sampler_SpecGlossMap);
TEXTURE2D(_ClearCoatMap);       SAMPLER(sampler_ClearCoatMap);

#ifdef _SPECULAR_SETUP
    #define SAMPLE_METALLICSPECULAR(uv) SAMPLE_TEXTURE2D(_SpecGlossMap, sampler_SpecGlossMap, uv)
#else
    #define SAMPLE_METALLICSPECULAR(uv) SAMPLE_TEXTURE2D(_MetallicGlossMap, sampler_MetallicGlossMap, uv)
#endif

half4 SampleMetallicSpecGloss(float2 uv, half albedoAlpha)
{
    half4 specGloss;

#ifdef _METALLICSPECGLOSSMAP
    specGloss = half4(SAMPLE_METALLICSPECULAR(uv));
    #ifdef _SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A
        specGloss.a = albedoAlpha * _Smoothness;
    #else
        specGloss.a *= _Smoothness;
    #endif
#else // _METALLICSPECGLOSSMAP
    #if _SPECULAR_SETUP
        specGloss.rgb = _SpecColor.rgb;
    #else
        specGloss.rgb = _Metallic.rrr;
    #endif

    #ifdef _SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A
        specGloss.a = albedoAlpha * _Smoothness;
    #else
        specGloss.a = _Smoothness;
    #endif
#endif

    return specGloss;
}

half SampleOcclusion(float2 uv)
{
    #ifdef _OCCLUSIONMAP
        half occ = SAMPLE_TEXTURE2D(_OcclusionMap, sampler_OcclusionMap, uv).g;
        return LerpWhiteTo(occ, _OcclusionStrength);
    #else
        return half(1.0);
    #endif
}


// Returns clear coat parameters
// .x/.r == mask
// .y/.g == smoothness
half2 SampleClearCoat(float2 uv)
{
#if defined(_CLEARCOAT) || defined(_CLEARCOATMAP)
    half2 clearCoatMaskSmoothness = half2(_ClearCoatMask, _ClearCoatSmoothness);

#if defined(_CLEARCOATMAP)
    clearCoatMaskSmoothness *= SAMPLE_TEXTURE2D(_ClearCoatMap, sampler_ClearCoatMap, uv).rg;
#endif

    return clearCoatMaskSmoothness;
#else
    return half2(0.0, 1.0);
#endif  // _CLEARCOAT
}

void ApplyPerPixelDisplacement(half3 viewDirTS, inout float2 uv)
{
#if defined(_PARALLAXMAP)
    uv += ParallaxMapping(TEXTURE2D_ARGS(_ParallaxMap, sampler_ParallaxMap), viewDirTS, _Parallax, uv);
#endif
}

// Used for scaling detail albedo. Main features:
// - Depending if detailAlbedo brightens or darkens, scale magnifies effect.
// - No effect is applied if detailAlbedo is 0.5.
half3 ScaleDetailAlbedo(half3 detailAlbedo, half scale)
{
    // detailAlbedo = detailAlbedo * 2.0h - 1.0h;
    // detailAlbedo *= _DetailAlbedoMapScale;
    // detailAlbedo = detailAlbedo * 0.5h + 0.5h;
    // return detailAlbedo * 2.0f;

    // A bit more optimized
    return half(2.0) * detailAlbedo * scale - scale + half(1.0);
}

half3 ApplyDetailAlbedo(float2 detailUv, half3 albedo, half detailMask)
{
#if defined(_DETAIL)
    half3 detailAlbedo = SAMPLE_TEXTURE2D(_DetailAlbedoMap, sampler_DetailAlbedoMap, detailUv).rgb;

    // In order to have same performance as builtin, we do scaling only if scale is not 1.0 (Scaled version has 6 additional instructions)
#if defined(_DETAIL_SCALED)
    detailAlbedo = ScaleDetailAlbedo(detailAlbedo, _DetailAlbedoMapScale);
#else
    detailAlbedo = half(2.0) * detailAlbedo;
#endif

    return albedo * LerpWhiteTo(detailAlbedo, detailMask);
#else
    return albedo;
#endif
}

half3 ApplyDetailNormal(float2 detailUv, half3 normalTS, half detailMask)
{
#if defined(_DETAIL)
#if BUMP_SCALE_NOT_SUPPORTED
    half3 detailNormalTS = UnpackNormal(SAMPLE_TEXTURE2D(_DetailNormalMap, sampler_DetailNormalMap, detailUv));
#else
    half3 detailNormalTS = UnpackNormalScale(SAMPLE_TEXTURE2D(_DetailNormalMap, sampler_DetailNormalMap, detailUv), _DetailNormalMapScale);
#endif

    // With UNITY_NO_DXT5nm unpacked vector is not normalized for BlendNormalRNM
    // For visual consistancy we going to do in all cases
    detailNormalTS = normalize(detailNormalTS);

    return lerp(normalTS, BlendNormalRNM(normalTS, detailNormalTS), detailMask); // todo: detailMask should lerp the angle of the quaternion rotation, not the normals
#else
    return normalTS;
#endif
}

inline void InitializeStandardLitSurfaceData(float2 uv, out SurfaceData outSurfaceData)
{
    half4 albedoAlpha = SampleAlbedoAlpha(uv, TEXTURE2D_ARGS(_BaseMap, sampler_BaseMap));
    outSurfaceData.alpha = Alpha(albedoAlpha.a, _BaseColor, _Cutoff);

    half4 specGloss = SampleMetallicSpecGloss(uv, albedoAlpha.a);
    outSurfaceData.albedo = albedoAlpha.rgb * _BaseColor.rgb;
    outSurfaceData.albedo = AlphaModulate(outSurfaceData.albedo, outSurfaceData.alpha);

#if _SPECULAR_SETUP
    outSurfaceData.metallic = half(1.0);
    outSurfaceData.specular = specGloss.rgb;
#else
    outSurfaceData.metallic = specGloss.r;
    outSurfaceData.specular = half3(0.0, 0.0, 0.0);
#endif

    outSurfaceData.smoothness = specGloss.a;
    outSurfaceData.normalTS = SampleNormal(uv, TEXTURE2D_ARGS(_BumpMap, sampler_BumpMap), _BumpScale);
    outSurfaceData.occlusion = SampleOcclusion(uv);
    outSurfaceData.emission = SampleEmission(uv, _EmissionColor.rgb, TEXTURE2D_ARGS(_EmissionMap, sampler_EmissionMap));

#if defined(_CLEARCOAT) || defined(_CLEARCOATMAP)
    half2 clearCoat = SampleClearCoat(uv);
    outSurfaceData.clearCoatMask       = clearCoat.r;
    outSurfaceData.clearCoatSmoothness = clearCoat.g;
#else
    outSurfaceData.clearCoatMask       = half(0.0);
    outSurfaceData.clearCoatSmoothness = half(0.0);
#endif

#if defined(_DETAIL)
    half detailMask = SAMPLE_TEXTURE2D(_DetailMask, sampler_DetailMask, uv).a;
    float2 detailUv = uv * _DetailAlbedoMap_ST.xy + _DetailAlbedoMap_ST.zw;
    outSurfaceData.albedo = ApplyDetailAlbedo(detailUv, outSurfaceData.albedo, detailMask);
    outSurfaceData.normalTS = ApplyDetailNormal(detailUv, outSurfaceData.normalTS, detailMask);
#endif
}

#endif // UNIVERSAL_INPUT_SURFACE_PBR_INCLUDED
```
