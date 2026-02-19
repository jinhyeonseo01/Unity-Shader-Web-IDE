---
title: "Shader Viewer - <URP>/Shaders/Terrain/TerrainLitInput.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Terrain/TerrainLitInput.hlsl`

- 생성일: 2026-02-20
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
| Macro | `UNIVERSAL_TERRAIN_LIT_INPUT_INCLUDED` | 2 | [go](#mc-universal-terrain-lit-input-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/CommonMaterial.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-commonmaterial-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceInput.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfaceinput-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/DebugMipmapStreamingMacros.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-debugmipmapstreamingmacros-hlsl-l7) |
| Macro | `_Surface` | 22 | [go](#mc-surface-l22) |
| Macro | `ENABLE_TERRAIN_PERPIXEL_NORMAL` | 72 | [go](#mc-enable-terrain-perpixel-normal-l72) |
| Function | `SampleTerrainHolesTexture` | 89 | [go](#fn-sampleterrainholestexture-l89) |
| Function | `ClipHoles` | 94 | [go](#fn-clipholes-l94) |
| Macro | `SampleLayerAlbedo` | 103 | [go](#mc-samplelayeralbedo-l103) |
| Macro | `SampleLayerNormal` | 106 | [go](#mc-samplelayernormal-l106) |
| Macro | `SampleLayerNormal` | 108 | [go](#mc-samplelayernormal-l108) |
| Macro | `SampleLayerMasks` | 112 | [go](#mc-samplelayermasks-l112) |
| Macro | `SampleLayerMasks` | 114 | [go](#mc-samplelayermasks-l114) |
| Function | `SampleMetallicSpecGloss` | 117 | [go](#fn-samplemetallicspecgloss-l117) |
| Function | `InitializeStandardLitSurfaceData` | 125 | [go](#fn-initializestandardlitsurfacedata-l125) |
| Function | `TerrainInstancing` | 143 | [go](#fn-terraininstancing-l143) |
| Function | `TerrainInstancing` | 164 | [go](#fn-terraininstancing-l164) |
| Function | `TerrainInstancing` | 170 | [go](#fn-terraininstancing-l170) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Terrain/TerrainLitInput.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Terrain/TerrainLitInput.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-terrain-lit-input-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-commonmaterial-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfaceinput-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-debugmipmapstreamingmacros-hlsl-l7"></a>
<a id="mc-surface-l22"></a>
<a id="mc-enable-terrain-perpixel-normal-l72"></a>
<a id="fn-sampleterrainholestexture-l89"></a>
<a id="fn-clipholes-l94"></a>
<a id="mc-samplelayeralbedo-l103"></a>
<a id="mc-samplelayernormal-l106"></a>
<a id="mc-samplelayernormal-l108"></a>
<a id="mc-samplelayermasks-l112"></a>
<a id="mc-samplelayermasks-l114"></a>
<a id="fn-samplemetallicspecgloss-l117"></a>
<a id="fn-initializestandardlitsurfacedata-l125"></a>
<a id="fn-terraininstancing-l143"></a>
<a id="fn-terraininstancing-l164"></a>
<a id="fn-terraininstancing-l170"></a>
</div>
