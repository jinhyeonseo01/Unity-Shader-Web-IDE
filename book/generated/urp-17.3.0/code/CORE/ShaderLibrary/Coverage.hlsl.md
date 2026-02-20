---
title: "Shader Viewer - <CORE>/ShaderLibrary/Coverage.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/Coverage.hlsl`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 425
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
| Macro | `__COVERAGE__` | 26 | [go](#mc-coverage-l26) |
| Function | `BuildQuadMask` | 138 | [go](#fn-buildquadmask-l138) |
| Function | `FlipNibble` | 157 | [go](#fn-flipnibble-l157) |
| Function | `FlipQuadInX` | 168 | [go](#fn-flipquadinx-l168) |
| Function | `TransposeQuad` | 173 | [go](#fn-transposequad-l173) |
| Function | `GenLUT` | 189 | [go](#fn-genlut-l189) |
| Struct | `AnalyticalLine` | 212 | [go](#st-analyticalline-l212) |
| Function | `Build` | 218 | [go](#fn-build-l218) |
| Function | `BuildFlipped` | 230 | [go](#fn-buildflipped-l230) |
| Function | `Eval` | 259 | [go](#fn-eval-l259) |
| Function | `Eval4` | 265 | [go](#fn-eval4-l265) |
| Function | `PointAt` | 271 | [go](#fn-pointat-l271) |
| Struct | `LineArea` | 283 | [go](#st-linearea-l283) |
| Function | `GetBoundaryPoint` | 296 | [go](#fn-getboundarypoint-l296) |
| Function | `Create` | 315 | [go](#fn-create-l315) |
| Function | `CreateCoverageMask` | 349 | [go](#fn-createcoveragemask-l349) |
| Function | `TriangleCoverageMask` | 398 | [go](#fn-trianglecoveragemask-l398) |
| Function | `LineCoverageMask` | 408 | [go](#fn-linecoveragemask-l408) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/Coverage.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/Coverage.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-coverage-l26"></a>
<a id="fn-buildquadmask-l138"></a>
<a id="fn-flipnibble-l157"></a>
<a id="fn-flipquadinx-l168"></a>
<a id="fn-transposequad-l173"></a>
<a id="fn-genlut-l189"></a>
<a id="st-analyticalline-l212"></a>
<a id="fn-build-l218"></a>
<a id="fn-buildflipped-l230"></a>
<a id="fn-eval-l259"></a>
<a id="fn-eval4-l265"></a>
<a id="fn-pointat-l271"></a>
<a id="st-linearea-l283"></a>
<a id="fn-getboundarypoint-l296"></a>
<a id="fn-create-l315"></a>
<a id="fn-createcoveragemask-l349"></a>
<a id="fn-trianglecoveragemask-l398"></a>
<a id="fn-linecoveragemask-l408"></a>
</div>
