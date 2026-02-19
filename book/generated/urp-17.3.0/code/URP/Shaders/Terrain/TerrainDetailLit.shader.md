---
title: "Shader Viewer - <URP>/Shaders/Terrain/TerrainDetailLit.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Terrain/TerrainDetailLit.shader`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 263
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
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 32 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l32) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl` | 33 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l33) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 41 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l41) |
| Macro | `SKIP_SHADOWS_LIGHT_INDEX_CHECK` | 48 | [go](#mc-skip-shadows-light-index-check-l48) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainDetailLitInput.hlsl` | 51 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terraindetaillitinput-hlsl-l51) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainDetailLitPasses.hlsl` | 52 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terraindetaillitpasses-hlsl-l52) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 81 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l81) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 85 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l85) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl` | 86 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l86) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferOutput.hlsl` | 87 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferoutput-hlsl-l87) |
| Struct | `Attributes` | 92 | [go](#st-attributes-l92) |
| Struct | `Varyings` | 102 | [go](#st-varyings-l102) |
| Function | `Vert` | 117 | [go](#fn-vert-l117) |
| Function | `Frag` | 162 | [go](#fn-frag-l162) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/UnlitInput.hlsl` | 216 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-unlitinput-hlsl-l216) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/DepthOnlyPass.hlsl` | 217 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-depthonlypass-hlsl-l217) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl` | 237 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l237) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitDepthNormalsPass.hlsl` | 238 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitdepthnormalspass-hlsl-l238) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/SimpleLitInput.hlsl` | 255 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-simplelitinput-hlsl-l255) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/SimpleLitMetaPass.hlsl` | 256 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-simplelitmetapass-hlsl-l256) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Terrain/TerrainDetailLit.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Terrain/TerrainDetailLit.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l32"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l33"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l41"></a>
<a id="mc-skip-shadows-light-index-check-l48"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terraindetaillitinput-hlsl-l51"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terraindetaillitpasses-hlsl-l52"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l81"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l85"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l86"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferoutput-hlsl-l87"></a>
<a id="st-attributes-l92"></a>
<a id="st-varyings-l102"></a>
<a id="fn-vert-l117"></a>
<a id="fn-frag-l162"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-unlitinput-hlsl-l216"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-depthonlypass-hlsl-l217"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitinput-hlsl-l237"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-terrain-terrainlitdepthnormalspass-hlsl-l238"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-simplelitinput-hlsl-l255"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-simplelitmetapass-hlsl-l256"></a>
</div>
