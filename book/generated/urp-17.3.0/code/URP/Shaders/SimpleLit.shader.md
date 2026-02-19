---
title: "Shader Viewer - <URP>/Shaders/SimpleLit.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/SimpleLit.shader`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 476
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
| Function | `_BaseMap` | 7 | [go](#fn-basemap-l7) |
| Function | `_BumpMap` | 19 | [go](#fn-bumpmap-l19) |
| Function | `_MainTex` | 44 | [go](#fn-maintex-l44) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 117 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l117) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl` | 118 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l118) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 119 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l119) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 120 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l120) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 137 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l137) |
| Macro | `BUMP_SCALE_NOT_SUPPORTED` | 141 | [go](#mc-bump-scale-not-supported-l141) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/SimpleLitInput.hlsl` | 145 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-simplelitinput-hlsl-l145) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/SimpleLitForwardPass.hlsl` | 146 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-simplelitforwardpass-hlsl-l146) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 185 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l185) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/SimpleLitInput.hlsl` | 192 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-simplelitinput-hlsl-l192) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/ShadowCasterPass.hlsl` | 193 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-shadowcasterpass-hlsl-l193) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 242 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l242) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 243 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l243) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 264 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l264) |
| Macro | `BUMP_SCALE_NOT_SUPPORTED` | 268 | [go](#mc-bump-scale-not-supported-l268) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/SimpleLitInput.hlsl` | 272 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-simplelitinput-hlsl-l272) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/SimpleLitGBufferPass.hlsl` | 273 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-simplelitgbufferpass-hlsl-l273) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 311 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l311) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/SimpleLitInput.hlsl` | 315 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-simplelitinput-hlsl-l315) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/DepthOnlyPass.hlsl` | 316 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-depthonlypass-hlsl-l316) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 353 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l353) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 358 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l358) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/SimpleLitInput.hlsl` | 362 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-simplelitinput-hlsl-l362) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/SimpleLitDepthNormalsPass.hlsl` | 363 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-simplelitdepthnormalspass-hlsl-l363) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/SimpleLitInput.hlsl` | 396 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-simplelitinput-hlsl-l396) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/SimpleLitMetaPass.hlsl` | 397 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-simplelitmetapass-hlsl-l397) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/SimpleLitInput.hlsl` | 427 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-simplelitinput-hlsl-l427) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Utils/Universal2D.hlsl` | 428 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-utils-universal2d-hlsl-l428) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/SimpleLitInput.hlsl` | 443 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-simplelitinput-hlsl-l443) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ObjectMotionVectors.hlsl` | 444 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-objectmotionvectors-hlsl-l444) |
| Macro | `APPLICATION_SPACE_WARP_MOTION` | 467 | [go](#mc-application-space-warp-motion-l467) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/SimpleLitInput.hlsl` | 468 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-simplelitinput-hlsl-l468) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ObjectMotionVectors.hlsl` | 469 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-objectmotionvectors-hlsl-l469) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/SimpleLit.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/SimpleLit.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="fn-basemap-l7"></a>
<a id="fn-bumpmap-l19"></a>
<a id="fn-maintex-l44"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l117"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l118"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l119"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l120"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l137"></a>
<a id="mc-bump-scale-not-supported-l141"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-simplelitinput-hlsl-l145"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-simplelitforwardpass-hlsl-l146"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l185"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-simplelitinput-hlsl-l192"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-shadowcasterpass-hlsl-l193"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l242"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l243"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l264"></a>
<a id="mc-bump-scale-not-supported-l268"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-simplelitinput-hlsl-l272"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-simplelitgbufferpass-hlsl-l273"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l311"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-simplelitinput-hlsl-l315"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-depthonlypass-hlsl-l316"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l353"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l358"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-simplelitinput-hlsl-l362"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-simplelitdepthnormalspass-hlsl-l363"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-simplelitinput-hlsl-l396"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-simplelitmetapass-hlsl-l397"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-simplelitinput-hlsl-l427"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-utils-universal2d-hlsl-l428"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-simplelitinput-hlsl-l443"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-objectmotionvectors-hlsl-l444"></a>
<a id="mc-application-space-warp-motion-l467"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-simplelitinput-hlsl-l468"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-objectmotionvectors-hlsl-l469"></a>
</div>
