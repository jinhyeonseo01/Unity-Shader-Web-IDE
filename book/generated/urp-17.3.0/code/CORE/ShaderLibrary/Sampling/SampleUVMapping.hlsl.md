---
title: "Shader Viewer - <CORE>/ShaderLibrary/Sampling/SampleUVMapping.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/Sampling/SampleUVMapping.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 76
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
| Macro | `__SAMPLEUVMAPPING_HLSL__` | 5 | [go](#mc-sampleuvmapping-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/NormalSurfaceGradient.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-normalsurfacegradient-hlsl-l7) |
| Macro | `UV_MAPPING_UVSET` | 9 | [go](#mc-uv-mapping-uvset-l9) |
| Macro | `UV_MAPPING_PLANAR` | 10 | [go](#mc-uv-mapping-planar-l10) |
| Macro | `UV_MAPPING_TRIPLANAR` | 11 | [go](#mc-uv-mapping-triplanar-l11) |
| Struct | `UVMapping` | 13 | [go](#st-uvmapping-l13) |
| Macro | `ADD_FUNC_SUFFIX` | 38 | [go](#mc-add-func-suffix-l38) |
| Macro | `SAMPLE_TEXTURE_FUNC` | 39 | [go](#mc-sample-texture-func-l39) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Sampling/SampleUVMappingInternal.hlsl` | 40 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-sampling-sampleuvmappinginternal-hlsl-l40) |
| Macro | `ADD_FUNC_SUFFIX` | 45 | [go](#mc-add-func-suffix-l45) |
| Macro | `SAMPLE_TEXTURE_FUNC` | 46 | [go](#mc-sample-texture-func-l46) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Sampling/SampleUVMappingInternal.hlsl` | 47 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-sampling-sampleuvmappinginternal-hlsl-l47) |
| Macro | `ADD_FUNC_SUFFIX` | 52 | [go](#mc-add-func-suffix-l52) |
| Macro | `SAMPLE_TEXTURE_FUNC` | 53 | [go](#mc-sample-texture-func-l53) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Sampling/SampleUVMappingInternal.hlsl` | 54 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-sampling-sampleuvmappinginternal-hlsl-l54) |
| Macro | `SAMPLE_UVMAPPING_TEXTURE2D` | 59 | [go](#mc-sample-uvmapping-texture2d-l59) |
| Macro | `SAMPLE_UVMAPPING_TEXTURE2D_LOD` | 60 | [go](#mc-sample-uvmapping-texture2d-lod-l60) |
| Macro | `SAMPLE_UVMAPPING_TEXTURE2D_BIAS` | 61 | [go](#mc-sample-uvmapping-texture2d-bias-l61) |
| Macro | `SAMPLE_UVMAPPING_NORMALMAP` | 63 | [go](#mc-sample-uvmapping-normalmap-l63) |
| Macro | `SAMPLE_UVMAPPING_NORMALMAP_LOD` | 64 | [go](#mc-sample-uvmapping-normalmap-lod-l64) |
| Macro | `SAMPLE_UVMAPPING_NORMALMAP_BIAS` | 65 | [go](#mc-sample-uvmapping-normalmap-bias-l65) |
| Macro | `SAMPLE_UVMAPPING_NORMALMAP_AG` | 67 | [go](#mc-sample-uvmapping-normalmap-ag-l67) |
| Macro | `SAMPLE_UVMAPPING_NORMALMAP_AG_LOD` | 68 | [go](#mc-sample-uvmapping-normalmap-ag-lod-l68) |
| Macro | `SAMPLE_UVMAPPING_NORMALMAP_AG_BIAS` | 69 | [go](#mc-sample-uvmapping-normalmap-ag-bias-l69) |
| Macro | `SAMPLE_UVMAPPING_NORMALMAP_RGB` | 71 | [go](#mc-sample-uvmapping-normalmap-rgb-l71) |
| Macro | `SAMPLE_UVMAPPING_NORMALMAP_RGB_LOD` | 72 | [go](#mc-sample-uvmapping-normalmap-rgb-lod-l72) |
| Macro | `SAMPLE_UVMAPPING_NORMALMAP_RGB_BIAS` | 73 | [go](#mc-sample-uvmapping-normalmap-rgb-bias-l73) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/Sampling/SampleUVMapping.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/Sampling/SampleUVMapping.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-sampleuvmapping-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-normalsurfacegradient-hlsl-l7"></a>
<a id="mc-uv-mapping-uvset-l9"></a>
<a id="mc-uv-mapping-planar-l10"></a>
<a id="mc-uv-mapping-triplanar-l11"></a>
<a id="st-uvmapping-l13"></a>
<a id="mc-add-func-suffix-l38"></a>
<a id="mc-sample-texture-func-l39"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-sampling-sampleuvmappinginternal-hlsl-l40"></a>
<a id="mc-add-func-suffix-l45"></a>
<a id="mc-sample-texture-func-l46"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-sampling-sampleuvmappinginternal-hlsl-l47"></a>
<a id="mc-add-func-suffix-l52"></a>
<a id="mc-sample-texture-func-l53"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-sampling-sampleuvmappinginternal-hlsl-l54"></a>
<a id="mc-sample-uvmapping-texture2d-l59"></a>
<a id="mc-sample-uvmapping-texture2d-lod-l60"></a>
<a id="mc-sample-uvmapping-texture2d-bias-l61"></a>
<a id="mc-sample-uvmapping-normalmap-l63"></a>
<a id="mc-sample-uvmapping-normalmap-lod-l64"></a>
<a id="mc-sample-uvmapping-normalmap-bias-l65"></a>
<a id="mc-sample-uvmapping-normalmap-ag-l67"></a>
<a id="mc-sample-uvmapping-normalmap-ag-lod-l68"></a>
<a id="mc-sample-uvmapping-normalmap-ag-bias-l69"></a>
<a id="mc-sample-uvmapping-normalmap-rgb-l71"></a>
<a id="mc-sample-uvmapping-normalmap-rgb-lod-l72"></a>
<a id="mc-sample-uvmapping-normalmap-rgb-bias-l73"></a>
</div>
