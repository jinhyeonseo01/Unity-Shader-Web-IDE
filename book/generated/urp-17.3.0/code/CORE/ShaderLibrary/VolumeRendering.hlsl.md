---
title: "(Generated Code) <CORE>/ShaderLibrary/VolumeRendering.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/VolumeRendering.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 456
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_VOLUME_RENDERING_INCLUDED` | 2 | [go](#mc-unity-volume-rendering-included-l2) |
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

## Definitions

<a id="mc-unity-volume-rendering-included-l2"></a>
### Macro: `UNITY_VOLUME_RENDERING_INCLUDED`

- line: 2
- snippet: `#define UNITY_VOLUME_RENDERING_INCLUDED`

<a id="fn-transmittancefromopticaldepth-l12"></a>
### Function: `TransmittanceFromOpticalDepth`

- line: 12
- snippet: `float TransmittanceFromOpticalDepth(float opticalDepth)`

<a id="fn-transmittancefromopticaldepth-l17"></a>
### Function: `TransmittanceFromOpticalDepth`

- line: 17
- snippet: `float3 TransmittanceFromOpticalDepth(float3 opticalDepth)`

<a id="fn-opacityfromopticaldepth-l22"></a>
### Function: `OpacityFromOpticalDepth`

- line: 22
- snippet: `float OpacityFromOpticalDepth(float opticalDepth)`

<a id="fn-opacityfromopticaldepth-l27"></a>
### Function: `OpacityFromOpticalDepth`

- line: 27
- snippet: `float3 OpacityFromOpticalDepth(float3 opticalDepth)`

<a id="fn-opticaldepthfromopacity-l32"></a>
### Function: `OpticalDepthFromOpacity`

- line: 32
- snippet: `float OpticalDepthFromOpacity(float opacity)`

<a id="fn-opticaldepthfromopacity-l37"></a>
### Function: `OpticalDepthFromOpacity`

- line: 37
- snippet: `float3 OpticalDepthFromOpacity(float3 opacity)`

<a id="fn-linearizergba-l51"></a>
### Function: `LinearizeRGBA`

- line: 51
- snippet: `real4 LinearizeRGBA(real4 value)`

<a id="fn-linearizergbd-l64"></a>
### Function: `LinearizeRGBD`

- line: 64
- snippet: `real4 LinearizeRGBD(real4 value)`

<a id="fn-delinearizergba-l77"></a>
### Function: `DelinearizeRGBA`

- line: 77
- snippet: `real4 DelinearizeRGBA(real4 value)`

<a id="fn-delinearizergbd-l90"></a>
### Function: `DelinearizeRGBD`

- line: 90
- snippet: `real4 DelinearizeRGBD(real4 value)`

<a id="fn-opticaldepthhomogeneousmedium-l105"></a>
### Function: `OpticalDepthHomogeneousMedium`

- line: 105
- snippet: `real OpticalDepthHomogeneousMedium(real extinction, real intervalLength)`

<a id="fn-transmittancehomogeneousmedium-l110"></a>
### Function: `TransmittanceHomogeneousMedium`

- line: 110
- snippet: `real TransmittanceHomogeneousMedium(real extinction, real intervalLength)`

<a id="fn-transmittanceintegralhomogeneousmedium-l116"></a>
### Function: `TransmittanceIntegralHomogeneousMedium`

- line: 116
- snippet: `real TransmittanceIntegralHomogeneousMedium(real extinction, real intervalLength)`

<a id="fn-computeheightfogmultiplier-l128"></a>
### Function: `ComputeHeightFogMultiplier`

- line: 128
- snippet: `float ComputeHeightFogMultiplier(real height, real baseHeight, real2 heightExponents)`

<a id="fn-opticaldepthheightfog-l137"></a>
### Function: `OpticalDepthHeightFog`

- line: 137
- snippet: `float OpticalDepthHeightFog(real baseExtinction, real baseHeight, real2 heightExponents, real cosZenith, real startHeight, real intervalLength)`

<a id="fn-opticaldepthheightfog-l162"></a>
### Function: `OpticalDepthHeightFog`

- line: 162
- snippet: `float OpticalDepthHeightFog(real baseExtinction, real baseHeight, real2 heightExponents, real cosZenith, real startHeight)`

<a id="fn-transmittanceheightfog-l180"></a>
### Function: `TransmittanceHeightFog`

- line: 180
- snippet: `float TransmittanceHeightFog(real baseExtinction, real baseHeight, real2 heightExponents, real cosZenith, real startHeight, real intervalLength)`

<a id="fn-transmittanceheightfog-l188"></a>
### Function: `TransmittanceHeightFog`

- line: 188
- snippet: `float TransmittanceHeightFog(real baseExtinction, real baseHeight, real2 heightExponents, real cosZenith, real startHeight)`

<a id="fn-isotropicphasefunction-l200"></a>
### Function: `IsotropicPhaseFunction`

- line: 200
- snippet: `real IsotropicPhaseFunction()`

<a id="fn-rayleighphasefunction-l205"></a>
### Function: `RayleighPhaseFunction`

- line: 205
- snippet: `real RayleighPhaseFunction(real cosTheta)`

<a id="fn-henyeygreensteinphasepartconstant-l211"></a>
### Function: `HenyeyGreensteinPhasePartConstant`

- line: 211
- snippet: `real HenyeyGreensteinPhasePartConstant(real anisotropy)`

<a id="fn-henyeygreensteinphasepartvarying-l218"></a>
### Function: `HenyeyGreensteinPhasePartVarying`

- line: 218
- snippet: `real HenyeyGreensteinPhasePartVarying(real anisotropy, real cosTheta)`

<a id="fn-henyeygreensteinphasefunction-l227"></a>
### Function: `HenyeyGreensteinPhaseFunction`

- line: 227
- snippet: `real HenyeyGreensteinPhaseFunction(real anisotropy, real cosTheta)`

<a id="fn-samplehenyeygreenstein-l234"></a>
### Function: `SampleHenyeyGreenstein`

- line: 234
- snippet: `bool SampleHenyeyGreenstein(real3 incomingDir, real anisotropy, real3 inputSample, out real3 outgoingDir, out real pdf)`

<a id="fn-cornetteshanksphasepartconstant-l271"></a>
### Function: `CornetteShanksPhasePartConstant`

- line: 271
- snippet: `real CornetteShanksPhasePartConstant(real anisotropy)`

<a id="fn-cornetteshanksphasepartsymmetrical-l279"></a>
### Function: `CornetteShanksPhasePartSymmetrical`

- line: 279
- snippet: `real CornetteShanksPhasePartSymmetrical(real cosTheta)`

<a id="fn-cornetteshanksphasepartasymmetrical-l285"></a>
### Function: `CornetteShanksPhasePartAsymmetrical`

- line: 285
- snippet: `real CornetteShanksPhasePartAsymmetrical(real anisotropy, real cosTheta)`

<a id="fn-cornetteshanksphasepartvarying-l293"></a>
### Function: `CornetteShanksPhasePartVarying`

- line: 293
- snippet: `real CornetteShanksPhasePartVarying(real anisotropy, real cosTheta)`

<a id="fn-cornetteshanksphasefunction-l301"></a>
### Function: `CornetteShanksPhaseFunction`

- line: 301
- snippet: `real CornetteShanksPhaseFunction(real anisotropy, real cosTheta)`

<a id="fn-importancesamplehomogeneousmedium-l315"></a>
### Function: `ImportanceSampleHomogeneousMedium`

- line: 315
- snippet: `void ImportanceSampleHomogeneousMedium(real rndVal, real extinction, real intervalLength, out real offset, out real weight)`

<a id="fn-importancesampleexponentialmedium-l333"></a>
### Function: `ImportanceSampleExponentialMedium`

- line: 333
- snippet: `void ImportanceSampleExponentialMedium(real rndVal, real extinction, real falloff, out real offset, out real rcpPdf)`

<a id="fn-importancesamplepunctuallight-l350"></a>
### Function: `ImportanceSamplePunctualLight`

- line: 350
- snippet: `void ImportanceSamplePunctualLight(real rndVal, real3 lightPosition, real lightSqRadius, real3 rayOrigin, real3 rayDirection, real tMin, real tMax, out real t, out real sqDist, out real rcpPdf)`

<a id="fn-importancesamplerayleighphase-l399"></a>
### Function: `ImportanceSampleRayleighPhase`

- line: 399
- snippet: `real ImportanceSampleRayleighPhase(real rndVal)`

<a id="fn-transmittancecoloratdistancetoabsorption-l415"></a>
### Function: `TransmittanceColorAtDistanceToAbsorption`

- line: 415
- snippet: `real3 TransmittanceColorAtDistanceToAbsorption(real3 transmittanceColor, real atDistance)`

<a id="fn-applyexponentialfadefactor-l420"></a>
### Function: `ApplyExponentialFadeFactor`

- line: 420
- snippet: `float ApplyExponentialFadeFactor(float fade, bool exponential, bool multiplyBlendMode)`

<a id="fn-computevolumefadefactor-l432"></a>
### Function: `ComputeVolumeFadeFactor`

- line: 432
- snippet: `float ComputeVolumeFadeFactor(float3 coordNDC, float dist, float3 rcpPosFaceFade, float3 rcpNegFaceFade, bool invertFade, float rcpDistFadeLen, float endTimesRcpDistFadeLen, bool exponentialFalloff, bool multiplyBlendMode)`

<a id="fn-extinctionfrommeanfreepath-l450"></a>
### Function: `ExtinctionFromMeanFreePath`

- line: 450
- snippet: `float ExtinctionFromMeanFreePath(float meanFreePath)`

## Code

```hlsl
#ifndef UNITY_VOLUME_RENDERING_INCLUDED
#define UNITY_VOLUME_RENDERING_INCLUDED

#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/CommonLighting.hlsl"

// Reminder:
// OpticalDepth(x, y) = Integral{x, y}{Extinction(t) dt}
// Transmittance(x, y) = Exp(-OpticalDepth(x, y))
// Transmittance(x, z) = Transmittance(x, y) * Transmittance(y, z)
// Integral{a, b}{Transmittance(0, t) dt} = Transmittance(0, a) * Integral{a, b}{Transmittance(0, t - a) dt}

float TransmittanceFromOpticalDepth(float opticalDepth)
{
    return exp(-opticalDepth);
}

float3 TransmittanceFromOpticalDepth(float3 opticalDepth)
{
    return exp(-opticalDepth);
}

float OpacityFromOpticalDepth(float opticalDepth)
{
    return 1 - TransmittanceFromOpticalDepth(opticalDepth);
}

float3 OpacityFromOpticalDepth(float3 opticalDepth)
{
    return 1 - TransmittanceFromOpticalDepth(opticalDepth);
}

float OpticalDepthFromOpacity(float opacity)
{
    return -log(1 - opacity);
}

float3 OpticalDepthFromOpacity(float3 opacity)
{
    return -log(1 - opacity);
}

//
// ---------------------------------- Deep Pixel Compositing ---------------------------------------
//

// TODO: it would be good to improve the perf and numerical stability
// of approximations below by finding a polynomial approximation.

// input = {radiance, opacity}
// Note that opacity must be less than 1 (not fully opaque).
real4 LinearizeRGBA(real4 value)
{
    // See "Deep Compositing Using Lie Algebras".
    // log(A) = {OpticalDepthFromOpacity(A.a) / A.a * A.rgb, -OpticalDepthFromOpacity(A.a)}.
    // We drop redundant negations.
    real a = value.a;
    real d = -log(1 - a);
    real r = (a >= REAL_EPS) ? (d * rcp(a)) : 1; // Prevent numerical explosion
    return real4(r * value.rgb, d);
}

// input = {radiance, optical_depth}
// Note that opacity must be less than 1 (not fully opaque).
real4 LinearizeRGBD(real4 value)
{
    // See "Deep Compositing Using Lie Algebras".
    // log(A) = {A.a / OpacityFromOpticalDepth(A.a) * A.rgb, -A.a}.
    // We drop redundant negations.
    real d = value.a;
    real a = 1 - exp(-d);
    real r = (a >= REAL_EPS) ? (d * rcp(a)) : 1; // Prevent numerical explosion
    return real4(r * value.rgb, d);
}

// output = {radiance, opacity}
// Note that opacity must be less than 1 (not fully opaque).
real4 DelinearizeRGBA(real4 value)
{
    // See "Deep Compositing Using Lie Algebras".
    // exp(B) = {OpacityFromOpticalDepth(-B.a) / -B.a * B.rgb, OpacityFromOpticalDepth(-B.a)}.
    // We drop redundant negations.
    real d = value.a;
    real a = 1 - exp(-d);
    real i = (a >= REAL_EPS) ? (a * rcp(d)) : 1; // Prevent numerical explosion
    return real4(i * value.rgb, a);
}

// input = {radiance, optical_depth}
// Note that opacity must be less than 1 (not fully opaque).
real4 DelinearizeRGBD(real4 value)
{
    // See "Deep Compositing Using Lie Algebras".
    // exp(B) = {OpacityFromOpticalDepth(-B.a) / -B.a * B.rgb, -B.a}.
    // We drop redundant negations.
    real d = value.a;
    real a = 1 - exp(-d);
    real i = (a >= REAL_EPS) ? (a * rcp(d)) : 1; // Prevent numerical explosion
    return real4(i * value.rgb, d);
}

//
// ----------------------------- Homogeneous Participating Media -----------------------------------
//

real OpticalDepthHomogeneousMedium(real extinction, real intervalLength)
{
    return extinction * intervalLength;
}

real TransmittanceHomogeneousMedium(real extinction, real intervalLength)
{
    return TransmittanceFromOpticalDepth(OpticalDepthHomogeneousMedium(extinction, intervalLength));
}

// Integral{a, b}{TransmittanceHomogeneousMedium(k, t - a) dt}.
real TransmittanceIntegralHomogeneousMedium(real extinction, real intervalLength)
{
    // Note: when multiplied by the extinction coefficient, it becomes
    // Albedo * (1 - TransmittanceFromOpticalDepth(d)) = Albedo * Opacity(d).
    return rcp(extinction) - rcp(extinction) * exp(-extinction * intervalLength);
}

//
// ----------------------------------- Height Fog --------------------------------------------------
//

// Can be used to scale base extinction and scattering coefficients.
float ComputeHeightFogMultiplier(real height, real baseHeight, real2 heightExponents)
{
    real h    = max(height - baseHeight, 0);
    float rcpH = heightExponents.x;

    return exp(-h * rcpH);
}

// Optical depth between two endpoints.
float OpticalDepthHeightFog(real baseExtinction, real baseHeight, real2 heightExponents,
                           real cosZenith, real startHeight, real intervalLength)
{
    // Height fog is composed of two slices of optical depth:
    // - homogeneous fog below 'baseHeight': d = k * t
    // - exponential fog above 'baseHeight': d = Integrate[k * e^(-(h + z * x) / H) dx, {x, 0, t}]

    float H          = heightExponents.y;
    float rcpH       = heightExponents.x;
    real Z          = cosZenith;
    real absZ       = max(abs(cosZenith), 0.001f);
    real rcpAbsZ    = rcp(absZ);

    real endHeight  = startHeight + intervalLength * Z;
    real minHeight  = min(startHeight, endHeight);
    real h          = max(minHeight - baseHeight, 0);

    real homFogDist = clamp((baseHeight - minHeight) * rcpAbsZ, 0, intervalLength);
    real expFogDist = intervalLength - homFogDist;
    float expFogMult = exp(-h * rcpH) * (1 - exp(-expFogDist * absZ * rcpH)) * (rcpAbsZ * H);

    return baseExtinction * (homFogDist + expFogMult);
}

// This version of the function assumes the interval of infinite length.
float OpticalDepthHeightFog(real baseExtinction, real baseHeight, real2 heightExponents,
                           real cosZenith, real startHeight)
{
    float H          = heightExponents.y;
    float rcpH       = heightExponents.x;
    real Z          = cosZenith;
    real absZ       = max(abs(cosZenith), REAL_EPS);
    real rcpAbsZ    = rcp(absZ);

    real minHeight  = (Z >= 0) ? startHeight : -rcp(REAL_EPS);
    real h          = max(minHeight - baseHeight, 0);

    real homFogDist = max((baseHeight - minHeight) * rcpAbsZ, 0);
    float expFogMult = exp(-h * rcpH) * (rcpAbsZ * H);

    return baseExtinction * (homFogDist + expFogMult);
}

float TransmittanceHeightFog(real baseExtinction, real baseHeight, real2 heightExponents,
                            real cosZenith, real startHeight, real intervalLength)
{
    float od = OpticalDepthHeightFog(baseExtinction, baseHeight, heightExponents,
                                    cosZenith, startHeight, intervalLength);
    return TransmittanceFromOpticalDepth(od);
}

float TransmittanceHeightFog(real baseExtinction, real baseHeight, real2 heightExponents,
                            real cosZenith, real startHeight)
{
    float od = OpticalDepthHeightFog(baseExtinction, baseHeight, heightExponents,
                                    cosZenith, startHeight);
    return TransmittanceFromOpticalDepth(od);
}

//
// ----------------------------------- Phase Functions ---------------------------------------------
//

real IsotropicPhaseFunction()
{
    return INV_FOUR_PI;
}

real RayleighPhaseFunction(real cosTheta)
{
    real k = 3 / (16 * PI);
    return k * (1 + cosTheta * cosTheta);
}

real HenyeyGreensteinPhasePartConstant(real anisotropy)
{
    real g = anisotropy;

    return INV_FOUR_PI * (1 - g * g);
}

real HenyeyGreensteinPhasePartVarying(real anisotropy, real cosTheta)
{
    real g = anisotropy;
    real x = 1 + g * g - 2 * g * cosTheta;
    real f = rsqrt(max(x, REAL_EPS)); // x^(-1/2)

    return f * f * f; // x^(-3/2)
}

real HenyeyGreensteinPhaseFunction(real anisotropy, real cosTheta)
{
    return HenyeyGreensteinPhasePartConstant(anisotropy) *
           HenyeyGreensteinPhasePartVarying(anisotropy, cosTheta);
}

// "Physically Based Rendering, 15.2.3 Sampling Phase Functions"
bool SampleHenyeyGreenstein(real3 incomingDir,
                            real anisotropy,
                            real3 inputSample,
                            out real3 outgoingDir,
                            out real pdf)
{
    real g = anisotropy;

    // Compute costheta
    real cosTheta;
    if (abs(g) < 0.001)
    {
        cosTheta = 1.0 - 2.0 * inputSample.x;
    }
    else
    {
        real sqrTerm = (1.0 - g * g) / (1.0 - g + 2.0 * g * inputSample.x);
        cosTheta = (1.0 + g * g - sqrTerm * sqrTerm) / (2 * g);
    }

    // Compute direction
    real sinTheta = sqrt(max(0.0, 1.0 - cosTheta * cosTheta));
    real phi = 2.0 * PI * inputSample.y;

    real3 wc = normalize(incomingDir);
    real3x3 coordsys = GetLocalFrame(wc);

    real sinPhi, cosPhi;
    sincos(phi, sinPhi, cosPhi);
    outgoingDir = sinTheta * cosPhi * coordsys[0] +
                  sinTheta * sinPhi * coordsys[1] +
                  cosTheta *  coordsys[2];
    pdf = HenyeyGreensteinPhaseFunction(g, cosTheta);

    return any(pdf);
}

real CornetteShanksPhasePartConstant(real anisotropy)
{
    real g = anisotropy;

    return (3 / (8 * PI)) * (1 - g * g) / (2 + g * g);
}

// Similar to the RayleighPhaseFunction.
real CornetteShanksPhasePartSymmetrical(real cosTheta)
{
    real h = 1 + cosTheta * cosTheta;
    return h;
}

real CornetteShanksPhasePartAsymmetrical(real anisotropy, real cosTheta)
{
    real g = anisotropy;
    real x = 1 + g * g - 2 * g * cosTheta;
    real f = rsqrt(max(x, REAL_EPS)); // x^(-1/2)
    return f * f * f;                 // x^(-3/2)
}

real CornetteShanksPhasePartVarying(real anisotropy, real cosTheta)
{
    return CornetteShanksPhasePartSymmetrical(cosTheta) *
           CornetteShanksPhasePartAsymmetrical(anisotropy, cosTheta); // h * x^(-3/2)
}

// A better approximation of the Mie phase function.
// Ref: Henyey-Greenstein and Mie phase functions in Monte Carlo radiative transfer computations
real CornetteShanksPhaseFunction(real anisotropy, real cosTheta)
{
    return CornetteShanksPhasePartConstant(anisotropy) *
           CornetteShanksPhasePartVarying(anisotropy, cosTheta);
}

//
// --------------------------------- Importance Sampling -------------------------------------------
//

// Samples the interval of homogeneous participating medium using the closed-form tracking approach
// (proportionally to the transmittance).
// Returns the offset from the start of the interval and the weight = (transmittance / pdf).
// Ref: Monte Carlo Methods for Volumetric Light Transport Simulation, p. 5.
void ImportanceSampleHomogeneousMedium(real rndVal, real extinction, real intervalLength,
                                       out real offset, out real weight)
{
    // pdf    = extinction * exp(extinction * (intervalLength - t)) / (exp(intervalLength * extinction) - 1)
    // pdf    = extinction * exp(-extinction * t) / (1 - exp(-extinction * intervalLength))
    // weight = TransmittanceFromOpticalDepth(t) / pdf
    // weight = exp(-extinction * t) / pdf
    // weight = (1 - exp(-extinction * intervalLength)) / extinction
    // weight = OpacityFromOpticalDepth(extinction * intervalLength) / extinction

    real x = 1 - exp(-extinction * intervalLength);
    real c = rcp(extinction);

    // TODO: return 'rcpPdf' to support imperfect importance sampling...
    weight = x * c;
    offset = -log(1 - rndVal * x) * c;
}

void ImportanceSampleExponentialMedium(real rndVal, real extinction, real falloff,
                                       out real offset, out real rcpPdf)
{

    // Extinction[t] = Extinction[0] * exp(-falloff * t).
    real c = extinction;
    real a = falloff;

    // TODO: optimize...
    offset = -log(1 - a / c * log(rndVal)) / a;
    rcpPdf = rcp(c * exp(-a * offset) * exp(-c / a * (1 - exp(-a * offset))));
}

// Implements equiangular light sampling.
// Returns the distance from the origin of the ray, the squared distance from the light,
// and the reciprocal of the PDF.
// Ref: Importance Sampling of Area Lights in Participating Medium.
void ImportanceSamplePunctualLight(real rndVal, real3 lightPosition, real lightSqRadius,
                                   real3 rayOrigin, real3 rayDirection,
                                   real tMin, real tMax,
                                   out real t, out real sqDist, out real rcpPdf)
{
    real3 originToLight         = lightPosition - rayOrigin;
    real  originToLightProjDist = dot(originToLight, rayDirection);
    real  originToLightSqDist   = dot(originToLight, originToLight);
    real  rayToLightSqDist      = originToLightSqDist - originToLightProjDist * originToLightProjDist;

    // Virtually offset the light to modify the PDF distribution.
    real sqD  = max(rayToLightSqDist + lightSqRadius, REAL_EPS);
    real rcpD = rsqrt(sqD);
    real d    = sqD * rcpD;
    real a    = tMin - originToLightProjDist;
    real b    = tMax - originToLightProjDist;
    real x    = a * rcpD;
    real y    = b * rcpD;

#if 0
    real theta0   = FastATan(x);
    real theta1   = FastATan(y);
    real gamma    = theta1 - theta0;
    real tanTheta = tan(theta0 + rndVal * gamma);
#else
    // Same but faster:
    // atan(y) - atan(x) = atan((y - x) / (1 + x * y))
    // tan(atan(x) + z)  = (x * cos(z) + sin(z)) / (cos(z) - x * sin(z))
    // Both the tangent and the angle  cannot be negative.
    real tanGamma = abs((y - x) * rcp(max(0, 1 + x * y)));
    real gamma    = FastATanPos(tanGamma);
    real z        = rndVal * gamma;
    real numer    = x * cos(z) + sin(z);
    real denom    = cos(z) - x * sin(z);
    real tanTheta = numer * rcp(denom);
#endif

    real tRelative = d * tanTheta;

    sqDist = sqD + tRelative * tRelative;
    rcpPdf = gamma * rcpD * sqDist;
    t      = originToLightProjDist + tRelative;

    // Remove the virtual light offset to obtain the real geometric distance.
    sqDist = max(sqDist - lightSqRadius, REAL_EPS);
}

// Returns the cosine.
// Weight = Phase / Pdf = 1.
real ImportanceSampleRayleighPhase(real rndVal)
{
    // real a = sqrt(16 * (rndVal - 1) * rndVal + 5);
    // real b = -4 * rndVal + a + 2;
    // real c = PositivePow(b, 0.33333333);
    // return rcp(c) - c;

    // Approximate...
    return lerp(cos(PI * rndVal + PI), 2 * rndVal - 1, 0.5);
}

//
// ------------------------------------ Miscellaneous ----------------------------------------------
//

// Absorption coefficient from Disney: http://blog.selfshadow.com/publications/s2015-shading-course/burley/s2015_pbs_disney_bsdf_notes.pdf
real3 TransmittanceColorAtDistanceToAbsorption(real3 transmittanceColor, real atDistance)
{
    return -log(transmittanceColor + REAL_EPS) / max(atDistance, REAL_EPS);
}

float ApplyExponentialFadeFactor(float fade, bool exponential, bool multiplyBlendMode)
{
    if (exponential)
    {
        if (multiplyBlendMode)
            fade = 1 - PositivePow(abs(fade - 1), 2.2);
        else
            fade = PositivePow(fade, 2.2);
    }
    return fade;
}

float ComputeVolumeFadeFactor(float3 coordNDC, float dist,
                        float3 rcpPosFaceFade, float3 rcpNegFaceFade, bool invertFade,
                        float rcpDistFadeLen, float endTimesRcpDistFadeLen,
                        bool exponentialFalloff, bool multiplyBlendMode)
{
    float3 posF = Remap10(coordNDC, rcpPosFaceFade, rcpPosFaceFade);
    float3 negF = Remap01(coordNDC, rcpNegFaceFade, 0);
    float  dstF = Remap10(dist, rcpDistFadeLen, endTimesRcpDistFadeLen);
    float  fade = posF.x * posF.y * posF.z * negF.x * negF.y * negF.z;

    // We only apply exponential falloff on the Blend Distance and not Distance Fade
    fade = ApplyExponentialFadeFactor(fade, exponentialFalloff, multiplyBlendMode);

    fade = dstF * (invertFade ? (1 - fade) : fade);

    return fade;
}

float ExtinctionFromMeanFreePath(float meanFreePath)
{
    // Keep in sync with kMinFogDistance
    return rcp(max(0.05, meanFreePath));
}

#endif // UNITY_VOLUME_RENDERING_INCLUDED
```
