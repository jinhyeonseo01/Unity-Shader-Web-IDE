---
title: "(Generated Code) <URP>/Shaders/Utils/BlitHDROverlay.shader"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/Utils/BlitHDROverlay.shader`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 115
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `MinNits` | 24 | [go](#mc-minnits-l24) |
| Macro | `MaxNits` | 25 | [go](#mc-maxnits-l25) |
| Macro | `PaperWhite` | 26 | [go](#mc-paperwhite-l26) |
| Function | `SceneComposition` | 28 | [go](#fn-scenecomposition-l28) |
| Function | `FragBlitHDR` | 41 | [go](#fn-fragblithdr-l41) |
| Function | `FragmentURPBlitHDR` | 56 | [go](#fn-fragmenturpblithdr-l56) |
| Function | `FragmentURPBlitBilinearSampler` | 88 | [go](#fn-fragmenturpblitbilinearsampler-l88) |
| Function | `FragmentURPBlitPointSampler` | 106 | [go](#fn-fragmenturpblitpointsampler-l106) |

## Definitions

<a id="mc-minnits-l24"></a>
### Macro: `MinNits`

- line: 24
- snippet: `#define MinNits    _HDROutputLuminanceParams.x`

<a id="mc-maxnits-l25"></a>
### Macro: `MaxNits`

- line: 25
- snippet: `#define MaxNits    _HDROutputLuminanceParams.y`

<a id="mc-paperwhite-l26"></a>
### Macro: `PaperWhite`

- line: 26
- snippet: `#define PaperWhite _HDROutputLuminanceParams.z`

<a id="fn-scenecomposition-l28"></a>
### Function: `SceneComposition`

- line: 28
- snippet: `float4 SceneComposition(float4 color, float4 uiSample)`

<a id="fn-fragblithdr-l41"></a>
### Function: `FragBlitHDR`

- line: 41
- snippet: `float4 FragBlitHDR(Varyings input, SamplerState s)`

<a id="fn-fragmenturpblithdr-l56"></a>
### Function: `FragmentURPBlitHDR`

- line: 56
- snippet: `half4 FragmentURPBlitHDR(Varyings input, SamplerState blitsampler)`

<a id="fn-fragmenturpblitbilinearsampler-l88"></a>
### Function: `FragmentURPBlitBilinearSampler`

- line: 88
- snippet: `half4 FragmentURPBlitBilinearSampler(Varyings input) : SV_Target`

<a id="fn-fragmenturpblitpointsampler-l106"></a>
### Function: `FragmentURPBlitPointSampler`

- line: 106
- snippet: `half4 FragmentURPBlitPointSampler(Varyings input) : SV_Target`

## Code

```shader
Shader "Hidden/Universal/BlitHDROverlay"
{
    HLSLINCLUDE
        #pragma target 2.0
        #pragma editor_sync_compilation
        #pragma multi_compile_local_fragment _ HDR_COLORSPACE_CONVERSION HDR_ENCODING HDR_COLORSPACE_CONVERSION_AND_ENCODING

        #pragma dynamic_branch_local_fragment _ _HDR_OVERLAY

        // Core.hlsl for XR dependencies
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl"
        // Color.hlsl and HDROutput.hlsl for color space conversion and encoding
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl"
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/HDROutput.hlsl"
        // DebuggingFullscreen.hlsl for URP debug draw
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Debug/DebuggingFullscreen.hlsl"

        TEXTURE2D_X(_OverlayUITexture);

        float4 _HDROutputLuminanceParams;
        float4 _OffscreenUIViewportParams;

        #define MinNits    _HDROutputLuminanceParams.x
        #define MaxNits    _HDROutputLuminanceParams.y
        #define PaperWhite _HDROutputLuminanceParams.z

        float4 SceneComposition(float4 color, float4 uiSample)
        {
#if defined(HDR_COLORSPACE_CONVERSION)
            color.rgb = RotateRec709ToOutputSpace(color.rgb) * PaperWhite;
#endif

#if defined(HDR_ENCODING)
            color.rgb = SceneUIComposition(uiSample, color.rgb, PaperWhite, MaxNits);
            color.rgb = OETF(color.rgb, MaxNits);
#endif
            return color;
        }

        float4 FragBlitHDR(Varyings input, SamplerState s)
        {
            float4 color = FragBlit(input, s);
            if(!_HDR_OVERLAY)
            {
                return color;
            }

            float2 uiCoord = input.texcoord * _OffscreenUIViewportParams.zw + _OffscreenUIViewportParams.xy;
            float4 uiSample = SAMPLE_TEXTURE2D_X(_OverlayUITexture, sampler_PointClamp, uiCoord);
            return SceneComposition(color, uiSample);
        }

        // Specialized blit with URP debug draw support and UI overlay support for HDR output
        // Keep in sync with CoreBlit.shader
        half4 FragmentURPBlitHDR(Varyings input, SamplerState blitsampler)
        {
            half4 color = FragBlitHDR(input, blitsampler);

            #if defined(DEBUG_DISPLAY)
            half4 debugColor = 0;
            float2 uv = input.texcoord;
            if (CanDebugOverrideOutputColor(color, uv, debugColor))
            {
                return debugColor;
            }
            #endif

            return color;
        }
    ENDHLSL

    SubShader
    {
        Tags{ "RenderPipeline" = "UniversalPipeline" }

        // 0: Bilinear blit with debug draw support
        Pass
        {
            Name "BilinearDebugDraw"
            ZWrite Off ZTest Always Blend Off Cull Off

            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment FragmentURPBlitBilinearSampler
            #pragma multi_compile_fragment _ DEBUG_DISPLAY

            half4 FragmentURPBlitBilinearSampler(Varyings input) : SV_Target
            {
                return FragmentURPBlitHDR(input, sampler_LinearClamp);
            }
            ENDHLSL
        }

        // 1: Nearest blit with debug draw support
        Pass
        {
            Name "NearestDebugDraw"
            ZWrite Off ZTest Always Blend Off Cull Off

            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment FragmentURPBlitPointSampler
            #pragma multi_compile_fragment _ DEBUG_DISPLAY

            half4 FragmentURPBlitPointSampler(Varyings input) : SV_Target
            {
                return FragmentURPBlitHDR(input, sampler_PointClamp);
            }
            ENDHLSL
        }
    }

    Fallback Off
}
```
