---
title: "Shader Viewer - <CORE>/ShaderLibrary/MetaPass.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/MetaPass.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 189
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
| Macro | `UNITY_META_PASS_INCLUDED` | 2 | [go](#mc-unity-meta-pass-included-l2) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/EntityLighting.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-entitylighting-hlsl-l5) |
| Struct | `UnityMetaInput` | 21 | [go](#st-unitymetainput-l21) |
| Macro | `EDITORVIZ_PBR_VALIDATION_ALBEDO` | 35 | [go](#mc-editorviz-pbr-validation-albedo-l35) |
| Macro | `EDITORVIZ_PBR_VALIDATION_METALSPECULAR` | 36 | [go](#mc-editorviz-pbr-validation-metalspecular-l36) |
| Macro | `EDITORVIZ_TEXTURE` | 37 | [go](#mc-editorviz-texture-l37) |
| Macro | `EDITORVIZ_SHOWLIGHTMASK` | 38 | [go](#mc-editorviz-showlightmask-l38) |
| Macro | `unity_EditorViz_ChannelSelect` | 50 | [go](#mc-unity-editorviz-channelselect-l50) |
| Macro | `unity_EditorViz_Color` | 51 | [go](#mc-unity-editorviz-color-l51) |
| Macro | `unity_EditorViz_LightType` | 52 | [go](#mc-unity-editorviz-lighttype-l52) |
| Function | `UnityMetaVizUV` | 56 | [go](#fn-unitymetavizuv-l56) |
| Function | `UnityEditorVizData` | 66 | [go](#fn-unityeditorvizdata-l66) |
| Function | `if` | 71 | [go](#fn-if-l71) |
| Function | `UnityEditorVizData` | 79 | [go](#fn-unityeditorvizdata-l79) |
| Function | `UnityMetaVertexPosition` | 87 | [go](#fn-unitymetavertexposition-l87) |
| Function | `UnityMetaVertexPosition` | 110 | [go](#fn-unitymetavertexposition-l110) |
| Function | `UnityMetaFragment` | 119 | [go](#fn-unitymetafragment-l119) |
| Function | `if` | 156 | [go](#fn-if-l156) |
| Function | `if` | 167 | [go](#fn-if-l167) |
| Function | `if` | 172 | [go](#fn-if-l172) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/MetaPass.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/MetaPass.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-meta-pass-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-entitylighting-hlsl-l5"></a>
<a id="st-unitymetainput-l21"></a>
<a id="mc-editorviz-pbr-validation-albedo-l35"></a>
<a id="mc-editorviz-pbr-validation-metalspecular-l36"></a>
<a id="mc-editorviz-texture-l37"></a>
<a id="mc-editorviz-showlightmask-l38"></a>
<a id="mc-unity-editorviz-channelselect-l50"></a>
<a id="mc-unity-editorviz-color-l51"></a>
<a id="mc-unity-editorviz-lighttype-l52"></a>
<a id="fn-unitymetavizuv-l56"></a>
<a id="fn-unityeditorvizdata-l66"></a>
<a id="fn-if-l71"></a>
<a id="fn-unityeditorvizdata-l79"></a>
<a id="fn-unitymetavertexposition-l87"></a>
<a id="fn-unitymetavertexposition-l110"></a>
<a id="fn-unitymetafragment-l119"></a>
<a id="fn-if-l156"></a>
<a id="fn-if-l167"></a>
<a id="fn-if-l172"></a>
</div>
