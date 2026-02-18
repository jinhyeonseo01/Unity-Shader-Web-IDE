---
title: "(Generated Code) <URP>/Shaders/2D/Shadow2D-Shadow-Geometry.shader"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/2D/Shadow2D-Shadow-Geometry.shader`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 54
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Struct | `Attributes` | 30 | [go](#st-attributes-l30) |
| Struct | `Varyings` | 35 | [go](#st-varyings-l35) |
| Function | `vert` | 40 | [go](#fn-vert-l40) |
| Function | `frag` | 47 | [go](#fn-frag-l47) |

## Definitions

<a id="st-attributes-l30"></a>
### Struct: `Attributes`

- line: 30
- snippet: `struct Attributes`

<a id="st-varyings-l35"></a>
### Struct: `Varyings`

- line: 35
- snippet: `struct Varyings`

<a id="fn-vert-l40"></a>
### Function: `vert`

- line: 40
- snippet: `Varyings vert (Attributes v)`

<a id="fn-frag-l47"></a>
### Function: `frag`

- line: 47
- snippet: `half4 frag(Varyings i) : SV_Target`

## Code

```shader
Shader "Hidden/Shadow2DShadowGeometry"
{
    Properties
    {
        [HideInInspector] _ShadowColorMask("__ShadowColorMask", Int) = 1
    }
    SubShader
    {
        Tags { "RenderType"="Opaque" }

        Cull Off
        BlendOp Max
        Blend One One
        ZWrite Off
        ZTest Always

        // Process the shadow
        Pass
        {
            Name "Draw Geometry Shadow (R)"

            ColorMask R

            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag

            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            struct Attributes
            {
                float4 vertex : POSITION;
            };

            struct Varyings
            {
                float4 vertex : SV_POSITION;
            };

            Varyings vert (Attributes v)
            {
                Varyings o;
                o.vertex = TransformObjectToHClip(v.vertex.xyz);
                return o;
            }

            half4 frag(Varyings i) : SV_Target
            {
                return half4(1,1,1,1);
            }
            ENDHLSL
        }
    }
}
```
