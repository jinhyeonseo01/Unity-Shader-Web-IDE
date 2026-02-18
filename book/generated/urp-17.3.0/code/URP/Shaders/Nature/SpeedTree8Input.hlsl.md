---
title: "(Generated Code) <URP>/Shaders/Nature/SpeedTree8Input.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/Nature/SpeedTree8Input.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 71
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_SPEEDTREE8_INPUT_INCLUDED` | 2 | [go](#mc-universal-speedtree8-input-included-l2) |
| Macro | `_NORMALMAP` | 5 | [go](#mc-normalmap-l5) |
| Macro | `_ALPHATEST_ON` | 8 | [go](#mc-alphatest-on-l8) |
| Macro | `SPEEDTREE_Y_UP` | 15 | [go](#mc-speedtree-y-up-l15) |
| Macro | `SPEEDTREE_8_WIND` | 16 | [go](#mc-speedtree-8-wind-l16) |
| Macro | `GEOM_TYPE_BRANCH` | 62 | [go](#mc-geom-type-branch-l62) |
| Macro | `GEOM_TYPE_FROND` | 63 | [go](#mc-geom-type-frond-l63) |
| Macro | `GEOM_TYPE_LEAF` | 64 | [go](#mc-geom-type-leaf-l64) |
| Macro | `GEOM_TYPE_FACINGLEAF` | 65 | [go](#mc-geom-type-facingleaf-l65) |
| Macro | `_Surface` | 67 | [go](#mc-surface-l67) |

## Definitions

<a id="mc-universal-speedtree8-input-included-l2"></a>
### Macro: `UNIVERSAL_SPEEDTREE8_INPUT_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_SPEEDTREE8_INPUT_INCLUDED`

<a id="mc-normalmap-l5"></a>
### Macro: `_NORMALMAP`

- line: 5
- snippet: `#define _NORMALMAP`

<a id="mc-alphatest-on-l8"></a>
### Macro: `_ALPHATEST_ON`

- line: 8
- snippet: `#define _ALPHATEST_ON`

<a id="mc-speedtree-y-up-l15"></a>
### Macro: `SPEEDTREE_Y_UP`

- line: 15
- snippet: `#define SPEEDTREE_Y_UP`

<a id="mc-speedtree-8-wind-l16"></a>
### Macro: `SPEEDTREE_8_WIND`

- line: 16
- snippet: `#define SPEEDTREE_8_WIND 1`

<a id="mc-geom-type-branch-l62"></a>
### Macro: `GEOM_TYPE_BRANCH`

- line: 62
- snippet: `#define GEOM_TYPE_BRANCH 0`

<a id="mc-geom-type-frond-l63"></a>
### Macro: `GEOM_TYPE_FROND`

- line: 63
- snippet: `#define GEOM_TYPE_FROND 1`

<a id="mc-geom-type-leaf-l64"></a>
### Macro: `GEOM_TYPE_LEAF`

- line: 64
- snippet: `#define GEOM_TYPE_LEAF 2`

<a id="mc-geom-type-facingleaf-l65"></a>
### Macro: `GEOM_TYPE_FACINGLEAF`

- line: 65
- snippet: `#define GEOM_TYPE_FACINGLEAF 3`

<a id="mc-surface-l67"></a>
### Macro: `_Surface`

- line: 67
- snippet: `#define _Surface 0.0 // Speed Trees are always opaque`

## Code

```hlsl
#ifndef UNIVERSAL_SPEEDTREE8_INPUT_INCLUDED
#define UNIVERSAL_SPEEDTREE8_INPUT_INCLUDED

#ifdef EFFECT_BUMP
    #define _NORMALMAP
#endif

#define _ALPHATEST_ON

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceInput.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/DebugMipmapStreamingMacros.hlsl"

#if defined(ENABLE_WIND) && !defined(_WINDQUALITY_NONE)
    #define SPEEDTREE_Y_UP
    #define SPEEDTREE_8_WIND 1
    #include "SpeedTreeWind.cginc"
    UNITY_INSTANCING_BUFFER_START(STWind)
        UNITY_DEFINE_INSTANCED_PROP(float, _GlobalWindTime)
    UNITY_INSTANCING_BUFFER_END(STWind)
#endif

half4 _Color;
int _TwoSided;

#ifdef SCENESELECTIONPASS
    int _ObjectId;
    int _PassValue;
#endif

TEXTURE2D(_MainTex);
SAMPLER(sampler_MainTex);
float4 _MainTex_TexelSize;

#ifdef EFFECT_EXTRA_TEX
    sampler2D _ExtraTex;
#else
    half _Glossiness;
    half _Metallic;
#endif

#ifdef EFFECT_HUE_VARIATION
    half4 _HueVariationColor;
#endif

#ifdef EFFECT_BILLBOARD
    half _BillboardShadowFade;
#endif

#ifdef EFFECT_SUBSURFACE
    sampler2D _SubsurfaceTex;
    half4 _SubsurfaceColor;
    half _SubsurfaceIndirect;
#endif

// Shadow Casting Light geometric parameters. These variables are used when applying the shadow Normal Bias and are set by UnityEngine.Rendering.Universal.ShadowUtils.SetupShadowCasterConstantBuffer in com.unity.render-pipelines.universal/Runtime/ShadowUtils.cs
// For Directional lights, _LightDirection is used when applying shadow Normal Bias.
// For Spot lights and Point lights, _LightPosition is used to compute the actual light direction because it is different at each shadow caster geometry vertex.
float3 _LightDirection;
float3 _LightPosition;

#define GEOM_TYPE_BRANCH 0
#define GEOM_TYPE_FROND 1
#define GEOM_TYPE_LEAF 2
#define GEOM_TYPE_FACINGLEAF 3

#define _Surface 0.0 // Speed Trees are always opaque

UNITY_TEXTURE_STREAMING_DEBUG_VARS;

#endif
```
