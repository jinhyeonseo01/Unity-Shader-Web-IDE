---
title: "(Generated Code) <CORE>/ShaderLibrary/CommonDeprecated.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/CommonDeprecated.hlsl`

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
| Macro | `UNITY_COMMON_DEPRECATED_INCLUDED` | 2 | [go](#mc-unity-common-deprecated-included-l2) |
| Function | `LODDitheringTransition` | 8 | [go](#fn-lodditheringtransition-l8) |

## Definitions

<a id="mc-unity-common-deprecated-included-l2"></a>
### Macro: `UNITY_COMMON_DEPRECATED_INCLUDED`

- line: 2
- snippet: `#define UNITY_COMMON_DEPRECATED_INCLUDED`

<a id="fn-lodditheringtransition-l8"></a>
### Function: `LODDitheringTransition`

- line: 8
- snippet: `void LODDitheringTransition(uint3 fadeMaskSeed, float ditherFactor)`

## Code

```hlsl
#ifndef UNITY_COMMON_DEPRECATED_INCLUDED
#define UNITY_COMMON_DEPRECATED_INCLUDED

// Function that are in this file shouldn't be used. they are obsolete and could be removed in the future
// they are here to keep compatibility with previous version

// Please use void LODDitheringTransition(uint2 fadeMaskSeed, float ditherFactor)
void LODDitheringTransition(uint3 fadeMaskSeed, float ditherFactor)
{
    ditherFactor = ditherFactor < 0.0 ? 1 + ditherFactor : ditherFactor;

    float p = GenerateHashedRandomFloat(fadeMaskSeed);
    p = (ditherFactor >= 0.5) ? p : 1 - p;
    clip(ditherFactor - p);
}

#endif
```
