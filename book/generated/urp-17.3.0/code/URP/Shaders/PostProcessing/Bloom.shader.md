---
title: "Shader Viewer - <URP>/Shaders/PostProcessing/Bloom.shader"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/PostProcessing/Bloom.shader`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 328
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
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Filtering.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-filtering-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-core-runtime-utilities-blit-hlsl-l7) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/DynamicScalingClamping.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-dynamicscalingclamping-hlsl-l8) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/UnityInput.hlsl` | 9 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l9) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 10 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l10) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRendering.hlsl` | 11 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrendering-hlsl-l11) |
| Macro | `Scatter` | 18 | [go](#mc-scatter-l18) |
| Macro | `ClampMax` | 19 | [go](#mc-clampmax-l19) |
| Macro | `Threshold` | 20 | [go](#mc-threshold-l20) |
| Macro | `ThresholdKnee` | 21 | [go](#mc-thresholdknee-l21) |
| Macro | `KawaseDistance` | 24 | [go](#mc-kawasedistance-l24) |
| Macro | `KawaseScatter` | 25 | [go](#mc-kawasescatter-l25) |
| Macro | `DualScatter` | 26 | [go](#mc-dualscatter-l26) |
| Macro | `DualHalfScatter` | 27 | [go](#mc-dualhalfscatter-l27) |
| Function | `EncodeHDR` | 29 | [go](#fn-encodehdr-l29) |
| Function | `DecodeHDR` | 38 | [go](#fn-decodehdr-l38) |
| Function | `SampleHDR` | 49 | [go](#fn-samplehdr-l49) |
| Function | `SamplePrefilter` | 55 | [go](#fn-sampleprefilter-l55) |
| Function | `FragPrefilter` | 67 | [go](#fn-fragprefilter-l67) |
| Function | `if` | 73 | [go](#fn-if-l73) |
| Function | `FragBlurH` | 120 | [go](#fn-fragblurh-l120) |
| Function | `FragBlurV` | 144 | [go](#fn-fragblurv-l144) |
| Function | `Upsample` | 164 | [go](#fn-upsample-l164) |
| Function | `FragUpsample` | 177 | [go](#fn-fragupsample-l177) |
| Function | `FragKawase` | 184 | [go](#fn-fragkawase-l184) |
| Function | `FragDualDownsample` | 204 | [go](#fn-fragdualdownsample-l204) |
| Function | `FragDualUpsample` | 221 | [go](#fn-fragdualupsample-l221) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/PostProcessing/Bloom.shader" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/PostProcessing/Bloom.shader" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-filtering-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-utilities-blit-hlsl-l7"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-dynamicscalingclamping-hlsl-l8"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l9"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l10"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrendering-hlsl-l11"></a>
<a id="mc-scatter-l18"></a>
<a id="mc-clampmax-l19"></a>
<a id="mc-threshold-l20"></a>
<a id="mc-thresholdknee-l21"></a>
<a id="mc-kawasedistance-l24"></a>
<a id="mc-kawasescatter-l25"></a>
<a id="mc-dualscatter-l26"></a>
<a id="mc-dualhalfscatter-l27"></a>
<a id="fn-encodehdr-l29"></a>
<a id="fn-decodehdr-l38"></a>
<a id="fn-samplehdr-l49"></a>
<a id="fn-sampleprefilter-l55"></a>
<a id="fn-fragprefilter-l67"></a>
<a id="fn-if-l73"></a>
<a id="fn-fragblurh-l120"></a>
<a id="fn-fragblurv-l144"></a>
<a id="fn-upsample-l164"></a>
<a id="fn-fragupsample-l177"></a>
<a id="fn-fragkawase-l184"></a>
<a id="fn-fragdualdownsample-l204"></a>
<a id="fn-fragdualupsample-l221"></a>
</div>
