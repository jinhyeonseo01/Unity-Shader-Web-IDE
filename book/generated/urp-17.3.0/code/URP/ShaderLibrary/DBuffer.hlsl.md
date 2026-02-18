---
title: "(Generated Code) <URP>/ShaderLibrary/DBuffer.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/DBuffer.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 213
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_DBUFFER_INCLUDED` | 2 | [go](#mc-universal-dbuffer-included-l2) |
| Macro | `_DBUFFER` | 11 | [go](#mc-dbuffer-l11) |
| Macro | `DBufferType0` | 14 | [go](#mc-dbuffertype0-l14) |
| Macro | `DBufferType1` | 15 | [go](#mc-dbuffertype1-l15) |
| Macro | `DBufferType2` | 16 | [go](#mc-dbuffertype2-l16) |
| Macro | `OUTPUT_DBUFFER` | 20 | [go](#mc-output-dbuffer-l20) |
| Macro | `DECLARE_DBUFFER_TEXTURE` | 25 | [go](#mc-declare-dbuffer-texture-l25) |
| Macro | `FETCH_DBUFFER` | 30 | [go](#mc-fetch-dbuffer-l30) |
| Macro | `ENCODE_INTO_DBUFFER` | 35 | [go](#mc-encode-into-dbuffer-l35) |
| Macro | `DECODE_FROM_DBUFFER` | 36 | [go](#mc-decode-from-dbuffer-l36) |
| Macro | `OUTPUT_DBUFFER` | 40 | [go](#mc-output-dbuffer-l40) |
| Macro | `DECLARE_DBUFFER_TEXTURE` | 44 | [go](#mc-declare-dbuffer-texture-l44) |
| Macro | `FETCH_DBUFFER` | 48 | [go](#mc-fetch-dbuffer-l48) |
| Macro | `ENCODE_INTO_DBUFFER` | 52 | [go](#mc-encode-into-dbuffer-l52) |
| Macro | `DECODE_FROM_DBUFFER` | 53 | [go](#mc-decode-from-dbuffer-l53) |
| Macro | `OUTPUT_DBUFFER` | 58 | [go](#mc-output-dbuffer-l58) |
| Macro | `DECLARE_DBUFFER_TEXTURE` | 61 | [go](#mc-declare-dbuffer-texture-l61) |
| Macro | `FETCH_DBUFFER` | 64 | [go](#mc-fetch-dbuffer-l64) |
| Macro | `ENCODE_INTO_DBUFFER` | 67 | [go](#mc-encode-into-dbuffer-l67) |
| Macro | `DECODE_FROM_DBUFFER` | 68 | [go](#mc-decode-from-dbuffer-l68) |
| Function | `EncodeIntoDBuffer` | 72 | [go](#fn-encodeintodbuffer-l72) |
| Function | `DecodeFromDBuffer` | 91 | [go](#fn-decodefromdbuffer-l91) |
| Function | `ApplyDecal` | 120 | [go](#fn-applydecal-l120) |
| Function | `ApplyDecalToBaseColor` | 163 | [go](#fn-applydecaltobasecolor-l163) |
| Function | `ApplyDecalToBaseColorAndNormal` | 176 | [go](#fn-applydecaltobasecolorandnormal-l176) |
| Function | `ApplyDecalToSurfaceData` | 191 | [go](#fn-applydecaltosurfacedata-l191) |

## Definitions

<a id="mc-universal-dbuffer-included-l2"></a>
### Macro: `UNIVERSAL_DBUFFER_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_DBUFFER_INCLUDED`

<a id="mc-dbuffer-l11"></a>
### Macro: `_DBUFFER`

- line: 11
- snippet: `#define _DBUFFER`

<a id="mc-dbuffertype0-l14"></a>
### Macro: `DBufferType0`

- line: 14
- snippet: `#define DBufferType0 half4`

<a id="mc-dbuffertype1-l15"></a>
### Macro: `DBufferType1`

- line: 15
- snippet: `#define DBufferType1 half4`

<a id="mc-dbuffertype2-l16"></a>
### Macro: `DBufferType2`

- line: 16
- snippet: `#define DBufferType2 half4`

<a id="mc-output-dbuffer-l20"></a>
### Macro: `OUTPUT_DBUFFER`

- line: 20
- snippet: `#define OUTPUT_DBUFFER(NAME)                            \`

<a id="mc-declare-dbuffer-texture-l25"></a>
### Macro: `DECLARE_DBUFFER_TEXTURE`

- line: 25
- snippet: `#define DECLARE_DBUFFER_TEXTURE(NAME)            \`

<a id="mc-fetch-dbuffer-l30"></a>
### Macro: `FETCH_DBUFFER`

- line: 30
- snippet: `#define FETCH_DBUFFER(NAME, TEX, unCoord2)                                              \`

<a id="mc-encode-into-dbuffer-l35"></a>
### Macro: `ENCODE_INTO_DBUFFER`

- line: 35
- snippet: `#define ENCODE_INTO_DBUFFER(DECAL_SURFACE_DATA, NAME) EncodeIntoDBuffer(DECAL_SURFACE_DATA, MERGE_NAME(NAME,0), MERGE_NAME(NAME,1), MERGE_NAME(NAME,2))`

<a id="mc-decode-from-dbuffer-l36"></a>
### Macro: `DECODE_FROM_DBUFFER`

- line: 36
- snippet: `#define DECODE_FROM_DBUFFER(NAME, DECAL_SURFACE_DATA) DecodeFromDBuffer(MERGE_NAME(NAME,0), MERGE_NAME(NAME,1), MERGE_NAME(NAME,2), DECAL_SURFACE_DATA)`

<a id="mc-output-dbuffer-l40"></a>
### Macro: `OUTPUT_DBUFFER`

- line: 40
- snippet: `#define OUTPUT_DBUFFER(NAME)                            \`

<a id="mc-declare-dbuffer-texture-l44"></a>
### Macro: `DECLARE_DBUFFER_TEXTURE`

- line: 44
- snippet: `#define DECLARE_DBUFFER_TEXTURE(NAME)       \`

<a id="mc-fetch-dbuffer-l48"></a>
### Macro: `FETCH_DBUFFER`

- line: 48
- snippet: `#define FETCH_DBUFFER(NAME, TEX, unCoord2)                                              \`

<a id="mc-encode-into-dbuffer-l52"></a>
### Macro: `ENCODE_INTO_DBUFFER`

- line: 52
- snippet: `#define ENCODE_INTO_DBUFFER(DECAL_SURFACE_DATA, NAME) EncodeIntoDBuffer(DECAL_SURFACE_DATA, MERGE_NAME(NAME,0), MERGE_NAME(NAME,1))`

<a id="mc-decode-from-dbuffer-l53"></a>
### Macro: `DECODE_FROM_DBUFFER`

- line: 53
- snippet: `#define DECODE_FROM_DBUFFER(NAME, DECAL_SURFACE_DATA) DecodeFromDBuffer(MERGE_NAME(NAME,0), MERGE_NAME(NAME,1), DECAL_SURFACE_DATA)`

<a id="mc-output-dbuffer-l58"></a>
### Macro: `OUTPUT_DBUFFER`

- line: 58
- snippet: `#define OUTPUT_DBUFFER(NAME)                            \`

<a id="mc-declare-dbuffer-texture-l61"></a>
### Macro: `DECLARE_DBUFFER_TEXTURE`

- line: 61
- snippet: `#define DECLARE_DBUFFER_TEXTURE(NAME)       \`

<a id="mc-fetch-dbuffer-l64"></a>
### Macro: `FETCH_DBUFFER`

- line: 64
- snippet: `#define FETCH_DBUFFER(NAME, TEX, unCoord2)                                              \`

<a id="mc-encode-into-dbuffer-l67"></a>
### Macro: `ENCODE_INTO_DBUFFER`

- line: 67
- snippet: `#define ENCODE_INTO_DBUFFER(DECAL_SURFACE_DATA, NAME) EncodeIntoDBuffer(DECAL_SURFACE_DATA, MERGE_NAME(NAME,0))`

<a id="mc-decode-from-dbuffer-l68"></a>
### Macro: `DECODE_FROM_DBUFFER`

- line: 68
- snippet: `#define DECODE_FROM_DBUFFER(NAME, DECAL_SURFACE_DATA) DecodeFromDBuffer(MERGE_NAME(NAME,0), DECAL_SURFACE_DATA)`

<a id="fn-encodeintodbuffer-l72"></a>
### Function: `EncodeIntoDBuffer`

- line: 72
- snippet: `void EncodeIntoDBuffer(DecalSurfaceData surfaceData , out DBufferType0 outDBuffer0 #if defined(_DBUFFER_MRT2) || defined(_DBUFFER_MRT3) , out DBufferType1 outDBuffer1 #endif #if defined(_DBUFFER_MRT3) , out DBufferType2 outDBuffer2 #endif )`

<a id="fn-decodefromdbuffer-l91"></a>
### Function: `DecodeFromDBuffer`

- line: 91
- snippet: `void DecodeFromDBuffer( DBufferType0 inDBuffer0 #if defined(_DBUFFER_MRT2) || defined(_DBUFFER_MRT3) , DBufferType1 inDBuffer1 #endif #if defined(_DBUFFER_MRT3) || defined(DECALS_4RT) , DBufferType2 inDBuffer2 #endif , out DecalSurfaceData surfaceData )`

<a id="fn-applydecal-l120"></a>
### Function: `ApplyDecal`

- line: 120
- snippet: `void ApplyDecal(float4 positionCS, inout half3 baseColor, inout half3 specularColor, inout half3 normalWS, inout half metallic, inout half occlusion, inout half smoothness)`

<a id="fn-applydecaltobasecolor-l163"></a>
### Function: `ApplyDecalToBaseColor`

- line: 163
- snippet: `void ApplyDecalToBaseColor(float4 positionCS, inout half3 baseColor)`

<a id="fn-applydecaltobasecolorandnormal-l176"></a>
### Function: `ApplyDecalToBaseColorAndNormal`

- line: 176
- snippet: `void ApplyDecalToBaseColorAndNormal(float4 positionCS, inout half3 baseColor, inout half3 normalWS)`

<a id="fn-applydecaltosurfacedata-l191"></a>
### Function: `ApplyDecalToSurfaceData`

- line: 191
- snippet: `void ApplyDecalToSurfaceData(float4 positionCS, inout SurfaceData surfaceData, inout InputData inputData)`

## Code

```hlsl
#ifndef UNIVERSAL_DBUFFER_INCLUDED
#define UNIVERSAL_DBUFFER_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceData.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Input.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DecalInput.hlsl"


#if (defined(_DBUFFER_MRT1) || defined(_DBUFFER_MRT2) || defined(_DBUFFER_MRT3)) && !defined(_SURFACE_TYPE_TRANSPARENT)
#define _DBUFFER
#endif

#define DBufferType0 half4
#define DBufferType1 half4
#define DBufferType2 half4

#if defined(_DBUFFER_MRT3)

#define OUTPUT_DBUFFER(NAME)                            \
    out DBufferType0 MERGE_NAME(NAME, 0) : SV_Target0,  \
    out DBufferType1 MERGE_NAME(NAME, 1) : SV_Target1,  \
    out DBufferType2 MERGE_NAME(NAME, 2) : SV_Target2

#define DECLARE_DBUFFER_TEXTURE(NAME)            \
    TEXTURE2D_X_HALF(MERGE_NAME(NAME, 0));       \
    TEXTURE2D_X_HALF(MERGE_NAME(NAME, 1));       \
    TEXTURE2D_X_HALF(MERGE_NAME(NAME, 2));

#define FETCH_DBUFFER(NAME, TEX, unCoord2)                                              \
    DBufferType0 MERGE_NAME(NAME, 0) = LOAD_TEXTURE2D_X(MERGE_NAME(TEX, 0), unCoord2);  \
    DBufferType1 MERGE_NAME(NAME, 1) = LOAD_TEXTURE2D_X(MERGE_NAME(TEX, 1), unCoord2);  \
    DBufferType2 MERGE_NAME(NAME, 2) = LOAD_TEXTURE2D_X(MERGE_NAME(TEX, 2), unCoord2);

#define ENCODE_INTO_DBUFFER(DECAL_SURFACE_DATA, NAME) EncodeIntoDBuffer(DECAL_SURFACE_DATA, MERGE_NAME(NAME,0), MERGE_NAME(NAME,1), MERGE_NAME(NAME,2))
#define DECODE_FROM_DBUFFER(NAME, DECAL_SURFACE_DATA) DecodeFromDBuffer(MERGE_NAME(NAME,0), MERGE_NAME(NAME,1), MERGE_NAME(NAME,2), DECAL_SURFACE_DATA)

#elif defined(_DBUFFER_MRT2)

#define OUTPUT_DBUFFER(NAME)                            \
    out DBufferType0 MERGE_NAME(NAME, 0) : SV_Target0,  \
    out DBufferType1 MERGE_NAME(NAME, 1) : SV_Target1

#define DECLARE_DBUFFER_TEXTURE(NAME)       \
    TEXTURE2D_X_HALF(MERGE_NAME(NAME, 0));  \
    TEXTURE2D_X_HALF(MERGE_NAME(NAME, 1));

#define FETCH_DBUFFER(NAME, TEX, unCoord2)                                              \
    DBufferType0 MERGE_NAME(NAME, 0) = LOAD_TEXTURE2D_X(MERGE_NAME(TEX, 0), unCoord2);  \
    DBufferType1 MERGE_NAME(NAME, 1) = LOAD_TEXTURE2D_X(MERGE_NAME(TEX, 1), unCoord2);

#define ENCODE_INTO_DBUFFER(DECAL_SURFACE_DATA, NAME) EncodeIntoDBuffer(DECAL_SURFACE_DATA, MERGE_NAME(NAME,0), MERGE_NAME(NAME,1))
#define DECODE_FROM_DBUFFER(NAME, DECAL_SURFACE_DATA) DecodeFromDBuffer(MERGE_NAME(NAME,0), MERGE_NAME(NAME,1), DECAL_SURFACE_DATA)


#else

#define OUTPUT_DBUFFER(NAME)                            \
    out DBufferType0 MERGE_NAME(NAME, 0) : SV_Target0

#define DECLARE_DBUFFER_TEXTURE(NAME)       \
    TEXTURE2D_X_HALF(MERGE_NAME(NAME, 0));

#define FETCH_DBUFFER(NAME, TEX, unCoord2)                                              \
    DBufferType0 MERGE_NAME(NAME, 0) = LOAD_TEXTURE2D_X(MERGE_NAME(TEX, 0), unCoord2);

#define ENCODE_INTO_DBUFFER(DECAL_SURFACE_DATA, NAME) EncodeIntoDBuffer(DECAL_SURFACE_DATA, MERGE_NAME(NAME,0))
#define DECODE_FROM_DBUFFER(NAME, DECAL_SURFACE_DATA) DecodeFromDBuffer(MERGE_NAME(NAME,0), DECAL_SURFACE_DATA)

#endif

void EncodeIntoDBuffer(DecalSurfaceData surfaceData
    , out DBufferType0 outDBuffer0
#if defined(_DBUFFER_MRT2) || defined(_DBUFFER_MRT3)
    , out DBufferType1 outDBuffer1
#endif
#if defined(_DBUFFER_MRT3)
    , out DBufferType2 outDBuffer2
#endif
)
{
    outDBuffer0 = surfaceData.baseColor;
#if defined(_DBUFFER_MRT2) || defined(_DBUFFER_MRT3)
    outDBuffer1 = half4(surfaceData.normalWS.xyz * 0.5 + 0.5, surfaceData.normalWS.w);
#endif
#if defined(_DBUFFER_MRT3)
    outDBuffer2 = half4(surfaceData.metallic, surfaceData.occlusion, surfaceData.smoothness, surfaceData.MAOSAlpha);
#endif
}

void DecodeFromDBuffer(
    DBufferType0 inDBuffer0
#if defined(_DBUFFER_MRT2) || defined(_DBUFFER_MRT3)
    , DBufferType1 inDBuffer1
#endif
#if defined(_DBUFFER_MRT3) || defined(DECALS_4RT)
    , DBufferType2 inDBuffer2
#endif
    , out DecalSurfaceData surfaceData
)
{
    ZERO_INITIALIZE(DecalSurfaceData, surfaceData);
    surfaceData.baseColor = inDBuffer0;
#if defined(_DBUFFER_MRT2) || defined(_DBUFFER_MRT3)
    // Use (254.0 / 255.0) instead of 0.5 to allow to encode 0 perfectly (encode as 127)
    // Range goes from -0.99607 to 1.0039
    surfaceData.normalWS.xyz = inDBuffer1.xyz * 2.0 - (254.0 / 255.0);
    surfaceData.normalWS.w = inDBuffer1.w;
#endif
#if defined(_DBUFFER_MRT3)
    surfaceData.metallic = inDBuffer2.x;
    surfaceData.occlusion = inDBuffer2.y;
    surfaceData.smoothness = inDBuffer2.z;
    surfaceData.MAOSAlpha = inDBuffer2.w;
#endif
}

DECLARE_DBUFFER_TEXTURE(_DBufferTexture);

void ApplyDecal(float4 positionCS,
    inout half3 baseColor,
    inout half3 specularColor,
    inout half3 normalWS,
    inout half metallic,
    inout half occlusion,
    inout half smoothness)
{
    FETCH_DBUFFER(DBuffer, _DBufferTexture, int2(positionCS.xy));

    DecalSurfaceData decalSurfaceData;
    DECODE_FROM_DBUFFER(DBuffer, decalSurfaceData);

    // using alpha compositing https://developer.nvidia.com/gpugems/GPUGems3/gpugems3_ch23.html, mean weight of 1 is neutral

    // Note: We only test weight (i.e decalSurfaceData.xxx.w is < 1.0) if it can save something
    baseColor.xyz = baseColor.xyz * decalSurfaceData.baseColor.w + decalSurfaceData.baseColor.xyz;

#if defined(_DBUFFER_MRT2) || defined(_DBUFFER_MRT3)
    // Always test the normal as we can have decompression artifact
    if (decalSurfaceData.normalWS.w < 1.0)
    {
        normalWS.xyz = SafeNormalize(normalWS.xyz * decalSurfaceData.normalWS.w + decalSurfaceData.normalWS.xyz);
    }
#endif

#if defined(_DBUFFER_MRT3)
#ifdef _SPECULAR_SETUP
    if (decalSurfaceData.MAOSAlpha.x < 1.0)
    {
        half3 decalSpecularColor = ComputeFresnel0((decalSurfaceData.baseColor.w < 1.0) ? decalSurfaceData.baseColor.xyz : half3(1.0, 1.0, 1.0), decalSurfaceData.metallic, DEFAULT_SPECULAR_VALUE);
        specularColor = specularColor * decalSurfaceData.MAOSAlpha + decalSpecularColor * (1.0f - decalSurfaceData.MAOSAlpha);
    }
#else
    metallic = metallic * decalSurfaceData.MAOSAlpha + decalSurfaceData.metallic;
#endif

    occlusion = occlusion * decalSurfaceData.MAOSAlpha + decalSurfaceData.occlusion;

    smoothness = smoothness * decalSurfaceData.MAOSAlpha + decalSurfaceData.smoothness;
#endif
}

void ApplyDecalToBaseColor(float4 positionCS, inout half3 baseColor)
{
    FETCH_DBUFFER(DBuffer, _DBufferTexture, int2(positionCS.xy));

    DecalSurfaceData decalSurfaceData;
    DECODE_FROM_DBUFFER(DBuffer, decalSurfaceData);

    // using alpha compositing https://developer.nvidia.com/gpugems/GPUGems3/gpugems3_ch23.html, mean weight of 1 is neutral

    // Note: We only test weight (i.e decalSurfaceData.xxx.w is < 1.0) if it can save something
    baseColor.xyz = baseColor.xyz * decalSurfaceData.baseColor.w + decalSurfaceData.baseColor.xyz;
}

void ApplyDecalToBaseColorAndNormal(float4 positionCS, inout half3 baseColor, inout half3 normalWS)
{
    half3 specular = 0;
    half metallic = 0;
    half occlusion = 0;
    half smoothness = 0;
    ApplyDecal(positionCS,
        baseColor,
        specular,
        normalWS,
        metallic,
        occlusion,
        smoothness);
}

void ApplyDecalToSurfaceData(float4 positionCS, inout SurfaceData surfaceData, inout InputData inputData)
{
#ifdef _SPECULAR_SETUP
    half metallic = 0;
    ApplyDecal(positionCS,
        surfaceData.albedo,
        surfaceData.specular,
        inputData.normalWS,
        metallic,
        surfaceData.occlusion,
        surfaceData.smoothness);
#else
    half3 specular = 0;
    ApplyDecal(positionCS,
        surfaceData.albedo,
        specular,
        inputData.normalWS,
        surfaceData.metallic,
        surfaceData.occlusion,
        surfaceData.smoothness);
#endif
}
#endif // UNIVERSAL_DBUFFER_INCLUDED
```
