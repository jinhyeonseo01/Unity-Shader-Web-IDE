---
title: "Shader Viewer - <URP>/ShaderLibrary/RealtimeLights.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/RealtimeLights.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 301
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
| Macro | `UNIVERSAL_REALTIME_LIGHTS_INCLUDED` | 3 | [go](#mc-universal-realtime-lights-included-l3) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/AmbientOcclusion.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-ambientocclusion-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Input.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-input-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Shadows.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-shadows-hlsl-l7) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/LightCookie/LightCookie.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-lightcookie-lightcookie-hlsl-l8) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Clustering.hlsl` | 9 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-clustering-hlsl-l9) |
| Struct | `Light` | 12 | [go](#st-light-l12) |
| Macro | `CLUSTER_LIGHT_LOOP_SUBTRACTIVE_LIGHT_CHECK` | 22 | [go](#mc-cluster-light-loop-subtractive-light-check-l22) |
| Macro | `CLUSTER_LIGHT_LOOP_SUBTRACTIVE_LIGHT_CHECK` | 24 | [go](#mc-cluster-light-loop-subtractive-light-check-l24) |
| Macro | `LIGHT_LOOP_BEGIN` | 28 | [go](#mc-light-loop-begin-l28) |
| Function | `while` | 31 | [go](#fn-while-l31) |
| Macro | `LIGHT_LOOP_END` | 34 | [go](#mc-light-loop-end-l34) |
| Macro | `LIGHT_LOOP_BEGIN` | 36 | [go](#mc-light-loop-begin-l36) |
| Macro | `LIGHT_LOOP_END` | 38 | [go](#mc-light-loop-end-l38) |
| Function | `DistanceAttenuation` | 47 | [go](#fn-distanceattenuation-l47) |
| Function | `AngleAttenuation` | 62 | [go](#fn-angleattenuation-l62) |
| Function | `GetMainLight` | 81 | [go](#fn-getmainlight-l81) |
| Function | `GetMainLight` | 102 | [go](#fn-getmainlight-l102) |
| Function | `GetMainLight` | 109 | [go](#fn-getmainlight-l109) |
| Function | `GetMainLight` | 122 | [go](#fn-getmainlight-l122) |
| Function | `GetAdditionalPerObjectLight` | 137 | [go](#fn-getadditionalperobjectlight-l137) |
| Function | `GetPerObjectLightIndexOffset` | 173 | [go](#fn-getperobjectlightindexoffset-l173) |
| Function | `GetPerObjectLightIndex` | 184 | [go](#fn-getperobjectlightindex-l184) |
| Function | `GetAdditionalLight` | 224 | [go](#fn-getadditionallight-l224) |
| Function | `GetAdditionalLight` | 234 | [go](#fn-getadditionallight-l234) |
| Function | `GetAdditionalLight` | 257 | [go](#fn-getadditionallight-l257) |
| Function | `GetAdditionalLightsCount` | 271 | [go](#fn-getadditionallightscount-l271) |
| Function | `CalculateShadowMask` | 284 | [go](#fn-calculateshadowmask-l284) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/RealtimeLights.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/RealtimeLights.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-realtime-lights-included-l3"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-ambientocclusion-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-input-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-shadows-hlsl-l7"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-lightcookie-lightcookie-hlsl-l8"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-clustering-hlsl-l9"></a>
<a id="st-light-l12"></a>
<a id="mc-cluster-light-loop-subtractive-light-check-l22"></a>
<a id="mc-cluster-light-loop-subtractive-light-check-l24"></a>
<a id="mc-light-loop-begin-l28"></a>
<a id="fn-while-l31"></a>
<a id="mc-light-loop-end-l34"></a>
<a id="mc-light-loop-begin-l36"></a>
<a id="mc-light-loop-end-l38"></a>
<a id="fn-distanceattenuation-l47"></a>
<a id="fn-angleattenuation-l62"></a>
<a id="fn-getmainlight-l81"></a>
<a id="fn-getmainlight-l102"></a>
<a id="fn-getmainlight-l109"></a>
<a id="fn-getmainlight-l122"></a>
<a id="fn-getadditionalperobjectlight-l137"></a>
<a id="fn-getperobjectlightindexoffset-l173"></a>
<a id="fn-getperobjectlightindex-l184"></a>
<a id="fn-getadditionallight-l224"></a>
<a id="fn-getadditionallight-l234"></a>
<a id="fn-getadditionallight-l257"></a>
<a id="fn-getadditionallightscount-l271"></a>
<a id="fn-calculateshadowmask-l284"></a>
</div>
