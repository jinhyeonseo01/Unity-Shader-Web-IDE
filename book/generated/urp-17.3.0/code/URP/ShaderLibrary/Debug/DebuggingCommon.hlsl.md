---
title: "Shader Viewer - <URP>/ShaderLibrary/Debug/DebuggingCommon.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/Debug/DebuggingCommon.hlsl`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 301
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
| Macro | `UNIVERSAL_DEBUGGING_COMMON_INCLUDED` | 3 | [go](#mc-universal-debugging-common-included-l3) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Debug/DebugViewEnums.cs.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debugviewenums-cs-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl` | 9 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l9) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/DebugMipmapStreaming.hlsl` | 10 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-debugmipmapstreaming-hlsl-l10) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Debug.hlsl` | 11 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-debug-hlsl-l11) |
| Macro | `UNDO_TRANSFORM_TEX` | 57 | [go](#mc-undo-transform-tex-l57) |
| Function | `GetDebugColor` | 59 | [go](#fn-getdebugcolor-l59) |
| Function | `TryGetDebugColorInvalidMode` | 65 | [go](#fn-trygetdebugcolorinvalidmode-l65) |
| Function | `GetMipMapLevel` | 73 | [go](#fn-getmipmaplevel-l73) |
| Function | `CalculateValidationAlbedo` | 85 | [go](#fn-calculatevalidationalbedo-l85) |
| Function | `if` | 93 | [go](#fn-if-l93) |
| Function | `if` | 111 | [go](#fn-if-l111) |
| Function | `CalculateColorForDebugSceneOverride` | 123 | [go](#fn-calculatecolorfordebugsceneoverride-l123) |
| Function | `BlitScreenSpaceDigit` | 137 | [go](#fn-blitscreenspacedigit-l137) |
| Function | `for` | 145 | [go](#fn-for-l145) |
| Function | `GetHatchedColor` | 159 | [go](#fn-gethatchedcolor-l159) |
| Function | `GetHatchedColor` | 167 | [go](#fn-gethatchedcolor-l167) |
| Function | `CalculateColorForDebugMipmapStreaming` | 173 | [go](#fn-calculatecolorfordebugmipmapstreaming-l173) |
| Macro | `UNDO_TRANSFORM_TEX` | 253 | [go](#mc-undo-transform-tex-l253) |
| Function | `IsAlphaDiscardEnabled` | 257 | [go](#fn-isalphadiscardenabled-l257) |
| Function | `IsFogEnabled` | 266 | [go](#fn-isfogenabled-l266) |
| Function | `IsLightingFeatureEnabled` | 282 | [go](#fn-islightingfeatureenabled-l282) |
| Function | `IsOnlyAOLightingFeatureEnabled` | 291 | [go](#fn-isonlyaolightingfeatureenabled-l291) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/Debug/DebuggingCommon.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/Debug/DebuggingCommon.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-debugging-common-included-l3"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debugviewenums-cs-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l9"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-debugmipmapstreaming-hlsl-l10"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-debug-hlsl-l11"></a>
<a id="mc-undo-transform-tex-l57"></a>
<a id="fn-getdebugcolor-l59"></a>
<a id="fn-trygetdebugcolorinvalidmode-l65"></a>
<a id="fn-getmipmaplevel-l73"></a>
<a id="fn-calculatevalidationalbedo-l85"></a>
<a id="fn-if-l93"></a>
<a id="fn-if-l111"></a>
<a id="fn-calculatecolorfordebugsceneoverride-l123"></a>
<a id="fn-blitscreenspacedigit-l137"></a>
<a id="fn-for-l145"></a>
<a id="fn-gethatchedcolor-l159"></a>
<a id="fn-gethatchedcolor-l167"></a>
<a id="fn-calculatecolorfordebugmipmapstreaming-l173"></a>
<a id="mc-undo-transform-tex-l253"></a>
<a id="fn-isalphadiscardenabled-l257"></a>
<a id="fn-isfogenabled-l266"></a>
<a id="fn-islightingfeatureenabled-l282"></a>
<a id="fn-isonlyaolightingfeatureenabled-l291"></a>
</div>
