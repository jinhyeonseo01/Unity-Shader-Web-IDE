---
title: "(Generated Code) <URP>/ShaderLibrary/LightCookie/LightCookieTypes.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/LightCookie/LightCookieTypes.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 13
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_LIGHT_COOKIE_TYPES_INCLUDED` | 2 | [go](#mc-universal-light-cookie-types-included-l2) |
| Macro | `URP_LIGHT_COOKIE_FORMAT_NONE` | 8 | [go](#mc-urp-light-cookie-format-none-l8) |
| Macro | `URP_LIGHT_COOKIE_FORMAT_RGB` | 9 | [go](#mc-urp-light-cookie-format-rgb-l9) |
| Macro | `URP_LIGHT_COOKIE_FORMAT_ALPHA` | 10 | [go](#mc-urp-light-cookie-format-alpha-l10) |
| Macro | `URP_LIGHT_COOKIE_FORMAT_RED` | 11 | [go](#mc-urp-light-cookie-format-red-l11) |

## Definitions

<a id="mc-universal-light-cookie-types-included-l2"></a>
### Macro: `UNIVERSAL_LIGHT_COOKIE_TYPES_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_LIGHT_COOKIE_TYPES_INCLUDED`

<a id="mc-urp-light-cookie-format-none-l8"></a>
### Macro: `URP_LIGHT_COOKIE_FORMAT_NONE`

- line: 8
- snippet: `#define URP_LIGHT_COOKIE_FORMAT_NONE (-1)`

<a id="mc-urp-light-cookie-format-rgb-l9"></a>
### Macro: `URP_LIGHT_COOKIE_FORMAT_RGB`

- line: 9
- snippet: `#define URP_LIGHT_COOKIE_FORMAT_RGB (0)`

<a id="mc-urp-light-cookie-format-alpha-l10"></a>
### Macro: `URP_LIGHT_COOKIE_FORMAT_ALPHA`

- line: 10
- snippet: `#define URP_LIGHT_COOKIE_FORMAT_ALPHA (1)`

<a id="mc-urp-light-cookie-format-red-l11"></a>
### Macro: `URP_LIGHT_COOKIE_FORMAT_RED`

- line: 11
- snippet: `#define URP_LIGHT_COOKIE_FORMAT_RED (2)`

## Code

```hlsl
#ifndef UNIVERSAL_LIGHT_COOKIE_TYPES_INCLUDED
#define UNIVERSAL_LIGHT_COOKIE_TYPES_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/UnityTypes.hlsl"

// Types

#define URP_LIGHT_COOKIE_FORMAT_NONE (-1)
#define URP_LIGHT_COOKIE_FORMAT_RGB (0)
#define URP_LIGHT_COOKIE_FORMAT_ALPHA (1)
#define URP_LIGHT_COOKIE_FORMAT_RED (2)

#endif //UNIVERSAL_LIGHT_COOKIE_TYPES_INCLUDED
```
