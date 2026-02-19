---
title: "Shader Viewer - <CORE>/ShaderLibrary/Debug.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/Debug.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 474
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
| Macro | `UNITY_DEBUG_INCLUDED` | 2 | [go](#mc-unity-debug-included-l2) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/GlobalSamplers.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-globalsamplers-hlsl-l5) |
| Macro | `DEBUG_COLORS_COUNT` | 8 | [go](#mc-debug-colors-count-l8) |
| Macro | `kDebugColorBlack` | 9 | [go](#mc-kdebugcolorblack-l9) |
| Macro | `kDebugColorLightPurple` | 10 | [go](#mc-kdebugcolorlightpurple-l10) |
| Macro | `kDebugColorDeepBlue` | 11 | [go](#mc-kdebugcolordeepblue-l11) |
| Macro | `kDebugColorSkyBlue` | 12 | [go](#mc-kdebugcolorskyblue-l12) |
| Macro | `kDebugColorLightBlue` | 13 | [go](#mc-kdebugcolorlightblue-l13) |
| Macro | `kDebugColorTeal` | 14 | [go](#mc-kdebugcolorteal-l14) |
| Macro | `kDebugColorBrightGreen` | 15 | [go](#mc-kdebugcolorbrightgreen-l15) |
| Macro | `kDebugColorBrightYellow` | 16 | [go](#mc-kdebugcolorbrightyellow-l16) |
| Macro | `kDebugColorDarkYellow` | 17 | [go](#mc-kdebugcolordarkyellow-l17) |
| Macro | `kDebugColorOrange` | 18 | [go](#mc-kdebugcolororange-l18) |
| Macro | `kDebugColorBrightRed` | 19 | [go](#mc-kdebugcolorbrightred-l19) |
| Macro | `kDebugColorDarkRed` | 20 | [go](#mc-kdebugcolordarkred-l20) |
| Macro | `kDebugColorShadowCascade0` | 24 | [go](#mc-kdebugcolorshadowcascade0-l24) |
| Macro | `kDebugColorShadowCascade1` | 25 | [go](#mc-kdebugcolorshadowcascade1-l25) |
| Macro | `kDebugColorShadowCascade2` | 26 | [go](#mc-kdebugcolorshadowcascade2-l26) |
| Macro | `kDebugColorShadowCascade3` | 27 | [go](#mc-kdebugcolorshadowcascade3-l27) |
| Macro | `TRANSPARENCY_OVERDRAW_COST` | 34 | [go](#mc-transparency-overdraw-cost-l34) |
| Macro | `TRANSPARENCY_OVERDRAW_A` | 35 | [go](#mc-transparency-overdraw-a-l35) |
| Function | `GetIndexColor` | 39 | [go](#fn-getindexcolor-l39) |
| Macro | `PACK_BITS25` | 79 | [go](#mc-pack-bits25-l79) |
| Macro | `_` | 80 | [go](#mc-sym-l80) |
| Macro | `x` | 81 | [go](#mc-x-l81) |
| Function | `PACK_BITS25` | 83 | [go](#fn-pack-bits25-l83) |
| Function | `PACK_BITS25` | 84 | [go](#fn-pack-bits25-l84) |
| Function | `PACK_BITS25` | 85 | [go](#fn-pack-bits25-l85) |
| Function | `PACK_BITS25` | 86 | [go](#fn-pack-bits25-l86) |
| Function | `PACK_BITS25` | 87 | [go](#fn-pack-bits25-l87) |
| Function | `PACK_BITS25` | 88 | [go](#fn-pack-bits25-l88) |
| Function | `PACK_BITS25` | 89 | [go](#fn-pack-bits25-l89) |
| Function | `PACK_BITS25` | 90 | [go](#fn-pack-bits25-l90) |
| Function | `SampleDebugFont` | 97 | [go](#fn-sampledebugfont-l97) |
| Function | `SampleDebugFontNumber2Digits` | 115 | [go](#fn-sampledebugfontnumber2digits-l115) |
| Function | `SampleDebugFontNumber3Digits` | 138 | [go](#fn-sampledebugfontnumber3digits-l138) |
| Function | `if` | 145 | [go](#fn-if-l145) |
| Function | `SampleDebugFontNumberAllDigits` | 165 | [go](#fn-sampledebugfontnumberalldigits-l165) |
| Macro | `DEBUG_FONT_TEXT_WIDTH` | 186 | [go](#mc-debug-font-text-width-l186) |
| Macro | `DEBUG_FONT_TEXT_HEIGHT` | 187 | [go](#mc-debug-font-text-height-l187) |
| Macro | `DEBUG_FONT_TEXT_COUNT_X` | 188 | [go](#mc-debug-font-text-count-x-l188) |
| Macro | `DEBUG_FONT_TEXT_COUNT_Y` | 189 | [go](#mc-debug-font-text-count-y-l189) |
| Macro | `DEBUG_FONT_TEXT_ASCII_START` | 190 | [go](#mc-debug-font-text-ascii-start-l190) |
| Macro | `DEBUG_FONT_TEXT_SCALE_WIDTH` | 192 | [go](#mc-debug-font-text-scale-width-l192) |
| Function | `DrawCharacter` | 208 | [go](#fn-drawcharacter-l208) |
| Function | `DrawCharacter` | 231 | [go](#fn-drawcharacter-l231) |
| Function | `DrawCharacter` | 237 | [go](#fn-drawcharacter-l237) |
| Function | `OverlayHeatMap` | 244 | [go](#fn-overlayheatmap-l244) |
| Function | `OverlayHeatMapNoNumber` | 265 | [go](#fn-overlayheatmapnonumber-l265) |
| Function | `GetColorCodeFunction` | 277 | [go](#fn-getcolorcodefunction-l277) |
| Function | `if` | 289 | [go](#fn-if-l289) |
| Function | `if` | 294 | [go](#fn-if-l294) |
| Function | `if` | 299 | [go](#fn-if-l299) |
| Function | `GetOverdrawColor` | 320 | [go](#fn-getoverdrawcolor-l320) |
| Function | `OverdrawLegendBucketInterval` | 344 | [go](#fn-overdrawlegendbucketinterval-l344) |
| Function | `DrawOverdrawLegend` | 370 | [go](#fn-drawoverdrawlegend-l370) |
| Function | `GetBarycentricCoord` | 424 | [go](#fn-getbarycentriccoord-l424) |
| Function | `IsPointInTriangle` | 443 | [go](#fn-ispointintriangle-l443) |
| Function | `DrawSegment` | 458 | [go](#fn-drawsegment-l458) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/Debug.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/Debug.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-debug-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-globalsamplers-hlsl-l5"></a>
<a id="mc-debug-colors-count-l8"></a>
<a id="mc-kdebugcolorblack-l9"></a>
<a id="mc-kdebugcolorlightpurple-l10"></a>
<a id="mc-kdebugcolordeepblue-l11"></a>
<a id="mc-kdebugcolorskyblue-l12"></a>
<a id="mc-kdebugcolorlightblue-l13"></a>
<a id="mc-kdebugcolorteal-l14"></a>
<a id="mc-kdebugcolorbrightgreen-l15"></a>
<a id="mc-kdebugcolorbrightyellow-l16"></a>
<a id="mc-kdebugcolordarkyellow-l17"></a>
<a id="mc-kdebugcolororange-l18"></a>
<a id="mc-kdebugcolorbrightred-l19"></a>
<a id="mc-kdebugcolordarkred-l20"></a>
<a id="mc-kdebugcolorshadowcascade0-l24"></a>
<a id="mc-kdebugcolorshadowcascade1-l25"></a>
<a id="mc-kdebugcolorshadowcascade2-l26"></a>
<a id="mc-kdebugcolorshadowcascade3-l27"></a>
<a id="mc-transparency-overdraw-cost-l34"></a>
<a id="mc-transparency-overdraw-a-l35"></a>
<a id="fn-getindexcolor-l39"></a>
<a id="mc-pack-bits25-l79"></a>
<a id="mc-sym-l80"></a>
<a id="mc-x-l81"></a>
<a id="fn-pack-bits25-l83"></a>
<a id="fn-pack-bits25-l84"></a>
<a id="fn-pack-bits25-l85"></a>
<a id="fn-pack-bits25-l86"></a>
<a id="fn-pack-bits25-l87"></a>
<a id="fn-pack-bits25-l88"></a>
<a id="fn-pack-bits25-l89"></a>
<a id="fn-pack-bits25-l90"></a>
<a id="fn-sampledebugfont-l97"></a>
<a id="fn-sampledebugfontnumber2digits-l115"></a>
<a id="fn-sampledebugfontnumber3digits-l138"></a>
<a id="fn-if-l145"></a>
<a id="fn-sampledebugfontnumberalldigits-l165"></a>
<a id="mc-debug-font-text-width-l186"></a>
<a id="mc-debug-font-text-height-l187"></a>
<a id="mc-debug-font-text-count-x-l188"></a>
<a id="mc-debug-font-text-count-y-l189"></a>
<a id="mc-debug-font-text-ascii-start-l190"></a>
<a id="mc-debug-font-text-scale-width-l192"></a>
<a id="fn-drawcharacter-l208"></a>
<a id="fn-drawcharacter-l231"></a>
<a id="fn-drawcharacter-l237"></a>
<a id="fn-overlayheatmap-l244"></a>
<a id="fn-overlayheatmapnonumber-l265"></a>
<a id="fn-getcolorcodefunction-l277"></a>
<a id="fn-if-l289"></a>
<a id="fn-if-l294"></a>
<a id="fn-if-l299"></a>
<a id="fn-getoverdrawcolor-l320"></a>
<a id="fn-overdrawlegendbucketinterval-l344"></a>
<a id="fn-drawoverdrawlegend-l370"></a>
<a id="fn-getbarycentriccoord-l424"></a>
<a id="fn-ispointintriangle-l443"></a>
<a id="fn-drawsegment-l458"></a>
</div>
