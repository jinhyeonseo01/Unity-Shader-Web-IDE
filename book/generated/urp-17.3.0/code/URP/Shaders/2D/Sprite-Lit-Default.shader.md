---
title: "Shader Viewer - <URP>/Shaders/2D/Sprite-Lit-Default.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/2D/Sprite-Lit-Default.shader`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 187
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
| Function | `_AlphaTex` | 13 | [go](#fn-alphatex-l13) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/Core2D.hlsl` | 30 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-2d-include-core2d-hlsl-l30) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/ShapeLightShared.hlsl` | 35 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-2d-include-shapelightshared-hlsl-l35) |
| Struct | `Attributes` | 42 | [go](#st-attributes-l42) |
| Struct | `Varyings` | 49 | [go](#st-varyings-l49) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/Lit2DCommon.hlsl` | 55 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-2d-include-lit2dcommon-hlsl-l55) |
| Function | `LitVertex` | 62 | [go](#fn-litvertex-l62) |
| Function | `LitFragment` | 74 | [go](#fn-litfragment-l74) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/Core2D.hlsl` | 86 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-2d-include-core2d-hlsl-l86) |
| Struct | `Attributes` | 95 | [go](#st-attributes-l95) |
| Struct | `Varyings` | 102 | [go](#st-varyings-l102) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/Normals2DCommon.hlsl` | 108 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-2d-include-normals2dcommon-hlsl-l108) |
| Function | `NormalsRenderingVertex` | 115 | [go](#fn-normalsrenderingvertex-l115) |
| Function | `NormalsRenderingFragment` | 127 | [go](#fn-normalsrenderingfragment-l127) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/Core2D.hlsl` | 139 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-2d-include-core2d-hlsl-l139) |
| Struct | `Attributes` | 144 | [go](#st-attributes-l144) |
| Struct | `Varyings` | 151 | [go](#st-varyings-l151) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/2DCommon.hlsl` | 157 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-2d-include-2dcommon-hlsl-l157) |
| Function | `UnlitVertex` | 168 | [go](#fn-unlitvertex-l168) |
| Function | `UnlitFragment` | 179 | [go](#fn-unlitfragment-l179) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/2D/Sprite-Lit-Default.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/2D/Sprite-Lit-Default.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="fn-alphatex-l13"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-2d-include-core2d-hlsl-l30"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-2d-include-shapelightshared-hlsl-l35"></a>
<a id="st-attributes-l42"></a>
<a id="st-varyings-l49"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-2d-include-lit2dcommon-hlsl-l55"></a>
<a id="fn-litvertex-l62"></a>
<a id="fn-litfragment-l74"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-2d-include-core2d-hlsl-l86"></a>
<a id="st-attributes-l95"></a>
<a id="st-varyings-l102"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-2d-include-normals2dcommon-hlsl-l108"></a>
<a id="fn-normalsrenderingvertex-l115"></a>
<a id="fn-normalsrenderingfragment-l127"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-2d-include-core2d-hlsl-l139"></a>
<a id="st-attributes-l144"></a>
<a id="st-varyings-l151"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-2d-include-2dcommon-hlsl-l157"></a>
<a id="fn-unlitvertex-l168"></a>
<a id="fn-unlitfragment-l179"></a>
</div>
