---
title: "Shader Viewer - <URP>/Shaders/Utils/StencilDeferred.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Utils/StencilDeferred.shader`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 434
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
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 75 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l75) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Utils/StencilDeferred.hlsl` | 79 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-utils-stencildeferred-hlsl-l79) |
| Macro | `_LIT` | 124 | [go](#mc-lit-l124) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 139 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l139) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Utils/StencilDeferred.hlsl` | 143 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-utils-stencildeferred-hlsl-l143) |
| Macro | `_SIMPLELIT` | 188 | [go](#mc-simplelit-l188) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 203 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l203) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Utils/StencilDeferred.hlsl` | 207 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-utils-stencildeferred-hlsl-l207) |
| Macro | `_LIT` | 251 | [go](#mc-lit-l251) |
| Macro | `_DIRECTIONAL` | 252 | [go](#mc-directional-l252) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 269 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l269) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Utils/StencilDeferred.hlsl` | 273 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-utils-stencildeferred-hlsl-l273) |
| Macro | `_SIMPLELIT` | 317 | [go](#mc-simplelit-l317) |
| Macro | `_DIRECTIONAL` | 318 | [go](#mc-directional-l318) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 335 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l335) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Utils/StencilDeferred.hlsl` | 339 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-utils-stencildeferred-hlsl-l339) |
| Macro | `_FOG` | 371 | [go](#mc-fog-l371) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 376 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l376) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl` | 377 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l377) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Utils/FogDeferred.hlsl` | 381 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-utils-fogdeferred-hlsl-l381) |
| Macro | `_SSAO_ONLY` | 416 | [go](#mc-ssao-only-l416) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 422 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l422) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Utils/StencilDeferred.hlsl` | 426 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-utils-stencildeferred-hlsl-l426) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Utils/StencilDeferred.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Utils/StencilDeferred.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l75"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-utils-stencildeferred-hlsl-l79"></a>
<a id="mc-lit-l124"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l139"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-utils-stencildeferred-hlsl-l143"></a>
<a id="mc-simplelit-l188"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l203"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-utils-stencildeferred-hlsl-l207"></a>
<a id="mc-lit-l251"></a>
<a id="mc-directional-l252"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l269"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-utils-stencildeferred-hlsl-l273"></a>
<a id="mc-simplelit-l317"></a>
<a id="mc-directional-l318"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l335"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-utils-stencildeferred-hlsl-l339"></a>
<a id="mc-fog-l371"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l376"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l377"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-utils-fogdeferred-hlsl-l381"></a>
<a id="mc-ssao-only-l416"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l422"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-utils-stencildeferred-hlsl-l426"></a>
</div>
