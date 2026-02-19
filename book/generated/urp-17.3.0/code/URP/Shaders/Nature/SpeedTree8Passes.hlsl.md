---
title: "Shader Viewer - <URP>/Shaders/Nature/SpeedTree8Passes.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Nature/SpeedTree8Passes.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 607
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
| Macro | `UNIVERSAL_SPEEDTREE8_PASSES_INCLUDED` | 2 | [go](#mc-universal-speedtree8-passes-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferOutput.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferoutput-hlsl-l5) |
| Include | `Packages/com.unity.shadergraph/ShaderGraphLibrary/Nature/SpeedTreeCommon.hlsl` | 6 | [go](#in-packages-com-unity-shadergraph-shadergraphlibrary-nature-speedtreecommon-hlsl-l6) |
| Include | `SpeedTreeUtility.hlsl` | 7 | [go](#in-speedtreeutility-hlsl-l7) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/LODCrossFade.hlsl` | 9 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lodcrossfade-hlsl-l9) |
| Struct | `SpeedTreeVertexInput` | 12 | [go](#st-speedtreevertexinput-l12) |
| Struct | `SpeedTreeVertexOutput` | 26 | [go](#st-speedtreevertexoutput-l26) |
| Struct | `SpeedTreeVertexDepthOutput` | 53 | [go](#st-speedtreevertexdepthoutput-l53) |
| Struct | `SpeedTreeVertexDepthNormalOutput` | 63 | [go](#st-speedtreevertexdepthnormaloutput-l63) |
| Struct | `SpeedTreeDepthNormalFragmentInput` | 82 | [go](#st-speedtreedepthnormalfragmentinput-l82) |
| Struct | `SpeedTreeFragmentInput` | 90 | [go](#st-speedtreefragmentinput-l90) |
| Function | `InitializeData` | 98 | [go](#fn-initializedata-l98) |
| Function | `SpeedTree8Vert` | 227 | [go](#fn-speedtree8vert-l227) |
| Function | `SpeedTree8VertDepth` | 288 | [go](#fn-speedtree8vertdepth-l288) |
| Function | `InitializeInputData` | 322 | [go](#fn-initializeinputdata-l322) |
| Function | `SpeedTree8FragDepth` | 505 | [go](#fn-speedtree8fragdepth-l505) |
| Function | `SpeedTree8VertDepthNormal` | 528 | [go](#fn-speedtree8vertdepthnormal-l528) |
| Function | `SpeedTree8FragDepthNormal` | 562 | [go](#fn-speedtree8fragdepthnormal-l562) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Nature/SpeedTree8Passes.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Nature/SpeedTree8Passes.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-speedtree8-passes-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferoutput-hlsl-l5"></a>
<a id="in-packages-com-unity-shadergraph-shadergraphlibrary-nature-speedtreecommon-hlsl-l6"></a>
<a id="in-speedtreeutility-hlsl-l7"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lodcrossfade-hlsl-l9"></a>
<a id="st-speedtreevertexinput-l12"></a>
<a id="st-speedtreevertexoutput-l26"></a>
<a id="st-speedtreevertexdepthoutput-l53"></a>
<a id="st-speedtreevertexdepthnormaloutput-l63"></a>
<a id="st-speedtreedepthnormalfragmentinput-l82"></a>
<a id="st-speedtreefragmentinput-l90"></a>
<a id="fn-initializedata-l98"></a>
<a id="fn-speedtree8vert-l227"></a>
<a id="fn-speedtree8vertdepth-l288"></a>
<a id="fn-initializeinputdata-l322"></a>
<a id="fn-speedtree8fragdepth-l505"></a>
<a id="fn-speedtree8vertdepthnormal-l528"></a>
<a id="fn-speedtree8fragdepthnormal-l562"></a>
</div>
