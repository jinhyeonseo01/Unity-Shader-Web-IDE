---
title: "(Generated Code) <URP>/ShaderLibrary/UnityGBuffer.deprecated.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/UnityGBuffer.deprecated.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 158
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_GBUFFERUTIL_INCLUDED` | 3 | [go](#mc-universal-gbufferutil-included-l3) |
| Macro | `kLightingInvalid` | 8 | [go](#mc-klightinginvalid-l8) |
| Macro | `kLightingLit` | 11 | [go](#mc-klightinglit-l11) |
| Macro | `kLightingSimpleLit` | 14 | [go](#mc-klightingsimplelit-l14) |
| Macro | `DECL_SV_TARGET` | 16 | [go](#mc-decl-sv-target-l16) |
| Macro | `DECL_OPT_GBUFFER_TARGET` | 17 | [go](#mc-decl-opt-gbuffer-target-l17) |
| Struct | `FragmentOutput` | 20 | [go](#st-fragmentoutput-l20) |
| Function | `SurfaceDataToGbuffer` | 44 | [go](#fn-surfacedatatogbuffer-l44) |
| Function | `BRDFDataToGbuffer` | 50 | [go](#fn-brdfdatatogbuffer-l50) |
| Function | `SurfaceDataFromGbuffer` | 56 | [go](#fn-surfacedatafromgbuffer-l56) |
| Function | `BRDFDataFromGbuffer` | 77 | [go](#fn-brdfdatafromgbuffer-l77) |
| Function | `InputDataFromGbufferAndWorldPosition` | 115 | [go](#fn-inputdatafromgbufferandworldposition-l115) |
| Function | `PackMaterialFlags` | 135 | [go](#fn-packmaterialflags-l135) |
| Function | `UnpackMaterialFlags` | 141 | [go](#fn-unpackmaterialflags-l141) |
| Function | `PackNormal` | 147 | [go](#fn-packnormal-l147) |
| Function | `UnpackNormal` | 153 | [go](#fn-unpacknormal-l153) |

## Definitions

<a id="mc-universal-gbufferutil-included-l3"></a>
### Macro: `UNIVERSAL_GBUFFERUTIL_INCLUDED`

- line: 3
- snippet: `#define UNIVERSAL_GBUFFERUTIL_INCLUDED`

<a id="mc-klightinginvalid-l8"></a>
### Macro: `kLightingInvalid`

- line: 8
- snippet: `#define kLightingInvalid  -1`

<a id="mc-klightinglit-l11"></a>
### Macro: `kLightingLit`

- line: 11
- snippet: `#define kLightingLit       1`

<a id="mc-klightingsimplelit-l14"></a>
### Macro: `kLightingSimpleLit`

- line: 14
- snippet: `#define kLightingSimpleLit 2`

<a id="mc-decl-sv-target-l16"></a>
### Macro: `DECL_SV_TARGET`

- line: 16
- snippet: `#define DECL_SV_TARGET(idx) SV_Target##idx`

<a id="mc-decl-opt-gbuffer-target-l17"></a>
### Macro: `DECL_OPT_GBUFFER_TARGET`

- line: 17
- snippet: `#define DECL_OPT_GBUFFER_TARGET(type, name, idx) type name : DECL_SV_TARGET(GBUFFER_IDX_AFTER(idx))`

<a id="st-fragmentoutput-l20"></a>
### Struct: `FragmentOutput`

- line: 20
- snippet: `struct FragmentOutput`

<a id="fn-surfacedatatogbuffer-l44"></a>
### Function: `SurfaceDataToGbuffer`

- line: 44
- snippet: `GBufferFragOutput SurfaceDataToGbuffer(SurfaceData surfaceData, InputData inputData, half3 globalIllumination, int lightingMode)`

<a id="fn-brdfdatatogbuffer-l50"></a>
### Function: `BRDFDataToGbuffer`

- line: 50
- snippet: `GBufferFragOutput BRDFDataToGbuffer(BRDFData brdfData, InputData inputData, half smoothness, half3 globalIllumination, half occlusion = 1.0)`

<a id="fn-surfacedatafromgbuffer-l56"></a>
### Function: `SurfaceDataFromGbuffer`

- line: 56
- snippet: `SurfaceData SurfaceDataFromGbuffer(half4 gbuffer0, half4 gbuffer1, half4 gbuffer2, int lightingMode)`

<a id="fn-brdfdatafromgbuffer-l77"></a>
### Function: `BRDFDataFromGbuffer`

- line: 77
- snippet: `BRDFData BRDFDataFromGbuffer(half4 gbuffer0, half4 gbuffer1, half4 gbuffer2)`

<a id="fn-inputdatafromgbufferandworldposition-l115"></a>
### Function: `InputDataFromGbufferAndWorldPosition`

- line: 115
- snippet: `InputData InputDataFromGbufferAndWorldPosition(half4 gbuffer2, float3 wsPos)`

<a id="fn-packmaterialflags-l135"></a>
### Function: `PackMaterialFlags`

- line: 135
- snippet: `float PackMaterialFlags(uint materialFlags)`

<a id="fn-unpackmaterialflags-l141"></a>
### Function: `UnpackMaterialFlags`

- line: 141
- snippet: `uint UnpackMaterialFlags(float packedMaterialFlags)`

<a id="fn-packnormal-l147"></a>
### Function: `PackNormal`

- line: 147
- snippet: `half3 PackNormal(half3 n)`

<a id="fn-unpacknormal-l153"></a>
### Function: `UnpackNormal`

- line: 153
- snippet: `half3 UnpackNormal(half3 pn)`

## Code

```hlsl
// Deprecated. Include GBufferInput.hlsl or GBufferOutput.hlsl instead.
#ifndef UNIVERSAL_GBUFFERUTIL_INCLUDED
#define UNIVERSAL_GBUFFERUTIL_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferOutput.hlsl"

// Deprecated.
#define kLightingInvalid  -1

// Deprecated.
#define kLightingLit       1

// Deprecated.
#define kLightingSimpleLit 2

#define DECL_SV_TARGET(idx) SV_Target##idx
#define DECL_OPT_GBUFFER_TARGET(type, name, idx) type name : DECL_SV_TARGET(GBUFFER_IDX_AFTER(idx))

// Deprecated. Please upgrade your shaders to use GBufferFragOutput instead.
struct FragmentOutput
{
    half4 GBuffer0 : SV_Target0;
    half4 GBuffer1 : SV_Target1;
    half4 GBuffer2 : SV_Target2;
    half4 GBuffer3 : SV_Target3; // Camera color attachment

    #if defined(GBUFFER_FEATURE_DEPTH)
    DECL_OPT_GBUFFER_TARGET(float, GBuffer4, GBUFFER_IDX_R_DEPTH);
    #endif

    #if defined(GBUFFER_FEATURE_SHADOWMASK)
    DECL_OPT_GBUFFER_TARGET(half4, GBuffer5, GBUFFER_IDX_RGBA_SHADOWMASK);
    #endif

    #if defined(GBUFFER_FEATURE_RENDERING_LAYERS)
    DECL_OPT_GBUFFER_TARGET(half4, GBuffer6, GBUFFER_IDX_R_RENDERING_LAYERS);
    #endif
};

#undef DECL_SV_TARGET
#undef DECL_OPT_GBUFFER_TARGET

// Deprecated. Please upgrade your shaders to use PackGBuffersSurfaceData() instead.
GBufferFragOutput SurfaceDataToGbuffer(SurfaceData surfaceData, InputData inputData, half3 globalIllumination, int lightingMode)
{
    return PackGBuffersSurfaceData(surfaceData, inputData, globalIllumination);
}

// Deprecated. Please upgrade your shaders to use PackGBuffersBRDFData() instead.
GBufferFragOutput BRDFDataToGbuffer(BRDFData brdfData, InputData inputData, half smoothness, half3 globalIllumination, half occlusion = 1.0)
{
    return PackGBuffersBRDFData(brdfData, inputData, smoothness, globalIllumination, occlusion);
}

// Deprecated. Please upgrade your shaders to use UnpackGBuffers() & GBufferDataToSurfaceData() instead (include GBufferInput.hlsl).
SurfaceData SurfaceDataFromGbuffer(half4 gbuffer0, half4 gbuffer1, half4 gbuffer2, int lightingMode)
{
    SurfaceData surfaceData;

    surfaceData.albedo = gbuffer0.rgb;
    uint materialFlags = UnpackGBufferMaterialFlags(gbuffer0.a);
    surfaceData.occlusion = 1.0; // Not used by SimpleLit material.
    surfaceData.specular = gbuffer1.rgb;
    half smoothness = gbuffer2.a;

    surfaceData.metallic = 0.0; // Not used by SimpleLit material.
    surfaceData.alpha = 1.0; // gbuffer only contains opaque materials
    surfaceData.smoothness = smoothness;

    surfaceData.emission = (half3)0; // Note: this is not made available at lighting pass in this renderer - emission contribution is included (with GI) in the value GBuffer3.rgb, that is used as a renderTarget during lighting
    surfaceData.normalTS = (half3)0; // Note: does this normalTS member need to be in SurfaceData? It looks like an intermediate value

    return surfaceData;
}

// Deprecated. Please upgrade your shaders to use UnpackGBuffers() & GBufferDataToBRDFData() instead (include GBufferInput.hlsl).
BRDFData BRDFDataFromGbuffer(half4 gbuffer0, half4 gbuffer1, half4 gbuffer2)
{
    half3 albedo = gbuffer0.rgb;
    half3 specular = gbuffer1.rgb;
    uint materialFlags = UnpackGBufferMaterialFlags(gbuffer0.a);
    half smoothness = gbuffer2.a;

    BRDFData brdfData = (BRDFData)0;
    half alpha = half(1.0); // NOTE: alpha can get modfied, forward writes it out (_ALPHAPREMULTIPLY_ON).

    half3 brdfDiffuse;
    half3 brdfSpecular;
    half reflectivity;
    half oneMinusReflectivity;

    if ((materialFlags & kMaterialFlagSpecularSetup) != 0)
    {
        // Specular setup
        reflectivity = ReflectivitySpecular(specular);
        oneMinusReflectivity = half(1.0) - reflectivity;
        brdfDiffuse = albedo * oneMinusReflectivity;
        brdfSpecular = specular;
    }
    else
    {
        // Metallic setup
        reflectivity = specular.r;
        oneMinusReflectivity = 1.0 - reflectivity;
        half metallic = MetallicFromReflectivity(reflectivity);
        brdfDiffuse = albedo * oneMinusReflectivity;
        brdfSpecular = lerp(kDielectricSpec.rgb, albedo, metallic);
    }
    InitializeBRDFDataDirect(albedo, brdfDiffuse, brdfSpecular, reflectivity, oneMinusReflectivity, smoothness, alpha, brdfData);

    return brdfData;
}

// Deprecated.
InputData InputDataFromGbufferAndWorldPosition(half4 gbuffer2, float3 wsPos)
{
    InputData inputData = (InputData)0;

    inputData.positionWS = wsPos;
    inputData.normalWS = normalize(UnpackGBufferNormal(gbuffer2.xyz)); // normalize() is required because terrain shaders use additive blending for normals (not unit-length anymore)

    inputData.viewDirectionWS = GetWorldSpaceNormalizeViewDir(wsPos.xyz);

    // TODO: pass this info?
    inputData.shadowCoord     = (float4)0;
    inputData.fogCoord        = (half  )0;
    inputData.vertexLighting  = (half3 )0;

    inputData.bakedGI = (half3)0; // Note: this is not made available at lighting pass in this renderer - bakedGI contribution is included (with emission) in the value GBuffer3.rgb, that is used as a renderTarget during lighting

    return inputData;
}

// Deprecated. Please upgrade your shaders to use PackGBufferMaterialFlags() instead.
float PackMaterialFlags(uint materialFlags)
{
    return PackGBufferMaterialFlags(materialFlags);
}

// Deprecated. Please upgrade your shaders to use UnpackGBufferMaterialFlags() instead.
uint UnpackMaterialFlags(float packedMaterialFlags)
{
    return UnpackGBufferMaterialFlags(packedMaterialFlags);
}

// Deprecated. Please upgrade your shaders to use PackGBufferNormal() instead.
half3 PackNormal(half3 n)
{
    return PackGBufferNormal(n);
}

// Deprecated. Please upgrade your shaders to use UnpackGBufferNormal() instead.
half3 UnpackNormal(half3 pn)
{
    return UnpackGBufferNormal(pn);
}

#endif
```
