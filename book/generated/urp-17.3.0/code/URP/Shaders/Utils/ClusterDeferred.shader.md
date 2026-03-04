---
title: "Shader Viewer - <URP>/Shaders/Utils/ClusterDeferred.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Utils/ClusterDeferred.shader`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 188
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
| Macro | `_CLUSTER_LIGHT_LOOP` | 55 | [go](#mc-cluster-light-loop-l55) |
| Macro | `_LIT` | 56 | [go](#mc-lit-l56) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 71 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l71) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Utils/ClusterDeferred.hlsl` | 75 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-utils-clusterdeferred-hlsl-l75) |
| Macro | `_CLUSTER_LIGHT_LOOP` | 118 | [go](#mc-cluster-light-loop-l118) |
| Macro | `_SIMPLELIT` | 119 | [go](#mc-simplelit-l119) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 134 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l134) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Utils/ClusterDeferred.hlsl` | 138 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-utils-clusterdeferred-hlsl-l138) |
| Macro | `_FOG` | 170 | [go](#mc-fog-l170) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 175 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l175) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl` | 176 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l176) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Utils/FogDeferred.hlsl` | 180 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-utils-fogdeferred-hlsl-l180) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Utils/ClusterDeferred.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Utils/ClusterDeferred.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-cluster-light-loop-l55"></a>
<a id="mc-lit-l56"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l71"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-utils-clusterdeferred-hlsl-l75"></a>
<a id="mc-cluster-light-loop-l118"></a>
<a id="mc-simplelit-l119"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l134"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-utils-clusterdeferred-hlsl-l138"></a>
<a id="mc-fog-l170"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l175"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l176"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-utils-fogdeferred-hlsl-l180"></a>
</div>
