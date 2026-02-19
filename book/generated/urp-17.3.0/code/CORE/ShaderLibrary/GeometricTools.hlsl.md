---
title: "Shader Viewer - <CORE>/ShaderLibrary/GeometricTools.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/GeometricTools.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 314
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
| Macro | `UNITY_GEOMETRICTOOLS_INCLUDED` | 2 | [go](#mc-unity-geometrictools-included-l2) |
| Function | `Rotate` | 9 | [go](#fn-rotate-l9) |
| Function | `RotationFromAxisAngle` | 16 | [go](#fn-rotationfromaxisangle-l16) |
| Function | `SolveQuadraticEquation` | 33 | [go](#fn-solvequadraticequation-l33) |
| Function | `IntersectRayAABB` | 48 | [go](#fn-intersectrayaabb-l48) |
| Function | `IntersectRayAABBSimple` | 78 | [go](#fn-intersectrayaabbsimple-l78) |
| Function | `IntersectRaySphere` | 92 | [go](#fn-intersectraysphere-l92) |
| Function | `IntersectRaySphereSimple` | 104 | [go](#fn-intersectrayspheresimple-l104) |
| Function | `IntersectRayPlane` | 113 | [go](#fn-intersectrayplane-l113) |
| Function | `IntersectRayPlane` | 120 | [go](#fn-intersectrayplane-l120) |
| Function | `RayPlaneSegmentIntersect` | 136 | [go](#fn-rayplanesegmentintersect-l136) |
| Function | `IntersectRayCone` | 152 | [go](#fn-intersectraycone-l152) |
| Function | `IntersectSphereAABB` | 198 | [go](#fn-intersectsphereaabb-l198) |
| Function | `DistancePointBox` | 212 | [go](#fn-distancepointbox-l212) |
| Function | `ProjectPointOnPlane` | 217 | [go](#fn-projectpointonplane-l217) |
| Function | `DistanceFromPlane` | 225 | [go](#fn-distancefromplane-l225) |
| Function | `CullTriangleFrustum` | 232 | [go](#fn-culltrianglefrustum-l232) |
| Function | `CullFullTriangleAndEdgesFrustum` | 253 | [go](#fn-cullfulltriangleandedgesfrustum-l253) |
| Function | `CullTriangleEdgesFrustum` | 283 | [go](#fn-culltriangleedgesfrustum-l283) |
| Function | `CullTriangleBackFaceView` | 288 | [go](#fn-culltrianglebackfaceview-l288) |
| Function | `CullTriangleBackFace` | 307 | [go](#fn-culltrianglebackface-l307) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/GeometricTools.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/GeometricTools.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-geometrictools-included-l2"></a>
<a id="fn-rotate-l9"></a>
<a id="fn-rotationfromaxisangle-l16"></a>
<a id="fn-solvequadraticequation-l33"></a>
<a id="fn-intersectrayaabb-l48"></a>
<a id="fn-intersectrayaabbsimple-l78"></a>
<a id="fn-intersectraysphere-l92"></a>
<a id="fn-intersectrayspheresimple-l104"></a>
<a id="fn-intersectrayplane-l113"></a>
<a id="fn-intersectrayplane-l120"></a>
<a id="fn-rayplanesegmentintersect-l136"></a>
<a id="fn-intersectraycone-l152"></a>
<a id="fn-intersectsphereaabb-l198"></a>
<a id="fn-distancepointbox-l212"></a>
<a id="fn-projectpointonplane-l217"></a>
<a id="fn-distancefromplane-l225"></a>
<a id="fn-culltrianglefrustum-l232"></a>
<a id="fn-cullfulltriangleandedgesfrustum-l253"></a>
<a id="fn-culltriangleedgesfrustum-l283"></a>
<a id="fn-culltrianglebackfaceview-l288"></a>
<a id="fn-culltrianglebackface-l307"></a>
</div>
