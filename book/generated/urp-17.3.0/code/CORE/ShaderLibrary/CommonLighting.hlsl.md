---
title: "Shader Viewer - <CORE>/ShaderLibrary/CommonLighting.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/CommonLighting.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 559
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
| Macro | `UNITY_COMMON_LIGHTING_INCLUDED` | 2 | [go](#mc-unity-common-lighting-included-l2) |
| Function | `MapCubeToSphere` | 19 | [go](#fn-mapcubetosphere-l19) |
| Function | `ComputeCubeToSphereMapSqMagnitude` | 27 | [go](#fn-computecubetospheremapsqmagnitude-l27) |
| Function | `ComputeCubemapTexelSolidAngle` | 39 | [go](#fn-computecubemaptexelsolidangle-l39) |
| Function | `ComputeCubemapTexelSolidAngle` | 56 | [go](#fn-computecubemaptexelsolidangle-l56) |
| Function | `ConvertEvToLuminance` | 62 | [go](#fn-convertevtoluminance-l62) |
| Function | `ConvertLuminanceToEv` | 67 | [go](#fn-convertluminancetoev-l67) |
| Function | `DistanceWindowing` | 82 | [go](#fn-distancewindowing-l82) |
| Function | `SmoothDistanceWindowing` | 93 | [go](#fn-smoothdistancewindowing-l93) |
| Macro | `PUNCTUAL_LIGHT_THRESHOLD` | 99 | [go](#mc-punctual-light-threshold-l99) |
| Function | `SmoothWindowedDistanceAttenuation` | 102 | [go](#fn-smoothwindoweddistanceattenuation-l102) |
| Function | `AngleAttenuation` | 112 | [go](#fn-angleattenuation-l112) |
| Function | `SmoothAngleAttenuation` | 117 | [go](#fn-smoothangleattenuation-l117) |
| Function | `PunctualLightAttenuation` | 125 | [go](#fn-punctuallightattenuation-l125) |
| Function | `CapsuleWindowing` | 145 | [go](#fn-capsulewindowing-l145) |
| Function | `PillowWindowing` | 169 | [go](#fn-pillowwindowing-l169) |
| Function | `EllipsoidalDistanceAttenuation` | 195 | [go](#fn-ellipsoidaldistanceattenuation-l195) |
| Function | `EllipsoidalDistanceAttenuation` | 213 | [go](#fn-ellipsoidaldistanceattenuation-l213) |
| Function | `BoxDistanceAttenuation` | 228 | [go](#fn-boxdistanceattenuation-l228) |
| Function | `GetIESTextureCoordinate` | 250 | [go](#fn-getiestexturecoordinate-l250) |
| Function | `GetHorizonOcclusion` | 270 | [go](#fn-gethorizonocclusion-l270) |
| Function | `GetSpecularOcclusionFromAmbientOcclusion` | 280 | [go](#fn-getspecularocclusionfromambientocclusion-l280) |
| Function | `GTAOMultiBounce` | 287 | [go](#fn-gtaomultibounce-l287) |
| Function | `SphericalCapIntersectionSolidArea` | 299 | [go](#fn-sphericalcapintersectionsolidarea-l299) |
| Function | `if` | 311 | [go](#fn-if-l311) |
| Function | `GetSpecularOcclusionFromBentAO_ConeCone` | 331 | [go](#fn-getspecularocclusionfrombentao-conecone-l331) |
| Function | `GetSpecularOcclusionFromBentAO` | 342 | [go](#fn-getspecularocclusionfrombentao-l342) |
| Function | `ComputeWrappedDiffuseLighting` | 377 | [go](#fn-computewrappeddiffuselighting-l377) |
| Function | `ComputeWrappedNormal` | 383 | [go](#fn-computewrappednormal-l383) |
| Function | `ComputeWrappedPowerDiffuseLighting` | 393 | [go](#fn-computewrappedpowerdiffuselighting-l393) |
| Function | `ComputeMicroShadowing` | 399 | [go](#fn-computemicroshadowing-l399) |
| Function | `ComputeShadowColor` | 406 | [go](#fn-computeshadowcolor-l406) |
| Function | `ComputeShadowColor` | 422 | [go](#fn-computeshadowcolor-l422) |
| Function | `ClampNdotV` | 442 | [go](#fn-clampndotv-l442) |
| Function | `GetBSDFAngle` | 449 | [go](#fn-getbsdfangle-l449) |
| Function | `GetViewReflectedNormal` | 462 | [go](#fn-getviewreflectednormal-l462) |
| Function | `GetLocalFrame` | 501 | [go](#fn-getlocalframe-l501) |
| Function | `GetLocalFrame` | 522 | [go](#fn-getlocalframe-l522) |
| Function | `GetOrthoBasisViewNormal` | 531 | [go](#fn-getorthobasisviewnormal-l531) |
| Function | `IsMatchingLightLayer` | 550 | [go](#fn-ismatchinglightlayer-l550) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/CommonLighting.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/CommonLighting.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-common-lighting-included-l2"></a>
<a id="fn-mapcubetosphere-l19"></a>
<a id="fn-computecubetospheremapsqmagnitude-l27"></a>
<a id="fn-computecubemaptexelsolidangle-l39"></a>
<a id="fn-computecubemaptexelsolidangle-l56"></a>
<a id="fn-convertevtoluminance-l62"></a>
<a id="fn-convertluminancetoev-l67"></a>
<a id="fn-distancewindowing-l82"></a>
<a id="fn-smoothdistancewindowing-l93"></a>
<a id="mc-punctual-light-threshold-l99"></a>
<a id="fn-smoothwindoweddistanceattenuation-l102"></a>
<a id="fn-angleattenuation-l112"></a>
<a id="fn-smoothangleattenuation-l117"></a>
<a id="fn-punctuallightattenuation-l125"></a>
<a id="fn-capsulewindowing-l145"></a>
<a id="fn-pillowwindowing-l169"></a>
<a id="fn-ellipsoidaldistanceattenuation-l195"></a>
<a id="fn-ellipsoidaldistanceattenuation-l213"></a>
<a id="fn-boxdistanceattenuation-l228"></a>
<a id="fn-getiestexturecoordinate-l250"></a>
<a id="fn-gethorizonocclusion-l270"></a>
<a id="fn-getspecularocclusionfromambientocclusion-l280"></a>
<a id="fn-gtaomultibounce-l287"></a>
<a id="fn-sphericalcapintersectionsolidarea-l299"></a>
<a id="fn-if-l311"></a>
<a id="fn-getspecularocclusionfrombentao-conecone-l331"></a>
<a id="fn-getspecularocclusionfrombentao-l342"></a>
<a id="fn-computewrappeddiffuselighting-l377"></a>
<a id="fn-computewrappednormal-l383"></a>
<a id="fn-computewrappedpowerdiffuselighting-l393"></a>
<a id="fn-computemicroshadowing-l399"></a>
<a id="fn-computeshadowcolor-l406"></a>
<a id="fn-computeshadowcolor-l422"></a>
<a id="fn-clampndotv-l442"></a>
<a id="fn-getbsdfangle-l449"></a>
<a id="fn-getviewreflectednormal-l462"></a>
<a id="fn-getlocalframe-l501"></a>
<a id="fn-getlocalframe-l522"></a>
<a id="fn-getorthobasisviewnormal-l531"></a>
<a id="fn-ismatchinglightlayer-l550"></a>
</div>
