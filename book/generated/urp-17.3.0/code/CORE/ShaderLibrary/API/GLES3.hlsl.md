---
title: "(Generated Code) <CORE>/ShaderLibrary/API/GLES3.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/API/GLES3.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 206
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

<a id="mc-front-face-semantic-l12"></a>
### Macro: `FRONT_FACE_SEMANTIC`

- line: 12
- snippet: `#define FRONT_FACE_SEMANTIC SV_IsFrontFace`

<a id="mc-front-face-type-l13"></a>
### Macro: `FRONT_FACE_TYPE`

- line: 13
- snippet: `#define FRONT_FACE_TYPE bool`

<a id="mc-is-front-vface-l14"></a>
### Macro: `IS_FRONT_VFACE`

- line: 14
- snippet: `#define IS_FRONT_VFACE(VAL, FRONT, BACK) ((VAL) ? (FRONT) : (BACK))`

<a id="mc-front-face-semantic-l16"></a>
### Macro: `FRONT_FACE_SEMANTIC`

- line: 16
- snippet: `#define FRONT_FACE_SEMANTIC VFACE`

<a id="mc-front-face-type-l17"></a>
### Macro: `FRONT_FACE_TYPE`

- line: 17
- snippet: `#define FRONT_FACE_TYPE float`

<a id="mc-is-front-vface-l18"></a>
### Macro: `IS_FRONT_VFACE`

- line: 18
- snippet: `#define IS_FRONT_VFACE(VAL, FRONT, BACK) ((VAL > 0.0) ? (FRONT) : (BACK))`

<a id="mc-error-on-unsupported-function-l21"></a>
### Macro: `ERROR_ON_UNSUPPORTED_FUNCTION`

- line: 21
- snippet: `#define ERROR_ON_UNSUPPORTED_FUNCTION(funcName) #error #funcName is not supported on GLES 3.0`

<a id="mc-cbuffer-start-l23"></a>
### Macro: `CBUFFER_START`

- line: 23
- snippet: `#define CBUFFER_START(name) cbuffer name {`

<a id="mc-cbuffer-end-l24"></a>
### Macro: `CBUFFER_END`

- line: 24
- snippet: `#define CBUFFER_END };`

<a id="mc-unity-branch-l28"></a>
### Macro: `UNITY_BRANCH`

- line: 28
- snippet: `#define UNITY_BRANCH        [branch]`

<a id="mc-unity-flatten-l29"></a>
### Macro: `UNITY_FLATTEN`

- line: 29
- snippet: `#define UNITY_FLATTEN       [flatten]`

<a id="mc-unity-unroll-l30"></a>
### Macro: `UNITY_UNROLL`

- line: 30
- snippet: `#define UNITY_UNROLL        [unroll]`

<a id="mc-unity-unrollx-l31"></a>
### Macro: `UNITY_UNROLLX`

- line: 31
- snippet: `#define UNITY_UNROLLX(_x)   [unroll(_x)]`

<a id="mc-unity-loop-l32"></a>
### Macro: `UNITY_LOOP`

- line: 32
- snippet: `#define UNITY_LOOP          [loop]`

<a id="mc-gles3-1-aep-l36"></a>
### Macro: `GLES3_1_AEP`

- line: 36
- snippet: `#define GLES3_1_AEP 1`

<a id="mc-gles3-1-aep-l38"></a>
### Macro: `GLES3_1_AEP`

- line: 38
- snippet: `#define GLES3_1_AEP 0`

<a id="mc-light-shadows-no-cbuffer-l47"></a>
### Macro: `LIGHT_SHADOWS_NO_CBUFFER`

- line: 47
- snippet: `#define LIGHT_SHADOWS_NO_CBUFFER`

<a id="mc-zero-initialize-l52"></a>
### Macro: `ZERO_INITIALIZE`

- line: 52
- snippet: `#define ZERO_INITIALIZE(type, name) name = (type)0;`

<a id="mc-zero-initialize-array-l53"></a>
### Macro: `ZERO_INITIALIZE_ARRAY`

- line: 53
- snippet: `#define ZERO_INITIALIZE_ARRAY(type, name, arraySize) { for (int arrayIndex = 0; arrayIndex < arraySize; arrayIndex++) { name[arrayIndex] = (type)0; } }`

<a id="mc-calculate-texture2d-lod-l57"></a>
### Macro: `CALCULATE_TEXTURE2D_LOD`

- line: 57
- snippet: `#define CALCULATE_TEXTURE2D_LOD(textureName, samplerName, coord2) textureName.CalculateLevelOfDetail(samplerName, coord2)`

<a id="mc-texture2d-l61"></a>
### Macro: `TEXTURE2D`

- line: 61
- snippet: `#define TEXTURE2D(textureName)                  Texture2D textureName`

<a id="mc-texture2d-array-l62"></a>
### Macro: `TEXTURE2D_ARRAY`

- line: 62
- snippet: `#define TEXTURE2D_ARRAY(textureName)            Texture2DArray textureName`

<a id="mc-texturecube-l63"></a>
### Macro: `TEXTURECUBE`

- line: 63
- snippet: `#define TEXTURECUBE(textureName)                TextureCube textureName`

<a id="mc-texturecube-array-l64"></a>
### Macro: `TEXTURECUBE_ARRAY`

- line: 64
- snippet: `#define TEXTURECUBE_ARRAY(textureName)          TextureCubeArray textureName`

<a id="mc-texture3d-l65"></a>
### Macro: `TEXTURE3D`

- line: 65
- snippet: `#define TEXTURE3D(textureName)                  Texture3D textureName`

<a id="mc-texture2d-float-l67"></a>
### Macro: `TEXTURE2D_FLOAT`

- line: 67
- snippet: `#define TEXTURE2D_FLOAT(textureName)            Texture2D<float4> textureName`

<a id="mc-texture2d-array-float-l68"></a>
### Macro: `TEXTURE2D_ARRAY_FLOAT`

- line: 68
- snippet: `#define TEXTURE2D_ARRAY_FLOAT(textureName)      Texture2DArray<float4> textureName`

<a id="mc-texturecube-float-l69"></a>
### Macro: `TEXTURECUBE_FLOAT`

- line: 69
- snippet: `#define TEXTURECUBE_FLOAT(textureName)          TextureCube<float4> textureName`

<a id="mc-texturecube-array-float-l70"></a>
### Macro: `TEXTURECUBE_ARRAY_FLOAT`

- line: 70
- snippet: `#define TEXTURECUBE_ARRAY_FLOAT(textureName)    TextureCubeArray<float4> textureName`

<a id="mc-texture3d-float-l71"></a>
### Macro: `TEXTURE3D_FLOAT`

- line: 71
- snippet: `#define TEXTURE3D_FLOAT(textureName)            Texture3D<float4> textureName`

<a id="mc-texture2d-half-l73"></a>
### Macro: `TEXTURE2D_HALF`

- line: 73
- snippet: `#define TEXTURE2D_HALF(textureName)             Texture2D<half4> textureName`

<a id="mc-texture2d-array-half-l74"></a>
### Macro: `TEXTURE2D_ARRAY_HALF`

- line: 74
- snippet: `#define TEXTURE2D_ARRAY_HALF(textureName)       Texture2DArray<half4> textureName`

<a id="mc-texturecube-half-l75"></a>
### Macro: `TEXTURECUBE_HALF`

- line: 75
- snippet: `#define TEXTURECUBE_HALF(textureName)           TextureCube<half4> textureName`

<a id="mc-texturecube-array-half-l76"></a>
### Macro: `TEXTURECUBE_ARRAY_HALF`

- line: 76
- snippet: `#define TEXTURECUBE_ARRAY_HALF(textureName)     TextureCubeArray<half4> textureName`

<a id="mc-texture3d-half-l77"></a>
### Macro: `TEXTURE3D_HALF`

- line: 77
- snippet: `#define TEXTURE3D_HALF(textureName)             Texture3D<half4> textureName`

<a id="mc-texture2d-shadow-l79"></a>
### Macro: `TEXTURE2D_SHADOW`

- line: 79
- snippet: `#define TEXTURE2D_SHADOW(textureName)           TEXTURE2D(textureName)`

<a id="mc-texture2d-array-shadow-l80"></a>
### Macro: `TEXTURE2D_ARRAY_SHADOW`

- line: 80
- snippet: `#define TEXTURE2D_ARRAY_SHADOW(textureName)     TEXTURE2D_ARRAY(textureName)`

<a id="mc-texturecube-shadow-l81"></a>
### Macro: `TEXTURECUBE_SHADOW`

- line: 81
- snippet: `#define TEXTURECUBE_SHADOW(textureName)         TEXTURECUBE(textureName)`

<a id="mc-texturecube-array-shadow-l82"></a>
### Macro: `TEXTURECUBE_ARRAY_SHADOW`

- line: 82
- snippet: `#define TEXTURECUBE_ARRAY_SHADOW(textureName)   TEXTURECUBE_ARRAY(textureName)`

<a id="mc-typed-texture2d-l84"></a>
### Macro: `TYPED_TEXTURE2D`

- line: 84
- snippet: `#define TYPED_TEXTURE2D(type, textureName)       Texture2D<type> textureName`

<a id="mc-typed-texture2d-array-l85"></a>
### Macro: `TYPED_TEXTURE2D_ARRAY`

- line: 85
- snippet: `#define TYPED_TEXTURE2D_ARRAY(type, textureName) Texture2DArray<type> textureName`

<a id="mc-typed-texture3d-l86"></a>
### Macro: `TYPED_TEXTURE3D`

- line: 86
- snippet: `#define TYPED_TEXTURE3D(type, textureName)       Texture3D<type> textureName`

<a id="mc-rw-texture2d-l89"></a>
### Macro: `RW_TEXTURE2D`

- line: 89
- snippet: `#define RW_TEXTURE2D(type, textureName)          RWTexture2D<type> textureName`

<a id="mc-rw-texture2d-array-l90"></a>
### Macro: `RW_TEXTURE2D_ARRAY`

- line: 90
- snippet: `#define RW_TEXTURE2D_ARRAY(type, textureName)    RWTexture2DArray<type> textureName`

<a id="mc-rw-texture3d-l91"></a>
### Macro: `RW_TEXTURE3D`

- line: 91
- snippet: `#define RW_TEXTURE3D(type, textureName)          RWTexture3D<type> textureName`

<a id="mc-rw-texture2d-l93"></a>
### Macro: `RW_TEXTURE2D`

- line: 93
- snippet: `#define RW_TEXTURE2D(type, textureName)          ERROR_ON_UNSUPPORTED_FUNCTION(RWTexture2D)`

<a id="mc-rw-texture2d-array-l94"></a>
### Macro: `RW_TEXTURE2D_ARRAY`

- line: 94
- snippet: `#define RW_TEXTURE2D_ARRAY(type, textureName)    ERROR_ON_UNSUPPORTED_FUNCTION(RWTexture2DArray)`

<a id="mc-rw-texture3d-l95"></a>
### Macro: `RW_TEXTURE3D`

- line: 95
- snippet: `#define RW_TEXTURE3D(type, textureName)          ERROR_ON_UNSUPPORTED_FUNCTION(RWTexture3D)`

<a id="mc-sampler-l98"></a>
### Macro: `SAMPLER`

- line: 98
- snippet: `#define SAMPLER(samplerName)                    SamplerState samplerName`

<a id="mc-sampler-cmp-l99"></a>
### Macro: `SAMPLER_CMP`

- line: 99
- snippet: `#define SAMPLER_CMP(samplerName)                SamplerComparisonState samplerName`

<a id="mc-assign-sampler-l100"></a>
### Macro: `ASSIGN_SAMPLER`

- line: 100
- snippet: `#define ASSIGN_SAMPLER(samplerName, samplerValue) samplerName = samplerValue`

<a id="mc-texture2d-param-l102"></a>
### Macro: `TEXTURE2D_PARAM`

- line: 102
- snippet: `#define TEXTURE2D_PARAM(textureName, samplerName)                 TEXTURE2D(textureName),         SAMPLER(samplerName)`

<a id="mc-texture2d-array-param-l103"></a>
### Macro: `TEXTURE2D_ARRAY_PARAM`

- line: 103
- snippet: `#define TEXTURE2D_ARRAY_PARAM(textureName, samplerName)           TEXTURE2D_ARRAY(textureName),   SAMPLER(samplerName)`

<a id="mc-texturecube-param-l104"></a>
### Macro: `TEXTURECUBE_PARAM`

- line: 104
- snippet: `#define TEXTURECUBE_PARAM(textureName, samplerName)               TEXTURECUBE(textureName),       SAMPLER(samplerName)`

<a id="mc-texturecube-array-param-l105"></a>
### Macro: `TEXTURECUBE_ARRAY_PARAM`

- line: 105
- snippet: `#define TEXTURECUBE_ARRAY_PARAM(textureName, samplerName)         TEXTURECUBE_ARRAY(textureName), SAMPLER(samplerName)`

<a id="mc-texture3d-param-l106"></a>
### Macro: `TEXTURE3D_PARAM`

- line: 106
- snippet: `#define TEXTURE3D_PARAM(textureName, samplerName)                 TEXTURE3D(textureName),         SAMPLER(samplerName)`

<a id="mc-texture2d-shadow-param-l108"></a>
### Macro: `TEXTURE2D_SHADOW_PARAM`

- line: 108
- snippet: `#define TEXTURE2D_SHADOW_PARAM(textureName, samplerName)          TEXTURE2D(textureName),         SAMPLER_CMP(samplerName)`

<a id="mc-texture2d-array-shadow-param-l109"></a>
### Macro: `TEXTURE2D_ARRAY_SHADOW_PARAM`

- line: 109
- snippet: `#define TEXTURE2D_ARRAY_SHADOW_PARAM(textureName, samplerName)    TEXTURE2D_ARRAY(textureName),   SAMPLER_CMP(samplerName)`

<a id="mc-texturecube-shadow-param-l110"></a>
### Macro: `TEXTURECUBE_SHADOW_PARAM`

- line: 110
- snippet: `#define TEXTURECUBE_SHADOW_PARAM(textureName, samplerName)        TEXTURECUBE(textureName),       SAMPLER_CMP(samplerName)`

<a id="mc-texturecube-array-shadow-param-l111"></a>
### Macro: `TEXTURECUBE_ARRAY_SHADOW_PARAM`

- line: 111
- snippet: `#define TEXTURECUBE_ARRAY_SHADOW_PARAM(textureName, samplerName)  TEXTURECUBE_ARRAY(textureName), SAMPLER_CMP(samplerName)`

<a id="mc-texture2d-args-l113"></a>
### Macro: `TEXTURE2D_ARGS`

- line: 113
- snippet: `#define TEXTURE2D_ARGS(textureName, samplerName)                textureName, samplerName`

<a id="mc-texture2d-array-args-l114"></a>
### Macro: `TEXTURE2D_ARRAY_ARGS`

- line: 114
- snippet: `#define TEXTURE2D_ARRAY_ARGS(textureName, samplerName)          textureName, samplerName`

<a id="mc-texturecube-args-l115"></a>
### Macro: `TEXTURECUBE_ARGS`

- line: 115
- snippet: `#define TEXTURECUBE_ARGS(textureName, samplerName)              textureName, samplerName`

<a id="mc-texturecube-array-args-l116"></a>
### Macro: `TEXTURECUBE_ARRAY_ARGS`

- line: 116
- snippet: `#define TEXTURECUBE_ARRAY_ARGS(textureName, samplerName)        textureName, samplerName`

<a id="mc-texture3d-args-l117"></a>
### Macro: `TEXTURE3D_ARGS`

- line: 117
- snippet: `#define TEXTURE3D_ARGS(textureName, samplerName)                textureName, samplerName`

<a id="mc-texture2d-shadow-args-l119"></a>
### Macro: `TEXTURE2D_SHADOW_ARGS`

- line: 119
- snippet: `#define TEXTURE2D_SHADOW_ARGS(textureName, samplerName)         textureName, samplerName`

<a id="mc-texture2d-array-shadow-args-l120"></a>
### Macro: `TEXTURE2D_ARRAY_SHADOW_ARGS`

- line: 120
- snippet: `#define TEXTURE2D_ARRAY_SHADOW_ARGS(textureName, samplerName)   textureName, samplerName`

<a id="mc-texturecube-shadow-args-l121"></a>
### Macro: `TEXTURECUBE_SHADOW_ARGS`

- line: 121
- snippet: `#define TEXTURECUBE_SHADOW_ARGS(textureName, samplerName)       textureName, samplerName`

<a id="mc-texturecube-array-shadow-args-l122"></a>
### Macro: `TEXTURECUBE_ARRAY_SHADOW_ARGS`

- line: 122
- snippet: `#define TEXTURECUBE_ARRAY_SHADOW_ARGS(textureName, samplerName) textureName, samplerName`

<a id="mc-platform-sample-texture2d-l124"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D`

- line: 124
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D(textureName, samplerName, coord2)                               textureName.Sample(samplerName, coord2)`

<a id="mc-platform-sample-texture2d-lod-l125"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_LOD`

- line: 125
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod)                      textureName.SampleLevel(samplerName, coord2, lod)`

<a id="mc-platform-sample-texture2d-bias-l126"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_BIAS`

- line: 126
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2, bias)                    textureName.SampleBias(samplerName, coord2, bias)`

<a id="mc-platform-sample-texture2d-grad-l127"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_GRAD`

- line: 127
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, ddx, ddy)                textureName.SampleGrad(samplerName, coord2, ddx, ddy)`

<a id="mc-platform-sample-texture2d-array-l128"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_ARRAY`

- line: 128
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)                  textureName.Sample(samplerName, float3(coord2, index))`

<a id="mc-platform-sample-texture2d-array-lod-l129"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD`

- line: 129
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, index, lod)         textureName.SampleLevel(samplerName, float3(coord2, index), lod)`

<a id="mc-platform-sample-texture2d-array-bias-l130"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS`

- line: 130
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, bias)       textureName.SampleBias(samplerName, float3(coord2, index), bias)`

<a id="mc-platform-sample-texture2d-array-grad-l131"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD`

- line: 131
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD(textureName, samplerName, coord2, index, dpdx, dpdy) textureName.SampleGrad(samplerName, float3(coord2, index), dpdx, dpdy)`

<a id="mc-platform-sample-texturecube-l132"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE`

- line: 132
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE(textureName, samplerName, coord3)                             textureName.Sample(samplerName, coord3)`

<a id="mc-platform-sample-texturecube-lod-l133"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_LOD`

- line: 133
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_LOD(textureName, samplerName, coord3, lod)                    textureName.SampleLevel(samplerName, coord3, lod)`

<a id="mc-platform-sample-texturecube-bias-l134"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_BIAS`

- line: 134
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, bias)                  textureName.SampleBias(samplerName, coord3, bias)`

<a id="mc-platform-sample-texturecube-array-l137"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY`

- line: 137
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)           textureName.Sample(samplerName, float4(coord3, index))`

<a id="mc-platform-sample-texturecube-array-lod-l138"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD`

- line: 138
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)  textureName.SampleLevel(samplerName, float4(coord3, index), lod)`

<a id="mc-platform-sample-texturecube-array-bias-l139"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS`

- line: 139
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)textureName.SampleBias(samplerName, float4(coord3, index), bias)`

<a id="mc-platform-sample-texturecube-array-l141"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY`

- line: 141
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)           ERROR_ON_UNSUPPORTED_FUNCTION(SAMPLE_TEXTURECUBE_ARRAY)`

<a id="mc-platform-sample-texturecube-array-lod-l142"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD`

- line: 142
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)  ERROR_ON_UNSUPPORTED_FUNCTION(SAMPLE_TEXTURECUBE_ARRAY_LOD)`

<a id="mc-platform-sample-texturecube-array-bias-l143"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS`

- line: 143
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)ERROR_ON_UNSUPPORTED_FUNCTION(SAMPLE_TEXTURECUBE_ARRAY_BIAS)`

<a id="mc-platform-sample-texture3d-l146"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE3D`

- line: 146
- snippet: `#define PLATFORM_SAMPLE_TEXTURE3D(textureName, samplerName, coord3)                          textureName.Sample(samplerName, coord3)`

<a id="mc-platform-sample-texture3d-lod-l147"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE3D_LOD`

- line: 147
- snippet: `#define PLATFORM_SAMPLE_TEXTURE3D_LOD(textureName, samplerName, coord3, lod)                 textureName.SampleLevel(samplerName, coord3, lod)`

<a id="mc-sample-texture2d-l149"></a>
### Macro: `SAMPLE_TEXTURE2D`

- line: 149
- snippet: `#define SAMPLE_TEXTURE2D(textureName, samplerName, coord2)                               PLATFORM_SAMPLE_TEXTURE2D(textureName, samplerName, coord2)`

<a id="mc-sample-texture2d-lod-l150"></a>
### Macro: `SAMPLE_TEXTURE2D_LOD`

- line: 150
- snippet: `#define SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod)                      PLATFORM_SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod)`

<a id="mc-sample-texture2d-bias-l151"></a>
### Macro: `SAMPLE_TEXTURE2D_BIAS`

- line: 151
- snippet: `#define SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2, bias)                    PLATFORM_SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2, bias)`

<a id="mc-sample-texture2d-grad-l152"></a>
### Macro: `SAMPLE_TEXTURE2D_GRAD`

- line: 152
- snippet: `#define SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, dpdx, dpdy)              PLATFORM_SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, dpdx, dpdy)`

<a id="mc-sample-texture2d-array-l153"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY`

- line: 153
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)                  PLATFORM_SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)`

<a id="mc-sample-texture2d-array-lod-l154"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY_LOD`

- line: 154
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, index, lod)         PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, index, lod)`

<a id="mc-sample-texture2d-array-bias-l155"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY_BIAS`

- line: 155
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, bias)       PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, bias)`

<a id="mc-sample-texture2d-array-grad-l156"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY_GRAD`

- line: 156
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY_GRAD(textureName, samplerName, coord2, index, dpdx, dpdy) PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD(textureName, samplerName, coord2, index, dpdx, dpdy)`

<a id="mc-sample-texturecube-l157"></a>
### Macro: `SAMPLE_TEXTURECUBE`

- line: 157
- snippet: `#define SAMPLE_TEXTURECUBE(textureName, samplerName, coord3)                             PLATFORM_SAMPLE_TEXTURECUBE(textureName, samplerName, coord3)`

<a id="mc-sample-texturecube-lod-l158"></a>
### Macro: `SAMPLE_TEXTURECUBE_LOD`

- line: 158
- snippet: `#define SAMPLE_TEXTURECUBE_LOD(textureName, samplerName, coord3, lod)                    PLATFORM_SAMPLE_TEXTURECUBE_LOD(textureName, samplerName, coord3, lod)`

<a id="mc-sample-texturecube-bias-l159"></a>
### Macro: `SAMPLE_TEXTURECUBE_BIAS`

- line: 159
- snippet: `#define SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, bias)                  PLATFORM_SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, bias)`

<a id="mc-sample-texturecube-array-l160"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY`

- line: 160
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)                PLATFORM_SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)`

<a id="mc-sample-texturecube-array-lod-l161"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY_LOD`

- line: 161
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)       PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)`

<a id="mc-sample-texturecube-array-bias-l162"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY_BIAS`

- line: 162
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)     PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)`

<a id="mc-sample-texture3d-l163"></a>
### Macro: `SAMPLE_TEXTURE3D`

- line: 163
- snippet: `#define SAMPLE_TEXTURE3D(textureName, samplerName, coord3)                               PLATFORM_SAMPLE_TEXTURE3D(textureName, samplerName, coord3)`

<a id="mc-sample-texture3d-lod-l164"></a>
### Macro: `SAMPLE_TEXTURE3D_LOD`

- line: 164
- snippet: `#define SAMPLE_TEXTURE3D_LOD(textureName, samplerName, coord3, lod)                      PLATFORM_SAMPLE_TEXTURE3D_LOD(textureName, samplerName, coord3, lod)`

<a id="mc-sample-texture2d-shadow-l166"></a>
### Macro: `SAMPLE_TEXTURE2D_SHADOW`

- line: 166
- snippet: `#define SAMPLE_TEXTURE2D_SHADOW(textureName, samplerName, coord3)                   textureName.SampleCmpLevelZero(samplerName, (coord3).xy, (coord3).z)`

<a id="mc-sample-texture2d-array-shadow-l167"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY_SHADOW`

- line: 167
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY_SHADOW(textureName, samplerName, coord3, index)      textureName.SampleCmpLevelZero(samplerName, float3((coord3).xy, index), (coord3).z)`

<a id="mc-sample-texturecube-shadow-l168"></a>
### Macro: `SAMPLE_TEXTURECUBE_SHADOW`

- line: 168
- snippet: `#define SAMPLE_TEXTURECUBE_SHADOW(textureName, samplerName, coord4)                 textureName.SampleCmpLevelZero(samplerName, (coord4).xyz, (coord4).w)`

<a id="mc-sample-texturecube-array-shadow-l169"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY_SHADOW`

- line: 169
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY_SHADOW(textureName, samplerName, coord4, index)    textureName.SampleCmpLevelZero(samplerName, float4((coord4).xyz, index), (coord4).w)`

<a id="mc-sample-depth-texture-l171"></a>
### Macro: `SAMPLE_DEPTH_TEXTURE`

- line: 171
- snippet: `#define SAMPLE_DEPTH_TEXTURE(textureName, samplerName, coord2)                      SAMPLE_TEXTURE2D(textureName, samplerName, coord2).r`

<a id="mc-sample-depth-texture-lod-l172"></a>
### Macro: `SAMPLE_DEPTH_TEXTURE_LOD`

- line: 172
- snippet: `#define SAMPLE_DEPTH_TEXTURE_LOD(textureName, samplerName, coord2, lod)             SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod).r`

<a id="mc-load-texture2d-l174"></a>
### Macro: `LOAD_TEXTURE2D`

- line: 174
- snippet: `#define LOAD_TEXTURE2D(textureName, unCoord2)                                       textureName.Load(int3(unCoord2, 0))`

<a id="mc-load-texture2d-lod-l175"></a>
### Macro: `LOAD_TEXTURE2D_LOD`

- line: 175
- snippet: `#define LOAD_TEXTURE2D_LOD(textureName, unCoord2, lod)                              textureName.Load(int3(unCoord2, lod))`

<a id="mc-load-texture2d-msaa-l176"></a>
### Macro: `LOAD_TEXTURE2D_MSAA`

- line: 176
- snippet: `#define LOAD_TEXTURE2D_MSAA(textureName, unCoord2, sampleIndex)                     textureName.Load(unCoord2, sampleIndex)`

<a id="mc-load-texture2d-array-l177"></a>
### Macro: `LOAD_TEXTURE2D_ARRAY`

- line: 177
- snippet: `#define LOAD_TEXTURE2D_ARRAY(textureName, unCoord2, index)                          textureName.Load(int4(unCoord2, index, 0))`

<a id="mc-load-texture2d-array-msaa-l178"></a>
### Macro: `LOAD_TEXTURE2D_ARRAY_MSAA`

- line: 178
- snippet: `#define LOAD_TEXTURE2D_ARRAY_MSAA(textureName, unCoord2, index, sampleIndex)        textureName.Load(int3(unCoord2, index), sampleIndex)`

<a id="mc-load-texture2d-array-lod-l179"></a>
### Macro: `LOAD_TEXTURE2D_ARRAY_LOD`

- line: 179
- snippet: `#define LOAD_TEXTURE2D_ARRAY_LOD(textureName, unCoord2, index, lod)                 textureName.Load(int4(unCoord2, index, lod))`

<a id="mc-load-texture3d-l180"></a>
### Macro: `LOAD_TEXTURE3D`

- line: 180
- snippet: `#define LOAD_TEXTURE3D(textureName, unCoord3)                                       textureName.Load(int4(unCoord3, 0))`

<a id="mc-load-texture3d-lod-l181"></a>
### Macro: `LOAD_TEXTURE3D_LOD`

- line: 181
- snippet: `#define LOAD_TEXTURE3D_LOD(textureName, unCoord3, lod)                              textureName.Load(int4(unCoord3, lod))`

<a id="mc-platform-support-gather-l184"></a>
### Macro: `PLATFORM_SUPPORT_GATHER`

- line: 184
- snippet: `#define PLATFORM_SUPPORT_GATHER`

<a id="mc-gather-texture2d-l185"></a>
### Macro: `GATHER_TEXTURE2D`

- line: 185
- snippet: `#define GATHER_TEXTURE2D(textureName, samplerName, coord2)                  textureName.Gather(samplerName, coord2)`

<a id="mc-gather-texture2d-array-l186"></a>
### Macro: `GATHER_TEXTURE2D_ARRAY`

- line: 186
- snippet: `#define GATHER_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)     textureName.Gather(samplerName, float3(coord2, index))`

<a id="mc-gather-texturecube-l187"></a>
### Macro: `GATHER_TEXTURECUBE`

- line: 187
- snippet: `#define GATHER_TEXTURECUBE(textureName, samplerName, coord3)                textureName.Gather(samplerName, coord3)`

<a id="mc-gather-texturecube-array-l189"></a>
### Macro: `GATHER_TEXTURECUBE_ARRAY`

- line: 189
- snippet: `#define GATHER_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)   textureName.Gather(samplerName, float4(coord3, index))`

<a id="mc-gather-texturecube-array-l191"></a>
### Macro: `GATHER_TEXTURECUBE_ARRAY`

- line: 191
- snippet: `#define GATHER_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)   ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_TEXTURECUBE_ARRAY)`

<a id="mc-gather-red-texture2d-l193"></a>
### Macro: `GATHER_RED_TEXTURE2D`

- line: 193
- snippet: `#define GATHER_RED_TEXTURE2D(textureName, samplerName, coord2)              textureName.GatherRed(samplerName, coord2)`

<a id="mc-gather-green-texture2d-l194"></a>
### Macro: `GATHER_GREEN_TEXTURE2D`

- line: 194
- snippet: `#define GATHER_GREEN_TEXTURE2D(textureName, samplerName, coord2)            textureName.GatherGreen(samplerName, coord2)`

<a id="mc-gather-blue-texture2d-l195"></a>
### Macro: `GATHER_BLUE_TEXTURE2D`

- line: 195
- snippet: `#define GATHER_BLUE_TEXTURE2D(textureName, samplerName, coord2)             textureName.GatherBlue(samplerName, coord2)`

<a id="mc-gather-alpha-texture2d-l196"></a>
### Macro: `GATHER_ALPHA_TEXTURE2D`

- line: 196
- snippet: `#define GATHER_ALPHA_TEXTURE2D(textureName, samplerName, coord2)            textureName.GatherAlpha(samplerName, coord2)`

<a id="mc-gather-texture2d-l198"></a>
### Macro: `GATHER_TEXTURE2D`

- line: 198
- snippet: `#define GATHER_TEXTURE2D(textureName, samplerName, coord2)                  ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_TEXTURE2D)`

<a id="mc-gather-texture2d-array-l199"></a>
### Macro: `GATHER_TEXTURE2D_ARRAY`

- line: 199
- snippet: `#define GATHER_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)     ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_TEXTURE2D_ARRAY)`

<a id="mc-gather-texturecube-l200"></a>
### Macro: `GATHER_TEXTURECUBE`

- line: 200
- snippet: `#define GATHER_TEXTURECUBE(textureName, samplerName, coord3)                ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_TEXTURECUBE)`

<a id="mc-gather-texturecube-array-l201"></a>
### Macro: `GATHER_TEXTURECUBE_ARRAY`

- line: 201
- snippet: `#define GATHER_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)   ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_TEXTURECUBE_ARRAY)`

<a id="mc-gather-red-texture2d-l202"></a>
### Macro: `GATHER_RED_TEXTURE2D`

- line: 202
- snippet: `#define GATHER_RED_TEXTURE2D(textureName, samplerName, coord2)              ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_RED_TEXTURE2D)`

<a id="mc-gather-green-texture2d-l203"></a>
### Macro: `GATHER_GREEN_TEXTURE2D`

- line: 203
- snippet: `#define GATHER_GREEN_TEXTURE2D(textureName, samplerName, coord2)            ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_GREEN_TEXTURE2D)`

<a id="mc-gather-blue-texture2d-l204"></a>
### Macro: `GATHER_BLUE_TEXTURE2D`

- line: 204
- snippet: `#define GATHER_BLUE_TEXTURE2D(textureName, samplerName, coord2)             ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_BLUE_TEXTURE2D)`

<a id="mc-gather-alpha-texture2d-l205"></a>
### Macro: `GATHER_ALPHA_TEXTURE2D`

- line: 205
- snippet: `#define GATHER_ALPHA_TEXTURE2D(textureName, samplerName, coord2)            ERROR_ON_UNSUPPORTED_FUNCTION(GATHER_ALPHA_TEXTURE2D)`

## Code

```hlsl
#ifndef SHADER_API_GLES3
#error GLES.hlsl should not be included if SHADER_API_GLES3 is not defined
#endif

#define UNITY_NEAR_CLIP_VALUE (-1.0)

// This value will not go through any matrix projection convertion
#define UNITY_RAW_FAR_CLIP_VALUE (1.0)
#define VERTEXID_SEMANTIC SV_VertexID
#define INSTANCEID_SEMANTIC SV_InstanceID
#if defined(UNITY_COMPILER_DXC)
       #define FRONT_FACE_SEMANTIC SV_IsFrontFace
       #define FRONT_FACE_TYPE bool
       #define IS_FRONT_VFACE(VAL, FRONT, BACK) ((VAL) ? (FRONT) : (BACK))
#else
#define FRONT_FACE_SEMANTIC VFACE
#define FRONT_FACE_TYPE float
#define IS_FRONT_VFACE(VAL, FRONT, BACK) ((VAL > 0.0) ? (FRONT) : (BACK))
#endif

#define ERROR_ON_UNSUPPORTED_FUNCTION(funcName) #error #funcName is not supported on GLES 3.0

#define CBUFFER_START(name) cbuffer name {
#define CBUFFER_END };


// flow control attributes
#define UNITY_BRANCH        [branch]
#define UNITY_FLATTEN       [flatten]
#define UNITY_UNROLL        [unroll]
#define UNITY_UNROLLX(_x)   [unroll(_x)]
#define UNITY_LOOP          [loop]

// GLES 3.1 + AEP shader feature https://docs.unity3d.com/Manual/SL-ShaderCompileTargets.html
#if (SHADER_TARGET >= 50)
#define GLES3_1_AEP 1
#else
#define GLES3_1_AEP 0
#endif

// GLES3 causes a performance regression in some devices when using CBUFFER.
// WebGL needs to put LightShadow uniforms into a uniform buffer,
// despite being a GLES3 API. Some mobile devices, such as Adreno GPUs,
// have a small GL_MAX_FRAGMENT_UNIFORM_VECTORS limit, causing Lit shaders
// to fail on those devices. https://jira.unity3d.com/browse/UUM-87232
#if !defined(UNITY_PLATFORM_WEBGL)
#define LIGHT_SHADOWS_NO_CBUFFER
#endif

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

#define TEXTURE2D_FLOAT(textureName)            Texture2D<float4> textureName
#define TEXTURE2D_ARRAY_FLOAT(textureName)      Texture2DArray<float4> textureName
#define TEXTURECUBE_FLOAT(textureName)          TextureCube<float4> textureName
#define TEXTURECUBE_ARRAY_FLOAT(textureName)    TextureCubeArray<float4> textureName
#define TEXTURE3D_FLOAT(textureName)            Texture3D<float4> textureName

#define TEXTURE2D_HALF(textureName)             Texture2D<half4> textureName
#define TEXTURE2D_ARRAY_HALF(textureName)       Texture2DArray<half4> textureName
#define TEXTURECUBE_HALF(textureName)           TextureCube<half4> textureName
#define TEXTURECUBE_ARRAY_HALF(textureName)     TextureCubeArray<half4> textureName
#define TEXTURE3D_HALF(textureName)             Texture3D<half4> textureName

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
#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)           textureName.Sample(samplerName, float4(coord3, index))
#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)  textureName.SampleLevel(samplerName, float4(coord3, index), lod)
#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)textureName.SampleBias(samplerName, float4(coord3, index), bias)
#else
#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)           ERROR_ON_UNSUPPORTED_FUNCTION(SAMPLE_TEXTURECUBE_ARRAY)
#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)  ERROR_ON_UNSUPPORTED_FUNCTION(SAMPLE_TEXTURECUBE_ARRAY_LOD)
#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)ERROR_ON_UNSUPPORTED_FUNCTION(SAMPLE_TEXTURECUBE_ARRAY_BIAS)
#endif

#define PLATFORM_SAMPLE_TEXTURE3D(textureName, samplerName, coord3)                          textureName.Sample(samplerName, coord3)
#define PLATFORM_SAMPLE_TEXTURE3D_LOD(textureName, samplerName, coord3, lod)                 textureName.SampleLevel(samplerName, coord3, lod)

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

#define LOAD_TEXTURE2D(textureName, unCoord2)                                       textureName.Load(int3(unCoord2, 0))
#define LOAD_TEXTURE2D_LOD(textureName, unCoord2, lod)                              textureName.Load(int3(unCoord2, lod))
#define LOAD_TEXTURE2D_MSAA(textureName, unCoord2, sampleIndex)                     textureName.Load(unCoord2, sampleIndex)
#define LOAD_TEXTURE2D_ARRAY(textureName, unCoord2, index)                          textureName.Load(int4(unCoord2, index, 0))
#define LOAD_TEXTURE2D_ARRAY_MSAA(textureName, unCoord2, index, sampleIndex)        textureName.Load(int3(unCoord2, index), sampleIndex)
#define LOAD_TEXTURE2D_ARRAY_LOD(textureName, unCoord2, index, lod)                 textureName.Load(int4(unCoord2, index, lod))
#define LOAD_TEXTURE3D(textureName, unCoord3)                                       textureName.Load(int4(unCoord3, 0))
#define LOAD_TEXTURE3D_LOD(textureName, unCoord3, lod)                              textureName.Load(int4(unCoord3, lod))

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
