---
title: "Shader Viewer - <CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 772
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
| Macro | `UNITY_DEBUG_MIPMAP_STREAMING_INCLUDED` | 2 | [go](#mc-unity-debug-mipmap-streaming-included-l2) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Debug.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-debug-hlsl-l4) |
| Macro | `_kNotStreamingIndex` | 7 | [go](#mc-knotstreamingindex-l7) |
| Macro | `_kStreamingIndex` | 8 | [go](#mc-kstreamingindex-l8) |
| Macro | `_kStreamingManuallyIndex` | 9 | [go](#mc-kstreamingmanuallyindex-l9) |
| Macro | `_kStatusNoTextureIndex` | 10 | [go](#mc-kstatusnotextureindex-l10) |
| Macro | `_kStatusWarningIndex` | 11 | [go](#mc-kstatuswarningindex-l11) |
| Macro | `_kStatusUnknownIndex` | 12 | [go](#mc-kstatusunknownindex-l12) |
| Macro | `_kStatusStreamerDisabledIndex` | 13 | [go](#mc-kstatusstreamerdisabledindex-l13) |
| Macro | `_kStatusMessageNoMipMapIndex` | 14 | [go](#mc-kstatusmessagenomipmapindex-l14) |
| Macro | `_kStatusMessageNotSetToStreamIndex` | 15 | [go](#mc-kstatusmessagenotsettostreamindex-l15) |
| Macro | `_kStatusMessageNoAsyncIndex` | 16 | [go](#mc-kstatusmessagenoasyncindex-l16) |
| Macro | `_kStatusMessageTerrainIndex` | 17 | [go](#mc-kstatusmessageterrainindex-l17) |
| Macro | `_kStatusNoTexturesIndex` | 18 | [go](#mc-kstatusnotexturesindex-l18) |
| Macro | `_kStatusSomeTexturesHaveIssues` | 19 | [go](#mc-kstatussometextureshaveissues-l19) |
| Macro | `_kStatusAllTexturesAreStreaming` | 20 | [go](#mc-kstatusalltexturesarestreaming-l20) |
| Macro | `_kStatusAllTexturesAreStreamingSomeManually` | 21 | [go](#mc-kstatusalltexturesarestreamingsomemanually-l21) |
| Macro | `_kStatusNoTexturesAreStreaming` | 22 | [go](#mc-kstatusnotexturesarestreaming-l22) |
| Macro | `_kStatusSomeTexturesAreStreaming` | 23 | [go](#mc-kstatussometexturesarestreaming-l23) |
| Macro | `_kStatusSomeTexturesAreStreamingSomeManually` | 24 | [go](#mc-kstatussometexturesarestreamingsomemanually-l24) |
| Macro | `_kNoMipCountIndex` | 26 | [go](#mc-knomipcountindex-l26) |
| Macro | `_kTooManyMipsIndex` | 27 | [go](#mc-ktoomanymipsindex-l27) |
| Macro | `_kHighPixelDensityIndex` | 29 | [go](#mc-khighpixeldensityindex-l29) |
| Macro | `_kLowPixelDensityIndex` | 30 | [go](#mc-klowpixeldensityindex-l30) |
| Macro | `_kLowPriorityIndex` | 32 | [go](#mc-klowpriorityindex-l32) |
| Macro | `_kHighPriorityIndex` | 33 | [go](#mc-khighpriorityindex-l33) |
| Macro | `_kBudgetSavingMips` | 35 | [go](#mc-kbudgetsavingmips-l35) |
| Macro | `_kBudgetSavingMipsWithCache` | 36 | [go](#mc-kbudgetsavingmipswithcache-l36) |
| Macro | `_kBudgetNothingSaved` | 37 | [go](#mc-kbudgetnothingsaved-l37) |
| Macro | `_kBudgetMissingMips` | 38 | [go](#mc-kbudgetmissingmips-l38) |
| Macro | `_kRecentlyUpdated` | 40 | [go](#mc-krecentlyupdated-l40) |
| Macro | `_kNotRecentlyUpdated` | 41 | [go](#mc-knotrecentlyupdated-l41) |
| Function | `DrawString` | 89 | [go](#fn-drawstring-l89) |
| Function | `DrawString` | 99 | [go](#fn-drawstring-l99) |
| Macro | `kMipmapDebugStatusCodeNotSet` | 114 | [go](#mc-kmipmapdebugstatuscodenotset-l114) |
| Macro | `kMipmapDebugStatusCodeStreamerDisabled` | 115 | [go](#mc-kmipmapdebugstatuscodestreamerdisabled-l115) |
| Macro | `kMipmapDebugStatusCodeNoTexture` | 116 | [go](#mc-kmipmapdebugstatuscodenotexture-l116) |
| Macro | `kMipmapDebugStatusCodeNoMipMap` | 117 | [go](#mc-kmipmapdebugstatuscodenomipmap-l117) |
| Macro | `kMipmapDebugStatusCodeNotSetToStream` | 118 | [go](#mc-kmipmapdebugstatuscodenotsettostream-l118) |
| Macro | `kMipmapDebugStatusCodeNoAsync` | 119 | [go](#mc-kmipmapdebugstatuscodenoasync-l119) |
| Macro | `kMipmapDebugStatusCodeTerrain` | 120 | [go](#mc-kmipmapdebugstatuscodeterrain-l120) |
| Macro | `kMipmapDebugStatusCodeInvalidStreamingIndex` | 121 | [go](#mc-kmipmapdebugstatuscodeinvalidstreamingindex-l121) |
| Macro | `kMipmapDebugStatusCodeManuallyRequested` | 122 | [go](#mc-kmipmapdebugstatuscodemanuallyrequested-l122) |
| Macro | `kMipmapDebugStatusCodeFlagNoTexturesSet` | 125 | [go](#mc-kmipmapdebugstatuscodeflagnotexturesset-l125) |
| Macro | `kMipmapDebugStatusCodeFlagHasStreamingTextures` | 126 | [go](#mc-kmipmapdebugstatuscodeflaghasstreamingtextures-l126) |
| Macro | `kMipmapDebugStatusCodeFlagHasNonStreamingTextures` | 127 | [go](#mc-kmipmapdebugstatuscodeflaghasnonstreamingtextures-l127) |
| Macro | `kMipmapDebugStatusCodeFlagHasTexturesWithIssues` | 128 | [go](#mc-kmipmapdebugstatuscodeflaghastextureswithissues-l128) |
| Macro | `kMipmapDebugStatusCodeFlagHasManualRequests` | 129 | [go](#mc-kmipmapdebugstatuscodeflaghasmanualrequests-l129) |
| Function | `GetUpdateTimestamp` | 137 | [go](#fn-getupdatetimestamp-l137) |
| Macro | `kMipmapDebugLowPixelDensity` | 141 | [go](#mc-kmipmapdebuglowpixeldensity-l141) |
| Macro | `kMipmapDebugHighPixelDensity` | 142 | [go](#mc-kmipmapdebughighpixeldensity-l142) |
| Function | `GetDebugMipRatioColor` | 144 | [go](#fn-getdebugmipratiocolor-l144) |
| Function | `GetMipLevelColor` | 152 | [go](#fn-getmiplevelcolor-l152) |
| Function | `GetDebugMipColor` | 164 | [go](#fn-getdebugmipcolor-l164) |
| Macro | `kMipmapDebugTooManyMips` | 170 | [go](#mc-kmipmapdebugtoomanymips-l170) |
| Macro | `kMipmapDebugInvalidMipCount` | 171 | [go](#mc-kmipmapdebuginvalidmipcount-l171) |
| Function | `GetDebugMipCountColor` | 173 | [go](#fn-getdebugmipcountcolor-l173) |
| Function | `GetDebugMipCountHatchingColor` | 203 | [go](#fn-getdebugmipcounthatchingcolor-l203) |
| Macro | `kMipmapDebugBudgetSavingMips` | 212 | [go](#mc-kmipmapdebugbudgetsavingmips-l212) |
| Macro | `kMipmapDebugBudgetMissing` | 213 | [go](#mc-kmipmapdebugbudgetmissing-l213) |
| Macro | `kMipmapDebugBudgetFullResolution` | 214 | [go](#mc-kmipmapdebugbudgetfullresolution-l214) |
| Macro | `kMipMapDebugStatusColorNotStreaming` | 215 | [go](#mc-kmipmapdebugstatuscolornotstreaming-l215) |
| Function | `GetDebugStreamingMipColor` | 217 | [go](#fn-getdebugstreamingmipcolor-l217) |
| Function | `if` | 240 | [go](#fn-if-l240) |
| Macro | `kMipMapDebugStatusColorStreaming` | 260 | [go](#mc-kmipmapdebugstatuscolorstreaming-l260) |
| Macro | `kMipMapDebugStatusColorUnknown` | 261 | [go](#mc-kmipmapdebugstatuscolorunknown-l261) |
| Macro | `kMipMapDebugStatusColorNoTexture` | 262 | [go](#mc-kmipmapdebugstatuscolornotexture-l262) |
| Macro | `kMipMapDebugStatusColorWarning` | 263 | [go](#mc-kmipmapdebugstatuscolorwarning-l263) |
| Function | `GetDebugStreamingStatusColor` | 265 | [go](#fn-getdebugstreamingstatuscolor-l265) |
| Macro | `kMipMapDebugMaterialStatusColorSomeStreaming` | 296 | [go](#mc-kmipmapdebugmaterialstatuscolorsomestreaming-l296) |
| Function | `GetDebugPerMaterialStreamingStatusColor` | 298 | [go](#fn-getdebugpermaterialstreamingstatuscolor-l298) |
| Function | `if` | 322 | [go](#fn-if-l322) |
| Function | `GetDebugMipPriorityColor` | 334 | [go](#fn-getdebugmipprioritycolor-l334) |
| Function | `GetDebugStreamingPriorityColor` | 345 | [go](#fn-getdebugstreamingprioritycolor-l345) |
| Function | `GetDebugMipRecentlyUpdatedColor` | 355 | [go](#fn-getdebugmiprecentlyupdatedcolor-l355) |
| Function | `GetDebugStreamingRecentlyUpdatedColor` | 361 | [go](#fn-getdebugstreamingrecentlyupdatedcolor-l361) |
| Function | `GetDebugMipColorIncludingMipReduction` | 382 | [go](#fn-getdebugmipcolorincludingmipreduction-l382) |
| Function | `HatchColor` | 400 | [go](#fn-hatchcolor-l400) |
| Function | `HatchColor` | 408 | [go](#fn-hatchcolor-l408) |
| Function | `DrawLegendEntry` | 426 | [go](#fn-drawlegendentry-l426) |
| Function | `for` | 449 | [go](#fn-for-l449) |
| Function | `if` | 452 | [go](#fn-if-l452) |
| Function | `DrawLegendEntry` | 471 | [go](#fn-drawlegendentry-l471) |
| Function | `DrawLegendEntry` | 477 | [go](#fn-drawlegendentry-l477) |
| Function | `DrawLegendEntry` | 483 | [go](#fn-drawlegendentry-l483) |
| Function | `DrawLegendEntry` | 489 | [go](#fn-drawlegendentry-l489) |
| Function | `DrawLegendBackground` | 494 | [go](#fn-drawlegendbackground-l494) |
| Function | `DrawLegendBar` | 529 | [go](#fn-drawlegendbar-l529) |
| Function | `InsideLegendBar` | 550 | [go](#fn-insidelegendbar-l550) |
| Function | `DrawLabelBarBackground` | 568 | [go](#fn-drawlabelbarbackground-l568) |
| Function | `DrawTwoValueLabelBar` | 586 | [go](#fn-drawtwovaluelabelbar-l586) |
| Function | `DrawUniformlySpreadValues` | 598 | [go](#fn-drawuniformlyspreadvalues-l598) |
| Function | `DrawMipCountLegend` | 618 | [go](#fn-drawmipcountlegend-l618) |
| Function | `DrawMipRatioLegend` | 648 | [go](#fn-drawmipratiolegend-l648) |
| Function | `DrawMipPriorityLegend` | 664 | [go](#fn-drawmipprioritylegend-l664) |
| Function | `DrawMipRecentlyUpdatedLegend` | 685 | [go](#fn-drawmiprecentlyupdatedlegend-l685) |
| Function | `DrawMipStreamingStatusLegend` | 709 | [go](#fn-drawmipstreamingstatuslegend-l709) |
| Function | `DrawMipStreamingStatusPerMaterialLegend` | 739 | [go](#fn-drawmipstreamingstatuspermateriallegend-l739) |
| Function | `DrawTextureStreamingPerformanceLegend` | 756 | [go](#fn-drawtexturestreamingperformancelegend-l756) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/DebugMipmapStreaming.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/DebugMipmapStreaming.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-debug-mipmap-streaming-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-debug-hlsl-l4"></a>
<a id="mc-knotstreamingindex-l7"></a>
<a id="mc-kstreamingindex-l8"></a>
<a id="mc-kstreamingmanuallyindex-l9"></a>
<a id="mc-kstatusnotextureindex-l10"></a>
<a id="mc-kstatuswarningindex-l11"></a>
<a id="mc-kstatusunknownindex-l12"></a>
<a id="mc-kstatusstreamerdisabledindex-l13"></a>
<a id="mc-kstatusmessagenomipmapindex-l14"></a>
<a id="mc-kstatusmessagenotsettostreamindex-l15"></a>
<a id="mc-kstatusmessagenoasyncindex-l16"></a>
<a id="mc-kstatusmessageterrainindex-l17"></a>
<a id="mc-kstatusnotexturesindex-l18"></a>
<a id="mc-kstatussometextureshaveissues-l19"></a>
<a id="mc-kstatusalltexturesarestreaming-l20"></a>
<a id="mc-kstatusalltexturesarestreamingsomemanually-l21"></a>
<a id="mc-kstatusnotexturesarestreaming-l22"></a>
<a id="mc-kstatussometexturesarestreaming-l23"></a>
<a id="mc-kstatussometexturesarestreamingsomemanually-l24"></a>
<a id="mc-knomipcountindex-l26"></a>
<a id="mc-ktoomanymipsindex-l27"></a>
<a id="mc-khighpixeldensityindex-l29"></a>
<a id="mc-klowpixeldensityindex-l30"></a>
<a id="mc-klowpriorityindex-l32"></a>
<a id="mc-khighpriorityindex-l33"></a>
<a id="mc-kbudgetsavingmips-l35"></a>
<a id="mc-kbudgetsavingmipswithcache-l36"></a>
<a id="mc-kbudgetnothingsaved-l37"></a>
<a id="mc-kbudgetmissingmips-l38"></a>
<a id="mc-krecentlyupdated-l40"></a>
<a id="mc-knotrecentlyupdated-l41"></a>
<a id="fn-drawstring-l89"></a>
<a id="fn-drawstring-l99"></a>
<a id="mc-kmipmapdebugstatuscodenotset-l114"></a>
<a id="mc-kmipmapdebugstatuscodestreamerdisabled-l115"></a>
<a id="mc-kmipmapdebugstatuscodenotexture-l116"></a>
<a id="mc-kmipmapdebugstatuscodenomipmap-l117"></a>
<a id="mc-kmipmapdebugstatuscodenotsettostream-l118"></a>
<a id="mc-kmipmapdebugstatuscodenoasync-l119"></a>
<a id="mc-kmipmapdebugstatuscodeterrain-l120"></a>
<a id="mc-kmipmapdebugstatuscodeinvalidstreamingindex-l121"></a>
<a id="mc-kmipmapdebugstatuscodemanuallyrequested-l122"></a>
<a id="mc-kmipmapdebugstatuscodeflagnotexturesset-l125"></a>
<a id="mc-kmipmapdebugstatuscodeflaghasstreamingtextures-l126"></a>
<a id="mc-kmipmapdebugstatuscodeflaghasnonstreamingtextures-l127"></a>
<a id="mc-kmipmapdebugstatuscodeflaghastextureswithissues-l128"></a>
<a id="mc-kmipmapdebugstatuscodeflaghasmanualrequests-l129"></a>
<a id="fn-getupdatetimestamp-l137"></a>
<a id="mc-kmipmapdebuglowpixeldensity-l141"></a>
<a id="mc-kmipmapdebughighpixeldensity-l142"></a>
<a id="fn-getdebugmipratiocolor-l144"></a>
<a id="fn-getmiplevelcolor-l152"></a>
<a id="fn-getdebugmipcolor-l164"></a>
<a id="mc-kmipmapdebugtoomanymips-l170"></a>
<a id="mc-kmipmapdebuginvalidmipcount-l171"></a>
<a id="fn-getdebugmipcountcolor-l173"></a>
<a id="fn-getdebugmipcounthatchingcolor-l203"></a>
<a id="mc-kmipmapdebugbudgetsavingmips-l212"></a>
<a id="mc-kmipmapdebugbudgetmissing-l213"></a>
<a id="mc-kmipmapdebugbudgetfullresolution-l214"></a>
<a id="mc-kmipmapdebugstatuscolornotstreaming-l215"></a>
<a id="fn-getdebugstreamingmipcolor-l217"></a>
<a id="fn-if-l240"></a>
<a id="mc-kmipmapdebugstatuscolorstreaming-l260"></a>
<a id="mc-kmipmapdebugstatuscolorunknown-l261"></a>
<a id="mc-kmipmapdebugstatuscolornotexture-l262"></a>
<a id="mc-kmipmapdebugstatuscolorwarning-l263"></a>
<a id="fn-getdebugstreamingstatuscolor-l265"></a>
<a id="mc-kmipmapdebugmaterialstatuscolorsomestreaming-l296"></a>
<a id="fn-getdebugpermaterialstreamingstatuscolor-l298"></a>
<a id="fn-if-l322"></a>
<a id="fn-getdebugmipprioritycolor-l334"></a>
<a id="fn-getdebugstreamingprioritycolor-l345"></a>
<a id="fn-getdebugmiprecentlyupdatedcolor-l355"></a>
<a id="fn-getdebugstreamingrecentlyupdatedcolor-l361"></a>
<a id="fn-getdebugmipcolorincludingmipreduction-l382"></a>
<a id="fn-hatchcolor-l400"></a>
<a id="fn-hatchcolor-l408"></a>
<a id="fn-drawlegendentry-l426"></a>
<a id="fn-for-l449"></a>
<a id="fn-if-l452"></a>
<a id="fn-drawlegendentry-l471"></a>
<a id="fn-drawlegendentry-l477"></a>
<a id="fn-drawlegendentry-l483"></a>
<a id="fn-drawlegendentry-l489"></a>
<a id="fn-drawlegendbackground-l494"></a>
<a id="fn-drawlegendbar-l529"></a>
<a id="fn-insidelegendbar-l550"></a>
<a id="fn-drawlabelbarbackground-l568"></a>
<a id="fn-drawtwovaluelabelbar-l586"></a>
<a id="fn-drawuniformlyspreadvalues-l598"></a>
<a id="fn-drawmipcountlegend-l618"></a>
<a id="fn-drawmipratiolegend-l648"></a>
<a id="fn-drawmipprioritylegend-l664"></a>
<a id="fn-drawmiprecentlyupdatedlegend-l685"></a>
<a id="fn-drawmipstreamingstatuslegend-l709"></a>
<a id="fn-drawmipstreamingstatuspermateriallegend-l739"></a>
<a id="fn-drawtexturestreamingperformancelegend-l756"></a>
</div>
