---
title: "Shader Viewer - <URP>/Shaders/Terrain/TerrainLitPasses.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Terrain/TerrainLitPasses.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 591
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
| Macro | `UNIVERSAL_TERRAIN_LIT_PASSES_INCLUDED` | 3 | [go](#mc-universal-terrain-lit-passes-included-l3) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferOutput.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferoutput-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DBuffer.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dbuffer-hlsl-l7) |
| Struct | `Attributes` | 9 | [go](#st-attributes-l9) |
| Struct | `Varyings` | 17 | [go](#st-varyings-l17) |
| Function | `InitializeInputData` | 58 | [go](#fn-initializeinputdata-l58) |
| Function | `InitializeBakedGIData` | 118 | [go](#fn-initializebakedgidata-l118) |
| Function | `NormalMapMix` | 147 | [go](#fn-normalmapmix-l147) |
| Function | `SplatmapMix` | 167 | [go](#fn-splatmapmix-l167) |
| Function | `HeightBasedSplatModify` | 220 | [go](#fn-heightbasedsplatmodify-l220) |
| Function | `SplatmapFinalColor` | 244 | [go](#fn-splatmapfinalcolor-l244) |
| Function | `SetupTerrainDebugTextureData` | 259 | [go](#fn-setupterraindebugtexturedata-l259) |
| Function | `SplatmapVert` | 301 | [go](#fn-splatmapvert-l301) |
| Function | `ComputeMasks` | 360 | [go](#fn-computemasks-l360) |
| Struct | `AttributesLean` | 512 | [go](#st-attributeslean-l512) |
| Struct | `VaryingsLean` | 520 | [go](#st-varyingslean-l520) |
| Function | `ShadowPassVertex` | 527 | [go](#fn-shadowpassvertex-l527) |
| Function | `ShadowPassFragment` | 557 | [go](#fn-shadowpassfragment-l557) |
| Function | `DepthOnlyVertex` | 567 | [go](#fn-depthonlyvertex-l567) |
| Function | `DepthOnlyFragment` | 578 | [go](#fn-depthonlyfragment-l578) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Terrain/TerrainLitPasses.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Terrain/TerrainLitPasses.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-terrain-lit-passes-included-l3"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferoutput-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dbuffer-hlsl-l7"></a>
<a id="st-attributes-l9"></a>
<a id="st-varyings-l17"></a>
<a id="fn-initializeinputdata-l58"></a>
<a id="fn-initializebakedgidata-l118"></a>
<a id="fn-normalmapmix-l147"></a>
<a id="fn-splatmapmix-l167"></a>
<a id="fn-heightbasedsplatmodify-l220"></a>
<a id="fn-splatmapfinalcolor-l244"></a>
<a id="fn-setupterraindebugtexturedata-l259"></a>
<a id="fn-splatmapvert-l301"></a>
<a id="fn-computemasks-l360"></a>
<a id="st-attributeslean-l512"></a>
<a id="st-varyingslean-l520"></a>
<a id="fn-shadowpassvertex-l527"></a>
<a id="fn-shadowpassfragment-l557"></a>
<a id="fn-depthonlyvertex-l567"></a>
<a id="fn-depthonlyfragment-l578"></a>
</div>
