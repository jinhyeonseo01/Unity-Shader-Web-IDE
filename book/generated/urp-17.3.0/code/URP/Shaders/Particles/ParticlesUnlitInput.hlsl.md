---
title: "(Generated Code) <URP>/Shaders/Particles/ParticlesUnlitInput.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/Particles/ParticlesUnlitInput.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 84
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_PARTICLES_UNLIT_INPUT_INCLUDED` | 2 | [go](#mc-universal-particles-unlit-input-included-l2) |
| Macro | `SOFT_PARTICLE_NEAR_FADE` | 24 | [go](#mc-soft-particle-near-fade-l24) |
| Macro | `SOFT_PARTICLE_INV_FADE_DISTANCE` | 25 | [go](#mc-soft-particle-inv-fade-distance-l25) |
| Macro | `CAMERA_NEAR_FADE` | 27 | [go](#mc-camera-near-fade-l27) |
| Macro | `CAMERA_INV_FADE_DISTANCE` | 28 | [go](#mc-camera-inv-fade-distance-l28) |
| Macro | `_BumpScale` | 30 | [go](#mc-bumpscale-l30) |
| Function | `SampleAlbedo` | 32 | [go](#fn-samplealbedo-l32) |
| Function | `SampleAlbedo` | 58 | [go](#fn-samplealbedo-l58) |

## Definitions

<a id="mc-universal-particles-unlit-input-included-l2"></a>
### Macro: `UNIVERSAL_PARTICLES_UNLIT_INPUT_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_PARTICLES_UNLIT_INPUT_INCLUDED`

<a id="mc-soft-particle-near-fade-l24"></a>
### Macro: `SOFT_PARTICLE_NEAR_FADE`

- line: 24
- snippet: `#define SOFT_PARTICLE_NEAR_FADE _SoftParticleFadeParams.x`

<a id="mc-soft-particle-inv-fade-distance-l25"></a>
### Macro: `SOFT_PARTICLE_INV_FADE_DISTANCE`

- line: 25
- snippet: `#define SOFT_PARTICLE_INV_FADE_DISTANCE _SoftParticleFadeParams.y`

<a id="mc-camera-near-fade-l27"></a>
### Macro: `CAMERA_NEAR_FADE`

- line: 27
- snippet: `#define CAMERA_NEAR_FADE _CameraFadeParams.x`

<a id="mc-camera-inv-fade-distance-l28"></a>
### Macro: `CAMERA_INV_FADE_DISTANCE`

- line: 28
- snippet: `#define CAMERA_INV_FADE_DISTANCE _CameraFadeParams.y`

<a id="mc-bumpscale-l30"></a>
### Macro: `_BumpScale`

- line: 30
- snippet: `#define _BumpScale 1.0`

<a id="fn-samplealbedo-l32"></a>
### Function: `SampleAlbedo`

- line: 32
- snippet: `half4 SampleAlbedo(float2 uv, float3 blendUv, half4 color, float4 particleColor, float4 projectedPosition, TEXTURE2D_PARAM(albedoMap, sampler_albedoMap))`

<a id="fn-samplealbedo-l58"></a>
### Function: `SampleAlbedo`

- line: 58
- snippet: `half4 SampleAlbedo(TEXTURE2D_PARAM(albedoMap, sampler_albedoMap), ParticleParams params)`

## Code

```hlsl
#ifndef UNIVERSAL_PARTICLES_UNLIT_INPUT_INCLUDED
#define UNIVERSAL_PARTICLES_UNLIT_INPUT_INCLUDED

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
    half _Cutoff;
    half _DistortionStrengthScaled;
    half _DistortionBlend;
    half _Surface;
CBUFFER_END

#include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Particles.hlsl"

#define SOFT_PARTICLE_NEAR_FADE _SoftParticleFadeParams.x
#define SOFT_PARTICLE_INV_FADE_DISTANCE _SoftParticleFadeParams.y

#define CAMERA_NEAR_FADE _CameraFadeParams.x
#define CAMERA_INV_FADE_DISTANCE _CameraFadeParams.y

#define _BumpScale 1.0

half4 SampleAlbedo(float2 uv, float3 blendUv, half4 color, float4 particleColor, float4 projectedPosition, TEXTURE2D_PARAM(albedoMap, sampler_albedoMap))
{
    half4 albedo = BlendTexture(TEXTURE2D_ARGS(albedoMap, sampler_albedoMap), uv, blendUv) * color;

    // No distortion Support
    half4 colorAddSubDiff = half4(0, 0, 0, 0);
#if defined (_COLORADDSUBDIFF_ON)
    colorAddSubDiff = _BaseColorAddSubDiff;
#endif
    albedo = MixParticleColor(albedo, half4(particleColor), colorAddSubDiff);

    albedo.a = AlphaDiscard(albedo.a, _Cutoff);

    albedo.rgb = AlphaModulateAndPremultiply(albedo.rgb, albedo.a);

#if defined(_SOFTPARTICLES_ON)
    albedo = SOFT_PARTICLE_MUL_ALBEDO(albedo, half(SoftParticles(SOFT_PARTICLE_NEAR_FADE, SOFT_PARTICLE_INV_FADE_DISTANCE, projectedPosition)));
#endif

 #if defined(_FADING_ON)
     ALBEDO_MUL *= CameraFade(CAMERA_NEAR_FADE, CAMERA_INV_FADE_DISTANCE, projectedPosition);
 #endif

    return albedo;
}

half4 SampleAlbedo(TEXTURE2D_PARAM(albedoMap, sampler_albedoMap), ParticleParams params)
{
    half4 albedo = BlendTexture(TEXTURE2D_ARGS(albedoMap, sampler_albedoMap), params.uv, params.blendUv) * params.baseColor;

    // No distortion Support
    #if defined (_COLORADDSUBDIFF_ON)
        half4 colorAddSubDiff = _BaseColorAddSubDiff;
    #else
        half4 colorAddSubDiff = half4(0, 0, 0, 0);
    #endif
    albedo = MixParticleColor(albedo, half4(params.vertexColor), colorAddSubDiff);

    albedo.a = AlphaDiscard(albedo.a, _Cutoff);
    albedo.rgb = AlphaModulateAndPremultiply(albedo.rgb, albedo.a);

    #if defined(_SOFTPARTICLES_ON)
        albedo = SOFT_PARTICLE_MUL_ALBEDO(albedo, half(SoftParticles(SOFT_PARTICLE_NEAR_FADE, SOFT_PARTICLE_INV_FADE_DISTANCE, params)));
    #endif

    #if defined(_FADING_ON)
        ALBEDO_MUL *= CameraFade(CAMERA_NEAR_FADE, CAMERA_INV_FADE_DISTANCE, params.projectedPosition);
    #endif

    return albedo;
}

#endif // UNIVERSAL_PARTICLES_PBR_INCLUDED
```
