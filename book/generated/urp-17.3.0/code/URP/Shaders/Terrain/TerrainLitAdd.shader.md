---
title: "Shader Viewer - <URP>/Shaders/Terrain/TerrainLitAdd.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Terrain/TerrainLitAdd.shader`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 174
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
| Function | `_Control` | 10 | [go](#fn-control-l10) |
| Function | `_Splat3` | 11 | [go](#fn-splat3-l11) |
| Function | `_Splat2` | 12 | [go](#fn-splat2-l12) |
| Function | `_Splat1` | 13 | [go](#fn-splat1-l13) |
| Function | `_Splat0` | 14 | [go](#fn-splat0-l14) |
| Function | `_Normal3` | 15 | [go](#fn-normal3-l15) |
| Function | `_Normal2` | 16 | [go](#fn-normal2-l16) |
| Function | `_Normal1` | 17 | [go](#fn-normal1-l17) |
| Function | `_Normal0` | 18 | [go](#fn-normal0-l18) |
| Function | `_Mask3` | 23 | [go](#fn-mask3-l23) |
| Function | `_Mask2` | 24 | [go](#fn-mask2-l24) |
| Function | `_Mask1` | 25 | [go](#fn-mask1-l25) |
| Function | `_Mask0` | 26 | [go](#fn-mask0-l26) |
| Function | `_BaseMap` | 33 | [go](#fn-basemap-l33) |
| Function | `_TerrainHolesTexture` | 36 | [go](#fn-terrainholestexture-l36) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 75 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l75) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl` | 76 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l76) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 84 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l84) |
| Macro | `TERRAIN_SPLAT_ADDPASS` | 94 | [go](#mc-terrain-splat-addpass-l94) |
| Macro | `SKIP_SHADOWS_LIGHT_INDEX_CHECK` | 97 | [go](#mc-skip-shadows-light-index-check-l97) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl` | 100 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l100) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitPasses.hlsl` | 101 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l101) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 142 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l142) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 152 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l152) |
| Macro | `TERRAIN_SPLAT_ADDPASS` | 164 | [go](#mc-terrain-splat-addpass-l164) |
| Macro | `TERRAIN_GBUFFER` | 165 | [go](#mc-terrain-gbuffer-l165) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl` | 167 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l167) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitPasses.hlsl` | 168 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l168) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Terrain/TerrainLitAdd.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Terrain/TerrainLitAdd.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="fn-control-l10"></a>
<a id="fn-splat3-l11"></a>
<a id="fn-splat2-l12"></a>
<a id="fn-splat1-l13"></a>
<a id="fn-splat0-l14"></a>
<a id="fn-normal3-l15"></a>
<a id="fn-normal2-l16"></a>
<a id="fn-normal1-l17"></a>
<a id="fn-normal0-l18"></a>
<a id="fn-mask3-l23"></a>
<a id="fn-mask2-l24"></a>
<a id="fn-mask1-l25"></a>
<a id="fn-mask0-l26"></a>
<a id="fn-basemap-l33"></a>
<a id="fn-terrainholestexture-l36"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l75"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l76"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l84"></a>
<a id="mc-terrain-splat-addpass-l94"></a>
<a id="mc-skip-shadows-light-index-check-l97"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l100"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l101"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l142"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l152"></a>
<a id="mc-terrain-splat-addpass-l164"></a>
<a id="mc-terrain-gbuffer-l165"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l167"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitpasses-hlsl-l168"></a>
</div>
