---
title: "Shader Viewer - <URP>/Shaders/Utils/ClusterDeferred.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Utils/ClusterDeferred.hlsl`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 191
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
| Macro | `UNIVERSAL_CLUSTER_DEFERRED` | 2 | [go](#mc-universal-cluster-deferred-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferInput.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferinput-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Shadows.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-shadows-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l7) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/DynamicScaling.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-dynamicscaling-hlsl-l8) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RealtimeLights.hlsl` | 9 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-realtimelights-hlsl-l9) |
| Struct | `Attributes` | 11 | [go](#st-attributes-l11) |
| Struct | `Varyings` | 18 | [go](#st-varyings-l18) |
| Function | `VertexFullScreen` | 26 | [go](#fn-vertexfullscreen-l26) |
| Function | `DeferredLightContribution` | 51 | [go](#fn-deferredlightcontribution-l51) |
| Function | `DeferredShadingClustered` | 86 | [go](#fn-deferredshadingclustered-l86) |
| Function | `if` | 95 | [go](#fn-if-l95) |
| Function | `if` | 107 | [go](#fn-if-l107) |
| Function | `if` | 138 | [go](#fn-if-l138) |
| Function | `if` | 167 | [go](#fn-if-l167) |
| Function | `for` | 175 | [go](#fn-for-l175) |
| Function | `if` | 180 | [go](#fn-if-l180) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Utils/ClusterDeferred.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Utils/ClusterDeferred.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-cluster-deferred-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferinput-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-shadows-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l7"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-dynamicscaling-hlsl-l8"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-realtimelights-hlsl-l9"></a>
<a id="st-attributes-l11"></a>
<a id="st-varyings-l18"></a>
<a id="fn-vertexfullscreen-l26"></a>
<a id="fn-deferredlightcontribution-l51"></a>
<a id="fn-deferredshadingclustered-l86"></a>
<a id="fn-if-l95"></a>
<a id="fn-if-l107"></a>
<a id="fn-if-l138"></a>
<a id="fn-if-l167"></a>
<a id="fn-for-l175"></a>
<a id="fn-if-l180"></a>
</div>
