---
title: "Shader Viewer - <URP>/Shaders/Nature/SpeedTree8Input.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Nature/SpeedTree8Input.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 72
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
| Macro | `UNIVERSAL_SPEEDTREE8_INPUT_INCLUDED` | 2 | [go](#mc-universal-speedtree8-input-included-l2) |
| Macro | `_NORMALMAP` | 5 | [go](#mc-normalmap-l5) |
| Macro | `_ALPHATEST_ON` | 8 | [go](#mc-alphatest-on-l8) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 10 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l10) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceInput.hlsl` | 11 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfaceinput-hlsl-l11) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/DebugMipmapStreamingMacros.hlsl` | 12 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-debugmipmapstreamingmacros-hlsl-l12) |
| Macro | `SPEEDTREE_Y_UP` | 15 | [go](#mc-speedtree-y-up-l15) |
| Macro | `SPEEDTREE_8_WIND` | 16 | [go](#mc-speedtree-8-wind-l16) |
| Include | `SpeedTreeWind.cginc` | 17 | [go](#in-speedtreewind-cginc-l17) |
| Macro | `GEOM_TYPE_BRANCH` | 62 | [go](#mc-geom-type-branch-l62) |
| Macro | `GEOM_TYPE_FROND` | 63 | [go](#mc-geom-type-frond-l63) |
| Macro | `GEOM_TYPE_LEAF` | 64 | [go](#mc-geom-type-leaf-l64) |
| Macro | `GEOM_TYPE_FACINGLEAF` | 65 | [go](#mc-geom-type-facingleaf-l65) |
| Macro | `_Surface` | 67 | [go](#mc-surface-l67) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Nature/SpeedTree8Input.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Nature/SpeedTree8Input.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-speedtree8-input-included-l2"></a>
<a id="mc-normalmap-l5"></a>
<a id="mc-alphatest-on-l8"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l10"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfaceinput-hlsl-l11"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-debugmipmapstreamingmacros-hlsl-l12"></a>
<a id="mc-speedtree-y-up-l15"></a>
<a id="mc-speedtree-8-wind-l16"></a>
<a id="in-speedtreewind-cginc-l17"></a>
<a id="mc-geom-type-branch-l62"></a>
<a id="mc-geom-type-frond-l63"></a>
<a id="mc-geom-type-leaf-l64"></a>
<a id="mc-geom-type-facingleaf-l65"></a>
<a id="mc-surface-l67"></a>
</div>
