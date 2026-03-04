---
title: "Shader Viewer - <URP>/Shaders/SimpleLitInput.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/SimpleLitInput.hlsl`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 93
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
| Macro | `UNIVERSAL_SIMPLE_LIT_INPUT_INCLUDED` | 2 | [go](#mc-universal-simple-lit-input-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceInput.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfaceinput-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/DebugMipmapStreamingMacros.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-debugmipmapstreamingmacros-hlsl-l6) |
| Function | `SetupDOTSSimpleLitMaterialPropertyCaches` | 34 | [go](#fn-setupdotssimplelitmaterialpropertycaches-l34) |
| Macro | `UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES` | 44 | [go](#mc-unity-setup-dots-material-property-caches-l44) |
| Macro | `_BaseColor` | 46 | [go](#mc-basecolor-l46) |
| Macro | `_SpecColor` | 47 | [go](#mc-speccolor-l47) |
| Macro | `_EmissionColor` | 48 | [go](#mc-emissioncolor-l48) |
| Macro | `_Cutoff` | 49 | [go](#mc-cutoff-l49) |
| Macro | `_Surface` | 50 | [go](#mc-surface-l50) |
| Function | `SampleSpecularSmoothness` | 56 | [go](#fn-samplespecularsmoothness-l56) |
| Function | `InitializeSimpleLitSurfaceData` | 72 | [go](#fn-initializesimplelitsurfacedata-l72) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/SimpleLitInput.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/SimpleLitInput.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-simple-lit-input-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfaceinput-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-debugmipmapstreamingmacros-hlsl-l6"></a>
<a id="fn-setupdotssimplelitmaterialpropertycaches-l34"></a>
<a id="mc-unity-setup-dots-material-property-caches-l44"></a>
<a id="mc-basecolor-l46"></a>
<a id="mc-speccolor-l47"></a>
<a id="mc-emissioncolor-l48"></a>
<a id="mc-cutoff-l49"></a>
<a id="mc-surface-l50"></a>
<a id="fn-samplespecularsmoothness-l56"></a>
<a id="fn-initializesimplelitsurfacedata-l72"></a>
</div>
