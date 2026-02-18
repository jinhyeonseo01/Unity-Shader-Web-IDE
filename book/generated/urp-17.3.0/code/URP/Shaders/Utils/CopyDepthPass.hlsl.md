---
title: "(Generated Code) <URP>/Shaders/Utils/CopyDepthPass.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/Utils/CopyDepthPass.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 70
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_COPY_DEPTH_PASS_INCLUDED` | 2 | [go](#mc-universal-copy-depth-pass-included-l2) |
| Macro | `MSAA_SAMPLES` | 8 | [go](#mc-msaa-samples-l8) |
| Macro | `MSAA_SAMPLES` | 10 | [go](#mc-msaa-samples-l10) |
| Macro | `MSAA_SAMPLES` | 12 | [go](#mc-msaa-samples-l12) |
| Macro | `MSAA_SAMPLES` | 14 | [go](#mc-msaa-samples-l14) |
| Macro | `DEPTH_TEXTURE_MS` | 18 | [go](#mc-depth-texture-ms-l18) |
| Macro | `DEPTH_TEXTURE` | 19 | [go](#mc-depth-texture-l19) |
| Macro | `LOAD` | 20 | [go](#mc-load-l20) |
| Macro | `SAMPLE` | 21 | [go](#mc-sample-l21) |
| Macro | `DEPTH_TEXTURE_MS` | 23 | [go](#mc-depth-texture-ms-l23) |
| Macro | `DEPTH_TEXTURE` | 24 | [go](#mc-depth-texture-l24) |
| Macro | `LOAD` | 25 | [go](#mc-load-l25) |
| Macro | `SAMPLE` | 26 | [go](#mc-sample-l26) |
| Macro | `DEPTH_DEFAULT_VALUE` | 38 | [go](#mc-depth-default-value-l38) |
| Macro | `DEPTH_OP` | 39 | [go](#mc-depth-op-l39) |
| Macro | `DEPTH_DEFAULT_VALUE` | 41 | [go](#mc-depth-default-value-l41) |
| Macro | `DEPTH_OP` | 42 | [go](#mc-depth-op-l42) |
| Function | `SampleDepth` | 45 | [go](#fn-sampledepth-l45) |

## Definitions

<a id="mc-universal-copy-depth-pass-included-l2"></a>
### Macro: `UNIVERSAL_COPY_DEPTH_PASS_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_COPY_DEPTH_PASS_INCLUDED`

<a id="mc-msaa-samples-l8"></a>
### Macro: `MSAA_SAMPLES`

- line: 8
- snippet: `#define MSAA_SAMPLES 2`

<a id="mc-msaa-samples-l10"></a>
### Macro: `MSAA_SAMPLES`

- line: 10
- snippet: `#define MSAA_SAMPLES 4`

<a id="mc-msaa-samples-l12"></a>
### Macro: `MSAA_SAMPLES`

- line: 12
- snippet: `#define MSAA_SAMPLES 8`

<a id="mc-msaa-samples-l14"></a>
### Macro: `MSAA_SAMPLES`

- line: 14
- snippet: `#define MSAA_SAMPLES 1`

<a id="mc-depth-texture-ms-l18"></a>
### Macro: `DEPTH_TEXTURE_MS`

- line: 18
- snippet: `#define DEPTH_TEXTURE_MS(name, samples) Texture2DMSArray<float, samples> name`

<a id="mc-depth-texture-l19"></a>
### Macro: `DEPTH_TEXTURE`

- line: 19
- snippet: `#define DEPTH_TEXTURE(name) TEXTURE2D_ARRAY_FLOAT(name)`

<a id="mc-load-l20"></a>
### Macro: `LOAD`

- line: 20
- snippet: `#define LOAD(uv, sampleIndex) LOAD_TEXTURE2D_ARRAY_MSAA(_CameraDepthAttachment, uv, unity_StereoEyeIndex, sampleIndex)`

<a id="mc-sample-l21"></a>
### Macro: `SAMPLE`

- line: 21
- snippet: `#define SAMPLE(uv) SAMPLE_TEXTURE2D_ARRAY(_CameraDepthAttachment, sampler_CameraDepthAttachment, uv, unity_StereoEyeIndex).r`

<a id="mc-depth-texture-ms-l23"></a>
### Macro: `DEPTH_TEXTURE_MS`

- line: 23
- snippet: `#define DEPTH_TEXTURE_MS(name, samples) Texture2DMS<float, samples> name`

<a id="mc-depth-texture-l24"></a>
### Macro: `DEPTH_TEXTURE`

- line: 24
- snippet: `#define DEPTH_TEXTURE(name) TEXTURE2D_FLOAT(name)`

<a id="mc-load-l25"></a>
### Macro: `LOAD`

- line: 25
- snippet: `#define LOAD(uv, sampleIndex) LOAD_TEXTURE2D_MSAA(_CameraDepthAttachment, uv, sampleIndex)`

<a id="mc-sample-l26"></a>
### Macro: `SAMPLE`

- line: 26
- snippet: `#define SAMPLE(uv) SAMPLE_DEPTH_TEXTURE(_CameraDepthAttachment, sampler_CameraDepthAttachment, uv)`

<a id="mc-depth-default-value-l38"></a>
### Macro: `DEPTH_DEFAULT_VALUE`

- line: 38
- snippet: `#define DEPTH_DEFAULT_VALUE 1.0`

<a id="mc-depth-op-l39"></a>
### Macro: `DEPTH_OP`

- line: 39
- snippet: `#define DEPTH_OP min`

<a id="mc-depth-default-value-l41"></a>
### Macro: `DEPTH_DEFAULT_VALUE`

- line: 41
- snippet: `#define DEPTH_DEFAULT_VALUE 0.0`

<a id="mc-depth-op-l42"></a>
### Macro: `DEPTH_OP`

- line: 42
- snippet: `#define DEPTH_OP max`

<a id="fn-sampledepth-l45"></a>
### Function: `SampleDepth`

- line: 45
- snippet: `float SampleDepth(float2 uv)`

## Code

```hlsl
#ifndef UNIVERSAL_COPY_DEPTH_PASS_INCLUDED
#define UNIVERSAL_COPY_DEPTH_PASS_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl"

#if defined(_DEPTH_MSAA_2)
    #define MSAA_SAMPLES 2
#elif defined(_DEPTH_MSAA_4)
    #define MSAA_SAMPLES 4
#elif defined(_DEPTH_MSAA_8)
    #define MSAA_SAMPLES 8
#else
    #define MSAA_SAMPLES 1
#endif

#if defined(UNITY_STEREO_INSTANCING_ENABLED) || defined(UNITY_STEREO_MULTIVIEW_ENABLED)
#define DEPTH_TEXTURE_MS(name, samples) Texture2DMSArray<float, samples> name
#define DEPTH_TEXTURE(name) TEXTURE2D_ARRAY_FLOAT(name)
#define LOAD(uv, sampleIndex) LOAD_TEXTURE2D_ARRAY_MSAA(_CameraDepthAttachment, uv, unity_StereoEyeIndex, sampleIndex)
#define SAMPLE(uv) SAMPLE_TEXTURE2D_ARRAY(_CameraDepthAttachment, sampler_CameraDepthAttachment, uv, unity_StereoEyeIndex).r
#else
#define DEPTH_TEXTURE_MS(name, samples) Texture2DMS<float, samples> name
#define DEPTH_TEXTURE(name) TEXTURE2D_FLOAT(name)
#define LOAD(uv, sampleIndex) LOAD_TEXTURE2D_MSAA(_CameraDepthAttachment, uv, sampleIndex)
#define SAMPLE(uv) SAMPLE_DEPTH_TEXTURE(_CameraDepthAttachment, sampler_CameraDepthAttachment, uv)
#endif

#if MSAA_SAMPLES == 1
    DEPTH_TEXTURE(_CameraDepthAttachment);
    SAMPLER(sampler_CameraDepthAttachment);
#else
    DEPTH_TEXTURE_MS(_CameraDepthAttachment, MSAA_SAMPLES);
    float4 _CameraDepthAttachment_TexelSize;
#endif

#if UNITY_REVERSED_Z
    #define DEPTH_DEFAULT_VALUE 1.0
    #define DEPTH_OP min
#else
    #define DEPTH_DEFAULT_VALUE 0.0
    #define DEPTH_OP max
#endif

float SampleDepth(float2 uv)
{
#if MSAA_SAMPLES == 1
    return SAMPLE(uv);
#else
    int2 coord = int2(uv * _CameraDepthAttachment_TexelSize.zw);
    float outDepth = DEPTH_DEFAULT_VALUE;

    UNITY_UNROLL
    for (int i = 0; i < MSAA_SAMPLES; ++i)
        outDepth = DEPTH_OP(LOAD(coord, i), outDepth);
    return outDepth;
#endif
}

#if defined(_OUTPUT_DEPTH)
float frag(Varyings input) : SV_Depth
#else
float frag(Varyings input) : SV_Target
#endif
{
    UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);
    return SampleDepth(input.texcoord);
}

#endif
```
