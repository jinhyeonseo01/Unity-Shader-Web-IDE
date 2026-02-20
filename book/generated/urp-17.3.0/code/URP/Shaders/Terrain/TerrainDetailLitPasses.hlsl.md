---
title: "Shader Viewer - <URP>/Shaders/Terrain/TerrainDetailLitPasses.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Terrain/TerrainDetailLitPasses.hlsl`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 218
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
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 2 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl` | 3 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l3) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferOutput.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferoutput-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/DebugMipmapStreamingMacros.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-debugmipmapstreamingmacros-hlsl-l5) |
| Struct | `Attributes` | 7 | [go](#st-attributes-l7) |
| Struct | `Varyings` | 17 | [go](#st-varyings-l17) |
| Function | `InitializeInputData` | 37 | [go](#fn-initializeinputdata-l37) |
| Function | `InitializeSurfaceData` | 81 | [go](#fn-initializesurfacedata-l81) |
| Function | `UniversalTerrainLit` | 97 | [go](#fn-universalterrainlit-l97) |
| Function | `UniversalTerrainLit` | 125 | [go](#fn-universalterrainlit-l125) |
| Function | `TerrainLitVertex` | 133 | [go](#fn-terrainlitvertex-l133) |
| Function | `TerrainLitForwardFragment` | 189 | [go](#fn-terrainlitforwardfragment-l189) |
| Function | `TerrainLitGBufferFragment` | 203 | [go](#fn-terrainlitgbufferfragment-l203) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Terrain/TerrainDetailLitPasses.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Terrain/TerrainDetailLitPasses.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l3"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferoutput-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-debugmipmapstreamingmacros-hlsl-l5"></a>
<a id="st-attributes-l7"></a>
<a id="st-varyings-l17"></a>
<a id="fn-initializeinputdata-l37"></a>
<a id="fn-initializesurfacedata-l81"></a>
<a id="fn-universalterrainlit-l97"></a>
<a id="fn-universalterrainlit-l125"></a>
<a id="fn-terrainlitvertex-l133"></a>
<a id="fn-terrainlitforwardfragment-l189"></a>
<a id="fn-terrainlitgbufferfragment-l203"></a>
</div>
