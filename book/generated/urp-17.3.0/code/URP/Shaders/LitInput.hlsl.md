---
title: "Shader Viewer - <URP>/Shaders/LitInput.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/LitInput.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 291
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
| Macro | `UNIVERSAL_LIT_INPUT_INCLUDED` | 2 | [go](#mc-universal-lit-input-included-l2) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/CommonMaterial.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-commonmaterial-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceInput.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfaceinput-hlsl-l6) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/ParallaxMapping.hlsl` | 7 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-parallaxmapping-hlsl-l7) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/DBuffer.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-dbuffer-hlsl-l8) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/DebugMipmapStreamingMacros.hlsl` | 9 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-debugmipmapstreamingmacros-hlsl-l9) |
| Macro | `_DETAIL` | 12 | [go](#mc-detail-l12) |
| Function | `SetupDOTSLitMaterialPropertyCaches` | 84 | [go](#fn-setupdotslitmaterialpropertycaches-l84) |
| Macro | `UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES` | 103 | [go](#mc-unity-setup-dots-material-property-caches-l103) |
| Macro | `_BaseColor` | 105 | [go](#mc-basecolor-l105) |
| Macro | `_SpecColor` | 106 | [go](#mc-speccolor-l106) |
| Macro | `_EmissionColor` | 107 | [go](#mc-emissioncolor-l107) |
| Macro | `_Cutoff` | 108 | [go](#mc-cutoff-l108) |
| Macro | `_Smoothness` | 109 | [go](#mc-smoothness-l109) |
| Macro | `_Metallic` | 110 | [go](#mc-metallic-l110) |
| Macro | `_BumpScale` | 111 | [go](#mc-bumpscale-l111) |
| Macro | `_Parallax` | 112 | [go](#mc-parallax-l112) |
| Macro | `_OcclusionStrength` | 113 | [go](#mc-occlusionstrength-l113) |
| Macro | `_ClearCoatMask` | 114 | [go](#mc-clearcoatmask-l114) |
| Macro | `_ClearCoatSmoothness` | 115 | [go](#mc-clearcoatsmoothness-l115) |
| Macro | `_DetailAlbedoMapScale` | 116 | [go](#mc-detailalbedomapscale-l116) |
| Macro | `_DetailNormalMapScale` | 117 | [go](#mc-detailnormalmapscale-l117) |
| Macro | `_Surface` | 118 | [go](#mc-surface-l118) |
| Macro | `SAMPLE_METALLICSPECULAR` | 132 | [go](#mc-sample-metallicspecular-l132) |
| Macro | `SAMPLE_METALLICSPECULAR` | 134 | [go](#mc-sample-metallicspecular-l134) |
| Function | `SampleMetallicSpecGloss` | 137 | [go](#fn-samplemetallicspecgloss-l137) |
| Function | `SampleOcclusion` | 165 | [go](#fn-sampleocclusion-l165) |
| Function | `SampleClearCoat` | 179 | [go](#fn-sampleclearcoat-l179) |
| Function | `ApplyPerPixelDisplacement` | 194 | [go](#fn-applyperpixeldisplacement-l194) |
| Function | `ScaleDetailAlbedo` | 204 | [go](#fn-scaledetailalbedo-l204) |
| Function | `ApplyDetailAlbedo` | 215 | [go](#fn-applydetailalbedo-l215) |
| Function | `ApplyDetailNormal` | 233 | [go](#fn-applydetailnormal-l233) |
| Function | `InitializeStandardLitSurfaceData` | 252 | [go](#fn-initializestandardlitsurfacedata-l252) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/LitInput.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/LitInput.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-lit-input-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-core-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-commonmaterial-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-surfaceinput-hlsl-l6"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-parallaxmapping-hlsl-l7"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-dbuffer-hlsl-l8"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-debugmipmapstreamingmacros-hlsl-l9"></a>
<a id="mc-detail-l12"></a>
<a id="fn-setupdotslitmaterialpropertycaches-l84"></a>
<a id="mc-unity-setup-dots-material-property-caches-l103"></a>
<a id="mc-basecolor-l105"></a>
<a id="mc-speccolor-l106"></a>
<a id="mc-emissioncolor-l107"></a>
<a id="mc-cutoff-l108"></a>
<a id="mc-smoothness-l109"></a>
<a id="mc-metallic-l110"></a>
<a id="mc-bumpscale-l111"></a>
<a id="mc-parallax-l112"></a>
<a id="mc-occlusionstrength-l113"></a>
<a id="mc-clearcoatmask-l114"></a>
<a id="mc-clearcoatsmoothness-l115"></a>
<a id="mc-detailalbedomapscale-l116"></a>
<a id="mc-detailnormalmapscale-l117"></a>
<a id="mc-surface-l118"></a>
<a id="mc-sample-metallicspecular-l132"></a>
<a id="mc-sample-metallicspecular-l134"></a>
<a id="fn-samplemetallicspecgloss-l137"></a>
<a id="fn-sampleocclusion-l165"></a>
<a id="fn-sampleclearcoat-l179"></a>
<a id="fn-applyperpixeldisplacement-l194"></a>
<a id="fn-scaledetailalbedo-l204"></a>
<a id="fn-applydetailalbedo-l215"></a>
<a id="fn-applydetailnormal-l233"></a>
<a id="fn-initializestandardlitsurfacedata-l252"></a>
</div>
