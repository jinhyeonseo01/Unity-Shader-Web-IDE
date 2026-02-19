---
title: "Shader Viewer - <URP>/ShaderLibrary/Debug/Debugging3D.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 397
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
| Macro | `UNIVERSAL_DEBUGGING3D_INCLUDED` | 3 | [go](#mc-universal-debugging3d-included-l3) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Debug/DebuggingCommon.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debuggingcommon-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/BRDF.hlsl` | 10 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-brdf-hlsl-l10) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/GlobalIllumination.hlsl` | 11 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-globalillumination-hlsl-l11) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RealtimeLights.hlsl` | 12 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-realtimelights-hlsl-l12) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Shadows.hlsl` | 13 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-shadows-hlsl-l13) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceData.hlsl` | 14 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfacedata-hlsl-l14) |
| Macro | `TERRAIN_STREAM_INFO` | 16 | [go](#mc-terrain-stream-info-l16) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA` | 17 | [go](#mc-setup-debug-texture-data-l17) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA_NO_UV` | 18 | [go](#mc-setup-debug-texture-data-no-uv-l18) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA_FOR_TEX` | 19 | [go](#mc-setup-debug-texture-data-for-tex-l19) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA_FOR_TERRAIN` | 20 | [go](#mc-setup-debug-texture-data-for-terrain-l20) |
| Function | `SetupDebugDataTexture` | 22 | [go](#fn-setupdebugdatatexture-l22) |
| Function | `SetupDebugDataBrdf` | 37 | [go](#fn-setupdebugdatabrdf-l37) |
| Function | `SetupDebugDataTerrain` | 43 | [go](#fn-setupdebugdataterrain-l43) |
| Function | `UpdateSurfaceAndInputDataForDebug` | 50 | [go](#fn-updatesurfaceandinputdatafordebug-l50) |
| Function | `if` | 66 | [go](#fn-if-l66) |
| Function | `CalculateValidationMetallic` | 97 | [go](#fn-calculatevalidationmetallic-l97) |
| Function | `if` | 103 | [go](#fn-if-l103) |
| Function | `CalculateValidationColorForDebug` | 116 | [go](#fn-calculatevalidationcolorfordebug-l116) |
| Function | `GetRenderingLayerMasksDebugColor` | 134 | [go](#fn-getrenderinglayermasksdebugcolor-l134) |
| Function | `CalculateColorForDebugMaterial` | 155 | [go](#fn-calculatecolorfordebugmaterial-l155) |
| Function | `CalculateColorForDebugMipmapStreaming` | 208 | [go](#fn-calculatecolorfordebugmipmapstreaming-l208) |
| Function | `CalculateColorForDebug` | 213 | [go](#fn-calculatecolorfordebug-l213) |
| Function | `if` | 219 | [go](#fn-if-l219) |
| Function | `if` | 223 | [go](#fn-if-l223) |
| Function | `if` | 227 | [go](#fn-if-l227) |
| Function | `CalculateDebugShadowCascadeColor` | 237 | [go](#fn-calculatedebugshadowcascadecolor-l237) |
| Function | `CalculateDebugLightingComplexityColor` | 252 | [go](#fn-calculatedebuglightingcomplexitycolor-l252) |
| Function | `while` | 258 | [go](#fn-while-l258) |
| Function | `while` | 263 | [go](#fn-while-l263) |
| Function | `CanDebugOverrideOutputColor` | 289 | [go](#fn-candebugoverrideoutputcolor-l289) |
| Function | `if` | 296 | [go](#fn-if-l296) |
| Function | `CanDebugOverrideOutputColor` | 340 | [go](#fn-candebugoverrideoutputcolor-l340) |
| Function | `if` | 347 | [go](#fn-if-l347) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA` | 389 | [go](#mc-setup-debug-texture-data-l389) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA_NO_UV` | 390 | [go](#mc-setup-debug-texture-data-no-uv-l390) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA_FOR_TEX` | 391 | [go](#mc-setup-debug-texture-data-for-tex-l391) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA_FOR_TERRAIN` | 392 | [go](#mc-setup-debug-texture-data-for-terrain-l392) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/Debug/Debugging3D.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/Debug/Debugging3D.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-debugging3d-included-l3"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debuggingcommon-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-brdf-hlsl-l10"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-globalillumination-hlsl-l11"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-realtimelights-hlsl-l12"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-shadows-hlsl-l13"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfacedata-hlsl-l14"></a>
<a id="mc-terrain-stream-info-l16"></a>
<a id="mc-setup-debug-texture-data-l17"></a>
<a id="mc-setup-debug-texture-data-no-uv-l18"></a>
<a id="mc-setup-debug-texture-data-for-tex-l19"></a>
<a id="mc-setup-debug-texture-data-for-terrain-l20"></a>
<a id="fn-setupdebugdatatexture-l22"></a>
<a id="fn-setupdebugdatabrdf-l37"></a>
<a id="fn-setupdebugdataterrain-l43"></a>
<a id="fn-updatesurfaceandinputdatafordebug-l50"></a>
<a id="fn-if-l66"></a>
<a id="fn-calculatevalidationmetallic-l97"></a>
<a id="fn-if-l103"></a>
<a id="fn-calculatevalidationcolorfordebug-l116"></a>
<a id="fn-getrenderinglayermasksdebugcolor-l134"></a>
<a id="fn-calculatecolorfordebugmaterial-l155"></a>
<a id="fn-calculatecolorfordebugmipmapstreaming-l208"></a>
<a id="fn-calculatecolorfordebug-l213"></a>
<a id="fn-if-l219"></a>
<a id="fn-if-l223"></a>
<a id="fn-if-l227"></a>
<a id="fn-calculatedebugshadowcascadecolor-l237"></a>
<a id="fn-calculatedebuglightingcomplexitycolor-l252"></a>
<a id="fn-while-l258"></a>
<a id="fn-while-l263"></a>
<a id="fn-candebugoverrideoutputcolor-l289"></a>
<a id="fn-if-l296"></a>
<a id="fn-candebugoverrideoutputcolor-l340"></a>
<a id="fn-if-l347"></a>
<a id="mc-setup-debug-texture-data-l389"></a>
<a id="mc-setup-debug-texture-data-no-uv-l390"></a>
<a id="mc-setup-debug-texture-data-for-tex-l391"></a>
<a id="mc-setup-debug-texture-data-for-terrain-l392"></a>
</div>
