---
title: "(Generated Code) <URP>/Shaders/2D/Include/InputData2D.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/2D/Include/InputData2D.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 35
- 파일 인덱스: [code/index.md](../../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `INPUT_DATA_2D_INCLUDED` | 3 | [go](#mc-input-data-2d-included-l3) |
| Struct | `InputData2D` | 5 | [go](#st-inputdata2d-l5) |
| Function | `InitializeInputData` | 22 | [go](#fn-initializeinputdata-l22) |
| Function | `InitializeInputData` | 30 | [go](#fn-initializeinputdata-l30) |

## Definitions

<a id="mc-input-data-2d-included-l3"></a>
### Macro: `INPUT_DATA_2D_INCLUDED`

- line: 3
- snippet: `#define INPUT_DATA_2D_INCLUDED`

<a id="st-inputdata2d-l5"></a>
### Struct: `InputData2D`

- line: 5
- snippet: `struct InputData2D`

<a id="fn-initializeinputdata-l22"></a>
### Function: `InitializeInputData`

- line: 22
- snippet: `void InitializeInputData(float2 uv, half2 lightingUV, out InputData2D inputData)`

<a id="fn-initializeinputdata-l30"></a>
### Function: `InitializeInputData`

- line: 30
- snippet: `void InitializeInputData(float2 uv, out InputData2D inputData)`

## Code

```hlsl

#ifndef INPUT_DATA_2D_INCLUDED
#define INPUT_DATA_2D_INCLUDED

struct InputData2D
{
    float2 uv;
    half2 lightingUV;

    #if defined(DEBUG_DISPLAY)
    float3 positionWS;
    float4 positionCS;
    
    // Mipmap Streaming Debug
    float4 texelSize;
    float4 mipInfo;
    float4 streamInfo;
    uint mipCount;
    #endif
};

void InitializeInputData(float2 uv, half2 lightingUV, out InputData2D inputData)
{
    inputData = (InputData2D)0;

    inputData.uv = uv;
    inputData.lightingUV = lightingUV;
}

void InitializeInputData(float2 uv, out InputData2D inputData)
{
    InitializeInputData(uv, 0, inputData);
}

#endif
```
