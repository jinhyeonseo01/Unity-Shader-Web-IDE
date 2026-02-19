---
title: "Shader Viewer - <URP>/Shaders/SimpleLitDepthNormalsPass.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/SimpleLitDepthNormalsPass.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 113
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
| Macro | `UNIVERSAL_SIMPLE_LIT_DEPTH_NORMALS_PASS_INCLUDED` | 2 | [go](#mc-universal-simple-lit-depth-normals-pass-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/LODCrossFade.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lodcrossfade-hlsl-l6) |
| Macro | `REQUIRES_UV_INTERPOLATOR` | 10 | [go](#mc-requires-uv-interpolator-l10) |
| Struct | `Attributes` | 13 | [go](#st-attributes-l13) |
| Struct | `Varyings` | 22 | [go](#st-varyings-l22) |
| Function | `DepthNormalsVertex` | 44 | [go](#fn-depthnormalsvertex-l44) |
| Function | `DepthNormalsFragment` | 71 | [go](#fn-depthnormalsfragment-l71) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/SimpleLitDepthNormalsPass.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/SimpleLitDepthNormalsPass.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-simple-lit-depth-normals-pass-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lodcrossfade-hlsl-l6"></a>
<a id="mc-requires-uv-interpolator-l10"></a>
<a id="st-attributes-l13"></a>
<a id="st-varyings-l22"></a>
<a id="fn-depthnormalsvertex-l44"></a>
<a id="fn-depthnormalsfragment-l71"></a>
</div>
