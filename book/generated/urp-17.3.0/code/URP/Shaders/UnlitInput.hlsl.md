---
title: "(Generated Code) <URP>/Shaders/UnlitInput.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/UnlitInput.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 43
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_UNLIT_INPUT_INCLUDED` | 2 | [go](#mc-universal-unlit-input-included-l2) |
| Function | `SetupDOTSUnlitMaterialPropertyCaches` | 27 | [go](#fn-setupdotsunlitmaterialpropertycaches-l27) |
| Macro | `UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES` | 35 | [go](#mc-unity-setup-dots-material-property-caches-l35) |
| Macro | `_BaseColor` | 37 | [go](#mc-basecolor-l37) |
| Macro | `_Cutoff` | 38 | [go](#mc-cutoff-l38) |
| Macro | `_Surface` | 39 | [go](#mc-surface-l39) |

## Definitions

<a id="mc-universal-unlit-input-included-l2"></a>
### Macro: `UNIVERSAL_UNLIT_INPUT_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_UNLIT_INPUT_INCLUDED`

<a id="fn-setupdotsunlitmaterialpropertycaches-l27"></a>
### Function: `SetupDOTSUnlitMaterialPropertyCaches`

- line: 27
- snippet: `void SetupDOTSUnlitMaterialPropertyCaches()`

<a id="mc-unity-setup-dots-material-property-caches-l35"></a>
### Macro: `UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES`

- line: 35
- snippet: `#define UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES() SetupDOTSUnlitMaterialPropertyCaches()`

<a id="mc-basecolor-l37"></a>
### Macro: `_BaseColor`

- line: 37
- snippet: `#define _BaseColor          unity_DOTS_Sampled_BaseColor`

<a id="mc-cutoff-l38"></a>
### Macro: `_Cutoff`

- line: 38
- snippet: `#define _Cutoff             unity_DOTS_Sampled_Cutoff`

<a id="mc-surface-l39"></a>
### Macro: `_Surface`

- line: 39
- snippet: `#define _Surface            unity_DOTS_Sampled_Surface`

## Code

```hlsl
#ifndef UNIVERSAL_UNLIT_INPUT_INCLUDED
#define UNIVERSAL_UNLIT_INPUT_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceInput.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/DebugMipmapStreamingMacros.hlsl"

CBUFFER_START(UnityPerMaterial)
    float4 _BaseMap_ST;
    float4 _BaseMap_TexelSize;
    half4 _BaseColor;
    half _Cutoff;
    half _Surface;
    UNITY_TEXTURE_STREAMING_DEBUG_VARS;
CBUFFER_END

#ifdef UNITY_DOTS_INSTANCING_ENABLED
UNITY_DOTS_INSTANCING_START(MaterialPropertyMetadata)
    UNITY_DOTS_INSTANCED_PROP(float4, _BaseColor)
    UNITY_DOTS_INSTANCED_PROP(float , _Cutoff)
    UNITY_DOTS_INSTANCED_PROP(float , _Surface)
UNITY_DOTS_INSTANCING_END(MaterialPropertyMetadata)

static float4 unity_DOTS_Sampled_BaseColor;
static float  unity_DOTS_Sampled_Cutoff;
static float  unity_DOTS_Sampled_Surface;

void SetupDOTSUnlitMaterialPropertyCaches()
{
    unity_DOTS_Sampled_BaseColor     = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float4, _BaseColor);
    unity_DOTS_Sampled_Cutoff        = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float , _Cutoff);
    unity_DOTS_Sampled_Surface       = UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(float , _Surface);
}

#undef UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES
#define UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES() SetupDOTSUnlitMaterialPropertyCaches()

#define _BaseColor          unity_DOTS_Sampled_BaseColor
#define _Cutoff             unity_DOTS_Sampled_Cutoff
#define _Surface            unity_DOTS_Sampled_Surface

#endif

#endif
```
