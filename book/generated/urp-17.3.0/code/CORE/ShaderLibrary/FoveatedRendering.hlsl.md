---
title: "Shader Viewer - <CORE>/ShaderLibrary/FoveatedRendering.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/FoveatedRendering.hlsl`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 219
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
| Macro | `UNITY_FOVEATED_RENDERING_INCLUDED` | 2 | [go](#mc-unity-foveated-rendering-included-l2) |
| Include | `Packages/com.unity.render-pipelines.ps5/ShaderLibrary/API/FoveatedRendering_PSSL.hlsl` | 11 | [go](#in-packages-com-unity-render-pipelines-ps5-shaderlibrary-api-foveatedrendering-pssl-hlsl-l11) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/API/FoveatedRendering_Metal.hlsl` | 15 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-api-foveatedrendering-metal-hlsl-l15) |
| Macro | `FOVEATED_FLIP_Y` | 19 | [go](#mc-foveated-flip-y-l19) |
| Function | `FoveatedRemapLinearToNonUniform` | 20 | [go](#fn-foveatedremaplineartononuniform-l20) |
| Function | `if` | 22 | [go](#fn-if-l22) |
| Function | `FoveatedRemapPrevFrameLinearToNonUniform` | 31 | [go](#fn-foveatedremapprevframelineartononuniform-l31) |
| Function | `if` | 33 | [go](#fn-if-l33) |
| Function | `FoveatedRemapDensity` | 42 | [go](#fn-foveatedremapdensity-l42) |
| Function | `if` | 44 | [go](#fn-if-l44) |
| Function | `FoveatedRemapPrevFrameDensity` | 53 | [go](#fn-foveatedremapprevframedensity-l53) |
| Function | `if` | 55 | [go](#fn-if-l55) |
| Function | `FoveatedRemapNonUniformToLinear` | 64 | [go](#fn-foveatedremapnonuniformtolinear-l64) |
| Function | `if` | 66 | [go](#fn-if-l66) |
| Function | `FoveatedRemapPrevFrameNonUniformToLinear` | 75 | [go](#fn-foveatedremapprevframenonuniformtolinear-l75) |
| Function | `if` | 77 | [go](#fn-if-l77) |
| Function | `FoveatedRemapLinearToNonUniformCS` | 87 | [go](#fn-foveatedremaplineartononuniformcs-l87) |
| Function | `FoveatedRemapNonUniformToLinearCS` | 92 | [go](#fn-foveatedremapnonuniformtolinearcs-l92) |
| Function | `FoveatedRemapLinearToNonUniform` | 102 | [go](#fn-foveatedremaplineartononuniform-l102) |
| Function | `FoveatedRemapPrevFrameLinearToNonUniform` | 103 | [go](#fn-foveatedremapprevframelineartononuniform-l103) |
| Function | `FoveatedRemapDensity` | 104 | [go](#fn-foveatedremapdensity-l104) |
| Function | `FoveatedRemapPrevFrameDensity` | 105 | [go](#fn-foveatedremapprevframedensity-l105) |
| Function | `FoveatedRemapNonUniformToLinear` | 106 | [go](#fn-foveatedremapnonuniformtolinear-l106) |
| Function | `FoveatedRemapPrevFrameNonUniformToLinear` | 107 | [go](#fn-foveatedremapprevframenonuniformtolinear-l107) |
| Function | `FoveatedRemapLinearToNonUniformCS` | 108 | [go](#fn-foveatedremaplineartononuniformcs-l108) |
| Function | `FoveatedRemapNonUniformToLinearCS` | 109 | [go](#fn-foveatedremapnonuniformtolinearcs-l109) |
| Function | `FoveatedGetPositionInput` | 114 | [go](#fn-foveatedgetpositioninput-l114) |
| Function | `FoveatedPrevFrameGetPositionInput` | 121 | [go](#fn-foveatedprevframegetpositioninput-l121) |
| Function | `FoveatedGetPositionInput` | 128 | [go](#fn-foveatedgetpositioninput-l128) |
| Function | `FoveatedPrevFrameGetPositionInput` | 133 | [go](#fn-foveatedprevframegetpositioninput-l133) |
| Function | `FoveatedGetPositionInput` | 138 | [go](#fn-foveatedgetpositioninput-l138) |
| Function | `FoveatedPrevFrameGetPositionInput` | 145 | [go](#fn-foveatedprevframegetpositioninput-l145) |
| Function | `FoveatedGetPositionInput` | 152 | [go](#fn-foveatedgetpositioninput-l152) |
| Function | `FoveatedPrevFrameGetPositionInput` | 162 | [go](#fn-foveatedprevframegetpositioninput-l162) |
| Function | `FoveatedGetPositionInput` | 172 | [go](#fn-foveatedgetpositioninput-l172) |
| Function | `FoveatedPrevFrameGetPositionInput` | 177 | [go](#fn-foveatedprevframegetpositioninput-l177) |
| Function | `FoveatedGetPositionInput` | 182 | [go](#fn-foveatedgetpositioninput-l182) |
| Function | `FoveatedPrevFrameGetPositionInput` | 194 | [go](#fn-foveatedprevframegetpositioninput-l194) |
| Function | `FoveatedGetPositionInput` | 206 | [go](#fn-foveatedgetpositioninput-l206) |
| Function | `FoveatedPrevFrameGetPositionInput` | 212 | [go](#fn-foveatedprevframegetpositioninput-l212) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/FoveatedRendering.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/FoveatedRendering.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-foveated-rendering-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-ps5-shaderlibrary-api-foveatedrendering-pssl-hlsl-l11"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-api-foveatedrendering-metal-hlsl-l15"></a>
<a id="mc-foveated-flip-y-l19"></a>
<a id="fn-foveatedremaplineartononuniform-l20"></a>
<a id="fn-if-l22"></a>
<a id="fn-foveatedremapprevframelineartononuniform-l31"></a>
<a id="fn-if-l33"></a>
<a id="fn-foveatedremapdensity-l42"></a>
<a id="fn-if-l44"></a>
<a id="fn-foveatedremapprevframedensity-l53"></a>
<a id="fn-if-l55"></a>
<a id="fn-foveatedremapnonuniformtolinear-l64"></a>
<a id="fn-if-l66"></a>
<a id="fn-foveatedremapprevframenonuniformtolinear-l75"></a>
<a id="fn-if-l77"></a>
<a id="fn-foveatedremaplineartononuniformcs-l87"></a>
<a id="fn-foveatedremapnonuniformtolinearcs-l92"></a>
<a id="fn-foveatedremaplineartononuniform-l102"></a>
<a id="fn-foveatedremapprevframelineartononuniform-l103"></a>
<a id="fn-foveatedremapdensity-l104"></a>
<a id="fn-foveatedremapprevframedensity-l105"></a>
<a id="fn-foveatedremapnonuniformtolinear-l106"></a>
<a id="fn-foveatedremapprevframenonuniformtolinear-l107"></a>
<a id="fn-foveatedremaplineartononuniformcs-l108"></a>
<a id="fn-foveatedremapnonuniformtolinearcs-l109"></a>
<a id="fn-foveatedgetpositioninput-l114"></a>
<a id="fn-foveatedprevframegetpositioninput-l121"></a>
<a id="fn-foveatedgetpositioninput-l128"></a>
<a id="fn-foveatedprevframegetpositioninput-l133"></a>
<a id="fn-foveatedgetpositioninput-l138"></a>
<a id="fn-foveatedprevframegetpositioninput-l145"></a>
<a id="fn-foveatedgetpositioninput-l152"></a>
<a id="fn-foveatedprevframegetpositioninput-l162"></a>
<a id="fn-foveatedgetpositioninput-l172"></a>
<a id="fn-foveatedprevframegetpositioninput-l177"></a>
<a id="fn-foveatedgetpositioninput-l182"></a>
<a id="fn-foveatedprevframegetpositioninput-l194"></a>
<a id="fn-foveatedgetpositioninput-l206"></a>
<a id="fn-foveatedprevframegetpositioninput-l212"></a>
</div>
