---
title: "(Generated Code) <CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 771
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_DEBUG_MIPMAP_STREAMING_INCLUDED` | 2 | [go](#mc-unity-debug-mipmap-streaming-included-l2) |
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

## Definitions

<a id="mc-unity-debug-mipmap-streaming-included-l2"></a>
### Macro: `UNITY_DEBUG_MIPMAP_STREAMING_INCLUDED`

- line: 2
- snippet: `#define UNITY_DEBUG_MIPMAP_STREAMING_INCLUDED`

<a id="mc-knotstreamingindex-l7"></a>
### Macro: `_kNotStreamingIndex`

- line: 7
- snippet: `#define _kNotStreamingIndex 0`

<a id="mc-kstreamingindex-l8"></a>
### Macro: `_kStreamingIndex`

- line: 8
- snippet: `#define _kStreamingIndex 1`

<a id="mc-kstreamingmanuallyindex-l9"></a>
### Macro: `_kStreamingManuallyIndex`

- line: 9
- snippet: `#define _kStreamingManuallyIndex 2`

<a id="mc-kstatusnotextureindex-l10"></a>
### Macro: `_kStatusNoTextureIndex`

- line: 10
- snippet: `#define _kStatusNoTextureIndex 3`

<a id="mc-kstatuswarningindex-l11"></a>
### Macro: `_kStatusWarningIndex`

- line: 11
- snippet: `#define _kStatusWarningIndex 4`

<a id="mc-kstatusunknownindex-l12"></a>
### Macro: `_kStatusUnknownIndex`

- line: 12
- snippet: `#define _kStatusUnknownIndex 5`

<a id="mc-kstatusstreamerdisabledindex-l13"></a>
### Macro: `_kStatusStreamerDisabledIndex`

- line: 13
- snippet: `#define _kStatusStreamerDisabledIndex 6`

<a id="mc-kstatusmessagenomipmapindex-l14"></a>
### Macro: `_kStatusMessageNoMipMapIndex`

- line: 14
- snippet: `#define _kStatusMessageNoMipMapIndex 7`

<a id="mc-kstatusmessagenotsettostreamindex-l15"></a>
### Macro: `_kStatusMessageNotSetToStreamIndex`

- line: 15
- snippet: `#define _kStatusMessageNotSetToStreamIndex 8`

<a id="mc-kstatusmessagenoasyncindex-l16"></a>
### Macro: `_kStatusMessageNoAsyncIndex`

- line: 16
- snippet: `#define _kStatusMessageNoAsyncIndex 9`

<a id="mc-kstatusmessageterrainindex-l17"></a>
### Macro: `_kStatusMessageTerrainIndex`

- line: 17
- snippet: `#define _kStatusMessageTerrainIndex 10`

<a id="mc-kstatusnotexturesindex-l18"></a>
### Macro: `_kStatusNoTexturesIndex`

- line: 18
- snippet: `#define _kStatusNoTexturesIndex 11`

<a id="mc-kstatussometextureshaveissues-l19"></a>
### Macro: `_kStatusSomeTexturesHaveIssues`

- line: 19
- snippet: `#define _kStatusSomeTexturesHaveIssues 12`

<a id="mc-kstatusalltexturesarestreaming-l20"></a>
### Macro: `_kStatusAllTexturesAreStreaming`

- line: 20
- snippet: `#define _kStatusAllTexturesAreStreaming 13`

<a id="mc-kstatusalltexturesarestreamingsomemanually-l21"></a>
### Macro: `_kStatusAllTexturesAreStreamingSomeManually`

- line: 21
- snippet: `#define _kStatusAllTexturesAreStreamingSomeManually 14`

<a id="mc-kstatusnotexturesarestreaming-l22"></a>
### Macro: `_kStatusNoTexturesAreStreaming`

- line: 22
- snippet: `#define _kStatusNoTexturesAreStreaming 15`

<a id="mc-kstatussometexturesarestreaming-l23"></a>
### Macro: `_kStatusSomeTexturesAreStreaming`

- line: 23
- snippet: `#define _kStatusSomeTexturesAreStreaming 16`

<a id="mc-kstatussometexturesarestreamingsomemanually-l24"></a>
### Macro: `_kStatusSomeTexturesAreStreamingSomeManually`

- line: 24
- snippet: `#define _kStatusSomeTexturesAreStreamingSomeManually 17`

<a id="mc-knomipcountindex-l26"></a>
### Macro: `_kNoMipCountIndex`

- line: 26
- snippet: `#define _kNoMipCountIndex 18`

<a id="mc-ktoomanymipsindex-l27"></a>
### Macro: `_kTooManyMipsIndex`

- line: 27
- snippet: `#define _kTooManyMipsIndex 19`

<a id="mc-khighpixeldensityindex-l29"></a>
### Macro: `_kHighPixelDensityIndex`

- line: 29
- snippet: `#define _kHighPixelDensityIndex 20`

<a id="mc-klowpixeldensityindex-l30"></a>
### Macro: `_kLowPixelDensityIndex`

- line: 30
- snippet: `#define _kLowPixelDensityIndex 21`

<a id="mc-klowpriorityindex-l32"></a>
### Macro: `_kLowPriorityIndex`

- line: 32
- snippet: `#define _kLowPriorityIndex 22`

<a id="mc-khighpriorityindex-l33"></a>
### Macro: `_kHighPriorityIndex`

- line: 33
- snippet: `#define _kHighPriorityIndex 23`

<a id="mc-kbudgetsavingmips-l35"></a>
### Macro: `_kBudgetSavingMips`

- line: 35
- snippet: `#define _kBudgetSavingMips 24`

<a id="mc-kbudgetsavingmipswithcache-l36"></a>
### Macro: `_kBudgetSavingMipsWithCache`

- line: 36
- snippet: `#define _kBudgetSavingMipsWithCache 25`

<a id="mc-kbudgetnothingsaved-l37"></a>
### Macro: `_kBudgetNothingSaved`

- line: 37
- snippet: `#define _kBudgetNothingSaved 26`

<a id="mc-kbudgetmissingmips-l38"></a>
### Macro: `_kBudgetMissingMips`

- line: 38
- snippet: `#define _kBudgetMissingMips 27`

<a id="mc-krecentlyupdated-l40"></a>
### Macro: `_kRecentlyUpdated`

- line: 40
- snippet: `#define _kRecentlyUpdated 28`

<a id="mc-knotrecentlyupdated-l41"></a>
### Macro: `_kNotRecentlyUpdated`

- line: 41
- snippet: `#define _kNotRecentlyUpdated 29`

<a id="fn-drawstring-l89"></a>
### Function: `DrawString`

- line: 89
- snippet: `void DrawString(int stringIdx, uint2 unormCoord, float3 textColor, uint2 textLocation, bool alignRight, inout float3 outputColor)`

<a id="fn-drawstring-l99"></a>
### Function: `DrawString`

- line: 99
- snippet: `void DrawString(int stringIdx, uint2 unormCoord, float3 textColor, uint2 textLocation, inout float3 outputColor)`

<a id="mc-kmipmapdebugstatuscodenotset-l114"></a>
### Macro: `kMipmapDebugStatusCodeNotSet`

- line: 114
- snippet: `#define kMipmapDebugStatusCodeNotSet 0                  // No status code has been set by the streamer`

<a id="mc-kmipmapdebugstatuscodestreamerdisabled-l115"></a>
### Macro: `kMipmapDebugStatusCodeStreamerDisabled`

- line: 115
- snippet: `#define kMipmapDebugStatusCodeStreamerDisabled 1        // Not streaming: streamer disabled`

<a id="mc-kmipmapdebugstatuscodenotexture-l116"></a>
### Macro: `kMipmapDebugStatusCodeNoTexture`

- line: 116
- snippet: `#define kMipmapDebugStatusCodeNoTexture 2               // Nothing there, empty slot`

<a id="mc-kmipmapdebugstatuscodenomipmap-l117"></a>
### Macro: `kMipmapDebugStatusCodeNoMipMap`

- line: 117
- snippet: `#define kMipmapDebugStatusCodeNoMipMap 3                // Not streaming: no mips`

<a id="mc-kmipmapdebugstatuscodenotsettostream-l118"></a>
### Macro: `kMipmapDebugStatusCodeNotSetToStream`

- line: 118
- snippet: `#define kMipmapDebugStatusCodeNotSetToStream 4          // Not streaming: streaming not enabled for this texture`

<a id="mc-kmipmapdebugstatuscodenoasync-l119"></a>
### Macro: `kMipmapDebugStatusCodeNoAsync`

- line: 119
- snippet: `#define kMipmapDebugStatusCodeNoAsync 5                 // Not streaming: cannot asyncStream`

<a id="mc-kmipmapdebugstatuscodeterrain-l120"></a>
### Macro: `kMipmapDebugStatusCodeTerrain`

- line: 120
- snippet: `#define kMipmapDebugStatusCodeTerrain 6                 // Not streaming: terrain`

<a id="mc-kmipmapdebugstatuscodeinvalidstreamingindex-l121"></a>
### Macro: `kMipmapDebugStatusCodeInvalidStreamingIndex`

- line: 121
- snippet: `#define kMipmapDebugStatusCodeInvalidStreamingIndex 7   // Not streaming: invalid streaming index (issue at Unity side?)`

<a id="mc-kmipmapdebugstatuscodemanuallyrequested-l122"></a>
### Macro: `kMipmapDebugStatusCodeManuallyRequested`

- line: 122
- snippet: `#define kMipmapDebugStatusCodeManuallyRequested 8       // Streaming manually through script (RequestedMipmapLevel)`

<a id="mc-kmipmapdebugstatuscodeflagnotexturesset-l125"></a>
### Macro: `kMipmapDebugStatusCodeFlagNoTexturesSet`

- line: 125
- snippet: `#define kMipmapDebugStatusCodeFlagNoTexturesSet 0           // No textures have been set on the material, all slots are empty`

<a id="mc-kmipmapdebugstatuscodeflaghasstreamingtextures-l126"></a>
### Macro: `kMipmapDebugStatusCodeFlagHasStreamingTextures`

- line: 126
- snippet: `#define kMipmapDebugStatusCodeFlagHasStreamingTextures 1    // 1 or more textures assigned to the material are streaming`

<a id="mc-kmipmapdebugstatuscodeflaghasnonstreamingtextures-l127"></a>
### Macro: `kMipmapDebugStatusCodeFlagHasNonStreamingTextures`

- line: 127
- snippet: `#define kMipmapDebugStatusCodeFlagHasNonStreamingTextures 2 // 1 or more textures assigned to the material aren't streaming`

<a id="mc-kmipmapdebugstatuscodeflaghastextureswithissues-l128"></a>
### Macro: `kMipmapDebugStatusCodeFlagHasTexturesWithIssues`

- line: 128
- snippet: `#define kMipmapDebugStatusCodeFlagHasTexturesWithIssues 4   // 1 or more textures assigned to the material have issues preventing them from streaming`

<a id="mc-kmipmapdebugstatuscodeflaghasmanualrequests-l129"></a>
### Macro: `kMipmapDebugStatusCodeFlagHasManualRequests`

- line: 129
- snippet: `#define kMipmapDebugStatusCodeFlagHasManualRequests 8       // 1 or more textures assigned to the material are streaming manually through script (RequestedMipmapLevel)`

<a id="fn-getupdatetimestamp-l137"></a>
### Function: `GetUpdateTimestamp`

- line: 137
- snippet: `float GetUpdateTimestamp(float4 streamInfo) { return streamInfo.y;}`

<a id="mc-kmipmapdebuglowpixeldensity-l141"></a>
### Macro: `kMipmapDebugLowPixelDensity`

- line: 141
- snippet: `#define kMipmapDebugLowPixelDensity float3(0.049, 0.32, 0.751)`

<a id="mc-kmipmapdebughighpixeldensity-l142"></a>
### Macro: `kMipmapDebugHighPixelDensity`

- line: 142
- snippet: `#define kMipmapDebugHighPixelDensity float3(0.982, 0.32, 0)`

<a id="fn-getdebugmipratiocolor-l144"></a>
### Function: `GetDebugMipRatioColor`

- line: 144
- snippet: `float3 GetDebugMipRatioColor(float value)`

<a id="fn-getmiplevelcolor-l152"></a>
### Function: `GetMipLevelColor`

- line: 152
- snippet: `float3 GetMipLevelColor(float2 uv, float4 texelSize)`

<a id="fn-getdebugmipcolor-l164"></a>
### Function: `GetDebugMipColor`

- line: 164
- snippet: `float3 GetDebugMipColor(float3 originalColor, float4 texelSize, float2 uv)`

<a id="mc-kmipmapdebugtoomanymips-l170"></a>
### Macro: `kMipmapDebugTooManyMips`

- line: 170
- snippet: `#define kMipmapDebugTooManyMips float3(0.194, 0.007, 0.034)`

<a id="mc-kmipmapdebuginvalidmipcount-l171"></a>
### Macro: `kMipmapDebugInvalidMipCount`

- line: 171
- snippet: `#define kMipmapDebugInvalidMipCount float3(0.716, 0.066, 0.9)`

<a id="fn-getdebugmipcountcolor-l173"></a>
### Function: `GetDebugMipCountColor`

- line: 173
- snippet: `float3 GetDebugMipCountColor(uint mipCount, out bool needsHatching)`

<a id="fn-getdebugmipcounthatchingcolor-l203"></a>
### Function: `GetDebugMipCountHatchingColor`

- line: 203
- snippet: `float3 GetDebugMipCountHatchingColor(uint mipCount)`

<a id="mc-kmipmapdebugbudgetsavingmips-l212"></a>
### Macro: `kMipmapDebugBudgetSavingMips`

- line: 212
- snippet: `#define kMipmapDebugBudgetSavingMips float3(0.036, 0.9, 0.442)`

<a id="mc-kmipmapdebugbudgetmissing-l213"></a>
### Macro: `kMipmapDebugBudgetMissing`

- line: 213
- snippet: `#define kMipmapDebugBudgetMissing float3(1.0, 0.053, 0.029)`

<a id="mc-kmipmapdebugbudgetfullresolution-l214"></a>
### Macro: `kMipmapDebugBudgetFullResolution`

- line: 214
- snippet: `#define kMipmapDebugBudgetFullResolution float3(0.5, 0.5, 0.5)`

<a id="mc-kmipmapdebugstatuscolornotstreaming-l215"></a>
### Macro: `kMipMapDebugStatusColorNotStreaming`

- line: 215
- snippet: `#define kMipMapDebugStatusColorNotStreaming float3(0.0, 0.007, 0.731)`

<a id="fn-getdebugstreamingmipcolor-l217"></a>
### Function: `GetDebugStreamingMipColor`

- line: 217
- snippet: `float3 GetDebugStreamingMipColor(uint mipCount, float4 mipInfo, float4 streamInfo, out bool needsHatching)`

<a id="fn-if-l240"></a>
### Function: `if`

- line: 240
- snippet: `else if (mipCountDesired < originalTextureMipCount)`

<a id="mc-kmipmapdebugstatuscolorstreaming-l260"></a>
### Macro: `kMipMapDebugStatusColorStreaming`

- line: 260
- snippet: `#define kMipMapDebugStatusColorStreaming float3(0.036, 0.9, 0.442)`

<a id="mc-kmipmapdebugstatuscolorunknown-l261"></a>
### Macro: `kMipMapDebugStatusColorUnknown`

- line: 261
- snippet: `#define kMipMapDebugStatusColorUnknown float3(0.349, 0.782, 0.965)`

<a id="mc-kmipmapdebugstatuscolornotexture-l262"></a>
### Macro: `kMipMapDebugStatusColorNoTexture`

- line: 262
- snippet: `#define kMipMapDebugStatusColorNoTexture float3(0.982, 0.320, 0)`

<a id="mc-kmipmapdebugstatuscolorwarning-l263"></a>
### Macro: `kMipMapDebugStatusColorWarning`

- line: 263
- snippet: `#define kMipMapDebugStatusColorWarning float3(1.0, 0.982, 0.072)`

<a id="fn-getdebugstreamingstatuscolor-l265"></a>
### Function: `GetDebugStreamingStatusColor`

- line: 265
- snippet: `float3 GetDebugStreamingStatusColor(float4 streamInfo, out bool needsHatching)`

<a id="mc-kmipmapdebugmaterialstatuscolorsomestreaming-l296"></a>
### Macro: `kMipMapDebugMaterialStatusColorSomeStreaming`

- line: 296
- snippet: `#define kMipMapDebugMaterialStatusColorSomeStreaming float3(0.018, 0.454, 0.587)`

<a id="fn-getdebugpermaterialstreamingstatuscolor-l298"></a>
### Function: `GetDebugPerMaterialStreamingStatusColor`

- line: 298
- snippet: `float3 GetDebugPerMaterialStreamingStatusColor(float4 streamInfo, out bool needsHatching)`

<a id="fn-if-l322"></a>
### Function: `if`

- line: 322
- snippet: `else if(hasNonStreamingTextures && !hasStreamingTextures)`

<a id="fn-getdebugmipprioritycolor-l334"></a>
### Function: `GetDebugMipPriorityColor`

- line: 334
- snippet: `float3 GetDebugMipPriorityColor(float value)`

<a id="fn-getdebugstreamingprioritycolor-l345"></a>
### Function: `GetDebugStreamingPriorityColor`

- line: 345
- snippet: `float3 GetDebugStreamingPriorityColor(float4 streamInfo)`

<a id="fn-getdebugmiprecentlyupdatedcolor-l355"></a>
### Function: `GetDebugMipRecentlyUpdatedColor`

- line: 355
- snippet: `float3 GetDebugMipRecentlyUpdatedColor(float value)`

<a id="fn-getdebugstreamingrecentlyupdatedcolor-l361"></a>
### Function: `GetDebugStreamingRecentlyUpdatedColor`

- line: 361
- snippet: `float3 GetDebugStreamingRecentlyUpdatedColor(float currentTime, float cooldownTime, bool perMaterial, float4 streamInfo)`

<a id="fn-getdebugmipcolorincludingmipreduction-l382"></a>
### Function: `GetDebugMipColorIncludingMipReduction`

- line: 382
- snippet: `float3 GetDebugMipColorIncludingMipReduction(float3 originalColor, uint mipCount, float4 texelSize, float2 uv, float4 mipInfo)`

<a id="fn-hatchcolor-l400"></a>
### Function: `HatchColor`

- line: 400
- snippet: `void HatchColor(uint2 unormCoord, real3 hatchingColor, inout real3 color)`

<a id="fn-hatchcolor-l408"></a>
### Function: `HatchColor`

- line: 408
- snippet: `void HatchColor(uint2 unormCoord, inout real3 color)`

<a id="fn-drawlegendentry-l426"></a>
### Function: `DrawLegendEntry`

- line: 426
- snippet: `void DrawLegendEntry(uint2 unormCoord, uint stringIndex, int code, float3 entryColor, bool hatched, real3 hatchingColor, inout uint2 pos, inout real3 outputColor)`

<a id="fn-for-l449"></a>
### Function: `for`

- line: 449
- snippet: `UNITY_LOOP for (uint i = 0; i < 4; ++i)`

<a id="fn-if-l452"></a>
### Function: `if`

- line: 452
- snippet: `UNITY_FLATTEN if (isFont)`

<a id="fn-drawlegendentry-l471"></a>
### Function: `DrawLegendEntry`

- line: 471
- snippet: `void DrawLegendEntry(uint2 unormCoord, uint stringIndex, int code, float3 entryColor, inout uint2 pos, inout real3 outputColor)`

<a id="fn-drawlegendentry-l477"></a>
### Function: `DrawLegendEntry`

- line: 477
- snippet: `void DrawLegendEntry(uint2 unormCoord, uint stringIndex, float3 entryColor, real3 hatchingColor, inout uint2 pos, inout real3 outputColor)`

<a id="fn-drawlegendentry-l483"></a>
### Function: `DrawLegendEntry`

- line: 483
- snippet: `void DrawLegendEntry(uint2 unormCoord, uint stringIndex, float3 entryColor, bool hatched, inout uint2 pos, inout real3 outputColor)`

<a id="fn-drawlegendentry-l489"></a>
### Function: `DrawLegendEntry`

- line: 489
- snippet: `void DrawLegendEntry(uint2 unormCoord, uint stringIndex, float3 entryColor, inout uint2 pos, inout real3 outputColor)`

<a id="fn-drawlegendbackground-l494"></a>
### Function: `DrawLegendBackground`

- line: 494
- snippet: `void DrawLegendBackground(float2 texCoord, float4 screenSize, int numEntries, inout real3 color, out uint2 initialEntryPos)`

<a id="fn-drawlegendbar-l529"></a>
### Function: `DrawLegendBar`

- line: 529
- snippet: `void DrawLegendBar(float2 texCoord, float4 screenSize, inout real3 color)`

<a id="fn-insidelegendbar-l550"></a>
### Function: `InsideLegendBar`

- line: 550
- snippet: `bool InsideLegendBar(float2 texCoord, float4 screenSize, out float xCoord)`

<a id="fn-drawlabelbarbackground-l568"></a>
### Function: `DrawLabelBarBackground`

- line: 568
- snippet: `void DrawLabelBarBackground(float2 texCoord, float4 screenSize, inout real3 color)`

<a id="fn-drawtwovaluelabelbar-l586"></a>
### Function: `DrawTwoValueLabelBar`

- line: 586
- snippet: `void DrawTwoValueLabelBar(uint2 unormCoord, float4 screenSize, uint leftStringId, uint rightStringId, inout real3 color)`

<a id="fn-drawuniformlyspreadvalues-l598"></a>
### Function: `DrawUniformlySpreadValues`

- line: 598
- snippet: `void DrawUniformlySpreadValues(uint2 unormCoord, float4 screenSize, uint numValues, uint startValue, inout real3 color)`

<a id="fn-drawmipcountlegend-l618"></a>
### Function: `DrawMipCountLegend`

- line: 618
- snippet: `void DrawMipCountLegend(float2 texCoord, float4 screenSize, inout real3 color)`

<a id="fn-drawmipratiolegend-l648"></a>
### Function: `DrawMipRatioLegend`

- line: 648
- snippet: `void DrawMipRatioLegend(float2 texCoord, float4 screenSize, inout real3 color)`

<a id="fn-drawmipprioritylegend-l664"></a>
### Function: `DrawMipPriorityLegend`

- line: 664
- snippet: `void DrawMipPriorityLegend(float2 texCoord, float4 screenSize, inout real3 color)`

<a id="fn-drawmiprecentlyupdatedlegend-l685"></a>
### Function: `DrawMipRecentlyUpdatedLegend`

- line: 685
- snippet: `void DrawMipRecentlyUpdatedLegend(float2 texCoord, float4 screenSize, bool perMaterial, inout real3 color)`

<a id="fn-drawmipstreamingstatuslegend-l709"></a>
### Function: `DrawMipStreamingStatusLegend`

- line: 709
- snippet: `void DrawMipStreamingStatusLegend(float2 texCoord, float4 screenSize, bool needsStatusCodes, inout real3 color)`

<a id="fn-drawmipstreamingstatuspermateriallegend-l739"></a>
### Function: `DrawMipStreamingStatusPerMaterialLegend`

- line: 739
- snippet: `void DrawMipStreamingStatusPerMaterialLegend(float2 texCoord, float4 screenSize, inout real3 color)`

<a id="fn-drawtexturestreamingperformancelegend-l756"></a>
### Function: `DrawTextureStreamingPerformanceLegend`

- line: 756
- snippet: `void DrawTextureStreamingPerformanceLegend(float2 texCoord, float4 screenSize, inout real3 color)`

## Code

```hlsl
#ifndef UNITY_DEBUG_MIPMAP_STREAMING_INCLUDED
#define UNITY_DEBUG_MIPMAP_STREAMING_INCLUDED

#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Debug.hlsl"

// Indices for Mipmap Debug Legend Strings
#define _kNotStreamingIndex 0
#define _kStreamingIndex 1
#define _kStreamingManuallyIndex 2
#define _kStatusNoTextureIndex 3
#define _kStatusWarningIndex 4
#define _kStatusUnknownIndex 5
#define _kStatusStreamerDisabledIndex 6
#define _kStatusMessageNoMipMapIndex 7
#define _kStatusMessageNotSetToStreamIndex 8
#define _kStatusMessageNoAsyncIndex 9
#define _kStatusMessageTerrainIndex 10
#define _kStatusNoTexturesIndex 11
#define _kStatusSomeTexturesHaveIssues 12
#define _kStatusAllTexturesAreStreaming 13
#define _kStatusAllTexturesAreStreamingSomeManually 14
#define _kStatusNoTexturesAreStreaming 15
#define _kStatusSomeTexturesAreStreaming 16
#define _kStatusSomeTexturesAreStreamingSomeManually 17

#define _kNoMipCountIndex 18
#define _kTooManyMipsIndex 19

#define _kHighPixelDensityIndex 20
#define _kLowPixelDensityIndex 21

#define _kLowPriorityIndex 22
#define _kHighPriorityIndex 23

#define _kBudgetSavingMips 24
#define _kBudgetSavingMipsWithCache 25
#define _kBudgetNothingSaved 26
#define _kBudgetMissingMips 27

#define _kRecentlyUpdated 28
#define _kNotRecentlyUpdated 29

static const uint kMipmapDebugLegendStrings[][32] =
{
    // Status
    {13,   'N','o','t',' ','s','t','r','e','a','m','i','n','g','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.'},
    { 9,   'S','t','r','e','a','m','i','n','g','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.'},
    {31,   'S','t','r','e','a','m','i','n','g',' ','(','m','a','n','u','a','l','l','y',' ','v','i','a',' ','s','c','r','i','p','t',')'},
    {18,   'N','o',' ','t','e','x','t','u','r','e',' ','i','n',' ','s','l','o','t','.','.','.','.','.','.','.','.','.','.','.','.','.'},
    { 7,   'W','a','r','n','i','n','g','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.'},
    {21,   'U','n','k','n','o','w','n',' ','(','n','o',' ','r','e','n','d','e','r','e','r',')','.','.','.','.','.','.','.','.','.','.'},
    {24,   'T','e','x','t','u','r','e','S','t','r','e','a','m','e','r',' ','d','i','s','a','b','l','e','d','.','.','.','.','.','.','.'},
    {19,   'N','o',' ','m','i','p','m','a','p',' ','g','e','n','e','r','a','t','e','d','.','.','.','.','.','.','.','.','.','.','.','.'},
    {21,   'S','t','r','e','a','m','i','n','g',' ','n','o','t',' ','e','n','a','b','l','e','d','.','.','.','.','.','.','.','.','.','.'},
    {19,   'C','a','n','n','o','t',' ','s','t','r','e','a','m',' ','a','s','y','n','c','.','.','.','.','.','.','.','.','.','.','.','.'},
    { 7,   'T','e','r','r','a','i','n','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.'},

    {23,   'N','o',' ','t','e','x','t','u','r','e','s',' ','o','n',' ','m','a','t','e','r','i','a','l','.','.','.','.','.','.','.','.'},
    {15,   'I','s','s','u','e','s',' ','d','e','t','e','c','t','e','d','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.'},
    {13,   'A','l','l',' ','s','t','r','e','a','m','i','n','g','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.'},
    {29,   'A','l','l',' ','s','t','r','e','a','m','i','n','g',' ','(','s','o','m','e',' ','m','a','n','u','a','l','l','y',')','.','.'},
    {21,   'N','o',' ','t','e','x','t','u','r','e','s',' ','s','t','r','e','a','m','i','n','g','.','.','.','.','.','.','.','.','.','.'},
    {14,   'S','o','m','e',' ','s','t','r','e','a','m','i','n','g','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.'},
    {30,   'S','o','m','e',' ','s','t','r','e','a','m','i','n','g',' ','(','s','o','m','e',' ','m','a','n','u','a','l','l','y',')','.'},

    // MipCount
    {16,   'I','n','v','a','l','i','d',' ','m','i','p','C','o','u','n','t','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.'},
    {26,   'M','o','r','e',' ','t','h','a','n',' ','1','4',' ','m','i','p','s',' ','u','p','l','o','a','d','e','d','.','.','.','.','.'},

    // Ratio
    {18,   'H','i','g','h',' ','p','i','x','e','l',' ','d','e','n','s','i','t','y','.','.','.','.','.','.','.','.','.','.','.','.','.'},
    {17,   'L','o','w',' ','p','i','x','e','l',' ','d','e','n','s','i','t','y','.','.','.','.','.','.','.','.','.','.','.','.','.','.'},

    // Priorities
    {10,   'L','o','w',' ','(','-','1','2','8',')','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.'},
    {10,   'H','i','g','h',' ','(','1','2','7',')','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.'},

    // Performance
    {10,   'M','i','p','s',' ','s','a','v','e','d','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.'},
    {31,   'M','i','p','s',' ','s','a','v','e','d',' ','(','s','o','m','e',' ','c','a','c','h','e','d',' ','o','n',' ','G','P','U',')'},
    {30,   'N','o',' ','s','a','v','i','n','g','s',' ','(','a','l','l',' ','m','i','p','s',' ','r','e','q','u','i','r','e','d',')','.'},
    {30,   'N','o','t',' ','a','l','l',' ','r','e','q','u','i','r','e','d',' ','m','i','p','s',' ','u','p','l','o','a','d','e','d','.'},

    // RecentlyUpdated
    {13,   'J','u','s','t',' ','s','t','r','e','a','m','e','d','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.','.'},
    {21,   'N','o','t',' ','r','e','c','e','n','t','l','y',' ','s','t','r','e','a','m','e','d','.','.','.','.','.','.','.','.','.','.'},
};

void DrawString(int stringIdx, uint2 unormCoord, float3 textColor, uint2 textLocation, bool alignRight, inout float3 outputColor)
{
    const uint stringSize = kMipmapDebugLegendStrings[stringIdx][0];
    const int direction = alignRight ? -1 : 1;
    uint i = alignRight ? stringSize : 1;
    
    [fastopt] for (; alignRight ? i > 0 : i <= stringSize; i += direction)
        DrawCharacter(kMipmapDebugLegendStrings[stringIdx][i], textColor, unormCoord, textLocation, outputColor.rgb, direction);
}

void DrawString(int stringIdx, uint2 unormCoord, float3 textColor, uint2 textLocation, inout float3 outputColor)
{
    DrawString(stringIdx, unormCoord, textColor, textLocation, false, outputColor);
}

// mipInfo :
// x = quality settings maxLevelReduction
// y = original mip count for texture (if it has not been set, it's not a streamed texture)
// z = desired on screen mip level
// w = 0
uint GetMaxLevelReduction(float4 mipInfo) { return max(1, uint(mipInfo.x)); } // Always has a minimum value of 1.
uint GetTextureAssetMipCount(float4 mipInfo) { return uint(mipInfo.y); }
uint GetDesiredMipLevel(float4 mipInfo) { return uint(mipInfo.z); }

// Mipmap Debug Status Codes found in StreamInfo.z (Per-Texture)
#define kMipmapDebugStatusCodeNotSet 0                  // No status code has been set by the streamer
#define kMipmapDebugStatusCodeStreamerDisabled 1        // Not streaming: streamer disabled
#define kMipmapDebugStatusCodeNoTexture 2               // Nothing there, empty slot
#define kMipmapDebugStatusCodeNoMipMap 3                // Not streaming: no mips
#define kMipmapDebugStatusCodeNotSetToStream 4          // Not streaming: streaming not enabled for this texture
#define kMipmapDebugStatusCodeNoAsync 5                 // Not streaming: cannot asyncStream
#define kMipmapDebugStatusCodeTerrain 6                 // Not streaming: terrain
#define kMipmapDebugStatusCodeInvalidStreamingIndex 7   // Not streaming: invalid streaming index (issue at Unity side?)
#define kMipmapDebugStatusCodeManuallyRequested 8       // Streaming manually through script (RequestedMipmapLevel)

// Mipmap Debug Status Code Flags found in StreamInfo.z (Per-Material)
#define kMipmapDebugStatusCodeFlagNoTexturesSet 0           // No textures have been set on the material, all slots are empty
#define kMipmapDebugStatusCodeFlagHasStreamingTextures 1    // 1 or more textures assigned to the material are streaming
#define kMipmapDebugStatusCodeFlagHasNonStreamingTextures 2 // 1 or more textures assigned to the material aren't streaming
#define kMipmapDebugStatusCodeFlagHasTexturesWithIssues 4   // 1 or more textures assigned to the material have issues preventing them from streaming
#define kMipmapDebugStatusCodeFlagHasManualRequests 8       // 1 or more textures assigned to the material are streaming manually through script (RequestedMipmapLevel)

// streamInfo :
// x = streaming priority
// y = time stamp of the latest texture upload
// z = streaming status
// w = 0
int GetStreamingPriority(float4 streamInfo) { return int(streamInfo.x);}
float GetUpdateTimestamp(float4 streamInfo) { return streamInfo.y;}
bool IsStreaming(float4 streamInfo) { return streamInfo.z < 0 || (int)streamInfo.z == kMipmapDebugStatusCodeManuallyRequested; } // if manually set, that's also streaming
int GetStatusCode(float4 streamInfo, bool perMaterial) { return perMaterial ? (int)streamInfo.z >> 4 : (int)streamInfo.z & 0xF;}  // 0-15 are reserved for per-texture codes

#define kMipmapDebugLowPixelDensity float3(0.049, 0.32, 0.751)
#define kMipmapDebugHighPixelDensity float3(0.982, 0.32, 0)

float3 GetDebugMipRatioColor(float value)
{
    if (value > 0.5)
        return lerp(float3(0.5, 0.5, 0.5), kMipmapDebugHighPixelDensity, 2 * value - 1);
    else
        return lerp(kMipmapDebugLowPixelDensity, float3(0.5, 0.5, 0.5), 2 * value);
}

float3 GetMipLevelColor(float2 uv, float4 texelSize)
{
    // Push down into colors list to "optimal level" in following table.
    // .zw is texture width,height so *2 is down one mip, *4 is down two mips
    texelSize.zw *= 4.0;

    float mipLevel = ComputeTextureLOD(uv, texelSize.zw);
    mipLevel = clamp(mipLevel, 0.0, 5.0 - 0.0001);

    return GetDebugMipRatioColor(mipLevel / 5.0);
}

float3 GetDebugMipColor(float3 originalColor, float4 texelSize, float2 uv)
{
    // https://aras-p.info/blog/2011/05/03/a-way-to-visualize-mip-levels/
    return GetMipLevelColor(uv, texelSize);
}

#define kMipmapDebugTooManyMips float3(0.194, 0.007, 0.034)
#define kMipmapDebugInvalidMipCount float3(0.716, 0.066, 0.9)

float3 GetDebugMipCountColor(uint mipCount, out bool needsHatching)
{
    needsHatching = false;

    if (mipCount == 0 || mipCount > 14)
    {
        needsHatching = true;
        return mipCount == 0 ? kMipmapDebugInvalidMipCount : kMipmapDebugTooManyMips;
    }

    const float3 colors[14] = {
        float3(0.349, 0.782, 0.965),
        float3(0.188, 0.933, 0.847),
        float3(0.034, 0.9, 0.442),
        float3(0.027, 0.878, 0.035),
        float3(0.4, 0.858, 0.023),
        float3(0.694, 0.929, 0.047),
        float3(1.0, 0.982, 0.072),
        float3(0.996, 0.843, 0.039),
        float3(0.991, 0.687, 0.004),
        float3(0.988, 0.510, 0.004),
        float3(0.982, 0.320, 0.0),
        float3(0.992, 0.184, 0.016),
        float3(1.0, 0.051, 0.029),
        float3(1.0, 0.043, 0.180)
    };

    return colors[mipCount - 1];
}

float3 GetDebugMipCountHatchingColor(uint mipCount)
{
    if (mipCount == 0 || mipCount > 14)
        return float3(0.9, 0.9, 0.9);
    else
        return float3(0.1, 0.1, 0.1);
}


#define kMipmapDebugBudgetSavingMips float3(0.036, 0.9, 0.442)
#define kMipmapDebugBudgetMissing float3(1.0, 0.053, 0.029)
#define kMipmapDebugBudgetFullResolution float3(0.5, 0.5, 0.5)
#define kMipMapDebugStatusColorNotStreaming float3(0.0, 0.007, 0.731)

float3 GetDebugStreamingMipColor(uint mipCount, float4 mipInfo, float4 streamInfo, out bool needsHatching)
{
    needsHatching = false;

    if (!IsStreaming(streamInfo))
        return kMipMapDebugStatusColorNotStreaming;

    if (mipCount == 0)
        return float3(1.0, 0.0, 1.0); // Magenta if mip count invalid

    const uint originalTextureMipCount = GetTextureAssetMipCount(mipInfo);
    const uint mipCountDesired = uint(originalTextureMipCount)-GetDesiredMipLevel(mipInfo);
    const uint maxLevelReduction = GetMaxLevelReduction(mipInfo);

    const float3 colorNeutral = float3(0.5, 0.5, 0.5);
    if (mipCount < mipCountDesired)
    {
        const int missingMips = mipCountDesired - mipCount;
        const float missingRatio = float(missingMips) / float(maxLevelReduction);

        // red tones when not at the desired mip level (reduction due to budget). Full red means no more mips were allowed to be discarded
        return lerp(colorNeutral, kMipmapDebugBudgetMissing, missingRatio);
    }
    else if (mipCountDesired < originalTextureMipCount)
    {
        const int savedMips = originalTextureMipCount - mipCountDesired;
        const float savedRatio = float(savedMips) / float(maxLevelReduction);

        // green tones when we require less mips than the original texture. Full green means we've dropped as many mips as allowed
        if (mipCount > mipCountDesired) // some mips were cached
        {
            needsHatching = true;
            return lerp(colorNeutral, kMipmapDebugBudgetSavingMips, savedRatio);
        }
        else
            return lerp(colorNeutral, kMipmapDebugBudgetSavingMips, savedRatio);
    }
    else // so, (mipCount >= originalTextureMipCount)
    {
        return kMipmapDebugBudgetFullResolution;
    }
}

#define kMipMapDebugStatusColorStreaming float3(0.036, 0.9, 0.442)
#define kMipMapDebugStatusColorUnknown float3(0.349, 0.782, 0.965)
#define kMipMapDebugStatusColorNoTexture float3(0.982, 0.320, 0)
#define kMipMapDebugStatusColorWarning float3(1.0, 0.982, 0.072)

float3 GetDebugStreamingStatusColor(float4 streamInfo, out bool needsHatching)
{
    needsHatching = false;

    if (IsStreaming(streamInfo))
    {
        if (GetStatusCode(streamInfo, false) == kMipmapDebugStatusCodeManuallyRequested)
            needsHatching = true;
        return kMipMapDebugStatusColorStreaming;
    }

    int statusCode = GetStatusCode(streamInfo, false);
    switch(statusCode)
    {
        case kMipmapDebugStatusCodeNoTexture:
            return kMipMapDebugStatusColorNoTexture; 
        case kMipmapDebugStatusCodeStreamerDisabled:
        case kMipmapDebugStatusCodeNoMipMap:
        case kMipmapDebugStatusCodeNotSetToStream:
            return kMipMapDebugStatusColorNotStreaming;
        case kMipmapDebugStatusCodeNoAsync:
        case kMipmapDebugStatusCodeTerrain:
            return kMipMapDebugStatusColorWarning; 
        case kMipmapDebugStatusCodeInvalidStreamingIndex:
            return float3(1.0, 0.0, 1.0);
        case kMipmapDebugStatusCodeNotSet:
        default:
            return kMipMapDebugStatusColorUnknown;
    }
}

#define kMipMapDebugMaterialStatusColorSomeStreaming float3(0.018, 0.454, 0.587)

float3 GetDebugPerMaterialStreamingStatusColor(float4 streamInfo, out bool needsHatching)
{
    needsHatching = false;

    int statusCode = GetStatusCode(streamInfo, true);
    if (statusCode == kMipmapDebugStatusCodeFlagNoTexturesSet)
        return kMipMapDebugStatusColorNoTexture;

    const bool hasStreamingTextures = (statusCode & kMipmapDebugStatusCodeFlagHasStreamingTextures) != 0;
    const bool hasNonStreamingTextures = (statusCode & kMipmapDebugStatusCodeFlagHasNonStreamingTextures) != 0;
    const bool hasTexturesWithIssues = (statusCode & kMipmapDebugStatusCodeFlagHasTexturesWithIssues) != 0;
    const bool hasManualRequests = (statusCode & kMipmapDebugStatusCodeFlagHasManualRequests) != 0;

    if(hasTexturesWithIssues)
    {
        return kMipMapDebugStatusColorWarning;
    }

    // at this point, there are no issues to report
    if(hasStreamingTextures && !hasNonStreamingTextures)
    {
        needsHatching = hasManualRequests;
        return kMipMapDebugStatusColorStreaming;
    }
    else if(hasNonStreamingTextures && !hasStreamingTextures)
    {
        return kMipMapDebugStatusColorNotStreaming;
    }
    else
    {
        // mix of streaming and non-streaming
        needsHatching = hasManualRequests;
        return kMipMapDebugMaterialStatusColorSomeStreaming;
    }
}

float3 GetDebugMipPriorityColor(float value)
{
    const float3 kMipMapDebugLowPriorityColor = float3(0.982, 0.32, 0);
    const float3 kMipMapDebugHighPriorityColor = float3(0.4, 0.858, 0.023);

    if(value < 0.5)
        return lerp(kMipMapDebugLowPriorityColor, float3(0.5, 0.5, 0.5), 2 * value);
    else
        return lerp(float3(0.5, 0.5, 0.5), kMipMapDebugHighPriorityColor, 2 * (value - 0.5));
}

float3 GetDebugStreamingPriorityColor(float4 streamInfo)
{
    if (!IsStreaming(streamInfo))
        return kMipMapDebugStatusColorNotStreaming;

    const int textureStreamingPriority = GetStreamingPriority(streamInfo);
    const float priorityValue = (textureStreamingPriority + 128) / 255.0;
    return GetDebugMipPriorityColor(priorityValue);
}

float3 GetDebugMipRecentlyUpdatedColor(float value)
{
    const float3 kRecentlyUpdatedColor = float3(0.194, 0.007, 0.034);
    return lerp(kRecentlyUpdatedColor, float3(0.766, 0.766, 0.766), value);
}

float3 GetDebugStreamingRecentlyUpdatedColor(float currentTime, float cooldownTime, bool perMaterial, float4 streamInfo)
{
    if (!perMaterial && !IsStreaming(streamInfo))
        return kMipMapDebugStatusColorNotStreaming;

    if (perMaterial)
    {
        // The other per-material status codes don't really matter here (users visualize these in the status view).
        // Even if there are slots with issues, as long as there is one slot with a streaming texture, we can visualize
        // recent updates here.
        int statusCode = GetStatusCode(streamInfo, true);
        const bool hasStreamingTextures = (statusCode & kMipmapDebugStatusCodeFlagHasStreamingTextures) != 0;
        if (!hasStreamingTextures)
            return kMipMapDebugStatusColorNotStreaming; // nothing there, all slots are empty
    }

    const float timeSinceUpdate = currentTime - GetUpdateTimestamp(streamInfo);
    const float ratio = clamp(timeSinceUpdate / cooldownTime, 0.0, 1.0);
    return GetDebugMipRecentlyUpdatedColor(ratio);
}

float3 GetDebugMipColorIncludingMipReduction(float3 originalColor, uint mipCount, float4 texelSize, float2 uv, float4 mipInfo)
{
    const uint originalTextureMipCount = GetTextureAssetMipCount(mipInfo);
    if (originalTextureMipCount != 0)
    {
        // Mip count has been reduced but the texelSize was not updated to take that into account
        const uint mipReductionLevel = originalTextureMipCount - mipCount;
        const uint mipReductionFactor = 1U << mipReductionLevel;
        if (mipReductionFactor)
        {
            const float oneOverMipReductionFactor = 1.0 / mipReductionFactor;
            // texelSize.xy *= mipReductionRatio;   // Unused in GetDebugMipColor so lets not re-calculate it
            texelSize.zw *= oneOverMipReductionFactor;
        }
    }
    return GetDebugMipColor(originalColor, texelSize, uv);
}

void HatchColor(uint2 unormCoord, real3 hatchingColor, inout real3 color)
{
    const uint spacing = 8;
    const uint thickness = 3;
    if((unormCoord.x + unormCoord.y) % spacing < thickness)
        color = hatchingColor;
}

void HatchColor(uint2 unormCoord, inout real3 color)
{
    HatchColor(unormCoord, real3(0.1, 0.1, 0.1), color);
}

// Legend configuration
static const float _kLegendBarPaddingHorizontal = 20.0;
static const float _kLegendBarPaddingBottom = 20.0;
static const float _kLegendBarHeight = 20.0;
static const float _kLegendBarBorderThickness = 4.0;

static const float _kLegendPaddingBottom = 5.0;
static const float _kLegendMargin = 5.0;
static const float _kLegendEntryBlockSize = 15.0;
static const float _kLegendEntryBlockBorderSize = 1.0;
static const float _kLegendBorderSize = 2.0;
static const float _kLegendPaddingTextRight = 10.0;

void DrawLegendEntry(uint2 unormCoord, uint stringIndex, int code, float3 entryColor, bool hatched, real3 hatchingColor, inout uint2 pos, inout real3 outputColor)
{
    const float3 borderColor = float3(1,1,1);
    const float3 lightTextColor = float3(0.90, 0.90, 0.90);
    const float3 darkTextColor = float3(0.10, 0.10, 0.10);

    uint2 blockBottom = pos;
    uint2 blockTop = blockBottom + uint2(_kLegendEntryBlockSize, _kLegendEntryBlockSize);

    if (all(unormCoord > blockBottom) && all(unormCoord < blockTop))
    {
        if (all(unormCoord > blockBottom + uint(_kLegendEntryBlockBorderSize)) && all(unormCoord < blockTop - uint(_kLegendEntryBlockBorderSize)))
        {
            outputColor = entryColor;

            if (hatched)
                HatchColor(unormCoord, hatchingColor, outputColor);

            if (code != -1)
            {
                bool invertColor = (code == kMipmapDebugStatusCodeNotSet || code == kMipmapDebugStatusCodeNoTexture || code == kMipmapDebugStatusCodeNoAsync || code == kMipmapDebugStatusCodeTerrain);

                // draw "bold"
                UNITY_LOOP for (uint i = 0; i < 4; ++i)
                {
                    const bool isFont = SampleDebugFontNumber2Digits(unormCoord - pos + uint2(i % 2, i / 2), code);
                    UNITY_FLATTEN if (isFont)
                    {
                        outputColor = invertColor ? darkTextColor : lightTextColor;
                        break;
                    }
                }
            }
        }
        else
            outputColor = borderColor;
    }

    uint2 textLocation = pos + uint2(_kLegendEntryBlockSize + _kLegendPaddingTextRight, 0);
    DrawString(stringIndex, unormCoord, lightTextColor, textLocation, outputColor);

    pos.y -= _kLegendEntryBlockSize + _kLegendMargin;
}

// Drawing a legend entry with an status code (no hatching)
void DrawLegendEntry(uint2 unormCoord, uint stringIndex, int code, float3 entryColor, inout uint2 pos, inout real3 outputColor)
{
    DrawLegendEntry(unormCoord, stringIndex, code, entryColor, false, real3(0.1, 0.1, 0.1), pos, outputColor);
}

// Drawing a legend entry with just a color (no status code)
void DrawLegendEntry(uint2 unormCoord, uint stringIndex, float3 entryColor, real3 hatchingColor, inout uint2 pos, inout real3 outputColor)
{
    DrawLegendEntry(unormCoord, stringIndex, -1, entryColor, true, hatchingColor, pos, outputColor);
}

// Drawing a legend entry with just a color (no status code)
void DrawLegendEntry(uint2 unormCoord, uint stringIndex, float3 entryColor, bool hatched, inout uint2 pos, inout real3 outputColor)
{
    DrawLegendEntry(unormCoord, stringIndex, -1, entryColor, hatched, real3(0.1, 0.1, 0.1), pos, outputColor);
}

// Drawing a legend entry without hatching or status code
void DrawLegendEntry(uint2 unormCoord, uint stringIndex, float3 entryColor, inout uint2 pos, inout real3 outputColor)
{
    DrawLegendEntry(unormCoord, stringIndex, -1, entryColor, false, real3(0.1, 0.1, 0.1), pos, outputColor);
}

void DrawLegendBackground(float2 texCoord, float4 screenSize, int numEntries, inout real3 color, out uint2 initialEntryPos)
{
    const int largestStringSize = 31;
    const int requiredWidth = largestStringSize * DEBUG_FONT_TEXT_SCALE_WIDTH + _kLegendPaddingTextRight + _kLegendEntryBlockSize + 2 * _kLegendMargin;
    const int requiredHeight = numEntries * (_kLegendEntryBlockSize + _kLegendMargin) + _kLegendMargin;

    // Screen space (fixed x, fixed y, rel x, rel y)
    const int heightOfLegendBar = _kLegendBarPaddingBottom + _kLegendBarHeight + _kLegendBarBorderThickness;
    const float4 legendPosition = float4(screenSize.x - requiredWidth - _kLegendBarPaddingHorizontal, heightOfLegendBar + _kLegendPaddingBottom, 0, 0);
    const float4 legendSize = float4(requiredWidth, requiredHeight, 0, 0);
    const float4 legendBorderThickness = float4(_kLegendBorderSize, _kLegendBorderSize, 0, 0);
    const float4 legendWithBorderPosition = legendPosition - legendBorderThickness;
    const float4 legendWithBorderSize = legendSize + 2 * legendBorderThickness;

    // Screen UV space
    const float2 legendPositionUV = legendPosition.xy * screenSize.zw + legendPosition.zw;
    const float2 legendSizeUV = legendSize.xy * screenSize.zw + legendSize.zw;
    const float2 legendWithBorderPositionUV = legendWithBorderPosition.xy * screenSize.zw + legendWithBorderPosition.zw;
    const float2 legendWithBorderSizeUV = legendWithBorderSize.xy * screenSize.zw + legendWithBorderSize.zw;

    // Legend (with border) space
    const float2 legendBorderCoord = (texCoord - legendWithBorderPositionUV) / legendWithBorderSizeUV;
    const float2 legendCoord =  (texCoord - legendPositionUV) / legendSizeUV;

    // Draw Legend border
    if (all(legendBorderCoord >= 0) && all(legendBorderCoord <= 1))
        color = real3(0.1, 0.1, 0.1);

    // Draw Legend background
    if (all(legendCoord >= 0) && all(legendCoord <= 1))
        color = real3(0.022, 0.022, 0.022);

    initialEntryPos = uint2(legendPosition.xy) + uint2(_kLegendMargin, requiredHeight - _kLegendMargin - _kLegendEntryBlockSize);
}

void DrawLegendBar(float2 texCoord, float4 screenSize, inout real3 color)
{
    // Screen space (fixed x, fixed y, rel x, rel y)
    const float4 legendBarPosition = float4(_kLegendBarPaddingHorizontal, _kLegendBarPaddingBottom, 0, 0);
    const float4 legendBarSize = float4(-_kLegendBarPaddingHorizontal * 2, _kLegendBarHeight, 1, 0);
    const float4 legendBarBorderThickness = float4(_kLegendBarBorderThickness, _kLegendBarBorderThickness, 0, 0);
    const float4 legendBarWithBorderPosition = legendBarPosition - legendBarBorderThickness;
    const float4 legendBarWithBorderSize = legendBarSize + 2 * legendBarBorderThickness;

    // Screen UV space
    const float2 legendBarWithBorderPositionUV = legendBarWithBorderPosition.xy * screenSize.zw + legendBarWithBorderPosition.zw;
    const float2 legendBarWithBorderSizeUV = legendBarWithBorderSize.xy * screenSize.zw + legendBarWithBorderSize.zw;

    // Legend bar (with border) space
    const float2 legendBarBorderCoord = (texCoord - legendBarWithBorderPositionUV) / legendBarWithBorderSizeUV;

    // Draw legend bar (still to be filled later)
    if (all(legendBarBorderCoord >= 0) && all(legendBarBorderCoord <= 1))
        color = real3(0.1, 0.1, 0.1);
}

bool InsideLegendBar(float2 texCoord, float4 screenSize, out float xCoord)
{
    // Screen space (fixed x, fixed y, rel x, rel y)
    const float4 legendBarPosition = float4(_kLegendBarPaddingHorizontal, _kLegendBarPaddingBottom, 0, 0);
    const float4 legendBarSize = float4(-_kLegendBarPaddingHorizontal * 2, _kLegendBarHeight, 1, 0);

    // Screen UV space
    const float2 legendBarPositionUV = legendBarPosition.xy * screenSize.zw + legendBarPosition.zw;
    const float2 legendBarSizeUV = legendBarSize.xy * screenSize.zw + legendBarSize.zw;

    // Legend bar space
    const float2 legendBarCoord = (texCoord - legendBarPositionUV) / legendBarSizeUV;

    // Check if inside the legend bar (and fill in the "legend bar space" horizontal coordinate)
    xCoord = legendBarCoord.x;
    return all(legendBarCoord >= 0) && all(legendBarCoord <= 1);
}

void DrawLabelBarBackground(float2 texCoord, float4 screenSize, inout real3 color)
{
    // Screen space (fixed x, fixed y, rel x, rel y)
    const float4 labelBarPosition = float4(_kLegendBarPaddingHorizontal, 0, 0, 0);
    const float4 labelBarSize = float4(-_kLegendBarPaddingHorizontal * 2, _kLegendBarPaddingBottom - _kLegendBarBorderThickness, 1, 0);

    // Screen UV space
    const float2 labelBarPositionUV = labelBarPosition.xy * screenSize.zw + labelBarPosition.zw;
    const float2 labelBarSizeUV = labelBarSize.xy * screenSize.zw + labelBarSize.zw;

    // Label bar space
    const float2 labelBarCoord =  (texCoord - labelBarPositionUV) / labelBarSizeUV;

    // Draw label bar background
    if (all(labelBarCoord >= 0) && all(labelBarCoord <= 1))
        color = real3(0.022, 0.022, 0.022);
}

void DrawTwoValueLabelBar(uint2 unormCoord, float4 screenSize, uint leftStringId, uint rightStringId, inout real3 color)
{
    const float3 textColor = float3(1,1,1);

    // Draw left and right labels
    const uint2 startPosition = uint2(_kLegendBarPaddingHorizontal, 0);
    const uint2 endPosition = uint2(screenSize.x - _kLegendBarPaddingHorizontal - DEBUG_FONT_TEXT_SCALE_WIDTH, 0);

    DrawString(leftStringId, unormCoord, textColor, startPosition, color);
    DrawString(rightStringId, unormCoord, textColor, endPosition, true, color);
}

void DrawUniformlySpreadValues(uint2 unormCoord, float4 screenSize, uint numValues, uint startValue, inout real3 color)
{
    const float bucketWidth = (screenSize.x - 2 * _kLegendBarPaddingHorizontal) / numValues;

    for (uint i = 0; i < numValues; ++i)
    {
        const uint bucketLabel = uint(i + startValue);
        const uint labelOffset = bucketLabel < 10 ? DEBUG_FONT_TEXT_SCALE_WIDTH / 2 : DEBUG_FONT_TEXT_SCALE_WIDTH;
        const uint2 labelStartCoord = uint2(_kLegendBarPaddingHorizontal + i * bucketWidth + bucketWidth / 2 - labelOffset, 0);

        const uint2 pixCoord = unormCoord - labelStartCoord;
        if (SampleDebugFontNumberAllDigits(pixCoord, bucketLabel))
            color = real3(1, 1, 1);
    }
}


// Legend drawing functions
// ------------------------

void DrawMipCountLegend(float2 texCoord, float4 screenSize, inout real3 color)
{
    const uint2 unormCoord = texCoord * screenSize.xy;
    const real maxMipCount = 14;

    // Draw legend
    uint2 pos;
    DrawLegendBackground(texCoord, screenSize, 2, color, pos);
    DrawLegendEntry(unormCoord, _kNoMipCountIndex, kMipmapDebugInvalidMipCount, float3(0.9, 0.9, 0.9), pos, color);
    DrawLegendEntry(unormCoord, _kTooManyMipsIndex, kMipmapDebugTooManyMips, float3(0.9, 0.9, 0.9), pos, color);

    // Draw legend bar
    DrawLegendBar(texCoord, screenSize, color);

    float xCoord;
    if (InsideLegendBar(texCoord, screenSize, xCoord))
    {
        // Compute bucket index
        const int bucket = ceil(xCoord * maxMipCount);
        bool needsHatching;
        color = GetDebugMipCountColor(bucket, needsHatching);
        if (needsHatching)
            // no need to get the hatching color (to keep in sync with rendering), it's always dark anyway inside the legend bar
            HatchColor(unormCoord, color);
    }

    DrawLabelBarBackground(texCoord, screenSize, color);
    DrawUniformlySpreadValues(unormCoord, screenSize, maxMipCount, 1, color);
}

void DrawMipRatioLegend(float2 texCoord, float4 screenSize, inout real3 color)
{
    const uint2 unormCoord = texCoord * screenSize.xy;

    // Draw legend bar
    DrawLegendBar(texCoord, screenSize, color);

    float xCoord;
    if (InsideLegendBar(texCoord, screenSize, xCoord))
        color = GetDebugMipRatioColor(xCoord);

    // Text labels
    DrawLabelBarBackground(texCoord, screenSize, color);
    DrawTwoValueLabelBar(unormCoord, screenSize, _kLowPixelDensityIndex, _kHighPixelDensityIndex, color);
}

void DrawMipPriorityLegend(float2 texCoord, float4 screenSize, inout real3 color)
{
    const uint2 unormCoord = texCoord * screenSize.xy;

    // Draw the legend
    uint2 pos;
    DrawLegendBackground(texCoord, screenSize, 1, color, pos);
    DrawLegendEntry(unormCoord, _kNotStreamingIndex, kMipMapDebugStatusColorNotStreaming, pos, color);

    // Draw legend bar
    DrawLegendBar(texCoord, screenSize, color);

    float xCoord;
    if (InsideLegendBar(texCoord, screenSize, xCoord))
        color = GetDebugMipPriorityColor(xCoord);

    // Text labels
    DrawLabelBarBackground(texCoord, screenSize, color);
    DrawTwoValueLabelBar(unormCoord, screenSize, _kLowPriorityIndex, _kHighPriorityIndex, color);
}

void DrawMipRecentlyUpdatedLegend(float2 texCoord, float4 screenSize, bool perMaterial, inout real3 color)
{
    const uint2 unormCoord = texCoord * screenSize.xy;

    // Draw the legend
    uint2 pos;
    DrawLegendBackground(texCoord, screenSize, 1, color, pos);
    if(perMaterial)
        DrawLegendEntry(unormCoord, _kStatusNoTexturesAreStreaming, kMipMapDebugStatusColorNotStreaming, pos, color);
    else
        DrawLegendEntry(unormCoord, _kNotStreamingIndex, kMipMapDebugStatusColorNotStreaming, pos, color);

    // Draw legend bar
    DrawLegendBar(texCoord, screenSize, color);

    float xCoord;
    if (InsideLegendBar(texCoord, screenSize, xCoord))
        color = GetDebugMipRecentlyUpdatedColor(xCoord);

    // Text labels
    DrawLabelBarBackground(texCoord, screenSize, color);
    DrawTwoValueLabelBar(unormCoord, screenSize, _kRecentlyUpdated, _kNotRecentlyUpdated, color);
}

void DrawMipStreamingStatusLegend(float2 texCoord, float4 screenSize, bool needsStatusCodes, inout real3 color)
{
    const uint2 unormCoord = texCoord * screenSize.xy;

    // Draw the legend
    uint2 pos;
    const int numEntries = needsStatusCodes ? 11 : 6;
    DrawLegendBackground(texCoord, screenSize, numEntries, color, pos);

    DrawLegendEntry(unormCoord, _kStatusNoTextureIndex, kMipMapDebugStatusColorNoTexture, pos, color);
    DrawLegendEntry(unormCoord, _kNotStreamingIndex, kMipMapDebugStatusColorNotStreaming, pos, color);
    if (needsStatusCodes)
    {
        DrawLegendEntry(unormCoord, _kStatusStreamerDisabledIndex, kMipmapDebugStatusCodeStreamerDisabled, kMipMapDebugStatusColorNotStreaming, pos, color);
        DrawLegendEntry(unormCoord, _kStatusMessageNoMipMapIndex, kMipmapDebugStatusCodeNoMipMap, kMipMapDebugStatusColorNotStreaming, pos, color);
        DrawLegendEntry(unormCoord, _kStatusMessageNotSetToStreamIndex, kMipmapDebugStatusCodeNotSetToStream, kMipMapDebugStatusColorNotStreaming, pos, color);
    }
    DrawLegendEntry(unormCoord, _kStreamingIndex, kMipMapDebugStatusColorStreaming, pos, color);
    DrawLegendEntry(unormCoord, _kStreamingManuallyIndex, kMipMapDebugStatusColorStreaming, true, pos, color);

    DrawLegendEntry(unormCoord, _kStatusWarningIndex, kMipMapDebugStatusColorWarning, pos, color);
    if (needsStatusCodes)
    {
        DrawLegendEntry(unormCoord, _kStatusMessageNoAsyncIndex, kMipmapDebugStatusCodeNoAsync, kMipMapDebugStatusColorWarning, pos, color);
        DrawLegendEntry(unormCoord, _kStatusMessageTerrainIndex, kMipmapDebugStatusCodeTerrain, kMipMapDebugStatusColorWarning, pos, color);
    }

    DrawLegendEntry(unormCoord, _kStatusUnknownIndex, kMipMapDebugStatusColorUnknown, pos, color);
}

void DrawMipStreamingStatusPerMaterialLegend(float2 texCoord, float4 screenSize, inout real3 color)
{
    const uint2 unormCoord = texCoord * screenSize.xy;

    // Draw the legend
    uint2 pos;
    DrawLegendBackground(texCoord, screenSize, 7, color, pos);

    DrawLegendEntry(unormCoord, _kStatusNoTexturesIndex, kMipMapDebugStatusColorNoTexture, pos, color);
    DrawLegendEntry(unormCoord, _kStatusNoTexturesAreStreaming, kMipMapDebugStatusColorNotStreaming, pos, color);
    DrawLegendEntry(unormCoord, _kStatusSomeTexturesAreStreaming, kMipMapDebugMaterialStatusColorSomeStreaming, pos, color);
    DrawLegendEntry(unormCoord, _kStatusSomeTexturesAreStreamingSomeManually, kMipMapDebugMaterialStatusColorSomeStreaming, true, pos, color);
    DrawLegendEntry(unormCoord, _kStatusAllTexturesAreStreaming, kMipMapDebugStatusColorStreaming, pos, color);
    DrawLegendEntry(unormCoord, _kStatusAllTexturesAreStreamingSomeManually, kMipMapDebugStatusColorStreaming, true, pos, color);
    DrawLegendEntry(unormCoord, _kStatusSomeTexturesHaveIssues, kMipMapDebugStatusColorWarning, pos, color);
}

void DrawTextureStreamingPerformanceLegend(float2 texCoord, float4 screenSize, inout real3 color)
{
    const uint2 unormCoord = texCoord * screenSize.xy;

    // Draw the legend
    uint2 pos;
    DrawLegendBackground(texCoord, screenSize, 5, color, pos);

    DrawLegendEntry(unormCoord, _kNotStreamingIndex, kMipMapDebugStatusColorNotStreaming, pos, color);
    DrawLegendEntry(unormCoord, _kBudgetSavingMips, kMipmapDebugBudgetSavingMips, pos, color);
    DrawLegendEntry(unormCoord, _kBudgetSavingMipsWithCache, kMipmapDebugBudgetSavingMips, true, pos, color);
    DrawLegendEntry(unormCoord, _kBudgetNothingSaved, kMipmapDebugBudgetFullResolution, pos, color);
    DrawLegendEntry(unormCoord, _kBudgetMissingMips, kMipmapDebugBudgetMissing, pos, color);
}

#endif // UNITY_DEBUG_MIPMAP_STREAMING_INCLUDED
```
