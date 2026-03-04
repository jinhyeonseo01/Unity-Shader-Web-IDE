---
title: "Shader Viewer - <CORE>/ShaderLibrary/DynamicScalingClamping.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/DynamicScalingClamping.hlsl`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 56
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
| Macro | `UNITY_DYNAMIC_SCALING_CLAMPING_INCLUDED` | 2 | [go](#mc-unity-dynamic-scaling-clamping-included-l2) |
| Function | `ClampUV` | 6 | [go](#fn-clampuv-l6) |
| Function | `ClampUV` | 12 | [go](#fn-clampuv-l12) |
| Function | `ClampAndScaleUV` | 17 | [go](#fn-clampandscaleuv-l17) |
| Function | `ClampAndScaleUV` | 23 | [go](#fn-clampandscaleuv-l23) |
| Function | `ClampUVForBilinear` | 29 | [go](#fn-clampuvforbilinear-l29) |
| Function | `ClampUVForBilinear` | 34 | [go](#fn-clampuvforbilinear-l34) |
| Function | `ClampAndScaleUVForBilinear` | 39 | [go](#fn-clampandscaleuvforbilinear-l39) |
| Function | `ClampAndScaleUVForBilinear` | 45 | [go](#fn-clampandscaleuvforbilinear-l45) |
| Function | `ClampAndScaleUVForPoint` | 50 | [go](#fn-clampandscaleuvforpoint-l50) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/DynamicScalingClamping.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/DynamicScalingClamping.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-dynamic-scaling-clamping-included-l2"></a>
<a id="fn-clampuv-l6"></a>
<a id="fn-clampuv-l12"></a>
<a id="fn-clampandscaleuv-l17"></a>
<a id="fn-clampandscaleuv-l23"></a>
<a id="fn-clampuvforbilinear-l29"></a>
<a id="fn-clampuvforbilinear-l34"></a>
<a id="fn-clampandscaleuvforbilinear-l39"></a>
<a id="fn-clampandscaleuvforbilinear-l45"></a>
<a id="fn-clampandscaleuvforpoint-l50"></a>
</div>
