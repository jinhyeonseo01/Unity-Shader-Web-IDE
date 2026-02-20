---
title: "Shader Viewer - <URP>/Shaders/Nature/SpeedTree7Billboard.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Nature/SpeedTree7Billboard.shader`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 175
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
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 41 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l41) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl` | 42 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l42) |
| Macro | `ENABLE_WIND` | 51 | [go](#mc-enable-wind-l51) |
| Macro | `SKIP_SHADOWS_LIGHT_INDEX_CHECK` | 54 | [go](#mc-skip-shadows-light-index-check-l54) |
| Include | `SpeedTree7BillboardInput.hlsl` | 57 | [go](#in-speedtree7billboardinput-hlsl-l57) |
| Include | `SpeedTree7BillboardPasses.hlsl` | 58 | [go](#in-speedtree7billboardpasses-hlsl-l58) |
| Macro | `ENABLE_WIND` | 78 | [go](#mc-enable-wind-l78) |
| Macro | `DEPTH_ONLY` | 79 | [go](#mc-depth-only-l79) |
| Macro | `SHADOW_CASTER` | 80 | [go](#mc-shadow-caster-l80) |
| Include | `SpeedTree7BillboardInput.hlsl` | 82 | [go](#in-speedtree7billboardinput-hlsl-l82) |
| Include | `SpeedTree7BillboardPasses.hlsl` | 83 | [go](#in-speedtree7billboardpasses-hlsl-l83) |
| Macro | `ENABLE_WIND` | 115 | [go](#mc-enable-wind-l115) |
| Macro | `GBUFFER` | 116 | [go](#mc-gbuffer-l116) |
| Include | `SpeedTree7BillboardInput.hlsl` | 118 | [go](#in-speedtree7billboardinput-hlsl-l118) |
| Include | `SpeedTree7BillboardPasses.hlsl` | 119 | [go](#in-speedtree7billboardpasses-hlsl-l119) |
| Macro | `ENABLE_WIND` | 139 | [go](#mc-enable-wind-l139) |
| Macro | `DEPTH_ONLY` | 140 | [go](#mc-depth-only-l140) |
| Include | `SpeedTree7BillboardInput.hlsl` | 142 | [go](#in-speedtree7billboardinput-hlsl-l142) |
| Include | `SpeedTree7BillboardPasses.hlsl` | 143 | [go](#in-speedtree7billboardpasses-hlsl-l143) |
| Macro | `ENABLE_WIND` | 164 | [go](#mc-enable-wind-l164) |
| Include | `SpeedTree7BillboardInput.hlsl` | 166 | [go](#in-speedtree7billboardinput-hlsl-l166) |
| Include | `SpeedTree7BillboardPasses.hlsl` | 167 | [go](#in-speedtree7billboardpasses-hlsl-l167) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Nature/SpeedTree7Billboard.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Nature/SpeedTree7Billboard.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l41"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l42"></a>
<a id="mc-enable-wind-l51"></a>
<a id="mc-skip-shadows-light-index-check-l54"></a>
<a id="in-speedtree7billboardinput-hlsl-l57"></a>
<a id="in-speedtree7billboardpasses-hlsl-l58"></a>
<a id="mc-enable-wind-l78"></a>
<a id="mc-depth-only-l79"></a>
<a id="mc-shadow-caster-l80"></a>
<a id="in-speedtree7billboardinput-hlsl-l82"></a>
<a id="in-speedtree7billboardpasses-hlsl-l83"></a>
<a id="mc-enable-wind-l115"></a>
<a id="mc-gbuffer-l116"></a>
<a id="in-speedtree7billboardinput-hlsl-l118"></a>
<a id="in-speedtree7billboardpasses-hlsl-l119"></a>
<a id="mc-enable-wind-l139"></a>
<a id="mc-depth-only-l140"></a>
<a id="in-speedtree7billboardinput-hlsl-l142"></a>
<a id="in-speedtree7billboardpasses-hlsl-l143"></a>
<a id="mc-enable-wind-l164"></a>
<a id="in-speedtree7billboardinput-hlsl-l166"></a>
<a id="in-speedtree7billboardpasses-hlsl-l167"></a>
</div>
