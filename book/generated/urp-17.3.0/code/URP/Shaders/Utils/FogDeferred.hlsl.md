---
title: "(Generated Code) <URP>/Shaders/Utils/FogDeferred.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/Utils/FogDeferred.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 49
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_FOG_DEFERRED` | 4 | [go](#mc-universal-fog-deferred-l4) |
| Struct | `Attributes` | 8 | [go](#st-attributes-l8) |
| Struct | `Varyings` | 15 | [go](#st-varyings-l15) |
| Function | `Vertex` | 22 | [go](#fn-vertex-l22) |
| Function | `Frag` | 36 | [go](#fn-frag-l36) |

## Definitions

<a id="mc-universal-fog-deferred-l4"></a>
### Macro: `UNIVERSAL_FOG_DEFERRED`

- line: 4
- snippet: `#define UNIVERSAL_FOG_DEFERRED`

<a id="st-attributes-l8"></a>
### Struct: `Attributes`

- line: 8
- snippet: `struct Attributes`

<a id="st-varyings-l15"></a>
### Struct: `Varyings`

- line: 15
- snippet: `struct Varyings`

<a id="fn-vertex-l22"></a>
### Function: `Vertex`

- line: 22
- snippet: `Varyings Vertex(Attributes input)`

<a id="fn-frag-l36"></a>
### Function: `Frag`

- line: 36
- snippet: `half4 Frag(Varyings input) : SV_Target`

## Code

```hlsl
// This file contains functionality to apply Fog as a deferred, full-screen post-processing pass.
// Requires depth texture as input.
#ifndef UNIVERSAL_FOG_DEFERRED
#define UNIVERSAL_FOG_DEFERRED
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferInput.hlsl"

struct Attributes
{
    float4 positionOS : POSITION;
    uint vertexID : SV_VertexID;
    UNITY_VERTEX_INPUT_INSTANCE_ID
};

struct Varyings
{
    float4 positionCS : SV_POSITION;
    UNITY_VERTEX_INPUT_INSTANCE_ID
    UNITY_VERTEX_OUTPUT_STEREO
};

Varyings Vertex(Attributes input)
{
    Varyings output = (Varyings)0;

    UNITY_SETUP_INSTANCE_ID(input);
    UNITY_TRANSFER_INSTANCE_ID(input, output);
    UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(output);

    float3 positionOS = input.positionOS.xyz;
    output.positionCS = float4(positionOS.xy, UNITY_RAW_FAR_CLIP_VALUE, 1.0); // Force triangle to be on zfar

    return output;
}

half4 Frag(Varyings input) : SV_Target
{
    UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);

    GBufferData gBufferData = UnpackGBuffers(input.positionCS.xy);
    float viewZ = LinearEyeDepth(gBufferData.depth, _ZBufferParams); // TODO: This wont work for orthographic camera!
    float nearToFarZ = max(viewZ - _ProjectionParams.y, 0);
    half fogFactor = ComputeFogFactorZ0ToFar(nearToFarZ);
    half fogIntensity = ComputeFogIntensity(fogFactor);

    return half4(unity_FogColor.rgb, fogIntensity);
}

#endif
```
