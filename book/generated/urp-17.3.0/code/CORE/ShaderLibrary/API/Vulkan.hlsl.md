---
title: "Shader Viewer - <CORE>/ShaderLibrary/API/Vulkan.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/API/Vulkan.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 184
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
| Macro | `UNITY_UV_STARTS_AT_TOP` | 4 | [go](#mc-unity-uv-starts-at-top-l4) |
| Macro | `UNITY_REVERSED_Z` | 5 | [go](#mc-unity-reversed-z-l5) |
| Macro | `UNITY_NEAR_CLIP_VALUE` | 6 | [go](#mc-unity-near-clip-value-l6) |
| Macro | `UNITY_RAW_FAR_CLIP_VALUE` | 8 | [go](#mc-unity-raw-far-clip-value-l8) |
| Macro | `VERTEXID_SEMANTIC` | 9 | [go](#mc-vertexid-semantic-l9) |
| Macro | `INSTANCEID_SEMANTIC` | 10 | [go](#mc-instanceid-semantic-l10) |
| Macro | `FRONT_FACE_SEMANTIC` | 11 | [go](#mc-front-face-semantic-l11) |
| Macro | `FRONT_FACE_TYPE` | 12 | [go](#mc-front-face-type-l12) |
| Macro | `IS_FRONT_VFACE` | 13 | [go](#mc-is-front-vface-l13) |
| Macro | `CBUFFER_START` | 15 | [go](#mc-cbuffer-start-l15) |
| Macro | `CBUFFER_END` | 16 | [go](#mc-cbuffer-end-l16) |
| Macro | `PLATFORM_SUPPORTS_EXPLICIT_BINDING` | 18 | [go](#mc-platform-supports-explicit-binding-l18) |
| Macro | `PLATFORM_NEEDS_UNORM_UAV_SPECIFIER` | 19 | [go](#mc-platform-needs-unorm-uav-specifier-l19) |
| Macro | `PLATFORM_SUPPORTS_BUFFER_ATOMICS_IN_PIXEL_SHADER` | 20 | [go](#mc-platform-supports-buffer-atomics-in-pixel-shader-l20) |
| Macro | `PLATFORM_SUPPORTS_PRIMITIVE_ID_IN_PIXEL_SHADER` | 21 | [go](#mc-platform-supports-primitive-id-in-pixel-shader-l21) |
| Macro | `UNITY_BRANCH` | 24 | [go](#mc-unity-branch-l24) |
| Macro | `UNITY_FLATTEN` | 25 | [go](#mc-unity-flatten-l25) |
| Macro | `UNITY_UNROLL` | 26 | [go](#mc-unity-unroll-l26) |
| Macro | `UNITY_UNROLLX` | 27 | [go](#mc-unity-unrollx-l27) |
| Macro | `UNITY_LOOP` | 28 | [go](#mc-unity-loop-l28) |
| Macro | `ZERO_INITIALIZE` | 32 | [go](#mc-zero-initialize-l32) |
| Macro | `ZERO_INITIALIZE_ARRAY` | 33 | [go](#mc-zero-initialize-array-l33) |
| Macro | `CALCULATE_TEXTURE2D_LOD` | 37 | [go](#mc-calculate-texture2d-lod-l37) |
| Macro | `TEXTURE2D` | 41 | [go](#mc-texture2d-l41) |
| Macro | `TEXTURE2D_ARRAY` | 42 | [go](#mc-texture2d-array-l42) |
| Macro | `TEXTURECUBE` | 43 | [go](#mc-texturecube-l43) |
| Macro | `TEXTURECUBE_ARRAY` | 44 | [go](#mc-texturecube-array-l44) |
| Macro | `TEXTURE3D` | 45 | [go](#mc-texture3d-l45) |
| Macro | `TEXTURE2D_FLOAT` | 47 | [go](#mc-texture2d-float-l47) |
| Macro | `TEXTURE2D_ARRAY_FLOAT` | 48 | [go](#mc-texture2d-array-float-l48) |
| Macro | `TEXTURECUBE_FLOAT` | 49 | [go](#mc-texturecube-float-l49) |
| Macro | `TEXTURECUBE_ARRAY_FLOAT` | 50 | [go](#mc-texturecube-array-float-l50) |
| Macro | `TEXTURE3D_FLOAT` | 51 | [go](#mc-texture3d-float-l51) |
| Macro | `TEXTURE2D_HALF` | 53 | [go](#mc-texture2d-half-l53) |
| Macro | `TEXTURE2D_ARRAY_HALF` | 54 | [go](#mc-texture2d-array-half-l54) |
| Macro | `TEXTURECUBE_HALF` | 55 | [go](#mc-texturecube-half-l55) |
| Macro | `TEXTURECUBE_ARRAY_HALF` | 56 | [go](#mc-texturecube-array-half-l56) |
| Macro | `TEXTURE3D_HALF` | 57 | [go](#mc-texture3d-half-l57) |
| Macro | `TEXTURE2D_SHADOW` | 59 | [go](#mc-texture2d-shadow-l59) |
| Macro | `TEXTURE2D_ARRAY_SHADOW` | 60 | [go](#mc-texture2d-array-shadow-l60) |
| Macro | `TEXTURECUBE_SHADOW` | 61 | [go](#mc-texturecube-shadow-l61) |
| Macro | `TEXTURECUBE_ARRAY_SHADOW` | 62 | [go](#mc-texturecube-array-shadow-l62) |
| Macro | `TYPED_TEXTURE2D` | 64 | [go](#mc-typed-texture2d-l64) |
| Macro | `TYPED_TEXTURE2D_ARRAY` | 65 | [go](#mc-typed-texture2d-array-l65) |
| Macro | `TYPED_TEXTURE3D` | 66 | [go](#mc-typed-texture3d-l66) |
| Macro | `RW_TEXTURE2D` | 67 | [go](#mc-rw-texture2d-l67) |
| Macro | `RW_TEXTURE2D_ARRAY` | 68 | [go](#mc-rw-texture2d-array-l68) |
| Macro | `RW_TEXTURE3D` | 69 | [go](#mc-rw-texture3d-l69) |
| Macro | `SAMPLER` | 71 | [go](#mc-sampler-l71) |
| Macro | `SAMPLER_CMP` | 72 | [go](#mc-sampler-cmp-l72) |
| Macro | `ASSIGN_SAMPLER` | 73 | [go](#mc-assign-sampler-l73) |
| Macro | `TEXTURE2D_PARAM` | 75 | [go](#mc-texture2d-param-l75) |
| Macro | `TEXTURE2D_ARRAY_PARAM` | 76 | [go](#mc-texture2d-array-param-l76) |
| Macro | `TEXTURECUBE_PARAM` | 77 | [go](#mc-texturecube-param-l77) |
| Macro | `TEXTURECUBE_ARRAY_PARAM` | 78 | [go](#mc-texturecube-array-param-l78) |
| Macro | `TEXTURE3D_PARAM` | 79 | [go](#mc-texture3d-param-l79) |
| Macro | `TEXTURE2D_SHADOW_PARAM` | 81 | [go](#mc-texture2d-shadow-param-l81) |
| Macro | `TEXTURE2D_ARRAY_SHADOW_PARAM` | 82 | [go](#mc-texture2d-array-shadow-param-l82) |
| Macro | `TEXTURECUBE_SHADOW_PARAM` | 83 | [go](#mc-texturecube-shadow-param-l83) |
| Macro | `TEXTURECUBE_ARRAY_SHADOW_PARAM` | 84 | [go](#mc-texturecube-array-shadow-param-l84) |
| Macro | `TEXTURE2D_ARGS` | 86 | [go](#mc-texture2d-args-l86) |
| Macro | `TEXTURE2D_ARRAY_ARGS` | 87 | [go](#mc-texture2d-array-args-l87) |
| Macro | `TEXTURECUBE_ARGS` | 88 | [go](#mc-texturecube-args-l88) |
| Macro | `TEXTURECUBE_ARRAY_ARGS` | 89 | [go](#mc-texturecube-array-args-l89) |
| Macro | `TEXTURE3D_ARGS` | 90 | [go](#mc-texture3d-args-l90) |
| Macro | `TEXTURE2D_SHADOW_ARGS` | 92 | [go](#mc-texture2d-shadow-args-l92) |
| Macro | `TEXTURE2D_ARRAY_SHADOW_ARGS` | 93 | [go](#mc-texture2d-array-shadow-args-l93) |
| Macro | `TEXTURECUBE_SHADOW_ARGS` | 94 | [go](#mc-texturecube-shadow-args-l94) |
| Macro | `TEXTURECUBE_ARRAY_SHADOW_ARGS` | 95 | [go](#mc-texturecube-array-shadow-args-l95) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D` | 97 | [go](#mc-platform-sample-texture2d-l97) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_LOD` | 98 | [go](#mc-platform-sample-texture2d-lod-l98) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_BIAS` | 99 | [go](#mc-platform-sample-texture2d-bias-l99) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_GRAD` | 100 | [go](#mc-platform-sample-texture2d-grad-l100) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_ARRAY` | 101 | [go](#mc-platform-sample-texture2d-array-l101) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD` | 102 | [go](#mc-platform-sample-texture2d-array-lod-l102) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS` | 103 | [go](#mc-platform-sample-texture2d-array-bias-l103) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD` | 104 | [go](#mc-platform-sample-texture2d-array-grad-l104) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE` | 105 | [go](#mc-platform-sample-texturecube-l105) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_LOD` | 106 | [go](#mc-platform-sample-texturecube-lod-l106) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_BIAS` | 107 | [go](#mc-platform-sample-texturecube-bias-l107) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY` | 108 | [go](#mc-platform-sample-texturecube-array-l108) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD` | 109 | [go](#mc-platform-sample-texturecube-array-lod-l109) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS` | 110 | [go](#mc-platform-sample-texturecube-array-bias-l110) |
| Macro | `PLATFORM_SAMPLE_TEXTURE3D` | 111 | [go](#mc-platform-sample-texture3d-l111) |
| Macro | `PLATFORM_SAMPLE_TEXTURE3D_LOD` | 112 | [go](#mc-platform-sample-texture3d-lod-l112) |
| Macro | `SAMPLE_TEXTURE2D` | 114 | [go](#mc-sample-texture2d-l114) |
| Macro | `SAMPLE_TEXTURE2D_LOD` | 115 | [go](#mc-sample-texture2d-lod-l115) |
| Macro | `SAMPLE_TEXTURE2D_BIAS` | 116 | [go](#mc-sample-texture2d-bias-l116) |
| Macro | `SAMPLE_TEXTURE2D_GRAD` | 117 | [go](#mc-sample-texture2d-grad-l117) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY` | 118 | [go](#mc-sample-texture2d-array-l118) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_LOD` | 119 | [go](#mc-sample-texture2d-array-lod-l119) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_BIAS` | 120 | [go](#mc-sample-texture2d-array-bias-l120) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_GRAD` | 121 | [go](#mc-sample-texture2d-array-grad-l121) |
| Macro | `SAMPLE_TEXTURECUBE` | 122 | [go](#mc-sample-texturecube-l122) |
| Macro | `SAMPLE_TEXTURECUBE_LOD` | 123 | [go](#mc-sample-texturecube-lod-l123) |
| Macro | `SAMPLE_TEXTURECUBE_BIAS` | 124 | [go](#mc-sample-texturecube-bias-l124) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY` | 125 | [go](#mc-sample-texturecube-array-l125) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY_LOD` | 126 | [go](#mc-sample-texturecube-array-lod-l126) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY_BIAS` | 127 | [go](#mc-sample-texturecube-array-bias-l127) |
| Macro | `SAMPLE_TEXTURE3D` | 128 | [go](#mc-sample-texture3d-l128) |
| Macro | `SAMPLE_TEXTURE3D_LOD` | 129 | [go](#mc-sample-texture3d-lod-l129) |
| Macro | `SAMPLE_TEXTURE2D_SHADOW` | 131 | [go](#mc-sample-texture2d-shadow-l131) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_SHADOW` | 132 | [go](#mc-sample-texture2d-array-shadow-l132) |
| Macro | `SAMPLE_TEXTURECUBE_SHADOW` | 133 | [go](#mc-sample-texturecube-shadow-l133) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY_SHADOW` | 134 | [go](#mc-sample-texturecube-array-shadow-l134) |
| Macro | `SAMPLE_DEPTH_TEXTURE` | 136 | [go](#mc-sample-depth-texture-l136) |
| Macro | `SAMPLE_DEPTH_TEXTURE_LOD` | 137 | [go](#mc-sample-depth-texture-lod-l137) |
| Macro | `LOAD_TEXTURE2D` | 139 | [go](#mc-load-texture2d-l139) |
| Macro | `LOAD_TEXTURE2D_LOD` | 140 | [go](#mc-load-texture2d-lod-l140) |
| Macro | `LOAD_TEXTURE2D_MSAA` | 141 | [go](#mc-load-texture2d-msaa-l141) |
| Macro | `LOAD_TEXTURE2D_ARRAY` | 142 | [go](#mc-load-texture2d-array-l142) |
| Macro | `LOAD_TEXTURE2D_ARRAY_MSAA` | 143 | [go](#mc-load-texture2d-array-msaa-l143) |
| Macro | `LOAD_TEXTURE2D_ARRAY_LOD` | 144 | [go](#mc-load-texture2d-array-lod-l144) |
| Macro | `LOAD_TEXTURE3D` | 145 | [go](#mc-load-texture3d-l145) |
| Macro | `LOAD_TEXTURE3D_LOD` | 146 | [go](#mc-load-texture3d-lod-l146) |
| Macro | `PLATFORM_SUPPORT_GATHER` | 148 | [go](#mc-platform-support-gather-l148) |
| Macro | `GATHER_TEXTURE2D` | 149 | [go](#mc-gather-texture2d-l149) |
| Macro | `GATHER_TEXTURE2D_ARRAY` | 150 | [go](#mc-gather-texture2d-array-l150) |
| Macro | `GATHER_TEXTURECUBE` | 151 | [go](#mc-gather-texturecube-l151) |
| Macro | `GATHER_TEXTURECUBE_ARRAY` | 152 | [go](#mc-gather-texturecube-array-l152) |
| Macro | `GATHER_RED_TEXTURE2D` | 153 | [go](#mc-gather-red-texture2d-l153) |
| Macro | `GATHER_GREEN_TEXTURE2D` | 154 | [go](#mc-gather-green-texture2d-l154) |
| Macro | `GATHER_BLUE_TEXTURE2D` | 155 | [go](#mc-gather-blue-texture2d-l155) |
| Macro | `GATHER_ALPHA_TEXTURE2D` | 156 | [go](#mc-gather-alpha-texture2d-l156) |
| Macro | `PLATFORM_SUPPORTS_NATIVE_RENDERPASS` | 158 | [go](#mc-platform-supports-native-renderpass-l158) |
| Macro | `UNITY_DISPLAY_ORIENTATION_PRETRANSFORM` | 167 | [go](#mc-unity-display-orientation-pretransform-l167) |
| Macro | `UNITY_DISPLAY_ORIENTATION_PRETRANSFORM_0` | 168 | [go](#mc-unity-display-orientation-pretransform-0-l168) |
| Macro | `UNITY_DISPLAY_ORIENTATION_PRETRANSFORM_90` | 169 | [go](#mc-unity-display-orientation-pretransform-90-l169) |
| Macro | `UNITY_DISPLAY_ORIENTATION_PRETRANSFORM_180` | 170 | [go](#mc-unity-display-orientation-pretransform-180-l170) |
| Macro | `UNITY_DISPLAY_ORIENTATION_PRETRANSFORM_270` | 171 | [go](#mc-unity-display-orientation-pretransform-270-l171) |
| Function | `ApplyPretransformRotation` | 172 | [go](#fn-applypretransformrotation-l172) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/API/Vulkan.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/API/Vulkan.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-uv-starts-at-top-l4"></a>
<a id="mc-unity-reversed-z-l5"></a>
<a id="mc-unity-near-clip-value-l6"></a>
<a id="mc-unity-raw-far-clip-value-l8"></a>
<a id="mc-vertexid-semantic-l9"></a>
<a id="mc-instanceid-semantic-l10"></a>
<a id="mc-front-face-semantic-l11"></a>
<a id="mc-front-face-type-l12"></a>
<a id="mc-is-front-vface-l13"></a>
<a id="mc-cbuffer-start-l15"></a>
<a id="mc-cbuffer-end-l16"></a>
<a id="mc-platform-supports-explicit-binding-l18"></a>
<a id="mc-platform-needs-unorm-uav-specifier-l19"></a>
<a id="mc-platform-supports-buffer-atomics-in-pixel-shader-l20"></a>
<a id="mc-platform-supports-primitive-id-in-pixel-shader-l21"></a>
<a id="mc-unity-branch-l24"></a>
<a id="mc-unity-flatten-l25"></a>
<a id="mc-unity-unroll-l26"></a>
<a id="mc-unity-unrollx-l27"></a>
<a id="mc-unity-loop-l28"></a>
<a id="mc-zero-initialize-l32"></a>
<a id="mc-zero-initialize-array-l33"></a>
<a id="mc-calculate-texture2d-lod-l37"></a>
<a id="mc-texture2d-l41"></a>
<a id="mc-texture2d-array-l42"></a>
<a id="mc-texturecube-l43"></a>
<a id="mc-texturecube-array-l44"></a>
<a id="mc-texture3d-l45"></a>
<a id="mc-texture2d-float-l47"></a>
<a id="mc-texture2d-array-float-l48"></a>
<a id="mc-texturecube-float-l49"></a>
<a id="mc-texturecube-array-float-l50"></a>
<a id="mc-texture3d-float-l51"></a>
<a id="mc-texture2d-half-l53"></a>
<a id="mc-texture2d-array-half-l54"></a>
<a id="mc-texturecube-half-l55"></a>
<a id="mc-texturecube-array-half-l56"></a>
<a id="mc-texture3d-half-l57"></a>
<a id="mc-texture2d-shadow-l59"></a>
<a id="mc-texture2d-array-shadow-l60"></a>
<a id="mc-texturecube-shadow-l61"></a>
<a id="mc-texturecube-array-shadow-l62"></a>
<a id="mc-typed-texture2d-l64"></a>
<a id="mc-typed-texture2d-array-l65"></a>
<a id="mc-typed-texture3d-l66"></a>
<a id="mc-rw-texture2d-l67"></a>
<a id="mc-rw-texture2d-array-l68"></a>
<a id="mc-rw-texture3d-l69"></a>
<a id="mc-sampler-l71"></a>
<a id="mc-sampler-cmp-l72"></a>
<a id="mc-assign-sampler-l73"></a>
<a id="mc-texture2d-param-l75"></a>
<a id="mc-texture2d-array-param-l76"></a>
<a id="mc-texturecube-param-l77"></a>
<a id="mc-texturecube-array-param-l78"></a>
<a id="mc-texture3d-param-l79"></a>
<a id="mc-texture2d-shadow-param-l81"></a>
<a id="mc-texture2d-array-shadow-param-l82"></a>
<a id="mc-texturecube-shadow-param-l83"></a>
<a id="mc-texturecube-array-shadow-param-l84"></a>
<a id="mc-texture2d-args-l86"></a>
<a id="mc-texture2d-array-args-l87"></a>
<a id="mc-texturecube-args-l88"></a>
<a id="mc-texturecube-array-args-l89"></a>
<a id="mc-texture3d-args-l90"></a>
<a id="mc-texture2d-shadow-args-l92"></a>
<a id="mc-texture2d-array-shadow-args-l93"></a>
<a id="mc-texturecube-shadow-args-l94"></a>
<a id="mc-texturecube-array-shadow-args-l95"></a>
<a id="mc-platform-sample-texture2d-l97"></a>
<a id="mc-platform-sample-texture2d-lod-l98"></a>
<a id="mc-platform-sample-texture2d-bias-l99"></a>
<a id="mc-platform-sample-texture2d-grad-l100"></a>
<a id="mc-platform-sample-texture2d-array-l101"></a>
<a id="mc-platform-sample-texture2d-array-lod-l102"></a>
<a id="mc-platform-sample-texture2d-array-bias-l103"></a>
<a id="mc-platform-sample-texture2d-array-grad-l104"></a>
<a id="mc-platform-sample-texturecube-l105"></a>
<a id="mc-platform-sample-texturecube-lod-l106"></a>
<a id="mc-platform-sample-texturecube-bias-l107"></a>
<a id="mc-platform-sample-texturecube-array-l108"></a>
<a id="mc-platform-sample-texturecube-array-lod-l109"></a>
<a id="mc-platform-sample-texturecube-array-bias-l110"></a>
<a id="mc-platform-sample-texture3d-l111"></a>
<a id="mc-platform-sample-texture3d-lod-l112"></a>
<a id="mc-sample-texture2d-l114"></a>
<a id="mc-sample-texture2d-lod-l115"></a>
<a id="mc-sample-texture2d-bias-l116"></a>
<a id="mc-sample-texture2d-grad-l117"></a>
<a id="mc-sample-texture2d-array-l118"></a>
<a id="mc-sample-texture2d-array-lod-l119"></a>
<a id="mc-sample-texture2d-array-bias-l120"></a>
<a id="mc-sample-texture2d-array-grad-l121"></a>
<a id="mc-sample-texturecube-l122"></a>
<a id="mc-sample-texturecube-lod-l123"></a>
<a id="mc-sample-texturecube-bias-l124"></a>
<a id="mc-sample-texturecube-array-l125"></a>
<a id="mc-sample-texturecube-array-lod-l126"></a>
<a id="mc-sample-texturecube-array-bias-l127"></a>
<a id="mc-sample-texture3d-l128"></a>
<a id="mc-sample-texture3d-lod-l129"></a>
<a id="mc-sample-texture2d-shadow-l131"></a>
<a id="mc-sample-texture2d-array-shadow-l132"></a>
<a id="mc-sample-texturecube-shadow-l133"></a>
<a id="mc-sample-texturecube-array-shadow-l134"></a>
<a id="mc-sample-depth-texture-l136"></a>
<a id="mc-sample-depth-texture-lod-l137"></a>
<a id="mc-load-texture2d-l139"></a>
<a id="mc-load-texture2d-lod-l140"></a>
<a id="mc-load-texture2d-msaa-l141"></a>
<a id="mc-load-texture2d-array-l142"></a>
<a id="mc-load-texture2d-array-msaa-l143"></a>
<a id="mc-load-texture2d-array-lod-l144"></a>
<a id="mc-load-texture3d-l145"></a>
<a id="mc-load-texture3d-lod-l146"></a>
<a id="mc-platform-support-gather-l148"></a>
<a id="mc-gather-texture2d-l149"></a>
<a id="mc-gather-texture2d-array-l150"></a>
<a id="mc-gather-texturecube-l151"></a>
<a id="mc-gather-texturecube-array-l152"></a>
<a id="mc-gather-red-texture2d-l153"></a>
<a id="mc-gather-green-texture2d-l154"></a>
<a id="mc-gather-blue-texture2d-l155"></a>
<a id="mc-gather-alpha-texture2d-l156"></a>
<a id="mc-platform-supports-native-renderpass-l158"></a>
<a id="mc-unity-display-orientation-pretransform-l167"></a>
<a id="mc-unity-display-orientation-pretransform-0-l168"></a>
<a id="mc-unity-display-orientation-pretransform-90-l169"></a>
<a id="mc-unity-display-orientation-pretransform-180-l170"></a>
<a id="mc-unity-display-orientation-pretransform-270-l171"></a>
<a id="fn-applypretransformrotation-l172"></a>
</div>
