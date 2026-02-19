---
title: "Shader Viewer - <CORE>/ShaderLibrary/UnityInstancing.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/UnityInstancing.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 504
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- include 인덱스: [symbols/includes.md](../../../symbols/includes.md)
- compute 파일 인덱스: [symbols/compute-files.md](../../../symbols/compute-files.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Index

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
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/UnityDOTSInstancing.hlsl` | 278 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-unitydotsinstancing-hlsl-l278) |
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

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/UnityInstancing.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/UnityInstancing.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-instancing-included-l2"></a>
<a id="mc-unity-support-instancing-l5"></a>
<a id="mc-unity-support-instancing-l9"></a>
<a id="mc-unity-support-stereo-instancing-l13"></a>
<a id="mc-unity-instancing-support-flexible-array-size-l18"></a>
<a id="mc-unity-instancing-enabled-l32"></a>
<a id="mc-unity-procedural-instancing-enabled-l35"></a>
<a id="mc-unity-dots-instancing-enabled-l38"></a>
<a id="mc-unity-dots-instancing-uniform-buffer-l42"></a>
<a id="mc-unity-stereo-instancing-enabled-l47"></a>
<a id="mc-unity-any-instancing-enabled-l51"></a>
<a id="mc-unity-any-instancing-enabled-l53"></a>
<a id="mc-unity-instancing-cbuffer-scope-begin-l72"></a>
<a id="mc-unity-instancing-cbuffer-scope-end-l73"></a>
<a id="mc-unity-instancing-cbuffer-scope-begin-l75"></a>
<a id="mc-unity-instancing-cbuffer-scope-end-l76"></a>
<a id="mc-default-unity-vertex-input-instance-id-l99"></a>
<a id="mc-unity-get-instance-id-l100"></a>
<a id="mc-default-unity-vertex-input-instance-id-l103"></a>
<a id="mc-unity-get-instance-id-l104"></a>
<a id="mc-default-unity-vertex-input-instance-id-l106"></a>
<a id="mc-unity-get-instance-id-l107"></a>
<a id="mc-default-unity-vertex-input-instance-id-l112"></a>
<a id="mc-unity-vertex-input-instance-id-l116"></a>
<a id="mc-default-unity-vertex-output-stereo-l127"></a>
<a id="mc-default-unity-initialize-vertex-output-stereo-l128"></a>
<a id="mc-default-unity-transfer-vertex-output-stereo-l129"></a>
<a id="mc-default-unity-setup-stereo-eye-index-post-vertex-l130"></a>
<a id="mc-default-unity-vertex-output-stereo-l135"></a>
<a id="mc-default-unity-initialize-vertex-output-stereo-l136"></a>
<a id="mc-default-unity-transfer-vertex-output-stereo-l137"></a>
<a id="mc-default-unity-setup-stereo-eye-index-post-vertex-l138"></a>
<a id="mc-default-unity-vertex-output-stereo-l140"></a>
<a id="mc-default-unity-initialize-vertex-output-stereo-l141"></a>
<a id="mc-default-unity-transfer-vertex-output-stereo-l142"></a>
<a id="mc-default-unity-setup-stereo-eye-index-post-vertex-l143"></a>
<a id="mc-default-unity-vertex-output-stereo-l146"></a>
<a id="mc-default-unity-initialize-vertex-output-stereo-l147"></a>
<a id="mc-default-unity-transfer-vertex-output-stereo-l148"></a>
<a id="mc-default-unity-setup-stereo-eye-index-post-vertex-l149"></a>
<a id="mc-default-unity-vertex-output-stereo-l153"></a>
<a id="mc-default-unity-initialize-vertex-output-stereo-l154"></a>
<a id="mc-default-unity-transfer-vertex-output-stereo-l155"></a>
<a id="mc-default-unity-setup-stereo-eye-index-post-vertex-l157"></a>
<a id="mc-default-unity-setup-stereo-eye-index-post-vertex-l159"></a>
<a id="mc-default-unity-vertex-output-stereo-l162"></a>
<a id="mc-default-unity-initialize-vertex-output-stereo-l163"></a>
<a id="mc-default-unity-transfer-vertex-output-stereo-l164"></a>
<a id="mc-default-unity-setup-stereo-eye-index-post-vertex-l165"></a>
<a id="mc-unity-vertex-output-stereo-l170"></a>
<a id="mc-unity-initialize-vertex-output-stereo-l173"></a>
<a id="mc-unity-transfer-vertex-output-stereo-l176"></a>
<a id="mc-unity-setup-stereo-eye-index-post-vertex-l179"></a>
<a id="fn-unitysetupinstanceid-l189"></a>
<a id="mc-default-unity-setup-instance-id-l230"></a>
<a id="mc-default-unity-setup-instance-id-l233"></a>
<a id="mc-default-unity-setup-instance-id-l235"></a>
<a id="mc-unity-transfer-instance-id-l237"></a>
<a id="mc-default-unity-setup-instance-id-l239"></a>
<a id="mc-unity-transfer-instance-id-l240"></a>
<a id="mc-default-unity-setup-instance-id-l242"></a>
<a id="mc-unity-transfer-instance-id-l243"></a>
<a id="mc-unity-setup-instance-id-l248"></a>
<a id="mc-unity-setup-instance-id-l250"></a>
<a id="mc-unity-instanced-array-size-l259"></a>
<a id="mc-unity-instanced-array-size-l261"></a>
<a id="mc-unity-instanced-array-size-l263"></a>
<a id="mc-unity-instanced-array-size-l266"></a>
<a id="mc-unity-instanced-array-size-l268"></a>
<a id="mc-unity-instancing-buffer-start-l273"></a>
<a id="mc-unity-instancing-buffer-end-l274"></a>
<a id="mc-unity-define-instanced-prop-l275"></a>
<a id="mc-unity-access-instanced-prop-l276"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-unitydotsinstancing-hlsl-l278"></a>
<a id="mc-unity-setup-instance-id-l281"></a>
<a id="mc-unity-instancing-buffer-start-l292"></a>
<a id="mc-unity-instancing-buffer-end-l293"></a>
<a id="mc-unity-define-instanced-prop-l294"></a>
<a id="mc-unity-access-instanced-prop-l295"></a>
<a id="mc-unity-instancing-buffer-start-l297"></a>
<a id="mc-unity-instancing-buffer-end-l298"></a>
<a id="mc-unity-define-instanced-prop-l299"></a>
<a id="mc-unity-access-instanced-prop-l300"></a>
<a id="mc-unity-dots-instancing-start-l303"></a>
<a id="mc-unity-dots-instancing-end-l304"></a>
<a id="mc-unity-dots-instanced-prop-l305"></a>
<a id="mc-unity-access-dots-instanced-prop-l307"></a>
<a id="mc-unity-access-dots-and-traditional-instanced-prop-l308"></a>
<a id="mc-unity-access-dots-instanced-prop-with-default-l310"></a>
<a id="mc-unity-access-dots-and-traditional-instanced-prop-with-default-l311"></a>
<a id="mc-unity-access-dots-instanced-prop-with-custom-default-l313"></a>
<a id="mc-unity-access-dots-and-traditional-instanced-prop-with-custom-default-l314"></a>
<a id="mc-unity-worldtoobjectarray-cb-l319"></a>
<a id="mc-unity-worldtoobjectarray-cb-l321"></a>
<a id="mc-unity-use-lodfade-array-l325"></a>
<a id="mc-unity-use-renderinglayer-array-l329"></a>
<a id="mc-unity-use-lightmapst-array-l334"></a>
<a id="mc-unity-use-dynamiclightmapst-array-l337"></a>
<a id="mc-unity-use-renderer-bounds-l342"></a>
<a id="mc-unity-use-shcoeffs-arrays-l347"></a>
<a id="mc-unity-use-probesocclusion-array-l350"></a>
<a id="mc-unity-lodfade-l364"></a>
<a id="mc-unity-renderinglayer-l368"></a>
<a id="mc-unity-rendereruservalue-l370"></a>
<a id="mc-unity-lodfade-l380"></a>
<a id="mc-unity-renderinglayer-l384"></a>
<a id="mc-unity-rendereruservalue-l386"></a>
<a id="mc-unity-rendererbounds-min-l391"></a>
<a id="mc-unity-rendererbounds-max-l392"></a>
<a id="mc-unity-lightmapst-l400"></a>
<a id="mc-unity-dynamiclightmapst-l404"></a>
<a id="mc-unity-shar-l414"></a>
<a id="mc-unity-shag-l415"></a>
<a id="mc-unity-shab-l416"></a>
<a id="mc-unity-shbr-l417"></a>
<a id="mc-unity-shbg-l418"></a>
<a id="mc-unity-shbb-l419"></a>
<a id="mc-unity-shc-l420"></a>
<a id="mc-unity-probesocclusion-l424"></a>
<a id="mc-unity-dots-matrix-m-l440"></a>
<a id="mc-unity-dots-matrix-i-m-l441"></a>
<a id="mc-unity-dots-prev-matrix-m-l442"></a>
<a id="mc-unity-dots-prev-matrix-i-m-l443"></a>
<a id="mc-unity-matrix-m-l446"></a>
<a id="mc-unity-matrix-i-m-l447"></a>
<a id="mc-unity-prev-matrix-m-l448"></a>
<a id="mc-unity-prev-matrix-i-m-l449"></a>
<a id="mc-unity-matrix-m-l451"></a>
<a id="mc-unity-matrix-i-m-l452"></a>
<a id="mc-unity-prev-matrix-m-l453"></a>
<a id="mc-unity-prev-matrix-i-m-l454"></a>
<a id="mc-unity-builtins-with-worldtoobjectarray-l467"></a>
<a id="mc-unity-builtins-with-worldtoobjectarray-l469"></a>
<a id="mc-unity-matrix-m-l473"></a>
<a id="mc-unity-matrix-i-m-l474"></a>
<a id="mc-unity-prev-matrix-m-l475"></a>
<a id="mc-unity-prev-matrix-i-m-l476"></a>
<a id="mc-unity-matrix-m-l478"></a>
<a id="mc-unity-matrix-i-m-l479"></a>
<a id="mc-unity-prev-matrix-m-l480"></a>
<a id="mc-unity-prev-matrix-i-m-l481"></a>
<a id="mc-unity-instancing-buffer-start-l491"></a>
<a id="mc-unity-instancing-buffer-end-l492"></a>
<a id="mc-unity-define-instanced-prop-l493"></a>
<a id="mc-unity-instancing-buffer-start-l495"></a>
<a id="mc-unity-instancing-buffer-end-l496"></a>
<a id="mc-unity-define-instanced-prop-l497"></a>
<a id="mc-unity-access-instanced-prop-l500"></a>
</div>
