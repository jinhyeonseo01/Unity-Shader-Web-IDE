---
title: "Shader Viewer - <URP>/Shaders/2D/Include/Core2D.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/2D/Include/Core2D.hlsl`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 109
- 파일 인덱스: [code/index.md](../../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../../symbols/macros.md)
- include 인덱스: [symbols/includes.md](../../../../../symbols/includes.md)
- compute 파일 인덱스: [symbols/compute-files.md](../../../../../symbols/compute-files.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../../xref/lit-key-symbols.md)

## Symbol Index

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `INPUT_CORE_2D_INCLUDED` | 2 | [go](#mc-input-core-2d-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/DebugMipmapStreamingMacros.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-debugmipmapstreamingmacros-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/InputData2D.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-2d-include-inputdata2d-hlsl-l7) |
| Include | `Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/SurfaceData2D.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-universal-shaders-2d-include-surfacedata2d-hlsl-l8) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Debug/Debugging2D.hlsl` | 10 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debugging2d-hlsl-l10) |
| Macro | `COMMON_2D_LIT_OUTPUTS` | 14 | [go](#mc-common-2d-lit-outputs-l14) |
| Macro | `COMMON_2D_INPUTS` | 19 | [go](#mc-common-2d-inputs-l19) |
| Macro | `COMMON_2D_OUTPUTS_SHARED` | 25 | [go](#mc-common-2d-outputs-shared-l25) |
| Macro | `COMMON_2D_OUTPUTS` | 31 | [go](#mc-common-2d-outputs-l31) |
| Macro | `COMMON_2D_OUTPUTS` | 36 | [go](#mc-common-2d-outputs-l36) |
| Macro | `COMMON_2D_NORMALS_INPUTS` | 41 | [go](#mc-common-2d-normals-inputs-l41) |
| Macro | `COMMON_2D_NORMALS_OUTPUTS` | 45 | [go](#mc-common-2d-normals-outputs-l45) |
| Macro | `UNITY_SKINNED_VERTEX_INPUTS` | 53 | [go](#mc-unity-skinned-vertex-inputs-l53) |
| Macro | `UNITY_SKINNED_VERTEX_COMPUTE` | 54 | [go](#mc-unity-skinned-vertex-compute-l54) |
| Macro | `UNITY_SKINNED_VERTEX_INPUTS` | 58 | [go](#mc-unity-skinned-vertex-inputs-l58) |
| Macro | `UNITY_SKINNED_VERTEX_COMPUTE` | 59 | [go](#mc-unity-skinned-vertex-compute-l59) |
| Function | `UnityFlipSprite` | 65 | [go](#fn-unityflipsprite-l65) |
| Function | `UnitySkinSprite` | 70 | [go](#fn-unityskinsprite-l70) |
| Macro | `unity_SpriteColor` | 97 | [go](#mc-unity-spritecolor-l97) |
| Macro | `unity_SpriteFlip` | 98 | [go](#mc-unity-spriteflip-l98) |
| Function | `SetUpSpriteInstanceProperties` | 101 | [go](#fn-setupspriteinstanceproperties-l101) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/2D/Include/Core2D.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/2D/Include/Core2D.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-input-core-2d-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-debugmipmapstreamingmacros-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-2d-include-inputdata2d-hlsl-l7"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaders-2d-include-surfacedata2d-hlsl-l8"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debugging2d-hlsl-l10"></a>
<a id="mc-common-2d-lit-outputs-l14"></a>
<a id="mc-common-2d-inputs-l19"></a>
<a id="mc-common-2d-outputs-shared-l25"></a>
<a id="mc-common-2d-outputs-l31"></a>
<a id="mc-common-2d-outputs-l36"></a>
<a id="mc-common-2d-normals-inputs-l41"></a>
<a id="mc-common-2d-normals-outputs-l45"></a>
<a id="mc-unity-skinned-vertex-inputs-l53"></a>
<a id="mc-unity-skinned-vertex-compute-l54"></a>
<a id="mc-unity-skinned-vertex-inputs-l58"></a>
<a id="mc-unity-skinned-vertex-compute-l59"></a>
<a id="fn-unityflipsprite-l65"></a>
<a id="fn-unityskinsprite-l70"></a>
<a id="mc-unity-spritecolor-l97"></a>
<a id="mc-unity-spriteflip-l98"></a>
<a id="fn-setupspriteinstanceproperties-l101"></a>
</div>
