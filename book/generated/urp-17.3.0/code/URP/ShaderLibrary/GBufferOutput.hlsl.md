---
title: "Shader Viewer - <URP>/ShaderLibrary/GBufferOutput.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/GBufferOutput.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 129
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
| Macro | `UNIVERSAL_GBUFFEROUTPUT_INCLUDED` | 4 | [go](#mc-universal-gbufferoutput-included-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferCommon.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbuffercommon-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceData.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfacedata-hlsl-l7) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l8) |
| Macro | `DECL_SV_TARGET` | 10 | [go](#mc-decl-sv-target-l10) |
| Macro | `DECL_OPT_GBUFFER_TARGET` | 11 | [go](#mc-decl-opt-gbuffer-target-l11) |
| Struct | `GBufferFragOutput` | 14 | [go](#st-gbufferfragoutput-l14) |
| Function | `PackGBuffersSurfaceData` | 38 | [go](#fn-packgbufferssurfacedata-l38) |
| Function | `PackGBuffersBRDFData` | 76 | [go](#fn-packgbuffersbrdfdata-l76) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/GBufferOutput.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/GBufferOutput.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-gbufferoutput-included-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbuffercommon-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfacedata-hlsl-l7"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l8"></a>
<a id="mc-decl-sv-target-l10"></a>
<a id="mc-decl-opt-gbuffer-target-l11"></a>
<a id="st-gbufferfragoutput-l14"></a>
<a id="fn-packgbufferssurfacedata-l38"></a>
<a id="fn-packgbuffersbrdfdata-l76"></a>
</div>
