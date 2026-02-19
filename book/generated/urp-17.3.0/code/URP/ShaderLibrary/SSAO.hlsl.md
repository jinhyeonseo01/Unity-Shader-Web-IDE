---
title: "Shader Viewer - <URP>/ShaderLibrary/SSAO.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/SSAO.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 656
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
| Macro | `UNIVERSAL_SSAO_INCLUDED` | 2 | [go](#mc-universal-ssao-included-l2) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ShaderVariablesFunctions.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-shadervariablesfunctions-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l7) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareNormalsTexture.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declarenormalstexture-hlsl-l8) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRendering.hlsl` | 9 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrendering-hlsl-l9) |
| Macro | `INTENSITY` | 30 | [go](#mc-intensity-l30) |
| Macro | `RADIUS` | 31 | [go](#mc-radius-l31) |
| Macro | `DOWNSAMPLE` | 32 | [go](#mc-downsample-l32) |
| Macro | `FALLOFF` | 33 | [go](#mc-falloff-l33) |
| Macro | `BlueNoiseScale` | 37 | [go](#mc-bluenoisescale-l37) |
| Macro | `BlueNoiseOffset` | 38 | [go](#mc-bluenoiseoffset-l38) |
| Macro | `SCREEN_PARAMS` | 99 | [go](#mc-screen-params-l99) |
| Macro | `SAMPLE_BASEMAP` | 100 | [go](#mc-sample-basemap-l100) |
| Macro | `SAMPLE_BASEMAP_R` | 101 | [go](#mc-sample-basemap-r-l101) |
| Macro | `SAMPLE_BLUE_NOISE` | 102 | [go](#mc-sample-blue-noise-l102) |
| Macro | `unity_eyeIndex` | 136 | [go](#mc-unity-eyeindex-l136) |
| Macro | `unity_eyeIndex` | 138 | [go](#mc-unity-eyeindex-l138) |
| Function | `PackAONormal` | 142 | [go](#fn-packaonormal-l142) |
| Function | `GetPackedNormal` | 149 | [go](#fn-getpackednormal-l149) |
| Function | `GetPackedAO` | 154 | [go](#fn-getpackedao-l154) |
| Function | `EncodeAO` | 159 | [go](#fn-encodeao-l159) |
| Function | `CompareNormal` | 168 | [go](#fn-comparenormal-l168) |
| Function | `GetScreenSpacePosition` | 173 | [go](#fn-getscreenspaceposition-l173) |
| Function | `GetRandomVal` | 179 | [go](#fn-getrandomval-l179) |
| Function | `PickSamplePoint` | 185 | [go](#fn-picksamplepoint-l185) |
| Macro | `ADJUSTED_DEPTH_UV` | 217 | [go](#mc-adjusted-depth-uv-l217) |
| Function | `SampleDepth` | 219 | [go](#fn-sampledepth-l219) |
| Function | `GetLinearEyeDepth` | 224 | [go](#fn-getlineareyedepth-l224) |
| Function | `SampleAndGetLinearEyeDepth` | 233 | [go](#fn-sampleandgetlineareyedepth-l233) |
| Function | `ReconstructViewPos` | 240 | [go](#fn-reconstructviewpos-l240) |
| Function | `if` | 243 | [go](#fn-if-l243) |
| Function | `ReconstructNormal` | 276 | [go](#fn-reconstructnormal-l276) |
| Function | `SampleNormal` | 335 | [go](#fn-samplenormal-l335) |
| Function | `SSAO` | 348 | [go](#fn-ssao-l348) |
| Function | `if` | 365 | [go](#fn-if-l365) |
| Function | `if` | 411 | [go](#fn-if-l411) |
| Function | `Blur` | 456 | [go](#fn-blur-l456) |
| Function | `BlurSmall` | 484 | [go](#fn-blursmall-l484) |
| Function | `HorizontalBlur` | 510 | [go](#fn-horizontalblur-l510) |
| Function | `VerticalBlur` | 519 | [go](#fn-verticalblur-l519) |
| Function | `FinalBlur` | 528 | [go](#fn-finalblur-l528) |
| Function | `GaussianBlur` | 543 | [go](#fn-gaussianblur-l543) |
| Function | `HorizontalGaussianBlur` | 572 | [go](#fn-horizontalgaussianblur-l572) |
| Function | `VerticalGaussianBlur` | 583 | [go](#fn-verticalgaussianblur-l583) |
| Function | `KawaseBlurFilter` | 604 | [go](#fn-kawaseblurfilter-l604) |
| Function | `KawaseBlur` | 641 | [go](#fn-kawaseblur-l641) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/SSAO.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/SSAO.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-ssao-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-shadervariablesfunctions-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l7"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declarenormalstexture-hlsl-l8"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrendering-hlsl-l9"></a>
<a id="mc-intensity-l30"></a>
<a id="mc-radius-l31"></a>
<a id="mc-downsample-l32"></a>
<a id="mc-falloff-l33"></a>
<a id="mc-bluenoisescale-l37"></a>
<a id="mc-bluenoiseoffset-l38"></a>
<a id="mc-screen-params-l99"></a>
<a id="mc-sample-basemap-l100"></a>
<a id="mc-sample-basemap-r-l101"></a>
<a id="mc-sample-blue-noise-l102"></a>
<a id="mc-unity-eyeindex-l136"></a>
<a id="mc-unity-eyeindex-l138"></a>
<a id="fn-packaonormal-l142"></a>
<a id="fn-getpackednormal-l149"></a>
<a id="fn-getpackedao-l154"></a>
<a id="fn-encodeao-l159"></a>
<a id="fn-comparenormal-l168"></a>
<a id="fn-getscreenspaceposition-l173"></a>
<a id="fn-getrandomval-l179"></a>
<a id="fn-picksamplepoint-l185"></a>
<a id="mc-adjusted-depth-uv-l217"></a>
<a id="fn-sampledepth-l219"></a>
<a id="fn-getlineareyedepth-l224"></a>
<a id="fn-sampleandgetlineareyedepth-l233"></a>
<a id="fn-reconstructviewpos-l240"></a>
<a id="fn-if-l243"></a>
<a id="fn-reconstructnormal-l276"></a>
<a id="fn-samplenormal-l335"></a>
<a id="fn-ssao-l348"></a>
<a id="fn-if-l365"></a>
<a id="fn-if-l411"></a>
<a id="fn-blur-l456"></a>
<a id="fn-blursmall-l484"></a>
<a id="fn-horizontalblur-l510"></a>
<a id="fn-verticalblur-l519"></a>
<a id="fn-finalblur-l528"></a>
<a id="fn-gaussianblur-l543"></a>
<a id="fn-horizontalgaussianblur-l572"></a>
<a id="fn-verticalgaussianblur-l583"></a>
<a id="fn-kawaseblurfilter-l604"></a>
<a id="fn-kawaseblur-l641"></a>
</div>
