---
title: "Shader Viewer - <CORE>/ShaderLibrary/API/GLCore.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/API/GLCore.hlsl`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 186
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
| Macro | `FRONT_FACE_SEMANTIC` | 11 | [go](#mc-front-face-semantic-l11) |
| Macro | `FRONT_FACE_TYPE` | 12 | [go](#mc-front-face-type-l12) |
| Macro | `IS_FRONT_VFACE` | 13 | [go](#mc-is-front-vface-l13) |
| Macro | `ERROR_ON_UNSUPPORTED_FUNCTION` | 15 | [go](#mc-error-on-unsupported-function-l15) |
| Macro | `CBUFFER_START` | 17 | [go](#mc-cbuffer-start-l17) |
| Macro | `CBUFFER_END` | 18 | [go](#mc-cbuffer-end-l18) |
| Macro | `PLATFORM_SUPPORTS_EXPLICIT_BINDING` | 20 | [go](#mc-platform-supports-explicit-binding-l20) |
| Macro | `UNITY_BRANCH` | 23 | [go](#mc-unity-branch-l23) |
| Macro | `UNITY_FLATTEN` | 24 | [go](#mc-unity-flatten-l24) |
| Macro | `UNITY_UNROLL` | 25 | [go](#mc-unity-unroll-l25) |
| Macro | `UNITY_UNROLLX` | 26 | [go](#mc-unity-unrollx-l26) |
| Macro | `UNITY_LOOP` | 27 | [go](#mc-unity-loop-l27) |
| Macro | `ZERO_INITIALIZE` | 31 | [go](#mc-zero-initialize-l31) |
| Macro | `ZERO_INITIALIZE_ARRAY` | 32 | [go](#mc-zero-initialize-array-l32) |
| Macro | `CALCULATE_TEXTURE2D_LOD` | 36 | [go](#mc-calculate-texture2d-lod-l36) |
| Macro | `TEXTURE2D` | 40 | [go](#mc-texture2d-l40) |
| Macro | `TEXTURE2D_ARRAY` | 41 | [go](#mc-texture2d-array-l41) |
| Macro | `TEXTURECUBE` | 42 | [go](#mc-texturecube-l42) |
| Macro | `TEXTURECUBE_ARRAY` | 43 | [go](#mc-texturecube-array-l43) |
| Macro | `TEXTURE3D` | 44 | [go](#mc-texture3d-l44) |
| Macro | `TEXTURE2D_FLOAT` | 46 | [go](#mc-texture2d-float-l46) |
| Macro | `TEXTURE2D_ARRAY_FLOAT` | 47 | [go](#mc-texture2d-array-float-l47) |
| Macro | `TEXTURECUBE_FLOAT` | 48 | [go](#mc-texturecube-float-l48) |
| Macro | `TEXTURECUBE_ARRAY_FLOAT` | 49 | [go](#mc-texturecube-array-float-l49) |
| Macro | `TEXTURE3D_FLOAT` | 50 | [go](#mc-texture3d-float-l50) |
| Macro | `TEXTURE2D_HALF` | 52 | [go](#mc-texture2d-half-l52) |
| Macro | `TEXTURE2D_ARRAY_HALF` | 53 | [go](#mc-texture2d-array-half-l53) |
| Macro | `TEXTURECUBE_HALF` | 54 | [go](#mc-texturecube-half-l54) |
| Macro | `TEXTURECUBE_ARRAY_HALF` | 55 | [go](#mc-texturecube-array-half-l55) |
| Macro | `TEXTURE3D_HALF` | 56 | [go](#mc-texture3d-half-l56) |
| Macro | `TEXTURE2D_SHADOW` | 58 | [go](#mc-texture2d-shadow-l58) |
| Macro | `TEXTURE2D_ARRAY_SHADOW` | 59 | [go](#mc-texture2d-array-shadow-l59) |
| Macro | `TEXTURECUBE_SHADOW` | 60 | [go](#mc-texturecube-shadow-l60) |
| Macro | `TEXTURECUBE_ARRAY_SHADOW` | 61 | [go](#mc-texturecube-array-shadow-l61) |
| Macro | `TYPED_TEXTURE2D` | 63 | [go](#mc-typed-texture2d-l63) |
| Macro | `TYPED_TEXTURE2D_ARRAY` | 64 | [go](#mc-typed-texture2d-array-l64) |
| Macro | `TYPED_TEXTURE3D` | 65 | [go](#mc-typed-texture3d-l65) |
| Macro | `RW_TEXTURE2D` | 68 | [go](#mc-rw-texture2d-l68) |
| Macro | `RW_TEXTURE2D_ARRAY` | 69 | [go](#mc-rw-texture2d-array-l69) |
| Macro | `RW_TEXTURE3D` | 70 | [go](#mc-rw-texture3d-l70) |
| Macro | `RW_TEXTURE2D` | 72 | [go](#mc-rw-texture2d-l72) |
| Macro | `RW_TEXTURE2D_ARRAY` | 73 | [go](#mc-rw-texture2d-array-l73) |
| Macro | `RW_TEXTURE3D` | 74 | [go](#mc-rw-texture3d-l74) |
| Macro | `SAMPLER` | 77 | [go](#mc-sampler-l77) |
| Macro | `SAMPLER_CMP` | 78 | [go](#mc-sampler-cmp-l78) |
| Macro | `ASSIGN_SAMPLER` | 79 | [go](#mc-assign-sampler-l79) |
| Macro | `TEXTURE2D_PARAM` | 81 | [go](#mc-texture2d-param-l81) |
| Macro | `TEXTURE2D_ARRAY_PARAM` | 82 | [go](#mc-texture2d-array-param-l82) |
| Macro | `TEXTURECUBE_PARAM` | 83 | [go](#mc-texturecube-param-l83) |
| Macro | `TEXTURECUBE_ARRAY_PARAM` | 84 | [go](#mc-texturecube-array-param-l84) |
| Macro | `TEXTURE3D_PARAM` | 85 | [go](#mc-texture3d-param-l85) |
| Macro | `TEXTURE2D_SHADOW_PARAM` | 87 | [go](#mc-texture2d-shadow-param-l87) |
| Macro | `TEXTURE2D_ARRAY_SHADOW_PARAM` | 88 | [go](#mc-texture2d-array-shadow-param-l88) |
| Macro | `TEXTURECUBE_SHADOW_PARAM` | 89 | [go](#mc-texturecube-shadow-param-l89) |
| Macro | `TEXTURECUBE_ARRAY_SHADOW_PARAM` | 90 | [go](#mc-texturecube-array-shadow-param-l90) |
| Macro | `TEXTURE2D_ARGS` | 92 | [go](#mc-texture2d-args-l92) |
| Macro | `TEXTURE2D_ARRAY_ARGS` | 93 | [go](#mc-texture2d-array-args-l93) |
| Macro | `TEXTURECUBE_ARGS` | 94 | [go](#mc-texturecube-args-l94) |
| Macro | `TEXTURECUBE_ARRAY_ARGS` | 95 | [go](#mc-texturecube-array-args-l95) |
| Macro | `TEXTURE3D_ARGS` | 96 | [go](#mc-texture3d-args-l96) |
| Macro | `TEXTURE2D_SHADOW_ARGS` | 98 | [go](#mc-texture2d-shadow-args-l98) |
| Macro | `TEXTURE2D_ARRAY_SHADOW_ARGS` | 99 | [go](#mc-texture2d-array-shadow-args-l99) |
| Macro | `TEXTURECUBE_SHADOW_ARGS` | 100 | [go](#mc-texturecube-shadow-args-l100) |
| Macro | `TEXTURECUBE_ARRAY_SHADOW_ARGS` | 101 | [go](#mc-texturecube-array-shadow-args-l101) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D` | 103 | [go](#mc-platform-sample-texture2d-l103) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_LOD` | 104 | [go](#mc-platform-sample-texture2d-lod-l104) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_BIAS` | 105 | [go](#mc-platform-sample-texture2d-bias-l105) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_GRAD` | 106 | [go](#mc-platform-sample-texture2d-grad-l106) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_ARRAY` | 107 | [go](#mc-platform-sample-texture2d-array-l107) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD` | 108 | [go](#mc-platform-sample-texture2d-array-lod-l108) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS` | 109 | [go](#mc-platform-sample-texture2d-array-bias-l109) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD` | 110 | [go](#mc-platform-sample-texture2d-array-grad-l110) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE` | 111 | [go](#mc-platform-sample-texturecube-l111) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_LOD` | 112 | [go](#mc-platform-sample-texturecube-lod-l112) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_BIAS` | 113 | [go](#mc-platform-sample-texturecube-bias-l113) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY` | 116 | [go](#mc-platform-sample-texturecube-array-l116) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD` | 117 | [go](#mc-platform-sample-texturecube-array-lod-l117) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS` | 118 | [go](#mc-platform-sample-texturecube-array-bias-l118) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY` | 120 | [go](#mc-platform-sample-texturecube-array-l120) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD` | 121 | [go](#mc-platform-sample-texturecube-array-lod-l121) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS` | 122 | [go](#mc-platform-sample-texturecube-array-bias-l122) |
| Macro | `PLATFORM_SAMPLE_TEXTURE3D` | 125 | [go](#mc-platform-sample-texture3d-l125) |
| Macro | `PLATFORM_SAMPLE_TEXTURE3D_LOD` | 126 | [go](#mc-platform-sample-texture3d-lod-l126) |
| Macro | `SAMPLE_TEXTURE2D` | 128 | [go](#mc-sample-texture2d-l128) |
| Macro | `SAMPLE_TEXTURE2D_LOD` | 129 | [go](#mc-sample-texture2d-lod-l129) |
| Macro | `SAMPLE_TEXTURE2D_BIAS` | 130 | [go](#mc-sample-texture2d-bias-l130) |
| Macro | `SAMPLE_TEXTURE2D_GRAD` | 131 | [go](#mc-sample-texture2d-grad-l131) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY` | 132 | [go](#mc-sample-texture2d-array-l132) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_LOD` | 133 | [go](#mc-sample-texture2d-array-lod-l133) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_BIAS` | 134 | [go](#mc-sample-texture2d-array-bias-l134) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_GRAD` | 135 | [go](#mc-sample-texture2d-array-grad-l135) |
| Macro | `SAMPLE_TEXTURECUBE` | 136 | [go](#mc-sample-texturecube-l136) |
| Macro | `SAMPLE_TEXTURECUBE_LOD` | 137 | [go](#mc-sample-texturecube-lod-l137) |
| Macro | `SAMPLE_TEXTURECUBE_BIAS` | 138 | [go](#mc-sample-texturecube-bias-l138) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY` | 139 | [go](#mc-sample-texturecube-array-l139) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY_LOD` | 140 | [go](#mc-sample-texturecube-array-lod-l140) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY_BIAS` | 141 | [go](#mc-sample-texturecube-array-bias-l141) |
| Macro | `SAMPLE_TEXTURE3D` | 142 | [go](#mc-sample-texture3d-l142) |
| Macro | `SAMPLE_TEXTURE3D_LOD` | 143 | [go](#mc-sample-texture3d-lod-l143) |
| Macro | `SAMPLE_TEXTURE2D_SHADOW` | 145 | [go](#mc-sample-texture2d-shadow-l145) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_SHADOW` | 146 | [go](#mc-sample-texture2d-array-shadow-l146) |
| Macro | `SAMPLE_TEXTURECUBE_SHADOW` | 147 | [go](#mc-sample-texturecube-shadow-l147) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY_SHADOW` | 148 | [go](#mc-sample-texturecube-array-shadow-l148) |
| Macro | `SAMPLE_DEPTH_TEXTURE` | 150 | [go](#mc-sample-depth-texture-l150) |
| Macro | `SAMPLE_DEPTH_TEXTURE_LOD` | 151 | [go](#mc-sample-depth-texture-lod-l151) |
| Macro | `LOAD_TEXTURE2D` | 153 | [go](#mc-load-texture2d-l153) |
| Macro | `LOAD_TEXTURE2D_LOD` | 154 | [go](#mc-load-texture2d-lod-l154) |
| Macro | `LOAD_TEXTURE2D_MSAA` | 155 | [go](#mc-load-texture2d-msaa-l155) |
| Macro | `LOAD_TEXTURE2D_ARRAY` | 156 | [go](#mc-load-texture2d-array-l156) |
| Macro | `LOAD_TEXTURE2D_ARRAY_MSAA` | 157 | [go](#mc-load-texture2d-array-msaa-l157) |
| Macro | `LOAD_TEXTURE2D_ARRAY_LOD` | 158 | [go](#mc-load-texture2d-array-lod-l158) |
| Macro | `LOAD_TEXTURE3D` | 159 | [go](#mc-load-texture3d-l159) |
| Macro | `LOAD_TEXTURE3D_LOD` | 160 | [go](#mc-load-texture3d-lod-l160) |
| Macro | `PLATFORM_SUPPORT_GATHER` | 163 | [go](#mc-platform-support-gather-l163) |
| Macro | `GATHER_TEXTURE2D` | 164 | [go](#mc-gather-texture2d-l164) |
| Macro | `GATHER_TEXTURE2D_ARRAY` | 165 | [go](#mc-gather-texture2d-array-l165) |
| Macro | `GATHER_TEXTURECUBE` | 166 | [go](#mc-gather-texturecube-l166) |
| Macro | `GATHER_TEXTURECUBE_ARRAY` | 168 | [go](#mc-gather-texturecube-array-l168) |
| Macro | `GATHER_TEXTURECUBE_ARRAY` | 170 | [go](#mc-gather-texturecube-array-l170) |
| Macro | `GATHER_RED_TEXTURE2D` | 172 | [go](#mc-gather-red-texture2d-l172) |
| Macro | `GATHER_GREEN_TEXTURE2D` | 173 | [go](#mc-gather-green-texture2d-l173) |
| Macro | `GATHER_BLUE_TEXTURE2D` | 174 | [go](#mc-gather-blue-texture2d-l174) |
| Macro | `GATHER_ALPHA_TEXTURE2D` | 175 | [go](#mc-gather-alpha-texture2d-l175) |
| Macro | `GATHER_TEXTURE2D` | 177 | [go](#mc-gather-texture2d-l177) |
| Macro | `GATHER_TEXTURE2D_ARRAY` | 178 | [go](#mc-gather-texture2d-array-l178) |
| Macro | `GATHER_TEXTURECUBE` | 179 | [go](#mc-gather-texturecube-l179) |
| Macro | `GATHER_TEXTURECUBE_ARRAY` | 180 | [go](#mc-gather-texturecube-array-l180) |
| Macro | `GATHER_RED_TEXTURE2D` | 181 | [go](#mc-gather-red-texture2d-l181) |
| Macro | `GATHER_GREEN_TEXTURE2D` | 182 | [go](#mc-gather-green-texture2d-l182) |
| Macro | `GATHER_BLUE_TEXTURE2D` | 183 | [go](#mc-gather-blue-texture2d-l183) |
| Macro | `GATHER_ALPHA_TEXTURE2D` | 184 | [go](#mc-gather-alpha-texture2d-l184) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/API/GLCore.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/API/GLCore.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-near-clip-value-l5"></a>
<a id="mc-unity-raw-far-clip-value-l8"></a>
<a id="mc-vertexid-semantic-l9"></a>
<a id="mc-instanceid-semantic-l10"></a>
<a id="mc-front-face-semantic-l11"></a>
<a id="mc-front-face-type-l12"></a>
<a id="mc-is-front-vface-l13"></a>
<a id="mc-error-on-unsupported-function-l15"></a>
<a id="mc-cbuffer-start-l17"></a>
<a id="mc-cbuffer-end-l18"></a>
<a id="mc-platform-supports-explicit-binding-l20"></a>
<a id="mc-unity-branch-l23"></a>
<a id="mc-unity-flatten-l24"></a>
<a id="mc-unity-unroll-l25"></a>
<a id="mc-unity-unrollx-l26"></a>
<a id="mc-unity-loop-l27"></a>
<a id="mc-zero-initialize-l31"></a>
<a id="mc-zero-initialize-array-l32"></a>
<a id="mc-calculate-texture2d-lod-l36"></a>
<a id="mc-texture2d-l40"></a>
<a id="mc-texture2d-array-l41"></a>
<a id="mc-texturecube-l42"></a>
<a id="mc-texturecube-array-l43"></a>
<a id="mc-texture3d-l44"></a>
<a id="mc-texture2d-float-l46"></a>
<a id="mc-texture2d-array-float-l47"></a>
<a id="mc-texturecube-float-l48"></a>
<a id="mc-texturecube-array-float-l49"></a>
<a id="mc-texture3d-float-l50"></a>
<a id="mc-texture2d-half-l52"></a>
<a id="mc-texture2d-array-half-l53"></a>
<a id="mc-texturecube-half-l54"></a>
<a id="mc-texturecube-array-half-l55"></a>
<a id="mc-texture3d-half-l56"></a>
<a id="mc-texture2d-shadow-l58"></a>
<a id="mc-texture2d-array-shadow-l59"></a>
<a id="mc-texturecube-shadow-l60"></a>
<a id="mc-texturecube-array-shadow-l61"></a>
<a id="mc-typed-texture2d-l63"></a>
<a id="mc-typed-texture2d-array-l64"></a>
<a id="mc-typed-texture3d-l65"></a>
<a id="mc-rw-texture2d-l68"></a>
<a id="mc-rw-texture2d-array-l69"></a>
<a id="mc-rw-texture3d-l70"></a>
<a id="mc-rw-texture2d-l72"></a>
<a id="mc-rw-texture2d-array-l73"></a>
<a id="mc-rw-texture3d-l74"></a>
<a id="mc-sampler-l77"></a>
<a id="mc-sampler-cmp-l78"></a>
<a id="mc-assign-sampler-l79"></a>
<a id="mc-texture2d-param-l81"></a>
<a id="mc-texture2d-array-param-l82"></a>
<a id="mc-texturecube-param-l83"></a>
<a id="mc-texturecube-array-param-l84"></a>
<a id="mc-texture3d-param-l85"></a>
<a id="mc-texture2d-shadow-param-l87"></a>
<a id="mc-texture2d-array-shadow-param-l88"></a>
<a id="mc-texturecube-shadow-param-l89"></a>
<a id="mc-texturecube-array-shadow-param-l90"></a>
<a id="mc-texture2d-args-l92"></a>
<a id="mc-texture2d-array-args-l93"></a>
<a id="mc-texturecube-args-l94"></a>
<a id="mc-texturecube-array-args-l95"></a>
<a id="mc-texture3d-args-l96"></a>
<a id="mc-texture2d-shadow-args-l98"></a>
<a id="mc-texture2d-array-shadow-args-l99"></a>
<a id="mc-texturecube-shadow-args-l100"></a>
<a id="mc-texturecube-array-shadow-args-l101"></a>
<a id="mc-platform-sample-texture2d-l103"></a>
<a id="mc-platform-sample-texture2d-lod-l104"></a>
<a id="mc-platform-sample-texture2d-bias-l105"></a>
<a id="mc-platform-sample-texture2d-grad-l106"></a>
<a id="mc-platform-sample-texture2d-array-l107"></a>
<a id="mc-platform-sample-texture2d-array-lod-l108"></a>
<a id="mc-platform-sample-texture2d-array-bias-l109"></a>
<a id="mc-platform-sample-texture2d-array-grad-l110"></a>
<a id="mc-platform-sample-texturecube-l111"></a>
<a id="mc-platform-sample-texturecube-lod-l112"></a>
<a id="mc-platform-sample-texturecube-bias-l113"></a>
<a id="mc-platform-sample-texturecube-array-l116"></a>
<a id="mc-platform-sample-texturecube-array-lod-l117"></a>
<a id="mc-platform-sample-texturecube-array-bias-l118"></a>
<a id="mc-platform-sample-texturecube-array-l120"></a>
<a id="mc-platform-sample-texturecube-array-lod-l121"></a>
<a id="mc-platform-sample-texturecube-array-bias-l122"></a>
<a id="mc-platform-sample-texture3d-l125"></a>
<a id="mc-platform-sample-texture3d-lod-l126"></a>
<a id="mc-sample-texture2d-l128"></a>
<a id="mc-sample-texture2d-lod-l129"></a>
<a id="mc-sample-texture2d-bias-l130"></a>
<a id="mc-sample-texture2d-grad-l131"></a>
<a id="mc-sample-texture2d-array-l132"></a>
<a id="mc-sample-texture2d-array-lod-l133"></a>
<a id="mc-sample-texture2d-array-bias-l134"></a>
<a id="mc-sample-texture2d-array-grad-l135"></a>
<a id="mc-sample-texturecube-l136"></a>
<a id="mc-sample-texturecube-lod-l137"></a>
<a id="mc-sample-texturecube-bias-l138"></a>
<a id="mc-sample-texturecube-array-l139"></a>
<a id="mc-sample-texturecube-array-lod-l140"></a>
<a id="mc-sample-texturecube-array-bias-l141"></a>
<a id="mc-sample-texture3d-l142"></a>
<a id="mc-sample-texture3d-lod-l143"></a>
<a id="mc-sample-texture2d-shadow-l145"></a>
<a id="mc-sample-texture2d-array-shadow-l146"></a>
<a id="mc-sample-texturecube-shadow-l147"></a>
<a id="mc-sample-texturecube-array-shadow-l148"></a>
<a id="mc-sample-depth-texture-l150"></a>
<a id="mc-sample-depth-texture-lod-l151"></a>
<a id="mc-load-texture2d-l153"></a>
<a id="mc-load-texture2d-lod-l154"></a>
<a id="mc-load-texture2d-msaa-l155"></a>
<a id="mc-load-texture2d-array-l156"></a>
<a id="mc-load-texture2d-array-msaa-l157"></a>
<a id="mc-load-texture2d-array-lod-l158"></a>
<a id="mc-load-texture3d-l159"></a>
<a id="mc-load-texture3d-lod-l160"></a>
<a id="mc-platform-support-gather-l163"></a>
<a id="mc-gather-texture2d-l164"></a>
<a id="mc-gather-texture2d-array-l165"></a>
<a id="mc-gather-texturecube-l166"></a>
<a id="mc-gather-texturecube-array-l168"></a>
<a id="mc-gather-texturecube-array-l170"></a>
<a id="mc-gather-red-texture2d-l172"></a>
<a id="mc-gather-green-texture2d-l173"></a>
<a id="mc-gather-blue-texture2d-l174"></a>
<a id="mc-gather-alpha-texture2d-l175"></a>
<a id="mc-gather-texture2d-l177"></a>
<a id="mc-gather-texture2d-array-l178"></a>
<a id="mc-gather-texturecube-l179"></a>
<a id="mc-gather-texturecube-array-l180"></a>
<a id="mc-gather-red-texture2d-l181"></a>
<a id="mc-gather-green-texture2d-l182"></a>
<a id="mc-gather-blue-texture2d-l183"></a>
<a id="mc-gather-alpha-texture2d-l184"></a>
</div>
