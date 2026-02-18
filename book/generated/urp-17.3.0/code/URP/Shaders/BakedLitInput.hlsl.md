---
title: "(Generated Code) <URP>/Shaders/BakedLitInput.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/BakedLitInput.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 54
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_BAKEDLIT_INPUT_INCLUDED` | 2 | [go](#mc-universal-bakedlit-input-included-l2) |
| Function | `SetupDOTSBakedLitMaterialPropertyCaches` | 34 | [go](#fn-setupdotsbakedlitmaterialpropertycaches-l34) |
| Macro | `UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES` | 44 | [go](#mc-unity-setup-dots-material-property-caches-l44) |
| Macro | `_BaseColor` | 46 | [go](#mc-basecolor-l46) |
| Macro | `_Cutoff` | 47 | [go](#mc-cutoff-l47) |
| Macro | `_Glossiness` | 48 | [go](#mc-glossiness-l48) |
| Macro | `_Metallic` | 49 | [go](#mc-metallic-l49) |
| Macro | `_Surface` | 50 | [go](#mc-surface-l50) |

## Definitions

<a id="mc-universal-bakedlit-input-included-l2"></a>
### Macro: `UNIVERSAL_BAKEDLIT_INPUT_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_BAKEDLIT_INPUT_INCLUDED`

<a id="fn-setupdotsbakedlitmaterialpropertycaches-l34"></a>
### Function: `SetupDOTSBakedLitMaterialPropertyCaches`

- line: 34
- snippet: `void SetupDOTSBakedLitMaterialPropertyCaches()`

<a id="mc-unity-setup-dots-material-property-caches-l44"></a>
### Macro: `UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES`

- line: 44
- snippet: `#define UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES() SetupDOTSBakedLitMaterialPropertyCaches()`

<a id="mc-basecolor-l46"></a>
### Macro: `_BaseColor`

- line: 46
- snippet: `#define _BaseColor          unity_DOTS_Sampled_BaseColor`

<a id="mc-cutoff-l47"></a>
### Macro: `_Cutoff`

- line: 47
- snippet: `#define _Cutoff             unity_DOTS_Sampled_Cutoff`

<a id="mc-glossiness-l48"></a>
### Macro: `_Glossiness`

- line: 48
- snippet: `#define _Glossiness         unity_DOTS_Sampled_Glossiness`

<a id="mc-metallic-l49"></a>
### Macro: `_Metallic`

- line: 49
- snippet: `#define _Metallic           unity_DOTS_Sampled_Metallic`

<a id="mc-surface-l50"></a>
### Macro: `_Surface`

- line: 50
- snippet: `#define _Surface            unity_DOTS_Sampled_Surface`

## Code

```hlsl
#ifndef UNIVERSAL_BAKEDLIT_INPUT_INCLUDED
#define UNIVERSAL_BAKEDLIT_INPUT_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceInput.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/DebugMipmapStreamingMacros.hlsl"

CBUFFER_START(UnityPerMaterial)
    float4 _BaseMap_ST;
    float4 _BaseMap_TexelSize;
    half4 _BaseColor;
    half _Cutoff;
    half _Glossiness;
    half _Metallic;
    half _Surface;
    UNITY_TEXTURE_STREAMING_DEBUG_VARS;
CBUFFER_END

#ifdef UNITY_DOTS_INSTANCING_ENABLED

UNITY_DOTS_INSTANCING_START(MaterialPropertyMetadata)
    UNITY_DOTS_INSTANCED_PROP(float4, _BaseColor)
    UNITY_DOTS_INSTANCED_PROP(float , _Cutoff)
    UNITY_DOTS_INSTANCED_PROP(float , _Glossiness)
    UNITY_DOTS_INSTANCED_PROP(float , _Metallic)
    UNITY_DOTS_INSTANCED_PROP(float , _Surface)
UNITY_DOTS_INSTANCING_END(MaterialPropertyMetadata)

static float4 unity_DOTS_Sampled_BaseColor;
static float  unity_DOTS_Sampled_Cutoff;
static float  unity_DOTS_Sampled_Glossiness;
static float  unity_DOTS_Sampled_Metallic;
static float  unity_DOTS_Sampled_Surface;

void SetupDOTSBakedLitMaterialPropertyCaches()
{
    unity_DOTS_Sampled_BaseColor  = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float4, _BaseColor);
    unity_DOTS_Sampled_Cutoff     = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float , _Cutoff);
    unity_DOTS_Sampled_Glossiness = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float , _Glossiness);
    unity_DOTS_Sampled_Metallic   = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float , _Metallic);
    unity_DOTS_Sampled_Surface    = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float , _Surface);
}

#undef UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES
#define UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES() SetupDOTSBakedLitMaterialPropertyCaches()

#define _BaseColor          unity_DOTS_Sampled_BaseColor
#define _Cutoff             unity_DOTS_Sampled_Cutoff
#define _Glossiness         unity_DOTS_Sampled_Glossiness
#define _Metallic           unity_DOTS_Sampled_Metallic
#define _Surface            unity_DOTS_Sampled_Surface

#endif

#endif
```
