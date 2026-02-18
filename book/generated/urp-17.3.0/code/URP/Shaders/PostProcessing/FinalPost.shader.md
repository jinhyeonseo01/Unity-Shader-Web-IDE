---
title: "(Generated Code) <URP>/Shaders/PostProcessing/FinalPost.shader"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/PostProcessing/FinalPost.shader`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 225
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `HDR_INPUT` | 20 | [go](#mc-hdr-input-l20) |
| Macro | `GrainIntensity` | 38 | [go](#mc-grainintensity-l38) |
| Macro | `GrainResponse` | 39 | [go](#mc-grainresponse-l39) |
| Macro | `GrainScale` | 40 | [go](#mc-grainscale-l40) |
| Macro | `GrainOffset` | 41 | [go](#mc-grainoffset-l41) |
| Macro | `DitheringScale` | 43 | [go](#mc-ditheringscale-l43) |
| Macro | `DitheringOffset` | 44 | [go](#mc-ditheringoffset-l44) |
| Macro | `MinNits` | 46 | [go](#mc-minnits-l46) |
| Macro | `MaxNits` | 47 | [go](#mc-maxnits-l47) |
| Macro | `PaperWhite` | 48 | [go](#mc-paperwhite-l48) |
| Macro | `OneOverPaperWhite` | 49 | [go](#mc-oneoverpaperwhite-l49) |
| Macro | `FSR_INPUT_TEXTURE` | 52 | [go](#mc-fsr-input-texture-l52) |
| Macro | `FSR_INPUT_SAMPLER` | 53 | [go](#mc-fsr-input-sampler-l53) |
| Macro | `FSR_EASU_ONE_OVER_PAPER_WHITE` | 57 | [go](#mc-fsr-easu-one-over-paper-white-l57) |
| Function | `FragFinalPost` | 61 | [go](#fn-fragfinalpost-l61) |
| Function | `if` | 129 | [go](#fn-if-l129) |

## Definitions

<a id="mc-hdr-input-l20"></a>
### Macro: `HDR_INPUT`

- line: 20
- snippet: `#define HDR_INPUT 1 // this should be defined when HDR_COLORSPACE_CONVERSION or HDR_ENCODING are defined`

<a id="mc-grainintensity-l38"></a>
### Macro: `GrainIntensity`

- line: 38
- snippet: `#define GrainIntensity          _Grain_Params.x`

<a id="mc-grainresponse-l39"></a>
### Macro: `GrainResponse`

- line: 39
- snippet: `#define GrainResponse           _Grain_Params.y`

<a id="mc-grainscale-l40"></a>
### Macro: `GrainScale`

- line: 40
- snippet: `#define GrainScale              _Grain_TilingParams.xy`

<a id="mc-grainoffset-l41"></a>
### Macro: `GrainOffset`

- line: 41
- snippet: `#define GrainOffset             _Grain_TilingParams.zw`

<a id="mc-ditheringscale-l43"></a>
### Macro: `DitheringScale`

- line: 43
- snippet: `#define DitheringScale          _Dithering_Params.xy`

<a id="mc-ditheringoffset-l44"></a>
### Macro: `DitheringOffset`

- line: 44
- snippet: `#define DitheringOffset         _Dithering_Params.zw`

<a id="mc-minnits-l46"></a>
### Macro: `MinNits`

- line: 46
- snippet: `#define MinNits                 _HDROutputLuminanceParams.x`

<a id="mc-maxnits-l47"></a>
### Macro: `MaxNits`

- line: 47
- snippet: `#define MaxNits                 _HDROutputLuminanceParams.y`

<a id="mc-paperwhite-l48"></a>
### Macro: `PaperWhite`

- line: 48
- snippet: `#define PaperWhite              _HDROutputLuminanceParams.z`

<a id="mc-oneoverpaperwhite-l49"></a>
### Macro: `OneOverPaperWhite`

- line: 49
- snippet: `#define OneOverPaperWhite       _HDROutputLuminanceParams.w`

<a id="mc-fsr-input-texture-l52"></a>
### Macro: `FSR_INPUT_TEXTURE`

- line: 52
- snippet: `#define FSR_INPUT_TEXTURE _BlitTexture`

<a id="mc-fsr-input-sampler-l53"></a>
### Macro: `FSR_INPUT_SAMPLER`

- line: 53
- snippet: `#define FSR_INPUT_SAMPLER sampler_LinearClamp`

<a id="mc-fsr-easu-one-over-paper-white-l57"></a>
### Macro: `FSR_EASU_ONE_OVER_PAPER_WHITE`

- line: 57
- snippet: `#define FSR_EASU_ONE_OVER_PAPER_WHITE  OneOverPaperWhite`

<a id="fn-fragfinalpost-l61"></a>
### Function: `FragFinalPost`

- line: 61
- snippet: `half4 FragFinalPost(Varyings input) : SV_Target`

<a id="fn-if-l129"></a>
### Function: `if`

- line: 129
- snippet: `UNITY_BRANCH if(_HDR_OVERLAY)`

## Code

```shader
Shader "Hidden/Universal Render Pipeline/FinalPost"
{
    HLSLINCLUDE
        #pragma multi_compile_local_fragment _ _POINT_SAMPLING _RCAS _EASU_RCAS_AND_HDR_INPUT
        #pragma multi_compile_local_fragment _ _FXAA
        #pragma multi_compile_local_fragment _ _FILM_GRAIN
        #pragma multi_compile_local_fragment _ _DITHERING
        #pragma multi_compile_local_fragment _ _LINEAR_TO_SRGB_CONVERSION
        #pragma multi_compile_local_fragment _ _ENABLE_ALPHA_OUTPUT
        #pragma multi_compile_fragment _ DEBUG_DISPLAY
        #pragma multi_compile_fragment _ SCREEN_COORD_OVERRIDE
        #pragma multi_compile_local_fragment _ HDR_INPUT HDR_COLORSPACE_CONVERSION HDR_ENCODING HDR_COLORSPACE_CONVERSION_AND_ENCODING

        #pragma dynamic_branch_local_fragment _ _HDR_OVERLAY

        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl"
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/ScreenCoordOverride.hlsl"
#if defined(HDR_COLORSPACE_CONVERSION) || defined(HDR_ENCODING) || defined(HDR_COLORSPACE_CONVERSION_AND_ENCODING)
        #define HDR_INPUT 1 // this should be defined when HDR_COLORSPACE_CONVERSION or HDR_ENCODING are defined
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/HDROutput.hlsl"
#endif
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Debug/DebuggingFullscreen.hlsl"
        #include "Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/Common.hlsl"

        TEXTURE2D(_Grain_Texture);
        TEXTURE2D(_BlueNoise_Texture);
        TEXTURE2D_X(_OverlayUITexture);

        float4 _SourceSize;
        float2 _Grain_Params;
        float4 _Grain_TilingParams;
        float4 _Dithering_Params;
        float4 _HDROutputLuminanceParams;
        float4 _OffscreenUIViewportParams;

        #define GrainIntensity          _Grain_Params.x
        #define GrainResponse           _Grain_Params.y
        #define GrainScale              _Grain_TilingParams.xy
        #define GrainOffset             _Grain_TilingParams.zw

        #define DitheringScale          _Dithering_Params.xy
        #define DitheringOffset         _Dithering_Params.zw

        #define MinNits                 _HDROutputLuminanceParams.x
        #define MaxNits                 _HDROutputLuminanceParams.y
        #define PaperWhite              _HDROutputLuminanceParams.z
        #define OneOverPaperWhite       _HDROutputLuminanceParams.w

        #if SHADER_TARGET >= 45
            #define FSR_INPUT_TEXTURE _BlitTexture
            #define FSR_INPUT_SAMPLER sampler_LinearClamp

            // If HDR_INPUT is defined, we must also define FSR_EASU_ONE_OVER_PAPER_WHITE before including the FSR common header.
            // URP doesn't actually uses EASU from finalPost shader, only RCAS.
            #define FSR_EASU_ONE_OVER_PAPER_WHITE  OneOverPaperWhite
            #include "Packages/com.unity.render-pipelines.core/Runtime/PostProcessing/Shaders/FSRCommon.hlsl"
        #endif

        half4 FragFinalPost(Varyings input) : SV_Target
        {
            UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);

            float2 uv = UnityStereoTransformScreenSpaceTex(input.texcoord);
            float2 positionNDC = uv;
            int2   positionSS  = uv * _SourceSize.xy;

            #if _POINT_SAMPLING
                // Hlsl specifies missing input.a to fill 1 (0 for .rgb).
                half4 color = SAMPLE_TEXTURE2D_X(_BlitTexture, sampler_PointClamp, uv);
            #elif (_RCAS || _EASU_RCAS_AND_HDR_INPUT) && SHADER_TARGET >= 45
                half4 color = half4(ApplyRCAS(positionSS), 1.0);
                // When Unity is configured to use gamma color encoding, we must convert back from linear after RCAS is performed.
                // (The input color data for this shader variant is always linearly encoded because RCAS requires it)
            #if _EASU_RCAS_AND_HDR_INPUT
                // Revert operation from ScalingSetup.shader
                color.rgb = FastTonemapInvert(color.rgb) * PaperWhite;
            #endif
            #if UNITY_COLORSPACE_GAMMA
                color = GetLinearToSRGB(color);
            #endif
            #if _ENABLE_ALPHA_OUTPUT
                color.a = SAMPLE_TEXTURE2D_X(_BlitTexture, sampler_LinearClamp, uv).a;
            #endif
            #else
                half4 color = SAMPLE_TEXTURE2D_X(_BlitTexture, sampler_LinearClamp, uv);
            #endif

            #if _FXAA
            {
            #if _ENABLE_ALPHA_OUTPUT
                // When alpha processing is enabled, FXAA should not affect pixels with zero alpha
                UNITY_BRANCH
                if(color.a > 0)
                    color.rgb = ApplyFXAA(color.rgb, positionNDC, positionSS, _SourceSize, _BlitTexture, PaperWhite, OneOverPaperWhite);
            #else
                    color.rgb = ApplyFXAA(color.rgb, positionNDC, positionSS, _SourceSize, _BlitTexture, PaperWhite, OneOverPaperWhite);
            #endif
            }
            #endif

            #if _FILM_GRAIN
            {
                color.rgb = ApplyGrain(color.rgb, SCREEN_COORD_APPLY_SCALEBIAS(positionNDC), TEXTURE2D_ARGS(_Grain_Texture, sampler_LinearRepeat), GrainIntensity, GrainResponse, GrainScale, GrainOffset, OneOverPaperWhite);
            }
            #endif

            #if _LINEAR_TO_SRGB_CONVERSION
            {
                color = LinearToSRGB(color);
            }
            #endif

            #if _DITHERING
            {
                color.rgb = ApplyDithering(color.rgb, SCREEN_COORD_APPLY_SCALEBIAS(positionNDC), TEXTURE2D_ARGS(_BlueNoise_Texture, sampler_PointRepeat), DitheringScale, DitheringOffset, PaperWhite, OneOverPaperWhite);
            }
            #endif

            #ifdef HDR_COLORSPACE_CONVERSION
            {
                color.rgb = RotateRec709ToOutputSpace(color.rgb) * PaperWhite;
            }
            #endif

            #ifdef HDR_ENCODING
            {
                UNITY_BRANCH if(_HDR_OVERLAY)
                {
                    float2 uiCoord = input.texcoord * _OffscreenUIViewportParams.zw + _OffscreenUIViewportParams.xy;
                    float4 uiSample = SAMPLE_TEXTURE2D_X(_OverlayUITexture, sampler_PointClamp, uiCoord);
                    color.rgb = SceneUIComposition(uiSample, color.rgb, PaperWhite, MaxNits);
                }

                color.rgb = OETF(color.rgb, MaxNits);
            }
            #endif

            #if _ENABLE_ALPHA_OUTPUT
            half4 finalColor = color;
            #else
            half4 finalColor = half4(color.rgb, 1.0);
            #endif

            #if defined(DEBUG_DISPLAY)
            half4 debugColor = 0;

            if(CanDebugOverrideOutputColor(finalColor, uv, debugColor))
            {
                return debugColor;
            }
            #endif

            return finalColor;
        }

    ENDHLSL

    /// Standard FinalPost shader variant with support for FSR
    /// Note: FSR requires shader target 4.5 because it relies on texture gather instructions
    SubShader
    {
        Tags { "RenderType" = "Opaque" "RenderPipeline" = "UniversalPipeline"}

        Pass
        {
            Name "FinalPost"
            LOD 100
            ZTest Always ZWrite Off Cull Off
            HLSLPROGRAM
                #pragma vertex Vert
                #pragma fragment FragFinalPost
                #pragma target 4.5
            ENDHLSL
        }

        Pass
        {
            Name "FinalPostXR"
            LOD 100
            ZWrite Off ZTest LEqual Blend Off Cull Off

            HLSLPROGRAM
                #include "Packages/com.unity.render-pipelines.universal/Shaders/XR/XRVisibilityMeshHelper.hlsl"

                #pragma vertex VertVisibilityMeshXR
                #pragma fragment FragFinalPost
                #pragma target 4.5
            ENDHLSL
        }
    }

    /// Fallback version of FinalPost shader which lacks support for FSR
    SubShader
    {
        Tags { "RenderType" = "Opaque" "RenderPipeline" = "UniversalPipeline"}

        Pass
        {
            Name "FinalPost"
            LOD 100
            ZTest Always ZWrite Off Cull Off

            HLSLPROGRAM
                #pragma vertex Vert
                #pragma fragment FragFinalPost
            ENDHLSL
        }

        Pass
        {
            Name "FinalPostXR"
            LOD 100
            ZWrite Off ZTest LEqual Blend Off Cull Off

            HLSLPROGRAM
                #include "Packages/com.unity.render-pipelines.universal/Shaders/XR/XRVisibilityMeshHelper.hlsl"

                #pragma vertex VertVisibilityMeshXR
                #pragma fragment FragFinalPost
            ENDHLSL
        }
    }
}
```
