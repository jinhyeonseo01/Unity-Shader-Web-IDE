---
title: "(Generated Code) <URP>/ShaderLibrary/ShaderVariablesFunctions.deprecated.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/ShaderVariablesFunctions.deprecated.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 17
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_SHADER_VARIABLES_FUNCTIONS_DEPRECATED_INCLUDED` | 2 | [go](#mc-unity-shader-variables-functions-deprecated-included-l2) |
| Function | `ComputeScreenPos` | 9 | [go](#fn-computescreenpos-l9) |

## Definitions

<a id="mc-unity-shader-variables-functions-deprecated-included-l2"></a>
### Macro: `UNITY_SHADER_VARIABLES_FUNCTIONS_DEPRECATED_INCLUDED`

- line: 2
- snippet: `#define UNITY_SHADER_VARIABLES_FUNCTIONS_DEPRECATED_INCLUDED`

<a id="fn-computescreenpos-l9"></a>
### Function: `ComputeScreenPos`

- line: 9
- snippet: `float4 ComputeScreenPos(float4 positionCS)`

## Code

```hlsl
#ifndef UNITY_SHADER_VARIABLES_FUNCTIONS_DEPRECATED_INCLUDED
#define UNITY_SHADER_VARIABLES_FUNCTIONS_DEPRECATED_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Input.hlsl"

// Deprecated: A confusingly named and duplicate function that scales clipspace to unity NDC range. (-w < x(-y) < w --> 0 < xy < w)
// Use GetVertexPositionInputs().positionNDC instead for vertex shader
// Or a similar function in Common.hlsl, ComputeNormalizedDeviceCoordinatesWithZ()
float4 ComputeScreenPos(float4 positionCS)
{
    float4 o = positionCS * 0.5f;
    o.xy = float2(o.x, o.y * _ProjectionParams.x) + o.w;
    o.zw = positionCS.zw;
    return o;
}

#endif // UNITY_SHADER_VARIABLES_FUNCTIONS_DEPRECATED_INCLUDED
```
