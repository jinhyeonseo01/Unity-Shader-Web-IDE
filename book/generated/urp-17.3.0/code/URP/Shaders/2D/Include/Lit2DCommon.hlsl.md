---
title: "(Generated Code) <URP>/Shaders/2D/Include/Lit2DCommon.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/2D/Include/Lit2DCommon.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 52
- 파일 인덱스: [code/index.md](../../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `_LIT_2D_COMMON` | 2 | [go](#mc-lit-2d-common-l2) |
| Function | `CommonLitVertex` | 16 | [go](#fn-commonlitvertex-l16) |
| Function | `CommonLitFragment` | 32 | [go](#fn-commonlitfragment-l32) |

## Definitions

<a id="mc-lit-2d-common-l2"></a>
### Macro: `_LIT_2D_COMMON`

- line: 2
- snippet: `#define _LIT_2D_COMMON`

<a id="fn-commonlitvertex-l16"></a>
### Function: `CommonLitVertex`

- line: 16
- snippet: `Varyings CommonLitVertex(Attributes input)`

<a id="fn-commonlitfragment-l32"></a>
### Function: `CommonLitFragment`

- line: 32
- snippet: `half4 CommonLitFragment(Varyings input, half4 color)`

## Code

```hlsl
#ifndef _LIT_2D_COMMON
#define _LIT_2D_COMMON

#include "Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/CombinedShapeLightShared.hlsl"

TEXTURE2D(_MainTex);
SAMPLER(sampler_MainTex);
UNITY_TEXTURE_STREAMING_DEBUG_VARS_FOR_TEX(_MainTex);

TEXTURE2D(_MaskTex);
SAMPLER(sampler_MaskTex);

TEXTURE2D(_NormalMap);
SAMPLER(sampler_NormalMap);

Varyings CommonLitVertex(Attributes input)
{
    Varyings o = (Varyings) 0;
    UNITY_SETUP_INSTANCE_ID(input);
    UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(o);

    o.positionCS = TransformObjectToHClip(input.positionOS);
#if defined(DEBUG_DISPLAY)
    o.positionWS = TransformObjectToWorld(input.positionOS);
    o.normalWS = TransformObjectToWorldDir(input.normal);
#endif
    o.uv = input.uv;
    o.lightingUV = half2(ComputeScreenPos(o.positionCS / o.positionCS.w).xy);
    return o;
}

half4 CommonLitFragment(Varyings input, half4 color)
{
    const half4 main = color * SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, input.uv);
    const half4 mask = SAMPLE_TEXTURE2D(_MaskTex, sampler_MaskTex, input.uv);
    const half3 normalTS = UnpackNormal(SAMPLE_TEXTURE2D(_NormalMap, sampler_NormalMap, input.uv));
    
    SurfaceData2D surfaceData;
    InputData2D inputData;

    InitializeSurfaceData(main.rgb, main.a, mask, normalTS, surfaceData);
    InitializeInputData(input.uv, input.lightingUV, inputData);

#if defined(DEBUG_DISPLAY)
    SETUP_DEBUG_TEXTURE_DATA_2D_NO_TS(inputData, input.positionWS, input.positionCS, _MainTex);
    surfaceData.normalWS = input.normalWS;
#endif

    return CombinedShapeLightShared(surfaceData, inputData);
}

#endif // _LIT_2D_COMMON
```
