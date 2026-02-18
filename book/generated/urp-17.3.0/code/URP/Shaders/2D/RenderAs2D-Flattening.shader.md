---
title: "(Generated Code) <URP>/Shaders/2D/RenderAs2D-Flattening.shader"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/2D/RenderAs2D-Flattening.shader`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 184
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Function | `_AlphaTex` | 9 | [go](#fn-alphatex-l9) |
| Struct | `Attributes` | 42 | [go](#st-attributes-l42) |
| Struct | `Varyings` | 48 | [go](#st-varyings-l48) |
| Function | `ColorVertex` | 55 | [go](#fn-colorvertex-l55) |
| Function | `ColorFragment` | 69 | [go](#fn-colorfragment-l69) |
| Struct | `Attributes` | 87 | [go](#st-attributes-l87) |
| Struct | `Varyings` | 97 | [go](#st-varyings-l97) |
| Function | `NormalsRenderingVertex` | 114 | [go](#fn-normalsrenderingvertex-l114) |
| Function | `NormalsRenderingFragment` | 130 | [go](#fn-normalsrenderingfragment-l130) |
| Struct | `Attributes` | 152 | [go](#st-attributes-l152) |
| Struct | `Varyings` | 158 | [go](#st-varyings-l158) |
| Function | `UnlitVertex` | 165 | [go](#fn-unlitvertex-l165) |
| Function | `UnlitFragment` | 175 | [go](#fn-unlitfragment-l175) |

## Definitions

<a id="fn-alphatex-l9"></a>
### Function: `_AlphaTex`

- line: 9
- snippet: `[HideInInspector] _AlphaTex("External Alpha", 2D) = "white" {}`

<a id="st-attributes-l42"></a>
### Struct: `Attributes`

- line: 42
- snippet: `struct Attributes`

<a id="st-varyings-l48"></a>
### Struct: `Varyings`

- line: 48
- snippet: `struct Varyings`

<a id="fn-colorvertex-l55"></a>
### Function: `ColorVertex`

- line: 55
- snippet: `Varyings ColorVertex(Attributes v)`

<a id="fn-colorfragment-l69"></a>
### Function: `ColorFragment`

- line: 69
- snippet: `half4 ColorFragment(Varyings i) : SV_Target`

<a id="st-attributes-l87"></a>
### Struct: `Attributes`

- line: 87
- snippet: `struct Attributes`

<a id="st-varyings-l97"></a>
### Struct: `Varyings`

- line: 97
- snippet: `struct Varyings`

<a id="fn-normalsrenderingvertex-l114"></a>
### Function: `NormalsRenderingVertex`

- line: 114
- snippet: `Varyings NormalsRenderingVertex(Attributes attributes)`

<a id="fn-normalsrenderingfragment-l130"></a>
### Function: `NormalsRenderingFragment`

- line: 130
- snippet: `half4 NormalsRenderingFragment(Varyings i) : SV_Target`

<a id="st-attributes-l152"></a>
### Struct: `Attributes`

- line: 152
- snippet: `struct Attributes`

<a id="st-varyings-l158"></a>
### Struct: `Varyings`

- line: 158
- snippet: `struct Varyings`

<a id="fn-unlitvertex-l165"></a>
### Function: `UnlitVertex`

- line: 165
- snippet: `Varyings UnlitVertex(Attributes attributes)`

<a id="fn-unlitfragment-l175"></a>
### Function: `UnlitFragment`

- line: 175
- snippet: `float4 UnlitFragment(Varyings i) : SV_Target`

## Code

```shader
Shader "2D/RenderAs2D-Flattening"
{
    Properties
    {
        // Legacy properties. They're here so that materials using this shader can gracefully fallback to the legacy sprite shader.
        [HideInInspector] _Color("Tint", Color) = (1,1,1,1)
        [HideInInspector] _RendererColor("RendererColor", Color) = (1,1,1,1)
        [HideInInspector] _Flip("Flip", Vector) = (1,1,1,1)
        [HideInInspector] _AlphaTex("External Alpha", 2D) = "white" {}
        [HideInInspector] _EnableExternalAlpha("Enable External Alpha", Float) = 0
    }

    SubShader
    {
        Tags {"Queue" = "Transparent" "RenderType" = "Transparent" "RenderPipeline" = "UniversalPipeline" }

        Blend SrcAlpha OneMinusSrcAlpha, One OneMinusSrcAlpha
        Cull Off
        ZTest Always
        ZWrite On
        ColorMask 0

        Stencil
        {
            Ref       128         // Put this in the last bit of our stencil value for maximum compatibility with sprite mask
            ReadMask  128
            WriteMask 128
            Comp equal
            Pass zero
        }

        Pass
        {
            Tags { "LightMode" = "Universal2D" }

            HLSLPROGRAM
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            #pragma vertex ColorVertex
            #pragma fragment ColorFragment

            struct Attributes
            {
                float3 positionOS   : POSITION;
                UNITY_VERTEX_INPUT_INSTANCE_ID
            };

            struct Varyings
            {
                float4  positionCS  : SV_POSITION;
                UNITY_VERTEX_OUTPUT_STEREO
            };


            Varyings ColorVertex(Attributes v)
            {
                Varyings o = (Varyings)0;
                UNITY_SETUP_INSTANCE_ID(v);
                UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(o);

                // We need to flatten the object relative to the camera. After it has been transformed to clip space, we can set the z value to the object's origin.
                float4 originCS = TransformObjectToHClip(float3(0, 0, 0));
                o.positionCS = TransformObjectToHClip(v.positionOS);
                //o.positionCS.z = (originCS.z * o.positionCS.w) / originCS.w;
                o.positionCS.z = 0;
                return o;
            }

            half4 ColorFragment(Varyings i) : SV_Target
            {
                const half4 color = half4(0,0,1,1);
                return color;
            }
            ENDHLSL
        }

        Pass
        {
            Tags { "LightMode" = "NormalsRendering"}

            HLSLPROGRAM
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            #pragma vertex NormalsRenderingVertex
            #pragma fragment NormalsRenderingFragment

            struct Attributes
            {
                float3 positionOS   : POSITION;
                float4 color        : COLOR;
                float2 uv           : TEXCOORD0;
                float3 normal       : NORMAL;
                float4 tangent      : TANGENT;
                UNITY_VERTEX_INPUT_INSTANCE_ID
            };

            struct Varyings
            {
                float4  positionCS      : SV_POSITION;
                half4   color           : COLOR;
                float2  uv              : TEXCOORD0;
                half3   normalWS        : TEXCOORD1;
                half3   tangentWS       : TEXCOORD2;
                half3   bitangentWS     : TEXCOORD3;
                UNITY_VERTEX_OUTPUT_STEREO
            };

            TEXTURE2D(_MainTex);
            SAMPLER(sampler_MainTex);
            TEXTURE2D(_NormalMap);
            SAMPLER(sampler_NormalMap);
            half4 _NormalMap_ST;  // Is this the right way to do this?

            Varyings NormalsRenderingVertex(Attributes attributes)
            {
                Varyings o = (Varyings)0;
                UNITY_SETUP_INSTANCE_ID(attributes);
                UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(o);

                float4 originCS = TransformObjectToHClip(float3(0, 0, 0));
                o.positionCS = TransformObjectToHClip(attributes.positionOS);
                //o.positionCS.z = (originCS.z * o.positionCS.w) / originCS.w;
                o.positionCS.z = 0;

                return o;
            }

            #include "Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/NormalsRenderingShared.hlsl"

            half4 NormalsRenderingFragment(Varyings i) : SV_Target
            {
                const half4 color = half4(0,0,1,1);
                return color;
            }
            ENDHLSL
        }

        Pass
        {
            Tags { "LightMode" = "UniversalForward" "Queue"="Transparent" "RenderType"="Transparent"}

            ZTest  Never
            ZWrite Off


            HLSLPROGRAM
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            #pragma vertex UnlitVertex
            #pragma fragment UnlitFragment

            struct Attributes
            {
                float3 positionOS   : POSITION;
                UNITY_VERTEX_INPUT_INSTANCE_ID
            };

            struct Varyings
            {
                float4  positionCS      : SV_POSITION;
                UNITY_VERTEX_OUTPUT_STEREO
            };


            Varyings UnlitVertex(Attributes attributes)
            {
                Varyings o = (Varyings)0;
                UNITY_SETUP_INSTANCE_ID(attributes);
                UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(o);

                o.positionCS = TransformObjectToHClip(attributes.positionOS);
                return o;
            }

            float4 UnlitFragment(Varyings i) : SV_Target
            {
                return float4(0,0,0,0);
            }
            ENDHLSL
        }
    }

    Fallback "Sprites/Default"
}
```
