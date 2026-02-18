---
title: "(Generated Code) <URP>/ShaderLibrary/AmbientOcclusion.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/AmbientOcclusion.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 68
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `AMBIENT_OCCLUSION_INCLUDED` | 2 | [go](#mc-ambient-occlusion-included-l2) |
| Macro | `sampler_ScreenSpaceOcclusionTexture` | 11 | [go](#mc-sampler-screenspaceocclusiontexture-l11) |
| Struct | `AmbientOcclusionFactor` | 13 | [go](#st-ambientocclusionfactor-l13) |
| Function | `SampleAmbientOcclusion` | 19 | [go](#fn-sampleambientocclusion-l19) |
| Function | `GetScreenSpaceAmbientOcclusion` | 25 | [go](#fn-getscreenspaceambientocclusion-l25) |
| Function | `CreateAmbientOcclusionFactor` | 55 | [go](#fn-createambientocclusionfactor-l55) |
| Function | `CreateAmbientOcclusionFactor` | 63 | [go](#fn-createambientocclusionfactor-l63) |

## Definitions

<a id="mc-ambient-occlusion-included-l2"></a>
### Macro: `AMBIENT_OCCLUSION_INCLUDED`

- line: 2
- snippet: `#define AMBIENT_OCCLUSION_INCLUDED`

<a id="mc-sampler-screenspaceocclusiontexture-l11"></a>
### Macro: `sampler_ScreenSpaceOcclusionTexture`

- line: 11
- snippet: `#define sampler_ScreenSpaceOcclusionTexture sampler_LinearClamp`

<a id="st-ambientocclusionfactor-l13"></a>
### Struct: `AmbientOcclusionFactor`

- line: 13
- snippet: `struct AmbientOcclusionFactor`

<a id="fn-sampleambientocclusion-l19"></a>
### Function: `SampleAmbientOcclusion`

- line: 19
- snippet: `half SampleAmbientOcclusion(float2 normalizedScreenSpaceUV)`

<a id="fn-getscreenspaceambientocclusion-l25"></a>
### Function: `GetScreenSpaceAmbientOcclusion`

- line: 25
- snippet: `AmbientOcclusionFactor GetScreenSpaceAmbientOcclusion(float2 normalizedScreenSpaceUV)`

<a id="fn-createambientocclusionfactor-l55"></a>
### Function: `CreateAmbientOcclusionFactor`

- line: 55
- snippet: `AmbientOcclusionFactor CreateAmbientOcclusionFactor(float2 normalizedScreenSpaceUV, half occlusion)`

<a id="fn-createambientocclusionfactor-l63"></a>
### Function: `CreateAmbientOcclusionFactor`

- line: 63
- snippet: `AmbientOcclusionFactor CreateAmbientOcclusionFactor(InputData inputData, SurfaceData surfaceData)`

## Code

```hlsl
#ifndef AMBIENT_OCCLUSION_INCLUDED
#define AMBIENT_OCCLUSION_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceData.hlsl"

// Ambient occlusion
TEXTURE2D_X(_ScreenSpaceOcclusionTexture);

// 2023.3 Deprecated. This is for backwards compatibility. Remove in the future.
#define sampler_ScreenSpaceOcclusionTexture sampler_LinearClamp

struct AmbientOcclusionFactor
{
    half indirectAmbientOcclusion;
    half directAmbientOcclusion;
};

half SampleAmbientOcclusion(float2 normalizedScreenSpaceUV)
{
    float2 uv = UnityStereoTransformScreenSpaceTex(normalizedScreenSpaceUV);
    return half(SAMPLE_TEXTURE2D_X(_ScreenSpaceOcclusionTexture, sampler_LinearClamp, uv).x);
}

AmbientOcclusionFactor GetScreenSpaceAmbientOcclusion(float2 normalizedScreenSpaceUV)
{
    AmbientOcclusionFactor aoFactor;
    #if defined(_SCREEN_SPACE_OCCLUSION) && !defined(_SURFACE_TYPE_TRANSPARENT)
        float ssao = saturate(SampleAmbientOcclusion(normalizedScreenSpaceUV) + (1.0 - _AmbientOcclusionParam.x));
        aoFactor.indirectAmbientOcclusion = ssao;
        aoFactor.directAmbientOcclusion = lerp(half(1.0), ssao, _AmbientOcclusionParam.w);
    #else
        aoFactor.directAmbientOcclusion = half(1.0);
        aoFactor.indirectAmbientOcclusion = half(1.0);
    #endif

    #if defined(DEBUG_DISPLAY)
    switch(_DebugLightingMode)
    {
        case DEBUGLIGHTINGMODE_LIGHTING_WITHOUT_NORMAL_MAPS:
            aoFactor.directAmbientOcclusion = 0.5;
            aoFactor.indirectAmbientOcclusion = 0.5;
            break;

        case DEBUGLIGHTINGMODE_LIGHTING_WITH_NORMAL_MAPS:
            aoFactor.directAmbientOcclusion *= 0.5;
            aoFactor.indirectAmbientOcclusion *= 0.5;
            break;
    }
    #endif

    return aoFactor;
}

AmbientOcclusionFactor CreateAmbientOcclusionFactor(float2 normalizedScreenSpaceUV, half occlusion)
{
    AmbientOcclusionFactor aoFactor = GetScreenSpaceAmbientOcclusion(normalizedScreenSpaceUV);

    aoFactor.indirectAmbientOcclusion = min(aoFactor.indirectAmbientOcclusion, occlusion);
    return aoFactor;
}

AmbientOcclusionFactor CreateAmbientOcclusionFactor(InputData inputData, SurfaceData surfaceData)
{
    return CreateAmbientOcclusionFactor(inputData.normalizedScreenSpaceUV, surfaceData.occlusion);
}

#endif
```
