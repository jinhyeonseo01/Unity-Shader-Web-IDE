---
title: "(Shader Code Viewer) <URP>/Shaders/Utils/StencilDeferred.hlsl"
description: "urp-17.3.0 기반 읽기 전용 Shader Code Viewer (정적 인덱스)"
---

# Shader Code Viewer: `<URP>/Shaders/Utils/StencilDeferred.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: ""
- 라인 수: 348
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Index

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_STENCIL_DEFERRED` | 2 | [go](#mc-universal-stencil-deferred-l2) |
| Struct | `Attributes` | 10 | [go](#st-attributes-l10) |
| Struct | `Varyings` | 17 | [go](#st-varyings-l17) |
| Function | `Vertex` | 31 | [go](#fn-vertex-l31) |
| Function | `if` | 45 | [go](#fn-if-l45) |
| Function | `FragWhite` | 94 | [go](#fn-fragwhite-l94) |
| Struct | `PunctualLightData` | 101 | [go](#st-punctuallightdata-l101) |
| Function | `UnityLightFromPunctualLightDataAndWorldSpacePosition` | 113 | [go](#fn-unitylightfrompunctuallightdataandworldspaceposition-l113) |
| Function | `SampleAdditionalLightCookieDeferred` | 146 | [go](#fn-sampleadditionallightcookiedeferred-l146) |
| Function | `GetStencilLight` | 169 | [go](#fn-getstencillight-l169) |
| Function | `DeferredShading` | 246 | [go](#fn-deferredshading-l246) |
| Function | `if` | 255 | [go](#fn-if-l255) |
| Function | `if` | 273 | [go](#fn-if-l273) |
| Function | `FragSSAOOnly` | 335 | [go](#fn-fragssaoonly-l335) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Utils/StencilDeferred.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Utils/StencilDeferred.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-stencil-deferred-l2"></a>
<a id="st-attributes-l10"></a>
<a id="st-varyings-l17"></a>
<a id="fn-vertex-l31"></a>
<a id="fn-if-l45"></a>
<a id="fn-fragwhite-l94"></a>
<a id="st-punctuallightdata-l101"></a>
<a id="fn-unitylightfrompunctuallightdataandworldspaceposition-l113"></a>
<a id="fn-sampleadditionallightcookiedeferred-l146"></a>
<a id="fn-getstencillight-l169"></a>
<a id="fn-deferredshading-l246"></a>
<a id="fn-if-l255"></a>
<a id="fn-if-l273"></a>
<a id="fn-fragssaoonly-l335"></a>
</div>
