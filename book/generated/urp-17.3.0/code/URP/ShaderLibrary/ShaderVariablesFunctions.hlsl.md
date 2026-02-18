---
title: "(Generated Code) <URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 624
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_SHADER_VARIABLES_FUNCTIONS_INCLUDED` | 2 | [go](#mc-unity-shader-variables-functions-included-l2) |
| Function | `GetVertexPositionInputs` | 8 | [go](#fn-getvertexpositioninputs-l8) |
| Function | `GetVertexNormalInputs` | 22 | [go](#fn-getvertexnormalinputs-l22) |
| Function | `GetVertexNormalInputs` | 31 | [go](#fn-getvertexnormalinputs-l31) |
| Function | `GetScaledScreenParams` | 43 | [go](#fn-getscaledscreenparams-l43) |
| Function | `IsPerspectiveProjection` | 49 | [go](#fn-isperspectiveprojection-l49) |
| Function | `GetCameraPositionWS` | 54 | [go](#fn-getcamerapositionws-l54) |
| Function | `GetCurrentViewPosition` | 70 | [go](#fn-getcurrentviewposition-l70) |
| Function | `GetViewForwardDir` | 89 | [go](#fn-getviewforwarddir-l89) |
| Function | `GetWorldSpaceViewDir` | 96 | [go](#fn-getworldspaceviewdir-l96) |
| Function | `GetObjectSpaceNormalizeViewDir` | 111 | [go](#fn-getobjectspacenormalizeviewdir-l111) |
| Function | `GetWorldSpaceNormalizeViewDir` | 126 | [go](#fn-getworldspacenormalizeviewdir-l126) |
| Function | `GetLeftHandedViewSpaceMatrices` | 144 | [go](#fn-getlefthandedviewspacematrices-l144) |
| Function | `IsSurfaceTypeOpaque` | 160 | [go](#fn-issurfacetypeopaque-l160) |
| Function | `IsSurfaceTypeTransparent` | 166 | [go](#fn-issurfacetypetransparent-l166) |
| Function | `IsAlphaToMaskAvailable` | 179 | [go](#fn-isalphatomaskavailable-l179) |
| Function | `SharpenAlphaStrict` | 186 | [go](#fn-sharpenalphastrict-l186) |
| Function | `AlphaClip` | 194 | [go](#fn-alphaclip-l194) |
| Function | `AlphaDiscard` | 229 | [go](#fn-alphadiscard-l229) |
| Function | `OutputAlpha` | 239 | [go](#fn-outputalpha-l239) |
| Function | `AlphaModulate` | 256 | [go](#fn-alphamodulate-l256) |
| Function | `AlphaPremultiply` | 269 | [go](#fn-alphapremultiply-l269) |
| Function | `NormalizeNormalPerVertex` | 284 | [go](#fn-normalizenormalpervertex-l284) |
| Function | `NormalizeNormalPerVertex` | 289 | [go](#fn-normalizenormalpervertex-l289) |
| Function | `NormalizeNormalPerPixel` | 294 | [go](#fn-normalizenormalperpixel-l294) |
| Function | `NormalizeNormalPerPixel` | 304 | [go](#fn-normalizenormalperpixel-l304) |
| Function | `ComputeFogFactorZ0ToFar` | 315 | [go](#fn-computefogfactorz0tofar-l315) |
| Function | `ComputeFogFactor` | 349 | [go](#fn-computefogfactor-l349) |
| Function | `ComputeFogIntensity` | 355 | [go](#fn-computefogintensity-l355) |
| Macro | `_FOG_FRAGMENT` | 386 | [go](#mc-fog-fragment-l386) |
| Function | `InitializeInputDataFog` | 387 | [go](#fn-initializeinputdatafog-l387) |
| Function | `ComputeFogIntensity` | 422 | [go](#fn-computefogintensity-l422) |
| Function | `MixFogColor` | 452 | [go](#fn-mixfogcolor-l452) |
| Function | `MixFogColor` | 483 | [go](#fn-mixfogcolor-l483) |
| Function | `MixFog` | 513 | [go](#fn-mixfog-l513) |
| Function | `MixFog` | 518 | [go](#fn-mixfog-l518) |
| Function | `LinearDepthToEyeDepth` | 524 | [go](#fn-lineardepthtoeyedepth-l524) |
| Function | `LinearDepthToEyeDepth` | 533 | [go](#fn-lineardepthtoeyedepth-l533) |
| Function | `TransformScreenUV` | 542 | [go](#fn-transformscreenuv-l542) |
| Function | `TransformScreenUV` | 549 | [go](#fn-transformscreenuv-l549) |
| Function | `TransformNormalizedScreenUV` | 556 | [go](#fn-transformnormalizedscreenuv-l556) |
| Function | `GetNormalizedScreenSpaceUV` | 563 | [go](#fn-getnormalizedscreenspaceuv-l563) |
| Function | `GetNormalizedScreenSpaceUV` | 570 | [go](#fn-getnormalizedscreenspaceuv-l570) |
| Function | `Select4` | 581 | [go](#fn-select4-l581) |
| Function | `URP_FirstBitLow` | 595 | [go](#fn-urp-firstbitlow-l595) |
| Macro | `FIRST_BIT_LOW` | 600 | [go](#mc-first-bit-low-l600) |
| Macro | `FIRST_BIT_LOW` | 602 | [go](#mc-first-bit-low-l602) |
| Macro | `UnityStereoTransformScreenSpaceTex` | 605 | [go](#mc-unitystereotransformscreenspacetex-l605) |
| Function | `GetMeshRenderingLayer` | 607 | [go](#fn-getmeshrenderinglayer-l607) |
| Function | `EncodeMeshRenderingLayer` | 612 | [go](#fn-encodemeshrenderinglayer-l612) |
| Function | `GetCurrentExposureMultiplier` | 619 | [go](#fn-getcurrentexposuremultiplier-l619) |

## Definitions

<a id="mc-unity-shader-variables-functions-included-l2"></a>
### Macro: `UNITY_SHADER_VARIABLES_FUNCTIONS_INCLUDED`

- line: 2
- snippet: `#define UNITY_SHADER_VARIABLES_FUNCTIONS_INCLUDED`

<a id="fn-getvertexpositioninputs-l8"></a>
### Function: `GetVertexPositionInputs`

- line: 8
- snippet: `VertexPositionInputs GetVertexPositionInputs(float3 positionOS)`

<a id="fn-getvertexnormalinputs-l22"></a>
### Function: `GetVertexNormalInputs`

- line: 22
- snippet: `VertexNormalInputs GetVertexNormalInputs(float3 normalOS)`

<a id="fn-getvertexnormalinputs-l31"></a>
### Function: `GetVertexNormalInputs`

- line: 31
- snippet: `VertexNormalInputs GetVertexNormalInputs(float3 normalOS, float4 tangentOS)`

<a id="fn-getscaledscreenparams-l43"></a>
### Function: `GetScaledScreenParams`

- line: 43
- snippet: `float4 GetScaledScreenParams()`

<a id="fn-isperspectiveprojection-l49"></a>
### Function: `IsPerspectiveProjection`

- line: 49
- snippet: `bool IsPerspectiveProjection()`

<a id="fn-getcamerapositionws-l54"></a>
### Function: `GetCameraPositionWS`

- line: 54
- snippet: `float3 GetCameraPositionWS()`

<a id="fn-getcurrentviewposition-l70"></a>
### Function: `GetCurrentViewPosition`

- line: 70
- snippet: `float3 GetCurrentViewPosition()`

<a id="fn-getviewforwarddir-l89"></a>
### Function: `GetViewForwardDir`

- line: 89
- snippet: `float3 GetViewForwardDir()`

<a id="fn-getworldspaceviewdir-l96"></a>
### Function: `GetWorldSpaceViewDir`

- line: 96
- snippet: `float3 GetWorldSpaceViewDir(float3 positionWS)`

<a id="fn-getobjectspacenormalizeviewdir-l111"></a>
### Function: `GetObjectSpaceNormalizeViewDir`

- line: 111
- snippet: `half3 GetObjectSpaceNormalizeViewDir(float3 positionOS)`

<a id="fn-getworldspacenormalizeviewdir-l126"></a>
### Function: `GetWorldSpaceNormalizeViewDir`

- line: 126
- snippet: `half3 GetWorldSpaceNormalizeViewDir(float3 positionWS)`

<a id="fn-getlefthandedviewspacematrices-l144"></a>
### Function: `GetLeftHandedViewSpaceMatrices`

- line: 144
- snippet: `void GetLeftHandedViewSpaceMatrices(out float4x4 viewMatrix, out float4x4 projMatrix)`

<a id="fn-issurfacetypeopaque-l160"></a>
### Function: `IsSurfaceTypeOpaque`

- line: 160
- snippet: `bool IsSurfaceTypeOpaque(half surfaceType)`

<a id="fn-issurfacetypetransparent-l166"></a>
### Function: `IsSurfaceTypeTransparent`

- line: 166
- snippet: `bool IsSurfaceTypeTransparent(half surfaceType)`

<a id="fn-isalphatomaskavailable-l179"></a>
### Function: `IsAlphaToMaskAvailable`

- line: 179
- snippet: `bool IsAlphaToMaskAvailable()`

<a id="fn-sharpenalphastrict-l186"></a>
### Function: `SharpenAlphaStrict`

- line: 186
- snippet: `half SharpenAlphaStrict(half alpha, half alphaClipTreshold)`

<a id="fn-alphaclip-l194"></a>
### Function: `AlphaClip`

- line: 194
- snippet: `half AlphaClip(half alpha, half cutoff)`

<a id="fn-alphadiscard-l229"></a>
### Function: `AlphaDiscard`

- line: 229
- snippet: `real AlphaDiscard(real alpha, real cutoff, real offset = real(0.0))`

<a id="fn-outputalpha-l239"></a>
### Function: `OutputAlpha`

- line: 239
- snippet: `half OutputAlpha(half alpha, bool isTransparent)`

<a id="fn-alphamodulate-l256"></a>
### Function: `AlphaModulate`

- line: 256
- snippet: `half3 AlphaModulate(half3 albedo, half alpha)`

<a id="fn-alphapremultiply-l269"></a>
### Function: `AlphaPremultiply`

- line: 269
- snippet: `half3 AlphaPremultiply(half3 albedo, half alpha)`

<a id="fn-normalizenormalpervertex-l284"></a>
### Function: `NormalizeNormalPerVertex`

- line: 284
- snippet: `half3 NormalizeNormalPerVertex(half3 normalWS)`

<a id="fn-normalizenormalpervertex-l289"></a>
### Function: `NormalizeNormalPerVertex`

- line: 289
- snippet: `float3 NormalizeNormalPerVertex(float3 normalWS)`

<a id="fn-normalizenormalperpixel-l294"></a>
### Function: `NormalizeNormalPerPixel`

- line: 294
- snippet: `half3 NormalizeNormalPerPixel(half3 normalWS)`

<a id="fn-normalizenormalperpixel-l304"></a>
### Function: `NormalizeNormalPerPixel`

- line: 304
- snippet: `float3 NormalizeNormalPerPixel(float3 normalWS)`

<a id="fn-computefogfactorz0tofar-l315"></a>
### Function: `ComputeFogFactorZ0ToFar`

- line: 315
- snippet: `real ComputeFogFactorZ0ToFar(float z)`

<a id="fn-computefogfactor-l349"></a>
### Function: `ComputeFogFactor`

- line: 349
- snippet: `real ComputeFogFactor(float zPositionCS)`

<a id="fn-computefogintensity-l355"></a>
### Function: `ComputeFogIntensity`

- line: 355
- snippet: `half ComputeFogIntensity(half fogFactor)`

<a id="mc-fog-fragment-l386"></a>
### Macro: `_FOG_FRAGMENT`

- line: 386
- snippet: `#define _FOG_FRAGMENT 1`

<a id="fn-initializeinputdatafog-l387"></a>
### Function: `InitializeInputDataFog`

- line: 387
- snippet: `real InitializeInputDataFog(float4 positionWS, real vertFogFactor)`

<a id="fn-computefogintensity-l422"></a>
### Function: `ComputeFogIntensity`

- line: 422
- snippet: `float ComputeFogIntensity(float fogFactor)`

<a id="fn-mixfogcolor-l452"></a>
### Function: `MixFogColor`

- line: 452
- snippet: `half3 MixFogColor(half3 fragColor, half3 fogColor, half fogFactor)`

<a id="fn-mixfogcolor-l483"></a>
### Function: `MixFogColor`

- line: 483
- snippet: `float3 MixFogColor(float3 fragColor, float3 fogColor, float fogFactor)`

<a id="fn-mixfog-l513"></a>
### Function: `MixFog`

- line: 513
- snippet: `half3 MixFog(half3 fragColor, half fogFactor)`

<a id="fn-mixfog-l518"></a>
### Function: `MixFog`

- line: 518
- snippet: `float3 MixFog(float3 fragColor, float fogFactor)`

<a id="fn-lineardepthtoeyedepth-l524"></a>
### Function: `LinearDepthToEyeDepth`

- line: 524
- snippet: `half LinearDepthToEyeDepth(half rawDepth)`

<a id="fn-lineardepthtoeyedepth-l533"></a>
### Function: `LinearDepthToEyeDepth`

- line: 533
- snippet: `float LinearDepthToEyeDepth(float rawDepth)`

<a id="fn-transformscreenuv-l542"></a>
### Function: `TransformScreenUV`

- line: 542
- snippet: `void TransformScreenUV(inout float2 uv, float screenHeight)`

<a id="fn-transformscreenuv-l549"></a>
### Function: `TransformScreenUV`

- line: 549
- snippet: `void TransformScreenUV(inout float2 uv)`

<a id="fn-transformnormalizedscreenuv-l556"></a>
### Function: `TransformNormalizedScreenUV`

- line: 556
- snippet: `void TransformNormalizedScreenUV(inout float2 uv)`

<a id="fn-getnormalizedscreenspaceuv-l563"></a>
### Function: `GetNormalizedScreenSpaceUV`

- line: 563
- snippet: `float2 GetNormalizedScreenSpaceUV(float2 positionCS)`

<a id="fn-getnormalizedscreenspaceuv-l570"></a>
### Function: `GetNormalizedScreenSpaceUV`

- line: 570
- snippet: `float2 GetNormalizedScreenSpaceUV(float4 positionCS)`

<a id="fn-select4-l581"></a>
### Function: `Select4`

- line: 581
- snippet: `uint Select4(uint4 v, uint i)`

<a id="fn-urp-firstbitlow-l595"></a>
### Function: `URP_FirstBitLow`

- line: 595
- snippet: `uint URP_FirstBitLow(uint m)`

<a id="mc-first-bit-low-l600"></a>
### Macro: `FIRST_BIT_LOW`

- line: 600
- snippet: `#define FIRST_BIT_LOW URP_FirstBitLow`

<a id="mc-first-bit-low-l602"></a>
### Macro: `FIRST_BIT_LOW`

- line: 602
- snippet: `#define FIRST_BIT_LOW firstbitlow`

<a id="mc-unitystereotransformscreenspacetex-l605"></a>
### Macro: `UnityStereoTransformScreenSpaceTex`

- line: 605
- snippet: `#define UnityStereoTransformScreenSpaceTex(uv) uv`

<a id="fn-getmeshrenderinglayer-l607"></a>
### Function: `GetMeshRenderingLayer`

- line: 607
- snippet: `uint GetMeshRenderingLayer()`

<a id="fn-encodemeshrenderinglayer-l612"></a>
### Function: `EncodeMeshRenderingLayer`

- line: 612
- snippet: `uint EncodeMeshRenderingLayer()`

<a id="fn-getcurrentexposuremultiplier-l619"></a>
### Function: `GetCurrentExposureMultiplier`

- line: 619
- snippet: `float GetCurrentExposureMultiplier()`

## Code

```hlsl
#ifndef UNITY_SHADER_VARIABLES_FUNCTIONS_INCLUDED
#define UNITY_SHADER_VARIABLES_FUNCTIONS_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/ShaderVariablesFunctions.deprecated.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Debug/DebuggingCommon.hlsl"


VertexPositionInputs GetVertexPositionInputs(float3 positionOS)
{
    VertexPositionInputs input;
    input.positionWS = TransformObjectToWorld(positionOS);
    input.positionVS = TransformWorldToView(input.positionWS);
    input.positionCS = TransformWorldToHClip(input.positionWS);

    float4 ndc = input.positionCS * 0.5f;
    input.positionNDC.xy = float2(ndc.x, ndc.y * _ProjectionParams.x) + ndc.w;
    input.positionNDC.zw = input.positionCS.zw;

    return input;
}

VertexNormalInputs GetVertexNormalInputs(float3 normalOS)
{
    VertexNormalInputs tbn;
    tbn.tangentWS = real3(1.0, 0.0, 0.0);
    tbn.bitangentWS = real3(0.0, 1.0, 0.0);
    tbn.normalWS = TransformObjectToWorldNormal(normalOS);
    return tbn;
}

VertexNormalInputs GetVertexNormalInputs(float3 normalOS, float4 tangentOS)
{
    VertexNormalInputs tbn;

    // mikkts space compliant. only normalize when extracting normal at frag.
    real sign = real(tangentOS.w) * GetOddNegativeScale();
    tbn.normalWS = TransformObjectToWorldNormal(normalOS);
    tbn.tangentWS = real3(TransformObjectToWorldDir(tangentOS.xyz));
    tbn.bitangentWS = real3(cross(tbn.normalWS, float3(tbn.tangentWS))) * sign;
    return tbn;
}

float4 GetScaledScreenParams()
{
    return _ScaledScreenParams;
}

// Returns 'true' if the current view performs a perspective projection.
bool IsPerspectiveProjection()
{
    return (unity_OrthoParams.w == 0);
}

float3 GetCameraPositionWS()
{
    // Currently we do not support Camera Relative Rendering so
    // we simply return the _WorldSpaceCameraPos until then
    return _WorldSpaceCameraPos;

    // We will replace the code above with this one once
    // we start supporting Camera Relative Rendering
    //#if (SHADEROPTIONS_CAMERA_RELATIVE_RENDERING != 0)
    //    return float3(0, 0, 0);
    //#else
    //    return _WorldSpaceCameraPos;
    //#endif
}

// Could be e.g. the position of a primary camera or a shadow-casting light.
float3 GetCurrentViewPosition()
{
    // Currently we do not support Camera Relative Rendering so
    // we simply return the _WorldSpaceCameraPos until then
    return GetCameraPositionWS();

    // We will replace the code above with this one once
    // we start supporting Camera Relative Rendering
    //#if defined(SHADERPASS) && (SHADERPASS != SHADERPASS_SHADOWS)
    //    return GetCameraPositionWS();
    //#else
    //    // This is a generic solution.
    //    // However, for the primary camera, using '_WorldSpaceCameraPos' is better for cache locality,
    //    // and in case we enable camera-relative rendering, we can statically set the position is 0.
    //    return UNITY_MATRIX_I_V._14_24_34;
    //#endif
}

// Returns the forward (central) direction of the current view in the world space.
float3 GetViewForwardDir()
{
    float4x4 viewMat = GetWorldToViewMatrix();
    return -viewMat[2].xyz;
}

// Computes the world space view direction (pointing towards the viewer).
float3 GetWorldSpaceViewDir(float3 positionWS)
{
    if (IsPerspectiveProjection())
    {
        // Perspective
        return GetCurrentViewPosition() - positionWS;
    }
    else
    {
        // Orthographic
        return -GetViewForwardDir();
    }
}

// Computes the object space view direction (pointing towards the viewer).
half3 GetObjectSpaceNormalizeViewDir(float3 positionOS)
{
    if (IsPerspectiveProjection())
    {
        // Perspective
        float3 V = TransformWorldToObject(GetCurrentViewPosition()) - positionOS;
        return half3(normalize(V));
    }
    else
    {
        // Orthographic
        return half3(TransformWorldToObjectNormal(-GetViewForwardDir()));
    }
}

half3 GetWorldSpaceNormalizeViewDir(float3 positionWS)
{
    if (IsPerspectiveProjection())
    {
        // Perspective
        float3 V = GetCurrentViewPosition() - positionWS;
        return half3(normalize(V));
    }
    else
    {
        // Orthographic
        return half3(-GetViewForwardDir());
    }
}

// UNITY_MATRIX_V defines a right-handed view space with the Z axis pointing towards the viewer.
// This function reverses the direction of the Z axis (so that it points forward),
// making the view space coordinate system left-handed.
void GetLeftHandedViewSpaceMatrices(out float4x4 viewMatrix, out float4x4 projMatrix)
{
    viewMatrix = UNITY_MATRIX_V;
    viewMatrix._31_32_33_34 = -viewMatrix._31_32_33_34;

    projMatrix = UNITY_MATRIX_P;
    projMatrix._13_23_33_43 = -projMatrix._13_23_33_43;
}

// Constants that represent material surface types
//
// These are expected to align with the commonly used "_Surface" material property
static const half kSurfaceTypeOpaque = 0.0;
static const half kSurfaceTypeTransparent = 1.0;

// Returns true if the input value represents an opaque surface
bool IsSurfaceTypeOpaque(half surfaceType)
{
    return (surfaceType == kSurfaceTypeOpaque);
}

// Returns true if the input value represents a transparent surface
bool IsSurfaceTypeTransparent(half surfaceType)
{
    return (surfaceType == kSurfaceTypeTransparent);
}

// Only define the alpha clipping helpers when the alpha test define is present.
// This should help identify usage errors early.
#if defined(_ALPHATEST_ON)
// Returns true if AlphaToMask functionality is currently available
// NOTE: This does NOT guarantee that AlphaToMask is enabled for the current draw. It only indicates that AlphaToMask functionality COULD be enabled for it.
//       In cases where AlphaToMask COULD be enabled, we export a specialized alpha value from the shader.
//       When AlphaToMask is enabled:     The specialized alpha value is combined with the sample mask
//       When AlphaToMask is not enabled: The specialized alpha value is either written into the framebuffer or dropped entirely depending on the color write mask
bool IsAlphaToMaskAvailable()
{
    return (_AlphaToMaskAvailable != 0.0);
}

// Returns a sharpened alpha value for use with alpha to coverage
// This function behaves correctly in cases where alpha and cutoff are constant values (degenerate usage of alpha clipping)
half SharpenAlphaStrict(half alpha, half alphaClipTreshold)
{
    half dAlpha = fwidth(alpha);
    return saturate(((alpha - alphaClipTreshold - (0.5 * dAlpha)) / max(dAlpha, 0.0001)) + 1.0);
}

// When AlphaToMask is available:     Returns a modified alpha value that should be exported from the shader so it can be combined with the sample mask
// When AlphaToMask is not available: Terminates the current invocation if the alpha value is below the cutoff and returns the input alpha value otherwise
half AlphaClip(half alpha, half cutoff)
{
    bool a2c = IsAlphaToMaskAvailable();

    // We explicitly detect cases where the alpha cutoff threshold is zero or below.
    // When this case occurs, we need to modify the alpha to coverage logic to avoid visual artifacts.
    bool zeroCutoff = (cutoff <= 0.0);

    // If the user has specified zero as the cutoff threshold, the expectation is that the shader will function as if alpha-clipping was disabled.
    // Ideally, the user should just turn off the alpha-clipping feature in this case, but in order to make this case work as expected, we force alpha
    // to 1.0 here to ensure that alpha-to-coverage never throws away samples when its active. (This would cause opaque objects to appear transparent)
    half alphaToCoverageAlpha = zeroCutoff ? 1.0 : SharpenAlphaStrict(alpha, cutoff);

    // When the alpha to coverage alpha is used for clipping, we subtract a small value from it to ensure that pixels with zero alpha exit early
    // rather than running the entire shader and then multiplying the sample coverage mask by zero which outputs nothing.
    half clipVal = (a2c && !zeroCutoff) ? (alphaToCoverageAlpha - 0.0001) : (alpha - cutoff);

    // When alpha-to-coverage is available:     Use the specialized value which will be exported from the shader and combined with the MSAA coverage mask.
    // When alpha-to-coverage is not available: Use the "clipped" value. A clipped value will always result in thread termination via the clip() logic below.
    half outputAlpha = a2c ? alphaToCoverageAlpha : alpha;

    clip(clipVal);

    return outputAlpha;
}
#endif

// Terminates the current invocation if the input alpha value is below the specified cutoff value and returns an updated alpha value otherwise.
// When provided, the offset value is added to the cutoff value during the comparison logic.
// The return value from this function should be exported as the final alpha value in fragment shaders so it can be combined with the MSAA coverage mask.
//
// When _ALPHATEST_ON is defined:     The returned value follows the behavior noted in the AlphaClip function
// When _ALPHATEST_ON is not defined: The returned value is equal to the original alpha input parameter
//
// NOTE: When _ALPHATEST_ON is not defined, this function is effectively a no-op.
real AlphaDiscard(real alpha, real cutoff, real offset = real(0.0))
{
#if defined(_ALPHATEST_ON)
    if (IsAlphaDiscardEnabled())
        alpha = AlphaClip(alpha, cutoff + offset);
#endif

    return alpha;
}

half OutputAlpha(half alpha, bool isTransparent)
{
    if (isTransparent)
    {
        return alpha;
    }
    else
    {
#if defined(_ALPHATEST_ON)
        // Opaque materials should always export an alpha value of 1.0 unless alpha-to-coverage is available
        return IsAlphaToMaskAvailable() ? alpha : 1.0;
#else
        return 1.0;
#endif
    }
}

half3 AlphaModulate(half3 albedo, half alpha)
{
    // Fake alpha for multiply blend by lerping albedo towards 1 (white) using alpha.
    // Manual adjustment for "lighter" multiply effect (similar to "premultiplied alpha")
    // would be painting whiter pixels in the texture.
    // This emulates that procedure in shader, so it should be applied to the base/source color.
#if defined(_ALPHAMODULATE_ON)
    return lerp(half3(1.0, 1.0, 1.0), albedo, alpha);
#else
    return albedo;
#endif
}

half3 AlphaPremultiply(half3 albedo, half alpha)
{
    // Multiply alpha into albedo only for Preserve Specular material diffuse part.
    // Preserve Specular material (glass like) has different alpha for diffuse and specular lighting.
    // Logically this is "variable" Alpha blending.
    // (HW blend mode is premultiply, but with alpha multiply in shader.)
#if defined(_ALPHAPREMULTIPLY_ON)
    return albedo * alpha;
#endif
    return albedo;
}

// Normalization used to depend on SHADER_QUALITY
// Currently we always normalize to avoid lighting issues
// and platform inconsistencies.
half3 NormalizeNormalPerVertex(half3 normalWS)
{
    return normalize(normalWS);
}

float3 NormalizeNormalPerVertex(float3 normalWS)
{
    return normalize(normalWS);
}

half3 NormalizeNormalPerPixel(half3 normalWS)
{
// With XYZ normal map encoding we sporadically sample normals with near-zero-length causing Inf/NaN
#if defined(UNITY_NO_DXT5nm) && defined(_NORMALMAP)
    return SafeNormalize(normalWS);
#else
    return normalize(normalWS);
#endif
}

float3 NormalizeNormalPerPixel(float3 normalWS)
{
#if defined(UNITY_NO_DXT5nm) && defined(_NORMALMAP)
    return SafeNormalize(normalWS);
#else
    return normalize(normalWS);
#endif
}



real ComputeFogFactorZ0ToFar(float z)
{
    #if defined(FOG_LINEAR_KEYWORD_DECLARED)
    if (FOG_LINEAR)
    {
        // factor = (end-z)/(end-start) = z * (-1/(end-start)) + (end/(end-start))
        float fogFactor = saturate(z * unity_FogParams.z + unity_FogParams.w);
        return real(fogFactor);
    }
    #endif

    #if defined(FOG_EXP_KEYWORD_DECLARED)
    if (FOG_EXP)
    {
        // factor = exp(-(density*z)^2)
        // -density * z computed at vertex
        return real(unity_FogParams.x * z);
    }
    #endif

    #if defined(FOG_EXP2_KEYWORD_DECLARED)
    if (FOG_EXP2)
    {
        // factor = exp(-(density*z)^2)
        // -density * z computed at vertex
        return real(unity_FogParams.x * z);
    }
    #endif

    // This process is necessary to avoid errors in iOS graphics tests
    // when using the dynamic branching of fog keywords.
    return real(0.0);
}

real ComputeFogFactor(float zPositionCS)
{
    float clipZ_0Far = UNITY_Z_0_FAR_FROM_CLIPSPACE(zPositionCS);
    return ComputeFogFactorZ0ToFar(clipZ_0Far);
}

half ComputeFogIntensity(half fogFactor)
{
    #if defined(FOG_EXP_KEYWORD_DECLARED)
    if (FOG_EXP)
    {
        // factor = exp(-density*z)
        // fogFactor = density*z compute at vertex
        return saturate(exp2(-fogFactor));
    }
    #endif

    #if defined(FOG_EXP2_KEYWORD_DECLARED)
    if (FOG_EXP2)
    {
        // factor = exp(-(density*z)^2)
        // fogFactor = density*z compute at vertex
        return saturate(exp2(-fogFactor * fogFactor));
    }
    #endif

    #if defined(FOG_LINEAR_KEYWORD_DECLARED)
    if (FOG_LINEAR)
    {
        return fogFactor;
    }
    #endif

    return 0.0;
}

// Force enable fog fragment shader evaluation
#define _FOG_FRAGMENT 1
real InitializeInputDataFog(float4 positionWS, real vertFogFactor)
{
    real fogFactor = 0.0;
#if defined(_FOG_FRAGMENT)
    bool anyFogEnabled = false;
    
    #if defined(FOG_LINEAR_KEYWORD_DECLARED)
    if (FOG_LINEAR)
        anyFogEnabled = true;
    #endif
    
    #if defined(FOG_EXP_KEYWORD_DECLARED)
    if (FOG_EXP)
        anyFogEnabled = true;
    #endif
    
    #if defined(FOG_EXP2_KEYWORD_DECLARED)
    if (FOG_EXP2)
        anyFogEnabled = true;
    #endif
    
    if (anyFogEnabled)
    {
        // Compiler eliminates unused math --> matrix.column_z * vec
        float viewZ = -(mul(UNITY_MATRIX_V, positionWS).z);
        // View Z is 0 at camera pos, remap 0 to near plane.
        float nearToFarZ = max(viewZ - _ProjectionParams.y, 0);
        fogFactor = ComputeFogFactorZ0ToFar(nearToFarZ);
    }
#else // #if defined(_FOG_FRAGMENT)
    fogFactor = vertFogFactor;
#endif // #if defined(_FOG_FRAGMENT)
    return fogFactor;
}

float ComputeFogIntensity(float fogFactor)
{
    #if defined(FOG_EXP_KEYWORD_DECLARED)
    if (FOG_EXP)
    {
        // factor = exp(-density*z)
        // fogFactor = density*z compute at vertex
        return saturate(exp2(-fogFactor));
    }
    #endif

    #if defined(FOG_EXP2_KEYWORD_DECLARED)
    if (FOG_EXP2)
    {
        // factor = exp(-(density*z)^2)
        // fogFactor = density*z compute at vertex
        return saturate(exp2(-fogFactor * fogFactor));
    }
    #endif

    #if defined(FOG_LINEAR_KEYWORD_DECLARED)
    if (FOG_LINEAR)
    {
        return fogFactor;
    }
    #endif

    return 0.0;
}

half3 MixFogColor(half3 fragColor, half3 fogColor, half fogFactor)
{
    bool anyFogEnabled = false;
    
    #if defined(FOG_LINEAR_KEYWORD_DECLARED)
    if (FOG_LINEAR)
        anyFogEnabled = true;
    #endif
    
    #if defined(FOG_EXP_KEYWORD_DECLARED)
    if (FOG_EXP)
        anyFogEnabled = true;
    #endif
    
    #if defined(FOG_EXP2_KEYWORD_DECLARED)
    if (FOG_EXP2)
        anyFogEnabled = true;
    #endif
    
    if (anyFogEnabled)
    {
        if (IsFogEnabled())
        {
            half fogIntensity = ComputeFogIntensity(fogFactor);
            // Workaround for UUM-61728: using a manual lerp to avoid rendering artifacts on some GPUs when Vulkan is used
            fragColor = fragColor * fogIntensity + fogColor * (half(1.0) - fogIntensity);
        }
    }
    return fragColor;
}

float3 MixFogColor(float3 fragColor, float3 fogColor, float fogFactor)
{
    bool anyFogEnabled = false;
    
    #if defined(FOG_LINEAR_KEYWORD_DECLARED)
    if (FOG_LINEAR)
        anyFogEnabled = true;
    #endif
    
    #if defined(FOG_EXP_KEYWORD_DECLARED)
    if (FOG_EXP)
        anyFogEnabled = true;
    #endif
    
    #if defined(FOG_EXP2_KEYWORD_DECLARED)
    if (FOG_EXP2)
        anyFogEnabled = true;
    #endif
    
    if (anyFogEnabled)
    {
        if (IsFogEnabled())
        {
            float fogIntensity = ComputeFogIntensity(fogFactor);
            fragColor = lerp(fogColor, fragColor, fogIntensity);
        }
    }
    return fragColor;
} 

half3 MixFog(half3 fragColor, half fogFactor)
{
    return MixFogColor(fragColor, half3(unity_FogColor.rgb), fogFactor);
}

float3 MixFog(float3 fragColor, float fogFactor)
{
    return MixFogColor(fragColor, unity_FogColor.rgb, fogFactor);
}

// Linear depth buffer value between [0, 1] or [1, 0] to eye depth value between [near, far]
half LinearDepthToEyeDepth(half rawDepth)
{
    #if UNITY_REVERSED_Z
        return half(_ProjectionParams.z - (_ProjectionParams.z - _ProjectionParams.y) * rawDepth);
    #else
        return half(_ProjectionParams.y + (_ProjectionParams.z - _ProjectionParams.y) * rawDepth);
    #endif
}

float LinearDepthToEyeDepth(float rawDepth)
{
    #if UNITY_REVERSED_Z
        return _ProjectionParams.z - (_ProjectionParams.z - _ProjectionParams.y) * rawDepth;
    #else
        return _ProjectionParams.y + (_ProjectionParams.z - _ProjectionParams.y) * rawDepth;
    #endif
}

void TransformScreenUV(inout float2 uv, float screenHeight)
{
    #if UNITY_UV_STARTS_AT_TOP
    uv.y = screenHeight - (uv.y * _ScaleBiasRt.x + _ScaleBiasRt.y * screenHeight);
    #endif
}

void TransformScreenUV(inout float2 uv)
{
    #if UNITY_UV_STARTS_AT_TOP
    TransformScreenUV(uv, GetScaledScreenParams().y);
    #endif
}

void TransformNormalizedScreenUV(inout float2 uv)
{
    #if UNITY_UV_STARTS_AT_TOP
    TransformScreenUV(uv, 1.0);
    #endif
}

float2 GetNormalizedScreenSpaceUV(float2 positionCS)
{
    float2 normalizedScreenSpaceUV = positionCS.xy * rcp(GetScaledScreenParams().xy);
    TransformNormalizedScreenUV(normalizedScreenSpaceUV);
    return normalizedScreenSpaceUV;
}

float2 GetNormalizedScreenSpaceUV(float4 positionCS)
{
    return GetNormalizedScreenSpaceUV(positionCS.xy);
}

// Select uint4 component by index.
// Helper to improve codegen for 2d indexing (data[x][y])
// Replace:
// data[i / 4][i % 4];
// with:
// select4(data[i / 4], i % 4);
uint Select4(uint4 v, uint i)
{
    // x = 0 = 00
    // y = 1 = 01
    // z = 2 = 10
    // w = 3 = 11
    uint mask0 = uint(int(i << 31) >> 31);
    uint mask1 = uint(int(i << 30) >> 31);
    return
        (((v.w & mask0) | (v.z & ~mask0)) & mask1) |
        (((v.y & mask0) | (v.x & ~mask0)) & ~mask1);
}

#if SHADER_TARGET < 45
uint URP_FirstBitLow(uint m)
{
    // http://graphics.stanford.edu/~seander/bithacks.html#ZerosOnRightFloatCast
    return (asuint((float)(m & asuint(-asint(m)))) >> 23) - 0x7F;
}
#define FIRST_BIT_LOW URP_FirstBitLow
#else
#define FIRST_BIT_LOW firstbitlow
#endif

#define UnityStereoTransformScreenSpaceTex(uv) uv

uint GetMeshRenderingLayer()
{
    return asuint(unity_RenderingLayer.x);
}

uint EncodeMeshRenderingLayer()
{
    // Force any bits above max to be skipped
    return GetMeshRenderingLayer() & _RenderingLayerMaxInt;
}

// TODO: implement
float GetCurrentExposureMultiplier()
{
    return 1;
}

#endif // UNITY_SHADER_VARIABLES_FUNCTIONS_INCLUDED
```
