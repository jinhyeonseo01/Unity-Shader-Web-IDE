---
title: "Shader Viewer - <URP>/Shaders/Terrain/WavingGrassBillboard.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Terrain/WavingGrassBillboard.shader`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 168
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
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 39 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l39) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl` | 40 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l40) |
| Macro | `_ALPHATEST_ON` | 56 | [go](#mc-alphatest-on-l56) |
| Macro | `SKIP_SHADOWS_LIGHT_INDEX_CHECK` | 59 | [go](#mc-skip-shadows-light-index-check-l59) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/WavingGrassInput.hlsl` | 62 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrassinput-hlsl-l62) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/WavingGrassPasses.hlsl` | 63 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrasspasses-hlsl-l63) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 89 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l89) |
| Macro | `_ALPHATEST_ON` | 102 | [go](#mc-alphatest-on-l102) |
| Macro | `TERRAIN_GBUFFER` | 103 | [go](#mc-terrain-gbuffer-l103) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/WavingGrassInput.hlsl` | 105 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrassinput-hlsl-l105) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/WavingGrassPasses.hlsl` | 106 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrasspasses-hlsl-l106) |
| Macro | `_ALPHATEST_ON` | 127 | [go](#mc-alphatest-on-l127) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/WavingGrassInput.hlsl` | 134 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrassinput-hlsl-l134) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/WavingGrassPasses.hlsl` | 135 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrasspasses-hlsl-l135) |
| Macro | `_ALPHATEST_ON` | 155 | [go](#mc-alphatest-on-l155) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/WavingGrassInput.hlsl` | 162 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrassinput-hlsl-l162) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/WavingGrassDepthNormalsPass.hlsl` | 163 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrassdepthnormalspass-hlsl-l163) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Terrain/WavingGrassBillboard.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Terrain/WavingGrassBillboard.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l39"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l40"></a>
<a id="mc-alphatest-on-l56"></a>
<a id="mc-skip-shadows-light-index-check-l59"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrassinput-hlsl-l62"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrasspasses-hlsl-l63"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l89"></a>
<a id="mc-alphatest-on-l102"></a>
<a id="mc-terrain-gbuffer-l103"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrassinput-hlsl-l105"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrasspasses-hlsl-l106"></a>
<a id="mc-alphatest-on-l127"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrassinput-hlsl-l134"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrasspasses-hlsl-l135"></a>
<a id="mc-alphatest-on-l155"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrassinput-hlsl-l162"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-wavinggrassdepthnormalspass-hlsl-l163"></a>
</div>
