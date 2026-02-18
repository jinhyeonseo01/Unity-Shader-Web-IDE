---
title: "(Generated Code) <URP>/Shaders/PostProcessing/EdgeAdaptiveSpatialUpsampling.shader"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/PostProcessing/EdgeAdaptiveSpatialUpsampling.shader`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 67
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `FSR_INPUT_TEXTURE` | 11 | [go](#mc-fsr-input-texture-l11) |
| Macro | `FSR_INPUT_SAMPLER` | 12 | [go](#mc-fsr-input-sampler-l12) |
| Function | `FragEASU` | 16 | [go](#fn-frageasu-l16) |

## Definitions

<a id="mc-fsr-input-texture-l11"></a>
### Macro: `FSR_INPUT_TEXTURE`

- line: 11
- snippet: `#define FSR_INPUT_TEXTURE _BlitTexture`

<a id="mc-fsr-input-sampler-l12"></a>
### Macro: `FSR_INPUT_SAMPLER`

- line: 12
- snippet: `#define FSR_INPUT_SAMPLER sampler_LinearClamp`

<a id="fn-frageasu-l16"></a>
### Function: `FragEASU`

- line: 16
- snippet: `half4 FragEASU(Varyings input) : SV_Target`

## Code

```shader
Shader "Hidden/Universal Render Pipeline/Edge Adaptive Spatial Upsampling"
{
    HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Filtering.hlsl"
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/Common.hlsl"

        float4 _SourceSize;

        #define FSR_INPUT_TEXTURE _BlitTexture
        #define FSR_INPUT_SAMPLER sampler_LinearClamp

        #include "Packages/com.unity.render-pipelines.core/Runtime/PostProcessing/Shaders/FSRCommon.hlsl"

        half4 FragEASU(Varyings input) : SV_Target
        {
            UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);

            float2 uv = UnityStereoTransformScreenSpaceTex(input.texcoord);
            uint2 integerUv = uv * _ScreenParams.xy;

            half3 color = ApplyEASU(integerUv);

            // Convert to linearly encoded color before we pass our output over to RCAS
#if UNITY_COLORSPACE_GAMMA
            color = GetSRGBToLinear(color);
#else
            color = Gamma20ToLinear(color);
#endif

#if _ENABLE_ALPHA_OUTPUT
            half alpha = SAMPLE_TEXTURE2D_X_LOD(FSR_INPUT_TEXTURE, FSR_INPUT_SAMPLER, uv, 0.0).a;
#else
            half alpha = 1.0;
#endif

            return half4(color, alpha);
        }

    ENDHLSL

    /// Shader that performs the EASU (upscaling) component of the two part FidelityFX Super Resolution technique
    /// The second part of the technique (RCAS) is handled in the FinalPost shader
    /// Note: This shader requires shader target 4.5 because it relies on texture gather instructions
    SubShader
    {
        Tags { "RenderType" = "Opaque" "RenderPipeline" = "UniversalPipeline"}
        LOD 100
        ZTest Always ZWrite Off Cull Off

        Pass
        {
            Name "EASU"

            HLSLPROGRAM
                #pragma vertex Vert
                #pragma fragment FragEASU
                #pragma target 4.5

                #pragma multi_compile_local_fragment _ _ENABLE_ALPHA_OUTPUT
            ENDHLSL
        }
    }

    Fallback Off
}
```
