---
title: "Shader Viewer - <URP>/ShaderLibrary/Input.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/Input.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 240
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
| Macro | `UNIVERSAL_INPUT_INCLUDED` | 2 | [go](#mc-universal-input-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal-config/Runtime/ShaderConfig.cs.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-config-runtime-shaderconfig-cs-hlsl-l6) |
| Macro | `MAX_VISIBLE_LIGHTS_UBO` | 8 | [go](#mc-max-visible-lights-ubo-l8) |
| Macro | `MAX_VISIBLE_LIGHTS_SSBO` | 9 | [go](#mc-max-visible-lights-ssbo-l9) |
| Macro | `USE_STRUCTURED_BUFFER_FOR_LIGHT_DATA` | 12 | [go](#mc-use-structured-buffer-for-light-data-l12) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ShaderTypes.cs.hlsl` | 14 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-shadertypes-cs-hlsl-l14) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Deprecated.hlsl` | 15 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-deprecated-hlsl-l15) |
| Macro | `MAX_VISIBLE_LIGHTS` | 19 | [go](#mc-max-visible-lights-l19) |
| Macro | `MAX_VISIBLE_LIGHTS` | 22 | [go](#mc-max-visible-lights-l22) |
| Macro | `MAX_VISIBLE_LIGHTS` | 24 | [go](#mc-max-visible-lights-l24) |
| Macro | `MAX_ZBIN_VEC4S` | 28 | [go](#mc-max-zbin-vec4s-l28) |
| Macro | `MAX_LIGHTS_PER_TILE` | 30 | [go](#mc-max-lights-per-tile-l30) |
| Macro | `MAX_TILE_VEC4S` | 31 | [go](#mc-max-tile-vec4s-l31) |
| Macro | `MAX_REFLECTION_PROBES` | 32 | [go](#mc-max-reflection-probes-l32) |
| Macro | `MAX_LIGHTS_PER_TILE` | 34 | [go](#mc-max-lights-per-tile-l34) |
| Macro | `MAX_TILE_VEC4S` | 35 | [go](#mc-max-tile-vec4s-l35) |
| Macro | `MAX_REFLECTION_PROBES` | 36 | [go](#mc-max-reflection-probes-l36) |
| Macro | `MAX_LIGHTS_PER_TILE` | 38 | [go](#mc-max-lights-per-tile-l38) |
| Macro | `MAX_TILE_VEC4S` | 39 | [go](#mc-max-tile-vec4s-l39) |
| Macro | `MAX_REFLECTION_PROBES` | 40 | [go](#mc-max-reflection-probes-l40) |
| Struct | `InputData` | 43 | [go](#st-inputdata-l43) |
| Macro | `_InvCameraViewProj` | 107 | [go](#mc-invcameraviewproj-l107) |
| Macro | `URP_FP_ZBIN_SCALE` | 143 | [go](#mc-urp-fp-zbin-scale-l143) |
| Macro | `URP_FP_ZBIN_OFFSET` | 144 | [go](#mc-urp-fp-zbin-offset-l144) |
| Macro | `URP_FP_PROBES_BEGIN` | 145 | [go](#mc-urp-fp-probes-begin-l145) |
| Macro | `URP_FP_DIRECTIONAL_LIGHTS_COUNT` | 148 | [go](#mc-urp-fp-directional-lights-count-l148) |
| Macro | `URP_FP_TILE_SCALE` | 151 | [go](#mc-urp-fp-tile-scale-l151) |
| Macro | `URP_FP_TILE_COUNT_X` | 152 | [go](#mc-urp-fp-tile-count-x-l152) |
| Macro | `URP_FP_WORDS_PER_TILE` | 153 | [go](#mc-urp-fp-words-per-tile-l153) |
| Macro | `URP_FP_ZBIN_COUNT` | 155 | [go](#mc-urp-fp-zbin-count-l155) |
| Macro | `URP_FP_TILE_COUNT` | 156 | [go](#mc-urp-fp-tile-count-l156) |
| Macro | `samplerurp_ReflProbes_Atlas` | 193 | [go](#mc-samplerurp-reflprobes-atlas-l193) |
| Macro | `UNITY_MATRIX_M` | 209 | [go](#mc-unity-matrix-m-l209) |
| Macro | `UNITY_MATRIX_I_M` | 210 | [go](#mc-unity-matrix-i-m-l210) |
| Macro | `UNITY_MATRIX_V` | 211 | [go](#mc-unity-matrix-v-l211) |
| Macro | `UNITY_MATRIX_I_V` | 212 | [go](#mc-unity-matrix-i-v-l212) |
| Macro | `UNITY_MATRIX_P` | 213 | [go](#mc-unity-matrix-p-l213) |
| Macro | `UNITY_MATRIX_I_P` | 214 | [go](#mc-unity-matrix-i-p-l214) |
| Macro | `UNITY_MATRIX_VP` | 215 | [go](#mc-unity-matrix-vp-l215) |
| Macro | `UNITY_MATRIX_I_VP` | 216 | [go](#mc-unity-matrix-i-vp-l216) |
| Macro | `UNITY_MATRIX_MV` | 217 | [go](#mc-unity-matrix-mv-l217) |
| Macro | `UNITY_MATRIX_T_MV` | 218 | [go](#mc-unity-matrix-t-mv-l218) |
| Macro | `UNITY_MATRIX_IT_MV` | 219 | [go](#mc-unity-matrix-it-mv-l219) |
| Macro | `UNITY_MATRIX_MVP` | 220 | [go](#mc-unity-matrix-mvp-l220) |
| Macro | `UNITY_PREV_MATRIX_M` | 221 | [go](#mc-unity-prev-matrix-m-l221) |
| Macro | `UNITY_PREV_MATRIX_I_M` | 222 | [go](#mc-unity-prev-matrix-i-m-l222) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/UnityInput.hlsl` | 228 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l228) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/UnityInstancing.hlsl` | 229 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-unityinstancing-hlsl-l229) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/UniversalDOTSInstancing.hlsl` | 230 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-universaldotsinstancing-hlsl-l230) |
| Include | `Packages/com.unity.visualeffectgraph/Shaders/VFXMatricesOverride.hlsl` | 234 | [go](#in-packages-com-unity-visualeffectgraph-shaders-vfxmatricesoverride-hlsl-l234) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/SpaceTransforms.hlsl` | 237 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-spacetransforms-hlsl-l237) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/Input.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/Input.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-input-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-config-runtime-shaderconfig-cs-hlsl-l6"></a>
<a id="mc-max-visible-lights-ubo-l8"></a>
<a id="mc-max-visible-lights-ssbo-l9"></a>
<a id="mc-use-structured-buffer-for-light-data-l12"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-shadertypes-cs-hlsl-l14"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-deprecated-hlsl-l15"></a>
<a id="mc-max-visible-lights-l19"></a>
<a id="mc-max-visible-lights-l22"></a>
<a id="mc-max-visible-lights-l24"></a>
<a id="mc-max-zbin-vec4s-l28"></a>
<a id="mc-max-lights-per-tile-l30"></a>
<a id="mc-max-tile-vec4s-l31"></a>
<a id="mc-max-reflection-probes-l32"></a>
<a id="mc-max-lights-per-tile-l34"></a>
<a id="mc-max-tile-vec4s-l35"></a>
<a id="mc-max-reflection-probes-l36"></a>
<a id="mc-max-lights-per-tile-l38"></a>
<a id="mc-max-tile-vec4s-l39"></a>
<a id="mc-max-reflection-probes-l40"></a>
<a id="st-inputdata-l43"></a>
<a id="mc-invcameraviewproj-l107"></a>
<a id="mc-urp-fp-zbin-scale-l143"></a>
<a id="mc-urp-fp-zbin-offset-l144"></a>
<a id="mc-urp-fp-probes-begin-l145"></a>
<a id="mc-urp-fp-directional-lights-count-l148"></a>
<a id="mc-urp-fp-tile-scale-l151"></a>
<a id="mc-urp-fp-tile-count-x-l152"></a>
<a id="mc-urp-fp-words-per-tile-l153"></a>
<a id="mc-urp-fp-zbin-count-l155"></a>
<a id="mc-urp-fp-tile-count-l156"></a>
<a id="mc-samplerurp-reflprobes-atlas-l193"></a>
<a id="mc-unity-matrix-m-l209"></a>
<a id="mc-unity-matrix-i-m-l210"></a>
<a id="mc-unity-matrix-v-l211"></a>
<a id="mc-unity-matrix-i-v-l212"></a>
<a id="mc-unity-matrix-p-l213"></a>
<a id="mc-unity-matrix-i-p-l214"></a>
<a id="mc-unity-matrix-vp-l215"></a>
<a id="mc-unity-matrix-i-vp-l216"></a>
<a id="mc-unity-matrix-mv-l217"></a>
<a id="mc-unity-matrix-t-mv-l218"></a>
<a id="mc-unity-matrix-it-mv-l219"></a>
<a id="mc-unity-matrix-mvp-l220"></a>
<a id="mc-unity-prev-matrix-m-l221"></a>
<a id="mc-unity-prev-matrix-i-m-l222"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l228"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-unityinstancing-hlsl-l229"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-universaldotsinstancing-hlsl-l230"></a>
<a id="in-packages-com-unity-visualeffectgraph-shaders-vfxmatricesoverride-hlsl-l234"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-spacetransforms-hlsl-l237"></a>
</div>
