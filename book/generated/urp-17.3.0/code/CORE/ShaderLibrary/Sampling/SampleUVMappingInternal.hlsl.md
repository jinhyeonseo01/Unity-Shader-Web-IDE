---
title: "Shader Viewer - <CORE>/ShaderLibrary/Sampling/SampleUVMappingInternal.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/Sampling/SampleUVMappingInternal.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 64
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
| Function | `ADD_FUNC_SUFFIX` | 7 | [go](#fn-add-func-suffix-l7) |
| Macro | `ADD_NORMAL_FUNC_SUFFIX` | 32 | [go](#mc-add-normal-func-suffix-l32) |
| Macro | `UNPACK_NORMAL_FUNC` | 34 | [go](#mc-unpack-normal-func-l34) |
| Macro | `UNPACK_DERIVATIVE_FUNC` | 35 | [go](#mc-unpack-derivative-func-l35) |
| Macro | `UNPACK_NORMAL_FUNC` | 37 | [go](#mc-unpack-normal-func-l37) |
| Macro | `UNPACK_DERIVATIVE_FUNC` | 38 | [go](#mc-unpack-derivative-func-l38) |
| Macro | `UNPACK_NORMAL_FUNC` | 40 | [go](#mc-unpack-normal-func-l40) |
| Macro | `UNPACK_DERIVATIVE_FUNC` | 41 | [go](#mc-unpack-derivative-func-l41) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Sampling/SampleUVMappingNormalInternal.hlsl` | 43 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-sampling-sampleuvmappingnormalinternal-hlsl-l43) |
| Macro | `ADD_NORMAL_FUNC_SUFFIX` | 49 | [go](#mc-add-normal-func-suffix-l49) |
| Macro | `UNPACK_NORMAL_FUNC` | 50 | [go](#mc-unpack-normal-func-l50) |
| Macro | `UNPACK_DERIVATIVE_FUNC` | 51 | [go](#mc-unpack-derivative-func-l51) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Sampling/SampleUVMappingNormalInternal.hlsl` | 52 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-sampling-sampleuvmappingnormalinternal-hlsl-l52) |
| Macro | `ADD_NORMAL_FUNC_SUFFIX` | 58 | [go](#mc-add-normal-func-suffix-l58) |
| Macro | `UNPACK_NORMAL_FUNC` | 59 | [go](#mc-unpack-normal-func-l59) |
| Macro | `UNPACK_DERIVATIVE_FUNC` | 60 | [go](#mc-unpack-derivative-func-l60) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Sampling/SampleUVMappingNormalInternal.hlsl` | 61 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-sampling-sampleuvmappingnormalinternal-hlsl-l61) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/Sampling/SampleUVMappingInternal.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/Sampling/SampleUVMappingInternal.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="fn-add-func-suffix-l7"></a>
<a id="mc-add-normal-func-suffix-l32"></a>
<a id="mc-unpack-normal-func-l34"></a>
<a id="mc-unpack-derivative-func-l35"></a>
<a id="mc-unpack-normal-func-l37"></a>
<a id="mc-unpack-derivative-func-l38"></a>
<a id="mc-unpack-normal-func-l40"></a>
<a id="mc-unpack-derivative-func-l41"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-sampling-sampleuvmappingnormalinternal-hlsl-l43"></a>
<a id="mc-add-normal-func-suffix-l49"></a>
<a id="mc-unpack-normal-func-l50"></a>
<a id="mc-unpack-derivative-func-l51"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-sampling-sampleuvmappingnormalinternal-hlsl-l52"></a>
<a id="mc-add-normal-func-suffix-l58"></a>
<a id="mc-unpack-normal-func-l59"></a>
<a id="mc-unpack-derivative-func-l60"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-sampling-sampleuvmappingnormalinternal-hlsl-l61"></a>
</div>
