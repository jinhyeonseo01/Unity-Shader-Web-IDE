---
title: "Shader Viewer - <URP>/ShaderLibrary/Shadows.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/Shadows.hlsl`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 630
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
| Macro | `UNIVERSAL_SHADOWS_INCLUDED` | 2 | [go](#mc-universal-shadows-included-l2) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Shadow/ShadowSamplingTent.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-shadow-shadowsamplingtent-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/GlobalSamplers.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-globalsamplers-hlsl-l6) |
| Include | `Core.hlsl` | 7 | [go](#in-core-hlsl-l7) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/CommonMaterial.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-commonmaterial-hlsl-l8) |
| Include | `Shadows.deprecated.hlsl` | 9 | [go](#in-shadows-deprecated-hlsl-l9) |
| Macro | `MAX_SHADOW_CASCADES` | 11 | [go](#mc-max-shadow-cascades-l11) |
| Macro | `MAIN_LIGHT_CALCULATE_SHADOWS` | 15 | [go](#mc-main-light-calculate-shadows-l15) |
| Macro | `REQUIRES_VERTEX_SHADOW_COORD_INTERPOLATOR` | 18 | [go](#mc-requires-vertex-shadow-coord-interpolator-l18) |
| Macro | `ADDITIONAL_LIGHT_CALCULATE_SHADOWS` | 23 | [go](#mc-additional-light-calculate-shadows-l23) |
| Macro | `SHADOWMASK_NAME` | 31 | [go](#mc-shadowmask-name-l31) |
| Macro | `SHADOWMASK_SAMPLER_NAME` | 32 | [go](#mc-shadowmask-sampler-name-l32) |
| Macro | `SHADOWMASK_SAMPLE_EXTRA_ARGS` | 33 | [go](#mc-shadowmask-sample-extra-args-l33) |
| Macro | `SHADOWMASK_NAME` | 38 | [go](#mc-shadowmask-name-l38) |
| Macro | `SHADOWMASK_SAMPLER_NAME` | 39 | [go](#mc-shadowmask-sampler-name-l39) |
| Macro | `SHADOWMASK_SAMPLE_EXTRA_ARGS` | 40 | [go](#mc-shadowmask-sample-extra-args-l40) |
| Macro | `SAMPLE_SHADOWMASK` | 45 | [go](#mc-sample-shadowmask-l45) |
| Macro | `SAMPLE_SHADOWMASK` | 47 | [go](#mc-sample-shadowmask-l47) |
| Macro | `SAMPLE_SHADOWMASK` | 50 | [go](#mc-sample-shadowmask-l50) |
| Macro | `SAMPLE_SHADOWMASK` | 52 | [go](#mc-sample-shadowmask-l52) |
| Macro | `REQUIRES_WORLD_SPACE_POS_INTERPOLATOR` | 55 | [go](#mc-requires-world-space-pos-interpolator-l55) |
| Macro | `CALCULATE_BAKED_SHADOWS` | 58 | [go](#mc-calculate-baked-shadows-l58) |
| Function | `IsSpotLight` | 120 | [go](#fn-isspotlight-l120) |
| Function | `IsDirectionalLight` | 125 | [go](#fn-isdirectionallight-l125) |
| Function | `IsPointLight` | 130 | [go](#fn-ispointlight-l130) |
| Macro | `BEYOND_SHADOW_FAR` | 135 | [go](#mc-beyond-shadow-far-l135) |
| Macro | `SOFT_SHADOW_QUALITY_OFF` | 138 | [go](#mc-soft-shadow-quality-off-l138) |
| Macro | `SOFT_SHADOW_QUALITY_LOW` | 139 | [go](#mc-soft-shadow-quality-low-l139) |
| Macro | `SOFT_SHADOW_QUALITY_MEDIUM` | 140 | [go](#mc-soft-shadow-quality-medium-l140) |
| Macro | `SOFT_SHADOW_QUALITY_HIGH` | 141 | [go](#mc-soft-shadow-quality-high-l141) |
| Struct | `ShadowSamplingData` | 143 | [go](#st-shadowsamplingdata-l143) |
| Function | `GetMainLightShadowSamplingData` | 151 | [go](#fn-getmainlightshadowsamplingdata-l151) |
| Function | `GetAdditionalLightShadowSamplingData` | 166 | [go](#fn-getadditionallightshadowsamplingdata-l166) |
| Function | `GetMainLightShadowParams` | 186 | [go](#fn-getmainlightshadowparams-l186) |
| Function | `GetAdditionalLightShadowParams` | 197 | [go](#fn-getadditionallightshadowparams-l197) |
| Function | `SampleScreenSpaceShadowmap` | 218 | [go](#fn-samplescreenspaceshadowmap-l218) |
| Function | `SampleShadowmapFilteredLowQuality` | 234 | [go](#fn-sampleshadowmapfilteredlowquality-l234) |
| Function | `SampleShadowmapFilteredMediumQuality` | 245 | [go](#fn-sampleshadowmapfilteredmediumquality-l245) |
| Function | `SampleShadowmapFilteredHighQuality` | 262 | [go](#fn-sampleshadowmapfilteredhighquality-l262) |
| Function | `SampleShadowmapFiltered` | 286 | [go](#fn-sampleshadowmapfiltered-l286) |
| Function | `if` | 294 | [go](#fn-if-l294) |
| Function | `SampleShadowmap` | 306 | [go](#fn-sampleshadowmap-l306) |
| Function | `ComputeCascadeIndex` | 342 | [go](#fn-computecascadeindex-l342) |
| Function | `TransformWorldToShadowCoord` | 356 | [go](#fn-transformworldtoshadowcoord-l356) |
| Function | `MainLightRealtimeShadow` | 372 | [go](#fn-mainlightrealtimeshadow-l372) |
| Function | `MainLightRealtimeShadow` | 385 | [go](#fn-mainlightrealtimeshadow-l385) |
| Function | `AdditionalLightRealtimeShadow` | 396 | [go](#fn-additionallightrealtimeshadow-l396) |
| Function | `AdditionalLightRealtimeShadow` | 425 | [go](#fn-additionallightrealtimeshadow-l425) |
| Function | `GetMainLightShadowFade` | 434 | [go](#fn-getmainlightshadowfade-l434) |
| Function | `GetAdditionalLightShadowFade` | 443 | [go](#fn-getadditionallightshadowfade-l443) |
| Function | `MixRealtimeAndBakedShadows` | 456 | [go](#fn-mixrealtimeandbakedshadows-l456) |
| Function | `BakedShadow` | 465 | [go](#fn-bakedshadow-l465) |
| Function | `MainLightShadow` | 477 | [go](#fn-mainlightshadow-l477) |
| Function | `AdditionalLightShadow` | 497 | [go](#fn-additionallightshadow-l497) |
| Function | `GetShadowCoord` | 524 | [go](#fn-getshadowcoord-l524) |
| Function | `ApplyShadowBias` | 533 | [go](#fn-applyshadowbias-l533) |
| Function | `ApplyShadowClamping` | 544 | [go](#fn-applyshadowclamping-l544) |
| Macro | `_MainLightShadowData` | 567 | [go](#mc-mainlightshadowdata-l567) |
| Function | `GetShadowFade` | 570 | [go](#fn-getshadowfade-l570) |
| Function | `ApplyShadowFade` | 580 | [go](#fn-applyshadowfade-l580) |
| Function | `GetMainLightShadowStrength` | 587 | [go](#fn-getmainlightshadowstrength-l587) |
| Function | `GetAdditionalLightShadowStrenth` | 593 | [go](#fn-getadditionallightshadowstrenth-l593) |
| Function | `SampleShadowmap` | 607 | [go](#fn-sampleshadowmap-l607) |
| Function | `AdditionalLightRealtimeShadow` | 614 | [go](#fn-additionallightrealtimeshadow-l614) |
| Function | `BakedShadow` | 620 | [go](#fn-bakedshadow-l620) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/Shadows.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/Shadows.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-shadows-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-shadow-shadowsamplingtent-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-globalsamplers-hlsl-l6"></a>
<a id="in-core-hlsl-l7"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-commonmaterial-hlsl-l8"></a>
<a id="in-shadows-deprecated-hlsl-l9"></a>
<a id="mc-max-shadow-cascades-l11"></a>
<a id="mc-main-light-calculate-shadows-l15"></a>
<a id="mc-requires-vertex-shadow-coord-interpolator-l18"></a>
<a id="mc-additional-light-calculate-shadows-l23"></a>
<a id="mc-shadowmask-name-l31"></a>
<a id="mc-shadowmask-sampler-name-l32"></a>
<a id="mc-shadowmask-sample-extra-args-l33"></a>
<a id="mc-shadowmask-name-l38"></a>
<a id="mc-shadowmask-sampler-name-l39"></a>
<a id="mc-shadowmask-sample-extra-args-l40"></a>
<a id="mc-sample-shadowmask-l45"></a>
<a id="mc-sample-shadowmask-l47"></a>
<a id="mc-sample-shadowmask-l50"></a>
<a id="mc-sample-shadowmask-l52"></a>
<a id="mc-requires-world-space-pos-interpolator-l55"></a>
<a id="mc-calculate-baked-shadows-l58"></a>
<a id="fn-isspotlight-l120"></a>
<a id="fn-isdirectionallight-l125"></a>
<a id="fn-ispointlight-l130"></a>
<a id="mc-beyond-shadow-far-l135"></a>
<a id="mc-soft-shadow-quality-off-l138"></a>
<a id="mc-soft-shadow-quality-low-l139"></a>
<a id="mc-soft-shadow-quality-medium-l140"></a>
<a id="mc-soft-shadow-quality-high-l141"></a>
<a id="st-shadowsamplingdata-l143"></a>
<a id="fn-getmainlightshadowsamplingdata-l151"></a>
<a id="fn-getadditionallightshadowsamplingdata-l166"></a>
<a id="fn-getmainlightshadowparams-l186"></a>
<a id="fn-getadditionallightshadowparams-l197"></a>
<a id="fn-samplescreenspaceshadowmap-l218"></a>
<a id="fn-sampleshadowmapfilteredlowquality-l234"></a>
<a id="fn-sampleshadowmapfilteredmediumquality-l245"></a>
<a id="fn-sampleshadowmapfilteredhighquality-l262"></a>
<a id="fn-sampleshadowmapfiltered-l286"></a>
<a id="fn-if-l294"></a>
<a id="fn-sampleshadowmap-l306"></a>
<a id="fn-computecascadeindex-l342"></a>
<a id="fn-transformworldtoshadowcoord-l356"></a>
<a id="fn-mainlightrealtimeshadow-l372"></a>
<a id="fn-mainlightrealtimeshadow-l385"></a>
<a id="fn-additionallightrealtimeshadow-l396"></a>
<a id="fn-additionallightrealtimeshadow-l425"></a>
<a id="fn-getmainlightshadowfade-l434"></a>
<a id="fn-getadditionallightshadowfade-l443"></a>
<a id="fn-mixrealtimeandbakedshadows-l456"></a>
<a id="fn-bakedshadow-l465"></a>
<a id="fn-mainlightshadow-l477"></a>
<a id="fn-additionallightshadow-l497"></a>
<a id="fn-getshadowcoord-l524"></a>
<a id="fn-applyshadowbias-l533"></a>
<a id="fn-applyshadowclamping-l544"></a>
<a id="mc-mainlightshadowdata-l567"></a>
<a id="fn-getshadowfade-l570"></a>
<a id="fn-applyshadowfade-l580"></a>
<a id="fn-getmainlightshadowstrength-l587"></a>
<a id="fn-getadditionallightshadowstrenth-l593"></a>
<a id="fn-sampleshadowmap-l607"></a>
<a id="fn-additionallightrealtimeshadow-l614"></a>
<a id="fn-bakedshadow-l620"></a>
</div>
