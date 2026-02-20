---
title: "Shader Viewer - <URP>/Shaders/2D/RenderAs2D-Flattening.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/2D/RenderAs2D-Flattening.shader`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 185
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
| Function | `_AlphaTex` | 9 | [go](#fn-alphatex-l9) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 37 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l37) |
| Struct | `Attributes` | 42 | [go](#st-attributes-l42) |
| Struct | `Varyings` | 48 | [go](#st-varyings-l48) |
| Function | `ColorVertex` | 55 | [go](#fn-colorvertex-l55) |
| Function | `ColorFragment` | 69 | [go](#fn-colorfragment-l69) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 82 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l82) |
| Struct | `Attributes` | 87 | [go](#st-attributes-l87) |
| Struct | `Varyings` | 97 | [go](#st-varyings-l97) |
| Function | `NormalsRenderingVertex` | 114 | [go](#fn-normalsrenderingvertex-l114) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/NormalsRenderingShared.hlsl` | 128 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-2d-include-normalsrenderingshared-hlsl-l128) |
| Function | `NormalsRenderingFragment` | 130 | [go](#fn-normalsrenderingfragment-l130) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 147 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l147) |
| Struct | `Attributes` | 152 | [go](#st-attributes-l152) |
| Struct | `Varyings` | 158 | [go](#st-varyings-l158) |
| Function | `UnlitVertex` | 165 | [go](#fn-unlitvertex-l165) |
| Function | `UnlitFragment` | 175 | [go](#fn-unlitfragment-l175) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/2D/RenderAs2D-Flattening.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/2D/RenderAs2D-Flattening.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="fn-alphatex-l9"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l37"></a>
<a id="st-attributes-l42"></a>
<a id="st-varyings-l48"></a>
<a id="fn-colorvertex-l55"></a>
<a id="fn-colorfragment-l69"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l82"></a>
<a id="st-attributes-l87"></a>
<a id="st-varyings-l97"></a>
<a id="fn-normalsrenderingvertex-l114"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-2d-include-normalsrenderingshared-hlsl-l128"></a>
<a id="fn-normalsrenderingfragment-l130"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l147"></a>
<a id="st-attributes-l152"></a>
<a id="st-varyings-l158"></a>
<a id="fn-unlitvertex-l165"></a>
<a id="fn-unlitfragment-l175"></a>
</div>
