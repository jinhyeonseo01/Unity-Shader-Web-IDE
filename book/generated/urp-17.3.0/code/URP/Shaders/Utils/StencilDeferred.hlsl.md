---
title: "Shader Viewer - <URP>/Shaders/Utils/StencilDeferred.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Utils/StencilDeferred.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 349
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
| Macro | `UNIVERSAL_STENCIL_DEFERRED` | 2 | [go](#mc-universal-stencil-deferred-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferInput.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferinput-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Shadows.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-shadows-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l7) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/DynamicScaling.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-dynamicscaling-hlsl-l8) |
| Struct | `Attributes` | 10 | [go](#st-attributes-l10) |
| Struct | `Varyings` | 17 | [go](#st-varyings-l17) |
| Function | `Vertex` | 31 | [go](#fn-vertex-l31) |
| Function | `if` | 45 | [go](#fn-if-l45) |
| Function | `FragWhite` | 94 | [go](#fn-fragwhite-l94) |
| Struct | `PunctualLightData` | 101 | [go](#st-punctuallightdata-l101) |
| Function | `UnityLightFromPunctualLightDataAndWorldSpacePosition` | 113 | [go](#fn-unitylightfrompunctuallightdataandworldspaceposition-l113) |
| Function | `SampleAdditionalLightCookieDeferred` | 146 | [go](#fn-sampleadditionallightcookiedeferred-l146) |
| Function | `GetStencilLight` | 169 | [go](#fn-getstencillight-l169) |
| Function | `DeferredShading` | 246 | [go](#fn-deferredshading-l246) |
| Function | `if` | 255 | [go](#fn-if-l255) |
| Function | `if` | 273 | [go](#fn-if-l273) |
| Function | `FragSSAOOnly` | 335 | [go](#fn-fragssaoonly-l335) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Utils/StencilDeferred.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Utils/StencilDeferred.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-stencil-deferred-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferinput-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-shadows-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l7"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-dynamicscaling-hlsl-l8"></a>
<a id="st-attributes-l10"></a>
<a id="st-varyings-l17"></a>
<a id="fn-vertex-l31"></a>
<a id="fn-if-l45"></a>
<a id="fn-fragwhite-l94"></a>
<a id="st-punctuallightdata-l101"></a>
<a id="fn-unitylightfrompunctuallightdataandworldspaceposition-l113"></a>
<a id="fn-sampleadditionallightcookiedeferred-l146"></a>
<a id="fn-getstencillight-l169"></a>
<a id="fn-deferredshading-l246"></a>
<a id="fn-if-l255"></a>
<a id="fn-if-l273"></a>
<a id="fn-fragssaoonly-l335"></a>
</div>
