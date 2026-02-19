---
title: "Shader Viewer - <URP>/ShaderLibrary/LightCookie/LightCookieInput.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/LightCookie/LightCookieInput.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 127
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
| Macro | `UNIVERSAL_LIGHT_COOKIE_INPUT_INCLUDED` | 2 | [go](#mc-universal-light-cookie-input-included-l2) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/GlobalSamplers.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-globalsamplers-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/LightCookie/LightCookieTypes.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lightcookie-lightcookietypes-hlsl-l5) |
| Function | `GetLightCookieWorldToLightMatrix` | 40 | [go](#fn-getlightcookieworldtolightmatrix-l40) |
| Function | `GetLightCookieAtlasUVRect` | 49 | [go](#fn-getlightcookieatlasuvrect-l49) |
| Function | `GetLightCookieLightType` | 58 | [go](#fn-getlightcookielighttype-l58) |
| Function | `IsMainLightCookieTextureRGBFormat` | 67 | [go](#fn-ismainlightcookietexturergbformat-l67) |
| Function | `IsMainLightCookieTextureAlphaFormat` | 72 | [go](#fn-ismainlightcookietexturealphaformat-l72) |
| Function | `IsAdditionalLightsCookieAtlasTextureRGBFormat` | 77 | [go](#fn-isadditionallightscookieatlastexturergbformat-l77) |
| Function | `IsAdditionalLightsCookieAtlasTextureAlphaFormat` | 82 | [go](#fn-isadditionallightscookieatlastexturealphaformat-l82) |
| Function | `SampleMainLightCookieTexture` | 89 | [go](#fn-samplemainlightcookietexture-l89) |
| Function | `SampleAdditionalLightsCookieAtlasTexture` | 94 | [go](#fn-sampleadditionallightscookieatlastexture-l94) |
| Function | `IsMainLightCookieEnabled` | 101 | [go](#fn-ismainlightcookieenabled-l101) |
| Function | `IsLightCookieEnabled` | 106 | [go](#fn-islightcookieenabled-l106) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/LightCookie/LightCookieInput.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/LightCookie/LightCookieInput.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-light-cookie-input-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-globalsamplers-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lightcookie-lightcookietypes-hlsl-l5"></a>
<a id="fn-getlightcookieworldtolightmatrix-l40"></a>
<a id="fn-getlightcookieatlasuvrect-l49"></a>
<a id="fn-getlightcookielighttype-l58"></a>
<a id="fn-ismainlightcookietexturergbformat-l67"></a>
<a id="fn-ismainlightcookietexturealphaformat-l72"></a>
<a id="fn-isadditionallightscookieatlastexturergbformat-l77"></a>
<a id="fn-isadditionallightscookieatlastexturealphaformat-l82"></a>
<a id="fn-samplemainlightcookietexture-l89"></a>
<a id="fn-sampleadditionallightscookieatlastexture-l94"></a>
<a id="fn-ismainlightcookieenabled-l101"></a>
<a id="fn-islightcookieenabled-l106"></a>
</div>
