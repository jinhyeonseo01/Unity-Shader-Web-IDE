---
title: "(Generated Code) <URP>/ShaderLibrary/DeclareDepthTexture.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/DeclareDepthTexture.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 27
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_DECLARE_DEPTH_TEXTURE_INCLUDED` | 2 | [go](#mc-unity-declare-depth-texture-included-l2) |
| Macro | `sampler_CameraDepthTexture` | 10 | [go](#mc-sampler-cameradepthtexture-l10) |
| Function | `SampleSceneDepth` | 12 | [go](#fn-samplescenedepth-l12) |
| Function | `SampleSceneDepth` | 18 | [go](#fn-samplescenedepth-l18) |
| Function | `LoadSceneDepth` | 23 | [go](#fn-loadscenedepth-l23) |

## Definitions

<a id="mc-unity-declare-depth-texture-included-l2"></a>
### Macro: `UNITY_DECLARE_DEPTH_TEXTURE_INCLUDED`

- line: 2
- snippet: `#define UNITY_DECLARE_DEPTH_TEXTURE_INCLUDED`

<a id="mc-sampler-cameradepthtexture-l10"></a>
### Macro: `sampler_CameraDepthTexture`

- line: 10
- snippet: `#define sampler_CameraDepthTexture sampler_PointClamp`

<a id="fn-samplescenedepth-l12"></a>
### Function: `SampleSceneDepth`

- line: 12
- snippet: `float SampleSceneDepth(float2 uv, SAMPLER(samplerParam))`

<a id="fn-samplescenedepth-l18"></a>
### Function: `SampleSceneDepth`

- line: 18
- snippet: `float SampleSceneDepth(float2 uv)`

<a id="fn-loadscenedepth-l23"></a>
### Function: `LoadSceneDepth`

- line: 23
- snippet: `float LoadSceneDepth(uint2 pixelCoords)`

## Code

```hlsl
#ifndef UNITY_DECLARE_DEPTH_TEXTURE_INCLUDED
#define UNITY_DECLARE_DEPTH_TEXTURE_INCLUDED
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/DynamicScalingClamping.hlsl"

TEXTURE2D_X_FLOAT(_CameraDepthTexture);
float4 _CameraDepthTexture_TexelSize;

// 2023.3 Deprecated. This is for backwards compatibility. Remove in the future.
#define sampler_CameraDepthTexture sampler_PointClamp

float SampleSceneDepth(float2 uv, SAMPLER(samplerParam))
{
    uv = ClampAndScaleUVForBilinear(UnityStereoTransformScreenSpaceTex(uv), _CameraDepthTexture_TexelSize.xy);
    return SAMPLE_TEXTURE2D_X(_CameraDepthTexture, samplerParam, uv).r;
}

float SampleSceneDepth(float2 uv)
{
    return SampleSceneDepth(uv, sampler_PointClamp);
}

float LoadSceneDepth(uint2 pixelCoords)
{
    return LOAD_TEXTURE2D_X(_CameraDepthTexture, pixelCoords).r;
}
#endif
```
