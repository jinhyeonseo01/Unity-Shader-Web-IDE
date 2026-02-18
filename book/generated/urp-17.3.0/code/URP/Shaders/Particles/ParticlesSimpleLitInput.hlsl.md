---
title: "(Generated Code) <URP>/Shaders/Particles/ParticlesSimpleLitInput.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/Particles/ParticlesSimpleLitInput.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 98
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_PARTICLES_SIMPLE_LIT_INPUT_INCLUDED` | 2 | [go](#mc-universal-particles-simple-lit-input-included-l2) |
| Macro | `SOFT_PARTICLE_NEAR_FADE` | 28 | [go](#mc-soft-particle-near-fade-l28) |
| Macro | `SOFT_PARTICLE_INV_FADE_DISTANCE` | 29 | [go](#mc-soft-particle-inv-fade-distance-l29) |
| Macro | `CAMERA_NEAR_FADE` | 31 | [go](#mc-camera-near-fade-l31) |
| Macro | `CAMERA_INV_FADE_DISTANCE` | 32 | [go](#mc-camera-inv-fade-distance-l32) |
| Macro | `_BumpScale` | 34 | [go](#mc-bumpscale-l34) |
| Function | `SampleAlbedo` | 36 | [go](#fn-samplealbedo-l36) |
| Function | `SampleAlbedo` | 59 | [go](#fn-samplealbedo-l59) |
| Function | `SampleSpecularSmoothness` | 82 | [go](#fn-samplespecularsmoothness-l82) |

## Definitions

<a id="mc-universal-particles-simple-lit-input-included-l2"></a>
### Macro: `UNIVERSAL_PARTICLES_SIMPLE_LIT_INPUT_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_PARTICLES_SIMPLE_LIT_INPUT_INCLUDED`

<a id="mc-soft-particle-near-fade-l28"></a>
### Macro: `SOFT_PARTICLE_NEAR_FADE`

- line: 28
- snippet: `#define SOFT_PARTICLE_NEAR_FADE _SoftParticleFadeParams.x`

<a id="mc-soft-particle-inv-fade-distance-l29"></a>
### Macro: `SOFT_PARTICLE_INV_FADE_DISTANCE`

- line: 29
- snippet: `#define SOFT_PARTICLE_INV_FADE_DISTANCE _SoftParticleFadeParams.y`

<a id="mc-camera-near-fade-l31"></a>
### Macro: `CAMERA_NEAR_FADE`

- line: 31
- snippet: `#define CAMERA_NEAR_FADE _CameraFadeParams.x`

<a id="mc-camera-inv-fade-distance-l32"></a>
### Macro: `CAMERA_INV_FADE_DISTANCE`

- line: 32
- snippet: `#define CAMERA_INV_FADE_DISTANCE _CameraFadeParams.y`

<a id="mc-bumpscale-l34"></a>
### Macro: `_BumpScale`

- line: 34
- snippet: `#define _BumpScale 1.0`

<a id="fn-samplealbedo-l36"></a>
### Function: `SampleAlbedo`

- line: 36
- snippet: `half4 SampleAlbedo(float2 uv, float3 blendUv, half4 color, float4 particleColor, float4 projectedPosition, TEXTURE2D_PARAM(albedoMap, sampler_albedoMap))`

<a id="fn-samplealbedo-l59"></a>
### Function: `SampleAlbedo`

- line: 59
- snippet: `half4 SampleAlbedo(TEXTURE2D_PARAM(albedoMap, sampler_albedoMap), ParticleParams params)`

<a id="fn-samplespecularsmoothness-l82"></a>
### Function: `SampleSpecularSmoothness`

- line: 82
- snippet: `half4 SampleSpecularSmoothness(float2 uv, float3 blendUv, half alpha, half4 specColor, TEXTURE2D_PARAM(specGlossMap, sampler_specGlossMap))`

## Code

```hlsl
#ifndef UNIVERSAL_PARTICLES_SIMPLE_LIT_INPUT_INCLUDED
#define UNIVERSAL_PARTICLES_SIMPLE_LIT_INPUT_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.universal/Shaders/Particles/ParticlesInput.hlsl"

// NOTE: Do not ifdef the properties here as SRP batcher can not handle different layouts.
CBUFFER_START(UnityPerMaterial)
    float4 _SoftParticleFadeParams;
    float4 _CameraFadeParams;
    float4 _BaseMap_ST;
    float4 _BaseMap_TexelSize;
    half4 _BaseColor;
    half4 _EmissionColor;
    half4 _BaseColorAddSubDiff;
    half4 _SpecColor;
    half _Cutoff;
    half _Smoothness;
    half _DistortionStrengthScaled;
    half _DistortionBlend;
    half _Surface;
CBUFFER_END

#include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Particles.hlsl"

TEXTURE2D(_SpecGlossMap);       SAMPLER(sampler_SpecGlossMap);

#define SOFT_PARTICLE_NEAR_FADE _SoftParticleFadeParams.x
#define SOFT_PARTICLE_INV_FADE_DISTANCE _SoftParticleFadeParams.y

#define CAMERA_NEAR_FADE _CameraFadeParams.x
#define CAMERA_INV_FADE_DISTANCE _CameraFadeParams.y

#define _BumpScale 1.0

half4 SampleAlbedo(float2 uv, float3 blendUv, half4 color, float4 particleColor, float4 projectedPosition, TEXTURE2D_PARAM(albedoMap, sampler_albedoMap))
{
    half4 albedo = BlendTexture(TEXTURE2D_ARGS(albedoMap, sampler_albedoMap), uv, blendUv) * color;

    half4 colorAddSubDiff = half4(0, 0, 0, 0);
#if defined (_COLORADDSUBDIFF_ON)
    colorAddSubDiff = _BaseColorAddSubDiff;
#endif
    albedo = MixParticleColor(albedo, half4(particleColor), colorAddSubDiff);

    albedo.a = AlphaDiscard(albedo.a, _Cutoff);

 #if defined(_SOFTPARTICLES_ON)
     ALBEDO_MUL *= SoftParticles(SOFT_PARTICLE_NEAR_FADE, SOFT_PARTICLE_INV_FADE_DISTANCE, projectedPosition);
 #endif

 #if defined(_FADING_ON)
     ALBEDO_MUL *= CameraFade(CAMERA_NEAR_FADE, CAMERA_INV_FADE_DISTANCE, projectedPosition);
 #endif

    return albedo;
}

half4 SampleAlbedo(TEXTURE2D_PARAM(albedoMap, sampler_albedoMap), ParticleParams params)
{
    half4 albedo = BlendTexture(TEXTURE2D_ARGS(albedoMap, sampler_albedoMap), params.uv, params.blendUv) * params.baseColor;

    half4 colorAddSubDiff = half4(0, 0, 0, 0);
    #if defined (_COLORADDSUBDIFF_ON)
        colorAddSubDiff = _BaseColorAddSubDiff;
    #endif
    albedo = MixParticleColor(albedo, half4(params.vertexColor), colorAddSubDiff);

    albedo.a = AlphaDiscard(albedo.a, _Cutoff);

     #if defined(_SOFTPARTICLES_ON)
         ALBEDO_MUL *= SoftParticles(SOFT_PARTICLE_NEAR_FADE, SOFT_PARTICLE_INV_FADE_DISTANCE, params);
     #endif

     #if defined(_FADING_ON)
         ALBEDO_MUL *= CameraFade(CAMERA_NEAR_FADE, CAMERA_INV_FADE_DISTANCE, params.projectedPosition);
     #endif

    return albedo;
}

half4 SampleSpecularSmoothness(float2 uv, float3 blendUv, half alpha, half4 specColor, TEXTURE2D_PARAM(specGlossMap, sampler_specGlossMap))
{
    half4 specularGloss = half4(0, 0, 0, 1);
#ifdef _SPECGLOSSMAP
    specularGloss = BlendTexture(TEXTURE2D_ARGS(specGlossMap, sampler_specGlossMap), uv, blendUv);
#elif defined(_SPECULAR_COLOR)
    specularGloss = specColor;
#endif

#ifdef _GLOSSINESS_FROM_BASE_ALPHA
    specularGloss.a = alpha;
#endif

    return specularGloss;
}

#endif // UNIVERSAL_PARTICLES_SIMPLE_LIT_INPUT_INCLUDED
```
