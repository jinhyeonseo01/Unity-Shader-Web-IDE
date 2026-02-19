---
title: "Shader Viewer - <URP>/Shaders/BRGPicking.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/BRGPicking.shader`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 144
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
| Function | `_BaseMap` | 9 | [go](#fn-basemap-l9) |
| Macro | `SCENEPICKINGPASS` | 39 | [go](#mc-scenepickingpass-l39) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 43 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l43) |
| Struct | `Attributes` | 45 | [go](#st-attributes-l45) |
| Struct | `Varyings` | 51 | [go](#st-varyings-l51) |
| Function | `Vert` | 57 | [go](#fn-vert-l57) |
| Function | `Frag` | 71 | [go](#fn-frag-l71) |
| Macro | `SCENESELECTIONPASS` | 97 | [go](#mc-sceneselectionpass-l97) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 102 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l102) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ShaderVariablesFunctions.hlsl` | 103 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-shadervariablesfunctions-hlsl-l103) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl` | 104 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l104) |
| Struct | `Attributes` | 106 | [go](#st-attributes-l106) |
| Struct | `Varyings` | 113 | [go](#st-varyings-l113) |
| Function | `Vert` | 120 | [go](#fn-vert-l120) |
| Function | `Frag` | 132 | [go](#fn-frag-l132) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/BRGPicking.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/BRGPicking.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="fn-basemap-l9"></a>
<a id="mc-scenepickingpass-l39"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l43"></a>
<a id="st-attributes-l45"></a>
<a id="st-varyings-l51"></a>
<a id="fn-vert-l57"></a>
<a id="fn-frag-l71"></a>
<a id="mc-sceneselectionpass-l97"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l102"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-shadervariablesfunctions-hlsl-l103"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l104"></a>
<a id="st-attributes-l106"></a>
<a id="st-varyings-l113"></a>
<a id="fn-vert-l120"></a>
<a id="fn-frag-l132"></a>
</div>
