---
title: "Shader Viewer - <URP>/Shaders/Terrain/TerrainLit.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Terrain/TerrainLit.shader`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 304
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
| Function | `_Control` | 12 | [go](#fn-control-l12) |
| Function | `_Splat3` | 13 | [go](#fn-splat3-l13) |
| Function | `_Splat2` | 14 | [go](#fn-splat2-l14) |
| Function | `_Splat1` | 15 | [go](#fn-splat1-l15) |
| Function | `_Splat0` | 16 | [go](#fn-splat0-l16) |
| Function | `_Normal3` | 17 | [go](#fn-normal3-l17) |
| Function | `_Normal2` | 18 | [go](#fn-normal2-l18) |
| Function | `_Normal1` | 19 | [go](#fn-normal1-l19) |
| Function | `_Normal0` | 20 | [go](#fn-normal0-l20) |
| Function | `_Mask3` | 21 | [go](#fn-mask3-l21) |
| Function | `_Mask2` | 22 | [go](#fn-mask2-l22) |
| Function | `_Mask1` | 23 | [go](#fn-mask1-l23) |
| Function | `_Mask0` | 24 | [go](#fn-mask0-l24) |
| Function | `_MainTex` | 35 | [go](#fn-maintex-l35) |
| Function | `_TerrainHolesTexture` | 38 | [go](#fn-terrainholestexture-l38) |
| Macro | `_METALLICSPECGLOSSMAP` | 63 | [go](#mc-metallicspecglossmap-l63) |
| Macro | `_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A` | 64 | [go](#mc-smoothness-texture-albedo-channel-a-l64) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 83 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l83) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl` | 84 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l84) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 85 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l85) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 93 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l93) |
| Macro | `SKIP_SHADOWS_LIGHT_INDEX_CHECK` | 106 | [go](#mc-skip-shadows-light-index-check-l106) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl` | 109 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l109) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitPasses.hlsl` | 110 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l110) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl` | 137 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l137) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitPasses.hlsl` | 138 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l138) |
| Macro | `_METALLICSPECGLOSSMAP` | 157 | [go](#mc-metallicspecglossmap-l157) |
| Macro | `_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A` | 158 | [go](#mc-smoothness-texture-albedo-channel-a-l158) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 171 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l171) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 183 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l183) |
| Macro | `TERRAIN_GBUFFER` | 194 | [go](#mc-terrain-gbuffer-l194) |
| Macro | `SKIP_SHADOWS_LIGHT_INDEX_CHECK` | 197 | [go](#mc-skip-shadows-light-index-check-l197) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl` | 200 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l200) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitPasses.hlsl` | 201 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l201) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl` | 222 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l222) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitPasses.hlsl` | 223 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l223) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 241 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l241) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl` | 246 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l246) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitDepthNormalsPass.hlsl` | 247 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitdepthnormalspass-hlsl-l247) |
| Macro | `SCENESELECTIONPASS` | 265 | [go](#mc-sceneselectionpass-l265) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl` | 266 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l266) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitPasses.hlsl` | 267 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l267) |
| Macro | `_METALLICSPECGLOSSMAP` | 286 | [go](#mc-metallicspecglossmap-l286) |
| Macro | `_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A` | 287 | [go](#mc-smoothness-texture-albedo-channel-a-l287) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl` | 289 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l289) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitMetaPass.hlsl` | 290 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitmetapass-hlsl-l290) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Terrain/TerrainLit.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Terrain/TerrainLit.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="fn-control-l12"></a>
<a id="fn-splat3-l13"></a>
<a id="fn-splat2-l14"></a>
<a id="fn-splat1-l15"></a>
<a id="fn-splat0-l16"></a>
<a id="fn-normal3-l17"></a>
<a id="fn-normal2-l18"></a>
<a id="fn-normal1-l19"></a>
<a id="fn-normal0-l20"></a>
<a id="fn-mask3-l21"></a>
<a id="fn-mask2-l22"></a>
<a id="fn-mask1-l23"></a>
<a id="fn-mask0-l24"></a>
<a id="fn-maintex-l35"></a>
<a id="fn-terrainholestexture-l38"></a>
<a id="mc-metallicspecglossmap-l63"></a>
<a id="mc-smoothness-texture-albedo-channel-a-l64"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l83"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l84"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l85"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l93"></a>
<a id="mc-skip-shadows-light-index-check-l106"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l109"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l110"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l137"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l138"></a>
<a id="mc-metallicspecglossmap-l157"></a>
<a id="mc-smoothness-texture-albedo-channel-a-l158"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l171"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l183"></a>
<a id="mc-terrain-gbuffer-l194"></a>
<a id="mc-skip-shadows-light-index-check-l197"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l200"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l201"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l222"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l223"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l241"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l246"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitdepthnormalspass-hlsl-l247"></a>
<a id="mc-sceneselectionpass-l265"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l266"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l267"></a>
<a id="mc-metallicspecglossmap-l286"></a>
<a id="mc-smoothness-texture-albedo-channel-a-l287"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l289"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitmetapass-hlsl-l290"></a>
</div>
