---
title: "(Generated Code) <URP>/Shaders/DepthOnlyPass.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/DepthOnlyPass.hlsl`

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
| Macro | `UNIVERSAL_DEPTH_ONLY_PASS_INCLUDED` | 2 | [go](#mc-universal-depth-only-pass-included-l2) |
| Struct | `Attributes` | 9 | [go](#st-attributes-l9) |
| Struct | `Varyings` | 16 | [go](#st-varyings-l16) |
| Function | `DepthOnlyVertex` | 26 | [go](#fn-depthonlyvertex-l26) |
| Function | `DepthOnlyFragment` | 40 | [go](#fn-depthonlyfragment-l40) |

## Definitions

<a id="mc-universal-depth-only-pass-included-l2"></a>
### Macro: `UNIVERSAL_DEPTH_ONLY_PASS_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_DEPTH_ONLY_PASS_INCLUDED`

<a id="st-attributes-l9"></a>
### Struct: `Attributes`

- line: 9
- snippet: `struct Attributes`

<a id="st-varyings-l16"></a>
### Struct: `Varyings`

- line: 16
- snippet: `struct Varyings`

<a id="fn-depthonlyvertex-l26"></a>
### Function: `DepthOnlyVertex`

- line: 26
- snippet: `Varyings DepthOnlyVertex(Attributes input)`

<a id="fn-depthonlyfragment-l40"></a>
### Function: `DepthOnlyFragment`

- line: 40
- snippet: `half DepthOnlyFragment(Varyings input) : SV_TARGET`

## Code

```hlsl
#ifndef UNIVERSAL_DEPTH_ONLY_PASS_INCLUDED
#define UNIVERSAL_DEPTH_ONLY_PASS_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#if defined(LOD_FADE_CROSSFADE)
    #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/LODCrossFade.hlsl"
#endif

struct Attributes
{
    float4 position     : POSITION;
    float2 texcoord     : TEXCOORD0;
    UNITY_VERTEX_INPUT_INSTANCE_ID
};

struct Varyings
{
    #if defined(_ALPHATEST_ON)
        float2 uv       : TEXCOORD0;
    #endif
    float4 positionCS   : SV_POSITION;
    UNITY_VERTEX_INPUT_INSTANCE_ID
    UNITY_VERTEX_OUTPUT_STEREO
};

Varyings DepthOnlyVertex(Attributes input)
{
    Varyings output = (Varyings)0;
    UNITY_SETUP_INSTANCE_ID(input);
    UNITY_TRANSFER_INSTANCE_ID(input, output);
    UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output);

    #if defined(_ALPHATEST_ON)
        output.uv = TRANSFORM_TEX(input.texcoord, _BaseMap);
    #endif
    output.positionCS = TransformObjectToHClip(input.position.xyz);
    return output;
}

half DepthOnlyFragment(Varyings input) : SV_TARGET
{
    UNITY_SETUP_INSTANCE_ID(input);
    UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);

    #if defined(_ALPHATEST_ON)
        Alpha(SampleAlbedoAlpha(input.uv, TEXTURE2D_ARGS(_BaseMap, sampler_BaseMap)).a, _BaseColor, _Cutoff);
    #endif

    #if defined(LOD_FADE_CROSSFADE)
        LODFadeCrossFade(input.positionCS);
    #endif

    return input.positionCS.z;
}
#endif
```
