---
title: "Shader Viewer - <CORE>/ShaderLibrary/API/GLES3.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/API/GLES3.hlsl`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 207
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
| Macro | `UNITY_NEAR_CLIP_VALUE` | 5 | [go](#mc-unity-near-clip-value-l5) |
| Macro | `UNITY_RAW_FAR_CLIP_VALUE` | 8 | [go](#mc-unity-raw-far-clip-value-l8) |
| Macro | `VERTEXID_SEMANTIC` | 9 | [go](#mc-vertexid-semantic-l9) |
| Macro | `INSTANCEID_SEMANTIC` | 10 | [go](#mc-instanceid-semantic-l10) |
| Macro | `FRONT_FACE_SEMANTIC` | 12 | [go](#mc-front-face-semantic-l12) |
| Macro | `FRONT_FACE_TYPE` | 13 | [go](#mc-front-face-type-l13) |
| Macro | `IS_FRONT_VFACE` | 14 | [go](#mc-is-front-vface-l14) |
| Macro | `FRONT_FACE_SEMANTIC` | 16 | [go](#mc-front-face-semantic-l16) |
| Macro | `FRONT_FACE_TYPE` | 17 | [go](#mc-front-face-type-l17) |
| Macro | `IS_FRONT_VFACE` | 18 | [go](#mc-is-front-vface-l18) |
| Macro | `ERROR_ON_UNSUPPORTED_FUNCTION` | 21 | [go](#mc-error-on-unsupported-function-l21) |
| Macro | `CBUFFER_START` | 23 | [go](#mc-cbuffer-start-l23) |
| Macro | `CBUFFER_END` | 24 | [go](#mc-cbuffer-end-l24) |
| Macro | `UNITY_BRANCH` | 28 | [go](#mc-unity-branch-l28) |
| Macro | `UNITY_FLATTEN` | 29 | [go](#mc-unity-flatten-l29) |
| Macro | `UNITY_UNROLL` | 30 | [go](#mc-unity-unroll-l30) |
| Macro | `UNITY_UNROLLX` | 31 | [go](#mc-unity-unrollx-l31) |
| Macro | `UNITY_LOOP` | 32 | [go](#mc-unity-loop-l32) |
| Macro | `GLES3_1_AEP` | 36 | [go](#mc-gles3-1-aep-l36) |
| Macro | `GLES3_1_AEP` | 38 | [go](#mc-gles3-1-aep-l38) |
| Macro | `LIGHT_SHADOWS_NO_CBUFFER` | 47 | [go](#mc-light-shadows-no-cbuffer-l47) |
| Macro | `ZERO_INITIALIZE` | 52 | [go](#mc-zero-initialize-l52) |
| Macro | `ZERO_INITIALIZE_ARRAY` | 53 | [go](#mc-zero-initialize-array-l53) |
| Macro | `CALCULATE_TEXTURE2D_LOD` | 57 | [go](#mc-calculate-texture2d-lod-l57) |
| Macro | `TEXTURE2D` | 61 | [go](#mc-texture2d-l61) |
| Macro | `TEXTURE2D_ARRAY` | 62 | [go](#mc-texture2d-array-l62) |
| Macro | `TEXTURECUBE` | 63 | [go](#mc-texturecube-l63) |
| Macro | `TEXTURECUBE_ARRAY` | 64 | [go](#mc-texturecube-array-l64) |
| Macro | `TEXTURE3D` | 65 | [go](#mc-texture3d-l65) |
| Macro | `TEXTURE2D_FLOAT` | 67 | [go](#mc-texture2d-float-l67) |
| Macro | `TEXTURE2D_ARRAY_FLOAT` | 68 | [go](#mc-texture2d-array-float-l68) |
| Macro | `TEXTURECUBE_FLOAT` | 69 | [go](#mc-texturecube-float-l69) |
| Macro | `TEXTURECUBE_ARRAY_FLOAT` | 70 | [go](#mc-texturecube-array-float-l70) |
| Macro | `TEXTURE3D_FLOAT` | 71 | [go](#mc-texture3d-float-l71) |
| Macro | `TEXTURE2D_HALF` | 73 | [go](#mc-texture2d-half-l73) |
| Macro | `TEXTURE2D_ARRAY_HALF` | 74 | [go](#mc-texture2d-array-half-l74) |
| Macro | `TEXTURECUBE_HALF` | 75 | [go](#mc-texturecube-half-l75) |
| Macro | `TEXTURECUBE_ARRAY_HALF` | 76 | [go](#mc-texturecube-array-half-l76) |
| Macro | `TEXTURE3D_HALF` | 77 | [go](#mc-texture3d-half-l77) |
| Macro | `TEXTURE2D_SHADOW` | 79 | [go](#mc-texture2d-shadow-l79) |
| Macro | `TEXTURE2D_ARRAY_SHADOW` | 80 | [go](#mc-texture2d-array-shadow-l80) |
| Macro | `TEXTURECUBE_SHADOW` | 81 | [go](#mc-texturecube-shadow-l81) |
| Macro | `TEXTURECUBE_ARRAY_SHADOW` | 82 | [go](#mc-texturecube-array-shadow-l82) |
| Macro | `TYPED_TEXTURE2D` | 84 | [go](#mc-typed-texture2d-l84) |
| Macro | `TYPED_TEXTURE2D_ARRAY` | 85 | [go](#mc-typed-texture2d-array-l85) |
| Macro | `TYPED_TEXTURE3D` | 86 | [go](#mc-typed-texture3d-l86) |
| Macro | `RW_TEXTURE2D` | 89 | [go](#mc-rw-texture2d-l89) |
| Macro | `RW_TEXTURE2D_ARRAY` | 90 | [go](#mc-rw-texture2d-array-l90) |
| Macro | `RW_TEXTURE3D` | 91 | [go](#mc-rw-texture3d-l91) |
| Macro | `RW_TEXTURE2D` | 93 | [go](#mc-rw-texture2d-l93) |
| Macro | `RW_TEXTURE2D_ARRAY` | 94 | [go](#mc-rw-texture2d-array-l94) |
| Macro | `RW_TEXTURE3D` | 95 | [go](#mc-rw-texture3d-l95) |
| Macro | `SAMPLER` | 98 | [go](#mc-sampler-l98) |
| Macro | `SAMPLER_CMP` | 99 | [go](#mc-sampler-cmp-l99) |
| Macro | `ASSIGN_SAMPLER` | 100 | [go](#mc-assign-sampler-l100) |
| Macro | `TEXTURE2D_PARAM` | 102 | [go](#mc-texture2d-param-l102) |
| Macro | `TEXTURE2D_ARRAY_PARAM` | 103 | [go](#mc-texture2d-array-param-l103) |
| Macro | `TEXTURECUBE_PARAM` | 104 | [go](#mc-texturecube-param-l104) |
| Macro | `TEXTURECUBE_ARRAY_PARAM` | 105 | [go](#mc-texturecube-array-param-l105) |
| Macro | `TEXTURE3D_PARAM` | 106 | [go](#mc-texture3d-param-l106) |
| Macro | `TEXTURE2D_SHADOW_PARAM` | 108 | [go](#mc-texture2d-shadow-param-l108) |
| Macro | `TEXTURE2D_ARRAY_SHADOW_PARAM` | 109 | [go](#mc-texture2d-array-shadow-param-l109) |
| Macro | `TEXTURECUBE_SHADOW_PARAM` | 110 | [go](#mc-texturecube-shadow-param-l110) |
| Macro | `TEXTURECUBE_ARRAY_SHADOW_PARAM` | 111 | [go](#mc-texturecube-array-shadow-param-l111) |
| Macro | `TEXTURE2D_ARGS` | 113 | [go](#mc-texture2d-args-l113) |
| Macro | `TEXTURE2D_ARRAY_ARGS` | 114 | [go](#mc-texture2d-array-args-l114) |
| Macro | `TEXTURECUBE_ARGS` | 115 | [go](#mc-texturecube-args-l115) |
| Macro | `TEXTURECUBE_ARRAY_ARGS` | 116 | [go](#mc-texturecube-array-args-l116) |
| Macro | `TEXTURE3D_ARGS` | 117 | [go](#mc-texture3d-args-l117) |
| Macro | `TEXTURE2D_SHADOW_ARGS` | 119 | [go](#mc-texture2d-shadow-args-l119) |
| Macro | `TEXTURE2D_ARRAY_SHADOW_ARGS` | 120 | [go](#mc-texture2d-array-shadow-args-l120) |
| Macro | `TEXTURECUBE_SHADOW_ARGS` | 121 | [go](#mc-texturecube-shadow-args-l121) |
| Macro | `TEXTURECUBE_ARRAY_SHADOW_ARGS` | 122 | [go](#mc-texturecube-array-shadow-args-l122) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D` | 124 | [go](#mc-platform-sample-texture2d-l124) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_LOD` | 125 | [go](#mc-platform-sample-texture2d-lod-l125) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_BIAS` | 126 | [go](#mc-platform-sample-texture2d-bias-l126) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_GRAD` | 127 | [go](#mc-platform-sample-texture2d-grad-l127) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_ARRAY` | 128 | [go](#mc-platform-sample-texture2d-array-l128) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD` | 129 | [go](#mc-platform-sample-texture2d-array-lod-l129) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS` | 130 | [go](#mc-platform-sample-texture2d-array-bias-l130) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD` | 131 | [go](#mc-platform-sample-texture2d-array-grad-l131) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE` | 132 | [go](#mc-platform-sample-texturecube-l132) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_LOD` | 133 | [go](#mc-platform-sample-texturecube-lod-l133) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_BIAS` | 134 | [go](#mc-platform-sample-texturecube-bias-l134) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY` | 137 | [go](#mc-platform-sample-texturecube-array-l137) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD` | 138 | [go](#mc-platform-sample-texturecube-array-lod-l138) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS` | 139 | [go](#mc-platform-sample-texturecube-array-bias-l139) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY` | 141 | [go](#mc-platform-sample-texturecube-array-l141) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD` | 142 | [go](#mc-platform-sample-texturecube-array-lod-l142) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS` | 143 | [go](#mc-platform-sample-texturecube-array-bias-l143) |
| Macro | `PLATFORM_SAMPLE_TEXTURE3D` | 146 | [go](#mc-platform-sample-texture3d-l146) |
| Macro | `PLATFORM_SAMPLE_TEXTURE3D_LOD` | 147 | [go](#mc-platform-sample-texture3d-lod-l147) |
| Macro | `SAMPLE_TEXTURE2D` | 149 | [go](#mc-sample-texture2d-l149) |
| Macro | `SAMPLE_TEXTURE2D_LOD` | 150 | [go](#mc-sample-texture2d-lod-l150) |
| Macro | `SAMPLE_TEXTURE2D_BIAS` | 151 | [go](#mc-sample-texture2d-bias-l151) |
| Macro | `SAMPLE_TEXTURE2D_GRAD` | 152 | [go](#mc-sample-texture2d-grad-l152) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY` | 153 | [go](#mc-sample-texture2d-array-l153) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_LOD` | 154 | [go](#mc-sample-texture2d-array-lod-l154) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_BIAS` | 155 | [go](#mc-sample-texture2d-array-bias-l155) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_GRAD` | 156 | [go](#mc-sample-texture2d-array-grad-l156) |
| Macro | `SAMPLE_TEXTURECUBE` | 157 | [go](#mc-sample-texturecube-l157) |
| Macro | `SAMPLE_TEXTURECUBE_LOD` | 158 | [go](#mc-sample-texturecube-lod-l158) |
| Macro | `SAMPLE_TEXTURECUBE_BIAS` | 159 | [go](#mc-sample-texturecube-bias-l159) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY` | 160 | [go](#mc-sample-texturecube-array-l160) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY_LOD` | 161 | [go](#mc-sample-texturecube-array-lod-l161) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY_BIAS` | 162 | [go](#mc-sample-texturecube-array-bias-l162) |
| Macro | `SAMPLE_TEXTURE3D` | 163 | [go](#mc-sample-texture3d-l163) |
| Macro | `SAMPLE_TEXTURE3D_LOD` | 164 | [go](#mc-sample-texture3d-lod-l164) |
| Macro | `SAMPLE_TEXTURE2D_SHADOW` | 166 | [go](#mc-sample-texture2d-shadow-l166) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_SHADOW` | 167 | [go](#mc-sample-texture2d-array-shadow-l167) |
| Macro | `SAMPLE_TEXTURECUBE_SHADOW` | 168 | [go](#mc-sample-texturecube-shadow-l168) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY_SHADOW` | 169 | [go](#mc-sample-texturecube-array-shadow-l169) |
| Macro | `SAMPLE_DEPTH_TEXTURE` | 171 | [go](#mc-sample-depth-texture-l171) |
| Macro | `SAMPLE_DEPTH_TEXTURE_LOD` | 172 | [go](#mc-sample-depth-texture-lod-l172) |
| Macro | `LOAD_TEXTURE2D` | 174 | [go](#mc-load-texture2d-l174) |
| Macro | `LOAD_TEXTURE2D_LOD` | 175 | [go](#mc-load-texture2d-lod-l175) |
| Macro | `LOAD_TEXTURE2D_MSAA` | 176 | [go](#mc-load-texture2d-msaa-l176) |
| Macro | `LOAD_TEXTURE2D_ARRAY` | 177 | [go](#mc-load-texture2d-array-l177) |
| Macro | `LOAD_TEXTURE2D_ARRAY_MSAA` | 178 | [go](#mc-load-texture2d-array-msaa-l178) |
| Macro | `LOAD_TEXTURE2D_ARRAY_LOD` | 179 | [go](#mc-load-texture2d-array-lod-l179) |
| Macro | `LOAD_TEXTURE3D` | 180 | [go](#mc-load-texture3d-l180) |
| Macro | `LOAD_TEXTURE3D_LOD` | 181 | [go](#mc-load-texture3d-lod-l181) |
| Macro | `PLATFORM_SUPPORT_GATHER` | 184 | [go](#mc-platform-support-gather-l184) |
| Macro | `GATHER_TEXTURE2D` | 185 | [go](#mc-gather-texture2d-l185) |
| Macro | `GATHER_TEXTURE2D_ARRAY` | 186 | [go](#mc-gather-texture2d-array-l186) |
| Macro | `GATHER_TEXTURECUBE` | 187 | [go](#mc-gather-texturecube-l187) |
| Macro | `GATHER_TEXTURECUBE_ARRAY` | 189 | [go](#mc-gather-texturecube-array-l189) |
| Macro | `GATHER_TEXTURECUBE_ARRAY` | 191 | [go](#mc-gather-texturecube-array-l191) |
| Macro | `GATHER_RED_TEXTURE2D` | 193 | [go](#mc-gather-red-texture2d-l193) |
| Macro | `GATHER_GREEN_TEXTURE2D` | 194 | [go](#mc-gather-green-texture2d-l194) |
| Macro | `GATHER_BLUE_TEXTURE2D` | 195 | [go](#mc-gather-blue-texture2d-l195) |
| Macro | `GATHER_ALPHA_TEXTURE2D` | 196 | [go](#mc-gather-alpha-texture2d-l196) |
| Macro | `GATHER_TEXTURE2D` | 198 | [go](#mc-gather-texture2d-l198) |
| Macro | `GATHER_TEXTURE2D_ARRAY` | 199 | [go](#mc-gather-texture2d-array-l199) |
| Macro | `GATHER_TEXTURECUBE` | 200 | [go](#mc-gather-texturecube-l200) |
| Macro | `GATHER_TEXTURECUBE_ARRAY` | 201 | [go](#mc-gather-texturecube-array-l201) |
| Macro | `GATHER_RED_TEXTURE2D` | 202 | [go](#mc-gather-red-texture2d-l202) |
| Macro | `GATHER_GREEN_TEXTURE2D` | 203 | [go](#mc-gather-green-texture2d-l203) |
| Macro | `GATHER_BLUE_TEXTURE2D` | 204 | [go](#mc-gather-blue-texture2d-l204) |
| Macro | `GATHER_ALPHA_TEXTURE2D` | 205 | [go](#mc-gather-alpha-texture2d-l205) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/API/GLES3.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/API/GLES3.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-near-clip-value-l5"></a>
<a id="mc-unity-raw-far-clip-value-l8"></a>
<a id="mc-vertexid-semantic-l9"></a>
<a id="mc-instanceid-semantic-l10"></a>
<a id="mc-front-face-semantic-l12"></a>
<a id="mc-front-face-type-l13"></a>
<a id="mc-is-front-vface-l14"></a>
<a id="mc-front-face-semantic-l16"></a>
<a id="mc-front-face-type-l17"></a>
<a id="mc-is-front-vface-l18"></a>
<a id="mc-error-on-unsupported-function-l21"></a>
<a id="mc-cbuffer-start-l23"></a>
<a id="mc-cbuffer-end-l24"></a>
<a id="mc-unity-branch-l28"></a>
<a id="mc-unity-flatten-l29"></a>
<a id="mc-unity-unroll-l30"></a>
<a id="mc-unity-unrollx-l31"></a>
<a id="mc-unity-loop-l32"></a>
<a id="mc-gles3-1-aep-l36"></a>
<a id="mc-gles3-1-aep-l38"></a>
<a id="mc-light-shadows-no-cbuffer-l47"></a>
<a id="mc-zero-initialize-l52"></a>
<a id="mc-zero-initialize-array-l53"></a>
<a id="mc-calculate-texture2d-lod-l57"></a>
<a id="mc-texture2d-l61"></a>
<a id="mc-texture2d-array-l62"></a>
<a id="mc-texturecube-l63"></a>
<a id="mc-texturecube-array-l64"></a>
<a id="mc-texture3d-l65"></a>
<a id="mc-texture2d-float-l67"></a>
<a id="mc-texture2d-array-float-l68"></a>
<a id="mc-texturecube-float-l69"></a>
<a id="mc-texturecube-array-float-l70"></a>
<a id="mc-texture3d-float-l71"></a>
<a id="mc-texture2d-half-l73"></a>
<a id="mc-texture2d-array-half-l74"></a>
<a id="mc-texturecube-half-l75"></a>
<a id="mc-texturecube-array-half-l76"></a>
<a id="mc-texture3d-half-l77"></a>
<a id="mc-texture2d-shadow-l79"></a>
<a id="mc-texture2d-array-shadow-l80"></a>
<a id="mc-texturecube-shadow-l81"></a>
<a id="mc-texturecube-array-shadow-l82"></a>
<a id="mc-typed-texture2d-l84"></a>
<a id="mc-typed-texture2d-array-l85"></a>
<a id="mc-typed-texture3d-l86"></a>
<a id="mc-rw-texture2d-l89"></a>
<a id="mc-rw-texture2d-array-l90"></a>
<a id="mc-rw-texture3d-l91"></a>
<a id="mc-rw-texture2d-l93"></a>
<a id="mc-rw-texture2d-array-l94"></a>
<a id="mc-rw-texture3d-l95"></a>
<a id="mc-sampler-l98"></a>
<a id="mc-sampler-cmp-l99"></a>
<a id="mc-assign-sampler-l100"></a>
<a id="mc-texture2d-param-l102"></a>
<a id="mc-texture2d-array-param-l103"></a>
<a id="mc-texturecube-param-l104"></a>
<a id="mc-texturecube-array-param-l105"></a>
<a id="mc-texture3d-param-l106"></a>
<a id="mc-texture2d-shadow-param-l108"></a>
<a id="mc-texture2d-array-shadow-param-l109"></a>
<a id="mc-texturecube-shadow-param-l110"></a>
<a id="mc-texturecube-array-shadow-param-l111"></a>
<a id="mc-texture2d-args-l113"></a>
<a id="mc-texture2d-array-args-l114"></a>
<a id="mc-texturecube-args-l115"></a>
<a id="mc-texturecube-array-args-l116"></a>
<a id="mc-texture3d-args-l117"></a>
<a id="mc-texture2d-shadow-args-l119"></a>
<a id="mc-texture2d-array-shadow-args-l120"></a>
<a id="mc-texturecube-shadow-args-l121"></a>
<a id="mc-texturecube-array-shadow-args-l122"></a>
<a id="mc-platform-sample-texture2d-l124"></a>
<a id="mc-platform-sample-texture2d-lod-l125"></a>
<a id="mc-platform-sample-texture2d-bias-l126"></a>
<a id="mc-platform-sample-texture2d-grad-l127"></a>
<a id="mc-platform-sample-texture2d-array-l128"></a>
<a id="mc-platform-sample-texture2d-array-lod-l129"></a>
<a id="mc-platform-sample-texture2d-array-bias-l130"></a>
<a id="mc-platform-sample-texture2d-array-grad-l131"></a>
<a id="mc-platform-sample-texturecube-l132"></a>
<a id="mc-platform-sample-texturecube-lod-l133"></a>
<a id="mc-platform-sample-texturecube-bias-l134"></a>
<a id="mc-platform-sample-texturecube-array-l137"></a>
<a id="mc-platform-sample-texturecube-array-lod-l138"></a>
<a id="mc-platform-sample-texturecube-array-bias-l139"></a>
<a id="mc-platform-sample-texturecube-array-l141"></a>
<a id="mc-platform-sample-texturecube-array-lod-l142"></a>
<a id="mc-platform-sample-texturecube-array-bias-l143"></a>
<a id="mc-platform-sample-texture3d-l146"></a>
<a id="mc-platform-sample-texture3d-lod-l147"></a>
<a id="mc-sample-texture2d-l149"></a>
<a id="mc-sample-texture2d-lod-l150"></a>
<a id="mc-sample-texture2d-bias-l151"></a>
<a id="mc-sample-texture2d-grad-l152"></a>
<a id="mc-sample-texture2d-array-l153"></a>
<a id="mc-sample-texture2d-array-lod-l154"></a>
<a id="mc-sample-texture2d-array-bias-l155"></a>
<a id="mc-sample-texture2d-array-grad-l156"></a>
<a id="mc-sample-texturecube-l157"></a>
<a id="mc-sample-texturecube-lod-l158"></a>
<a id="mc-sample-texturecube-bias-l159"></a>
<a id="mc-sample-texturecube-array-l160"></a>
<a id="mc-sample-texturecube-array-lod-l161"></a>
<a id="mc-sample-texturecube-array-bias-l162"></a>
<a id="mc-sample-texture3d-l163"></a>
<a id="mc-sample-texture3d-lod-l164"></a>
<a id="mc-sample-texture2d-shadow-l166"></a>
<a id="mc-sample-texture2d-array-shadow-l167"></a>
<a id="mc-sample-texturecube-shadow-l168"></a>
<a id="mc-sample-texturecube-array-shadow-l169"></a>
<a id="mc-sample-depth-texture-l171"></a>
<a id="mc-sample-depth-texture-lod-l172"></a>
<a id="mc-load-texture2d-l174"></a>
<a id="mc-load-texture2d-lod-l175"></a>
<a id="mc-load-texture2d-msaa-l176"></a>
<a id="mc-load-texture2d-array-l177"></a>
<a id="mc-load-texture2d-array-msaa-l178"></a>
<a id="mc-load-texture2d-array-lod-l179"></a>
<a id="mc-load-texture3d-l180"></a>
<a id="mc-load-texture3d-lod-l181"></a>
<a id="mc-platform-support-gather-l184"></a>
<a id="mc-gather-texture2d-l185"></a>
<a id="mc-gather-texture2d-array-l186"></a>
<a id="mc-gather-texturecube-l187"></a>
<a id="mc-gather-texturecube-array-l189"></a>
<a id="mc-gather-texturecube-array-l191"></a>
<a id="mc-gather-red-texture2d-l193"></a>
<a id="mc-gather-green-texture2d-l194"></a>
<a id="mc-gather-blue-texture2d-l195"></a>
<a id="mc-gather-alpha-texture2d-l196"></a>
<a id="mc-gather-texture2d-l198"></a>
<a id="mc-gather-texture2d-array-l199"></a>
<a id="mc-gather-texturecube-l200"></a>
<a id="mc-gather-texturecube-array-l201"></a>
<a id="mc-gather-red-texture2d-l202"></a>
<a id="mc-gather-green-texture2d-l203"></a>
<a id="mc-gather-blue-texture2d-l204"></a>
<a id="mc-gather-alpha-texture2d-l205"></a>
</div>
