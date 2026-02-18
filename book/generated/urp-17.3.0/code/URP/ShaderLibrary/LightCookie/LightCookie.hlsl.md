---
title: "(Generated Code) <URP>/ShaderLibrary/LightCookie/LightCookie.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/LightCookie/LightCookie.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 117
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_LIGHT_COOKIE_INCLUDED` | 2 | [go](#mc-universal-light-cookie-included-l2) |
| Macro | `REQUIRES_WORLD_SPACE_POS_INTERPOLATOR` | 11 | [go](#mc-requires-world-space-pos-interpolator-l11) |
| Function | `ComputeLightCookieUVDirectional` | 16 | [go](#fn-computelightcookieuvdirectional-l16) |
| Function | `ComputeLightCookieUVSpot` | 38 | [go](#fn-computelightcookieuvspot-l38) |
| Function | `ComputeLightCookieUVPoint` | 53 | [go](#fn-computelightcookieuvpoint-l53) |
| Function | `SampleMainLightCookie` | 71 | [go](#fn-samplemainlightcookie-l71) |
| Function | `SampleAdditionalLightCookie` | 84 | [go](#fn-sampleadditionallightcookie-l84) |
| Function | `if` | 101 | [go](#fn-if-l101) |

## Definitions

<a id="mc-universal-light-cookie-included-l2"></a>
### Macro: `UNIVERSAL_LIGHT_COOKIE_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_LIGHT_COOKIE_INCLUDED`

<a id="mc-requires-world-space-pos-interpolator-l11"></a>
### Macro: `REQUIRES_WORLD_SPACE_POS_INTERPOLATOR`

- line: 11
- snippet: `#define REQUIRES_WORLD_SPACE_POS_INTERPOLATOR 1`

<a id="fn-computelightcookieuvdirectional-l16"></a>
### Function: `ComputeLightCookieUVDirectional`

- line: 16
- snippet: `float2 ComputeLightCookieUVDirectional(float4x4 worldToLight, float3 samplePositionWS, float4 atlasUVRect, uint2 uvWrap)`

<a id="fn-computelightcookieuvspot-l38"></a>
### Function: `ComputeLightCookieUVSpot`

- line: 38
- snippet: `float2 ComputeLightCookieUVSpot(float4x4 worldToLightPerspective, float3 samplePositionWS, float4 atlasUVRect)`

<a id="fn-computelightcookieuvpoint-l53"></a>
### Function: `ComputeLightCookieUVPoint`

- line: 53
- snippet: `float2 ComputeLightCookieUVPoint(float4x4 worldToLight, float3 samplePositionWS, float4 atlasUVRect)`

<a id="fn-samplemainlightcookie-l71"></a>
### Function: `SampleMainLightCookie`

- line: 71
- snippet: `real3 SampleMainLightCookie(float3 samplePositionWS)`

<a id="fn-sampleadditionallightcookie-l84"></a>
### Function: `SampleAdditionalLightCookie`

- line: 84
- snippet: `real3 SampleAdditionalLightCookie(int perObjectLightIndex, float3 samplePositionWS)`

<a id="fn-if-l101"></a>
### Function: `if`

- line: 101
- snippet: `else if(isDirectional)`

## Code

```hlsl
#ifndef UNIVERSAL_LIGHT_COOKIE_INCLUDED
#define UNIVERSAL_LIGHT_COOKIE_INCLUDED

// Includes
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Input.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/LightCookie/LightCookieInput.hlsl"

#if defined(_LIGHT_COOKIES)
    #ifndef REQUIRES_WORLD_SPACE_POS_INTERPOLATOR
        #define REQUIRES_WORLD_SPACE_POS_INTERPOLATOR 1
    #endif
#endif


float2 ComputeLightCookieUVDirectional(float4x4 worldToLight, float3 samplePositionWS, float4 atlasUVRect, uint2 uvWrap)
{
    // Translate and rotate 'positionWS' into the light space.
    // Project point to light "view" plane, i.e. discard Z.
    float2 positionLS = mul(worldToLight, float4(samplePositionWS, 1)).xy;

    // Remap [-1, 1] to [0, 1]
    // (implies the transform has ortho projection mapping world space box to [-1, 1])
    float2 positionUV = positionLS * 0.5 + 0.5;

    // Tile texture for cookie in repeat mode
    positionUV.x = (uvWrap.x == URP_TEXTURE_WRAP_MODE_REPEAT) ? frac(positionUV.x) : positionUV.x;
    positionUV.y = (uvWrap.y == URP_TEXTURE_WRAP_MODE_REPEAT) ? frac(positionUV.y) : positionUV.y;
    positionUV.x = (uvWrap.x == URP_TEXTURE_WRAP_MODE_CLAMP)  ? saturate(positionUV.x) : positionUV.x;
    positionUV.y = (uvWrap.y == URP_TEXTURE_WRAP_MODE_CLAMP)  ? saturate(positionUV.y) : positionUV.y;

    // Remap to atlas texture
    float2 positionAtlasUV = atlasUVRect.xy * float2(positionUV) + atlasUVRect.zw;

    return positionAtlasUV;
}

float2 ComputeLightCookieUVSpot(float4x4 worldToLightPerspective, float3 samplePositionWS, float4 atlasUVRect)
{
    // Translate, rotate and project 'positionWS' into the light clip space.
    float4 positionCS   = mul(worldToLightPerspective, float4(samplePositionWS, 1));
    float2 positionNDC  = positionCS.xy / positionCS.w;

    // Remap NDC to the texture coordinates, from NDC [-1, 1]^2 to [0, 1]^2.
    float2 positionUV = saturate(positionNDC * 0.5 + 0.5);

    // Remap into rect in the atlas texture
    float2 positionAtlasUV = atlasUVRect.xy * float2(positionUV) + atlasUVRect.zw;

    return positionAtlasUV;
}

float2 ComputeLightCookieUVPoint(float4x4 worldToLight, float3 samplePositionWS, float4 atlasUVRect)
{
    // Translate and rotate 'positionWS' into the light space.
    float4 positionLS  = mul(worldToLight, float4(samplePositionWS, 1));

    float3 sampleDirLS = normalize(positionLS.xyz / positionLS.w);

    // Project direction to Octahederal quad UV.
    float2 positionUV = saturate(PackNormalOctQuadEncode(sampleDirLS) * 0.5 + 0.5);

    // Remap to atlas texture
    float2 positionAtlasUV = atlasUVRect.xy * float2(positionUV) + atlasUVRect.zw;

    return positionAtlasUV;
}



real3 SampleMainLightCookie(float3 samplePositionWS)
{
    if(!IsMainLightCookieEnabled())
        return real3(1,1,1);

    float2 uv = ComputeLightCookieUVDirectional(_MainLightWorldToLight, samplePositionWS, float4(1, 1, 0, 0), URP_TEXTURE_WRAP_MODE_NONE);
    real4 color = SampleMainLightCookieTexture(uv);

    return IsMainLightCookieTextureRGBFormat() ? color.rgb
             : IsMainLightCookieTextureAlphaFormat() ? color.aaa
             : color.rrr;
}

real3 SampleAdditionalLightCookie(int perObjectLightIndex, float3 samplePositionWS)
{
    if(!IsLightCookieEnabled(perObjectLightIndex))
        return real3(1,1,1);

    int lightType     = GetLightCookieLightType(perObjectLightIndex);
    int isSpot        = lightType == URP_LIGHT_TYPE_SPOT;
    int isDirectional = lightType == URP_LIGHT_TYPE_DIRECTIONAL;

    float4x4 worldToLight = GetLightCookieWorldToLightMatrix(perObjectLightIndex);
    float4 uvRect = GetLightCookieAtlasUVRect(perObjectLightIndex);

    float2 uv;
    if(isSpot)
    {
        uv = ComputeLightCookieUVSpot(worldToLight, samplePositionWS, uvRect);
    }
    else if(isDirectional)
    {
        uv = ComputeLightCookieUVDirectional(worldToLight, samplePositionWS, uvRect, URP_TEXTURE_WRAP_MODE_REPEAT);
    }
    else
    {
        uv = ComputeLightCookieUVPoint(worldToLight, samplePositionWS, uvRect);
    }

    real4 color = SampleAdditionalLightsCookieAtlasTexture(uv);

    return IsAdditionalLightsCookieAtlasTextureRGBFormat() ? color.rgb
            : IsAdditionalLightsCookieAtlasTextureAlphaFormat() ? color.aaa
            : color.rrr;
}

#endif //UNIVERSAL_LIGHT_COOKIE_INCLUDED
```
