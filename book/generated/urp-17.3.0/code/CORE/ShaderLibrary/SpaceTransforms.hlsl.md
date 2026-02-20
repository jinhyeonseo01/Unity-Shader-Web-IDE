---
title: "Shader Viewer - <CORE>/ShaderLibrary/SpaceTransforms.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/SpaceTransforms.hlsl`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 348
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
| Macro | `UNITY_SPACE_TRANSFORMS_INCLUDED` | 2 | [go](#mc-unity-space-transforms-included-l2) |
| Function | `GetObjectToWorldMatrix` | 11 | [go](#fn-getobjecttoworldmatrix-l11) |
| Function | `GetWorldToObjectMatrix` | 16 | [go](#fn-getworldtoobjectmatrix-l16) |
| Function | `GetPrevObjectToWorldMatrix` | 21 | [go](#fn-getprevobjecttoworldmatrix-l21) |
| Function | `GetPrevWorldToObjectMatrix` | 26 | [go](#fn-getprevworldtoobjectmatrix-l26) |
| Function | `GetWorldToViewMatrix` | 31 | [go](#fn-getworldtoviewmatrix-l31) |
| Function | `GetViewToWorldMatrix` | 36 | [go](#fn-getviewtoworldmatrix-l36) |
| Function | `GetWorldToHClipMatrix` | 42 | [go](#fn-getworldtohclipmatrix-l42) |
| Function | `GetViewToHClipMatrix` | 48 | [go](#fn-getviewtohclipmatrix-l48) |
| Function | `GetAbsolutePositionWS` | 54 | [go](#fn-getabsolutepositionws-l54) |
| Function | `GetCameraRelativePositionWS` | 63 | [go](#fn-getcamerarelativepositionws-l63) |
| Function | `GetOddNegativeScale` | 71 | [go](#fn-getoddnegativescale-l71) |
| Function | `TransformObjectToWorld` | 79 | [go](#fn-transformobjecttoworld-l79) |
| Function | `TransformWorldToObject` | 88 | [go](#fn-transformworldtoobject-l88) |
| Function | `TransformWorldToView` | 97 | [go](#fn-transformworldtoview-l97) |
| Function | `TransformViewToWorld` | 102 | [go](#fn-transformviewtoworld-l102) |
| Function | `TransformObjectToHClip` | 108 | [go](#fn-transformobjecttohclip-l108) |
| Function | `TransformWorldToHClip` | 115 | [go](#fn-transformworldtohclip-l115) |
| Function | `TransformWViewToHClip` | 121 | [go](#fn-transformwviewtohclip-l121) |
| Function | `TransformObjectToWorldDir` | 127 | [go](#fn-transformobjecttoworlddir-l127) |
| Function | `TransformWorldToObjectDir` | 141 | [go](#fn-transformworldtoobjectdir-l141) |
| Function | `TransformWorldToViewDir` | 155 | [go](#fn-transformworldtoviewdir-l155) |
| Function | `TransformViewToWorldDir` | 165 | [go](#fn-transformviewtoworlddir-l165) |
| Function | `TransformWorldToViewNormal` | 175 | [go](#fn-transformworldtoviewnormal-l175) |
| Function | `TransformViewToWorldNormal` | 182 | [go](#fn-transformviewtoworldnormal-l182) |
| Function | `TransformWorldToHClipDir` | 189 | [go](#fn-transformworldtohclipdir-l189) |
| Function | `TransformObjectToWorldNormal` | 199 | [go](#fn-transformobjecttoworldnormal-l199) |
| Function | `TransformWorldToObjectNormal` | 214 | [go](#fn-transformworldtoobjectnormal-l214) |
| Function | `CreateTangentToWorld` | 228 | [go](#fn-createtangenttoworld-l228) |
| Function | `TransformTangentToWorld` | 239 | [go](#fn-transformtangenttoworld-l239) |
| Function | `TransformWorldToTangent` | 253 | [go](#fn-transformworldtotangent-l253) |
| Function | `TransformWorldToTangentDir` | 283 | [go](#fn-transformworldtotangentdir-l283) |
| Function | `TransformTangentToWorldDir` | 295 | [go](#fn-transformtangenttoworlddir-l295) |
| Function | `TransformTangentToObject` | 324 | [go](#fn-transformtangenttoobject-l324) |
| Function | `TransformObjectToTangent` | 332 | [go](#fn-transformobjecttotangent-l332) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/SpaceTransforms.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/SpaceTransforms.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-space-transforms-included-l2"></a>
<a id="fn-getobjecttoworldmatrix-l11"></a>
<a id="fn-getworldtoobjectmatrix-l16"></a>
<a id="fn-getprevobjecttoworldmatrix-l21"></a>
<a id="fn-getprevworldtoobjectmatrix-l26"></a>
<a id="fn-getworldtoviewmatrix-l31"></a>
<a id="fn-getviewtoworldmatrix-l36"></a>
<a id="fn-getworldtohclipmatrix-l42"></a>
<a id="fn-getviewtohclipmatrix-l48"></a>
<a id="fn-getabsolutepositionws-l54"></a>
<a id="fn-getcamerarelativepositionws-l63"></a>
<a id="fn-getoddnegativescale-l71"></a>
<a id="fn-transformobjecttoworld-l79"></a>
<a id="fn-transformworldtoobject-l88"></a>
<a id="fn-transformworldtoview-l97"></a>
<a id="fn-transformviewtoworld-l102"></a>
<a id="fn-transformobjecttohclip-l108"></a>
<a id="fn-transformworldtohclip-l115"></a>
<a id="fn-transformwviewtohclip-l121"></a>
<a id="fn-transformobjecttoworlddir-l127"></a>
<a id="fn-transformworldtoobjectdir-l141"></a>
<a id="fn-transformworldtoviewdir-l155"></a>
<a id="fn-transformviewtoworlddir-l165"></a>
<a id="fn-transformworldtoviewnormal-l175"></a>
<a id="fn-transformviewtoworldnormal-l182"></a>
<a id="fn-transformworldtohclipdir-l189"></a>
<a id="fn-transformobjecttoworldnormal-l199"></a>
<a id="fn-transformworldtoobjectnormal-l214"></a>
<a id="fn-createtangenttoworld-l228"></a>
<a id="fn-transformtangenttoworld-l239"></a>
<a id="fn-transformworldtotangent-l253"></a>
<a id="fn-transformworldtotangentdir-l283"></a>
<a id="fn-transformtangenttoworlddir-l295"></a>
<a id="fn-transformtangenttoobject-l324"></a>
<a id="fn-transformobjecttotangent-l332"></a>
</div>
