---
title: "Shader Viewer - <URP>/ShaderLibrary/LightCookie/LightCookie.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/LightCookie/LightCookie.hlsl`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 118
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
| Macro | `UNIVERSAL_LIGHT_COOKIE_INCLUDED` | 2 | [go](#mc-universal-light-cookie-included-l2) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Input.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-input-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/LightCookie/LightCookieInput.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lightcookie-lightcookieinput-hlsl-l7) |
| Macro | `REQUIRES_WORLD_SPACE_POS_INTERPOLATOR` | 11 | [go](#mc-requires-world-space-pos-interpolator-l11) |
| Function | `ComputeLightCookieUVDirectional` | 16 | [go](#fn-computelightcookieuvdirectional-l16) |
| Function | `ComputeLightCookieUVSpot` | 38 | [go](#fn-computelightcookieuvspot-l38) |
| Function | `ComputeLightCookieUVPoint` | 53 | [go](#fn-computelightcookieuvpoint-l53) |
| Function | `SampleMainLightCookie` | 71 | [go](#fn-samplemainlightcookie-l71) |
| Function | `SampleAdditionalLightCookie` | 84 | [go](#fn-sampleadditionallightcookie-l84) |
| Function | `if` | 101 | [go](#fn-if-l101) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/LightCookie/LightCookie.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/LightCookie/LightCookie.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-light-cookie-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-input-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lightcookie-lightcookieinput-hlsl-l7"></a>
<a id="mc-requires-world-space-pos-interpolator-l11"></a>
<a id="fn-computelightcookieuvdirectional-l16"></a>
<a id="fn-computelightcookieuvspot-l38"></a>
<a id="fn-computelightcookieuvpoint-l53"></a>
<a id="fn-samplemainlightcookie-l71"></a>
<a id="fn-sampleadditionallightcookie-l84"></a>
<a id="fn-if-l101"></a>
</div>
