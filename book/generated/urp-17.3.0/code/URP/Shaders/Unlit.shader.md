---
title: "Shader Viewer - <URP>/Shaders/Unlit.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Unlit.shader`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 304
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
| Function | `_MainTex` | 28 | [go](#fn-maintex-l28) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 78 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l78) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl` | 79 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l79) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 84 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l84) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/UnlitInput.hlsl` | 88 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-unlitinput-hlsl-l88) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/UnlitForwardPass.hlsl` | 89 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-unlitforwardpass-hlsl-l89) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 131 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l131) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 136 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l136) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/UnlitInput.hlsl` | 140 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-unlitinput-hlsl-l140) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/UnlitGBufferPass.hlsl` | 141 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-unlitgbufferpass-hlsl-l141) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 177 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l177) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/UnlitInput.hlsl` | 181 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-unlitinput-hlsl-l181) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/DepthOnlyPass.hlsl` | 182 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-depthonlypass-hlsl-l182) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl` | 214 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l214) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 219 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l219) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/UnlitInput.hlsl` | 223 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-unlitinput-hlsl-l223) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/UnlitDepthNormalsPass.hlsl` | 224 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-unlitdepthnormalspass-hlsl-l224) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/UnlitInput.hlsl` | 255 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-unlitinput-hlsl-l255) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/UnlitMetaPass.hlsl` | 256 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-unlitmetapass-hlsl-l256) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/UnlitInput.hlsl` | 271 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-unlitinput-hlsl-l271) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ObjectMotionVectors.hlsl` | 272 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-objectmotionvectors-hlsl-l272) |
| Macro | `APPLICATION_SPACE_WARP_MOTION` | 295 | [go](#mc-application-space-warp-motion-l295) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/UnlitInput.hlsl` | 296 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-unlitinput-hlsl-l296) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/ObjectMotionVectors.hlsl` | 297 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-objectmotionvectors-hlsl-l297) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Unlit.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Unlit.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="fn-basemap-l5"></a>
<a id="fn-maintex-l28"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l78"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-fog-hlsl-l79"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l84"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-unlitinput-hlsl-l88"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-unlitforwardpass-hlsl-l89"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l131"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l136"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-unlitinput-hlsl-l140"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-unlitgbufferpass-hlsl-l141"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l177"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-unlitinput-hlsl-l181"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-depthonlypass-hlsl-l182"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-renderinglayers-hlsl-l214"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l219"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-unlitinput-hlsl-l223"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-unlitdepthnormalspass-hlsl-l224"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-unlitinput-hlsl-l255"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-unlitmetapass-hlsl-l256"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-unlitinput-hlsl-l271"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-objectmotionvectors-hlsl-l272"></a>
<a id="mc-application-space-warp-motion-l295"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-unlitinput-hlsl-l296"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-objectmotionvectors-hlsl-l297"></a>
</div>
