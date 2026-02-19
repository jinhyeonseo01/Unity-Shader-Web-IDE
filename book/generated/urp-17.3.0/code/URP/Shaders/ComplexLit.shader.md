---
title: "Shader Viewer - <URP>/Shaders/ComplexLit.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/ComplexLit.shader`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 539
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
| Function | `_BaseMap` | 11 | [go](#fn-basemap-l11) |
| Function | `_DetailNormalMap` | 44 | [go](#fn-detailnormalmap-l44) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 153 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l153) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 154 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l154) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl` | 169 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l169) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 170 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l170) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 176 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l176) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl` | 180 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l180) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitForwardPass.hlsl` | 181 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litforwardpass-hlsl-l181) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 216 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l216) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl` | 227 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l227) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/ShadowCasterPass.hlsl` | 228 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-shadowcasterpass-hlsl-l228) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 293 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l293) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 307 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l307) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 313 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l313) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl` | 317 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l317) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitGBufferPass.hlsl` | 318 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litgbufferpass-hlsl-l318) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 356 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l356) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl` | 360 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l360) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/DepthOnlyPass.hlsl` | 361 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-depthonlypass-hlsl-l361) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 398 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l398) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 407 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l407) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl` | 411 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l411) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitDepthNormalsPass.hlsl` | 412 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litdepthnormalspass-hlsl-l412) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl` | 450 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l450) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitMetaPass.hlsl` | 451 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litmetapass-hlsl-l451) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl` | 485 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l485) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Utils/Universal2D.hlsl` | 486 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-utils-universal2d-hlsl-l486) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl` | 501 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l501) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ObjectMotionVectors.hlsl` | 502 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-objectmotionvectors-hlsl-l502) |
| Macro | `APPLICATION_SPACE_WARP_MOTION` | 525 | [go](#mc-application-space-warp-motion-l525) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl` | 527 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l527) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ObjectMotionVectors.hlsl` | 528 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-objectmotionvectors-hlsl-l528) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/ComplexLit.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/ComplexLit.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="fn-basemap-l11"></a>
<a id="fn-detailnormalmap-l44"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l153"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l154"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l169"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l170"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l176"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l180"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litforwardpass-hlsl-l181"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l216"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l227"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-shadowcasterpass-hlsl-l228"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l293"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l307"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l313"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l317"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litgbufferpass-hlsl-l318"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l356"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l360"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-depthonlypass-hlsl-l361"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l398"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l407"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l411"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litdepthnormalspass-hlsl-l412"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l450"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litmetapass-hlsl-l451"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l485"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-utils-universal2d-hlsl-l486"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l501"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-objectmotionvectors-hlsl-l502"></a>
<a id="mc-application-space-warp-motion-l525"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-litinput-hlsl-l527"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-objectmotionvectors-hlsl-l528"></a>
</div>
