---
title: "Shader Viewer - <URP>/ShaderLibrary/UnityInput.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/UnityInput.hlsl`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 317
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
| Macro | `UNIVERSAL_SHADER_VARIABLES_INCLUDED` | 4 | [go](#mc-universal-shader-variables-included-l4) |
| Macro | `UNITY_STEREO_INSTANCING_ENABLED` | 9 | [go](#mc-unity-stereo-instancing-enabled-l9) |
| Macro | `UNITY_STEREO_MULTIVIEW_ENABLED` | 13 | [go](#mc-unity-stereo-multiview-enabled-l13) |
| Macro | `USING_STEREO_MATRICES` | 17 | [go](#mc-using-stereo-matrices-l17) |
| Macro | `glstate_matrix_projection` | 22 | [go](#mc-glstate-matrix-projection-l22) |
| Macro | `unity_MatrixV` | 23 | [go](#mc-unity-matrixv-l23) |
| Macro | `unity_MatrixInvV` | 24 | [go](#mc-unity-matrixinvv-l24) |
| Macro | `unity_MatrixInvP` | 25 | [go](#mc-unity-matrixinvp-l25) |
| Macro | `unity_MatrixVP` | 26 | [go](#mc-unity-matrixvp-l26) |
| Macro | `unity_MatrixInvVP` | 27 | [go](#mc-unity-matrixinvvp-l27) |
| Macro | `unity_CameraProjection` | 30 | [go](#mc-unity-cameraprojection-l30) |
| Macro | `unity_CameraInvProjection` | 31 | [go](#mc-unity-camerainvprojection-l31) |
| Macro | `unity_WorldToCamera` | 32 | [go](#mc-unity-worldtocamera-l32) |
| Macro | `unity_CameraToWorld` | 33 | [go](#mc-unity-cameratoworld-l33) |
| Macro | `_WorldSpaceCameraPos` | 34 | [go](#mc-worldspacecamerapos-l34) |
| Macro | `UNITY_LIGHTMODEL_AMBIENT` | 37 | [go](#mc-unity-lightmodel-ambient-l37) |
| Macro | `UNITY_DECLARE_MULTIVIEW` | 204 | [go](#mc-unity-declare-multiview-l204) |
| Macro | `UNITY_VIEWID` | 205 | [go](#mc-unity-viewid-l205) |
| Macro | `unity_StereoEyeIndex` | 210 | [go](#mc-unity-stereoeyeindex-l210) |
| Macro | `_PrevViewProjMatrix` | 284 | [go](#mc-prevviewprojmatrix-l284) |
| Macro | `_NonJitteredViewProjMatrix` | 285 | [go](#mc-nonjitteredviewprojmatrix-l285) |
| Macro | `_ViewProjMatrix` | 286 | [go](#mc-viewprojmatrix-l286) |
| Function | `OptimizeProjectionMatrix` | 301 | [go](#fn-optimizeprojectionmatrix-l301) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/UnityInput.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/UnityInput.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-shader-variables-included-l4"></a>
<a id="mc-unity-stereo-instancing-enabled-l9"></a>
<a id="mc-unity-stereo-multiview-enabled-l13"></a>
<a id="mc-using-stereo-matrices-l17"></a>
<a id="mc-glstate-matrix-projection-l22"></a>
<a id="mc-unity-matrixv-l23"></a>
<a id="mc-unity-matrixinvv-l24"></a>
<a id="mc-unity-matrixinvp-l25"></a>
<a id="mc-unity-matrixvp-l26"></a>
<a id="mc-unity-matrixinvvp-l27"></a>
<a id="mc-unity-cameraprojection-l30"></a>
<a id="mc-unity-camerainvprojection-l31"></a>
<a id="mc-unity-worldtocamera-l32"></a>
<a id="mc-unity-cameratoworld-l33"></a>
<a id="mc-worldspacecamerapos-l34"></a>
<a id="mc-unity-lightmodel-ambient-l37"></a>
<a id="mc-unity-declare-multiview-l204"></a>
<a id="mc-unity-viewid-l205"></a>
<a id="mc-unity-stereoeyeindex-l210"></a>
<a id="mc-prevviewprojmatrix-l284"></a>
<a id="mc-nonjitteredviewprojmatrix-l285"></a>
<a id="mc-viewprojmatrix-l286"></a>
<a id="fn-optimizeprojectionmatrix-l301"></a>
</div>
