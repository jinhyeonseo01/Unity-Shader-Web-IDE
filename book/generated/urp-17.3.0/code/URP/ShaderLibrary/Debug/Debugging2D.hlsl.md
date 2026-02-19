---
title: "Shader Viewer - <URP>/ShaderLibrary/Debug/Debugging2D.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/Debug/Debugging2D.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 165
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
| Macro | `UNIVERSAL_DEBUGGING2D_INCLUDED` | 3 | [go](#mc-universal-debugging2d-included-l3) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/InputData2D.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-2d-include-inputdata2d-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/SurfaceData2D.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-2d-include-surfacedata2d-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Debug/DebuggingCommon.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debuggingcommon-hlsl-l7) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA_2D_NO_TS` | 11 | [go](#mc-setup-debug-texture-data-2d-no-ts-l11) |
| Macro | `SETUP_DEBUG_DATA_2D` | 12 | [go](#mc-setup-debug-data-2d-l12) |
| Function | `SetupDebugData` | 14 | [go](#fn-setupdebugdata-l14) |
| Function | `SetupDebugDataTexture` | 20 | [go](#fn-setupdebugdatatexture-l20) |
| Function | `CalculateDebugColorMaterialSettings` | 30 | [go](#fn-calculatedebugcolormaterialsettings-l30) |
| Function | `CalculateColorForDebugMipmapStreaming` | 76 | [go](#fn-calculatecolorfordebugmipmapstreaming-l76) |
| Function | `CalculateDebugColorForRenderingSettings` | 81 | [go](#fn-calculatedebugcolorforrenderingsettings-l81) |
| Function | `if` | 87 | [go](#fn-if-l87) |
| Function | `CalculateDebugColorLightingSettings` | 94 | [go](#fn-calculatedebugcolorlightingsettings-l94) |
| Function | `CalculateDebugColorValidationSettings` | 117 | [go](#fn-calculatedebugcolorvalidationsettings-l117) |
| Function | `CanDebugOverrideOutputColor` | 132 | [go](#fn-candebugoverrideoutputcolor-l132) |
| Function | `if` | 138 | [go](#fn-if-l138) |
| Function | `if` | 142 | [go](#fn-if-l142) |
| Function | `if` | 146 | [go](#fn-if-l146) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA_2D_NO_TS` | 158 | [go](#mc-setup-debug-texture-data-2d-no-ts-l158) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA_2D` | 159 | [go](#mc-setup-debug-texture-data-2d-l159) |
| Macro | `SETUP_DEBUG_DATA_2D` | 160 | [go](#mc-setup-debug-data-2d-l160) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/Debug/Debugging2D.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/Debug/Debugging2D.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-debugging2d-included-l3"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-2d-include-inputdata2d-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-2d-include-surfacedata2d-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debuggingcommon-hlsl-l7"></a>
<a id="mc-setup-debug-texture-data-2d-no-ts-l11"></a>
<a id="mc-setup-debug-data-2d-l12"></a>
<a id="fn-setupdebugdata-l14"></a>
<a id="fn-setupdebugdatatexture-l20"></a>
<a id="fn-calculatedebugcolormaterialsettings-l30"></a>
<a id="fn-calculatecolorfordebugmipmapstreaming-l76"></a>
<a id="fn-calculatedebugcolorforrenderingsettings-l81"></a>
<a id="fn-if-l87"></a>
<a id="fn-calculatedebugcolorlightingsettings-l94"></a>
<a id="fn-calculatedebugcolorvalidationsettings-l117"></a>
<a id="fn-candebugoverrideoutputcolor-l132"></a>
<a id="fn-if-l138"></a>
<a id="fn-if-l142"></a>
<a id="fn-if-l146"></a>
<a id="mc-setup-debug-texture-data-2d-no-ts-l158"></a>
<a id="mc-setup-debug-texture-data-2d-l159"></a>
<a id="mc-setup-debug-data-2d-l160"></a>
</div>
