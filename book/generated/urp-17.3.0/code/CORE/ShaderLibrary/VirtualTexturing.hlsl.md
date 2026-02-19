---
title: "Shader Viewer - <CORE>/ShaderLibrary/VirtualTexturing.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/VirtualTexturing.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 221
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
| Include | `GraniteShaderLibBase.hlsl` | 1 | [go](#in-graniteshaderlibbase-hlsl-l1) |
| Macro | `VtAddressMode_Wrap` | 3 | [go](#mc-vtaddressmode-wrap-l3) |
| Macro | `VtAddressMode_Clamp` | 4 | [go](#mc-vtaddressmode-clamp-l4) |
| Macro | `VtAddressMode_Udim` | 5 | [go](#mc-vtaddressmode-udim-l5) |
| Macro | `VtFilter_Anisotropic` | 7 | [go](#mc-vtfilter-anisotropic-l7) |
| Macro | `VtLevel_Automatic` | 9 | [go](#mc-vtlevel-automatic-l9) |
| Macro | `VtLevel_Lod` | 10 | [go](#mc-vtlevel-lod-l10) |
| Macro | `VtLevel_Bias` | 11 | [go](#mc-vtlevel-bias-l11) |
| Macro | `VtLevel_Derivatives` | 12 | [go](#mc-vtlevel-derivatives-l12) |
| Macro | `VtUvSpace_Regular` | 14 | [go](#mc-vtuvspace-regular-l14) |
| Macro | `VtUvSpace_PreTransformed` | 15 | [go](#mc-vtuvspace-pretransformed-l15) |
| Macro | `VtSampleQuality_Low` | 17 | [go](#mc-vtsamplequality-low-l17) |
| Macro | `VtSampleQuality_High` | 18 | [go](#mc-vtsamplequality-high-l18) |
| Struct | `VtInputParameters` | 20 | [go](#st-vtinputparameters-l20) |
| Function | `VirtualTexturingLookup` | 34 | [go](#fn-virtualtexturinglookup-l34) |
| Function | `if` | 55 | [go](#fn-if-l55) |
| Function | `if` | 72 | [go](#fn-if-l72) |
| Function | `if` | 128 | [go](#fn-if-l128) |
| Function | `if` | 133 | [go](#fn-if-l133) |
| Function | `VirtualTexturingSample` | 181 | [go](#fn-virtualtexturingsample-l181) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/VirtualTexturing.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/VirtualTexturing.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-graniteshaderlibbase-hlsl-l1"></a>
<a id="mc-vtaddressmode-wrap-l3"></a>
<a id="mc-vtaddressmode-clamp-l4"></a>
<a id="mc-vtaddressmode-udim-l5"></a>
<a id="mc-vtfilter-anisotropic-l7"></a>
<a id="mc-vtlevel-automatic-l9"></a>
<a id="mc-vtlevel-lod-l10"></a>
<a id="mc-vtlevel-bias-l11"></a>
<a id="mc-vtlevel-derivatives-l12"></a>
<a id="mc-vtuvspace-regular-l14"></a>
<a id="mc-vtuvspace-pretransformed-l15"></a>
<a id="mc-vtsamplequality-low-l17"></a>
<a id="mc-vtsamplequality-high-l18"></a>
<a id="st-vtinputparameters-l20"></a>
<a id="fn-virtualtexturinglookup-l34"></a>
<a id="fn-if-l55"></a>
<a id="fn-if-l72"></a>
<a id="fn-if-l128"></a>
<a id="fn-if-l133"></a>
<a id="fn-virtualtexturingsample-l181"></a>
</div>
