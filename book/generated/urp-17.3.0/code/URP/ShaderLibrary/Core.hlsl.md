---
title: "(Generated Code) <URP>/ShaderLibrary/Core.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/Core.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 277
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_PIPELINE_CORE_INCLUDED` | 2 | [go](#mc-universal-pipeline-core-included-l2) |
| Macro | `FORCE_VIRTUAL_TEXTURING_OFF` | 6 | [go](#mc-force-virtual-texturing-off-l6) |
| Macro | `USE_CLUSTER_LIGHT_LOOP` | 14 | [go](#mc-use-cluster-light-loop-l14) |
| Macro | `USE_CLUSTER_LIGHT_LOOP` | 16 | [go](#mc-use-cluster-light-loop-l16) |
| Macro | `_ADDITIONAL_LIGHTS` | 20 | [go](#mc-additional-lights-l20) |
| Macro | `UNITY_Z_0_FAR_FROM_CLIPSPACE` | 34 | [go](#mc-unity-z-0-far-from-clipspace-l34) |
| Macro | `UNITY_Z_0_FAR_FROM_CLIPSPACE` | 38 | [go](#mc-unity-z-0-far-from-clipspace-l38) |
| Macro | `UNITY_Z_0_FAR_FROM_CLIPSPACE` | 42 | [go](#mc-unity-z-0-far-from-clipspace-l42) |
| Macro | `UNITY_Z_0_FAR_FROM_CLIPSPACE` | 45 | [go](#mc-unity-z-0-far-from-clipspace-l45) |
| Macro | `SLICE_ARRAY_INDEX` | 51 | [go](#mc-slice-array-index-l51) |
| Macro | `TEXTURE2D_X` | 53 | [go](#mc-texture2d-x-l53) |
| Macro | `TYPED_TEXTURE2D_X` | 54 | [go](#mc-typed-texture2d-x-l54) |
| Macro | `TEXTURE2D_X_PARAM` | 55 | [go](#mc-texture2d-x-param-l55) |
| Macro | `TEXTURE2D_X_ARGS` | 56 | [go](#mc-texture2d-x-args-l56) |
| Macro | `TEXTURE2D_X_HALF` | 57 | [go](#mc-texture2d-x-half-l57) |
| Macro | `TEXTURE2D_X_FLOAT` | 58 | [go](#mc-texture2d-x-float-l58) |
| Macro | `RENDERPASS_DECLARE_FALLBACK_X` | 76 | [go](#mc-renderpass-declare-fallback-x-l76) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF` | 83 | [go](#mc-framebuffer-input-x-half-l83) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT` | 86 | [go](#mc-framebuffer-input-x-float-l86) |
| Macro | `FRAMEBUFFER_INPUT_X_INT` | 89 | [go](#mc-framebuffer-input-x-int-l89) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT` | 92 | [go](#mc-framebuffer-input-x-uint-l92) |
| Macro | `LOAD_FRAMEBUFFER_X_INPUT` | 95 | [go](#mc-load-framebuffer-x-input-l95) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X` | 97 | [go](#mc-load-framebuffer-input-x-l97) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT_MS` | 99 | [go](#mc-framebuffer-input-x-float-ms-l99) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF_MS` | 102 | [go](#mc-framebuffer-input-x-half-ms-l102) |
| Macro | `FRAMEBUFFER_INPUT_X_INT_MS` | 105 | [go](#mc-framebuffer-input-x-int-ms-l105) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT_MS` | 108 | [go](#mc-framebuffer-input-x-uint-ms-l108) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X_MS` | 111 | [go](#mc-load-framebuffer-input-x-ms-l111) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF` | 114 | [go](#mc-framebuffer-input-x-half-l114) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT` | 115 | [go](#mc-framebuffer-input-x-float-l115) |
| Macro | `FRAMEBUFFER_INPUT_X_INT` | 116 | [go](#mc-framebuffer-input-x-int-l116) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT` | 117 | [go](#mc-framebuffer-input-x-uint-l117) |
| Macro | `LOAD_FRAMEBUFFER_X_INPUT` | 118 | [go](#mc-load-framebuffer-x-input-l118) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X` | 119 | [go](#mc-load-framebuffer-input-x-l119) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF_MS` | 121 | [go](#mc-framebuffer-input-x-half-ms-l121) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT_MS` | 122 | [go](#mc-framebuffer-input-x-float-ms-l122) |
| Macro | `FRAMEBUFFER_INPUT_X_INT_MS` | 123 | [go](#mc-framebuffer-input-x-int-ms-l123) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT_MS` | 124 | [go](#mc-framebuffer-input-x-uint-ms-l124) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X_MS` | 125 | [go](#mc-load-framebuffer-input-x-ms-l125) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF` | 127 | [go](#mc-framebuffer-input-x-half-l127) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT` | 128 | [go](#mc-framebuffer-input-x-float-l128) |
| Macro | `FRAMEBUFFER_INPUT_X_INT` | 129 | [go](#mc-framebuffer-input-x-int-l129) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT` | 130 | [go](#mc-framebuffer-input-x-uint-l130) |
| Macro | `LOAD_FRAMEBUFFER_X_INPUT` | 131 | [go](#mc-load-framebuffer-x-input-l131) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X` | 132 | [go](#mc-load-framebuffer-input-x-l132) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF_MS` | 134 | [go](#mc-framebuffer-input-x-half-ms-l134) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT_MS` | 135 | [go](#mc-framebuffer-input-x-float-ms-l135) |
| Macro | `FRAMEBUFFER_INPUT_X_INT_MS` | 136 | [go](#mc-framebuffer-input-x-int-ms-l136) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT_MS` | 137 | [go](#mc-framebuffer-input-x-uint-ms-l137) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X_MS` | 138 | [go](#mc-load-framebuffer-input-x-ms-l138) |
| Macro | `LOAD_TEXTURE2D_X` | 141 | [go](#mc-load-texture2d-x-l141) |
| Macro | `LOAD_TEXTURE2D_X_MSAA` | 142 | [go](#mc-load-texture2d-x-msaa-l142) |
| Macro | `LOAD_TEXTURE2D_X_LOD` | 143 | [go](#mc-load-texture2d-x-lod-l143) |
| Macro | `SAMPLE_TEXTURE2D_X` | 144 | [go](#mc-sample-texture2d-x-l144) |
| Macro | `SAMPLE_TEXTURE2D_X_LOD` | 145 | [go](#mc-sample-texture2d-x-lod-l145) |
| Macro | `GATHER_TEXTURE2D_X` | 146 | [go](#mc-gather-texture2d-x-l146) |
| Macro | `GATHER_RED_TEXTURE2D_X` | 147 | [go](#mc-gather-red-texture2d-x-l147) |
| Macro | `GATHER_GREEN_TEXTURE2D_X` | 148 | [go](#mc-gather-green-texture2d-x-l148) |
| Macro | `GATHER_BLUE_TEXTURE2D_X` | 149 | [go](#mc-gather-blue-texture2d-x-l149) |
| Macro | `GATHER_ALPHA_TEXTURE2D_X` | 150 | [go](#mc-gather-alpha-texture2d-x-l150) |
| Macro | `SLICE_ARRAY_INDEX` | 153 | [go](#mc-slice-array-index-l153) |
| Macro | `TEXTURE2D_X` | 155 | [go](#mc-texture2d-x-l155) |
| Macro | `TYPED_TEXTURE2D_X` | 156 | [go](#mc-typed-texture2d-x-l156) |
| Macro | `TEXTURE2D_X_PARAM` | 157 | [go](#mc-texture2d-x-param-l157) |
| Macro | `TEXTURE2D_X_ARGS` | 158 | [go](#mc-texture2d-x-args-l158) |
| Macro | `TEXTURE2D_X_HALF` | 159 | [go](#mc-texture2d-x-half-l159) |
| Macro | `TEXTURE2D_X_FLOAT` | 160 | [go](#mc-texture2d-x-float-l160) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF` | 162 | [go](#mc-framebuffer-input-x-half-l162) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT` | 163 | [go](#mc-framebuffer-input-x-float-l163) |
| Macro | `FRAMEBUFFER_INPUT_X_INT` | 164 | [go](#mc-framebuffer-input-x-int-l164) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT` | 165 | [go](#mc-framebuffer-input-x-uint-l165) |
| Macro | `LOAD_FRAMEBUFFER_X_INPUT` | 166 | [go](#mc-load-framebuffer-x-input-l166) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X` | 167 | [go](#mc-load-framebuffer-input-x-l167) |
| Macro | `FRAMEBUFFER_INPUT_X_HALF_MS` | 169 | [go](#mc-framebuffer-input-x-half-ms-l169) |
| Macro | `FRAMEBUFFER_INPUT_X_FLOAT_MS` | 170 | [go](#mc-framebuffer-input-x-float-ms-l170) |
| Macro | `FRAMEBUFFER_INPUT_X_INT_MS` | 171 | [go](#mc-framebuffer-input-x-int-ms-l171) |
| Macro | `FRAMEBUFFER_INPUT_X_UINT_MS` | 172 | [go](#mc-framebuffer-input-x-uint-ms-l172) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_X_MS` | 173 | [go](#mc-load-framebuffer-input-x-ms-l173) |
| Macro | `LOAD_TEXTURE2D_X` | 175 | [go](#mc-load-texture2d-x-l175) |
| Macro | `LOAD_TEXTURE2D_X_MSAA` | 176 | [go](#mc-load-texture2d-x-msaa-l176) |
| Macro | `LOAD_TEXTURE2D_X_LOD` | 177 | [go](#mc-load-texture2d-x-lod-l177) |
| Macro | `SAMPLE_TEXTURE2D_X` | 178 | [go](#mc-sample-texture2d-x-l178) |
| Macro | `SAMPLE_TEXTURE2D_X_LOD` | 179 | [go](#mc-sample-texture2d-x-lod-l179) |
| Macro | `GATHER_TEXTURE2D_X` | 180 | [go](#mc-gather-texture2d-x-l180) |
| Macro | `GATHER_RED_TEXTURE2D_X` | 181 | [go](#mc-gather-red-texture2d-x-l181) |
| Macro | `GATHER_GREEN_TEXTURE2D_X` | 182 | [go](#mc-gather-green-texture2d-x-l182) |
| Macro | `GATHER_BLUE_TEXTURE2D_X` | 183 | [go](#mc-gather-blue-texture2d-x-l183) |
| Macro | `GATHER_ALPHA_TEXTURE2D_X` | 184 | [go](#mc-gather-alpha-texture2d-x-l184) |
| Macro | `SAMPLE_TEXTURE2D` | 197 | [go](#mc-sample-texture2d-l197) |
| Macro | `SAMPLE_TEXTURE2D_BIAS` | 202 | [go](#mc-sample-texture2d-bias-l202) |
| Macro | `SAMPLE_TEXTURE2D_GRAD` | 210 | [go](#mc-sample-texture2d-grad-l210) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY` | 218 | [go](#mc-sample-texture2d-array-l218) |
| Macro | `SAMPLE_TEXTURE2D_ARRAY_BIAS` | 223 | [go](#mc-sample-texture2d-array-bias-l223) |
| Macro | `SAMPLE_TEXTURECUBE` | 231 | [go](#mc-sample-texturecube-l231) |
| Macro | `SAMPLE_TEXTURECUBE_BIAS` | 236 | [go](#mc-sample-texturecube-bias-l236) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY` | 245 | [go](#mc-sample-texturecube-array-l245) |
| Macro | `SAMPLE_TEXTURECUBE_ARRAY_BIAS` | 251 | [go](#mc-sample-texturecube-array-bias-l251) |
| Macro | `VT_GLOBAL_MIP_BIAS_MULTIPLIER` | 256 | [go](#mc-vt-global-mip-bias-multiplier-l256) |
| Struct | `VertexPositionInputs` | 259 | [go](#st-vertexpositioninputs-l259) |
| Struct | `VertexNormalInputs` | 267 | [go](#st-vertexnormalinputs-l267) |

## Definitions

<a id="mc-universal-pipeline-core-included-l2"></a>
### Macro: `UNIVERSAL_PIPELINE_CORE_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_PIPELINE_CORE_INCLUDED`

<a id="mc-force-virtual-texturing-off-l6"></a>
### Macro: `FORCE_VIRTUAL_TEXTURING_OFF`

- line: 6
- snippet: `#define FORCE_VIRTUAL_TEXTURING_OFF 1`

<a id="mc-use-cluster-light-loop-l14"></a>
### Macro: `USE_CLUSTER_LIGHT_LOOP`

- line: 14
- snippet: `#define USE_CLUSTER_LIGHT_LOOP 1`

<a id="mc-use-cluster-light-loop-l16"></a>
### Macro: `USE_CLUSTER_LIGHT_LOOP`

- line: 16
- snippet: `#define USE_CLUSTER_LIGHT_LOOP 0`

<a id="mc-additional-lights-l20"></a>
### Macro: `_ADDITIONAL_LIGHTS`

- line: 20
- snippet: `#define _ADDITIONAL_LIGHTS 1`

<a id="mc-unity-z-0-far-from-clipspace-l34"></a>
### Macro: `UNITY_Z_0_FAR_FROM_CLIPSPACE`

- line: 34
- snippet: `#define UNITY_Z_0_FAR_FROM_CLIPSPACE(coord) max((coord - _ProjectionParams.y)/(-_ProjectionParams.z-_ProjectionParams.y)*_ProjectionParams.z, 0)`

<a id="mc-unity-z-0-far-from-clipspace-l38"></a>
### Macro: `UNITY_Z_0_FAR_FROM_CLIPSPACE`

- line: 38
- snippet: `#define UNITY_Z_0_FAR_FROM_CLIPSPACE(coord) max(((1.0-(coord)/_ProjectionParams.y)*_ProjectionParams.z),0)`

<a id="mc-unity-z-0-far-from-clipspace-l42"></a>
### Macro: `UNITY_Z_0_FAR_FROM_CLIPSPACE`

- line: 42
- snippet: `#define UNITY_Z_0_FAR_FROM_CLIPSPACE(coord) (coord)`

<a id="mc-unity-z-0-far-from-clipspace-l45"></a>
### Macro: `UNITY_Z_0_FAR_FROM_CLIPSPACE`

- line: 45
- snippet: `#define UNITY_Z_0_FAR_FROM_CLIPSPACE(coord) max(((coord + _ProjectionParams.y)/(_ProjectionParams.z+_ProjectionParams.y))*_ProjectionParams.z, 0)`

<a id="mc-slice-array-index-l51"></a>
### Macro: `SLICE_ARRAY_INDEX`

- line: 51
- snippet: `#define SLICE_ARRAY_INDEX   unity_StereoEyeIndex`

<a id="mc-texture2d-x-l53"></a>
### Macro: `TEXTURE2D_X`

- line: 53
- snippet: `#define TEXTURE2D_X(textureName)                                        TEXTURE2D_ARRAY(textureName)`

<a id="mc-typed-texture2d-x-l54"></a>
### Macro: `TYPED_TEXTURE2D_X`

- line: 54
- snippet: `#define TYPED_TEXTURE2D_X(type, textureName)                            TYPED_TEXTURE2D_ARRAY(type, textureName)`

<a id="mc-texture2d-x-param-l55"></a>
### Macro: `TEXTURE2D_X_PARAM`

- line: 55
- snippet: `#define TEXTURE2D_X_PARAM(textureName, samplerName)                     TEXTURE2D_ARRAY_PARAM(textureName, samplerName)`

<a id="mc-texture2d-x-args-l56"></a>
### Macro: `TEXTURE2D_X_ARGS`

- line: 56
- snippet: `#define TEXTURE2D_X_ARGS(textureName, samplerName)                      TEXTURE2D_ARRAY_ARGS(textureName, samplerName)`

<a id="mc-texture2d-x-half-l57"></a>
### Macro: `TEXTURE2D_X_HALF`

- line: 57
- snippet: `#define TEXTURE2D_X_HALF(textureName)                                   TEXTURE2D_ARRAY_HALF(textureName)`

<a id="mc-texture2d-x-float-l58"></a>
### Macro: `TEXTURE2D_X_FLOAT`

- line: 58
- snippet: `#define TEXTURE2D_X_FLOAT(textureName)                                  TEXTURE2D_ARRAY_FLOAT(textureName)`

<a id="mc-renderpass-declare-fallback-x-l76"></a>
### Macro: `RENDERPASS_DECLARE_FALLBACK_X`

- line: 76
- snippet: `#define RENDERPASS_DECLARE_FALLBACK_X(T, idx)                                                   \`

<a id="mc-framebuffer-input-x-half-l83"></a>
### Macro: `FRAMEBUFFER_INPUT_X_HALF`

- line: 83
- snippet: `#define FRAMEBUFFER_INPUT_X_HALF(idx)                               cbuffer hlslcc_SubpassInput_f_##idx { half4 hlslcc_fbinput_##idx; bool hlslcc_fbfetch_##idx; };    \`

<a id="mc-framebuffer-input-x-float-l86"></a>
### Macro: `FRAMEBUFFER_INPUT_X_FLOAT`

- line: 86
- snippet: `#define FRAMEBUFFER_INPUT_X_FLOAT(idx)                              cbuffer hlslcc_SubpassInput_f_##idx { float4 hlslcc_fbinput_##idx; bool hlslcc_fbfetch_##idx; };   \`

<a id="mc-framebuffer-input-x-int-l89"></a>
### Macro: `FRAMEBUFFER_INPUT_X_INT`

- line: 89
- snippet: `#define FRAMEBUFFER_INPUT_X_INT(idx)                                cbuffer hlslcc_SubpassInput_f_##idx { int4 hlslcc_fbinput_##idx; bool hlslcc_fbfetch_##idx; };    \`

<a id="mc-framebuffer-input-x-uint-l92"></a>
### Macro: `FRAMEBUFFER_INPUT_X_UINT`

- line: 92
- snippet: `#define FRAMEBUFFER_INPUT_X_UINT(idx)                               cbuffer hlslcc_SubpassInput_f_##idx { uint4 hlslcc_fbinput_##idx; bool hlslcc_fbfetch_##idx; };   \`

<a id="mc-load-framebuffer-x-input-l95"></a>
### Macro: `LOAD_FRAMEBUFFER_X_INPUT`

- line: 95
- snippet: `#define LOAD_FRAMEBUFFER_X_INPUT(idx, v2fname)                      ReadFBInput_##idx(hlslcc_fbfetch_##idx, uint2(v2fname.xy))`

<a id="mc-load-framebuffer-input-x-l97"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT_X`

- line: 97
- snippet: `#define LOAD_FRAMEBUFFER_INPUT_X(idx, v2fname)                      LOAD_FRAMEBUFFER_X_INPUT(idx, v2fname)`

<a id="mc-framebuffer-input-x-float-ms-l99"></a>
### Macro: `FRAMEBUFFER_INPUT_X_FLOAT_MS`

- line: 99
- snippet: `#define FRAMEBUFFER_INPUT_X_FLOAT_MS(idx)                           cbuffer hlslcc_SubpassInput_F_##idx { float4 hlslcc_fbinput_##idx[8]; bool hlslcc_fbfetch_##idx; }; \`

<a id="mc-framebuffer-input-x-half-ms-l102"></a>
### Macro: `FRAMEBUFFER_INPUT_X_HALF_MS`

- line: 102
- snippet: `#define FRAMEBUFFER_INPUT_X_HALF_MS(idx)                            cbuffer hlslcc_SubpassInput_H_##idx { half4 hlslcc_fbinput_##idx[8]; bool hlslcc_fbfetch_##idx; };  \`

<a id="mc-framebuffer-input-x-int-ms-l105"></a>
### Macro: `FRAMEBUFFER_INPUT_X_INT_MS`

- line: 105
- snippet: `#define FRAMEBUFFER_INPUT_X_INT_MS(idx)                             cbuffer hlslcc_SubpassInput_I_##idx { int4 hlslcc_fbinput_##idx[8]; bool hlslcc_fbfetch_##idx; };   \`

<a id="mc-framebuffer-input-x-uint-ms-l108"></a>
### Macro: `FRAMEBUFFER_INPUT_X_UINT_MS`

- line: 108
- snippet: `#define FRAMEBUFFER_INPUT_X_UINT_MS(idx)                            cbuffer hlslcc_SubpassInput_U_##idx { uint4 hlslcc_fbinput_##idx[8]; bool hlslcc_fbfetch_##idx; };  \`

<a id="mc-load-framebuffer-input-x-ms-l111"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT_X_MS`

- line: 111
- snippet: `#define LOAD_FRAMEBUFFER_INPUT_X_MS(idx, sampleIdx, v2fname)        ReadFBInput_##idx(hlslcc_fbfetch_##idx, uint2(v2fname.xy), sampleIdx)`

<a id="mc-framebuffer-input-x-half-l114"></a>
### Macro: `FRAMEBUFFER_INPUT_X_HALF`

- line: 114
- snippet: `#define FRAMEBUFFER_INPUT_X_HALF(idx)                               TEXTURE2D_X_HALF(_UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-framebuffer-input-x-float-l115"></a>
### Macro: `FRAMEBUFFER_INPUT_X_FLOAT`

- line: 115
- snippet: `#define FRAMEBUFFER_INPUT_X_FLOAT(idx)                              TEXTURE2D_X_FLOAT(_UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-framebuffer-input-x-int-l116"></a>
### Macro: `FRAMEBUFFER_INPUT_X_INT`

- line: 116
- snippet: `#define FRAMEBUFFER_INPUT_X_INT(idx)                                TYPED_TEXTURE2D_X(int4, _UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-framebuffer-input-x-uint-l117"></a>
### Macro: `FRAMEBUFFER_INPUT_X_UINT`

- line: 117
- snippet: `#define FRAMEBUFFER_INPUT_X_UINT(idx)                               TYPED_TEXTURE2D_X(uint4, _UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-load-framebuffer-x-input-l118"></a>
### Macro: `LOAD_FRAMEBUFFER_X_INPUT`

- line: 118
- snippet: `#define LOAD_FRAMEBUFFER_X_INPUT(idx, v2fname)                      LOAD_TEXTURE2D_ARRAY(_UnityFBInput##idx, v2fname.xy, SLICE_ARRAY_INDEX)`

<a id="mc-load-framebuffer-input-x-l119"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT_X`

- line: 119
- snippet: `#define LOAD_FRAMEBUFFER_INPUT_X(idx, v2fname)                      LOAD_FRAMEBUFFER_X_INPUT(idx, v2fname)`

<a id="mc-framebuffer-input-x-half-ms-l121"></a>
### Macro: `FRAMEBUFFER_INPUT_X_HALF_MS`

- line: 121
- snippet: `#define FRAMEBUFFER_INPUT_X_HALF_MS(idx)                            Texture2DMSArray<float4> _UnityFBInput##idx; float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-framebuffer-input-x-float-ms-l122"></a>
### Macro: `FRAMEBUFFER_INPUT_X_FLOAT_MS`

- line: 122
- snippet: `#define FRAMEBUFFER_INPUT_X_FLOAT_MS(idx)                           Texture2DMSArray<float4> _UnityFBInput##idx; float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-framebuffer-input-x-int-ms-l123"></a>
### Macro: `FRAMEBUFFER_INPUT_X_INT_MS`

- line: 123
- snippet: `#define FRAMEBUFFER_INPUT_X_INT_MS(idx)                             Texture2DMSArray<int4> _UnityFBInput##idx; float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-framebuffer-input-x-uint-ms-l124"></a>
### Macro: `FRAMEBUFFER_INPUT_X_UINT_MS`

- line: 124
- snippet: `#define FRAMEBUFFER_INPUT_X_UINT_MS(idx)                            Texture2DMSArray<uint4> _UnityFBInput##idx; float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-load-framebuffer-input-x-ms-l125"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT_X_MS`

- line: 125
- snippet: `#define LOAD_FRAMEBUFFER_INPUT_X_MS(idx, sampleIdx, v2fname)        LOAD_TEXTURE2D_ARRAY_MSAA(_UnityFBInput##idx, v2fname.xy, SLICE_ARRAY_INDEX, sampleIdx)`

<a id="mc-framebuffer-input-x-half-l127"></a>
### Macro: `FRAMEBUFFER_INPUT_X_HALF`

- line: 127
- snippet: `#define FRAMEBUFFER_INPUT_X_HALF(idx)                               FRAMEBUFFER_INPUT_HALF(idx)`

<a id="mc-framebuffer-input-x-float-l128"></a>
### Macro: `FRAMEBUFFER_INPUT_X_FLOAT`

- line: 128
- snippet: `#define FRAMEBUFFER_INPUT_X_FLOAT(idx)                              FRAMEBUFFER_INPUT_FLOAT(idx)`

<a id="mc-framebuffer-input-x-int-l129"></a>
### Macro: `FRAMEBUFFER_INPUT_X_INT`

- line: 129
- snippet: `#define FRAMEBUFFER_INPUT_X_INT(idx)                                FRAMEBUFFER_INPUT_INT(idx)`

<a id="mc-framebuffer-input-x-uint-l130"></a>
### Macro: `FRAMEBUFFER_INPUT_X_UINT`

- line: 130
- snippet: `#define FRAMEBUFFER_INPUT_X_UINT(idx)                               FRAMEBUFFER_INPUT_UINT(idx)`

<a id="mc-load-framebuffer-x-input-l131"></a>
### Macro: `LOAD_FRAMEBUFFER_X_INPUT`

- line: 131
- snippet: `#define LOAD_FRAMEBUFFER_X_INPUT(idx, v2fname)                      LOAD_FRAMEBUFFER_INPUT(idx, v2fname)`

<a id="mc-load-framebuffer-input-x-l132"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT_X`

- line: 132
- snippet: `#define LOAD_FRAMEBUFFER_INPUT_X(idx, v2fname)                      LOAD_FRAMEBUFFER_X_INPUT(idx, v2fname)`

<a id="mc-framebuffer-input-x-half-ms-l134"></a>
### Macro: `FRAMEBUFFER_INPUT_X_HALF_MS`

- line: 134
- snippet: `#define FRAMEBUFFER_INPUT_X_HALF_MS(idx)                            FRAMEBUFFER_INPUT_HALF_MS(idx)`

<a id="mc-framebuffer-input-x-float-ms-l135"></a>
### Macro: `FRAMEBUFFER_INPUT_X_FLOAT_MS`

- line: 135
- snippet: `#define FRAMEBUFFER_INPUT_X_FLOAT_MS(idx)                           FRAMEBUFFER_INPUT_FLOAT_MS(idx)`

<a id="mc-framebuffer-input-x-int-ms-l136"></a>
### Macro: `FRAMEBUFFER_INPUT_X_INT_MS`

- line: 136
- snippet: `#define FRAMEBUFFER_INPUT_X_INT_MS(idx)                             FRAMEBUFFER_INPUT_INT_MS(idx)`

<a id="mc-framebuffer-input-x-uint-ms-l137"></a>
### Macro: `FRAMEBUFFER_INPUT_X_UINT_MS`

- line: 137
- snippet: `#define FRAMEBUFFER_INPUT_X_UINT_MS(idx)                            FRAMEBUFFER_INPUT_UINT_MS(idx)`

<a id="mc-load-framebuffer-input-x-ms-l138"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT_X_MS`

- line: 138
- snippet: `#define LOAD_FRAMEBUFFER_INPUT_X_MS(idx, sampleIdx, v2fname)        LOAD_FRAMEBUFFER_INPUT_MS(idx, sampleIdx, v2fname)`

<a id="mc-load-texture2d-x-l141"></a>
### Macro: `LOAD_TEXTURE2D_X`

- line: 141
- snippet: `#define LOAD_TEXTURE2D_X(textureName, unCoord2)                         LOAD_TEXTURE2D_ARRAY(textureName, unCoord2, SLICE_ARRAY_INDEX)`

<a id="mc-load-texture2d-x-msaa-l142"></a>
### Macro: `LOAD_TEXTURE2D_X_MSAA`

- line: 142
- snippet: `#define LOAD_TEXTURE2D_X_MSAA(textureName, unCoord2, sampleIndex)       LOAD_TEXTURE2D_ARRAY_MSAA(textureName, unCoord2, SLICE_ARRAY_INDEX, sampleIndex)`

<a id="mc-load-texture2d-x-lod-l143"></a>
### Macro: `LOAD_TEXTURE2D_X_LOD`

- line: 143
- snippet: `#define LOAD_TEXTURE2D_X_LOD(textureName, unCoord2, lod)                LOAD_TEXTURE2D_ARRAY_LOD(textureName, unCoord2, SLICE_ARRAY_INDEX, lod)`

<a id="mc-sample-texture2d-x-l144"></a>
### Macro: `SAMPLE_TEXTURE2D_X`

- line: 144
- snippet: `#define SAMPLE_TEXTURE2D_X(textureName, samplerName, coord2)            SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, SLICE_ARRAY_INDEX)`

<a id="mc-sample-texture2d-x-lod-l145"></a>
### Macro: `SAMPLE_TEXTURE2D_X_LOD`

- line: 145
- snippet: `#define SAMPLE_TEXTURE2D_X_LOD(textureName, samplerName, coord2, lod)   SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, SLICE_ARRAY_INDEX, lod)`

<a id="mc-gather-texture2d-x-l146"></a>
### Macro: `GATHER_TEXTURE2D_X`

- line: 146
- snippet: `#define GATHER_TEXTURE2D_X(textureName, samplerName, coord2)            GATHER_TEXTURE2D_ARRAY(textureName, samplerName, coord2, SLICE_ARRAY_INDEX)`

<a id="mc-gather-red-texture2d-x-l147"></a>
### Macro: `GATHER_RED_TEXTURE2D_X`

- line: 147
- snippet: `#define GATHER_RED_TEXTURE2D_X(textureName, samplerName, coord2)        GATHER_RED_TEXTURE2D(textureName, samplerName, float3(coord2, SLICE_ARRAY_INDEX))`

<a id="mc-gather-green-texture2d-x-l148"></a>
### Macro: `GATHER_GREEN_TEXTURE2D_X`

- line: 148
- snippet: `#define GATHER_GREEN_TEXTURE2D_X(textureName, samplerName, coord2)      GATHER_GREEN_TEXTURE2D(textureName, samplerName, float3(coord2, SLICE_ARRAY_INDEX))`

<a id="mc-gather-blue-texture2d-x-l149"></a>
### Macro: `GATHER_BLUE_TEXTURE2D_X`

- line: 149
- snippet: `#define GATHER_BLUE_TEXTURE2D_X(textureName, samplerName, coord2)       GATHER_BLUE_TEXTURE2D(textureName, samplerName, float3(coord2, SLICE_ARRAY_INDEX))`

<a id="mc-gather-alpha-texture2d-x-l150"></a>
### Macro: `GATHER_ALPHA_TEXTURE2D_X`

- line: 150
- snippet: `#define GATHER_ALPHA_TEXTURE2D_X(textureName, samplerName, coord2)      GATHER_ALPHA_TEXTURE2D(textureName, samplerName, float3(coord2, SLICE_ARRAY_INDEX))`

<a id="mc-slice-array-index-l153"></a>
### Macro: `SLICE_ARRAY_INDEX`

- line: 153
- snippet: `#define SLICE_ARRAY_INDEX       0`

<a id="mc-texture2d-x-l155"></a>
### Macro: `TEXTURE2D_X`

- line: 155
- snippet: `#define TEXTURE2D_X(textureName)                                        TEXTURE2D(textureName)`

<a id="mc-typed-texture2d-x-l156"></a>
### Macro: `TYPED_TEXTURE2D_X`

- line: 156
- snippet: `#define TYPED_TEXTURE2D_X(type, textureName)                            TYPED_TEXTURE2D(type, textureName)`

<a id="mc-texture2d-x-param-l157"></a>
### Macro: `TEXTURE2D_X_PARAM`

- line: 157
- snippet: `#define TEXTURE2D_X_PARAM(textureName, samplerName)                     TEXTURE2D_PARAM(textureName, samplerName)`

<a id="mc-texture2d-x-args-l158"></a>
### Macro: `TEXTURE2D_X_ARGS`

- line: 158
- snippet: `#define TEXTURE2D_X_ARGS(textureName, samplerName)                      TEXTURE2D_ARGS(textureName, samplerName)`

<a id="mc-texture2d-x-half-l159"></a>
### Macro: `TEXTURE2D_X_HALF`

- line: 159
- snippet: `#define TEXTURE2D_X_HALF(textureName)                                   TEXTURE2D_HALF(textureName)`

<a id="mc-texture2d-x-float-l160"></a>
### Macro: `TEXTURE2D_X_FLOAT`

- line: 160
- snippet: `#define TEXTURE2D_X_FLOAT(textureName)                                  TEXTURE2D_FLOAT(textureName)`

<a id="mc-framebuffer-input-x-half-l162"></a>
### Macro: `FRAMEBUFFER_INPUT_X_HALF`

- line: 162
- snippet: `#define FRAMEBUFFER_INPUT_X_HALF(idx)                                   FRAMEBUFFER_INPUT_HALF(idx)`

<a id="mc-framebuffer-input-x-float-l163"></a>
### Macro: `FRAMEBUFFER_INPUT_X_FLOAT`

- line: 163
- snippet: `#define FRAMEBUFFER_INPUT_X_FLOAT(idx)                                  FRAMEBUFFER_INPUT_FLOAT(idx)`

<a id="mc-framebuffer-input-x-int-l164"></a>
### Macro: `FRAMEBUFFER_INPUT_X_INT`

- line: 164
- snippet: `#define FRAMEBUFFER_INPUT_X_INT(idx)                                    FRAMEBUFFER_INPUT_INT(idx)`

<a id="mc-framebuffer-input-x-uint-l165"></a>
### Macro: `FRAMEBUFFER_INPUT_X_UINT`

- line: 165
- snippet: `#define FRAMEBUFFER_INPUT_X_UINT(idx)                                   FRAMEBUFFER_INPUT_UINT(idx)`

<a id="mc-load-framebuffer-x-input-l166"></a>
### Macro: `LOAD_FRAMEBUFFER_X_INPUT`

- line: 166
- snippet: `#define LOAD_FRAMEBUFFER_X_INPUT(idx, v2fname)                          LOAD_FRAMEBUFFER_INPUT(idx, v2fname)`

<a id="mc-load-framebuffer-input-x-l167"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT_X`

- line: 167
- snippet: `#define LOAD_FRAMEBUFFER_INPUT_X(idx, v2fname)                          LOAD_FRAMEBUFFER_X_INPUT(idx, v2fname)`

<a id="mc-framebuffer-input-x-half-ms-l169"></a>
### Macro: `FRAMEBUFFER_INPUT_X_HALF_MS`

- line: 169
- snippet: `#define FRAMEBUFFER_INPUT_X_HALF_MS(idx)                                FRAMEBUFFER_INPUT_HALF_MS(idx)`

<a id="mc-framebuffer-input-x-float-ms-l170"></a>
### Macro: `FRAMEBUFFER_INPUT_X_FLOAT_MS`

- line: 170
- snippet: `#define FRAMEBUFFER_INPUT_X_FLOAT_MS(idx)                               FRAMEBUFFER_INPUT_FLOAT_MS(idx)`

<a id="mc-framebuffer-input-x-int-ms-l171"></a>
### Macro: `FRAMEBUFFER_INPUT_X_INT_MS`

- line: 171
- snippet: `#define FRAMEBUFFER_INPUT_X_INT_MS(idx)                                 FRAMEBUFFER_INPUT_INT_MS(idx)`

<a id="mc-framebuffer-input-x-uint-ms-l172"></a>
### Macro: `FRAMEBUFFER_INPUT_X_UINT_MS`

- line: 172
- snippet: `#define FRAMEBUFFER_INPUT_X_UINT_MS(idx)                                FRAMEBUFFER_INPUT_UINT_MS(idx)`

<a id="mc-load-framebuffer-input-x-ms-l173"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT_X_MS`

- line: 173
- snippet: `#define LOAD_FRAMEBUFFER_INPUT_X_MS(idx, sampleIdx, v2fname)            LOAD_FRAMEBUFFER_INPUT_MS(idx, sampleIdx, v2fname)`

<a id="mc-load-texture2d-x-l175"></a>
### Macro: `LOAD_TEXTURE2D_X`

- line: 175
- snippet: `#define LOAD_TEXTURE2D_X(textureName, unCoord2)                         LOAD_TEXTURE2D(textureName, unCoord2)`

<a id="mc-load-texture2d-x-msaa-l176"></a>
### Macro: `LOAD_TEXTURE2D_X_MSAA`

- line: 176
- snippet: `#define LOAD_TEXTURE2D_X_MSAA(textureName, unCoord2, sampleIndex)       LOAD_TEXTURE2D_MSAA(textureName, unCoord2, sampleIndex)`

<a id="mc-load-texture2d-x-lod-l177"></a>
### Macro: `LOAD_TEXTURE2D_X_LOD`

- line: 177
- snippet: `#define LOAD_TEXTURE2D_X_LOD(textureName, unCoord2, lod)                LOAD_TEXTURE2D_LOD(textureName, unCoord2, lod)`

<a id="mc-sample-texture2d-x-l178"></a>
### Macro: `SAMPLE_TEXTURE2D_X`

- line: 178
- snippet: `#define SAMPLE_TEXTURE2D_X(textureName, samplerName, coord2)            SAMPLE_TEXTURE2D(textureName, samplerName, coord2)`

<a id="mc-sample-texture2d-x-lod-l179"></a>
### Macro: `SAMPLE_TEXTURE2D_X_LOD`

- line: 179
- snippet: `#define SAMPLE_TEXTURE2D_X_LOD(textureName, samplerName, coord2, lod)   SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod)`

<a id="mc-gather-texture2d-x-l180"></a>
### Macro: `GATHER_TEXTURE2D_X`

- line: 180
- snippet: `#define GATHER_TEXTURE2D_X(textureName, samplerName, coord2)            GATHER_TEXTURE2D(textureName, samplerName, coord2)`

<a id="mc-gather-red-texture2d-x-l181"></a>
### Macro: `GATHER_RED_TEXTURE2D_X`

- line: 181
- snippet: `#define GATHER_RED_TEXTURE2D_X(textureName, samplerName, coord2)        GATHER_RED_TEXTURE2D(textureName, samplerName, coord2)`

<a id="mc-gather-green-texture2d-x-l182"></a>
### Macro: `GATHER_GREEN_TEXTURE2D_X`

- line: 182
- snippet: `#define GATHER_GREEN_TEXTURE2D_X(textureName, samplerName, coord2)      GATHER_GREEN_TEXTURE2D(textureName, samplerName, coord2)`

<a id="mc-gather-blue-texture2d-x-l183"></a>
### Macro: `GATHER_BLUE_TEXTURE2D_X`

- line: 183
- snippet: `#define GATHER_BLUE_TEXTURE2D_X(textureName, samplerName, coord2)       GATHER_BLUE_TEXTURE2D(textureName, samplerName, coord2)`

<a id="mc-gather-alpha-texture2d-x-l184"></a>
### Macro: `GATHER_ALPHA_TEXTURE2D_X`

- line: 184
- snippet: `#define GATHER_ALPHA_TEXTURE2D_X(textureName, samplerName, coord2)      GATHER_ALPHA_TEXTURE2D(textureName, samplerName, coord2)`

<a id="mc-sample-texture2d-l197"></a>
### Macro: `SAMPLE_TEXTURE2D`

- line: 197
- snippet: `#define SAMPLE_TEXTURE2D(textureName, samplerName, coord2) \`

<a id="mc-sample-texture2d-bias-l202"></a>
### Macro: `SAMPLE_TEXTURE2D_BIAS`

- line: 202
- snippet: `#define SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2, bias) \`

<a id="mc-sample-texture2d-grad-l210"></a>
### Macro: `SAMPLE_TEXTURE2D_GRAD`

- line: 210
- snippet: `#define SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, dpdx, dpdy) \`

<a id="mc-sample-texture2d-array-l218"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY`

- line: 218
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index) \`

<a id="mc-sample-texture2d-array-bias-l223"></a>
### Macro: `SAMPLE_TEXTURE2D_ARRAY_BIAS`

- line: 223
- snippet: `#define SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, bias) \`

<a id="mc-sample-texturecube-l231"></a>
### Macro: `SAMPLE_TEXTURECUBE`

- line: 231
- snippet: `#define SAMPLE_TEXTURECUBE(textureName, samplerName, coord3) \`

<a id="mc-sample-texturecube-bias-l236"></a>
### Macro: `SAMPLE_TEXTURECUBE_BIAS`

- line: 236
- snippet: `#define SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, bias) \`

<a id="mc-sample-texturecube-array-l245"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY`

- line: 245
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)\`

<a id="mc-sample-texturecube-array-bias-l251"></a>
### Macro: `SAMPLE_TEXTURECUBE_ARRAY_BIAS`

- line: 251
- snippet: `#define SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)\`

<a id="mc-vt-global-mip-bias-multiplier-l256"></a>
### Macro: `VT_GLOBAL_MIP_BIAS_MULTIPLIER`

- line: 256
- snippet: `#define VT_GLOBAL_MIP_BIAS_MULTIPLIER (_GlobalMipBias.y)`

<a id="st-vertexpositioninputs-l259"></a>
### Struct: `VertexPositionInputs`

- line: 259
- snippet: `struct VertexPositionInputs`

<a id="st-vertexnormalinputs-l267"></a>
### Struct: `VertexNormalInputs`

- line: 267
- snippet: `struct VertexNormalInputs`

## Code

```hlsl
#ifndef UNIVERSAL_PIPELINE_CORE_INCLUDED
#define UNIVERSAL_PIPELINE_CORE_INCLUDED

// VT is not supported in URP (for now) this ensures any shaders using the VT
// node work by falling to regular texture sampling.
#define FORCE_VIRTUAL_TEXTURING_OFF 1

// _FORWARD_PLUS keyword deprecated in 6.1
// We will emit a warning and define _CLUSTER_LIGHT_LOOP for backwards compatibility.
// This block will be removed in a future release.
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/ForwardPlusKeyword.deprecated.hlsl"

#if defined(_CLUSTER_LIGHT_LOOP)
#define USE_CLUSTER_LIGHT_LOOP 1
#else
#define USE_CLUSTER_LIGHT_LOOP 0
#endif

#if USE_CLUSTER_LIGHT_LOOP
#define _ADDITIONAL_LIGHTS 1
#undef _ADDITIONAL_LIGHTS_VERTEX
#endif

#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Packing.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Version.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/GlobalSamplers.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Input.hlsl"

#if UNITY_REVERSED_Z
    // TODO: workaround. There's a bug where SHADER_API_GL_CORE gets erroneously defined on switch.
    #if (defined(SHADER_API_GLCORE) && !defined(SHADER_API_SWITCH) && !defined(SHADER_API_SWITCH2)) || defined(SHADER_API_GLES3)
        //GL with reversed z => z clip range is [near, -far] -> remapping to [0, far]
        #define UNITY_Z_0_FAR_FROM_CLIPSPACE(coord) max((coord - _ProjectionParams.y)/(-_ProjectionParams.z-_ProjectionParams.y)*_ProjectionParams.z, 0)
    #else
        //D3d with reversed Z => z clip range is [near, 0] -> remapping to [0, far]
        //max is required to protect ourselves from near plane not being correct/meaningful in case of oblique matrices.
        #define UNITY_Z_0_FAR_FROM_CLIPSPACE(coord) max(((1.0-(coord)/_ProjectionParams.y)*_ProjectionParams.z),0)
    #endif
#elif UNITY_UV_STARTS_AT_TOP
    //D3d without reversed z => z clip range is [0, far] -> nothing to do
    #define UNITY_Z_0_FAR_FROM_CLIPSPACE(coord) (coord)
#else
    //Opengl => z clip range is [-near, far] -> remapping to [0, far]
    #define UNITY_Z_0_FAR_FROM_CLIPSPACE(coord) max(((coord + _ProjectionParams.y)/(_ProjectionParams.z+_ProjectionParams.y))*_ProjectionParams.z, 0)
#endif

// Stereo-related bits
#if defined(UNITY_STEREO_INSTANCING_ENABLED) || defined(UNITY_STEREO_MULTIVIEW_ENABLED)

    #define SLICE_ARRAY_INDEX   unity_StereoEyeIndex

    #define TEXTURE2D_X(textureName)                                        TEXTURE2D_ARRAY(textureName)
    #define TYPED_TEXTURE2D_X(type, textureName)                            TYPED_TEXTURE2D_ARRAY(type, textureName)
    #define TEXTURE2D_X_PARAM(textureName, samplerName)                     TEXTURE2D_ARRAY_PARAM(textureName, samplerName)
    #define TEXTURE2D_X_ARGS(textureName, samplerName)                      TEXTURE2D_ARRAY_ARGS(textureName, samplerName)
    #define TEXTURE2D_X_HALF(textureName)                                   TEXTURE2D_ARRAY_HALF(textureName)
    #define TEXTURE2D_X_FLOAT(textureName)                                  TEXTURE2D_ARRAY_FLOAT(textureName)

    // We need to redeclare these macros for XR reasons to actually utilise the Texture2DArrays
    // TODO: add MSAA support, which is not being used anywhere in URP at the moment
    #undef FRAMEBUFFER_INPUT_X_HALF
    #undef FRAMEBUFFER_INPUT_X_FLOAT
    #undef FRAMEBUFFER_INPUT_X_INT
    #undef FRAMEBUFFER_INPUT_X_UINT
    #undef LOAD_FRAMEBUFFER_X_INPUT
    #undef LOAD_FRAMEBUFFER_INPUT_X
    #undef FRAMEBUFFER_INPUT_X_HALF_MS
    #undef FRAMEBUFFER_INPUT_X_FLOAT_MS
    #undef FRAMEBUFFER_INPUT_X_INT_MS
    #undef FRAMEBUFFER_INPUT_X_UINT_MS
    #undef LOAD_FRAMEBUFFER_INPUT_X_MS

    #if defined(SHADER_API_METAL) && defined(UNITY_NEEDS_RENDERPASS_FBFETCH_FALLBACK)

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

        #define LOAD_FRAMEBUFFER_X_INPUT(idx, v2fname)                      ReadFBInput_##idx(hlslcc_fbfetch_##idx, uint2(v2fname.xy))

        #define LOAD_FRAMEBUFFER_INPUT_X(idx, v2fname)                      LOAD_FRAMEBUFFER_X_INPUT(idx, v2fname)

        #define FRAMEBUFFER_INPUT_X_FLOAT_MS(idx)                           cbuffer hlslcc_SubpassInput_F_##idx { float4 hlslcc_fbinput_##idx[8]; bool hlslcc_fbfetch_##idx; }; \
                                                                            RENDERPASS_DECLARE_FALLBACK_MS_X(float4, idx)

        #define FRAMEBUFFER_INPUT_X_HALF_MS(idx)                            cbuffer hlslcc_SubpassInput_H_##idx { half4 hlslcc_fbinput_##idx[8]; bool hlslcc_fbfetch_##idx; };  \
                                                                            RENDERPASS_DECLARE_FALLBACK_MS_X(half4, idx)

        #define FRAMEBUFFER_INPUT_X_INT_MS(idx)                             cbuffer hlslcc_SubpassInput_I_##idx { int4 hlslcc_fbinput_##idx[8]; bool hlslcc_fbfetch_##idx; };   \
                                                                            RENDERPASS_DECLARE_FALLBACK_MS_X(int4, idx)

        #define FRAMEBUFFER_INPUT_X_UINT_MS(idx)                            cbuffer hlslcc_SubpassInput_U_##idx { uint4 hlslcc_fbinput_##idx[8]; bool hlslcc_fbfetch_##idx; };  \
                                                                            RENDERPASS_DECLARE_FALLBACK_MS(uint4, idx)

        #define LOAD_FRAMEBUFFER_INPUT_X_MS(idx, sampleIdx, v2fname)        ReadFBInput_##idx(hlslcc_fbfetch_##idx, uint2(v2fname.xy), sampleIdx)

    #elif !defined(PLATFORM_SUPPORTS_NATIVE_RENDERPASS)
        #define FRAMEBUFFER_INPUT_X_HALF(idx)                               TEXTURE2D_X_HALF(_UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize
        #define FRAMEBUFFER_INPUT_X_FLOAT(idx)                              TEXTURE2D_X_FLOAT(_UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize
        #define FRAMEBUFFER_INPUT_X_INT(idx)                                TYPED_TEXTURE2D_X(int4, _UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize
        #define FRAMEBUFFER_INPUT_X_UINT(idx)                               TYPED_TEXTURE2D_X(uint4, _UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize
        #define LOAD_FRAMEBUFFER_X_INPUT(idx, v2fname)                      LOAD_TEXTURE2D_ARRAY(_UnityFBInput##idx, v2fname.xy, SLICE_ARRAY_INDEX)
        #define LOAD_FRAMEBUFFER_INPUT_X(idx, v2fname)                      LOAD_FRAMEBUFFER_X_INPUT(idx, v2fname)

        #define FRAMEBUFFER_INPUT_X_HALF_MS(idx)                            Texture2DMSArray<float4> _UnityFBInput##idx; float4 _UnityFBInput##idx##_TexelSize
        #define FRAMEBUFFER_INPUT_X_FLOAT_MS(idx)                           Texture2DMSArray<float4> _UnityFBInput##idx; float4 _UnityFBInput##idx##_TexelSize
        #define FRAMEBUFFER_INPUT_X_INT_MS(idx)                             Texture2DMSArray<int4> _UnityFBInput##idx; float4 _UnityFBInput##idx##_TexelSize
        #define FRAMEBUFFER_INPUT_X_UINT_MS(idx)                            Texture2DMSArray<uint4> _UnityFBInput##idx; float4 _UnityFBInput##idx##_TexelSize
        #define LOAD_FRAMEBUFFER_INPUT_X_MS(idx, sampleIdx, v2fname)        LOAD_TEXTURE2D_ARRAY_MSAA(_UnityFBInput##idx, v2fname.xy, SLICE_ARRAY_INDEX, sampleIdx)
    #else
        #define FRAMEBUFFER_INPUT_X_HALF(idx)                               FRAMEBUFFER_INPUT_HALF(idx)
        #define FRAMEBUFFER_INPUT_X_FLOAT(idx)                              FRAMEBUFFER_INPUT_FLOAT(idx)
        #define FRAMEBUFFER_INPUT_X_INT(idx)                                FRAMEBUFFER_INPUT_INT(idx)
        #define FRAMEBUFFER_INPUT_X_UINT(idx)                               FRAMEBUFFER_INPUT_UINT(idx)
        #define LOAD_FRAMEBUFFER_X_INPUT(idx, v2fname)                      LOAD_FRAMEBUFFER_INPUT(idx, v2fname)
        #define LOAD_FRAMEBUFFER_INPUT_X(idx, v2fname)                      LOAD_FRAMEBUFFER_X_INPUT(idx, v2fname)

        #define FRAMEBUFFER_INPUT_X_HALF_MS(idx)                            FRAMEBUFFER_INPUT_HALF_MS(idx)
        #define FRAMEBUFFER_INPUT_X_FLOAT_MS(idx)                           FRAMEBUFFER_INPUT_FLOAT_MS(idx)
        #define FRAMEBUFFER_INPUT_X_INT_MS(idx)                             FRAMEBUFFER_INPUT_INT_MS(idx)
        #define FRAMEBUFFER_INPUT_X_UINT_MS(idx)                            FRAMEBUFFER_INPUT_UINT_MS(idx)
        #define LOAD_FRAMEBUFFER_INPUT_X_MS(idx, sampleIdx, v2fname)        LOAD_FRAMEBUFFER_INPUT_MS(idx, sampleIdx, v2fname)
    #endif

    #define LOAD_TEXTURE2D_X(textureName, unCoord2)                         LOAD_TEXTURE2D_ARRAY(textureName, unCoord2, SLICE_ARRAY_INDEX)
    #define LOAD_TEXTURE2D_X_MSAA(textureName, unCoord2, sampleIndex)       LOAD_TEXTURE2D_ARRAY_MSAA(textureName, unCoord2, SLICE_ARRAY_INDEX, sampleIndex)
    #define LOAD_TEXTURE2D_X_LOD(textureName, unCoord2, lod)                LOAD_TEXTURE2D_ARRAY_LOD(textureName, unCoord2, SLICE_ARRAY_INDEX, lod)
    #define SAMPLE_TEXTURE2D_X(textureName, samplerName, coord2)            SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, SLICE_ARRAY_INDEX)
    #define SAMPLE_TEXTURE2D_X_LOD(textureName, samplerName, coord2, lod)   SAMPLE_TEXTURE2D_ARRAY_LOD(textureName, samplerName, coord2, SLICE_ARRAY_INDEX, lod)
    #define GATHER_TEXTURE2D_X(textureName, samplerName, coord2)            GATHER_TEXTURE2D_ARRAY(textureName, samplerName, coord2, SLICE_ARRAY_INDEX)
    #define GATHER_RED_TEXTURE2D_X(textureName, samplerName, coord2)        GATHER_RED_TEXTURE2D(textureName, samplerName, float3(coord2, SLICE_ARRAY_INDEX))
    #define GATHER_GREEN_TEXTURE2D_X(textureName, samplerName, coord2)      GATHER_GREEN_TEXTURE2D(textureName, samplerName, float3(coord2, SLICE_ARRAY_INDEX))
    #define GATHER_BLUE_TEXTURE2D_X(textureName, samplerName, coord2)       GATHER_BLUE_TEXTURE2D(textureName, samplerName, float3(coord2, SLICE_ARRAY_INDEX))
    #define GATHER_ALPHA_TEXTURE2D_X(textureName, samplerName, coord2)      GATHER_ALPHA_TEXTURE2D(textureName, samplerName, float3(coord2, SLICE_ARRAY_INDEX))

#else
    #define SLICE_ARRAY_INDEX       0

    #define TEXTURE2D_X(textureName)                                        TEXTURE2D(textureName)
    #define TYPED_TEXTURE2D_X(type, textureName)                            TYPED_TEXTURE2D(type, textureName)
    #define TEXTURE2D_X_PARAM(textureName, samplerName)                     TEXTURE2D_PARAM(textureName, samplerName)
    #define TEXTURE2D_X_ARGS(textureName, samplerName)                      TEXTURE2D_ARGS(textureName, samplerName)
    #define TEXTURE2D_X_HALF(textureName)                                   TEXTURE2D_HALF(textureName)
    #define TEXTURE2D_X_FLOAT(textureName)                                  TEXTURE2D_FLOAT(textureName)

    #define FRAMEBUFFER_INPUT_X_HALF(idx)                                   FRAMEBUFFER_INPUT_HALF(idx)
    #define FRAMEBUFFER_INPUT_X_FLOAT(idx)                                  FRAMEBUFFER_INPUT_FLOAT(idx)
    #define FRAMEBUFFER_INPUT_X_INT(idx)                                    FRAMEBUFFER_INPUT_INT(idx)
    #define FRAMEBUFFER_INPUT_X_UINT(idx)                                   FRAMEBUFFER_INPUT_UINT(idx)
    #define LOAD_FRAMEBUFFER_X_INPUT(idx, v2fname)                          LOAD_FRAMEBUFFER_INPUT(idx, v2fname)
    #define LOAD_FRAMEBUFFER_INPUT_X(idx, v2fname)                          LOAD_FRAMEBUFFER_X_INPUT(idx, v2fname)

    #define FRAMEBUFFER_INPUT_X_HALF_MS(idx)                                FRAMEBUFFER_INPUT_HALF_MS(idx)
    #define FRAMEBUFFER_INPUT_X_FLOAT_MS(idx)                               FRAMEBUFFER_INPUT_FLOAT_MS(idx)
    #define FRAMEBUFFER_INPUT_X_INT_MS(idx)                                 FRAMEBUFFER_INPUT_INT_MS(idx)
    #define FRAMEBUFFER_INPUT_X_UINT_MS(idx)                                FRAMEBUFFER_INPUT_UINT_MS(idx)
    #define LOAD_FRAMEBUFFER_INPUT_X_MS(idx, sampleIdx, v2fname)            LOAD_FRAMEBUFFER_INPUT_MS(idx, sampleIdx, v2fname)

    #define LOAD_TEXTURE2D_X(textureName, unCoord2)                         LOAD_TEXTURE2D(textureName, unCoord2)
    #define LOAD_TEXTURE2D_X_MSAA(textureName, unCoord2, sampleIndex)       LOAD_TEXTURE2D_MSAA(textureName, unCoord2, sampleIndex)
    #define LOAD_TEXTURE2D_X_LOD(textureName, unCoord2, lod)                LOAD_TEXTURE2D_LOD(textureName, unCoord2, lod)
    #define SAMPLE_TEXTURE2D_X(textureName, samplerName, coord2)            SAMPLE_TEXTURE2D(textureName, samplerName, coord2)
    #define SAMPLE_TEXTURE2D_X_LOD(textureName, samplerName, coord2, lod)   SAMPLE_TEXTURE2D_LOD(textureName, samplerName, coord2, lod)
    #define GATHER_TEXTURE2D_X(textureName, samplerName, coord2)            GATHER_TEXTURE2D(textureName, samplerName, coord2)
    #define GATHER_RED_TEXTURE2D_X(textureName, samplerName, coord2)        GATHER_RED_TEXTURE2D(textureName, samplerName, coord2)
    #define GATHER_GREEN_TEXTURE2D_X(textureName, samplerName, coord2)      GATHER_GREEN_TEXTURE2D(textureName, samplerName, coord2)
    #define GATHER_BLUE_TEXTURE2D_X(textureName, samplerName, coord2)       GATHER_BLUE_TEXTURE2D(textureName, samplerName, coord2)
    #define GATHER_ALPHA_TEXTURE2D_X(textureName, samplerName, coord2)      GATHER_ALPHA_TEXTURE2D(textureName, samplerName, coord2)
#endif

///
/// Texture Sampling Macro Overrides for Scaling
///
/// When mip bias is supported by the underlying platform, the following section redefines all 2d texturing operations to support a global mip bias feature.
/// This feature is used to improve rendering quality when image scaling is active. It achieves this by adding a bias value to the standard mip lod calculation
/// which allows us to select the mip level based on the final image resolution rather than the current rendering resolution.

#ifdef PLATFORM_SAMPLE_TEXTURE2D_BIAS
    #ifdef  SAMPLE_TEXTURE2D
        #undef  SAMPLE_TEXTURE2D
        #define SAMPLE_TEXTURE2D(textureName, samplerName, coord2) \
            PLATFORM_SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2,  _GlobalMipBias.x)
    #endif
    #ifdef  SAMPLE_TEXTURE2D_BIAS
        #undef  SAMPLE_TEXTURE2D_BIAS
        #define SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2, bias) \
            PLATFORM_SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, coord2,  (bias + _GlobalMipBias.x))
    #endif
#endif

#ifdef PLATFORM_SAMPLE_TEXTURE2D_GRAD
    #ifdef  SAMPLE_TEXTURE2D_GRAD
        #undef  SAMPLE_TEXTURE2D_GRAD
        #define SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, dpdx, dpdy) \
            PLATFORM_SAMPLE_TEXTURE2D_GRAD(textureName, samplerName, coord2, (dpdx * _GlobalMipBias.y), (dpdy * _GlobalMipBias.y))
    #endif
#endif

#ifdef PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS
    #ifdef  SAMPLE_TEXTURE2D_ARRAY
        #undef  SAMPLE_TEXTURE2D_ARRAY
        #define SAMPLE_TEXTURE2D_ARRAY(textureName, samplerName, coord2, index) \
            PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, _GlobalMipBias.x)
    #endif
    #ifdef  SAMPLE_TEXTURE2D_ARRAY_BIAS
        #undef  SAMPLE_TEXTURE2D_ARRAY_BIAS
        #define SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, bias) \
            PLATFORM_SAMPLE_TEXTURE2D_ARRAY_BIAS(textureName, samplerName, coord2, index, (bias + _GlobalMipBias.x))
    #endif
#endif

#ifdef PLATFORM_SAMPLE_TEXTURECUBE_BIAS
    #ifdef  SAMPLE_TEXTURECUBE
        #undef  SAMPLE_TEXTURECUBE
        #define SAMPLE_TEXTURECUBE(textureName, samplerName, coord3) \
            PLATFORM_SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, _GlobalMipBias.x)
    #endif
    #ifdef  SAMPLE_TEXTURECUBE_BIAS
        #undef  SAMPLE_TEXTURECUBE_BIAS
        #define SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, bias) \
            PLATFORM_SAMPLE_TEXTURECUBE_BIAS(textureName, samplerName, coord3, (bias + _GlobalMipBias.x))
    #endif
#endif

#ifdef PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS

    #ifdef  SAMPLE_TEXTURECUBE_ARRAY
        #undef  SAMPLE_TEXTURECUBE_ARRAY
        #define SAMPLE_TEXTURECUBE_ARRAY(textureName, samplerName, coord3, index)\
            PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, _GlobalMipBias.x)
    #endif

    #ifdef  SAMPLE_TEXTURECUBE_ARRAY_BIAS
        #undef  SAMPLE_TEXTURECUBE_ARRAY_BIAS
        #define SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, bias)\
            PLATFORM_SAMPLE_TEXTURECUBE_ARRAY_BIAS(textureName, samplerName, coord3, index, (bias + _GlobalMipBias.x))
    #endif
#endif

#define VT_GLOBAL_MIP_BIAS_MULTIPLIER (_GlobalMipBias.y)

// Structs
struct VertexPositionInputs
{
    float3 positionWS; // World space position
    float3 positionVS; // View space position
    float4 positionCS; // Homogeneous clip space position
    float4 positionNDC;// Homogeneous normalized device coordinates
};

struct VertexNormalInputs
{
    real3 tangentWS;
    real3 bitangentWS;
    float3 normalWS;
};

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/ShaderVariablesFunctions.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Deprecated.hlsl"

#endif
```
