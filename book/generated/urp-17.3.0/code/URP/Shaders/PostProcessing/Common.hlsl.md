---
title: "Shader Viewer - <URP>/Shaders/PostProcessing/Common.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/PostProcessing/Common.hlsl`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 264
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
| Macro | `UNIVERSAL_POSTPROCESSING_COMMON_INCLUDED` | 2 | [go](#mc-universal-postprocessing-common-included-l2) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-core-runtime-utilities-blit-hlsl-l5) |
| Macro | `FXAA_PC` | 24 | [go](#mc-fxaa-pc-l24) |
| Macro | `FXAA_PC` | 26 | [go](#mc-fxaa-pc-l26) |
| Macro | `FXAA_GREEN_AS_LUMA` | 28 | [go](#mc-fxaa-green-as-luma-l28) |
| Macro | `FXAA_QUALITY__PRESET` | 29 | [go](#mc-fxaa-quality-preset-l29) |
| Macro | `FXAA_HLSL_5` | 32 | [go](#mc-fxaa-hlsl-5-l32) |
| Macro | `FXAA_GATHER4_ALPHA` | 33 | [go](#mc-fxaa-gather4-alpha-l33) |
| Macro | `FXAA_PC_CONSOLE` | 34 | [go](#mc-fxaa-pc-console-l34) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/FXAA3_11.hlsl` | 36 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-fxaa3-11-hlsl-l36) |
| Function | `GetLuminance` | 42 | [go](#fn-getluminance-l42) |
| Function | `GetSRGBToLinear` | 51 | [go](#fn-getsrgbtolinear-l51) |
| Function | `GetSRGBToLinear` | 60 | [go](#fn-getsrgbtolinear-l60) |
| Function | `GetLinearToSRGB` | 69 | [go](#fn-getlineartosrgb-l69) |
| Function | `GetLinearToSRGB` | 78 | [go](#fn-getlineartosrgb-l78) |
| Function | `ApplyVignette` | 91 | [go](#fn-applyvignette-l91) |
| Function | `ApplyTonemap` | 101 | [go](#fn-applytonemap-l101) |
| Function | `ApplyColorGrading` | 113 | [go](#fn-applycolorgrading-l113) |
| Function | `ApplyGrain` | 169 | [go](#fn-applygrain-l169) |
| Function | `ApplyDithering` | 188 | [go](#fn-applydithering-l188) |
| Function | `ApplyFXAA` | 214 | [go](#fn-applyfxaa-l214) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/PostProcessing/Common.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/PostProcessing/Common.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-postprocessing-common-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-utilities-blit-hlsl-l5"></a>
<a id="mc-fxaa-pc-l24"></a>
<a id="mc-fxaa-pc-l26"></a>
<a id="mc-fxaa-green-as-luma-l28"></a>
<a id="mc-fxaa-quality-preset-l29"></a>
<a id="mc-fxaa-hlsl-5-l32"></a>
<a id="mc-fxaa-gather4-alpha-l33"></a>
<a id="mc-fxaa-pc-console-l34"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-fxaa3-11-hlsl-l36"></a>
<a id="fn-getluminance-l42"></a>
<a id="fn-getsrgbtolinear-l51"></a>
<a id="fn-getsrgbtolinear-l60"></a>
<a id="fn-getlineartosrgb-l69"></a>
<a id="fn-getlineartosrgb-l78"></a>
<a id="fn-applyvignette-l91"></a>
<a id="fn-applytonemap-l101"></a>
<a id="fn-applycolorgrading-l113"></a>
<a id="fn-applygrain-l169"></a>
<a id="fn-applydithering-l188"></a>
<a id="fn-applyfxaa-l214"></a>
</div>
