---
title: "(Generated Code) <CORE>/ShaderLibrary/CommonMaterial.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/CommonMaterial.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 370
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_COMMON_MATERIAL_INCLUDED` | 2 | [go](#mc-unity-common-material-included-l2) |
| Macro | `DEFAULT_SPECULAR_VALUE` | 12 | [go](#mc-default-specular-value-l12) |
| Macro | `CLEAR_COAT_IOR` | 15 | [go](#mc-clear-coat-ior-l15) |
| Macro | `CLEAR_COAT_IETA` | 16 | [go](#mc-clear-coat-ieta-l16) |
| Macro | `CLEAR_COAT_F0` | 17 | [go](#mc-clear-coat-f0-l17) |
| Macro | `CLEAR_COAT_ROUGHNESS` | 18 | [go](#mc-clear-coat-roughness-l18) |
| Macro | `CLEAR_COAT_PERCEPTUAL_SMOOTHNESS` | 19 | [go](#mc-clear-coat-perceptual-smoothness-l19) |
| Macro | `CLEAR_COAT_PERCEPTUAL_ROUGHNESS` | 20 | [go](#mc-clear-coat-perceptual-roughness-l20) |
| Macro | `CLEAR_COAT_SSR_PERCEPTUAL_ROUGHNESS` | 21 | [go](#mc-clear-coat-ssr-perceptual-roughness-l21) |
| Function | `PerceptualRoughnessToRoughness` | 29 | [go](#fn-perceptualroughnesstoroughness-l29) |
| Function | `RoughnessToPerceptualRoughness` | 34 | [go](#fn-roughnesstoperceptualroughness-l34) |
| Function | `RoughnessToPerceptualSmoothness` | 40 | [go](#fn-roughnesstoperceptualsmoothness-l40) |
| Function | `PerceptualSmoothnessToRoughness` | 45 | [go](#fn-perceptualsmoothnesstoroughness-l45) |
| Function | `PerceptualSmoothnessToPerceptualRoughness` | 50 | [go](#fn-perceptualsmoothnesstoperceptualroughness-l50) |
| Function | `BeckmannRoughnessToGGXRoughness` | 82 | [go](#fn-beckmannroughnesstoggxroughness-l82) |
| Function | `PerceptualRoughnessBeckmannToGGX` | 87 | [go](#fn-perceptualroughnessbeckmanntoggx-l87) |
| Function | `GGXRoughnessToBeckmannRoughness` | 93 | [go](#fn-ggxroughnesstobeckmannroughness-l93) |
| Function | `PerceptualRoughnessToPerceptualSmoothness` | 98 | [go](#fn-perceptualroughnesstoperceptualsmoothness-l98) |
| Function | `ClampRoughnessForAnalyticalLights` | 107 | [go](#fn-clamproughnessforanalyticallights-l107) |
| Function | `ClampRoughnessForRaytracing` | 114 | [go](#fn-clamproughnessforraytracing-l114) |
| Function | `ClampPerceptualRoughnessForRaytracing` | 118 | [go](#fn-clampperceptualroughnessforraytracing-l118) |
| Function | `ConvertValueAnisotropyToValueTB` | 123 | [go](#fn-convertvalueanisotropytovaluetb-l123) |
| Function | `ConvertAnisotropyToRoughness` | 131 | [go](#fn-convertanisotropytoroughness-l131) |
| Function | `ConvertRoughnessTAndAnisotropyToRoughness` | 137 | [go](#fn-convertroughnesstandanisotropytoroughness-l137) |
| Function | `ConvertRoughnessTAndBToRoughness` | 142 | [go](#fn-convertroughnesstandbtoroughness-l142) |
| Function | `ConvertRoughnessToAnisotropy` | 147 | [go](#fn-convertroughnesstoanisotropy-l147) |
| Function | `ConvertAnisotropyToClampRoughness` | 155 | [go](#fn-convertanisotropytoclamproughness-l155) |
| Function | `RoughnessToVariance` | 164 | [go](#fn-roughnesstovariance-l164) |
| Function | `VarianceToRoughness` | 169 | [go](#fn-variancetoroughness-l169) |
| Macro | `NORMALMAP_HIGHEST_VARIANCE` | 175 | [go](#mc-normalmap-highest-variance-l175) |
| Function | `DecodeVariance` | 177 | [go](#fn-decodevariance-l177) |
| Function | `NormalFiltering` | 183 | [go](#fn-normalfiltering-l183) |
| Function | `ProjectedSpaceNormalFiltering` | 192 | [go](#fn-projectedspacenormalfiltering-l192) |
| Function | `GeometricNormalVariance` | 209 | [go](#fn-geometricnormalvariance-l209) |
| Function | `GeometricNormalFiltering` | 218 | [go](#fn-geometricnormalfiltering-l218) |
| Function | `ProjectedSpaceGeometricNormalFiltering` | 224 | [go](#fn-projectedspacegeometricnormalfiltering-l224) |
| Function | `TextureNormalVariance` | 241 | [go](#fn-texturenormalvariance-l241) |
| Function | `TextureNormalFiltering` | 263 | [go](#fn-texturenormalfiltering-l263) |
| Function | `ComputeDiffuseColor` | 273 | [go](#fn-computediffusecolor-l273) |
| Function | `ComputeFresnel0` | 278 | [go](#fn-computefresnel0-l278) |
| Function | `BlendNormalWorldspaceRNM` | 291 | [go](#fn-blendnormalworldspacernm-l291) |
| Function | `BlendNormalRNM` | 305 | [go](#fn-blendnormalrnm-l305) |
| Function | `BlendNormal` | 314 | [go](#fn-blendnormal-l314) |
| Function | `ComputeTriplanarWeights` | 324 | [go](#fn-computetriplanarweights-l324) |
| Function | `GetTriplanarCoordinate` | 339 | [go](#fn-gettriplanarcoordinate-l339) |
| Function | `LerpWhiteTo` | 352 | [go](#fn-lerpwhiteto-l352) |
| Function | `LerpWhiteTo` | 359 | [go](#fn-lerpwhiteto-l359) |

## Definitions

<a id="mc-unity-common-material-included-l2"></a>
### Macro: `UNITY_COMMON_MATERIAL_INCLUDED`

- line: 2
- snippet: `#define UNITY_COMMON_MATERIAL_INCLUDED`

<a id="mc-default-specular-value-l12"></a>
### Macro: `DEFAULT_SPECULAR_VALUE`

- line: 12
- snippet: `#define DEFAULT_SPECULAR_VALUE 0.04`

<a id="mc-clear-coat-ior-l15"></a>
### Macro: `CLEAR_COAT_IOR`

- line: 15
- snippet: `#define CLEAR_COAT_IOR 1.5`

<a id="mc-clear-coat-ieta-l16"></a>
### Macro: `CLEAR_COAT_IETA`

- line: 16
- snippet: `#define CLEAR_COAT_IETA (1.0 / CLEAR_COAT_IOR) // IETA is the inverse eta which is the ratio of IOR of two interface`

<a id="mc-clear-coat-f0-l17"></a>
### Macro: `CLEAR_COAT_F0`

- line: 17
- snippet: `#define CLEAR_COAT_F0 0.04 // IORToFresnel0(CLEAR_COAT_IOR)`

<a id="mc-clear-coat-roughness-l18"></a>
### Macro: `CLEAR_COAT_ROUGHNESS`

- line: 18
- snippet: `#define CLEAR_COAT_ROUGHNESS 0.01`

<a id="mc-clear-coat-perceptual-smoothness-l19"></a>
### Macro: `CLEAR_COAT_PERCEPTUAL_SMOOTHNESS`

- line: 19
- snippet: `#define CLEAR_COAT_PERCEPTUAL_SMOOTHNESS RoughnessToPerceptualSmoothness(CLEAR_COAT_ROUGHNESS)`

<a id="mc-clear-coat-perceptual-roughness-l20"></a>
### Macro: `CLEAR_COAT_PERCEPTUAL_ROUGHNESS`

- line: 20
- snippet: `#define CLEAR_COAT_PERCEPTUAL_ROUGHNESS RoughnessToPerceptualRoughness(CLEAR_COAT_ROUGHNESS)`

<a id="mc-clear-coat-ssr-perceptual-roughness-l21"></a>
### Macro: `CLEAR_COAT_SSR_PERCEPTUAL_ROUGHNESS`

- line: 21
- snippet: `#define CLEAR_COAT_SSR_PERCEPTUAL_ROUGHNESS 0.0 // For screen space reflections and ray traced reflections, we want to have a purely smooth surface to map the envrionement light behavior`

<a id="fn-perceptualroughnesstoroughness-l29"></a>
### Function: `PerceptualRoughnessToRoughness`

- line: 29
- snippet: `real PerceptualRoughnessToRoughness(real perceptualRoughness)`

<a id="fn-roughnesstoperceptualroughness-l34"></a>
### Function: `RoughnessToPerceptualRoughness`

- line: 34
- snippet: `real RoughnessToPerceptualRoughness(real roughness)`

<a id="fn-roughnesstoperceptualsmoothness-l40"></a>
### Function: `RoughnessToPerceptualSmoothness`

- line: 40
- snippet: `real RoughnessToPerceptualSmoothness(real roughness)`

<a id="fn-perceptualsmoothnesstoroughness-l45"></a>
### Function: `PerceptualSmoothnessToRoughness`

- line: 45
- snippet: `real PerceptualSmoothnessToRoughness(real perceptualSmoothness)`

<a id="fn-perceptualsmoothnesstoperceptualroughness-l50"></a>
### Function: `PerceptualSmoothnessToPerceptualRoughness`

- line: 50
- snippet: `real PerceptualSmoothnessToPerceptualRoughness(real perceptualSmoothness)`

<a id="fn-beckmannroughnesstoggxroughness-l82"></a>
### Function: `BeckmannRoughnessToGGXRoughness`

- line: 82
- snippet: `real BeckmannRoughnessToGGXRoughness(real roughnessBeckmann)`

<a id="fn-perceptualroughnessbeckmanntoggx-l87"></a>
### Function: `PerceptualRoughnessBeckmannToGGX`

- line: 87
- snippet: `real PerceptualRoughnessBeckmannToGGX(real perceptualRoughnessBeckmann)`

<a id="fn-ggxroughnesstobeckmannroughness-l93"></a>
### Function: `GGXRoughnessToBeckmannRoughness`

- line: 93
- snippet: `real GGXRoughnessToBeckmannRoughness(real roughnessGGX)`

<a id="fn-perceptualroughnesstoperceptualsmoothness-l98"></a>
### Function: `PerceptualRoughnessToPerceptualSmoothness`

- line: 98
- snippet: `real PerceptualRoughnessToPerceptualSmoothness(real perceptualRoughness)`

<a id="fn-clamproughnessforanalyticallights-l107"></a>
### Function: `ClampRoughnessForAnalyticalLights`

- line: 107
- snippet: `real ClampRoughnessForAnalyticalLights(real roughness)`

<a id="fn-clamproughnessforraytracing-l114"></a>
### Function: `ClampRoughnessForRaytracing`

- line: 114
- snippet: `real ClampRoughnessForRaytracing(real roughness)`

<a id="fn-clampperceptualroughnessforraytracing-l118"></a>
### Function: `ClampPerceptualRoughnessForRaytracing`

- line: 118
- snippet: `real ClampPerceptualRoughnessForRaytracing(real perceptualRoughness)`

<a id="fn-convertvalueanisotropytovaluetb-l123"></a>
### Function: `ConvertValueAnisotropyToValueTB`

- line: 123
- snippet: `void ConvertValueAnisotropyToValueTB(real value, real anisotropy, out real valueT, out real valueB)`

<a id="fn-convertanisotropytoroughness-l131"></a>
### Function: `ConvertAnisotropyToRoughness`

- line: 131
- snippet: `void ConvertAnisotropyToRoughness(real perceptualRoughness, real anisotropy, out real roughnessT, out real roughnessB)`

<a id="fn-convertroughnesstandanisotropytoroughness-l137"></a>
### Function: `ConvertRoughnessTAndAnisotropyToRoughness`

- line: 137
- snippet: `void ConvertRoughnessTAndAnisotropyToRoughness(real roughnessT, real anisotropy, out real roughness)`

<a id="fn-convertroughnesstandbtoroughness-l142"></a>
### Function: `ConvertRoughnessTAndBToRoughness`

- line: 142
- snippet: `real ConvertRoughnessTAndBToRoughness(real roughnessT, real roughnessB)`

<a id="fn-convertroughnesstoanisotropy-l147"></a>
### Function: `ConvertRoughnessToAnisotropy`

- line: 147
- snippet: `void ConvertRoughnessToAnisotropy(real roughnessT, real roughnessB, out real anisotropy)`

<a id="fn-convertanisotropytoclamproughness-l155"></a>
### Function: `ConvertAnisotropyToClampRoughness`

- line: 155
- snippet: `void ConvertAnisotropyToClampRoughness(real perceptualRoughness, real anisotropy, out real roughnessT, out real roughnessB)`

<a id="fn-roughnesstovariance-l164"></a>
### Function: `RoughnessToVariance`

- line: 164
- snippet: `real RoughnessToVariance(real roughness)`

<a id="fn-variancetoroughness-l169"></a>
### Function: `VarianceToRoughness`

- line: 169
- snippet: `real VarianceToRoughness(real variance)`

<a id="mc-normalmap-highest-variance-l175"></a>
### Macro: `NORMALMAP_HIGHEST_VARIANCE`

- line: 175
- snippet: `#define NORMALMAP_HIGHEST_VARIANCE 0.03125`

<a id="fn-decodevariance-l177"></a>
### Function: `DecodeVariance`

- line: 177
- snippet: `float DecodeVariance(float gradientW)`

<a id="fn-normalfiltering-l183"></a>
### Function: `NormalFiltering`

- line: 183
- snippet: `float NormalFiltering(float perceptualSmoothness, float variance, float threshold)`

<a id="fn-projectedspacenormalfiltering-l192"></a>
### Function: `ProjectedSpaceNormalFiltering`

- line: 192
- snippet: `float ProjectedSpaceNormalFiltering(float perceptualSmoothness, float variance, float threshold)`

<a id="fn-geometricnormalvariance-l209"></a>
### Function: `GeometricNormalVariance`

- line: 209
- snippet: `float GeometricNormalVariance(float3 geometricNormalWS, float screenSpaceVariance)`

<a id="fn-geometricnormalfiltering-l218"></a>
### Function: `GeometricNormalFiltering`

- line: 218
- snippet: `float GeometricNormalFiltering(float perceptualSmoothness, float3 geometricNormalWS, float screenSpaceVariance, float threshold)`

<a id="fn-projectedspacegeometricnormalfiltering-l224"></a>
### Function: `ProjectedSpaceGeometricNormalFiltering`

- line: 224
- snippet: `float ProjectedSpaceGeometricNormalFiltering(float perceptualSmoothness, float3 geometricNormalWS, float screenSpaceVariance, float threshold)`

<a id="fn-texturenormalvariance-l241"></a>
### Function: `TextureNormalVariance`

- line: 241
- snippet: `float TextureNormalVariance(float avgNormalLength)`

<a id="fn-texturenormalfiltering-l263"></a>
### Function: `TextureNormalFiltering`

- line: 263
- snippet: `float TextureNormalFiltering(float perceptualSmoothness, float avgNormalLength, float threshold)`

<a id="fn-computediffusecolor-l273"></a>
### Function: `ComputeDiffuseColor`

- line: 273
- snippet: `float3 ComputeDiffuseColor(float3 baseColor, float metallic)`

<a id="fn-computefresnel0-l278"></a>
### Function: `ComputeFresnel0`

- line: 278
- snippet: `float3 ComputeFresnel0(float3 baseColor, float metallic, float dielectricF0)`

<a id="fn-blendnormalworldspacernm-l291"></a>
### Function: `BlendNormalWorldspaceRNM`

- line: 291
- snippet: `real3 BlendNormalWorldspaceRNM(real3 n1, real3 n2, real3 vtxNormal)`

<a id="fn-blendnormalrnm-l305"></a>
### Function: `BlendNormalRNM`

- line: 305
- snippet: `real3 BlendNormalRNM(real3 n1, real3 n2)`

<a id="fn-blendnormal-l314"></a>
### Function: `BlendNormal`

- line: 314
- snippet: `real3 BlendNormal(real3 n1, real3 n2)`

<a id="fn-computetriplanarweights-l324"></a>
### Function: `ComputeTriplanarWeights`

- line: 324
- snippet: `real3 ComputeTriplanarWeights(real3 normal)`

<a id="fn-gettriplanarcoordinate-l339"></a>
### Function: `GetTriplanarCoordinate`

- line: 339
- snippet: `void GetTriplanarCoordinate(float3 position, out float2 uvXZ, out float2 uvXY, out float2 uvZY)`

<a id="fn-lerpwhiteto-l352"></a>
### Function: `LerpWhiteTo`

- line: 352
- snippet: `real LerpWhiteTo(real b, real t)`

<a id="fn-lerpwhiteto-l359"></a>
### Function: `LerpWhiteTo`

- line: 359
- snippet: `real3 LerpWhiteTo(real3 b, real t)`

## Code

```hlsl
#ifndef UNITY_COMMON_MATERIAL_INCLUDED
#define UNITY_COMMON_MATERIAL_INCLUDED

#if SHADER_API_MOBILE || SHADER_API_GLES3 || SHADER_API_SWITCH || SHADER_API_SWITCH2 || defined(UNITY_UNIFIED_SHADER_PRECISION_MODEL)
#pragma warning (disable : 3205) // conversion of larger type to smaller
#endif

//-----------------------------------------------------------------------------
// Define constants
//-----------------------------------------------------------------------------

#define DEFAULT_SPECULAR_VALUE 0.04

// Following constant are used when we use clear coat properties that can't be store in the Gbuffer (with the Lit shader)
#define CLEAR_COAT_IOR 1.5
#define CLEAR_COAT_IETA (1.0 / CLEAR_COAT_IOR) // IETA is the inverse eta which is the ratio of IOR of two interface
#define CLEAR_COAT_F0 0.04 // IORToFresnel0(CLEAR_COAT_IOR)
#define CLEAR_COAT_ROUGHNESS 0.01
#define CLEAR_COAT_PERCEPTUAL_SMOOTHNESS RoughnessToPerceptualSmoothness(CLEAR_COAT_ROUGHNESS)
#define CLEAR_COAT_PERCEPTUAL_ROUGHNESS RoughnessToPerceptualRoughness(CLEAR_COAT_ROUGHNESS)
#define CLEAR_COAT_SSR_PERCEPTUAL_ROUGHNESS 0.0 // For screen space reflections and ray traced reflections, we want to have a purely smooth surface to map the envrionement light behavior

//-----------------------------------------------------------------------------
// Helper functions for roughness
//-----------------------------------------------------------------------------


#ifndef BUILTIN_TARGET_API
real PerceptualRoughnessToRoughness(real perceptualRoughness)
{
    return perceptualRoughness * perceptualRoughness;
}

real RoughnessToPerceptualRoughness(real roughness)
{
    return sqrt(roughness);
}
#endif

real RoughnessToPerceptualSmoothness(real roughness)
{
    return 1.0 - sqrt(roughness);
}

real PerceptualSmoothnessToRoughness(real perceptualSmoothness)
{
    return (1.0 - perceptualSmoothness) * (1.0 - perceptualSmoothness);
}

real PerceptualSmoothnessToPerceptualRoughness(real perceptualSmoothness)
{
    return (1.0 - perceptualSmoothness);
}

// Beckmann to GGX roughness "conversions":
//
// As also noted for NormalVariance in this file, Beckmann microfacet models use a Gaussian distribution of slopes
// and the roughness parameter absorbs constants in the canonical Gaussian formula and is thus not exactly the variance.
// The relationship is:
//
// roughnessBeckmann^2 = 2 variance (where variance is usually denoted sigma^2 but some comp gfx papers use sigma for
// variance or even sigma for roughness itself.)
//
// Microfacet BRDF models with a GGX NDF implies a Cauchy distribution of slopes (also corresponds to the distribution
// of slopes on an ellipsoid). Cauchy distributions don't have second moments, which precludes having a variance,
// but chopping the far tails of GGX and keeping 94% of the mass yields a distribution with a defined variance where
// we can then relate the roughness of GGX to a variance (see Ray Tracing Gems p153 - the reference is wrong though,
// the Conty paper doesn't mention this at all, but it can be found in stats using quantiles):
//
// roughnessGGX^2 = variance / 2
//
// From the two previous, if we want roughly comparable variances of slopes between a Beckmann and a GGX NDF, we can
// equate the variances and get a conversion of their roughnesses:
//
// 2 * roughnessGGX^2 = roughnessBeckmann^2 / 2      <==>
// 4 * roughnessGGX^2 = roughnessBeckmann^2          <==>
// 2 * roughnessGGX = roughnessBeckmann
//
// (Note that the Ray Tracing Gems paper makes an error on p154 writing sqrt(2) * roughnessGGX = roughnessBeckmann;
// Their validation study using ray tracing and LEADR - which looks good - is for the *variance to GGX* roughness mapping,
// not the Beckmann to GGX roughness "conversion")
real BeckmannRoughnessToGGXRoughness(real roughnessBeckmann)
{
    return 0.5 * roughnessBeckmann;
}

real PerceptualRoughnessBeckmannToGGX(real perceptualRoughnessBeckmann)
{
    //sqrt(a_ggx) = sqrt(0.5) sqrt(a_beckmann)
    return sqrt(0.5) * perceptualRoughnessBeckmann;
}

real GGXRoughnessToBeckmannRoughness(real roughnessGGX)
{
    return 2.0 * roughnessGGX;
}

real PerceptualRoughnessToPerceptualSmoothness(real perceptualRoughness)
{
    return (1.0 - perceptualRoughness);
}

// WARNING: this has been deprecated, and should not be used!
// Using roughness values of 0 leads to INFs and NANs. The only sensible place to use the roughness
// value of 0 is IBL, so we do not modify the perceptual roughness which is used to select the MIP map level.
// Note: making the constant too small results in aliasing.
real ClampRoughnessForAnalyticalLights(real roughness)
{
    return max(roughness, 1.0 / 1024.0);
}

// Given that the GGX model is invalid for a roughness of 0.0. This values have been experimentally evaluated to be the limit for the roughness
// for integration.
real ClampRoughnessForRaytracing(real roughness)
{
    return max(roughness, 0.001225);
}
real ClampPerceptualRoughnessForRaytracing(real perceptualRoughness)
{
    return max(perceptualRoughness, 0.035);
}

void ConvertValueAnisotropyToValueTB(real value, real anisotropy, out real valueT, out real valueB)
{
    // Use the parametrization of Sony Imageworks.
    // Ref: Revisiting Physically Based Shading at Imageworks, p. 15.
    valueT = value * (1 + anisotropy);
    valueB = value * (1 - anisotropy);
}

void ConvertAnisotropyToRoughness(real perceptualRoughness, real anisotropy, out real roughnessT, out real roughnessB)
{
    real roughness = PerceptualRoughnessToRoughness(perceptualRoughness);
    ConvertValueAnisotropyToValueTB(roughness, anisotropy, roughnessT, roughnessB);
}

void ConvertRoughnessTAndAnisotropyToRoughness(real roughnessT, real anisotropy, out real roughness)
{
    roughness = roughnessT / (1 + anisotropy);
}

real ConvertRoughnessTAndBToRoughness(real roughnessT, real roughnessB)
{
    return 0.5 * (roughnessT + roughnessB);
}

void ConvertRoughnessToAnisotropy(real roughnessT, real roughnessB, out real anisotropy)
{
    anisotropy = ((roughnessT - roughnessB) / max(roughnessT + roughnessB, 0.0001));
}

// WARNING: this has been deprecated, and should not be used!
// Same as ConvertAnisotropyToRoughness but
// roughnessT and roughnessB are clamped, and are meant to be used with punctual and directional lights.
void ConvertAnisotropyToClampRoughness(real perceptualRoughness, real anisotropy, out real roughnessT, out real roughnessB)
{
    ConvertAnisotropyToRoughness(perceptualRoughness, anisotropy, roughnessT, roughnessB);

    roughnessT = ClampRoughnessForAnalyticalLights(roughnessT);
    roughnessB = ClampRoughnessForAnalyticalLights(roughnessB);
}

// Use with stack BRDF (clear coat / coat) - This only used same equation to convert from Blinn-Phong spec power to Beckmann roughness
real RoughnessToVariance(real roughness)
{
    return 2.0 / Sq(roughness) - 2.0;
}

real VarianceToRoughness(real variance)
{
    return sqrt(2.0 / (variance + 2.0));
}

// Normal Map Filtering - This must match HDRP\Editor\AssetProcessors\NormalMapFilteringTexturePostprocessor.cs - highestVarianceAllowed (TODO: Move in core)
#define NORMALMAP_HIGHEST_VARIANCE 0.03125

float DecodeVariance(float gradientW)
{
    return gradientW * NORMALMAP_HIGHEST_VARIANCE;
}

// Return modified perceptualSmoothness based on provided variance (get from GeometricNormalVariance + TextureNormalVariance)
float NormalFiltering(float perceptualSmoothness, float variance, float threshold)
{
    float roughness = PerceptualSmoothnessToRoughness(perceptualSmoothness);
    // Ref: Geometry into Shading - http://graphics.pixar.com/library/BumpRoughness/paper.pdf - equation (3)
    float squaredRoughness = saturate(roughness * roughness + min(2.0 * variance, threshold * threshold)); // threshold can be really low, square the value for easier control

    return RoughnessToPerceptualSmoothness(sqrt(squaredRoughness));
}

float ProjectedSpaceNormalFiltering(float perceptualSmoothness, float variance, float threshold)
{
    float roughness = PerceptualSmoothnessToRoughness(perceptualSmoothness);
    // Ref: Stable Geometric Specular Antialiasing with Projected-Space NDF Filtering - https://yusuketokuyoshi.com/papers/2021/Tokuyoshi2021SAA.pdf
    float squaredRoughness = roughness * roughness;
    float projRoughness2 = squaredRoughness / (1.0 - squaredRoughness);
    float filteredProjRoughness2 = saturate(projRoughness2 + min(2.0 * variance, threshold * threshold));
    squaredRoughness = filteredProjRoughness2 / (filteredProjRoughness2 + 1.0f);

    return RoughnessToPerceptualSmoothness(sqrt(squaredRoughness));
}

// Reference: Error Reduction and Simplification for Shading Anti-Aliasing
// Specular antialiasing for geometry-induced normal (and NDF) variations: Tokuyoshi / Kaplanyan et al.'s method.
// This is the deferred approximation, which works reasonably well so we keep it for forward too for now.
// screenSpaceVariance should be at most 0.5^2 = 0.25, as that corresponds to considering
// a gaussian pixel reconstruction kernel with a standard deviation of 0.5 of a pixel, thus 2 sigma covering the whole pixel.
float GeometricNormalVariance(float3 geometricNormalWS, float screenSpaceVariance)
{
    float3 deltaU = ddx(geometricNormalWS);
    float3 deltaV = ddy(geometricNormalWS);

    return screenSpaceVariance * (dot(deltaU, deltaU) + dot(deltaV, deltaV));
}

// Return modified perceptualSmoothness
float GeometricNormalFiltering(float perceptualSmoothness, float3 geometricNormalWS, float screenSpaceVariance, float threshold)
{
    float variance = GeometricNormalVariance(geometricNormalWS, screenSpaceVariance);
    return NormalFiltering(perceptualSmoothness, variance, threshold);
}

float ProjectedSpaceGeometricNormalFiltering(float perceptualSmoothness, float3 geometricNormalWS, float screenSpaceVariance, float threshold)
{
    float variance = GeometricNormalVariance(geometricNormalWS, screenSpaceVariance);
    return ProjectedSpaceNormalFiltering(perceptualSmoothness, variance, threshold);
}

// Normal map filtering based on The Order : 1886 SIGGRAPH course notes implementation.
// Basically Toksvig with an intermediate single vMF lobe induced dispersion (Han et al. 2007)
//
// This returns 2 times the variance of the induced "mesoNDF" lobe (an NDF induced from a section of
// the normal map) from the level 0 mip normals covered by the "current texel".
//
// avgNormalLength gives the dispersion information for the covered normals.
//
// Note that hw filtering on the normal map should be trilinear to be conservative, while anisotropic
// risk underfiltering. Could also compute average normal on the fly with a proper normal map format,
// like Toksvig.
float TextureNormalVariance(float avgNormalLength)
{
    float variance = 0.0;

    if (avgNormalLength < 1.0)
    {
        float avgNormLen2 = avgNormalLength * avgNormalLength;
        float kappa = (3.0 * avgNormalLength - avgNormalLength * avgNormLen2) / (1.0 - avgNormLen2);

        // Ref: Frequency Domain Normal Map Filtering - http://www.cs.columbia.edu/cg/normalmap/normalmap.pdf (equation 21)
        // Relationship between between the standard deviation of a Gaussian distribution and the roughness parameter of a Beckmann distribution.
        // is roughness^2 = 2 variance    (note: variance is sigma^2)
        // (Ref: Filtering Distributions of Normals for Shading Antialiasing - Equation just after (14))
        // Relationship between gaussian lobe and vMF lobe is 2 * variance = 1 / (2 * kappa) = roughness^2
        // (Equation 36 of  Normal map filtering based on The Order : 1886 SIGGRAPH course notes implementation).
        // So to get variance we must use variance = 1 / (4 * kappa)
        variance = 0.25 / kappa;
    }

    return variance;
}

float TextureNormalFiltering(float perceptualSmoothness, float avgNormalLength, float threshold)
{
    float variance = TextureNormalVariance(avgNormalLength);
    return NormalFiltering(perceptualSmoothness, variance, threshold);
}

// ----------------------------------------------------------------------------
// Helper for Disney parametrization
// ----------------------------------------------------------------------------

float3 ComputeDiffuseColor(float3 baseColor, float metallic)
{
    return baseColor * (1.0 - metallic);
}

float3 ComputeFresnel0(float3 baseColor, float metallic, float dielectricF0)
{
    return lerp(dielectricF0.xxx, baseColor, metallic);
}

// ----------------------------------------------------------------------------
// Helper for normal blending
// ----------------------------------------------------------------------------

// ref https://www.gamedev.net/topic/678043-how-to-blend-world-space-normals/#entry5287707
// assume compositing in world space
// Note: Using vtxNormal = real3(0, 0, 1) give the BlendNormalRNM formulation.
// TODO: Untested
real3 BlendNormalWorldspaceRNM(real3 n1, real3 n2, real3 vtxNormal)
{
    // Build the shortest-arc quaternion
    real4 q = real4(cross(vtxNormal, n2), dot(vtxNormal, n2) + 1.0) / sqrt(2.0 * (dot(vtxNormal, n2) + 1));

    // Rotate the normal
    return n1 * (q.w * q.w - dot(q.xyz, q.xyz)) + 2 * q.xyz * dot(q.xyz, n1) + 2 * q.w * cross(q.xyz, n1);
}

// ref http://blog.selfshadow.com/publications/blending-in-detail/
// ref https://gist.github.com/selfshadow/8048308
// Reoriented Normal Mapping
// Blending when n1 and n2 are already 'unpacked' and normalised
// assume compositing in tangent space
real3 BlendNormalRNM(real3 n1, real3 n2)
{
    real3 t = n1.xyz + real3(0.0, 0.0, 1.0);
    real3 u = n2.xyz * real3(-1.0, -1.0, 1.0);
    real3 r = (t / t.z) * dot(t, u) - u;
    return r;
}

// assume compositing in tangent space
real3 BlendNormal(real3 n1, real3 n2)
{
    return normalize(real3(n1.xy * n2.z + n2.xy * n1.z, n1.z * n2.z));
}

// ----------------------------------------------------------------------------
// Helper for triplanar
// ----------------------------------------------------------------------------

// Ref: http://http.developer.nvidia.com/GPUGems3/gpugems3_ch01.html / http://www.slideshare.net/icastano/cascades-demo-secrets
real3 ComputeTriplanarWeights(real3 normal)
{
    // Determine the blend weights for the 3 planar projections.
    real3 blendWeights = abs(normal);
    // Tighten up the blending zone
    blendWeights = (blendWeights - 0.2);
    blendWeights = blendWeights * blendWeights * blendWeights; // pow(blendWeights, 3);
    // Force weights to sum to 1.0 (very important!)
    blendWeights = max(blendWeights, real3(0.0, 0.0, 0.0));
    blendWeights /= dot(blendWeights, 1.0);

    return blendWeights;
}

// Planar/Triplanar convention for Unity in world space
void GetTriplanarCoordinate(float3 position, out float2 uvXZ, out float2 uvXY, out float2 uvZY)
{
    // Caution: This must follow the same rule as what is use for SurfaceGradient triplanar
    // TODO: Currently the normal mapping looks wrong without SURFACE_GRADIENT option because we don't handle corretly the tangent space
    uvXZ = float2(position.x, position.z);
    uvXY = float2(position.x, position.y);
    uvZY = float2(position.z, position.y);
}

// ----------------------------------------------------------------------------
// Helper for detail map operation
// ----------------------------------------------------------------------------

real LerpWhiteTo(real b, real t)
{
    real oneMinusT = 1.0 - t;
    return oneMinusT + b * t;
}

#ifndef BUILTIN_TARGET_API
real3 LerpWhiteTo(real3 b, real t)
{
    real oneMinusT = 1.0 - t;
    return real3(oneMinusT, oneMinusT, oneMinusT) + b * t;
}
#endif

#if SHADER_API_MOBILE || SHADER_API_GLES3 || SHADER_API_SWITCH || SHADER_API_SWITCH2
#pragma warning (enable : 3205) // conversion of larger type to smaller
#endif

#endif // UNITY_COMMON_MATERIAL_INCLUDED
```
