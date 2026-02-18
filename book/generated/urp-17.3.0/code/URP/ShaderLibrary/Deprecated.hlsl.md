---
title: "(Generated Code) <URP>/ShaderLibrary/Deprecated.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/Deprecated.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 8
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_DEPRECATED_INCLUDED` | 2 | [go](#mc-universal-deprecated-included-l2) |
| Macro | `MAX_PUNCTUAL_LIGHT_SHADOW_SLICES_IN_UBO` | 6 | [go](#mc-max-punctual-light-shadow-slices-in-ubo-l6) |

## Definitions

<a id="mc-universal-deprecated-included-l2"></a>
### Macro: `UNIVERSAL_DEPRECATED_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_DEPRECATED_INCLUDED`

<a id="mc-max-punctual-light-shadow-slices-in-ubo-l6"></a>
### Macro: `MAX_PUNCTUAL_LIGHT_SHADOW_SLICES_IN_UBO`

- line: 6
- snippet: `#define MAX_PUNCTUAL_LIGHT_SHADOW_SLICES_IN_UBO (MAX_VISIBLE_LIGHTS)`

## Code

```hlsl
#ifndef UNIVERSAL_DEPRECATED_INCLUDED
#define UNIVERSAL_DEPRECATED_INCLUDED

// Remove in 2023.2.
// Deprecated define that was used in shadows.hlsl to set the array size of _AdditionalLightsWorldToShadow.
#define MAX_PUNCTUAL_LIGHT_SHADOW_SLICES_IN_UBO (MAX_VISIBLE_LIGHTS)

#endif // UNIVERSAL_DEPRECATED_INCLUDED
```
