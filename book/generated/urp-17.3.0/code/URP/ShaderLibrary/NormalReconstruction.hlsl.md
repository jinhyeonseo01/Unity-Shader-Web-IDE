---
title: "Shader Viewer - <URP>/ShaderLibrary/NormalReconstruction.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/NormalReconstruction.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 191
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
| Macro | `UNIVERSAL_NORMAL_RECONSTRUCTION` | 2 | [go](#mc-universal-normal-reconstruction-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l4) |
| Macro | `unity_eyeIndex` | 7 | [go](#mc-unity-eyeindex-l7) |
| Macro | `unity_eyeIndex` | 9 | [go](#mc-unity-eyeindex-l9) |
| Function | `GetRawDepth` | 14 | [go](#fn-getrawdepth-l14) |
| Function | `ViewSpacePosAtScreenUV` | 23 | [go](#fn-viewspaceposatscreenuv-l23) |
| Function | `ViewSpacePosAtPixelPosition` | 29 | [go](#fn-viewspaceposatpixelposition-l29) |
| Function | `ReconstructNormalDerivative` | 35 | [go](#fn-reconstructnormalderivative-l35) |
| Function | `ViewSpacePosAtScreenUV` | 43 | [go](#fn-viewspaceposatscreenuv-l43) |
| Function | `ViewSpacePosAtPixelPosition` | 50 | [go](#fn-viewspaceposatpixelposition-l50) |
| Function | `ReconstructNormalDerivative` | 56 | [go](#fn-reconstructnormalderivative-l56) |
| Function | `ReconstructNormalTap3` | 66 | [go](#fn-reconstructnormaltap3-l66) |
| Function | `ReconstructNormalTap4` | 87 | [go](#fn-reconstructnormaltap4-l87) |
| Function | `ReconstructNormalTap5` | 107 | [go](#fn-reconstructnormaltap5-l107) |
| Function | `ReconstructNormalTap9` | 136 | [go](#fn-reconstructnormaltap9-l136) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/NormalReconstruction.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/NormalReconstruction.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-normal-reconstruction-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-declaredepthtexture-hlsl-l4"></a>
<a id="mc-unity-eyeindex-l7"></a>
<a id="mc-unity-eyeindex-l9"></a>
<a id="fn-getrawdepth-l14"></a>
<a id="fn-viewspaceposatscreenuv-l23"></a>
<a id="fn-viewspaceposatpixelposition-l29"></a>
<a id="fn-reconstructnormalderivative-l35"></a>
<a id="fn-viewspaceposatscreenuv-l43"></a>
<a id="fn-viewspaceposatpixelposition-l50"></a>
<a id="fn-reconstructnormalderivative-l56"></a>
<a id="fn-reconstructnormaltap3-l66"></a>
<a id="fn-reconstructnormaltap4-l87"></a>
<a id="fn-reconstructnormaltap5-l107"></a>
<a id="fn-reconstructnormaltap9-l136"></a>
</div>
