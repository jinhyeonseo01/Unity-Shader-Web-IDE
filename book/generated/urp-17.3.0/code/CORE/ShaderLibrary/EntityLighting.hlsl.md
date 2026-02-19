---
title: "Shader Viewer - <CORE>/ShaderLibrary/EntityLighting.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/EntityLighting.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 348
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
| Macro | `UNITY_ENTITY_LIGHTING_INCLUDED` | 2 | [go](#mc-unity-entity-lighting-included-l2) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l8) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl` | 9 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l9) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/SphericalHarmonics.hlsl` | 10 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-sphericalharmonics-hlsl-l10) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Filtering.hlsl` | 11 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-filtering-hlsl-l11) |
| Macro | `LIGHTMAP_RGBM_MAX_GAMMA` | 13 | [go](#mc-lightmap-rgbm-max-gamma-l13) |
| Macro | `LIGHTMAP_RGBM_MAX_LINEAR` | 14 | [go](#mc-lightmap-rgbm-max-linear-l14) |
| Macro | `LIGHTMAP_HDR_MULTIPLIER` | 18 | [go](#mc-lightmap-hdr-multiplier-l18) |
| Macro | `LIGHTMAP_HDR_EXPONENT` | 19 | [go](#mc-lightmap-hdr-exponent-l19) |
| Macro | `LIGHTMAP_HDR_MULTIPLIER` | 21 | [go](#mc-lightmap-hdr-multiplier-l21) |
| Macro | `LIGHTMAP_HDR_EXPONENT` | 22 | [go](#mc-lightmap-hdr-exponent-l22) |
| Macro | `LIGHTMAP_HDR_MULTIPLIER` | 26 | [go](#mc-lightmap-hdr-multiplier-l26) |
| Macro | `LIGHTMAP_HDR_MULTIPLIER` | 28 | [go](#mc-lightmap-hdr-multiplier-l28) |
| Macro | `LIGHTMAP_HDR_EXPONENT` | 30 | [go](#mc-lightmap-hdr-exponent-l30) |
| Macro | `LIGHTMAP_HDR_MULTIPLIER` | 32 | [go](#mc-lightmap-hdr-multiplier-l32) |
| Macro | `LIGHTMAP_HDR_EXPONENT` | 33 | [go](#mc-lightmap-hdr-exponent-l33) |
| Function | `SampleProbeVolumeSH4` | 42 | [go](#fn-sampleprobevolumesh4-l42) |
| Function | `SampleProbeVolumeSH4` | 66 | [go](#fn-sampleprobevolumesh4-l66) |
| Function | `SampleProbeVolumeSH9` | 82 | [go](#fn-sampleprobevolumesh9-l82) |
| Function | `SampleProbeVolumeSH9` | 111 | [go](#fn-sampleprobevolumesh9-l111) |
| Function | `SampleProbeOcclusion` | 123 | [go](#fn-sampleprobeocclusion-l123) |
| Macro | `EMISSIVE_RGBM_SCALE` | 144 | [go](#mc-emissive-rgbm-scale-l144) |
| Function | `PackEmissiveRGBM` | 151 | [go](#fn-packemissivergbm-l151) |
| Function | `UnpackLightmapRGBM` | 167 | [go](#fn-unpacklightmaprgbm-l167) |
| Function | `UnpackLightmapDoubleLDR` | 176 | [go](#fn-unpacklightmapdoubleldr-l176) |
| Function | `DecodeLightmap` | 182 | [go](#fn-decodelightmap-l182) |
| Function | `DecodeHDREnvironment` | 194 | [go](#fn-decodehdrenvironment-l194) |
| Macro | `TEXTURE2D_LIGHTMAP_PARAM` | 207 | [go](#mc-texture2d-lightmap-param-l207) |
| Macro | `TEXTURE2D_LIGHTMAP_ARGS` | 208 | [go](#mc-texture2d-lightmap-args-l208) |
| Macro | `SAMPLE_TEXTURE2D_LIGHTMAP` | 209 | [go](#mc-sample-texture2d-lightmap-l209) |
| Macro | `LIGHTMAP_EXTRA_ARGS` | 210 | [go](#mc-lightmap-extra-args-l210) |
| Macro | `LIGHTMAP_EXTRA_ARGS_USE` | 211 | [go](#mc-lightmap-extra-args-use-l211) |
| Macro | `LIGHTMAP_SLICE_ARG_USE` | 212 | [go](#mc-lightmap-slice-arg-use-l212) |
| Macro | `GET_LIGHTMAP_SIZE` | 213 | [go](#mc-get-lightmap-size-l213) |
| Macro | `TEXTURE2D_LIGHTMAP_PARAM` | 218 | [go](#mc-texture2d-lightmap-param-l218) |
| Macro | `TEXTURE2D_LIGHTMAP_ARGS` | 219 | [go](#mc-texture2d-lightmap-args-l219) |
| Macro | `SAMPLE_TEXTURE2D_LIGHTMAP` | 220 | [go](#mc-sample-texture2d-lightmap-l220) |
| Macro | `LIGHTMAP_EXTRA_ARGS` | 221 | [go](#mc-lightmap-extra-args-l221) |
| Macro | `LIGHTMAP_EXTRA_ARGS_USE` | 222 | [go](#mc-lightmap-extra-args-use-l222) |
| Macro | `LIGHTMAP_SLICE_ARG_USE` | 223 | [go](#mc-lightmap-slice-arg-use-l223) |
| Macro | `GET_LIGHTMAP_SIZE` | 224 | [go](#mc-get-lightmap-size-l224) |
| Macro | `TEXTURE2D_LIGHTMAP_PARAM` | 235 | [go](#mc-texture2d-lightmap-param-l235) |
| Macro | `TEXTURE2D_LIGHTMAP_PARAM` | 237 | [go](#mc-texture2d-lightmap-param-l237) |
| Macro | `TEXTURE2D_LIGHTMAP_ARGS` | 240 | [go](#mc-texture2d-lightmap-args-l240) |
| Macro | `SAMPLE_TEXTURE2D_LIGHTMAP` | 241 | [go](#mc-sample-texture2d-lightmap-l241) |
| Function | `SampleLightmapBicubic` | 245 | [go](#fn-samplelightmapbicubic-l245) |
| Function | `SampleSingleLightmap` | 266 | [go](#fn-samplesinglelightmap-l266) |
| Function | `SampleSingleLightmap` | 284 | [go](#fn-samplesinglelightmap-l284) |
| Function | `SampleDirectionalLightmap` | 289 | [go](#fn-sampledirectionallightmap-l289) |
| Function | `SampleDirectionalLightmap` | 318 | [go](#fn-sampledirectionallightmap-l318) |
| Function | `SampleDirectionalLightmap` | 326 | [go](#fn-sampledirectionallightmap-l326) |
| Function | `SampleDirectionalLightmap` | 338 | [go](#fn-sampledirectionallightmap-l338) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/EntityLighting.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/EntityLighting.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-entity-lighting-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-common-hlsl-l8"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l9"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-sphericalharmonics-hlsl-l10"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-filtering-hlsl-l11"></a>
<a id="mc-lightmap-rgbm-max-gamma-l13"></a>
<a id="mc-lightmap-rgbm-max-linear-l14"></a>
<a id="mc-lightmap-hdr-multiplier-l18"></a>
<a id="mc-lightmap-hdr-exponent-l19"></a>
<a id="mc-lightmap-hdr-multiplier-l21"></a>
<a id="mc-lightmap-hdr-exponent-l22"></a>
<a id="mc-lightmap-hdr-multiplier-l26"></a>
<a id="mc-lightmap-hdr-multiplier-l28"></a>
<a id="mc-lightmap-hdr-exponent-l30"></a>
<a id="mc-lightmap-hdr-multiplier-l32"></a>
<a id="mc-lightmap-hdr-exponent-l33"></a>
<a id="fn-sampleprobevolumesh4-l42"></a>
<a id="fn-sampleprobevolumesh4-l66"></a>
<a id="fn-sampleprobevolumesh9-l82"></a>
<a id="fn-sampleprobevolumesh9-l111"></a>
<a id="fn-sampleprobeocclusion-l123"></a>
<a id="mc-emissive-rgbm-scale-l144"></a>
<a id="fn-packemissivergbm-l151"></a>
<a id="fn-unpacklightmaprgbm-l167"></a>
<a id="fn-unpacklightmapdoubleldr-l176"></a>
<a id="fn-decodelightmap-l182"></a>
<a id="fn-decodehdrenvironment-l194"></a>
<a id="mc-texture2d-lightmap-param-l207"></a>
<a id="mc-texture2d-lightmap-args-l208"></a>
<a id="mc-sample-texture2d-lightmap-l209"></a>
<a id="mc-lightmap-extra-args-l210"></a>
<a id="mc-lightmap-extra-args-use-l211"></a>
<a id="mc-lightmap-slice-arg-use-l212"></a>
<a id="mc-get-lightmap-size-l213"></a>
<a id="mc-texture2d-lightmap-param-l218"></a>
<a id="mc-texture2d-lightmap-args-l219"></a>
<a id="mc-sample-texture2d-lightmap-l220"></a>
<a id="mc-lightmap-extra-args-l221"></a>
<a id="mc-lightmap-extra-args-use-l222"></a>
<a id="mc-lightmap-slice-arg-use-l223"></a>
<a id="mc-get-lightmap-size-l224"></a>
<a id="mc-texture2d-lightmap-param-l235"></a>
<a id="mc-texture2d-lightmap-param-l237"></a>
<a id="mc-texture2d-lightmap-args-l240"></a>
<a id="mc-sample-texture2d-lightmap-l241"></a>
<a id="fn-samplelightmapbicubic-l245"></a>
<a id="fn-samplesinglelightmap-l266"></a>
<a id="fn-samplesinglelightmap-l284"></a>
<a id="fn-sampledirectionallightmap-l289"></a>
<a id="fn-sampledirectionallightmap-l318"></a>
<a id="fn-sampledirectionallightmap-l326"></a>
<a id="fn-sampledirectionallightmap-l338"></a>
</div>
