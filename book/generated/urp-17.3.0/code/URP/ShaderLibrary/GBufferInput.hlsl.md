---
title: "Shader Viewer - <URP>/ShaderLibrary/GBufferInput.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/GBufferInput.hlsl`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 192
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
| Macro | `UNIVERSAL_GBUFFERINPUT_INCLUDED` | 4 | [go](#mc-universal-gbufferinput-included-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferCommon.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbuffercommon-hlsl-l7) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceData.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfacedata-hlsl-l8) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/BRDF.hlsl` | 9 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-brdf-hlsl-l9) |
| Macro | `GBUFFER_TEX2D_NAME` | 36 | [go](#mc-gbuffer-tex2d-name-l36) |
| Function | `LoadGBuffers` | 63 | [go](#fn-loadgbuffers-l63) |
| Function | `UnpackGBuffers` | 104 | [go](#fn-unpackgbuffers-l104) |
| Function | `GBufferDataToSurfaceData` | 133 | [go](#fn-gbufferdatatosurfacedata-l133) |
| Function | `GBufferDataToBRDFData` | 149 | [go](#fn-gbufferdatatobrdfdata-l149) |
| Function | `if` | 164 | [go](#fn-if-l164) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/GBufferInput.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/GBufferInput.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-gbufferinput-included-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbuffercommon-hlsl-l7"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfacedata-hlsl-l8"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-brdf-hlsl-l9"></a>
<a id="mc-gbuffer-tex2d-name-l36"></a>
<a id="fn-loadgbuffers-l63"></a>
<a id="fn-unpackgbuffers-l104"></a>
<a id="fn-gbufferdatatosurfacedata-l133"></a>
<a id="fn-gbufferdatatobrdfdata-l149"></a>
<a id="fn-if-l164"></a>
</div>
