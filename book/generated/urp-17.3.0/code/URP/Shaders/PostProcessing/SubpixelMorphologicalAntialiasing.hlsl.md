---
title: "Shader Viewer - <URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 1440
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- include 인덱스: [symbols/includes.md](../../../../symbols/includes.md)
- compute 파일 인덱스: [symbols/compute-files.md](../../../../symbols/compute-files.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Index

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `SMAA_THRESHOLD` | 305 | [go](#mc-smaa-threshold-l305) |
| Macro | `SMAA_MAX_SEARCH_STEPS` | 306 | [go](#mc-smaa-max-search-steps-l306) |
| Macro | `SMAA_DISABLE_DIAG_DETECTION` | 307 | [go](#mc-smaa-disable-diag-detection-l307) |
| Macro | `SMAA_DISABLE_CORNER_DETECTION` | 308 | [go](#mc-smaa-disable-corner-detection-l308) |
| Macro | `SMAA_THRESHOLD` | 310 | [go](#mc-smaa-threshold-l310) |
| Macro | `SMAA_MAX_SEARCH_STEPS` | 311 | [go](#mc-smaa-max-search-steps-l311) |
| Macro | `SMAA_DISABLE_DIAG_DETECTION` | 312 | [go](#mc-smaa-disable-diag-detection-l312) |
| Macro | `SMAA_DISABLE_CORNER_DETECTION` | 313 | [go](#mc-smaa-disable-corner-detection-l313) |
| Macro | `SMAA_THRESHOLD` | 315 | [go](#mc-smaa-threshold-l315) |
| Macro | `SMAA_MAX_SEARCH_STEPS` | 316 | [go](#mc-smaa-max-search-steps-l316) |
| Macro | `SMAA_MAX_SEARCH_STEPS_DIAG` | 317 | [go](#mc-smaa-max-search-steps-diag-l317) |
| Macro | `SMAA_CORNER_ROUNDING` | 318 | [go](#mc-smaa-corner-rounding-l318) |
| Macro | `SMAA_THRESHOLD` | 320 | [go](#mc-smaa-threshold-l320) |
| Macro | `SMAA_MAX_SEARCH_STEPS` | 321 | [go](#mc-smaa-max-search-steps-l321) |
| Macro | `SMAA_MAX_SEARCH_STEPS_DIAG` | 322 | [go](#mc-smaa-max-search-steps-diag-l322) |
| Macro | `SMAA_CORNER_ROUNDING` | 323 | [go](#mc-smaa-corner-rounding-l323) |
| Macro | `SMAA_THRESHOLD` | 342 | [go](#mc-smaa-threshold-l342) |
| Macro | `SMAA_DEPTH_THRESHOLD` | 351 | [go](#mc-smaa-depth-threshold-l351) |
| Macro | `SMAA_MAX_SEARCH_STEPS` | 365 | [go](#mc-smaa-max-search-steps-l365) |
| Macro | `SMAA_MAX_SEARCH_STEPS_DIAG` | 381 | [go](#mc-smaa-max-search-steps-diag-l381) |
| Macro | `SMAA_CORNER_ROUNDING` | 392 | [go](#mc-smaa-corner-rounding-l392) |
| Macro | `SMAA_LOCAL_CONTRAST_ADAPTATION_FACTOR` | 404 | [go](#mc-smaa-local-contrast-adaptation-factor-l404) |
| Macro | `SMAA_PREDICATION` | 422 | [go](#mc-smaa-predication-l422) |
| Macro | `SMAA_PREDICATION_THRESHOLD` | 432 | [go](#mc-smaa-predication-threshold-l432) |
| Macro | `SMAA_PREDICATION_SCALE` | 442 | [go](#mc-smaa-predication-scale-l442) |
| Macro | `SMAA_PREDICATION_STRENGTH` | 451 | [go](#mc-smaa-predication-strength-l451) |
| Macro | `SMAA_REPROJECTION` | 466 | [go](#mc-smaa-reprojection-l466) |
| Macro | `SMAA_UV_BASED_REPROJECTION` | 478 | [go](#mc-smaa-uv-based-reprojection-l478) |
| Macro | `SMAA_REPROJECTION_WEIGHT_SCALE` | 493 | [go](#mc-smaa-reprojection-weight-scale-l493) |
| Macro | `SMAA_INCLUDE_VS` | 501 | [go](#mc-smaa-include-vs-l501) |
| Macro | `SMAA_INCLUDE_PS` | 504 | [go](#mc-smaa-include-ps-l504) |
| Macro | `SMAA_AREATEX_SELECT` | 512 | [go](#mc-smaa-areatex-select-l512) |
| Macro | `SMAA_AREATEX_SELECT` | 514 | [go](#mc-smaa-areatex-select-l514) |
| Macro | `SMAA_SEARCHTEX_SELECT` | 519 | [go](#mc-smaa-searchtex-select-l519) |
| Macro | `SMAA_DECODE_VELOCITY` | 523 | [go](#mc-smaa-decode-velocity-l523) |
| Macro | `SMAA_AREATEX_MAX_DISTANCE` | 529 | [go](#mc-smaa-areatex-max-distance-l529) |
| Macro | `SMAA_AREATEX_MAX_DISTANCE_DIAG` | 530 | [go](#mc-smaa-areatex-max-distance-diag-l530) |
| Macro | `SMAA_AREATEX_PIXEL_SIZE` | 531 | [go](#mc-smaa-areatex-pixel-size-l531) |
| Macro | `SMAA_AREATEX_SUBTEX_SIZE` | 532 | [go](#mc-smaa-areatex-subtex-size-l532) |
| Macro | `SMAA_SEARCHTEX_SIZE` | 533 | [go](#mc-smaa-searchtex-size-l533) |
| Macro | `SMAA_SEARCHTEX_PACKED_SIZE` | 534 | [go](#mc-smaa-searchtex-packed-size-l534) |
| Macro | `SMAA_CORNER_ROUNDING_NORM` | 535 | [go](#mc-smaa-corner-rounding-norm-l535) |
| Macro | `SMAATexture2D` | 541 | [go](#mc-smaatexture2d-l541) |
| Macro | `SMAATexturePass2D` | 542 | [go](#mc-smaatexturepass2d-l542) |
| Macro | `SMAASampleLevelZero` | 543 | [go](#mc-smaasamplelevelzero-l543) |
| Macro | `SMAASampleLevelZeroPoint` | 544 | [go](#mc-smaasamplelevelzeropoint-l544) |
| Macro | `SMAASampleLevelZeroOffset` | 545 | [go](#mc-smaasamplelevelzerooffset-l545) |
| Macro | `SMAASample` | 546 | [go](#mc-smaasample-l546) |
| Macro | `SMAASamplePoint` | 547 | [go](#mc-smaasamplepoint-l547) |
| Macro | `SMAASampleOffset` | 548 | [go](#mc-smaasampleoffset-l548) |
| Macro | `SMAA_FLATTEN` | 551 | [go](#mc-smaa-flatten-l551) |
| Macro | `SMAA_BRANCH` | 552 | [go](#mc-smaa-branch-l552) |
| Macro | `SMAATexture2D` | 557 | [go](#mc-smaatexture2d-l557) |
| Macro | `SMAATexture2D_Non_Array` | 558 | [go](#mc-smaatexture2d-non-array-l558) |
| Macro | `SMAATexturePass2D` | 559 | [go](#mc-smaatexturepass2d-l559) |
| Macro | `SMAASampleLevelZero` | 560 | [go](#mc-smaasamplelevelzero-l560) |
| Macro | `SMAASampleLevelZeroNoRescale` | 561 | [go](#mc-smaasamplelevelzeronorescale-l561) |
| Macro | `SMAASampleLevelZeroPoint` | 562 | [go](#mc-smaasamplelevelzeropoint-l562) |
| Macro | `SMAASampleLevelZeroOffset` | 563 | [go](#mc-smaasamplelevelzerooffset-l563) |
| Macro | `SMAASample` | 564 | [go](#mc-smaasample-l564) |
| Macro | `SMAASamplePoint` | 565 | [go](#mc-smaasamplepoint-l565) |
| Macro | `SMAASampleOffset` | 566 | [go](#mc-smaasampleoffset-l566) |
| Macro | `SMAA_FLATTEN` | 567 | [go](#mc-smaa-flatten-l567) |
| Macro | `SMAA_BRANCH` | 568 | [go](#mc-smaa-branch-l568) |
| Macro | `SMAATexture2DMS2` | 569 | [go](#mc-smaatexture2dms2-l569) |
| Macro | `SMAALoad` | 570 | [go](#mc-smaaload-l570) |
| Macro | `SMAATexture2D` | 573 | [go](#mc-smaatexture2d-l573) |
| Macro | `SMAATexturePass2D` | 574 | [go](#mc-smaatexturepass2d-l574) |
| Macro | `SMAASampleLevelZero` | 575 | [go](#mc-smaasamplelevelzero-l575) |
| Macro | `SMAASampleLevelZeroPoint` | 576 | [go](#mc-smaasamplelevelzeropoint-l576) |
| Macro | `SMAASampleLevelZeroOffset` | 577 | [go](#mc-smaasamplelevelzerooffset-l577) |
| Macro | `SMAASample` | 578 | [go](#mc-smaasample-l578) |
| Macro | `SMAASamplePoint` | 579 | [go](#mc-smaasamplepoint-l579) |
| Macro | `SMAASampleOffset` | 580 | [go](#mc-smaasampleoffset-l580) |
| Macro | `SMAA_FLATTEN` | 581 | [go](#mc-smaa-flatten-l581) |
| Macro | `SMAA_BRANCH` | 582 | [go](#mc-smaa-branch-l582) |
| Macro | `lerp` | 583 | [go](#mc-lerp-l583) |
| Macro | `saturate` | 584 | [go](#mc-saturate-l584) |
| Macro | `mad` | 586 | [go](#mc-mad-l586) |
| Macro | `SMAAGather` | 587 | [go](#mc-smaagather-l587) |
| Macro | `mad` | 589 | [go](#mc-mad-l589) |
| Macro | `float2` | 591 | [go](#mc-float2-l591) |
| Macro | `float3` | 592 | [go](#mc-float3-l592) |
| Macro | `float4` | 593 | [go](#mc-float4-l593) |
| Macro | `int2` | 594 | [go](#mc-int2-l594) |
| Macro | `int3` | 595 | [go](#mc-int3-l595) |
| Macro | `int4` | 596 | [go](#mc-int4-l596) |
| Macro | `bool2` | 597 | [go](#mc-bool2-l597) |
| Macro | `bool3` | 598 | [go](#mc-bool3-l598) |
| Macro | `bool4` | 599 | [go](#mc-bool4-l599) |
| Function | `SMAAGatherNeighbours` | 612 | [go](#fn-smaagatherneighbours-l612) |
| Function | `SMAACalculatePredicatedThreshold` | 628 | [go](#fn-smaacalculatepredicatedthreshold-l628) |
| Function | `SMAAMovc` | 640 | [go](#fn-smaamovc-l640) |
| Function | `SMAAMovc` | 645 | [go](#fn-smaamovc-l645) |
| Function | `SMAAEdgeDetectionVS` | 658 | [go](#fn-smaaedgedetectionvs-l658) |
| Function | `SMAABlendingWeightCalculationVS` | 668 | [go](#fn-smaablendingweightcalculationvs-l668) |
| Function | `SMAANeighborhoodBlendingVS` | 686 | [go](#fn-smaaneighborhoodblendingvs-l686) |
| Function | `SMAALumaEdgeDetectionPS` | 702 | [go](#fn-smaalumaedgedetectionps-l702) |
| Function | `SMAAColorEdgeDetectionPS` | 765 | [go](#fn-smaacoloredgedetectionps-l765) |
| Function | `SMAADepthEdgeDetectionPS` | 836 | [go](#fn-smaadepthedgedetectionps-l836) |
| Function | `SMAADecodeDiagBilinearAccess` | 857 | [go](#fn-smaadecodediagbilinearaccess-l857) |
| Function | `SMAADecodeDiagBilinearAccess` | 875 | [go](#fn-smaadecodediagbilinearaccess-l875) |
| Function | `SMAASearchDiag1` | 883 | [go](#fn-smaasearchdiag1-l883) |
| Function | `SMAASearchDiag2` | 895 | [go](#fn-smaasearchdiag2-l895) |
| Function | `SMAAAreaDiag` | 921 | [go](#fn-smaaareadiag-l921) |
| Function | `SMAACalculateDiagWeights` | 940 | [go](#fn-smaacalculatediagweights-l940) |
| Function | `SMAASearchLength` | 1020 | [go](#fn-smaasearchlength-l1020) |
| Function | `SMAASearchXLeft` | 1042 | [go](#fn-smaasearchxleft-l1042) |
| Function | `SMAASearchXRight` | 1074 | [go](#fn-smaasearchxright-l1074) |
| Function | `SMAASearchYUp` | 1086 | [go](#fn-smaasearchyup-l1086) |
| Function | `SMAASearchYDown` | 1098 | [go](#fn-smaasearchydown-l1098) |
| Function | `SMAAArea` | 1114 | [go](#fn-smaaarea-l1114) |
| Function | `SMAADetectHorizontalCornerPattern` | 1131 | [go](#fn-smaadetecthorizontalcornerpattern-l1131) |
| Function | `SMAADetectVerticalCornerPattern` | 1148 | [go](#fn-smaadetectverticalcornerpattern-l1148) |
| Function | `SMAABlendingWeightCalculationPS` | 1169 | [go](#fn-smaablendingweightcalculationps-l1169) |
| Function | `SMAAReproject` | 1278 | [go](#fn-smaareproject-l1278) |
| Function | `SMAANeighborhoodBlendingPS` | 1298 | [go](#fn-smaaneighborhoodblendingps-l1298) |
| Function | `SMAAResolvePS` | 1370 | [go](#fn-smaaresolveps-l1370) |
| Function | `SMAASeparatePS` | 1428 | [go](#fn-smaaseparateps-l1428) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-smaa-threshold-l305"></a>
<a id="mc-smaa-max-search-steps-l306"></a>
<a id="mc-smaa-disable-diag-detection-l307"></a>
<a id="mc-smaa-disable-corner-detection-l308"></a>
<a id="mc-smaa-threshold-l310"></a>
<a id="mc-smaa-max-search-steps-l311"></a>
<a id="mc-smaa-disable-diag-detection-l312"></a>
<a id="mc-smaa-disable-corner-detection-l313"></a>
<a id="mc-smaa-threshold-l315"></a>
<a id="mc-smaa-max-search-steps-l316"></a>
<a id="mc-smaa-max-search-steps-diag-l317"></a>
<a id="mc-smaa-corner-rounding-l318"></a>
<a id="mc-smaa-threshold-l320"></a>
<a id="mc-smaa-max-search-steps-l321"></a>
<a id="mc-smaa-max-search-steps-diag-l322"></a>
<a id="mc-smaa-corner-rounding-l323"></a>
<a id="mc-smaa-threshold-l342"></a>
<a id="mc-smaa-depth-threshold-l351"></a>
<a id="mc-smaa-max-search-steps-l365"></a>
<a id="mc-smaa-max-search-steps-diag-l381"></a>
<a id="mc-smaa-corner-rounding-l392"></a>
<a id="mc-smaa-local-contrast-adaptation-factor-l404"></a>
<a id="mc-smaa-predication-l422"></a>
<a id="mc-smaa-predication-threshold-l432"></a>
<a id="mc-smaa-predication-scale-l442"></a>
<a id="mc-smaa-predication-strength-l451"></a>
<a id="mc-smaa-reprojection-l466"></a>
<a id="mc-smaa-uv-based-reprojection-l478"></a>
<a id="mc-smaa-reprojection-weight-scale-l493"></a>
<a id="mc-smaa-include-vs-l501"></a>
<a id="mc-smaa-include-ps-l504"></a>
<a id="mc-smaa-areatex-select-l512"></a>
<a id="mc-smaa-areatex-select-l514"></a>
<a id="mc-smaa-searchtex-select-l519"></a>
<a id="mc-smaa-decode-velocity-l523"></a>
<a id="mc-smaa-areatex-max-distance-l529"></a>
<a id="mc-smaa-areatex-max-distance-diag-l530"></a>
<a id="mc-smaa-areatex-pixel-size-l531"></a>
<a id="mc-smaa-areatex-subtex-size-l532"></a>
<a id="mc-smaa-searchtex-size-l533"></a>
<a id="mc-smaa-searchtex-packed-size-l534"></a>
<a id="mc-smaa-corner-rounding-norm-l535"></a>
<a id="mc-smaatexture2d-l541"></a>
<a id="mc-smaatexturepass2d-l542"></a>
<a id="mc-smaasamplelevelzero-l543"></a>
<a id="mc-smaasamplelevelzeropoint-l544"></a>
<a id="mc-smaasamplelevelzerooffset-l545"></a>
<a id="mc-smaasample-l546"></a>
<a id="mc-smaasamplepoint-l547"></a>
<a id="mc-smaasampleoffset-l548"></a>
<a id="mc-smaa-flatten-l551"></a>
<a id="mc-smaa-branch-l552"></a>
<a id="mc-smaatexture2d-l557"></a>
<a id="mc-smaatexture2d-non-array-l558"></a>
<a id="mc-smaatexturepass2d-l559"></a>
<a id="mc-smaasamplelevelzero-l560"></a>
<a id="mc-smaasamplelevelzeronorescale-l561"></a>
<a id="mc-smaasamplelevelzeropoint-l562"></a>
<a id="mc-smaasamplelevelzerooffset-l563"></a>
<a id="mc-smaasample-l564"></a>
<a id="mc-smaasamplepoint-l565"></a>
<a id="mc-smaasampleoffset-l566"></a>
<a id="mc-smaa-flatten-l567"></a>
<a id="mc-smaa-branch-l568"></a>
<a id="mc-smaatexture2dms2-l569"></a>
<a id="mc-smaaload-l570"></a>
<a id="mc-smaatexture2d-l573"></a>
<a id="mc-smaatexturepass2d-l574"></a>
<a id="mc-smaasamplelevelzero-l575"></a>
<a id="mc-smaasamplelevelzeropoint-l576"></a>
<a id="mc-smaasamplelevelzerooffset-l577"></a>
<a id="mc-smaasample-l578"></a>
<a id="mc-smaasamplepoint-l579"></a>
<a id="mc-smaasampleoffset-l580"></a>
<a id="mc-smaa-flatten-l581"></a>
<a id="mc-smaa-branch-l582"></a>
<a id="mc-lerp-l583"></a>
<a id="mc-saturate-l584"></a>
<a id="mc-mad-l586"></a>
<a id="mc-smaagather-l587"></a>
<a id="mc-mad-l589"></a>
<a id="mc-float2-l591"></a>
<a id="mc-float3-l592"></a>
<a id="mc-float4-l593"></a>
<a id="mc-int2-l594"></a>
<a id="mc-int3-l595"></a>
<a id="mc-int4-l596"></a>
<a id="mc-bool2-l597"></a>
<a id="mc-bool3-l598"></a>
<a id="mc-bool4-l599"></a>
<a id="fn-smaagatherneighbours-l612"></a>
<a id="fn-smaacalculatepredicatedthreshold-l628"></a>
<a id="fn-smaamovc-l640"></a>
<a id="fn-smaamovc-l645"></a>
<a id="fn-smaaedgedetectionvs-l658"></a>
<a id="fn-smaablendingweightcalculationvs-l668"></a>
<a id="fn-smaaneighborhoodblendingvs-l686"></a>
<a id="fn-smaalumaedgedetectionps-l702"></a>
<a id="fn-smaacoloredgedetectionps-l765"></a>
<a id="fn-smaadepthedgedetectionps-l836"></a>
<a id="fn-smaadecodediagbilinearaccess-l857"></a>
<a id="fn-smaadecodediagbilinearaccess-l875"></a>
<a id="fn-smaasearchdiag1-l883"></a>
<a id="fn-smaasearchdiag2-l895"></a>
<a id="fn-smaaareadiag-l921"></a>
<a id="fn-smaacalculatediagweights-l940"></a>
<a id="fn-smaasearchlength-l1020"></a>
<a id="fn-smaasearchxleft-l1042"></a>
<a id="fn-smaasearchxright-l1074"></a>
<a id="fn-smaasearchyup-l1086"></a>
<a id="fn-smaasearchydown-l1098"></a>
<a id="fn-smaaarea-l1114"></a>
<a id="fn-smaadetecthorizontalcornerpattern-l1131"></a>
<a id="fn-smaadetectverticalcornerpattern-l1148"></a>
<a id="fn-smaablendingweightcalculationps-l1169"></a>
<a id="fn-smaareproject-l1278"></a>
<a id="fn-smaaneighborhoodblendingps-l1298"></a>
<a id="fn-smaaresolveps-l1370"></a>
<a id="fn-smaaseparateps-l1428"></a>
</div>
