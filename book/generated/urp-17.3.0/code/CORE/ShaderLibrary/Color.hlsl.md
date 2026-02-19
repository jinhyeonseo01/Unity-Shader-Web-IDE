---
title: "Shader Viewer - <CORE>/ShaderLibrary/Color.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/Color.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 736
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- include 인덱스: [symbols/includes.md](../../../symbols/includes.md)
- compute 파일 인덱스: [symbols/compute-files.md](../../../symbols/compute-files.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Index

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_COLOR_INCLUDED` | 2 | [go](#mc-unity-color-included-l2) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/ACES.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-aces-hlsl-l8) |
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

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/Color.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/Color.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-color-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-aces-hlsl-l8"></a>
<a id="fn-gamma20tolinear-l15"></a>
<a id="fn-gamma20tolinear-l20"></a>
<a id="fn-gamma20tolinear-l25"></a>
<a id="fn-lineartogamma20-l30"></a>
<a id="fn-lineartogamma20-l35"></a>
<a id="fn-lineartogamma20-l40"></a>
<a id="fn-gamma22tolinear-l46"></a>
<a id="fn-gamma22tolinear-l51"></a>
<a id="fn-gamma22tolinear-l56"></a>
<a id="fn-lineartogamma22-l61"></a>
<a id="fn-lineartogamma22-l66"></a>
<a id="fn-lineartogamma22-l71"></a>
<a id="fn-srgbtolinear-l77"></a>
<a id="fn-srgbtolinear-l88"></a>
<a id="fn-srgbtolinear-l93"></a>
<a id="fn-srgbtolinear-l98"></a>
<a id="fn-lineartosrgb-l103"></a>
<a id="fn-lineartosrgb-l108"></a>
<a id="fn-lineartosrgb-l113"></a>
<a id="fn-lineartosrgb-l118"></a>
<a id="fn-fastsrgbtolinear-l125"></a>
<a id="fn-fastsrgbtolinear-l130"></a>
<a id="fn-fastsrgbtolinear-l135"></a>
<a id="fn-fastsrgbtolinear-l140"></a>
<a id="fn-fastlineartosrgb-l145"></a>
<a id="fn-fastlineartosrgb-l150"></a>
<a id="fn-fastlineartosrgb-l155"></a>
<a id="fn-fastlineartosrgb-l160"></a>
<a id="fn-luminance-l172"></a>
<a id="fn-luminance-l178"></a>
<a id="fn-acesluminance-l183"></a>
<a id="fn-acesluminance-l188"></a>
<a id="fn-scotopicluminance-l197"></a>
<a id="fn-scotopicluminance-l205"></a>
<a id="mc-ycocg-chroma-bias-l213"></a>
<a id="fn-rgbtoycocg-l214"></a>
<a id="fn-ycocgtorgb-l224"></a>
<a id="fn-ycocgcheckboardedgefilter-l240"></a>
<a id="fn-lineartolms-l252"></a>
<a id="fn-lmstolinear-l264"></a>
<a id="fn-rgbtohsv-l280"></a>
<a id="fn-hsvtorgb-l290"></a>
<a id="fn-rotatehue-l297"></a>
<a id="fn-xyytoxyz-l307"></a>
<a id="fn-xyztoxy-l320"></a>
<a id="fn-softlight-l327"></a>
<a id="mc-use-precise-logc-l341"></a>
<a id="st-paramslogc-l343"></a>
<a id="fn-lineartologc-precise-l360"></a>
<a id="fn-lineartologc-l371"></a>
<a id="fn-logctolinear-precise-l384"></a>
<a id="fn-logctolinear-l395"></a>
<a id="fn-desaturate-l412"></a>
<a id="fn-fasttonemapperchannel-l424"></a>
<a id="fn-fasttonemapperchannel-l429"></a>
<a id="fn-fasttonemap-l434"></a>
<a id="fn-fasttonemap-l439"></a>
<a id="fn-fasttonemap-l444"></a>
<a id="fn-fasttonemap-l449"></a>
<a id="fn-fasttonemapperchannelinvert-l454"></a>
<a id="fn-fasttonemapperchannelinvert-l459"></a>
<a id="fn-fasttonemapinvert-l464"></a>
<a id="fn-fasttonemapinvert-l469"></a>
<a id="fn-applylut3d-l476"></a>
<a id="fn-applylut2d-l484"></a>
<a id="fn-getlutstripvalue-l501"></a>
<a id="fn-neutralcurve-l525"></a>
<a id="mc-tonemapping-clamp-max-l530"></a>
<a id="fn-neutraltonemap-l535"></a>
<a id="fn-evalcustomsegment-l566"></a>
<a id="fn-evalcustomcurve-l580"></a>
<a id="fn-if-l590"></a>
<a id="fn-customtonemap-l605"></a>
<a id="mc-sat-l616"></a>
<a id="fn-invertibletonemap-l617"></a>
<a id="fn-invertibletonemapinverse-l623"></a>
<a id="mc-tonemapping-use-full-aces-l632"></a>
<a id="fn-acestonemap-l635"></a>
<a id="fn-encodergbm-l719"></a>
<a id="fn-decodergbm-l727"></a>
</div>
