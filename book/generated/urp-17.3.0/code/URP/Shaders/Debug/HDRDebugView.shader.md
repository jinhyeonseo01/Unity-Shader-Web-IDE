---
title: "Shader Viewer - <URP>/Shaders/Debug/HDRDebugView.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Debug/HDRDebugView.shader`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 264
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
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 12 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l12) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl` | 13 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l13) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/ACES.hlsl` | 14 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-aces-hlsl-l14) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/HDROutput.hlsl` | 15 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-hdroutput-hlsl-l15) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Debug/DebuggingFullscreen.hlsl` | 16 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debuggingfullscreen-hlsl-l16) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Debug.hlsl` | 17 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-debug-hlsl-l17) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl` | 18 | [go](#in-packages-com-unity-render-pipelines-core-runtime-utilities-blit-hlsl-l18) |
| Macro | `_MinNits` | 27 | [go](#mc-minnits-l27) |
| Macro | `_MaxNits` | 28 | [go](#mc-maxnits-l28) |
| Macro | `_PaperWhite` | 29 | [go](#mc-paperwhite-l29) |
| Function | `RGBtoxy` | 31 | [go](#fn-rgbtoxy-l31) |
| Function | `uvToGamut` | 37 | [go](#fn-uvtogamut-l37) |
| Function | `IsInCIExyMapping` | 52 | [go](#fn-isinciexymapping-l52) |
| Function | `ValuesAbovePaperWhite` | 57 | [go](#fn-valuesabovepaperwhite-l57) |
| Function | `RenderDebugHDR` | 79 | [go](#fn-renderdebughdr-l79) |
| Function | `if` | 122 | [go](#fn-if-l122) |
| Function | `if` | 126 | [go](#fn-if-l126) |
| Function | `if` | 158 | [go](#fn-if-l158) |
| Macro | `_SizePerDim` | 207 | [go](#mc-sizeperdim-l207) |
| Function | `Frag` | 209 | [go](#fn-frag-l209) |
| Function | `Frag` | 232 | [go](#fn-frag-l232) |
| Function | `if` | 241 | [go](#fn-if-l241) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Debug/HDRDebugView.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Debug/HDRDebugView.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l11"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l12"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l13"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-aces-hlsl-l14"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-hdroutput-hlsl-l15"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debuggingfullscreen-hlsl-l16"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-debug-hlsl-l17"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-utilities-blit-hlsl-l18"></a>
<a id="mc-minnits-l27"></a>
<a id="mc-maxnits-l28"></a>
<a id="mc-paperwhite-l29"></a>
<a id="fn-rgbtoxy-l31"></a>
<a id="fn-uvtogamut-l37"></a>
<a id="fn-isinciexymapping-l52"></a>
<a id="fn-valuesabovepaperwhite-l57"></a>
<a id="fn-renderdebughdr-l79"></a>
<a id="fn-if-l122"></a>
<a id="fn-if-l126"></a>
<a id="fn-if-l158"></a>
<a id="mc-sizeperdim-l207"></a>
<a id="fn-frag-l209"></a>
<a id="fn-frag-l232"></a>
<a id="fn-if-l241"></a>
</div>
