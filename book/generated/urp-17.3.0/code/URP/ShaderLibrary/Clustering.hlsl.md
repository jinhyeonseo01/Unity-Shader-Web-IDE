---
title: "Shader Viewer - <URP>/ShaderLibrary/Clustering.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/Clustering.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 154
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- include 인덱스: [symbols/includes.md](../../../symbols/includes.md)
- compute 파일 인덱스: [symbols/compute-files.md](../../../symbols/compute-files.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Index

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_CLUSTERING_INCLUDED` | 2 | [go](#mc-universal-clustering-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Input.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-input-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRendering.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrendering-hlsl-l7) |
| Macro | `CLUSTER_HAS_REFLECTION_PROBES` | 9 | [go](#mc-cluster-has-reflection-probes-l9) |
| Macro | `URP_FP_DISABLE_ZBINNING` | 12 | [go](#mc-urp-fp-disable-zbinning-l12) |
| Macro | `URP_FP_DISABLE_TILING` | 13 | [go](#mc-urp-fp-disable-tiling-l13) |
| Struct | `ClusterIterator` | 16 | [go](#st-clusteriterator-l16) |
| Function | `ClusterInit` | 26 | [go](#fn-clusterinit-l26) |
| Function | `if` | 31 | [go](#fn-if-l31) |
| Function | `ClusterNext` | 113 | [go](#fn-clusternext-l113) |
| Function | `while` | 117 | [go](#fn-while-l117) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/Clustering.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/Clustering.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-clustering-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-input-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrendering-hlsl-l7"></a>
<a id="mc-cluster-has-reflection-probes-l9"></a>
<a id="mc-urp-fp-disable-zbinning-l12"></a>
<a id="mc-urp-fp-disable-tiling-l13"></a>
<a id="st-clusteriterator-l16"></a>
<a id="fn-clusterinit-l26"></a>
<a id="fn-if-l31"></a>
<a id="fn-clusternext-l113"></a>
<a id="fn-while-l117"></a>
</div>
