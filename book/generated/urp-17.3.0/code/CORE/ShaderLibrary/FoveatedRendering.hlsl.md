---
title: "(Generated Code) <CORE>/ShaderLibrary/FoveatedRendering.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/FoveatedRendering.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 218
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_FOVEATED_RENDERING_INCLUDED` | 2 | [go](#mc-unity-foveated-rendering-included-l2) |
| Macro | `FOVEATED_FLIP_Y` | 19 | [go](#mc-foveated-flip-y-l19) |
| Function | `FoveatedRemapLinearToNonUniform` | 20 | [go](#fn-foveatedremaplineartononuniform-l20) |
| Function | `if` | 22 | [go](#fn-if-l22) |
| Function | `FoveatedRemapPrevFrameLinearToNonUniform` | 31 | [go](#fn-foveatedremapprevframelineartononuniform-l31) |
| Function | `if` | 33 | [go](#fn-if-l33) |
| Function | `FoveatedRemapDensity` | 42 | [go](#fn-foveatedremapdensity-l42) |
| Function | `if` | 44 | [go](#fn-if-l44) |
| Function | `FoveatedRemapPrevFrameDensity` | 53 | [go](#fn-foveatedremapprevframedensity-l53) |
| Function | `if` | 55 | [go](#fn-if-l55) |
| Function | `FoveatedRemapNonUniformToLinear` | 64 | [go](#fn-foveatedremapnonuniformtolinear-l64) |
| Function | `if` | 66 | [go](#fn-if-l66) |
| Function | `FoveatedRemapPrevFrameNonUniformToLinear` | 75 | [go](#fn-foveatedremapprevframenonuniformtolinear-l75) |
| Function | `if` | 77 | [go](#fn-if-l77) |
| Function | `FoveatedRemapLinearToNonUniformCS` | 87 | [go](#fn-foveatedremaplineartononuniformcs-l87) |
| Function | `FoveatedRemapNonUniformToLinearCS` | 92 | [go](#fn-foveatedremapnonuniformtolinearcs-l92) |
| Function | `FoveatedRemapLinearToNonUniform` | 102 | [go](#fn-foveatedremaplineartononuniform-l102) |
| Function | `FoveatedRemapPrevFrameLinearToNonUniform` | 103 | [go](#fn-foveatedremapprevframelineartononuniform-l103) |
| Function | `FoveatedRemapDensity` | 104 | [go](#fn-foveatedremapdensity-l104) |
| Function | `FoveatedRemapPrevFrameDensity` | 105 | [go](#fn-foveatedremapprevframedensity-l105) |
| Function | `FoveatedRemapNonUniformToLinear` | 106 | [go](#fn-foveatedremapnonuniformtolinear-l106) |
| Function | `FoveatedRemapPrevFrameNonUniformToLinear` | 107 | [go](#fn-foveatedremapprevframenonuniformtolinear-l107) |
| Function | `FoveatedRemapLinearToNonUniformCS` | 108 | [go](#fn-foveatedremaplineartononuniformcs-l108) |
| Function | `FoveatedRemapNonUniformToLinearCS` | 109 | [go](#fn-foveatedremapnonuniformtolinearcs-l109) |
| Function | `FoveatedGetPositionInput` | 114 | [go](#fn-foveatedgetpositioninput-l114) |
| Function | `FoveatedPrevFrameGetPositionInput` | 121 | [go](#fn-foveatedprevframegetpositioninput-l121) |
| Function | `FoveatedGetPositionInput` | 128 | [go](#fn-foveatedgetpositioninput-l128) |
| Function | `FoveatedPrevFrameGetPositionInput` | 133 | [go](#fn-foveatedprevframegetpositioninput-l133) |
| Function | `FoveatedGetPositionInput` | 138 | [go](#fn-foveatedgetpositioninput-l138) |
| Function | `FoveatedPrevFrameGetPositionInput` | 145 | [go](#fn-foveatedprevframegetpositioninput-l145) |
| Function | `FoveatedGetPositionInput` | 152 | [go](#fn-foveatedgetpositioninput-l152) |
| Function | `FoveatedPrevFrameGetPositionInput` | 162 | [go](#fn-foveatedprevframegetpositioninput-l162) |
| Function | `FoveatedGetPositionInput` | 172 | [go](#fn-foveatedgetpositioninput-l172) |
| Function | `FoveatedPrevFrameGetPositionInput` | 177 | [go](#fn-foveatedprevframegetpositioninput-l177) |
| Function | `FoveatedGetPositionInput` | 182 | [go](#fn-foveatedgetpositioninput-l182) |
| Function | `FoveatedPrevFrameGetPositionInput` | 194 | [go](#fn-foveatedprevframegetpositioninput-l194) |
| Function | `FoveatedGetPositionInput` | 206 | [go](#fn-foveatedgetpositioninput-l206) |
| Function | `FoveatedPrevFrameGetPositionInput` | 212 | [go](#fn-foveatedprevframegetpositioninput-l212) |

## Definitions

<a id="mc-unity-foveated-rendering-included-l2"></a>
### Macro: `UNITY_FOVEATED_RENDERING_INCLUDED`

- line: 2
- snippet: `#define UNITY_FOVEATED_RENDERING_INCLUDED`

<a id="mc-foveated-flip-y-l19"></a>
### Macro: `FOVEATED_FLIP_Y`

- line: 19
- snippet: `#define FOVEATED_FLIP_Y(uv) uv.y = 1.0f - uv.y`

<a id="fn-foveatedremaplineartononuniform-l20"></a>
### Function: `FoveatedRemapLinearToNonUniform`

- line: 20
- snippet: `float2 FoveatedRemapLinearToNonUniform(float2 uv)`

<a id="fn-if-l22"></a>
### Function: `if`

- line: 22
- snippet: `UNITY_BRANCH if(_FOVEATED_RENDERING_NON_UNIFORM_RASTER)`

<a id="fn-foveatedremapprevframelineartononuniform-l31"></a>
### Function: `FoveatedRemapPrevFrameLinearToNonUniform`

- line: 31
- snippet: `float2 FoveatedRemapPrevFrameLinearToNonUniform(float2 uv)`

<a id="fn-if-l33"></a>
### Function: `if`

- line: 33
- snippet: `UNITY_BRANCH if(_FOVEATED_RENDERING_NON_UNIFORM_RASTER)`

<a id="fn-foveatedremapdensity-l42"></a>
### Function: `FoveatedRemapDensity`

- line: 42
- snippet: `float2 FoveatedRemapDensity(float2 uv)`

<a id="fn-if-l44"></a>
### Function: `if`

- line: 44
- snippet: `UNITY_BRANCH if(_FOVEATED_RENDERING_NON_UNIFORM_RASTER)`

<a id="fn-foveatedremapprevframedensity-l53"></a>
### Function: `FoveatedRemapPrevFrameDensity`

- line: 53
- snippet: `float2 FoveatedRemapPrevFrameDensity(float2 uv)`

<a id="fn-if-l55"></a>
### Function: `if`

- line: 55
- snippet: `UNITY_BRANCH if(_FOVEATED_RENDERING_NON_UNIFORM_RASTER)`

<a id="fn-foveatedremapnonuniformtolinear-l64"></a>
### Function: `FoveatedRemapNonUniformToLinear`

- line: 64
- snippet: `float2 FoveatedRemapNonUniformToLinear(float2 uv)`

<a id="fn-if-l66"></a>
### Function: `if`

- line: 66
- snippet: `UNITY_BRANCH if(_FOVEATED_RENDERING_NON_UNIFORM_RASTER)`

<a id="fn-foveatedremapprevframenonuniformtolinear-l75"></a>
### Function: `FoveatedRemapPrevFrameNonUniformToLinear`

- line: 75
- snippet: `float2 FoveatedRemapPrevFrameNonUniformToLinear(float2 uv)`

<a id="fn-if-l77"></a>
### Function: `if`

- line: 77
- snippet: `UNITY_BRANCH if(_FOVEATED_RENDERING_NON_UNIFORM_RASTER)`

<a id="fn-foveatedremaplineartononuniformcs-l87"></a>
### Function: `FoveatedRemapLinearToNonUniformCS`

- line: 87
- snippet: `float2 FoveatedRemapLinearToNonUniformCS(float2 positionCS)`

<a id="fn-foveatedremapnonuniformtolinearcs-l92"></a>
### Function: `FoveatedRemapNonUniformToLinearCS`

- line: 92
- snippet: `float2 FoveatedRemapNonUniformToLinearCS(float2 positionCS)`

<a id="fn-foveatedremaplineartononuniform-l102"></a>
### Function: `FoveatedRemapLinearToNonUniform`

- line: 102
- snippet: `float2 FoveatedRemapLinearToNonUniform(float2 uv) {return uv;}`

<a id="fn-foveatedremapprevframelineartononuniform-l103"></a>
### Function: `FoveatedRemapPrevFrameLinearToNonUniform`

- line: 103
- snippet: `float2 FoveatedRemapPrevFrameLinearToNonUniform(float2 uv) {return uv;}`

<a id="fn-foveatedremapdensity-l104"></a>
### Function: `FoveatedRemapDensity`

- line: 104
- snippet: `float2 FoveatedRemapDensity(float2 uv) {return uv;}`

<a id="fn-foveatedremapprevframedensity-l105"></a>
### Function: `FoveatedRemapPrevFrameDensity`

- line: 105
- snippet: `float2 FoveatedRemapPrevFrameDensity(float2 uv) {return uv;}`

<a id="fn-foveatedremapnonuniformtolinear-l106"></a>
### Function: `FoveatedRemapNonUniformToLinear`

- line: 106
- snippet: `float2 FoveatedRemapNonUniformToLinear(float2 uv) {return uv;}`

<a id="fn-foveatedremapprevframenonuniformtolinear-l107"></a>
### Function: `FoveatedRemapPrevFrameNonUniformToLinear`

- line: 107
- snippet: `float2 FoveatedRemapPrevFrameNonUniformToLinear(float2 uv) {return uv;}`

<a id="fn-foveatedremaplineartononuniformcs-l108"></a>
### Function: `FoveatedRemapLinearToNonUniformCS`

- line: 108
- snippet: `float2 FoveatedRemapLinearToNonUniformCS(float2 positionCS) {return positionCS;}`

<a id="fn-foveatedremapnonuniformtolinearcs-l109"></a>
### Function: `FoveatedRemapNonUniformToLinearCS`

- line: 109
- snippet: `float2 FoveatedRemapNonUniformToLinearCS(float2 positionCS) {return positionCS;}`

<a id="fn-foveatedgetpositioninput-l114"></a>
### Function: `FoveatedGetPositionInput`

- line: 114
- snippet: `PositionInputs FoveatedGetPositionInput(float2 positionSS, float2 invScreenSize, uint2 tileCoord)`

<a id="fn-foveatedprevframegetpositioninput-l121"></a>
### Function: `FoveatedPrevFrameGetPositionInput`

- line: 121
- snippet: `PositionInputs FoveatedPrevFrameGetPositionInput(float2 positionSS, float2 invScreenSize, uint2 tileCoord)`

<a id="fn-foveatedgetpositioninput-l128"></a>
### Function: `FoveatedGetPositionInput`

- line: 128
- snippet: `PositionInputs FoveatedGetPositionInput(float2 positionSS, float2 invScreenSize)`

<a id="fn-foveatedprevframegetpositioninput-l133"></a>
### Function: `FoveatedPrevFrameGetPositionInput`

- line: 133
- snippet: `PositionInputs FoveatedPrevFrameGetPositionInput(float2 positionSS, float2 invScreenSize)`

<a id="fn-foveatedgetpositioninput-l138"></a>
### Function: `FoveatedGetPositionInput`

- line: 138
- snippet: `PositionInputs FoveatedGetPositionInput(float2 positionSS, float2 invScreenSize, float3 positionWS)`

<a id="fn-foveatedprevframegetpositioninput-l145"></a>
### Function: `FoveatedPrevFrameGetPositionInput`

- line: 145
- snippet: `PositionInputs FoveatedPrevFrameGetPositionInput(float2 positionSS, float2 invScreenSize, float3 positionWS)`

<a id="fn-foveatedgetpositioninput-l152"></a>
### Function: `FoveatedGetPositionInput`

- line: 152
- snippet: `PositionInputs FoveatedGetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth, float linearDepth, float3 positionWS, uint2 tileCoord)`

<a id="fn-foveatedprevframegetpositioninput-l162"></a>
### Function: `FoveatedPrevFrameGetPositionInput`

- line: 162
- snippet: `PositionInputs FoveatedPrevFrameGetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth, float linearDepth, float3 positionWS, uint2 tileCoord)`

<a id="fn-foveatedgetpositioninput-l172"></a>
### Function: `FoveatedGetPositionInput`

- line: 172
- snippet: `PositionInputs FoveatedGetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth, float linearDepth, float3 positionWS)`

<a id="fn-foveatedprevframegetpositioninput-l177"></a>
### Function: `FoveatedPrevFrameGetPositionInput`

- line: 177
- snippet: `PositionInputs FoveatedPrevFrameGetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth, float linearDepth, float3 positionWS)`

<a id="fn-foveatedgetpositioninput-l182"></a>
### Function: `FoveatedGetPositionInput`

- line: 182
- snippet: `PositionInputs FoveatedGetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth, float4x4 invViewProjMatrix, float4x4 viewMatrix, uint2 tileCoord)`

<a id="fn-foveatedprevframegetpositioninput-l194"></a>
### Function: `FoveatedPrevFrameGetPositionInput`

- line: 194
- snippet: `PositionInputs FoveatedPrevFrameGetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth, float4x4 invViewProjMatrix, float4x4 viewMatrix, uint2 tileCoord)`

<a id="fn-foveatedgetpositioninput-l206"></a>
### Function: `FoveatedGetPositionInput`

- line: 206
- snippet: `PositionInputs FoveatedGetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth, float4x4 invViewProjMatrix, float4x4 viewMatrix)`

<a id="fn-foveatedprevframegetpositioninput-l212"></a>
### Function: `FoveatedPrevFrameGetPositionInput`

- line: 212
- snippet: `PositionInputs FoveatedPrevFrameGetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth, float4x4 invViewProjMatrix, float4x4 viewMatrix)`

## Code

```hlsl
#ifndef UNITY_FOVEATED_RENDERING_INCLUDED
#define UNITY_FOVEATED_RENDERING_INCLUDED

/*#ifndef UNITY_FOVEATED_RENDERING_KEYWORDS_INCLUDED
#error Use #include_with_pragmas "FoveatedRenderingKeywords.hlsl" before including this file
#endif*/

#if defined(SUPPORTS_FOVEATED_RENDERING_NON_UNIFORM_RASTER)

#if defined(SHADER_API_PS5)
    #include "Packages/com.unity.render-pipelines.ps5/ShaderLibrary/API/FoveatedRendering_PSSL.hlsl"
#endif

#if defined(SHADER_API_METAL)
    #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/API/FoveatedRendering_Metal.hlsl"
#endif

// coordinate remapping functions for foveated rendering
#define FOVEATED_FLIP_Y(uv) uv.y = 1.0f - uv.y
float2 FoveatedRemapLinearToNonUniform(float2 uv)
{
    UNITY_BRANCH if(_FOVEATED_RENDERING_NON_UNIFORM_RASTER)
    {
        FOVEATED_FLIP_Y(uv);
        uv = RemapFoveatedRenderingLinearToNonUniform(uv);
        FOVEATED_FLIP_Y(uv);
    }
    return uv;
}

float2 FoveatedRemapPrevFrameLinearToNonUniform(float2 uv)
{
    UNITY_BRANCH if(_FOVEATED_RENDERING_NON_UNIFORM_RASTER)
    {
        FOVEATED_FLIP_Y(uv);
        uv = RemapFoveatedRenderingPrevFrameLinearToNonUniform(uv);
        FOVEATED_FLIP_Y(uv);
    }
    return uv;
}

float2 FoveatedRemapDensity(float2 uv)
{
    UNITY_BRANCH if(_FOVEATED_RENDERING_NON_UNIFORM_RASTER)
    {
        FOVEATED_FLIP_Y(uv);
        uv = RemapFoveatedRenderingDensity(uv);
        FOVEATED_FLIP_Y(uv);
    }
    return uv;
}

float2 FoveatedRemapPrevFrameDensity(float2 uv)
{
    UNITY_BRANCH if(_FOVEATED_RENDERING_NON_UNIFORM_RASTER)
    {
        FOVEATED_FLIP_Y(uv);
        uv = RemapFoveatedRenderingPrevFrameDensity(uv);
        FOVEATED_FLIP_Y(uv);
    }
    return uv;
}

float2 FoveatedRemapNonUniformToLinear(float2 uv)
{
    UNITY_BRANCH if(_FOVEATED_RENDERING_NON_UNIFORM_RASTER)
    {
        FOVEATED_FLIP_Y(uv);
        uv = RemapFoveatedRenderingNonUniformToLinear(uv);
        FOVEATED_FLIP_Y(uv);
    }
    return uv;
}

float2 FoveatedRemapPrevFrameNonUniformToLinear(float2 uv)
{
    UNITY_BRANCH if(_FOVEATED_RENDERING_NON_UNIFORM_RASTER)
    {
        FOVEATED_FLIP_Y(uv);
        uv = RemapFoveatedRenderingPrevFrameNonUniformToLinear(uv);
        FOVEATED_FLIP_Y(uv);
    }
    return uv;
}
#undef FOVEATED_FLIP_Y

float2 FoveatedRemapLinearToNonUniformCS(float2 positionCS)
{
    return FoveatedRemapLinearToNonUniform(positionCS * _ScreenSize.zw) * _ScreenSize.xy;
}

float2 FoveatedRemapNonUniformToLinearCS(float2 positionCS)
{
    UNITY_BRANCH if(_FOVEATED_RENDERING_NON_UNIFORM_RASTER)
        positionCS = RemapFoveatedRenderingNonUniformToLinearCS(positionCS, true);
    return positionCS;
}

#else // SUPPORTS_FOVEATED_RENDERING_NON_UNIFORM_RASTER

// dummy coordinate remapping functions for non-foveated rendering
float2 FoveatedRemapLinearToNonUniform(float2 uv) {return uv;}
float2 FoveatedRemapPrevFrameLinearToNonUniform(float2 uv) {return uv;}
float2 FoveatedRemapDensity(float2 uv) {return uv;}
float2 FoveatedRemapPrevFrameDensity(float2 uv) {return uv;}
float2 FoveatedRemapNonUniformToLinear(float2 uv) {return uv;}
float2 FoveatedRemapPrevFrameNonUniformToLinear(float2 uv) {return uv;}
float2 FoveatedRemapLinearToNonUniformCS(float2 positionCS) {return positionCS;}
float2 FoveatedRemapNonUniformToLinearCS(float2 positionCS) {return positionCS;}

#endif

// foveated version of GetPositionInput() functions
PositionInputs FoveatedGetPositionInput(float2 positionSS, float2 invScreenSize, uint2 tileCoord)
{
    PositionInputs posInput = GetPositionInput(positionSS, invScreenSize, tileCoord);
    posInput.positionNDC = FoveatedRemapNonUniformToLinear(posInput.positionNDC);
    return posInput;
}

PositionInputs FoveatedPrevFrameGetPositionInput(float2 positionSS, float2 invScreenSize, uint2 tileCoord)
{
    PositionInputs posInput = GetPositionInput(positionSS, invScreenSize, tileCoord);
    posInput.positionNDC = FoveatedRemapPrevFrameNonUniformToLinear(posInput.positionNDC);
    return posInput;
}

PositionInputs FoveatedGetPositionInput(float2 positionSS, float2 invScreenSize)
{
    return FoveatedGetPositionInput(positionSS, invScreenSize, uint2(0, 0));
}

PositionInputs FoveatedPrevFrameGetPositionInput(float2 positionSS, float2 invScreenSize)
{
    return FoveatedPrevFrameGetPositionInput(positionSS, invScreenSize, uint2(0, 0));
}

PositionInputs FoveatedGetPositionInput(float2 positionSS, float2 invScreenSize, float3 positionWS)
{
    PositionInputs posInput = FoveatedGetPositionInput(positionSS, invScreenSize, uint2(0, 0));
    posInput.positionWS = positionWS;
    return posInput;
}

PositionInputs FoveatedPrevFrameGetPositionInput(float2 positionSS, float2 invScreenSize, float3 positionWS)
{
    PositionInputs posInput = FoveatedPrevFrameGetPositionInput(positionSS, invScreenSize, uint2(0, 0));
    posInput.positionWS = positionWS;
    return posInput;
}

PositionInputs FoveatedGetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth, float linearDepth, float3 positionWS, uint2 tileCoord)
{
    PositionInputs posInput = FoveatedGetPositionInput(positionSS, invScreenSize, tileCoord);
    posInput.positionWS = positionWS;
    posInput.deviceDepth = deviceDepth;
    posInput.linearDepth = linearDepth;

    return posInput;
}

PositionInputs FoveatedPrevFrameGetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth, float linearDepth, float3 positionWS, uint2 tileCoord)
{
    PositionInputs posInput = FoveatedPrevFrameGetPositionInput(positionSS, invScreenSize, tileCoord);
    posInput.positionWS = positionWS;
    posInput.deviceDepth = deviceDepth;
    posInput.linearDepth = linearDepth;

    return posInput;
}

PositionInputs FoveatedGetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth, float linearDepth, float3 positionWS)
{
    return FoveatedGetPositionInput(positionSS, invScreenSize, deviceDepth, linearDepth, positionWS, uint2(0, 0));
}

PositionInputs FoveatedPrevFrameGetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth, float linearDepth, float3 positionWS)
{
    return FoveatedPrevFrameGetPositionInput(positionSS, invScreenSize, deviceDepth, linearDepth, positionWS, uint2(0, 0));
}

PositionInputs FoveatedGetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth,
    float4x4 invViewProjMatrix, float4x4 viewMatrix,
    uint2 tileCoord)
{
    PositionInputs posInput = FoveatedGetPositionInput(positionSS, invScreenSize, tileCoord);
    posInput.positionWS = ComputeWorldSpacePosition(posInput.positionNDC, deviceDepth, invViewProjMatrix);
    posInput.deviceDepth = deviceDepth;
    posInput.linearDepth = LinearEyeDepth(posInput.positionWS, viewMatrix);

    return posInput;
}

PositionInputs FoveatedPrevFrameGetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth,
    float4x4 invViewProjMatrix, float4x4 viewMatrix,
    uint2 tileCoord)
{
    PositionInputs posInput = FoveatedPrevFrameGetPositionInput(positionSS, invScreenSize, tileCoord);
    posInput.positionWS = ComputeWorldSpacePosition(posInput.positionNDC, deviceDepth, invViewProjMatrix);
    posInput.deviceDepth = deviceDepth;
    posInput.linearDepth = LinearEyeDepth(posInput.positionWS, viewMatrix);

    return posInput;
}

PositionInputs FoveatedGetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth,
                                float4x4 invViewProjMatrix, float4x4 viewMatrix)
{
    return FoveatedGetPositionInput(positionSS, invScreenSize, deviceDepth, invViewProjMatrix, viewMatrix, uint2(0, 0));
}

PositionInputs FoveatedPrevFrameGetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth,
                                float4x4 invViewProjMatrix, float4x4 viewMatrix)
{
    return FoveatedPrevFrameGetPositionInput(positionSS, invScreenSize, deviceDepth, invViewProjMatrix, viewMatrix, uint2(0, 0));
}

#endif // UNITY_FOVEATED_RENDERING_INCLUDED
```
