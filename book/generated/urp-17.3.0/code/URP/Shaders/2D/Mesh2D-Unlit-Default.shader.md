---
title: "(Generated Code) <URP>/Shaders/2D/Mesh2D-Unlit-Default.shader"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/2D/Mesh2D-Unlit-Default.shader`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 68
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
| Function | `UnlitVertex` | 56 | [go](#fn-unlitvertex-l56) |
| Function | `UnlitFragment` | 61 | [go](#fn-unlitfragment-l61) |

## Definitions

<a id="st-attributes-l42"></a>
### Struct: `Attributes`

- line: 42
- snippet: `struct Attributes`

<a id="st-varyings-l47"></a>
### Struct: `Varyings`

- line: 47
- snippet: `struct Varyings`

<a id="fn-unlitvertex-l56"></a>
### Function: `UnlitVertex`

- line: 56
- snippet: `Varyings UnlitVertex(Attributes input)`

<a id="fn-unlitfragment-l61"></a>
### Function: `UnlitFragment`

- line: 61
- snippet: `half4 UnlitFragment(Varyings input) : SV_Target`

## Code

```shader
Shader "Universal Render Pipeline/2D/Mesh2D-Unlit-Default"
{
    Properties
    {
        _MainTex("Diffuse", 2D) = "white" {}
        [HideInInspector] _White("Tint", Color) = (1,1,1,1)  // Added to break SRP batching. Work around for issue with SRP Batching
    }

    SubShader
    {
        Tags {"Queue" = "Transparent" "RenderType" = "Transparent" "RenderPipeline" = "UniversalPipeline" }

        Stencil
        {
            Ref 128                // Put this in the last bit of our stencil value for maximum compatibility with sprite mask
            Comp always
            Pass replace
        }

        Blend SrcAlpha OneMinusSrcAlpha, One OneMinusSrcAlpha
        Cull Back
        ZWrite On

        Pass
        {
            Stencil
            {
                Ref 128                // Put this in the last bit of our stencil value for maximum compatibility with sprite mask
                Comp always
                Pass replace
            }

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
