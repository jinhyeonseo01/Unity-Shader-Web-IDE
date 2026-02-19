---
title: "Shader Viewer - <CORE>/ShaderLibrary/NormalSurfaceGradient.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/NormalSurfaceGradient.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 103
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
| Macro | `NORMAL_SURFACE_GRADIENT_HLSL` | 2 | [go](#mc-normal-surface-gradient-hlsl-l2) |
| Function | `SurfaceGradientGenBasisTB` | 6 | [go](#fn-surfacegradientgenbasistb-l6) |
| Function | `SurfaceGradientFromTBN` | 22 | [go](#fn-surfacegradientfromtbn-l22) |
| Function | `SurfaceGradientFromPerturbedNormal` | 31 | [go](#fn-surfacegradientfromperturbednormal-l31) |
| Function | `SurfaceGradientFromVolumeGradient` | 41 | [go](#fn-surfacegradientfromvolumegradient-l41) |
| Function | `SurfaceGradientFromTriplanarProjection` | 49 | [go](#fn-surfacegradientfromtriplanarprojection-l49) |
| Function | `SurfaceGradientResolveNormal` | 61 | [go](#fn-surfacegradientresolvenormal-l61) |
| Function | `ConvertTangentSpaceNormalToHeightMapGradient` | 66 | [go](#fn-converttangentspacenormaltoheightmapgradient-l66) |
| Function | `SurfaceGradientFromTangentSpaceNormalAndFromTBN` | 72 | [go](#fn-surfacegradientfromtangentspacenormalandfromtbn-l72) |
| Function | `UnpackDerivativeNormalRGB` | 79 | [go](#fn-unpackderivativenormalrgb-l79) |
| Function | `UnpackDerivativeNormalAG` | 88 | [go](#fn-unpackderivativenormalag-l88) |
| Function | `UnpackDerivativeNormalRGorAG` | 97 | [go](#fn-unpackderivativenormalrgorag-l97) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/NormalSurfaceGradient.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/NormalSurfaceGradient.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-normal-surface-gradient-hlsl-l2"></a>
<a id="fn-surfacegradientgenbasistb-l6"></a>
<a id="fn-surfacegradientfromtbn-l22"></a>
<a id="fn-surfacegradientfromperturbednormal-l31"></a>
<a id="fn-surfacegradientfromvolumegradient-l41"></a>
<a id="fn-surfacegradientfromtriplanarprojection-l49"></a>
<a id="fn-surfacegradientresolvenormal-l61"></a>
<a id="fn-converttangentspacenormaltoheightmapgradient-l66"></a>
<a id="fn-surfacegradientfromtangentspacenormalandfromtbn-l72"></a>
<a id="fn-unpackderivativenormalrgb-l79"></a>
<a id="fn-unpackderivativenormalag-l88"></a>
<a id="fn-unpackderivativenormalrgorag-l97"></a>
</div>
