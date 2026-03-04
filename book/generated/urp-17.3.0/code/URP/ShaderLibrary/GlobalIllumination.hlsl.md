---
title: "Shader Viewer - <URP>/ShaderLibrary/GlobalIllumination.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/GlobalIllumination.hlsl`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 616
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
| Macro | `UNIVERSAL_GLOBAL_ILLUMINATION_INCLUDED` | 2 | [go](#mc-universal-global-illumination-included-l2) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/EntityLighting.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-entitylighting-hlsl-l4) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/ImageBasedLighting.hlsl` | 5 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-imagebasedlighting-hlsl-l5) |
| Include | `Packages/com.unity.render-pipelines.universal/ShaderLibrary/RealtimeLights.hlsl` | 6 | [go](#in-packages-com-unity-render-pipelines-universal-shaderlibrary-realtimelights-hlsl-l6) |
| Macro | `AMBIENT_PROBE_BUFFER` | 8 | [go](#mc-ambient-probe-buffer-l8) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/AmbientProbe.hlsl` | 9 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-ambientprobe-hlsl-l9) |
| Include | `Packages/com.unity.render-pipelines.core/Runtime/Lighting/ProbeVolume/ProbeVolume.hlsl` | 12 | [go](#in-packages-com-unity-render-pipelines-core-runtime-lighting-probevolume-probevolume-hlsl-l12) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Packing.hlsl` | 15 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-packing-hlsl-l15) |
| Function | `SampleScreenSpaceGI` | 21 | [go](#fn-samplescreenspacegi-l21) |
| Macro | `_MIXED_LIGHTING_SUBTRACTIVE` | 31 | [go](#mc-mixed-lighting-subtractive-l31) |
| Macro | `_REFLECTION_PROBE_BLENDING` | 35 | [go](#mc-reflection-probe-blending-l35) |
| Macro | `_REFLECTION_PROBE_BOX_PROJECTION` | 39 | [go](#mc-reflection-probe-box-projection-l39) |
| Function | `SampleSHVertex` | 45 | [go](#fn-sampleshvertex-l45) |
| Function | `SampleSHPixel` | 60 | [go](#fn-sampleshpixel-l60) |
| Function | `SampleProbeVolumeVertex` | 80 | [go](#fn-sampleprobevolumevertex-l80) |
| Function | `SampleProbeVolumePixel` | 105 | [go](#fn-sampleprobevolumepixel-l105) |
| Function | `SampleProbeVolumePixel` | 131 | [go](#fn-sampleprobevolumepixel-l131) |
| Function | `SampleProbeSHVertex` | 138 | [go](#fn-sampleprobeshvertex-l138) |
| Function | `SampleProbeSHVertex` | 149 | [go](#fn-sampleprobeshvertex-l149) |
| Macro | `LIGHTMAP_NAME` | 159 | [go](#mc-lightmap-name-l159) |
| Macro | `LIGHTMAP_INDIRECTION_NAME` | 160 | [go](#mc-lightmap-indirection-name-l160) |
| Macro | `LIGHTMAP_SAMPLER_NAME` | 161 | [go](#mc-lightmap-sampler-name-l161) |
| Macro | `LIGHTMAP_SAMPLE_EXTRA_ARGS` | 162 | [go](#mc-lightmap-sample-extra-args-l162) |
| Macro | `LIGHTMAP_NAME` | 167 | [go](#mc-lightmap-name-l167) |
| Macro | `LIGHTMAP_INDIRECTION_NAME` | 168 | [go](#mc-lightmap-indirection-name-l168) |
| Macro | `LIGHTMAP_SAMPLER_NAME` | 169 | [go](#mc-lightmap-sampler-name-l169) |
| Macro | `LIGHTMAP_SAMPLE_EXTRA_ARGS` | 170 | [go](#mc-lightmap-sample-extra-args-l170) |
| Function | `SampleLightmap` | 174 | [go](#fn-samplelightmap-l174) |
| Function | `SampleLightmap` | 204 | [go](#fn-samplelightmap-l204) |
| Macro | `SAMPLE_GI` | 212 | [go](#mc-sample-gi-l212) |
| Macro | `SAMPLE_GI` | 214 | [go](#mc-sample-gi-l214) |
| Macro | `SAMPLE_GI` | 216 | [go](#mc-sample-gi-l216) |
| Macro | `SAMPLE_GI` | 218 | [go](#mc-sample-gi-l218) |
| Macro | `SAMPLE_GI` | 221 | [go](#mc-sample-gi-l221) |
| Macro | `SAMPLE_GI` | 223 | [go](#mc-sample-gi-l223) |
| Macro | `SAMPLE_GI` | 226 | [go](#mc-sample-gi-l226) |
| Function | `GetReflectionProbeCenter` | 229 | [go](#fn-getreflectionprobecenter-l229) |
| Function | `GetRotatedPoint` | 234 | [go](#fn-getrotatedpoint-l234) |
| Function | `BoxProjectedCubemapDirection` | 239 | [go](#fn-boxprojectedcubemapdirection-l239) |
| Function | `BoxProjectedCubemapDirection` | 260 | [go](#fn-boxprojectedcubemapdirection-l260) |
| Function | `CalculateProbeWeight` | 274 | [go](#fn-calculateprobeweight-l274) |
| Function | `CalculateProbeVolumeSqrMagnitude` | 281 | [go](#fn-calculateprobevolumesqrmagnitude-l281) |
| Function | `CalculateIrradianceFromReflectionProbes` | 287 | [go](#fn-calculateirradiancefromreflectionprobes-l287) |
| Function | `while` | 295 | [go](#fn-while-l295) |
| Function | `GlossyEnvironmentReflection` | 420 | [go](#fn-glossyenvironmentreflection-l420) |
| Function | `GlossyEnvironmentReflection` | 458 | [go](#fn-glossyenvironmentreflection-l458) |
| Function | `GlossyEnvironmentReflection` | 464 | [go](#fn-glossyenvironmentreflection-l464) |
| Function | `SubtractDirectMainLightFromLightmap` | 480 | [go](#fn-subtractdirectmainlightfromlightmap-l480) |
| Function | `GlobalIllumination` | 508 | [go](#fn-globalillumination-l508) |
| Function | `GlobalIllumination` | 542 | [go](#fn-globalillumination-l542) |
| Function | `GlobalIllumination` | 551 | [go](#fn-globalillumination-l551) |
| Function | `GlobalIllumination` | 557 | [go](#fn-globalillumination-l557) |
| Function | `GlobalIllumination` | 586 | [go](#fn-globalillumination-l586) |
| Function | `MixRealtimeAndBakedGI` | 592 | [go](#fn-mixrealtimeandbakedgi-l592) |
| Function | `MixRealtimeAndBakedGI` | 600 | [go](#fn-mixrealtimeandbakedgi-l600) |
| Function | `MixRealtimeAndBakedGI` | 605 | [go](#fn-mixrealtimeandbakedgi-l605) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/GlobalIllumination.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/GlobalIllumination.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-global-illumination-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-entitylighting-hlsl-l4"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-imagebasedlighting-hlsl-l5"></a>
<a id="in-packages-com-unity-render-pipelines-universal-shaderlibrary-realtimelights-hlsl-l6"></a>
<a id="mc-ambient-probe-buffer-l8"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-ambientprobe-hlsl-l9"></a>
<a id="in-packages-com-unity-render-pipelines-core-runtime-lighting-probevolume-probevolume-hlsl-l12"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-packing-hlsl-l15"></a>
<a id="fn-samplescreenspacegi-l21"></a>
<a id="mc-mixed-lighting-subtractive-l31"></a>
<a id="mc-reflection-probe-blending-l35"></a>
<a id="mc-reflection-probe-box-projection-l39"></a>
<a id="fn-sampleshvertex-l45"></a>
<a id="fn-sampleshpixel-l60"></a>
<a id="fn-sampleprobevolumevertex-l80"></a>
<a id="fn-sampleprobevolumepixel-l105"></a>
<a id="fn-sampleprobevolumepixel-l131"></a>
<a id="fn-sampleprobeshvertex-l138"></a>
<a id="fn-sampleprobeshvertex-l149"></a>
<a id="mc-lightmap-name-l159"></a>
<a id="mc-lightmap-indirection-name-l160"></a>
<a id="mc-lightmap-sampler-name-l161"></a>
<a id="mc-lightmap-sample-extra-args-l162"></a>
<a id="mc-lightmap-name-l167"></a>
<a id="mc-lightmap-indirection-name-l168"></a>
<a id="mc-lightmap-sampler-name-l169"></a>
<a id="mc-lightmap-sample-extra-args-l170"></a>
<a id="fn-samplelightmap-l174"></a>
<a id="fn-samplelightmap-l204"></a>
<a id="mc-sample-gi-l212"></a>
<a id="mc-sample-gi-l214"></a>
<a id="mc-sample-gi-l216"></a>
<a id="mc-sample-gi-l218"></a>
<a id="mc-sample-gi-l221"></a>
<a id="mc-sample-gi-l223"></a>
<a id="mc-sample-gi-l226"></a>
<a id="fn-getreflectionprobecenter-l229"></a>
<a id="fn-getrotatedpoint-l234"></a>
<a id="fn-boxprojectedcubemapdirection-l239"></a>
<a id="fn-boxprojectedcubemapdirection-l260"></a>
<a id="fn-calculateprobeweight-l274"></a>
<a id="fn-calculateprobevolumesqrmagnitude-l281"></a>
<a id="fn-calculateirradiancefromreflectionprobes-l287"></a>
<a id="fn-while-l295"></a>
<a id="fn-glossyenvironmentreflection-l420"></a>
<a id="fn-glossyenvironmentreflection-l458"></a>
<a id="fn-glossyenvironmentreflection-l464"></a>
<a id="fn-subtractdirectmainlightfromlightmap-l480"></a>
<a id="fn-globalillumination-l508"></a>
<a id="fn-globalillumination-l542"></a>
<a id="fn-globalillumination-l551"></a>
<a id="fn-globalillumination-l557"></a>
<a id="fn-globalillumination-l586"></a>
<a id="fn-mixrealtimeandbakedgi-l592"></a>
<a id="fn-mixrealtimeandbakedgi-l600"></a>
<a id="fn-mixrealtimeandbakedgi-l605"></a>
</div>
