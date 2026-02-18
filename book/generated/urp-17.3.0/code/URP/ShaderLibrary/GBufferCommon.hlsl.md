---
title: "(Generated Code) <URP>/ShaderLibrary/GBufferCommon.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/GBufferCommon.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 144
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_GBUFFERCOMMON_INCLUDED` | 4 | [go](#mc-universal-gbuffercommon-included-l4) |
| Macro | `kMaterialFlagReceiveShadowsOff` | 11 | [go](#mc-kmaterialflagreceiveshadowsoff-l11) |
| Macro | `kMaterialFlagSpecularHighlightsOff` | 12 | [go](#mc-kmaterialflagspecularhighlightsoff-l12) |
| Macro | `kMaterialFlagSubtractiveMixedLighting` | 13 | [go](#mc-kmaterialflagsubtractivemixedlighting-l13) |
| Macro | `kMaterialFlagSpecularSetup` | 14 | [go](#mc-kmaterialflagspecularsetup-l14) |
| Macro | `GBUFFER_FBFETCH_AVAILABLE` | 19 | [go](#mc-gbuffer-fbfetch-available-l19) |
| Macro | `GBUFFER_FEATURE_DEPTH` | 23 | [go](#mc-gbuffer-feature-depth-l23) |
| Macro | `GBUFFER_FEATURE_SHADOWMASK` | 27 | [go](#mc-gbuffer-feature-shadowmask-l27) |
| Macro | `GBUFFER_FEATURE_SHADOWMASK` | 29 | [go](#mc-gbuffer-feature-shadowmask-l29) |
| Macro | `GBUFFER_FEATURE_SHADOWMASK` | 31 | [go](#mc-gbuffer-feature-shadowmask-l31) |
| Macro | `GBUFFER_FEATURE_RENDERING_LAYERS` | 35 | [go](#mc-gbuffer-feature-rendering-layers-l35) |
| Macro | `GBUFFER_IDX_RGB_BASECOLOR_A_FLAGS` | 40 | [go](#mc-gbuffer-idx-rgb-basecolor-a-flags-l40) |
| Macro | `GBUFFER_IDX_RGB_SPECULAR_R_METALLIC_A_OCCLUSION` | 41 | [go](#mc-gbuffer-idx-rgb-specular-r-metallic-a-occlusion-l41) |
| Macro | `GBUFFER_IDX_RGB_NORMALS_A_SMOOTHNESS` | 42 | [go](#mc-gbuffer-idx-rgb-normals-a-smoothness-l42) |
| Macro | `GBUFFER_IDX_AFTER` | 45 | [go](#mc-gbuffer-idx-after-l45) |
| Macro | `GBUFFER_IDX_AFTER_0` | 46 | [go](#mc-gbuffer-idx-after-0-l46) |
| Macro | `GBUFFER_IDX_AFTER_1` | 47 | [go](#mc-gbuffer-idx-after-1-l47) |
| Macro | `GBUFFER_IDX_AFTER_2` | 48 | [go](#mc-gbuffer-idx-after-2-l48) |
| Macro | `GBUFFER_IDX_AFTER_3` | 49 | [go](#mc-gbuffer-idx-after-3-l49) |
| Macro | `GBUFFER_IDX_AFTER_4` | 50 | [go](#mc-gbuffer-idx-after-4-l50) |
| Macro | `GBUFFER_IDX_AFTER_5` | 51 | [go](#mc-gbuffer-idx-after-5-l51) |
| Macro | `GBUFFER_IDX_AFTER_6` | 52 | [go](#mc-gbuffer-idx-after-6-l52) |
| Macro | `GBUFFER_IDX_AFTER_7` | 53 | [go](#mc-gbuffer-idx-after-7-l53) |
| Macro | `GBUFFER_IDX_R_DEPTH` | 61 | [go](#mc-gbuffer-idx-r-depth-l61) |
| Macro | `GBUFFER_IDX_R_RENDERING_LAYERS` | 64 | [go](#mc-gbuffer-idx-r-rendering-layers-l64) |
| Macro | `GBUFFER_IDX_RGBA_SHADOWMASK` | 67 | [go](#mc-gbuffer-idx-rgba-shadowmask-l67) |
| Macro | `GBUFFER_IDX_RGBA_SHADOWMASK` | 71 | [go](#mc-gbuffer-idx-rgba-shadowmask-l71) |
| Macro | `GBUFFER_IDX_R_RENDERING_LAYERS` | 75 | [go](#mc-gbuffer-idx-r-rendering-layers-l75) |
| Macro | `GBUFFER_IDX_RGBA_SHADOWMASK` | 78 | [go](#mc-gbuffer-idx-rgba-shadowmask-l78) |
| Macro | `GBUFFER_IDX_RGBA_SHADOWMASK` | 82 | [go](#mc-gbuffer-idx-rgba-shadowmask-l82) |
| Struct | `GBufferData` | 86 | [go](#st-gbufferdata-l86) |
| Function | `PackGBufferMaterialFlags` | 108 | [go](#fn-packgbuffermaterialflags-l108) |
| Function | `UnpackGBufferMaterialFlags` | 113 | [go](#fn-unpackgbuffermaterialflags-l113) |
| Function | `PackGBufferNormal` | 120 | [go](#fn-packgbuffernormal-l120) |
| Function | `UnpackGBufferNormal` | 127 | [go](#fn-unpackgbuffernormal-l127) |
| Function | `PackGBufferNormal` | 136 | [go](#fn-packgbuffernormal-l136) |
| Function | `UnpackGBufferNormal` | 139 | [go](#fn-unpackgbuffernormal-l139) |

## Definitions

<a id="mc-universal-gbuffercommon-included-l4"></a>
### Macro: `UNIVERSAL_GBUFFERCOMMON_INCLUDED`

- line: 4
- snippet: `#define UNIVERSAL_GBUFFERCOMMON_INCLUDED`

<a id="mc-kmaterialflagreceiveshadowsoff-l11"></a>
### Macro: `kMaterialFlagReceiveShadowsOff`

- line: 11
- snippet: `#define kMaterialFlagReceiveShadowsOff        1 // Does not receive dynamic shadows`

<a id="mc-kmaterialflagspecularhighlightsoff-l12"></a>
### Macro: `kMaterialFlagSpecularHighlightsOff`

- line: 12
- snippet: `#define kMaterialFlagSpecularHighlightsOff    2 // Does not receive specular`

<a id="mc-kmaterialflagsubtractivemixedlighting-l13"></a>
### Macro: `kMaterialFlagSubtractiveMixedLighting`

- line: 13
- snippet: `#define kMaterialFlagSubtractiveMixedLighting 4 // The geometry uses subtractive mixed lighting`

<a id="mc-kmaterialflagspecularsetup-l14"></a>
### Macro: `kMaterialFlagSpecularSetup`

- line: 14
- snippet: `#define kMaterialFlagSpecularSetup            8 // Lit material use specular setup instead of metallic setup`

<a id="mc-gbuffer-fbfetch-available-l19"></a>
### Macro: `GBUFFER_FBFETCH_AVAILABLE`

- line: 19
- snippet: `#define GBUFFER_FBFETCH_AVAILABLE 1`

<a id="mc-gbuffer-feature-depth-l23"></a>
### Macro: `GBUFFER_FEATURE_DEPTH`

- line: 23
- snippet: `#define GBUFFER_FEATURE_DEPTH 1`

<a id="mc-gbuffer-feature-shadowmask-l27"></a>
### Macro: `GBUFFER_FEATURE_SHADOWMASK`

- line: 27
- snippet: `#define GBUFFER_FEATURE_SHADOWMASK 1`

<a id="mc-gbuffer-feature-shadowmask-l29"></a>
### Macro: `GBUFFER_FEATURE_SHADOWMASK`

- line: 29
- snippet: `#define GBUFFER_FEATURE_SHADOWMASK 1`

<a id="mc-gbuffer-feature-shadowmask-l31"></a>
### Macro: `GBUFFER_FEATURE_SHADOWMASK`

- line: 31
- snippet: `#define GBUFFER_FEATURE_SHADOWMASK 1`

<a id="mc-gbuffer-feature-rendering-layers-l35"></a>
### Macro: `GBUFFER_FEATURE_RENDERING_LAYERS`

- line: 35
- snippet: `#define GBUFFER_FEATURE_RENDERING_LAYERS 1`

<a id="mc-gbuffer-idx-rgb-basecolor-a-flags-l40"></a>
### Macro: `GBUFFER_IDX_RGB_BASECOLOR_A_FLAGS`

- line: 40
- snippet: `#define GBUFFER_IDX_RGB_BASECOLOR_A_FLAGS               0`

<a id="mc-gbuffer-idx-rgb-specular-r-metallic-a-occlusion-l41"></a>
### Macro: `GBUFFER_IDX_RGB_SPECULAR_R_METALLIC_A_OCCLUSION`

- line: 41
- snippet: `#define GBUFFER_IDX_RGB_SPECULAR_R_METALLIC_A_OCCLUSION 1`

<a id="mc-gbuffer-idx-rgb-normals-a-smoothness-l42"></a>
### Macro: `GBUFFER_IDX_RGB_NORMALS_A_SMOOTHNESS`

- line: 42
- snippet: `#define GBUFFER_IDX_RGB_NORMALS_A_SMOOTHNESS            2`

<a id="mc-gbuffer-idx-after-l45"></a>
### Macro: `GBUFFER_IDX_AFTER`

- line: 45
- snippet: `#define GBUFFER_IDX_AFTER(x) GBUFFER_IDX_AFTER_ ## x`

<a id="mc-gbuffer-idx-after-0-l46"></a>
### Macro: `GBUFFER_IDX_AFTER_0`

- line: 46
- snippet: `#define GBUFFER_IDX_AFTER_0 1`

<a id="mc-gbuffer-idx-after-1-l47"></a>
### Macro: `GBUFFER_IDX_AFTER_1`

- line: 47
- snippet: `#define GBUFFER_IDX_AFTER_1 2`

<a id="mc-gbuffer-idx-after-2-l48"></a>
### Macro: `GBUFFER_IDX_AFTER_2`

- line: 48
- snippet: `#define GBUFFER_IDX_AFTER_2 3`

<a id="mc-gbuffer-idx-after-3-l49"></a>
### Macro: `GBUFFER_IDX_AFTER_3`

- line: 49
- snippet: `#define GBUFFER_IDX_AFTER_3 4`

<a id="mc-gbuffer-idx-after-4-l50"></a>
### Macro: `GBUFFER_IDX_AFTER_4`

- line: 50
- snippet: `#define GBUFFER_IDX_AFTER_4 5`

<a id="mc-gbuffer-idx-after-5-l51"></a>
### Macro: `GBUFFER_IDX_AFTER_5`

- line: 51
- snippet: `#define GBUFFER_IDX_AFTER_5 6`

<a id="mc-gbuffer-idx-after-6-l52"></a>
### Macro: `GBUFFER_IDX_AFTER_6`

- line: 52
- snippet: `#define GBUFFER_IDX_AFTER_6 7`

<a id="mc-gbuffer-idx-after-7-l53"></a>
### Macro: `GBUFFER_IDX_AFTER_7`

- line: 53
- snippet: `#define GBUFFER_IDX_AFTER_7 8`

<a id="mc-gbuffer-idx-r-depth-l61"></a>
### Macro: `GBUFFER_IDX_R_DEPTH`

- line: 61
- snippet: `#define GBUFFER_IDX_R_DEPTH GBUFFER_IDX_AFTER(GBUFFER_IDX_RGB_NORMALS_A_SMOOTHNESS)`

<a id="mc-gbuffer-idx-r-rendering-layers-l64"></a>
### Macro: `GBUFFER_IDX_R_RENDERING_LAYERS`

- line: 64
- snippet: `#define GBUFFER_IDX_R_RENDERING_LAYERS GBUFFER_IDX_AFTER(GBUFFER_IDX_R_DEPTH)`

<a id="mc-gbuffer-idx-rgba-shadowmask-l67"></a>
### Macro: `GBUFFER_IDX_RGBA_SHADOWMASK`

- line: 67
- snippet: `#define GBUFFER_IDX_RGBA_SHADOWMASK GBUFFER_IDX_AFTER(GBUFFER_IDX_R_RENDERING_LAYERS)`

<a id="mc-gbuffer-idx-rgba-shadowmask-l71"></a>
### Macro: `GBUFFER_IDX_RGBA_SHADOWMASK`

- line: 71
- snippet: `#define GBUFFER_IDX_RGBA_SHADOWMASK GBUFFER_IDX_AFTER(GBUFFER_IDX_R_DEPTH)`

<a id="mc-gbuffer-idx-r-rendering-layers-l75"></a>
### Macro: `GBUFFER_IDX_R_RENDERING_LAYERS`

- line: 75
- snippet: `#define GBUFFER_IDX_R_RENDERING_LAYERS GBUFFER_IDX_AFTER(GBUFFER_IDX_RGB_NORMALS_A_SMOOTHNESS)`

<a id="mc-gbuffer-idx-rgba-shadowmask-l78"></a>
### Macro: `GBUFFER_IDX_RGBA_SHADOWMASK`

- line: 78
- snippet: `#define GBUFFER_IDX_RGBA_SHADOWMASK GBUFFER_IDX_AFTER(GBUFFER_IDX_R_RENDERING_LAYERS)`

<a id="mc-gbuffer-idx-rgba-shadowmask-l82"></a>
### Macro: `GBUFFER_IDX_RGBA_SHADOWMASK`

- line: 82
- snippet: `#define GBUFFER_IDX_RGBA_SHADOWMASK GBUFFER_IDX_AFTER(GBUFFER_IDX_RGB_NORMALS_A_SMOOTHNESS)`

<a id="st-gbufferdata-l86"></a>
### Struct: `GBufferData`

- line: 86
- snippet: `struct GBufferData`

<a id="fn-packgbuffermaterialflags-l108"></a>
### Function: `PackGBufferMaterialFlags`

- line: 108
- snippet: `float PackGBufferMaterialFlags(uint materialFlags)`

<a id="fn-unpackgbuffermaterialflags-l113"></a>
### Function: `UnpackGBufferMaterialFlags`

- line: 113
- snippet: `uint UnpackGBufferMaterialFlags(float packedMaterialFlags)`

<a id="fn-packgbuffernormal-l120"></a>
### Function: `PackGBufferNormal`

- line: 120
- snippet: `half3 PackGBufferNormal(half3 normalWS)`

<a id="fn-unpackgbuffernormal-l127"></a>
### Function: `UnpackGBufferNormal`

- line: 127
- snippet: `half3 UnpackGBufferNormal(half3 packedNormalWS)`

<a id="fn-packgbuffernormal-l136"></a>
### Function: `PackGBufferNormal`

- line: 136
- snippet: `half3 PackGBufferNormal(half3 normalWS)`

<a id="fn-unpackgbuffernormal-l139"></a>
### Function: `UnpackGBufferNormal`

- line: 139
- snippet: `half3 UnpackGBufferNormal(half3 packedNormalWS)`

## Code

```hlsl
// This file contains common functionality used for URP GBuffer passes.
// This should not be included directly, instead include GBufferInput.hlsl or GBufferOutput.hlsl.
#ifndef UNIVERSAL_GBUFFERCOMMON_INCLUDED
#define UNIVERSAL_GBUFFERCOMMON_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Packing.hlsl"

// Material flags:

#define kMaterialFlagReceiveShadowsOff        1 // Does not receive dynamic shadows
#define kMaterialFlagSpecularHighlightsOff    2 // Does not receive specular
#define kMaterialFlagSubtractiveMixedLighting 4 // The geometry uses subtractive mixed lighting
#define kMaterialFlagSpecularSetup            8 // Lit material use specular setup instead of metallic setup

// GBuffer feature macros. Deduced from active keywords:

#if defined(_RENDER_PASS_ENABLED)
    #define GBUFFER_FBFETCH_AVAILABLE 1
#endif

#if defined(GBUFFER_FBFETCH_AVAILABLE)
    #define GBUFFER_FEATURE_DEPTH 1
#endif

#if defined(SHADOWS_SHADOWMASK)
    #define GBUFFER_FEATURE_SHADOWMASK 1
#elif !defined(LIGHTMAP_ON) && defined(LIGHTMAP_SHADOW_MIXING)
    #define GBUFFER_FEATURE_SHADOWMASK 1
#elif defined(_DEFERRED_MIXED_LIGHTING)
    #define GBUFFER_FEATURE_SHADOWMASK 1
#endif

#if (defined(_WRITE_RENDERING_LAYERS) || defined(_LIGHT_LAYERS))
    #define GBUFFER_FEATURE_RENDERING_LAYERS 1
#endif

// Setup static GBuffer index macros:

#define GBUFFER_IDX_RGB_BASECOLOR_A_FLAGS               0
#define GBUFFER_IDX_RGB_SPECULAR_R_METALLIC_A_OCCLUSION 1
#define GBUFFER_IDX_RGB_NORMALS_A_SMOOTHNESS            2

// Helper macro to get GBuffer index + 1
#define GBUFFER_IDX_AFTER(x) GBUFFER_IDX_AFTER_ ## x
#define GBUFFER_IDX_AFTER_0 1
#define GBUFFER_IDX_AFTER_1 2
#define GBUFFER_IDX_AFTER_2 3
#define GBUFFER_IDX_AFTER_3 4
#define GBUFFER_IDX_AFTER_4 5
#define GBUFFER_IDX_AFTER_5 6
#define GBUFFER_IDX_AFTER_6 7
#define GBUFFER_IDX_AFTER_7 8

// Setup dynamic GBuffer index macros.
// These are extra GBuffers that may be used depending on which features are enabled.
// Index is dynamically assigned for each combination of enabled/disabled features.
// Possible features: [GBUFFER_FEATURE_DEPTH, GBUFFER_FEATURE_RENDERING_LAYERS, GBUFFER_FEATURE_SHADOWMASK]
#if defined(GBUFFER_FEATURE_DEPTH)
    // [1, 0, 0]
    #define GBUFFER_IDX_R_DEPTH GBUFFER_IDX_AFTER(GBUFFER_IDX_RGB_NORMALS_A_SMOOTHNESS)
    #if defined(GBUFFER_FEATURE_RENDERING_LAYERS)
        // [1, 1, 0]
        #define GBUFFER_IDX_R_RENDERING_LAYERS GBUFFER_IDX_AFTER(GBUFFER_IDX_R_DEPTH)
        #if defined(GBUFFER_FEATURE_SHADOWMASK)
            // [1, 1, 1]
            #define GBUFFER_IDX_RGBA_SHADOWMASK GBUFFER_IDX_AFTER(GBUFFER_IDX_R_RENDERING_LAYERS)
        #endif
    #elif defined(GBUFFER_FEATURE_SHADOWMASK)
        // [1, 0, 1]
        #define GBUFFER_IDX_RGBA_SHADOWMASK GBUFFER_IDX_AFTER(GBUFFER_IDX_R_DEPTH)
    #endif
#elif defined(GBUFFER_FEATURE_RENDERING_LAYERS)
    // [0, 1, 0]
    #define GBUFFER_IDX_R_RENDERING_LAYERS GBUFFER_IDX_AFTER(GBUFFER_IDX_RGB_NORMALS_A_SMOOTHNESS)
    #if defined(GBUFFER_FEATURE_SHADOWMASK)
        // [0, 1, 1]
        #define GBUFFER_IDX_RGBA_SHADOWMASK GBUFFER_IDX_AFTER(GBUFFER_IDX_R_RENDERING_LAYERS)
    #endif
#elif defined(GBUFFER_FEATURE_SHADOWMASK)
    // [0, 0, 1]
    #define GBUFFER_IDX_RGBA_SHADOWMASK GBUFFER_IDX_AFTER(GBUFFER_IDX_RGB_NORMALS_A_SMOOTHNESS)
#endif

// Unpacked URP GBuffer data.
struct GBufferData
{
    half3 baseColor;
    half smoothness;
    // For Lit materials, if !(materialFlags & kMaterialFlagSpecularSetup) then specularColor.r contains metallic.
    half3 specularColor;
    half occlusion;
    float3 normalWS;
    uint materialFlags;
    float depth;

    // Only assigned if GBUFFER_FEATURE_SHADOWMASK is defined!
    // Otherwise, defaults to (1, 1, 1, 1)
    half4 shadowMask;

    // Only assigned if GBUFFER_FEATURE_RENDERING_LAYERS is defined!
    // Otherwise, defaults to 0xFFFF (Everything)
    uint meshRenderingLayers;
};

// GBuffer utility functions:

float PackGBufferMaterialFlags(uint materialFlags)
{
    return materialFlags * (half(1.0) / half(255.0));
}

uint UnpackGBufferMaterialFlags(float packedMaterialFlags)
{
    return uint((packedMaterialFlags * half(255.0)) + half(0.5));
}

#if defined(_GBUFFER_NORMALS_OCT)

half3 PackGBufferNormal(half3 normalWS)
{
    float2 octNormalWS = PackNormalOctQuadEncode(normalWS);           // values between [-1, +1], must use fp32 on some platforms.
    float2 remappedOctNormalWS = saturate(octNormalWS * 0.5 + 0.5);   // values between [ 0, +1]
    return half3(PackFloat2To888(remappedOctNormalWS));               // values between [ 0, +1]
}

half3 UnpackGBufferNormal(half3 packedNormalWS)
{
    half2 remappedOctNormalWS = half2(Unpack888ToFloat2(packedNormalWS));// values between [ 0, +1]
    half2 octNormalWS = remappedOctNormalWS.xy * half(2.0) - half(1.0);  // values between [-1, +1]
    return half3(UnpackNormalOctQuadEncode(octNormalWS));                // values between [-1, +1]
}

#else

half3 PackGBufferNormal(half3 normalWS)
{ return normalWS; }                                                      // values between [-1, +1]

half3 UnpackGBufferNormal(half3 packedNormalWS)
{ return packedNormalWS; }                                                // values between [-1, +1]

#endif

#endif
```
