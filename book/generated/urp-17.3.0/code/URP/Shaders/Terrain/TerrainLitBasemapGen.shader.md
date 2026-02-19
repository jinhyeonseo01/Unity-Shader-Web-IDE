---
title: "Shader Viewer - <URP>/Shaders/Terrain/TerrainLitBasemapGen.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Terrain/TerrainLitBasemapGen.shader`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 208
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
| Function | `_Control` | 8 | [go](#fn-control-l8) |
| Function | `_Splat0` | 10 | [go](#fn-splat0-l10) |
| Function | `_Splat1` | 11 | [go](#fn-splat1-l11) |
| Function | `_Splat2` | 12 | [go](#fn-splat2-l12) |
| Function | `_Splat3` | 13 | [go](#fn-splat3-l13) |
| Function | `_Mask3` | 14 | [go](#fn-mask3-l14) |
| Function | `_Mask2` | 15 | [go](#fn-mask2-l15) |
| Function | `_Mask1` | 16 | [go](#fn-mask1-l16) |
| Function | `_Mask0` | 17 | [go](#fn-mask0-l17) |
| Macro | `_METALLICSPECGLOSSMAP` | 35 | [go](#mc-metallicspecglossmap-l35) |
| Macro | `_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A` | 36 | [go](#mc-smoothness-texture-albedo-channel-a-l36) |
| Macro | `_TERRAIN_BASEMAP_GEN` | 37 | [go](#mc-terrain-basemap-gen-l37) |
| Include | `TerrainLitInput.hlsl` | 42 | [go](#in-terrainlitinput-hlsl-l42) |
| Include | `TerrainLitPasses.hlsl` | 43 | [go](#in-terrainlitpasses-hlsl-l43) |
| Function | `Vert` | 63 | [go](#fn-vert-l63) |
| Function | `Frag` | 81 | [go](#fn-frag-l81) |
| Function | `Vert` | 145 | [go](#fn-vert-l145) |
| Function | `Frag` | 161 | [go](#fn-frag-l161) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Terrain/TerrainLitBasemapGen.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Terrain/TerrainLitBasemapGen.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="fn-control-l8"></a>
<a id="fn-splat0-l10"></a>
<a id="fn-splat1-l11"></a>
<a id="fn-splat2-l12"></a>
<a id="fn-splat3-l13"></a>
<a id="fn-mask3-l14"></a>
<a id="fn-mask2-l15"></a>
<a id="fn-mask1-l16"></a>
<a id="fn-mask0-l17"></a>
<a id="mc-metallicspecglossmap-l35"></a>
<a id="mc-smoothness-texture-albedo-channel-a-l36"></a>
<a id="mc-terrain-basemap-gen-l37"></a>
<a id="in-terrainlitinput-hlsl-l42"></a>
<a id="in-terrainlitpasses-hlsl-l43"></a>
<a id="fn-vert-l63"></a>
<a id="fn-frag-l81"></a>
<a id="fn-vert-l145"></a>
<a id="fn-frag-l161"></a>
</div>
