---
title: "Shader Viewer - <CORE>/ShaderLibrary/API/WebGPU.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/API/WebGPU.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 157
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
| Macro | `UNITY_UV_STARTS_AT_TOP` | 1 | [go](#mc-unity-uv-starts-at-top-l1) |
| Macro | `UNITY_REVERSED_Z` | 2 | [go](#mc-unity-reversed-z-l2) |
| Macro | `UNITY_NEAR_CLIP_VALUE` | 3 | [go](#mc-unity-near-clip-value-l3) |
| Macro | `UNITY_RAW_FAR_CLIP_VALUE` | 5 | [go](#mc-unity-raw-far-clip-value-l5) |
| Macro | `VERTEXID_SEMANTIC` | 6 | [go](#mc-vertexid-semantic-l6) |
| Macro | `INSTANCEID_SEMANTIC` | 7 | [go](#mc-instanceid-semantic-l7) |
| Macro | `FRONT_FACE_SEMANTIC` | 8 | [go](#mc-front-face-semantic-l8) |
| Macro | `FRONT_FACE_TYPE` | 9 | [go](#mc-front-face-type-l9) |
| Macro | `IS_FRONT_VFACE` | 10 | [go](#mc-is-front-vface-l10) |
| Macro | `CBUFFER_START` | 12 | [go](#mc-cbuffer-start-l12) |
| Macro | `CBUFFER_END` | 13 | [go](#mc-cbuffer-end-l13) |
| Macro | `PLATFORM_SUPPORTS_EXPLICIT_BINDING` | 15 | [go](#mc-platform-supports-explicit-binding-l15) |
| Macro | `PLATFORM_NEEDS_UNORM_UAV_SPECIFIER` | 16 | [go](#mc-platform-needs-unorm-uav-specifier-l16) |
| Macro | `PLATFORM_SUPPORTS_BUFFER_ATOMICS_IN_PIXEL_SHADER` | 17 | [go](#mc-platform-supports-buffer-atomics-in-pixel-shader-l17) |
| Macro | `PLATFORM_SUPPORTS_PRIMITIVE_ID_IN_PIXEL_SHADER` | 18 | [go](#mc-platform-supports-primitive-id-in-pixel-shader-l18) |
| Macro | `UNITY_BRANCH` | 21 | [go](#mc-unity-branch-l21) |
| Macro | `UNITY_FLATTEN` | 22 | [go](#mc-unity-flatten-l22) |
| Macro | `UNITY_UNROLL` | 23 | [go](#mc-unity-unroll-l23) |
| Macro | `UNITY_UNROLLX` | 24 | [go](#mc-unity-unrollx-l24) |
| Macro | `UNITY_LOOP` | 25 | [go](#mc-unity-loop-l25) |
| Macro | `ZERO_INITIALIZE` | 29 | [go](#mc-zero-initialize-l29) |
| Macro | `ZERO_INITIALIZE_ARRAY` | 30 | [go](#mc-zero-initialize-array-l30) |
| Macro | `CALCULATE_TEXTURE2D_LOD` | 34 | [go](#mc-calculate-texture2d-lod-l34) |
| Macro | `TEXTURE2D` | 38 | [go](#mc-texture2d-l38) |
| Macro | `TEXTURE2D_ARRAY` | 39 | [go](#mc-texture2d-array-l39) |
| Macro | `TEXTURECUBE` | 40 | [go](#mc-texturecube-l40) |
| Macro | `TEXTURECUBE_ARRAY` | 41 | [go](#mc-texturecube-array-l41) |
| Macro | `TEXTURE3D` | 42 | [go](#mc-texture3d-l42) |
| Macro | `TEXTURE2D_FLOAT` | 44 | [go](#mc-texture2d-float-l44) |
| Macro | `TEXTURE2D_ARRAY_FLOAT` | 45 | [go](#mc-texture2d-array-float-l45) |
| Macro | `TEXTURECUBE_FLOAT` | 46 | [go](#mc-texturecube-float-l46) |
| Macro | `TEXTURECUBE_ARRAY_FLOAT` | 47 | [go](#mc-texturecube-array-float-l47) |
| Macro | `TEXTURE3D_FLOAT` | 48 | [go](#mc-texture3d-float-l48) |
| Macro | `TEXTURE2D_HALF` | 50 | [go](#mc-texture2d-half-l50) |
| Macro | `TEXTURE2D_ARRAY_HALF` | 51 | [go](#mc-texture2d-array-half-l51) |
| Macro | `TEXTURECUBE_HALF` | 52 | [go](#mc-texturecube-half-l52) |
| Macro | `TEXTURECUBE_ARRAY_HALF` | 53 | [go](#mc-texturecube-array-half-l53) |
| Macro | `TEXTURE3D_HALF` | 54 | [go](#mc-texture3d-half-l54) |
| Macro | `TEXTURE2D_SHADOW` | 56 | [go](#mc-texture2d-shadow-l56) |
| Macro | `TEXTURE2D_ARRAY_SHADOW` | 57 | [go](#mc-texture2d-array-shadow-l57) |
| Macro | `TEXTURECUBE_SHADOW` | 58 | [go](#mc-texturecube-shadow-l58) |
| Macro | `TEXTURECUBE_ARRAY_SHADOW` | 59 | [go](#mc-texturecube-array-shadow-l59) |
| Macro | `TYPED_TEXTURE2D` | 61 | [go](#mc-typed-texture2d-l61) |
| Macro | `TYPED_TEXTURE2D_ARRAY` | 62 | [go](#mc-typed-texture2d-array-l62) |
| Macro | `TYPED_TEXTURE3D` | 63 | [go](#mc-typed-texture3d-l63) |
| Macro | `RW_TEXTURE2D` | 64 | [go](#mc-rw-texture2d-l64) |
| Macro | `RW_TEXTURE2D_ARRAY` | 65 | [go](#mc-rw-texture2d-array-l65) |
| Macro | `RW_TEXTURE3D` | 66 | [go](#mc-rw-texture3d-l66) |
| Macro | `SAMPLER` | 68 | [go](#mc-sampler-l68) |
| Macro | `SAMPLER_CMP` | 69 | [go](#mc-sampler-cmp-l69) |
| Macro | `ASSIGN_SAMPLER` | 70 | [go](#mc-assign-sampler-l70) |
| Macro | `TEXTURE2D_PARAM` | 72 | [go](#mc-texture2d-param-l72) |
| Macro | `TEXTURE2D_ARRAY_PARAM` | 73 | [go](#mc-texture2d-array-param-l73) |
| Macro | `TEXTURECUBE_PARAM` | 74 | [go](#mc-texturecube-param-l74) |
| Macro | `TEXTURECUBE_ARRAY_PARAM` | 75 | [go](#mc-texturecube-array-param-l75) |
| Macro | `TEXTURE3D_PARAM` | 76 | [go](#mc-texture3d-param-l76) |
| Macro | `TEXTURE2D_SHADOW_PARAM` | 78 | [go](#mc-texture2d-shadow-param-l78) |
| Macro | `TEXTURE2D_ARRAY_SHADOW_PARAM` | 79 | [go](#mc-texture2d-array-shadow-param-l79) |
| Macro | `TEXTURECUBE_SHADOW_PARAM` | 80 | [go](#mc-texturecube-shadow-param-l80) |
| Macro | `TEXTURECUBE_ARRAY_SHADOW_PARAM` | 81 | [go](#mc-texturecube-array-shadow-param-l81) |
| Macro | `TEXTURE2D_ARGS` | 83 | [go](#mc-texture2d-args-l83) |
| Macro | `TEXTURE2D_ARRAY_ARGS` | 84 | [go](#mc-texture2d-array-args-l84) |
| Macro | `TEXTURECUBE_ARGS` | 85 | [go](#mc-texturecube-args-l85) |
| Macro | `TEXTURECUBE_ARRAY_ARGS` | 86 | [go](#mc-texturecube-array-args-l86) |
| Macro | `TEXTURE3D_ARGS` | 87 | [go](#mc-texture3d-args-l87) |
| Macro | `TEXTURE2D_SHADOW_ARGS` | 89 | [go](#mc-texture2d-shadow-args-l89) |
| Macro | `TEXTURE2D_ARRAY_SHADOW_ARGS` | 90 | [go](#mc-texture2d-array-shadow-args-l90) |
| Macro | `TEXTURECUBE_SHADOW_ARGS` | 91 | [go](#mc-texturecube-shadow-args-l91) |
| Macro | `TEXTURECUBE_ARRAY_SHADOW_ARGS` | 92 | [go](#mc-texturecube-array-shadow-args-l92) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D` | 94 | [go](#mc-platform-sample-texture2d-l94) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_LOD` | 95 | [go](#mc-platform-sample-texture2d-lod-l95) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_BIAS` | 96 | [go](#mc-platform-sample-texture2d-bias-l96) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_GRAD` | 97 | [go](#mc-platform-sample-texture2d-grad-l97) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_ARRAY` | 98 | [go](#mc-platform-sample-texture2d-array-l98) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD` | 99 | [go](#mc-platform-sample-texture2d-array-lod-l99) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS` | 100 | [go](#mc-platform-sample-texture2d-array-bias-l100) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD` | 101 | [go](#mc-platform-sample-texture2d-array-grad-l101) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE` | 102 | [go](#mc-platform-sample-texturecube-l102) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_LOD` | 103 | [go](#mc-platform-sample-texturecube-lod-l103) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_BIAS` | 104 | [go](#mc-platform-sample-texturecube-bias-l104) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY` | 105 | [go](#mc-platform-sample-texturecube-array-l105) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD` | 106 | [go](#mc-platform-sample-texturecube-array-lod-l106) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS` | 107 | [go](#mc-platform-sample-texturecube-array-bias-l107) |
| Macro | `PLATFORM_SAMPLE_TEXTURE3D` | 108 | [go](#mc-platform-sample-texture3d-l108) |
| Macro | `PLATFORM_SAMPLE_TEXTURE3D_LOD` | 109 | [go](#mc-platform-sample-texture3d-lod-l109) |
| Macro | `SAMPLE_TEXTURE2D` | 111 | [go](#mc-sample-texture2d-l111) |
| Macro | `SAMPLE_TEXTURE2D_LOD` | 112 | [go](#mc-sample-texture2d-lod-l112) |
| Macro | `SAMPLE_TEXTURE2D_BIAS` | 113 | [go](#mc-sample-texture2d-bias-l113) |
| Macro | `SAMPLE_TEXTURE2D_GRAD` | 114 | [go](#mc-sample-texture2d-grad-l114) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY` | 115 | [go](#mc-sample-texture2d-array-l115) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_LOD` | 116 | [go](#mc-sample-texture2d-array-lod-l116) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_BIAS` | 117 | [go](#mc-sample-texture2d-array-bias-l117) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_GRAD` | 118 | [go](#mc-sample-texture2d-array-grad-l118) |
| Macro | `SAMPLE_TEXTURECUBE` | 119 | [go](#mc-sample-texturecube-l119) |
| Macro | `SAMPLE_TEXTURECUBE_LOD` | 120 | [go](#mc-sample-texturecube-lod-l120) |
| Macro | `SAMPLE_TEXTURECUBE_BIAS` | 121 | [go](#mc-sample-texturecube-bias-l121) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY` | 122 | [go](#mc-sample-texturecube-array-l122) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY_LOD` | 123 | [go](#mc-sample-texturecube-array-lod-l123) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY_BIAS` | 124 | [go](#mc-sample-texturecube-array-bias-l124) |
| Macro | `SAMPLE_TEXTURE3D` | 125 | [go](#mc-sample-texture3d-l125) |
| Macro | `SAMPLE_TEXTURE3D_LOD` | 126 | [go](#mc-sample-texture3d-lod-l126) |
| Macro | `SAMPLE_TEXTURE2D_SHADOW` | 128 | [go](#mc-sample-texture2d-shadow-l128) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_SHADOW` | 129 | [go](#mc-sample-texture2d-array-shadow-l129) |
| Macro | `SAMPLE_TEXTURECUBE_SHADOW` | 130 | [go](#mc-sample-texturecube-shadow-l130) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY_SHADOW` | 131 | [go](#mc-sample-texturecube-array-shadow-l131) |
| Macro | `SAMPLE_DEPTH_TEXTURE` | 133 | [go](#mc-sample-depth-texture-l133) |
| Macro | `SAMPLE_DEPTH_TEXTURE_LOD` | 134 | [go](#mc-sample-depth-texture-lod-l134) |
| Macro | `LOAD_TEXTURE2D` | 136 | [go](#mc-load-texture2d-l136) |
| Macro | `LOAD_TEXTURE2D_LOD` | 137 | [go](#mc-load-texture2d-lod-l137) |
| Macro | `LOAD_TEXTURE2D_MSAA` | 138 | [go](#mc-load-texture2d-msaa-l138) |
| Macro | `LOAD_TEXTURE2D_ARRAY` | 139 | [go](#mc-load-texture2d-array-l139) |
| Macro | `LOAD_TEXTURE2D_ARRAY_MSAA` | 140 | [go](#mc-load-texture2d-array-msaa-l140) |
| Macro | `LOAD_TEXTURE2D_ARRAY_LOD` | 141 | [go](#mc-load-texture2d-array-lod-l141) |
| Macro | `LOAD_TEXTURE3D` | 142 | [go](#mc-load-texture3d-l142) |
| Macro | `LOAD_TEXTURE3D_LOD` | 143 | [go](#mc-load-texture3d-lod-l143) |
| Macro | `PLATFORM_SUPPORT_GATHER` | 145 | [go](#mc-platform-support-gather-l145) |
| Macro | `GATHER_TEXTURE2D` | 146 | [go](#mc-gather-texture2d-l146) |
| Macro | `GATHER_TEXTURE2D_ARRAY` | 147 | [go](#mc-gather-texture2d-array-l147) |
| Macro | `GATHER_TEXTURECUBE` | 148 | [go](#mc-gather-texturecube-l148) |
| Macro | `GATHER_TEXTURECUBE_ARRAY` | 149 | [go](#mc-gather-texturecube-array-l149) |
| Macro | `GATHER_RED_TEXTURE2D` | 150 | [go](#mc-gather-red-texture2d-l150) |
| Macro | `GATHER_GREEN_TEXTURE2D` | 151 | [go](#mc-gather-green-texture2d-l151) |
| Macro | `GATHER_BLUE_TEXTURE2D` | 152 | [go](#mc-gather-blue-texture2d-l152) |
| Macro | `GATHER_ALPHA_TEXTURE2D` | 153 | [go](#mc-gather-alpha-texture2d-l153) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/API/WebGPU.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/API/WebGPU.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-uv-starts-at-top-l1"></a>
<a id="mc-unity-reversed-z-l2"></a>
<a id="mc-unity-near-clip-value-l3"></a>
<a id="mc-unity-raw-far-clip-value-l5"></a>
<a id="mc-vertexid-semantic-l6"></a>
<a id="mc-instanceid-semantic-l7"></a>
<a id="mc-front-face-semantic-l8"></a>
<a id="mc-front-face-type-l9"></a>
<a id="mc-is-front-vface-l10"></a>
<a id="mc-cbuffer-start-l12"></a>
<a id="mc-cbuffer-end-l13"></a>
<a id="mc-platform-supports-explicit-binding-l15"></a>
<a id="mc-platform-needs-unorm-uav-specifier-l16"></a>
<a id="mc-platform-supports-buffer-atomics-in-pixel-shader-l17"></a>
<a id="mc-platform-supports-primitive-id-in-pixel-shader-l18"></a>
<a id="mc-unity-branch-l21"></a>
<a id="mc-unity-flatten-l22"></a>
<a id="mc-unity-unroll-l23"></a>
<a id="mc-unity-unrollx-l24"></a>
<a id="mc-unity-loop-l25"></a>
<a id="mc-zero-initialize-l29"></a>
<a id="mc-zero-initialize-array-l30"></a>
<a id="mc-calculate-texture2d-lod-l34"></a>
<a id="mc-texture2d-l38"></a>
<a id="mc-texture2d-array-l39"></a>
<a id="mc-texturecube-l40"></a>
<a id="mc-texturecube-array-l41"></a>
<a id="mc-texture3d-l42"></a>
<a id="mc-texture2d-float-l44"></a>
<a id="mc-texture2d-array-float-l45"></a>
<a id="mc-texturecube-float-l46"></a>
<a id="mc-texturecube-array-float-l47"></a>
<a id="mc-texture3d-float-l48"></a>
<a id="mc-texture2d-half-l50"></a>
<a id="mc-texture2d-array-half-l51"></a>
<a id="mc-texturecube-half-l52"></a>
<a id="mc-texturecube-array-half-l53"></a>
<a id="mc-texture3d-half-l54"></a>
<a id="mc-texture2d-shadow-l56"></a>
<a id="mc-texture2d-array-shadow-l57"></a>
<a id="mc-texturecube-shadow-l58"></a>
<a id="mc-texturecube-array-shadow-l59"></a>
<a id="mc-typed-texture2d-l61"></a>
<a id="mc-typed-texture2d-array-l62"></a>
<a id="mc-typed-texture3d-l63"></a>
<a id="mc-rw-texture2d-l64"></a>
<a id="mc-rw-texture2d-array-l65"></a>
<a id="mc-rw-texture3d-l66"></a>
<a id="mc-sampler-l68"></a>
<a id="mc-sampler-cmp-l69"></a>
<a id="mc-assign-sampler-l70"></a>
<a id="mc-texture2d-param-l72"></a>
<a id="mc-texture2d-array-param-l73"></a>
<a id="mc-texturecube-param-l74"></a>
<a id="mc-texturecube-array-param-l75"></a>
<a id="mc-texture3d-param-l76"></a>
<a id="mc-texture2d-shadow-param-l78"></a>
<a id="mc-texture2d-array-shadow-param-l79"></a>
<a id="mc-texturecube-shadow-param-l80"></a>
<a id="mc-texturecube-array-shadow-param-l81"></a>
<a id="mc-texture2d-args-l83"></a>
<a id="mc-texture2d-array-args-l84"></a>
<a id="mc-texturecube-args-l85"></a>
<a id="mc-texturecube-array-args-l86"></a>
<a id="mc-texture3d-args-l87"></a>
<a id="mc-texture2d-shadow-args-l89"></a>
<a id="mc-texture2d-array-shadow-args-l90"></a>
<a id="mc-texturecube-shadow-args-l91"></a>
<a id="mc-texturecube-array-shadow-args-l92"></a>
<a id="mc-platform-sample-texture2d-l94"></a>
<a id="mc-platform-sample-texture2d-lod-l95"></a>
<a id="mc-platform-sample-texture2d-bias-l96"></a>
<a id="mc-platform-sample-texture2d-grad-l97"></a>
<a id="mc-platform-sample-texture2d-array-l98"></a>
<a id="mc-platform-sample-texture2d-array-lod-l99"></a>
<a id="mc-platform-sample-texture2d-array-bias-l100"></a>
<a id="mc-platform-sample-texture2d-array-grad-l101"></a>
<a id="mc-platform-sample-texturecube-l102"></a>
<a id="mc-platform-sample-texturecube-lod-l103"></a>
<a id="mc-platform-sample-texturecube-bias-l104"></a>
<a id="mc-platform-sample-texturecube-array-l105"></a>
<a id="mc-platform-sample-texturecube-array-lod-l106"></a>
<a id="mc-platform-sample-texturecube-array-bias-l107"></a>
<a id="mc-platform-sample-texture3d-l108"></a>
<a id="mc-platform-sample-texture3d-lod-l109"></a>
<a id="mc-sample-texture2d-l111"></a>
<a id="mc-sample-texture2d-lod-l112"></a>
<a id="mc-sample-texture2d-bias-l113"></a>
<a id="mc-sample-texture2d-grad-l114"></a>
<a id="mc-sample-texture2d-array-l115"></a>
<a id="mc-sample-texture2d-array-lod-l116"></a>
<a id="mc-sample-texture2d-array-bias-l117"></a>
<a id="mc-sample-texture2d-array-grad-l118"></a>
<a id="mc-sample-texturecube-l119"></a>
<a id="mc-sample-texturecube-lod-l120"></a>
<a id="mc-sample-texturecube-bias-l121"></a>
<a id="mc-sample-texturecube-array-l122"></a>
<a id="mc-sample-texturecube-array-lod-l123"></a>
<a id="mc-sample-texturecube-array-bias-l124"></a>
<a id="mc-sample-texture3d-l125"></a>
<a id="mc-sample-texture3d-lod-l126"></a>
<a id="mc-sample-texture2d-shadow-l128"></a>
<a id="mc-sample-texture2d-array-shadow-l129"></a>
<a id="mc-sample-texturecube-shadow-l130"></a>
<a id="mc-sample-texturecube-array-shadow-l131"></a>
<a id="mc-sample-depth-texture-l133"></a>
<a id="mc-sample-depth-texture-lod-l134"></a>
<a id="mc-load-texture2d-l136"></a>
<a id="mc-load-texture2d-lod-l137"></a>
<a id="mc-load-texture2d-msaa-l138"></a>
<a id="mc-load-texture2d-array-l139"></a>
<a id="mc-load-texture2d-array-msaa-l140"></a>
<a id="mc-load-texture2d-array-lod-l141"></a>
<a id="mc-load-texture3d-l142"></a>
<a id="mc-load-texture3d-lod-l143"></a>
<a id="mc-platform-support-gather-l145"></a>
<a id="mc-gather-texture2d-l146"></a>
<a id="mc-gather-texture2d-array-l147"></a>
<a id="mc-gather-texturecube-l148"></a>
<a id="mc-gather-texturecube-array-l149"></a>
<a id="mc-gather-red-texture2d-l150"></a>
<a id="mc-gather-green-texture2d-l151"></a>
<a id="mc-gather-blue-texture2d-l152"></a>
<a id="mc-gather-alpha-texture2d-l153"></a>
</div>
