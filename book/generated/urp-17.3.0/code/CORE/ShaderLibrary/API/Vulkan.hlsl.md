---
title: "(Generated Code) <CORE>/ShaderLibrary/API/Vulkan.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/API/Vulkan.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 184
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

<a id="mc-platform-supports-primitive-id-in-pixel-shader-l21"></a>
### Macro: `PLATFORM_SUPPORTS_PRIMITIVE_ID_IN_PIXEL_SHADER`

- line: 21
- snippet: `#define PLATFORM_SUPPORTS_PRIMITIVE_ID_IN_PIXEL_SHADER`

<a id="mc-unity-branch-l24"></a>
### Macro: `UNITY_BRANCH`

- line: 24
- snippet: `#define UNITY_BRANCH        [branch]`

<a id="mc-unity-flatten-l25"></a>
### Macro: `UNITY_FLATTEN`

- line: 25
- snippet: `#define UNITY_FLATTEN       [flatten]`

<a id="mc-unity-unroll-l26"></a>
### Macro: `UNITY_UNROLL`

- line: 26
- snippet: `#define UNITY_UNROLL        [unroll]`

<a id="mc-unity-unrollx-l27"></a>
### Macro: `UNITY_UNROLLX`

- line: 27
- snippet: `#define UNITY_UNROLLX(_x)   [unroll(_x)]`

<a id="mc-unity-loop-l28"></a>
### Macro: `UNITY_LOOP`

- line: 28
- snippet: `#define UNITY_LOOP          [loop]`

<a id="mc-zero-initialize-l32"></a>
### Macro: `ZERO_INITIALIZE`

- line: 32
- snippet: `#define ZERO_INITIALIZE(type, name) name = (type)0;`

<a id="mc-zero-initialize-array-l33"></a>
### Macro: `ZERO_INITIALIZE_ARRAY`

- line: 33
- snippet: `#define ZERO_INITIALIZE_ARRAY(type, name, arraySize) { for (int arrayIndex = 0; arrayIndex < arraySize; arrayIndex++) { name[arrayIndex] = (type)0; } }`

<a id="mc-calculate-texture2d-lod-l37"></a>
### Macro: `CALCULATE_TEXTURE2D_LOD`

- line: 37
- snippet: `#define CALCULATE_TEXTURE2D_LOD(textureName, samplerName, coord2) textureName.CalculateLevelOfDetail(samplerName, coord2)`

<a id="mc-texture2d-l41"></a>
### Macro: `TEXTURE2D`

- line: 41
- snippet: `#define TEXTURE2D(textureName)                Texture2D textureName`

<a id="mc-texture2d-array-l42"></a>
### Macro: `TEXTURE2D_ARRAY`

- line: 42
- snippet: `#define TEXTURE2D_ARRAY(textureName)          Texture2DArray textureName`

<a id="mc-texturecube-l43"></a>
### Macro: `TEXTURECUBE`

- line: 43
- snippet: `#define TEXTURECUBE(textureName)              TextureCube textureName`

<a id="mc-texturecube-array-l44"></a>
### Macro: `TEXTURECUBE_ARRAY`

- line: 44
- snippet: `#define TEXTURECUBE_ARRAY(textureName)        TextureCubeArray textureName`

<a id="mc-texture3d-l45"></a>
### Macro: `TEXTURE3D`

- line: 45
- snippet: `#define TEXTURE3D(textureName)                Texture3D textureName`

<a id="mc-texture2d-float-l47"></a>
### Macro: `TEXTURE2D_FLOAT`

- line: 47
- snippet: `#define TEXTURE2D_FLOAT(textureName)          Texture2D<float4> textureName`

<a id="mc-texture2d-array-float-l48"></a>
### Macro: `TEXTURE2D_ARRAY_FLOAT`

- line: 48
- snippet: `#define TEXTURE2D_ARRAY_FLOAT(textureName)    Texture2DArray<float4> textureName`

<a id="mc-texturecube-float-l49"></a>
### Macro: `TEXTURECUBE_FLOAT`

- line: 49
- snippet: `#define TEXTURECUBE_FLOAT(textureName)        TextureCube<float4> textureName`

<a id="mc-texturecube-array-float-l50"></a>
### Macro: `TEXTURECUBE_ARRAY_FLOAT`

- line: 50
- snippet: `#define TEXTURECUBE_ARRAY_FLOAT(textureName)  TextureCubeArray<float4> textureName`

<a id="mc-texture3d-float-l51"></a>
### Macro: `TEXTURE3D_FLOAT`

- line: 51
- snippet: `#define TEXTURE3D_FLOAT(textureName)          Texture3D<float4> textureName`

<a id="mc-texture2d-half-l53"></a>
### Macro: `TEXTURE2D_HALF`

- line: 53
- snippet: `#define TEXTURE2D_HALF(textureName)           Texture2D<half4> textureName`

<a id="mc-texture2d-array-half-l54"></a>
### Macro: `TEXTURE2D_ARRAY_HALF`

- line: 54
- snippet: `#define TEXTURE2D_ARRAY_HALF(textureName)     Texture2DArray<half4> textureName`

<a id="mc-texturecube-half-l55"></a>
### Macro: `TEXTURECUBE_HALF`

- line: 55
- snippet: `#define TEXTURECUBE_HALF(textureName)         TextureCube<half4> textureName`

<a id="mc-texturecube-array-half-l56"></a>
### Macro: `TEXTURECUBE_ARRAY_HALF`

- line: 56
- snippet: `#define TEXTURECUBE_ARRAY_HALF(textureName)   TextureCubeArray<half4> textureName`

<a id="mc-texture3d-half-l57"></a>
### Macro: `TEXTURE3D_HALF`

- line: 57
- snippet: `#define TEXTURE3D_HALF(textureName)           Texture3D<half4> textureName`

<a id="mc-texture2d-shadow-l59"></a>
### Macro: `TEXTURE2D_SHADOW`

- line: 59
- snippet: `#define TEXTURE2D_SHADOW(textureName)         TEXTURE2D(textureName)`

<a id="mc-texture2d-array-shadow-l60"></a>
### Macro: `TEXTURE2D_ARRAY_SHADOW`

- line: 60
- snippet: `#define TEXTURE2D_ARRAY_SHADOW(textureName)   TEXTURE2D_ARRAY(textureName)`

<a id="mc-texturecube-shadow-l61"></a>
### Macro: `TEXTURECUBE_SHADOW`

- line: 61
- snippet: `#define TEXTURECUBE_SHADOW(textureName)       TEXTURECUBE(textureName)`

<a id="mc-texturecube-array-shadow-l62"></a>
### Macro: `TEXTURECUBE_ARRAY_SHADOW`

- line: 62
- snippet: `#define TEXTURECUBE_ARRAY_SHADOW(textureName) TEXTURECUBE_ARRAY(textureName)`

<a id="mc-typed-texture2d-l64"></a>
### Macro: `TYPED_TEXTURE2D`

- line: 64
- snippet: `#define TYPED_TEXTURE2D(type, textureName)       Texture2D<type> textureName`

<a id="mc-typed-texture2d-array-l65"></a>
### Macro: `TYPED_TEXTURE2D_ARRAY`

- line: 65
- snippet: `#define TYPED_TEXTURE2D_ARRAY(type, textureName) Texture2DArray<type> textureName`

<a id="mc-typed-texture3d-l66"></a>
### Macro: `TYPED_TEXTURE3D`

- line: 66
- snippet: `#define TYPED_TEXTURE3D(type, textureName)       Texture3D<type> textureName`

<a id="mc-rw-texture2d-l67"></a>
### Macro: `RW_TEXTURE2D`

- line: 67
- snippet: `#define RW_TEXTURE2D(type, textureName)          RWTexture2D<type> textureName`

<a id="mc-rw-texture2d-array-l68"></a>
### Macro: `RW_TEXTURE2D_ARRAY`

- line: 68
- snippet: `#define RW_TEXTURE2D_ARRAY(type, textureName)    RWTexture2DArray<type> textureName`

<a id="mc-rw-texture3d-l69"></a>
### Macro: `RW_TEXTURE3D`

- line: 69
- snippet: `#define RW_TEXTURE3D(type, textureName)          RWTexture3D<type> textureName`

<a id="mc-sampler-l71"></a>
### Macro: `SAMPLER`

- line: 71
- snippet: `#define SAMPLER(samplerName)                  SamplerState samplerName`

<a id="mc-sampler-cmp-l72"></a>
### Macro: `SAMPLER_CMP`

- line: 72
- snippet: `#define SAMPLER_CMP(samplerName)              SamplerComparisonState samplerName`

<a id="mc-assign-sampler-l73"></a>
### Macro: `ASSIGN_SAMPLER`

- line: 73
- snippet: `#define ASSIGN_SAMPLER(samplerName, samplerValue) samplerName = samplerValue`

<a id="mc-texture2d-param-l75"></a>
### Macro: `TEXTURE2D_PARAM`

- line: 75
- snippet: `#define TEXTURE2D_PARAM(textureName, samplerName)                 TEXTURE2D(textureName),         SAMPLER(samplerName)`

<a id="mc-texture2d-array-param-l76"></a>
### Macro: `TEXTURE2D_ARRAY_PARAM`

- line: 76
- snippet: `#define TEXTURE2D_ARRAY_PARAM(textureName, samplerName)           TEXTURE2D_ARRAY(textureName),   SAMPLER(samplerName)`

<a id="mc-texturecube-param-l77"></a>
### Macro: `TEXTURECUBE_PARAM`

- line: 77
- snippet: `#define TEXTURECUBE_PARAM(textureName, samplerName)               TEXTURECUBE(textureName),       SAMPLER(samplerName)`

<a id="mc-texturecube-array-param-l78"></a>
### Macro: `TEXTURECUBE_ARRAY_PARAM`

- line: 78
- snippet: `#define TEXTURECUBE_ARRAY_PARAM(textureName, samplerName)         TEXTURECUBE_ARRAY(textureName), SAMPLER(samplerName)`

<a id="mc-texture3d-param-l79"></a>
### Macro: `TEXTURE3D_PARAM`

- line: 79
- snippet: `#define TEXTURE3D_PARAM(textureName, samplerName)                 TEXTURE3D(textureName),         SAMPLER(samplerName)`

<a id="mc-texture2d-shadow-param-l81"></a>
### Macro: `TEXTURE2D_SHADOW_PARAM`

- line: 81
- snippet: `#define TEXTURE2D_SHADOW_PARAM(textureName, samplerName)          TEXTURE2D(textureName),         SAMPLER_CMP(samplerName)`

<a id="mc-texture2d-array-shadow-param-l82"></a>
### Macro: `TEXTURE2D_ARRAY_SHADOW_PARAM`

- line: 82
- snippet: `#define TEXTURE2D_ARRAY_SHADOW_PARAM(textureName, samplerName)    TEXTURE2D_ARRAY(textureName),   SAMPLER_CMP(samplerName)`

<a id="mc-texturecube-shadow-param-l83"></a>
### Macro: `TEXTURECUBE_SHADOW_PARAM`

- line: 83
- snippet: `#define TEXTURECUBE_SHADOW_PARAM(textureName, samplerName)        TEXTURECUBE(textureName),       SAMPLER_CMP(samplerName)`

<a id="mc-texturecube-array-shadow-param-l84"></a>
### Macro: `TEXTURECUBE_ARRAY_SHADOW_PARAM`

- line: 84
- snippet: `#define TEXTURECUBE_ARRAY_SHADOW_PARAM(textureName, samplerName)  TEXTURECUBE_ARRAY(textureName), SAMPLER_CMP(samplerName)`

<a id="mc-texture2d-args-l86"></a>
### Macro: `TEXTURE2D_ARGS`

- line: 86
- snippet: `#define TEXTURE2D_ARGS(textureName, samplerName)                textureName, samplerName`

<a id="mc-texture2d-array-args-l87"></a>
### Macro: `TEXTURE2D_ARRAY_ARGS`

- line: 87
- snippet: `#define TEXTURE2D_ARRAY_ARGS(textureName, samplerName)          textureName, samplerName`

<a id="mc-texturecube-args-l88"></a>
### Macro: `TEXTURECUBE_ARGS`

- line: 88
- snippet: `#define TEXTURECUBE_ARGS(textureName, samplerName)              textureName, samplerName`

<a id="mc-texturecube-array-args-l89"></a>
### Macro: `TEXTURECUBE_ARRAY_ARGS`

- line: 89
- snippet: `#define TEXTURECUBE_ARRAY_ARGS(textureName, samplerName)        textureName, samplerName`

<a id="mc-texture3d-args-l90"></a>
### Macro: `TEXTURE3D_ARGS`

- line: 90
- snippet: `#define TEXTURE3D_ARGS(textureName, samplerName)                textureName, samplerName`

<a id="mc-texture2d-shadow-args-l92"></a>
### Macro: `TEXTURE2D_SHADOW_ARGS`

- line: 92
- snippet: `#define TEXTURE2D_SHADOW_ARGS(textureName, samplerName)         textureName, samplerName`

<a id="mc-texture2d-array-shadow-args-l93"></a>
### Macro: `TEXTURE2D_ARRAY_SHADOW_ARGS`

- line: 93
- snippet: `#define TEXTURE2D_ARRAY_SHADOW_ARGS(textureName, samplerName)   textureName, samplerName`

<a id="mc-texturecube-shadow-args-l94"></a>
### Macro: `TEXTURECUBE_SHADOW_ARGS`

- line: 94
- snippet: `#define TEXTURECUBE_SHADOW_ARGS(textureName, samplerName)       textureName, samplerName`

<a id="mc-texturecube-array-shadow-args-l95"></a>
### Macro: `TEXTURECUBE_ARRAY_SHADOW_ARGS`

- line: 95
- snippet: `#define TEXTURECUBE_ARRAY_SHADOW_ARGS(textureName, samplerName) textureName, samplerName`

<a id="mc-platform-sample-texture2d-l97"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D`

- line: 97
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D(textureName, samplerName, coord2)                               textureName.Sample(samplerName, coord2)`

<a id="mc-platform-sample-texture2d-lod-l98"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_LOD`

- line: 98
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod)                      textureName.SampleLevel(samplerName, coord2, lod)`

<a id="mc-platform-sample-texture2d-bias-l99"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_BIAS`

- line: 99
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2, bias)                    textureName.SampleBias(samplerName, coord2, bias)`

<a id="mc-platform-sample-texture2d-grad-l100"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_GRAD`

- line: 100
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, dpdx, dpdy)              textureName.SampleGrad(samplerName, coord2, dpdx, dpdy)`

<a id="mc-platform-sample-texture2d-array-l101"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_ARRAY`

- line: 101
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)                  textureName.Sample(samplerName, float3(coord2, index))`

<a id="mc-platform-sample-texture2d-array-lod-l102"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD`

- line: 102
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, index, lod)         textureName.SampleLevel(samplerName, float3(coord2, index), lod)`

<a id="mc-platform-sample-texture2d-array-bias-l103"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS`

- line: 103
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, bias)       textureName.SampleBias(samplerName, float3(coord2, index), bias)`

<a id="mc-platform-sample-texture2d-array-grad-l104"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD`

- line: 104
- snippet: `#define PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD(textureName, samplerName, coord2, index, dpdx, dpdy) textureName.SampleGrad(samplerName, float3(coord2, index), dpdx, dpdy)`

<a id="mc-platform-sample-texturecube-l105"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE`

- line: 105
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE(textureName, samplerName, coord3)                             textureName.Sample(samplerName, coord3)`

<a id="mc-platform-sample-texturecube-lod-l106"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_LOD`

- line: 106
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_LOD(textureName, samplerName, coord3, lod)                    textureName.SampleLevel(samplerName, coord3, lod)`

<a id="mc-platform-sample-texturecube-bias-l107"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_BIAS`

- line: 107
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, bias)                  textureName.SampleBias(samplerName, coord3, bias)`

<a id="mc-platform-sample-texturecube-array-l108"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY`

- line: 108
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)                textureName.Sample(samplerName, float4(coord3, index))`

<a id="mc-platform-sample-texturecube-array-lod-l109"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD`

- line: 109
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)       textureName.SampleLevel(samplerName, float4(coord3, index), lod)`

<a id="mc-platform-sample-texturecube-array-bias-l110"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS`

- line: 110
- snippet: `#define PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)     textureName.SampleBias(samplerName, float4(coord3, index), bias)`

<a id="mc-platform-sample-texture3d-l111"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE3D`

- line: 111
- snippet: `#define PLATFORM_SAMPLE_TEXTURE3D(textureName, samplerName, coord3)                               textureName.Sample(samplerName, coord3)`

<a id="mc-platform-sample-texture3d-lod-l112"></a>
### Macro: `PLATFORM_SAMPLE_TEXTURE3D_LOD`

- line: 112
- snippet: `#define PLATFORM_SAMPLE_TEXTURE3D_LOD(textureName, samplerName, coord3, lod)                      textureName.SampleLevel(samplerName, coord3, lod)`

<a id="mc-sample-texture2d-l114"></a>
### Macro: `SAMPLE_TEXTURE2D`

- line: 114
- snippet: `#define SAMPLE_TEXTURE2D(textureName, samplerName, coord2)                               PLATFORM_SAMPLE_TEXTURE2D(textureName, samplerName, coord2)`

<a id="mc-sample-texture2d-lod-l115"></a>
### Macro: `SAMPLE_TEXTURE2D_LOD`

- line: 115
- snippet: `#define SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod)                      PLATFORM_SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod)`

<a id="mc-sample-texture2d-bias-l116"></a>
### Macro: `SAMPLE_TEXTURE2D_BIAS`

- line: 116
- snippet: `#define SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2, bias)                    PLATFORM_SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2, bias)`

<a id="mc-sample-texture2d-grad-l117"></a>
### Macro: `SAMPLE_TEXTURE2D_GRAD`

- line: 117
- snippet: `#define SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, dpdx, dpdy)              PLATFORM_SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, dpdx, dpdy)`

<a id="mc-sample-texture2d-array-l118"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY`

- line: 118
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)                  PLATFORM_SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)`

<a id="mc-sample-texture2d-array-lod-l119"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY_LOD`

- line: 119
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, index, lod)         PLATFORM_SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, index, lod)`

<a id="mc-sample-texture2d-array-bias-l120"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY_BIAS`

- line: 120
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, bias)       PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, bias)`

<a id="mc-sample-texture2d-array-grad-l121"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY_GRAD`

- line: 121
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY_GRAD(textureName, samplerName, coord2, index, dpdx, dpdy) PLATFORM_SAMPLE_TEXTURE2D_ARRAY_GRAD(textureName, samplerName, coord2, index, dpdx, dpdy)`

<a id="mc-sample-texturecube-l122"></a>
### Macro: `SAMPLE_TEXTURECUBE`

- line: 122
- snippet: `#define SAMPLE_TEXTURECUBE(textureName, samplerName, coord3)                             PLATFORM_SAMPLE_TEXTURECUBE(textureName, samplerName, coord3)`

<a id="mc-sample-texturecube-lod-l123"></a>
### Macro: `SAMPLE_TEXTURECUBE_LOD`

- line: 123
- snippet: `#define SAMPLE_TEXTURECUBE_LOD(textureName, samplerName, coord3, lod)                    PLATFORM_SAMPLE_TEXTURECUBE_LOD(textureName, samplerName, coord3, lod)`

<a id="mc-sample-texturecube-bias-l124"></a>
### Macro: `SAMPLE_TEXTURECUBE_BIAS`

- line: 124
- snippet: `#define SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, bias)                  PLATFORM_SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, bias)`

<a id="mc-sample-texturecube-array-l125"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY`

- line: 125
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)                PLATFORM_SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)`

<a id="mc-sample-texturecube-array-lod-l126"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY_LOD`

- line: 126
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)       PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_LOD(textureName, samplerName, coord3, index, lod)`

<a id="mc-sample-texturecube-array-bias-l127"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY_BIAS`

- line: 127
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)     PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)`

<a id="mc-sample-texture3d-l128"></a>
### Macro: `SAMPLE_TEXTURE3D`

- line: 128
- snippet: `#define SAMPLE_TEXTURE3D(textureName, samplerName, coord3)                               PLATFORM_SAMPLE_TEXTURE3D(textureName, samplerName, coord3)`

<a id="mc-sample-texture3d-lod-l129"></a>
### Macro: `SAMPLE_TEXTURE3D_LOD`

- line: 129
- snippet: `#define SAMPLE_TEXTURE3D_LOD(textureName, samplerName, coord3, lod)                      PLATFORM_SAMPLE_TEXTURE3D_LOD(textureName, samplerName, coord3, lod)`

<a id="mc-sample-texture2d-shadow-l131"></a>
### Macro: `SAMPLE_TEXTURE2D_SHADOW`

- line: 131
- snippet: `#define SAMPLE_TEXTURE2D_SHADOW(textureName, samplerName, coord3)                    textureName.SampleCmpLevelZero(samplerName, (coord3).xy, (coord3).z)`

<a id="mc-sample-texture2d-array-shadow-l132"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY_SHADOW`

- line: 132
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY_SHADOW(textureName, samplerName, coord3, index)       textureName.SampleCmpLevelZero(samplerName, float3((coord3).xy, index), (coord3).z)`

<a id="mc-sample-texturecube-shadow-l133"></a>
### Macro: `SAMPLE_TEXTURECUBE_SHADOW`

- line: 133
- snippet: `#define SAMPLE_TEXTURECUBE_SHADOW(textureName, samplerName, coord4)                  textureName.SampleCmpLevelZero(samplerName, (coord4).xyz, (coord4).w)`

<a id="mc-sample-texturecube-array-shadow-l134"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY_SHADOW`

- line: 134
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY_SHADOW(textureName, samplerName, coord4, index)     textureName.SampleCmpLevelZero(samplerName, float4((coord4).xyz, index), (coord4).w)`

<a id="mc-sample-depth-texture-l136"></a>
### Macro: `SAMPLE_DEPTH_TEXTURE`

- line: 136
- snippet: `#define SAMPLE_DEPTH_TEXTURE(textureName, samplerName, coord2)          SAMPLE_TEXTURE2D(textureName, samplerName, coord2).r`

<a id="mc-sample-depth-texture-lod-l137"></a>
### Macro: `SAMPLE_DEPTH_TEXTURE_LOD`

- line: 137
- snippet: `#define SAMPLE_DEPTH_TEXTURE_LOD(textureName, samplerName, coord2, lod) SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod).r`

<a id="mc-load-texture2d-l139"></a>
### Macro: `LOAD_TEXTURE2D`

- line: 139
- snippet: `#define LOAD_TEXTURE2D(textureName, unCoord2)                                   textureName.Load(int3(unCoord2, 0))`

<a id="mc-load-texture2d-lod-l140"></a>
### Macro: `LOAD_TEXTURE2D_LOD`

- line: 140
- snippet: `#define LOAD_TEXTURE2D_LOD(textureName, unCoord2, lod)                          textureName.Load(int3(unCoord2, lod))`

<a id="mc-load-texture2d-msaa-l141"></a>
### Macro: `LOAD_TEXTURE2D_MSAA`

- line: 141
- snippet: `#define LOAD_TEXTURE2D_MSAA(textureName, unCoord2, sampleIndex)                 textureName.Load(unCoord2, sampleIndex)`

<a id="mc-load-texture2d-array-l142"></a>
### Macro: `LOAD_TEXTURE2D_ARRAY`

- line: 142
- snippet: `#define LOAD_TEXTURE2D_ARRAY(textureName, unCoord2, index)                      textureName.Load(int4(unCoord2, index, 0))`

<a id="mc-load-texture2d-array-msaa-l143"></a>
### Macro: `LOAD_TEXTURE2D_ARRAY_MSAA`

- line: 143
- snippet: `#define LOAD_TEXTURE2D_ARRAY_MSAA(textureName, unCoord2, index, sampleIndex)    textureName.Load(int3(unCoord2, index), sampleIndex)`

<a id="mc-load-texture2d-array-lod-l144"></a>
### Macro: `LOAD_TEXTURE2D_ARRAY_LOD`

- line: 144
- snippet: `#define LOAD_TEXTURE2D_ARRAY_LOD(textureName, unCoord2, index, lod)             textureName.Load(int4(unCoord2, index, lod))`

<a id="mc-load-texture3d-l145"></a>
### Macro: `LOAD_TEXTURE3D`

- line: 145
- snippet: `#define LOAD_TEXTURE3D(textureName, unCoord3)                                   textureName.Load(int4(unCoord3, 0))`

<a id="mc-load-texture3d-lod-l146"></a>
### Macro: `LOAD_TEXTURE3D_LOD`

- line: 146
- snippet: `#define LOAD_TEXTURE3D_LOD(textureName, unCoord3, lod)                          textureName.Load(int4(unCoord3, lod))`

<a id="mc-platform-support-gather-l148"></a>
### Macro: `PLATFORM_SUPPORT_GATHER`

- line: 148
- snippet: `#define PLATFORM_SUPPORT_GATHER`

<a id="mc-gather-texture2d-l149"></a>
### Macro: `GATHER_TEXTURE2D`

- line: 149
- snippet: `#define GATHER_TEXTURE2D(textureName, samplerName, coord2)                textureName.Gather(samplerName, coord2)`

<a id="mc-gather-texture2d-array-l150"></a>
### Macro: `GATHER_TEXTURE2D_ARRAY`

- line: 150
- snippet: `#define GATHER_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index)   textureName.Gather(samplerName, float3(coord2, index))`

<a id="mc-gather-texturecube-l151"></a>
### Macro: `GATHER_TEXTURECUBE`

- line: 151
- snippet: `#define GATHER_TEXTURECUBE(textureName, samplerName, coord3)              textureName.Gather(samplerName, coord3)`

<a id="mc-gather-texturecube-array-l152"></a>
### Macro: `GATHER_TEXTURECUBE_ARRAY`

- line: 152
- snippet: `#define GATHER_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index) textureName.Gather(samplerName, float4(coord3, index))`

<a id="mc-gather-red-texture2d-l153"></a>
### Macro: `GATHER_RED_TEXTURE2D`

- line: 153
- snippet: `#define GATHER_RED_TEXTURE2D(textureName, samplerName, coord2)            textureName.GatherRed(samplerName, coord2)`

<a id="mc-gather-green-texture2d-l154"></a>
### Macro: `GATHER_GREEN_TEXTURE2D`

- line: 154
- snippet: `#define GATHER_GREEN_TEXTURE2D(textureName, samplerName, coord2)          textureName.GatherGreen(samplerName, coord2)`

<a id="mc-gather-blue-texture2d-l155"></a>
### Macro: `GATHER_BLUE_TEXTURE2D`

- line: 155
- snippet: `#define GATHER_BLUE_TEXTURE2D(textureName, samplerName, coord2)           textureName.GatherBlue(samplerName, coord2)`

<a id="mc-gather-alpha-texture2d-l156"></a>
### Macro: `GATHER_ALPHA_TEXTURE2D`

- line: 156
- snippet: `#define GATHER_ALPHA_TEXTURE2D(textureName, samplerName, coord2)          textureName.GatherAlpha(samplerName, coord2)`

<a id="mc-platform-supports-native-renderpass-l158"></a>
### Macro: `PLATFORM_SUPPORTS_NATIVE_RENDERPASS`

- line: 158
- snippet: `#define PLATFORM_SUPPORTS_NATIVE_RENDERPASS`

<a id="mc-unity-display-orientation-pretransform-l167"></a>
### Macro: `UNITY_DISPLAY_ORIENTATION_PRETRANSFORM`

- line: 167
- snippet: `#   define UNITY_DISPLAY_ORIENTATION_PRETRANSFORM UnityDisplayOrientationPreTransform`

<a id="mc-unity-display-orientation-pretransform-0-l168"></a>
### Macro: `UNITY_DISPLAY_ORIENTATION_PRETRANSFORM_0`

- line: 168
- snippet: `#   define UNITY_DISPLAY_ORIENTATION_PRETRANSFORM_0   0`

<a id="mc-unity-display-orientation-pretransform-90-l169"></a>
### Macro: `UNITY_DISPLAY_ORIENTATION_PRETRANSFORM_90`

- line: 169
- snippet: `#   define UNITY_DISPLAY_ORIENTATION_PRETRANSFORM_90  1`

<a id="mc-unity-display-orientation-pretransform-180-l170"></a>
### Macro: `UNITY_DISPLAY_ORIENTATION_PRETRANSFORM_180`

- line: 170
- snippet: `#   define UNITY_DISPLAY_ORIENTATION_PRETRANSFORM_180 2`

<a id="mc-unity-display-orientation-pretransform-270-l171"></a>
### Macro: `UNITY_DISPLAY_ORIENTATION_PRETRANSFORM_270`

- line: 171
- snippet: `#   define UNITY_DISPLAY_ORIENTATION_PRETRANSFORM_270 3`

<a id="fn-applypretransformrotation-l172"></a>
### Function: `ApplyPretransformRotation`

- line: 172
- snippet: `float4 ApplyPretransformRotation(float4 v)`

## Code

```hlsl
// This file assume SHADER_API_VULKAN is defined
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

// Vulkan SwapChain pre-transform
#ifdef UNITY_PRETRANSFORM_TO_DISPLAY_ORIENTATION
#   ifdef UNITY_COMPILER_DXC
        [[vk::constant_id(1)]] const int UnityDisplayOrientationPreTransform = 0;
#   else
        cbuffer UnityDisplayOrientationPreTransformData { int UnityDisplayOrientationPreTransform; };
#   endif
#   define UNITY_DISPLAY_ORIENTATION_PRETRANSFORM UnityDisplayOrientationPreTransform
#   define UNITY_DISPLAY_ORIENTATION_PRETRANSFORM_0   0
#   define UNITY_DISPLAY_ORIENTATION_PRETRANSFORM_90  1
#   define UNITY_DISPLAY_ORIENTATION_PRETRANSFORM_180 2
#   define UNITY_DISPLAY_ORIENTATION_PRETRANSFORM_270 3
float4 ApplyPretransformRotation(float4 v)
{
    switch (UNITY_DISPLAY_ORIENTATION_PRETRANSFORM)
    {
    default:
    case UNITY_DISPLAY_ORIENTATION_PRETRANSFORM_0: break;
    case UNITY_DISPLAY_ORIENTATION_PRETRANSFORM_90: v.xy = float2(v.y, -v.x); break;
    case UNITY_DISPLAY_ORIENTATION_PRETRANSFORM_180: v.xy = -v.xy; break;
    case UNITY_DISPLAY_ORIENTATION_PRETRANSFORM_270: v.xy = float2(-v.y, v.x); break;
    }
    return v;
}
#endif
```
