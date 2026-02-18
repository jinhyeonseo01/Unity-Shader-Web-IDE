---
title: "(Generated Code) <URP>/ShaderLibrary/DeclareNormalsTexture.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/DeclareNormalsTexture.hlsl`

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
| Macro | `UNITY_DECLARE_NORMALS_TEXTURE_INCLUDED` | 2 | [go](#mc-unity-declare-normals-texture-included-l2) |
| Macro | `sampler_CameraNormalsTexture` | 10 | [go](#mc-sampler-cameranormalstexture-l10) |
| Function | `SampleSceneNormals` | 12 | [go](#fn-samplescenenormals-l12) |
| Function | `SampleSceneNormals` | 26 | [go](#fn-samplescenenormals-l26) |
| Function | `LoadSceneNormals` | 31 | [go](#fn-loadscenenormals-l31) |

## Definitions

<a id="mc-unity-declare-normals-texture-included-l2"></a>
### Macro: `UNITY_DECLARE_NORMALS_TEXTURE_INCLUDED`

- line: 2
- snippet: `#define UNITY_DECLARE_NORMALS_TEXTURE_INCLUDED`

<a id="mc-sampler-cameranormalstexture-l10"></a>
### Macro: `sampler_CameraNormalsTexture`

- line: 10
- snippet: `#define sampler_CameraNormalsTexture sampler_PointClamp`

<a id="fn-samplescenenormals-l12"></a>
### Function: `SampleSceneNormals`

- line: 12
- snippet: `float3 SampleSceneNormals(float2 uv, SAMPLER(samplerParam))`

<a id="fn-samplescenenormals-l26"></a>
### Function: `SampleSceneNormals`

- line: 26
- snippet: `float3 SampleSceneNormals(float2 uv)`

<a id="fn-loadscenenormals-l31"></a>
### Function: `LoadSceneNormals`

- line: 31
- snippet: `float3 LoadSceneNormals(uint2 pixelCoords)`

## Code

```hlsl
#ifndef UNITY_DECLARE_NORMALS_TEXTURE_INCLUDED
#define UNITY_DECLARE_NORMALS_TEXTURE_INCLUDED
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/DynamicScalingClamping.hlsl"

TEXTURE2D_X_FLOAT(_CameraNormalsTexture);
float4 _CameraNormalsTexture_TexelSize;

// 2023.3 Deprecated. This is for backwards compatibility. Remove in the future.
#define sampler_CameraNormalsTexture sampler_PointClamp

float3 SampleSceneNormals(float2 uv, SAMPLER(samplerParam))
{
    uv = ClampAndScaleUVForBilinear(UnityStereoTransformScreenSpaceTex(uv), _CameraNormalsTexture_TexelSize.xy);
    float3 normal = SAMPLE_TEXTURE2D_X(_CameraNormalsTexture, samplerParam, uv).xyz;

    #if defined(_GBUFFER_NORMALS_OCT)
    float2 remappedOctNormalWS = Unpack888ToFloat2(normal); // values between [ 0,  1]
    float2 octNormalWS = remappedOctNormalWS.xy * 2.0 - 1.0;    // values between [-1, +1]
    normal = UnpackNormalOctQuadEncode(octNormalWS);
    #endif

    return normal;
}

float3 SampleSceneNormals(float2 uv)
{
    return SampleSceneNormals(uv, sampler_PointClamp);
}

float3 LoadSceneNormals(uint2 pixelCoords)
{
    float3 normal = LOAD_TEXTURE2D_X(_CameraNormalsTexture, pixelCoords).xyz;

    #if defined(_GBUFFER_NORMALS_OCT)
    float2 remappedOctNormalWS = Unpack888ToFloat2(normal); // values between [ 0,  1]
    float2 octNormalWS = remappedOctNormalWS.xy * 2.0 - 1.0;    // values between [-1, +1]
    normal = UnpackNormalOctQuadEncode(octNormalWS);
    #endif

    return normal;
}
#endif
```
