---
title: "Shader Viewer - <URP>/ShaderLibrary/GBufferCommon.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/GBufferCommon.hlsl`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 145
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
| Macro | `UNIVERSAL_GBUFFERCOMMON_INCLUDED` | 4 | [go](#mc-universal-gbuffercommon-included-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Packing.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-packing-hlsl-l7) |
| Macro | `kMaterialFlagReceiveShadowsOff` | 11 | [go](#mc-kmaterialflagreceiveshadowsoff-l11) |
| Macro | `kMaterialFlagSpecularHighlightsOff` | 12 | [go](#mc-kmaterialflagspecularhighlightsoff-l12) |
| Macro | `kMaterialFlagSubtractiveMixedLighting` | 13 | [go](#mc-kmaterialflagsubtractivemixedlighting-l13) |
| Macro | `kMaterialFlagSpecularSetup` | 14 | [go](#mc-kmaterialflagspecularsetup-l14) |
| Macro | `GBUFFER_FBFETCH_AVAILABLE` | 19 | [go](#mc-gbuffer-fbfetch-available-l19) |
| Macro | `GBUFFER_FEATURE_DEPTH` | 23 | [go](#mc-gbuffer-feature-depth-l23) |
| Macro | `GBUFFER_FEATURE_SHADOWMASK` | 27 | [go](#mc-gbuffer-feature-shadowmask-l27) |
| Macro | `GBUFFER_FEATURE_SHADOWMASK` | 29 | [go](#mc-gbuffer-feature-shadowmask-l29) |
| Macro | `GBUFFER_FEATURE_SHADOWMASK` | 31 | [go](#mc-gbuffer-feature-shadowmask-l31) |
| Macro | `GBUFFER_FEATURE_RENDERING_LAYERS` | 35 | [go](#mc-gbuffer-feature-rendering-layers-l35) |
| Macro | `GBUFFER_IDX_RGB_BASECOLOR_A_FLAGS` | 40 | [go](#mc-gbuffer-idx-rgb-basecolor-a-flags-l40) |
| Macro | `GBUFFER_IDX_RGB_SPECULAR_R_METALLIC_A_OCCLUSION` | 41 | [go](#mc-gbuffer-idx-rgb-specular-r-metallic-a-occlusion-l41) |
| Macro | `GBUFFER_IDX_RGB_NORMALS_A_SMOOTHNESS` | 42 | [go](#mc-gbuffer-idx-rgb-normals-a-smoothness-l42) |
| Macro | `GBUFFER_IDX_AFTER` | 45 | [go](#mc-gbuffer-idx-after-l45) |
| Macro | `GBUFFER_IDX_AFTER_0` | 46 | [go](#mc-gbuffer-idx-after-0-l46) |
| Macro | `GBUFFER_IDX_AFTER_1` | 47 | [go](#mc-gbuffer-idx-after-1-l47) |
| Macro | `GBUFFER_IDX_AFTER_2` | 48 | [go](#mc-gbuffer-idx-after-2-l48) |
| Macro | `GBUFFER_IDX_AFTER_3` | 49 | [go](#mc-gbuffer-idx-after-3-l49) |
| Macro | `GBUFFER_IDX_AFTER_4` | 50 | [go](#mc-gbuffer-idx-after-4-l50) |
| Macro | `GBUFFER_IDX_AFTER_5` | 51 | [go](#mc-gbuffer-idx-after-5-l51) |
| Macro | `GBUFFER_IDX_AFTER_6` | 52 | [go](#mc-gbuffer-idx-after-6-l52) |
| Macro | `GBUFFER_IDX_AFTER_7` | 53 | [go](#mc-gbuffer-idx-after-7-l53) |
| Macro | `GBUFFER_IDX_R_DEPTH` | 61 | [go](#mc-gbuffer-idx-r-depth-l61) |
| Macro | `GBUFFER_IDX_R_RENDERING_LAYERS` | 64 | [go](#mc-gbuffer-idx-r-rendering-layers-l64) |
| Macro | `GBUFFER_IDX_RGBA_SHADOWMASK` | 67 | [go](#mc-gbuffer-idx-rgba-shadowmask-l67) |
| Macro | `GBUFFER_IDX_RGBA_SHADOWMASK` | 71 | [go](#mc-gbuffer-idx-rgba-shadowmask-l71) |
| Macro | `GBUFFER_IDX_R_RENDERING_LAYERS` | 75 | [go](#mc-gbuffer-idx-r-rendering-layers-l75) |
| Macro | `GBUFFER_IDX_RGBA_SHADOWMASK` | 78 | [go](#mc-gbuffer-idx-rgba-shadowmask-l78) |
| Macro | `GBUFFER_IDX_RGBA_SHADOWMASK` | 82 | [go](#mc-gbuffer-idx-rgba-shadowmask-l82) |
| Struct | `GBufferData` | 86 | [go](#st-gbufferdata-l86) |
| Function | `PackGBufferMaterialFlags` | 108 | [go](#fn-packgbuffermaterialflags-l108) |
| Function | `UnpackGBufferMaterialFlags` | 113 | [go](#fn-unpackgbuffermaterialflags-l113) |
| Function | `PackGBufferNormal` | 120 | [go](#fn-packgbuffernormal-l120) |
| Function | `UnpackGBufferNormal` | 127 | [go](#fn-unpackgbuffernormal-l127) |
| Function | `PackGBufferNormal` | 136 | [go](#fn-packgbuffernormal-l136) |
| Function | `UnpackGBufferNormal` | 139 | [go](#fn-unpackgbuffernormal-l139) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/GBufferCommon.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/GBufferCommon.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-gbuffercommon-included-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-packing-hlsl-l7"></a>
<a id="mc-kmaterialflagreceiveshadowsoff-l11"></a>
<a id="mc-kmaterialflagspecularhighlightsoff-l12"></a>
<a id="mc-kmaterialflagsubtractivemixedlighting-l13"></a>
<a id="mc-kmaterialflagspecularsetup-l14"></a>
<a id="mc-gbuffer-fbfetch-available-l19"></a>
<a id="mc-gbuffer-feature-depth-l23"></a>
<a id="mc-gbuffer-feature-shadowmask-l27"></a>
<a id="mc-gbuffer-feature-shadowmask-l29"></a>
<a id="mc-gbuffer-feature-shadowmask-l31"></a>
<a id="mc-gbuffer-feature-rendering-layers-l35"></a>
<a id="mc-gbuffer-idx-rgb-basecolor-a-flags-l40"></a>
<a id="mc-gbuffer-idx-rgb-specular-r-metallic-a-occlusion-l41"></a>
<a id="mc-gbuffer-idx-rgb-normals-a-smoothness-l42"></a>
<a id="mc-gbuffer-idx-after-l45"></a>
<a id="mc-gbuffer-idx-after-0-l46"></a>
<a id="mc-gbuffer-idx-after-1-l47"></a>
<a id="mc-gbuffer-idx-after-2-l48"></a>
<a id="mc-gbuffer-idx-after-3-l49"></a>
<a id="mc-gbuffer-idx-after-4-l50"></a>
<a id="mc-gbuffer-idx-after-5-l51"></a>
<a id="mc-gbuffer-idx-after-6-l52"></a>
<a id="mc-gbuffer-idx-after-7-l53"></a>
<a id="mc-gbuffer-idx-r-depth-l61"></a>
<a id="mc-gbuffer-idx-r-rendering-layers-l64"></a>
<a id="mc-gbuffer-idx-rgba-shadowmask-l67"></a>
<a id="mc-gbuffer-idx-rgba-shadowmask-l71"></a>
<a id="mc-gbuffer-idx-r-rendering-layers-l75"></a>
<a id="mc-gbuffer-idx-rgba-shadowmask-l78"></a>
<a id="mc-gbuffer-idx-rgba-shadowmask-l82"></a>
<a id="st-gbufferdata-l86"></a>
<a id="fn-packgbuffermaterialflags-l108"></a>
<a id="fn-unpackgbuffermaterialflags-l113"></a>
<a id="fn-packgbuffernormal-l120"></a>
<a id="fn-unpackgbuffernormal-l127"></a>
<a id="fn-packgbuffernormal-l136"></a>
<a id="fn-unpackgbuffernormal-l139"></a>
</div>
