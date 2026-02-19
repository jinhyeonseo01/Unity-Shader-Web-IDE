---
title: "Shader Viewer - <URP>/Shaders/PostProcessing/CameraMotionBlur.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/PostProcessing/CameraMotionBlur.shader`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 228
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
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l8) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Random.hlsl` | 9 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-random-hlsl-l9) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 10 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l10) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl` | 11 | [go](#in-packages-com-unity-render-pipelines-core-runtime-utilities-blit-hlsl-l11) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl` | 12 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l12) |
| Macro | `_ViewProjM` | 17 | [go](#mc-viewprojm-l17) |
| Macro | `_PrevViewProjM` | 18 | [go](#mc-prevviewprojm-l18) |
| Struct | `VaryingsCMB` | 29 | [go](#st-varyingscmb-l29) |
| Function | `VertCMB` | 36 | [go](#fn-vertcmb-l36) |
| Function | `ClampVelocity` | 55 | [go](#fn-clampvelocity-l55) |
| Function | `GetVelocity` | 61 | [go](#fn-getvelocity-l61) |
| Function | `GetCameraVelocity` | 69 | [go](#fn-getcameravelocity-l69) |
| Function | `GatherSample` | 93 | [go](#fn-gathersample-l93) |
| Function | `DoMotionBlur` | 100 | [go](#fn-domotionblur-l100) |
| Function | `FragCMB` | 150 | [go](#fn-fragcmb-l150) |
| Function | `FragCMB` | 164 | [go](#fn-fragcmb-l164) |
| Function | `FragCMB` | 178 | [go](#fn-fragcmb-l178) |
| Function | `FragCMB` | 192 | [go](#fn-fragcmb-l192) |
| Function | `FragCMB` | 206 | [go](#fn-fragcmb-l206) |
| Function | `FragCMB` | 220 | [go](#fn-fragcmb-l220) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/PostProcessing/CameraMotionBlur.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/PostProcessing/CameraMotionBlur.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l8"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-random-hlsl-l9"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l10"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-utilities-blit-hlsl-l11"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l12"></a>
<a id="mc-viewprojm-l17"></a>
<a id="mc-prevviewprojm-l18"></a>
<a id="st-varyingscmb-l29"></a>
<a id="fn-vertcmb-l36"></a>
<a id="fn-clampvelocity-l55"></a>
<a id="fn-getvelocity-l61"></a>
<a id="fn-getcameravelocity-l69"></a>
<a id="fn-gathersample-l93"></a>
<a id="fn-domotionblur-l100"></a>
<a id="fn-fragcmb-l150"></a>
<a id="fn-fragcmb-l164"></a>
<a id="fn-fragcmb-l178"></a>
<a id="fn-fragcmb-l192"></a>
<a id="fn-fragcmb-l206"></a>
<a id="fn-fragcmb-l220"></a>
</div>
