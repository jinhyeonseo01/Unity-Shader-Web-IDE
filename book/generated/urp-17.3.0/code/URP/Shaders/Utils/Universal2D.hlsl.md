---
title: "(Generated Code) <URP>/Shaders/Utils/Universal2D.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/Utils/Universal2D.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 47
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_FALLBACK_2D_INCLUDED` | 2 | [go](#mc-universal-fallback-2d-included-l2) |
| Struct | `Attributes` | 4 | [go](#st-attributes-l4) |
| Struct | `Varyings` | 11 | [go](#st-varyings-l11) |
| Function | `vert` | 18 | [go](#fn-vert-l18) |
| Function | `frag` | 32 | [go](#fn-frag-l32) |

## Definitions

<a id="mc-universal-fallback-2d-included-l2"></a>
### Macro: `UNIVERSAL_FALLBACK_2D_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_FALLBACK_2D_INCLUDED`

<a id="st-attributes-l4"></a>
### Struct: `Attributes`

- line: 4
- snippet: `struct Attributes`

<a id="st-varyings-l11"></a>
### Struct: `Varyings`

- line: 11
- snippet: `struct Varyings`

<a id="fn-vert-l18"></a>
### Function: `vert`

- line: 18
- snippet: `Varyings vert(Attributes input)`

<a id="fn-frag-l32"></a>
### Function: `frag`

- line: 32
- snippet: `half4 frag(Varyings input) : SV_Target`

## Code

```hlsl
#ifndef UNIVERSAL_FALLBACK_2D_INCLUDED
#define UNIVERSAL_FALLBACK_2D_INCLUDED

struct Attributes
{
    float4 positionOS       : POSITION;
    float2 uv               : TEXCOORD0;
    UNITY_VERTEX_INPUT_INSTANCE_ID
};

struct Varyings
{
    float2 uv        : TEXCOORD0;
    float4 vertex : SV_POSITION;
    UNITY_VERTEX_INPUT_INSTANCE_ID
};

Varyings vert(Attributes input)
{
    Varyings output = (Varyings)0;

    UNITY_SETUP_INSTANCE_ID(input);
    UNITY_TRANSFER_INSTANCE_ID(input, output);

    VertexPositionInputs vertexInput = GetVertexPositionInputs(input.positionOS.xyz);
    output.vertex = vertexInput.positionCS;
    output.uv = TRANSFORM_TEX(input.uv, _BaseMap);

    return output;
}

half4 frag(Varyings input) : SV_Target
{
    UNITY_SETUP_INSTANCE_ID(input);
    half2 uv = input.uv;
    half4 texColor = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, uv);
    half3 color = texColor.rgb * _BaseColor.rgb;
    half alpha = texColor.a * _BaseColor.a;
    AlphaDiscard(alpha, _Cutoff);

#ifdef _ALPHAPREMULTIPLY_ON
    color *= alpha;
#endif
    return half4(color, alpha);
}

#endif
```
