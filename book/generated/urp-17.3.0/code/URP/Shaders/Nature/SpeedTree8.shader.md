---
title: "Shader Viewer - <URP>/Shaders/Nature/SpeedTree8.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Nature/SpeedTree8.shader`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 274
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
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 70 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l70) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl` | 71 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l71) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 72 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l72) |
| Macro | `ENABLE_WIND` | 86 | [go](#mc-enable-wind-l86) |
| Macro | `EFFECT_BACKSIDE_NORMALS` | 87 | [go](#mc-effect-backside-normals-l87) |
| Macro | `SKIP_SHADOWS_LIGHT_INDEX_CHECK` | 90 | [go](#mc-skip-shadows-light-index-check-l90) |
| Include | `SpeedTree8Input.hlsl` | 93 | [go](#in-speedtree8input-hlsl-l93) |
| Include | `SpeedTree8Passes.hlsl` | 94 | [go](#in-speedtree8passes-hlsl-l94) |
| Macro | `ENABLE_WIND` | 117 | [go](#mc-enable-wind-l117) |
| Macro | `DEPTH_ONLY` | 118 | [go](#mc-depth-only-l118) |
| Macro | `SCENESELECTIONPASS` | 119 | [go](#mc-sceneselectionpass-l119) |
| Include | `SpeedTree8Input.hlsl` | 121 | [go](#in-speedtree8input-hlsl-l121) |
| Include | `SpeedTree8Passes.hlsl` | 122 | [go](#in-speedtree8passes-hlsl-l122) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 154 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l154) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 155 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l155) |
| Macro | `ENABLE_WIND` | 167 | [go](#mc-enable-wind-l167) |
| Macro | `EFFECT_BACKSIDE_NORMALS` | 168 | [go](#mc-effect-backside-normals-l168) |
| Macro | `GBUFFER` | 169 | [go](#mc-gbuffer-l169) |
| Include | `SpeedTree8Input.hlsl` | 171 | [go](#in-speedtree8input-hlsl-l171) |
| Include | `SpeedTree8Passes.hlsl` | 172 | [go](#in-speedtree8passes-hlsl-l172) |
| Macro | `ENABLE_WIND` | 197 | [go](#mc-enable-wind-l197) |
| Macro | `DEPTH_ONLY` | 198 | [go](#mc-depth-only-l198) |
| Macro | `SHADOW_CASTER` | 199 | [go](#mc-shadow-caster-l199) |
| Include | `SpeedTree8Input.hlsl` | 207 | [go](#in-speedtree8input-hlsl-l207) |
| Include | `SpeedTree8Passes.hlsl` | 208 | [go](#in-speedtree8passes-hlsl-l208) |
| Macro | `ENABLE_WIND` | 233 | [go](#mc-enable-wind-l233) |
| Macro | `DEPTH_ONLY` | 234 | [go](#mc-depth-only-l234) |
| Include | `SpeedTree8Input.hlsl` | 236 | [go](#in-speedtree8input-hlsl-l236) |
| Include | `SpeedTree8Passes.hlsl` | 237 | [go](#in-speedtree8passes-hlsl-l237) |
| Macro | `ENABLE_WIND` | 263 | [go](#mc-enable-wind-l263) |
| Macro | `EFFECT_BACKSIDE_NORMALS` | 264 | [go](#mc-effect-backside-normals-l264) |
| Include | `SpeedTree8Input.hlsl` | 266 | [go](#in-speedtree8input-hlsl-l266) |
| Include | `SpeedTree8Passes.hlsl` | 267 | [go](#in-speedtree8passes-hlsl-l267) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Nature/SpeedTree8.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Nature/SpeedTree8.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l70"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l71"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l72"></a>
<a id="mc-enable-wind-l86"></a>
<a id="mc-effect-backside-normals-l87"></a>
<a id="mc-skip-shadows-light-index-check-l90"></a>
<a id="in-speedtree8input-hlsl-l93"></a>
<a id="in-speedtree8passes-hlsl-l94"></a>
<a id="mc-enable-wind-l117"></a>
<a id="mc-depth-only-l118"></a>
<a id="mc-sceneselectionpass-l119"></a>
<a id="in-speedtree8input-hlsl-l121"></a>
<a id="in-speedtree8passes-hlsl-l122"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l154"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l155"></a>
<a id="mc-enable-wind-l167"></a>
<a id="mc-effect-backside-normals-l168"></a>
<a id="mc-gbuffer-l169"></a>
<a id="in-speedtree8input-hlsl-l171"></a>
<a id="in-speedtree8passes-hlsl-l172"></a>
<a id="mc-enable-wind-l197"></a>
<a id="mc-depth-only-l198"></a>
<a id="mc-shadow-caster-l199"></a>
<a id="in-speedtree8input-hlsl-l207"></a>
<a id="in-speedtree8passes-hlsl-l208"></a>
<a id="mc-enable-wind-l233"></a>
<a id="mc-depth-only-l234"></a>
<a id="in-speedtree8input-hlsl-l236"></a>
<a id="in-speedtree8passes-hlsl-l237"></a>
<a id="mc-enable-wind-l263"></a>
<a id="mc-effect-backside-normals-l264"></a>
<a id="in-speedtree8input-hlsl-l266"></a>
<a id="in-speedtree8passes-hlsl-l267"></a>
</div>
