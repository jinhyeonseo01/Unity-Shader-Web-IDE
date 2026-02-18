---
title: "(Generated Code) <URP>/Shaders/PostProcessing/TemporalAA.shader"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/PostProcessing/TemporalAA.shader`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 120
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `TAA_YCOCG` | 24 | [go](#mc-taa-ycocg-l24) |
| Function | `TaaFrag` | 27 | [go](#fn-taafrag-l27) |
| Macro | `TAA_YCOCG` | 41 | [go](#mc-taa-ycocg-l41) |
| Function | `TaaFrag` | 44 | [go](#fn-taafrag-l44) |
| Function | `TaaFrag` | 59 | [go](#fn-taafrag-l59) |
| Function | `TaaFrag` | 74 | [go](#fn-taafrag-l74) |
| Function | `TaaFrag` | 91 | [go](#fn-taafrag-l91) |
| Function | `TaaFrag` | 112 | [go](#fn-taafrag-l112) |

## Definitions

<a id="mc-taa-ycocg-l24"></a>
### Macro: `TAA_YCOCG`

- line: 24
- snippet: `#define TAA_YCOCG 0`

<a id="fn-taafrag-l27"></a>
### Function: `TaaFrag`

- line: 27
- snippet: `half4 TaaFrag(Varyings input) : SV_Target`

<a id="mc-taa-ycocg-l41"></a>
### Macro: `TAA_YCOCG`

- line: 41
- snippet: `#define TAA_YCOCG 0`

<a id="fn-taafrag-l44"></a>
### Function: `TaaFrag`

- line: 44
- snippet: `half4 TaaFrag(Varyings input) : SV_Target`

<a id="fn-taafrag-l59"></a>
### Function: `TaaFrag`

- line: 59
- snippet: `half4 TaaFrag(Varyings input) : SV_Target`

<a id="fn-taafrag-l74"></a>
### Function: `TaaFrag`

- line: 74
- snippet: `half4 TaaFrag(Varyings input) : SV_Target`

<a id="fn-taafrag-l91"></a>
### Function: `TaaFrag`

- line: 91
- snippet: `half4 TaaFrag(Varyings input) : SV_Target`

<a id="fn-taafrag-l112"></a>
### Function: `TaaFrag`

- line: 112
- snippet: `half4 TaaFrag(Varyings input) : SV_Target`

## Code

```shader
Shader "Hidden/Universal Render Pipeline/TemporalAA"
{
    HLSLINCLUDE
        #pragma exclude_renderers gles

        #pragma multi_compile_fragment _ _ENABLE_ALPHA_OUTPUT

        #pragma vertex Vert
        #pragma fragment TaaFrag
    ENDHLSL

    SubShader
    {
        Tags { "RenderType" = "Opaque" "RenderPipeline" = "UniversalPipeline"}
        LOD 100
        ZTest Always ZWrite Off Blend Off Cull Off

        Pass
        {
            Name "TemporalAA - Accumulate - Quality Very Low"

            HLSLPROGRAM
                // User RGB color space for better perf. on low-end devices.
                #define TAA_YCOCG 0
                #include "Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/TemporalAA.hlsl"

                half4 TaaFrag(Varyings input) : SV_Target
                {
                    return DoTemporalAA(input, 0, 0, 0, 0);
                }

            ENDHLSL
        }

        Pass
        {
            Name "TemporalAA - Accumulate - Quality Low"

            HLSLPROGRAM
                // User RGB color space for better perf.
                #define TAA_YCOCG 0
                #include "Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/TemporalAA.hlsl"

                half4 TaaFrag(Varyings input) : SV_Target
                {
                    return DoTemporalAA(input, 0, 1, 1, 0);
                }

            ENDHLSL
        }

        Pass
        {
            Name "TemporalAA - Accumulate - Quality Medium"

            HLSLPROGRAM
                #include "Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/TemporalAA.hlsl"

                half4 TaaFrag(Varyings input) : SV_Target
                {
                    return DoTemporalAA(input, 2, 2, 1, 0);
                }

            ENDHLSL
        }

        Pass
        {
            Name "TemporalAA - Accumulate - Quality High"

            HLSLPROGRAM
                #include "Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/TemporalAA.hlsl"

                half4 TaaFrag(Varyings input) : SV_Target
                {
                    return DoTemporalAA(input, 2, 2, 2, 0);
                }

            ENDHLSL
        }

        Pass
        {
            Name "TemporalAA - Accumulate - Quality Very High"

            HLSLPROGRAM
                #pragma multi_compile_fragment _ TAA_LOW_PRECISION_SOURCE

                #include "Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/TemporalAA.hlsl"

                half4 TaaFrag(Varyings input) : SV_Target
                {
                    #ifdef TAA_LOW_PRECISION_SOURCE
                        // Use clamp instead of clip with low precision color sources to avoid flicker.
                        return DoTemporalAA(input, 2, 2, 2, 1);
                    #else
                        return DoTemporalAA(input, 3, 2, 2, 1);
                    #endif
                }

            ENDHLSL
        }

        Pass
        {
            Name "TemporalAA - Copy History"

            HLSLPROGRAM

                #include "Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/TemporalAA.hlsl"

                half4 TaaFrag(Varyings input) : SV_Target
                {
                    return DoCopy(input);
                }

            ENDHLSL
        }
    }
}
```
