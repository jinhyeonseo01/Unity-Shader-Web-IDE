---
title: "(Generated Code) <CORE>/ShaderLibrary/API/WebGPU.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/API/WebGPU.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 156
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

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

## Definitions

<a id="mc-unity-uv-starts-at-top-l1"></a>
### Macro: `UNITY_UV_STARTS_AT_TOP`

- line: 1
- snippet: `#define UNITY_UV_STARTS_AT_TOP 1`

<a id="mc-unity-reversed-z-l2"></a>
### Macro: `UNITY_REVERSED_Z`

- line: 2
- snippet: `#define UNITY_REVERSED_Z 1`

<a id="mc-unity-near-clip-value-l3"></a>
### Macro: `UNITY_NEAR_CLIP_VALUE`

- line: 3
- snippet: `#define UNITY_NEAR_CLIP_VALUE (1.0)`

<a id="mc-unity-raw-far-clip-value-l5"></a>
### Macro: `UNITY_RAW_FAR_CLIP_VALUE`

- line: 5
- snippet: `#define UNITY_RAW_FAR_CLIP_VALUE (0.0)`

<a id="mc-vertexid-semantic-l6"></a>
### Macro: `VERTEXID_SEMANTIC`

- line: 6
- snippet: `#define VERTEXID_SEMANTIC SV_VertexID`

<a id="mc-instanceid-semantic-l7"></a>
### Macro: `INSTANCEID_SEMANTIC`

- line: 7
- snippet: `#define INSTANCEID_SEMANTIC SV_InstanceID`

<a id="mc-front-face-semantic-l8"></a>
### Macro: `FRONT_FACE_SEMANTIC`

- line: 8
- snippet: `#define FRONT_FACE_SEMANTIC SV_IsFrontFace`

<a id="mc-front-face-type-l9"></a>
### Macro: `FRONT_FACE_TYPE`

- line: 9
- snippet: `#define FRONT_FACE_TYPE bool`

<a id="mc-is-front-vface-l10"></a>
### Macro: `IS_FRONT_VFACE`

- line: 10
- snippet: `#define IS_FRONT_VFACE(VAL, FRONT, BACK) ((VAL) ? (FRONT) : (BACK))`

<a id="mc-cbuffer-start-l12"></a>
### Macro: `CBUFFER_START`

- line: 12
- snippet: `#define CBUFFER_START(name) cbuffer name {`

<a id="mc-cbuffer-end-l13"></a>
### Macro: `CBUFFER_END`

- line: 13
- snippet: `#define CBUFFER_END };`

<a id="mc-platform-supports-explicit-binding-l15"></a>
### Macro: `PLATFORM_SUPPORTS_EXPLICIT_BINDING`

- line: 15
- snippet: `#define PLATFORM_SUPPORTS_EXPLICIT_BINDING`

<a id="mc-platform-needs-unorm-uav-specifier-l16"></a>
### Macro: `PLATFORM_NEEDS_UNORM_UAV_SPECIFIER`

- line: 16
- snippet: `#define PLATFORM_NEEDS_UNORM_UAV_SPECIFIER`

<a id="mc-platform-supports-buffer-atomics-in-pixel-shader-l17"></a>
### Macro: `PLATFORM_SUPPORTS_BUFFER_ATOMICS_IN_PIXEL_SHADER`

- line: 17
- snippet: `#define PLATFORM_SUPPORTS_BUFFER_ATOMICS_IN_PIXEL_SHADER`

<a id="mc-platform-supports-primitive-id-in-pixel-shader-l18"></a>
### Macro: `PLATFORM_SUPPORTS_PRIMITIVE_ID_IN_PIXEL_SHADER`

- line: 18
- snippet: `#define PLATFORM_SUPPORTS_PRIMITIVE_ID_IN_PIXEL_SHADER`

<a id="mc-unity-branch-l21"></a>
### Macro: `UNITY_BRANCH`

- line: 21
- snippet: `#define UNITY_BRANCH        [branch]`

<a id="mc-unity-flatten-l22"></a>
### Macro: `UNITY_FLATTEN`

- line: 22
- snippet: `#define UNITY_FLATTEN       [flatten]`

<a id="mc-unity-unroll-l23"></a>
### Macro: `UNITY_UNROLL`

- line: 23
- snippet: `#define UNITY_UNROLL        [unroll]`

<a id="mc-unity-unrollx-l24"></a>
### Macro: `UNITY_UNROLLX`

- line: 24
- snippet: `#define UNITY_UNROLLX(_x)   [unroll(_x)]`

<a id="mc-unity-loop-l25"></a>
### Macro: `UNITY_LOOP`

- line: 25
- snippet: `#define UNITY_LOOP          [loop]`

<a id="mc-zero-initialize-l29"></a>
### Macro: `ZERO_INITIALIZE`

- line: 29
- snippet: `#define ZERO_INITIALIZE(type, name) name = (type)0;`

<a id="mc-zero-initialize-array-l30"></a>
### Macro: `ZERO_INITIALIZE_ARRAY`

- line: 30
- snippet: `#define ZERO_INITIALIZE_ARRAY(type, name, arraySize) { for (int arrayIndex = 0; arrayIndex < arraySize; arrayIndex++) { name[arrayIndex] = (type)0; } }`

<a id="mc-calculate-texture2d-lod-l34"></a>
### Macro: `CALCULATE_TEXTURE2D_LOD`

- line: 34
- snippet: `#define CALCULATE_TEXTURE2D_LOD(textureName, samplerName, coord2) textureName.CalculateLevelOfDetail(samplerName, coord2)`

<a id="mc-texture2d-l38"></a>
### Macro: `TEXTURE2D`

- line: 38
- snippet: `#define TEXTURE2D(textureName)                Texture2D textureName`

<a id="mc-texture2d-array-l39"></a>
### Macro: `TEXTURE2D_ARRAY`

- line: 39
- snippet: `#define TEXTURE2D_ARRAY(textureName)          Texture2DArray textureName`

<a id="mc-texturecube-l40"></a>
### Macro: `TEXTURECUBE`

- line: 40
- snippet: `#define TEXTURECUBE(textureName)              TextureCube textureName`

<a id="mc-texturecube-array-l41"></a>
### Macro: `TEXTURECUBE_ARRAY`

- line: 41
- snippet: `#define TEXTURECUBE_ARRAY(textureName)        TextureCubeArray textureName`

<a id="mc-texture3d-l42"></a>
### Macro: `TEXTURE3D`

- line: 42
- snippet: `#define TEXTURE3D(textureName)                Texture3D textureName`

<a id="mc-texture2d-float-l44"></a>
### Macro: `TEXTURE2D_FLOAT`

- line: 44
- snippet: `#define TEXTURE2D_FLOAT(textureName)          Texture2D_float textureName`

<a id="mc-texture2d-array-float-l45"></a>
### Macro: `TEXTURE2D_ARRAY_FLOAT`

- line: 45
- snippet: `#define TEXTURE2D_ARRAY_FLOAT(textureName)    Texture2DArray_float textureName`

<a id="mc-texturecube-float-l46"></a>
### Macro: `TEXTURECUBE_FLOAT`

- line: 46
- snippet: `#define TEXTURECUBE_FLOAT(textureName)        TextureCube_float textureName`

<a id="mc-texturecube-array-float-l47"></a>
### Macro: `TEXTURECUBE_ARRAY_FLOAT`

- line: 47
- snippet: `#define TEXTURECUBE_ARRAY_FLOAT(textureName)  TextureCubeArray_float textureName`

<a id="mc-texture3d-float-l48"></a>
### Macro: `TEXTURE3D_FLOAT`

- line: 48
- snippet: `#define TEXTURE3D_FLOAT(textureName)          Texture3D_float textureName`

<a id="mc-texture2d-half-l50"></a>
### Macro: `TEXTURE2D_HALF`

- line: 50
- snippet: `#define TEXTURE2D_HALF(textureName)           Texture2D_half textureName`

<a id="mc-texture2d-array-half-l51"></a>
### Macro: `TEXTURE2D_ARRAY_HALF`

- line: 51
- snippet: `#define TEXTURE2D_ARRAY_HALF(textureName)     Texture2DArray_half textureName`

<a id="mc-texturecube-half-l52"></a>
### Macro: `TEXTURECUBE_HALF`

- line: 52
- snippet: `#define TEXTURECUBE_HALF(textureName)         TextureCube_half textureName`

<a id="mc-texturecube-array-half-l53"></a>
### Macro: `TEXTURECUBE_ARRAY_HALF`

- line: 53
- snippet: `#define TEXTURECUBE_ARRAY_HALF(textureName)   TextureCubeArray_half textureName`

<a id="mc-texture3d-half-l54"></a>
### Macro: `TEXTURE3D_HALF`

- line: 54
- snippet: `#define TEXTURE3D_HALF(textureName)           Texture3D_half textureName`

<a id="mc-texture2d-shadow-l56"></a>
### Macro: `TEXTURE2D_SHADOW`

- line: 56
- snippet: `#define TEXTURE2D_SHADOW(textureName)         TEXTURE2D(textureName)`

<a id="mc-texture2d-array-shadow-l57"></a>
### Macro: `TEXTURE2D_ARRAY_SHADOW`

- line: 57
- snippet: `#define TEXTURE2D_ARRAY_SHADOW(textureName)   TEXTURE2D_ARRAY(textureName)`

<a id="mc-texturecube-shadow-l58"></a>
### Macro: `TEXTURECUBE_SHADOW`

- line: 58
- snippet: `#define TEXTURECUBE_SHADOW(textureName)       TEXTURECUBE(textureName)`

<a id="mc-texturecube-array-shadow-l59"></a>
### Macro: `TEXTURECUBE_ARRAY_SHADOW`

- line: 59
- snippet: `#define TEXTURECUBE_ARRAY_SHADOW(textureName) TEXTURECUBE_ARRAY(textureName)`

<a id="mc-typed-texture2d-l61"></a>
### Macro: `TYPED_TEXTURE2D`

- line: 61
- snippet: `#define TYPED_TEXTURE2D(type, textureName)       Texture2D<type> textureName`

<a id="mc-typed-texture2d-array-l62"></a>
### Macro: `TYPED_TEXTURE2D_ARRAY`

- line: 62
- snippet: `#define TYPED_TEXTURE2D_ARRAY(type, textureName) Texture2DArray<type> textureName`

<a id="mc-typed-texture3d-l63"></a>
### Macro: `TYPED_TEXTURE3D`

- line: 63
- snippet: `#define TYPED_TEXTURE3D(type, textureName)       Texture3D<type> textureName`

<a id="mc-rw-texture2d-l64"></a>
### Macro: `RW_TEXTURE2D`

- line: 64
- snippet: `#define RW_TEXTURE2D(type, textureName)          RWTexture2D<type> textureName`

<a id="mc-rw-texture2d-array-l65"></a>
### Macro: `RW_TEXTURE2D_ARRAY`

- line: 65
- snippet: `#define RW_TEXTURE2D_ARRAY(type, textureName)    RWTexture2DArray<type> textureName`

<a id="mc-rw-texture3d-l66"></a>
### Macro: `RW_TEXTURE3D`

- line: 66
- snippet: `#define RW_TEXTURE3D(type, textureName)          RWTexture3D<type> textureName`

<a id="mc-sampler-l68"></a>
### Macro: `SAMPLER`

- line: 68
- snippet: `#define SAMPLER(samplerName)                  SamplerState samplerName`

<a id="mc-sampler-cmp-l69"></a>
### Macro: `SAMPLER_CMP`

- line: 69
- snippet: `#define SAMPLER_CMP(samplerName)              SamplerComparisonState samplerName`

<a id="mc-assign-sampler-l70"></a>
### Macro: `ASSIGN_SAMPLER`

- line: 70
- snippet: `#define ASSIGN_SAMPLER(samplerName, samplerValue) samplerName = samplerValue`

<a id="mc-texture2d-param-l72"></a>
### Macro: `TEXTURE2D_PARAM`

- line: 72
- snippet: `#define TEXTURE2D_PARAM(textureName, samplerName)                 TEXTURE2D(textureName),         SAMPLER(samplerName)`

<a id="mc-texture2d-array-param-l73"></a>
### Macro: `TEXTURE2D_ARRAY_PARAM`

- line: 73
- snippet: `#define TEXTURE2D_ARRAY_PARAM(textureName, samplerName)           TEXTURE2D_ARRAY(textureName),   SAMPLER(samplerName)`

<a id="mc-texturecube-param-l74"></a>
### Macro: `TEXTURECUBE_PARAM`

- line: 74
- snippet: `#define TEXTURECUBE_PARAM(textureName, samplerName)               TEXTURECUBE(textureName),       SAMPLER(samplerName)`

<a id="mc-texturecube-array-param-l75"></a>
### Macro: `TEXTURECUBE_ARRAY_PARAM`

- line: 75
- snippet: `#define TEXTURECUBE_ARRAY_PARAM(textureName, samplerName)         TEXTURECUBE_ARRAY(textureName), SAMPLER(samplerName)`

<a id="mc-texture3d-param-l76"></a>
### Macro: `TEXTURE3D_PARAM`

- line: 76
- snippet: `#define TEXTURE3D_PARAM(textureName, samplerName)                 TEXTURE3D(textureName),         SAMPLER(samplerName)`

<a id="mc-texture2d-shadow-param-l78"></a>
### Macro: `TEXTURE2D_SHADOW_PARAM`

- line: 78
- snippet: `#define TEXTURE2D_SHADOW_PARAM(textureName, samplerName)          TEXTURE2D(textureName),         SAMPLER_CMP(samplerName)`

<a id="mc-texture2d-array-shadow-param-l79"></a>
### Macro: `TEXTURE2D_ARRAY_SHADOW_PARAM`

- line: 79
- snippet: `#define TEXTURE2D_ARRAY_SHADOW_PARAM(textureName, samplerName)    TEXTURE2D_ARRAY(textureName),   SAMPLER_CMP(samplerName)`

<a id="mc-texturecube-shadow-param-l80"></a>
### Macro: `TEXTURECUBE_SHADOW_PARAM`

- line: 80
- snippet: `#define TEXTURECUBE_SHADOW_PARAM(textureName, samplerName)        TEXTURECUBE(textureName),       SAMPLER_CMP(samplerName)`

<a id="mc-texturecube-array-shadow-param-l81"></a>
### Macro: `TEXTURECUBE_ARRAY_SHADOW_PARAM`

- line: 81
- snippet: `#define TEXTURECUBE_ARRAY_SHADOW_PARAM(textureName, samplerName)  TEXTURECUBE_ARRAY(textureName), SAMPLER_CMP(samplerName)`

<a id="mc-texture2d-args-l83"></a>
### Macro: `TEXTURE2D_ARGS`

- line: 83
- snippet: `#define TEXTURE2D_ARGS(textureName, samplerName)                textureName, samplerName`

<a id="mc-texture2d-array-args-l84"></a>
### Macro: `TEXTURE2D_ARRAY_ARGS`

- line: 84
- snippet: `#define TEXTURE2D_ARRAY_ARGS(textureName, samplerName)          textureName, samplerName`

<a id="mc-texturecube-args-l85"></a>
### Macro: `TEXTURECUBE_ARGS`

- line: 85
- snippet: `#define TEXTURECUBE_ARGS(textureName, samplerName)              textureName, samplerName`

<a id="mc-texturecube-array-args-l86"></a>
### Macro: `TEXTURECUBE_ARRAY_ARGS`

- line: 86
- snippet: `#define TEXTURECUBE_ARRAY_ARGS(textureName, samplerName)        textureName, samplerName`

<a id="mc-texture3d-args-l87"></a>
### Macro: `TEXTURE3D_ARGS`

- line: 87
- snippet: `#define TEXTURE3D_ARGS(textureName, samplerName)                textureName, samplerName`

<a id="mc-texture2d-shadow-args-l89"></a>
### Macro: `TEXTURE2D_SHADOW_ARGS`

- line: 89
- snippet: `#define TEXTURE2D_SHADOW_ARGS(textureName, samplerName)         textureName, samplerName`

<a id="mc-texture2d-array-shadow-args-l90"></a>
### Macro: `TEXTURE2D_ARRAY_SHADOW_ARGS`

- line: 90
- snippet: `#define TEXTURE2D_ARRAY_SHADOW_ARGS(textureName, samplerName)   textureName, samplerName`

<a id="mc-texturecube-shadow-args-l91"></a>
### Macro: `TEXTURECUBE_SHADOW_ARGS`

- line: 91
- snippet: `#define TEXTURECUBE_SHADOW_ARGS(textureName, samplerName)       textureName, samplerName`

<a id="mc-texturecube-array-shadow-args-l92"></a>
### Macro: `TEXTURECUBE_ARRAY_SHADOW_ARGS`

- line: 92
- snippet: `#define TEXTURECUBE_ARRAY_SHADOW_ARGS(textureName, samplerName) textureName, samplerName`

<a id="mc-platform-sample-texture2d-l94"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D`

- line: 94
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D(textureName, samplerName, coord2)                               textureName.Sample(samplerName, coord2)`

<a id="mc-platform-sample-texture2d-lod-l95"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_LOD`

- line: 95
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod)                      textureName.SampleLevel(samplerName, coord2, lod)`

<a id="mc-platform-sample-texture2d-bias-l96"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_BIAS`

- line: 96
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2, bias)                    textureName.SampleBias(samplerName, coord2, bias)`

<a id="mc-platform-sample-texture2d-grad-l97"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_GRAD`

- line: 97
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, dpdx, dpdy)              textureName.SampleGrad(samplerName, coord2, dpdx, dpdy)`

<a id="mc-platform-sample-texture2d-array-l98"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_ARRAY`

- line: 98
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)                  textureName.Sample(samplerName, float3(coord2, index))`

<a id="mc-platform-sample-texture2d-array-lod-l99"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD`

- line: 99
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, index, lod)         textureName.SampleLevel(samplerName, float3(coord2, index), lod)`

<a id="mc-platform-sample-texture2d-array-bias-l100"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS`

- line: 100
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, bias)       textureName.SampleBias(samplerName, float3(coord2, index), bias)`

<a id="mc-platform-sample-texture2d-array-grad-l101"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD`

- line: 101
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD(textureName, samplerName, coord2, index, dpdx, dpdy) textureName.SampleGrad(samplerName, float3(coord2, index), dpdx, dpdy)`

<a id="mc-platform-sample-texturecube-l102"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE`

- line: 102
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE(textureName, samplerName, coord3)                             textureName.Sample(samplerName, coord3)`

<a id="mc-platform-sample-texturecube-lod-l103"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_LOD`

- line: 103
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_LOD(textureName, samplerName, coord3, lod)                    textureName.SampleLevel(samplerName, coord3, lod)`

<a id="mc-platform-sample-texturecube-bias-l104"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_BIAS`

- line: 104
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, bias)                  textureName.SampleBias(samplerName, coord3, bias)`

<a id="mc-platform-sample-texturecube-array-l105"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY`

- line: 105
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)                textureName.Sample(samplerName, float4(coord3, index))`

<a id="mc-platform-sample-texturecube-array-lod-l106"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD`

- line: 106
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)       textureName.SampleLevel(samplerName, float4(coord3, index), lod)`

<a id="mc-platform-sample-texturecube-array-bias-l107"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS`

- line: 107
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)     textureName.SampleBias(samplerName, float4(coord3, index), bias)`

<a id="mc-platform-sample-texture3d-l108"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE3D`

- line: 108
- snippet: `#define PLATFORM_SAMPLE_TEXTURE3D(textureName, samplerName, coord3)                               textureName.Sample(samplerName, coord3)`

<a id="mc-platform-sample-texture3d-lod-l109"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE3D_LOD`

- line: 109
- snippet: `#define PLATFORM_SAMPLE_TEXTURE3D_LOD(textureName, samplerName, coord3, lod)                      textureName.SampleLevel(samplerName, coord3, lod)`

<a id="mc-sample-texture2d-l111"></a>
### Macro: `SAMPLE_TEXTURE2D`

- line: 111
- snippet: `#define SAMPLE_TEXTURE2D(textureName, samplerName, coord2)                               PLATFORM_SAMPLE_TEXTURE2D(textureName, samplerName, coord2)`

<a id="mc-sample-texture2d-lod-l112"></a>
### Macro: `SAMPLE_TEXTURE2D_LOD`

- line: 112
- snippet: `#define SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod)                      PLATFORM_SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod)`

<a id="mc-sample-texture2d-bias-l113"></a>
### Macro: `SAMPLE_TEXTURE2D_BIAS`

- line: 113
- snippet: `#define SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2, bias)                    PLATFORM_SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2, bias)`

<a id="mc-sample-texture2d-grad-l114"></a>
### Macro: `SAMPLE_TEXTURE2D_GRAD`

- line: 114
- snippet: `#define SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, dpdx, dpdy)              PLATFORM_SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, dpdx, dpdy)`

<a id="mc-sample-texture2d-array-l115"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY`

- line: 115
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)                  PLATFORM_SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)`

<a id="mc-sample-texture2d-array-lod-l116"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY_LOD`

- line: 116
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, index, lod)         PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, index, lod)`

<a id="mc-sample-texture2d-array-bias-l117"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY_BIAS`

- line: 117
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, bias)       PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, bias)`

<a id="mc-sample-texture2d-array-grad-l118"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY_GRAD`

- line: 118
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY_GRAD(textureName, samplerName, coord2, index, dpdx, dpdy) PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD(textureName, samplerName, coord2, index, dpdx, dpdy)`

<a id="mc-sample-texturecube-l119"></a>
### Macro: `SAMPLE_TEXTURECUBE`

- line: 119
- snippet: `#define SAMPLE_TEXTURECUBE(textureName, samplerName, coord3)                             PLATFORM_SAMPLE_TEXTURECUBE(textureName, samplerName, coord3)`

<a id="mc-sample-texturecube-lod-l120"></a>
### Macro: `SAMPLE_TEXTURECUBE_LOD`

- line: 120
- snippet: `#define SAMPLE_TEXTURECUBE_LOD(textureName, samplerName, coord3, lod)                    PLATFORM_SAMPLE_TEXTURECUBE_LOD(textureName, samplerName, coord3, lod)`

<a id="mc-sample-texturecube-bias-l121"></a>
### Macro: `SAMPLE_TEXTURECUBE_BIAS`

- line: 121
- snippet: `#define SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, bias)                  PLATFORM_SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, bias)`

<a id="mc-sample-texturecube-array-l122"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY`

- line: 122
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)                PLATFORM_SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)`

<a id="mc-sample-texturecube-array-lod-l123"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY_LOD`

- line: 123
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)       PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)`

<a id="mc-sample-texturecube-array-bias-l124"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY_BIAS`

- line: 124
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)     PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)`

<a id="mc-sample-texture3d-l125"></a>
### Macro: `SAMPLE_TEXTURE3D`

- line: 125
- snippet: `#define SAMPLE_TEXTURE3D(textureName, samplerName, coord3)                               PLATFORM_SAMPLE_TEXTURE3D(textureName, samplerName, coord3)`

<a id="mc-sample-texture3d-lod-l126"></a>
### Macro: `SAMPLE_TEXTURE3D_LOD`

- line: 126
- snippet: `#define SAMPLE_TEXTURE3D_LOD(textureName, samplerName, coord3, lod)                      PLATFORM_SAMPLE_TEXTURE3D_LOD(textureName, samplerName, coord3, lod)`

<a id="mc-sample-texture2d-shadow-l128"></a>
### Macro: `SAMPLE_TEXTURE2D_SHADOW`

- line: 128
- snippet: `#define SAMPLE_TEXTURE2D_SHADOW(textureName, samplerName, coord3)                    textureName.SampleCmpLevelZero(samplerName, (coord3).xy, (coord3).z)`

<a id="mc-sample-texture2d-array-shadow-l129"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY_SHADOW`

- line: 129
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY_SHADOW(textureName, samplerName, coord3, index)       textureName.SampleCmpLevelZero(samplerName, float3((coord3).xy, index), (coord3).z)`

<a id="mc-sample-texturecube-shadow-l130"></a>
### Macro: `SAMPLE_TEXTURECUBE_SHADOW`

- line: 130
- snippet: `#define SAMPLE_TEXTURECUBE_SHADOW(textureName, samplerName, coord4)                  textureName.SampleCmpLevelZero(samplerName, (coord4).xyz, (coord4).w)`

<a id="mc-sample-texturecube-array-shadow-l131"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY_SHADOW`

- line: 131
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY_SHADOW(textureName, samplerName, coord4, index)     textureName.SampleCmpLevelZero(samplerName, float4((coord4).xyz, index), (coord4).w)`

<a id="mc-sample-depth-texture-l133"></a>
### Macro: `SAMPLE_DEPTH_TEXTURE`

- line: 133
- snippet: `#define SAMPLE_DEPTH_TEXTURE(textureName, samplerName, coord2)          SAMPLE_TEXTURE2D(textureName, samplerName, coord2).r`

<a id="mc-sample-depth-texture-lod-l134"></a>
### Macro: `SAMPLE_DEPTH_TEXTURE_LOD`

- line: 134
- snippet: `#define SAMPLE_DEPTH_TEXTURE_LOD(textureName, samplerName, coord2, lod) SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod).r`

<a id="mc-load-texture2d-l136"></a>
### Macro: `LOAD_TEXTURE2D`

- line: 136
- snippet: `#define LOAD_TEXTURE2D(textureName, unCoord2)                                   textureName.Load(int3(unCoord2, 0))`

<a id="mc-load-texture2d-lod-l137"></a>
### Macro: `LOAD_TEXTURE2D_LOD`

- line: 137
- snippet: `#define LOAD_TEXTURE2D_LOD(textureName, unCoord2, lod)                          textureName.Load(int3(unCoord2, lod))`

<a id="mc-load-texture2d-msaa-l138"></a>
### Macro: `LOAD_TEXTURE2D_MSAA`

- line: 138
- snippet: `#define LOAD_TEXTURE2D_MSAA(textureName, unCoord2, sampleIndex)                 textureName.Load(unCoord2, sampleIndex)`

<a id="mc-load-texture2d-array-l139"></a>
### Macro: `LOAD_TEXTURE2D_ARRAY`

- line: 139
- snippet: `#define LOAD_TEXTURE2D_ARRAY(textureName, unCoord2, index)                      textureName.Load(int4(unCoord2, index, 0))`

<a id="mc-load-texture2d-array-msaa-l140"></a>
### Macro: `LOAD_TEXTURE2D_ARRAY_MSAA`

- line: 140
- snippet: `#define LOAD_TEXTURE2D_ARRAY_MSAA(textureName, unCoord2, index, sampleIndex)    textureName.Load(int3(unCoord2, index), sampleIndex)`

<a id="mc-load-texture2d-array-lod-l141"></a>
### Macro: `LOAD_TEXTURE2D_ARRAY_LOD`

- line: 141
- snippet: `#define LOAD_TEXTURE2D_ARRAY_LOD(textureName, unCoord2, index, lod)             textureName.Load(int4(unCoord2, index, lod))`

<a id="mc-load-texture3d-l142"></a>
### Macro: `LOAD_TEXTURE3D`

- line: 142
- snippet: `#define LOAD_TEXTURE3D(textureName, unCoord3)                                   textureName.Load(int4(unCoord3, 0))`

<a id="mc-load-texture3d-lod-l143"></a>
### Macro: `LOAD_TEXTURE3D_LOD`

- line: 143
- snippet: `#define LOAD_TEXTURE3D_LOD(textureName, unCoord3, lod)                          textureName.Load(int4(unCoord3, lod))`

<a id="mc-platform-support-gather-l145"></a>
### Macro: `PLATFORM_SUPPORT_GATHER`

- line: 145
- snippet: `#define PLATFORM_SUPPORT_GATHER`

<a id="mc-gather-texture2d-l146"></a>
### Macro: `GATHER_TEXTURE2D`

- line: 146
- snippet: `#define GATHER_TEXTURE2D(textureName, samplerName, coord2)                textureName.Gather(samplerName, coord2)`

<a id="mc-gather-texture2d-array-l147"></a>
### Macro: `GATHER_TEXTURE2D_ARRAY`

- line: 147
- snippet: `#define GATHER_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)   textureName.Gather(samplerName, float3(coord2, index))`

<a id="mc-gather-texturecube-l148"></a>
### Macro: `GATHER_TEXTURECUBE`

- line: 148
- snippet: `#define GATHER_TEXTURECUBE(textureName, samplerName, coord3)              textureName.Gather(samplerName, coord3)`

<a id="mc-gather-texturecube-array-l149"></a>
### Macro: `GATHER_TEXTURECUBE_ARRAY`

- line: 149
- snippet: `#define GATHER_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index) textureName.Gather(samplerName, float4(coord3, index))`

<a id="mc-gather-red-texture2d-l150"></a>
### Macro: `GATHER_RED_TEXTURE2D`

- line: 150
- snippet: `#define GATHER_RED_TEXTURE2D(textureName, samplerName, coord2)            textureName.GatherRed(samplerName, coord2)`

<a id="mc-gather-green-texture2d-l151"></a>
### Macro: `GATHER_GREEN_TEXTURE2D`

- line: 151
- snippet: `#define GATHER_GREEN_TEXTURE2D(textureName, samplerName, coord2)          textureName.GatherGreen(samplerName, coord2)`

<a id="mc-gather-blue-texture2d-l152"></a>
### Macro: `GATHER_BLUE_TEXTURE2D`

- line: 152
- snippet: `#define GATHER_BLUE_TEXTURE2D(textureName, samplerName, coord2)           textureName.GatherBlue(samplerName, coord2)`

<a id="mc-gather-alpha-texture2d-l153"></a>
### Macro: `GATHER_ALPHA_TEXTURE2D`

- line: 153
- snippet: `#define GATHER_ALPHA_TEXTURE2D(textureName, samplerName, coord2)          textureName.GatherAlpha(samplerName, coord2)`

## Code

```hlsl
#define UNITY_UV_STARTS_AT_TOP 1
#define UNITY_REVERSED_Z 1
#define UNITY_NEAR_CLIP_VALUE (1.0)
// This value will not go through any matrix projection conversion
#define UNITY_RAW_FAR_CLIP_VALUE (0.0)
#define VERTEXID_SEMANTIC SV_VertexID
#define INSTANCEID_SEMANTIC SV_InstanceID
#define FRONT_FACE_SEMANTIC SV_IsFrontFace
#define FRONT_FACE_TYPE bool
#define IS_FRONT_VFACE(VAL, FRONT, BACK) ((VAL) ? (FRONT) : (BACK))

#define CBUFFER_START(name) cbuffer name {
#define CBUFFER_END };

#define PLATFORM_SUPPORTS_EXPLICIT_BINDING
#define PLATFORM_NEEDS_UNORM_UAV_SPECIFIER
#define PLATFORM_SUPPORTS_BUFFER_ATOMICS_IN_PIXEL_SHADER
#define PLATFORM_SUPPORTS_PRIMITIVE_ID_IN_PIXEL_SHADER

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

#define TEXTURE2D(textureName)                Texture2D textureName
#define TEXTURE2D_ARRAY(textureName)          Texture2DArray textureName
#define TEXTURECUBE(textureName)              TextureCube textureName
#define TEXTURECUBE_ARRAY(textureName)        TextureCubeArray textureName
#define TEXTURE3D(textureName)                Texture3D textureName

#define TEXTURE2D_FLOAT(textureName)          Texture2D_float textureName
#define TEXTURE2D_ARRAY_FLOAT(textureName)    Texture2DArray_float textureName
#define TEXTURECUBE_FLOAT(textureName)        TextureCube_float textureName
#define TEXTURECUBE_ARRAY_FLOAT(textureName)  TextureCubeArray_float textureName
#define TEXTURE3D_FLOAT(textureName)          Texture3D_float textureName

#define TEXTURE2D_HALF(textureName)           Texture2D_half textureName
#define TEXTURE2D_ARRAY_HALF(textureName)     Texture2DArray_half textureName
#define TEXTURECUBE_HALF(textureName)         TextureCube_half textureName
#define TEXTURECUBE_ARRAY_HALF(textureName)   TextureCubeArray_half textureName
#define TEXTURE3D_HALF(textureName)           Texture3D_half textureName

#define TEXTURE2D_SHADOW(textureName)         TEXTURE2D(textureName)
#define TEXTURE2D_ARRAY_SHADOW(textureName)   TEXTURE2D_ARRAY(textureName)
#define TEXTURECUBE_SHADOW(textureName)       TEXTURECUBE(textureName)
#define TEXTURECUBE_ARRAY_SHADOW(textureName) TEXTURECUBE_ARRAY(textureName)

#define TYPED_TEXTURE2D(type, textureName)       Texture2D<type> textureName
#define TYPED_TEXTURE2D_ARRAY(type, textureName) Texture2DArray<type> textureName
#define TYPED_TEXTURE3D(type, textureName)       Texture3D<type> textureName
#define RW_TEXTURE2D(type, textureName)          RWTexture2D<type> textureName
#define RW_TEXTURE2D_ARRAY(type, textureName)    RWTexture2DArray<type> textureName
#define RW_TEXTURE3D(type, textureName)          RWTexture3D<type> textureName

#define SAMPLER(samplerName)                  SamplerState samplerName
#define SAMPLER_CMP(samplerName)              SamplerComparisonState samplerName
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
#define PLATFORM_SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, dpdx, dpdy)              textureName.SampleGrad(samplerName, coord2, dpdx, dpdy)
#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)                  textureName.Sample(samplerName, float3(coord2, index))
#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, index, lod)         textureName.SampleLevel(samplerName, float3(coord2, index), lod)
#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, bias)       textureName.SampleBias(samplerName, float3(coord2, index), bias)
#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD(textureName, samplerName, coord2, index, dpdx, dpdy) textureName.SampleGrad(samplerName, float3(coord2, index), dpdx, dpdy)
#define PLATFORM_SAMPLE_TEXTURECUBE(textureName, samplerName, coord3)                             textureName.Sample(samplerName, coord3)
#define PLATFORM_SAMPLE_TEXTURECUBE_LOD(textureName, samplerName, coord3, lod)                    textureName.SampleLevel(samplerName, coord3, lod)
#define PLATFORM_SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, bias)                  textureName.SampleBias(samplerName, coord3, bias)
#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)                textureName.Sample(samplerName, float4(coord3, index))
#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)       textureName.SampleLevel(samplerName, float4(coord3, index), lod)
#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)     textureName.SampleBias(samplerName, float4(coord3, index), bias)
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

#define SAMPLE_TEXTURE2D_SHADOW(textureName, samplerName, coord3)                    textureName.SampleCmpLevelZero(samplerName, (coord3).xy, (coord3).z)
#define SAMPLE_TEXTURE2D_ARRAY_SHADOW(textureName, samplerName, coord3, index)       textureName.SampleCmpLevelZero(samplerName, float3((coord3).xy, index), (coord3).z)
#define SAMPLE_TEXTURECUBE_SHADOW(textureName, samplerName, coord4)                  textureName.SampleCmpLevelZero(samplerName, (coord4).xyz, (coord4).w)
#define SAMPLE_TEXTURECUBE_ARRAY_SHADOW(textureName, samplerName, coord4, index)     textureName.SampleCmpLevelZero(samplerName, float4((coord4).xyz, index), (coord4).w)

#define SAMPLE_DEPTH_TEXTURE(textureName, samplerName, coord2)          SAMPLE_TEXTURE2D(textureName, samplerName, coord2).r
#define SAMPLE_DEPTH_TEXTURE_LOD(textureName, samplerName, coord2, lod) SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod).r

#define LOAD_TEXTURE2D(textureName, unCoord2)                                   textureName.Load(int3(unCoord2, 0))
#define LOAD_TEXTURE2D_LOD(textureName, unCoord2, lod)                          textureName.Load(int3(unCoord2, lod))
#define LOAD_TEXTURE2D_MSAA(textureName, unCoord2, sampleIndex)                 textureName.Load(unCoord2, sampleIndex)
#define LOAD_TEXTURE2D_ARRAY(textureName, unCoord2, index)                      textureName.Load(int4(unCoord2, index, 0))
#define LOAD_TEXTURE2D_ARRAY_MSAA(textureName, unCoord2, index, sampleIndex)    textureName.Load(int3(unCoord2, index), sampleIndex)
#define LOAD_TEXTURE2D_ARRAY_LOD(textureName, unCoord2, index, lod)             textureName.Load(int4(unCoord2, index, lod))
#define LOAD_TEXTURE3D(textureName, unCoord3)                                   textureName.Load(int4(unCoord3, 0))
#define LOAD_TEXTURE3D_LOD(textureName, unCoord3, lod)                          textureName.Load(int4(unCoord3, lod))

#define PLATFORM_SUPPORT_GATHER
#define GATHER_TEXTURE2D(textureName, samplerName, coord2)                textureName.Gather(samplerName, coord2)
#define GATHER_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)   textureName.Gather(samplerName, float3(coord2, index))
#define GATHER_TEXTURECUBE(textureName, samplerName, coord3)              textureName.Gather(samplerName, coord3)
#define GATHER_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index) textureName.Gather(samplerName, float4(coord3, index))
#define GATHER_RED_TEXTURE2D(textureName, samplerName, coord2)            textureName.GatherRed(samplerName, coord2)
#define GATHER_GREEN_TEXTURE2D(textureName, samplerName, coord2)          textureName.GatherGreen(samplerName, coord2)
#define GATHER_BLUE_TEXTURE2D(textureName, samplerName, coord2)           textureName.GatherBlue(samplerName, coord2)
#define GATHER_ALPHA_TEXTURE2D(textureName, samplerName, coord2)          textureName.GatherAlpha(samplerName, coord2)

// WebGPU does not support native RenderPass.
//#define PLATFORM_SUPPORTS_NATIVE_RENDERPASS
```
