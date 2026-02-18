---
title: "(Generated Code) <URP>/Shaders/Particles/ParticlesInput.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/Particles/ParticlesInput.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 153
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_PARTICLES_INPUT_INCLUDED` | 2 | [go](#mc-universal-particles-input-included-l2) |
| Struct | `AttributesParticle` | 6 | [go](#st-attributesparticle-l6) |
| Struct | `VaryingsParticle` | 25 | [go](#st-varyingsparticle-l25) |
| Struct | `AttributesDepthOnlyParticle` | 66 | [go](#st-attributesdepthonlyparticle-l66) |
| Struct | `VaryingsDepthOnlyParticle` | 83 | [go](#st-varyingsdepthonlyparticle-l83) |
| Struct | `AttributesDepthNormalsParticle` | 100 | [go](#st-attributesdepthnormalsparticle-l100) |
| Struct | `VaryingsDepthNormalsParticle` | 124 | [go](#st-varyingsdepthnormalsparticle-l124) |

## Definitions

<a id="mc-universal-particles-input-included-l2"></a>
### Macro: `UNIVERSAL_PARTICLES_INPUT_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_PARTICLES_INPUT_INCLUDED`

<a id="st-attributesparticle-l6"></a>
### Struct: `AttributesParticle`

- line: 6
- snippet: `struct AttributesParticle`

<a id="st-varyingsparticle-l25"></a>
### Struct: `VaryingsParticle`

- line: 25
- snippet: `struct VaryingsParticle`

<a id="st-attributesdepthonlyparticle-l66"></a>
### Struct: `AttributesDepthOnlyParticle`

- line: 66
- snippet: `struct AttributesDepthOnlyParticle`

<a id="st-varyingsdepthonlyparticle-l83"></a>
### Struct: `VaryingsDepthOnlyParticle`

- line: 83
- snippet: `struct VaryingsDepthOnlyParticle`

<a id="st-attributesdepthnormalsparticle-l100"></a>
### Struct: `AttributesDepthNormalsParticle`

- line: 100
- snippet: `struct AttributesDepthNormalsParticle`

<a id="st-varyingsdepthnormalsparticle-l124"></a>
### Struct: `VaryingsDepthNormalsParticle`

- line: 124
- snippet: `struct VaryingsDepthNormalsParticle`

## Code

```hlsl
#ifndef UNIVERSAL_PARTICLES_INPUT_INCLUDED
#define UNIVERSAL_PARTICLES_INPUT_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

struct AttributesParticle
{
    float4 positionOS               : POSITION;
    half4 color                     : COLOR;

    #if defined(_FLIPBOOKBLENDING_ON) && !defined(UNITY_PARTICLE_INSTANCING_ENABLED)
        float4 texcoords            : TEXCOORD0;
        float texcoordBlend         : TEXCOORD1;
    #else
        float2 texcoords            : TEXCOORD0;
    #endif

    #if !defined(PARTICLES_EDITOR_META_PASS)
        float3 normalOS             : NORMAL;
        float4 tangentOS            : TANGENT;
    #endif
    UNITY_VERTEX_INPUT_INSTANCE_ID
};

struct VaryingsParticle
{
    float4 clipPos                  : SV_POSITION;
    float2 texcoord                 : TEXCOORD0;
    half4 color                     : COLOR;

    #if defined(_FLIPBOOKBLENDING_ON)
        float3 texcoord2AndBlend    : TEXCOORD5;
    #endif

    #if !defined(PARTICLES_EDITOR_META_PASS)
        float4 positionWS           : TEXCOORD1;

        #ifdef _NORMALMAP
            half4 normalWS         : TEXCOORD2;    // xyz: normal, w: viewDir.x
            half4 tangentWS        : TEXCOORD3;    // xyz: tangent, w: viewDir.y
            half4 bitangentWS      : TEXCOORD4;    // xyz: bitangent, w: viewDir.z
        #else
            half3 normalWS         : TEXCOORD2;
            half3 viewDirWS        : TEXCOORD3;
        #endif

        #if defined(_SOFTPARTICLES_ON) || defined(_FADING_ON) || defined(_DISTORTION_ON)
            float4 projectedPosition: TEXCOORD6;
        #endif

        #if defined(REQUIRES_VERTEX_SHADOW_COORD_INTERPOLATOR)
            float4 shadowCoord      : TEXCOORD7;
        #endif

        half3 vertexSH             : TEXCOORD8; // SH

        #ifdef USE_APV_PROBE_OCCLUSION
            float4 probeOcclusion  : TEXCOORD9;
        #endif
    #endif

    UNITY_VERTEX_INPUT_INSTANCE_ID
    UNITY_VERTEX_OUTPUT_STEREO
};

struct AttributesDepthOnlyParticle
{
    float4 vertex                       : POSITION;

    #if defined(_ALPHATEST_ON)
        half4 color                     : COLOR;

        #if defined(_FLIPBOOKBLENDING_ON) && !defined(UNITY_PARTICLE_INSTANCING_ENABLED)
            float4 texcoords            : TEXCOORD0;
            float texcoordBlend         : TEXCOORD1;
        #else
            float2 texcoords            : TEXCOORD0;
        #endif
    #endif
    UNITY_VERTEX_INPUT_INSTANCE_ID
};

struct VaryingsDepthOnlyParticle
{
    float4 clipPos                      : SV_POSITION;

    #if defined(_ALPHATEST_ON)
        float2 texcoord                 : TEXCOORD0;
        half4 color                     : COLOR;

        #if defined(_FLIPBOOKBLENDING_ON)
            float3 texcoord2AndBlend    : TEXCOORD5;
        #endif
    #endif

    UNITY_VERTEX_INPUT_INSTANCE_ID
    UNITY_VERTEX_OUTPUT_STEREO
};

struct AttributesDepthNormalsParticle
{
    float4 vertex                       : POSITION;

    #if defined(_ALPHATEST_ON)
        half4 color                     : COLOR;
    #endif

    #if defined(_ALPHATEST_ON) || defined(_NORMALMAP)
        #if defined(_FLIPBOOKBLENDING_ON) && !defined(UNITY_PARTICLE_INSTANCING_ENABLED)
            float4 texcoords            : TEXCOORD0;
            float texcoordBlend         : TEXCOORD1;
        #else
            float2 texcoords            : TEXCOORD0;
        #endif
    #endif

    float3 normal                       : NORMAL;
    float4 tangent                      : TANGENT;

    UNITY_VERTEX_INPUT_INSTANCE_ID
};


struct VaryingsDepthNormalsParticle
{
    float4 clipPos                      : SV_POSITION;

    #if defined(_ALPHATEST_ON)
        half4 color                     : COLOR;
    #endif

    #if defined(_ALPHATEST_ON) || defined(_NORMALMAP)
        float2 texcoord                 : TEXCOORD0;

        #if defined(_FLIPBOOKBLENDING_ON)
            float3 texcoord2AndBlend    : TEXCOORD5;
        #endif
    #endif

    #if defined(_NORMALMAP)
        float4 normalWS                 : TEXCOORD2;    // xyz: normal, w: viewDir.x
        float4 tangentWS                : TEXCOORD3;    // xyz: tangent, w: viewDir.y
        float4 bitangentWS              : TEXCOORD4;    // xyz: bitangent, w: viewDir.z
    #else
        float3 normalWS                 : TEXCOORD2;
        float3 viewDirWS                : TEXCOORD3;
    #endif

    UNITY_VERTEX_INPUT_INSTANCE_ID
    UNITY_VERTEX_OUTPUT_STEREO
};

#endif // UNIVERSAL_PARTICLES_INPUT_INCLUDED
```
