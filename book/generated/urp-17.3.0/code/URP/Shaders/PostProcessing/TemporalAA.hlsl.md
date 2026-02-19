---
title: "Shader Viewer - <URP>/Shaders/PostProcessing/TemporalAA.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/PostProcessing/TemporalAA.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 385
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
| Macro | `UNIVERSAL_TEMPORAL_AA` | 2 | [go](#mc-universal-temporal-aa-l2) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/Common.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l7) |
| Macro | `TAA_YCOCG` | 10 | [go](#mc-taa-ycocg-l10) |
| Macro | `TAA_GAMMA_SPACE_POST` | 15 | [go](#mc-taa-gamma-space-post-l15) |
| Macro | `TAA_GAMMA_SPACE_POST` | 17 | [go](#mc-taa-gamma-space-post-l17) |
| Macro | `TAA_PERCEPTUAL_SPACE` | 22 | [go](#mc-taa-perceptual-space-l22) |
| Function | `GetVelocityWithOffset` | 39 | [go](#fn-getvelocitywithoffset-l39) |
| Function | `AdjustBestDepthOffset` | 46 | [go](#fn-adjustbestdepthoffset-l46) |
| Function | `GetLuma` | 62 | [go](#fn-getluma-l62) |
| Function | `PerceptualWeight` | 72 | [go](#fn-perceptualweight-l72) |
| Function | `PerceptualInvWeight` | 81 | [go](#fn-perceptualinvweight-l81) |
| Function | `WorkingToPerceptual` | 90 | [go](#fn-workingtoperceptual-l90) |
| Function | `PerceptualToWorking` | 96 | [go](#fn-perceptualtoworking-l96) |
| Function | `PostFxSpaceToLinear` | 102 | [go](#fn-postfxspacetolinear-l102) |
| Function | `LinearToPostFxSpace` | 112 | [go](#fn-lineartopostfxspace-l112) |
| Function | `SceneToWorkingSpace` | 123 | [go](#fn-scenetoworkingspace-l123) |
| Function | `WorkingSpaceToScene` | 134 | [go](#fn-workingspacetoscene-l134) |
| Function | `SampleColorPoint` | 146 | [go](#fn-samplecolorpoint-l146) |
| Function | `SampleColorLinear` | 151 | [go](#fn-samplecolorlinear-l151) |
| Function | `AdjustColorBox` | 156 | [go](#fn-adjustcolorbox-l156) |
| Function | `ApplyHistoryColorLerp` | 165 | [go](#fn-applyhistorycolorlerp-l165) |
| Function | `SampleBicubic5TapHalf` | 179 | [go](#fn-samplebicubic5taphalf-l179) |
| Function | `ClipToAABBCenter` | 233 | [go](#fn-cliptoaabbcenter-l233) |
| Function | `FilterColor` | 251 | [go](#fn-filtercolor-l251) |
| Function | `DoTemporalAA` | 285 | [go](#fn-dotemporalaa-l285) |
| Function | `DoCopy` | 376 | [go](#fn-docopy-l376) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/PostProcessing/TemporalAA.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/PostProcessing/TemporalAA.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-temporal-aa-l2"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l7"></a>
<a id="mc-taa-ycocg-l10"></a>
<a id="mc-taa-gamma-space-post-l15"></a>
<a id="mc-taa-gamma-space-post-l17"></a>
<a id="mc-taa-perceptual-space-l22"></a>
<a id="fn-getvelocitywithoffset-l39"></a>
<a id="fn-adjustbestdepthoffset-l46"></a>
<a id="fn-getluma-l62"></a>
<a id="fn-perceptualweight-l72"></a>
<a id="fn-perceptualinvweight-l81"></a>
<a id="fn-workingtoperceptual-l90"></a>
<a id="fn-perceptualtoworking-l96"></a>
<a id="fn-postfxspacetolinear-l102"></a>
<a id="fn-lineartopostfxspace-l112"></a>
<a id="fn-scenetoworkingspace-l123"></a>
<a id="fn-workingspacetoscene-l134"></a>
<a id="fn-samplecolorpoint-l146"></a>
<a id="fn-samplecolorlinear-l151"></a>
<a id="fn-adjustcolorbox-l156"></a>
<a id="fn-applyhistorycolorlerp-l165"></a>
<a id="fn-samplebicubic5taphalf-l179"></a>
<a id="fn-cliptoaabbcenter-l233"></a>
<a id="fn-filtercolor-l251"></a>
<a id="fn-dotemporalaa-l285"></a>
<a id="fn-docopy-l376"></a>
</div>
