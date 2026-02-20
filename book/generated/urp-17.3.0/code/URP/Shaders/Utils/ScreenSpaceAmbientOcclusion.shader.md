---
title: "Shader Viewer - <URP>/Shaders/Utils/ScreenSpaceAmbientOcclusion.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/Utils/ScreenSpaceAmbientOcclusion.shader`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 219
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
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-core-runtime-utilities-blit-hlsl-l7) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 42 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l42) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/SSAO.hlsl` | 43 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-ssao-hlsl-l43) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 59 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l59) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/SSAO.hlsl` | 60 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-ssao-hlsl-l60) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 72 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l72) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/SSAO.hlsl` | 73 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-ssao-hlsl-l73) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 85 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l85) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/SSAO.hlsl` | 86 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-ssao-hlsl-l86) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 105 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l105) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/SSAO.hlsl` | 106 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-ssao-hlsl-l106) |
| Function | `FragBilateralAfterOpaque` | 108 | [go](#fn-fragbilateralafteropaque-l108) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 129 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l129) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/SSAO.hlsl` | 130 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-ssao-hlsl-l130) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 142 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l142) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/SSAO.hlsl` | 143 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-ssao-hlsl-l143) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 162 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l162) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/SSAO.hlsl` | 163 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-ssao-hlsl-l163) |
| Function | `FragGaussianAfterOpaque` | 165 | [go](#fn-fraggaussianafteropaque-l165) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 186 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l186) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/SSAO.hlsl` | 187 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-ssao-hlsl-l187) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 206 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l206) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/SSAO.hlsl` | 207 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-ssao-hlsl-l207) |
| Function | `FragKawaseAfterOpaque` | 209 | [go](#fn-fragkawaseafteropaque-l209) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/Utils/ScreenSpaceAmbientOcclusion.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/Utils/ScreenSpaceAmbientOcclusion.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-utilities-blit-hlsl-l7"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l42"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-ssao-hlsl-l43"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l59"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-ssao-hlsl-l60"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l72"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-ssao-hlsl-l73"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l85"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-ssao-hlsl-l86"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l105"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-ssao-hlsl-l106"></a>
<a id="fn-fragbilateralafteropaque-l108"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l129"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-ssao-hlsl-l130"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l142"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-ssao-hlsl-l143"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l162"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-ssao-hlsl-l163"></a>
<a id="fn-fraggaussianafteropaque-l165"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l186"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-ssao-hlsl-l187"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l206"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-ssao-hlsl-l207"></a>
<a id="fn-fragkawaseafteropaque-l209"></a>
</div>
