---
title: "(Generated Code) <URP>/ShaderLibrary/Debug/Debugging3D.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 396
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_DEBUGGING3D_INCLUDED` | 3 | [go](#mc-universal-debugging3d-included-l3) |
| Macro | `TERRAIN_STREAM_INFO` | 16 | [go](#mc-terrain-stream-info-l16) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA` | 17 | [go](#mc-setup-debug-texture-data-l17) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA_NO_UV` | 18 | [go](#mc-setup-debug-texture-data-no-uv-l18) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA_FOR_TEX` | 19 | [go](#mc-setup-debug-texture-data-for-tex-l19) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA_FOR_TERRAIN` | 20 | [go](#mc-setup-debug-texture-data-for-terrain-l20) |
| Function | `SetupDebugDataTexture` | 22 | [go](#fn-setupdebugdatatexture-l22) |
| Function | `SetupDebugDataBrdf` | 37 | [go](#fn-setupdebugdatabrdf-l37) |
| Function | `SetupDebugDataTerrain` | 43 | [go](#fn-setupdebugdataterrain-l43) |
| Function | `UpdateSurfaceAndInputDataForDebug` | 50 | [go](#fn-updatesurfaceandinputdatafordebug-l50) |
| Function | `if` | 66 | [go](#fn-if-l66) |
| Function | `CalculateValidationMetallic` | 97 | [go](#fn-calculatevalidationmetallic-l97) |
| Function | `if` | 103 | [go](#fn-if-l103) |
| Function | `CalculateValidationColorForDebug` | 116 | [go](#fn-calculatevalidationcolorfordebug-l116) |
| Function | `GetRenderingLayerMasksDebugColor` | 134 | [go](#fn-getrenderinglayermasksdebugcolor-l134) |
| Function | `CalculateColorForDebugMaterial` | 155 | [go](#fn-calculatecolorfordebugmaterial-l155) |
| Function | `CalculateColorForDebugMipmapStreaming` | 208 | [go](#fn-calculatecolorfordebugmipmapstreaming-l208) |
| Function | `CalculateColorForDebug` | 213 | [go](#fn-calculatecolorfordebug-l213) |
| Function | `if` | 219 | [go](#fn-if-l219) |
| Function | `if` | 223 | [go](#fn-if-l223) |
| Function | `if` | 227 | [go](#fn-if-l227) |
| Function | `CalculateDebugShadowCascadeColor` | 237 | [go](#fn-calculatedebugshadowcascadecolor-l237) |
| Function | `CalculateDebugLightingComplexityColor` | 252 | [go](#fn-calculatedebuglightingcomplexitycolor-l252) |
| Function | `while` | 258 | [go](#fn-while-l258) |
| Function | `while` | 263 | [go](#fn-while-l263) |
| Function | `CanDebugOverrideOutputColor` | 289 | [go](#fn-candebugoverrideoutputcolor-l289) |
| Function | `if` | 296 | [go](#fn-if-l296) |
| Function | `CanDebugOverrideOutputColor` | 340 | [go](#fn-candebugoverrideoutputcolor-l340) |
| Function | `if` | 347 | [go](#fn-if-l347) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA` | 389 | [go](#mc-setup-debug-texture-data-l389) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA_NO_UV` | 390 | [go](#mc-setup-debug-texture-data-no-uv-l390) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA_FOR_TEX` | 391 | [go](#mc-setup-debug-texture-data-for-tex-l391) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA_FOR_TERRAIN` | 392 | [go](#mc-setup-debug-texture-data-for-terrain-l392) |

## Definitions

<a id="mc-universal-debugging3d-included-l3"></a>
### Macro: `UNIVERSAL_DEBUGGING3D_INCLUDED`

- line: 3
- snippet: `#define UNIVERSAL_DEBUGGING3D_INCLUDED`

<a id="mc-terrain-stream-info-l16"></a>
### Macro: `TERRAIN_STREAM_INFO`

- line: 16
- snippet: `#define TERRAIN_STREAM_INFO float4(0.0f, 0.0f, float(6 | (4 << 4)), 0.0f) // 0-15 are reserved for per-texture codes (use "6" to indicate terrain); per-material code "4" signifies "warnings/issues"`

<a id="mc-setup-debug-texture-data-l17"></a>
### Macro: `SETUP_DEBUG_TEXTURE_DATA`

- line: 17
- snippet: `#define SETUP_DEBUG_TEXTURE_DATA(inputData, uv)                   SetupDebugDataTexture(inputData, TRANSFORM_TEX(uv.xy, unity_MipmapStreaming_DebugTex), unity_MipmapStreaming_DebugTex_TexelSize, unity_MipmapStreaming_DebugTex_MipInfo, unity_MipmapStreaming_DebugTex_StreamInfo, unity_MipmapStreaming_DebugTex)`

<a id="mc-setup-debug-texture-data-no-uv-l18"></a>
### Macro: `SETUP_DEBUG_TEXTURE_DATA_NO_UV`

- line: 18
- snippet: `#define SETUP_DEBUG_TEXTURE_DATA_NO_UV(inputData)                 SetupDebugDataTexture(inputData, float2(0.0f, 0.0f), unity_MipmapStreaming_DebugTex_TexelSize, unity_MipmapStreaming_DebugTex_MipInfo, unity_MipmapStreaming_DebugTex_StreamInfo, unity_MipmapStreaming_DebugTex)`

<a id="mc-setup-debug-texture-data-for-tex-l19"></a>
### Macro: `SETUP_DEBUG_TEXTURE_DATA_FOR_TEX`

- line: 19
- snippet: `#define SETUP_DEBUG_TEXTURE_DATA_FOR_TEX(inputData, uv, texture)  SetupDebugDataTexture(inputData, uv, texture##_TexelSize, texture##_MipInfo, texture##_StreamInfo, texture)`

<a id="mc-setup-debug-texture-data-for-terrain-l20"></a>
### Macro: `SETUP_DEBUG_TEXTURE_DATA_FOR_TERRAIN`

- line: 20
- snippet: `#define SETUP_DEBUG_TEXTURE_DATA_FOR_TERRAIN(inputData)           SetupDebugDataTerrain(inputData)`

<a id="fn-setupdebugdatatexture-l22"></a>
### Function: `SetupDebugDataTexture`

- line: 22
- snippet: `void SetupDebugDataTexture(inout InputData inputData, float2 uv, float4 texelSize, float4 mipInfo, float4 streamInfo, TEXTURE2D(tex))`

<a id="fn-setupdebugdatabrdf-l37"></a>
### Function: `SetupDebugDataBrdf`

- line: 37
- snippet: `void SetupDebugDataBrdf(inout InputData inputData, half3 brdfDiffuse, half3 brdfSpecular)`

<a id="fn-setupdebugdataterrain-l43"></a>
### Function: `SetupDebugDataTerrain`

- line: 43
- snippet: `void SetupDebugDataTerrain(inout InputData inputData)`

<a id="fn-updatesurfaceandinputdatafordebug-l50"></a>
### Function: `UpdateSurfaceAndInputDataForDebug`

- line: 50
- snippet: `bool UpdateSurfaceAndInputDataForDebug(inout SurfaceData surfaceData, inout InputData inputData)`

<a id="fn-if-l66"></a>
### Function: `if`

- line: 66
- snippet: `else if (_DebugLightingMode == DEBUGLIGHTINGMODE_REFLECTIONS || _DebugLightingMode == DEBUGLIGHTINGMODE_REFLECTIONS_WITH_SMOOTHNESS)`

<a id="fn-calculatevalidationmetallic-l97"></a>
### Function: `CalculateValidationMetallic`

- line: 97
- snippet: `bool CalculateValidationMetallic(half3 albedo, half metallic, inout half4 debugColor)`

<a id="fn-if-l103"></a>
### Function: `if`

- line: 103
- snippet: `else if (metallic > _DebugValidateMetallicMaxValue)`

<a id="fn-calculatevalidationcolorfordebug-l116"></a>
### Function: `CalculateValidationColorForDebug`

- line: 116
- snippet: `bool CalculateValidationColorForDebug(in InputData inputData, in SurfaceData surfaceData, inout half4 debugColor)`

<a id="fn-getrenderinglayermasksdebugcolor-l134"></a>
### Function: `GetRenderingLayerMasksDebugColor`

- line: 134
- snippet: `float3 GetRenderingLayerMasksDebugColor(float4 positionCS, float3 normalWS)`

<a id="fn-calculatecolorfordebugmaterial-l155"></a>
### Function: `CalculateColorForDebugMaterial`

- line: 155
- snippet: `bool CalculateColorForDebugMaterial(in InputData inputData, in SurfaceData surfaceData, inout half4 debugColor)`

<a id="fn-calculatecolorfordebugmipmapstreaming-l208"></a>
### Function: `CalculateColorForDebugMipmapStreaming`

- line: 208
- snippet: `bool CalculateColorForDebugMipmapStreaming(in InputData inputData, in SurfaceData surfaceData, inout half4 debugColor)`

<a id="fn-calculatecolorfordebug-l213"></a>
### Function: `CalculateColorForDebug`

- line: 213
- snippet: `bool CalculateColorForDebug(in InputData inputData, in SurfaceData surfaceData, inout half4 debugColor)`

<a id="fn-if-l219"></a>
### Function: `if`

- line: 219
- snippet: `else if (CalculateColorForDebugMipmapStreaming(inputData, surfaceData, debugColor))`

<a id="fn-if-l223"></a>
### Function: `if`

- line: 223
- snippet: `else if (CalculateColorForDebugMaterial(inputData, surfaceData, debugColor))`

<a id="fn-if-l227"></a>
### Function: `if`

- line: 227
- snippet: `else if (CalculateValidationColorForDebug(inputData, surfaceData, debugColor))`

<a id="fn-calculatedebugshadowcascadecolor-l237"></a>
### Function: `CalculateDebugShadowCascadeColor`

- line: 237
- snippet: `half3 CalculateDebugShadowCascadeColor(in InputData inputData)`

<a id="fn-calculatedebuglightingcomplexitycolor-l252"></a>
### Function: `CalculateDebugLightingComplexityColor`

- line: 252
- snippet: `half4 CalculateDebugLightingComplexityColor(in InputData inputData, in SurfaceData surfaceData)`

<a id="fn-while-l258"></a>
### Function: `while`

- line: 258
- snippet: `[loop] while (ClusterNext(it, entityIndex))`

<a id="fn-while-l263"></a>
### Function: `while`

- line: 263
- snippet: `[loop] while (ClusterNext(it, entityIndex))`

<a id="fn-candebugoverrideoutputcolor-l289"></a>
### Function: `CanDebugOverrideOutputColor`

- line: 289
- snippet: `bool CanDebugOverrideOutputColor(inout InputData inputData, inout SurfaceData surfaceData, inout BRDFData brdfData, inout half4 debugColor)`

<a id="fn-if-l296"></a>
### Function: `if`

- line: 296
- snippet: `else if (_DebugLightingMode == DEBUGLIGHTINGMODE_GLOBAL_ILLUMINATION)`

<a id="fn-candebugoverrideoutputcolor-l340"></a>
### Function: `CanDebugOverrideOutputColor`

- line: 340
- snippet: `bool CanDebugOverrideOutputColor(inout InputData inputData, inout SurfaceData surfaceData, inout half4 debugColor)`

<a id="fn-if-l347"></a>
### Function: `if`

- line: 347
- snippet: `else if (_DebugLightingMode == DEBUGLIGHTINGMODE_GLOBAL_ILLUMINATION)`

<a id="mc-setup-debug-texture-data-l389"></a>
### Macro: `SETUP_DEBUG_TEXTURE_DATA`

- line: 389
- snippet: `#define SETUP_DEBUG_TEXTURE_DATA(inputData, uv)`

<a id="mc-setup-debug-texture-data-no-uv-l390"></a>
### Macro: `SETUP_DEBUG_TEXTURE_DATA_NO_UV`

- line: 390
- snippet: `#define SETUP_DEBUG_TEXTURE_DATA_NO_UV(inputData)`

<a id="mc-setup-debug-texture-data-for-tex-l391"></a>
### Macro: `SETUP_DEBUG_TEXTURE_DATA_FOR_TEX`

- line: 391
- snippet: `#define SETUP_DEBUG_TEXTURE_DATA_FOR_TEX(inputData, uv, texture)`

<a id="mc-setup-debug-texture-data-for-terrain-l392"></a>
### Macro: `SETUP_DEBUG_TEXTURE_DATA_FOR_TERRAIN`

- line: 392
- snippet: `#define SETUP_DEBUG_TEXTURE_DATA_FOR_TERRAIN(inputData)`

## Code

```hlsl

#ifndef UNIVERSAL_DEBUGGING3D_INCLUDED
#define UNIVERSAL_DEBUGGING3D_INCLUDED

// Ensure that we always include "DebuggingCommon.hlsl" even if we don't use it - saves extraneous includes elsewhere...
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Debug/DebuggingCommon.hlsl"

#if defined(DEBUG_DISPLAY)

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/BRDF.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/GlobalIllumination.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/RealtimeLights.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Shadows.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceData.hlsl"

#define TERRAIN_STREAM_INFO float4(0.0f, 0.0f, float(6 | (4 << 4)), 0.0f) // 0-15 are reserved for per-texture codes (use "6" to indicate terrain); per-material code "4" signifies "warnings/issues"
#define SETUP_DEBUG_TEXTURE_DATA(inputData, uv)                   SetupDebugDataTexture(inputData, TRANSFORM_TEX(uv.xy, unity_MipmapStreaming_DebugTex), unity_MipmapStreaming_DebugTex_TexelSize, unity_MipmapStreaming_DebugTex_MipInfo, unity_MipmapStreaming_DebugTex_StreamInfo, unity_MipmapStreaming_DebugTex)
#define SETUP_DEBUG_TEXTURE_DATA_NO_UV(inputData)                 SetupDebugDataTexture(inputData, float2(0.0f, 0.0f), unity_MipmapStreaming_DebugTex_TexelSize, unity_MipmapStreaming_DebugTex_MipInfo, unity_MipmapStreaming_DebugTex_StreamInfo, unity_MipmapStreaming_DebugTex)
#define SETUP_DEBUG_TEXTURE_DATA_FOR_TEX(inputData, uv, texture)  SetupDebugDataTexture(inputData, uv, texture##_TexelSize, texture##_MipInfo, texture##_StreamInfo, texture)
#define SETUP_DEBUG_TEXTURE_DATA_FOR_TERRAIN(inputData)           SetupDebugDataTerrain(inputData)

void SetupDebugDataTexture(inout InputData inputData, float2 uv, float4 texelSize, float4 mipInfo, float4 streamInfo, TEXTURE2D(tex))
{
    inputData.uv = uv;
    inputData.texelSize = texelSize;
    inputData.mipInfo = mipInfo;
    inputData.streamInfo = streamInfo;
    inputData.mipCount = GetMipCount(TEXTURE2D_ARGS(tex, sampler_PointClamp));
    inputData.originalColor = 0.0f;

    if (_DebugMipInfoMode != DEBUGMIPINFOMODE_NONE)
    {
        inputData.originalColor = SAMPLE_TEXTURE2D(tex, sampler_LinearRepeat, uv).xyz;
    }
}

void SetupDebugDataBrdf(inout InputData inputData, half3 brdfDiffuse, half3 brdfSpecular)
{
    inputData.brdfDiffuse = brdfDiffuse;
    inputData.brdfSpecular = brdfSpecular;
}

void SetupDebugDataTerrain(inout InputData inputData)
{
    // TERRAIN_STREAM_INFO: no streamInfo will have been set (no MeshRenderer); set status to "6" to reflect in the debug status that this is a terrain
    // also, set the per-material status to "4" to indicate warnings
    inputData.streamInfo = TERRAIN_STREAM_INFO;
}

bool UpdateSurfaceAndInputDataForDebug(inout SurfaceData surfaceData, inout InputData inputData)
{
    bool changed = false;

    if (_DebugLightingMode == DEBUGLIGHTINGMODE_LIGHTING_WITHOUT_NORMAL_MAPS || _DebugLightingMode == DEBUGLIGHTINGMODE_LIGHTING_WITH_NORMAL_MAPS)
    {
        surfaceData.albedo = 1;
        surfaceData.emission = 0;
        surfaceData.specular = 0;
        surfaceData.occlusion = 1;
        surfaceData.clearCoatMask = 0;
        surfaceData.clearCoatSmoothness = 1;
        surfaceData.metallic = 0;
        surfaceData.smoothness = 0;
        changed = true;
    }
    else if (_DebugLightingMode == DEBUGLIGHTINGMODE_REFLECTIONS || _DebugLightingMode == DEBUGLIGHTINGMODE_REFLECTIONS_WITH_SMOOTHNESS)
    {
        surfaceData.albedo = 0;
        surfaceData.emission = 0;
        surfaceData.occlusion = 1;
        surfaceData.clearCoatMask = 0;
        surfaceData.clearCoatSmoothness = 1;
        surfaceData.specular = 1;
        surfaceData.metallic = 0;
        if (_DebugLightingMode == DEBUGLIGHTINGMODE_REFLECTIONS)
        {
            surfaceData.smoothness = 1;
        }
        changed = true;
    }

    if (_DebugLightingMode == DEBUGLIGHTINGMODE_LIGHTING_WITHOUT_NORMAL_MAPS || _DebugLightingMode == DEBUGLIGHTINGMODE_REFLECTIONS)
    {
        const half3 normalTS = half3(0, 0, 1);
        #if defined(_NORMALMAP)
        inputData.normalWS = TransformTangentToWorld(normalTS, inputData.tangentToWorld);
        #else
        inputData.normalWS = inputData.normalWS;
        #endif
        surfaceData.normalTS = normalTS;
        changed = true;
    }

    return changed;
}

bool CalculateValidationMetallic(half3 albedo, half metallic, inout half4 debugColor)
{
    if (metallic < _DebugValidateMetallicMinValue)
    {
        debugColor = _DebugValidateBelowMinThresholdColor;
    }
    else if (metallic > _DebugValidateMetallicMaxValue)
    {
        debugColor = _DebugValidateAboveMaxThresholdColor;
    }
    else
    {
        half luminance = Luminance(albedo);

        debugColor = half4(luminance, luminance, luminance, 1);
    }
    return true;
}

bool CalculateValidationColorForDebug(in InputData inputData, in SurfaceData surfaceData, inout half4 debugColor)
{
    switch(_DebugMaterialValidationMode)
    {
        case DEBUGMATERIALVALIDATIONMODE_NONE:
            return false;

        case DEBUGMATERIALVALIDATIONMODE_ALBEDO:
            return CalculateValidationAlbedo(surfaceData.albedo, debugColor);

        case DEBUGMATERIALVALIDATIONMODE_METALLIC:
            return CalculateValidationMetallic(surfaceData.albedo, surfaceData.metallic, debugColor);

        default:
            return TryGetDebugColorInvalidMode(debugColor);
    }
}

float3 GetRenderingLayerMasksDebugColor(float4 positionCS, float3 normalWS)
{
    uint stripeSize = 8;
    int renderingLayers = GetMeshRenderingLayer() & _DebugRenderingLayerMask;
    uint layerId = 0, layerCount = countbits(renderingLayers);
    float4 debugColor = float4(1, 1, 1, 1);
    for (uint i = 0; (i < 32) && (layerId < layerCount); i++)
    {
        if (renderingLayers & (1U << i))
        {
            uint t = (positionCS.y / stripeSize) % layerCount;
            if (t == layerId)
                debugColor.rgb = _DebugRenderingLayerMaskColors[i].rgb;
            layerId++;
        }
    }
    float shading = saturate(dot(normalWS, TransformViewToWorldDir(float3(0.0f, 0.0f, 1.0f), true)));
    shading = Remap(0.0f, 1.0f, 0.6, 1.0f, shading);
    return shading * debugColor.xyz;
}

bool CalculateColorForDebugMaterial(in InputData inputData, in SurfaceData surfaceData, inout half4 debugColor)
{
    // Debug materials...
    switch(_DebugMaterialMode)
    {
        case DEBUGMATERIALMODE_NONE:
            return false;

        case DEBUGMATERIALMODE_ALBEDO:
            debugColor = half4(surfaceData.albedo, 1);
            return true;

        case DEBUGMATERIALMODE_SPECULAR:
            debugColor = half4(surfaceData.specular, 1);
            return true;

        case DEBUGMATERIALMODE_ALPHA:
            debugColor = half4(surfaceData.alpha.rrr, 1);
            return true;

        case DEBUGMATERIALMODE_SMOOTHNESS:
            debugColor = half4(surfaceData.smoothness.rrr, 1);
            return true;

        case DEBUGMATERIALMODE_AMBIENT_OCCLUSION:
            debugColor = half4(surfaceData.occlusion.rrr, 1);
            return true;

        case DEBUGMATERIALMODE_EMISSION:
            debugColor = half4(surfaceData.emission, 1);
            return true;

        case DEBUGMATERIALMODE_NORMAL_WORLD_SPACE:
            debugColor = half4(inputData.normalWS.xyz * 0.5 + 0.5, 1);
            return true;

        case DEBUGMATERIALMODE_NORMAL_TANGENT_SPACE:
            debugColor = half4(surfaceData.normalTS.xyz * 0.5 + 0.5, 1);
            return true;

        case DEBUGMATERIALMODE_METALLIC:
            debugColor = half4(surfaceData.metallic.rrr, 1);
            return true;

        case DEBUGMATERIALMODE_RENDERING_LAYER_MASKS:
            debugColor.xyz = GetRenderingLayerMasksDebugColor(inputData.positionCS, inputData.normalWS).xyz;
            return true;

        default:
            return TryGetDebugColorInvalidMode(debugColor);
    }
}

bool CalculateColorForDebugMipmapStreaming(in InputData inputData, in SurfaceData surfaceData, inout half4 debugColor)
{
    return CalculateColorForDebugMipmapStreaming(inputData.mipCount, inputData.positionCS.xy, inputData.texelSize, inputData.uv, inputData.mipInfo, inputData.streamInfo, inputData.originalColor, debugColor);
}

bool CalculateColorForDebug(in InputData inputData, in SurfaceData surfaceData, inout half4 debugColor)
{
    if (CalculateColorForDebugSceneOverride(debugColor))
    {
        return true;
    }
    else if (CalculateColorForDebugMipmapStreaming(inputData, surfaceData, debugColor))
    {
        return true;
    }
    else if (CalculateColorForDebugMaterial(inputData, surfaceData, debugColor))
    {
        return true;
    }
    else if (CalculateValidationColorForDebug(inputData, surfaceData, debugColor))
    {
        return true;
    }
    else
    {
        return false;
    }
}

half3 CalculateDebugShadowCascadeColor(in InputData inputData)
{
    float3 positionWS = inputData.positionWS;
    half cascadeIndex = ComputeCascadeIndex(positionWS);

    switch (uint(cascadeIndex))
    {
        case 0: return kDebugColorShadowCascade0.rgb;
        case 1: return kDebugColorShadowCascade1.rgb;
        case 2: return kDebugColorShadowCascade2.rgb;
        case 3: return kDebugColorShadowCascade3.rgb;
        default: return kDebugColorBlack.rgb;
    }
}

half4 CalculateDebugLightingComplexityColor(in InputData inputData, in SurfaceData surfaceData)
{
#if USE_CLUSTER_LIGHT_LOOP
    int numLights = URP_FP_DIRECTIONAL_LIGHTS_COUNT;
    uint entityIndex;
    ClusterIterator it = ClusterInit(inputData.normalizedScreenSpaceUV, inputData.positionWS, 0);
    [loop] while (ClusterNext(it, entityIndex))
    {
        numLights++;
    }
    it = ClusterInit(inputData.normalizedScreenSpaceUV, inputData.positionWS, 1);
    [loop] while (ClusterNext(it, entityIndex))
    {
        numLights++;
    }
#else
    // Assume a main light and add 1 to the additional lights.
    int numLights = GetAdditionalLightsCount() + 1;
#endif

    const uint2 tileSize = uint2(32,32);
    const uint maxLights = 9;
    const float opacity = 0.8f;

    uint2 pixelCoord = uint2(inputData.normalizedScreenSpaceUV * _ScreenParams.xy);
    half3 base = surfaceData.albedo;
    half4 overlay = half4(OverlayHeatMap(pixelCoord, tileSize, numLights, maxLights, opacity));

    uint2 tileCoord = (float2)pixelCoord / tileSize;
    uint2 offsetInTile = pixelCoord - tileCoord * tileSize;
    bool border = any(offsetInTile == 0 || offsetInTile == tileSize.x - 1);
    if (border)
        overlay = half4(1, 1, 1, 0.4f);

    return half4(lerp(base.rgb, overlay.rgb, overlay.a), 1);
}

bool CanDebugOverrideOutputColor(inout InputData inputData, inout SurfaceData surfaceData, inout BRDFData brdfData, inout half4 debugColor)
{
    if (_DebugMaterialMode == DEBUGMATERIALMODE_LIGHTING_COMPLEXITY)
    {
        debugColor = CalculateDebugLightingComplexityColor(inputData, surfaceData);
        return true;
    }
    else if (_DebugLightingMode == DEBUGLIGHTINGMODE_GLOBAL_ILLUMINATION)
    {
        debugColor = half4(inputData.bakedGI, surfaceData.alpha);
        return true;
    }
    else
    {
        debugColor = half4(0, 0, 0, 1);

        if (_DebugLightingMode == DEBUGLIGHTINGMODE_SHADOW_CASCADES)
        {
            surfaceData.albedo = CalculateDebugShadowCascadeColor(inputData);
        }
        else
        {
            if (UpdateSurfaceAndInputDataForDebug(surfaceData, inputData))
            {
                // If we've modified any data we'll need to re-sample the GI to ensure that everything works correctly...

                #if defined(_SCREEN_SPACE_IRRADIANCE)
                // In screen space irradiance mode the final pixel values have already been resolved so we cannot reevaluate here.
                #elif defined(DYNAMICLIGHTMAP_ON)
                inputData.bakedGI = SAMPLE_GI(inputData.staticLightmapUV, inputData.dynamicLightmapUV.xy, inputData.vertexSH, inputData.normalWS);
                #elif !defined(LIGHTMAP_ON) && (defined(PROBE_VOLUMES_L1) || defined(PROBE_VOLUMES_L2))
                inputData.bakedGI = SAMPLE_GI(inputData.vertexSH,
                    GetAbsolutePositionWS(inputData.positionWS),
                    inputData.normalWS,
                    inputData.viewDirectionWS,
                    inputData.positionCS.xy,
                    inputData.probeOcclusion,
                    inputData.shadowMask);
                #else
                inputData.bakedGI = SAMPLE_GI(inputData.staticLightmapUV, inputData.vertexSH, inputData.normalWS);
                #endif
            }
        }

        // Update the BRDF data following any changes to the input/surface above...
        InitializeBRDFData(surfaceData, brdfData);

        return CalculateColorForDebug(inputData, surfaceData, debugColor);
    }
}

bool CanDebugOverrideOutputColor(inout InputData inputData, inout SurfaceData surfaceData, inout half4 debugColor)
{
    if (_DebugMaterialMode == DEBUGMATERIALMODE_LIGHTING_COMPLEXITY)
    {
        debugColor = CalculateDebugLightingComplexityColor(inputData, surfaceData);
        return true;
    }
    else if (_DebugLightingMode == DEBUGLIGHTINGMODE_GLOBAL_ILLUMINATION)
    {
        debugColor = half4(inputData.bakedGI, surfaceData.alpha);
        return true;
    }
    else
    {
        if (_DebugLightingMode == DEBUGLIGHTINGMODE_SHADOW_CASCADES)
        {
            surfaceData.albedo = CalculateDebugShadowCascadeColor(inputData);
        }
        else
        {
            if (UpdateSurfaceAndInputDataForDebug(surfaceData, inputData))
            {
                // If we've modified any data we'll need to re-sample the GI to ensure that everything works correctly...

                #if defined(_SCREEN_SPACE_IRRADIANCE)
                // In screen space irradiance mode the final pixel values have already been resolved so we cannot reevaluate here.
                #elif defined(DYNAMICLIGHTMAP_ON)
                inputData.bakedGI = SAMPLE_GI(inputData.staticLightmapUV, inputData.dynamicLightmapUV.xy, inputData.vertexSH, inputData.normalWS);
                #elif !defined(LIGHTMAP_ON) && (defined(PROBE_VOLUMES_L1) || defined(PROBE_VOLUMES_L2))
                inputData.bakedGI = SAMPLE_GI(inputData.vertexSH,
                    GetAbsolutePositionWS(inputData.positionWS),
                    inputData.normalWS,
                    inputData.viewDirectionWS,
                    inputData.positionCS.xy,
                    inputData.probeOcclusion,
                    inputData.shadowMask);
                #else
                inputData.bakedGI = SAMPLE_GI(inputData.staticLightmapUV, inputData.vertexSH, inputData.normalWS);
                #endif
            }
        }

        return CalculateColorForDebug(inputData, surfaceData, debugColor);
    }
}

#else

// When "DEBUG_DISPLAY" isn't defined this macro does nothing - there's no debug-data to set-up...
#define SETUP_DEBUG_TEXTURE_DATA(inputData, uv)
#define SETUP_DEBUG_TEXTURE_DATA_NO_UV(inputData)
#define SETUP_DEBUG_TEXTURE_DATA_FOR_TEX(inputData, uv, texture)
#define SETUP_DEBUG_TEXTURE_DATA_FOR_TERRAIN(inputData)

#endif

#endif
```
