---
title: "Shader Viewer - <URP>/Shaders/Utils/BlitHDROverlay.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Utils/BlitHDROverlay.shader`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 115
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
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 11 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l11) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl` | 12 | [go](#in-packages-com-unity-render-pipelines-core-runtime-utilities-blit-hlsl-l12) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl` | 14 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l14) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/HDROutput.hlsl` | 15 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-hdroutput-hlsl-l15) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Debug/DebuggingFullscreen.hlsl` | 17 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debuggingfullscreen-hlsl-l17) |
| Macro | `MinNits` | 24 | [go](#mc-minnits-l24) |
| Macro | `MaxNits` | 25 | [go](#mc-maxnits-l25) |
| Macro | `PaperWhite` | 26 | [go](#mc-paperwhite-l26) |
| Function | `SceneComposition` | 28 | [go](#fn-scenecomposition-l28) |
| Function | `FragBlitHDR` | 41 | [go](#fn-fragblithdr-l41) |
| Function | `FragmentURPBlitHDR` | 56 | [go](#fn-fragmenturpblithdr-l56) |
| Function | `FragmentURPBlitBilinearSampler` | 88 | [go](#fn-fragmenturpblitbilinearsampler-l88) |
| Function | `FragmentURPBlitPointSampler` | 106 | [go](#fn-fragmenturpblitpointsampler-l106) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Utils/BlitHDROverlay.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Utils/BlitHDROverlay.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l11"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-utilities-blit-hlsl-l12"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l14"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-hdroutput-hlsl-l15"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debuggingfullscreen-hlsl-l17"></a>
<a id="mc-minnits-l24"></a>
<a id="mc-maxnits-l25"></a>
<a id="mc-paperwhite-l26"></a>
<a id="fn-scenecomposition-l28"></a>
<a id="fn-fragblithdr-l41"></a>
<a id="fn-fragmenturpblithdr-l56"></a>
<a id="fn-fragmenturpblitbilinearsampler-l88"></a>
<a id="fn-fragmenturpblitpointsampler-l106"></a>
</div>
