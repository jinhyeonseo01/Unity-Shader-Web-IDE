---
title: "Shader Viewer - <URP>/Shaders/Lit.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Lit.shader`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 534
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
| Function | `_BaseMap` | 8 | [go](#fn-basemap-l8) |
| Function | `_DetailNormalMap` | 41 | [go](#fn-detailnormalmap-l41) |
| Function | `_MainTex` | 67 | [go](#fn-maintex-l67) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 152 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l152) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 153 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l153) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl` | 168 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l168) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 169 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l169) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 175 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l175) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl` | 177 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l177) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitForwardPass.hlsl` | 178 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litforwardpass-hlsl-l178) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 213 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l213) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl` | 227 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l227) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/ShadowCasterPass.hlsl` | 228 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-shadowcasterpass-hlsl-l228) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 289 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l289) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 290 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l290) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 305 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l305) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 311 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l311) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl` | 315 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l315) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitGBufferPass.hlsl` | 316 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litgbufferpass-hlsl-l316) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 354 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l354) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl` | 358 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l358) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/DepthOnlyPass.hlsl` | 359 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-depthonlypass-hlsl-l359) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 399 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l399) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 404 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l404) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl` | 408 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l408) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitDepthNormalsPass.hlsl` | 409 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litdepthnormalspass-hlsl-l409) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl` | 447 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l447) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitMetaPass.hlsl` | 448 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litmetapass-hlsl-l448) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 480 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l480) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl` | 484 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l484) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Utils/Universal2D.hlsl` | 485 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-utils-universal2d-hlsl-l485) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl` | 500 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l500) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ObjectMotionVectors.hlsl` | 501 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-objectmotionvectors-hlsl-l501) |
| Macro | `APPLICATION_SPACE_WARP_MOTION` | 524 | [go](#mc-application-space-warp-motion-l524) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl` | 526 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l526) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ObjectMotionVectors.hlsl` | 527 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-objectmotionvectors-hlsl-l527) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Lit.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Lit.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="fn-basemap-l8"></a>
<a id="fn-detailnormalmap-l41"></a>
<a id="fn-maintex-l67"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l152"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l153"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l168"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l169"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l175"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l177"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litforwardpass-hlsl-l178"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l213"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l227"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-shadowcasterpass-hlsl-l228"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l289"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l290"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l305"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l311"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l315"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litgbufferpass-hlsl-l316"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l354"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l358"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-depthonlypass-hlsl-l359"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l399"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l404"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l408"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litdepthnormalspass-hlsl-l409"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l447"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litmetapass-hlsl-l448"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l480"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l484"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-utils-universal2d-hlsl-l485"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l500"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-objectmotionvectors-hlsl-l501"></a>
<a id="mc-application-space-warp-motion-l524"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l526"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-objectmotionvectors-hlsl-l527"></a>
</div>
