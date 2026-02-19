---
title: "Shader Viewer - <URP>/Shaders/PostProcessing/TemporalAA.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/PostProcessing/TemporalAA.shader`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 121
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
| Macro | `TAA_YCOCG` | 24 | [go](#mc-taa-ycocg-l24) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/TemporalAA.hlsl` | 25 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-temporalaa-hlsl-l25) |
| Function | `TaaFrag` | 27 | [go](#fn-taafrag-l27) |
| Macro | `TAA_YCOCG` | 41 | [go](#mc-taa-ycocg-l41) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/TemporalAA.hlsl` | 42 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-temporalaa-hlsl-l42) |
| Function | `TaaFrag` | 44 | [go](#fn-taafrag-l44) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/TemporalAA.hlsl` | 57 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-temporalaa-hlsl-l57) |
| Function | `TaaFrag` | 59 | [go](#fn-taafrag-l59) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/TemporalAA.hlsl` | 72 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-temporalaa-hlsl-l72) |
| Function | `TaaFrag` | 74 | [go](#fn-taafrag-l74) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/TemporalAA.hlsl` | 89 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-temporalaa-hlsl-l89) |
| Function | `TaaFrag` | 91 | [go](#fn-taafrag-l91) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/TemporalAA.hlsl` | 110 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-temporalaa-hlsl-l110) |
| Function | `TaaFrag` | 112 | [go](#fn-taafrag-l112) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/PostProcessing/TemporalAA.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/PostProcessing/TemporalAA.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-taa-ycocg-l24"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-temporalaa-hlsl-l25"></a>
<a id="fn-taafrag-l27"></a>
<a id="mc-taa-ycocg-l41"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-temporalaa-hlsl-l42"></a>
<a id="fn-taafrag-l44"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-temporalaa-hlsl-l57"></a>
<a id="fn-taafrag-l59"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-temporalaa-hlsl-l72"></a>
<a id="fn-taafrag-l74"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-temporalaa-hlsl-l89"></a>
<a id="fn-taafrag-l91"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-temporalaa-hlsl-l110"></a>
<a id="fn-taafrag-l112"></a>
</div>
