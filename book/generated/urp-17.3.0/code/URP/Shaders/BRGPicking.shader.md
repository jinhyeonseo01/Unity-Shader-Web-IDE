---
title: "(Generated Code) <URP>/Shaders/BRGPicking.shader"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/BRGPicking.shader`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 143
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Function | `_BaseMap` | 9 | [go](#fn-basemap-l9) |
| Macro | `SCENEPICKINGPASS` | 39 | [go](#mc-scenepickingpass-l39) |
| Struct | `Attributes` | 45 | [go](#st-attributes-l45) |
| Struct | `Varyings` | 51 | [go](#st-varyings-l51) |
| Function | `Vert` | 57 | [go](#fn-vert-l57) |
| Function | `Frag` | 71 | [go](#fn-frag-l71) |
| Macro | `SCENESELECTIONPASS` | 97 | [go](#mc-sceneselectionpass-l97) |
| Struct | `Attributes` | 106 | [go](#st-attributes-l106) |
| Struct | `Varyings` | 113 | [go](#st-varyings-l113) |
| Function | `Vert` | 120 | [go](#fn-vert-l120) |
| Function | `Frag` | 132 | [go](#fn-frag-l132) |

## Definitions

<a id="fn-basemap-l9"></a>
### Function: `_BaseMap`

- line: 9
- snippet: `[HideInInspector] [MainTexture] _BaseMap("Albedo", 2D) = "white" {}`

<a id="mc-scenepickingpass-l39"></a>
### Macro: `SCENEPICKINGPASS`

- line: 39
- snippet: `#define SCENEPICKINGPASS`

<a id="st-attributes-l45"></a>
### Struct: `Attributes`

- line: 45
- snippet: `struct Attributes`

<a id="st-varyings-l51"></a>
### Struct: `Varyings`

- line: 51
- snippet: `struct Varyings`

<a id="fn-vert-l57"></a>
### Function: `Vert`

- line: 57
- snippet: `Varyings Vert(Attributes input)`

<a id="fn-frag-l71"></a>
### Function: `Frag`

- line: 71
- snippet: `half4 Frag(Varyings input) : SV_Target`

<a id="mc-sceneselectionpass-l97"></a>
### Macro: `SCENESELECTIONPASS`

- line: 97
- snippet: `#define SCENESELECTIONPASS`

<a id="st-attributes-l106"></a>
### Struct: `Attributes`

- line: 106
- snippet: `struct Attributes`

<a id="st-varyings-l113"></a>
### Struct: `Varyings`

- line: 113
- snippet: `struct Varyings`

<a id="fn-vert-l120"></a>
### Function: `Vert`

- line: 120
- snippet: `Varyings Vert(Attributes input)`

<a id="fn-frag-l132"></a>
### Function: `Frag`

- line: 132
- snippet: `half4 Frag(Varyings input) : SV_Target`

## Code

```shader

// Use this shader as a fallback when trying to render using a BatchRendererGroup with a shader that doesn't define a ScenePickingPass or SceneSelectionPass.
Shader "Hidden/Universal Render Pipeline/BRGPicking"
{
    // The shader does not use these properties, but they have to be declared to
    // make the shader SRP Batcher compatible.
    Properties
    {
        [HideInInspector] [MainTexture] _BaseMap("Albedo", 2D) = "white" {}
        [HideInInspector] [MainColor] _BaseColor("Color", Color) = (1,1,1,1)
        [HideInInspector] _Cutoff("Alpha Cutoff", Range(0.0, 1.0)) = 0.5
    }

    SubShader
    {
        // Universal Pipeline tag is required. If Universal render pipeline is not set in the graphics settings
        // this Subshader will fail. One can add a subshader below or fallback to Standard built-in to make this
        // material work with both Universal Render Pipeline and Builtin Unity Pipeline
        Tags{"RenderType" = "Opaque" "RenderPipeline" = "UniversalPipeline" "IgnoreProjector" = "True" "ShaderModel"="4.5"}
        LOD 300

        Pass
        {
            Name "ScenePickingPass"
            Tags { "LightMode" = "Picking" }

            Cull [_CullMode]

            HLSLPROGRAM

            #pragma target 4.5

            #pragma editor_sync_compilation
            #pragma multi_compile DOTS_INSTANCING_ON

            #pragma vertex Vert
            #pragma fragment Frag

            #define SCENEPICKINGPASS

            float4 _SelectionID;

            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            struct Attributes
            {
                float4 positionOS : POSITION;
                UNITY_VERTEX_INPUT_INSTANCE_ID
            };

            struct Varyings
            {
                float4 positionCS : SV_POSITION;
                UNITY_VERTEX_INPUT_INSTANCE_ID
            };

            Varyings Vert(Attributes input)
            {
                Varyings output = (Varyings)0;
                UNITY_SETUP_INSTANCE_ID(input);
                UNITY_TRANSFER_INSTANCE_ID(input, output);

                float4x4 objectToWorld = UNITY_DOTS_MATRIX_M;

                float4 positionWS = mul(objectToWorld, float4(input.positionOS.xyz, 1.0));
                output.positionCS = mul(unity_MatrixVP, positionWS);

                return output;
            }

            half4 Frag(Varyings input) : SV_Target
            {
                UNITY_SETUP_INSTANCE_ID(input);
                return unity_SelectionID;
            }

            ENDHLSL
        }

        Pass
        {
            Name "SceneSelectionPass"
            Tags {"LightMode" = "SceneSelectionPass"}

            Cull [_CullMode]

            HLSLPROGRAM

            #pragma target 4.5
            #pragma editor_sync_compilation

            #pragma multi_compile DOTS_INSTANCING_ON

            #pragma vertex Vert
            #pragma fragment Frag

            #define SCENESELECTIONPASS

            int _ObjectId;
            int _PassValue;

            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/ShaderVariablesFunctions.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl"

            struct Attributes
            {
                float4 positionOS : POSITION;
                float2 texcoord   : TEXCOORD0;
                UNITY_VERTEX_INPUT_INSTANCE_ID
            };

            struct Varyings
            {
                float4 positionCS : SV_POSITION;
                float2 uv         : TEXCOORD0;
                UNITY_VERTEX_INPUT_INSTANCE_ID
            };

            Varyings Vert(Attributes input)
            {
                Varyings output = (Varyings)0;
                UNITY_SETUP_INSTANCE_ID(input);
                UNITY_TRANSFER_INSTANCE_ID(input, output);

                output.positionCS = TransformObjectToHClip(input.positionOS.xyz);
                output.uv = TRANSFORM_TEX(input.texcoord, _BaseMap);

                return output;
            }

            half4 Frag(Varyings input) : SV_Target
            {
                UNITY_SETUP_INSTANCE_ID(input);
                return half4(_ObjectId, _PassValue, 1.0, 1.0);
            }

            ENDHLSL
        }
    }

    FallBack Off
}
```
