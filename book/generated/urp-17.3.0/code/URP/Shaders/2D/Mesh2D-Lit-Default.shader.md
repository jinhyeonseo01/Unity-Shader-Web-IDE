---
title: "Shader Viewer - <URP>/Shaders/2D/Mesh2D-Lit-Default.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/2D/Mesh2D-Lit-Default.shader`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 147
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
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/Core2D.hlsl` | 31 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-2d-include-core2d-hlsl-l31) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/ShapeLightShared.hlsl` | 36 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-2d-include-shapelightshared-hlsl-l36) |
| Struct | `Attributes` | 42 | [go](#st-attributes-l42) |
| Struct | `Varyings` | 47 | [go](#st-varyings-l47) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/Lit2DCommon.hlsl` | 54 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-2d-include-lit2dcommon-hlsl-l54) |
| Function | `LitVertex` | 56 | [go](#fn-litvertex-l56) |
| Function | `LitFragment` | 61 | [go](#fn-litfragment-l61) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/Core2D.hlsl` | 73 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-2d-include-core2d-hlsl-l73) |
| Struct | `Attributes` | 81 | [go](#st-attributes-l81) |
| Struct | `Varyings` | 86 | [go](#st-varyings-l86) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/Normals2DCommon.hlsl` | 93 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-2d-include-normals2dcommon-hlsl-l93) |
| Function | `NormalsRenderingVertex` | 95 | [go](#fn-normalsrenderingvertex-l95) |
| Function | `NormalsRenderingFragment` | 100 | [go](#fn-normalsrenderingfragment-l100) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/Core2D.hlsl` | 112 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-2d-include-core2d-hlsl-l112) |
| Struct | `Attributes` | 120 | [go](#st-attributes-l120) |
| Struct | `Varyings` | 125 | [go](#st-varyings-l125) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/2DCommon.hlsl` | 132 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-2d-include-2dcommon-hlsl-l132) |
| Function | `UnlitVertex` | 134 | [go](#fn-unlitvertex-l134) |
| Function | `UnlitFragment` | 139 | [go](#fn-unlitfragment-l139) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/2D/Mesh2D-Lit-Default.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/2D/Mesh2D-Lit-Default.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-universal-shaders-2d-include-core2d-hlsl-l31"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-2d-include-shapelightshared-hlsl-l36"></a>
<a id="st-attributes-l42"></a>
<a id="st-varyings-l47"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-2d-include-lit2dcommon-hlsl-l54"></a>
<a id="fn-litvertex-l56"></a>
<a id="fn-litfragment-l61"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-2d-include-core2d-hlsl-l73"></a>
<a id="st-attributes-l81"></a>
<a id="st-varyings-l86"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-2d-include-normals2dcommon-hlsl-l93"></a>
<a id="fn-normalsrenderingvertex-l95"></a>
<a id="fn-normalsrenderingfragment-l100"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-2d-include-core2d-hlsl-l112"></a>
<a id="st-attributes-l120"></a>
<a id="st-varyings-l125"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-2d-include-2dcommon-hlsl-l132"></a>
<a id="fn-unlitvertex-l134"></a>
<a id="fn-unlitfragment-l139"></a>
</div>
