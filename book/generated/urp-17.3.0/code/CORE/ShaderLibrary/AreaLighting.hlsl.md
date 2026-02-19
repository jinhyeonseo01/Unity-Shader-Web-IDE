---
title: "Shader Viewer - <CORE>/ShaderLibrary/AreaLighting.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/AreaLighting.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 437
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
| Macro | `UNITY_AREA_LIGHTING_INCLUDED` | 2 | [go](#mc-unity-area-lighting-included-l2) |
| Macro | `APPROXIMATE_POLY_LIGHT_AS_SPHERE_LIGHT` | 4 | [go](#mc-approximate-poly-light-as-sphere-light-l4) |
| Macro | `APPROXIMATE_SPHERE_LIGHT_NUMERICALLY` | 5 | [go](#mc-approximate-sphere-light-numerically-l5) |
| Function | `DiffuseSphereLightIrradiance` | 11 | [go](#fn-diffusespherelightirradiance-l11) |
| Function | `ComputeEdgeFactor` | 96 | [go](#fn-computeedgefactor-l96) |
| Function | `PolygonFormFactor` | 130 | [go](#fn-polygonformfactor-l130) |
| Function | `PolygonIrradianceFromVectorFormFactor` | 180 | [go](#fn-polygonirradiancefromvectorformfactor-l180) |
| Function | `PolygonIrradiance` | 196 | [go](#fn-polygonirradiance-l196) |
| Function | `I_diffuse_line` | 326 | [go](#fn-i-diffuse-line-l326) |
| Function | `ComputeLineWidthFactor` | 378 | [go](#fn-computelinewidthfactor-l378) |
| Function | `I_ltc_line` | 399 | [go](#fn-i-ltc-line-l399) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/AreaLighting.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/AreaLighting.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-area-lighting-included-l2"></a>
<a id="mc-approximate-poly-light-as-sphere-light-l4"></a>
<a id="mc-approximate-sphere-light-numerically-l5"></a>
<a id="fn-diffusespherelightirradiance-l11"></a>
<a id="fn-computeedgefactor-l96"></a>
<a id="fn-polygonformfactor-l130"></a>
<a id="fn-polygonirradiancefromvectorformfactor-l180"></a>
<a id="fn-polygonirradiance-l196"></a>
<a id="fn-i-diffuse-line-l326"></a>
<a id="fn-computelinewidthfactor-l378"></a>
<a id="fn-i-ltc-line-l399"></a>
</div>
