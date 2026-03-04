---
title: "Shader Viewer - <CORE>/ShaderLibrary/Texture.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/Texture.hlsl`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 180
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
| Macro | `UNITY_TEXTURE_INCLUDED` | 2 | [go](#mc-unity-texture-included-l2) |
| Struct | `UnitySamplerState` | 6 | [go](#st-unitysamplerstate-l6) |
| Macro | `UnityBuildSamplerStateStruct` | 11 | [go](#mc-unitybuildsamplerstatestruct-l11) |
| Function | `UnityBuildSamplerStateStructInternal` | 13 | [go](#fn-unitybuildsamplerstatestructinternal-l13) |
| Struct | `UnityTexture2D` | 20 | [go](#st-unitytexture2d-l20) |
| Function | `GetTransformedUV` | 34 | [go](#fn-gettransformeduv-l34) |
| Macro | `UnityBuildTexture2DStruct` | 64 | [go](#mc-unitybuildtexture2dstruct-l64) |
| Macro | `UnityBuildTexture2DStructNoScale` | 65 | [go](#mc-unitybuildtexture2dstructnoscale-l65) |
| Function | `UnityBuildTexture2DStructInternal` | 66 | [go](#fn-unitybuildtexture2dstructinternal-l66) |
| Macro | `UnityBuildTexture2DStructNoTexelSize` | 76 | [go](#mc-unitybuildtexture2dstructnotexelsize-l76) |
| Macro | `UnityBuildTexture2DStructNoScaleNoTexelSize` | 77 | [go](#mc-unitybuildtexture2dstructnoscalenotexelsize-l77) |
| Function | `UnityBuildTexture2DStructNoTexelSizeInternal` | 78 | [go](#fn-unitybuildtexture2dstructnotexelsizeinternal-l78) |
| Struct | `UnityTexture2DArray` | 89 | [go](#st-unitytexture2darray-l89) |
| Macro | `UnityBuildTexture2DArrayStruct` | 109 | [go](#mc-unitybuildtexture2darraystruct-l109) |
| Function | `UnityBuildTexture2DArrayStructInternal` | 110 | [go](#fn-unitybuildtexture2darraystructinternal-l110) |
| Struct | `UnityTextureCube` | 119 | [go](#st-unitytexturecube-l119) |
| Macro | `UnityBuildTextureCubeStruct` | 143 | [go](#mc-unitybuildtexturecubestruct-l143) |
| Function | `UnityBuildTextureCubeStructInternal` | 144 | [go](#fn-unitybuildtexturecubestructinternal-l144) |
| Struct | `UnityTexture3D` | 153 | [go](#st-unitytexture3d-l153) |
| Macro | `UnityBuildTexture3DStruct` | 170 | [go](#mc-unitybuildtexture3dstruct-l170) |
| Function | `UnityBuildTexture3DStructInternal` | 171 | [go](#fn-unitybuildtexture3dstructinternal-l171) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/Texture.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/Texture.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-texture-included-l2"></a>
<a id="st-unitysamplerstate-l6"></a>
<a id="mc-unitybuildsamplerstatestruct-l11"></a>
<a id="fn-unitybuildsamplerstatestructinternal-l13"></a>
<a id="st-unitytexture2d-l20"></a>
<a id="fn-gettransformeduv-l34"></a>
<a id="mc-unitybuildtexture2dstruct-l64"></a>
<a id="mc-unitybuildtexture2dstructnoscale-l65"></a>
<a id="fn-unitybuildtexture2dstructinternal-l66"></a>
<a id="mc-unitybuildtexture2dstructnotexelsize-l76"></a>
<a id="mc-unitybuildtexture2dstructnoscalenotexelsize-l77"></a>
<a id="fn-unitybuildtexture2dstructnotexelsizeinternal-l78"></a>
<a id="st-unitytexture2darray-l89"></a>
<a id="mc-unitybuildtexture2darraystruct-l109"></a>
<a id="fn-unitybuildtexture2darraystructinternal-l110"></a>
<a id="st-unitytexturecube-l119"></a>
<a id="mc-unitybuildtexturecubestruct-l143"></a>
<a id="fn-unitybuildtexturecubestructinternal-l144"></a>
<a id="st-unitytexture3d-l153"></a>
<a id="mc-unitybuildtexture3dstruct-l170"></a>
<a id="fn-unitybuildtexture3dstructinternal-l171"></a>
</div>
