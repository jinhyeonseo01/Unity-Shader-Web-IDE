---
title: "(Generated Code) <URP>/Shaders/2D/Shadow2D-Unshadow-Sprite.shader"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/2D/Shadow2D-Unshadow-Sprite.shader`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 143
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Struct | `Attributes` | 38 | [go](#st-attributes-l38) |
| Struct | `Varyings` | 45 | [go](#st-varyings-l45) |
| Function | `vert` | 57 | [go](#fn-vert-l57) |
| Function | `frag` | 66 | [go](#fn-frag-l66) |
| Struct | `Attributes` | 103 | [go](#st-attributes-l103) |
| Struct | `Varyings` | 110 | [go](#st-varyings-l110) |
| Function | `vert` | 122 | [go](#fn-vert-l122) |
| Function | `frag` | 131 | [go](#fn-frag-l131) |

## Definitions

<a id="st-attributes-l38"></a>
### Struct: `Attributes`

- line: 38
- snippet: `struct Attributes`

<a id="st-varyings-l45"></a>
### Struct: `Varyings`

- line: 45
- snippet: `struct Varyings`

<a id="fn-vert-l57"></a>
### Function: `vert`

- line: 57
- snippet: `Varyings vert(Attributes v)`

<a id="fn-frag-l66"></a>
### Function: `frag`

- line: 66
- snippet: `half4 frag(Varyings i) : SV_Target`

<a id="st-attributes-l103"></a>
### Struct: `Attributes`

- line: 103
- snippet: `struct Attributes`

<a id="st-varyings-l110"></a>
### Struct: `Varyings`

- line: 110
- snippet: `struct Varyings`

<a id="fn-vert-l122"></a>
### Function: `vert`

- line: 122
- snippet: `Varyings vert(Attributes v)`

<a id="fn-frag-l131"></a>
### Function: `frag`

- line: 131
- snippet: `half4 frag(Varyings i) : SV_Target`

## Code

```shader
Shader "Hidden/Shadow2DUnshadowSprite"
{
    Properties
    {
        _MainTex ("Texture", 2D) = "white" {}
        _Color("Tint", Color) = (1,1,1,1)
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
            Blend   One One
            BlendOp Add
            ZWrite  Off
            ZTest   Always

            ColorMask B 

            Name "Sprite Unshadow (B) - Stencil: Ref 1, Comp Always, Pass Replace"

            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag

            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            struct Attributes
            {
                float4 vertex   : POSITION;
                float2 uv       : TEXCOORD0;
                float4 color    : COLOR;
            };

            struct Varyings
            {
                float4 vertex   : SV_POSITION;
                float2 uv       : TEXCOORD0;
                float4 color    : COLOR;
            };

            sampler2D _MainTex;
            float4    _MainTex_ST;
            float4    _Color;
            float     _ShadowAlphaCutoff;

            Varyings vert(Attributes v)
            {
                Varyings o;
                o.vertex = TransformObjectToHClip(v.vertex.xyz);
                o.uv = TRANSFORM_TEX(v.uv, _MainTex);
                o.color = _Color.a * v.color;
                return o;
            }

            half4 frag(Varyings i) : SV_Target
            {
                half4 main = i.color * tex2D(_MainTex, i.uv);

                if (main.a <= _ShadowAlphaCutoff)
                    discard;

                return half4(0, 0, main.a, 0);
            }
            ENDHLSL
        }
        // Remove stencil from previous stencil pass
        Pass
        {
            Stencil
            {
                Ref       0
                Comp      Always
                Pass      Replace
            }

            Blend   One One
            BlendOp Add
            Cull Off
            ZWrite Off
            ZTest Always

            ColorMask 0

            Name "Sprite Unshadow (B) - Stencil: Ref 0, Comp Always, Pass Replace"

            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag

            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            struct Attributes
            {
                float4 vertex   : POSITION;
                float2 uv       : TEXCOORD0;
                float4 color    : COLOR;
            };

            struct Varyings
            {
                float4 vertex   : SV_POSITION;
                float2 uv       : TEXCOORD0;
                float4 color    : COLOR;
            };

            sampler2D _MainTex;
            float4    _MainTex_ST;
            float4    _Color;
            float     _ShadowAlphaCutoff;

            Varyings vert(Attributes v)
            {
                Varyings o;
                o.vertex = TransformObjectToHClip(v.vertex.xyz);
                o.uv = TRANSFORM_TEX(v.uv, _MainTex);
                o.color = _Color.a * v.color;
                return o;
            }

            half4 frag(Varyings i) : SV_Target
            {
                half4 main = i.color * tex2D(_MainTex, i.uv);

                if (main.a <= _ShadowAlphaCutoff)
                    discard;

                return half4(1, 1, 1, 1);
            }
            ENDHLSL
        }
    }
}
```
