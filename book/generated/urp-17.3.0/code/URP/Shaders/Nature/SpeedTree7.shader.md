---
title: "Shader Viewer - <URP>/Shaders/Nature/SpeedTree7.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Nature/SpeedTree7.shader`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 240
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
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 53 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l53) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl` | 54 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l54) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 55 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l55) |
| Macro | `ENABLE_WIND` | 64 | [go](#mc-enable-wind-l64) |
| Macro | `VERTEX_COLOR` | 65 | [go](#mc-vertex-color-l65) |
| Macro | `SKIP_SHADOWS_LIGHT_INDEX_CHECK` | 68 | [go](#mc-skip-shadows-light-index-check-l68) |
| Include | `SpeedTree7Input.hlsl` | 71 | [go](#in-speedtree7input-hlsl-l71) |
| Include | `SpeedTree7Passes.hlsl` | 72 | [go](#in-speedtree7passes-hlsl-l72) |
| Macro | `ENABLE_WIND` | 92 | [go](#mc-enable-wind-l92) |
| Macro | `DEPTH_ONLY` | 93 | [go](#mc-depth-only-l93) |
| Macro | `SCENESELECTIONPASS` | 94 | [go](#mc-sceneselectionpass-l94) |
| Include | `SpeedTree7Input.hlsl` | 96 | [go](#in-speedtree7input-hlsl-l96) |
| Include | `SpeedTree7Passes.hlsl` | 97 | [go](#in-speedtree7passes-hlsl-l97) |
| Macro | `ENABLE_WIND` | 121 | [go](#mc-enable-wind-l121) |
| Macro | `DEPTH_ONLY` | 122 | [go](#mc-depth-only-l122) |
| Macro | `SHADOW_CASTER` | 123 | [go](#mc-shadow-caster-l123) |
| Include | `SpeedTree7Input.hlsl` | 131 | [go](#in-speedtree7input-hlsl-l131) |
| Include | `SpeedTree7Passes.hlsl` | 132 | [go](#in-speedtree7passes-hlsl-l132) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 160 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l160) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 161 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l161) |
| Macro | `ENABLE_WIND` | 170 | [go](#mc-enable-wind-l170) |
| Macro | `VERTEX_COLOR` | 171 | [go](#mc-vertex-color-l171) |
| Macro | `GBUFFER` | 172 | [go](#mc-gbuffer-l172) |
| Include | `SpeedTree7Input.hlsl` | 174 | [go](#in-speedtree7input-hlsl-l174) |
| Include | `SpeedTree7Passes.hlsl` | 175 | [go](#in-speedtree7passes-hlsl-l175) |
| Macro | `ENABLE_WIND` | 200 | [go](#mc-enable-wind-l200) |
| Macro | `DEPTH_ONLY` | 201 | [go](#mc-depth-only-l201) |
| Include | `SpeedTree7Input.hlsl` | 203 | [go](#in-speedtree7input-hlsl-l203) |
| Include | `SpeedTree7Passes.hlsl` | 204 | [go](#in-speedtree7passes-hlsl-l204) |
| Macro | `ENABLE_WIND` | 228 | [go](#mc-enable-wind-l228) |
| Include | `SpeedTree7Input.hlsl` | 230 | [go](#in-speedtree7input-hlsl-l230) |
| Include | `SpeedTree7Passes.hlsl` | 231 | [go](#in-speedtree7passes-hlsl-l231) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Nature/SpeedTree7.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Nature/SpeedTree7.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l53"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l54"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l55"></a>
<a id="mc-enable-wind-l64"></a>
<a id="mc-vertex-color-l65"></a>
<a id="mc-skip-shadows-light-index-check-l68"></a>
<a id="in-speedtree7input-hlsl-l71"></a>
<a id="in-speedtree7passes-hlsl-l72"></a>
<a id="mc-enable-wind-l92"></a>
<a id="mc-depth-only-l93"></a>
<a id="mc-sceneselectionpass-l94"></a>
<a id="in-speedtree7input-hlsl-l96"></a>
<a id="in-speedtree7passes-hlsl-l97"></a>
<a id="mc-enable-wind-l121"></a>
<a id="mc-depth-only-l122"></a>
<a id="mc-shadow-caster-l123"></a>
<a id="in-speedtree7input-hlsl-l131"></a>
<a id="in-speedtree7passes-hlsl-l132"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l160"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l161"></a>
<a id="mc-enable-wind-l170"></a>
<a id="mc-vertex-color-l171"></a>
<a id="mc-gbuffer-l172"></a>
<a id="in-speedtree7input-hlsl-l174"></a>
<a id="in-speedtree7passes-hlsl-l175"></a>
<a id="mc-enable-wind-l200"></a>
<a id="mc-depth-only-l201"></a>
<a id="in-speedtree7input-hlsl-l203"></a>
<a id="in-speedtree7passes-hlsl-l204"></a>
<a id="mc-enable-wind-l228"></a>
<a id="in-speedtree7input-hlsl-l230"></a>
<a id="in-speedtree7passes-hlsl-l231"></a>
</div>
