---
title: "Shader Viewer - <URP>/ShaderLibrary/ShaderGraphFunctions.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/ShaderGraphFunctions.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 152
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
| Macro | `UNITY_GRAPHFUNCTIONS_LW_INCLUDED` | 2 | [go](#mc-unity-graphfunctions-lw-included-l2) |
| Macro | `SHADERGRAPH_SAMPLE_SCENE_DEPTH` | 4 | [go](#mc-shadergraph-sample-scene-depth-l4) |
| Macro | `SHADERGRAPH_SAMPLE_SCENE_COLOR` | 5 | [go](#mc-shadergraph-sample-scene-color-l5) |
| Macro | `SHADERGRAPH_SAMPLE_SCENE_NORMAL` | 6 | [go](#mc-shadergraph-sample-scene-normal-l6) |
| Macro | `SHADERGRAPH_BAKED_GI` | 7 | [go](#mc-shadergraph-baked-gi-l7) |
| Macro | `SHADERGRAPH_REFLECTION_PROBE` | 8 | [go](#mc-shadergraph-reflection-probe-l8) |
| Macro | `SHADERGRAPH_FOG` | 9 | [go](#mc-shadergraph-fog-l9) |
| Macro | `SHADERGRAPH_AMBIENT_SKY` | 10 | [go](#mc-shadergraph-ambient-sky-l10) |
| Macro | `SHADERGRAPH_AMBIENT_EQUATOR` | 11 | [go](#mc-shadergraph-ambient-equator-l11) |
| Macro | `SHADERGRAPH_AMBIENT_GROUND` | 12 | [go](#mc-shadergraph-ambient-ground-l12) |
| Macro | `SHADERGRAPH_MAIN_LIGHT_DIRECTION` | 13 | [go](#mc-shadergraph-main-light-direction-l13) |
| Macro | `SHADERGRAPH_RENDERER_BOUNDS_MIN` | 14 | [go](#mc-shadergraph-renderer-bounds-min-l14) |
| Macro | `SHADERGRAPH_RENDERER_BOUNDS_MAX` | 15 | [go](#mc-shadergraph-renderer-bounds-max-l15) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl` | 18 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l18) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareOpaqueTexture.hlsl` | 22 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declareopaquetexture-hlsl-l22) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareNormalsTexture.hlsl` | 26 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declarenormalstexture-hlsl-l26) |
| Function | `shadergraph_LWSampleSceneDepth` | 29 | [go](#fn-shadergraph-lwsamplescenedepth-l29) |
| Function | `shadergraph_LWSampleSceneColor` | 38 | [go](#fn-shadergraph-lwsamplescenecolor-l38) |
| Function | `shadergraph_LWSampleSceneNormals` | 47 | [go](#fn-shadergraph-lwsamplescenenormals-l47) |
| Function | `shadergraph_LWBakedGI` | 56 | [go](#fn-shadergraph-lwbakedgi-l56) |
| Function | `shadergraph_LWReflectionProbe` | 85 | [go](#fn-shadergraph-lwreflectionprobe-l85) |
| Function | `shadergraph_LWFog` | 95 | [go](#fn-shadergraph-lwfog-l95) |
| Function | `BuildTangentToWorld` | 111 | [go](#fn-buildtangenttoworld-l111) |
| Function | `shadergraph_URPMainLightDirection` | 132 | [go](#fn-shadergraph-urpmainlightdirection-l132) |
| Function | `shadergraph_RendererBoundsWS_Min` | 137 | [go](#fn-shadergraph-rendererboundsws-min-l137) |
| Function | `shadergraph_RendererBoundsWS_Max` | 142 | [go](#fn-shadergraph-rendererboundsws-max-l142) |
| Include | `Packages/com.unity.shadergraph/ShaderGraphLibrary/Functions.hlsl` | 149 | [go](#in-packages-com-unity-shadergraph-shadergraphlibrary-functions-hlsl-l149) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/ShaderGraphFunctions.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/ShaderGraphFunctions.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-graphfunctions-lw-included-l2"></a>
<a id="mc-shadergraph-sample-scene-depth-l4"></a>
<a id="mc-shadergraph-sample-scene-color-l5"></a>
<a id="mc-shadergraph-sample-scene-normal-l6"></a>
<a id="mc-shadergraph-baked-gi-l7"></a>
<a id="mc-shadergraph-reflection-probe-l8"></a>
<a id="mc-shadergraph-fog-l9"></a>
<a id="mc-shadergraph-ambient-sky-l10"></a>
<a id="mc-shadergraph-ambient-equator-l11"></a>
<a id="mc-shadergraph-ambient-ground-l12"></a>
<a id="mc-shadergraph-main-light-direction-l13"></a>
<a id="mc-shadergraph-renderer-bounds-min-l14"></a>
<a id="mc-shadergraph-renderer-bounds-max-l15"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l18"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declareopaquetexture-hlsl-l22"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declarenormalstexture-hlsl-l26"></a>
<a id="fn-shadergraph-lwsamplescenedepth-l29"></a>
<a id="fn-shadergraph-lwsamplescenecolor-l38"></a>
<a id="fn-shadergraph-lwsamplescenenormals-l47"></a>
<a id="fn-shadergraph-lwbakedgi-l56"></a>
<a id="fn-shadergraph-lwreflectionprobe-l85"></a>
<a id="fn-shadergraph-lwfog-l95"></a>
<a id="fn-buildtangenttoworld-l111"></a>
<a id="fn-shadergraph-urpmainlightdirection-l132"></a>
<a id="fn-shadergraph-rendererboundsws-min-l137"></a>
<a id="fn-shadergraph-rendererboundsws-max-l142"></a>
<a id="in-packages-com-unity-shadergraph-shadergraphlibrary-functions-hlsl-l149"></a>
</div>
