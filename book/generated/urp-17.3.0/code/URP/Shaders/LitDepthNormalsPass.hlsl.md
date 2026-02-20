---
title: "Shader Viewer - <URP>/Shaders/LitDepthNormalsPass.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/LitDepthNormalsPass.hlsl`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 151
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
| Macro | `UNIVERSAL_FORWARD_LIT_DEPTH_NORMALS_PASS_INCLUDED` | 2 | [go](#mc-universal-forward-lit-depth-normals-pass-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/LODCrossFade.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lodcrossfade-hlsl-l6) |
| Macro | `_DETAIL` | 10 | [go](#mc-detail-l10) |
| Macro | `REQUIRES_TANGENT_SPACE_VIEW_DIR_INTERPOLATOR` | 14 | [go](#mc-requires-tangent-space-view-dir-interpolator-l14) |
| Macro | `REQUIRES_WORLD_SPACE_TANGENT_INTERPOLATOR` | 18 | [go](#mc-requires-world-space-tangent-interpolator-l18) |
| Macro | `REQUIRES_UV_INTERPOLATOR` | 22 | [go](#mc-requires-uv-interpolator-l22) |
| Struct | `Attributes` | 25 | [go](#st-attributes-l25) |
| Struct | `Varyings` | 34 | [go](#st-varyings-l34) |
| Function | `DepthNormalsVertex` | 57 | [go](#fn-depthnormalsvertex-l57) |
| Function | `DepthNormalsFragment` | 91 | [go](#fn-depthnormalsfragment-l91) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/LitDepthNormalsPass.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/LitDepthNormalsPass.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-forward-lit-depth-normals-pass-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lodcrossfade-hlsl-l6"></a>
<a id="mc-detail-l10"></a>
<a id="mc-requires-tangent-space-view-dir-interpolator-l14"></a>
<a id="mc-requires-world-space-tangent-interpolator-l18"></a>
<a id="mc-requires-uv-interpolator-l22"></a>
<a id="st-attributes-l25"></a>
<a id="st-varyings-l34"></a>
<a id="fn-depthnormalsvertex-l57"></a>
<a id="fn-depthnormalsfragment-l91"></a>
</div>
