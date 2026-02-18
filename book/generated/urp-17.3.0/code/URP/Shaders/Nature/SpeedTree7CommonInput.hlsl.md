---
title: "(Generated Code) <URP>/Shaders/Nature/SpeedTree7CommonInput.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/Nature/SpeedTree7CommonInput.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 48
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_SPEEDTREE7COMMON_INPUT_INCLUDED` | 2 | [go](#mc-universal-speedtree7common-input-included-l2) |
| Macro | `_ALPHATEST_ON` | 5 | [go](#mc-alphatest-on-l5) |
| Macro | `_NORMALMAP` | 9 | [go](#mc-normalmap-l9) |
| Macro | `WIND_QUALITY_NONE` | 17 | [go](#mc-wind-quality-none-l17) |
| Macro | `WIND_QUALITY_FASTEST` | 18 | [go](#mc-wind-quality-fastest-l18) |
| Macro | `WIND_QUALITY_FAST` | 19 | [go](#mc-wind-quality-fast-l19) |
| Macro | `WIND_QUALITY_BETTER` | 20 | [go](#mc-wind-quality-better-l20) |
| Macro | `WIND_QUALITY_BEST` | 21 | [go](#mc-wind-quality-best-l21) |
| Macro | `WIND_QUALITY_PALM` | 22 | [go](#mc-wind-quality-palm-l22) |
| Macro | `SPEEDTREE_8_WIND` | 26 | [go](#mc-speedtree-8-wind-l26) |

## Definitions

<a id="mc-universal-speedtree7common-input-included-l2"></a>
### Macro: `UNIVERSAL_SPEEDTREE7COMMON_INPUT_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_SPEEDTREE7COMMON_INPUT_INCLUDED`

<a id="mc-alphatest-on-l5"></a>
### Macro: `_ALPHATEST_ON`

- line: 5
- snippet: `#define _ALPHATEST_ON`

<a id="mc-normalmap-l9"></a>
### Macro: `_NORMALMAP`

- line: 9
- snippet: `#define _NORMALMAP`

<a id="mc-wind-quality-none-l17"></a>
### Macro: `WIND_QUALITY_NONE`

- line: 17
- snippet: `#define WIND_QUALITY_NONE       0`

<a id="mc-wind-quality-fastest-l18"></a>
### Macro: `WIND_QUALITY_FASTEST`

- line: 18
- snippet: `#define WIND_QUALITY_FASTEST    1`

<a id="mc-wind-quality-fast-l19"></a>
### Macro: `WIND_QUALITY_FAST`

- line: 19
- snippet: `#define WIND_QUALITY_FAST       2`

<a id="mc-wind-quality-better-l20"></a>
### Macro: `WIND_QUALITY_BETTER`

- line: 20
- snippet: `#define WIND_QUALITY_BETTER     3`

<a id="mc-wind-quality-best-l21"></a>
### Macro: `WIND_QUALITY_BEST`

- line: 21
- snippet: `#define WIND_QUALITY_BEST       4`

<a id="mc-wind-quality-palm-l22"></a>
### Macro: `WIND_QUALITY_PALM`

- line: 22
- snippet: `#define WIND_QUALITY_PALM       5`

<a id="mc-speedtree-8-wind-l26"></a>
### Macro: `SPEEDTREE_8_WIND`

- line: 26
- snippet: `#define SPEEDTREE_8_WIND 1 // v7 & v8 use the same shader wind code`

## Code

```hlsl
#ifndef UNIVERSAL_SPEEDTREE7COMMON_INPUT_INCLUDED
#define UNIVERSAL_SPEEDTREE7COMMON_INPUT_INCLUDED

#if defined(SPEEDTREE_ALPHATEST)
#define _ALPHATEST_ON
#endif

#ifdef EFFECT_BUMP
    #define _NORMALMAP
#endif

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceInput.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/DebugMipmapStreamingMacros.hlsl"

#ifdef ENABLE_WIND
    #define WIND_QUALITY_NONE       0
    #define WIND_QUALITY_FASTEST    1
    #define WIND_QUALITY_FAST       2
    #define WIND_QUALITY_BETTER     3
    #define WIND_QUALITY_BEST       4
    #define WIND_QUALITY_PALM       5

    uniform half _WindQuality;

    #define SPEEDTREE_8_WIND 1 // v7 & v8 use the same shader wind code
    #include "SpeedTreeWind.cginc"
#endif

TEXTURE2D(_MainTex);
SAMPLER(sampler_MainTex);
float4 _MainTex_TexelSize;

#ifdef EFFECT_HUE_VARIATION
    half4 _HueVariation;
#endif

half4 _Color;

// Shadow Casting Light geometric parameters. These variables are used when applying the shadow Normal Bias and are set by UnityEngine.Rendering.Universal.ShadowUtils.SetupShadowCasterConstantBuffer in com.unity.render-pipelines.universal/Runtime/ShadowUtils.cs
// For Directional lights, _LightDirection is used when applying shadow Normal Bias.
// For Spot lights and Point lights, _LightPosition is used to compute the actual light direction because it is different at each shadow caster geometry vertex.
float3 _LightDirection;
float3 _LightPosition;

UNITY_TEXTURE_STREAMING_DEBUG_VARS;

#endif
```
