---
title: "Shader Viewer - <CORE>/ShaderLibrary/ACES.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/ACES.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 1522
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
| Macro | `__ACES__` | 2 | [go](#mc-aces-l2) |
| Include | `Common.hlsl` | 61 | [go](#in-common-hlsl-l61) |
| Macro | `ACEScc_MAX` | 63 | [go](#mc-acescc-max-l63) |
| Macro | `ACEScc_MIDGRAY` | 64 | [go](#mc-acescc-midgray-l64) |
| Function | `unity_to_ACES` | 168 | [go](#fn-unity-to-aces-l168) |
| Function | `ACES_to_unity` | 180 | [go](#fn-aces-to-unity-l180) |
| Function | `unity_to_ACEScg` | 192 | [go](#fn-unity-to-acescg-l192) |
| Function | `ACEScg_to_unity` | 204 | [go](#fn-acescg-to-unity-l204) |
| Function | `ACEScg_to_Rec2020` | 210 | [go](#fn-acescg-to-rec2020-l210) |
| Function | `ACES_to_ACEScc` | 224 | [go](#fn-aces-to-acescc-l224) |
| Function | `ACES_to_ACEScc_fast` | 234 | [go](#fn-aces-to-acescc-fast-l234) |
| Function | `ACES_to_ACEScc` | 240 | [go](#fn-aces-to-acescc-l240) |
| Function | `ACEScc_to_ACES` | 268 | [go](#fn-acescc-to-aces-l268) |
| Function | `ACEScc_to_ACES` | 279 | [go](#fn-acescc-to-aces-l279) |
| Function | `ACES_to_ACEScg` | 296 | [go](#fn-aces-to-acescg-l296) |
| Function | `ACEScg_to_ACES` | 309 | [go](#fn-acescg-to-aces-l309) |
| Function | `rgb_2_saturation` | 320 | [go](#fn-rgb-2-saturation-l320) |
| Function | `rgb_2_yc` | 328 | [go](#fn-rgb-2-yc-l328) |
| Function | `rgb_2_hue` | 358 | [go](#fn-rgb-2-hue-l358) |
| Function | `center_hue` | 373 | [go](#fn-center-hue-l373) |
| Function | `sigmoid_shaper` | 381 | [go](#fn-sigmoid-shaper-l381) |
| Function | `glow_fwd` | 391 | [go](#fn-glow-fwd-l391) |
| Function | `if` | 442 | [go](#fn-if-l442) |
| Function | `if` | 447 | [go](#fn-if-l447) |
| Function | `if` | 452 | [go](#fn-if-l452) |
| Function | `segmented_spline_c5_fwd` | 473 | [go](#fn-segmented-spline-c5-fwd-l473) |
| Function | `if` | 498 | [go](#fn-if-l498) |
| Function | `if` | 508 | [go](#fn-if-l508) |
| Struct | `SegmentedSplineParams_c9` | 526 | [go](#st-segmentedsplineparams-c9-l526) |
| Function | `segmented_spline_c9_fwd` | 537 | [go](#fn-segmented-spline-c9-fwd-l537) |
| Function | `if` | 554 | [go](#fn-if-l554) |
| Function | `if` | 564 | [go](#fn-if-l564) |
| Function | `GetSplineParams_ODT48Nits` | 584 | [go](#fn-getsplineparams-odt48nits-l584) |
| Function | `GetSplineParams_ODT1000Nits` | 601 | [go](#fn-getsplineparams-odt1000nits-l601) |
| Function | `GetSplineParams_ODT2000Nits` | 618 | [go](#fn-getsplineparams-odt2000nits-l618) |
| Function | `GetSplineParams_ODT4000Nits` | 635 | [go](#fn-getsplineparams-odt4000nits-l635) |
| Function | `segmented_spline_c9_fwd` | 653 | [go](#fn-segmented-spline-c9-fwd-l653) |
| Function | `RRT` | 668 | [go](#fn-rrt-l668) |
| Function | `Y_2_linCV` | 713 | [go](#fn-y-2-lincv-l713) |
| Function | `XYZ_2_xyY` | 718 | [go](#fn-xyz-2-xyy-l718) |
| Function | `xyY_2_XYZ` | 724 | [go](#fn-xyy-2-xyz-l724) |
| Function | `darkSurround_to_dimSurround` | 734 | [go](#fn-darksurround-to-dimsurround-l734) |
| Function | `moncurve_r` | 747 | [go](#fn-moncurve-r-l747) |
| Function | `bt1886_r` | 760 | [go](#fn-bt1886-r-l760) |
| Function | `roll_white_fwd` | 770 | [go](#fn-roll-white-fwd-l770) |
| Function | `linear_to_bt1886` | 795 | [go](#fn-linear-to-bt1886-l795) |
| Function | `ODT_RGBmonitor_100nits_dim` | 860 | [go](#fn-odt-rgbmonitor-100nits-dim-l860) |
| Function | `ODT_RGBmonitor_D60sim_100nits_dim` | 960 | [go](#fn-odt-rgbmonitor-d60sim-100nits-dim-l960) |
| Function | `ODT_Rec709_100nits_dim` | 1072 | [go](#fn-odt-rec709-100nits-dim-l1072) |
| Function | `ODT_Rec709_D60sim_100nits_dim` | 1166 | [go](#fn-odt-rec709-d60sim-100nits-dim-l1166) |
| Function | `ODT_Rec2020_100nits_dim` | 1278 | [go](#fn-odt-rec2020-100nits-dim-l1278) |
| Function | `ODT_P3DCI_48nits` | 1362 | [go](#fn-odt-p3dci-48nits-l1362) |
| Function | `ODT_Rec2020_1000nits_ToLinear` | 1434 | [go](#fn-odt-rec2020-1000nits-tolinear-l1434) |
| Function | `ODT_1000nits_ToAP1` | 1470 | [go](#fn-odt-1000nits-toap1-l1470) |
| Function | `ODT_2000nits_ToAP1` | 1486 | [go](#fn-odt-2000nits-toap1-l1486) |
| Function | `ODT_4000nits_ToAP1` | 1502 | [go](#fn-odt-4000nits-toap1-l1502) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/ACES.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/ACES.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-aces-l2"></a>
<a id="in-common-hlsl-l61"></a>
<a id="mc-acescc-max-l63"></a>
<a id="mc-acescc-midgray-l64"></a>
<a id="fn-unity-to-aces-l168"></a>
<a id="fn-aces-to-unity-l180"></a>
<a id="fn-unity-to-acescg-l192"></a>
<a id="fn-acescg-to-unity-l204"></a>
<a id="fn-acescg-to-rec2020-l210"></a>
<a id="fn-aces-to-acescc-l224"></a>
<a id="fn-aces-to-acescc-fast-l234"></a>
<a id="fn-aces-to-acescc-l240"></a>
<a id="fn-acescc-to-aces-l268"></a>
<a id="fn-acescc-to-aces-l279"></a>
<a id="fn-aces-to-acescg-l296"></a>
<a id="fn-acescg-to-aces-l309"></a>
<a id="fn-rgb-2-saturation-l320"></a>
<a id="fn-rgb-2-yc-l328"></a>
<a id="fn-rgb-2-hue-l358"></a>
<a id="fn-center-hue-l373"></a>
<a id="fn-sigmoid-shaper-l381"></a>
<a id="fn-glow-fwd-l391"></a>
<a id="fn-if-l442"></a>
<a id="fn-if-l447"></a>
<a id="fn-if-l452"></a>
<a id="fn-segmented-spline-c5-fwd-l473"></a>
<a id="fn-if-l498"></a>
<a id="fn-if-l508"></a>
<a id="st-segmentedsplineparams-c9-l526"></a>
<a id="fn-segmented-spline-c9-fwd-l537"></a>
<a id="fn-if-l554"></a>
<a id="fn-if-l564"></a>
<a id="fn-getsplineparams-odt48nits-l584"></a>
<a id="fn-getsplineparams-odt1000nits-l601"></a>
<a id="fn-getsplineparams-odt2000nits-l618"></a>
<a id="fn-getsplineparams-odt4000nits-l635"></a>
<a id="fn-segmented-spline-c9-fwd-l653"></a>
<a id="fn-rrt-l668"></a>
<a id="fn-y-2-lincv-l713"></a>
<a id="fn-xyz-2-xyy-l718"></a>
<a id="fn-xyy-2-xyz-l724"></a>
<a id="fn-darksurround-to-dimsurround-l734"></a>
<a id="fn-moncurve-r-l747"></a>
<a id="fn-bt1886-r-l760"></a>
<a id="fn-roll-white-fwd-l770"></a>
<a id="fn-linear-to-bt1886-l795"></a>
<a id="fn-odt-rgbmonitor-100nits-dim-l860"></a>
<a id="fn-odt-rgbmonitor-d60sim-100nits-dim-l960"></a>
<a id="fn-odt-rec709-100nits-dim-l1072"></a>
<a id="fn-odt-rec709-d60sim-100nits-dim-l1166"></a>
<a id="fn-odt-rec2020-100nits-dim-l1278"></a>
<a id="fn-odt-p3dci-48nits-l1362"></a>
<a id="fn-odt-rec2020-1000nits-tolinear-l1434"></a>
<a id="fn-odt-1000nits-toap1-l1470"></a>
<a id="fn-odt-2000nits-toap1-l1486"></a>
<a id="fn-odt-4000nits-toap1-l1502"></a>
</div>
