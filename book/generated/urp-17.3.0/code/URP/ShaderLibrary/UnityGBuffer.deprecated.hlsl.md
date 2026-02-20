---
title: "Shader Viewer - <URP>/ShaderLibrary/UnityGBuffer.deprecated.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/UnityGBuffer.deprecated.hlsl`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 159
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
| Macro | `UNIVERSAL_GBUFFERUTIL_INCLUDED` | 3 | [go](#mc-universal-gbufferutil-included-l3) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferOutput.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferoutput-hlsl-l5) |
| Macro | `kLightingInvalid` | 8 | [go](#mc-klightinginvalid-l8) |
| Macro | `kLightingLit` | 11 | [go](#mc-klightinglit-l11) |
| Macro | `kLightingSimpleLit` | 14 | [go](#mc-klightingsimplelit-l14) |
| Macro | `DECL_SV_TARGET` | 16 | [go](#mc-decl-sv-target-l16) |
| Macro | `DECL_OPT_GBUFFER_TARGET` | 17 | [go](#mc-decl-opt-gbuffer-target-l17) |
| Struct | `FragmentOutput` | 20 | [go](#st-fragmentoutput-l20) |
| Function | `SurfaceDataToGbuffer` | 44 | [go](#fn-surfacedatatogbuffer-l44) |
| Function | `BRDFDataToGbuffer` | 50 | [go](#fn-brdfdatatogbuffer-l50) |
| Function | `SurfaceDataFromGbuffer` | 56 | [go](#fn-surfacedatafromgbuffer-l56) |
| Function | `BRDFDataFromGbuffer` | 77 | [go](#fn-brdfdatafromgbuffer-l77) |
| Function | `InputDataFromGbufferAndWorldPosition` | 115 | [go](#fn-inputdatafromgbufferandworldposition-l115) |
| Function | `PackMaterialFlags` | 135 | [go](#fn-packmaterialflags-l135) |
| Function | `UnpackMaterialFlags` | 141 | [go](#fn-unpackmaterialflags-l141) |
| Function | `PackNormal` | 147 | [go](#fn-packnormal-l147) |
| Function | `UnpackNormal` | 153 | [go](#fn-unpacknormal-l153) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/UnityGBuffer.deprecated.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/UnityGBuffer.deprecated.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-gbufferutil-included-l3"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-gbufferoutput-hlsl-l5"></a>
<a id="mc-klightinginvalid-l8"></a>
<a id="mc-klightinglit-l11"></a>
<a id="mc-klightingsimplelit-l14"></a>
<a id="mc-decl-sv-target-l16"></a>
<a id="mc-decl-opt-gbuffer-target-l17"></a>
<a id="st-fragmentoutput-l20"></a>
<a id="fn-surfacedatatogbuffer-l44"></a>
<a id="fn-brdfdatatogbuffer-l50"></a>
<a id="fn-surfacedatafromgbuffer-l56"></a>
<a id="fn-brdfdatafromgbuffer-l77"></a>
<a id="fn-inputdatafromgbufferandworldposition-l115"></a>
<a id="fn-packmaterialflags-l135"></a>
<a id="fn-unpackmaterialflags-l141"></a>
<a id="fn-packnormal-l147"></a>
<a id="fn-unpacknormal-l153"></a>
</div>
