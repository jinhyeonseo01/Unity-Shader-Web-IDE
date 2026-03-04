---
title: "Shader Viewer - <URP>/Shaders/Utils/CopyDepthPass.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Utils/CopyDepthPass.hlsl`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 71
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
| Macro | `UNIVERSAL_COPY_DEPTH_PASS_INCLUDED` | 2 | [go](#mc-universal-copy-depth-pass-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-core-runtime-utilities-blit-hlsl-l5) |
| Macro | `MSAA_SAMPLES` | 8 | [go](#mc-msaa-samples-l8) |
| Macro | `MSAA_SAMPLES` | 10 | [go](#mc-msaa-samples-l10) |
| Macro | `MSAA_SAMPLES` | 12 | [go](#mc-msaa-samples-l12) |
| Macro | `MSAA_SAMPLES` | 14 | [go](#mc-msaa-samples-l14) |
| Macro | `DEPTH_TEXTURE_MS` | 18 | [go](#mc-depth-texture-ms-l18) |
| Macro | `DEPTH_TEXTURE` | 19 | [go](#mc-depth-texture-l19) |
| Macro | `LOAD` | 20 | [go](#mc-load-l20) |
| Macro | `SAMPLE` | 21 | [go](#mc-sample-l21) |
| Macro | `DEPTH_TEXTURE_MS` | 23 | [go](#mc-depth-texture-ms-l23) |
| Macro | `DEPTH_TEXTURE` | 24 | [go](#mc-depth-texture-l24) |
| Macro | `LOAD` | 25 | [go](#mc-load-l25) |
| Macro | `SAMPLE` | 26 | [go](#mc-sample-l26) |
| Macro | `DEPTH_DEFAULT_VALUE` | 38 | [go](#mc-depth-default-value-l38) |
| Macro | `DEPTH_OP` | 39 | [go](#mc-depth-op-l39) |
| Macro | `DEPTH_DEFAULT_VALUE` | 41 | [go](#mc-depth-default-value-l41) |
| Macro | `DEPTH_OP` | 42 | [go](#mc-depth-op-l42) |
| Function | `SampleDepth` | 45 | [go](#fn-sampledepth-l45) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Utils/CopyDepthPass.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Utils/CopyDepthPass.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-copy-depth-pass-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-utilities-blit-hlsl-l5"></a>
<a id="mc-msaa-samples-l8"></a>
<a id="mc-msaa-samples-l10"></a>
<a id="mc-msaa-samples-l12"></a>
<a id="mc-msaa-samples-l14"></a>
<a id="mc-depth-texture-ms-l18"></a>
<a id="mc-depth-texture-l19"></a>
<a id="mc-load-l20"></a>
<a id="mc-sample-l21"></a>
<a id="mc-depth-texture-ms-l23"></a>
<a id="mc-depth-texture-l24"></a>
<a id="mc-load-l25"></a>
<a id="mc-sample-l26"></a>
<a id="mc-depth-default-value-l38"></a>
<a id="mc-depth-op-l39"></a>
<a id="mc-depth-default-value-l41"></a>
<a id="mc-depth-op-l42"></a>
<a id="fn-sampledepth-l45"></a>
</div>
