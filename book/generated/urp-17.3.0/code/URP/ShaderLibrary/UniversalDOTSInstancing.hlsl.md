---
title: "Shader Viewer - <URP>/ShaderLibrary/UniversalDOTSInstancing.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/UniversalDOTSInstancing.hlsl`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 75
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
| Macro | `UNIVERSAL_DOTS_INSTANCING_INCLUDED` | 2 | [go](#mc-universal-dots-instancing-included-l2) |
| Macro | `unity_LODFade` | 25 | [go](#mc-unity-lodfade-l25) |
| Macro | `unity_SpecCube0_HDR` | 26 | [go](#mc-unity-speccube0-hdr-l26) |
| Macro | `unity_LightmapST` | 27 | [go](#mc-unity-lightmapst-l27) |
| Macro | `unity_LightmapIndex` | 28 | [go](#mc-unity-lightmapindex-l28) |
| Macro | `unity_DynamicLightmapST` | 29 | [go](#mc-unity-dynamiclightmapst-l29) |
| Macro | `unity_RendererUserValue` | 30 | [go](#mc-unity-rendereruservalue-l30) |
| Macro | `unity_SHAr` | 31 | [go](#mc-unity-shar-l31) |
| Macro | `unity_SHAg` | 32 | [go](#mc-unity-shag-l32) |
| Macro | `unity_SHAb` | 33 | [go](#mc-unity-shab-l33) |
| Macro | `unity_SHBr` | 34 | [go](#mc-unity-shbr-l34) |
| Macro | `unity_SHBg` | 35 | [go](#mc-unity-shbg-l35) |
| Macro | `unity_SHBb` | 36 | [go](#mc-unity-shbb-l36) |
| Macro | `unity_SHC` | 37 | [go](#mc-unity-shc-l37) |
| Macro | `unity_ProbesOcclusion` | 38 | [go](#mc-unity-probesocclusion-l38) |
| Macro | `unity_LightData` | 39 | [go](#mc-unity-lightdata-l39) |
| Macro | `unity_WorldTransformParams` | 40 | [go](#mc-unity-worldtransformparams-l40) |
| Macro | `unity_RenderingLayer` | 41 | [go](#mc-unity-renderinglayer-l41) |
| Macro | `unity_MotionVectorsParams` | 42 | [go](#mc-unity-motionvectorsparams-l42) |
| Macro | `unity_RendererBounds_Min` | 43 | [go](#mc-unity-rendererbounds-min-l43) |
| Macro | `unity_RendererBounds_Max` | 44 | [go](#mc-unity-rendererbounds-max-l44) |
| Macro | `UNITY_SETUP_DOTS_SH_COEFFS` | 46 | [go](#mc-unity-setup-dots-sh-coeffs-l46) |
| Macro | `UNITY_SETUP_DOTS_RENDER_BOUNDS` | 47 | [go](#mc-unity-setup-dots-render-bounds-l47) |
| Macro | `unity_SelectionID` | 65 | [go](#mc-unity-selectionid-l65) |
| Macro | `unity_SelectionID` | 69 | [go](#mc-unity-selectionid-l69) |
| Macro | `UNITY_SETUP_DOTS_RENDER_BOUNDS` | 70 | [go](#mc-unity-setup-dots-render-bounds-l70) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/UniversalDOTSInstancing.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/UniversalDOTSInstancing.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-dots-instancing-included-l2"></a>
<a id="mc-unity-lodfade-l25"></a>
<a id="mc-unity-speccube0-hdr-l26"></a>
<a id="mc-unity-lightmapst-l27"></a>
<a id="mc-unity-lightmapindex-l28"></a>
<a id="mc-unity-dynamiclightmapst-l29"></a>
<a id="mc-unity-rendereruservalue-l30"></a>
<a id="mc-unity-shar-l31"></a>
<a id="mc-unity-shag-l32"></a>
<a id="mc-unity-shab-l33"></a>
<a id="mc-unity-shbr-l34"></a>
<a id="mc-unity-shbg-l35"></a>
<a id="mc-unity-shbb-l36"></a>
<a id="mc-unity-shc-l37"></a>
<a id="mc-unity-probesocclusion-l38"></a>
<a id="mc-unity-lightdata-l39"></a>
<a id="mc-unity-worldtransformparams-l40"></a>
<a id="mc-unity-renderinglayer-l41"></a>
<a id="mc-unity-motionvectorsparams-l42"></a>
<a id="mc-unity-rendererbounds-min-l43"></a>
<a id="mc-unity-rendererbounds-max-l44"></a>
<a id="mc-unity-setup-dots-sh-coeffs-l46"></a>
<a id="mc-unity-setup-dots-render-bounds-l47"></a>
<a id="mc-unity-selectionid-l65"></a>
<a id="mc-unity-selectionid-l69"></a>
<a id="mc-unity-setup-dots-render-bounds-l70"></a>
</div>
