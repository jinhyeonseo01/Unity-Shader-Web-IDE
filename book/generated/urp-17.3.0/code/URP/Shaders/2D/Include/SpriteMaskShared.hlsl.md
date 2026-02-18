---
title: "(Generated Code) <URP>/Shaders/2D/Include/SpriteMaskShared.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/2D/Include/SpriteMaskShared.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 43
- 파일 인덱스: [code/index.md](../../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `SPRITE_MASK_SHARED` | 3 | [go](#mc-sprite-mask-shared-l3) |
| Struct | `Attributes` | 12 | [go](#st-attributes-l12) |
| Struct | `Varyings` | 18 | [go](#st-varyings-l18) |
| Function | `MaskRenderingVertex` | 24 | [go](#fn-maskrenderingvertex-l24) |
| Function | `MaskRenderingFragment` | 34 | [go](#fn-maskrenderingfragment-l34) |

## Definitions

<a id="mc-sprite-mask-shared-l3"></a>
### Macro: `SPRITE_MASK_SHARED`

- line: 3
- snippet: `#define SPRITE_MASK_SHARED`

<a id="st-attributes-l12"></a>
### Struct: `Attributes`

- line: 12
- snippet: `struct Attributes`

<a id="st-varyings-l18"></a>
### Struct: `Varyings`

- line: 18
- snippet: `struct Varyings`

<a id="fn-maskrenderingvertex-l24"></a>
### Function: `MaskRenderingVertex`

- line: 24
- snippet: `Varyings MaskRenderingVertex(Attributes input)`

<a id="fn-maskrenderingfragment-l34"></a>
### Function: `MaskRenderingFragment`

- line: 34
- snippet: `half4 MaskRenderingFragment(Varyings input) : SV_Target`

## Code

```hlsl

#if !defined(SPRITE_MASK_SHARED)
#define SPRITE_MASK_SHARED


// alpha below which a mask should discard a pixel, thereby preventing the stencil buffer from being marked with the Mask's presence
half  _Cutoff;

TEXTURE2D(_MainTex);
SAMPLER(sampler_MainTex);

struct Attributes
{
    float4 positionOS : POSITION;
    half2  texcoord : TEXCOORD0;
};

struct Varyings
{
    float4 positionCS : SV_POSITION;
    half2  uv : TEXCOORD0;
};

Varyings MaskRenderingVertex(Attributes input)
{
    Varyings output;

    output.positionCS = TransformObjectToHClip(input.positionOS.xyz);
    output.uv = input.texcoord;

    return output;
}

half4 MaskRenderingFragment(Varyings input) : SV_Target
{
    half4 c = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, input.uv);
    // for masks: discard pixel if alpha falls below MaskingCutoff
    clip(c.a - _Cutoff);

    return half4(1, 1, 1, 0.2);
}

#endif
```
