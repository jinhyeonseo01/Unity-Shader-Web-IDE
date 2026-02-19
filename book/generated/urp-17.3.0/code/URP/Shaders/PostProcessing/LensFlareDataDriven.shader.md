---
title: "Shader Viewer - <URP>/Shaders/PostProcessing/LensFlareDataDriven.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/PostProcessing/LensFlareDataDriven.shader`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 181
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- include 인덱스: [symbols/includes.md](../../../../symbols/includes.md)
- compute 파일 인덱스: [symbols/compute-files.md](../../../../symbols/compute-files.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Index

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 31 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l31) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 33 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l33) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl` | 34 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l34) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/UnityInput.hlsl` | 35 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l35) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/Common.hlsl` | 36 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l36) |
| Macro | `FLARE_ADDITIVE_BLEND` | 38 | [go](#mc-flare-additive-blend-l38) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/PostProcessing/Shaders/LensFlareCommon.hlsl` | 39 | [go](#in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-lensflarecommon-hlsl-l39) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 68 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l68) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 70 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l70) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl` | 71 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l71) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/UnityInput.hlsl` | 72 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l72) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/Common.hlsl` | 73 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l73) |
| Macro | `FLARE_SCREEN_BLEND` | 75 | [go](#mc-flare-screen-blend-l75) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/PostProcessing/Shaders/LensFlareCommon.hlsl` | 76 | [go](#in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-lensflarecommon-hlsl-l76) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 105 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l105) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 107 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l107) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl` | 108 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l108) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/UnityInput.hlsl` | 109 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l109) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/Common.hlsl` | 110 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l110) |
| Macro | `FLARE_PREMULTIPLIED_BLEND` | 112 | [go](#mc-flare-premultiplied-blend-l112) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/PostProcessing/Shaders/LensFlareCommon.hlsl` | 113 | [go](#in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-lensflarecommon-hlsl-l113) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 142 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l142) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 144 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l144) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl` | 145 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l145) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/UnityInput.hlsl` | 146 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l146) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/Common.hlsl` | 147 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l147) |
| Macro | `FLARE_LERP_BLEND` | 149 | [go](#mc-flare-lerp-blend-l149) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/PostProcessing/Shaders/LensFlareCommon.hlsl` | 150 | [go](#in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-lensflarecommon-hlsl-l150) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 171 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l171) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl` | 172 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l172) |
| Macro | `FLARE_COMPUTE_OCCLUSION` | 174 | [go](#mc-flare-compute-occlusion-l174) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/PostProcessing/Shaders/LensFlareCommon.hlsl` | 175 | [go](#in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-lensflarecommon-hlsl-l175) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/PostProcessing/LensFlareDataDriven.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/PostProcessing/LensFlareDataDriven.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l31"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l33"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l34"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l35"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l36"></a>
<a id="mc-flare-additive-blend-l38"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-lensflarecommon-hlsl-l39"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l68"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l70"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l71"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l72"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l73"></a>
<a id="mc-flare-screen-blend-l75"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-lensflarecommon-hlsl-l76"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l105"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l107"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l108"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l109"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l110"></a>
<a id="mc-flare-premultiplied-blend-l112"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-lensflarecommon-hlsl-l113"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l142"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l144"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l145"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l146"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l147"></a>
<a id="mc-flare-lerp-blend-l149"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-lensflarecommon-hlsl-l150"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l171"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l172"></a>
<a id="mc-flare-compute-occlusion-l174"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-lensflarecommon-hlsl-l175"></a>
</div>
