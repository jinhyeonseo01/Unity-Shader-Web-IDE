---
title: "Shader Viewer - <URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasingBridge.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasingBridge.hlsl`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 139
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
| Macro | `UNIVERSAL_POSTPROCESSING_SMAA_BRIDGE` | 2 | [go](#mc-universal-postprocessing-smaa-bridge-l2) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/Common.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l6) |
| Macro | `SMAA_HLSL_4_1` | 8 | [go](#mc-smaa-hlsl-4-1-l8) |
| Macro | `SMAA_PRESET_LOW` | 11 | [go](#mc-smaa-preset-low-l11) |
| Macro | `SMAA_PRESET_MEDIUM` | 13 | [go](#mc-smaa-preset-medium-l13) |
| Macro | `SMAA_PRESET_HIGH` | 15 | [go](#mc-smaa-preset-high-l15) |
| Macro | `SMAA_RT_METRICS` | 24 | [go](#mc-smaa-rt-metrics-l24) |
| Macro | `SMAA_AREATEX_SELECT` | 25 | [go](#mc-smaa-areatex-select-l25) |
| Macro | `SMAA_SEARCHTEX_SELECT` | 26 | [go](#mc-smaa-searchtex-select-l26) |
| Macro | `LinearSampler` | 27 | [go](#mc-linearsampler-l27) |
| Macro | `PointSampler` | 28 | [go](#mc-pointsampler-l28) |
| Macro | `GAMMA_FOR_EDGE_DETECTION` | 31 | [go](#mc-gamma-for-edge-detection-l31) |
| Macro | `GAMMA_FOR_EDGE_DETECTION` | 33 | [go](#mc-gamma-for-edge-detection-l33) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl` | 36 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-subpixelmorphologicalantialiasing-hlsl-l36) |
| Struct | `VaryingsEdge` | 41 | [go](#st-varyingsedge-l41) |
| Function | `VertEdge` | 49 | [go](#fn-vertedge-l49) |
| Function | `FragEdge` | 65 | [go](#fn-fragedge-l65) |
| Struct | `VaryingsBlend` | 74 | [go](#st-varyingsblend-l74) |
| Function | `VertBlend` | 83 | [go](#fn-vertblend-l83) |
| Function | `FragBlend` | 99 | [go](#fn-fragblend-l99) |
| Struct | `VaryingsNeighbor` | 108 | [go](#st-varyingsneighbor-l108) |
| Function | `VertNeighbor` | 116 | [go](#fn-vertneighbor-l116) |
| Function | `FragNeighbor` | 132 | [go](#fn-fragneighbor-l132) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/PostProcessing/SubpixelMorphologicalAntialiasingBridge.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/PostProcessing/SubpixelMorphologicalAntialiasingBridge.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-postprocessing-smaa-bridge-l2"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l6"></a>
<a id="mc-smaa-hlsl-4-1-l8"></a>
<a id="mc-smaa-preset-low-l11"></a>
<a id="mc-smaa-preset-medium-l13"></a>
<a id="mc-smaa-preset-high-l15"></a>
<a id="mc-smaa-rt-metrics-l24"></a>
<a id="mc-smaa-areatex-select-l25"></a>
<a id="mc-smaa-searchtex-select-l26"></a>
<a id="mc-linearsampler-l27"></a>
<a id="mc-pointsampler-l28"></a>
<a id="mc-gamma-for-edge-detection-l31"></a>
<a id="mc-gamma-for-edge-detection-l33"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-subpixelmorphologicalantialiasing-hlsl-l36"></a>
<a id="st-varyingsedge-l41"></a>
<a id="fn-vertedge-l49"></a>
<a id="fn-fragedge-l65"></a>
<a id="st-varyingsblend-l74"></a>
<a id="fn-vertblend-l83"></a>
<a id="fn-fragblend-l99"></a>
<a id="st-varyingsneighbor-l108"></a>
<a id="fn-vertneighbor-l116"></a>
<a id="fn-fragneighbor-l132"></a>
</div>
