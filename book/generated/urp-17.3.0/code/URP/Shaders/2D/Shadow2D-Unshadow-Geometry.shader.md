---
title: "(Generated Code) <URP>/Shaders/2D/Shadow2D-Unshadow-Geometry.shader"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/2D/Shadow2D-Unshadow-Geometry.shader`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 112
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Struct | `Attributes` | 34 | [go](#st-attributes-l34) |
| Struct | `Varyings` | 40 | [go](#st-varyings-l40) |
| Function | `vert` | 49 | [go](#fn-vert-l49) |
| Function | `frag` | 57 | [go](#fn-frag-l57) |
| Struct | `Attributes` | 88 | [go](#st-attributes-l88) |
| Struct | `Varyings` | 93 | [go](#st-varyings-l93) |
| Function | `vert` | 98 | [go](#fn-vert-l98) |
| Function | `frag` | 105 | [go](#fn-frag-l105) |

## Definitions

<a id="st-attributes-l34"></a>
### Struct: `Attributes`

- line: 34
- snippet: `struct Attributes`

<a id="st-varyings-l40"></a>
### Struct: `Varyings`

- line: 40
- snippet: `struct Varyings`

<a id="fn-vert-l49"></a>
### Function: `vert`

- line: 49
- snippet: `Varyings vert(Attributes v)`

<a id="fn-frag-l57"></a>
### Function: `frag`

- line: 57
- snippet: `half4 frag(Varyings i) : SV_Target`

<a id="st-attributes-l88"></a>
### Struct: `Attributes`

- line: 88
- snippet: `struct Attributes`

<a id="st-varyings-l93"></a>
### Struct: `Varyings`

- line: 93
- snippet: `struct Varyings`

<a id="fn-vert-l98"></a>
### Function: `vert`

- line: 98
- snippet: `Varyings vert(Attributes v)`

<a id="fn-frag-l105"></a>
### Function: `frag`

- line: 105
- snippet: `half4 frag(Varyings i) : SV_Target`

## Code

```shader
Shader "Hidden/Shadow2DUnshadowGeometry"
{
    Properties
    {
        [HideInInspector] _ShadowColorMask("__ShadowColorMask", Int) = 0
    }
    SubShader
    {
        Tags { "RenderType" = "Transparent" }

        Pass
        {
            Stencil
            {
                Ref       1
                Comp      Always
                Pass      Replace
            }

            Cull Off
            ZWrite Off
            ZTest Always

            ColorMask 0

            Name "Geometry Unshadow (0) - Stencil: Ref 1, Comp Always, Pass Replace"

            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag

            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            struct Attributes
            {
                float4 vertex : POSITION;
                float2 uv : TEXCOORD0;
            };

            struct Varyings
            {
                float2 uv : TEXCOORD0;
                float4 vertex : SV_POSITION;
            };

            sampler2D _MainTex;
            float4    _MainTex_ST;

            Varyings vert(Attributes v)
            {
                Varyings o;
                o.vertex = TransformObjectToHClip(v.vertex.xyz);
                o.uv = TRANSFORM_TEX(v.uv, _MainTex);
                return o;
            }

            half4 frag(Varyings i) : SV_Target
            {
                return half4(1, 1, 1, 1);
            }
            ENDHLSL
        }
        Pass
        {
            Stencil
            {
                Ref       0
                Comp      Always
                Pass      Replace
            }

            Cull Off
            Blend   One One
            BlendOp Add
            ZWrite Off
            ZTest Always

            ColorMask B

            Name "Geometry Unshadow (B) - Stencil: Ref 0, Comp Always, Pass Replace"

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

            Varyings vert(Attributes v)
            {
                Varyings o;
                o.vertex = TransformObjectToHClip(v.vertex.xyz);
                return o;
            }

            half4 frag(Varyings i) : SV_Target
            {
                return half4(1, 1, 1, 1);
            }
            ENDHLSL
        }
    }
}
```
