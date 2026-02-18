---
title: "(Generated Code) <CORE>/ShaderLibrary/ParallaxMapping.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/ParallaxMapping.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 52
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_PARALLAX_MAPPING_INCLUDED` | 2 | [go](#mc-universal-parallax-mapping-included-l2) |
| Function | `GetViewDirectionTangentSpace` | 5 | [go](#fn-getviewdirectiontangentspace-l5) |
| Function | `ParallaxOffset1Step` | 30 | [go](#fn-parallaxoffset1step-l30) |
| Function | `ParallaxMapping` | 39 | [go](#fn-parallaxmapping-l39) |
| Function | `ParallaxMappingChannel` | 46 | [go](#fn-parallaxmappingchannel-l46) |

## Definitions

<a id="mc-universal-parallax-mapping-included-l2"></a>
### Macro: `UNIVERSAL_PARALLAX_MAPPING_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_PARALLAX_MAPPING_INCLUDED`

<a id="fn-getviewdirectiontangentspace-l5"></a>
### Function: `GetViewDirectionTangentSpace`

- line: 5
- snippet: `half3 GetViewDirectionTangentSpace(half4 tangentWS, half3 normalWS, half3 viewDirWS)`

<a id="fn-parallaxoffset1step-l30"></a>
### Function: `ParallaxOffset1Step`

- line: 30
- snippet: `half2 ParallaxOffset1Step(half height, half amplitude, half3 viewDirTS)`

<a id="fn-parallaxmapping-l39"></a>
### Function: `ParallaxMapping`

- line: 39
- snippet: `float2 ParallaxMapping(TEXTURE2D_PARAM(heightMap, sampler_heightMap), half3 viewDirTS, half scale, float2 uv)`

<a id="fn-parallaxmappingchannel-l46"></a>
### Function: `ParallaxMappingChannel`

- line: 46
- snippet: `float2 ParallaxMappingChannel(TEXTURE2D_PARAM(heightMap, sampler_heightMap), half3 viewDirTS, half scale, float2 uv, int channel)`

## Code

```hlsl
#ifndef UNIVERSAL_PARALLAX_MAPPING_INCLUDED
#define UNIVERSAL_PARALLAX_MAPPING_INCLUDED

// Return view direction in tangent space, make sure tangentWS.w is already multiplied by GetOddNegativeScale()
half3 GetViewDirectionTangentSpace(half4 tangentWS, half3 normalWS, half3 viewDirWS)
{
    // must use interpolated tangent, bitangent and normal before they are normalized in the pixel shader.
    half3 unnormalizedNormalWS = normalWS;
    const half renormFactor = 1.0 / length(unnormalizedNormalWS);

    // use bitangent on the fly like in hdrp
    // IMPORTANT! If we ever support Flip on double sided materials ensure bitangent and tangent are NOT flipped.
    half crossSign = (tangentWS.w > 0.0 ? 1.0 : -1.0); // we do not need to multiple GetOddNegativeScale() here, as it is done in vertex shader
    half3 bitang = crossSign * cross(normalWS.xyz, tangentWS.xyz);

    half3 WorldSpaceNormal = renormFactor * normalWS.xyz;       // we want a unit length Normal Vector node in shader graph

    // to preserve mikktspace compliance we use same scale renormFactor as was used on the normal.
    // This is explained in section 2.2 in "surface gradient based bump mapping framework"
    half3 WorldSpaceTangent = renormFactor * tangentWS.xyz;
    half3 WorldSpaceBiTangent = renormFactor * bitang;

    half3x3 tangentSpaceTransform = half3x3(WorldSpaceTangent, WorldSpaceBiTangent, WorldSpaceNormal);
    half3 viewDirTS = mul(tangentSpaceTransform, viewDirWS);

    return viewDirTS;
}

#ifndef BUILTIN_TARGET_API
half2 ParallaxOffset1Step(half height, half amplitude, half3 viewDirTS)
{
    height = height * amplitude - amplitude / 2.0;
    half3 v = normalize(viewDirTS);
    v.z += 0.42;
    return height * (v.xy / v.z);
}
#endif

float2 ParallaxMapping(TEXTURE2D_PARAM(heightMap, sampler_heightMap), half3 viewDirTS, half scale, float2 uv)
{
    half h = SAMPLE_TEXTURE2D(heightMap, sampler_heightMap, uv).g;
    float2 offset = ParallaxOffset1Step(h, scale, viewDirTS);
    return offset;
}

float2 ParallaxMappingChannel(TEXTURE2D_PARAM(heightMap, sampler_heightMap), half3 viewDirTS, half scale, float2 uv, int channel)
{
    half h = SAMPLE_TEXTURE2D(heightMap, sampler_heightMap, uv)[channel];
    float2 offset = ParallaxOffset1Step(h, scale, viewDirTS);
    return offset;
}
#endif // UNIVERSAL_PARALLAX_MAPPING_INCLUDED
```
