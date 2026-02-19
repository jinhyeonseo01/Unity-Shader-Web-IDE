---
title: "Shader Viewer - <CORE>/ShaderLibrary/ImageBasedLighting.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 703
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
| Macro | `UNITY_IMAGE_BASED_LIGHTING_HLSL_INCLUDED` | 2 | [go](#mc-unity-image-based-lighting-hlsl-included-l2) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/CommonLighting.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-commonlighting-hlsl-l8) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/CommonMaterial.hlsl` | 9 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-commonmaterial-hlsl-l9) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/BSDF.hlsl` | 10 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-bsdf-hlsl-l10) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Random.hlsl` | 11 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-random-hlsl-l11) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Sampling/Sampling.hlsl` | 12 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-sampling-sampling-hlsl-l12) |
| Macro | `UNITY_SPECCUBE_LOD_STEPS` | 16 | [go](#mc-unity-speccube-lod-steps-l16) |
| Function | `PerceptualRoughnessToMipmapLevel` | 27 | [go](#fn-perceptualroughnesstomipmaplevel-l27) |
| Function | `PerceptualRoughnessToMipmapLevel` | 34 | [go](#fn-perceptualroughnesstomipmaplevel-l34) |
| Function | `PerceptualRoughnessToMipmapLevel` | 44 | [go](#fn-perceptualroughnesstomipmaplevel-l44) |
| Function | `MipmapLevelToPerceptualRoughness` | 61 | [go](#fn-mipmapleveltoperceptualroughness-l61) |
| Function | `ComputeViewFacingNormal` | 73 | [go](#fn-computeviewfacingnormal-l73) |
| Function | `GetAnisotropicModifiedNormal` | 81 | [go](#fn-getanisotropicmodifiednormal-l81) |
| Function | `GetGGXAnisotropicModifiedNormalAndRoughness` | 92 | [go](#fn-getggxanisotropicmodifiednormalandroughness-l92) |
| Function | `GetSpecularDominantDir` | 105 | [go](#fn-getspeculardominantdir-l105) |
| Function | `SampleGGXDir` | 127 | [go](#fn-sampleggxdir-l127) |
| Function | `SampleAnisoGGXDir` | 167 | [go](#fn-sampleanisoggxdir-l167) |
| Function | `SampleAnisoGGXVisibleNormal` | 187 | [go](#fn-sampleanisoggxvisiblenormal-l187) |
| Function | `SampleGGXVisibleNormal` | 222 | [go](#fn-sampleggxvisiblenormal-l222) |
| Function | `ImportanceSampleLambert` | 234 | [go](#fn-importancesamplelambert-l234) |
| Function | `ImportanceSampleGGX` | 265 | [go](#fn-importancesampleggx-l265) |
| Function | `ImportanceSampleAnisoGGX` | 292 | [go](#fn-importancesampleanisoggx-l292) |
| Function | `IntegrateGGXAndDisneyDiffuseFGD` | 339 | [go](#fn-integrateggxanddisneydiffusefgd-l339) |
| Function | `GetIBLRuntimeFilterSampleCount` | 394 | [go](#fn-getiblruntimefiltersamplecount-l394) |
| Function | `IntegrateLD` | 419 | [go](#fn-integrateld-l419) |
| Function | `IntegrateLDCharlie` | 535 | [go](#fn-integrateldcharlie-l535) |
| Function | `BinarySearchRow` | 588 | [go](#fn-binarysearchrow-l588) |
| Function | `IntegrateLD_MIS` | 608 | [go](#fn-integrateld-mis-l608) |
| Function | `InfluenceFadeNormalWeight` | 693 | [go](#fn-influencefadenormalweight-l693) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/ImageBasedLighting.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/ImageBasedLighting.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-image-based-lighting-hlsl-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-commonlighting-hlsl-l8"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-commonmaterial-hlsl-l9"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-bsdf-hlsl-l10"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-random-hlsl-l11"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-sampling-sampling-hlsl-l12"></a>
<a id="mc-unity-speccube-lod-steps-l16"></a>
<a id="fn-perceptualroughnesstomipmaplevel-l27"></a>
<a id="fn-perceptualroughnesstomipmaplevel-l34"></a>
<a id="fn-perceptualroughnesstomipmaplevel-l44"></a>
<a id="fn-mipmapleveltoperceptualroughness-l61"></a>
<a id="fn-computeviewfacingnormal-l73"></a>
<a id="fn-getanisotropicmodifiednormal-l81"></a>
<a id="fn-getggxanisotropicmodifiednormalandroughness-l92"></a>
<a id="fn-getspeculardominantdir-l105"></a>
<a id="fn-sampleggxdir-l127"></a>
<a id="fn-sampleanisoggxdir-l167"></a>
<a id="fn-sampleanisoggxvisiblenormal-l187"></a>
<a id="fn-sampleggxvisiblenormal-l222"></a>
<a id="fn-importancesamplelambert-l234"></a>
<a id="fn-importancesampleggx-l265"></a>
<a id="fn-importancesampleanisoggx-l292"></a>
<a id="fn-integrateggxanddisneydiffusefgd-l339"></a>
<a id="fn-getiblruntimefiltersamplecount-l394"></a>
<a id="fn-integrateld-l419"></a>
<a id="fn-integrateldcharlie-l535"></a>
<a id="fn-binarysearchrow-l588"></a>
<a id="fn-integrateld-mis-l608"></a>
<a id="fn-influencefadenormalweight-l693"></a>
</div>
