---
title: "(Generated Code) <URP>/ShaderLibrary/DeclareOpaqueTexture.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/DeclareOpaqueTexture.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 20
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_DECLARE_OPAQUE_TEXTURE_INCLUDED` | 2 | [go](#mc-unity-declare-opaque-texture-included-l2) |
| Function | `SampleSceneColor` | 10 | [go](#fn-samplescenecolor-l10) |
| Function | `LoadSceneColor` | 16 | [go](#fn-loadscenecolor-l16) |

## Definitions

<a id="mc-unity-declare-opaque-texture-included-l2"></a>
### Macro: `UNITY_DECLARE_OPAQUE_TEXTURE_INCLUDED`

- line: 2
- snippet: `#define UNITY_DECLARE_OPAQUE_TEXTURE_INCLUDED`

<a id="fn-samplescenecolor-l10"></a>
### Function: `SampleSceneColor`

- line: 10
- snippet: `float3 SampleSceneColor(float2 uv)`

<a id="fn-loadscenecolor-l16"></a>
### Function: `LoadSceneColor`

- line: 16
- snippet: `float3 LoadSceneColor(uint2 uv)`

## Code

```hlsl
#ifndef UNITY_DECLARE_OPAQUE_TEXTURE_INCLUDED
#define UNITY_DECLARE_OPAQUE_TEXTURE_INCLUDED
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/DynamicScalingClamping.hlsl"

TEXTURE2D_X(_CameraOpaqueTexture);
SAMPLER(sampler_CameraOpaqueTexture);  //NOTE: Configured at runtime by copy color, can be point or bilinear.
float4 _CameraOpaqueTexture_TexelSize;

float3 SampleSceneColor(float2 uv)
{
    uv = ClampAndScaleUVForBilinear(UnityStereoTransformScreenSpaceTex(uv), _CameraOpaqueTexture_TexelSize.xy);
    return SAMPLE_TEXTURE2D_X(_CameraOpaqueTexture, sampler_CameraOpaqueTexture, uv).rgb;
}

float3 LoadSceneColor(uint2 uv)
{
    return LOAD_TEXTURE2D_X(_CameraOpaqueTexture, uv).rgb;
}
#endif
```
