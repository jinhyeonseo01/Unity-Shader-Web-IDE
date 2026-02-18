---
title: "(Generated Code) <CORE>/ShaderLibrary/TextureXR.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/TextureXR.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 225
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_TEXTUREXR_INCLUDED` | 2 | [go](#mc-unity-texturexr-included-l2) |
| Macro | `UNITY_TEXTURE2D_X_ARRAY_SUPPORTED` | 11 | [go](#mc-unity-texture2d-x-array-supported-l11) |
| Macro | `USE_TEXTURE2D_X_AS_ARRAY` | 25 | [go](#mc-use-texture2d-x-as-array-l25) |
| Macro | `UNITY_STEREO_INSTANCING_ENABLED` | 30 | [go](#mc-unity-stereo-instancing-enabled-l30) |
| Macro | `UNITY_STEREO_INSTANCING_ENABLED` | 35 | [go](#mc-unity-stereo-instancing-enabled-l35) |
| Macro | `USING_STEREO_MATRICES` | 40 | [go](#mc-using-stereo-matrices-l40) |
| Macro | `SLICE_ARRAY_INDEX` | 50 | [go](#mc-slice-array-index-l50) |
| Macro | `SLICE_ARRAY_INDEX` | 52 | [go](#mc-slice-array-index-l52) |
| Macro | `COORD_TEXTURE2D_X` | 55 | [go](#mc-coord-texture2d-x-l55) |
| Macro | `INDEX_TEXTURE2D_ARRAY_X` | 56 | [go](#mc-index-texture2d-array-x-l56) |
| Macro | `TEXTURE2D_X` | 58 | [go](#mc-texture2d-x-l58) |
| Macro | `TEXTURE2D_X_PARAM` | 59 | [go](#mc-texture2d-x-param-l59) |
| Macro | `TEXTURE2D_X_ARGS` | 60 | [go](#mc-texture2d-x-args-l60) |
| Macro | `TEXTURE2D_X_HALF` | 61 | [go](#mc-texture2d-x-half-l61) |
| Macro | `TEXTURE2D_X_FLOAT` | 62 | [go](#mc-texture2d-x-float-l62) |
| Macro | `TEXTURE2D_X_MSAA` | 64 | [go](#mc-texture2d-x-msaa-l64) |
| Macro | `RW_TEXTURE2D_X` | 66 | [go](#mc-rw-texture2d-x-l66) |
| Macro | `TYPED_TEXTURE2D_X` | 67 | [go](#mc-typed-texture2d-x-l67) |
| Macro | `LOAD_TEXTURE2D_X` | 68 | [go](#mc-load-texture2d-x-l68) |
| Macro | `LOAD_TEXTURE2D_X_MSAA` | 69 | [go](#mc-load-texture2d-x-msaa-l69) |
| Macro | `LOAD_TEXTURE2D_X_LOD` | 70 | [go](#mc-load-texture2d-x-lod-l70) |
| Macro | `SAMPLE_TEXTURE2D_X` | 71 | [go](#mc-sample-texture2d-x-l71) |
| Macro | `SAMPLE_TEXTURE2D_X_LOD` | 72 | [go](#mc-sample-texture2d-x-lod-l72) |
| Macro | `GATHER_TEXTURE2D_X` | 73 | [go](#mc-gather-texture2d-x-l73) |
| Macro | `GATHER_RED_TEXTURE2D_X` | 74 | [go](#mc-gather-red-texture2d-x-l74) |
| Macro | `GATHER_GREEN_TEXTURE2D_X` | 75 | [go](#mc-gather-green-texture2d-x-l75) |
| Macro | `GATHER_BLUE_TEXTURE2D_X` | 76 | [go](#mc-gather-blue-texture2d-x-l76) |
| Macro | `GATHER_ALPHA_TEXTURE2D_X` | 77 | [go](#mc-gather-alpha-texture2d-x-l77) |
| Macro | `SLICE_ARRAY_INDEX` | 79 | [go](#mc-slice-array-index-l79) |
| Macro | `COORD_TEXTURE2D_X` | 81 | [go](#mc-coord-texture2d-x-l81) |
| Macro | `INDEX_TEXTURE2D_ARRAY_X` | 82 | [go](#mc-index-texture2d-array-x-l82) |
| Macro | `TEXTURE2D_X` | 84 | [go](#mc-texture2d-x-l84) |
| Macro | `TEXTURE2D_X_PARAM` | 85 | [go](#mc-texture2d-x-param-l85) |
| Macro | `TEXTURE2D_X_ARGS` | 86 | [go](#mc-texture2d-x-args-l86) |
| Macro | `TEXTURE2D_X_HALF` | 87 | [go](#mc-texture2d-x-half-l87) |
| Macro | `TEXTURE2D_X_FLOAT` | 88 | [go](#mc-texture2d-x-float-l88) |
| Macro | `TEXTURE2D_X_MSAA` | 90 | [go](#mc-texture2d-x-msaa-l90) |
| Macro | `RW_TEXTURE2D_X` | 92 | [go](#mc-rw-texture2d-x-l92) |
| Macro | `TYPED_TEXTURE2D_X` | 93 | [go](#mc-typed-texture2d-x-l93) |
| Macro | `LOAD_TEXTURE2D_X` | 94 | [go](#mc-load-texture2d-x-l94) |
| Macro | `LOAD_TEXTURE2D_X_MSAA` | 95 | [go](#mc-load-texture2d-x-msaa-l95) |
| Macro | `LOAD_TEXTURE2D_X_LOD` | 96 | [go](#mc-load-texture2d-x-lod-l96) |
| Macro | `SAMPLE_TEXTURE2D_X` | 97 | [go](#mc-sample-texture2d-x-l97) |
| Macro | `SAMPLE_TEXTURE2D_X_LOD` | 98 | [go](#mc-sample-texture2d-x-lod-l98) |
| Macro | `GATHER_TEXTURE2D_X` | 99 | [go](#mc-gather-texture2d-x-l99) |
| Macro | `GATHER_RED_TEXTURE2D_X` | 100 | [go](#mc-gather-red-texture2d-x-l100) |
| Macro | `GATHER_GREEN_TEXTURE2D_X` | 101 | [go](#mc-gather-green-texture2d-x-l101) |
| Macro | `GATHER_BLUE_TEXTURE2D_X` | 102 | [go](#mc-gather-blue-texture2d-x-l102) |
| Macro | `GATHER_ALPHA_TEXTURE2D_X` | 103 | [go](#mc-gather-alpha-texture2d-x-l103) |
| Macro | `unity_StereoEyeIndex` | 110 | [go](#mc-unity-stereoeyeindex-l110) |
| Macro | `UNITY_XR_ASSIGN_VIEW_INDEX` | 116 | [go](#mc-unity-xr-assign-view-index-l116) |
| Macro | `UNITY_XR_ASSIGN_VIEW_INDEX` | 118 | [go](#mc-unity-xr-assign-view-index-l118) |
| Macro | `UNITY_STEREO_ASSIGN_COMPUTE_EYE_INDEX` | 122 | [go](#mc-unity-stereo-assign-compute-eye-index-l122) |
| Macro | `RENDERPASS_DECLARE_FALLBACK_X` | 130 | [go](#mc-renderpass-declare-fallback-x-l130) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF` | 137 | [go](#mc-framebuffer-input-x-half-l137) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT` | 140 | [go](#mc-framebuffer-input-x-float-l140) |
| Macro | `FRAMEBUFFER_INPUT_X_INT` | 143 | [go](#mc-framebuffer-input-x-int-l143) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT` | 146 | [go](#mc-framebuffer-input-x-uint-l146) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X` | 149 | [go](#mc-load-framebuffer-input-x-l149) |
| Macro | `RENDERPASS_DECLARE_FALLBACK_MS_X` | 152 | [go](#mc-renderpass-declare-fallback-ms-x-l152) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT_MS` | 159 | [go](#mc-framebuffer-input-x-float-ms-l159) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF_MS` | 163 | [go](#mc-framebuffer-input-x-half-ms-l163) |
| Macro | `FRAMEBUFFER_INPUT_X_INT_MS` | 167 | [go](#mc-framebuffer-input-x-int-ms-l167) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT_MS` | 171 | [go](#mc-framebuffer-input-x-uint-ms-l171) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X_MS` | 175 | [go](#mc-load-framebuffer-input-x-ms-l175) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF` | 179 | [go](#mc-framebuffer-input-x-half-l179) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT` | 180 | [go](#mc-framebuffer-input-x-float-l180) |
| Macro | `FRAMEBUFFER_INPUT_X_INT` | 181 | [go](#mc-framebuffer-input-x-int-l181) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT` | 182 | [go](#mc-framebuffer-input-x-uint-l182) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X` | 183 | [go](#mc-load-framebuffer-input-x-l183) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF_MS` | 185 | [go](#mc-framebuffer-input-x-half-ms-l185) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT_MS` | 186 | [go](#mc-framebuffer-input-x-float-ms-l186) |
| Macro | `FRAMEBUFFER_INPUT_X_INT_MS` | 187 | [go](#mc-framebuffer-input-x-int-ms-l187) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT_MS` | 188 | [go](#mc-framebuffer-input-x-uint-ms-l188) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X_MS` | 189 | [go](#mc-load-framebuffer-input-x-ms-l189) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF` | 196 | [go](#mc-framebuffer-input-x-half-l196) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT` | 197 | [go](#mc-framebuffer-input-x-float-l197) |
| Macro | `FRAMEBUFFER_INPUT_X_INT` | 198 | [go](#mc-framebuffer-input-x-int-l198) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT` | 199 | [go](#mc-framebuffer-input-x-uint-l199) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X` | 200 | [go](#mc-load-framebuffer-input-x-l200) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT_MS` | 202 | [go](#mc-framebuffer-input-x-float-ms-l202) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF_MS` | 203 | [go](#mc-framebuffer-input-x-half-ms-l203) |
| Macro | `FRAMEBUFFER_INPUT_X_INT_MS` | 204 | [go](#mc-framebuffer-input-x-int-ms-l204) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT_MS` | 205 | [go](#mc-framebuffer-input-x-uint-ms-l205) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X_MS` | 206 | [go](#mc-load-framebuffer-input-x-ms-l206) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF` | 211 | [go](#mc-framebuffer-input-x-half-l211) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT` | 212 | [go](#mc-framebuffer-input-x-float-l212) |
| Macro | `FRAMEBUFFER_INPUT_X_INT` | 213 | [go](#mc-framebuffer-input-x-int-l213) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT` | 214 | [go](#mc-framebuffer-input-x-uint-l214) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X` | 215 | [go](#mc-load-framebuffer-input-x-l215) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF_MS` | 217 | [go](#mc-framebuffer-input-x-half-ms-l217) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT_MS` | 218 | [go](#mc-framebuffer-input-x-float-ms-l218) |
| Macro | `FRAMEBUFFER_INPUT_X_INT_MS` | 219 | [go](#mc-framebuffer-input-x-int-ms-l219) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT_MS` | 220 | [go](#mc-framebuffer-input-x-uint-ms-l220) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X_MS` | 221 | [go](#mc-load-framebuffer-input-x-ms-l221) |

## Definitions

<a id="mc-unity-texturexr-included-l2"></a>
### Macro: `UNITY_TEXTUREXR_INCLUDED`

- line: 2
- snippet: `#define UNITY_TEXTUREXR_INCLUDED`

<a id="mc-unity-texture2d-x-array-supported-l11"></a>
### Macro: `UNITY_TEXTURE2D_X_ARRAY_SUPPORTED`

- line: 11
- snippet: `#define UNITY_TEXTURE2D_X_ARRAY_SUPPORTED`

<a id="mc-use-texture2d-x-as-array-l25"></a>
### Macro: `USE_TEXTURE2D_X_AS_ARRAY`

- line: 25
- snippet: `#define USE_TEXTURE2D_X_AS_ARRAY`

<a id="mc-unity-stereo-instancing-enabled-l30"></a>
### Macro: `UNITY_STEREO_INSTANCING_ENABLED`

- line: 30
- snippet: `#define UNITY_STEREO_INSTANCING_ENABLED`

<a id="mc-unity-stereo-instancing-enabled-l35"></a>
### Macro: `UNITY_STEREO_INSTANCING_ENABLED`

- line: 35
- snippet: `#define UNITY_STEREO_INSTANCING_ENABLED`

<a id="mc-using-stereo-matrices-l40"></a>
### Macro: `USING_STEREO_MATRICES`

- line: 40
- snippet: `#define USING_STEREO_MATRICES`

<a id="mc-slice-array-index-l50"></a>
### Macro: `SLICE_ARRAY_INDEX`

- line: 50
- snippet: `#define SLICE_ARRAY_INDEX   unity_StereoEyeIndex`

<a id="mc-slice-array-index-l52"></a>
### Macro: `SLICE_ARRAY_INDEX`

- line: 52
- snippet: `#define SLICE_ARRAY_INDEX  0`

<a id="mc-coord-texture2d-x-l55"></a>
### Macro: `COORD_TEXTURE2D_X`

- line: 55
- snippet: `#define COORD_TEXTURE2D_X(pixelCoord)                                    uint3(pixelCoord, SLICE_ARRAY_INDEX)`

<a id="mc-index-texture2d-array-x-l56"></a>
### Macro: `INDEX_TEXTURE2D_ARRAY_X`

- line: 56
- snippet: `#define INDEX_TEXTURE2D_ARRAY_X(slot)                                    ((slot) * _XRViewCount + SLICE_ARRAY_INDEX)`

<a id="mc-texture2d-x-l58"></a>
### Macro: `TEXTURE2D_X`

- line: 58
- snippet: `#define TEXTURE2D_X                                                      TEXTURE2D_ARRAY`

<a id="mc-texture2d-x-param-l59"></a>
### Macro: `TEXTURE2D_X_PARAM`

- line: 59
- snippet: `#define TEXTURE2D_X_PARAM                                                TEXTURE2D_ARRAY_PARAM`

<a id="mc-texture2d-x-args-l60"></a>
### Macro: `TEXTURE2D_X_ARGS`

- line: 60
- snippet: `#define TEXTURE2D_X_ARGS                                                 TEXTURE2D_ARRAY_ARGS`

<a id="mc-texture2d-x-half-l61"></a>
### Macro: `TEXTURE2D_X_HALF`

- line: 61
- snippet: `#define TEXTURE2D_X_HALF                                                 TEXTURE2D_ARRAY_HALF`

<a id="mc-texture2d-x-float-l62"></a>
### Macro: `TEXTURE2D_X_FLOAT`

- line: 62
- snippet: `#define TEXTURE2D_X_FLOAT                                                TEXTURE2D_ARRAY_FLOAT`

<a id="mc-texture2d-x-msaa-l64"></a>
### Macro: `TEXTURE2D_X_MSAA`

- line: 64
- snippet: `#define TEXTURE2D_X_MSAA(type, textureName)                              Texture2DMSArray<type, 1> textureName`

<a id="mc-rw-texture2d-x-l66"></a>
### Macro: `RW_TEXTURE2D_X`

- line: 66
- snippet: `#define RW_TEXTURE2D_X(type, textureName)                                RW_TEXTURE2D_ARRAY(type, textureName)`

<a id="mc-typed-texture2d-x-l67"></a>
### Macro: `TYPED_TEXTURE2D_X`

- line: 67
- snippet: `#define TYPED_TEXTURE2D_X(type, textureName)                             TYPED_TEXTURE2D_ARRAY(type, textureName)`

<a id="mc-load-texture2d-x-l68"></a>
### Macro: `LOAD_TEXTURE2D_X`

- line: 68
- snippet: `#define LOAD_TEXTURE2D_X(textureName, unCoord2)                          LOAD_TEXTURE2D_ARRAY(textureName, unCoord2, SLICE_ARRAY_INDEX)`

<a id="mc-load-texture2d-x-msaa-l69"></a>
### Macro: `LOAD_TEXTURE2D_X_MSAA`

- line: 69
- snippet: `#define LOAD_TEXTURE2D_X_MSAA(textureName, unCoord2, sampleIndex)        LOAD_TEXTURE2D_ARRAY_MSAA(textureName, unCoord2, SLICE_ARRAY_INDEX, sampleIndex)`

<a id="mc-load-texture2d-x-lod-l70"></a>
### Macro: `LOAD_TEXTURE2D_X_LOD`

- line: 70
- snippet: `#define LOAD_TEXTURE2D_X_LOD(textureName, unCoord2, lod)                 LOAD_TEXTURE2D_ARRAY_LOD(textureName, unCoord2, SLICE_ARRAY_INDEX, lod)`

<a id="mc-sample-texture2d-x-l71"></a>
### Macro: `SAMPLE_TEXTURE2D_X`

- line: 71
- snippet: `#define SAMPLE_TEXTURE2D_X(textureName, samplerName, coord2)             SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, SLICE_ARRAY_INDEX)`

<a id="mc-sample-texture2d-x-lod-l72"></a>
### Macro: `SAMPLE_TEXTURE2D_X_LOD`

- line: 72
- snippet: `#define SAMPLE_TEXTURE2D_X_LOD(textureName, samplerName, coord2, lod)    SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, SLICE_ARRAY_INDEX, lod)`

<a id="mc-gather-texture2d-x-l73"></a>
### Macro: `GATHER_TEXTURE2D_X`

- line: 73
- snippet: `#define GATHER_TEXTURE2D_X(textureName, samplerName, coord2)             GATHER_TEXTURE2D_ARRAY(textureName, samplerName, coord2, SLICE_ARRAY_INDEX)`

<a id="mc-gather-red-texture2d-x-l74"></a>
### Macro: `GATHER_RED_TEXTURE2D_X`

- line: 74
- snippet: `#define GATHER_RED_TEXTURE2D_X(textureName, samplerName, coord2)         GATHER_RED_TEXTURE2D(textureName, samplerName, float3(coord2, SLICE_ARRAY_INDEX))`

<a id="mc-gather-green-texture2d-x-l75"></a>
### Macro: `GATHER_GREEN_TEXTURE2D_X`

- line: 75
- snippet: `#define GATHER_GREEN_TEXTURE2D_X(textureName, samplerName, coord2)       GATHER_GREEN_TEXTURE2D(textureName, samplerName, float3(coord2, SLICE_ARRAY_INDEX))`

<a id="mc-gather-blue-texture2d-x-l76"></a>
### Macro: `GATHER_BLUE_TEXTURE2D_X`

- line: 76
- snippet: `#define GATHER_BLUE_TEXTURE2D_X(textureName, samplerName, coord2)        GATHER_BLUE_TEXTURE2D(textureName, samplerName, float3(coord2, SLICE_ARRAY_INDEX))`

<a id="mc-gather-alpha-texture2d-x-l77"></a>
### Macro: `GATHER_ALPHA_TEXTURE2D_X`

- line: 77
- snippet: `#define GATHER_ALPHA_TEXTURE2D_X(textureName, samplerName, coord2)       GATHER_ALPHA_TEXTURE2D(textureName, samplerName, float3(coord2, SLICE_ARRAY_INDEX))`

<a id="mc-slice-array-index-l79"></a>
### Macro: `SLICE_ARRAY_INDEX`

- line: 79
- snippet: `#define SLICE_ARRAY_INDEX                                                0`

<a id="mc-coord-texture2d-x-l81"></a>
### Macro: `COORD_TEXTURE2D_X`

- line: 81
- snippet: `#define COORD_TEXTURE2D_X(pixelCoord)                                    pixelCoord`

<a id="mc-index-texture2d-array-x-l82"></a>
### Macro: `INDEX_TEXTURE2D_ARRAY_X`

- line: 82
- snippet: `#define INDEX_TEXTURE2D_ARRAY_X(slot)                                    (slot)`

<a id="mc-texture2d-x-l84"></a>
### Macro: `TEXTURE2D_X`

- line: 84
- snippet: `#define TEXTURE2D_X                                                      TEXTURE2D`

<a id="mc-texture2d-x-param-l85"></a>
### Macro: `TEXTURE2D_X_PARAM`

- line: 85
- snippet: `#define TEXTURE2D_X_PARAM                                                TEXTURE2D_PARAM`

<a id="mc-texture2d-x-args-l86"></a>
### Macro: `TEXTURE2D_X_ARGS`

- line: 86
- snippet: `#define TEXTURE2D_X_ARGS                                                 TEXTURE2D_ARGS`

<a id="mc-texture2d-x-half-l87"></a>
### Macro: `TEXTURE2D_X_HALF`

- line: 87
- snippet: `#define TEXTURE2D_X_HALF                                                 TEXTURE2D_HALF`

<a id="mc-texture2d-x-float-l88"></a>
### Macro: `TEXTURE2D_X_FLOAT`

- line: 88
- snippet: `#define TEXTURE2D_X_FLOAT                                                TEXTURE2D_FLOAT`

<a id="mc-texture2d-x-msaa-l90"></a>
### Macro: `TEXTURE2D_X_MSAA`

- line: 90
- snippet: `#define TEXTURE2D_X_MSAA(type, textureName)                              Texture2DMS<type, 1> textureName`

<a id="mc-rw-texture2d-x-l92"></a>
### Macro: `RW_TEXTURE2D_X`

- line: 92
- snippet: `#define RW_TEXTURE2D_X                                                   RW_TEXTURE2D`

<a id="mc-typed-texture2d-x-l93"></a>
### Macro: `TYPED_TEXTURE2D_X`

- line: 93
- snippet: `#define TYPED_TEXTURE2D_X                                                TYPED_TEXTURE2D`

<a id="mc-load-texture2d-x-l94"></a>
### Macro: `LOAD_TEXTURE2D_X`

- line: 94
- snippet: `#define LOAD_TEXTURE2D_X                                                 LOAD_TEXTURE2D`

<a id="mc-load-texture2d-x-msaa-l95"></a>
### Macro: `LOAD_TEXTURE2D_X_MSAA`

- line: 95
- snippet: `#define LOAD_TEXTURE2D_X_MSAA                                            LOAD_TEXTURE2D_MSAA`

<a id="mc-load-texture2d-x-lod-l96"></a>
### Macro: `LOAD_TEXTURE2D_X_LOD`

- line: 96
- snippet: `#define LOAD_TEXTURE2D_X_LOD                                             LOAD_TEXTURE2D_LOD`

<a id="mc-sample-texture2d-x-l97"></a>
### Macro: `SAMPLE_TEXTURE2D_X`

- line: 97
- snippet: `#define SAMPLE_TEXTURE2D_X                                               SAMPLE_TEXTURE2D`

<a id="mc-sample-texture2d-x-lod-l98"></a>
### Macro: `SAMPLE_TEXTURE2D_X_LOD`

- line: 98
- snippet: `#define SAMPLE_TEXTURE2D_X_LOD                                           SAMPLE_TEXTURE2D_LOD`

<a id="mc-gather-texture2d-x-l99"></a>
### Macro: `GATHER_TEXTURE2D_X`

- line: 99
- snippet: `#define GATHER_TEXTURE2D_X                                               GATHER_TEXTURE2D`

<a id="mc-gather-red-texture2d-x-l100"></a>
### Macro: `GATHER_RED_TEXTURE2D_X`

- line: 100
- snippet: `#define GATHER_RED_TEXTURE2D_X                                           GATHER_RED_TEXTURE2D`

<a id="mc-gather-green-texture2d-x-l101"></a>
### Macro: `GATHER_GREEN_TEXTURE2D_X`

- line: 101
- snippet: `#define GATHER_GREEN_TEXTURE2D_X                                         GATHER_GREEN_TEXTURE2D`

<a id="mc-gather-blue-texture2d-x-l102"></a>
### Macro: `GATHER_BLUE_TEXTURE2D_X`

- line: 102
- snippet: `#define GATHER_BLUE_TEXTURE2D_X                                          GATHER_BLUE_TEXTURE2D`

<a id="mc-gather-alpha-texture2d-x-l103"></a>
### Macro: `GATHER_ALPHA_TEXTURE2D_X`

- line: 103
- snippet: `#define GATHER_ALPHA_TEXTURE2D_X                                         GATHER_ALPHA_TEXTURE2D`

<a id="mc-unity-stereoeyeindex-l110"></a>
### Macro: `unity_StereoEyeIndex`

- line: 110
- snippet: `#define unity_StereoEyeIndex 0`

<a id="mc-unity-xr-assign-view-index-l116"></a>
### Macro: `UNITY_XR_ASSIGN_VIEW_INDEX`

- line: 116
- snippet: `#define UNITY_XR_ASSIGN_VIEW_INDEX(viewIndex) unity_StereoEyeIndex = viewIndex;`

<a id="mc-unity-xr-assign-view-index-l118"></a>
### Macro: `UNITY_XR_ASSIGN_VIEW_INDEX`

- line: 118
- snippet: `#define UNITY_XR_ASSIGN_VIEW_INDEX(viewIndex)`

<a id="mc-unity-stereo-assign-compute-eye-index-l122"></a>
### Macro: `UNITY_STEREO_ASSIGN_COMPUTE_EYE_INDEX`

- line: 122
- snippet: `#define UNITY_STEREO_ASSIGN_COMPUTE_EYE_INDEX   UNITY_XR_ASSIGN_VIEW_INDEX`

<a id="mc-renderpass-declare-fallback-x-l130"></a>
### Macro: `RENDERPASS_DECLARE_FALLBACK_X`

- line: 130
- snippet: `#define RENDERPASS_DECLARE_FALLBACK_X(T, idx)                                                   \`

<a id="mc-framebuffer-input-x-half-l137"></a>
### Macro: `FRAMEBUFFER_INPUT_X_HALF`

- line: 137
- snippet: `#define FRAMEBUFFER_INPUT_X_HALF(idx)                               cbuffer hlslcc_SubpassInput_f_##idx { half4 hlslcc_fbinput_##idx; bool hlslcc_fbfetch_##idx; };    \`

<a id="mc-framebuffer-input-x-float-l140"></a>
### Macro: `FRAMEBUFFER_INPUT_X_FLOAT`

- line: 140
- snippet: `#define FRAMEBUFFER_INPUT_X_FLOAT(idx)                              cbuffer hlslcc_SubpassInput_f_##idx { float4 hlslcc_fbinput_##idx; bool hlslcc_fbfetch_##idx; };   \`

<a id="mc-framebuffer-input-x-int-l143"></a>
### Macro: `FRAMEBUFFER_INPUT_X_INT`

- line: 143
- snippet: `#define FRAMEBUFFER_INPUT_X_INT(idx)                                cbuffer hlslcc_SubpassInput_f_##idx { int4 hlslcc_fbinput_##idx; bool hlslcc_fbfetch_##idx; };    \`

<a id="mc-framebuffer-input-x-uint-l146"></a>
### Macro: `FRAMEBUFFER_INPUT_X_UINT`

- line: 146
- snippet: `#define FRAMEBUFFER_INPUT_X_UINT(idx)                               cbuffer hlslcc_SubpassInput_f_##idx { uint4 hlslcc_fbinput_##idx; bool hlslcc_fbfetch_##idx; };   \`

<a id="mc-load-framebuffer-input-x-l149"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT_X`

- line: 149
- snippet: `#define LOAD_FRAMEBUFFER_INPUT_X(idx, v2fname)                      ReadFBInput_##idx(hlslcc_fbfetch_##idx, uint2(v2fname.xy))`

<a id="mc-renderpass-declare-fallback-ms-x-l152"></a>
### Macro: `RENDERPASS_DECLARE_FALLBACK_MS_X`

- line: 152
- snippet: `#define RENDERPASS_DECLARE_FALLBACK_MS_X(T, idx)                                                          \`

<a id="mc-framebuffer-input-x-float-ms-l159"></a>
### Macro: `FRAMEBUFFER_INPUT_X_FLOAT_MS`

- line: 159
- snippet: `#define FRAMEBUFFER_INPUT_X_FLOAT_MS(idx)                                                                 \`

<a id="mc-framebuffer-input-x-half-ms-l163"></a>
### Macro: `FRAMEBUFFER_INPUT_X_HALF_MS`

- line: 163
- snippet: `#define FRAMEBUFFER_INPUT_X_HALF_MS(idx)                                                                  \`

<a id="mc-framebuffer-input-x-int-ms-l167"></a>
### Macro: `FRAMEBUFFER_INPUT_X_INT_MS`

- line: 167
- snippet: `#define FRAMEBUFFER_INPUT_X_INT_MS(idx)                                                                   \`

<a id="mc-framebuffer-input-x-uint-ms-l171"></a>
### Macro: `FRAMEBUFFER_INPUT_X_UINT_MS`

- line: 171
- snippet: `#define FRAMEBUFFER_INPUT_X_UINT_MS(idx)                                                                  \`

<a id="mc-load-framebuffer-input-x-ms-l175"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT_X_MS`

- line: 175
- snippet: `#define LOAD_FRAMEBUFFER_INPUT_X_MS(idx, sampleIdx, v2fname) ReadFBInput_##idx(hlslcc_fbfetch_##idx, uint2(v2fname.xy), sampleIdx)`

<a id="mc-framebuffer-input-x-half-l179"></a>
### Macro: `FRAMEBUFFER_INPUT_X_HALF`

- line: 179
- snippet: `#define FRAMEBUFFER_INPUT_X_HALF(idx)                               FRAMEBUFFER_INPUT_HALF(idx)`

<a id="mc-framebuffer-input-x-float-l180"></a>
### Macro: `FRAMEBUFFER_INPUT_X_FLOAT`

- line: 180
- snippet: `#define FRAMEBUFFER_INPUT_X_FLOAT(idx)                              FRAMEBUFFER_INPUT_FLOAT(idx)`

<a id="mc-framebuffer-input-x-int-l181"></a>
### Macro: `FRAMEBUFFER_INPUT_X_INT`

- line: 181
- snippet: `#define FRAMEBUFFER_INPUT_X_INT(idx)                                FRAMEBUFFER_INPUT_INT(idx)`

<a id="mc-framebuffer-input-x-uint-l182"></a>
### Macro: `FRAMEBUFFER_INPUT_X_UINT`

- line: 182
- snippet: `#define FRAMEBUFFER_INPUT_X_UINT(idx)                               FRAMEBUFFER_INPUT_UINT(idx)`

<a id="mc-load-framebuffer-input-x-l183"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT_X`

- line: 183
- snippet: `#define LOAD_FRAMEBUFFER_INPUT_X(idx, v2fname)                      LOAD_FRAMEBUFFER_INPUT(idx, v2fname)`

<a id="mc-framebuffer-input-x-half-ms-l185"></a>
### Macro: `FRAMEBUFFER_INPUT_X_HALF_MS`

- line: 185
- snippet: `#define FRAMEBUFFER_INPUT_X_HALF_MS(idx) FRAMEBUFFER_INPUT_HALF_MS(idx)`

<a id="mc-framebuffer-input-x-float-ms-l186"></a>
### Macro: `FRAMEBUFFER_INPUT_X_FLOAT_MS`

- line: 186
- snippet: `#define FRAMEBUFFER_INPUT_X_FLOAT_MS(idx) FRAMEBUFFER_INPUT_FLOAT_MS(idx)`

<a id="mc-framebuffer-input-x-int-ms-l187"></a>
### Macro: `FRAMEBUFFER_INPUT_X_INT_MS`

- line: 187
- snippet: `#define FRAMEBUFFER_INPUT_X_INT_MS(idx) FRAMEBUFFER_INPUT_INT_MS(idx)`

<a id="mc-framebuffer-input-x-uint-ms-l188"></a>
### Macro: `FRAMEBUFFER_INPUT_X_UINT_MS`

- line: 188
- snippet: `#define FRAMEBUFFER_INPUT_X_UINT_MS(idx) FRAMEBUFFER_INPUT_UINT_MS(idx)`

<a id="mc-load-framebuffer-input-x-ms-l189"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT_X_MS`

- line: 189
- snippet: `#define LOAD_FRAMEBUFFER_INPUT_X_MS(idx, sampleIdx, v2fvertexname) LOAD_FRAMEBUFFER_INPUT_MS(idx, sampleIdx, v2fvertexname)`

<a id="mc-framebuffer-input-x-half-l196"></a>
### Macro: `FRAMEBUFFER_INPUT_X_HALF`

- line: 196
- snippet: `#define FRAMEBUFFER_INPUT_X_HALF(idx)                               TEXTURE2D_X_HALF(_UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-framebuffer-input-x-float-l197"></a>
### Macro: `FRAMEBUFFER_INPUT_X_FLOAT`

- line: 197
- snippet: `#define FRAMEBUFFER_INPUT_X_FLOAT(idx)                              TEXTURE2D_X_FLOAT(_UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-framebuffer-input-x-int-l198"></a>
### Macro: `FRAMEBUFFER_INPUT_X_INT`

- line: 198
- snippet: `#define FRAMEBUFFER_INPUT_X_INT(idx)                                TYPED_TEXTURE2D_X(int4, _UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-framebuffer-input-x-uint-l199"></a>
### Macro: `FRAMEBUFFER_INPUT_X_UINT`

- line: 199
- snippet: `#define FRAMEBUFFER_INPUT_X_UINT(idx)                               TYPED_TEXTURE2D_X(uint4, _UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-load-framebuffer-input-x-l200"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT_X`

- line: 200
- snippet: `#define LOAD_FRAMEBUFFER_INPUT_X(idx, v2fvertexname)                LOAD_TEXTURE2D_X(_UnityFBInput##idx,v2fvertexname.xy)`

<a id="mc-framebuffer-input-x-float-ms-l202"></a>
### Macro: `FRAMEBUFFER_INPUT_X_FLOAT_MS`

- line: 202
- snippet: `#define FRAMEBUFFER_INPUT_X_FLOAT_MS(idx) TEXTURE2D_X_MSAA(float4, _UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-framebuffer-input-x-half-ms-l203"></a>
### Macro: `FRAMEBUFFER_INPUT_X_HALF_MS`

- line: 203
- snippet: `#define FRAMEBUFFER_INPUT_X_HALF_MS(idx) TEXTURE2D_X_MSAA(float4, _UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-framebuffer-input-x-int-ms-l204"></a>
### Macro: `FRAMEBUFFER_INPUT_X_INT_MS`

- line: 204
- snippet: `#define FRAMEBUFFER_INPUT_X_INT_MS(idx) TEXTURE2D_X_MSAA(int4, _UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-framebuffer-input-x-uint-ms-l205"></a>
### Macro: `FRAMEBUFFER_INPUT_X_UINT_MS`

- line: 205
- snippet: `#define FRAMEBUFFER_INPUT_X_UINT_MS(idx) TEXTURE2D_X_MSAA(uint4, _UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-load-framebuffer-input-x-ms-l206"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT_X_MS`

- line: 206
- snippet: `#define LOAD_FRAMEBUFFER_INPUT_X_MS(idx, sampleIdx, v2fvertexname) LOAD_TEXTURE2D_X_MSAA(_UnityFBInput##idx, v2fvertexname.xy, sampleIdx)`

<a id="mc-framebuffer-input-x-half-l211"></a>
### Macro: `FRAMEBUFFER_INPUT_X_HALF`

- line: 211
- snippet: `#define FRAMEBUFFER_INPUT_X_HALF(idx)                               FRAMEBUFFER_INPUT_HALF(idx)`

<a id="mc-framebuffer-input-x-float-l212"></a>
### Macro: `FRAMEBUFFER_INPUT_X_FLOAT`

- line: 212
- snippet: `#define FRAMEBUFFER_INPUT_X_FLOAT(idx)                              FRAMEBUFFER_INPUT_FLOAT(idx)`

<a id="mc-framebuffer-input-x-int-l213"></a>
### Macro: `FRAMEBUFFER_INPUT_X_INT`

- line: 213
- snippet: `#define FRAMEBUFFER_INPUT_X_INT(idx)                                FRAMEBUFFER_INPUT_INT(idx)`

<a id="mc-framebuffer-input-x-uint-l214"></a>
### Macro: `FRAMEBUFFER_INPUT_X_UINT`

- line: 214
- snippet: `#define FRAMEBUFFER_INPUT_X_UINT(idx)                               FRAMEBUFFER_INPUT_UINT(idx)`

<a id="mc-load-framebuffer-input-x-l215"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT_X`

- line: 215
- snippet: `#define LOAD_FRAMEBUFFER_INPUT_X(idx, v2fname)                      LOAD_FRAMEBUFFER_INPUT(idx, v2fname)`

<a id="mc-framebuffer-input-x-half-ms-l217"></a>
### Macro: `FRAMEBUFFER_INPUT_X_HALF_MS`

- line: 217
- snippet: `#define FRAMEBUFFER_INPUT_X_HALF_MS(idx) FRAMEBUFFER_INPUT_HALF_MS(idx)`

<a id="mc-framebuffer-input-x-float-ms-l218"></a>
### Macro: `FRAMEBUFFER_INPUT_X_FLOAT_MS`

- line: 218
- snippet: `#define FRAMEBUFFER_INPUT_X_FLOAT_MS(idx) FRAMEBUFFER_INPUT_FLOAT_MS(idx)`

<a id="mc-framebuffer-input-x-int-ms-l219"></a>
### Macro: `FRAMEBUFFER_INPUT_X_INT_MS`

- line: 219
- snippet: `#define FRAMEBUFFER_INPUT_X_INT_MS(idx) FRAMEBUFFER_INPUT_INT_MS(idx)`

<a id="mc-framebuffer-input-x-uint-ms-l220"></a>
### Macro: `FRAMEBUFFER_INPUT_X_UINT_MS`

- line: 220
- snippet: `#define FRAMEBUFFER_INPUT_X_UINT_MS(idx) FRAMEBUFFER_INPUT_UINT_MS(idx)`

<a id="mc-load-framebuffer-input-x-ms-l221"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT_X_MS`

- line: 221
- snippet: `#define LOAD_FRAMEBUFFER_INPUT_X_MS(idx, sampleIdx, v2fvertexname) LOAD_FRAMEBUFFER_INPUT_MS(idx, sampleIdx, v2fname)`

## Code

```hlsl
#ifndef UNITY_TEXTUREXR_INCLUDED
#define UNITY_TEXTUREXR_INCLUDED

// single-pass instancing is the default VR method for SRPs
// multi-pass is working but not recommended due to lower performance
// single-pass multi-view is not yet supported
// single-pass doule-wide is deprecated

// Must be in sync with C# with property useTexArray in TextureXR.cs
#if (defined(SHADER_API_D3D11) && !defined(SHADER_API_XBOXONE) && !defined(SHADER_API_GAMECORE)) || defined(SHADER_API_PSSL) || defined(SHADER_API_VULKAN) || defined(SHADER_API_METAL)
    #define UNITY_TEXTURE2D_X_ARRAY_SUPPORTED
#endif

// Validate supported platforms
#if defined(STEREO_INSTANCING_ON) && !defined(UNITY_TEXTURE2D_X_ARRAY_SUPPORTED)
    #error Single-pass instancing is not supported on this platform (see UNITY_TEXTURE2D_X_ARRAY_SUPPORTED).
#endif

#if defined(UNITY_SINGLE_PASS_STEREO)
    #error Single-pass (double-wide) is not compatible with TextureXR.hlsl.
#endif

// Control if TEXTURE2D_X macros will expand to texture arrays
#if defined(UNITY_TEXTURE2D_X_ARRAY_SUPPORTED) && !defined(DISABLE_TEXTURE2D_X_ARRAY)
    #define USE_TEXTURE2D_X_AS_ARRAY
#endif

// Early defines for single-pass instancing
#if defined(STEREO_INSTANCING_ON) && defined(UNITY_TEXTURE2D_X_ARRAY_SUPPORTED)
    #define UNITY_STEREO_INSTANCING_ENABLED
#endif

// Workaround for lack of multi compile in compute/ray shaders
#if defined(UNITY_TEXTURE2D_X_ARRAY_SUPPORTED) && (defined(SHADER_STAGE_COMPUTE) || defined(SHADER_STAGE_RAY_TRACING))
    #define UNITY_STEREO_INSTANCING_ENABLED
#endif

// Define to override default rendering matrices
#if defined(UNITY_STEREO_INSTANCING_ENABLED)
    #define USING_STEREO_MATRICES
#endif

// Helper macros to handle XR single-pass with Texture2DArray
// With single-pass instancing, unity_StereoEyeIndex is used to select the eye in the current context.
// Otherwise, the index is statically set to 0
#if defined(USE_TEXTURE2D_X_AS_ARRAY)

    // Only single-pass stereo instancing used array indexing
    #if defined(UNITY_STEREO_INSTANCING_ENABLED)
        #define SLICE_ARRAY_INDEX   unity_StereoEyeIndex
    #else
        #define SLICE_ARRAY_INDEX  0
    #endif

    #define COORD_TEXTURE2D_X(pixelCoord)                                    uint3(pixelCoord, SLICE_ARRAY_INDEX)
    #define INDEX_TEXTURE2D_ARRAY_X(slot)                                    ((slot) * _XRViewCount + SLICE_ARRAY_INDEX)

    #define TEXTURE2D_X                                                      TEXTURE2D_ARRAY
    #define TEXTURE2D_X_PARAM                                                TEXTURE2D_ARRAY_PARAM
    #define TEXTURE2D_X_ARGS                                                 TEXTURE2D_ARRAY_ARGS
    #define TEXTURE2D_X_HALF                                                 TEXTURE2D_ARRAY_HALF
    #define TEXTURE2D_X_FLOAT                                                TEXTURE2D_ARRAY_FLOAT
    //Using explicit sample count of 1 to force DXC to actually reflect the texture as MS. The actual count appears to be irrelevant and any 2D MS texture array should bind to it
    #define TEXTURE2D_X_MSAA(type, textureName)                              Texture2DMSArray<type, 1> textureName

    #define RW_TEXTURE2D_X(type, textureName)                                RW_TEXTURE2D_ARRAY(type, textureName)
    #define TYPED_TEXTURE2D_X(type, textureName)                             TYPED_TEXTURE2D_ARRAY(type, textureName)
    #define LOAD_TEXTURE2D_X(textureName, unCoord2)                          LOAD_TEXTURE2D_ARRAY(textureName, unCoord2, SLICE_ARRAY_INDEX)
    #define LOAD_TEXTURE2D_X_MSAA(textureName, unCoord2, sampleIndex)        LOAD_TEXTURE2D_ARRAY_MSAA(textureName, unCoord2, SLICE_ARRAY_INDEX, sampleIndex)
    #define LOAD_TEXTURE2D_X_LOD(textureName, unCoord2, lod)                 LOAD_TEXTURE2D_ARRAY_LOD(textureName, unCoord2, SLICE_ARRAY_INDEX, lod)
    #define SAMPLE_TEXTURE2D_X(textureName, samplerName, coord2)             SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, SLICE_ARRAY_INDEX)
    #define SAMPLE_TEXTURE2D_X_LOD(textureName, samplerName, coord2, lod)    SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, SLICE_ARRAY_INDEX, lod)
    #define GATHER_TEXTURE2D_X(textureName, samplerName, coord2)             GATHER_TEXTURE2D_ARRAY(textureName, samplerName, coord2, SLICE_ARRAY_INDEX)
    #define GATHER_RED_TEXTURE2D_X(textureName, samplerName, coord2)         GATHER_RED_TEXTURE2D(textureName, samplerName, float3(coord2, SLICE_ARRAY_INDEX))
    #define GATHER_GREEN_TEXTURE2D_X(textureName, samplerName, coord2)       GATHER_GREEN_TEXTURE2D(textureName, samplerName, float3(coord2, SLICE_ARRAY_INDEX))
    #define GATHER_BLUE_TEXTURE2D_X(textureName, samplerName, coord2)        GATHER_BLUE_TEXTURE2D(textureName, samplerName, float3(coord2, SLICE_ARRAY_INDEX))
    #define GATHER_ALPHA_TEXTURE2D_X(textureName, samplerName, coord2)       GATHER_ALPHA_TEXTURE2D(textureName, samplerName, float3(coord2, SLICE_ARRAY_INDEX))
#else
    #define SLICE_ARRAY_INDEX                                                0

    #define COORD_TEXTURE2D_X(pixelCoord)                                    pixelCoord
    #define INDEX_TEXTURE2D_ARRAY_X(slot)                                    (slot)

    #define TEXTURE2D_X                                                      TEXTURE2D
    #define TEXTURE2D_X_PARAM                                                TEXTURE2D_PARAM
    #define TEXTURE2D_X_ARGS                                                 TEXTURE2D_ARGS
    #define TEXTURE2D_X_HALF                                                 TEXTURE2D_HALF
    #define TEXTURE2D_X_FLOAT                                                TEXTURE2D_FLOAT
    //Using explicit sample count of 1 to force DXC to actually reflect the texture as MS. The actual count appears to be irrelevant and any 2D MS texture should bind to it
    #define TEXTURE2D_X_MSAA(type, textureName)                              Texture2DMS<type, 1> textureName

    #define RW_TEXTURE2D_X                                                   RW_TEXTURE2D
    #define TYPED_TEXTURE2D_X                                                TYPED_TEXTURE2D
    #define LOAD_TEXTURE2D_X                                                 LOAD_TEXTURE2D
    #define LOAD_TEXTURE2D_X_MSAA                                            LOAD_TEXTURE2D_MSAA
    #define LOAD_TEXTURE2D_X_LOD                                             LOAD_TEXTURE2D_LOD
    #define SAMPLE_TEXTURE2D_X                                               SAMPLE_TEXTURE2D
    #define SAMPLE_TEXTURE2D_X_LOD                                           SAMPLE_TEXTURE2D_LOD
    #define GATHER_TEXTURE2D_X                                               GATHER_TEXTURE2D
    #define GATHER_RED_TEXTURE2D_X                                           GATHER_RED_TEXTURE2D
    #define GATHER_GREEN_TEXTURE2D_X                                         GATHER_GREEN_TEXTURE2D
    #define GATHER_BLUE_TEXTURE2D_X                                          GATHER_BLUE_TEXTURE2D
    #define GATHER_ALPHA_TEXTURE2D_X                                         GATHER_ALPHA_TEXTURE2D
#endif //defined(USE_TEXTURE2D_X_AS_ARRAY)

// see Unity\Shaders\Includes\UnityShaderVariables.cginc for impl used by the C++ renderer
#if defined(USING_STEREO_MATRICES) && defined(UNITY_STEREO_INSTANCING_ENABLED)
    static uint unity_StereoEyeIndex;
#else
    #define unity_StereoEyeIndex 0
#endif

// Helper macro to assign view index during compute/ray pass (usually from SV_DispatchThreadID or DispatchRaysIndex())
#if defined(SHADER_STAGE_COMPUTE) || defined(SHADER_STAGE_RAY_TRACING)
    #if defined(UNITY_STEREO_INSTANCING_ENABLED)
        #define UNITY_XR_ASSIGN_VIEW_INDEX(viewIndex) unity_StereoEyeIndex = viewIndex;
    #else
        #define UNITY_XR_ASSIGN_VIEW_INDEX(viewIndex)
    #endif

    // Backward compatibility
    #define UNITY_STEREO_ASSIGN_COMPUTE_EYE_INDEX   UNITY_XR_ASSIGN_VIEW_INDEX
#endif

#if defined(SHADER_API_METAL) && defined(UNITY_NEEDS_RENDERPASS_FBFETCH_FALLBACK)
    // Special metal fallback (allows branching per input to texture load or proper fbf)

#if defined(USE_TEXTURE2D_X_AS_ARRAY)

#define RENDERPASS_DECLARE_FALLBACK_X(T, idx)                                                   \
            Texture2DArray<T> _UnityFBInput##idx; float4 _UnityFBInput##idx##_TexelSize;                    \
            inline T ReadFBInput_##idx(bool var, uint2 coord) {                                             \
            [branch]if(var) { return hlslcc_fbinput_##idx; }                                                \
            else { return _UnityFBInput##idx.Load(uint4(coord, SLICE_ARRAY_INDEX, 0)); }                    \
            }

#define FRAMEBUFFER_INPUT_X_HALF(idx)                               cbuffer hlslcc_SubpassInput_f_##idx { half4 hlslcc_fbinput_##idx; bool hlslcc_fbfetch_##idx; };    \
                                                                                RENDERPASS_DECLARE_FALLBACK_X(half4, idx)

#define FRAMEBUFFER_INPUT_X_FLOAT(idx)                              cbuffer hlslcc_SubpassInput_f_##idx { float4 hlslcc_fbinput_##idx; bool hlslcc_fbfetch_##idx; };   \
                                                                                RENDERPASS_DECLARE_FALLBACK_X(float4, idx)

#define FRAMEBUFFER_INPUT_X_INT(idx)                                cbuffer hlslcc_SubpassInput_f_##idx { int4 hlslcc_fbinput_##idx; bool hlslcc_fbfetch_##idx; };    \
                                                                                RENDERPASS_DECLARE_FALLBACK_X(int4, idx)

#define FRAMEBUFFER_INPUT_X_UINT(idx)                               cbuffer hlslcc_SubpassInput_f_##idx { uint4 hlslcc_fbinput_##idx; bool hlslcc_fbfetch_##idx; };   \
                                                                                RENDERPASS_DECLARE_FALLBACK_X(uint4, idx)

#define LOAD_FRAMEBUFFER_INPUT_X(idx, v2fname)                      ReadFBInput_##idx(hlslcc_fbfetch_##idx, uint2(v2fname.xy))


#define RENDERPASS_DECLARE_FALLBACK_MS_X(T, idx)                                                          \
            Texture2DMSArray<T> _UnityFBInput##idx; float4 _UnityFBInput##idx##_TexelSize;                      \
            inline T ReadFBInput_##idx(bool var, uint2 coord, uint sampleIdx) {                                 \
                [branch]if(var) { return hlslcc_fbinput_##idx[sampleIdx]; }                                     \
                else { return _UnityFBInput##idx.Load(uint3(coord, SLICE_ARRAY_INDEX), sampleIdx); }            \
            }

#define FRAMEBUFFER_INPUT_X_FLOAT_MS(idx)                                                                 \
            cbuffer hlslcc_SubpassInput_F_##idx { float4 hlslcc_fbinput_##idx[8]; bool hlslcc_fbfetch_##idx; }; \
            RENDERPASS_DECLARE_FALLBACK_MS_X(float4, idx)

#define FRAMEBUFFER_INPUT_X_HALF_MS(idx)                                                                  \
            cbuffer hlslcc_SubpassInput_H_##idx { half4 hlslcc_fbinput_##idx[8]; bool hlslcc_fbfetch_##idx; };  \
            RENDERPASS_DECLARE_FALLBACK_MS_X(half4, idx)

#define FRAMEBUFFER_INPUT_X_INT_MS(idx)                                                                   \
            cbuffer hlslcc_SubpassInput_I_##idx { int4 hlslcc_fbinput_##idx[8]; bool hlslcc_fbfetch_##idx; };   \
            RENDERPASS_DECLARE_FALLBACK_MS_X(int4, idx)

#define FRAMEBUFFER_INPUT_X_UINT_MS(idx)                                                                  \
            cbuffer hlslcc_SubpassInput_U_##idx { uint4 hlslcc_fbinput_##idx[8]; bool hlslcc_fbfetch_##idx; };  \
            UNITY_RENDERPASS_DECLARE_FALLBACK_MS_X(uint4, idx)

#define LOAD_FRAMEBUFFER_INPUT_X_MS(idx, sampleIdx, v2fname) ReadFBInput_##idx(hlslcc_fbfetch_##idx, uint2(v2fname.xy), sampleIdx)

#else
    // X is just 2D texture so just use the existing macros that have all the metal magic for regular 2D textures
    #define FRAMEBUFFER_INPUT_X_HALF(idx)                               FRAMEBUFFER_INPUT_HALF(idx)
    #define FRAMEBUFFER_INPUT_X_FLOAT(idx)                              FRAMEBUFFER_INPUT_FLOAT(idx)
    #define FRAMEBUFFER_INPUT_X_INT(idx)                                FRAMEBUFFER_INPUT_INT(idx)
    #define FRAMEBUFFER_INPUT_X_UINT(idx)                               FRAMEBUFFER_INPUT_UINT(idx)
    #define LOAD_FRAMEBUFFER_INPUT_X(idx, v2fname)                      LOAD_FRAMEBUFFER_INPUT(idx, v2fname)

    #define FRAMEBUFFER_INPUT_X_HALF_MS(idx) FRAMEBUFFER_INPUT_HALF_MS(idx)
    #define FRAMEBUFFER_INPUT_X_FLOAT_MS(idx) FRAMEBUFFER_INPUT_FLOAT_MS(idx)
    #define FRAMEBUFFER_INPUT_X_INT_MS(idx) FRAMEBUFFER_INPUT_INT_MS(idx)
    #define FRAMEBUFFER_INPUT_X_UINT_MS(idx) FRAMEBUFFER_INPUT_UINT_MS(idx)
    #define LOAD_FRAMEBUFFER_INPUT_X_MS(idx, sampleIdx, v2fvertexname) LOAD_FRAMEBUFFER_INPUT_MS(idx, sampleIdx, v2fvertexname)

#endif //defined(USE_TEXTURE2D_X_AS_ARRAY)

#elif !defined(PLATFORM_SUPPORTS_NATIVE_RENDERPASS)

    // Use regular texture loads as a fallback these can be either 2d or array depending on the TEXTURE2D_X (USE_TEXTURE2D_X_AS_ARRAY) macros
#define FRAMEBUFFER_INPUT_X_HALF(idx)                               TEXTURE2D_X_HALF(_UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize
#define FRAMEBUFFER_INPUT_X_FLOAT(idx)                              TEXTURE2D_X_FLOAT(_UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize
#define FRAMEBUFFER_INPUT_X_INT(idx)                                TYPED_TEXTURE2D_X(int4, _UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize
#define FRAMEBUFFER_INPUT_X_UINT(idx)                               TYPED_TEXTURE2D_X(uint4, _UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize
#define LOAD_FRAMEBUFFER_INPUT_X(idx, v2fvertexname)                LOAD_TEXTURE2D_X(_UnityFBInput##idx,v2fvertexname.xy)

#define FRAMEBUFFER_INPUT_X_FLOAT_MS(idx) TEXTURE2D_X_MSAA(float4, _UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize
#define FRAMEBUFFER_INPUT_X_HALF_MS(idx) TEXTURE2D_X_MSAA(float4, _UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize
#define FRAMEBUFFER_INPUT_X_INT_MS(idx) TEXTURE2D_X_MSAA(int4, _UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize
#define FRAMEBUFFER_INPUT_X_UINT_MS(idx) TEXTURE2D_X_MSAA(uint4, _UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize
#define LOAD_FRAMEBUFFER_INPUT_X_MS(idx, sampleIdx, v2fvertexname) LOAD_TEXTURE2D_X_MSAA(_UnityFBInput##idx, v2fvertexname.xy, sampleIdx)

#else

    // Proper fbf, it will automatically ensure the correct eye is fb-fetched so we do not care if USE_TEXTURE2D_X_AS_ARRAY is enabled or not
#define FRAMEBUFFER_INPUT_X_HALF(idx)                               FRAMEBUFFER_INPUT_HALF(idx)
#define FRAMEBUFFER_INPUT_X_FLOAT(idx)                              FRAMEBUFFER_INPUT_FLOAT(idx)
#define FRAMEBUFFER_INPUT_X_INT(idx)                                FRAMEBUFFER_INPUT_INT(idx)
#define FRAMEBUFFER_INPUT_X_UINT(idx)                               FRAMEBUFFER_INPUT_UINT(idx)
#define LOAD_FRAMEBUFFER_INPUT_X(idx, v2fname)                      LOAD_FRAMEBUFFER_INPUT(idx, v2fname)

#define FRAMEBUFFER_INPUT_X_HALF_MS(idx) FRAMEBUFFER_INPUT_HALF_MS(idx)
#define FRAMEBUFFER_INPUT_X_FLOAT_MS(idx) FRAMEBUFFER_INPUT_FLOAT_MS(idx)
#define FRAMEBUFFER_INPUT_X_INT_MS(idx) FRAMEBUFFER_INPUT_INT_MS(idx)
#define FRAMEBUFFER_INPUT_X_UINT_MS(idx) FRAMEBUFFER_INPUT_UINT_MS(idx)
#define LOAD_FRAMEBUFFER_INPUT_X_MS(idx, sampleIdx, v2fvertexname) LOAD_FRAMEBUFFER_INPUT_MS(idx, sampleIdx, v2fname)

#endif //!defined(PLATFORM_SUPPORTS_NATIVE_RENDERPASS)

#endif // UNITY_TEXTUREXR_INCLUDED
```
