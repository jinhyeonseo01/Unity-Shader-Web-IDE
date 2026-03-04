---
title: "Shader Viewer - <URP>/Shaders/Terrain/WavingGrassPasses.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Terrain/WavingGrassPasses.hlsl`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 306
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
| Macro | `UNIVERSAL_WAVING_GRASS_PASSES_INCLUDED` | 2 | [go](#mc-universal-waving-grass-passes-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferOutput.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferoutput-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ShaderVariablesFunctions.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-shadervariablesfunctions-hlsl-l6) |
| Struct | `GrassVertexInput` | 8 | [go](#st-grassvertexinput-l8) |
| Struct | `GrassVertexOutput` | 19 | [go](#st-grassvertexoutput-l19) |
| Function | `InitializeInputData` | 45 | [go](#fn-initializeinputdata-l45) |
| Function | `InitializeVertData` | 113 | [go](#fn-initializevertdata-l113) |
| Function | `WavingGrassVert` | 159 | [go](#fn-wavinggrassvert-l159) |
| Function | `WavingGrassBillboardVert` | 176 | [go](#fn-wavinggrassbillboardvert-l176) |
| Function | `InitializeSimpleLitSurfaceData` | 193 | [go](#fn-initializesimplelitsurfacedata-l193) |
| Struct | `GrassVertexDepthOnlyInput` | 239 | [go](#st-grassvertexdepthonlyinput-l239) |
| Struct | `GrassVertexDepthOnlyOutput` | 248 | [go](#st-grassvertexdepthonlyoutput-l248) |
| Function | `InitializeVertData` | 257 | [go](#fn-initializevertdata-l257) |
| Function | `DepthOnlyVertex` | 265 | [go](#fn-depthonlyvertex-l265) |
| Function | `DepthOnlyBillboardVertex` | 282 | [go](#fn-depthonlybillboardvertex-l282) |
| Function | `DepthOnlyFragment` | 300 | [go](#fn-depthonlyfragment-l300) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Terrain/WavingGrassPasses.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Terrain/WavingGrassPasses.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-waving-grass-passes-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferoutput-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-shadervariablesfunctions-hlsl-l6"></a>
<a id="st-grassvertexinput-l8"></a>
<a id="st-grassvertexoutput-l19"></a>
<a id="fn-initializeinputdata-l45"></a>
<a id="fn-initializevertdata-l113"></a>
<a id="fn-wavinggrassvert-l159"></a>
<a id="fn-wavinggrassbillboardvert-l176"></a>
<a id="fn-initializesimplelitsurfacedata-l193"></a>
<a id="st-grassvertexdepthonlyinput-l239"></a>
<a id="st-grassvertexdepthonlyoutput-l248"></a>
<a id="fn-initializevertdata-l257"></a>
<a id="fn-depthonlyvertex-l265"></a>
<a id="fn-depthonlybillboardvertex-l282"></a>
<a id="fn-depthonlyfragment-l300"></a>
</div>
