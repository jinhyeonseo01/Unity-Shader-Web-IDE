---
title: "(Generated Code) <URP>/Shaders/2D/Mesh2D-Lit-Default.shader"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/2D/Mesh2D-Lit-Default.shader`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 146
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Struct | `Attributes` | 42 | [go](#st-attributes-l42) |
| Struct | `Varyings` | 47 | [go](#st-varyings-l47) |
| Function | `LitVertex` | 56 | [go](#fn-litvertex-l56) |
| Function | `LitFragment` | 61 | [go](#fn-litfragment-l61) |
| Struct | `Attributes` | 81 | [go](#st-attributes-l81) |
| Struct | `Varyings` | 86 | [go](#st-varyings-l86) |
| Function | `NormalsRenderingVertex` | 95 | [go](#fn-normalsrenderingvertex-l95) |
| Function | `NormalsRenderingFragment` | 100 | [go](#fn-normalsrenderingfragment-l100) |
| Struct | `Attributes` | 120 | [go](#st-attributes-l120) |
| Struct | `Varyings` | 125 | [go](#st-varyings-l125) |
| Function | `UnlitVertex` | 134 | [go](#fn-unlitvertex-l134) |
| Function | `UnlitFragment` | 139 | [go](#fn-unlitfragment-l139) |

## Definitions

<a id="st-attributes-l42"></a>
### Struct: `Attributes`

- line: 42
- snippet: `struct Attributes`

<a id="st-varyings-l47"></a>
### Struct: `Varyings`

- line: 47
- snippet: `struct Varyings`

<a id="fn-litvertex-l56"></a>
### Function: `LitVertex`

- line: 56
- snippet: `Varyings LitVertex(Attributes input)`

<a id="fn-litfragment-l61"></a>
### Function: `LitFragment`

- line: 61
- snippet: `half4 LitFragment(Varyings input) : SV_Target`

<a id="st-attributes-l81"></a>
### Struct: `Attributes`

- line: 81
- snippet: `struct Attributes`

<a id="st-varyings-l86"></a>
### Struct: `Varyings`

- line: 86
- snippet: `struct Varyings`

<a id="fn-normalsrenderingvertex-l95"></a>
### Function: `NormalsRenderingVertex`

- line: 95
- snippet: `Varyings NormalsRenderingVertex(Attributes input)`

<a id="fn-normalsrenderingfragment-l100"></a>
### Function: `NormalsRenderingFragment`

- line: 100
- snippet: `half4 NormalsRenderingFragment(Varyings input) : SV_Target`

<a id="st-attributes-l120"></a>
### Struct: `Attributes`

- line: 120
- snippet: `struct Attributes`

<a id="st-varyings-l125"></a>
### Struct: `Varyings`

- line: 125
- snippet: `struct Varyings`

<a id="fn-unlitvertex-l134"></a>
### Function: `UnlitVertex`

- line: 134
- snippet: `Varyings UnlitVertex(Attributes input)`

<a id="fn-unlitfragment-l139"></a>
### Function: `UnlitFragment`

- line: 139
- snippet: `half4 UnlitFragment(Varyings input) : SV_Target`

## Code

```shader
Shader "Universal Render Pipeline/2D/Mesh2D-Lit-Default"
{
    Properties
    {
        _MainTex("Diffuse", 2D) = "white" {}
        _MaskTex("Mask", 2D) = "white" {}
        _NormalMap("Normal Map", 2D) = "bump" {}
        [HideInInspector] _White("Tint", Color) = (1,1,1,1)  // Added to break SRP batching. Work around for issue with SRP Batching
    }

    SubShader
    {
        Tags {"Queue" = "Transparent" "RenderType" = "Transparent" "RenderPipeline" = "UniversalPipeline" }

        Blend SrcAlpha OneMinusSrcAlpha, One OneMinusSrcAlpha
        Cull Back
        ZWrite On

        Stencil
        {
            Ref 128 // Put this in the last bit of our stencil value for maximum compatibility with sprite mask
            Comp always
            Pass replace
        }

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

            struct Attributes
            {
                COMMON_2D_INPUTS
            };

            struct Varyings
            {
                COMMON_2D_LIT_OUTPUTS
            };

            float4 _White;

            #include "Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/Lit2DCommon.hlsl"

            Varyings LitVertex(Attributes input)
            {
                return CommonLitVertex(input);
            }

            half4 LitFragment(Varyings input) : SV_Target
            {
                return CommonLitFragment(input, _White);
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

            struct Attributes
            {
                COMMON_2D_NORMALS_INPUTS
            };

            struct Varyings
            {
                COMMON_2D_NORMALS_OUTPUTS
            };

            float4 _White;

            #include "Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/Normals2DCommon.hlsl"

            Varyings NormalsRenderingVertex(Attributes input)
            {
               return CommonNormalsVertex(input);
            }

            half4 NormalsRenderingFragment(Varyings input) : SV_Target
            {
                return CommonNormalsFragment(input, _White);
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

            // GPU Instancing
            #pragma multi_compile_instancing

            struct Attributes
            {
                COMMON_2D_INPUTS
            };

            struct Varyings
            {
                COMMON_2D_OUTPUTS
            };

            float4 _White;

            #include "Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/2DCommon.hlsl"

            Varyings UnlitVertex(Attributes input)
            {
                return CommonUnlitVertex(input);
            }

            half4 UnlitFragment(Varyings input) : SV_Target
            {
                return CommonUnlitFragment(input, _White);
            }
            ENDHLSL
        }
    }
}
```
