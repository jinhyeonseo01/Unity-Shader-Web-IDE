---
title: "(Generated Code) <CORE>/ShaderLibrary/API/GLCore.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/API/GLCore.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 185
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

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

## Definitions

<a id="mc-unity-near-clip-value-l5"></a>
### Macro: `UNITY_NEAR_CLIP_VALUE`

- line: 5
- snippet: `#define UNITY_NEAR_CLIP_VALUE (-1.0)`

<a id="mc-unity-raw-far-clip-value-l8"></a>
### Macro: `UNITY_RAW_FAR_CLIP_VALUE`

- line: 8
- snippet: `#define UNITY_RAW_FAR_CLIP_VALUE (1.0)`

<a id="mc-vertexid-semantic-l9"></a>
### Macro: `VERTEXID_SEMANTIC`

- line: 9
- snippet: `#define VERTEXID_SEMANTIC SV_VertexID`

<a id="mc-instanceid-semantic-l10"></a>
### Macro: `INSTANCEID_SEMANTIC`

- line: 10
- snippet: `#define INSTANCEID_SEMANTIC SV_InstanceID`

<a id="mc-front-face-semantic-l11"></a>
### Macro: `FRONT_FACE_SEMANTIC`

- line: 11
- snippet: `#define FRONT_FACE_SEMANTIC VFACE`

<a id="mc-front-face-type-l12"></a>
### Macro: `FRONT_FACE_TYPE`

- line: 12
- snippet: `#define FRONT_FACE_TYPE float`

<a id="mc-is-front-vface-l13"></a>
### Macro: `IS_FRONT_VFACE`

- line: 13
- snippet: `#define IS_FRONT_VFACE(VAL, FRONT, BACK) ((VAL > 0.0) ? (FRONT) : (BACK))`

<a id="mc-error-on-unsupported-function-l15"></a>
### Macro: `ERROR_ON_UNSUPPORTED_FUNCTION`

- line: 15
- snippet: `#define ERROR_ON_UNSUPPORTED_FUNCTION(funcName) #error #funcName is not supported on GLCORE`

<a id="mc-cbuffer-start-l17"></a>
### Macro: `CBUFFER_START`

- line: 17
- snippet: `#define CBUFFER_START(name) cbuffer name {`

<a id="mc-cbuffer-end-l18"></a>
### Macro: `CBUFFER_END`

- line: 18
- snippet: `#define CBUFFER_END };`

<a id="mc-platform-supports-explicit-binding-l20"></a>
### Macro: `PLATFORM_SUPPORTS_EXPLICIT_BINDING`

- line: 20
- snippet: `#define PLATFORM_SUPPORTS_EXPLICIT_BINDING`

<a id="mc-unity-branch-l23"></a>
### Macro: `UNITY_BRANCH`

- line: 23
- snippet: `#define UNITY_BRANCH        [branch]`

<a id="mc-unity-flatten-l24"></a>
### Macro: `UNITY_FLATTEN`

- line: 24
- snippet: `#define UNITY_FLATTEN       [flatten]`

<a id="mc-unity-unroll-l25"></a>
### Macro: `UNITY_UNROLL`

- line: 25
- snippet: `#define UNITY_UNROLL        [unroll]`

<a id="mc-unity-unrollx-l26"></a>
### Macro: `UNITY_UNROLLX`

- line: 26
- snippet: `#define UNITY_UNROLLX(_x)   [unroll(_x)]`

<a id="mc-unity-loop-l27"></a>
### Macro: `UNITY_LOOP`

- line: 27
- snippet: `#define UNITY_LOOP          [loop]`

<a id="mc-zero-initialize-l31"></a>
### Macro: `ZERO_INITIALIZE`

- line: 31
- snippet: `#define ZERO_INITIALIZE(type, name) name = (type)0;`

<a id="mc-zero-initialize-array-l32"></a>
### Macro: `ZERO_INITIALIZE_ARRAY`

- line: 32
- snippet: `#define ZERO_INITIALIZE_ARRAY(type, name, arraySize) { for (int arrayIndex = 0; arrayIndex < arraySize; arrayIndex++) { name[arrayIndex] = (type)0; } }`

<a id="mc-calculate-texture2d-lod-l36"></a>
### Macro: `CALCULATE_TEXTURE2D_LOD`

- line: 36
- snippet: `#define CALCULATE_TEXTURE2D_LOD(textureName, samplerName, coord2) textureName.CalculateLevelOfDetail(samplerName, coord2)`

<a id="mc-texture2d-l40"></a>
### Macro: `TEXTURE2D`

- line: 40
- snippet: `#define TEXTURE2D(textureName)                  Texture2D textureName`

<a id="mc-texture2d-array-l41"></a>
### Macro: `TEXTURE2D_ARRAY`

- line: 41
- snippet: `#define TEXTURE2D_ARRAY(textureName)            Texture2DArray textureName`

<a id="mc-texturecube-l42"></a>
### Macro: `TEXTURECUBE`

- line: 42
- snippet: `#define TEXTURECUBE(textureName)                TextureCube textureName`

<a id="mc-texturecube-array-l43"></a>
### Macro: `TEXTURECUBE_ARRAY`

- line: 43
- snippet: `#define TEXTURECUBE_ARRAY(textureName)          TextureCubeArray textureName`

<a id="mc-texture3d-l44"></a>
### Macro: `TEXTURE3D`

- line: 44
- snippet: `#define TEXTURE3D(textureName)                  Texture3D textureName`

<a id="mc-texture2d-float-l46"></a>
### Macro: `TEXTURE2D_FLOAT`

- line: 46
- snippet: `#define TEXTURE2D_FLOAT(textureName)            TEXTURE2D(textureName)`

<a id="mc-texture2d-array-float-l47"></a>
### Macro: `TEXTURE2D_ARRAY_FLOAT`

- line: 47
- snippet: `#define TEXTURE2D_ARRAY_FLOAT(textureName)      TEXTURE2D_ARRAY(textureName)`

<a id="mc-texturecube-float-l48"></a>
### Macro: `TEXTURECUBE_FLOAT`

- line: 48
- snippet: `#define TEXTURECUBE_FLOAT(textureName)          TEXTURECUBE(textureName)`

<a id="mc-texturecube-array-float-l49"></a>
### Macro: `TEXTURECUBE_ARRAY_FLOAT`

- line: 49
- snippet: `#define TEXTURECUBE_ARRAY_FLOAT(textureName)    TEXTURECUBE_ARRAY(textureName)`

<a id="mc-texture3d-float-l50"></a>
### Macro: `TEXTURE3D_FLOAT`

- line: 50
- snippet: `#define TEXTURE3D_FLOAT(textureName)            TEXTURE3D(textureName)`

<a id="mc-texture2d-half-l52"></a>
### Macro: `TEXTURE2D_HALF`

- line: 52
- snippet: `#define TEXTURE2D_HALF(textureName)             TEXTURE2D(textureName)`

<a id="mc-texture2d-array-half-l53"></a>
### Macro: `TEXTURE2D_ARRAY_HALF`

- line: 53
- snippet: `#define TEXTURE2D_ARRAY_HALF(textureName)       TEXTURE2D_ARRAY(textureName)`

<a id="mc-texturecube-half-l54"></a>
### Macro: `TEXTURECUBE_HALF`

- line: 54
- snippet: `#define TEXTURECUBE_HALF(textureName)           TEXTURECUBE(textureName)`

<a id="mc-texturecube-array-half-l55"></a>
### Macro: `TEXTURECUBE_ARRAY_HALF`

- line: 55
- snippet: `#define TEXTURECUBE_ARRAY_HALF(textureName)     TEXTURECUBE_ARRAY(textureName)`

<a id="mc-texture3d-half-l56"></a>
### Macro: `TEXTURE3D_HALF`

- line: 56
- snippet: `#define TEXTURE3D_HALF(textureName)             TEXTURE3D(textureName)`

<a id="mc-texture2d-shadow-l58"></a>
### Macro: `TEXTURE2D_SHADOW`

- line: 58
- snippet: `#define TEXTURE2D_SHADOW(textureName)           TEXTURE2D(textureName)`

<a id="mc-texture2d-array-shadow-l59"></a>
### Macro: `TEXTURE2D_ARRAY_SHADOW`

- line: 59
- snippet: `#define TEXTURE2D_ARRAY_SHADOW(textureName)     TEXTURE2D_ARRAY(textureName)`

<a id="mc-texturecube-shadow-l60"></a>
### Macro: `TEXTURECUBE_SHADOW`

- line: 60
- snippet: `#define TEXTURECUBE_SHADOW(textureName)         TEXTURECUBE(textureName)`

<a id="mc-texturecube-array-shadow-l61"></a>
### Macro: `TEXTURECUBE_ARRAY_SHADOW`

- line: 61
- snippet: `#define TEXTURECUBE_ARRAY_SHADOW(textureName)   TEXTURECUBE_ARRAY(textureName)`

<a id="mc-typed-texture2d-l63"></a>
### Macro: `TYPED_TEXTURE2D`

- line: 63
- snippet: `#define TYPED_TEXTURE2D(type, textureName)       Texture2D<type> textureName`

<a id="mc-typed-texture2d-array-l64"></a>
### Macro: `TYPED_TEXTURE2D_ARRAY`

- line: 64
- snippet: `#define TYPED_TEXTURE2D_ARRAY(type, textureName) Texture2DArray<type> textureName`

<a id="mc-typed-texture3d-l65"></a>
### Macro: `TYPED_TEXTURE3D`

- line: 65
- snippet: `#define TYPED_TEXTURE3D(type, textureName)       Texture3D<type> textureName`

<a id="mc-rw-texture2d-l68"></a>
### Macro: `RW_TEXTURE2D`

- line: 68
- snippet: `#define RW_TEXTURE2D(type, textureName)          RWTexture2D<type> textureName`

<a id="mc-rw-texture2d-array-l69"></a>
### Macro: `RW_TEXTURE2D_ARRAY`

- line: 69
- snippet: `#define RW_TEXTURE2D_ARRAY(type, textureName)    RWTexture2DArray<type> textureName`

<a id="mc-rw-texture3d-l70"></a>
### Macro: `RW_TEXTURE3D`

- line: 70
- snippet: `#define RW_TEXTURE3D(type, textureName)          RWTexture3D<type> textureName`

<a id="mc-rw-texture2d-l72"></a>
### Macro: `RW_TEXTURE2D`

- line: 72
- snippet: `#define RW_TEXTURE2D(type, textureName)          ERROR_ON_UNSUPPORTED_FUNCTION(RWTexture2D)`

<a id="mc-rw-texture2d-array-l73"></a>
### Macro: `RW_TEXTURE2D_ARRAY`

- line: 73
- snippet: `#define RW_TEXTURE2D_ARRAY(type, textureName)    ERROR_ON_UNSUPPORTED_FUNCTION(RWTexture2DArray)`

<a id="mc-rw-texture3d-l74"></a>
### Macro: `RW_TEXTURE3D`

- line: 74
- snippet: `#define RW_TEXTURE3D(type, textureName)          ERROR_ON_UNSUPPORTED_FUNCTION(RWTexture3D)`

<a id="mc-sampler-l77"></a>
### Macro: `SAMPLER`

- line: 77
- snippet: `#define SAMPLER(samplerName)                    SamplerState samplerName`

<a id="mc-sampler-cmp-l78"></a>
### Macro: `SAMPLER_CMP`

- line: 78
- snippet: `#define SAMPLER_CMP(samplerName)                SamplerComparisonState samplerName`

<a id="mc-assign-sampler-l79"></a>
### Macro: `ASSIGN_SAMPLER`

- line: 79
- snippet: `#define ASSIGN_SAMPLER(samplerName, samplerValue) samplerName = samplerValue`

<a id="mc-texture2d-param-l81"></a>
### Macro: `TEXTURE2D_PARAM`

- line: 81
- snippet: `#define TEXTURE2D_PARAM(textureName, samplerName)                 TEXTURE2D(textureName),         SAMPLER(samplerName)`

<a id="mc-texture2d-array-param-l82"></a>
### Macro: `TEXTURE2D_ARRAY_PARAM`

- line: 82
- snippet: `#define TEXTURE2D_ARRAY_PARAM(textureName, samplerName)           TEXTURE2D_ARRAY(textureName),   SAMPLER(samplerName)`

<a id="mc-texturecube-param-l83"></a>
### Macro: `TEXTURECUBE_PARAM`

- line: 83
- snippet: `#define TEXTURECUBE_PARAM(textureName, samplerName)               TEXTURECUBE(textureName),       SAMPLER(samplerName)`

<a id="mc-texturecube-array-param-l84"></a>
### Macro: `TEXTURECUBE_ARRAY_PARAM`

- line: 84
- snippet: `#define TEXTURECUBE_ARRAY_PARAM(textureName, samplerName)         TEXTURECUBE_ARRAY(textureName), SAMPLER(samplerName)`

<a id="mc-texture3d-param-l85"></a>
### Macro: `TEXTURE3D_PARAM`

- line: 85
- snippet: `#define TEXTURE3D_PARAM(textureName, samplerName)                 TEXTURE3D(textureName),         SAMPLER(samplerName)`

<a id="mc-texture2d-shadow-param-l87"></a>
### Macro: `TEXTURE2D_SHADOW_PARAM`

- line: 87
- snippet: `#define TEXTURE2D_SHADOW_PARAM(textureName, samplerName)          TEXTURE2D(textureName),         SAMPLER_CMP(samplerName)`

<a id="mc-texture2d-array-shadow-param-l88"></a>
### Macro: `TEXTURE2D_ARRAY_SHADOW_PARAM`

- line: 88
- snippet: `#define TEXTURE2D_ARRAY_SHADOW_PARAM(textureName, samplerName)    TEXTURE2D_ARRAY(textureName),   SAMPLER_CMP(samplerName)`

<a id="mc-texturecube-shadow-param-l89"></a>
### Macro: `TEXTURECUBE_SHADOW_PARAM`

- line: 89
- snippet: `#define TEXTURECUBE_SHADOW_PARAM(textureName, samplerName)        TEXTURECUBE(textureName),       SAMPLER_CMP(samplerName)`

<a id="mc-texturecube-array-shadow-param-l90"></a>
### Macro: `TEXTURECUBE_ARRAY_SHADOW_PARAM`

- line: 90
- snippet: `#define TEXTURECUBE_ARRAY_SHADOW_PARAM(textureName, samplerName)  TEXTURECUBE_ARRAY(textureName), SAMPLER_CMP(samplerName)`

<a id="mc-texture2d-args-l92"></a>
### Macro: `TEXTURE2D_ARGS`

- line: 92
- snippet: `#define TEXTURE2D_ARGS(textureName, samplerName)                textureName, samplerName`

<a id="mc-texture2d-array-args-l93"></a>
### Macro: `TEXTURE2D_ARRAY_ARGS`

- line: 93
- snippet: `#define TEXTURE2D_ARRAY_ARGS(textureName, samplerName)          textureName, samplerName`

<a id="mc-texturecube-args-l94"></a>
### Macro: `TEXTURECUBE_ARGS`

- line: 94
- snippet: `#define TEXTURECUBE_ARGS(textureName, samplerName)              textureName, samplerName`

<a id="mc-texturecube-array-args-l95"></a>
### Macro: `TEXTURECUBE_ARRAY_ARGS`

- line: 95
- snippet: `#define TEXTURECUBE_ARRAY_ARGS(textureName, samplerName)        textureName, samplerName`

<a id="mc-texture3d-args-l96"></a>
### Macro: `TEXTURE3D_ARGS`

- line: 96
- snippet: `#define TEXTURE3D_ARGS(textureName, samplerName)                textureName, samplerName`

<a id="mc-texture2d-shadow-args-l98"></a>
### Macro: `TEXTURE2D_SHADOW_ARGS`

- line: 98
- snippet: `#define TEXTURE2D_SHADOW_ARGS(textureName, samplerName)         textureName, samplerName`

<a id="mc-texture2d-array-shadow-args-l99"></a>
### Macro: `TEXTURE2D_ARRAY_SHADOW_ARGS`

- line: 99
- snippet: `#define TEXTURE2D_ARRAY_SHADOW_ARGS(textureName, samplerName)   textureName, samplerName`

<a id="mc-texturecube-shadow-args-l100"></a>
### Macro: `TEXTURECUBE_SHADOW_ARGS`

- line: 100
- snippet: `#define TEXTURECUBE_SHADOW_ARGS(textureName, samplerName)       textureName, samplerName`

<a id="mc-texturecube-array-shadow-args-l101"></a>
### Macro: `TEXTURECUBE_ARRAY_SHADOW_ARGS`

- line: 101
- snippet: `#define TEXTURECUBE_ARRAY_SHADOW_ARGS(textureName, samplerName) textureName, samplerName`

<a id="mc-platform-sample-texture2d-l103"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D`

- line: 103
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D(textureName, samplerName, coord2)                               textureName.Sample(samplerName, coord2)`

<a id="mc-platform-sample-texture2d-lod-l104"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_LOD`

- line: 104
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod)                      textureName.SampleLevel(samplerName, coord2, lod)`

<a id="mc-platform-sample-texture2d-bias-l105"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_BIAS`

- line: 105
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2, bias)                    textureName.SampleBias(samplerName, coord2, bias)`

<a id="mc-platform-sample-texture2d-grad-l106"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_GRAD`

- line: 106
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, ddx, ddy)                textureName.SampleGrad(samplerName, coord2, ddx, ddy)`

<a id="mc-platform-sample-texture2d-array-l107"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_ARRAY`

- line: 107
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)                  textureName.Sample(samplerName, float3(coord2, index))`

<a id="mc-platform-sample-texture2d-array-lod-l108"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD`

- line: 108
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, index, lod)         textureName.SampleLevel(samplerName, float3(coord2, index), lod)`

<a id="mc-platform-sample-texture2d-array-bias-l109"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS`

- line: 109
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, bias)       textureName.SampleBias(samplerName, float3(coord2, index), bias)`

<a id="mc-platform-sample-texture2d-array-grad-l110"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD`

- line: 110
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD(textureName, samplerName, coord2, index, dpdx, dpdy) textureName.SampleGrad(samplerName, float3(coord2, index), dpdx, dpdy)`

<a id="mc-platform-sample-texturecube-l111"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE`

- line: 111
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE(textureName, samplerName, coord3)                             textureName.Sample(samplerName, coord3)`

<a id="mc-platform-sample-texturecube-lod-l112"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_LOD`

- line: 112
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_LOD(textureName, samplerName, coord3, lod)                    textureName.SampleLevel(samplerName, coord3, lod)`

<a id="mc-platform-sample-texturecube-bias-l113"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_BIAS`

- line: 113
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, bias)                  textureName.SampleBias(samplerName, coord3, bias)`

<a id="mc-platform-sample-texturecube-array-l116"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY`

- line: 116
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)                textureName.Sample(samplerName, float4(coord3, index))`

<a id="mc-platform-sample-texturecube-array-lod-l117"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD`

- line: 117
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)       textureName.SampleLevel(samplerName, float4(coord3, index), lod)`

<a id="mc-platform-sample-texturecube-array-bias-l118"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS`

- line: 118
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)     textureName.SampleBias(samplerName, float4(coord3, index), bias)`

<a id="mc-platform-sample-texturecube-array-l120"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY`

- line: 120
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)                ERROR_ON_UNSUPPORTED_FUNCTION(SAMPLE_TEXTURECUBE_ARRAY)`

<a id="mc-platform-sample-texturecube-array-lod-l121"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD`

- line: 121
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)       ERROR_ON_UNSUPPORTED_FUNCTION(SAMPLE_TEXTURECUBE_ARRAY_LOD)`

<a id="mc-platform-sample-texturecube-array-bias-l122"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS`

- line: 122
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)     ERROR_ON_UNSUPPORTED_FUNCTION(SAMPLE_TEXTURECUBE_ARRAY_BIAS)`

<a id="mc-platform-sample-texture3d-l125"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE3D`

- line: 125
- snippet: `#define PLATFORM_SAMPLE_TEXTURE3D(textureName, samplerName, coord3)                               textureName.Sample(samplerName, coord3)`

<a id="mc-platform-sample-texture3d-lod-l126"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE3D_LOD`

- line: 126
- snippet: `#define PLATFORM_SAMPLE_TEXTURE3D_LOD(textureName, samplerName, coord3, lod)                      textureName.SampleLevel(samplerName, coord3, lod)`

<a id="mc-sample-texture2d-l128"></a>
### Macro: `SAMPLE_TEXTURE2D`

- line: 128
- snippet: `#define SAMPLE_TEXTURE2D(textureName, samplerName, coord2)                               PLATFORM_SAMPLE_TEXTURE2D(textureName, samplerName, coord2)`

<a id="mc-sample-texture2d-lod-l129"></a>
### Macro: `SAMPLE_TEXTURE2D_LOD`

- line: 129
- snippet: `#define SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod)                      PLATFORM_SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod)`

<a id="mc-sample-texture2d-bias-l130"></a>
### Macro: `SAMPLE_TEXTURE2D_BIAS`

- line: 130
- snippet: `#define SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2, bias)                    PLATFORM_SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2, bias)`

<a id="mc-sample-texture2d-grad-l131"></a>
### Macro: `SAMPLE_TEXTURE2D_GRAD`

- line: 131
- snippet: `#define SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, dpdx, dpdy)              PLATFORM_SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, dpdx, dpdy)`

<a id="mc-sample-texture2d-array-l132"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY`

- line: 132
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)                  PLATFORM_SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)`

<a id="mc-sample-texture2d-array-lod-l133"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY_LOD`

- line: 133
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, index, lod)         PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, index, lod)`

<a id="mc-sample-texture2d-array-bias-l134"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY_BIAS`

- line: 134
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, bias)       PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, bias)`

<a id="mc-sample-texture2d-array-grad-l135"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY_GRAD`

- line: 135
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY_GRAD(textureName, samplerName, coord2, index, dpdx, dpdy) PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD(textureName, samplerName, coord2, index, dpdx, dpdy)`

<a id="mc-sample-texturecube-l136"></a>
### Macro: `SAMPLE_TEXTURECUBE`

- line: 136
- snippet: `#define SAMPLE_TEXTURECUBE(textureName, samplerName, coord3)                             PLATFORM_SAMPLE_TEXTURECUBE(textureName, samplerName, coord3)`

<a id="mc-sample-texturecube-lod-l137"></a>
### Macro: `SAMPLE_TEXTURECUBE_LOD`

- line: 137
- snippet: `#define SAMPLE_TEXTURECUBE_LOD(textureName, samplerName, coord3, lod)                    PLATFORM_SAMPLE_TEXTURECUBE_LOD(textureName, samplerName, coord3, lod)`

<a id="mc-sample-texturecube-bias-l138"></a>
### Macro: `SAMPLE_TEXTURECUBE_BIAS`

- line: 138
- snippet: `#define SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, bias)                  PLATFORM_SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, bias)`

<a id="mc-sample-texturecube-array-l139"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY`

- line: 139
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)                PLATFORM_SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)`

<a id="mc-sample-texturecube-array-lod-l140"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY_LOD`

- line: 140
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)       PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)`

<a id="mc-sample-texturecube-array-bias-l141"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY_BIAS`

- line: 141
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)     PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)`

<a id="mc-sample-texture3d-l142"></a>
### Macro: `SAMPLE_TEXTURE3D`

- line: 142
- snippet: `#define SAMPLE_TEXTURE3D(textureName, samplerName, coord3)                               PLATFORM_SAMPLE_TEXTURE3D(textureName, samplerName, coord3)`

<a id="mc-sample-texture3d-lod-l143"></a>
### Macro: `SAMPLE_TEXTURE3D_LOD`

- line: 143
- snippet: `#define SAMPLE_TEXTURE3D_LOD(textureName, samplerName, coord3, lod)                      PLATFORM_SAMPLE_TEXTURE3D_LOD(textureName, samplerName, coord3, lod)`

<a id="mc-sample-texture2d-shadow-l145"></a>
### Macro: `SAMPLE_TEXTURE2D_SHADOW`

- line: 145
- snippet: `#define SAMPLE_TEXTURE2D_SHADOW(textureName, samplerName, coord3)                   textureName.SampleCmpLevelZero(samplerName, (coord3).xy, (coord3).z)`

<a id="mc-sample-texture2d-array-shadow-l146"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY_SHADOW`

- line: 146
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY_SHADOW(textureName, samplerName, coord3, index)      textureName.SampleCmpLevelZero(samplerName, float3((coord3).xy, index), (coord3).z)`

<a id="mc-sample-texturecube-shadow-l147"></a>
### Macro: `SAMPLE_TEXTURECUBE_SHADOW`

- line: 147
- snippet: `#define SAMPLE_TEXTURECUBE_SHADOW(textureName, samplerName, coord4)                 textureName.SampleCmpLevelZero(samplerName, (coord4).xyz, (coord4).w)`

<a id="mc-sample-texturecube-array-shadow-l148"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY_SHADOW`

- line: 148
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY_SHADOW(textureName, samplerName, coord4, index)    textureName.SampleCmpLevelZero(samplerName, float4((coord4).xyz, index), (coord4).w)`

<a id="mc-sample-depth-texture-l150"></a>
### Macro: `SAMPLE_DEPTH_TEXTURE`

- line: 150
- snippet: `#define SAMPLE_DEPTH_TEXTURE(textureName, samplerName, coord2)                      SAMPLE_TEXTURE2D(textureName, samplerName, coord2).r`

<a id="mc-sample-depth-texture-lod-l151"></a>
### Macro: `SAMPLE_DEPTH_TEXTURE_LOD`

- line: 151
- snippet: `#define SAMPLE_DEPTH_TEXTURE_LOD(textureName, samplerName, coord2, lod)             SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod).r`

<a id="mc-load-texture2d-l153"></a>
### Macro: `LOAD_TEXTURE2D`

- line: 153
- snippet: `#define LOAD_TEXTURE2D(textureName, unCoord2)                                   textureName.Load(int3(unCoord2, 0))`

<a id="mc-load-texture2d-lod-l154"></a>
### Macro: `LOAD_TEXTURE2D_LOD`

- line: 154
- snippet: `#define LOAD_TEXTURE2D_LOD(textureName, unCoord2, lod)                          textureName.Load(int3(unCoord2, lod))`

<a id="mc-load-texture2d-msaa-l155"></a>
### Macro: `LOAD_TEXTURE2D_MSAA`

- line: 155
- snippet: `#define LOAD_TEXTURE2D_MSAA(textureName, unCoord2, sampleIndex)                 textureName.Load(unCoord2, sampleIndex)`

<a id="mc-load-texture2d-array-l156"></a>
### Macro: `LOAD_TEXTURE2D_ARRAY`

- line: 156
- snippet: `#define LOAD_TEXTURE2D_ARRAY(textureName, unCoord2, index)                      textureName.Load(int4(unCoord2, index, 0))`

<a id="mc-load-texture2d-array-msaa-l157"></a>
### Macro: `LOAD_TEXTURE2D_ARRAY_MSAA`

- line: 157
- snippet: `#define LOAD_TEXTURE2D_ARRAY_MSAA(textureName, unCoord2, index, sampleIndex)    textureName.Load(int3(unCoord2, index), sampleIndex)`

<a id="mc-load-texture2d-array-lod-l158"></a>
### Macro: `LOAD_TEXTURE2D_ARRAY_LOD`

- line: 158
- snippet: `#define LOAD_TEXTURE2D_ARRAY_LOD(textureName, unCoord2, index, lod)             textureName.Load(int4(unCoord2, index, lod))`

<a id="mc-load-texture3d-l159"></a>
### Macro: `LOAD_TEXTURE3D`

- line: 159
- snippet: `#define LOAD_TEXTURE3D(textureName, unCoord3)                                   textureName.Load(int4(unCoord3, 0))`

<a id="mc-load-texture3d-lod-l160"></a>
### Macro: `LOAD_TEXTURE3D_LOD`

- line: 160
- snippet: `#define LOAD_TEXTURE3D_LOD(textureName, unCoord3, lod)                          textureName.Load(int4(unCoord3, lod))`

<a id="mc-platform-support-gather-l163"></a>
### Macro: `PLATFORM_SUPPORT_GATHER`

- line: 163
- snippet: `#define PLATFORM_SUPPORT_GATHER`

<a id="mc-gather-texture2d-l164"></a>
### Macro: `GATHER_TEXTURE2D`

- line: 164
- snippet: `#define GATHER_TEXTURE2D(textureName, samplerName, coord2)                  textureName.Gather(samplerName, coord2)`

<a id="mc-gather-texture2d-array-l165"></a>
### Macro: `GATHER_TEXTURE2D_ARRAY`

- line: 165
- snippet: `#define GATHER_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)     textureName.Gather(samplerName, float3(coord2, index))`

<a id="mc-gather-texturecube-l166"></a>
### Macro: `GATHER_TEXTURECUBE`

- line: 166
- snippet: `#define GATHER_TEXTURECUBE(textureName, samplerName, coord3)                textureName.Gather(samplerName, coord3)`

<a id="mc-gather-texturecube-array-l168"></a>
### Macro: `GATHER_TEXTURECUBE_ARRAY`

- line: 168
- snippet: `#define GATHER_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)   textureName.Gather(samplerName, float4(coord3, index))`

<a id="mc-gather-texturecube-array-l170"></a>
### Macro: `GATHER_TEXTURECUBE_ARRAY`

- line: 170
- snippet: `#define GATHER_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)   ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_TEXTURECUBE_ARRAY)`

<a id="mc-gather-red-texture2d-l172"></a>
### Macro: `GATHER_RED_TEXTURE2D`

- line: 172
- snippet: `#define GATHER_RED_TEXTURE2D(textureName, samplerName, coord2)              textureName.GatherRed(samplerName, coord2)`

<a id="mc-gather-green-texture2d-l173"></a>
### Macro: `GATHER_GREEN_TEXTURE2D`

- line: 173
- snippet: `#define GATHER_GREEN_TEXTURE2D(textureName, samplerName, coord2)            textureName.GatherGreen(samplerName, coord2)`

<a id="mc-gather-blue-texture2d-l174"></a>
### Macro: `GATHER_BLUE_TEXTURE2D`

- line: 174
- snippet: `#define GATHER_BLUE_TEXTURE2D(textureName, samplerName, coord2)             textureName.GatherBlue(samplerName, coord2)`

<a id="mc-gather-alpha-texture2d-l175"></a>
### Macro: `GATHER_ALPHA_TEXTURE2D`

- line: 175
- snippet: `#define GATHER_ALPHA_TEXTURE2D(textureName, samplerName, coord2)            textureName.GatherAlpha(samplerName, coord2)`

<a id="mc-gather-texture2d-l177"></a>
### Macro: `GATHER_TEXTURE2D`

- line: 177
- snippet: `#define GATHER_TEXTURE2D(textureName, samplerName, coord2)                  ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_TEXTURE2D)`

<a id="mc-gather-texture2d-array-l178"></a>
### Macro: `GATHER_TEXTURE2D_ARRAY`

- line: 178
- snippet: `#define GATHER_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)     ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_TEXTURE2D_ARRAY)`

<a id="mc-gather-texturecube-l179"></a>
### Macro: `GATHER_TEXTURECUBE`

- line: 179
- snippet: `#define GATHER_TEXTURECUBE(textureName, samplerName, coord3)                ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_TEXTURECUBE)`

<a id="mc-gather-texturecube-array-l180"></a>
### Macro: `GATHER_TEXTURECUBE_ARRAY`

- line: 180
- snippet: `#define GATHER_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)   ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_TEXTURECUBE_ARRAY)`

<a id="mc-gather-red-texture2d-l181"></a>
### Macro: `GATHER_RED_TEXTURE2D`

- line: 181
- snippet: `#define GATHER_RED_TEXTURE2D(textureName, samplerName, coord2)              ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_RED_TEXTURE2D)`

<a id="mc-gather-green-texture2d-l182"></a>
### Macro: `GATHER_GREEN_TEXTURE2D`

- line: 182
- snippet: `#define GATHER_GREEN_TEXTURE2D(textureName, samplerName, coord2)            ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_GREEN_TEXTURE2D)`

<a id="mc-gather-blue-texture2d-l183"></a>
### Macro: `GATHER_BLUE_TEXTURE2D`

- line: 183
- snippet: `#define GATHER_BLUE_TEXTURE2D(textureName, samplerName, coord2)             ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_BLUE_TEXTURE2D)`

<a id="mc-gather-alpha-texture2d-l184"></a>
### Macro: `GATHER_ALPHA_TEXTURE2D`

- line: 184
- snippet: `#define GATHER_ALPHA_TEXTURE2D(textureName, samplerName, coord2)            ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_ALPHA_TEXTURE2D)`

## Code

```hlsl
#ifndef SHADER_API_GLCORE
#error GLES.hlsl should not be included if SHADER_API_GLCORE is not defined
#endif

#define UNITY_NEAR_CLIP_VALUE (-1.0)

// This value will not go through any matrix projection convertion
#define UNITY_RAW_FAR_CLIP_VALUE (1.0)
#define VERTEXID_SEMANTIC SV_VertexID
#define INSTANCEID_SEMANTIC SV_InstanceID
#define FRONT_FACE_SEMANTIC VFACE
#define FRONT_FACE_TYPE float
#define IS_FRONT_VFACE(VAL, FRONT, BACK) ((VAL > 0.0) ? (FRONT) : (BACK))

#define ERROR_ON_UNSUPPORTED_FUNCTION(funcName) #error #funcName is not supported on GLCORE

#define CBUFFER_START(name) cbuffer name {
#define CBUFFER_END };

#define PLATFORM_SUPPORTS_EXPLICIT_BINDING

// flow control attributes
#define UNITY_BRANCH        [branch]
#define UNITY_FLATTEN       [flatten]
#define UNITY_UNROLL        [unroll]
#define UNITY_UNROLLX(_x)   [unroll(_x)]
#define UNITY_LOOP          [loop]

// Initialize arbitrary structure with zero values.
// Do not exist on some platform, in this case we need to have a standard name that call a function that will initialize all parameters to 0
#define ZERO_INITIALIZE(type, name) name = (type)0;
#define ZERO_INITIALIZE_ARRAY(type, name, arraySize) { for (int arrayIndex = 0; arrayIndex < arraySize; arrayIndex++) { name[arrayIndex] = (type)0; } }

// Texture util abstraction

#define CALCULATE_TEXTURE2D_LOD(textureName, samplerName, coord2) textureName.CalculateLevelOfDetail(samplerName, coord2)

// Texture abstraction

#define TEXTURE2D(textureName)                  Texture2D textureName
#define TEXTURE2D_ARRAY(textureName)            Texture2DArray textureName
#define TEXTURECUBE(textureName)                TextureCube textureName
#define TEXTURECUBE_ARRAY(textureName)          TextureCubeArray textureName
#define TEXTURE3D(textureName)                  Texture3D textureName

#define TEXTURE2D_FLOAT(textureName)            TEXTURE2D(textureName)
#define TEXTURE2D_ARRAY_FLOAT(textureName)      TEXTURE2D_ARRAY(textureName)
#define TEXTURECUBE_FLOAT(textureName)          TEXTURECUBE(textureName)
#define TEXTURECUBE_ARRAY_FLOAT(textureName)    TEXTURECUBE_ARRAY(textureName)
#define TEXTURE3D_FLOAT(textureName)            TEXTURE3D(textureName)

#define TEXTURE2D_HALF(textureName)             TEXTURE2D(textureName)
#define TEXTURE2D_ARRAY_HALF(textureName)       TEXTURE2D_ARRAY(textureName)
#define TEXTURECUBE_HALF(textureName)           TEXTURECUBE(textureName)
#define TEXTURECUBE_ARRAY_HALF(textureName)     TEXTURECUBE_ARRAY(textureName)
#define TEXTURE3D_HALF(textureName)             TEXTURE3D(textureName)

#define TEXTURE2D_SHADOW(textureName)           TEXTURE2D(textureName)
#define TEXTURE2D_ARRAY_SHADOW(textureName)     TEXTURE2D_ARRAY(textureName)
#define TEXTURECUBE_SHADOW(textureName)         TEXTURECUBE(textureName)
#define TEXTURECUBE_ARRAY_SHADOW(textureName)   TEXTURECUBE_ARRAY(textureName)

#define TYPED_TEXTURE2D(type, textureName)       Texture2D<type> textureName
#define TYPED_TEXTURE2D_ARRAY(type, textureName) Texture2DArray<type> textureName
#define TYPED_TEXTURE3D(type, textureName)       Texture3D<type> textureName

#if SHADER_AVAILABLE_RANDOMWRITE
#define RW_TEXTURE2D(type, textureName)          RWTexture2D<type> textureName
#define RW_TEXTURE2D_ARRAY(type, textureName)    RWTexture2DArray<type> textureName
#define RW_TEXTURE3D(type, textureName)          RWTexture3D<type> textureName
#else
#define RW_TEXTURE2D(type, textureName)          ERROR_ON_UNSUPPORTED_FUNCTION(RWTexture2D)
#define RW_TEXTURE2D_ARRAY(type, textureName)    ERROR_ON_UNSUPPORTED_FUNCTION(RWTexture2DArray)
#define RW_TEXTURE3D(type, textureName)          ERROR_ON_UNSUPPORTED_FUNCTION(RWTexture3D)
#endif

#define SAMPLER(samplerName)                    SamplerState samplerName
#define SAMPLER_CMP(samplerName)                SamplerComparisonState samplerName
#define ASSIGN_SAMPLER(samplerName, samplerValue) samplerName = samplerValue

#define TEXTURE2D_PARAM(textureName, samplerName)                 TEXTURE2D(textureName),         SAMPLER(samplerName)
#define TEXTURE2D_ARRAY_PARAM(textureName, samplerName)           TEXTURE2D_ARRAY(textureName),   SAMPLER(samplerName)
#define TEXTURECUBE_PARAM(textureName, samplerName)               TEXTURECUBE(textureName),       SAMPLER(samplerName)
#define TEXTURECUBE_ARRAY_PARAM(textureName, samplerName)         TEXTURECUBE_ARRAY(textureName), SAMPLER(samplerName)
#define TEXTURE3D_PARAM(textureName, samplerName)                 TEXTURE3D(textureName),         SAMPLER(samplerName)

#define TEXTURE2D_SHADOW_PARAM(textureName, samplerName)          TEXTURE2D(textureName),         SAMPLER_CMP(samplerName)
#define TEXTURE2D_ARRAY_SHADOW_PARAM(textureName, samplerName)    TEXTURE2D_ARRAY(textureName),   SAMPLER_CMP(samplerName)
#define TEXTURECUBE_SHADOW_PARAM(textureName, samplerName)        TEXTURECUBE(textureName),       SAMPLER_CMP(samplerName)
#define TEXTURECUBE_ARRAY_SHADOW_PARAM(textureName, samplerName)  TEXTURECUBE_ARRAY(textureName), SAMPLER_CMP(samplerName)

#define TEXTURE2D_ARGS(textureName, samplerName)                textureName, samplerName
#define TEXTURE2D_ARRAY_ARGS(textureName, samplerName)          textureName, samplerName
#define TEXTURECUBE_ARGS(textureName, samplerName)              textureName, samplerName
#define TEXTURECUBE_ARRAY_ARGS(textureName, samplerName)        textureName, samplerName
#define TEXTURE3D_ARGS(textureName, samplerName)                textureName, samplerName

#define TEXTURE2D_SHADOW_ARGS(textureName, samplerName)         textureName, samplerName
#define TEXTURE2D_ARRAY_SHADOW_ARGS(textureName, samplerName)   textureName, samplerName
#define TEXTURECUBE_SHADOW_ARGS(textureName, samplerName)       textureName, samplerName
#define TEXTURECUBE_ARRAY_SHADOW_ARGS(textureName, samplerName) textureName, samplerName

#define PLATFORM_SAMPLE_TEXTURE2D(textureName, samplerName, coord2)                               textureName.Sample(samplerName, coord2)
#define PLATFORM_SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod)                      textureName.SampleLevel(samplerName, coord2, lod)
#define PLATFORM_SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2, bias)                    textureName.SampleBias(samplerName, coord2, bias)
#define PLATFORM_SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, ddx, ddy)                textureName.SampleGrad(samplerName, coord2, ddx, ddy)
#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)                  textureName.Sample(samplerName, float3(coord2, index))
#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, index, lod)         textureName.SampleLevel(samplerName, float3(coord2, index), lod)
#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, bias)       textureName.SampleBias(samplerName, float3(coord2, index), bias)
#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD(textureName, samplerName, coord2, index, dpdx, dpdy) textureName.SampleGrad(samplerName, float3(coord2, index), dpdx, dpdy)
#define PLATFORM_SAMPLE_TEXTURECUBE(textureName, samplerName, coord3)                             textureName.Sample(samplerName, coord3)
#define PLATFORM_SAMPLE_TEXTURECUBE_LOD(textureName, samplerName, coord3, lod)                    textureName.SampleLevel(samplerName, coord3, lod)
#define PLATFORM_SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, bias)                  textureName.SampleBias(samplerName, coord3, bias)

#if SHADER_AVAILABLE_CUBEARRAY
#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)                textureName.Sample(samplerName, float4(coord3, index))
#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)       textureName.SampleLevel(samplerName, float4(coord3, index), lod)
#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)     textureName.SampleBias(samplerName, float4(coord3, index), bias)
#else
#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)                ERROR_ON_UNSUPPORTED_FUNCTION(SAMPLE_TEXTURECUBE_ARRAY)
#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)       ERROR_ON_UNSUPPORTED_FUNCTION(SAMPLE_TEXTURECUBE_ARRAY_LOD)
#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)     ERROR_ON_UNSUPPORTED_FUNCTION(SAMPLE_TEXTURECUBE_ARRAY_BIAS)
#endif

#define PLATFORM_SAMPLE_TEXTURE3D(textureName, samplerName, coord3)                               textureName.Sample(samplerName, coord3)
#define PLATFORM_SAMPLE_TEXTURE3D_LOD(textureName, samplerName, coord3, lod)                      textureName.SampleLevel(samplerName, coord3, lod)

#define SAMPLE_TEXTURE2D(textureName, samplerName, coord2)                               PLATFORM_SAMPLE_TEXTURE2D(textureName, samplerName, coord2)
#define SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod)                      PLATFORM_SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod)
#define SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2, bias)                    PLATFORM_SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2, bias)
#define SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, dpdx, dpdy)              PLATFORM_SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, dpdx, dpdy)
#define SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)                  PLATFORM_SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)
#define SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, index, lod)         PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, index, lod)
#define SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, bias)       PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, bias)
#define SAMPLE_TEXTURE2D_ARRAY_GRAD(textureName, samplerName, coord2, index, dpdx, dpdy) PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD(textureName, samplerName, coord2, index, dpdx, dpdy)
#define SAMPLE_TEXTURECUBE(textureName, samplerName, coord3)                             PLATFORM_SAMPLE_TEXTURECUBE(textureName, samplerName, coord3)
#define SAMPLE_TEXTURECUBE_LOD(textureName, samplerName, coord3, lod)                    PLATFORM_SAMPLE_TEXTURECUBE_LOD(textureName, samplerName, coord3, lod)
#define SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, bias)                  PLATFORM_SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, bias)
#define SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)                PLATFORM_SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)
#define SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)       PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)
#define SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)     PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)
#define SAMPLE_TEXTURE3D(textureName, samplerName, coord3)                               PLATFORM_SAMPLE_TEXTURE3D(textureName, samplerName, coord3)
#define SAMPLE_TEXTURE3D_LOD(textureName, samplerName, coord3, lod)                      PLATFORM_SAMPLE_TEXTURE3D_LOD(textureName, samplerName, coord3, lod)

#define SAMPLE_TEXTURE2D_SHADOW(textureName, samplerName, coord3)                   textureName.SampleCmpLevelZero(samplerName, (coord3).xy, (coord3).z)
#define SAMPLE_TEXTURE2D_ARRAY_SHADOW(textureName, samplerName, coord3, index)      textureName.SampleCmpLevelZero(samplerName, float3((coord3).xy, index), (coord3).z)
#define SAMPLE_TEXTURECUBE_SHADOW(textureName, samplerName, coord4)                 textureName.SampleCmpLevelZero(samplerName, (coord4).xyz, (coord4).w)
#define SAMPLE_TEXTURECUBE_ARRAY_SHADOW(textureName, samplerName, coord4, index)    textureName.SampleCmpLevelZero(samplerName, float4((coord4).xyz, index), (coord4).w)

#define SAMPLE_DEPTH_TEXTURE(textureName, samplerName, coord2)                      SAMPLE_TEXTURE2D(textureName, samplerName, coord2).r
#define SAMPLE_DEPTH_TEXTURE_LOD(textureName, samplerName, coord2, lod)             SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod).r

#define LOAD_TEXTURE2D(textureName, unCoord2)                                   textureName.Load(int3(unCoord2, 0))
#define LOAD_TEXTURE2D_LOD(textureName, unCoord2, lod)                          textureName.Load(int3(unCoord2, lod))
#define LOAD_TEXTURE2D_MSAA(textureName, unCoord2, sampleIndex)                 textureName.Load(unCoord2, sampleIndex)
#define LOAD_TEXTURE2D_ARRAY(textureName, unCoord2, index)                      textureName.Load(int4(unCoord2, index, 0))
#define LOAD_TEXTURE2D_ARRAY_MSAA(textureName, unCoord2, index, sampleIndex)    textureName.Load(int3(unCoord2, index), sampleIndex)
#define LOAD_TEXTURE2D_ARRAY_LOD(textureName, unCoord2, index, lod)             textureName.Load(int4(unCoord2, index, lod))
#define LOAD_TEXTURE3D(textureName, unCoord3)                                   textureName.Load(int4(unCoord3, 0))
#define LOAD_TEXTURE3D_LOD(textureName, unCoord3, lod)                          textureName.Load(int4(unCoord3, lod))

#if SHADER_TARGET >= 45
#define PLATFORM_SUPPORT_GATHER
#define GATHER_TEXTURE2D(textureName, samplerName, coord2)                  textureName.Gather(samplerName, coord2)
#define GATHER_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)     textureName.Gather(samplerName, float3(coord2, index))
#define GATHER_TEXTURECUBE(textureName, samplerName, coord3)                textureName.Gather(samplerName, coord3)
#if SHADER_AVAILABLE_CUBEARRAY
#define GATHER_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)   textureName.Gather(samplerName, float4(coord3, index))
#else
#define GATHER_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)   ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_TEXTURECUBE_ARRAY)
#endif
#define GATHER_RED_TEXTURE2D(textureName, samplerName, coord2)              textureName.GatherRed(samplerName, coord2)
#define GATHER_GREEN_TEXTURE2D(textureName, samplerName, coord2)            textureName.GatherGreen(samplerName, coord2)
#define GATHER_BLUE_TEXTURE2D(textureName, samplerName, coord2)             textureName.GatherBlue(samplerName, coord2)
#define GATHER_ALPHA_TEXTURE2D(textureName, samplerName, coord2)            textureName.GatherAlpha(samplerName, coord2)
#else
#define GATHER_TEXTURE2D(textureName, samplerName, coord2)                  ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_TEXTURE2D)
#define GATHER_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)     ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_TEXTURE2D_ARRAY)
#define GATHER_TEXTURECUBE(textureName, samplerName, coord3)                ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_TEXTURECUBE)
#define GATHER_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)   ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_TEXTURECUBE_ARRAY)
#define GATHER_RED_TEXTURE2D(textureName, samplerName, coord2)              ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_RED_TEXTURE2D)
#define GATHER_GREEN_TEXTURE2D(textureName, samplerName, coord2)            ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_GREEN_TEXTURE2D)
#define GATHER_BLUE_TEXTURE2D(textureName, samplerName, coord2)             ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_BLUE_TEXTURE2D)
#define GATHER_ALPHA_TEXTURE2D(textureName, samplerName, coord2)            ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_ALPHA_TEXTURE2D)
#endif
```
