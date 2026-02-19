---
title: "Shader Viewer - <URP>/Shaders/UnlitGBufferPass.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/UnlitGBufferPass.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 104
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
| Macro | `URP_UNLIT_GBUFFER_PASS_INCLUDED` | 2 | [go](#mc-urp-unlit-gbuffer-pass-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Unlit.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-unlit-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferOutput.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferoutput-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/LODCrossFade.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lodcrossfade-hlsl-l7) |
| Struct | `Attributes` | 10 | [go](#st-attributes-l10) |
| Struct | `Varyings` | 19 | [go](#st-varyings-l19) |
| Function | `InitializeInputData` | 29 | [go](#fn-initializeinputdata-l29) |
| Function | `UnlitPassVertex` | 45 | [go](#fn-unlitpassvertex-l45) |
| Function | `UnlitPassFragment` | 64 | [go](#fn-unlitpassfragment-l64) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/UnlitGBufferPass.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/UnlitGBufferPass.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-urp-unlit-gbuffer-pass-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-unlit-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferoutput-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lodcrossfade-hlsl-l7"></a>
<a id="st-attributes-l10"></a>
<a id="st-varyings-l19"></a>
<a id="fn-initializeinputdata-l29"></a>
<a id="fn-unlitpassvertex-l45"></a>
<a id="fn-unlitpassfragment-l64"></a>
</div>
