---
title: "Shader Viewer - <URP>/Shaders/Terrain/WavingGrass.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Terrain/WavingGrass.shader`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 194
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
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 43 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l43) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl` | 44 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l44) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 45 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l45) |
| Macro | `_ALPHATEST_ON` | 62 | [go](#mc-alphatest-on-l62) |
| Macro | `SKIP_SHADOWS_LIGHT_INDEX_CHECK` | 65 | [go](#mc-skip-shadows-light-index-check-l65) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/WavingGrassInput.hlsl` | 68 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrassinput-hlsl-l68) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/WavingGrassPasses.hlsl` | 69 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrasspasses-hlsl-l69) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 98 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l98) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 99 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l99) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 100 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l100) |
| Macro | `_ALPHATEST_ON` | 118 | [go](#mc-alphatest-on-l118) |
| Macro | `TERRAIN_GBUFFER` | 119 | [go](#mc-terrain-gbuffer-l119) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/WavingGrassInput.hlsl` | 121 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrassinput-hlsl-l121) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/WavingGrassPasses.hlsl` | 122 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrasspasses-hlsl-l122) |
| Macro | `_ALPHATEST_ON` | 144 | [go](#mc-alphatest-on-l144) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/WavingGrassInput.hlsl` | 151 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrassinput-hlsl-l151) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/WavingGrassPasses.hlsl` | 152 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrasspasses-hlsl-l152) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 173 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l173) |
| Macro | `_ALPHATEST_ON` | 177 | [go](#mc-alphatest-on-l177) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/WavingGrassInput.hlsl` | 188 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrassinput-hlsl-l188) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/WavingGrassDepthNormalsPass.hlsl` | 189 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrassdepthnormalspass-hlsl-l189) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Terrain/WavingGrass.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Terrain/WavingGrass.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l43"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l44"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l45"></a>
<a id="mc-alphatest-on-l62"></a>
<a id="mc-skip-shadows-light-index-check-l65"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrassinput-hlsl-l68"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrasspasses-hlsl-l69"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l98"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l99"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l100"></a>
<a id="mc-alphatest-on-l118"></a>
<a id="mc-terrain-gbuffer-l119"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrassinput-hlsl-l121"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrasspasses-hlsl-l122"></a>
<a id="mc-alphatest-on-l144"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrassinput-hlsl-l151"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrasspasses-hlsl-l152"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l173"></a>
<a id="mc-alphatest-on-l177"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrassinput-hlsl-l188"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrassdepthnormalspass-hlsl-l189"></a>
</div>
