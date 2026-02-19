---
title: "Shader Viewer - <URP>/Shaders/PostProcessing/LensFlareScreenSpace.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/PostProcessing/LensFlareScreenSpace.shader`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 160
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
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 23 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l23) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 25 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l25) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl` | 26 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l26) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/UnityInput.hlsl` | 27 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l27) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/Common.hlsl` | 28 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l28) |
| Macro | `URP_LENS_FLARE_SCREEN_SPACE` | 30 | [go](#mc-urp-lens-flare-screen-space-l30) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/PostProcessing/Shaders/LensFlareScreenSpaceCommon.hlsl` | 32 | [go](#in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-lensflarescreenspacecommon-hlsl-l32) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 53 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l53) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 55 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l55) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl` | 56 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l56) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/UnityInput.hlsl` | 57 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l57) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/Common.hlsl` | 58 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l58) |
| Macro | `URP_LENS_FLARE_SCREEN_SPACE` | 60 | [go](#mc-urp-lens-flare-screen-space-l60) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/PostProcessing/Shaders/LensFlareScreenSpaceCommon.hlsl` | 62 | [go](#in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-lensflarescreenspacecommon-hlsl-l62) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 83 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l83) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 85 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l85) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl` | 86 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l86) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/UnityInput.hlsl` | 87 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l87) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/Common.hlsl` | 88 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l88) |
| Macro | `URP_LENS_FLARE_SCREEN_SPACE` | 90 | [go](#mc-urp-lens-flare-screen-space-l90) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/PostProcessing/Shaders/LensFlareScreenSpaceCommon.hlsl` | 92 | [go](#in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-lensflarescreenspacecommon-hlsl-l92) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 113 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l113) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 115 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l115) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl` | 116 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l116) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/UnityInput.hlsl` | 117 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l117) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/Common.hlsl` | 118 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l118) |
| Macro | `URP_LENS_FLARE_SCREEN_SPACE` | 120 | [go](#mc-urp-lens-flare-screen-space-l120) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/PostProcessing/Shaders/LensFlareScreenSpaceCommon.hlsl` | 122 | [go](#in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-lensflarescreenspacecommon-hlsl-l122) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 144 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l144) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 146 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l146) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl` | 147 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l147) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/UnityInput.hlsl` | 148 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l148) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/Common.hlsl` | 149 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l149) |
| Macro | `URP_LENS_FLARE_SCREEN_SPACE` | 151 | [go](#mc-urp-lens-flare-screen-space-l151) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/PostProcessing/Shaders/LensFlareScreenSpaceCommon.hlsl` | 153 | [go](#in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-lensflarescreenspacecommon-hlsl-l153) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/PostProcessing/LensFlareScreenSpace.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/PostProcessing/LensFlareScreenSpace.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l23"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l25"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l26"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l27"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l28"></a>
<a id="mc-urp-lens-flare-screen-space-l30"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-lensflarescreenspacecommon-hlsl-l32"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l53"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l55"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l56"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l57"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l58"></a>
<a id="mc-urp-lens-flare-screen-space-l60"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-lensflarescreenspacecommon-hlsl-l62"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l83"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l85"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l86"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l87"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l88"></a>
<a id="mc-urp-lens-flare-screen-space-l90"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-lensflarescreenspacecommon-hlsl-l92"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l113"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l115"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l116"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l117"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l118"></a>
<a id="mc-urp-lens-flare-screen-space-l120"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-lensflarescreenspacecommon-hlsl-l122"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l144"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l146"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l147"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l148"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l149"></a>
<a id="mc-urp-lens-flare-screen-space-l151"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-postprocessing-shaders-lensflarescreenspacecommon-hlsl-l153"></a>
</div>
