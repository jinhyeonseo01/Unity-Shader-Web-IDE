---
title: "Shader Viewer - <URP>/Shaders/PostProcessing/GaussianDepthOfField.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/PostProcessing/GaussianDepthOfField.shader`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 292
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
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l7) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Filtering.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-filtering-hlsl-l8) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 9 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l9) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl` | 10 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l10) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl` | 11 | [go](#in-packages-com-unity-render-pipelines-core-runtime-utilities-blit-hlsl-l11) |
| Macro | `FarStart` | 22 | [go](#mc-farstart-l22) |
| Macro | `FarEnd` | 23 | [go](#mc-farend-l23) |
| Macro | `MaxRadius` | 24 | [go](#mc-maxradius-l24) |
| Macro | `BLUR_KERNEL` | 26 | [go](#mc-blur-kernel-l26) |
| Function | `FragCoC` | 64 | [go](#fn-fragcoc-l64) |
| Struct | `PrefilterOutput` | 75 | [go](#st-prefilteroutput-l75) |
| Function | `FragPrefilter` | 81 | [go](#fn-fragprefilter-l81) |
| Function | `Blur` | 139 | [go](#fn-blur-l139) |
| Function | `FragBlurH` | 178 | [go](#fn-fragblurh-l178) |
| Function | `FragBlurV` | 183 | [go](#fn-fragblurv-l183) |
| Function | `FragComposite` | 188 | [go](#fn-fragcomposite-l188) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/PostProcessing/GaussianDepthOfField.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/PostProcessing/GaussianDepthOfField.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l7"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-filtering-hlsl-l8"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l9"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l10"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-utilities-blit-hlsl-l11"></a>
<a id="mc-farstart-l22"></a>
<a id="mc-farend-l23"></a>
<a id="mc-maxradius-l24"></a>
<a id="mc-blur-kernel-l26"></a>
<a id="fn-fragcoc-l64"></a>
<a id="st-prefilteroutput-l75"></a>
<a id="fn-fragprefilter-l81"></a>
<a id="fn-blur-l139"></a>
<a id="fn-fragblurh-l178"></a>
<a id="fn-fragblurv-l183"></a>
<a id="fn-fragcomposite-l188"></a>
</div>
