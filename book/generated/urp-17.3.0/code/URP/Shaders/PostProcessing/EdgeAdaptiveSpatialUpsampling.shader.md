---
title: "Shader Viewer - <URP>/Shaders/PostProcessing/EdgeAdaptiveSpatialUpsampling.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/PostProcessing/EdgeAdaptiveSpatialUpsampling.shader`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 68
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
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Filtering.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-filtering-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/Common.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l7) |
| Macro | `FSR_INPUT_TEXTURE` | 11 | [go](#mc-fsr-input-texture-l11) |
| Macro | `FSR_INPUT_SAMPLER` | 12 | [go](#mc-fsr-input-sampler-l12) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/PostProcessing/Shaders/FSRCommon.hlsl` | 14 | [go](#in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-fsrcommon-hlsl-l14) |
| Function | `FragEASU` | 16 | [go](#fn-frageasu-l16) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/PostProcessing/EdgeAdaptiveSpatialUpsampling.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/PostProcessing/EdgeAdaptiveSpatialUpsampling.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-filtering-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l7"></a>
<a id="mc-fsr-input-texture-l11"></a>
<a id="mc-fsr-input-sampler-l12"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-fsrcommon-hlsl-l14"></a>
<a id="fn-frageasu-l16"></a>
</div>
