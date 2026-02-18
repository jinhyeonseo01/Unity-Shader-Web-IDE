---
title: "(Generated Code) <URP>/Shaders/PostProcessing/UberPost.shader"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/PostProcessing/UberPost.shader`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 359
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `HDR_INPUT` | 21 | [go](#mc-hdr-input-l21) |
| Macro | `BLOOM` | 40 | [go](#mc-bloom-l40) |
| Macro | `BLOOM_DIRT` | 42 | [go](#mc-bloom-dirt-l42) |
| Macro | `DistCenter` | 75 | [go](#mc-distcenter-l75) |
| Macro | `DistAxis` | 76 | [go](#mc-distaxis-l76) |
| Macro | `DistTheta` | 77 | [go](#mc-disttheta-l77) |
| Macro | `DistSigma` | 78 | [go](#mc-distsigma-l78) |
| Macro | `DistScale` | 79 | [go](#mc-distscale-l79) |
| Macro | `DistIntensity` | 80 | [go](#mc-distintensity-l80) |
| Macro | `ChromaAmount` | 82 | [go](#mc-chromaamount-l82) |
| Macro | `BloomIntensity` | 84 | [go](#mc-bloomintensity-l84) |
| Macro | `BloomTint` | 85 | [go](#mc-bloomtint-l85) |
| Macro | `LensDirtScale` | 86 | [go](#mc-lensdirtscale-l86) |
| Macro | `LensDirtOffset` | 87 | [go](#mc-lensdirtoffset-l87) |
| Macro | `LensDirtIntensity` | 88 | [go](#mc-lensdirtintensity-l88) |
| Macro | `VignetteColor` | 90 | [go](#mc-vignettecolor-l90) |
| Macro | `VignetteCenterEye0` | 92 | [go](#mc-vignettecentereye0-l92) |
| Macro | `VignetteCenterEye1` | 93 | [go](#mc-vignettecentereye1-l93) |
| Macro | `VignetteCenter` | 95 | [go](#mc-vignettecenter-l95) |
| Macro | `VignetteIntensity` | 97 | [go](#mc-vignetteintensity-l97) |
| Macro | `VignetteSmoothness` | 98 | [go](#mc-vignettesmoothness-l98) |
| Macro | `VignetteRoundness` | 99 | [go](#mc-vignetteroundness-l99) |
| Macro | `LutParams` | 101 | [go](#mc-lutparams-l101) |
| Macro | `PostExposure` | 102 | [go](#mc-postexposure-l102) |
| Macro | `UserLutParams` | 103 | [go](#mc-userlutparams-l103) |
| Macro | `UserLutContribution` | 104 | [go](#mc-userlutcontribution-l104) |
| Macro | `GrainIntensity` | 106 | [go](#mc-grainintensity-l106) |
| Macro | `GrainResponse` | 107 | [go](#mc-grainresponse-l107) |
| Macro | `GrainScale` | 108 | [go](#mc-grainscale-l108) |
| Macro | `GrainOffset` | 109 | [go](#mc-grainoffset-l109) |
| Macro | `DitheringScale` | 111 | [go](#mc-ditheringscale-l111) |
| Macro | `DitheringOffset` | 112 | [go](#mc-ditheringoffset-l112) |
| Macro | `AlphaScale` | 114 | [go](#mc-alphascale-l114) |
| Macro | `AlphaBias` | 115 | [go](#mc-alphabias-l115) |
| Macro | `MinNits` | 117 | [go](#mc-minnits-l117) |
| Macro | `MaxNits` | 118 | [go](#mc-maxnits-l118) |
| Macro | `PaperWhite` | 119 | [go](#mc-paperwhite-l119) |
| Macro | `OneOverPaperWhite` | 120 | [go](#mc-oneoverpaperwhite-l120) |
| Function | `DistortUV` | 122 | [go](#fn-distortuv-l122) |
| Function | `FragUberPost` | 149 | [go](#fn-fraguberpost-l149) |
| Function | `if` | 189 | [go](#fn-if-l189) |
| Function | `if` | 280 | [go](#fn-if-l280) |

## Definitions

<a id="mc-hdr-input-l21"></a>
### Macro: `HDR_INPUT`

- line: 21
- snippet: `#define HDR_INPUT 1 // this should be defined when HDR_ENCODING is defined`

<a id="mc-bloom-l40"></a>
### Macro: `BLOOM`

- line: 40
- snippet: `#define BLOOM`

<a id="mc-bloom-dirt-l42"></a>
### Macro: `BLOOM_DIRT`

- line: 42
- snippet: `#define BLOOM_DIRT`

<a id="mc-distcenter-l75"></a>
### Macro: `DistCenter`

- line: 75
- snippet: `#define DistCenter              _Distortion_Params1.xy`

<a id="mc-distaxis-l76"></a>
### Macro: `DistAxis`

- line: 76
- snippet: `#define DistAxis                _Distortion_Params1.zw`

<a id="mc-disttheta-l77"></a>
### Macro: `DistTheta`

- line: 77
- snippet: `#define DistTheta               _Distortion_Params2.x`

<a id="mc-distsigma-l78"></a>
### Macro: `DistSigma`

- line: 78
- snippet: `#define DistSigma               _Distortion_Params2.y`

<a id="mc-distscale-l79"></a>
### Macro: `DistScale`

- line: 79
- snippet: `#define DistScale               _Distortion_Params2.z`

<a id="mc-distintensity-l80"></a>
### Macro: `DistIntensity`

- line: 80
- snippet: `#define DistIntensity           _Distortion_Params2.w`

<a id="mc-chromaamount-l82"></a>
### Macro: `ChromaAmount`

- line: 82
- snippet: `#define ChromaAmount            _Chroma_Params.x`

<a id="mc-bloomintensity-l84"></a>
### Macro: `BloomIntensity`

- line: 84
- snippet: `#define BloomIntensity          _Bloom_Params.x`

<a id="mc-bloomtint-l85"></a>
### Macro: `BloomTint`

- line: 85
- snippet: `#define BloomTint               _Bloom_Params.yzw`

<a id="mc-lensdirtscale-l86"></a>
### Macro: `LensDirtScale`

- line: 86
- snippet: `#define LensDirtScale           _LensDirt_Params.xy`

<a id="mc-lensdirtoffset-l87"></a>
### Macro: `LensDirtOffset`

- line: 87
- snippet: `#define LensDirtOffset          _LensDirt_Params.zw`

<a id="mc-lensdirtintensity-l88"></a>
### Macro: `LensDirtIntensity`

- line: 88
- snippet: `#define LensDirtIntensity       _LensDirt_Intensity.x`

<a id="mc-vignettecolor-l90"></a>
### Macro: `VignetteColor`

- line: 90
- snippet: `#define VignetteColor           _Vignette_Params1.xyz`

<a id="mc-vignettecentereye0-l92"></a>
### Macro: `VignetteCenterEye0`

- line: 92
- snippet: `#define VignetteCenterEye0      _Vignette_ParamsXR.xy`

<a id="mc-vignettecentereye1-l93"></a>
### Macro: `VignetteCenterEye1`

- line: 93
- snippet: `#define VignetteCenterEye1      _Vignette_ParamsXR.zw`

<a id="mc-vignettecenter-l95"></a>
### Macro: `VignetteCenter`

- line: 95
- snippet: `#define VignetteCenter          _Vignette_Params2.xy`

<a id="mc-vignetteintensity-l97"></a>
### Macro: `VignetteIntensity`

- line: 97
- snippet: `#define VignetteIntensity       _Vignette_Params2.z`

<a id="mc-vignettesmoothness-l98"></a>
### Macro: `VignetteSmoothness`

- line: 98
- snippet: `#define VignetteSmoothness      _Vignette_Params2.w`

<a id="mc-vignetteroundness-l99"></a>
### Macro: `VignetteRoundness`

- line: 99
- snippet: `#define VignetteRoundness       _Vignette_Params1.w`

<a id="mc-lutparams-l101"></a>
### Macro: `LutParams`

- line: 101
- snippet: `#define LutParams               _Lut_Params.xyz`

<a id="mc-postexposure-l102"></a>
### Macro: `PostExposure`

- line: 102
- snippet: `#define PostExposure            _Lut_Params.w`

<a id="mc-userlutparams-l103"></a>
### Macro: `UserLutParams`

- line: 103
- snippet: `#define UserLutParams           _UserLut_Params.xyz`

<a id="mc-userlutcontribution-l104"></a>
### Macro: `UserLutContribution`

- line: 104
- snippet: `#define UserLutContribution     _UserLut_Params.w`

<a id="mc-grainintensity-l106"></a>
### Macro: `GrainIntensity`

- line: 106
- snippet: `#define GrainIntensity          _Grain_Params.x`

<a id="mc-grainresponse-l107"></a>
### Macro: `GrainResponse`

- line: 107
- snippet: `#define GrainResponse           _Grain_Params.y`

<a id="mc-grainscale-l108"></a>
### Macro: `GrainScale`

- line: 108
- snippet: `#define GrainScale              _Grain_TilingParams.xy`

<a id="mc-grainoffset-l109"></a>
### Macro: `GrainOffset`

- line: 109
- snippet: `#define GrainOffset             _Grain_TilingParams.zw`

<a id="mc-ditheringscale-l111"></a>
### Macro: `DitheringScale`

- line: 111
- snippet: `#define DitheringScale          _Dithering_Params.xy`

<a id="mc-ditheringoffset-l112"></a>
### Macro: `DitheringOffset`

- line: 112
- snippet: `#define DitheringOffset         _Dithering_Params.zw`

<a id="mc-alphascale-l114"></a>
### Macro: `AlphaScale`

- line: 114
- snippet: `#define AlphaScale              1.0`

<a id="mc-alphabias-l115"></a>
### Macro: `AlphaBias`

- line: 115
- snippet: `#define AlphaBias               0.0`

<a id="mc-minnits-l117"></a>
### Macro: `MinNits`

- line: 117
- snippet: `#define MinNits                 _HDROutputLuminanceParams.x`

<a id="mc-maxnits-l118"></a>
### Macro: `MaxNits`

- line: 118
- snippet: `#define MaxNits                 _HDROutputLuminanceParams.y`

<a id="mc-paperwhite-l119"></a>
### Macro: `PaperWhite`

- line: 119
- snippet: `#define PaperWhite              _HDROutputLuminanceParams.z`

<a id="mc-oneoverpaperwhite-l120"></a>
### Macro: `OneOverPaperWhite`

- line: 120
- snippet: `#define OneOverPaperWhite       _HDROutputLuminanceParams.w`

<a id="fn-distortuv-l122"></a>
### Function: `DistortUV`

- line: 122
- snippet: `float2 DistortUV(float2 uv)`

<a id="fn-fraguberpost-l149"></a>
### Function: `FragUberPost`

- line: 149
- snippet: `half4 FragUberPost(Varyings input) : SV_Target`

<a id="fn-if-l189"></a>
### Function: `if`

- line: 189
- snippet: `UNITY_BRANCH if (_FOVEATED_RENDERING_NON_UNIFORM_RASTER)`

<a id="fn-if-l280"></a>
### Function: `if`

- line: 280
- snippet: `UNITY_BRANCH if(_HDR_OVERLAY)`

## Code

```shader
Shader "Hidden/Universal Render Pipeline/UberPost"
{
    HLSLINCLUDE
        #pragma multi_compile_local_fragment _ _DISTORTION
        #pragma multi_compile_local_fragment _ _CHROMATIC_ABERRATION
        #pragma multi_compile_local_fragment _ _BLOOM_LQ _BLOOM_HQ _BLOOM_LQ_DIRT _BLOOM_HQ_DIRT
        #pragma multi_compile_local_fragment _ _HDR_GRADING _TONEMAP_ACES _TONEMAP_NEUTRAL
        #pragma multi_compile_local_fragment _ _FILM_GRAIN
        #pragma multi_compile_local_fragment _ _DITHERING
        #pragma multi_compile_local_fragment _ _GAMMA_20 _LINEAR_TO_SRGB_CONVERSION
        #pragma multi_compile_local_fragment _ _USE_FAST_SRGB_LINEAR_CONVERSION
        #pragma multi_compile_local_fragment _ _ENABLE_ALPHA_OUTPUT
        #include_with_pragmas "Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl"
        #pragma multi_compile_fragment _ DEBUG_DISPLAY
        #pragma multi_compile_fragment _ SCREEN_COORD_OVERRIDE
        #pragma multi_compile_local_fragment _ HDR_INPUT HDR_ENCODING

        #pragma dynamic_branch_local_fragment _ _HDR_OVERLAY

        #ifdef HDR_ENCODING
        #define HDR_INPUT 1 // this should be defined when HDR_ENCODING is defined
        #endif

        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Filtering.hlsl"
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/ScreenCoordOverride.hlsl"
#ifdef HDR_INPUT
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl"
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/HDROutput.hlsl"
#endif

        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/Common.hlsl"
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Debug/DebuggingFullscreen.hlsl"
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/DynamicScalingClamping.hlsl"
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRendering.hlsl"

        // Hardcoded dependencies to reduce the number of variants
        #if _BLOOM_LQ || _BLOOM_HQ || _BLOOM_LQ_DIRT || _BLOOM_HQ_DIRT
            #define BLOOM
            #if _BLOOM_LQ_DIRT || _BLOOM_HQ_DIRT
                #define BLOOM_DIRT
            #endif
        #endif

        TEXTURE2D_X(_Bloom_Texture);
        TEXTURE2D(_LensDirt_Texture);
        TEXTURE2D(_Grain_Texture);
        TEXTURE2D(_InternalLut);
        TEXTURE2D(_UserLut);
        TEXTURE2D(_BlueNoise_Texture);
        TEXTURE2D_X(_OverlayUITexture);

        float4 _BloomTexture_TexelSize;
        float4 _Lut_Params;
        float4 _UserLut_Params;
        float4 _Bloom_Params;
        float4 _LensDirt_Params;
        float _LensDirt_Intensity;
        float4 _Distortion_Params1;
        float4 _Distortion_Params2;
        float _Chroma_Params;
        half4 _Vignette_Params1;
        float4 _Vignette_Params2;
    #ifdef USING_STEREO_MATRICES
        float4 _Vignette_ParamsXR;
    #endif
        float2 _Grain_Params;
        float4 _Grain_TilingParams;
        float4 _Bloom_Texture_TexelSize;
        float4 _Dithering_Params;
        float4 _HDROutputLuminanceParams;
        float4 _OffscreenUIViewportParams;

        #define DistCenter              _Distortion_Params1.xy
        #define DistAxis                _Distortion_Params1.zw
        #define DistTheta               _Distortion_Params2.x
        #define DistSigma               _Distortion_Params2.y
        #define DistScale               _Distortion_Params2.z
        #define DistIntensity           _Distortion_Params2.w

        #define ChromaAmount            _Chroma_Params.x

        #define BloomIntensity          _Bloom_Params.x
        #define BloomTint               _Bloom_Params.yzw
        #define LensDirtScale           _LensDirt_Params.xy
        #define LensDirtOffset          _LensDirt_Params.zw
        #define LensDirtIntensity       _LensDirt_Intensity.x

        #define VignetteColor           _Vignette_Params1.xyz
    #ifdef USING_STEREO_MATRICES
        #define VignetteCenterEye0      _Vignette_ParamsXR.xy
        #define VignetteCenterEye1      _Vignette_ParamsXR.zw
    #else
        #define VignetteCenter          _Vignette_Params2.xy
    #endif
        #define VignetteIntensity       _Vignette_Params2.z
        #define VignetteSmoothness      _Vignette_Params2.w
        #define VignetteRoundness       _Vignette_Params1.w

        #define LutParams               _Lut_Params.xyz
        #define PostExposure            _Lut_Params.w
        #define UserLutParams           _UserLut_Params.xyz
        #define UserLutContribution     _UserLut_Params.w

        #define GrainIntensity          _Grain_Params.x
        #define GrainResponse           _Grain_Params.y
        #define GrainScale              _Grain_TilingParams.xy
        #define GrainOffset             _Grain_TilingParams.zw

        #define DitheringScale          _Dithering_Params.xy
        #define DitheringOffset         _Dithering_Params.zw

        #define AlphaScale              1.0
        #define AlphaBias               0.0

        #define MinNits                 _HDROutputLuminanceParams.x
        #define MaxNits                 _HDROutputLuminanceParams.y
        #define PaperWhite              _HDROutputLuminanceParams.z
        #define OneOverPaperWhite       _HDROutputLuminanceParams.w

        float2 DistortUV(float2 uv)
        {
            // Note: this variant should never be set with XR
            #if _DISTORTION
            {
                uv = (uv - 0.5) * DistScale + 0.5;
                float2 ruv = DistAxis * (uv - 0.5 - DistCenter);
                float ru = length(float2(ruv));

                UNITY_BRANCH
                if (DistIntensity > 0.0)
                {
                    float wu = ru * DistTheta;
                    ru = tan(wu) * (rcp(ru * DistSigma + HALF_MIN)); // Add HALF_MIN to avoid 1/0
                    uv = uv + ruv * (ru - 1.0);
                }
                else
                {
                    ru = rcp(ru) * DistTheta * atan(ru * DistSigma);
                    uv = uv + ruv * (ru - 1.0);
                }
            }
            #endif

            return uv;
        }

        half4 FragUberPost(Varyings input) : SV_Target
        {
            UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);

            float2 uv = SCREEN_COORD_APPLY_SCALEBIAS(UnityStereoTransformScreenSpaceTex(input.texcoord));
            float2 uvDistorted = DistortUV(uv);

            // NOTE: Hlsl specifies missing input.a to fill 1 (0 for .rgb).
            // InputColor is a "bottom" layer for alpha output.
            half4 inputColor = SAMPLE_TEXTURE2D_X(_BlitTexture, sampler_LinearClamp, ClampUVForBilinear(SCREEN_COORD_REMOVE_SCALEBIAS(uvDistorted), _BlitTexture_TexelSize.xy));
            half3 color = inputColor.rgb;

            #if _CHROMATIC_ABERRATION
            {
                // Very fast version of chromatic aberration from HDRP using 3 samples and hardcoded
                // spectral lut. Performs significantly better on lower end GPUs.
                float2 coords = 2.0 * uv - 1.0;
                float2 end = uv - coords * dot(coords, coords) * ChromaAmount;
                float2 delta = (end - uv) / 3.0;

                half r = color.r;
                half g = SAMPLE_TEXTURE2D_X(_BlitTexture, sampler_LinearClamp, ClampUVForBilinear(SCREEN_COORD_REMOVE_SCALEBIAS(DistortUV(delta + uv)      ), _BlitTexture_TexelSize.xy)).y;
                half b = SAMPLE_TEXTURE2D_X(_BlitTexture, sampler_LinearClamp, ClampUVForBilinear(SCREEN_COORD_REMOVE_SCALEBIAS(DistortUV(delta * 2.0 + uv)), _BlitTexture_TexelSize.xy)).z;

                color = half3(r, g, b);
            }
            #endif

            // Gamma space... Just do the rest of Uber in linear and convert back to sRGB at the end
            #if UNITY_COLORSPACE_GAMMA
            {
                color = GetSRGBToLinear(color);
                inputColor = GetSRGBToLinear(inputColor);   // Deadcode removal if no effect on output color
            }
            #endif

            #if defined(BLOOM)
            {
                float2 uvBloom = ClampUVForBilinear(uvDistorted, _BloomTexture_TexelSize.xy);
                #if defined(SUPPORTS_FOVEATED_RENDERING_NON_UNIFORM_RASTER)
                UNITY_BRANCH if (_FOVEATED_RENDERING_NON_UNIFORM_RASTER)
                {
                    uvBloom = RemapFoveatedRenderingNonUniformToLinear(uvBloom);
                }
                #endif

                #if _BLOOM_HQ
                half3 bloom = SampleTexture2DBicubic(TEXTURE2D_X_ARGS(_Bloom_Texture, sampler_LinearClamp), SCREEN_COORD_REMOVE_SCALEBIAS(uvBloom), _Bloom_Texture_TexelSize.zwxy, (1.0).xx, unity_StereoEyeIndex).xyz;
                #else
                half3 bloom = SAMPLE_TEXTURE2D_X(_Bloom_Texture, sampler_LinearClamp, SCREEN_COORD_REMOVE_SCALEBIAS(uvBloom)).xyz;
                #endif

                #if UNITY_COLORSPACE_GAMMA
                bloom *= bloom; // γ to linear
                #endif

                bloom *= BloomIntensity;
                color += bloom * BloomTint;

                #if defined(BLOOM_DIRT)
                {
                    // UVs for the dirt texture should be DistortUV(uv * DirtScale + DirtOffset) but
                    // considering we use a cover-style scale on the dirt texture the difference
                    // isn't massive so we chose to save a few ALUs here instead in case lens
                    // distortion is active.
                    half3 dirt = SAMPLE_TEXTURE2D(_LensDirt_Texture, sampler_LinearClamp, uvDistorted * LensDirtScale + LensDirtOffset).xyz;
                    dirt *= LensDirtIntensity;
                    color += dirt * bloom.xyz;
                }
                #endif

                #if _ENABLE_ALPHA_OUTPUT
                // Bloom should also spread in areas with zero alpha, so we save the image with bloom here to do the mixing at the end of the shader
                inputColor.xyz = color.xyz;
                #endif
            }
            #endif

            // To save on variants we'll use an uniform branch for vignette. Lower end platforms
            // don't like these but if we're running Uber it means we're running more expensive
            // effects anyway. Lower-end devices would limit themselves to on-tile compatible effect
            // and thus this shouldn't too much of a problem (famous last words).
            UNITY_BRANCH
            if (VignetteIntensity > 0)
            {
            #ifdef USING_STEREO_MATRICES
                // With XR, the views can use asymmetric FOV which will have the center of each
                // view be at a different location.
                const float2 VignetteCenter = unity_StereoEyeIndex == 0 ? VignetteCenterEye0 : VignetteCenterEye1;
            #endif

                color = ApplyVignette(color, uvDistorted, VignetteCenter, VignetteIntensity, VignetteRoundness, VignetteSmoothness, VignetteColor);
            }

            // Color grading is always enabled when post-processing/uber is active
            {
                color = ApplyColorGrading(color, PostExposure, TEXTURE2D_ARGS(_InternalLut, sampler_LinearClamp), LutParams, TEXTURE2D_ARGS(_UserLut, sampler_LinearClamp), UserLutParams, UserLutContribution, PaperWhite, OneOverPaperWhite);
            }

            #if _FILM_GRAIN
            {
                color = ApplyGrain(color, uv, TEXTURE2D_ARGS(_Grain_Texture, sampler_LinearRepeat), GrainIntensity, GrainResponse, GrainScale, GrainOffset, OneOverPaperWhite);
            }
            #endif

            // When Unity is configured to use gamma color encoding, we ignore the request to convert to gamma 2.0 and instead fall back to sRGB encoding
            #if _GAMMA_20 && !UNITY_COLORSPACE_GAMMA
            {
                color = LinearToGamma20(color);
                inputColor = LinearToGamma20(inputColor);
            }
            // Back to sRGB
            #elif UNITY_COLORSPACE_GAMMA || _LINEAR_TO_SRGB_CONVERSION
            {
                color = GetLinearToSRGB(color);
                inputColor = LinearToSRGB(inputColor);
            }
            #endif

            #if _DITHERING
            {
                color = ApplyDithering(color, uv, TEXTURE2D_ARGS(_BlueNoise_Texture, sampler_PointRepeat), DitheringScale, DitheringOffset, PaperWhite, OneOverPaperWhite);
                // Assume color > 0 and prevent 0 - ditherNoise.
                // Negative colors can cause problems if fed back to the postprocess via render to FP16 texture.
                color = max(color, 0);
            }
            #endif

            #ifdef HDR_ENCODING
            {
                // HDR UI composition
                UNITY_BRANCH if(_HDR_OVERLAY)
                {
                    float2 uiCoord = input.texcoord * _OffscreenUIViewportParams.zw + _OffscreenUIViewportParams.xy;
                    float4 uiSample = SAMPLE_TEXTURE2D_X(_OverlayUITexture, sampler_PointClamp, uiCoord);
                    color.rgb = SceneUIComposition(uiSample, color.rgb, PaperWhite, MaxNits);
                }
            }
            #endif

            // Alpha mask
            #if _ENABLE_ALPHA_OUTPUT
            {
                // Post processing is not applied on pixels with zero alpha
                // The alpha scale and bias control how steep is the transition between the post-processed and plain regions
                half alpha = inputColor.a * AlphaScale + AlphaBias;
                // Saturate is necessary to avoid issues when additive blending pushes the alpha over 1.
                // NOTE: in UNITY_COLORSPACE_GAMMA we alpha blend in gamma here, linear otherwise.
                color.xyz = lerp(inputColor.xyz, color.xyz, saturate(alpha));
            }
            #endif

            #ifdef HDR_ENCODING
            {
                color.rgb = OETF(color.rgb, MaxNits);
            }
            #endif

            #if defined(DEBUG_DISPLAY)
            half4 debugColor = 0;

            if(CanDebugOverrideOutputColor(half4(color, 1), uv, debugColor))
            {
                return debugColor;
            }
            #endif

            #if _ENABLE_ALPHA_OUTPUT
            // Saturate is necessary to avoid issues when additive blending pushes the alpha over 1.
            return half4(color, saturate(inputColor.a));
            #else
            return half4(color, 1);
            #endif
        }

    ENDHLSL

    SubShader
    {
        Tags { "RenderType" = "Opaque" "RenderPipeline" = "UniversalPipeline"}

        Pass
        {
            Name "UberPost"

            LOD 100
            ZTest Always ZWrite Off Cull Off
            //ColorMask RGB

            HLSLPROGRAM
                #pragma vertex Vert
                #pragma fragment FragUberPost
            ENDHLSL
        }

        Pass
        {
            Name "UberPostXR"
            LOD 100
            ZWrite Off ZTest LEqual Blend Off Cull Off

            HLSLPROGRAM
                #include "Packages/com.unity.render-pipelines.universal/Shaders/XR/XRVisibilityMeshHelper.hlsl"

                #pragma vertex VertVisibilityMeshXR
                #pragma fragment FragUberPost
            ENDHLSL

        }
    }
}
```
