---
title: "Shader Viewer - <URP>/ShaderLibrary/ObjectMotionVectors.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/ObjectMotionVectors.hlsl`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 117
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
| Macro | `UNIVERSAL_OBJECT_MOTION_VECTORS_INCLUDED` | 2 | [go](#mc-universal-object-motion-vectors-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl` | 12 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l12) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl` | 16 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l16) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 20 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l20) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/UnityInput.hlsl` | 21 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l21) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/LODCrossFade.hlsl` | 24 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lodcrossfade-hlsl-l24) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/MotionVectorsCommon.hlsl` | 27 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-motionvectorscommon-hlsl-l27) |
| Struct | `Attributes` | 31 | [go](#st-attributes-l31) |
| Struct | `Varyings` | 44 | [go](#st-varyings-l44) |
| Function | `vert` | 58 | [go](#fn-vert-l58) |
| Function | `frag` | 95 | [go](#fn-frag-l95) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/ObjectMotionVectors.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/ObjectMotionVectors.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-object-motion-vectors-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dots-hlsl-l12"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-foveatedrenderingkeywords-hlsl-l16"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l20"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-unityinput-hlsl-l21"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lodcrossfade-hlsl-l24"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-motionvectorscommon-hlsl-l27"></a>
<a id="st-attributes-l31"></a>
<a id="st-varyings-l44"></a>
<a id="fn-vert-l58"></a>
<a id="fn-frag-l95"></a>
</div>
