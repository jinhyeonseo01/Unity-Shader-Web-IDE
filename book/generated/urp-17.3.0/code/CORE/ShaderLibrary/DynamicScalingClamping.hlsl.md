---
title: "(Generated Code) <CORE>/ShaderLibrary/DynamicScalingClamping.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/DynamicScalingClamping.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 55
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_DYNAMIC_SCALING_CLAMPING_INCLUDED` | 2 | [go](#mc-unity-dynamic-scaling-clamping-included-l2) |
| Function | `ClampUV` | 6 | [go](#fn-clampuv-l6) |
| Function | `ClampUV` | 12 | [go](#fn-clampuv-l12) |
| Function | `ClampAndScaleUV` | 17 | [go](#fn-clampandscaleuv-l17) |
| Function | `ClampAndScaleUV` | 23 | [go](#fn-clampandscaleuv-l23) |
| Function | `ClampUVForBilinear` | 29 | [go](#fn-clampuvforbilinear-l29) |
| Function | `ClampUVForBilinear` | 34 | [go](#fn-clampuvforbilinear-l34) |
| Function | `ClampAndScaleUVForBilinear` | 39 | [go](#fn-clampandscaleuvforbilinear-l39) |
| Function | `ClampAndScaleUVForBilinear` | 45 | [go](#fn-clampandscaleuvforbilinear-l45) |
| Function | `ClampAndScaleUVForPoint` | 50 | [go](#fn-clampandscaleuvforpoint-l50) |

## Definitions

<a id="mc-unity-dynamic-scaling-clamping-included-l2"></a>
### Macro: `UNITY_DYNAMIC_SCALING_CLAMPING_INCLUDED`

- line: 2
- snippet: `#define UNITY_DYNAMIC_SCALING_CLAMPING_INCLUDED`

<a id="fn-clampuv-l6"></a>
### Function: `ClampUV`

- line: 6
- snippet: `float2 ClampUV(float2 UV, float2 texelSize, float numberOfTexels, float2 scale)`

<a id="fn-clampuv-l12"></a>
### Function: `ClampUV`

- line: 12
- snippet: `float2 ClampUV(float2 UV, float2 texelSize, float numberOfTexels)`

<a id="fn-clampandscaleuv-l17"></a>
### Function: `ClampAndScaleUV`

- line: 17
- snippet: `float2 ClampAndScaleUV(float2 UV, float2 texelSize, float numberOfTexels, float2 scale)`

<a id="fn-clampandscaleuv-l23"></a>
### Function: `ClampAndScaleUV`

- line: 23
- snippet: `float2 ClampAndScaleUV(float2 UV, float2 texelSize, float numberOfTexels)`

<a id="fn-clampuvforbilinear-l29"></a>
### Function: `ClampUVForBilinear`

- line: 29
- snippet: `float2 ClampUVForBilinear(float2 UV, float2 texelSize)`

<a id="fn-clampuvforbilinear-l34"></a>
### Function: `ClampUVForBilinear`

- line: 34
- snippet: `float2 ClampUVForBilinear(float2 UV)`

<a id="fn-clampandscaleuvforbilinear-l39"></a>
### Function: `ClampAndScaleUVForBilinear`

- line: 39
- snippet: `float2 ClampAndScaleUVForBilinear(float2 UV, float2 texelSize)`

<a id="fn-clampandscaleuvforbilinear-l45"></a>
### Function: `ClampAndScaleUVForBilinear`

- line: 45
- snippet: `float2 ClampAndScaleUVForBilinear(float2 UV)`

<a id="fn-clampandscaleuvforpoint-l50"></a>
### Function: `ClampAndScaleUVForPoint`

- line: 50
- snippet: `float2 ClampAndScaleUVForPoint(float2 UV)`

## Code

```hlsl
#ifndef UNITY_DYNAMIC_SCALING_CLAMPING_INCLUDED
#define UNITY_DYNAMIC_SCALING_CLAMPING_INCLUDED

// Functions to clamp UVs to use when RTHandle system is used.

float2 ClampUV(float2 UV, float2 texelSize, float numberOfTexels, float2 scale)
{
    float2 maxCoord = scale - numberOfTexels * texelSize;
    return min(UV, maxCoord);
}

float2 ClampUV(float2 UV, float2 texelSize, float numberOfTexels)
{
    return ClampUV(UV, texelSize, numberOfTexels, _RTHandleScale.xy);
}

float2 ClampAndScaleUV(float2 UV, float2 texelSize, float numberOfTexels, float2 scale)
{
    float2 maxCoord = 1.0f - numberOfTexels * texelSize;
    return min(UV, maxCoord) * scale;
}

float2 ClampAndScaleUV(float2 UV, float2 texelSize, float numberOfTexels)
{
    return ClampAndScaleUV(UV, texelSize, numberOfTexels, _RTHandleScale.xy);
}

// This is assuming half a texel offset in the clamp.
float2 ClampUVForBilinear(float2 UV, float2 texelSize)
{
    return ClampUV(UV, texelSize, 0.5f);
}

float2 ClampUVForBilinear(float2 UV)
{
    return ClampUV(UV, _ScreenSize.zw, 0.5f);
}

float2 ClampAndScaleUVForBilinear(float2 UV, float2 texelSize)
{
    return ClampAndScaleUV(UV, texelSize, 0.5f);
}

// This is assuming full screen buffer and half a texel offset for the clamping.
float2 ClampAndScaleUVForBilinear(float2 UV)
{
    return ClampAndScaleUV(UV, _ScreenSize.zw, 0.5f);
}

float2 ClampAndScaleUVForPoint(float2 UV)
{
    return min(UV, 1.0f) * _RTHandleScale.xy;
}

#endif
```
