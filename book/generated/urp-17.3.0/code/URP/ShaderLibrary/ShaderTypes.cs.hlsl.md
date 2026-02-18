---
title: "(Generated Code) <URP>/ShaderLibrary/ShaderTypes.cs.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/ShaderTypes.cs.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 20
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `SHADERTYPES_CS_HLSL` | 6 | [go](#mc-shadertypes-cs-hlsl-l6) |
| Struct | `LightData` | 9 | [go](#st-lightdata-l9) |

## Definitions

<a id="mc-shadertypes-cs-hlsl-l6"></a>
### Macro: `SHADERTYPES_CS_HLSL`

- line: 6
- snippet: `#define SHADERTYPES_CS_HLSL`

<a id="st-lightdata-l9"></a>
### Struct: `LightData`

- line: 9
- snippet: `struct LightData`

## Code

```hlsl
//
// This file was automatically generated. Please don't edit by hand. Execute Editor command [ Edit > Rendering > Generate Shader Includes ] instead
//

#ifndef SHADERTYPES_CS_HLSL
#define SHADERTYPES_CS_HLSL
// Generated from UnityEngine.Rendering.Universal.ShaderInput+LightData
// PackingRules = Exact
struct LightData
{
    float4 position;
    float4 color;
    float4 attenuation;
    float4 spotDirection;
    float4 occlusionProbeChannels;
    uint layerMask;
};


#endif
```
