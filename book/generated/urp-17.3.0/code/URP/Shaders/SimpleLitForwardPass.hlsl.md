---
title: "Shader Viewer - <URP>/Shaders/SimpleLitForwardPass.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/SimpleLitForwardPass.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 232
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
| Macro | `UNIVERSAL_SIMPLE_LIT_PASS_INCLUDED` | 2 | [go](#mc-universal-simple-lit-pass-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/LODCrossFade.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lodcrossfade-hlsl-l6) |
| Struct | `Attributes` | 9 | [go](#st-attributes-l9) |
| Struct | `Varyings` | 20 | [go](#st-varyings-l20) |
| Function | `InitializeInputData` | 59 | [go](#fn-initializeinputdata-l59) |
| Function | `InitializeBakedGIData` | 115 | [go](#fn-initializebakedgidata-l115) |
| Function | `LitPassVertexSimple` | 141 | [go](#fn-litpassvertexsimple-l141) |
| Function | `LitPassFragmentSimple` | 192 | [go](#fn-litpassfragmentsimple-l192) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/SimpleLitForwardPass.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/SimpleLitForwardPass.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-simple-lit-pass-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lodcrossfade-hlsl-l6"></a>
<a id="st-attributes-l9"></a>
<a id="st-varyings-l20"></a>
<a id="fn-initializeinputdata-l59"></a>
<a id="fn-initializebakedgidata-l115"></a>
<a id="fn-litpassvertexsimple-l141"></a>
<a id="fn-litpassfragmentsimple-l192"></a>
</div>
