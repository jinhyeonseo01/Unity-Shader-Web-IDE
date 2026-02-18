---
title: "(Generated Code) <URP>/ShaderLibrary/LightCookie/LightCookieInput.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/LightCookie/LightCookieInput.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 126
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_LIGHT_COOKIE_INPUT_INCLUDED` | 2 | [go](#mc-universal-light-cookie-input-included-l2) |
| Function | `GetLightCookieWorldToLightMatrix` | 40 | [go](#fn-getlightcookieworldtolightmatrix-l40) |
| Function | `GetLightCookieAtlasUVRect` | 49 | [go](#fn-getlightcookieatlasuvrect-l49) |
| Function | `GetLightCookieLightType` | 58 | [go](#fn-getlightcookielighttype-l58) |
| Function | `IsMainLightCookieTextureRGBFormat` | 67 | [go](#fn-ismainlightcookietexturergbformat-l67) |
| Function | `IsMainLightCookieTextureAlphaFormat` | 72 | [go](#fn-ismainlightcookietexturealphaformat-l72) |
| Function | `IsAdditionalLightsCookieAtlasTextureRGBFormat` | 77 | [go](#fn-isadditionallightscookieatlastexturergbformat-l77) |
| Function | `IsAdditionalLightsCookieAtlasTextureAlphaFormat` | 82 | [go](#fn-isadditionallightscookieatlastexturealphaformat-l82) |
| Function | `SampleMainLightCookieTexture` | 89 | [go](#fn-samplemainlightcookietexture-l89) |
| Function | `SampleAdditionalLightsCookieAtlasTexture` | 94 | [go](#fn-sampleadditionallightscookieatlastexture-l94) |
| Function | `IsMainLightCookieEnabled` | 101 | [go](#fn-ismainlightcookieenabled-l101) |
| Function | `IsLightCookieEnabled` | 106 | [go](#fn-islightcookieenabled-l106) |

## Definitions

<a id="mc-universal-light-cookie-input-included-l2"></a>
### Macro: `UNIVERSAL_LIGHT_COOKIE_INPUT_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_LIGHT_COOKIE_INPUT_INCLUDED`

<a id="fn-getlightcookieworldtolightmatrix-l40"></a>
### Function: `GetLightCookieWorldToLightMatrix`

- line: 40
- snippet: `float4x4 GetLightCookieWorldToLightMatrix(int lightIndex)`

<a id="fn-getlightcookieatlasuvrect-l49"></a>
### Function: `GetLightCookieAtlasUVRect`

- line: 49
- snippet: `float4 GetLightCookieAtlasUVRect(int lightIndex)`

<a id="fn-getlightcookielighttype-l58"></a>
### Function: `GetLightCookieLightType`

- line: 58
- snippet: `int GetLightCookieLightType(int lightIndex)`

<a id="fn-ismainlightcookietexturergbformat-l67"></a>
### Function: `IsMainLightCookieTextureRGBFormat`

- line: 67
- snippet: `bool IsMainLightCookieTextureRGBFormat()`

<a id="fn-ismainlightcookietexturealphaformat-l72"></a>
### Function: `IsMainLightCookieTextureAlphaFormat`

- line: 72
- snippet: `bool IsMainLightCookieTextureAlphaFormat()`

<a id="fn-isadditionallightscookieatlastexturergbformat-l77"></a>
### Function: `IsAdditionalLightsCookieAtlasTextureRGBFormat`

- line: 77
- snippet: `bool IsAdditionalLightsCookieAtlasTextureRGBFormat()`

<a id="fn-isadditionallightscookieatlastexturealphaformat-l82"></a>
### Function: `IsAdditionalLightsCookieAtlasTextureAlphaFormat`

- line: 82
- snippet: `bool IsAdditionalLightsCookieAtlasTextureAlphaFormat()`

<a id="fn-samplemainlightcookietexture-l89"></a>
### Function: `SampleMainLightCookieTexture`

- line: 89
- snippet: `real4 SampleMainLightCookieTexture(float2 uv)`

<a id="fn-sampleadditionallightscookieatlastexture-l94"></a>
### Function: `SampleAdditionalLightsCookieAtlasTexture`

- line: 94
- snippet: `real4 SampleAdditionalLightsCookieAtlasTexture(float2 uv)`

<a id="fn-ismainlightcookieenabled-l101"></a>
### Function: `IsMainLightCookieEnabled`

- line: 101
- snippet: `bool IsMainLightCookieEnabled()`

<a id="fn-islightcookieenabled-l106"></a>
### Function: `IsLightCookieEnabled`

- line: 106
- snippet: `bool IsLightCookieEnabled(int lightBufferIndex)`

## Code

```hlsl
#ifndef UNIVERSAL_LIGHT_COOKIE_INPUT_INCLUDED
#define UNIVERSAL_LIGHT_COOKIE_INPUT_INCLUDED

#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/GlobalSamplers.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/LightCookie/LightCookieTypes.hlsl"

// Textures
TEXTURE2D(_MainLightCookieTexture);
TEXTURE2D(_AdditionalLightsCookieAtlasTexture);

// Samplers
SAMPLER(sampler_MainLightCookieTexture);

// Buffers
// GLES3 causes a performance regression in some devices when using CBUFFER.
#ifndef LIGHT_SHADOWS_NO_CBUFFER
CBUFFER_START(LightCookies)
#endif
    float4x4 _MainLightWorldToLight;
    float _AdditionalLightsCookieEnableBits[(MAX_VISIBLE_LIGHTS + 31) / 32];
    float _MainLightCookieTextureFormat;
    float _AdditionalLightsCookieAtlasTextureFormat;
#if !USE_STRUCTURED_BUFFER_FOR_LIGHT_DATA
    float4x4 _AdditionalLightsWorldToLights[MAX_VISIBLE_LIGHTS];
    float4 _AdditionalLightsCookieAtlasUVRects[MAX_VISIBLE_LIGHTS]; // (xy: uv size, zw: uv offset)
    float _AdditionalLightsLightTypes[MAX_VISIBLE_LIGHTS];
#endif
#ifndef LIGHT_SHADOWS_NO_CBUFFER
CBUFFER_END
#endif

#if USE_STRUCTURED_BUFFER_FOR_LIGHT_DATA
    StructuredBuffer<float4x4> _AdditionalLightsWorldToLightBuffer;
    StructuredBuffer<float4>   _AdditionalLightsCookieAtlasUVRectBuffer; // UV rect into light cookie atlas (xy: uv offset, zw: uv size)
    StructuredBuffer<float>    _AdditionalLightsLightTypeBuffer;
#endif

// Data Getters

float4x4 GetLightCookieWorldToLightMatrix(int lightIndex)
{
    #if USE_STRUCTURED_BUFFER_FOR_LIGHT_DATA
        return _AdditionalLightsWorldToLightBuffer[lightIndex];
    #else
        return _AdditionalLightsWorldToLights[lightIndex];
    #endif
}

float4 GetLightCookieAtlasUVRect(int lightIndex)
{
    #if USE_STRUCTURED_BUFFER_FOR_LIGHT_DATA
        return _AdditionalLightsCookieAtlasUVRectBuffer[lightIndex];
    #else
        return _AdditionalLightsCookieAtlasUVRects[lightIndex];
    #endif
}

int GetLightCookieLightType(int lightIndex)
{
    #if USE_STRUCTURED_BUFFER_FOR_LIGHT_DATA
        return _AdditionalLightsLightTypeBuffer[lightIndex];
    #else
        return _AdditionalLightsLightTypes[lightIndex];
    #endif
}

bool IsMainLightCookieTextureRGBFormat()
{
    return _MainLightCookieTextureFormat == URP_LIGHT_COOKIE_FORMAT_RGB;
}

bool IsMainLightCookieTextureAlphaFormat()
{
    return _MainLightCookieTextureFormat == URP_LIGHT_COOKIE_FORMAT_ALPHA;
}

bool IsAdditionalLightsCookieAtlasTextureRGBFormat()
{
    return _AdditionalLightsCookieAtlasTextureFormat == URP_LIGHT_COOKIE_FORMAT_RGB;
}

bool IsAdditionalLightsCookieAtlasTextureAlphaFormat()
{
    return _AdditionalLightsCookieAtlasTextureFormat == URP_LIGHT_COOKIE_FORMAT_ALPHA;
}

// Sampling

real4 SampleMainLightCookieTexture(float2 uv)
{
    return SAMPLE_TEXTURE2D(_MainLightCookieTexture, sampler_MainLightCookieTexture, uv);
}

real4 SampleAdditionalLightsCookieAtlasTexture(float2 uv)
{
    // No mipmap support
    return SAMPLE_TEXTURE2D_LOD(_AdditionalLightsCookieAtlasTexture, sampler_LinearClamp, uv, 0);
}

// Helpers
bool IsMainLightCookieEnabled()
{
    return _MainLightCookieTextureFormat != URP_LIGHT_COOKIE_FORMAT_NONE;
}

bool IsLightCookieEnabled(int lightBufferIndex)
{
#if 0
    float4 uvRect = GetLightCookieAtlasUVRect(lightBufferIndex);
    return any(uvRect != 0);
#else
    // 2^5 == 32, bit mask for a float/uint.
    uint elemIndex = ((uint)lightBufferIndex) >> 5;
    uint bitOffset = (uint)lightBufferIndex & ((1 << 5) - 1);

    #if USE_STRUCTURED_BUFFER_FOR_LIGHT_DATA
        uint elem = asuint(_AdditionalLightsCookieEnableBitsBuffer[elemIndex]);
    #else
        uint elem = asuint(_AdditionalLightsCookieEnableBits[elemIndex]);
    #endif

    return (elem & (1u << bitOffset)) != 0u;
#endif
}

#endif //UNIVERSAL_LIGHT_COOKIE_INPUT_INCLUDED
```
