---
title: "Shader Viewer - <URP>/Shaders/LitGBufferPass.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/LitGBufferPass.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 249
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
| Macro | `UNIVERSAL_LIT_GBUFFER_PASS_INCLUDED` | 2 | [go](#mc-universal-lit-gbuffer-pass-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferOutput.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferoutput-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/LODCrossFade.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lodcrossfade-hlsl-l7) |
| Macro | `REQUIRES_TANGENT_SPACE_VIEW_DIR_INTERPOLATOR` | 15 | [go](#mc-requires-tangent-space-view-dir-interpolator-l15) |
| Macro | `REQUIRES_WORLD_SPACE_TANGENT_INTERPOLATOR` | 19 | [go](#mc-requires-world-space-tangent-interpolator-l19) |
| Struct | `Attributes` | 24 | [go](#st-attributes-l24) |
| Struct | `Varyings` | 35 | [go](#st-varyings-l35) |
| Function | `InitializeInputData` | 73 | [go](#fn-initializeinputdata-l73) |
| Function | `InitializeBakedGIData` | 113 | [go](#fn-initializebakedgidata-l113) |
| Function | `LitGBufferPassVertex` | 139 | [go](#fn-litgbufferpassvertex-l139) |
| Function | `LitGBufferPassFragment` | 199 | [go](#fn-litgbufferpassfragment-l199) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/LitGBufferPass.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/LitGBufferPass.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-lit-gbuffer-pass-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferoutput-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lodcrossfade-hlsl-l7"></a>
<a id="mc-requires-tangent-space-view-dir-interpolator-l15"></a>
<a id="mc-requires-world-space-tangent-interpolator-l19"></a>
<a id="st-attributes-l24"></a>
<a id="st-varyings-l35"></a>
<a id="fn-initializeinputdata-l73"></a>
<a id="fn-initializebakedgidata-l113"></a>
<a id="fn-litgbufferpassvertex-l139"></a>
<a id="fn-litgbufferpassfragment-l199"></a>
</div>
