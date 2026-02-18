---
title: "(Generated Code) <URP>/Shaders/PostProcessing/Bloom.shader"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/PostProcessing/Bloom.shader`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 327
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `Scatter` | 18 | [go](#mc-scatter-l18) |
| Macro | `ClampMax` | 19 | [go](#mc-clampmax-l19) |
| Macro | `Threshold` | 20 | [go](#mc-threshold-l20) |
| Macro | `ThresholdKnee` | 21 | [go](#mc-thresholdknee-l21) |
| Macro | `KawaseDistance` | 24 | [go](#mc-kawasedistance-l24) |
| Macro | `KawaseScatter` | 25 | [go](#mc-kawasescatter-l25) |
| Macro | `DualScatter` | 26 | [go](#mc-dualscatter-l26) |
| Macro | `DualHalfScatter` | 27 | [go](#mc-dualhalfscatter-l27) |
| Function | `EncodeHDR` | 29 | [go](#fn-encodehdr-l29) |
| Function | `DecodeHDR` | 38 | [go](#fn-decodehdr-l38) |
| Function | `SampleHDR` | 49 | [go](#fn-samplehdr-l49) |
| Function | `SamplePrefilter` | 55 | [go](#fn-sampleprefilter-l55) |
| Function | `FragPrefilter` | 67 | [go](#fn-fragprefilter-l67) |
| Function | `if` | 73 | [go](#fn-if-l73) |
| Function | `FragBlurH` | 120 | [go](#fn-fragblurh-l120) |
| Function | `FragBlurV` | 144 | [go](#fn-fragblurv-l144) |
| Function | `Upsample` | 164 | [go](#fn-upsample-l164) |
| Function | `FragUpsample` | 177 | [go](#fn-fragupsample-l177) |
| Function | `FragKawase` | 184 | [go](#fn-fragkawase-l184) |
| Function | `FragDualDownsample` | 204 | [go](#fn-fragdualdownsample-l204) |
| Function | `FragDualUpsample` | 221 | [go](#fn-fragdualupsample-l221) |

## Definitions

<a id="mc-scatter-l18"></a>
### Macro: `Scatter`

- line: 18
- snippet: `#define Scatter             _Params.x`

<a id="mc-clampmax-l19"></a>
### Macro: `ClampMax`

- line: 19
- snippet: `#define ClampMax            _Params.y`

<a id="mc-threshold-l20"></a>
### Macro: `Threshold`

- line: 20
- snippet: `#define Threshold           _Params.z`

<a id="mc-thresholdknee-l21"></a>
### Macro: `ThresholdKnee`

- line: 21
- snippet: `#define ThresholdKnee       _Params.w`

<a id="mc-kawasedistance-l24"></a>
### Macro: `KawaseDistance`

- line: 24
- snippet: `#define KawaseDistance  _Params2.x`

<a id="mc-kawasescatter-l25"></a>
### Macro: `KawaseScatter`

- line: 25
- snippet: `#define KawaseScatter   _Params2.y`

<a id="mc-dualscatter-l26"></a>
### Macro: `DualScatter`

- line: 26
- snippet: `#define DualScatter     _Params2.z`

<a id="mc-dualhalfscatter-l27"></a>
### Macro: `DualHalfScatter`

- line: 27
- snippet: `#define DualHalfScatter _Params2.w`

<a id="fn-encodehdr-l29"></a>
### Function: `EncodeHDR`

- line: 29
- snippet: `half4 EncodeHDR(half3 color)`

<a id="fn-decodehdr-l38"></a>
### Function: `DecodeHDR`

- line: 38
- snippet: `half3 DecodeHDR(half4 data)`

<a id="fn-samplehdr-l49"></a>
### Function: `SampleHDR`

- line: 49
- snippet: `half3 SampleHDR(float2 uv, float2 offset)`

<a id="fn-sampleprefilter-l55"></a>
### Function: `SamplePrefilter`

- line: 55
- snippet: `half3 SamplePrefilter(float2 uv, float2 offset)`

<a id="fn-fragprefilter-l67"></a>
### Function: `FragPrefilter`

- line: 67
- snippet: `half4 FragPrefilter(Varyings input) : SV_Target`

<a id="fn-if-l73"></a>
### Function: `if`

- line: 73
- snippet: `UNITY_BRANCH if (_FOVEATED_RENDERING_NON_UNIFORM_RASTER)`

<a id="fn-fragblurh-l120"></a>
### Function: `FragBlurH`

- line: 120
- snippet: `half4 FragBlurH(Varyings input) : SV_Target`

<a id="fn-fragblurv-l144"></a>
### Function: `FragBlurV`

- line: 144
- snippet: `half4 FragBlurV(Varyings input) : SV_Target`

<a id="fn-upsample-l164"></a>
### Function: `Upsample`

- line: 164
- snippet: `half3 Upsample(float2 uv)`

<a id="fn-fragupsample-l177"></a>
### Function: `FragUpsample`

- line: 177
- snippet: `half4 FragUpsample(Varyings input) : SV_Target`

<a id="fn-fragkawase-l184"></a>
### Function: `FragKawase`

- line: 184
- snippet: `half4 FragKawase(Varyings input) : SV_Target`

<a id="fn-fragdualdownsample-l204"></a>
### Function: `FragDualDownsample`

- line: 204
- snippet: `half4 FragDualDownsample(Varyings input) : SV_Target`

<a id="fn-fragdualupsample-l221"></a>
### Function: `FragDualUpsample`

- line: 221
- snippet: `half4 FragDualUpsample(Varyings input) : SV_Target`

## Code

```shader
Shader "Hidden/Universal Render Pipeline/Bloom"
{
    HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Filtering.hlsl"
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl"
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/DynamicScalingClamping.hlsl"
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/UnityInput.hlsl"
        #include_with_pragmas "Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl"
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRendering.hlsl"

        TEXTURE2D_X(_SourceTexLowMip);
        float4 _SourceTexLowMip_TexelSize;

        float4 _Params; // x: scatter, y: clamp, z: threshold (linear), w: threshold knee

        #define Scatter             _Params.x
        #define ClampMax            _Params.y
        #define Threshold           _Params.z
        #define ThresholdKnee       _Params.w

        float4 _Params2; // x: kawaseDistance y: kawaseScatter z: dualScatter w: dualScatter * 0.5
        #define KawaseDistance  _Params2.x
        #define KawaseScatter   _Params2.y
        #define DualScatter     _Params2.z
        #define DualHalfScatter _Params2.w

        half4 EncodeHDR(half3 color)
        {
        #if UNITY_COLORSPACE_GAMMA
            color = sqrt(color); // linear to γ
        #endif

            return half4(color, 1.0);
        }

        half3 DecodeHDR(half4 data)
        {
            half3 color = data.xyz;

        #if UNITY_COLORSPACE_GAMMA
            color *= color; // γ to linear
        #endif

            return color;
        }

        half3 SampleHDR(float2 uv,  float2 offset)
        {
            float2 texelSize = _BlitTexture_TexelSize.xy;
            return DecodeHDR(SAMPLE_TEXTURE2D_X(_BlitTexture, sampler_LinearClamp, ClampUVForBilinear(uv - offset * texelSize, texelSize)));
        }

        half3 SamplePrefilter(float2 uv,  float2 offset)
        {
            float2 texelSize = _BlitTexture_TexelSize.xy;
            half4 color = SAMPLE_TEXTURE2D_X(_BlitTexture, sampler_LinearClamp, uv + texelSize * offset);
            #if _ENABLE_ALPHA_OUTPUT
                // When alpha is enabled, regions with zero alpha should not generate any bloom / glow. Therefore we pre-multipy the color with the alpha channel here and the rest
                // of the computations remain float3. Still, when bloom is applied to the final image, bloom will still be spread on regions with zero alpha (see UberPost.compute)
                color.xyz *= color.w;
            #endif
            return color.xyz;
        }

        half4 FragPrefilter(Varyings input) : SV_Target
        {
            UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);
            float2 uv = UnityStereoTransformScreenSpaceTex(input.texcoord);

#if defined(SUPPORTS_FOVEATED_RENDERING_NON_UNIFORM_RASTER)
            UNITY_BRANCH if (_FOVEATED_RENDERING_NON_UNIFORM_RASTER)
            {
                uv = RemapFoveatedRenderingLinearToNonUniform(uv);
            }
#endif

        #if _BLOOM_HQ
            half3 A = SamplePrefilter(uv, float2(-1.0, -1.0));
            half3 B = SamplePrefilter(uv, float2( 0.0, -1.0));
            half3 C = SamplePrefilter(uv, float2( 1.0, -1.0));
            half3 D = SamplePrefilter(uv, float2(-0.5, -0.5));
            half3 E = SamplePrefilter(uv, float2( 0.5, -0.5));
            half3 F = SamplePrefilter(uv, float2(-1.0,  0.0));
            half3 G = SamplePrefilter(uv, float2( 0.0,  0.0));
            half3 H = SamplePrefilter(uv, float2( 1.0,  0.0));
            half3 I = SamplePrefilter(uv, float2(-0.5,  0.5));
            half3 J = SamplePrefilter(uv, float2( 0.5,  0.5));
            half3 K = SamplePrefilter(uv, float2(-1.0,  1.0));
            half3 L = SamplePrefilter(uv, float2( 0.0,  1.0));
            half3 M = SamplePrefilter(uv, float2( 1.0,  1.0));

            half2 div = (1.0 / 4.0) * half2(0.5, 0.125);

            half3 color = (D + E + I + J) * div.x;
            color += (A + B + G + F) * div.y;
            color += (B + C + H + G) * div.y;
            color += (F + G + L + K) * div.y;
            color += (G + H + M + L) * div.y;
        #else
            half3 color = SamplePrefilter(uv, float2(0,0));
        #endif

            // User controlled clamp to limit crazy high broken spec
            color = min(ClampMax, color);

            // Thresholding
            half brightness = Max3(color.r, color.g, color.b);
            half softness = clamp(brightness - Threshold + ThresholdKnee, 0.0, 2.0 * ThresholdKnee);
            softness = (softness * softness) / (4.0 * ThresholdKnee + 1e-4);
            half multiplier = max(brightness - Threshold, softness) / max(brightness, 1e-4);
            color *= multiplier;

            // Clamp colors to positive once in prefilter. Encode can have a sqrt, and sqrt(-x) == NaN. Up/Downsample passes would then spread the NaN.
            color = max(color, 0);
            return EncodeHDR(color);
        }

        half4 FragBlurH(Varyings input) : SV_Target
        {
            UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);
            float2 texelSize = _BlitTexture_TexelSize.xy * 2.0;
            float2 uv = UnityStereoTransformScreenSpaceTex(input.texcoord);

            // 9-tap gaussian blur on the downsampled source
            half3 c0 = DecodeHDR(SAMPLE_TEXTURE2D_X(_BlitTexture, sampler_LinearClamp, ClampUVForBilinear(uv - float2(texelSize.x * 4.0, 0.0), texelSize)));
            half3 c1 = DecodeHDR(SAMPLE_TEXTURE2D_X(_BlitTexture, sampler_LinearClamp, ClampUVForBilinear(uv - float2(texelSize.x * 3.0, 0.0), texelSize)));
            half3 c2 = DecodeHDR(SAMPLE_TEXTURE2D_X(_BlitTexture, sampler_LinearClamp, ClampUVForBilinear(uv - float2(texelSize.x * 2.0, 0.0), texelSize)));
            half3 c3 = DecodeHDR(SAMPLE_TEXTURE2D_X(_BlitTexture, sampler_LinearClamp, ClampUVForBilinear(uv - float2(texelSize.x * 1.0, 0.0), texelSize)));
            half3 c4 = DecodeHDR(SAMPLE_TEXTURE2D_X(_BlitTexture, sampler_LinearClamp, ClampUVForBilinear(uv                                 , texelSize)));
            half3 c5 = DecodeHDR(SAMPLE_TEXTURE2D_X(_BlitTexture, sampler_LinearClamp, ClampUVForBilinear(uv + float2(texelSize.x * 1.0, 0.0), texelSize)));
            half3 c6 = DecodeHDR(SAMPLE_TEXTURE2D_X(_BlitTexture, sampler_LinearClamp, ClampUVForBilinear(uv + float2(texelSize.x * 2.0, 0.0), texelSize)));
            half3 c7 = DecodeHDR(SAMPLE_TEXTURE2D_X(_BlitTexture, sampler_LinearClamp, ClampUVForBilinear(uv + float2(texelSize.x * 3.0, 0.0), texelSize)));
            half3 c8 = DecodeHDR(SAMPLE_TEXTURE2D_X(_BlitTexture, sampler_LinearClamp, ClampUVForBilinear(uv + float2(texelSize.x * 4.0, 0.0), texelSize)));

            half3 color = c0 * 0.01621622 + c1 * 0.05405405 + c2 * 0.12162162 + c3 * 0.19459459
                        + c4 * 0.22702703
                        + c5 * 0.19459459 + c6 * 0.12162162 + c7 * 0.05405405 + c8 * 0.01621622;

            return EncodeHDR(color);
        }

        half4 FragBlurV(Varyings input) : SV_Target
        {
            UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);
            float2 texelSize = _BlitTexture_TexelSize.xy;
            float2 uv = UnityStereoTransformScreenSpaceTex(input.texcoord);

            // Optimized bilinear 5-tap gaussian on the same-sized source (9-tap equivalent)
            half3 c0 = SampleHDR(uv, -float2(0.0, 3.23076923));
            half3 c1 = SampleHDR(uv, -float2(0.0, 1.38461538));
            half3 c2 = SampleHDR(uv,  float2(0.0, 0.0));
            half3 c3 = SampleHDR(uv, +float2(0.0, 1.38461538));
            half3 c4 = SampleHDR(uv, +float2(0.0, 3.23076923));

            half3 color = c0 * 0.07027027 + c1 * 0.31621622
                        + c2 * 0.22702703
                        + c3 * 0.31621622 + c4 * 0.07027027;

            return EncodeHDR(color);
        }

        half3 Upsample(float2 uv)
        {
            half3 highMip = DecodeHDR(SAMPLE_TEXTURE2D_X(_BlitTexture, sampler_LinearClamp, uv));

        #if _BLOOM_HQ
            half3 lowMip = DecodeHDR(SampleTexture2DBicubic(TEXTURE2D_X_ARGS(_SourceTexLowMip, sampler_LinearClamp), uv, _SourceTexLowMip_TexelSize.zwxy, (1.0).xx, unity_StereoEyeIndex));
        #else
            half3 lowMip = DecodeHDR(SAMPLE_TEXTURE2D_X(_SourceTexLowMip, sampler_LinearClamp, uv));
        #endif

            return lerp(highMip, lowMip, Scatter);
        }

        half4 FragUpsample(Varyings input) : SV_Target
        {
            UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);
            half3 color = Upsample(UnityStereoTransformScreenSpaceTex(input.texcoord));
            return EncodeHDR(color);
        }

        half4 FragKawase(Varyings input) : SV_Target
        {
            UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);
            float2 uv = UnityStereoTransformScreenSpaceTex(input.texcoord);

            const float d = KawaseDistance;

            half3 c0 = SampleHDR(uv, float2( d,  d));
            half3 c1 = SampleHDR(uv, float2(-d,  d));
            half3 c2 = SampleHDR(uv, float2(-d, -d));
            half3 c3 = SampleHDR(uv, float2( d, -d));

            half3 color = (c0 + c1 + c2 + c3) * 0.25;

            if (KawaseScatter < 0.999)
                color = lerp(SampleHDR(uv, float2( 0,  0)), color, Scatter);

            return EncodeHDR(color);
        }

        half4 FragDualDownsample(Varyings input) : SV_Target
        {
            UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);
            float2 uv = UnityStereoTransformScreenSpaceTex(input.texcoord);

            half3 c0 = SampleHDR(uv, float2(0, 0));

            half3 c1 = SampleHDR(uv, float2( 0.5,  0.5));
            half3 c2 = SampleHDR(uv, float2(-0.5,  0.5));
            half3 c3 = SampleHDR(uv, float2(-0.5, -0.5));
            half3 c4 = SampleHDR(uv, float2( 0.5, -0.5));

            half3 color = (1.0 / 8.0) * (c0 * 4.0 + c1 + c2 + c3 + c4);

            return EncodeHDR(color);
        }

        half4 FragDualUpsample(Varyings input) : SV_Target
        {
            UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);
            float2 uv = UnityStereoTransformScreenSpaceTex(input.texcoord);

            const float hs = DualHalfScatter;
            half3 c1 = SampleHDR(uv, float2( hs,  hs));
            half3 c2 = SampleHDR(uv, float2(-hs,  hs));
            half3 c3 = SampleHDR(uv, float2(-hs, -hs));
            half3 c4 = SampleHDR(uv, float2( hs, -hs));

            const float s = DualScatter;
            half3 c5 = SampleHDR(uv, float2(-s, 0.0));
            half3 c6 = SampleHDR(uv, float2( s, 0.0));
            half3 c7 = SampleHDR(uv, float2( 0.0,  s));
            half3 c8 = SampleHDR(uv, float2( 0.0, -s));

            half3 color = (1.0 / 12.0) *
                ((c1 + c2 + c3 + c4) * 2.0 +
                  c5 + c6 + c7 + c8);

            return EncodeHDR(color);
        }


    ENDHLSL

    SubShader
    {
        Tags { "RenderType" = "Opaque" "RenderPipeline" = "UniversalPipeline"}
        LOD 100
        ZTest Always ZWrite Off Cull Off

        Pass // 0
        {
            Name "Bloom Prefilter"

            HLSLPROGRAM
                #pragma vertex Vert
                #pragma fragment FragPrefilter
                #pragma multi_compile_local_fragment _ _BLOOM_HQ
                #pragma multi_compile_fragment _ _ENABLE_ALPHA_OUTPUT
            ENDHLSL
        }

        Pass // 1
        {
            Name "Bloom Blur Horizontal"

            HLSLPROGRAM
                #pragma vertex Vert
                #pragma fragment FragBlurH
            ENDHLSL
        }

        Pass // 2
        {
            Name "Bloom Blur Vertical"

            HLSLPROGRAM
                #pragma vertex Vert
                #pragma fragment FragBlurV
            ENDHLSL
        }

        Pass // 3
        {
            Name "Bloom Upsample"

            HLSLPROGRAM
                #pragma vertex Vert
                #pragma fragment FragUpsample
                #pragma multi_compile_local_fragment _ _BLOOM_HQ
            ENDHLSL
        }

        Pass // 4
        {
            Name "Bloom Kawase"

            HLSLPROGRAM
                #pragma vertex Vert
                #pragma fragment FragKawase
            ENDHLSL
        }

        Pass // 5
        {
            Name "Bloom Dual Downsample"

            HLSLPROGRAM
                #pragma vertex Vert
                #pragma fragment FragDualDownsample
            ENDHLSL
        }

        Pass // 6
        {
            Name "Bloom Dual Upsample"

            HLSLPROGRAM
                #pragma vertex Vert
                #pragma fragment FragDualUpsample
            ENDHLSL
        }
    }
}
```
