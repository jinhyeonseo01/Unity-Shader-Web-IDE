---
title: "Shader Viewer - <URP>/Shaders/PostProcessing/LutBuilderHdr.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/PostProcessing/LutBuilderHdr.shader`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 262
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
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l7) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/Common.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l8) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/ACES.hlsl` | 9 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-aces-hlsl-l9) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl` | 10 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l10) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/HDROutput.hlsl` | 12 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-hdroutput-hlsl-l12) |
| Macro | `MinNits` | 44 | [go](#mc-minnits-l44) |
| Macro | `MaxNits` | 45 | [go](#mc-maxnits-l45) |
| Macro | `PaperWhite` | 46 | [go](#mc-paperwhite-l46) |
| Macro | `RangeReductionMode` | 47 | [go](#mc-rangereductionmode-l47) |
| Macro | `HueShift` | 48 | [go](#mc-hueshift-l48) |
| Function | `EvaluateCurve` | 50 | [go](#fn-evaluatecurve-l50) |
| Function | `RotateToColorGradeOutputSpace` | 56 | [go](#fn-rotatetocolorgradeoutputspace-l56) |
| Function | `ColorGrade` | 71 | [go](#fn-colorgrade-l71) |
| Function | `Tonemap` | 189 | [go](#fn-tonemap-l189) |
| Function | `ProcessColorForHDR` | 206 | [go](#fn-processcolorforhdr-l206) |
| Function | `FragLutBuilderHdr` | 223 | [go](#fn-fraglutbuilderhdr-l223) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/PostProcessing/LutBuilderHdr.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/PostProcessing/LutBuilderHdr.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l7"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l8"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-aces-hlsl-l9"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l10"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-hdroutput-hlsl-l12"></a>
<a id="mc-minnits-l44"></a>
<a id="mc-maxnits-l45"></a>
<a id="mc-paperwhite-l46"></a>
<a id="mc-rangereductionmode-l47"></a>
<a id="mc-hueshift-l48"></a>
<a id="fn-evaluatecurve-l50"></a>
<a id="fn-rotatetocolorgradeoutputspace-l56"></a>
<a id="fn-colorgrade-l71"></a>
<a id="fn-tonemap-l189"></a>
<a id="fn-processcolorforhdr-l206"></a>
<a id="fn-fraglutbuilderhdr-l223"></a>
</div>
