---
title: "(Generated Code) <CORE>/ShaderLibrary/UnityInstancing.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/UnityInstancing.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 504
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_INSTANCING_INCLUDED` | 2 | [go](#mc-unity-instancing-included-l2) |
| Macro | `UNITY_SUPPORT_INSTANCING` | 5 | [go](#mc-unity-support-instancing-l5) |
| Macro | `UNITY_SUPPORT_INSTANCING` | 9 | [go](#mc-unity-support-instancing-l9) |
| Macro | `UNITY_SUPPORT_STEREO_INSTANCING` | 13 | [go](#mc-unity-support-stereo-instancing-l13) |
| Macro | `UNITY_INSTANCING_SUPPORT_FLEXIBLE_ARRAY_SIZE` | 18 | [go](#mc-unity-instancing-support-flexible-array-size-l18) |
| Macro | `UNITY_INSTANCING_ENABLED` | 32 | [go](#mc-unity-instancing-enabled-l32) |
| Macro | `UNITY_PROCEDURAL_INSTANCING_ENABLED` | 35 | [go](#mc-unity-procedural-instancing-enabled-l35) |
| Macro | `UNITY_DOTS_INSTANCING_ENABLED` | 38 | [go](#mc-unity-dots-instancing-enabled-l38) |
| Macro | `UNITY_DOTS_INSTANCING_UNIFORM_BUFFER` | 42 | [go](#mc-unity-dots-instancing-uniform-buffer-l42) |
| Macro | `UNITY_STEREO_INSTANCING_ENABLED` | 47 | [go](#mc-unity-stereo-instancing-enabled-l47) |
| Macro | `UNITY_ANY_INSTANCING_ENABLED` | 51 | [go](#mc-unity-any-instancing-enabled-l51) |
| Macro | `UNITY_ANY_INSTANCING_ENABLED` | 53 | [go](#mc-unity-any-instancing-enabled-l53) |
| Macro | `UNITY_INSTANCING_CBUFFER_SCOPE_BEGIN` | 72 | [go](#mc-unity-instancing-cbuffer-scope-begin-l72) |
| Macro | `UNITY_INSTANCING_CBUFFER_SCOPE_END` | 73 | [go](#mc-unity-instancing-cbuffer-scope-end-l73) |
| Macro | `UNITY_INSTANCING_CBUFFER_SCOPE_BEGIN` | 75 | [go](#mc-unity-instancing-cbuffer-scope-begin-l75) |
| Macro | `UNITY_INSTANCING_CBUFFER_SCOPE_END` | 76 | [go](#mc-unity-instancing-cbuffer-scope-end-l76) |
| Macro | `DEFAULT_UNITY_VERTEX_INPUT_INSTANCE_ID` | 99 | [go](#mc-default-unity-vertex-input-instance-id-l99) |
| Macro | `UNITY_GET_INSTANCE_ID` | 100 | [go](#mc-unity-get-instance-id-l100) |
| Macro | `DEFAULT_UNITY_VERTEX_INPUT_INSTANCE_ID` | 103 | [go](#mc-default-unity-vertex-input-instance-id-l103) |
| Macro | `UNITY_GET_INSTANCE_ID` | 104 | [go](#mc-unity-get-instance-id-l104) |
| Macro | `DEFAULT_UNITY_VERTEX_INPUT_INSTANCE_ID` | 106 | [go](#mc-default-unity-vertex-input-instance-id-l106) |
| Macro | `UNITY_GET_INSTANCE_ID` | 107 | [go](#mc-unity-get-instance-id-l107) |
| Macro | `DEFAULT_UNITY_VERTEX_INPUT_INSTANCE_ID` | 112 | [go](#mc-default-unity-vertex-input-instance-id-l112) |
| Macro | `UNITY_VERTEX_INPUT_INSTANCE_ID` | 116 | [go](#mc-unity-vertex-input-instance-id-l116) |
| Macro | `DEFAULT_UNITY_VERTEX_OUTPUT_STEREO` | 127 | [go](#mc-default-unity-vertex-output-stereo-l127) |
| Macro | `DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO` | 128 | [go](#mc-default-unity-initialize-vertex-output-stereo-l128) |
| Macro | `DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO` | 129 | [go](#mc-default-unity-transfer-vertex-output-stereo-l129) |
| Macro | `DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX` | 130 | [go](#mc-default-unity-setup-stereo-eye-index-post-vertex-l130) |
| Macro | `DEFAULT_UNITY_VERTEX_OUTPUT_STEREO` | 135 | [go](#mc-default-unity-vertex-output-stereo-l135) |
| Macro | `DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO` | 136 | [go](#mc-default-unity-initialize-vertex-output-stereo-l136) |
| Macro | `DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO` | 137 | [go](#mc-default-unity-transfer-vertex-output-stereo-l137) |
| Macro | `DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX` | 138 | [go](#mc-default-unity-setup-stereo-eye-index-post-vertex-l138) |
| Macro | `DEFAULT_UNITY_VERTEX_OUTPUT_STEREO` | 140 | [go](#mc-default-unity-vertex-output-stereo-l140) |
| Macro | `DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO` | 141 | [go](#mc-default-unity-initialize-vertex-output-stereo-l141) |
| Macro | `DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO` | 142 | [go](#mc-default-unity-transfer-vertex-output-stereo-l142) |
| Macro | `DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX` | 143 | [go](#mc-default-unity-setup-stereo-eye-index-post-vertex-l143) |
| Macro | `DEFAULT_UNITY_VERTEX_OUTPUT_STEREO` | 146 | [go](#mc-default-unity-vertex-output-stereo-l146) |
| Macro | `DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO` | 147 | [go](#mc-default-unity-initialize-vertex-output-stereo-l147) |
| Macro | `DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO` | 148 | [go](#mc-default-unity-transfer-vertex-output-stereo-l148) |
| Macro | `DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX` | 149 | [go](#mc-default-unity-setup-stereo-eye-index-post-vertex-l149) |
| Macro | `DEFAULT_UNITY_VERTEX_OUTPUT_STEREO` | 153 | [go](#mc-default-unity-vertex-output-stereo-l153) |
| Macro | `DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO` | 154 | [go](#mc-default-unity-initialize-vertex-output-stereo-l154) |
| Macro | `DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO` | 155 | [go](#mc-default-unity-transfer-vertex-output-stereo-l155) |
| Macro | `DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX` | 157 | [go](#mc-default-unity-setup-stereo-eye-index-post-vertex-l157) |
| Macro | `DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX` | 159 | [go](#mc-default-unity-setup-stereo-eye-index-post-vertex-l159) |
| Macro | `DEFAULT_UNITY_VERTEX_OUTPUT_STEREO` | 162 | [go](#mc-default-unity-vertex-output-stereo-l162) |
| Macro | `DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO` | 163 | [go](#mc-default-unity-initialize-vertex-output-stereo-l163) |
| Macro | `DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO` | 164 | [go](#mc-default-unity-transfer-vertex-output-stereo-l164) |
| Macro | `DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX` | 165 | [go](#mc-default-unity-setup-stereo-eye-index-post-vertex-l165) |
| Macro | `UNITY_VERTEX_OUTPUT_STEREO` | 170 | [go](#mc-unity-vertex-output-stereo-l170) |
| Macro | `UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO` | 173 | [go](#mc-unity-initialize-vertex-output-stereo-l173) |
| Macro | `UNITY_TRANSFER_VERTEX_OUTPUT_STEREO` | 176 | [go](#mc-unity-transfer-vertex-output-stereo-l176) |
| Macro | `UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX` | 179 | [go](#mc-unity-setup-stereo-eye-index-post-vertex-l179) |
| Function | `UnitySetupInstanceID` | 189 | [go](#fn-unitysetupinstanceid-l189) |
| Macro | `DEFAULT_UNITY_SETUP_INSTANCE_ID` | 230 | [go](#mc-default-unity-setup-instance-id-l230) |
| Macro | `DEFAULT_UNITY_SETUP_INSTANCE_ID` | 233 | [go](#mc-default-unity-setup-instance-id-l233) |
| Macro | `DEFAULT_UNITY_SETUP_INSTANCE_ID` | 235 | [go](#mc-default-unity-setup-instance-id-l235) |
| Macro | `UNITY_TRANSFER_INSTANCE_ID` | 237 | [go](#mc-unity-transfer-instance-id-l237) |
| Macro | `DEFAULT_UNITY_SETUP_INSTANCE_ID` | 239 | [go](#mc-default-unity-setup-instance-id-l239) |
| Macro | `UNITY_TRANSFER_INSTANCE_ID` | 240 | [go](#mc-unity-transfer-instance-id-l240) |
| Macro | `DEFAULT_UNITY_SETUP_INSTANCE_ID` | 242 | [go](#mc-default-unity-setup-instance-id-l242) |
| Macro | `UNITY_TRANSFER_INSTANCE_ID` | 243 | [go](#mc-unity-transfer-instance-id-l243) |
| Macro | `UNITY_SETUP_INSTANCE_ID` | 248 | [go](#mc-unity-setup-instance-id-l248) |
| Macro | `UNITY_SETUP_INSTANCE_ID` | 250 | [go](#mc-unity-setup-instance-id-l250) |
| Macro | `UNITY_INSTANCED_ARRAY_SIZE` | 259 | [go](#mc-unity-instanced-array-size-l259) |
| Macro | `UNITY_INSTANCED_ARRAY_SIZE` | 261 | [go](#mc-unity-instanced-array-size-l261) |
| Macro | `UNITY_INSTANCED_ARRAY_SIZE` | 263 | [go](#mc-unity-instanced-array-size-l263) |
| Macro | `UNITY_INSTANCED_ARRAY_SIZE` | 266 | [go](#mc-unity-instanced-array-size-l266) |
| Macro | `UNITY_INSTANCED_ARRAY_SIZE` | 268 | [go](#mc-unity-instanced-array-size-l268) |
| Macro | `UNITY_INSTANCING_BUFFER_START` | 273 | [go](#mc-unity-instancing-buffer-start-l273) |
| Macro | `UNITY_INSTANCING_BUFFER_END` | 274 | [go](#mc-unity-instancing-buffer-end-l274) |
| Macro | `UNITY_DEFINE_INSTANCED_PROP` | 275 | [go](#mc-unity-define-instanced-prop-l275) |
| Macro | `UNITY_ACCESS_INSTANCED_PROP` | 276 | [go](#mc-unity-access-instanced-prop-l276) |
| Macro | `UNITY_SETUP_INSTANCE_ID` | 281 | [go](#mc-unity-setup-instance-id-l281) |
| Macro | `UNITY_INSTANCING_BUFFER_START` | 292 | [go](#mc-unity-instancing-buffer-start-l292) |
| Macro | `UNITY_INSTANCING_BUFFER_END` | 293 | [go](#mc-unity-instancing-buffer-end-l293) |
| Macro | `UNITY_DEFINE_INSTANCED_PROP` | 294 | [go](#mc-unity-define-instanced-prop-l294) |
| Macro | `UNITY_ACCESS_INSTANCED_PROP` | 295 | [go](#mc-unity-access-instanced-prop-l295) |
| Macro | `UNITY_INSTANCING_BUFFER_START` | 297 | [go](#mc-unity-instancing-buffer-start-l297) |
| Macro | `UNITY_INSTANCING_BUFFER_END` | 298 | [go](#mc-unity-instancing-buffer-end-l298) |
| Macro | `UNITY_DEFINE_INSTANCED_PROP` | 299 | [go](#mc-unity-define-instanced-prop-l299) |
| Macro | `UNITY_ACCESS_INSTANCED_PROP` | 300 | [go](#mc-unity-access-instanced-prop-l300) |
| Macro | `UNITY_DOTS_INSTANCING_START` | 303 | [go](#mc-unity-dots-instancing-start-l303) |
| Macro | `UNITY_DOTS_INSTANCING_END` | 304 | [go](#mc-unity-dots-instancing-end-l304) |
| Macro | `UNITY_DOTS_INSTANCED_PROP` | 305 | [go](#mc-unity-dots-instanced-prop-l305) |
| Macro | `UNITY_ACCESS_DOTS_INSTANCED_PROP` | 307 | [go](#mc-unity-access-dots-instanced-prop-l307) |
| Macro | `UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP` | 308 | [go](#mc-unity-access-dots-and-traditional-instanced-prop-l308) |
| Macro | `UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT` | 310 | [go](#mc-unity-access-dots-instanced-prop-with-default-l310) |
| Macro | `UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP_WITH_DEFAULT` | 311 | [go](#mc-unity-access-dots-and-traditional-instanced-prop-with-default-l311) |
| Macro | `UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_CUSTOM_DEFAULT` | 313 | [go](#mc-unity-access-dots-instanced-prop-with-custom-default-l313) |
| Macro | `UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP_WITH_CUSTOM_DEFAULT` | 314 | [go](#mc-unity-access-dots-and-traditional-instanced-prop-with-custom-default-l314) |
| Macro | `UNITY_WORLDTOOBJECTARRAY_CB` | 319 | [go](#mc-unity-worldtoobjectarray-cb-l319) |
| Macro | `UNITY_WORLDTOOBJECTARRAY_CB` | 321 | [go](#mc-unity-worldtoobjectarray-cb-l321) |
| Macro | `UNITY_USE_LODFADE_ARRAY` | 325 | [go](#mc-unity-use-lodfade-array-l325) |
| Macro | `UNITY_USE_RENDERINGLAYER_ARRAY` | 329 | [go](#mc-unity-use-renderinglayer-array-l329) |
| Macro | `UNITY_USE_LIGHTMAPST_ARRAY` | 334 | [go](#mc-unity-use-lightmapst-array-l334) |
| Macro | `UNITY_USE_DYNAMICLIGHTMAPST_ARRAY` | 337 | [go](#mc-unity-use-dynamiclightmapst-array-l337) |
| Macro | `UNITY_USE_RENDERER_BOUNDS` | 342 | [go](#mc-unity-use-renderer-bounds-l342) |
| Macro | `UNITY_USE_SHCOEFFS_ARRAYS` | 347 | [go](#mc-unity-use-shcoeffs-arrays-l347) |
| Macro | `UNITY_USE_PROBESOCCLUSION_ARRAY` | 350 | [go](#mc-unity-use-probesocclusion-array-l350) |
| Macro | `unity_LODFade` | 364 | [go](#mc-unity-lodfade-l364) |
| Macro | `unity_RenderingLayer` | 368 | [go](#mc-unity-renderinglayer-l368) |
| Macro | `unity_RendererUserValue` | 370 | [go](#mc-unity-rendereruservalue-l370) |
| Macro | `unity_LODFade` | 380 | [go](#mc-unity-lodfade-l380) |
| Macro | `unity_RenderingLayer` | 384 | [go](#mc-unity-renderinglayer-l384) |
| Macro | `unity_RendererUserValue` | 386 | [go](#mc-unity-rendereruservalue-l386) |
| Macro | `unity_RendererBounds_Min` | 391 | [go](#mc-unity-rendererbounds-min-l391) |
| Macro | `unity_RendererBounds_Max` | 392 | [go](#mc-unity-rendererbounds-max-l392) |
| Macro | `unity_LightmapST` | 400 | [go](#mc-unity-lightmapst-l400) |
| Macro | `unity_DynamicLightmapST` | 404 | [go](#mc-unity-dynamiclightmapst-l404) |
| Macro | `unity_SHAr` | 414 | [go](#mc-unity-shar-l414) |
| Macro | `unity_SHAg` | 415 | [go](#mc-unity-shag-l415) |
| Macro | `unity_SHAb` | 416 | [go](#mc-unity-shab-l416) |
| Macro | `unity_SHBr` | 417 | [go](#mc-unity-shbr-l417) |
| Macro | `unity_SHBg` | 418 | [go](#mc-unity-shbg-l418) |
| Macro | `unity_SHBb` | 419 | [go](#mc-unity-shbb-l419) |
| Macro | `unity_SHC` | 420 | [go](#mc-unity-shc-l420) |
| Macro | `unity_ProbesOcclusion` | 424 | [go](#mc-unity-probesocclusion-l424) |
| Macro | `UNITY_DOTS_MATRIX_M` | 440 | [go](#mc-unity-dots-matrix-m-l440) |
| Macro | `UNITY_DOTS_MATRIX_I_M` | 441 | [go](#mc-unity-dots-matrix-i-m-l441) |
| Macro | `UNITY_DOTS_PREV_MATRIX_M` | 442 | [go](#mc-unity-dots-prev-matrix-m-l442) |
| Macro | `UNITY_DOTS_PREV_MATRIX_I_M` | 443 | [go](#mc-unity-dots-prev-matrix-i-m-l443) |
| Macro | `UNITY_MATRIX_M` | 446 | [go](#mc-unity-matrix-m-l446) |
| Macro | `UNITY_MATRIX_I_M` | 447 | [go](#mc-unity-matrix-i-m-l447) |
| Macro | `UNITY_PREV_MATRIX_M` | 448 | [go](#mc-unity-prev-matrix-m-l448) |
| Macro | `UNITY_PREV_MATRIX_I_M` | 449 | [go](#mc-unity-prev-matrix-i-m-l449) |
| Macro | `UNITY_MATRIX_M` | 451 | [go](#mc-unity-matrix-m-l451) |
| Macro | `UNITY_MATRIX_I_M` | 452 | [go](#mc-unity-matrix-i-m-l452) |
| Macro | `UNITY_PREV_MATRIX_M` | 453 | [go](#mc-unity-prev-matrix-m-l453) |
| Macro | `UNITY_PREV_MATRIX_I_M` | 454 | [go](#mc-unity-prev-matrix-i-m-l454) |
| Macro | `UNITY_BUILTINS_WITH_WORLDTOOBJECTARRAY` | 467 | [go](#mc-unity-builtins-with-worldtoobjectarray-l467) |
| Macro | `UNITY_BUILTINS_WITH_WORLDTOOBJECTARRAY` | 469 | [go](#mc-unity-builtins-with-worldtoobjectarray-l469) |
| Macro | `UNITY_MATRIX_M` | 473 | [go](#mc-unity-matrix-m-l473) |
| Macro | `UNITY_MATRIX_I_M` | 474 | [go](#mc-unity-matrix-i-m-l474) |
| Macro | `UNITY_PREV_MATRIX_M` | 475 | [go](#mc-unity-prev-matrix-m-l475) |
| Macro | `UNITY_PREV_MATRIX_I_M` | 476 | [go](#mc-unity-prev-matrix-i-m-l476) |
| Macro | `UNITY_MATRIX_M` | 478 | [go](#mc-unity-matrix-m-l478) |
| Macro | `UNITY_MATRIX_I_M` | 479 | [go](#mc-unity-matrix-i-m-l479) |
| Macro | `UNITY_PREV_MATRIX_M` | 480 | [go](#mc-unity-prev-matrix-m-l480) |
| Macro | `UNITY_PREV_MATRIX_I_M` | 481 | [go](#mc-unity-prev-matrix-i-m-l481) |
| Macro | `UNITY_INSTANCING_BUFFER_START` | 491 | [go](#mc-unity-instancing-buffer-start-l491) |
| Macro | `UNITY_INSTANCING_BUFFER_END` | 492 | [go](#mc-unity-instancing-buffer-end-l492) |
| Macro | `UNITY_DEFINE_INSTANCED_PROP` | 493 | [go](#mc-unity-define-instanced-prop-l493) |
| Macro | `UNITY_INSTANCING_BUFFER_START` | 495 | [go](#mc-unity-instancing-buffer-start-l495) |
| Macro | `UNITY_INSTANCING_BUFFER_END` | 496 | [go](#mc-unity-instancing-buffer-end-l496) |
| Macro | `UNITY_DEFINE_INSTANCED_PROP` | 497 | [go](#mc-unity-define-instanced-prop-l497) |
| Macro | `UNITY_ACCESS_INSTANCED_PROP` | 500 | [go](#mc-unity-access-instanced-prop-l500) |

## Definitions

<a id="mc-unity-instancing-included-l2"></a>
### Macro: `UNITY_INSTANCING_INCLUDED`

- line: 2
- snippet: `#define UNITY_INSTANCING_INCLUDED`

<a id="mc-unity-support-instancing-l5"></a>
### Macro: `UNITY_SUPPORT_INSTANCING`

- line: 5
- snippet: `#define UNITY_SUPPORT_INSTANCING`

<a id="mc-unity-support-instancing-l9"></a>
### Macro: `UNITY_SUPPORT_INSTANCING`

- line: 9
- snippet: `#define UNITY_SUPPORT_INSTANCING`

<a id="mc-unity-support-stereo-instancing-l13"></a>
### Macro: `UNITY_SUPPORT_STEREO_INSTANCING`

- line: 13
- snippet: `#define UNITY_SUPPORT_STEREO_INSTANCING`

<a id="mc-unity-instancing-support-flexible-array-size-l18"></a>
### Macro: `UNITY_INSTANCING_SUPPORT_FLEXIBLE_ARRAY_SIZE`

- line: 18
- snippet: `#define UNITY_INSTANCING_SUPPORT_FLEXIBLE_ARRAY_SIZE`

<a id="mc-unity-instancing-enabled-l32"></a>
### Macro: `UNITY_INSTANCING_ENABLED`

- line: 32
- snippet: `#define UNITY_INSTANCING_ENABLED`

<a id="mc-unity-procedural-instancing-enabled-l35"></a>
### Macro: `UNITY_PROCEDURAL_INSTANCING_ENABLED`

- line: 35
- snippet: `#define UNITY_PROCEDURAL_INSTANCING_ENABLED`

<a id="mc-unity-dots-instancing-enabled-l38"></a>
### Macro: `UNITY_DOTS_INSTANCING_ENABLED`

- line: 38
- snippet: `#define UNITY_DOTS_INSTANCING_ENABLED`

<a id="mc-unity-dots-instancing-uniform-buffer-l42"></a>
### Macro: `UNITY_DOTS_INSTANCING_UNIFORM_BUFFER`

- line: 42
- snippet: `#define UNITY_DOTS_INSTANCING_UNIFORM_BUFFER`

<a id="mc-unity-stereo-instancing-enabled-l47"></a>
### Macro: `UNITY_STEREO_INSTANCING_ENABLED`

- line: 47
- snippet: `#define UNITY_STEREO_INSTANCING_ENABLED`

<a id="mc-unity-any-instancing-enabled-l51"></a>
### Macro: `UNITY_ANY_INSTANCING_ENABLED`

- line: 51
- snippet: `#define UNITY_ANY_INSTANCING_ENABLED 1`

<a id="mc-unity-any-instancing-enabled-l53"></a>
### Macro: `UNITY_ANY_INSTANCING_ENABLED`

- line: 53
- snippet: `#define UNITY_ANY_INSTANCING_ENABLED 0`

<a id="mc-unity-instancing-cbuffer-scope-begin-l72"></a>
### Macro: `UNITY_INSTANCING_CBUFFER_SCOPE_BEGIN`

- line: 72
- snippet: `#define UNITY_INSTANCING_CBUFFER_SCOPE_BEGIN(name)  cbuffer name {`

<a id="mc-unity-instancing-cbuffer-scope-end-l73"></a>
### Macro: `UNITY_INSTANCING_CBUFFER_SCOPE_END`

- line: 73
- snippet: `#define UNITY_INSTANCING_CBUFFER_SCOPE_END          }`

<a id="mc-unity-instancing-cbuffer-scope-begin-l75"></a>
### Macro: `UNITY_INSTANCING_CBUFFER_SCOPE_BEGIN`

- line: 75
- snippet: `#define UNITY_INSTANCING_CBUFFER_SCOPE_BEGIN(name)  CBUFFER_START(name)`

<a id="mc-unity-instancing-cbuffer-scope-end-l76"></a>
### Macro: `UNITY_INSTANCING_CBUFFER_SCOPE_END`

- line: 76
- snippet: `#define UNITY_INSTANCING_CBUFFER_SCOPE_END          CBUFFER_END`

<a id="mc-default-unity-vertex-input-instance-id-l99"></a>
### Macro: `DEFAULT_UNITY_VERTEX_INPUT_INSTANCE_ID`

- line: 99
- snippet: `#define DEFAULT_UNITY_VERTEX_INPUT_INSTANCE_ID uint instanceID;`

<a id="mc-unity-get-instance-id-l100"></a>
### Macro: `UNITY_GET_INSTANCE_ID`

- line: 100
- snippet: `#define UNITY_GET_INSTANCE_ID(input)        input.instanceID`

<a id="mc-default-unity-vertex-input-instance-id-l103"></a>
### Macro: `DEFAULT_UNITY_VERTEX_INPUT_INSTANCE_ID`

- line: 103
- snippet: `#define DEFAULT_UNITY_VERTEX_INPUT_INSTANCE_ID uint instanceID;`

<a id="mc-unity-get-instance-id-l104"></a>
### Macro: `UNITY_GET_INSTANCE_ID`

- line: 104
- snippet: `#define UNITY_GET_INSTANCE_ID(input)    _GETINSTANCEID(input)`

<a id="mc-default-unity-vertex-input-instance-id-l106"></a>
### Macro: `DEFAULT_UNITY_VERTEX_INPUT_INSTANCE_ID`

- line: 106
- snippet: `#define DEFAULT_UNITY_VERTEX_INPUT_INSTANCE_ID uint instanceID : SV_InstanceID;`

<a id="mc-unity-get-instance-id-l107"></a>
### Macro: `UNITY_GET_INSTANCE_ID`

- line: 107
- snippet: `#define UNITY_GET_INSTANCE_ID(input)    input.instanceID`

<a id="mc-default-unity-vertex-input-instance-id-l112"></a>
### Macro: `DEFAULT_UNITY_VERTEX_INPUT_INSTANCE_ID`

- line: 112
- snippet: `#define DEFAULT_UNITY_VERTEX_INPUT_INSTANCE_ID`

<a id="mc-unity-vertex-input-instance-id-l116"></a>
### Macro: `UNITY_VERTEX_INPUT_INSTANCE_ID`

- line: 116
- snippet: `#   define UNITY_VERTEX_INPUT_INSTANCE_ID DEFAULT_UNITY_VERTEX_INPUT_INSTANCE_ID`

<a id="mc-default-unity-vertex-output-stereo-l127"></a>
### Macro: `DEFAULT_UNITY_VERTEX_OUTPUT_STEREO`

- line: 127
- snippet: `#define DEFAULT_UNITY_VERTEX_OUTPUT_STEREO                          uint stereoTargetEyeIndexAsRTArrayIdx : SV_RenderTargetArrayIndex; uint stereoTargetEyeIndexAsBlendIdx0 : BLENDINDICES0;`

<a id="mc-default-unity-initialize-vertex-output-stereo-l128"></a>
### Macro: `DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO`

- line: 128
- snippet: `#define DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output)       output.stereoTargetEyeIndexAsRTArrayIdx = unity_StereoEyeIndex; output.stereoTargetEyeIndexAsBlendIdx0 = unity_StereoEyeIndex;`

<a id="mc-default-unity-transfer-vertex-output-stereo-l129"></a>
### Macro: `DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO`

- line: 129
- snippet: `#define DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO(input, output)  output.stereoTargetEyeIndexAsBlendIdx0 = input.stereoTargetEyeIndexAsBlendIdx0;`

<a id="mc-default-unity-setup-stereo-eye-index-post-vertex-l130"></a>
### Macro: `DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX`

- line: 130
- snippet: `#define DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input)     unity_StereoEyeIndex = input.stereoTargetEyeIndexAsBlendIdx0;`

<a id="mc-default-unity-vertex-output-stereo-l135"></a>
### Macro: `DEFAULT_UNITY_VERTEX_OUTPUT_STEREO`

- line: 135
- snippet: `#define DEFAULT_UNITY_VERTEX_OUTPUT_STEREO                          uint stereoTargetEyeIndexAsBlendIdx0 : BLENDINDICES0;`

<a id="mc-default-unity-initialize-vertex-output-stereo-l136"></a>
### Macro: `DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO`

- line: 136
- snippet: `#define DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output)       output.stereoTargetEyeIndexAsBlendIdx0 = unity_StereoEyeIndex;`

<a id="mc-default-unity-transfer-vertex-output-stereo-l137"></a>
### Macro: `DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO`

- line: 137
- snippet: `#define DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO(input, output)  output.stereoTargetEyeIndexAsBlendIdx0 = input.stereoTargetEyeIndexAsBlendIdx0;`

<a id="mc-default-unity-setup-stereo-eye-index-post-vertex-l138"></a>
### Macro: `DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX`

- line: 138
- snippet: `#define DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input)     unity_StereoEyeIndex = input.stereoTargetEyeIndexAsBlendIdx0;`

<a id="mc-default-unity-vertex-output-stereo-l140"></a>
### Macro: `DEFAULT_UNITY_VERTEX_OUTPUT_STEREO`

- line: 140
- snippet: `#define DEFAULT_UNITY_VERTEX_OUTPUT_STEREO                          uint stereoTargetEyeIndexAsRTArrayIdx : SV_RenderTargetArrayIndex; uint stereoTargetEyeIndexAsBlendIdx0 : BLENDINDICES0;`

<a id="mc-default-unity-initialize-vertex-output-stereo-l141"></a>
### Macro: `DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO`

- line: 141
- snippet: `#define DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output)       output.stereoTargetEyeIndexAsRTArrayIdx = unity_StereoEyeIndex; output.stereoTargetEyeIndexAsBlendIdx0 = unity_StereoEyeIndex;`

<a id="mc-default-unity-transfer-vertex-output-stereo-l142"></a>
### Macro: `DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO`

- line: 142
- snippet: `#define DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO(input, output)  output.stereoTargetEyeIndexAsBlendIdx0 = input.stereoTargetEyeIndexAsBlendIdx0;`

<a id="mc-default-unity-setup-stereo-eye-index-post-vertex-l143"></a>
### Macro: `DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX`

- line: 143
- snippet: `#define DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input)     unity_StereoEyeIndex = input.stereoTargetEyeIndexAsBlendIdx0;`

<a id="mc-default-unity-vertex-output-stereo-l146"></a>
### Macro: `DEFAULT_UNITY_VERTEX_OUTPUT_STEREO`

- line: 146
- snippet: `#define DEFAULT_UNITY_VERTEX_OUTPUT_STEREO                          uint stereoTargetEyeIndexAsRTArrayIdx : SV_RenderTargetArrayIndex;`

<a id="mc-default-unity-initialize-vertex-output-stereo-l147"></a>
### Macro: `DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO`

- line: 147
- snippet: `#define DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output)       output.stereoTargetEyeIndexAsRTArrayIdx = unity_StereoEyeIndex`

<a id="mc-default-unity-transfer-vertex-output-stereo-l148"></a>
### Macro: `DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO`

- line: 148
- snippet: `#define DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO(input, output)  output.stereoTargetEyeIndexAsRTArrayIdx = input.stereoTargetEyeIndexAsRTArrayIdx;`

<a id="mc-default-unity-setup-stereo-eye-index-post-vertex-l149"></a>
### Macro: `DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX`

- line: 149
- snippet: `#define DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input)     unity_StereoEyeIndex = input.stereoTargetEyeIndexAsRTArrayIdx;`

<a id="mc-default-unity-vertex-output-stereo-l153"></a>
### Macro: `DEFAULT_UNITY_VERTEX_OUTPUT_STEREO`

- line: 153
- snippet: `#define DEFAULT_UNITY_VERTEX_OUTPUT_STEREO float stereoTargetEyeIndexAsBlendIdx0 : BLENDWEIGHT0;`

<a id="mc-default-unity-initialize-vertex-output-stereo-l154"></a>
### Macro: `DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO`

- line: 154
- snippet: `#define DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output) output.stereoTargetEyeIndexAsBlendIdx0 = unity_StereoEyeIndex;`

<a id="mc-default-unity-transfer-vertex-output-stereo-l155"></a>
### Macro: `DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO`

- line: 155
- snippet: `#define DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO(input, output) output.stereoTargetEyeIndexAsBlendIdx0 = input.stereoTargetEyeIndexAsBlendIdx0;`

<a id="mc-default-unity-setup-stereo-eye-index-post-vertex-l157"></a>
### Macro: `DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX`

- line: 157
- snippet: `#define DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input)`

<a id="mc-default-unity-setup-stereo-eye-index-post-vertex-l159"></a>
### Macro: `DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX`

- line: 159
- snippet: `#define DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input) unity_StereoEyeIndex = (uint) input.stereoTargetEyeIndexAsBlendIdx0;`

<a id="mc-default-unity-vertex-output-stereo-l162"></a>
### Macro: `DEFAULT_UNITY_VERTEX_OUTPUT_STEREO`

- line: 162
- snippet: `#define DEFAULT_UNITY_VERTEX_OUTPUT_STEREO`

<a id="mc-default-unity-initialize-vertex-output-stereo-l163"></a>
### Macro: `DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO`

- line: 163
- snippet: `#define DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output)`

<a id="mc-default-unity-transfer-vertex-output-stereo-l164"></a>
### Macro: `DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO`

- line: 164
- snippet: `#define DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO(input, output)`

<a id="mc-default-unity-setup-stereo-eye-index-post-vertex-l165"></a>
### Macro: `DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX`

- line: 165
- snippet: `#define DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input)`

<a id="mc-unity-vertex-output-stereo-l170"></a>
### Macro: `UNITY_VERTEX_OUTPUT_STEREO`

- line: 170
- snippet: `#   define UNITY_VERTEX_OUTPUT_STEREO                           DEFAULT_UNITY_VERTEX_OUTPUT_STEREO`

<a id="mc-unity-initialize-vertex-output-stereo-l173"></a>
### Macro: `UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO`

- line: 173
- snippet: `#   define UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output)        DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output)`

<a id="mc-unity-transfer-vertex-output-stereo-l176"></a>
### Macro: `UNITY_TRANSFER_VERTEX_OUTPUT_STEREO`

- line: 176
- snippet: `#   define UNITY_TRANSFER_VERTEX_OUTPUT_STEREO(input, output)   DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO(input, output)`

<a id="mc-unity-setup-stereo-eye-index-post-vertex-l179"></a>
### Macro: `UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX`

- line: 179
- snippet: `#   define UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input)      DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input)`

<a id="fn-unitysetupinstanceid-l189"></a>
### Function: `UnitySetupInstanceID`

- line: 189
- snippet: `void UnitySetupInstanceID(uint inputInstanceID)`

<a id="mc-default-unity-setup-instance-id-l230"></a>
### Macro: `DEFAULT_UNITY_SETUP_INSTANCE_ID`

- line: 230
- snippet: `#define DEFAULT_UNITY_SETUP_INSTANCE_ID(input)      { UnitySetupInstanceID(UNITY_GET_INSTANCE_ID(input)); UNITY_INSTANCING_PROCEDURAL_FUNC();}`

<a id="mc-default-unity-setup-instance-id-l233"></a>
### Macro: `DEFAULT_UNITY_SETUP_INSTANCE_ID`

- line: 233
- snippet: `#define DEFAULT_UNITY_SETUP_INSTANCE_ID                 { UnitySetupInstanceID(0);}`

<a id="mc-default-unity-setup-instance-id-l235"></a>
### Macro: `DEFAULT_UNITY_SETUP_INSTANCE_ID`

- line: 235
- snippet: `#define DEFAULT_UNITY_SETUP_INSTANCE_ID(input)          { UnitySetupInstanceID(UNITY_GET_INSTANCE_ID(input));}`

<a id="mc-unity-transfer-instance-id-l237"></a>
### Macro: `UNITY_TRANSFER_INSTANCE_ID`

- line: 237
- snippet: `#define UNITY_TRANSFER_INSTANCE_ID(input, output)   output.instanceID = UNITY_GET_INSTANCE_ID(input)`

<a id="mc-default-unity-setup-instance-id-l239"></a>
### Macro: `DEFAULT_UNITY_SETUP_INSTANCE_ID`

- line: 239
- snippet: `#define DEFAULT_UNITY_SETUP_INSTANCE_ID`

<a id="mc-unity-transfer-instance-id-l240"></a>
### Macro: `UNITY_TRANSFER_INSTANCE_ID`

- line: 240
- snippet: `#define UNITY_TRANSFER_INSTANCE_ID(input, output)`

<a id="mc-default-unity-setup-instance-id-l242"></a>
### Macro: `DEFAULT_UNITY_SETUP_INSTANCE_ID`

- line: 242
- snippet: `#define DEFAULT_UNITY_SETUP_INSTANCE_ID(input)`

<a id="mc-unity-transfer-instance-id-l243"></a>
### Macro: `UNITY_TRANSFER_INSTANCE_ID`

- line: 243
- snippet: `#define UNITY_TRANSFER_INSTANCE_ID(input, output)`

<a id="mc-unity-setup-instance-id-l248"></a>
### Macro: `UNITY_SETUP_INSTANCE_ID`

- line: 248
- snippet: `#define UNITY_SETUP_INSTANCE_ID DEFAULT_UNITY_SETUP_INSTANCE_ID`

<a id="mc-unity-setup-instance-id-l250"></a>
### Macro: `UNITY_SETUP_INSTANCE_ID`

- line: 250
- snippet: `#define UNITY_SETUP_INSTANCE_ID(input) DEFAULT_UNITY_SETUP_INSTANCE_ID(input)`

<a id="mc-unity-instanced-array-size-l259"></a>
### Macro: `UNITY_INSTANCED_ARRAY_SIZE`

- line: 259
- snippet: `#define UNITY_INSTANCED_ARRAY_SIZE  UNITY_FORCE_MAX_INSTANCE_COUNT`

<a id="mc-unity-instanced-array-size-l261"></a>
### Macro: `UNITY_INSTANCED_ARRAY_SIZE`

- line: 261
- snippet: `#define UNITY_INSTANCED_ARRAY_SIZE  2 // minimum array size that ensures dynamic indexing`

<a id="mc-unity-instanced-array-size-l263"></a>
### Macro: `UNITY_INSTANCED_ARRAY_SIZE`

- line: 263
- snippet: `#define UNITY_INSTANCED_ARRAY_SIZE  UNITY_MAX_INSTANCE_COUNT`

<a id="mc-unity-instanced-array-size-l266"></a>
### Macro: `UNITY_INSTANCED_ARRAY_SIZE`

- line: 266
- snippet: `#define UNITY_INSTANCED_ARRAY_SIZE  250`

<a id="mc-unity-instanced-array-size-l268"></a>
### Macro: `UNITY_INSTANCED_ARRAY_SIZE`

- line: 268
- snippet: `#define UNITY_INSTANCED_ARRAY_SIZE  500`

<a id="mc-unity-instancing-buffer-start-l273"></a>
### Macro: `UNITY_INSTANCING_BUFFER_START`

- line: 273
- snippet: `#define UNITY_INSTANCING_BUFFER_START(buf)      UNITY_INSTANCING_CBUFFER_SCOPE_BEGIN(UnityInstancing_##buf)`

<a id="mc-unity-instancing-buffer-end-l274"></a>
### Macro: `UNITY_INSTANCING_BUFFER_END`

- line: 274
- snippet: `#define UNITY_INSTANCING_BUFFER_END(arr)        UNITY_INSTANCING_CBUFFER_SCOPE_END`

<a id="mc-unity-define-instanced-prop-l275"></a>
### Macro: `UNITY_DEFINE_INSTANCED_PROP`

- line: 275
- snippet: `#define UNITY_DEFINE_INSTANCED_PROP(type, var)  type var;`

<a id="mc-unity-access-instanced-prop-l276"></a>
### Macro: `UNITY_ACCESS_INSTANCED_PROP`

- line: 276
- snippet: `#define UNITY_ACCESS_INSTANCED_PROP(arr, var)   var`

<a id="mc-unity-setup-instance-id-l281"></a>
### Macro: `UNITY_SETUP_INSTANCE_ID`

- line: 281
- snippet: `#define UNITY_SETUP_INSTANCE_ID(input) {\`

<a id="mc-unity-instancing-buffer-start-l292"></a>
### Macro: `UNITY_INSTANCING_BUFFER_START`

- line: 292
- snippet: `#define UNITY_INSTANCING_BUFFER_START(buf)`

<a id="mc-unity-instancing-buffer-end-l293"></a>
### Macro: `UNITY_INSTANCING_BUFFER_END`

- line: 293
- snippet: `#define UNITY_INSTANCING_BUFFER_END(arr)`

<a id="mc-unity-define-instanced-prop-l294"></a>
### Macro: `UNITY_DEFINE_INSTANCED_PROP`

- line: 294
- snippet: `#define UNITY_DEFINE_INSTANCED_PROP(type, var)  StructuredBuffer<type> var;`

<a id="mc-unity-access-instanced-prop-l295"></a>
### Macro: `UNITY_ACCESS_INSTANCED_PROP`

- line: 295
- snippet: `#define UNITY_ACCESS_INSTANCED_PROP(arr, var)   var[unity_InstanceID]`

<a id="mc-unity-instancing-buffer-start-l297"></a>
### Macro: `UNITY_INSTANCING_BUFFER_START`

- line: 297
- snippet: `#define UNITY_INSTANCING_BUFFER_START(buf)      UNITY_INSTANCING_CBUFFER_SCOPE_BEGIN(UnityInstancing_##buf) struct {`

<a id="mc-unity-instancing-buffer-end-l298"></a>
### Macro: `UNITY_INSTANCING_BUFFER_END`

- line: 298
- snippet: `#define UNITY_INSTANCING_BUFFER_END(arr)        } arr##Array[UNITY_INSTANCED_ARRAY_SIZE]; UNITY_INSTANCING_CBUFFER_SCOPE_END`

<a id="mc-unity-define-instanced-prop-l299"></a>
### Macro: `UNITY_DEFINE_INSTANCED_PROP`

- line: 299
- snippet: `#define UNITY_DEFINE_INSTANCED_PROP(type, var)  type var;`

<a id="mc-unity-access-instanced-prop-l300"></a>
### Macro: `UNITY_ACCESS_INSTANCED_PROP`

- line: 300
- snippet: `#define UNITY_ACCESS_INSTANCED_PROP(arr, var)   arr##Array[unity_InstanceID].var`

<a id="mc-unity-dots-instancing-start-l303"></a>
### Macro: `UNITY_DOTS_INSTANCING_START`

- line: 303
- snippet: `#define UNITY_DOTS_INSTANCING_START(name)`

<a id="mc-unity-dots-instancing-end-l304"></a>
### Macro: `UNITY_DOTS_INSTANCING_END`

- line: 304
- snippet: `#define UNITY_DOTS_INSTANCING_END(name)`

<a id="mc-unity-dots-instanced-prop-l305"></a>
### Macro: `UNITY_DOTS_INSTANCED_PROP`

- line: 305
- snippet: `#define UNITY_DOTS_INSTANCED_PROP(type, name)`

<a id="mc-unity-access-dots-instanced-prop-l307"></a>
### Macro: `UNITY_ACCESS_DOTS_INSTANCED_PROP`

- line: 307
- snippet: `#define UNITY_ACCESS_DOTS_INSTANCED_PROP(type, var) var`

<a id="mc-unity-access-dots-and-traditional-instanced-prop-l308"></a>
### Macro: `UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP`

- line: 308
- snippet: `#define UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP(type, arr, var) UNITY_ACCESS_INSTANCED_PROP(arr, var)`

<a id="mc-unity-access-dots-instanced-prop-with-default-l310"></a>
### Macro: `UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT`

- line: 310
- snippet: `#define UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(type, var) var`

<a id="mc-unity-access-dots-and-traditional-instanced-prop-with-default-l311"></a>
### Macro: `UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP_WITH_DEFAULT`

- line: 311
- snippet: `#define UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP_WITH_DEFAULT(type, arr, var) UNITY_ACCESS_INSTANCED_PROP(arr, var)`

<a id="mc-unity-access-dots-instanced-prop-with-custom-default-l313"></a>
### Macro: `UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_CUSTOM_DEFAULT`

- line: 313
- snippet: `#define UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_CUSTOM_DEFAULT(type, var, default_value) var`

<a id="mc-unity-access-dots-and-traditional-instanced-prop-with-custom-default-l314"></a>
### Macro: `UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP_WITH_CUSTOM_DEFAULT`

- line: 314
- snippet: `#define UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP_WITH_CUSTOM_DEFAULT(type, arr, var, default_value) UNITY_ACCESS_INSTANCED_PROP(arr, var)`

<a id="mc-unity-worldtoobjectarray-cb-l319"></a>
### Macro: `UNITY_WORLDTOOBJECTARRAY_CB`

- line: 319
- snippet: `#define UNITY_WORLDTOOBJECTARRAY_CB 1`

<a id="mc-unity-worldtoobjectarray-cb-l321"></a>
### Macro: `UNITY_WORLDTOOBJECTARRAY_CB`

- line: 321
- snippet: `#define UNITY_WORLDTOOBJECTARRAY_CB 0`

<a id="mc-unity-use-lodfade-array-l325"></a>
### Macro: `UNITY_USE_LODFADE_ARRAY`

- line: 325
- snippet: `#define UNITY_USE_LODFADE_ARRAY`

<a id="mc-unity-use-renderinglayer-array-l329"></a>
### Macro: `UNITY_USE_RENDERINGLAYER_ARRAY`

- line: 329
- snippet: `#define UNITY_USE_RENDERINGLAYER_ARRAY`

<a id="mc-unity-use-lightmapst-array-l334"></a>
### Macro: `UNITY_USE_LIGHTMAPST_ARRAY`

- line: 334
- snippet: `#define UNITY_USE_LIGHTMAPST_ARRAY`

<a id="mc-unity-use-dynamiclightmapst-array-l337"></a>
### Macro: `UNITY_USE_DYNAMICLIGHTMAPST_ARRAY`

- line: 337
- snippet: `#define UNITY_USE_DYNAMICLIGHTMAPST_ARRAY`

<a id="mc-unity-use-renderer-bounds-l342"></a>
### Macro: `UNITY_USE_RENDERER_BOUNDS`

- line: 342
- snippet: `#define UNITY_USE_RENDERER_BOUNDS`

<a id="mc-unity-use-shcoeffs-arrays-l347"></a>
### Macro: `UNITY_USE_SHCOEFFS_ARRAYS`

- line: 347
- snippet: `#define UNITY_USE_SHCOEFFS_ARRAYS`

<a id="mc-unity-use-probesocclusion-array-l350"></a>
### Macro: `UNITY_USE_PROBESOCCLUSION_ARRAY`

- line: 350
- snippet: `#define UNITY_USE_PROBESOCCLUSION_ARRAY`

<a id="mc-unity-lodfade-l364"></a>
### Macro: `unity_LODFade`

- line: 364
- snippet: `#define unity_LODFade UNITY_ACCESS_INSTANCED_PROP(unity_Builtins0, unity_LODFadeArray).xyxx`

<a id="mc-unity-renderinglayer-l368"></a>
### Macro: `unity_RenderingLayer`

- line: 368
- snippet: `#define unity_RenderingLayer UNITY_ACCESS_INSTANCED_PROP(unity_Builtins0, unity_RenderingLayerArray).xxxx`

<a id="mc-unity-rendereruservalue-l370"></a>
### Macro: `unity_RendererUserValue`

- line: 370
- snippet: `#define unity_RendererUserValue asuint(UNITY_ACCESS_INSTANCED_PROP(unity_Builtins0, unity_RendererUserValueArray).x)`

<a id="mc-unity-lodfade-l380"></a>
### Macro: `unity_LODFade`

- line: 380
- snippet: `#define unity_LODFade UNITY_ACCESS_INSTANCED_PROP(unity_Builtins1, unity_LODFadeArray).xyxx`

<a id="mc-unity-renderinglayer-l384"></a>
### Macro: `unity_RenderingLayer`

- line: 384
- snippet: `#define unity_RenderingLayer UNITY_ACCESS_INSTANCED_PROP(unity_Builtins1, unity_RenderingLayerArray).xxxx`

<a id="mc-unity-rendereruservalue-l386"></a>
### Macro: `unity_RendererUserValue`

- line: 386
- snippet: `#define unity_RendererUserValue asuint(UNITY_ACCESS_INSTANCED_PROP(unity_Builtins1, unity_RendererUserValueArray).x)`

<a id="mc-unity-rendererbounds-min-l391"></a>
### Macro: `unity_RendererBounds_Min`

- line: 391
- snippet: `#define unity_RendererBounds_Min UNITY_ACCESS_INSTANCED_PROP(unity_Builtins1, unity_RendererBounds_MinArray)`

<a id="mc-unity-rendererbounds-max-l392"></a>
### Macro: `unity_RendererBounds_Max`

- line: 392
- snippet: `#define unity_RendererBounds_Max UNITY_ACCESS_INSTANCED_PROP(unity_Builtins1, unity_RendererBounds_MaxArray)`

<a id="mc-unity-lightmapst-l400"></a>
### Macro: `unity_LightmapST`

- line: 400
- snippet: `#define unity_LightmapST UNITY_ACCESS_INSTANCED_PROP(unity_Builtins2, unity_LightmapSTArray)`

<a id="mc-unity-dynamiclightmapst-l404"></a>
### Macro: `unity_DynamicLightmapST`

- line: 404
- snippet: `#define unity_DynamicLightmapST UNITY_ACCESS_INSTANCED_PROP(unity_Builtins2, unity_DynamicLightmapSTArray)`

<a id="mc-unity-shar-l414"></a>
### Macro: `unity_SHAr`

- line: 414
- snippet: `#define unity_SHAr UNITY_ACCESS_INSTANCED_PROP(unity_Builtins2, unity_SHArArray)`

<a id="mc-unity-shag-l415"></a>
### Macro: `unity_SHAg`

- line: 415
- snippet: `#define unity_SHAg UNITY_ACCESS_INSTANCED_PROP(unity_Builtins2, unity_SHAgArray)`

<a id="mc-unity-shab-l416"></a>
### Macro: `unity_SHAb`

- line: 416
- snippet: `#define unity_SHAb UNITY_ACCESS_INSTANCED_PROP(unity_Builtins2, unity_SHAbArray)`

<a id="mc-unity-shbr-l417"></a>
### Macro: `unity_SHBr`

- line: 417
- snippet: `#define unity_SHBr UNITY_ACCESS_INSTANCED_PROP(unity_Builtins2, unity_SHBrArray)`

<a id="mc-unity-shbg-l418"></a>
### Macro: `unity_SHBg`

- line: 418
- snippet: `#define unity_SHBg UNITY_ACCESS_INSTANCED_PROP(unity_Builtins2, unity_SHBgArray)`

<a id="mc-unity-shbb-l419"></a>
### Macro: `unity_SHBb`

- line: 419
- snippet: `#define unity_SHBb UNITY_ACCESS_INSTANCED_PROP(unity_Builtins2, unity_SHBbArray)`

<a id="mc-unity-shc-l420"></a>
### Macro: `unity_SHC`

- line: 420
- snippet: `#define unity_SHC  UNITY_ACCESS_INSTANCED_PROP(unity_Builtins2, unity_SHCArray)`

<a id="mc-unity-probesocclusion-l424"></a>
### Macro: `unity_ProbesOcclusion`

- line: 424
- snippet: `#define unity_ProbesOcclusion UNITY_ACCESS_INSTANCED_PROP(unity_Builtins2, unity_ProbesOcclusionArray)`

<a id="mc-unity-dots-matrix-m-l440"></a>
### Macro: `UNITY_DOTS_MATRIX_M`

- line: 440
- snippet: `#define UNITY_DOTS_MATRIX_M        LoadDOTSInstancedData_float4x4_from_float3x4(UNITY_DOTS_INSTANCED_METADATA_NAME(float3x4, unity_ObjectToWorld))`

<a id="mc-unity-dots-matrix-i-m-l441"></a>
### Macro: `UNITY_DOTS_MATRIX_I_M`

- line: 441
- snippet: `#define UNITY_DOTS_MATRIX_I_M      LoadDOTSInstancedData_float4x4_from_float3x4(UNITY_DOTS_INSTANCED_METADATA_NAME(float3x4, unity_WorldToObject))`

<a id="mc-unity-dots-prev-matrix-m-l442"></a>
### Macro: `UNITY_DOTS_PREV_MATRIX_M`

- line: 442
- snippet: `#define UNITY_DOTS_PREV_MATRIX_M   LoadDOTSInstancedData_float4x4_from_float3x4(UNITY_DOTS_INSTANCED_METADATA_NAME(float3x4, unity_MatrixPreviousM))`

<a id="mc-unity-dots-prev-matrix-i-m-l443"></a>
### Macro: `UNITY_DOTS_PREV_MATRIX_I_M`

- line: 443
- snippet: `#define UNITY_DOTS_PREV_MATRIX_I_M LoadDOTSInstancedData_float4x4_from_float3x4(UNITY_DOTS_INSTANCED_METADATA_NAME(float3x4, unity_MatrixPreviousMI))`

<a id="mc-unity-matrix-m-l446"></a>
### Macro: `UNITY_MATRIX_M`

- line: 446
- snippet: `#define UNITY_MATRIX_M        ApplyCameraTranslationToMatrix(UNITY_DOTS_MATRIX_M)`

<a id="mc-unity-matrix-i-m-l447"></a>
### Macro: `UNITY_MATRIX_I_M`

- line: 447
- snippet: `#define UNITY_MATRIX_I_M      ApplyCameraTranslationToInverseMatrix(UNITY_DOTS_MATRIX_I_M)`

<a id="mc-unity-prev-matrix-m-l448"></a>
### Macro: `UNITY_PREV_MATRIX_M`

- line: 448
- snippet: `#define UNITY_PREV_MATRIX_M   ApplyCameraTranslationToMatrix(UNITY_DOTS_PREV_MATRIX_M)`

<a id="mc-unity-prev-matrix-i-m-l449"></a>
### Macro: `UNITY_PREV_MATRIX_I_M`

- line: 449
- snippet: `#define UNITY_PREV_MATRIX_I_M ApplyCameraTranslationToInverseMatrix(UNITY_DOTS_PREV_MATRIX_I_M)`

<a id="mc-unity-matrix-m-l451"></a>
### Macro: `UNITY_MATRIX_M`

- line: 451
- snippet: `#define UNITY_MATRIX_M        UNITY_DOTS_MATRIX_M`

<a id="mc-unity-matrix-i-m-l452"></a>
### Macro: `UNITY_MATRIX_I_M`

- line: 452
- snippet: `#define UNITY_MATRIX_I_M      UNITY_DOTS_MATRIX_I_M`

<a id="mc-unity-prev-matrix-m-l453"></a>
### Macro: `UNITY_PREV_MATRIX_M`

- line: 453
- snippet: `#define UNITY_PREV_MATRIX_M   UNITY_DOTS_PREV_MATRIX_M`

<a id="mc-unity-prev-matrix-i-m-l454"></a>
### Macro: `UNITY_PREV_MATRIX_I_M`

- line: 454
- snippet: `#define UNITY_PREV_MATRIX_I_M UNITY_DOTS_PREV_MATRIX_I_M`

<a id="mc-unity-builtins-with-worldtoobjectarray-l467"></a>
### Macro: `UNITY_BUILTINS_WITH_WORLDTOOBJECTARRAY`

- line: 467
- snippet: `#define UNITY_BUILTINS_WITH_WORLDTOOBJECTARRAY unity_Builtins0`

<a id="mc-unity-builtins-with-worldtoobjectarray-l469"></a>
### Macro: `UNITY_BUILTINS_WITH_WORLDTOOBJECTARRAY`

- line: 469
- snippet: `#define UNITY_BUILTINS_WITH_WORLDTOOBJECTARRAY unity_Builtins1`

<a id="mc-unity-matrix-m-l473"></a>
### Macro: `UNITY_MATRIX_M`

- line: 473
- snippet: `#define UNITY_MATRIX_M         ApplyCameraTranslationToMatrix(UNITY_ACCESS_INSTANCED_PROP(unity_Builtins0, unity_ObjectToWorldArray))`

<a id="mc-unity-matrix-i-m-l474"></a>
### Macro: `UNITY_MATRIX_I_M`

- line: 474
- snippet: `#define UNITY_MATRIX_I_M       ApplyCameraTranslationToInverseMatrix(UNITY_ACCESS_INSTANCED_PROP(UNITY_BUILTINS_WITH_WORLDTOOBJECTARRAY, unity_WorldToObjectArray))`

<a id="mc-unity-prev-matrix-m-l475"></a>
### Macro: `UNITY_PREV_MATRIX_M`

- line: 475
- snippet: `#define UNITY_PREV_MATRIX_M    ApplyCameraTranslationToMatrix(UNITY_ACCESS_INSTANCED_PROP(unity_Builtins3, unity_PrevObjectToWorldArray))`

<a id="mc-unity-prev-matrix-i-m-l476"></a>
### Macro: `UNITY_PREV_MATRIX_I_M`

- line: 476
- snippet: `#define UNITY_PREV_MATRIX_I_M  ApplyCameraTranslationToInverseMatrix(UNITY_ACCESS_INSTANCED_PROP(unity_Builtins3, unity_PrevWorldToObjectArray))`

<a id="mc-unity-matrix-m-l478"></a>
### Macro: `UNITY_MATRIX_M`

- line: 478
- snippet: `#define UNITY_MATRIX_M         UNITY_ACCESS_INSTANCED_PROP(unity_Builtins0, unity_ObjectToWorldArray)`

<a id="mc-unity-matrix-i-m-l479"></a>
### Macro: `UNITY_MATRIX_I_M`

- line: 479
- snippet: `#define UNITY_MATRIX_I_M       UNITY_ACCESS_INSTANCED_PROP(UNITY_BUILTINS_WITH_WORLDTOOBJECTARRAY, unity_WorldToObjectArray)`

<a id="mc-unity-prev-matrix-m-l480"></a>
### Macro: `UNITY_PREV_MATRIX_M`

- line: 480
- snippet: `#define UNITY_PREV_MATRIX_M    UNITY_ACCESS_INSTANCED_PROP(unity_Builtins3, unity_PrevObjectToWorldArray)`

<a id="mc-unity-prev-matrix-i-m-l481"></a>
### Macro: `UNITY_PREV_MATRIX_I_M`

- line: 481
- snippet: `#define UNITY_PREV_MATRIX_I_M  UNITY_ACCESS_INSTANCED_PROP(unity_Builtins3, unity_PrevWorldToObjectArray)`

<a id="mc-unity-instancing-buffer-start-l491"></a>
### Macro: `UNITY_INSTANCING_BUFFER_START`

- line: 491
- snippet: `#define UNITY_INSTANCING_BUFFER_START(buf)`

<a id="mc-unity-instancing-buffer-end-l492"></a>
### Macro: `UNITY_INSTANCING_BUFFER_END`

- line: 492
- snippet: `#define UNITY_INSTANCING_BUFFER_END(arr)`

<a id="mc-unity-define-instanced-prop-l493"></a>
### Macro: `UNITY_DEFINE_INSTANCED_PROP`

- line: 493
- snippet: `#define UNITY_DEFINE_INSTANCED_PROP(type, var)      static type var;`

<a id="mc-unity-instancing-buffer-start-l495"></a>
### Macro: `UNITY_INSTANCING_BUFFER_START`

- line: 495
- snippet: `#define UNITY_INSTANCING_BUFFER_START(buf)          CBUFFER_START(buf)`

<a id="mc-unity-instancing-buffer-end-l496"></a>
### Macro: `UNITY_INSTANCING_BUFFER_END`

- line: 496
- snippet: `#define UNITY_INSTANCING_BUFFER_END(arr)            CBUFFER_END`

<a id="mc-unity-define-instanced-prop-l497"></a>
### Macro: `UNITY_DEFINE_INSTANCED_PROP`

- line: 497
- snippet: `#define UNITY_DEFINE_INSTANCED_PROP(type, var)      type var;`

<a id="mc-unity-access-instanced-prop-l500"></a>
### Macro: `UNITY_ACCESS_INSTANCED_PROP`

- line: 500
- snippet: `#define UNITY_ACCESS_INSTANCED_PROP(arr, var)           var`

## Code

```hlsl
#ifndef UNITY_INSTANCING_INCLUDED
#define UNITY_INSTANCING_INCLUDED

#if SHADER_TARGET >= 35 && (defined(SHADER_API_D3D11) || defined(SHADER_API_GLES3) || defined(SHADER_API_GLCORE) || defined(SHADER_API_XBOXONE) || defined(SHADER_API_GAMECORE) || defined(SHADER_API_PSSL) || defined(SHADER_API_VULKAN) || defined(SHADER_API_METAL) || defined(SHADER_API_WEBGPU))
    #define UNITY_SUPPORT_INSTANCING
#endif

#if defined(SHADER_API_SWITCH) || defined(SHADER_API_SWITCH2)
    #define UNITY_SUPPORT_INSTANCING
#endif

#if defined(SHADER_API_D3D11) || defined(SHADER_API_GLCORE) || defined(SHADER_API_GLES3) || defined(SHADER_API_VULKAN) || (defined(SHADER_API_METAL) && !defined(UNITY_COMPILER_DXC))
    #define UNITY_SUPPORT_STEREO_INSTANCING
#endif

// These platforms support dynamically adjusting the instancing CB size according to the current batch.
#if defined(SHADER_API_D3D11) || defined(SHADER_API_GLCORE) || defined(SHADER_API_GLES3) || defined(SHADER_API_METAL) || defined(SHADER_API_PSSL) || defined(SHADER_API_VULKAN) || defined(SHADER_API_SWITCH) || defined(SHADER_API_SWITCH2) || defined(SHADER_API_WEBGPU)
    #define UNITY_INSTANCING_SUPPORT_FLEXIBLE_ARRAY_SIZE
#endif

#if defined(SHADER_TARGET_SURFACE_ANALYSIS) && defined(UNITY_SUPPORT_INSTANCING)
    #undef UNITY_SUPPORT_INSTANCING
#endif

////////////////////////////////////////////////////////
// instancing paths
// - UNITY_INSTANCING_ENABLED               Defined if instancing path is taken.
// - UNITY_PROCEDURAL_INSTANCING_ENABLED    Defined if procedural instancing path is taken.
// - UNITY_STEREO_INSTANCING_ENABLED        Defined if stereo instancing path is taken.
// - UNITY_ANY_INSTANCING_ENABLED           Defined if any instancing path is taken
#if defined(UNITY_SUPPORT_INSTANCING) && defined(INSTANCING_ON)
    #define UNITY_INSTANCING_ENABLED
#endif
#if defined(UNITY_SUPPORT_INSTANCING) && defined(PROCEDURAL_INSTANCING_ON)
    #define UNITY_PROCEDURAL_INSTANCING_ENABLED
#endif
#if defined(UNITY_SUPPORT_INSTANCING) && defined(DOTS_INSTANCING_ON)
    #define UNITY_DOTS_INSTANCING_ENABLED

    // On GL & GLES, use UBO path, on every other platform use SSBO path (including Switch, even if it defines SHADER_API_GLCORE)
    #if (defined(SHADER_API_GLCORE) || defined(SHADER_API_GLES3)) && (!defined(SHADER_API_SWITCH))  && (!defined(SHADER_API_SWITCH2))
        #define UNITY_DOTS_INSTANCING_UNIFORM_BUFFER
    #endif

#endif
#if defined(UNITY_SUPPORT_STEREO_INSTANCING) && defined(STEREO_INSTANCING_ON)
    #define UNITY_STEREO_INSTANCING_ENABLED
#endif

#if defined(UNITY_INSTANCING_ENABLED) || defined(UNITY_PROCEDURAL_INSTANCING_ENABLED) || defined(UNITY_DOTS_INSTANCING_ENABLED) || defined(UNITY_STEREO_INSTANCING_ENABLED)
    #define UNITY_ANY_INSTANCING_ENABLED 1
#else
    #define UNITY_ANY_INSTANCING_ENABLED 0
#endif

#if defined(DOTS_INSTANCING_ON)
    #if defined(UNITY_DOTS_INSTANCING_UNIFORM_BUFFER)
        #if (SHADER_TARGET < 35)
            #error The DOTS_INSTANCING_ON keyword requires shader model 3.5 or greater ("#pragma target 3.5" or greater) on OpenGL. Make sure to use target 3.5 or greater in all SubShaders or variants that use DOTS_INSTANCING_ON, and to NOT use DOTS_INSTANCING_ON in any SubShaders that must use a lower target version.
        #endif
    #else
        // DOTS_INSTANCING_ON requires SM4.5 on D3D11, but we skip issuing this error for SM3.5 as a workaround to d3d11 being enabled
        // for SM2.0/SM3.5 subshaders in URP.
        #if (defined(SHADER_API_D3D11) && (SHADER_TARGET < 35)) || (!defined(SHADER_API_D3D11) && (SHADER_TARGET < 45))
            #error The DOTS_INSTANCING_ON keyword requires shader model 4.5 or greater ("#pragma target 4.5" or greater). Make sure to use target 4.5 or greater in all SubShaders or variants that use DOTS_INSTANCING_ON, and to NOT use DOTS_INSTANCING_ON in any SubShaders that must use a lower target version.
        #endif
    #endif
#endif

#if defined(SHADER_API_GLES3) || defined(SHADER_API_GLCORE) || defined(SHADER_API_METAL) || defined(SHADER_API_VULKAN) || defined(SHADER_API_WEBGPU)
    // These platforms have constant buffers disabled normally, but not here (see CBUFFER_START/CBUFFER_END in HLSLSupport.cginc).
    #define UNITY_INSTANCING_CBUFFER_SCOPE_BEGIN(name)  cbuffer name {
    #define UNITY_INSTANCING_CBUFFER_SCOPE_END          }
#else
    #define UNITY_INSTANCING_CBUFFER_SCOPE_BEGIN(name)  CBUFFER_START(name)
    #define UNITY_INSTANCING_CBUFFER_SCOPE_END          CBUFFER_END
#endif

////////////////////////////////////////////////////////
// basic instancing setups
// - UNITY_VERTEX_INPUT_INSTANCE_ID     Declare instance ID field in vertex shader input / output struct.
// - UNITY_GET_INSTANCE_ID              (Internal) Get the instance ID from input struct.
#if UNITY_ANY_INSTANCING_ENABLED

    // A global instance ID variable that functions can directly access.
    static uint unity_InstanceID;

    // Don't make UnityDrawCallInfo an actual CB on GL
    #if !defined(SHADER_API_GLES3) && !defined(SHADER_API_GLCORE)
        UNITY_INSTANCING_CBUFFER_SCOPE_BEGIN(UnityDrawCallInfo)
    #endif
            int unity_BaseInstanceID;
            int unity_InstanceCount;
    #if !defined(SHADER_API_GLES3) && !defined(SHADER_API_GLCORE)
        UNITY_INSTANCING_CBUFFER_SCOPE_END
    #endif

#if defined(SHADER_STAGE_RAY_TRACING)
    #define DEFAULT_UNITY_VERTEX_INPUT_INSTANCE_ID uint instanceID;
    #define UNITY_GET_INSTANCE_ID(input)        input.instanceID
#else
    #ifdef SHADER_API_PSSL
        #define DEFAULT_UNITY_VERTEX_INPUT_INSTANCE_ID uint instanceID;
        #define UNITY_GET_INSTANCE_ID(input)    _GETINSTANCEID(input)
    #else
        #define DEFAULT_UNITY_VERTEX_INPUT_INSTANCE_ID uint instanceID : SV_InstanceID;
        #define UNITY_GET_INSTANCE_ID(input)    input.instanceID
    #endif
#endif

#else
    #define DEFAULT_UNITY_VERTEX_INPUT_INSTANCE_ID
#endif // UNITY_INSTANCING_ENABLED || UNITY_PROCEDURAL_INSTANCING_ENABLED || UNITY_STEREO_INSTANCING_ENABLED

#if !defined(UNITY_VERTEX_INPUT_INSTANCE_ID)
#   define UNITY_VERTEX_INPUT_INSTANCE_ID DEFAULT_UNITY_VERTEX_INPUT_INSTANCE_ID
#endif

////////////////////////////////////////////////////////
// basic stereo instancing setups
// - UNITY_VERTEX_OUTPUT_STEREO             Declare stereo target eye field in vertex shader output struct.
// - UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO  Assign the stereo target eye.
// - UNITY_TRANSFER_VERTEX_OUTPUT_STEREO    Copy stero target from input struct to output struct. Used in vertex shader.
// - UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX
#ifdef UNITY_STEREO_INSTANCING_ENABLED
#if defined(SHADER_API_GLES3) || defined(SHADER_API_GLCORE)
    #define DEFAULT_UNITY_VERTEX_OUTPUT_STEREO                          uint stereoTargetEyeIndexAsRTArrayIdx : SV_RenderTargetArrayIndex; uint stereoTargetEyeIndexAsBlendIdx0 : BLENDINDICES0;
    #define DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output)       output.stereoTargetEyeIndexAsRTArrayIdx = unity_StereoEyeIndex; output.stereoTargetEyeIndexAsBlendIdx0 = unity_StereoEyeIndex;
    #define DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO(input, output)  output.stereoTargetEyeIndexAsBlendIdx0 = input.stereoTargetEyeIndexAsBlendIdx0;
    #define DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input)     unity_StereoEyeIndex = input.stereoTargetEyeIndexAsBlendIdx0;
#elif defined(SHADER_API_PSSL) && defined(TESSELLATION_ON)
    // Use of SV_RenderTargetArrayIndex is a little more complicated if we have tessellation stages involved
    // This will add an extra instructions which we might be able to optimize away in some stages if we are careful.
    #if defined(SHADER_STAGE_VERTEX)
        #define DEFAULT_UNITY_VERTEX_OUTPUT_STEREO                          uint stereoTargetEyeIndexAsBlendIdx0 : BLENDINDICES0;
        #define DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output)       output.stereoTargetEyeIndexAsBlendIdx0 = unity_StereoEyeIndex;
        #define DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO(input, output)  output.stereoTargetEyeIndexAsBlendIdx0 = input.stereoTargetEyeIndexAsBlendIdx0;
        #define DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input)     unity_StereoEyeIndex = input.stereoTargetEyeIndexAsBlendIdx0;
    #else
        #define DEFAULT_UNITY_VERTEX_OUTPUT_STEREO                          uint stereoTargetEyeIndexAsRTArrayIdx : SV_RenderTargetArrayIndex; uint stereoTargetEyeIndexAsBlendIdx0 : BLENDINDICES0;
        #define DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output)       output.stereoTargetEyeIndexAsRTArrayIdx = unity_StereoEyeIndex; output.stereoTargetEyeIndexAsBlendIdx0 = unity_StereoEyeIndex;
        #define DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO(input, output)  output.stereoTargetEyeIndexAsBlendIdx0 = input.stereoTargetEyeIndexAsBlendIdx0;
        #define DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input)     unity_StereoEyeIndex = input.stereoTargetEyeIndexAsBlendIdx0;
    #endif
#else
    #define DEFAULT_UNITY_VERTEX_OUTPUT_STEREO                          uint stereoTargetEyeIndexAsRTArrayIdx : SV_RenderTargetArrayIndex;
    #define DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output)       output.stereoTargetEyeIndexAsRTArrayIdx = unity_StereoEyeIndex
    #define DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO(input, output)  output.stereoTargetEyeIndexAsRTArrayIdx = input.stereoTargetEyeIndexAsRTArrayIdx;
    #define DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input)     unity_StereoEyeIndex = input.stereoTargetEyeIndexAsRTArrayIdx;
#endif

#elif defined(UNITY_STEREO_MULTIVIEW_ENABLED)
    #define DEFAULT_UNITY_VERTEX_OUTPUT_STEREO float stereoTargetEyeIndexAsBlendIdx0 : BLENDWEIGHT0;
    #define DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output) output.stereoTargetEyeIndexAsBlendIdx0 = unity_StereoEyeIndex;
    #define DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO(input, output) output.stereoTargetEyeIndexAsBlendIdx0 = input.stereoTargetEyeIndexAsBlendIdx0;
    #if defined(SHADER_STAGE_VERTEX)
        #define DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input)
    #else
        #define DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input) unity_StereoEyeIndex = (uint) input.stereoTargetEyeIndexAsBlendIdx0;
    #endif
#else
    #define DEFAULT_UNITY_VERTEX_OUTPUT_STEREO
    #define DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output)
    #define DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO(input, output)
    #define DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input)
#endif


#if !defined(UNITY_VERTEX_OUTPUT_STEREO)
#   define UNITY_VERTEX_OUTPUT_STEREO                           DEFAULT_UNITY_VERTEX_OUTPUT_STEREO
#endif
#if !defined(UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO)
#   define UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output)        DEFAULT_UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output)
#endif
#if !defined(UNITY_TRANSFER_VERTEX_OUTPUT_STEREO)
#   define UNITY_TRANSFER_VERTEX_OUTPUT_STEREO(input, output)   DEFAULT_UNITY_TRANSFER_VERTEX_OUTPUT_STEREO(input, output)
#endif
#if !defined(UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX)
#   define UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input)      DEFAULT_UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input)
#endif

////////////////////////////////////////////////////////
// - UNITY_SETUP_INSTANCE_ID        Should be used at the very beginning of the vertex shader / fragment shader / ray tracing hit shaders,
//                                  so that succeeding code can have access to the global unity_InstanceID.
//                                  Also procedural function is called to setup instance data.
// - UNITY_TRANSFER_INSTANCE_ID     Copy instance ID from input struct to output struct. Used in vertex shader.

#if UNITY_ANY_INSTANCING_ENABLED
    void UnitySetupInstanceID(uint inputInstanceID)
    {
		#if defined(UNITY_SUPPORT_INSTANCING) && defined(DOTS_INSTANCING_ON)
            const int localBaseInstanceId = 0;		// base instance id is always 0 in BRG (avoid using useless UnityDrawCallInfo cbuffer)
		#else
            const int localBaseInstanceId = unity_BaseInstanceID;
		#endif
        #ifdef UNITY_STEREO_INSTANCING_ENABLED
            #if !defined(SHADEROPTIONS_XR_MAX_VIEWS) || SHADEROPTIONS_XR_MAX_VIEWS <= 2
                #if defined(SHADER_API_GLES3)
                    // We must calculate the stereo eye index differently for GLES3
                    // because otherwise,  the unity shader compiler will emit a bitfieldInsert function.
                    // bitfieldInsert requires support for glsl version 400 or later.  Therefore the
                    // generated glsl code will fail to compile on lower end devices.  By changing the
                    // way we calculate the stereo eye index,  we can help the shader compiler to avoid
                    // emitting the bitfieldInsert function and thereby increase the number of devices we
                    // can run stereo instancing on.
                    unity_StereoEyeIndex = round(fmod(inputInstanceID, 2.0));
                    unity_InstanceID = localBaseInstanceId + (inputInstanceID >> 1);
                #else
                    // stereo eye index is automatically figured out from the instance ID
                    unity_StereoEyeIndex = inputInstanceID & 0x01;
                    unity_InstanceID = localBaseInstanceId + (inputInstanceID >> 1);
                #endif
            #else
                unity_StereoEyeIndex = inputInstanceID % _XRViewCount;
                unity_InstanceID = localBaseInstanceId + (inputInstanceID / _XRViewCount);
            #endif
        #elif defined(SHADER_STAGE_RAY_TRACING)
            // InstanceIndex() intrinsic is the global ray tracing instance index in the TLAS and unity_BaseInstanceID is where the array of instances starts in the TLAS
            unity_InstanceID = InstanceIndex() - localBaseInstanceId;
        #else
            unity_InstanceID = inputInstanceID + localBaseInstanceId;
        #endif
    }

    #ifdef UNITY_PROCEDURAL_INSTANCING_ENABLED
        #ifndef UNITY_INSTANCING_PROCEDURAL_FUNC
            #error "UNITY_INSTANCING_PROCEDURAL_FUNC must be defined."
        #else
            void UNITY_INSTANCING_PROCEDURAL_FUNC(); // forward declaration of the procedural function
            #define DEFAULT_UNITY_SETUP_INSTANCE_ID(input)      { UnitySetupInstanceID(UNITY_GET_INSTANCE_ID(input)); UNITY_INSTANCING_PROCEDURAL_FUNC();}
        #endif
    #elif defined(SHADER_STAGE_RAY_TRACING)
        #define DEFAULT_UNITY_SETUP_INSTANCE_ID                 { UnitySetupInstanceID(0);}
    #else
        #define DEFAULT_UNITY_SETUP_INSTANCE_ID(input)          { UnitySetupInstanceID(UNITY_GET_INSTANCE_ID(input));}
    #endif
    #define UNITY_TRANSFER_INSTANCE_ID(input, output)   output.instanceID = UNITY_GET_INSTANCE_ID(input)
#elif defined(SHADER_STAGE_RAY_TRACING)
    #define DEFAULT_UNITY_SETUP_INSTANCE_ID
    #define UNITY_TRANSFER_INSTANCE_ID(input, output)
#else
    #define DEFAULT_UNITY_SETUP_INSTANCE_ID(input)
    #define UNITY_TRANSFER_INSTANCE_ID(input, output)
#endif

#if !defined(UNITY_SETUP_INSTANCE_ID)
    #if defined(SHADER_STAGE_RAY_TRACING)
        #define UNITY_SETUP_INSTANCE_ID DEFAULT_UNITY_SETUP_INSTANCE_ID
    #else
        #define UNITY_SETUP_INSTANCE_ID(input) DEFAULT_UNITY_SETUP_INSTANCE_ID(input)
    #endif
#endif

////////////////////////////////////////////////////////
// instanced property arrays
#if defined(UNITY_INSTANCING_ENABLED) || defined(UNITY_DOTS_INSTANCING_ENABLED)

    #ifdef UNITY_FORCE_MAX_INSTANCE_COUNT
        #define UNITY_INSTANCED_ARRAY_SIZE  UNITY_FORCE_MAX_INSTANCE_COUNT
    #elif defined(UNITY_INSTANCING_SUPPORT_FLEXIBLE_ARRAY_SIZE)
        #define UNITY_INSTANCED_ARRAY_SIZE  2 // minimum array size that ensures dynamic indexing
    #elif defined(UNITY_MAX_INSTANCE_COUNT)
        #define UNITY_INSTANCED_ARRAY_SIZE  UNITY_MAX_INSTANCE_COUNT
    #else
        #if (defined(SHADER_API_VULKAN) && defined(SHADER_API_MOBILE)) || defined(SHADER_API_SWITCH) || defined(SHADER_API_SWITCH2) || defined(SHADER_API_WEBGPU)
            #define UNITY_INSTANCED_ARRAY_SIZE  250
        #else
            #define UNITY_INSTANCED_ARRAY_SIZE  500
        #endif
    #endif

#if defined(UNITY_DOTS_INSTANCING_ENABLED)
    #define UNITY_INSTANCING_BUFFER_START(buf)      UNITY_INSTANCING_CBUFFER_SCOPE_BEGIN(UnityInstancing_##buf)
    #define UNITY_INSTANCING_BUFFER_END(arr)        UNITY_INSTANCING_CBUFFER_SCOPE_END
    #define UNITY_DEFINE_INSTANCED_PROP(type, var)  type var;
    #define UNITY_ACCESS_INSTANCED_PROP(arr, var)   var

    #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/UnityDOTSInstancing.hlsl"
    #if defined(UNITY_SETUP_INSTANCE_ID)
        #undef UNITY_SETUP_INSTANCE_ID
        #define UNITY_SETUP_INSTANCE_ID(input) {\
            DEFAULT_UNITY_SETUP_INSTANCE_ID(input);\
            SetupDOTSVisibleInstancingData();\
            UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES();\
            UNITY_SETUP_DOTS_SH_COEFFS;\
            UNITY_SETUP_DOTS_RENDER_BOUNDS; }
    #endif

#else

#if defined(SHADER_STAGE_RAY_TRACING)
    #define UNITY_INSTANCING_BUFFER_START(buf)
    #define UNITY_INSTANCING_BUFFER_END(arr)
    #define UNITY_DEFINE_INSTANCED_PROP(type, var)  StructuredBuffer<type> var;
    #define UNITY_ACCESS_INSTANCED_PROP(arr, var)   var[unity_InstanceID]
#else
    #define UNITY_INSTANCING_BUFFER_START(buf)      UNITY_INSTANCING_CBUFFER_SCOPE_BEGIN(UnityInstancing_##buf) struct {
    #define UNITY_INSTANCING_BUFFER_END(arr)        } arr##Array[UNITY_INSTANCED_ARRAY_SIZE]; UNITY_INSTANCING_CBUFFER_SCOPE_END
    #define UNITY_DEFINE_INSTANCED_PROP(type, var)  type var;
    #define UNITY_ACCESS_INSTANCED_PROP(arr, var)   arr##Array[unity_InstanceID].var
#endif

    #define UNITY_DOTS_INSTANCING_START(name)
    #define UNITY_DOTS_INSTANCING_END(name)
    #define UNITY_DOTS_INSTANCED_PROP(type, name)

    #define UNITY_ACCESS_DOTS_INSTANCED_PROP(type, var) var
    #define UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP(type, arr, var) UNITY_ACCESS_INSTANCED_PROP(arr, var)

    #define UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(type, var) var
    #define UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP_WITH_DEFAULT(type, arr, var) UNITY_ACCESS_INSTANCED_PROP(arr, var)

    #define UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_CUSTOM_DEFAULT(type, var, default_value) var
    #define UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP_WITH_CUSTOM_DEFAULT(type, arr, var, default_value) UNITY_ACCESS_INSTANCED_PROP(arr, var)
#endif

    // Put worldToObject array to a separate CB if UNITY_ASSUME_UNIFORM_SCALING is defined. Most of the time it will not be used.
    #ifdef UNITY_ASSUME_UNIFORM_SCALING
        #define UNITY_WORLDTOOBJECTARRAY_CB 1
    #else
        #define UNITY_WORLDTOOBJECTARRAY_CB 0
    #endif

    #if defined(UNITY_INSTANCED_LOD_FADE) && (defined(LOD_FADE_PERCENTAGE) || defined(LOD_FADE_CROSSFADE))
        #define UNITY_USE_LODFADE_ARRAY
    #endif

    #if defined(UNITY_INSTANCED_RENDERING_LAYER)
        #define UNITY_USE_RENDERINGLAYER_ARRAY
    #endif

    #ifdef UNITY_INSTANCED_LIGHTMAPSTS
        #ifdef LIGHTMAP_ON
            #define UNITY_USE_LIGHTMAPST_ARRAY
        #endif
        #ifdef DYNAMICLIGHTMAP_ON
            #define UNITY_USE_DYNAMICLIGHTMAPST_ARRAY
        #endif
    #endif

    #if defined(UNITY_INSTANCED_RENDERER_BOUNDS)
        #define UNITY_USE_RENDERER_BOUNDS
    #endif

    #if defined(UNITY_INSTANCED_SH) && !defined(LIGHTMAP_ON)
        #if !defined(DYNAMICLIGHTMAP_ON)
            #define UNITY_USE_SHCOEFFS_ARRAYS
        #endif
        #if defined(SHADOWS_SHADOWMASK)
            #define UNITY_USE_PROBESOCCLUSION_ARRAY
        #endif
    #endif

    #if !defined(UNITY_DOTS_INSTANCING_ENABLED)
    UNITY_INSTANCING_BUFFER_START(PerDraw0)
        #ifndef UNITY_DONT_INSTANCE_OBJECT_MATRICES
            UNITY_DEFINE_INSTANCED_PROP(float4x4, unity_ObjectToWorldArray)
            #if UNITY_WORLDTOOBJECTARRAY_CB == 0
                UNITY_DEFINE_INSTANCED_PROP(float4x4, unity_WorldToObjectArray)
            #endif
        #endif
        #if defined(UNITY_USE_LODFADE_ARRAY) && defined(UNITY_INSTANCING_SUPPORT_FLEXIBLE_ARRAY_SIZE)
            UNITY_DEFINE_INSTANCED_PROP(float2, unity_LODFadeArray)
            #define unity_LODFade UNITY_ACCESS_INSTANCED_PROP(unity_Builtins0, unity_LODFadeArray).xyxx
        #endif
        #if defined(UNITY_USE_RENDERINGLAYER_ARRAY) && defined(UNITY_INSTANCING_SUPPORT_FLEXIBLE_ARRAY_SIZE)
            UNITY_DEFINE_INSTANCED_PROP(float, unity_RenderingLayerArray)
            #define unity_RenderingLayer UNITY_ACCESS_INSTANCED_PROP(unity_Builtins0, unity_RenderingLayerArray).xxxx
            UNITY_DEFINE_INSTANCED_PROP(float, unity_RendererUserValueArray)
            #define unity_RendererUserValue asuint(UNITY_ACCESS_INSTANCED_PROP(unity_Builtins0, unity_RendererUserValueArray).x)
        #endif
    UNITY_INSTANCING_BUFFER_END(unity_Builtins0)

    UNITY_INSTANCING_BUFFER_START(PerDraw1)
        #if !defined(UNITY_DONT_INSTANCE_OBJECT_MATRICES) && UNITY_WORLDTOOBJECTARRAY_CB == 1
            UNITY_DEFINE_INSTANCED_PROP(float4x4, unity_WorldToObjectArray)
        #endif
        #if defined(UNITY_USE_LODFADE_ARRAY) && !defined(UNITY_INSTANCING_SUPPORT_FLEXIBLE_ARRAY_SIZE)
            UNITY_DEFINE_INSTANCED_PROP(float2, unity_LODFadeArray)
            #define unity_LODFade UNITY_ACCESS_INSTANCED_PROP(unity_Builtins1, unity_LODFadeArray).xyxx
        #endif
        #if defined(UNITY_USE_RENDERINGLAYER_ARRAY) && !defined(UNITY_INSTANCING_SUPPORT_FLEXIBLE_ARRAY_SIZE)
            UNITY_DEFINE_INSTANCED_PROP(float, unity_RenderingLayerArray)
            #define unity_RenderingLayer UNITY_ACCESS_INSTANCED_PROP(unity_Builtins1, unity_RenderingLayerArray).xxxx
            UNITY_DEFINE_INSTANCED_PROP(float, unity_RendererUserValueArray)
            #define unity_RendererUserValue asuint(UNITY_ACCESS_INSTANCED_PROP(unity_Builtins1, unity_RendererUserValueArray).x)
    #endif
        #if defined(UNITY_USE_RENDERER_BOUNDS)
            UNITY_DEFINE_INSTANCED_PROP(float4, unity_RendererBounds_MinArray)
            UNITY_DEFINE_INSTANCED_PROP(float4, unity_RendererBounds_MaxArray)
            #define unity_RendererBounds_Min UNITY_ACCESS_INSTANCED_PROP(unity_Builtins1, unity_RendererBounds_MinArray)
            #define unity_RendererBounds_Max UNITY_ACCESS_INSTANCED_PROP(unity_Builtins1, unity_RendererBounds_MaxArray)
        #endif
    UNITY_INSTANCING_BUFFER_END(unity_Builtins1)

    UNITY_INSTANCING_BUFFER_START(PerDraw2)
        #ifdef UNITY_USE_LIGHTMAPST_ARRAY
            UNITY_DEFINE_INSTANCED_PROP(float4, unity_LightmapSTArray)
            UNITY_DEFINE_INSTANCED_PROP(float4, unity_LightmapIndexArray)
            #define unity_LightmapST UNITY_ACCESS_INSTANCED_PROP(unity_Builtins2, unity_LightmapSTArray)
        #endif
        #ifdef UNITY_USE_DYNAMICLIGHTMAPST_ARRAY
            UNITY_DEFINE_INSTANCED_PROP(float4, unity_DynamicLightmapSTArray)
            #define unity_DynamicLightmapST UNITY_ACCESS_INSTANCED_PROP(unity_Builtins2, unity_DynamicLightmapSTArray)
        #endif
        #ifdef UNITY_USE_SHCOEFFS_ARRAYS
            UNITY_DEFINE_INSTANCED_PROP(half4, unity_SHArArray)
            UNITY_DEFINE_INSTANCED_PROP(half4, unity_SHAgArray)
            UNITY_DEFINE_INSTANCED_PROP(half4, unity_SHAbArray)
            UNITY_DEFINE_INSTANCED_PROP(half4, unity_SHBrArray)
            UNITY_DEFINE_INSTANCED_PROP(half4, unity_SHBgArray)
            UNITY_DEFINE_INSTANCED_PROP(half4, unity_SHBbArray)
            UNITY_DEFINE_INSTANCED_PROP(half4, unity_SHCArray)
            #define unity_SHAr UNITY_ACCESS_INSTANCED_PROP(unity_Builtins2, unity_SHArArray)
            #define unity_SHAg UNITY_ACCESS_INSTANCED_PROP(unity_Builtins2, unity_SHAgArray)
            #define unity_SHAb UNITY_ACCESS_INSTANCED_PROP(unity_Builtins2, unity_SHAbArray)
            #define unity_SHBr UNITY_ACCESS_INSTANCED_PROP(unity_Builtins2, unity_SHBrArray)
            #define unity_SHBg UNITY_ACCESS_INSTANCED_PROP(unity_Builtins2, unity_SHBgArray)
            #define unity_SHBb UNITY_ACCESS_INSTANCED_PROP(unity_Builtins2, unity_SHBbArray)
            #define unity_SHC  UNITY_ACCESS_INSTANCED_PROP(unity_Builtins2, unity_SHCArray)
        #endif
        #ifdef UNITY_USE_PROBESOCCLUSION_ARRAY
            UNITY_DEFINE_INSTANCED_PROP(half4, unity_ProbesOcclusionArray)
            #define unity_ProbesOcclusion UNITY_ACCESS_INSTANCED_PROP(unity_Builtins2, unity_ProbesOcclusionArray)
        #endif
    UNITY_INSTANCING_BUFFER_END(unity_Builtins2)

    UNITY_INSTANCING_BUFFER_START(PerDraw3)
        UNITY_DEFINE_INSTANCED_PROP(float4x4, unity_PrevObjectToWorldArray)
        UNITY_DEFINE_INSTANCED_PROP(float4x4, unity_PrevWorldToObjectArray)
    UNITY_INSTANCING_BUFFER_END(unity_Builtins3)
    #endif

    #if defined(UNITY_DOTS_INSTANCING_ENABLED)
        #undef UNITY_MATRIX_M
        #undef UNITY_MATRIX_I_M
        #undef UNITY_PREV_MATRIX_M
        #undef UNITY_PREV_MATRIX_I_M

        #define UNITY_DOTS_MATRIX_M        LoadDOTSInstancedData_float4x4_from_float3x4(UNITY_DOTS_INSTANCED_METADATA_NAME(float3x4, unity_ObjectToWorld))
        #define UNITY_DOTS_MATRIX_I_M      LoadDOTSInstancedData_float4x4_from_float3x4(UNITY_DOTS_INSTANCED_METADATA_NAME(float3x4, unity_WorldToObject))
        #define UNITY_DOTS_PREV_MATRIX_M   LoadDOTSInstancedData_float4x4_from_float3x4(UNITY_DOTS_INSTANCED_METADATA_NAME(float3x4, unity_MatrixPreviousM))
        #define UNITY_DOTS_PREV_MATRIX_I_M LoadDOTSInstancedData_float4x4_from_float3x4(UNITY_DOTS_INSTANCED_METADATA_NAME(float3x4, unity_MatrixPreviousMI))

        #ifdef MODIFY_MATRIX_FOR_CAMERA_RELATIVE_RENDERING
            #define UNITY_MATRIX_M        ApplyCameraTranslationToMatrix(UNITY_DOTS_MATRIX_M)
            #define UNITY_MATRIX_I_M      ApplyCameraTranslationToInverseMatrix(UNITY_DOTS_MATRIX_I_M)
            #define UNITY_PREV_MATRIX_M   ApplyCameraTranslationToMatrix(UNITY_DOTS_PREV_MATRIX_M)
            #define UNITY_PREV_MATRIX_I_M ApplyCameraTranslationToInverseMatrix(UNITY_DOTS_PREV_MATRIX_I_M)
        #else
            #define UNITY_MATRIX_M        UNITY_DOTS_MATRIX_M
            #define UNITY_MATRIX_I_M      UNITY_DOTS_MATRIX_I_M
            #define UNITY_PREV_MATRIX_M   UNITY_DOTS_PREV_MATRIX_M
            #define UNITY_PREV_MATRIX_I_M UNITY_DOTS_PREV_MATRIX_I_M
        #endif
    #else

    #ifndef UNITY_DONT_INSTANCE_OBJECT_MATRICES
        #undef UNITY_MATRIX_M
        #undef UNITY_MATRIX_I_M
        #undef UNITY_PREV_MATRIX_M
        #undef UNITY_PREV_MATRIX_I_M

        // Use #if instead of preprocessor concatenation to avoid really hard to debug
        // preprocessing issues in some cases.
        #if UNITY_WORLDTOOBJECTARRAY_CB == 0
            #define UNITY_BUILTINS_WITH_WORLDTOOBJECTARRAY unity_Builtins0
        #else
            #define UNITY_BUILTINS_WITH_WORLDTOOBJECTARRAY unity_Builtins1
        #endif

        #ifdef MODIFY_MATRIX_FOR_CAMERA_RELATIVE_RENDERING
            #define UNITY_MATRIX_M         ApplyCameraTranslationToMatrix(UNITY_ACCESS_INSTANCED_PROP(unity_Builtins0, unity_ObjectToWorldArray))
            #define UNITY_MATRIX_I_M       ApplyCameraTranslationToInverseMatrix(UNITY_ACCESS_INSTANCED_PROP(UNITY_BUILTINS_WITH_WORLDTOOBJECTARRAY, unity_WorldToObjectArray))
            #define UNITY_PREV_MATRIX_M    ApplyCameraTranslationToMatrix(UNITY_ACCESS_INSTANCED_PROP(unity_Builtins3, unity_PrevObjectToWorldArray))
            #define UNITY_PREV_MATRIX_I_M  ApplyCameraTranslationToInverseMatrix(UNITY_ACCESS_INSTANCED_PROP(unity_Builtins3, unity_PrevWorldToObjectArray))
        #else
            #define UNITY_MATRIX_M         UNITY_ACCESS_INSTANCED_PROP(unity_Builtins0, unity_ObjectToWorldArray)
            #define UNITY_MATRIX_I_M       UNITY_ACCESS_INSTANCED_PROP(UNITY_BUILTINS_WITH_WORLDTOOBJECTARRAY, unity_WorldToObjectArray)
            #define UNITY_PREV_MATRIX_M    UNITY_ACCESS_INSTANCED_PROP(unity_Builtins3, unity_PrevObjectToWorldArray)
            #define UNITY_PREV_MATRIX_I_M  UNITY_ACCESS_INSTANCED_PROP(unity_Builtins3, unity_PrevWorldToObjectArray)
        #endif
    #endif

    #endif

#else // UNITY_INSTANCING_ENABLED

    // in procedural mode we don't need cbuffer, and properties are not uniforms
    #ifdef UNITY_PROCEDURAL_INSTANCING_ENABLED
        #define UNITY_INSTANCING_BUFFER_START(buf)
        #define UNITY_INSTANCING_BUFFER_END(arr)
        #define UNITY_DEFINE_INSTANCED_PROP(type, var)      static type var;
    #else
        #define UNITY_INSTANCING_BUFFER_START(buf)          CBUFFER_START(buf)
        #define UNITY_INSTANCING_BUFFER_END(arr)            CBUFFER_END
        #define UNITY_DEFINE_INSTANCED_PROP(type, var)      type var;
    #endif

    #define UNITY_ACCESS_INSTANCED_PROP(arr, var)           var

#endif // UNITY_INSTANCING_ENABLED

#endif // UNITY_INSTANCING_INCLUDED
```
