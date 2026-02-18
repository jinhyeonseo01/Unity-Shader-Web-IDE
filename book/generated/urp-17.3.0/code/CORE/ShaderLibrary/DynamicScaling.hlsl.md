---
title: "(Generated Code) <CORE>/ShaderLibrary/DynamicScaling.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/DynamicScaling.hlsl`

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
| Macro | `UNITY_DYNAMIC_SCALING_INCLUDED` | 2 | [go](#mc-unity-dynamic-scaling-included-l2) |
| Function | `DynamicScalingApplyScaleBias` | 4 | [go](#fn-dynamicscalingapplyscalebias-l4) |
| Function | `DynamicScalingRemoveScaleBias` | 9 | [go](#fn-dynamicscalingremovescalebias-l9) |
| Macro | `DYNAMIC_SCALING_APPLY_SCALEBIAS` | 14 | [go](#mc-dynamic-scaling-apply-scalebias-l14) |
| Macro | `DYNAMIC_SCALING_REMOVE_SCALEBIAS` | 15 | [go](#mc-dynamic-scaling-remove-scalebias-l15) |

## Definitions

<a id="mc-unity-dynamic-scaling-included-l2"></a>
### Macro: `UNITY_DYNAMIC_SCALING_INCLUDED`

- line: 2
- snippet: `#define UNITY_DYNAMIC_SCALING_INCLUDED`

<a id="fn-dynamicscalingapplyscalebias-l4"></a>
### Function: `DynamicScalingApplyScaleBias`

- line: 4
- snippet: `float2 DynamicScalingApplyScaleBias(float2 xy, float4 dynamicScalingScaleBias)`

<a id="fn-dynamicscalingremovescalebias-l9"></a>
### Function: `DynamicScalingRemoveScaleBias`

- line: 9
- snippet: `float2 DynamicScalingRemoveScaleBias(float2 xy, float4 dynamicScalingScaleBias)`

<a id="mc-dynamic-scaling-apply-scalebias-l14"></a>
### Macro: `DYNAMIC_SCALING_APPLY_SCALEBIAS`

- line: 14
- snippet: `#define DYNAMIC_SCALING_APPLY_SCALEBIAS(uv)  DynamicScalingApplyScaleBias(uv, _BlitScaleBias)`

<a id="mc-dynamic-scaling-remove-scalebias-l15"></a>
### Macro: `DYNAMIC_SCALING_REMOVE_SCALEBIAS`

- line: 15
- snippet: `#define DYNAMIC_SCALING_REMOVE_SCALEBIAS(uv) DynamicScalingRemoveScaleBias(uv, _BlitScaleBias)`

## Code

```hlsl
#ifndef UNITY_DYNAMIC_SCALING_INCLUDED
#define UNITY_DYNAMIC_SCALING_INCLUDED

float2 DynamicScalingApplyScaleBias(float2 xy, float4 dynamicScalingScaleBias)
{
    return dynamicScalingScaleBias.zw + xy * dynamicScalingScaleBias.xy;
}

float2 DynamicScalingRemoveScaleBias(float2 xy, float4 dynamicScalingScaleBias)
{
    return (xy - dynamicScalingScaleBias.zw) / dynamicScalingScaleBias.xy;
}

#define DYNAMIC_SCALING_APPLY_SCALEBIAS(uv)  DynamicScalingApplyScaleBias(uv, _BlitScaleBias)
#define DYNAMIC_SCALING_REMOVE_SCALEBIAS(uv) DynamicScalingRemoveScaleBias(uv, _BlitScaleBias)

#endif // UNITY_DYNAMIC_SCALING_INCLUDED
```
