---
title: "Shader Viewer - <URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 625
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
| Macro | `UNITY_SHADER_VARIABLES_FUNCTIONS_INCLUDED` | 2 | [go](#mc-unity-shader-variables-functions-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ShaderVariablesFunctions.deprecated.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-shadervariablesfunctions-deprecated-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Debug/DebuggingCommon.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debuggingcommon-hlsl-l5) |
| Function | `GetVertexPositionInputs` | 8 | [go](#fn-getvertexpositioninputs-l8) |
| Function | `GetVertexNormalInputs` | 22 | [go](#fn-getvertexnormalinputs-l22) |
| Function | `GetVertexNormalInputs` | 31 | [go](#fn-getvertexnormalinputs-l31) |
| Function | `GetScaledScreenParams` | 43 | [go](#fn-getscaledscreenparams-l43) |
| Function | `IsPerspectiveProjection` | 49 | [go](#fn-isperspectiveprojection-l49) |
| Function | `GetCameraPositionWS` | 54 | [go](#fn-getcamerapositionws-l54) |
| Function | `GetCurrentViewPosition` | 70 | [go](#fn-getcurrentviewposition-l70) |
| Function | `GetViewForwardDir` | 89 | [go](#fn-getviewforwarddir-l89) |
| Function | `GetWorldSpaceViewDir` | 96 | [go](#fn-getworldspaceviewdir-l96) |
| Function | `GetObjectSpaceNormalizeViewDir` | 111 | [go](#fn-getobjectspacenormalizeviewdir-l111) |
| Function | `GetWorldSpaceNormalizeViewDir` | 126 | [go](#fn-getworldspacenormalizeviewdir-l126) |
| Function | `GetLeftHandedViewSpaceMatrices` | 144 | [go](#fn-getlefthandedviewspacematrices-l144) |
| Function | `IsSurfaceTypeOpaque` | 160 | [go](#fn-issurfacetypeopaque-l160) |
| Function | `IsSurfaceTypeTransparent` | 166 | [go](#fn-issurfacetypetransparent-l166) |
| Function | `IsAlphaToMaskAvailable` | 179 | [go](#fn-isalphatomaskavailable-l179) |
| Function | `SharpenAlphaStrict` | 186 | [go](#fn-sharpenalphastrict-l186) |
| Function | `AlphaClip` | 194 | [go](#fn-alphaclip-l194) |
| Function | `AlphaDiscard` | 229 | [go](#fn-alphadiscard-l229) |
| Function | `OutputAlpha` | 239 | [go](#fn-outputalpha-l239) |
| Function | `AlphaModulate` | 256 | [go](#fn-alphamodulate-l256) |
| Function | `AlphaPremultiply` | 269 | [go](#fn-alphapremultiply-l269) |
| Function | `NormalizeNormalPerVertex` | 284 | [go](#fn-normalizenormalpervertex-l284) |
| Function | `NormalizeNormalPerVertex` | 289 | [go](#fn-normalizenormalpervertex-l289) |
| Function | `NormalizeNormalPerPixel` | 294 | [go](#fn-normalizenormalperpixel-l294) |
| Function | `NormalizeNormalPerPixel` | 304 | [go](#fn-normalizenormalperpixel-l304) |
| Function | `ComputeFogFactorZ0ToFar` | 315 | [go](#fn-computefogfactorz0tofar-l315) |
| Function | `ComputeFogFactor` | 349 | [go](#fn-computefogfactor-l349) |
| Function | `ComputeFogIntensity` | 355 | [go](#fn-computefogintensity-l355) |
| Macro | `_FOG_FRAGMENT` | 386 | [go](#mc-fog-fragment-l386) |
| Function | `InitializeInputDataFog` | 387 | [go](#fn-initializeinputdatafog-l387) |
| Function | `ComputeFogIntensity` | 422 | [go](#fn-computefogintensity-l422) |
| Function | `MixFogColor` | 452 | [go](#fn-mixfogcolor-l452) |
| Function | `MixFogColor` | 483 | [go](#fn-mixfogcolor-l483) |
| Function | `MixFog` | 513 | [go](#fn-mixfog-l513) |
| Function | `MixFog` | 518 | [go](#fn-mixfog-l518) |
| Function | `LinearDepthToEyeDepth` | 524 | [go](#fn-lineardepthtoeyedepth-l524) |
| Function | `LinearDepthToEyeDepth` | 533 | [go](#fn-lineardepthtoeyedepth-l533) |
| Function | `TransformScreenUV` | 542 | [go](#fn-transformscreenuv-l542) |
| Function | `TransformScreenUV` | 549 | [go](#fn-transformscreenuv-l549) |
| Function | `TransformNormalizedScreenUV` | 556 | [go](#fn-transformnormalizedscreenuv-l556) |
| Function | `GetNormalizedScreenSpaceUV` | 563 | [go](#fn-getnormalizedscreenspaceuv-l563) |
| Function | `GetNormalizedScreenSpaceUV` | 570 | [go](#fn-getnormalizedscreenspaceuv-l570) |
| Function | `Select4` | 581 | [go](#fn-select4-l581) |
| Function | `URP_FirstBitLow` | 595 | [go](#fn-urp-firstbitlow-l595) |
| Macro | `FIRST_BIT_LOW` | 600 | [go](#mc-first-bit-low-l600) |
| Macro | `FIRST_BIT_LOW` | 602 | [go](#mc-first-bit-low-l602) |
| Macro | `UnityStereoTransformScreenSpaceTex` | 605 | [go](#mc-unitystereotransformscreenspacetex-l605) |
| Function | `GetMeshRenderingLayer` | 607 | [go](#fn-getmeshrenderinglayer-l607) |
| Function | `EncodeMeshRenderingLayer` | 612 | [go](#fn-encodemeshrenderinglayer-l612) |
| Function | `GetCurrentExposureMultiplier` | 619 | [go](#fn-getcurrentexposuremultiplier-l619) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/ShaderVariablesFunctions.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/ShaderVariablesFunctions.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-shader-variables-functions-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-shadervariablesfunctions-deprecated-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debuggingcommon-hlsl-l5"></a>
<a id="fn-getvertexpositioninputs-l8"></a>
<a id="fn-getvertexnormalinputs-l22"></a>
<a id="fn-getvertexnormalinputs-l31"></a>
<a id="fn-getscaledscreenparams-l43"></a>
<a id="fn-isperspectiveprojection-l49"></a>
<a id="fn-getcamerapositionws-l54"></a>
<a id="fn-getcurrentviewposition-l70"></a>
<a id="fn-getviewforwarddir-l89"></a>
<a id="fn-getworldspaceviewdir-l96"></a>
<a id="fn-getobjectspacenormalizeviewdir-l111"></a>
<a id="fn-getworldspacenormalizeviewdir-l126"></a>
<a id="fn-getlefthandedviewspacematrices-l144"></a>
<a id="fn-issurfacetypeopaque-l160"></a>
<a id="fn-issurfacetypetransparent-l166"></a>
<a id="fn-isalphatomaskavailable-l179"></a>
<a id="fn-sharpenalphastrict-l186"></a>
<a id="fn-alphaclip-l194"></a>
<a id="fn-alphadiscard-l229"></a>
<a id="fn-outputalpha-l239"></a>
<a id="fn-alphamodulate-l256"></a>
<a id="fn-alphapremultiply-l269"></a>
<a id="fn-normalizenormalpervertex-l284"></a>
<a id="fn-normalizenormalpervertex-l289"></a>
<a id="fn-normalizenormalperpixel-l294"></a>
<a id="fn-normalizenormalperpixel-l304"></a>
<a id="fn-computefogfactorz0tofar-l315"></a>
<a id="fn-computefogfactor-l349"></a>
<a id="fn-computefogintensity-l355"></a>
<a id="mc-fog-fragment-l386"></a>
<a id="fn-initializeinputdatafog-l387"></a>
<a id="fn-computefogintensity-l422"></a>
<a id="fn-mixfogcolor-l452"></a>
<a id="fn-mixfogcolor-l483"></a>
<a id="fn-mixfog-l513"></a>
<a id="fn-mixfog-l518"></a>
<a id="fn-lineardepthtoeyedepth-l524"></a>
<a id="fn-lineardepthtoeyedepth-l533"></a>
<a id="fn-transformscreenuv-l542"></a>
<a id="fn-transformscreenuv-l549"></a>
<a id="fn-transformnormalizedscreenuv-l556"></a>
<a id="fn-getnormalizedscreenspaceuv-l563"></a>
<a id="fn-getnormalizedscreenspaceuv-l570"></a>
<a id="fn-select4-l581"></a>
<a id="fn-urp-firstbitlow-l595"></a>
<a id="mc-first-bit-low-l600"></a>
<a id="mc-first-bit-low-l602"></a>
<a id="mc-unitystereotransformscreenspacetex-l605"></a>
<a id="fn-getmeshrenderinglayer-l607"></a>
<a id="fn-encodemeshrenderinglayer-l612"></a>
<a id="fn-getcurrentexposuremultiplier-l619"></a>
</div>
