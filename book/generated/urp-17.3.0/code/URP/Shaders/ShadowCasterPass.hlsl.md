---
title: "(Generated Code) <URP>/Shaders/ShadowCasterPass.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/ShadowCasterPass.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 78
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_SHADOW_CASTER_PASS_INCLUDED` | 2 | [go](#mc-universal-shadow-caster-pass-included-l2) |
| Struct | `Attributes` | 16 | [go](#st-attributes-l16) |
| Struct | `Varyings` | 24 | [go](#st-varyings-l24) |
| Function | `GetShadowPositionHClip` | 33 | [go](#fn-getshadowpositionhclip-l33) |
| Function | `ShadowPassVertex` | 49 | [go](#fn-shadowpassvertex-l49) |
| Function | `ShadowPassFragment` | 63 | [go](#fn-shadowpassfragment-l63) |

## Definitions

<a id="mc-universal-shadow-caster-pass-included-l2"></a>
### Macro: `UNIVERSAL_SHADOW_CASTER_PASS_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_SHADOW_CASTER_PASS_INCLUDED`

<a id="st-attributes-l16"></a>
### Struct: `Attributes`

- line: 16
- snippet: `struct Attributes`

<a id="st-varyings-l24"></a>
### Struct: `Varyings`

- line: 24
- snippet: `struct Varyings`

<a id="fn-getshadowpositionhclip-l33"></a>
### Function: `GetShadowPositionHClip`

- line: 33
- snippet: `float4 GetShadowPositionHClip(Attributes input)`

<a id="fn-shadowpassvertex-l49"></a>
### Function: `ShadowPassVertex`

- line: 49
- snippet: `Varyings ShadowPassVertex(Attributes input)`

<a id="fn-shadowpassfragment-l63"></a>
### Function: `ShadowPassFragment`

- line: 63
- snippet: `half4 ShadowPassFragment(Varyings input) : SV_TARGET`

## Code

```hlsl
#ifndef UNIVERSAL_SHADOW_CASTER_PASS_INCLUDED
#define UNIVERSAL_SHADOW_CASTER_PASS_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Shadows.hlsl"
#if defined(LOD_FADE_CROSSFADE)
    #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/LODCrossFade.hlsl"
#endif

// Shadow Casting Light geometric parameters. These variables are used when applying the shadow Normal Bias and are set by UnityEngine.Rendering.Universal.ShadowUtils.SetupShadowCasterConstantBuffer in com.unity.render-pipelines.universal/Runtime/ShadowUtils.cs
// For Directional lights, _LightDirection is used when applying shadow Normal Bias.
// For Spot lights and Point lights, _LightPosition is used to compute the actual light direction because it is different at each shadow caster geometry vertex.
float3 _LightDirection;
float3 _LightPosition;

struct Attributes
{
    float4 positionOS   : POSITION;
    float3 normalOS     : NORMAL;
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
};

float4 GetShadowPositionHClip(Attributes input)
{
    float3 positionWS = TransformObjectToWorld(input.positionOS.xyz);
    float3 normalWS = TransformObjectToWorldNormal(input.normalOS);

#if _CASTING_PUNCTUAL_LIGHT_SHADOW
    float3 lightDirectionWS = normalize(_LightPosition - positionWS);
#else
    float3 lightDirectionWS = _LightDirection;
#endif

    float4 positionCS = TransformWorldToHClip(ApplyShadowBias(positionWS, normalWS, lightDirectionWS));
    positionCS = ApplyShadowClamping(positionCS);
    return positionCS;
}

Varyings ShadowPassVertex(Attributes input)
{
    Varyings output;
    UNITY_SETUP_INSTANCE_ID(input);
    UNITY_TRANSFER_INSTANCE_ID(input, output);

    #if defined(_ALPHATEST_ON)
    output.uv = TRANSFORM_TEX(input.texcoord, _BaseMap);
    #endif

    output.positionCS = GetShadowPositionHClip(input);
    return output;
}

half4 ShadowPassFragment(Varyings input) : SV_TARGET
{
    UNITY_SETUP_INSTANCE_ID(input);

    #if defined(_ALPHATEST_ON)
        Alpha(SampleAlbedoAlpha(input.uv, TEXTURE2D_ARGS(_BaseMap, sampler_BaseMap)).a, _BaseColor, _Cutoff);
    #endif

    #if defined(LOD_FADE_CROSSFADE)
        LODFadeCrossFade(input.positionCS);
    #endif

    return 0;
}

#endif
```
