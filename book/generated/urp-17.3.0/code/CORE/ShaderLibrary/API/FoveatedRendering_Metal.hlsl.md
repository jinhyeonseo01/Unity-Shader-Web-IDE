---
title: "(Generated Code) <CORE>/ShaderLibrary/API/FoveatedRendering_Metal.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/API/FoveatedRendering_Metal.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 89
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_FOVEATED_RENDERING_METAL_INCLUDED` | 2 | [go](#mc-unity-foveated-rendering-metal-included-l2) |
| Function | `RemapFoveatedRenderingLinearToNonUniform` | 15 | [go](#fn-remapfoveatedrenderinglineartononuniform-l15) |
| Function | `RemapFoveatedRenderingPrevFrameLinearToNonUniform` | 28 | [go](#fn-remapfoveatedrenderingprevframelineartononuniform-l28) |
| Function | `RemapFoveatedRenderingDensity` | 34 | [go](#fn-remapfoveatedrenderingdensity-l34) |
| Function | `RemapFoveatedRenderingPrevFrameDensity` | 40 | [go](#fn-remapfoveatedrenderingprevframedensity-l40) |
| Function | `RemapFoveatedRenderingNonUniformToLinear` | 46 | [go](#fn-remapfoveatedrenderingnonuniformtolinear-l46) |
| Function | `RemapFoveatedRenderingPrevFrameNonUniformToLinear` | 59 | [go](#fn-remapfoveatedrenderingprevframenonuniformtolinear-l59) |
| Function | `RemapFoveatedRenderingNonUniformToLinearCS` | 65 | [go](#fn-remapfoveatedrenderingnonuniformtolinearcs-l65) |

## Definitions

<a id="mc-unity-foveated-rendering-metal-included-l2"></a>
### Macro: `UNITY_FOVEATED_RENDERING_METAL_INCLUDED`

- line: 2
- snippet: `#define UNITY_FOVEATED_RENDERING_METAL_INCLUDED`

<a id="fn-remapfoveatedrenderinglineartononuniform-l15"></a>
### Function: `RemapFoveatedRenderingLinearToNonUniform`

- line: 15
- snippet: `float2 RemapFoveatedRenderingLinearToNonUniform(float2 uv, bool yFlip = false)`

<a id="fn-remapfoveatedrenderingprevframelineartononuniform-l28"></a>
### Function: `RemapFoveatedRenderingPrevFrameLinearToNonUniform`

- line: 28
- snippet: `float2 RemapFoveatedRenderingPrevFrameLinearToNonUniform(float2 uv, bool yFlip = false)`

<a id="fn-remapfoveatedrenderingdensity-l34"></a>
### Function: `RemapFoveatedRenderingDensity`

- line: 34
- snippet: `float2 RemapFoveatedRenderingDensity(float2 uv, bool yFlip = false)`

<a id="fn-remapfoveatedrenderingprevframedensity-l40"></a>
### Function: `RemapFoveatedRenderingPrevFrameDensity`

- line: 40
- snippet: `float2 RemapFoveatedRenderingPrevFrameDensity(float2 uv, bool yFlip = false)`

<a id="fn-remapfoveatedrenderingnonuniformtolinear-l46"></a>
### Function: `RemapFoveatedRenderingNonUniformToLinear`

- line: 46
- snippet: `float2 RemapFoveatedRenderingNonUniformToLinear(float2 uv, bool yFlip = false)`

<a id="fn-remapfoveatedrenderingprevframenonuniformtolinear-l59"></a>
### Function: `RemapFoveatedRenderingPrevFrameNonUniformToLinear`

- line: 59
- snippet: `float2 RemapFoveatedRenderingPrevFrameNonUniformToLinear(float2 uv, bool yFlip = false)`

<a id="fn-remapfoveatedrenderingnonuniformtolinearcs-l65"></a>
### Function: `RemapFoveatedRenderingNonUniformToLinearCS`

- line: 65
- snippet: `float2 RemapFoveatedRenderingNonUniformToLinearCS(float2 uv, bool yFlip = false)`

## Code

```hlsl
#ifndef UNITY_FOVEATED_RENDERING_METAL_INCLUDED
#define UNITY_FOVEATED_RENDERING_METAL_INCLUDED

#if !defined(UNITY_COMPILER_DXC) && (defined(UNITY_PLATFORM_OSX) || defined(UNITY_PLATFORM_IOS) || defined(UNITY_PLATFORM_VISIONOS))

    // These are tokens that hlslcc is looking for in order to inject Variable Rasterization Rate MSL code.
    // DO NOT RENAME unless you also change logic in translation.
    // They should be used in conjunction with a 'mad' instruction where the order of parameters must be:
    // Param 1 - uv to be remapped
    // Param 2 - token
    // Param 3 - stereo eye index
    float2 _UV_HlslccVRRDistort;
    float2 _UV_HlslccVRRResolve;

    float2 RemapFoveatedRenderingLinearToNonUniform(float2 uv, bool yFlip = false)
    {
        if (yFlip)
            uv.y = 1.0 - uv.y;

        uv = mad(uv, _UV_HlslccVRRResolve, unity_StereoEyeIndex);

        if (yFlip)
            uv.y = 1.0 - uv.y;

        return uv;
    }

    float2 RemapFoveatedRenderingPrevFrameLinearToNonUniform(float2 uv, bool yFlip = false)
    {
        // TODO : implement me to support eye tracking that can change the remap each frame
        return RemapFoveatedRenderingLinearToNonUniform(uv, yFlip);
    }

    float2 RemapFoveatedRenderingDensity(float2 uv, bool yFlip = false)
    {
        // TODO: Implement density look up
        return uv;
    }

    float2 RemapFoveatedRenderingPrevFrameDensity(float2 uv, bool yFlip = false)
    {
        // TODO : implement me to support eye tracking that can change the remap each frame
        return RemapFoveatedRenderingDensity(uv, yFlip);
    }

    float2 RemapFoveatedRenderingNonUniformToLinear(float2 uv, bool yFlip = false)
    {
        if (yFlip)
            uv.y = 1.0 - uv.y;

        uv = mad(uv, _UV_HlslccVRRDistort, unity_StereoEyeIndex);

        if (yFlip)
            uv.y = 1.0 - uv.y;

        return uv;
    }

    float2 RemapFoveatedRenderingPrevFrameNonUniformToLinear(float2 uv, bool yFlip = false)
    {
        // TODO : implement me to support eye tracking that can change the remap each frame
        return RemapFoveatedRenderingNonUniformToLinear(uv, yFlip);
    }

    float2 RemapFoveatedRenderingNonUniformToLinearCS(float2 uv, bool yFlip = false)
    {
        uv /= _ScreenSize.xy;

        if (yFlip)
            uv.y = 1.0 - uv.y;

        uv = mad(uv, _UV_HlslccVRRDistort, unity_StereoEyeIndex);

        if (yFlip)
            uv.y = 1.0 - uv.y;

        return uv * _ScreenSize.xy;
    }

    // Adapt old remap functions to their new name
    float2 RemapFoveatedRenderingResolve(float2 uv) { return RemapFoveatedRenderingLinearToNonUniform(uv); }
    float2 RemapFoveatedRenderingPrevFrameResolve(float2 uv) {return RemapFoveatedRenderingPrevFrameLinearToNonUniform(uv); }
    float2 RemapFoveatedRenderingDistort(float2 uv) { return RemapFoveatedRenderingNonUniformToLinear(uv); }
    float2 RemapFoveatedRenderingPrevFrameDistort(float2 uv) { return RemapFoveatedRenderingPrevFrameNonUniformToLinear(uv); }
    int2 RemapFoveatedRenderingDistortCS(int2 positionCS, bool yflip) { return RemapFoveatedRenderingNonUniformToLinearCS(positionCS, yflip); }

#endif

#endif // UNITY_FOVEATED_RENDERING_METAL_INCLUDED
```
