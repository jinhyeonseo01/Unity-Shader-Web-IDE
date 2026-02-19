---
title: "Shader Viewer - <URP>/Shaders/Utils/CoreBlit.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Utils/CoreBlit.shader`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 368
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
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l8) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl` | 9 | [go](#in-packages-com-unity-render-pipelines-core-runtime-utilities-blit-hlsl-l9) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Debug/DebuggingFullscreen.hlsl` | 11 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debuggingfullscreen-hlsl-l11) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl` | 13 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l13) |
| Function | `FragmentURPBlit` | 17 | [go](#fn-fragmenturpblit-l17) |
| Macro | `WITH_ALPHA_BLEND` | 161 | [go](#mc-with-alpha-blend-l161) |
| Macro | `WITH_ALPHA_BLEND` | 174 | [go](#mc-with-alpha-blend-l174) |
| Macro | `WITH_ALPHA_BLEND` | 187 | [go](#mc-with-alpha-blend-l187) |
| Macro | `WITH_ALPHA_BLEND` | 200 | [go](#mc-with-alpha-blend-l200) |
| Macro | `WITH_ALPHA_BLEND` | 213 | [go](#mc-with-alpha-blend-l213) |
| Function | `FragmentURPBlitBilinearSampler` | 339 | [go](#fn-fragmenturpblitbilinearsampler-l339) |
| Function | `FragmentURPBlitPointSampler` | 358 | [go](#fn-fragmenturpblitpointsampler-l358) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Utils/CoreBlit.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Utils/CoreBlit.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l8"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-utilities-blit-hlsl-l9"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debuggingfullscreen-hlsl-l11"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l13"></a>
<a id="fn-fragmenturpblit-l17"></a>
<a id="mc-with-alpha-blend-l161"></a>
<a id="mc-with-alpha-blend-l174"></a>
<a id="mc-with-alpha-blend-l187"></a>
<a id="mc-with-alpha-blend-l200"></a>
<a id="mc-with-alpha-blend-l213"></a>
<a id="fn-fragmenturpblitbilinearsampler-l339"></a>
<a id="fn-fragmenturpblitpointsampler-l358"></a>
</div>
