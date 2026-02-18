---
title: "(Generated Code) <URP>/Shaders/XR/XROcclusionMesh.shader"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/XR/XROcclusionMesh.shader`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 71
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `USE_XR_OCCLUSION_MESH_COMBINED_MULTIVIEW` | 11 | [go](#mc-use-xr-occlusion-mesh-combined-multiview-l11) |
| Macro | `USE_XR_OCCLUSION_MESH_COMBINED_RT_ARRAY_INDEX` | 13 | [go](#mc-use-xr-occlusion-mesh-combined-rt-array-index-l13) |
| Struct | `Attributes` | 17 | [go](#st-attributes-l17) |
| Struct | `Varyings` | 22 | [go](#st-varyings-l22) |
| Function | `Vert` | 31 | [go](#fn-vert-l31) |
| Function | `Frag` | 48 | [go](#fn-frag-l48) |

## Definitions

<a id="mc-use-xr-occlusion-mesh-combined-multiview-l11"></a>
### Macro: `USE_XR_OCCLUSION_MESH_COMBINED_MULTIVIEW`

- line: 11
- snippet: `#define USE_XR_OCCLUSION_MESH_COMBINED_MULTIVIEW XR_OCCLUSION_MESH_COMBINED`

<a id="mc-use-xr-occlusion-mesh-combined-rt-array-index-l13"></a>
### Macro: `USE_XR_OCCLUSION_MESH_COMBINED_RT_ARRAY_INDEX`

- line: 13
- snippet: `#define USE_XR_OCCLUSION_MESH_COMBINED_RT_ARRAY_INDEX XR_OCCLUSION_MESH_COMBINED`

<a id="st-attributes-l17"></a>
### Struct: `Attributes`

- line: 17
- snippet: `struct Attributes`

<a id="st-varyings-l22"></a>
### Struct: `Varyings`

- line: 22
- snippet: `struct Varyings`

<a id="fn-vert-l31"></a>
### Function: `Vert`

- line: 31
- snippet: `Varyings Vert(Attributes input)`

<a id="fn-frag-l48"></a>
### Function: `Frag`

- line: 48
- snippet: `float4 Frag() : SV_Target`

## Code

```shader
Shader "Hidden/Universal Render Pipeline/XR/XROcclusionMesh"
{
    HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

        #pragma multi_compile _ XR_OCCLUSION_MESH_COMBINED

        // Not all platforms properly support SV_RenderTargetArrayIndex
        #if defined(SHADER_API_D3D11) || defined(SHADER_API_VULKAN) || defined(SHADER_API_GLCORE) || defined(SHADER_API_GLES3) || defined(SHADER_API_PSSL)
            #if defined (UNITY_STEREO_MULTIVIEW_ENABLED)
                #define USE_XR_OCCLUSION_MESH_COMBINED_MULTIVIEW XR_OCCLUSION_MESH_COMBINED
            #else
                #define USE_XR_OCCLUSION_MESH_COMBINED_RT_ARRAY_INDEX XR_OCCLUSION_MESH_COMBINED
            #endif
        #endif

        struct Attributes
        {
            float4 vertex : POSITION;
        };

        struct Varyings
        {
            float4 vertex : SV_POSITION;

        #if USE_XR_OCCLUSION_MESH_COMBINED_RT_ARRAY_INDEX
            uint rtArrayIndex : SV_RenderTargetArrayIndex;
        #endif
        };

        Varyings Vert(Attributes input)
        {
            Varyings output;
            output.vertex = mul(UNITY_MATRIX_M, float4(input.vertex.xy * float2(2.0f, -2.0f) + float2(-1.0f, 1.0f), UNITY_NEAR_CLIP_VALUE, 1.0f));

        #if USE_XR_OCCLUSION_MESH_COMBINED_MULTIVIEW
            if (unity_StereoEyeIndex != uint(input.vertex.z))
            {
                output.vertex = float4(0.0f, 0.0f, 0.0f, 0.0f);
            }
        #elif USE_XR_OCCLUSION_MESH_COMBINED_RT_ARRAY_INDEX
            output.rtArrayIndex = input.vertex.z;
        #endif

            return output;
        }

        float4 Frag() : SV_Target
        {
            return (0.0f).xxxx;
        }

    ENDHLSL

    SubShader
    {
        Tags{ "RenderPipeline" = "UniversalPipeline" }

        Pass
        {
            ZWrite On ZTest LEqual Blend Off Cull Off
            ColorMask 0

            HLSLPROGRAM
                #pragma vertex Vert
                #pragma fragment Frag
            ENDHLSL
        }
    }
    Fallback Off
}
```
