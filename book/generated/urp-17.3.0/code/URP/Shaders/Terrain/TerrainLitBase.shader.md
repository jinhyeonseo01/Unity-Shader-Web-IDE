---
title: "Shader Viewer - <URP>/Shaders/Terrain/TerrainLitBase.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Terrain/TerrainLitBase.shader`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 239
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
| Function | `_TerrainHolesTexture` | 8 | [go](#fn-terrainholestexture-l8) |
| Macro | `_METALLICSPECGLOSSMAP` | 36 | [go](#mc-metallicspecglossmap-l36) |
| Macro | `_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A` | 37 | [go](#mc-smoothness-texture-albedo-channel-a-l37) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 54 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l54) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl` | 55 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l55) |
| Macro | `TERRAIN_SPLAT_BASEPASS` | 74 | [go](#mc-terrain-splat-basepass-l74) |
| Macro | `SKIP_SHADOWS_LIGHT_INDEX_CHECK` | 77 | [go](#mc-skip-shadows-light-index-check-l77) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl` | 80 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l80) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitPasses.hlsl` | 81 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l81) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl` | 102 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l102) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitPasses.hlsl` | 103 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l103) |
| Macro | `_METALLICSPECGLOSSMAP` | 123 | [go](#mc-metallicspecglossmap-l123) |
| Macro | `_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A` | 124 | [go](#mc-smoothness-texture-albedo-channel-a-l124) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 134 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l134) |
| Macro | `TERRAIN_SPLAT_BASEPASS` | 158 | [go](#mc-terrain-splat-basepass-l158) |
| Macro | `TERRAIN_GBUFFER` | 159 | [go](#mc-terrain-gbuffer-l159) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl` | 161 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l161) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitPasses.hlsl` | 162 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l162) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl` | 183 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l183) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitPasses.hlsl` | 184 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l184) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl` | 205 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l205) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitDepthNormalsPass.hlsl` | 206 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitdepthnormalspass-hlsl-l206) |
| Macro | `_METALLICSPECGLOSSMAP` | 225 | [go](#mc-metallicspecglossmap-l225) |
| Macro | `_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A` | 226 | [go](#mc-smoothness-texture-albedo-channel-a-l226) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl` | 228 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l228) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitMetaPass.hlsl` | 229 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitmetapass-hlsl-l229) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Terrain/TerrainLitBase.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Terrain/TerrainLitBase.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="fn-terrainholestexture-l8"></a>
<a id="mc-metallicspecglossmap-l36"></a>
<a id="mc-smoothness-texture-albedo-channel-a-l37"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l54"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l55"></a>
<a id="mc-terrain-splat-basepass-l74"></a>
<a id="mc-skip-shadows-light-index-check-l77"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l80"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l81"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l102"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l103"></a>
<a id="mc-metallicspecglossmap-l123"></a>
<a id="mc-smoothness-texture-albedo-channel-a-l124"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l134"></a>
<a id="mc-terrain-splat-basepass-l158"></a>
<a id="mc-terrain-gbuffer-l159"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l161"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l162"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l183"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l184"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l205"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitdepthnormalspass-hlsl-l206"></a>
<a id="mc-metallicspecglossmap-l225"></a>
<a id="mc-smoothness-texture-albedo-channel-a-l226"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l228"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitmetapass-hlsl-l229"></a>
</div>
