---
title: "(Generated Code) <URP>/Shaders/2D/Sprite-Lit-Default.shader"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/2D/Sprite-Lit-Default.shader`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 186
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Function | `_AlphaTex` | 13 | [go](#fn-alphatex-l13) |
| Struct | `Attributes` | 42 | [go](#st-attributes-l42) |
| Struct | `Varyings` | 49 | [go](#st-varyings-l49) |
| Function | `LitVertex` | 62 | [go](#fn-litvertex-l62) |
| Function | `LitFragment` | 74 | [go](#fn-litfragment-l74) |
| Struct | `Attributes` | 95 | [go](#st-attributes-l95) |
| Struct | `Varyings` | 102 | [go](#st-varyings-l102) |
| Function | `NormalsRenderingVertex` | 115 | [go](#fn-normalsrenderingvertex-l115) |
| Function | `NormalsRenderingFragment` | 127 | [go](#fn-normalsrenderingfragment-l127) |
| Struct | `Attributes` | 144 | [go](#st-attributes-l144) |
| Struct | `Varyings` | 151 | [go](#st-varyings-l151) |
| Function | `UnlitVertex` | 168 | [go](#fn-unlitvertex-l168) |
| Function | `UnlitFragment` | 179 | [go](#fn-unlitfragment-l179) |

## Definitions

<a id="fn-alphatex-l13"></a>
### Function: `_AlphaTex`

- line: 13
- snippet: `[HideInInspector] _AlphaTex("External Alpha", 2D) = "white" {}`

<a id="st-attributes-l42"></a>
### Struct: `Attributes`

- line: 42
- snippet: `struct Attributes`

<a id="st-varyings-l49"></a>
### Struct: `Varyings`

- line: 49
- snippet: `struct Varyings`

<a id="fn-litvertex-l62"></a>
### Function: `LitVertex`

- line: 62
- snippet: `Varyings LitVertex(Attributes input)`

<a id="fn-litfragment-l74"></a>
### Function: `LitFragment`

- line: 74
- snippet: `half4 LitFragment(Varyings input) : SV_Target`

<a id="st-attributes-l95"></a>
### Struct: `Attributes`

- line: 95
- snippet: `struct Attributes`

<a id="st-varyings-l102"></a>
### Struct: `Varyings`

- line: 102
- snippet: `struct Varyings`

<a id="fn-normalsrenderingvertex-l115"></a>
### Function: `NormalsRenderingVertex`

- line: 115
- snippet: `Varyings NormalsRenderingVertex(Attributes input)`

<a id="fn-normalsrenderingfragment-l127"></a>
### Function: `NormalsRenderingFragment`

- line: 127
- snippet: `half4 NormalsRenderingFragment(Varyings input) : SV_Target`

<a id="st-attributes-l144"></a>
### Struct: `Attributes`

- line: 144
- snippet: `struct Attributes`

<a id="st-varyings-l151"></a>
### Struct: `Varyings`

- line: 151
- snippet: `struct Varyings`

<a id="fn-unlitvertex-l168"></a>
### Function: `UnlitVertex`

- line: 168
- snippet: `Varyings UnlitVertex(Attributes input)`

<a id="fn-unlitfragment-l179"></a>
### Function: `UnlitFragment`

- line: 179
- snippet: `half4 UnlitFragment(Varyings input) : SV_Target`

## Code

```shader
Shader "Universal Render Pipeline/2D/Sprite-Lit-Default"
{
    Properties
    {
        _MainTex("Diffuse", 2D) = "white" {}
        _MaskTex("Mask", 2D) = "white" {}
        _NormalMap("Normal Map", 2D) = "bump" {}
        [MaterialToggle] _ZWrite("ZWrite", Float) = 0

        // Legacy properties. They're here so that materials using this shader can gracefully fallback to the legacy sprite shader.
        [HideInInspector] _Color("Tint", Color) = (1,1,1,1)
        [HideInInspector] _RendererColor("RendererColor", Color) = (1,1,1,1)
        [HideInInspector] _AlphaTex("External Alpha", 2D) = "white" {}
        [HideInInspector] _EnableExternalAlpha("Enable External Alpha", Float) = 0
    }

    SubShader
    {
        Tags {"Queue" = "Transparent" "RenderType" = "Transparent" "RenderPipeline" = "UniversalPipeline" }

        Blend SrcAlpha OneMinusSrcAlpha, One OneMinusSrcAlpha
        Cull Off
        ZWrite [_ZWrite]

        Pass
        {
            Tags { "LightMode" = "Universal2D" }

            HLSLPROGRAM
            #include "Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/Core2D.hlsl"

            #pragma vertex LitVertex
            #pragma fragment LitFragment

            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/ShapeLightShared.hlsl"

            // GPU Instancing
            #pragma multi_compile_instancing
            #pragma multi_compile _ DEBUG_DISPLAY
            #pragma multi_compile _ SKINNED_SPRITE

            struct Attributes
            {
                COMMON_2D_INPUTS
                half4 color        : COLOR;
                UNITY_SKINNED_VERTEX_INPUTS
            };

            struct Varyings
            {
                COMMON_2D_LIT_OUTPUTS
                half4 color        : COLOR;
            };

            #include "Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/Lit2DCommon.hlsl"

            // NOTE: Do not ifdef the properties here as SRP batcher can not handle different layouts.
            CBUFFER_START(UnityPerMaterial)
                half4 _Color;
            CBUFFER_END

            Varyings LitVertex(Attributes input)
            {
                UNITY_SKINNED_VERTEX_COMPUTE(input);
                SetUpSpriteInstanceProperties();
                input.positionOS = UnityFlipSprite(input.positionOS, unity_SpriteProps.xy);

                Varyings o = CommonLitVertex(input);
                o.color = input.color * _Color * unity_SpriteColor;

                return o;
            }

            half4 LitFragment(Varyings input) : SV_Target
            {
                return CommonLitFragment(input, input.color);
            }
            ENDHLSL
        }

        Pass
        {
            Tags { "LightMode" = "NormalsRendering"}

            HLSLPROGRAM
            #include "Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/Core2D.hlsl"

            #pragma vertex NormalsRenderingVertex
            #pragma fragment NormalsRenderingFragment

            // GPU Instancing
            #pragma multi_compile_instancing
            #pragma multi_compile _ SKINNED_SPRITE

            struct Attributes
            {
                COMMON_2D_NORMALS_INPUTS
                float4 color        : COLOR;
                UNITY_SKINNED_VERTEX_INPUTS
            };

            struct Varyings
            {
                COMMON_2D_NORMALS_OUTPUTS
                half4   color           : COLOR;
            };

            #include "Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/Normals2DCommon.hlsl"

            // NOTE: Do not ifdef the properties here as SRP batcher can not handle different layouts.
            CBUFFER_START( UnityPerMaterial )
                half4 _Color;
            CBUFFER_END

            Varyings NormalsRenderingVertex(Attributes input)
            {
                UNITY_SKINNED_VERTEX_COMPUTE(input);
                SetUpSpriteInstanceProperties();
                input.positionOS = UnityFlipSprite(input.positionOS, unity_SpriteProps.xy);

                Varyings o = CommonNormalsVertex(input);
                o.color = input.color * _Color * unity_SpriteColor;

                return o;
            }

            half4 NormalsRenderingFragment(Varyings input) : SV_Target
            {
                return CommonNormalsFragment(input, input.color);
            }
            ENDHLSL
        }

        Pass
        {
            Tags { "LightMode" = "UniversalForward" "Queue"="Transparent" "RenderType"="Transparent"}

            HLSLPROGRAM
            #include "Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/Core2D.hlsl"

            #pragma vertex UnlitVertex
            #pragma fragment UnlitFragment

            struct Attributes
            {
                COMMON_2D_INPUTS
                half4 color : COLOR;
                UNITY_SKINNED_VERTEX_INPUTS
            };

            struct Varyings
            {
                COMMON_2D_OUTPUTS
                half4 color : COLOR;
            };

            #include "Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/2DCommon.hlsl"
          
            // GPU Instancing
            #pragma multi_compile_instancing
            #pragma multi_compile _ DEBUG_DISPLAY SKINNED_SPRITE

            // NOTE: Do not ifdef the properties here as SRP batcher can not handle different layouts.
            CBUFFER_START(UnityPerMaterial)
                half4 _Color;
            CBUFFER_END

            Varyings UnlitVertex(Attributes input)
            {
                UNITY_SKINNED_VERTEX_COMPUTE(input);
                SetUpSpriteInstanceProperties();
                input.positionOS = UnityFlipSprite(input.positionOS, unity_SpriteProps.xy);

                Varyings o = CommonUnlitVertex(input);
                o.color = input.color *_Color * unity_SpriteColor;
                return o;
            }

            half4 UnlitFragment(Varyings input) : SV_Target
            {
                return CommonUnlitFragment(input, input.color);
            }
            ENDHLSL
        }
    }
}
```
