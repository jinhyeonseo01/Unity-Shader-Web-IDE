---
title: "Shader Viewer - <URP>/Shaders/LitForwardPass.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/LitForwardPass.hlsl`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 273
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
| Macro | `UNIVERSAL_FORWARD_LIT_PASS_INCLUDED` | 2 | [go](#mc-universal-forward-lit-pass-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/LODCrossFade.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lodcrossfade-hlsl-l7) |
| Macro | `REQUIRES_TANGENT_SPACE_VIEW_DIR_INTERPOLATOR` | 11 | [go](#mc-requires-tangent-space-view-dir-interpolator-l11) |
| Macro | `REQUIRES_WORLD_SPACE_TANGENT_INTERPOLATOR` | 15 | [go](#mc-requires-world-space-tangent-interpolator-l15) |
| Struct | `Attributes` | 20 | [go](#st-attributes-l20) |
| Struct | `Varyings` | 31 | [go](#st-varyings-l31) |
| Function | `InitializeInputData` | 72 | [go](#fn-initializeinputdata-l72) |
| Function | `InitializeBakedGIData` | 132 | [go](#fn-initializebakedgidata-l132) |
| Function | `LitPassVertex` | 158 | [go](#fn-litpassvertex-l158) |
| Function | `LitPassFragment` | 223 | [go](#fn-litpassfragment-l223) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/LitForwardPass.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/LitForwardPass.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-forward-lit-pass-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lodcrossfade-hlsl-l7"></a>
<a id="mc-requires-tangent-space-view-dir-interpolator-l11"></a>
<a id="mc-requires-world-space-tangent-interpolator-l15"></a>
<a id="st-attributes-l20"></a>
<a id="st-varyings-l31"></a>
<a id="fn-initializeinputdata-l72"></a>
<a id="fn-initializebakedgidata-l132"></a>
<a id="fn-litpassvertex-l158"></a>
<a id="fn-litpassfragment-l223"></a>
</div>
