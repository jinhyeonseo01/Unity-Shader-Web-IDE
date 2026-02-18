---
title: "(Generated Code) <CORE>/ShaderLibrary/API/Metal.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/API/Metal.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 157
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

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
| Macro | `RW_TEXTURE2D` | 66 | [go](#mc-rw-texture2d-l66) |
| Macro | `RW_TEXTURE2D_ARRAY` | 67 | [go](#mc-rw-texture2d-array-l67) |
| Macro | `RW_TEXTURE3D` | 68 | [go](#mc-rw-texture3d-l68) |
| Macro | `SAMPLER` | 70 | [go](#mc-sampler-l70) |
| Macro | `SAMPLER_CMP` | 71 | [go](#mc-sampler-cmp-l71) |
| Macro | `ASSIGN_SAMPLER` | 72 | [go](#mc-assign-sampler-l72) |
| Macro | `TEXTURE2D_PARAM` | 74 | [go](#mc-texture2d-param-l74) |
| Macro | `TEXTURE2D_ARRAY_PARAM` | 75 | [go](#mc-texture2d-array-param-l75) |
| Macro | `TEXTURECUBE_PARAM` | 76 | [go](#mc-texturecube-param-l76) |
| Macro | `TEXTURECUBE_ARRAY_PARAM` | 77 | [go](#mc-texturecube-array-param-l77) |
| Macro | `TEXTURE3D_PARAM` | 78 | [go](#mc-texture3d-param-l78) |
| Macro | `TEXTURE2D_SHADOW_PARAM` | 80 | [go](#mc-texture2d-shadow-param-l80) |
| Macro | `TEXTURE2D_ARRAY_SHADOW_PARAM` | 81 | [go](#mc-texture2d-array-shadow-param-l81) |
| Macro | `TEXTURECUBE_SHADOW_PARAM` | 82 | [go](#mc-texturecube-shadow-param-l82) |
| Macro | `TEXTURECUBE_ARRAY_SHADOW_PARAM` | 83 | [go](#mc-texturecube-array-shadow-param-l83) |
| Macro | `TEXTURE2D_ARGS` | 85 | [go](#mc-texture2d-args-l85) |
| Macro | `TEXTURE2D_ARRAY_ARGS` | 86 | [go](#mc-texture2d-array-args-l86) |
| Macro | `TEXTURECUBE_ARGS` | 87 | [go](#mc-texturecube-args-l87) |
| Macro | `TEXTURECUBE_ARRAY_ARGS` | 88 | [go](#mc-texturecube-array-args-l88) |
| Macro | `TEXTURE3D_ARGS` | 89 | [go](#mc-texture3d-args-l89) |
| Macro | `TEXTURE2D_SHADOW_ARGS` | 91 | [go](#mc-texture2d-shadow-args-l91) |
| Macro | `TEXTURE2D_ARRAY_SHADOW_ARGS` | 92 | [go](#mc-texture2d-array-shadow-args-l92) |
| Macro | `TEXTURECUBE_SHADOW_ARGS` | 93 | [go](#mc-texturecube-shadow-args-l93) |
| Macro | `TEXTURECUBE_ARRAY_SHADOW_ARGS` | 94 | [go](#mc-texturecube-array-shadow-args-l94) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D` | 96 | [go](#mc-platform-sample-texture2d-l96) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_LOD` | 97 | [go](#mc-platform-sample-texture2d-lod-l97) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_BIAS` | 98 | [go](#mc-platform-sample-texture2d-bias-l98) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_GRAD` | 99 | [go](#mc-platform-sample-texture2d-grad-l99) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_ARRAY` | 100 | [go](#mc-platform-sample-texture2d-array-l100) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD` | 101 | [go](#mc-platform-sample-texture2d-array-lod-l101) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS` | 102 | [go](#mc-platform-sample-texture2d-array-bias-l102) |
| Macro | `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD` | 103 | [go](#mc-platform-sample-texture2d-array-grad-l103) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE` | 104 | [go](#mc-platform-sample-texturecube-l104) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_LOD` | 105 | [go](#mc-platform-sample-texturecube-lod-l105) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_BIAS` | 106 | [go](#mc-platform-sample-texturecube-bias-l106) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY` | 107 | [go](#mc-platform-sample-texturecube-array-l107) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD` | 108 | [go](#mc-platform-sample-texturecube-array-lod-l108) |
| Macro | `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS` | 109 | [go](#mc-platform-sample-texturecube-array-bias-l109) |
| Macro | `PLATFORM_SAMPLE_TEXTURE3D` | 110 | [go](#mc-platform-sample-texture3d-l110) |
| Macro | `PLATFORM_SAMPLE_TEXTURE3D_LOD` | 111 | [go](#mc-platform-sample-texture3d-lod-l111) |
| Macro | `SAMPLE_TEXTURE2D` | 113 | [go](#mc-sample-texture2d-l113) |
| Macro | `SAMPLE_TEXTURE2D_LOD` | 114 | [go](#mc-sample-texture2d-lod-l114) |
| Macro | `SAMPLE_TEXTURE2D_BIAS` | 115 | [go](#mc-sample-texture2d-bias-l115) |
| Macro | `SAMPLE_TEXTURE2D_GRAD` | 116 | [go](#mc-sample-texture2d-grad-l116) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY` | 117 | [go](#mc-sample-texture2d-array-l117) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_LOD` | 118 | [go](#mc-sample-texture2d-array-lod-l118) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_BIAS` | 119 | [go](#mc-sample-texture2d-array-bias-l119) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_GRAD` | 120 | [go](#mc-sample-texture2d-array-grad-l120) |
| Macro | `SAMPLE_TEXTURECUBE` | 121 | [go](#mc-sample-texturecube-l121) |
| Macro | `SAMPLE_TEXTURECUBE_LOD` | 122 | [go](#mc-sample-texturecube-lod-l122) |
| Macro | `SAMPLE_TEXTURECUBE_BIAS` | 123 | [go](#mc-sample-texturecube-bias-l123) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY` | 124 | [go](#mc-sample-texturecube-array-l124) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY_LOD` | 125 | [go](#mc-sample-texturecube-array-lod-l125) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY_BIAS` | 126 | [go](#mc-sample-texturecube-array-bias-l126) |
| Macro | `SAMPLE_TEXTURE3D` | 127 | [go](#mc-sample-texture3d-l127) |
| Macro | `SAMPLE_TEXTURE3D_LOD` | 128 | [go](#mc-sample-texture3d-lod-l128) |
| Macro | `SAMPLE_TEXTURE2D_SHADOW` | 130 | [go](#mc-sample-texture2d-shadow-l130) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_SHADOW` | 131 | [go](#mc-sample-texture2d-array-shadow-l131) |
| Macro | `SAMPLE_TEXTURECUBE_SHADOW` | 132 | [go](#mc-sample-texturecube-shadow-l132) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY_SHADOW` | 133 | [go](#mc-sample-texturecube-array-shadow-l133) |
| Macro | `SAMPLE_DEPTH_TEXTURE` | 135 | [go](#mc-sample-depth-texture-l135) |
| Macro | `SAMPLE_DEPTH_TEXTURE_LOD` | 136 | [go](#mc-sample-depth-texture-lod-l136) |
| Macro | `LOAD_TEXTURE2D` | 138 | [go](#mc-load-texture2d-l138) |
| Macro | `LOAD_TEXTURE2D_LOD` | 139 | [go](#mc-load-texture2d-lod-l139) |
| Macro | `LOAD_TEXTURE2D_MSAA` | 140 | [go](#mc-load-texture2d-msaa-l140) |
| Macro | `LOAD_TEXTURE2D_ARRAY` | 141 | [go](#mc-load-texture2d-array-l141) |
| Macro | `LOAD_TEXTURE2D_ARRAY_MSAA` | 142 | [go](#mc-load-texture2d-array-msaa-l142) |
| Macro | `LOAD_TEXTURE2D_ARRAY_LOD` | 143 | [go](#mc-load-texture2d-array-lod-l143) |
| Macro | `LOAD_TEXTURE3D` | 144 | [go](#mc-load-texture3d-l144) |
| Macro | `LOAD_TEXTURE3D_LOD` | 145 | [go](#mc-load-texture3d-lod-l145) |
| Macro | `PLATFORM_SUPPORT_GATHER` | 147 | [go](#mc-platform-support-gather-l147) |
| Macro | `GATHER_TEXTURE2D` | 148 | [go](#mc-gather-texture2d-l148) |
| Macro | `GATHER_TEXTURE2D_ARRAY` | 149 | [go](#mc-gather-texture2d-array-l149) |
| Macro | `GATHER_TEXTURECUBE` | 150 | [go](#mc-gather-texturecube-l150) |
| Macro | `GATHER_TEXTURECUBE_ARRAY` | 151 | [go](#mc-gather-texturecube-array-l151) |
| Macro | `GATHER_RED_TEXTURE2D` | 152 | [go](#mc-gather-red-texture2d-l152) |
| Macro | `GATHER_GREEN_TEXTURE2D` | 153 | [go](#mc-gather-green-texture2d-l153) |
| Macro | `GATHER_BLUE_TEXTURE2D` | 154 | [go](#mc-gather-blue-texture2d-l154) |
| Macro | `GATHER_ALPHA_TEXTURE2D` | 155 | [go](#mc-gather-alpha-texture2d-l155) |
| Macro | `PLATFORM_SUPPORTS_NATIVE_RENDERPASS` | 157 | [go](#mc-platform-supports-native-renderpass-l157) |

## Definitions

<a id="mc-unity-uv-starts-at-top-l4"></a>
### Macro: `UNITY_UV_STARTS_AT_TOP`

- line: 4
- snippet: `#define UNITY_UV_STARTS_AT_TOP 1`

<a id="mc-unity-reversed-z-l5"></a>
### Macro: `UNITY_REVERSED_Z`

- line: 5
- snippet: `#define UNITY_REVERSED_Z 1`

<a id="mc-unity-near-clip-value-l6"></a>
### Macro: `UNITY_NEAR_CLIP_VALUE`

- line: 6
- snippet: `#define UNITY_NEAR_CLIP_VALUE (1.0)`

<a id="mc-unity-raw-far-clip-value-l8"></a>
### Macro: `UNITY_RAW_FAR_CLIP_VALUE`

- line: 8
- snippet: `#define UNITY_RAW_FAR_CLIP_VALUE (0.0)`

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
- snippet: `#define FRONT_FACE_SEMANTIC SV_IsFrontFace`

<a id="mc-front-face-type-l12"></a>
### Macro: `FRONT_FACE_TYPE`

- line: 12
- snippet: `#define FRONT_FACE_TYPE bool`

<a id="mc-is-front-vface-l13"></a>
### Macro: `IS_FRONT_VFACE`

- line: 13
- snippet: `#define IS_FRONT_VFACE(VAL, FRONT, BACK) ((VAL) ? (FRONT) : (BACK))`

<a id="mc-cbuffer-start-l15"></a>
### Macro: `CBUFFER_START`

- line: 15
- snippet: `#define CBUFFER_START(name) cbuffer name {`

<a id="mc-cbuffer-end-l16"></a>
### Macro: `CBUFFER_END`

- line: 16
- snippet: `#define CBUFFER_END };`

<a id="mc-platform-supports-explicit-binding-l18"></a>
### Macro: `PLATFORM_SUPPORTS_EXPLICIT_BINDING`

- line: 18
- snippet: `#define PLATFORM_SUPPORTS_EXPLICIT_BINDING`

<a id="mc-platform-needs-unorm-uav-specifier-l19"></a>
### Macro: `PLATFORM_NEEDS_UNORM_UAV_SPECIFIER`

- line: 19
- snippet: `#define PLATFORM_NEEDS_UNORM_UAV_SPECIFIER`

<a id="mc-platform-supports-buffer-atomics-in-pixel-shader-l20"></a>
### Macro: `PLATFORM_SUPPORTS_BUFFER_ATOMICS_IN_PIXEL_SHADER`

- line: 20
- snippet: `#define PLATFORM_SUPPORTS_BUFFER_ATOMICS_IN_PIXEL_SHADER`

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
- snippet: `#define TEXTURE2D(textureName)                Texture2D textureName`

<a id="mc-texture2d-array-l41"></a>
### Macro: `TEXTURE2D_ARRAY`

- line: 41
- snippet: `#define TEXTURE2D_ARRAY(textureName)          Texture2DArray textureName`

<a id="mc-texturecube-l42"></a>
### Macro: `TEXTURECUBE`

- line: 42
- snippet: `#define TEXTURECUBE(textureName)              TextureCube textureName`

<a id="mc-texturecube-array-l43"></a>
### Macro: `TEXTURECUBE_ARRAY`

- line: 43
- snippet: `#define TEXTURECUBE_ARRAY(textureName)        TextureCubeArray textureName`

<a id="mc-texture3d-l44"></a>
### Macro: `TEXTURE3D`

- line: 44
- snippet: `#define TEXTURE3D(textureName)                Texture3D textureName`

<a id="mc-texture2d-float-l46"></a>
### Macro: `TEXTURE2D_FLOAT`

- line: 46
- snippet: `#define TEXTURE2D_FLOAT(textureName)          Texture2D<float4> textureName`

<a id="mc-texture2d-array-float-l47"></a>
### Macro: `TEXTURE2D_ARRAY_FLOAT`

- line: 47
- snippet: `#define TEXTURE2D_ARRAY_FLOAT(textureName)    Texture2DArray<float4> textureName`

<a id="mc-texturecube-float-l48"></a>
### Macro: `TEXTURECUBE_FLOAT`

- line: 48
- snippet: `#define TEXTURECUBE_FLOAT(textureName)        TextureCube<float4> textureName`

<a id="mc-texturecube-array-float-l49"></a>
### Macro: `TEXTURECUBE_ARRAY_FLOAT`

- line: 49
- snippet: `#define TEXTURECUBE_ARRAY_FLOAT(textureName)  TextureCubeArray<float4> textureName`

<a id="mc-texture3d-float-l50"></a>
### Macro: `TEXTURE3D_FLOAT`

- line: 50
- snippet: `#define TEXTURE3D_FLOAT(textureName)          Texture3D<float4> textureName`

<a id="mc-texture2d-half-l52"></a>
### Macro: `TEXTURE2D_HALF`

- line: 52
- snippet: `#define TEXTURE2D_HALF(textureName)           Texture2D<half4> textureName`

<a id="mc-texture2d-array-half-l53"></a>
### Macro: `TEXTURE2D_ARRAY_HALF`

- line: 53
- snippet: `#define TEXTURE2D_ARRAY_HALF(textureName)     Texture2DArray<half4> textureName`

<a id="mc-texturecube-half-l54"></a>
### Macro: `TEXTURECUBE_HALF`

- line: 54
- snippet: `#define TEXTURECUBE_HALF(textureName)         TextureCube<half4> textureName`

<a id="mc-texturecube-array-half-l55"></a>
### Macro: `TEXTURECUBE_ARRAY_HALF`

- line: 55
- snippet: `#define TEXTURECUBE_ARRAY_HALF(textureName)   TextureCubeArray<half4> textureName`

<a id="mc-texture3d-half-l56"></a>
### Macro: `TEXTURE3D_HALF`

- line: 56
- snippet: `#define TEXTURE3D_HALF(textureName)           Texture3D<half4> textureName`

<a id="mc-texture2d-shadow-l58"></a>
### Macro: `TEXTURE2D_SHADOW`

- line: 58
- snippet: `#define TEXTURE2D_SHADOW(textureName)         TEXTURE2D(textureName)`

<a id="mc-texture2d-array-shadow-l59"></a>
### Macro: `TEXTURE2D_ARRAY_SHADOW`

- line: 59
- snippet: `#define TEXTURE2D_ARRAY_SHADOW(textureName)   TEXTURE2D_ARRAY(textureName)`

<a id="mc-texturecube-shadow-l60"></a>
### Macro: `TEXTURECUBE_SHADOW`

- line: 60
- snippet: `#define TEXTURECUBE_SHADOW(textureName)       TEXTURECUBE(textureName)`

<a id="mc-texturecube-array-shadow-l61"></a>
### Macro: `TEXTURECUBE_ARRAY_SHADOW`

- line: 61
- snippet: `#define TEXTURECUBE_ARRAY_SHADOW(textureName) TEXTURECUBE_ARRAY(textureName)`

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

<a id="mc-rw-texture2d-l66"></a>
### Macro: `RW_TEXTURE2D`

- line: 66
- snippet: `#define RW_TEXTURE2D(type, textureName)          RWTexture2D<type> textureName`

<a id="mc-rw-texture2d-array-l67"></a>
### Macro: `RW_TEXTURE2D_ARRAY`

- line: 67
- snippet: `#define RW_TEXTURE2D_ARRAY(type, textureName)    RWTexture2DArray<type> textureName`

<a id="mc-rw-texture3d-l68"></a>
### Macro: `RW_TEXTURE3D`

- line: 68
- snippet: `#define RW_TEXTURE3D(type, textureName)          RWTexture3D<type> textureName`

<a id="mc-sampler-l70"></a>
### Macro: `SAMPLER`

- line: 70
- snippet: `#define SAMPLER(samplerName)                  SamplerState samplerName`

<a id="mc-sampler-cmp-l71"></a>
### Macro: `SAMPLER_CMP`

- line: 71
- snippet: `#define SAMPLER_CMP(samplerName)              SamplerComparisonState samplerName`

<a id="mc-assign-sampler-l72"></a>
### Macro: `ASSIGN_SAMPLER`

- line: 72
- snippet: `#define ASSIGN_SAMPLER(samplerName, samplerValue) samplerName = samplerValue`

<a id="mc-texture2d-param-l74"></a>
### Macro: `TEXTURE2D_PARAM`

- line: 74
- snippet: `#define TEXTURE2D_PARAM(textureName, samplerName)                 TEXTURE2D(textureName),         SAMPLER(samplerName)`

<a id="mc-texture2d-array-param-l75"></a>
### Macro: `TEXTURE2D_ARRAY_PARAM`

- line: 75
- snippet: `#define TEXTURE2D_ARRAY_PARAM(textureName, samplerName)           TEXTURE2D_ARRAY(textureName),   SAMPLER(samplerName)`

<a id="mc-texturecube-param-l76"></a>
### Macro: `TEXTURECUBE_PARAM`

- line: 76
- snippet: `#define TEXTURECUBE_PARAM(textureName, samplerName)               TEXTURECUBE(textureName),       SAMPLER(samplerName)`

<a id="mc-texturecube-array-param-l77"></a>
### Macro: `TEXTURECUBE_ARRAY_PARAM`

- line: 77
- snippet: `#define TEXTURECUBE_ARRAY_PARAM(textureName, samplerName)         TEXTURECUBE_ARRAY(textureName), SAMPLER(samplerName)`

<a id="mc-texture3d-param-l78"></a>
### Macro: `TEXTURE3D_PARAM`

- line: 78
- snippet: `#define TEXTURE3D_PARAM(textureName, samplerName)                 TEXTURE3D(textureName),         SAMPLER(samplerName)`

<a id="mc-texture2d-shadow-param-l80"></a>
### Macro: `TEXTURE2D_SHADOW_PARAM`

- line: 80
- snippet: `#define TEXTURE2D_SHADOW_PARAM(textureName, samplerName)          TEXTURE2D(textureName),         SAMPLER_CMP(samplerName)`

<a id="mc-texture2d-array-shadow-param-l81"></a>
### Macro: `TEXTURE2D_ARRAY_SHADOW_PARAM`

- line: 81
- snippet: `#define TEXTURE2D_ARRAY_SHADOW_PARAM(textureName, samplerName)    TEXTURE2D_ARRAY(textureName),   SAMPLER_CMP(samplerName)`

<a id="mc-texturecube-shadow-param-l82"></a>
### Macro: `TEXTURECUBE_SHADOW_PARAM`

- line: 82
- snippet: `#define TEXTURECUBE_SHADOW_PARAM(textureName, samplerName)        TEXTURECUBE(textureName),       SAMPLER_CMP(samplerName)`

<a id="mc-texturecube-array-shadow-param-l83"></a>
### Macro: `TEXTURECUBE_ARRAY_SHADOW_PARAM`

- line: 83
- snippet: `#define TEXTURECUBE_ARRAY_SHADOW_PARAM(textureName, samplerName)  TEXTURECUBE_ARRAY(textureName), SAMPLER_CMP(samplerName)`

<a id="mc-texture2d-args-l85"></a>
### Macro: `TEXTURE2D_ARGS`

- line: 85
- snippet: `#define TEXTURE2D_ARGS(textureName, samplerName)                textureName, samplerName`

<a id="mc-texture2d-array-args-l86"></a>
### Macro: `TEXTURE2D_ARRAY_ARGS`

- line: 86
- snippet: `#define TEXTURE2D_ARRAY_ARGS(textureName, samplerName)          textureName, samplerName`

<a id="mc-texturecube-args-l87"></a>
### Macro: `TEXTURECUBE_ARGS`

- line: 87
- snippet: `#define TEXTURECUBE_ARGS(textureName, samplerName)              textureName, samplerName`

<a id="mc-texturecube-array-args-l88"></a>
### Macro: `TEXTURECUBE_ARRAY_ARGS`

- line: 88
- snippet: `#define TEXTURECUBE_ARRAY_ARGS(textureName, samplerName)        textureName, samplerName`

<a id="mc-texture3d-args-l89"></a>
### Macro: `TEXTURE3D_ARGS`

- line: 89
- snippet: `#define TEXTURE3D_ARGS(textureName, samplerName)                textureName, samplerName`

<a id="mc-texture2d-shadow-args-l91"></a>
### Macro: `TEXTURE2D_SHADOW_ARGS`

- line: 91
- snippet: `#define TEXTURE2D_SHADOW_ARGS(textureName, samplerName)         textureName, samplerName`

<a id="mc-texture2d-array-shadow-args-l92"></a>
### Macro: `TEXTURE2D_ARRAY_SHADOW_ARGS`

- line: 92
- snippet: `#define TEXTURE2D_ARRAY_SHADOW_ARGS(textureName, samplerName)   textureName, samplerName`

<a id="mc-texturecube-shadow-args-l93"></a>
### Macro: `TEXTURECUBE_SHADOW_ARGS`

- line: 93
- snippet: `#define TEXTURECUBE_SHADOW_ARGS(textureName, samplerName)       textureName, samplerName`

<a id="mc-texturecube-array-shadow-args-l94"></a>
### Macro: `TEXTURECUBE_ARRAY_SHADOW_ARGS`

- line: 94
- snippet: `#define TEXTURECUBE_ARRAY_SHADOW_ARGS(textureName, samplerName) textureName, samplerName`

<a id="mc-platform-sample-texture2d-l96"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D`

- line: 96
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D(textureName, samplerName, coord2)                               textureName.Sample(samplerName, coord2)`

<a id="mc-platform-sample-texture2d-lod-l97"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_LOD`

- line: 97
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod)                      textureName.SampleLevel(samplerName, coord2, lod)`

<a id="mc-platform-sample-texture2d-bias-l98"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_BIAS`

- line: 98
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2, bias)                    textureName.SampleBias(samplerName, coord2, bias)`

<a id="mc-platform-sample-texture2d-grad-l99"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_GRAD`

- line: 99
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, dpdx, dpdy)              textureName.SampleGrad(samplerName, coord2, dpdx, dpdy)`

<a id="mc-platform-sample-texture2d-array-l100"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_ARRAY`

- line: 100
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)                  textureName.Sample(samplerName, float3(coord2, index))`

<a id="mc-platform-sample-texture2d-array-lod-l101"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD`

- line: 101
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, index, lod)         textureName.SampleLevel(samplerName, float3(coord2, index), lod)`

<a id="mc-platform-sample-texture2d-array-bias-l102"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS`

- line: 102
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, bias)       textureName.SampleBias(samplerName, float3(coord2, index), bias)`

<a id="mc-platform-sample-texture2d-array-grad-l103"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD`

- line: 103
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD(textureName, samplerName, coord2, index, dpdx, dpdy) textureName.SampleGrad(samplerName, float3(coord2, index), dpdx, dpdy)`

<a id="mc-platform-sample-texturecube-l104"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE`

- line: 104
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE(textureName, samplerName, coord3)                             textureName.Sample(samplerName, coord3)`

<a id="mc-platform-sample-texturecube-lod-l105"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_LOD`

- line: 105
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_LOD(textureName, samplerName, coord3, lod)                    textureName.SampleLevel(samplerName, coord3, lod)`

<a id="mc-platform-sample-texturecube-bias-l106"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_BIAS`

- line: 106
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, bias)                  textureName.SampleBias(samplerName, coord3, bias)`

<a id="mc-platform-sample-texturecube-array-l107"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY`

- line: 107
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)                textureName.Sample(samplerName, float4(coord3, index))`

<a id="mc-platform-sample-texturecube-array-lod-l108"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD`

- line: 108
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)       textureName.SampleLevel(samplerName, float4(coord3, index), lod)`

<a id="mc-platform-sample-texturecube-array-bias-l109"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS`

- line: 109
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)     textureName.SampleBias(samplerName, float4(coord3, index), bias)`

<a id="mc-platform-sample-texture3d-l110"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE3D`

- line: 110
- snippet: `#define PLATFORM_SAMPLE_TEXTURE3D(textureName, samplerName, coord3)                               textureName.Sample(samplerName, coord3)`

<a id="mc-platform-sample-texture3d-lod-l111"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE3D_LOD`

- line: 111
- snippet: `#define PLATFORM_SAMPLE_TEXTURE3D_LOD(textureName, samplerName, coord3, lod)                      textureName.SampleLevel(samplerName, coord3, lod)`

<a id="mc-sample-texture2d-l113"></a>
### Macro: `SAMPLE_TEXTURE2D`

- line: 113
- snippet: `#define SAMPLE_TEXTURE2D(textureName, samplerName, coord2)                               PLATFORM_SAMPLE_TEXTURE2D(textureName, samplerName, coord2)`

<a id="mc-sample-texture2d-lod-l114"></a>
### Macro: `SAMPLE_TEXTURE2D_LOD`

- line: 114
- snippet: `#define SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod)                      PLATFORM_SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod)`

<a id="mc-sample-texture2d-bias-l115"></a>
### Macro: `SAMPLE_TEXTURE2D_BIAS`

- line: 115
- snippet: `#define SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2, bias)                    PLATFORM_SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2, bias)`

<a id="mc-sample-texture2d-grad-l116"></a>
### Macro: `SAMPLE_TEXTURE2D_GRAD`

- line: 116
- snippet: `#define SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, dpdx, dpdy)              PLATFORM_SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, dpdx, dpdy)`

<a id="mc-sample-texture2d-array-l117"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY`

- line: 117
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)                  PLATFORM_SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)`

<a id="mc-sample-texture2d-array-lod-l118"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY_LOD`

- line: 118
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, index, lod)         PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, index, lod)`

<a id="mc-sample-texture2d-array-bias-l119"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY_BIAS`

- line: 119
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, bias)       PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, bias)`

<a id="mc-sample-texture2d-array-grad-l120"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY_GRAD`

- line: 120
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY_GRAD(textureName, samplerName, coord2, index, dpdx, dpdy) PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD(textureName, samplerName, coord2, index, dpdx, dpdy)`

<a id="mc-sample-texturecube-l121"></a>
### Macro: `SAMPLE_TEXTURECUBE`

- line: 121
- snippet: `#define SAMPLE_TEXTURECUBE(textureName, samplerName, coord3)                             PLATFORM_SAMPLE_TEXTURECUBE(textureName, samplerName, coord3)`

<a id="mc-sample-texturecube-lod-l122"></a>
### Macro: `SAMPLE_TEXTURECUBE_LOD`

- line: 122
- snippet: `#define SAMPLE_TEXTURECUBE_LOD(textureName, samplerName, coord3, lod)                    PLATFORM_SAMPLE_TEXTURECUBE_LOD(textureName, samplerName, coord3, lod)`

<a id="mc-sample-texturecube-bias-l123"></a>
### Macro: `SAMPLE_TEXTURECUBE_BIAS`

- line: 123
- snippet: `#define SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, bias)                  PLATFORM_SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, bias)`

<a id="mc-sample-texturecube-array-l124"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY`

- line: 124
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)                PLATFORM_SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)`

<a id="mc-sample-texturecube-array-lod-l125"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY_LOD`

- line: 125
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)       PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)`

<a id="mc-sample-texturecube-array-bias-l126"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY_BIAS`

- line: 126
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)     PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)`

<a id="mc-sample-texture3d-l127"></a>
### Macro: `SAMPLE_TEXTURE3D`

- line: 127
- snippet: `#define SAMPLE_TEXTURE3D(textureName, samplerName, coord3)                               PLATFORM_SAMPLE_TEXTURE3D(textureName, samplerName, coord3)`

<a id="mc-sample-texture3d-lod-l128"></a>
### Macro: `SAMPLE_TEXTURE3D_LOD`

- line: 128
- snippet: `#define SAMPLE_TEXTURE3D_LOD(textureName, samplerName, coord3, lod)                      PLATFORM_SAMPLE_TEXTURE3D_LOD(textureName, samplerName, coord3, lod)`

<a id="mc-sample-texture2d-shadow-l130"></a>
### Macro: `SAMPLE_TEXTURE2D_SHADOW`

- line: 130
- snippet: `#define SAMPLE_TEXTURE2D_SHADOW(textureName, samplerName, coord3)                    textureName.SampleCmpLevelZero(samplerName, (coord3).xy, (coord3).z)`

<a id="mc-sample-texture2d-array-shadow-l131"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY_SHADOW`

- line: 131
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY_SHADOW(textureName, samplerName, coord3, index)       textureName.SampleCmpLevelZero(samplerName, float3((coord3).xy, index), (coord3).z)`

<a id="mc-sample-texturecube-shadow-l132"></a>
### Macro: `SAMPLE_TEXTURECUBE_SHADOW`

- line: 132
- snippet: `#define SAMPLE_TEXTURECUBE_SHADOW(textureName, samplerName, coord4)                  textureName.SampleCmpLevelZero(samplerName, (coord4).xyz, (coord4).w)`

<a id="mc-sample-texturecube-array-shadow-l133"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY_SHADOW`

- line: 133
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY_SHADOW(textureName, samplerName, coord4, index)     textureName.SampleCmpLevelZero(samplerName, float4((coord4).xyz, index), (coord4).w)`

<a id="mc-sample-depth-texture-l135"></a>
### Macro: `SAMPLE_DEPTH_TEXTURE`

- line: 135
- snippet: `#define SAMPLE_DEPTH_TEXTURE(textureName, samplerName, coord2)          SAMPLE_TEXTURE2D(textureName, samplerName, coord2).r`

<a id="mc-sample-depth-texture-lod-l136"></a>
### Macro: `SAMPLE_DEPTH_TEXTURE_LOD`

- line: 136
- snippet: `#define SAMPLE_DEPTH_TEXTURE_LOD(textureName, samplerName, coord2, lod) SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod).r`

<a id="mc-load-texture2d-l138"></a>
### Macro: `LOAD_TEXTURE2D`

- line: 138
- snippet: `#define LOAD_TEXTURE2D(textureName, unCoord2)                                   textureName.Load(int3(unCoord2, 0))`

<a id="mc-load-texture2d-lod-l139"></a>
### Macro: `LOAD_TEXTURE2D_LOD`

- line: 139
- snippet: `#define LOAD_TEXTURE2D_LOD(textureName, unCoord2, lod)                          textureName.Load(int3(unCoord2, lod))`

<a id="mc-load-texture2d-msaa-l140"></a>
### Macro: `LOAD_TEXTURE2D_MSAA`

- line: 140
- snippet: `#define LOAD_TEXTURE2D_MSAA(textureName, unCoord2, sampleIndex)                 textureName.Load(unCoord2, sampleIndex)`

<a id="mc-load-texture2d-array-l141"></a>
### Macro: `LOAD_TEXTURE2D_ARRAY`

- line: 141
- snippet: `#define LOAD_TEXTURE2D_ARRAY(textureName, unCoord2, index)                      textureName.Load(int4(unCoord2, index, 0))`

<a id="mc-load-texture2d-array-msaa-l142"></a>
### Macro: `LOAD_TEXTURE2D_ARRAY_MSAA`

- line: 142
- snippet: `#define LOAD_TEXTURE2D_ARRAY_MSAA(textureName, unCoord2, index, sampleIndex)    textureName.Load(int3(unCoord2, index), sampleIndex)`

<a id="mc-load-texture2d-array-lod-l143"></a>
### Macro: `LOAD_TEXTURE2D_ARRAY_LOD`

- line: 143
- snippet: `#define LOAD_TEXTURE2D_ARRAY_LOD(textureName, unCoord2, index, lod)             textureName.Load(int4(unCoord2, index, lod))`

<a id="mc-load-texture3d-l144"></a>
### Macro: `LOAD_TEXTURE3D`

- line: 144
- snippet: `#define LOAD_TEXTURE3D(textureName, unCoord3)                                   textureName.Load(int4(unCoord3, 0))`

<a id="mc-load-texture3d-lod-l145"></a>
### Macro: `LOAD_TEXTURE3D_LOD`

- line: 145
- snippet: `#define LOAD_TEXTURE3D_LOD(textureName, unCoord3, lod)                          textureName.Load(int4(unCoord3, lod))`

<a id="mc-platform-support-gather-l147"></a>
### Macro: `PLATFORM_SUPPORT_GATHER`

- line: 147
- snippet: `#define PLATFORM_SUPPORT_GATHER`

<a id="mc-gather-texture2d-l148"></a>
### Macro: `GATHER_TEXTURE2D`

- line: 148
- snippet: `#define GATHER_TEXTURE2D(textureName, samplerName, coord2)                textureName.Gather(samplerName, coord2)`

<a id="mc-gather-texture2d-array-l149"></a>
### Macro: `GATHER_TEXTURE2D_ARRAY`

- line: 149
- snippet: `#define GATHER_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)   textureName.Gather(samplerName, float3(coord2, index))`

<a id="mc-gather-texturecube-l150"></a>
### Macro: `GATHER_TEXTURECUBE`

- line: 150
- snippet: `#define GATHER_TEXTURECUBE(textureName, samplerName, coord3)              textureName.Gather(samplerName, coord3)`

<a id="mc-gather-texturecube-array-l151"></a>
### Macro: `GATHER_TEXTURECUBE_ARRAY`

- line: 151
- snippet: `#define GATHER_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index) textureName.Gather(samplerName, float4(coord3, index))`

<a id="mc-gather-red-texture2d-l152"></a>
### Macro: `GATHER_RED_TEXTURE2D`

- line: 152
- snippet: `#define GATHER_RED_TEXTURE2D(textureName, samplerName, coord2)            textureName.GatherRed(samplerName, coord2)`

<a id="mc-gather-green-texture2d-l153"></a>
### Macro: `GATHER_GREEN_TEXTURE2D`

- line: 153
- snippet: `#define GATHER_GREEN_TEXTURE2D(textureName, samplerName, coord2)          textureName.GatherGreen(samplerName, coord2)`

<a id="mc-gather-blue-texture2d-l154"></a>
### Macro: `GATHER_BLUE_TEXTURE2D`

- line: 154
- snippet: `#define GATHER_BLUE_TEXTURE2D(textureName, samplerName, coord2)           textureName.GatherBlue(samplerName, coord2)`

<a id="mc-gather-alpha-texture2d-l155"></a>
### Macro: `GATHER_ALPHA_TEXTURE2D`

- line: 155
- snippet: `#define GATHER_ALPHA_TEXTURE2D(textureName, samplerName, coord2)          textureName.GatherAlpha(samplerName, coord2)`

<a id="mc-platform-supports-native-renderpass-l157"></a>
### Macro: `PLATFORM_SUPPORTS_NATIVE_RENDERPASS`

- line: 157
- snippet: `#define PLATFORM_SUPPORTS_NATIVE_RENDERPASS`

## Code

```hlsl
// This file assumes SHADER_API_METAL is defined
// TODO: This is a straight copy from D3D11.hlsl. Go through all this stuff and adjust where needed.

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

#define TEXTURE2D_FLOAT(textureName)          Texture2D<float4> textureName
#define TEXTURE2D_ARRAY_FLOAT(textureName)    Texture2DArray<float4> textureName
#define TEXTURECUBE_FLOAT(textureName)        TextureCube<float4> textureName
#define TEXTURECUBE_ARRAY_FLOAT(textureName)  TextureCubeArray<float4> textureName
#define TEXTURE3D_FLOAT(textureName)          Texture3D<float4> textureName

#define TEXTURE2D_HALF(textureName)           Texture2D<half4> textureName
#define TEXTURE2D_ARRAY_HALF(textureName)     Texture2DArray<half4> textureName
#define TEXTURECUBE_HALF(textureName)         TextureCube<half4> textureName
#define TEXTURECUBE_ARRAY_HALF(textureName)   TextureCubeArray<half4> textureName
#define TEXTURE3D_HALF(textureName)           Texture3D<half4> textureName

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

#define PLATFORM_SUPPORTS_NATIVE_RENDERPASS
```
