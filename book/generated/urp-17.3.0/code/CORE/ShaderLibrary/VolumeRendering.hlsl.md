---
title: "Shader Viewer - <CORE>/ShaderLibrary/VolumeRendering.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/VolumeRendering.hlsl`

- 생성일: 2026-02-21
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 457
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
| Macro | `UNITY_VOLUME_RENDERING_INCLUDED` | 2 | [go](#mc-unity-volume-rendering-included-l2) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/CommonLighting.hlsl` | 4 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-commonlighting-hlsl-l4) |
| Function | `TransmittanceFromOpticalDepth` | 12 | [go](#fn-transmittancefromopticaldepth-l12) |
| Function | `TransmittanceFromOpticalDepth` | 17 | [go](#fn-transmittancefromopticaldepth-l17) |
| Function | `OpacityFromOpticalDepth` | 22 | [go](#fn-opacityfromopticaldepth-l22) |
| Function | `OpacityFromOpticalDepth` | 27 | [go](#fn-opacityfromopticaldepth-l27) |
| Function | `OpticalDepthFromOpacity` | 32 | [go](#fn-opticaldepthfromopacity-l32) |
| Function | `OpticalDepthFromOpacity` | 37 | [go](#fn-opticaldepthfromopacity-l37) |
| Function | `LinearizeRGBA` | 51 | [go](#fn-linearizergba-l51) |
| Function | `LinearizeRGBD` | 64 | [go](#fn-linearizergbd-l64) |
| Function | `DelinearizeRGBA` | 77 | [go](#fn-delinearizergba-l77) |
| Function | `DelinearizeRGBD` | 90 | [go](#fn-delinearizergbd-l90) |
| Function | `OpticalDepthHomogeneousMedium` | 105 | [go](#fn-opticaldepthhomogeneousmedium-l105) |
| Function | `TransmittanceHomogeneousMedium` | 110 | [go](#fn-transmittancehomogeneousmedium-l110) |
| Function | `TransmittanceIntegralHomogeneousMedium` | 116 | [go](#fn-transmittanceintegralhomogeneousmedium-l116) |
| Function | `ComputeHeightFogMultiplier` | 128 | [go](#fn-computeheightfogmultiplier-l128) |
| Function | `OpticalDepthHeightFog` | 137 | [go](#fn-opticaldepthheightfog-l137) |
| Function | `OpticalDepthHeightFog` | 162 | [go](#fn-opticaldepthheightfog-l162) |
| Function | `TransmittanceHeightFog` | 180 | [go](#fn-transmittanceheightfog-l180) |
| Function | `TransmittanceHeightFog` | 188 | [go](#fn-transmittanceheightfog-l188) |
| Function | `IsotropicPhaseFunction` | 200 | [go](#fn-isotropicphasefunction-l200) |
| Function | `RayleighPhaseFunction` | 205 | [go](#fn-rayleighphasefunction-l205) |
| Function | `HenyeyGreensteinPhasePartConstant` | 211 | [go](#fn-henyeygreensteinphasepartconstant-l211) |
| Function | `HenyeyGreensteinPhasePartVarying` | 218 | [go](#fn-henyeygreensteinphasepartvarying-l218) |
| Function | `HenyeyGreensteinPhaseFunction` | 227 | [go](#fn-henyeygreensteinphasefunction-l227) |
| Function | `SampleHenyeyGreenstein` | 234 | [go](#fn-samplehenyeygreenstein-l234) |
| Function | `CornetteShanksPhasePartConstant` | 271 | [go](#fn-cornetteshanksphasepartconstant-l271) |
| Function | `CornetteShanksPhasePartSymmetrical` | 279 | [go](#fn-cornetteshanksphasepartsymmetrical-l279) |
| Function | `CornetteShanksPhasePartAsymmetrical` | 285 | [go](#fn-cornetteshanksphasepartasymmetrical-l285) |
| Function | `CornetteShanksPhasePartVarying` | 293 | [go](#fn-cornetteshanksphasepartvarying-l293) |
| Function | `CornetteShanksPhaseFunction` | 301 | [go](#fn-cornetteshanksphasefunction-l301) |
| Function | `ImportanceSampleHomogeneousMedium` | 315 | [go](#fn-importancesamplehomogeneousmedium-l315) |
| Function | `ImportanceSampleExponentialMedium` | 333 | [go](#fn-importancesampleexponentialmedium-l333) |
| Function | `ImportanceSamplePunctualLight` | 350 | [go](#fn-importancesamplepunctuallight-l350) |
| Function | `ImportanceSampleRayleighPhase` | 399 | [go](#fn-importancesamplerayleighphase-l399) |
| Function | `TransmittanceColorAtDistanceToAbsorption` | 415 | [go](#fn-transmittancecoloratdistancetoabsorption-l415) |
| Function | `ApplyExponentialFadeFactor` | 420 | [go](#fn-applyexponentialfadefactor-l420) |
| Function | `ComputeVolumeFadeFactor` | 432 | [go](#fn-computevolumefadefactor-l432) |
| Function | `ExtinctionFromMeanFreePath` | 450 | [go](#fn-extinctionfrommeanfreepath-l450) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/VolumeRendering.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/VolumeRendering.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-volume-rendering-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-commonlighting-hlsl-l4"></a>
<a id="fn-transmittancefromopticaldepth-l12"></a>
<a id="fn-transmittancefromopticaldepth-l17"></a>
<a id="fn-opacityfromopticaldepth-l22"></a>
<a id="fn-opacityfromopticaldepth-l27"></a>
<a id="fn-opticaldepthfromopacity-l32"></a>
<a id="fn-opticaldepthfromopacity-l37"></a>
<a id="fn-linearizergba-l51"></a>
<a id="fn-linearizergbd-l64"></a>
<a id="fn-delinearizergba-l77"></a>
<a id="fn-delinearizergbd-l90"></a>
<a id="fn-opticaldepthhomogeneousmedium-l105"></a>
<a id="fn-transmittancehomogeneousmedium-l110"></a>
<a id="fn-transmittanceintegralhomogeneousmedium-l116"></a>
<a id="fn-computeheightfogmultiplier-l128"></a>
<a id="fn-opticaldepthheightfog-l137"></a>
<a id="fn-opticaldepthheightfog-l162"></a>
<a id="fn-transmittanceheightfog-l180"></a>
<a id="fn-transmittanceheightfog-l188"></a>
<a id="fn-isotropicphasefunction-l200"></a>
<a id="fn-rayleighphasefunction-l205"></a>
<a id="fn-henyeygreensteinphasepartconstant-l211"></a>
<a id="fn-henyeygreensteinphasepartvarying-l218"></a>
<a id="fn-henyeygreensteinphasefunction-l227"></a>
<a id="fn-samplehenyeygreenstein-l234"></a>
<a id="fn-cornetteshanksphasepartconstant-l271"></a>
<a id="fn-cornetteshanksphasepartsymmetrical-l279"></a>
<a id="fn-cornetteshanksphasepartasymmetrical-l285"></a>
<a id="fn-cornetteshanksphasepartvarying-l293"></a>
<a id="fn-cornetteshanksphasefunction-l301"></a>
<a id="fn-importancesamplehomogeneousmedium-l315"></a>
<a id="fn-importancesampleexponentialmedium-l333"></a>
<a id="fn-importancesamplepunctuallight-l350"></a>
<a id="fn-importancesamplerayleighphase-l399"></a>
<a id="fn-transmittancecoloratdistancetoabsorption-l415"></a>
<a id="fn-applyexponentialfadefactor-l420"></a>
<a id="fn-computevolumefadefactor-l432"></a>
<a id="fn-extinctionfrommeanfreepath-l450"></a>
</div>
