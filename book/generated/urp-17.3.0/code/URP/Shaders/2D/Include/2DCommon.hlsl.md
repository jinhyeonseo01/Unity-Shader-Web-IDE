---
title: "(Generated Code) <URP>/Shaders/2D/Include/2DCommon.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/2D/Include/2DCommon.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 44
- 파일 인덱스: [code/index.md](../../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `_2D_COMMON` | 2 | [go](#mc-2d-common-l2) |
| Function | `CommonUnlitVertex` | 8 | [go](#fn-commonunlitvertex-l8) |
| Function | `CommonUnlitFragment` | 22 | [go](#fn-commonunlitfragment-l22) |

## Definitions

<a id="mc-2d-common-l2"></a>
### Macro: `_2D_COMMON`

- line: 2
- snippet: `#define _2D_COMMON`

<a id="fn-commonunlitvertex-l8"></a>
### Function: `CommonUnlitVertex`

- line: 8
- snippet: `Varyings CommonUnlitVertex(Attributes input)`

<a id="fn-commonunlitfragment-l22"></a>
### Function: `CommonUnlitFragment`

- line: 22
- snippet: `half4 CommonUnlitFragment(Varyings input, half4 color)`

## Code

```hlsl
#ifndef _2D_COMMON
#define _2D_COMMON

TEXTURE2D(_MainTex);
SAMPLER(sampler_MainTex);
UNITY_TEXTURE_STREAMING_DEBUG_VARS_FOR_TEX(_MainTex);

Varyings CommonUnlitVertex(Attributes input)
{
    Varyings o = (Varyings)0;
    UNITY_SETUP_INSTANCE_ID(input);
    UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(o);
    
    o.positionCS = TransformObjectToHClip(input.positionOS);
#if defined(DEBUG_DISPLAY)
    o.positionWS = TransformObjectToWorld(input.positionOS);
#endif
    o.uv = input.uv;
    return o;
}

half4 CommonUnlitFragment(Varyings input, half4 color)
{
    float4 mainTex = color * SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, input.uv);

#if defined(DEBUG_DISPLAY)
    SurfaceData2D surfaceData;
    InputData2D inputData;
    half4 debugColor = 0;

    InitializeSurfaceData(mainTex.rgb, mainTex.a, surfaceData);
    InitializeInputData(input.uv, inputData);
    SETUP_DEBUG_TEXTURE_DATA_2D_NO_TS(inputData, input.positionWS, input.positionCS, _MainTex);

    if (CanDebugOverrideOutputColor(surfaceData, inputData, debugColor))
    {
        return debugColor;
    }
#endif

    return mainTex;
}

#endif // _2D_COMMON
```
