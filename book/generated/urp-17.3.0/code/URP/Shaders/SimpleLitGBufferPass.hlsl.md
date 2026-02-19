---
title: "Shader Viewer - <URP>/Shaders/SimpleLitGBufferPass.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/SimpleLitGBufferPass.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 210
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
| Macro | `UNIVERSAL_SIMPLELIT_GBUFFER_PASS_INCLUDED` | 2 | [go](#mc-universal-simplelit-gbuffer-pass-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferOutput.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferoutput-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/LODCrossFade.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lodcrossfade-hlsl-l7) |
| Struct | `Attributes` | 12 | [go](#st-attributes-l12) |
| Struct | `Varyings` | 23 | [go](#st-varyings-l23) |
| Function | `InitializeInputData` | 59 | [go](#fn-initializeinputdata-l59) |
| Function | `InitializeBakedGIData` | 111 | [go](#fn-initializebakedgidata-l111) |
| Function | `LitPassVertexSimple` | 137 | [go](#fn-litpassvertexsimple-l137) |
| Function | `LitPassFragmentSimple` | 180 | [go](#fn-litpassfragmentsimple-l180) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/SimpleLitGBufferPass.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/SimpleLitGBufferPass.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-simplelit-gbuffer-pass-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferoutput-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lodcrossfade-hlsl-l7"></a>
<a id="st-attributes-l12"></a>
<a id="st-varyings-l23"></a>
<a id="fn-initializeinputdata-l59"></a>
<a id="fn-initializebakedgidata-l111"></a>
<a id="fn-litpassvertexsimple-l137"></a>
<a id="fn-litpassfragmentsimple-l180"></a>
</div>
