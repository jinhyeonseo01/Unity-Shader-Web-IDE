---
title: "Shader Viewer - <CORE>/ShaderLibrary/HDROutput.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/HDROutput.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 865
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
| Macro | `HDROUTPUT_INCLUDED` | 3 | [go](#mc-hdroutput-included-l3) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/PostProcessing/HDROutputDefines.cs.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-core-runtime-postprocessing-hdroutputdefines-cs-hlsl-l5) |
| Macro | `HDR_COLORSPACE_CONVERSION` | 8 | [go](#mc-hdr-colorspace-conversion-l8) |
| Macro | `HDR_ENCODING` | 9 | [go](#mc-hdr-encoding-l9) |
| Macro | `MAX_PQ_VALUE` | 35 | [go](#mc-max-pq-value-l35) |
| Macro | `PQ_N` | 37 | [go](#mc-pq-n-l37) |
| Macro | `PQ_M` | 38 | [go](#mc-pq-m-l38) |
| Macro | `PQ_C1` | 39 | [go](#mc-pq-c1-l39) |
| Macro | `PQ_C2` | 40 | [go](#mc-pq-c2-l40) |
| Macro | `PQ_C3` | 41 | [go](#mc-pq-c3-l41) |
| Function | `LinearToPQ` | 43 | [go](#fn-lineartopq-l43) |
| Function | `LinearToPQ` | 52 | [go](#fn-lineartopq-l52) |
| Function | `LinearToPQ` | 57 | [go](#fn-lineartopq-l57) |
| Function | `LinearToPQ` | 66 | [go](#fn-lineartopq-l66) |
| Function | `PQToLinear` | 71 | [go](#fn-pqtolinear-l71) |
| Function | `PQToLinear` | 78 | [go](#fn-pqtolinear-l78) |
| Function | `PQToLinear` | 83 | [go](#fn-pqtolinear-l83) |
| Function | `PQToLinear` | 92 | [go](#fn-pqtolinear-l92) |
| Function | `RotateRec709ToRec2020` | 111 | [go](#fn-rotaterec709torec2020-l111) |
| Function | `RotateRec709ToP3D65` | 123 | [go](#fn-rotaterec709top3d65-l123) |
| Function | `RotateRec2020ToRec709` | 134 | [go](#fn-rotaterec2020torec709-l134) |
| Function | `RotateRec2020ToP3D65` | 144 | [go](#fn-rotaterec2020top3d65-l144) |
| Function | `RotateP3D65ToRec709` | 154 | [go](#fn-rotatep3d65torec709-l154) |
| Function | `RotateP3D65ToRec2020` | 165 | [go](#fn-rotatep3d65torec2020-l165) |
| Function | `RotateRec709ToOutputSpace` | 176 | [go](#fn-rotaterec709tooutputspace-l176) |
| Function | `if` | 182 | [go](#fn-if-l182) |
| Function | `RotateRec2020ToOutputSpace` | 193 | [go](#fn-rotaterec2020tooutputspace-l193) |
| Function | `if` | 199 | [go](#fn-if-l199) |
| Function | `RotateOutputSpaceToRec709` | 209 | [go](#fn-rotateoutputspacetorec709-l209) |
| Function | `if` | 215 | [go](#fn-if-l215) |
| Function | `RotateRec2020ToLMS` | 226 | [go](#fn-rotaterec2020tolms-l226) |
| Function | `Rotate709ToLMS` | 238 | [go](#fn-rotate709tolms-l238) |
| Function | `RotatePQLMSToICtCp` | 250 | [go](#fn-rotatepqlmstoictcp-l250) |
| Function | `RotateLMSToICtCp` | 261 | [go](#fn-rotatelmstoictcp-l261) |
| Function | `RotateRec2020ToICtCp` | 267 | [go](#fn-rotaterec2020toictcp-l267) |
| Function | `RotateOutputSpaceToICtCp` | 276 | [go](#fn-rotateoutputspacetoictcp-l276) |
| Function | `if` | 283 | [go](#fn-if-l283) |
| Function | `RotateLMSToXYZ` | 291 | [go](#fn-rotatelmstoxyz-l291) |
| Function | `RotateXYZToRec2020` | 301 | [go](#fn-rotatexyztorec2020-l301) |
| Function | `RotateXYZToRec709` | 312 | [go](#fn-rotatexyztorec709-l312) |
| Function | `RotateXYZToP3D65` | 317 | [go](#fn-rotatexyztop3d65-l317) |
| Function | `RotateXYZToOutputSpace` | 322 | [go](#fn-rotatexyztooutputspace-l322) |
| Function | `if` | 328 | [go](#fn-if-l328) |
| Function | `RotateRec709ToXYZ` | 338 | [go](#fn-rotaterec709toxyz-l338) |
| Function | `RotateRec2020ToXYZ` | 348 | [go](#fn-rotaterec2020toxyz-l348) |
| Function | `RotateP3D65ToXYZ` | 359 | [go](#fn-rotatep3d65toxyz-l359) |
| Function | `RotateOutputSpaceToXYZ` | 370 | [go](#fn-rotateoutputspacetoxyz-l370) |
| Function | `if` | 376 | [go](#fn-if-l376) |
| Function | `RotateICtCpToPQLMS` | 387 | [go](#fn-rotateictcptopqlms-l387) |
| Function | `RotateICtCpToXYZ` | 398 | [go](#fn-rotateictcptoxyz-l398) |
| Function | `RotateICtCpToRec2020` | 405 | [go](#fn-rotateictcptorec2020-l405) |
| Function | `RotateICtCpToRec709` | 410 | [go](#fn-rotateictcptorec709-l410) |
| Function | `RotateICtCpToP3D65` | 415 | [go](#fn-rotateictcptop3d65-l415) |
| Function | `RotateICtCpToOutputSpace` | 420 | [go](#fn-rotateictcptooutputspace-l420) |
| Function | `if` | 426 | [go](#fn-if-l426) |
| Macro | `PRECISE_PQ` | 445 | [go](#mc-precise-pq-l445) |
| Macro | `ISS_APPROX_PQ` | 446 | [go](#mc-iss-approx-pq-l446) |
| Macro | `GTS_APPROX_PQ` | 447 | [go](#mc-gts-approx-pq-l447) |
| Macro | `OETF_CHOICE` | 449 | [go](#mc-oetf-choice-l449) |
| Macro | `SDR_REF_WHITE` | 453 | [go](#mc-sdr-ref-white-l453) |
| Macro | `SDR_REF_WHITE` | 455 | [go](#mc-sdr-ref-white-l455) |
| Function | `PatryApproxLinToPQ` | 461 | [go](#fn-patryapproxlintopq-l461) |
| Function | `GTSApproxLinToPQ` | 470 | [go](#fn-gtsapproxlintopq-l470) |
| Function | `OETF` | 478 | [go](#fn-oetf-l478) |
| Function | `if` | 486 | [go](#fn-if-l486) |
| Function | `if` | 496 | [go](#fn-if-l496) |
| Function | `if` | 500 | [go](#fn-if-l500) |
| Macro | `LIN_TO_PQ_FOR_LUT` | 510 | [go](#mc-lin-to-pq-for-lut-l510) |
| Function | `LinearToPQForLUT` | 511 | [go](#fn-lineartopqforlut-l511) |
| Function | `InverseOETF` | 532 | [go](#fn-inverseoetf-l532) |
| Function | `if` | 540 | [go](#fn-if-l540) |
| Function | `if` | 545 | [go](#fn-if-l545) |
| Function | `if` | 549 | [go](#fn-if-l549) |
| Macro | `RANGE_REDUCTION` | 568 | [go](#mc-range-reduction-l568) |
| Function | `ReinhardTonemap` | 571 | [go](#fn-reinhardtonemap-l571) |
| Function | `T` | 578 | [go](#fn-t-l578) |
| Function | `P` | 583 | [go](#fn-p-l583) |
| Function | `BT2390EETF` | 595 | [go](#fn-bt2390eetf-l595) |
| Function | `PerformRangeReduction` | 615 | [go](#fn-performrangereduction-l615) |
| Function | `DesaturateReducedICtCp` | 631 | [go](#fn-desaturatereducedictcp-l631) |
| Function | `LumaRangeReduction` | 641 | [go](#fn-lumarangereduction-l641) |
| Function | `if` | 648 | [go](#fn-if-l648) |
| Function | `HuePreservingRangeReduction` | 656 | [go](#fn-huepreservingrangereduction-l656) |
| Function | `HueShiftingRangeReduction` | 669 | [go](#fn-hueshiftingrangereduction-l669) |
| Function | `if` | 678 | [go](#fn-if-l678) |
| Function | `FryHuePreserving` | 688 | [go](#fn-fryhuepreserving-l688) |
| Function | `PerformRangeReduction` | 734 | [go](#fn-performrangereduction-l734) |
| Function | `if` | 753 | [go](#fn-if-l753) |
| Function | `HDRMappingFromRec2020` | 777 | [go](#fn-hdrmappingfromrec2020-l777) |
| Function | `HDRMappingFromRec709` | 787 | [go](#fn-hdrmappingfromrec709-l787) |
| Function | `HDRMappingACES` | 798 | [go](#fn-hdrmappingaces-l798) |
| Function | `if` | 810 | [go](#fn-if-l810) |
| Function | `if` | 814 | [go](#fn-if-l814) |
| Function | `if` | 825 | [go](#fn-if-l825) |
| Function | `ProcessUIForHDR` | 847 | [go](#fn-processuiforhdr-l847) |
| Function | `SceneUIComposition` | 855 | [go](#fn-sceneuicomposition-l855) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/HDROutput.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/HDROutput.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-hdroutput-included-l3"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-postprocessing-hdroutputdefines-cs-hlsl-l5"></a>
<a id="mc-hdr-colorspace-conversion-l8"></a>
<a id="mc-hdr-encoding-l9"></a>
<a id="mc-max-pq-value-l35"></a>
<a id="mc-pq-n-l37"></a>
<a id="mc-pq-m-l38"></a>
<a id="mc-pq-c1-l39"></a>
<a id="mc-pq-c2-l40"></a>
<a id="mc-pq-c3-l41"></a>
<a id="fn-lineartopq-l43"></a>
<a id="fn-lineartopq-l52"></a>
<a id="fn-lineartopq-l57"></a>
<a id="fn-lineartopq-l66"></a>
<a id="fn-pqtolinear-l71"></a>
<a id="fn-pqtolinear-l78"></a>
<a id="fn-pqtolinear-l83"></a>
<a id="fn-pqtolinear-l92"></a>
<a id="fn-rotaterec709torec2020-l111"></a>
<a id="fn-rotaterec709top3d65-l123"></a>
<a id="fn-rotaterec2020torec709-l134"></a>
<a id="fn-rotaterec2020top3d65-l144"></a>
<a id="fn-rotatep3d65torec709-l154"></a>
<a id="fn-rotatep3d65torec2020-l165"></a>
<a id="fn-rotaterec709tooutputspace-l176"></a>
<a id="fn-if-l182"></a>
<a id="fn-rotaterec2020tooutputspace-l193"></a>
<a id="fn-if-l199"></a>
<a id="fn-rotateoutputspacetorec709-l209"></a>
<a id="fn-if-l215"></a>
<a id="fn-rotaterec2020tolms-l226"></a>
<a id="fn-rotate709tolms-l238"></a>
<a id="fn-rotatepqlmstoictcp-l250"></a>
<a id="fn-rotatelmstoictcp-l261"></a>
<a id="fn-rotaterec2020toictcp-l267"></a>
<a id="fn-rotateoutputspacetoictcp-l276"></a>
<a id="fn-if-l283"></a>
<a id="fn-rotatelmstoxyz-l291"></a>
<a id="fn-rotatexyztorec2020-l301"></a>
<a id="fn-rotatexyztorec709-l312"></a>
<a id="fn-rotatexyztop3d65-l317"></a>
<a id="fn-rotatexyztooutputspace-l322"></a>
<a id="fn-if-l328"></a>
<a id="fn-rotaterec709toxyz-l338"></a>
<a id="fn-rotaterec2020toxyz-l348"></a>
<a id="fn-rotatep3d65toxyz-l359"></a>
<a id="fn-rotateoutputspacetoxyz-l370"></a>
<a id="fn-if-l376"></a>
<a id="fn-rotateictcptopqlms-l387"></a>
<a id="fn-rotateictcptoxyz-l398"></a>
<a id="fn-rotateictcptorec2020-l405"></a>
<a id="fn-rotateictcptorec709-l410"></a>
<a id="fn-rotateictcptop3d65-l415"></a>
<a id="fn-rotateictcptooutputspace-l420"></a>
<a id="fn-if-l426"></a>
<a id="mc-precise-pq-l445"></a>
<a id="mc-iss-approx-pq-l446"></a>
<a id="mc-gts-approx-pq-l447"></a>
<a id="mc-oetf-choice-l449"></a>
<a id="mc-sdr-ref-white-l453"></a>
<a id="mc-sdr-ref-white-l455"></a>
<a id="fn-patryapproxlintopq-l461"></a>
<a id="fn-gtsapproxlintopq-l470"></a>
<a id="fn-oetf-l478"></a>
<a id="fn-if-l486"></a>
<a id="fn-if-l496"></a>
<a id="fn-if-l500"></a>
<a id="mc-lin-to-pq-for-lut-l510"></a>
<a id="fn-lineartopqforlut-l511"></a>
<a id="fn-inverseoetf-l532"></a>
<a id="fn-if-l540"></a>
<a id="fn-if-l545"></a>
<a id="fn-if-l549"></a>
<a id="mc-range-reduction-l568"></a>
<a id="fn-reinhardtonemap-l571"></a>
<a id="fn-t-l578"></a>
<a id="fn-p-l583"></a>
<a id="fn-bt2390eetf-l595"></a>
<a id="fn-performrangereduction-l615"></a>
<a id="fn-desaturatereducedictcp-l631"></a>
<a id="fn-lumarangereduction-l641"></a>
<a id="fn-if-l648"></a>
<a id="fn-huepreservingrangereduction-l656"></a>
<a id="fn-hueshiftingrangereduction-l669"></a>
<a id="fn-if-l678"></a>
<a id="fn-fryhuepreserving-l688"></a>
<a id="fn-performrangereduction-l734"></a>
<a id="fn-if-l753"></a>
<a id="fn-hdrmappingfromrec2020-l777"></a>
<a id="fn-hdrmappingfromrec709-l787"></a>
<a id="fn-hdrmappingaces-l798"></a>
<a id="fn-if-l810"></a>
<a id="fn-if-l814"></a>
<a id="fn-if-l825"></a>
<a id="fn-processuiforhdr-l847"></a>
<a id="fn-sceneuicomposition-l855"></a>
</div>
