---
title: "Shader Viewer - <URP>/Shaders/BakedLit.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/BakedLit.shader`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 356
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
| Function | `_BaseMap` | 5 | [go](#fn-basemap-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl` | 81 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l81) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 82 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l82) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl` | 93 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l93) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 98 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l98) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/BakedLitInput.hlsl` | 103 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-bakedlitinput-hlsl-l103) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/BakedLitForwardPass.hlsl` | 104 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-bakedlitforwardpass-hlsl-l104) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 139 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l139) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/BakedLitInput.hlsl` | 143 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-bakedlitinput-hlsl-l143) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/DepthOnlyPass.hlsl` | 144 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-depthonlypass-hlsl-l144) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 179 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l179) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 184 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l184) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/BakedLitInput.hlsl` | 188 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-bakedlitinput-hlsl-l188) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/BakedLitDepthNormalsPass.hlsl` | 189 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-bakedlitdepthnormalspass-hlsl-l189) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 224 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l224) |
| Macro | `BUMP_SCALE_NOT_SUPPORTED` | 228 | [go](#mc-bump-scale-not-supported-l228) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 233 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l233) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/BakedLitInput.hlsl` | 237 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-bakedlitinput-hlsl-l237) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/DepthNormalsPass.hlsl` | 238 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-depthnormalspass-hlsl-l238) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/BakedLitInput.hlsl` | 269 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-bakedlitinput-hlsl-l269) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/BakedLitMetaPass.hlsl` | 270 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-bakedlitmetapass-hlsl-l270) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/BakedLitInput.hlsl` | 304 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-bakedlitinput-hlsl-l304) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/Utils/Universal2D.hlsl` | 305 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-utils-universal2d-hlsl-l305) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/BakedLitInput.hlsl` | 321 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-bakedlitinput-hlsl-l321) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ObjectMotionVectors.hlsl` | 322 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-objectmotionvectors-hlsl-l322) |
| Macro | `APPLICATION_SPACE_WARP_MOTION` | 345 | [go](#mc-application-space-warp-motion-l345) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/BakedLitInput.hlsl` | 347 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-bakedlitinput-hlsl-l347) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ObjectMotionVectors.hlsl` | 348 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-objectmotionvectors-hlsl-l348) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/BakedLit.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/BakedLit.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="fn-basemap-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-probevolumevariants-hlsl-l81"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l82"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l93"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l98"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-bakedlitinput-hlsl-l103"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-bakedlitforwardpass-hlsl-l104"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l139"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-bakedlitinput-hlsl-l143"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-depthonlypass-hlsl-l144"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l179"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l184"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-bakedlitinput-hlsl-l188"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-bakedlitdepthnormalspass-hlsl-l189"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l224"></a>
<a id="mc-bump-scale-not-supported-l228"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l233"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-bakedlitinput-hlsl-l237"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-depthnormalspass-hlsl-l238"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-bakedlitinput-hlsl-l269"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-bakedlitmetapass-hlsl-l270"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-bakedlitinput-hlsl-l304"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-utils-universal2d-hlsl-l305"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-bakedlitinput-hlsl-l321"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-objectmotionvectors-hlsl-l322"></a>
<a id="mc-application-space-warp-motion-l345"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-bakedlitinput-hlsl-l347"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-objectmotionvectors-hlsl-l348"></a>
</div>
