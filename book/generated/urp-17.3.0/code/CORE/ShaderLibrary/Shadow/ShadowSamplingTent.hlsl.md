---
title: "Shader Viewer - <CORE>/ShaderLibrary/Shadow/ShadowSamplingTent.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/Shadow/ShadowSamplingTent.hlsl`

- 생성일: 2026-02-21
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
| Macro | `SHADOW_SAMPLING_TENT_INCLUDED` | 2 | [go](#mc-shadow-sampling-tent-included-l2) |
| Function | `SampleShadow_GetTriangleTexelArea` | 15 | [go](#fn-sampleshadow-gettriangletexelarea-l15) |
| Function | `SampleShadow_GetTexelAreas_Tent_3x3` | 27 | [go](#fn-sampleshadow-gettexelareas-tent-3x3-l27) |
| Function | `SampleShadow_GetTexelWeights_Tent_3x3` | 53 | [go](#fn-sampleshadow-gettexelweights-tent-3x3-l53) |
| Function | `SampleShadow_GetTexelWeights_Tent_5x5` | 65 | [go](#fn-sampleshadow-gettexelweights-tent-5x5-l65) |
| Function | `SampleShadow_GetTexelWeights_Tent_7x7` | 88 | [go](#fn-sampleshadow-gettexelweights-tent-7x7-l88) |
| Function | `SampleShadow_ComputeSamples_Tent_3x3` | 109 | [go](#fn-sampleshadow-computesamples-tent-3x3-l109) |
| Macro | `SampleShadow_ComputeSamples_Tent_Filter_5x5` | 144 | [go](#mc-sampleshadow-computesamples-tent-filter-5x5-l144) |
| Function | `SampleShadow_ComputeSamples_Tent_5x5` | 189 | [go](#fn-sampleshadow-computesamples-tent-5x5-l189) |
| Macro | `SampleShadow_ComputeSamples_Tent_Filter_7x7` | 196 | [go](#mc-sampleshadow-computesamples-tent-filter-7x7-l196) |
| Function | `SampleShadow_ComputeSamples_Tent_7x7` | 257 | [go](#fn-sampleshadow-computesamples-tent-7x7-l257) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/Shadow/ShadowSamplingTent.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/Shadow/ShadowSamplingTent.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-shadow-sampling-tent-included-l2"></a>
<a id="fn-sampleshadow-gettriangletexelarea-l15"></a>
<a id="fn-sampleshadow-gettexelareas-tent-3x3-l27"></a>
<a id="fn-sampleshadow-gettexelweights-tent-3x3-l53"></a>
<a id="fn-sampleshadow-gettexelweights-tent-5x5-l65"></a>
<a id="fn-sampleshadow-gettexelweights-tent-7x7-l88"></a>
<a id="fn-sampleshadow-computesamples-tent-3x3-l109"></a>
<a id="mc-sampleshadow-computesamples-tent-filter-5x5-l144"></a>
<a id="fn-sampleshadow-computesamples-tent-5x5-l189"></a>
<a id="mc-sampleshadow-computesamples-tent-filter-7x7-l196"></a>
<a id="fn-sampleshadow-computesamples-tent-7x7-l257"></a>
</div>
