---
title: "(Shader Code Viewer) <URP>/Shaders/Terrain/TerrainLit.shader"
description: "urp-17.3.0 기반 읽기 전용 Shader Code Viewer (정적 인덱스)"
---

# Shader Code Viewer: `<URP>/Shaders/Terrain/TerrainLit.shader`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: ""
- 라인 수: 304
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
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
| Macro | `SKIP_SHADOWS_LIGHT_INDEX_CHECK` | 106 | [go](#mc-skip-shadows-light-index-check-l106) |
| Macro | `_METALLICSPECGLOSSMAP` | 157 | [go](#mc-metallicspecglossmap-l157) |
| Macro | `_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A` | 158 | [go](#mc-smoothness-texture-albedo-channel-a-l158) |
| Macro | `TERRAIN_GBUFFER` | 194 | [go](#mc-terrain-gbuffer-l194) |
| Macro | `SKIP_SHADOWS_LIGHT_INDEX_CHECK` | 197 | [go](#mc-skip-shadows-light-index-check-l197) |
| Macro | `SCENESELECTIONPASS` | 265 | [go](#mc-sceneselectionpass-l265) |
| Macro | `_METALLICSPECGLOSSMAP` | 286 | [go](#mc-metallicspecglossmap-l286) |
| Macro | `_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A` | 287 | [go](#mc-smoothness-texture-albedo-channel-a-l287) |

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
<a id="mc-skip-shadows-light-index-check-l106"></a>
<a id="mc-metallicspecglossmap-l157"></a>
<a id="mc-smoothness-texture-albedo-channel-a-l158"></a>
<a id="mc-terrain-gbuffer-l194"></a>
<a id="mc-skip-shadows-light-index-check-l197"></a>
<a id="mc-sceneselectionpass-l265"></a>
<a id="mc-metallicspecglossmap-l286"></a>
<a id="mc-smoothness-texture-albedo-channel-a-l287"></a>
</div>
