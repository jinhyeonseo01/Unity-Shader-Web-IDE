---
title: "Shader Viewer - <CORE>/ShaderLibrary/Filtering.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/Filtering.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 173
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
| Macro | `UNITY_FILTERING_INCLUDED` | 2 | [go](#mc-unity-filtering-included-l2) |
| Function | `BSpline2Left` | 14 | [go](#fn-bspline2left-l14) |
| Function | `BSpline2Middle` | 19 | [go](#fn-bspline2middle-l19) |
| Function | `BSpline2Right` | 24 | [go](#fn-bspline2right-l24) |
| Function | `BSpline3Leftmost` | 39 | [go](#fn-bspline3leftmost-l39) |
| Function | `BSpline3MiddleLeft` | 44 | [go](#fn-bspline3middleleft-l44) |
| Function | `BSpline3MiddleRight` | 49 | [go](#fn-bspline3middleright-l49) |
| Function | `BSpline3Rightmost` | 54 | [go](#fn-bspline3rightmost-l54) |
| Function | `BicubicFilter` | 62 | [go](#fn-bicubicfilter-l62) |
| Function | `BiquadraticFilter` | 78 | [go](#fn-biquadraticfilter-l78) |
| Function | `SampleTexture2DBiquadratic` | 94 | [go](#fn-sampletexture2dbiquadratic-l94) |
| Function | `SampleTexture2DBicubic` | 111 | [go](#fn-sampletexture2dbicubic-l111) |
| Function | `SampleTexture2DArrayBicubic` | 126 | [go](#fn-sampletexture2darraybicubic-l126) |
| Function | `SampleTexture2DArrayBicubicLOD` | 141 | [go](#fn-sampletexture2darraybicubiclod-l141) |
| Function | `SampleTexture2DBicubic` | 158 | [go](#fn-sampletexture2dbicubic-l158) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/Filtering.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/Filtering.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-filtering-included-l2"></a>
<a id="fn-bspline2left-l14"></a>
<a id="fn-bspline2middle-l19"></a>
<a id="fn-bspline2right-l24"></a>
<a id="fn-bspline3leftmost-l39"></a>
<a id="fn-bspline3middleleft-l44"></a>
<a id="fn-bspline3middleright-l49"></a>
<a id="fn-bspline3rightmost-l54"></a>
<a id="fn-bicubicfilter-l62"></a>
<a id="fn-biquadraticfilter-l78"></a>
<a id="fn-sampletexture2dbiquadratic-l94"></a>
<a id="fn-sampletexture2dbicubic-l111"></a>
<a id="fn-sampletexture2darraybicubic-l126"></a>
<a id="fn-sampletexture2darraybicubiclod-l141"></a>
<a id="fn-sampletexture2dbicubic-l158"></a>
</div>
