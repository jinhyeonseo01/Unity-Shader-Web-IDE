---
title: "(Generated Code) <CORE>/ShaderLibrary/Color.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/Color.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 736
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_COLOR_INCLUDED` | 2 | [go](#mc-unity-color-included-l2) |
| Function | `Gamma20ToLinear` | 15 | [go](#fn-gamma20tolinear-l15) |
| Function | `Gamma20ToLinear` | 20 | [go](#fn-gamma20tolinear-l20) |
| Function | `Gamma20ToLinear` | 25 | [go](#fn-gamma20tolinear-l25) |
| Function | `LinearToGamma20` | 30 | [go](#fn-lineartogamma20-l30) |
| Function | `LinearToGamma20` | 35 | [go](#fn-lineartogamma20-l35) |
| Function | `LinearToGamma20` | 40 | [go](#fn-lineartogamma20-l40) |
| Function | `Gamma22ToLinear` | 46 | [go](#fn-gamma22tolinear-l46) |
| Function | `Gamma22ToLinear` | 51 | [go](#fn-gamma22tolinear-l51) |
| Function | `Gamma22ToLinear` | 56 | [go](#fn-gamma22tolinear-l56) |
| Function | `LinearToGamma22` | 61 | [go](#fn-lineartogamma22-l61) |
| Function | `LinearToGamma22` | 66 | [go](#fn-lineartogamma22-l66) |
| Function | `LinearToGamma22` | 71 | [go](#fn-lineartogamma22-l71) |
| Function | `SRGBToLinear` | 77 | [go](#fn-srgbtolinear-l77) |
| Function | `SRGBToLinear` | 88 | [go](#fn-srgbtolinear-l88) |
| Function | `SRGBToLinear` | 93 | [go](#fn-srgbtolinear-l93) |
| Function | `SRGBToLinear` | 98 | [go](#fn-srgbtolinear-l98) |
| Function | `LinearToSRGB` | 103 | [go](#fn-lineartosrgb-l103) |
| Function | `LinearToSRGB` | 108 | [go](#fn-lineartosrgb-l108) |
| Function | `LinearToSRGB` | 113 | [go](#fn-lineartosrgb-l113) |
| Function | `LinearToSRGB` | 118 | [go](#fn-lineartosrgb-l118) |
| Function | `FastSRGBToLinear` | 125 | [go](#fn-fastsrgbtolinear-l125) |
| Function | `FastSRGBToLinear` | 130 | [go](#fn-fastsrgbtolinear-l130) |
| Function | `FastSRGBToLinear` | 135 | [go](#fn-fastsrgbtolinear-l135) |
| Function | `FastSRGBToLinear` | 140 | [go](#fn-fastsrgbtolinear-l140) |
| Function | `FastLinearToSRGB` | 145 | [go](#fn-fastlineartosrgb-l145) |
| Function | `FastLinearToSRGB` | 150 | [go](#fn-fastlineartosrgb-l150) |
| Function | `FastLinearToSRGB` | 155 | [go](#fn-fastlineartosrgb-l155) |
| Function | `FastLinearToSRGB` | 160 | [go](#fn-fastlineartosrgb-l160) |
| Function | `Luminance` | 172 | [go](#fn-luminance-l172) |
| Function | `Luminance` | 178 | [go](#fn-luminance-l178) |
| Function | `AcesLuminance` | 183 | [go](#fn-acesluminance-l183) |
| Function | `AcesLuminance` | 188 | [go](#fn-acesluminance-l188) |
| Function | `ScotopicLuminance` | 197 | [go](#fn-scotopicluminance-l197) |
| Function | `ScotopicLuminance` | 205 | [go](#fn-scotopicluminance-l205) |
| Macro | `YCOCG_CHROMA_BIAS` | 213 | [go](#mc-ycocg-chroma-bias-l213) |
| Function | `RGBToYCoCg` | 214 | [go](#fn-rgbtoycocg-l214) |
| Function | `YCoCgToRGB` | 224 | [go](#fn-ycocgtorgb-l224) |
| Function | `YCoCgCheckBoardEdgeFilter` | 240 | [go](#fn-ycocgcheckboardedgefilter-l240) |
| Function | `LinearToLMS` | 252 | [go](#fn-lineartolms-l252) |
| Function | `LMSToLinear` | 264 | [go](#fn-lmstolinear-l264) |
| Function | `RgbToHsv` | 280 | [go](#fn-rgbtohsv-l280) |
| Function | `HsvToRgb` | 290 | [go](#fn-hsvtorgb-l290) |
| Function | `RotateHue` | 297 | [go](#fn-rotatehue-l297) |
| Function | `xyYtoXYZ` | 307 | [go](#fn-xyytoxyz-l307) |
| Function | `XYZtoxy` | 320 | [go](#fn-xyztoxy-l320) |
| Function | `SoftLight` | 327 | [go](#fn-softlight-l327) |
| Macro | `USE_PRECISE_LOGC` | 341 | [go](#mc-use-precise-logc-l341) |
| Struct | `ParamsLogC` | 343 | [go](#st-paramslogc-l343) |
| Function | `LinearToLogC_Precise` | 360 | [go](#fn-lineartologc-precise-l360) |
| Function | `LinearToLogC` | 371 | [go](#fn-lineartologc-l371) |
| Function | `LogCToLinear_Precise` | 384 | [go](#fn-logctolinear-precise-l384) |
| Function | `LogCToLinear` | 395 | [go](#fn-logctolinear-l395) |
| Function | `Desaturate` | 412 | [go](#fn-desaturate-l412) |
| Function | `FastTonemapPerChannel` | 424 | [go](#fn-fasttonemapperchannel-l424) |
| Function | `FastTonemapPerChannel` | 429 | [go](#fn-fasttonemapperchannel-l429) |
| Function | `FastTonemap` | 434 | [go](#fn-fasttonemap-l434) |
| Function | `FastTonemap` | 439 | [go](#fn-fasttonemap-l439) |
| Function | `FastTonemap` | 444 | [go](#fn-fasttonemap-l444) |
| Function | `FastTonemap` | 449 | [go](#fn-fasttonemap-l449) |
| Function | `FastTonemapPerChannelInvert` | 454 | [go](#fn-fasttonemapperchannelinvert-l454) |
| Function | `FastTonemapPerChannelInvert` | 459 | [go](#fn-fasttonemapperchannelinvert-l459) |
| Function | `FastTonemapInvert` | 464 | [go](#fn-fasttonemapinvert-l464) |
| Function | `FastTonemapInvert` | 469 | [go](#fn-fasttonemapinvert-l469) |
| Function | `ApplyLut3D` | 476 | [go](#fn-applylut3d-l476) |
| Function | `ApplyLut2D` | 484 | [go](#fn-applylut2d-l484) |
| Function | `GetLutStripValue` | 501 | [go](#fn-getlutstripvalue-l501) |
| Function | `NeutralCurve` | 525 | [go](#fn-neutralcurve-l525) |
| Macro | `TONEMAPPING_CLAMP_MAX` | 530 | [go](#mc-tonemapping-clamp-max-l530) |
| Function | `NeutralTonemap` | 535 | [go](#fn-neutraltonemap-l535) |
| Function | `EvalCustomSegment` | 566 | [go](#fn-evalcustomsegment-l566) |
| Function | `EvalCustomCurve` | 580 | [go](#fn-evalcustomcurve-l580) |
| Function | `if` | 590 | [go](#fn-if-l590) |
| Function | `CustomTonemap` | 605 | [go](#fn-customtonemap-l605) |
| Macro | `SAT` | 616 | [go](#mc-sat-l616) |
| Function | `InvertibleTonemap` | 617 | [go](#fn-invertibletonemap-l617) |
| Function | `InvertibleTonemapInverse` | 623 | [go](#fn-invertibletonemapinverse-l623) |
| Macro | `TONEMAPPING_USE_FULL_ACES` | 632 | [go](#mc-tonemapping-use-full-aces-l632) |
| Function | `AcesTonemap` | 635 | [go](#fn-acestonemap-l635) |
| Function | `EncodeRGBM` | 719 | [go](#fn-encodergbm-l719) |
| Function | `DecodeRGBM` | 727 | [go](#fn-decodergbm-l727) |

## Definitions

<a id="mc-unity-color-included-l2"></a>
### Macro: `UNITY_COLOR_INCLUDED`

- line: 2
- snippet: `#define UNITY_COLOR_INCLUDED`

<a id="fn-gamma20tolinear-l15"></a>
### Function: `Gamma20ToLinear`

- line: 15
- snippet: `real Gamma20ToLinear(real c)`

<a id="fn-gamma20tolinear-l20"></a>
### Function: `Gamma20ToLinear`

- line: 20
- snippet: `real3 Gamma20ToLinear(real3 c)`

<a id="fn-gamma20tolinear-l25"></a>
### Function: `Gamma20ToLinear`

- line: 25
- snippet: `real4 Gamma20ToLinear(real4 c)`

<a id="fn-lineartogamma20-l30"></a>
### Function: `LinearToGamma20`

- line: 30
- snippet: `real LinearToGamma20(real c)`

<a id="fn-lineartogamma20-l35"></a>
### Function: `LinearToGamma20`

- line: 35
- snippet: `real3 LinearToGamma20(real3 c)`

<a id="fn-lineartogamma20-l40"></a>
### Function: `LinearToGamma20`

- line: 40
- snippet: `real4 LinearToGamma20(real4 c)`

<a id="fn-gamma22tolinear-l46"></a>
### Function: `Gamma22ToLinear`

- line: 46
- snippet: `real Gamma22ToLinear(real c)`

<a id="fn-gamma22tolinear-l51"></a>
### Function: `Gamma22ToLinear`

- line: 51
- snippet: `real3 Gamma22ToLinear(real3 c)`

<a id="fn-gamma22tolinear-l56"></a>
### Function: `Gamma22ToLinear`

- line: 56
- snippet: `real4 Gamma22ToLinear(real4 c)`

<a id="fn-lineartogamma22-l61"></a>
### Function: `LinearToGamma22`

- line: 61
- snippet: `real LinearToGamma22(real c)`

<a id="fn-lineartogamma22-l66"></a>
### Function: `LinearToGamma22`

- line: 66
- snippet: `real3 LinearToGamma22(real3 c)`

<a id="fn-lineartogamma22-l71"></a>
### Function: `LinearToGamma22`

- line: 71
- snippet: `real4 LinearToGamma22(real4 c)`

<a id="fn-srgbtolinear-l77"></a>
### Function: `SRGBToLinear`

- line: 77
- snippet: `real SRGBToLinear(real c)`

<a id="fn-srgbtolinear-l88"></a>
### Function: `SRGBToLinear`

- line: 88
- snippet: `real2 SRGBToLinear(real2 c)`

<a id="fn-srgbtolinear-l93"></a>
### Function: `SRGBToLinear`

- line: 93
- snippet: `real3 SRGBToLinear(real3 c)`

<a id="fn-srgbtolinear-l98"></a>
### Function: `SRGBToLinear`

- line: 98
- snippet: `real4 SRGBToLinear(real4 c)`

<a id="fn-lineartosrgb-l103"></a>
### Function: `LinearToSRGB`

- line: 103
- snippet: `real LinearToSRGB(real c)`

<a id="fn-lineartosrgb-l108"></a>
### Function: `LinearToSRGB`

- line: 108
- snippet: `real2 LinearToSRGB(real2 c)`

<a id="fn-lineartosrgb-l113"></a>
### Function: `LinearToSRGB`

- line: 113
- snippet: `real3 LinearToSRGB(real3 c)`

<a id="fn-lineartosrgb-l118"></a>
### Function: `LinearToSRGB`

- line: 118
- snippet: `real4 LinearToSRGB(real4 c)`

<a id="fn-fastsrgbtolinear-l125"></a>
### Function: `FastSRGBToLinear`

- line: 125
- snippet: `real FastSRGBToLinear(real c)`

<a id="fn-fastsrgbtolinear-l130"></a>
### Function: `FastSRGBToLinear`

- line: 130
- snippet: `real2 FastSRGBToLinear(real2 c)`

<a id="fn-fastsrgbtolinear-l135"></a>
### Function: `FastSRGBToLinear`

- line: 135
- snippet: `real3 FastSRGBToLinear(real3 c)`

<a id="fn-fastsrgbtolinear-l140"></a>
### Function: `FastSRGBToLinear`

- line: 140
- snippet: `real4 FastSRGBToLinear(real4 c)`

<a id="fn-fastlineartosrgb-l145"></a>
### Function: `FastLinearToSRGB`

- line: 145
- snippet: `real FastLinearToSRGB(real c)`

<a id="fn-fastlineartosrgb-l150"></a>
### Function: `FastLinearToSRGB`

- line: 150
- snippet: `real2 FastLinearToSRGB(real2 c)`

<a id="fn-fastlineartosrgb-l155"></a>
### Function: `FastLinearToSRGB`

- line: 155
- snippet: `real3 FastLinearToSRGB(real3 c)`

<a id="fn-fastlineartosrgb-l160"></a>
### Function: `FastLinearToSRGB`

- line: 160
- snippet: `real4 FastLinearToSRGB(real4 c)`

<a id="fn-luminance-l172"></a>
### Function: `Luminance`

- line: 172
- snippet: `real Luminance(real3 linearRgb)`

<a id="fn-luminance-l178"></a>
### Function: `Luminance`

- line: 178
- snippet: `real Luminance(real4 linearRgba)`

<a id="fn-acesluminance-l183"></a>
### Function: `AcesLuminance`

- line: 183
- snippet: `real AcesLuminance(real3 linearRgb)`

<a id="fn-acesluminance-l188"></a>
### Function: `AcesLuminance`

- line: 188
- snippet: `real AcesLuminance(real4 linearRgba)`

<a id="fn-scotopicluminance-l197"></a>
### Function: `ScotopicLuminance`

- line: 197
- snippet: `real ScotopicLuminance(real3 xyzRgb)`

<a id="fn-scotopicluminance-l205"></a>
### Function: `ScotopicLuminance`

- line: 205
- snippet: `real ScotopicLuminance(real4 xyzRgba)`

<a id="mc-ycocg-chroma-bias-l213"></a>
### Macro: `YCOCG_CHROMA_BIAS`

- line: 213
- snippet: `#define YCOCG_CHROMA_BIAS (128.0 / 255.0)`

<a id="fn-rgbtoycocg-l214"></a>
### Function: `RGBToYCoCg`

- line: 214
- snippet: `real3 RGBToYCoCg(real3 rgb)`

<a id="fn-ycocgtorgb-l224"></a>
### Function: `YCoCgToRGB`

- line: 224
- snippet: `real3 YCoCgToRGB(real3 YCoCg)`

<a id="fn-ycocgcheckboardedgefilter-l240"></a>
### Function: `YCoCgCheckBoardEdgeFilter`

- line: 240
- snippet: `real YCoCgCheckBoardEdgeFilter(real centerLum, real2 a0, real2 a1, real2 a2, real2 a3)`

<a id="fn-lineartolms-l252"></a>
### Function: `LinearToLMS`

- line: 252
- snippet: `float3 LinearToLMS(float3 x)`

<a id="fn-lmstolinear-l264"></a>
### Function: `LMSToLinear`

- line: 264
- snippet: `float3 LMSToLinear(float3 x)`

<a id="fn-rgbtohsv-l280"></a>
### Function: `RgbToHsv`

- line: 280
- snippet: `real3 RgbToHsv(real3 c)`

<a id="fn-hsvtorgb-l290"></a>
### Function: `HsvToRgb`

- line: 290
- snippet: `real3 HsvToRgb(real3 c)`

<a id="fn-rotatehue-l297"></a>
### Function: `RotateHue`

- line: 297
- snippet: `real RotateHue(real value, real low, real hi)`

<a id="fn-xyytoxyz-l307"></a>
### Function: `xyYtoXYZ`

- line: 307
- snippet: `float3 xyYtoXYZ(float3 xyY)`

<a id="fn-xyztoxy-l320"></a>
### Function: `XYZtoxy`

- line: 320
- snippet: `float2 XYZtoxy(float3 XYZ)`

<a id="fn-softlight-l327"></a>
### Function: `SoftLight`

- line: 327
- snippet: `float3 SoftLight(float3 base, float3 blend)`

<a id="mc-use-precise-logc-l341"></a>
### Macro: `USE_PRECISE_LOGC`

- line: 341
- snippet: `#define USE_PRECISE_LOGC 0`

<a id="st-paramslogc-l343"></a>
### Struct: `ParamsLogC`

- line: 343
- snippet: `struct ParamsLogC`

<a id="fn-lineartologc-precise-l360"></a>
### Function: `LinearToLogC_Precise`

- line: 360
- snippet: `real LinearToLogC_Precise(real x)`

<a id="fn-lineartologc-l371"></a>
### Function: `LinearToLogC`

- line: 371
- snippet: `float3 LinearToLogC(float3 x)`

<a id="fn-logctolinear-precise-l384"></a>
### Function: `LogCToLinear_Precise`

- line: 384
- snippet: `real LogCToLinear_Precise(real x)`

<a id="fn-logctolinear-l395"></a>
### Function: `LogCToLinear`

- line: 395
- snippet: `float3 LogCToLinear(float3 x)`

<a id="fn-desaturate-l412"></a>
### Function: `Desaturate`

- line: 412
- snippet: `real3 Desaturate(real3 value, real saturation)`

<a id="fn-fasttonemapperchannel-l424"></a>
### Function: `FastTonemapPerChannel`

- line: 424
- snippet: `real FastTonemapPerChannel(real c)`

<a id="fn-fasttonemapperchannel-l429"></a>
### Function: `FastTonemapPerChannel`

- line: 429
- snippet: `real2 FastTonemapPerChannel(real2 c)`

<a id="fn-fasttonemap-l434"></a>
### Function: `FastTonemap`

- line: 434
- snippet: `real3 FastTonemap(real3 c)`

<a id="fn-fasttonemap-l439"></a>
### Function: `FastTonemap`

- line: 439
- snippet: `real4 FastTonemap(real4 c)`

<a id="fn-fasttonemap-l444"></a>
### Function: `FastTonemap`

- line: 444
- snippet: `real3 FastTonemap(real3 c, real w)`

<a id="fn-fasttonemap-l449"></a>
### Function: `FastTonemap`

- line: 449
- snippet: `real4 FastTonemap(real4 c, real w)`

<a id="fn-fasttonemapperchannelinvert-l454"></a>
### Function: `FastTonemapPerChannelInvert`

- line: 454
- snippet: `real FastTonemapPerChannelInvert(real c)`

<a id="fn-fasttonemapperchannelinvert-l459"></a>
### Function: `FastTonemapPerChannelInvert`

- line: 459
- snippet: `real2 FastTonemapPerChannelInvert(real2 c)`

<a id="fn-fasttonemapinvert-l464"></a>
### Function: `FastTonemapInvert`

- line: 464
- snippet: `real3 FastTonemapInvert(real3 c)`

<a id="fn-fasttonemapinvert-l469"></a>
### Function: `FastTonemapInvert`

- line: 469
- snippet: `real4 FastTonemapInvert(real4 c)`

<a id="fn-applylut3d-l476"></a>
### Function: `ApplyLut3D`

- line: 476
- snippet: `float3 ApplyLut3D(TEXTURE3D_PARAM(tex, samplerTex), float3 uvw, float2 scaleOffset)`

<a id="fn-applylut2d-l484"></a>
### Function: `ApplyLut2D`

- line: 484
- snippet: `float3 ApplyLut2D(TEXTURE2D_PARAM(tex, samplerTex), float3 uvw, float3 scaleOffset)`

<a id="fn-getlutstripvalue-l501"></a>
### Function: `GetLutStripValue`

- line: 501
- snippet: `float3 GetLutStripValue(float2 uv, float4 params)`

<a id="fn-neutralcurve-l525"></a>
### Function: `NeutralCurve`

- line: 525
- snippet: `real3 NeutralCurve(float3 x, real a, real b, real c, real d, real e, real f)`

<a id="mc-tonemapping-clamp-max-l530"></a>
### Macro: `TONEMAPPING_CLAMP_MAX`

- line: 530
- snippet: `#define TONEMAPPING_CLAMP_MAX 435.18712 //(-b + sqrt(b * b - 4 * a * (HALF_MAX - d * f))) / (2 * a * whiteScale)`

<a id="fn-neutraltonemap-l535"></a>
### Function: `NeutralTonemap`

- line: 535
- snippet: `real3 NeutralTonemap(real3 x)`

<a id="fn-evalcustomsegment-l566"></a>
### Function: `EvalCustomSegment`

- line: 566
- snippet: `real EvalCustomSegment(real x, real4 segmentA, real2 segmentB)`

<a id="fn-evalcustomcurve-l580"></a>
### Function: `EvalCustomCurve`

- line: 580
- snippet: `real EvalCustomCurve(real x, real3 curve, real4 toeSegmentA, real2 toeSegmentB, real4 midSegmentA, real2 midSegmentB, real4 shoSegmentA, real2 shoSegmentB)`

<a id="fn-if-l590"></a>
### Function: `if`

- line: 590
- snippet: `else if (x < curve.z)`

<a id="fn-customtonemap-l605"></a>
### Function: `CustomTonemap`

- line: 605
- snippet: `real3 CustomTonemap(real3 x, real3 curve, real4 toeSegmentA, real2 toeSegmentB, real4 midSegmentA, real2 midSegmentB, real4 shoSegmentA, real2 shoSegmentB)`

<a id="mc-sat-l616"></a>
### Macro: `SAT`

- line: 616
- snippet: `#define SAT 8.0f`

<a id="fn-invertibletonemap-l617"></a>
### Function: `InvertibleTonemap`

- line: 617
- snippet: `real3 InvertibleTonemap(real3 x)`

<a id="fn-invertibletonemapinverse-l623"></a>
### Function: `InvertibleTonemapInverse`

- line: 623
- snippet: `real3 InvertibleTonemapInverse(real3 x)`

<a id="mc-tonemapping-use-full-aces-l632"></a>
### Macro: `TONEMAPPING_USE_FULL_ACES`

- line: 632
- snippet: `#define TONEMAPPING_USE_FULL_ACES 0`

<a id="fn-acestonemap-l635"></a>
### Function: `AcesTonemap`

- line: 635
- snippet: `float3 AcesTonemap(float3 aces)`

<a id="fn-encodergbm-l719"></a>
### Function: `EncodeRGBM`

- line: 719
- snippet: `half4 EncodeRGBM(half3 color)`

<a id="fn-decodergbm-l727"></a>
### Function: `DecodeRGBM`

- line: 727
- snippet: `half3 DecodeRGBM(half4 rgbm)`

## Code

```hlsl
#ifndef UNITY_COLOR_INCLUDED
#define UNITY_COLOR_INCLUDED

#if SHADER_API_MOBILE || SHADER_API_GLES3 || SHADER_API_SWITCH || SHADER_API_SWITCH2 || defined(UNITY_UNIFIED_SHADER_PRECISION_MODEL)
#pragma warning (disable : 3205) // conversion of larger type to smaller
#endif

#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/ACES.hlsl"

//-----------------------------------------------------------------------------
// Gamma space - Assume positive values
//-----------------------------------------------------------------------------

// Gamma20
real Gamma20ToLinear(real c)
{
    return c * c;
}

real3 Gamma20ToLinear(real3 c)
{
    return c.rgb * c.rgb;
}

real4 Gamma20ToLinear(real4 c)
{
    return real4(Gamma20ToLinear(c.rgb), c.a);
}

real LinearToGamma20(real c)
{
    return sqrt(c);
}

real3 LinearToGamma20(real3 c)
{
    return sqrt(c.rgb);
}

real4 LinearToGamma20(real4 c)
{
    return real4(LinearToGamma20(c.rgb), c.a);
}

// Gamma22
real Gamma22ToLinear(real c)
{
    return PositivePow(c, real(2.2));
}

real3 Gamma22ToLinear(real3 c)
{
    return PositivePow(c.rgb, real3(2.2, 2.2, 2.2));
}

real4 Gamma22ToLinear(real4 c)
{
    return real4(Gamma22ToLinear(c.rgb), c.a);
}

real LinearToGamma22(real c)
{
    return PositivePow(c, real(0.454545454545455));
}

real3 LinearToGamma22(real3 c)
{
    return PositivePow(c.rgb, real3(0.454545454545455, 0.454545454545455, 0.454545454545455));
}

real4 LinearToGamma22(real4 c)
{
    return real4(LinearToGamma22(c.rgb), c.a);
}

// sRGB
real SRGBToLinear(real c)
{
#if defined(UNITY_COLORSPACE_GAMMA) && REAL_IS_HALF
    c = min(c, 100.0); // Make sure not to exceed HALF_MAX after the pow() below
#endif
    real linearRGBLo  = c / 12.92;
    real linearRGBHi  = PositivePow((c + 0.055) / 1.055, real(2.4));
    real linearRGB    = (c <= 0.04045) ? linearRGBLo : linearRGBHi;
    return linearRGB;
}

real2 SRGBToLinear(real2 c)
{
    return real2(SRGBToLinear(c.r), SRGBToLinear(c.g));
}

real3 SRGBToLinear(real3 c)
{
    return real3(SRGBToLinear(c.r), SRGBToLinear(c.g), SRGBToLinear(c.b));
}

real4 SRGBToLinear(real4 c)
{
    return real4(SRGBToLinear(c.r), SRGBToLinear(c.g), SRGBToLinear(c.b), c.a);
}

real LinearToSRGB(real c)
{
    return (c <= 0.0031308) ? (c * 12.9232102) : 1.055 * PositivePow(c, 1.0 / 2.4) - 0.055;
}

real2 LinearToSRGB(real2 c)
{
    return real2(LinearToSRGB(c.r), LinearToSRGB(c.g));
}

real3 LinearToSRGB(real3 c)
{
    return real3(LinearToSRGB(c.r), LinearToSRGB(c.g), LinearToSRGB(c.b));
}

real4 LinearToSRGB(real4 c)
{
    return real4(LinearToSRGB(c.r), LinearToSRGB(c.g), LinearToSRGB(c.b), c.a);
}

// TODO: Seb - To verify and refit!
// Ref: http://chilliant.blogspot.com.au/2012/08/srgb-approximations-for-hlsl.html?m=1
real FastSRGBToLinear(real c)
{
    return c * (c * (c * 0.305306011 + 0.682171111) + 0.012522878);
}

real2 FastSRGBToLinear(real2 c)
{
    return c * (c * (c * 0.305306011 + 0.682171111) + 0.012522878);
}

real3 FastSRGBToLinear(real3 c)
{
    return c * (c * (c * 0.305306011 + 0.682171111) + 0.012522878);
}

real4 FastSRGBToLinear(real4 c)
{
    return real4(FastSRGBToLinear(c.rgb), c.a);
}

real FastLinearToSRGB(real c)
{
    return saturate(1.055 * PositivePow(c, real(0.416666667)) - 0.055);
}

real2 FastLinearToSRGB(real2 c)
{
    return saturate(1.055 * PositivePow(c, real(0.416666667)) - 0.055);
}

real3 FastLinearToSRGB(real3 c)
{
    return saturate(1.055 * PositivePow(c, real(0.416666667)) - 0.055);
}

real4 FastLinearToSRGB(real4 c)
{
    return real4(FastLinearToSRGB(c.rgb), c.a);
}

//-----------------------------------------------------------------------------
// Color space
//-----------------------------------------------------------------------------

// Convert rgb to luminance
// with rgb in linear space with sRGB primaries and D65 white point
#ifndef BUILTIN_TARGET_API
real Luminance(real3 linearRgb)
{
    return dot(linearRgb, real3(0.2126729, 0.7151522, 0.0721750));
}
#endif

real Luminance(real4 linearRgba)
{
    return Luminance(linearRgba.rgb);
}

real AcesLuminance(real3 linearRgb)
{
    return dot(linearRgb, AP1_RGB2Y);
}

real AcesLuminance(real4 linearRgba)
{
    return AcesLuminance(linearRgba.rgb);
}

// Scotopic luminance approximation - input is in XYZ space
// Note: the range of values returned is approximately [0;4]
// "A spatial postprocessing algorithm for images of night scenes"
// William B. Thompson, Peter Shirley, and James A. Ferwerda
real ScotopicLuminance(real3 xyzRgb)
{
    real X = xyzRgb.x;
    real Y = xyzRgb.y;
    real Z = xyzRgb.z;
    return Y * (1.33 * (1.0 + (Y + Z) / X) - 1.68);
}

real ScotopicLuminance(real4 xyzRgba)
{
    return ScotopicLuminance(xyzRgba.rgb);
}

// This function take a rgb color (best is to provide color in sRGB space)
// and return a YCoCg color in [0..1] space for 8bit (An offset is apply in the function)
// Ref: http://www.nvidia.com/object/real-time-ycocg-dxt-compression.html
#define YCOCG_CHROMA_BIAS (128.0 / 255.0)
real3 RGBToYCoCg(real3 rgb)
{
    real3 YCoCg;
    YCoCg.x = dot(rgb, real3(0.25, 0.5, 0.25));
    YCoCg.y = dot(rgb, real3(0.5, 0.0, -0.5)) + YCOCG_CHROMA_BIAS;
    YCoCg.z = dot(rgb, real3(-0.25, 0.5, -0.25)) + YCOCG_CHROMA_BIAS;

    return YCoCg;
}

real3 YCoCgToRGB(real3 YCoCg)
{
    real Y = YCoCg.x;
    real Co = YCoCg.y - YCOCG_CHROMA_BIAS;
    real Cg = YCoCg.z - YCOCG_CHROMA_BIAS;

    real3 rgb;
    rgb.r = Y + Co - Cg;
    rgb.g = Y + Cg;
    rgb.b = Y - Co - Cg;

    return rgb;
}

// Following function can be use to reconstruct chroma component for a checkboard YCoCg pattern
// Reference: The Compact YCoCg Frame Buffer
real YCoCgCheckBoardEdgeFilter(real centerLum, real2 a0, real2 a1, real2 a2, real2 a3)
{
    real4 lum = real4(a0.x, a1.x, a2.x, a3.x);
    // Optimize: real4 w = 1.0 - step(30.0 / 255.0, abs(lum - centerLum));
    real4 w = 1.0 - saturate((abs(lum.xxxx - centerLum) - 30.0 / 255.0) * HALF_MAX);
    real W = w.x + w.y + w.z + w.w;
    // handle the special case where all the weights are zero.
    return  (W == 0.0) ? a0.y : (w.x * a0.y + w.y* a1.y + w.z* a2.y + w.w * a3.y) / W;
}

// Converts linear RGB to LMS
// Full float precision to avoid precision artefact when using ACES tonemapping
float3 LinearToLMS(float3 x)
{
    const real3x3 LIN_2_LMS_MAT = {
        3.90405e-1, 5.49941e-1, 8.92632e-3,
        7.08416e-2, 9.63172e-1, 1.35775e-3,
        2.31082e-2, 1.28021e-1, 9.36245e-1
    };

    return mul(LIN_2_LMS_MAT, x);
}

// Full float precision to avoid precision artefact when using ACES tonemapping
float3 LMSToLinear(float3 x)
{
    const real3x3 LMS_2_LIN_MAT = {
        2.85847e+0, -1.62879e+0, -2.48910e-2,
        -2.10182e-1,  1.15820e+0,  3.24281e-4,
        -4.18120e-2, -1.18169e-1,  1.06867e+0
    };

    return mul(LMS_2_LIN_MAT, x);
}

// Hue, Saturation, Value
// Ranges:
//  Hue [0.0, 1.0]
//  Sat [0.0, 1.0]
//  Lum [0.0, HALF_MAX]
real3 RgbToHsv(real3 c)
{
    const real4 K = real4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
    real4 p = lerp(real4(c.bg, K.wz), real4(c.gb, K.xy), step(c.b, c.g));
    real4 q = lerp(real4(p.xyw, c.r), real4(c.r, p.yzx), step(p.x, c.r));
    real d = q.x - min(q.w, q.y);
    const real e = 1.0e-4;
    return real3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
}

real3 HsvToRgb(real3 c)
{
    const real4 K = real4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
    real3 p = abs(frac(c.xxx + K.xyz) * 6.0 - K.www);
    return c.z * lerp(K.xxx, saturate(p - K.xxx), c.y);
}

real RotateHue(real value, real low, real hi)
{
    return (value < low)
            ? value + hi
            : (value > hi)
                ? value - hi
                : value;
}

// CIE xyY to CIE 1931 XYZ
float3 xyYtoXYZ(float3 xyY)
{
    float x = xyY.x;
    float y = xyY.y;
    float Y = xyY.z;

    float X = (Y / y) * x;
    float Z = (Y / y) * (1.0 - x - y);

    return float3(X, Y, Z);
}

// CIE 1931 XYZ to CIE xy (Y component not returned)
float2 XYZtoxy(float3 XYZ)
{
    return XYZ.xy / (dot(XYZ, 1));
}

// Soft-light blending mode use for split-toning. Works in HDR as long as `blend` is [0;1] which is
// fine for our use case.
float3 SoftLight(float3 base, float3 blend)
{
    float3 r1 = 2.0 * base * blend + base * base * (1.0 - 2.0 * blend);
    float3 r2 = sqrt(base) * (2.0 * blend - 1.0) + 2.0 * base * (1.0 - blend);
    float3 t = step(0.5, blend);
    return r2 * t + (1.0 - t) * r1;
}

// Alexa LogC converters (El 1000)
// See http://www.vocas.nl/webfm_send/964
// Max range is ~58.85666

// Set to 1 to use more precise but more expensive log/linear conversions. I haven't found a proper
// use case for the high precision version yet so I'm leaving this to 0.
#define USE_PRECISE_LOGC 0

struct ParamsLogC
{
    real cut;
    real a, b, c, d, e, f;
};

static const ParamsLogC LogC =
{
    0.011361, // cut
    5.555556, // a
    0.047996, // b
    0.244161, // c
    0.386036, // d
    5.301883, // e
    0.092819  // f
};

real LinearToLogC_Precise(real x)
{
    real o;
    if (x > LogC.cut)
        o = LogC.c * log10(max(LogC.a * x + LogC.b, 0.0)) + LogC.d;
    else
        o = LogC.e * x + LogC.f;
    return o;
}

// Full float precision to avoid precision artefact when using ACES tonemapping
float3 LinearToLogC(float3 x)
{
#if USE_PRECISE_LOGC
    return real3(
        LinearToLogC_Precise(x.x),
        LinearToLogC_Precise(x.y),
        LinearToLogC_Precise(x.z)
    );
#else
    return LogC.c * log10(max(LogC.a * x + LogC.b, 0.0)) + LogC.d;
#endif
}

real LogCToLinear_Precise(real x)
{
    real o;
    if (x > LogC.e * LogC.cut + LogC.f)
        o = (pow(10.0, (x - LogC.d) / LogC.c) - LogC.b) / LogC.a;
    else
        o = (x - LogC.f) / LogC.e;
    return o;
}

// Full float precision to avoid precision artefact when using ACES tonemapping
float3 LogCToLinear(float3 x)
{
#if USE_PRECISE_LOGC
    return real3(
        LogCToLinear_Precise(x.x),
        LogCToLinear_Precise(x.y),
        LogCToLinear_Precise(x.z)
    );
#else
    return (pow(10.0, (x - LogC.d) / LogC.c) - LogC.b) / LogC.a;
#endif
}

//-----------------------------------------------------------------------------
// Utilities
//-----------------------------------------------------------------------------

real3 Desaturate(real3 value, real saturation)
{
    // Saturation = Colorfulness / Brightness.
    // https://munsell.com/color-blog/difference-chroma-saturation/
    real  mean = Avg3(value.r, value.g, value.b);
    real3 dev  = value - mean;

    return mean + dev * saturation;
}

// Fast reversible tonemapper
// http://gpuopen.com/optimized-reversible-tonemapper-for-resolve/
real FastTonemapPerChannel(real c)
{
    return c * rcp(c + 1.0);
}

real2 FastTonemapPerChannel(real2 c)
{
    return c * rcp(c + 1.0);
}

real3 FastTonemap(real3 c)
{
    return c * rcp(Max3(c.r, c.g, c.b) + 1.0);
}

real4 FastTonemap(real4 c)
{
    return real4(FastTonemap(c.rgb), c.a);
}

real3 FastTonemap(real3 c, real w)
{
    return c * (w * rcp(Max3(c.r, c.g, c.b) + 1.0));
}

real4 FastTonemap(real4 c, real w)
{
    return real4(FastTonemap(c.rgb, w), c.a);
}

real FastTonemapPerChannelInvert(real c)
{
    return c * rcp(1.0 - c);
}

real2 FastTonemapPerChannelInvert(real2 c)
{
    return c * rcp(1.0 - c);
}

real3 FastTonemapInvert(real3 c)
{
    return c * rcp(1.0 - Max3(c.r, c.g, c.b));
}

real4 FastTonemapInvert(real4 c)
{
    return real4(FastTonemapInvert(c.rgb), c.a);
}

// 3D LUT grading
// scaleOffset = (1 / lut_size, lut_size - 1)
float3 ApplyLut3D(TEXTURE3D_PARAM(tex, samplerTex), float3 uvw, float2 scaleOffset)
{
    uvw.xyz = uvw.xyz * scaleOffset.yyy * scaleOffset.xxx + scaleOffset.xxx * 0.5;
    return SAMPLE_TEXTURE3D_LOD(tex, samplerTex, uvw, 0.0).rgb;
}

// 2D LUT grading
// scaleOffset = (1 / lut_width, 1 / lut_height, lut_height - 1)
float3 ApplyLut2D(TEXTURE2D_PARAM(tex, samplerTex), float3 uvw, float3 scaleOffset)
{
    // Strip format where `height = sqrt(width)`
    uvw.z *= scaleOffset.z;
    float shift = floor(uvw.z);
    uvw.xy = uvw.xy * scaleOffset.z * scaleOffset.xy + scaleOffset.xy * 0.5;
    uvw.x += shift * scaleOffset.y;
    uvw.xyz = lerp(
        SAMPLE_TEXTURE2D_LOD(tex, samplerTex, uvw.xy, 0.0).rgb,
        SAMPLE_TEXTURE2D_LOD(tex, samplerTex, uvw.xy + float2(scaleOffset.y, 0.0), 0.0).rgb,
        uvw.z - shift
    );
    return uvw;
}

// Returns the default value for a given position on a 2D strip-format color lookup table
// params = (lut_height, 0.5 / lut_width, 0.5 / lut_height, lut_height / lut_height - 1)
float3 GetLutStripValue(float2 uv, float4 params)
{
    // scale up x from [0,1] to [0,lut_height], so that x is an integer at LUT boundaries (arranged in a strip)
    uv.x *= params.x;

    // make x vary between 0 and 1 within its LUT
    float lutBase = floor(uv.x);
    uv.x -= lutBase;

    // get the LUT index as value between 0 and (lut_height - 1)/lut_height
    float lutBaseU = lutBase * 2.0 * params.z;

    // shift the UV to vary between 0 and (lut_height - 1)/lut_height, arrange as color
    float3 color;
    color.rg = uv - params.zz;
    color.b = lutBaseU;

    // scale to vary between 0 and 1
    return color * params.w;
}

// Neutral tonemapping (Hable/Hejl/Frostbite)
// Input is linear RGB
// More accuracy to avoid NaN on extremely high values.
real3 NeutralCurve(float3 x, real a, real b, real c, real d, real e, real f)
{
    return real3(((x * (a * x + c * b) + d * e) / (x * (a * x + b) + d * f)) - e / f);
}

#define TONEMAPPING_CLAMP_MAX 435.18712 //(-b + sqrt(b * b - 4 * a * (HALF_MAX - d * f))) / (2 * a * whiteScale)
//Extremely high values cause NaN output when using fp16, we clamp to avoid the performace hit of switching to fp32
//The overflow happens in (x * (a * x + b) + d * f) of the NeutralCurve, highest value that avoids fp16 precision errors is ~571.56873
//Since whiteScale is constant (~1.31338) max input is ~435.18712

real3 NeutralTonemap(real3 x)
{
    // Make sure negative channels are clamped to 0.0 as this neutral tonemapper can't deal with them properly (unlike ACES)
    x = max((0.0).xxx, x);
    
    // Tonemap
    const real a = 0.2;
    const real b = 0.29;
    const real c = 0.24;
    const real d = 0.272;
    const real e = 0.02;
    const real f = 0.3;
    const real whiteLevel = 5.3;
    const real whiteClip = 1.0;

#if REAL_IS_HALF
    x = min(x, TONEMAPPING_CLAMP_MAX);
#endif

    real3 whiteScale = (1.0).xxx / NeutralCurve(whiteLevel, a, b, c, d, e, f);
    x = NeutralCurve(x * whiteScale, a, b, c, d, e, f);
    x *= whiteScale;

    // Post-curve white point adjustment
    x /= whiteClip.xxx;

    return x;
}

// Raw, unoptimized version of John Hable's artist-friendly tone curve
// Input is linear RGB
real EvalCustomSegment(real x, real4 segmentA, real2 segmentB)
{
    const real kOffsetX = segmentA.x;
    const real kOffsetY = segmentA.y;
    const real kScaleX  = segmentA.z;
    const real kScaleY  = segmentA.w;
    const real kLnA     = segmentB.x;
    const real kB       = segmentB.y;

    real x0 = (x - kOffsetX) * kScaleX;
    real y0 = (x0 > 0.0) ? exp(kLnA + kB * log(x0)) : 0.0;
    return y0 * kScaleY + kOffsetY;
}

real EvalCustomCurve(real x, real3 curve, real4 toeSegmentA, real2 toeSegmentB, real4 midSegmentA, real2 midSegmentB, real4 shoSegmentA, real2 shoSegmentB)
{
    real4 segmentA;
    real2 segmentB;

    if (x < curve.y)
    {
        segmentA = toeSegmentA;
        segmentB = toeSegmentB;
    }
    else if (x < curve.z)
    {
        segmentA = midSegmentA;
        segmentB = midSegmentB;
    }
    else
    {
        segmentA = shoSegmentA;
        segmentB = shoSegmentB;
    }

    return EvalCustomSegment(x, segmentA, segmentB);
}

// curve: x: inverseWhitePoint, y: x0, z: x1
real3 CustomTonemap(real3 x, real3 curve, real4 toeSegmentA, real2 toeSegmentB, real4 midSegmentA, real2 midSegmentB, real4 shoSegmentA, real2 shoSegmentB)
{
    real3 normX = x * curve.x;
    real3 ret;
    ret.x = EvalCustomCurve(normX.x, curve, toeSegmentA, toeSegmentB, midSegmentA, midSegmentB, shoSegmentA, shoSegmentB);
    ret.y = EvalCustomCurve(normX.y, curve, toeSegmentA, toeSegmentB, midSegmentA, midSegmentB, shoSegmentA, shoSegmentB);
    ret.z = EvalCustomCurve(normX.z, curve, toeSegmentA, toeSegmentB, midSegmentA, midSegmentB, shoSegmentA, shoSegmentB);
    return ret;
}

// Coming from STP, to replace when STP lands.
#define SAT 8.0f
real3 InvertibleTonemap(real3 x)
{
    real y = rcp(real(SAT) + Max3(x.r, x.g, x.b));
    return saturate(x * real(y));
}

real3 InvertibleTonemapInverse(real3 x)
{
    real y = rcp(max(real(1.0 / 32768.0), saturate(real(1.0 / SAT) - Max3(x.r, x.g, x.b) * real(1.0 / SAT))));
    return x * y;
}

// Filmic tonemapping (ACES fitting, unless TONEMAPPING_USE_FULL_ACES is set to 1)
// Input is ACES2065-1 (AP0 w/ linear encoding)
#ifndef TONEMAPPING_USE_FULL_ACES
#define TONEMAPPING_USE_FULL_ACES 0
#endif

float3 AcesTonemap(float3 aces)
{
#if TONEMAPPING_USE_FULL_ACES

    float3 oces = RRT(half3(aces));
    float3 odt = ODT_RGBmonitor_100nits_dim(oces);
    return odt;

#else

    // --- Glow module --- //
    half saturation = rgb_2_saturation(half3(aces));
    half ycIn = rgb_2_yc(half3(aces));
    half s = sigmoid_shaper((saturation - 0.4) / 0.2);
    float addedGlow = 1.0 + glow_fwd(ycIn, RRT_GLOW_GAIN * s, RRT_GLOW_MID);
    aces *= addedGlow;

    // --- Red modifier --- //
    half hue = rgb_2_hue(half3(aces));
    float centeredHue = center_hue(hue, RRT_RED_HUE); // UUM-125596 Must be float for subsequent calculations
    float hueWeight;
    {
        //hueWeight = cubic_basis_shaper(centeredHue, RRT_RED_WIDTH);
        hueWeight = smoothstep(0.0, 1.0, 1.0 - abs(2.0 * centeredHue / RRT_RED_WIDTH));
        hueWeight *= hueWeight;
    }

    aces.r += hueWeight * saturation * (RRT_RED_PIVOT - aces.r) * (1.0 - RRT_RED_SCALE);

    // --- ACES to RGB rendering space --- //
    float3 acescg = max(0.0, ACES_to_ACEScg(aces));

    // --- Global desaturation --- //
    //acescg = mul(RRT_SAT_MAT, acescg);
    acescg = lerp(dot(acescg, AP1_RGB2Y).xxx, acescg, RRT_SAT_FACTOR.xxx);

    // Apply RRT and ODT
    // https://github.com/TheRealMJP/BakingLab/blob/master/BakingLab/ACES.hlsl
    const float a = 0.0245786f;
    const float b = 0.000090537f;
    const float c = 0.983729f;
    const float d = 0.4329510f;
    const float e = 0.238081f;

#if defined(SHADER_API_SWITCH) || defined(SHADER_API_SWITCH2)
    // To reduce the likelyhood of extremely large values, we avoid using the x^2 term and therefore
    // divide numerator and denominator by it. This will lead to the constant factors of the
    // quadratic in the numerator and denominator to be divided by x; we add a tiny epsilon to avoid divide by 0.
    float3 rcpAcesCG = rcp(acescg + FLT_MIN);
    float3 rgbPost = (acescg + a - b * rcpAcesCG) /
        (acescg * c + d + e * rcpAcesCG);
#else
    float3 rgbPost = (acescg * (acescg + a) - b) /
        (acescg * (c * acescg + d) + e);
#endif

    // Scale luminance to linear code value
    // float3 linearCV = Y_2_linCV(rgbPost, CINEMA_WHITE, CINEMA_BLACK);

    // Apply gamma adjustment to compensate for dim surround
    float3 linearCV = darkSurround_to_dimSurround(half3(rgbPost));

    // Apply desaturation to compensate for luminance difference
    //linearCV = mul(ODT_SAT_MAT, color);
    linearCV = lerp(dot(linearCV, AP1_RGB2Y).xxx, linearCV, ODT_SAT_FACTOR.xxx);

    // Convert to display primary encoding
    // Rendering space RGB to XYZ
    float3 XYZ = mul(AP1_2_XYZ_MAT, linearCV);

    // Apply CAT from ACES white point to assumed observer adapted white point
    XYZ = mul(D60_2_D65_CAT, XYZ);

    // CIE XYZ to display primaries
    linearCV = mul(XYZ_2_REC709_MAT, XYZ);

    return linearCV;

#endif
}

// RGBM encode/decode
static const half kRGBMRange = 8.0;

half4 EncodeRGBM(half3 color)
{
    color *= 1.0 / kRGBMRange;
    half m = max(max(color.x, color.y), max(color.z, 1e-5));
    m = ceil(m * 255) / 255;
    return half4(color / m, m);
}

half3 DecodeRGBM(half4 rgbm)
{
    return rgbm.xyz * rgbm.w * kRGBMRange;
}

#if SHADER_API_MOBILE || SHADER_API_GLES3 || SHADER_API_SWITCH || SHADER_API_SWITCH2
#pragma warning (enable : 3205) // conversion of larger type to smaller
#endif

#endif // UNITY_COLOR_INCLUDED
```
