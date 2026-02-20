---
title: "Shader Viewer - <URP>/Shaders/PostProcessing/UberPost.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/PostProcessing/UberPost.shader`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 360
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
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 13 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l13) |
| Macro | `HDR_INPUT` | 21 | [go](#mc-hdr-input-l21) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 24 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l24) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Filtering.hlsl` | 25 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-filtering-hlsl-l25) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/ScreenCoordOverride.hlsl` | 26 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-screencoordoverride-hlsl-l26) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl` | 28 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l28) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/HDROutput.hlsl` | 29 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-hdroutput-hlsl-l29) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 32 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l32) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/Common.hlsl` | 33 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l33) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Debug/DebuggingFullscreen.hlsl` | 34 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debuggingfullscreen-hlsl-l34) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/DynamicScalingClamping.hlsl` | 35 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-dynamicscalingclamping-hlsl-l35) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRendering.hlsl` | 36 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrendering-hlsl-l36) |
| Macro | `BLOOM` | 40 | [go](#mc-bloom-l40) |
| Macro | `BLOOM_DIRT` | 42 | [go](#mc-bloom-dirt-l42) |
| Macro | `DistCenter` | 75 | [go](#mc-distcenter-l75) |
| Macro | `DistAxis` | 76 | [go](#mc-distaxis-l76) |
| Macro | `DistTheta` | 77 | [go](#mc-disttheta-l77) |
| Macro | `DistSigma` | 78 | [go](#mc-distsigma-l78) |
| Macro | `DistScale` | 79 | [go](#mc-distscale-l79) |
| Macro | `DistIntensity` | 80 | [go](#mc-distintensity-l80) |
| Macro | `ChromaAmount` | 82 | [go](#mc-chromaamount-l82) |
| Macro | `BloomIntensity` | 84 | [go](#mc-bloomintensity-l84) |
| Macro | `BloomTint` | 85 | [go](#mc-bloomtint-l85) |
| Macro | `LensDirtScale` | 86 | [go](#mc-lensdirtscale-l86) |
| Macro | `LensDirtOffset` | 87 | [go](#mc-lensdirtoffset-l87) |
| Macro | `LensDirtIntensity` | 88 | [go](#mc-lensdirtintensity-l88) |
| Macro | `VignetteColor` | 90 | [go](#mc-vignettecolor-l90) |
| Macro | `VignetteCenterEye0` | 92 | [go](#mc-vignettecentereye0-l92) |
| Macro | `VignetteCenterEye1` | 93 | [go](#mc-vignettecentereye1-l93) |
| Macro | `VignetteCenter` | 95 | [go](#mc-vignettecenter-l95) |
| Macro | `VignetteIntensity` | 97 | [go](#mc-vignetteintensity-l97) |
| Macro | `VignetteSmoothness` | 98 | [go](#mc-vignettesmoothness-l98) |
| Macro | `VignetteRoundness` | 99 | [go](#mc-vignetteroundness-l99) |
| Macro | `LutParams` | 101 | [go](#mc-lutparams-l101) |
| Macro | `PostExposure` | 102 | [go](#mc-postexposure-l102) |
| Macro | `UserLutParams` | 103 | [go](#mc-userlutparams-l103) |
| Macro | `UserLutContribution` | 104 | [go](#mc-userlutcontribution-l104) |
| Macro | `GrainIntensity` | 106 | [go](#mc-grainintensity-l106) |
| Macro | `GrainResponse` | 107 | [go](#mc-grainresponse-l107) |
| Macro | `GrainScale` | 108 | [go](#mc-grainscale-l108) |
| Macro | `GrainOffset` | 109 | [go](#mc-grainoffset-l109) |
| Macro | `DitheringScale` | 111 | [go](#mc-ditheringscale-l111) |
| Macro | `DitheringOffset` | 112 | [go](#mc-ditheringoffset-l112) |
| Macro | `AlphaScale` | 114 | [go](#mc-alphascale-l114) |
| Macro | `AlphaBias` | 115 | [go](#mc-alphabias-l115) |
| Macro | `MinNits` | 117 | [go](#mc-minnits-l117) |
| Macro | `MaxNits` | 118 | [go](#mc-maxnits-l118) |
| Macro | `PaperWhite` | 119 | [go](#mc-paperwhite-l119) |
| Macro | `OneOverPaperWhite` | 120 | [go](#mc-oneoverpaperwhite-l120) |
| Function | `DistortUV` | 122 | [go](#fn-distortuv-l122) |
| Function | `FragUberPost` | 149 | [go](#fn-fraguberpost-l149) |
| Function | `if` | 189 | [go](#fn-if-l189) |
| Function | `if` | 280 | [go](#fn-if-l280) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/XR/XRVisibilityMeshHelper.hlsl` | 351 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-xr-xrvisibilitymeshhelper-hlsl-l351) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/PostProcessing/UberPost.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/PostProcessing/UberPost.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l13"></a>
<a id="mc-hdr-input-l21"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l24"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-filtering-hlsl-l25"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-screencoordoverride-hlsl-l26"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l28"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-hdroutput-hlsl-l29"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l32"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l33"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debuggingfullscreen-hlsl-l34"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-dynamicscalingclamping-hlsl-l35"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrendering-hlsl-l36"></a>
<a id="mc-bloom-l40"></a>
<a id="mc-bloom-dirt-l42"></a>
<a id="mc-distcenter-l75"></a>
<a id="mc-distaxis-l76"></a>
<a id="mc-disttheta-l77"></a>
<a id="mc-distsigma-l78"></a>
<a id="mc-distscale-l79"></a>
<a id="mc-distintensity-l80"></a>
<a id="mc-chromaamount-l82"></a>
<a id="mc-bloomintensity-l84"></a>
<a id="mc-bloomtint-l85"></a>
<a id="mc-lensdirtscale-l86"></a>
<a id="mc-lensdirtoffset-l87"></a>
<a id="mc-lensdirtintensity-l88"></a>
<a id="mc-vignettecolor-l90"></a>
<a id="mc-vignettecentereye0-l92"></a>
<a id="mc-vignettecentereye1-l93"></a>
<a id="mc-vignettecenter-l95"></a>
<a id="mc-vignetteintensity-l97"></a>
<a id="mc-vignettesmoothness-l98"></a>
<a id="mc-vignetteroundness-l99"></a>
<a id="mc-lutparams-l101"></a>
<a id="mc-postexposure-l102"></a>
<a id="mc-userlutparams-l103"></a>
<a id="mc-userlutcontribution-l104"></a>
<a id="mc-grainintensity-l106"></a>
<a id="mc-grainresponse-l107"></a>
<a id="mc-grainscale-l108"></a>
<a id="mc-grainoffset-l109"></a>
<a id="mc-ditheringscale-l111"></a>
<a id="mc-ditheringoffset-l112"></a>
<a id="mc-alphascale-l114"></a>
<a id="mc-alphabias-l115"></a>
<a id="mc-minnits-l117"></a>
<a id="mc-maxnits-l118"></a>
<a id="mc-paperwhite-l119"></a>
<a id="mc-oneoverpaperwhite-l120"></a>
<a id="fn-distortuv-l122"></a>
<a id="fn-fraguberpost-l149"></a>
<a id="fn-if-l189"></a>
<a id="fn-if-l280"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-xr-xrvisibilitymeshhelper-hlsl-l351"></a>
</div>
