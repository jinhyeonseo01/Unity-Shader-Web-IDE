---
title: "(Generated Code) <URP>/Shaders/SimpleLitInput.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/SimpleLitInput.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 92
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_SIMPLE_LIT_INPUT_INCLUDED` | 2 | [go](#mc-universal-simple-lit-input-included-l2) |
| Function | `SetupDOTSSimpleLitMaterialPropertyCaches` | 34 | [go](#fn-setupdotssimplelitmaterialpropertycaches-l34) |
| Macro | `UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES` | 44 | [go](#mc-unity-setup-dots-material-property-caches-l44) |
| Macro | `_BaseColor` | 46 | [go](#mc-basecolor-l46) |
| Macro | `_SpecColor` | 47 | [go](#mc-speccolor-l47) |
| Macro | `_EmissionColor` | 48 | [go](#mc-emissioncolor-l48) |
| Macro | `_Cutoff` | 49 | [go](#mc-cutoff-l49) |
| Macro | `_Surface` | 50 | [go](#mc-surface-l50) |
| Function | `SampleSpecularSmoothness` | 56 | [go](#fn-samplespecularsmoothness-l56) |
| Function | `InitializeSimpleLitSurfaceData` | 72 | [go](#fn-initializesimplelitsurfacedata-l72) |

## Definitions

<a id="mc-universal-simple-lit-input-included-l2"></a>
### Macro: `UNIVERSAL_SIMPLE_LIT_INPUT_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_SIMPLE_LIT_INPUT_INCLUDED`

<a id="fn-setupdotssimplelitmaterialpropertycaches-l34"></a>
### Function: `SetupDOTSSimpleLitMaterialPropertyCaches`

- line: 34
- snippet: `void SetupDOTSSimpleLitMaterialPropertyCaches()`

<a id="mc-unity-setup-dots-material-property-caches-l44"></a>
### Macro: `UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES`

- line: 44
- snippet: `#define UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES() SetupDOTSSimpleLitMaterialPropertyCaches()`

<a id="mc-basecolor-l46"></a>
### Macro: `_BaseColor`

- line: 46
- snippet: `#define _BaseColor          unity_DOTS_Sampled_BaseColor`

<a id="mc-speccolor-l47"></a>
### Macro: `_SpecColor`

- line: 47
- snippet: `#define _SpecColor          unity_DOTS_Sampled_SpecColor`

<a id="mc-emissioncolor-l48"></a>
### Macro: `_EmissionColor`

- line: 48
- snippet: `#define _EmissionColor      unity_DOTS_Sampled_EmissionColor`

<a id="mc-cutoff-l49"></a>
### Macro: `_Cutoff`

- line: 49
- snippet: `#define _Cutoff             unity_DOTS_Sampled_Cutoff`

<a id="mc-surface-l50"></a>
### Macro: `_Surface`

- line: 50
- snippet: `#define _Surface            unity_DOTS_Sampled_Surface`

<a id="fn-samplespecularsmoothness-l56"></a>
### Function: `SampleSpecularSmoothness`

- line: 56
- snippet: `half4 SampleSpecularSmoothness(float2 uv, half alpha, half4 specColor, TEXTURE2D_PARAM(specMap, sampler_specMap))`

<a id="fn-initializesimplelitsurfacedata-l72"></a>
### Function: `InitializeSimpleLitSurfaceData`

- line: 72
- snippet: `inline void InitializeSimpleLitSurfaceData(float2 uv, out SurfaceData outSurfaceData)`

## Code

```hlsl
#ifndef UNIVERSAL_SIMPLE_LIT_INPUT_INCLUDED
#define UNIVERSAL_SIMPLE_LIT_INPUT_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceInput.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/DebugMipmapStreamingMacros.hlsl"

CBUFFER_START(UnityPerMaterial)
    float4 _BaseMap_ST;
    float4 _BaseMap_TexelSize;
    half4 _BaseColor;
    half4 _SpecColor;
    half4 _EmissionColor;
    half _Cutoff;
    half _Surface;
    UNITY_TEXTURE_STREAMING_DEBUG_VARS;
CBUFFER_END

#ifdef UNITY_DOTS_INSTANCING_ENABLED
UNITY_DOTS_INSTANCING_START(MaterialPropertyMetadata)
    UNITY_DOTS_INSTANCED_PROP(float4, _BaseColor)
    UNITY_DOTS_INSTANCED_PROP(float4, _SpecColor)
    UNITY_DOTS_INSTANCED_PROP(float4, _EmissionColor)
    UNITY_DOTS_INSTANCED_PROP(float , _Cutoff)
    UNITY_DOTS_INSTANCED_PROP(float , _Surface)
UNITY_DOTS_INSTANCING_END(MaterialPropertyMetadata)

static float4 unity_DOTS_Sampled_BaseColor;
static float4 unity_DOTS_Sampled_SpecColor;
static float4 unity_DOTS_Sampled_EmissionColor;
static float  unity_DOTS_Sampled_Cutoff;
static float  unity_DOTS_Sampled_Surface;

void SetupDOTSSimpleLitMaterialPropertyCaches()
{
    unity_DOTS_Sampled_BaseColor     = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float4 , _BaseColor);
    unity_DOTS_Sampled_SpecColor     = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float4 , _SpecColor);
    unity_DOTS_Sampled_EmissionColor = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float4 , _EmissionColor);
    unity_DOTS_Sampled_Cutoff        = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float  , _Cutoff);
    unity_DOTS_Sampled_Surface       = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float  , _Surface);
}

#undef UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES
#define UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES() SetupDOTSSimpleLitMaterialPropertyCaches()

#define _BaseColor          unity_DOTS_Sampled_BaseColor
#define _SpecColor          unity_DOTS_Sampled_SpecColor
#define _EmissionColor      unity_DOTS_Sampled_EmissionColor
#define _Cutoff             unity_DOTS_Sampled_Cutoff
#define _Surface            unity_DOTS_Sampled_Surface

#endif

TEXTURE2D(_SpecGlossMap);       SAMPLER(sampler_SpecGlossMap);

half4 SampleSpecularSmoothness(float2 uv, half alpha, half4 specColor, TEXTURE2D_PARAM(specMap, sampler_specMap))
{
    half4 specularSmoothness = half4(0, 0, 0, 1);
#ifdef _SPECGLOSSMAP
    specularSmoothness = SAMPLE_TEXTURE2D(specMap, sampler_specMap, uv) * specColor;
#elif defined(_SPECULAR_COLOR)
    specularSmoothness = specColor;
#endif

#ifdef _GLOSSINESS_FROM_BASE_ALPHA
    specularSmoothness.a = alpha;
#endif

    return specularSmoothness;
}

inline void InitializeSimpleLitSurfaceData(float2 uv, out SurfaceData outSurfaceData)
{
    outSurfaceData = (SurfaceData)0;

    half4 albedoAlpha = SampleAlbedoAlpha(uv, TEXTURE2D_ARGS(_BaseMap, sampler_BaseMap));
    outSurfaceData.alpha = albedoAlpha.a * _BaseColor.a;
    outSurfaceData.alpha = AlphaDiscard(outSurfaceData.alpha, _Cutoff);

    outSurfaceData.albedo = albedoAlpha.rgb * _BaseColor.rgb;
    outSurfaceData.albedo = AlphaModulate(outSurfaceData.albedo, outSurfaceData.alpha);

    half4 specularSmoothness = SampleSpecularSmoothness(uv, outSurfaceData.alpha, _SpecColor, TEXTURE2D_ARGS(_SpecGlossMap, sampler_SpecGlossMap));
    outSurfaceData.metallic = 0.0; // unused
    outSurfaceData.specular = specularSmoothness.rgb;
    outSurfaceData.smoothness = specularSmoothness.a;
    outSurfaceData.normalTS = SampleNormal(uv, TEXTURE2D_ARGS(_BumpMap, sampler_BumpMap));
    outSurfaceData.occlusion = 1.0;
    outSurfaceData.emission = SampleEmission(uv, _EmissionColor.rgb, TEXTURE2D_ARGS(_EmissionMap, sampler_EmissionMap));
}

#endif
```
