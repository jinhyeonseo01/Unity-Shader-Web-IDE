---
title: "Shader Viewer - <URP>/ShaderLibrary/SixWayLighting.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/SixWayLighting.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 178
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
| Macro | `SIXWAY_LIGHTING_INCLUDED` | 2 | [go](#mc-sixway-lighting-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/BRDF.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-brdf-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Debug/Debugging3D.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debugging3d-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/GlobalIllumination.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-globalillumination-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RealtimeLights.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-realtimelights-hlsl-l7) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/AmbientOcclusion.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-ambientocclusion-hlsl-l8) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl` | 9 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l9) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/SixWayLighting.hlsl` | 10 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-sixwaylighting-hlsl-l10) |
| Struct | `SixWaySurfaceData` | 12 | [go](#st-sixwaysurfacedata-l12) |
| Function | `CreateLightingData` | 26 | [go](#fn-createlightingdata-l26) |
| Function | `SampleAPVSixWay` | 38 | [go](#fn-sampleapvsixway-l38) |
| Function | `GatherDiffuseGIData` | 49 | [go](#fn-gatherdiffusegidata-l49) |
| Function | `ComputeGIColor` | 81 | [go](#fn-computegicolor-l81) |
| Function | `SixWayLightBlend` | 104 | [go](#fn-sixwaylightblend-l104) |
| Function | `UniversalFragmentSixWay` | 124 | [go](#fn-universalfragmentsixway-l124) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/SixWayLighting.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/SixWayLighting.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-sixway-lighting-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-brdf-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-debug-debugging3d-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-globalillumination-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-realtimelights-hlsl-l7"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-ambientocclusion-hlsl-l8"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lighting-hlsl-l9"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-sixwaylighting-hlsl-l10"></a>
<a id="st-sixwaysurfacedata-l12"></a>
<a id="fn-createlightingdata-l26"></a>
<a id="fn-sampleapvsixway-l38"></a>
<a id="fn-gatherdiffusegidata-l49"></a>
<a id="fn-computegicolor-l81"></a>
<a id="fn-sixwaylightblend-l104"></a>
<a id="fn-universalfragmentsixway-l124"></a>
</div>
