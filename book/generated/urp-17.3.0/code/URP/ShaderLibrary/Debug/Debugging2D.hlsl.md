---
title: "(Generated Code) <URP>/ShaderLibrary/Debug/Debugging2D.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/Debug/Debugging2D.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 164
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_DEBUGGING2D_INCLUDED` | 3 | [go](#mc-universal-debugging2d-included-l3) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA_2D_NO_TS` | 11 | [go](#mc-setup-debug-texture-data-2d-no-ts-l11) |
| Macro | `SETUP_DEBUG_DATA_2D` | 12 | [go](#mc-setup-debug-data-2d-l12) |
| Function | `SetupDebugData` | 14 | [go](#fn-setupdebugdata-l14) |
| Function | `SetupDebugDataTexture` | 20 | [go](#fn-setupdebugdatatexture-l20) |
| Function | `CalculateDebugColorMaterialSettings` | 30 | [go](#fn-calculatedebugcolormaterialsettings-l30) |
| Function | `CalculateColorForDebugMipmapStreaming` | 76 | [go](#fn-calculatecolorfordebugmipmapstreaming-l76) |
| Function | `CalculateDebugColorForRenderingSettings` | 81 | [go](#fn-calculatedebugcolorforrenderingsettings-l81) |
| Function | `if` | 87 | [go](#fn-if-l87) |
| Function | `CalculateDebugColorLightingSettings` | 94 | [go](#fn-calculatedebugcolorlightingsettings-l94) |
| Function | `CalculateDebugColorValidationSettings` | 117 | [go](#fn-calculatedebugcolorvalidationsettings-l117) |
| Function | `CanDebugOverrideOutputColor` | 132 | [go](#fn-candebugoverrideoutputcolor-l132) |
| Function | `if` | 138 | [go](#fn-if-l138) |
| Function | `if` | 142 | [go](#fn-if-l142) |
| Function | `if` | 146 | [go](#fn-if-l146) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA_2D_NO_TS` | 158 | [go](#mc-setup-debug-texture-data-2d-no-ts-l158) |
| Macro | `SETUP_DEBUG_TEXTURE_DATA_2D` | 159 | [go](#mc-setup-debug-texture-data-2d-l159) |
| Macro | `SETUP_DEBUG_DATA_2D` | 160 | [go](#mc-setup-debug-data-2d-l160) |

## Definitions

<a id="mc-universal-debugging2d-included-l3"></a>
### Macro: `UNIVERSAL_DEBUGGING2D_INCLUDED`

- line: 3
- snippet: `#define UNIVERSAL_DEBUGGING2D_INCLUDED`

<a id="mc-setup-debug-texture-data-2d-no-ts-l11"></a>
### Macro: `SETUP_DEBUG_TEXTURE_DATA_2D_NO_TS`

- line: 11
- snippet: `#define SETUP_DEBUG_TEXTURE_DATA_2D_NO_TS(inputData, positionWS, positionCS, texture)   SetupDebugDataTexture(inputData, positionWS, positionCS, float4(0.1, 0.1, 1.0, 1.0), texture##_MipInfo, texture##_StreamInfo, GetMipCount(TEXTURE2D_ARGS(texture, sampler##texture)))`

<a id="mc-setup-debug-data-2d-l12"></a>
### Macro: `SETUP_DEBUG_DATA_2D`

- line: 12
- snippet: `#define SETUP_DEBUG_DATA_2D(inputData, positionWS, positionCS)                          SetupDebugData(inputData, positionWS, positionCS)`

<a id="fn-setupdebugdata-l14"></a>
### Function: `SetupDebugData`

- line: 14
- snippet: `void SetupDebugData(inout InputData2D inputData, float3 positionWS, float4 positionCS)`

<a id="fn-setupdebugdatatexture-l20"></a>
### Function: `SetupDebugDataTexture`

- line: 20
- snippet: `void SetupDebugDataTexture(inout InputData2D inputData, float3 positionWS, float4 positionCS, float4 texelSize, float4 mipInfo, float4 streamInfo, uint mipCount)`

<a id="fn-calculatedebugcolormaterialsettings-l30"></a>
### Function: `CalculateDebugColorMaterialSettings`

- line: 30
- snippet: `bool CalculateDebugColorMaterialSettings(in SurfaceData2D surfaceData, in InputData2D inputData, inout half4 debugColor)`

<a id="fn-calculatecolorfordebugmipmapstreaming-l76"></a>
### Function: `CalculateColorForDebugMipmapStreaming`

- line: 76
- snippet: `bool CalculateColorForDebugMipmapStreaming(in SurfaceData2D surfaceData, in InputData2D inputData, inout half4 debugColor)`

<a id="fn-calculatedebugcolorforrenderingsettings-l81"></a>
### Function: `CalculateDebugColorForRenderingSettings`

- line: 81
- snippet: `bool CalculateDebugColorForRenderingSettings(in SurfaceData2D surfaceData, in InputData2D inputData, inout half4 debugColor)`

<a id="fn-if-l87"></a>
### Function: `if`

- line: 87
- snippet: `else if (CalculateColorForDebugMipmapStreaming(surfaceData, inputData, debugColor))`

<a id="fn-calculatedebugcolorlightingsettings-l94"></a>
### Function: `CalculateDebugColorLightingSettings`

- line: 94
- snippet: `bool CalculateDebugColorLightingSettings(inout SurfaceData2D surfaceData, inout InputData2D inputData, inout half4 debugColor)`

<a id="fn-calculatedebugcolorvalidationsettings-l117"></a>
### Function: `CalculateDebugColorValidationSettings`

- line: 117
- snippet: `bool CalculateDebugColorValidationSettings(in SurfaceData2D surfaceData, in InputData2D inputData, inout half4 debugColor)`

<a id="fn-candebugoverrideoutputcolor-l132"></a>
### Function: `CanDebugOverrideOutputColor`

- line: 132
- snippet: `bool CanDebugOverrideOutputColor(inout SurfaceData2D surfaceData, inout InputData2D inputData, inout half4 debugColor)`

<a id="fn-if-l138"></a>
### Function: `if`

- line: 138
- snippet: `else if (CalculateDebugColorForRenderingSettings(surfaceData, inputData, debugColor))`

<a id="fn-if-l142"></a>
### Function: `if`

- line: 142
- snippet: `else if (CalculateDebugColorLightingSettings(surfaceData, inputData, debugColor))`

<a id="fn-if-l146"></a>
### Function: `if`

- line: 146
- snippet: `else if (CalculateDebugColorValidationSettings(surfaceData, inputData, debugColor))`

<a id="mc-setup-debug-texture-data-2d-no-ts-l158"></a>
### Macro: `SETUP_DEBUG_TEXTURE_DATA_2D_NO_TS`

- line: 158
- snippet: `#define SETUP_DEBUG_TEXTURE_DATA_2D_NO_TS(inputData, positionWS, positionCS, texture)`

<a id="mc-setup-debug-texture-data-2d-l159"></a>
### Macro: `SETUP_DEBUG_TEXTURE_DATA_2D`

- line: 159
- snippet: `#define SETUP_DEBUG_TEXTURE_DATA_2D(inputData, positionWS, positionCS, texture)`

<a id="mc-setup-debug-data-2d-l160"></a>
### Macro: `SETUP_DEBUG_DATA_2D`

- line: 160
- snippet: `#define SETUP_DEBUG_DATA_2D(inputData, positionWS, positionCS)`

## Code

```hlsl

#ifndef UNIVERSAL_DEBUGGING2D_INCLUDED
#define UNIVERSAL_DEBUGGING2D_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/InputData2D.hlsl"
#include "Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/SurfaceData2D.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Debug/DebuggingCommon.hlsl"

#if defined(DEBUG_DISPLAY)

#define SETUP_DEBUG_TEXTURE_DATA_2D_NO_TS(inputData, positionWS, positionCS, texture)   SetupDebugDataTexture(inputData, positionWS, positionCS, float4(0.1, 0.1, 1.0, 1.0), texture##_MipInfo, texture##_StreamInfo, GetMipCount(TEXTURE2D_ARGS(texture, sampler##texture)))
#define SETUP_DEBUG_DATA_2D(inputData, positionWS, positionCS)                          SetupDebugData(inputData, positionWS, positionCS)

void SetupDebugData(inout InputData2D inputData, float3 positionWS, float4 positionCS)
{
    inputData.positionWS = positionWS;
    inputData.positionCS = positionCS;
}

void SetupDebugDataTexture(inout InputData2D inputData, float3 positionWS, float4 positionCS, float4 texelSize, float4 mipInfo, float4 streamInfo, uint mipCount)
{
    SetupDebugData(inputData, positionWS, positionCS);

    inputData.texelSize = texelSize;
    inputData.mipInfo = mipInfo;
    inputData.streamInfo = streamInfo;
    inputData.mipCount = mipCount;
}

bool CalculateDebugColorMaterialSettings(in SurfaceData2D surfaceData, in InputData2D inputData, inout half4 debugColor)
{
    switch(_DebugMaterialMode)
    {
        case DEBUGMATERIALMODE_NONE:
        {
            return false;
        }

        case DEBUGMATERIALMODE_ALBEDO:
        {
            debugColor = half4(surfaceData.albedo, surfaceData.alpha);
            return true;
        }

        case DEBUGMATERIALMODE_ALPHA:
        {
            debugColor = half4(surfaceData.alpha.rrr, 1);
            return true;
        }

        case DEBUGMATERIALMODE_SPRITE_MASK:
        {
            debugColor = surfaceData.mask;
            return true;
        }

        case DEBUGMATERIALMODE_NORMAL_WORLD_SPACE:
        {
            debugColor = half4(surfaceData.normalWS * 0.5 + 0.5, surfaceData.alpha);
            return true;
        }

        case DEBUGMATERIALMODE_NORMAL_TANGENT_SPACE:
        {
            debugColor = half4(surfaceData.normalTS * 0.5 + 0.5, surfaceData.alpha);
            return true;
        }

        default:
        {
            return TryGetDebugColorInvalidMode(debugColor);
        }
    }
}

bool CalculateColorForDebugMipmapStreaming(in SurfaceData2D surfaceData, in InputData2D inputData, inout half4 debugColor)
{
    return CalculateColorForDebugMipmapStreaming(inputData.mipCount, uint2(inputData.positionCS.xy), inputData.texelSize, inputData.uv, inputData.mipInfo, inputData.streamInfo, surfaceData.albedo, debugColor);
}

bool CalculateDebugColorForRenderingSettings(in SurfaceData2D surfaceData, in InputData2D inputData, inout half4 debugColor)
{
    if (CalculateColorForDebugSceneOverride(debugColor))
    {
        return true;
    }
    else if (CalculateColorForDebugMipmapStreaming(surfaceData, inputData, debugColor))
    {
        return true;
    }
    return false;
}

bool CalculateDebugColorLightingSettings(inout SurfaceData2D surfaceData, inout InputData2D inputData, inout half4 debugColor)
{
    switch(_DebugLightingMode)
    {
        case DEBUGLIGHTINGMODE_NONE:
        {
            return false;
        }

        case DEBUGLIGHTINGMODE_LIGHTING_WITHOUT_NORMAL_MAPS:
        case DEBUGLIGHTINGMODE_LIGHTING_WITH_NORMAL_MAPS:
        {
            surfaceData.albedo = 1;
            return false;
        }

        default:
        {
            return TryGetDebugColorInvalidMode(debugColor);
        }
    }       // End of switch.
}

bool CalculateDebugColorValidationSettings(in SurfaceData2D surfaceData, in InputData2D inputData, inout half4 debugColor)
{
    switch(_DebugMaterialValidationMode)
    {
        case DEBUGMATERIALVALIDATIONMODE_NONE:
            return false;

        case DEBUGMATERIALVALIDATIONMODE_ALBEDO:
            return CalculateValidationAlbedo(surfaceData.albedo, debugColor);

        default:
            return TryGetDebugColorInvalidMode(debugColor);
    }
}

bool CanDebugOverrideOutputColor(inout SurfaceData2D surfaceData, inout InputData2D inputData, inout half4 debugColor)
{
    if (CalculateDebugColorMaterialSettings(surfaceData, inputData, debugColor))
    {
        return _DebugMaterialMode != DEBUGMATERIALMODE_SPRITE_MASK;
    }
    else if (CalculateDebugColorForRenderingSettings(surfaceData, inputData, debugColor))
    {
        return true;
    }
    else if (CalculateDebugColorLightingSettings(surfaceData, inputData, debugColor))
    {
        return true;
    }
    else if (CalculateDebugColorValidationSettings(surfaceData, inputData, debugColor))
    {
        return true;
    }
    else
    {
        return false;
    }
}

#else

#define SETUP_DEBUG_TEXTURE_DATA_2D_NO_TS(inputData, positionWS, positionCS, texture)
#define SETUP_DEBUG_TEXTURE_DATA_2D(inputData, positionWS, positionCS, texture)
#define SETUP_DEBUG_DATA_2D(inputData, positionWS, positionCS)

#endif

#endif
```
