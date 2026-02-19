---
title: "Shader Viewer - <URP>/Shaders/PostProcessing/BokehDepthOfField.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/PostProcessing/BokehDepthOfField.shader`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 361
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
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l7) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l8) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/PostProcessing/Common.hlsl` | 9 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l9) |
| Macro | `SAMPLE_COUNT` | 12 | [go](#mc-sample-count-l12) |
| Macro | `COC_LUMA_WEIGHTING` | 16 | [go](#mc-coc-luma-weighting-l16) |
| Macro | `FocusDist` | 27 | [go](#mc-focusdist-l27) |
| Macro | `MaxCoC` | 28 | [go](#mc-maxcoc-l28) |
| Macro | `MaxRadius` | 29 | [go](#mc-maxradius-l29) |
| Macro | `RcpAspect` | 30 | [go](#mc-rcpaspect-l30) |
| Function | `FragCoC` | 32 | [go](#fn-fragcoc-l32) |
| Function | `FragPrefilter` | 47 | [go](#fn-fragprefilter-l47) |
| Function | `Accumulate` | 126 | [go](#fn-accumulate-l126) |
| Function | `FragBlur` | 146 | [go](#fn-fragblur-l146) |
| Function | `FragPostBlur` | 179 | [go](#fn-fragpostblur-l179) |
| Function | `FragComposite` | 194 | [go](#fn-fragcomposite-l194) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/PostProcessing/BokehDepthOfField.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/PostProcessing/BokehDepthOfField.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l7"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l8"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-postprocessing-common-hlsl-l9"></a>
<a id="mc-sample-count-l12"></a>
<a id="mc-coc-luma-weighting-l16"></a>
<a id="mc-focusdist-l27"></a>
<a id="mc-maxcoc-l28"></a>
<a id="mc-maxradius-l29"></a>
<a id="mc-rcpaspect-l30"></a>
<a id="fn-fragcoc-l32"></a>
<a id="fn-fragprefilter-l47"></a>
<a id="fn-accumulate-l126"></a>
<a id="fn-fragblur-l146"></a>
<a id="fn-fragpostblur-l179"></a>
<a id="fn-fragcomposite-l194"></a>
</div>
