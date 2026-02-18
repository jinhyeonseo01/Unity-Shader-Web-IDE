---
title: "(Generated Code) <URP>/ShaderLibrary/UnityTypes.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/UnityTypes.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 21
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_UNITY_TYPES_HLSL` | 2 | [go](#mc-universal-unity-types-hlsl-l2) |
| Macro | `URP_TEXTURE_WRAP_MODE_REPEAT` | 5 | [go](#mc-urp-texture-wrap-mode-repeat-l5) |
| Macro | `URP_TEXTURE_WRAP_MODE_CLAMP` | 6 | [go](#mc-urp-texture-wrap-mode-clamp-l6) |
| Macro | `URP_TEXTURE_WRAP_MODE_MIRROR` | 7 | [go](#mc-urp-texture-wrap-mode-mirror-l7) |
| Macro | `URP_TEXTURE_WRAP_MODE_MIRROR_ONCE` | 8 | [go](#mc-urp-texture-wrap-mode-mirror-once-l8) |
| Macro | `URP_TEXTURE_WRAP_MODE_NONE` | 10 | [go](#mc-urp-texture-wrap-mode-none-l10) |
| Macro | `URP_LIGHT_TYPE_SPOT` | 13 | [go](#mc-urp-light-type-spot-l13) |
| Macro | `URP_LIGHT_TYPE_DIRECTIONAL` | 14 | [go](#mc-urp-light-type-directional-l14) |
| Macro | `URP_LIGHT_TYPE_POINT` | 15 | [go](#mc-urp-light-type-point-l15) |
| Macro | `URP_LIGHT_TYPE_AREA` | 17 | [go](#mc-urp-light-type-area-l17) |
| Macro | `URP_LIGHT_TYPE_RECTANGLE` | 18 | [go](#mc-urp-light-type-rectangle-l18) |
| Macro | `URP_LIGHT_TYPE_DISC` | 19 | [go](#mc-urp-light-type-disc-l19) |

## Definitions

<a id="mc-universal-unity-types-hlsl-l2"></a>
### Macro: `UNIVERSAL_UNITY_TYPES_HLSL`

- line: 2
- snippet: `#define UNIVERSAL_UNITY_TYPES_HLSL`

<a id="mc-urp-texture-wrap-mode-repeat-l5"></a>
### Macro: `URP_TEXTURE_WRAP_MODE_REPEAT`

- line: 5
- snippet: `#define URP_TEXTURE_WRAP_MODE_REPEAT       0`

<a id="mc-urp-texture-wrap-mode-clamp-l6"></a>
### Macro: `URP_TEXTURE_WRAP_MODE_CLAMP`

- line: 6
- snippet: `#define URP_TEXTURE_WRAP_MODE_CLAMP        1`

<a id="mc-urp-texture-wrap-mode-mirror-l7"></a>
### Macro: `URP_TEXTURE_WRAP_MODE_MIRROR`

- line: 7
- snippet: `#define URP_TEXTURE_WRAP_MODE_MIRROR       2`

<a id="mc-urp-texture-wrap-mode-mirror-once-l8"></a>
### Macro: `URP_TEXTURE_WRAP_MODE_MIRROR_ONCE`

- line: 8
- snippet: `#define URP_TEXTURE_WRAP_MODE_MIRROR_ONCE  3`

<a id="mc-urp-texture-wrap-mode-none-l10"></a>
### Macro: `URP_TEXTURE_WRAP_MODE_NONE`

- line: 10
- snippet: `#define URP_TEXTURE_WRAP_MODE_NONE        -1`

<a id="mc-urp-light-type-spot-l13"></a>
### Macro: `URP_LIGHT_TYPE_SPOT`

- line: 13
- snippet: `#define URP_LIGHT_TYPE_SPOT        0`

<a id="mc-urp-light-type-directional-l14"></a>
### Macro: `URP_LIGHT_TYPE_DIRECTIONAL`

- line: 14
- snippet: `#define URP_LIGHT_TYPE_DIRECTIONAL 1`

<a id="mc-urp-light-type-point-l15"></a>
### Macro: `URP_LIGHT_TYPE_POINT`

- line: 15
- snippet: `#define URP_LIGHT_TYPE_POINT       2`

<a id="mc-urp-light-type-area-l17"></a>
### Macro: `URP_LIGHT_TYPE_AREA`

- line: 17
- snippet: `#define URP_LIGHT_TYPE_AREA        3`

<a id="mc-urp-light-type-rectangle-l18"></a>
### Macro: `URP_LIGHT_TYPE_RECTANGLE`

- line: 18
- snippet: `#define URP_LIGHT_TYPE_RECTANGLE   3`

<a id="mc-urp-light-type-disc-l19"></a>
### Macro: `URP_LIGHT_TYPE_DISC`

- line: 19
- snippet: `#define URP_LIGHT_TYPE_DISC        4`

## Code

```hlsl
#ifndef UNIVERSAL_UNITY_TYPES_HLSL
#define UNIVERSAL_UNITY_TYPES_HLSL

// Match  UnityEngine.TextureWrapMode
#define URP_TEXTURE_WRAP_MODE_REPEAT       0
#define URP_TEXTURE_WRAP_MODE_CLAMP        1
#define URP_TEXTURE_WRAP_MODE_MIRROR       2
#define URP_TEXTURE_WRAP_MODE_MIRROR_ONCE  3
// Additional NULL case for shaders
#define URP_TEXTURE_WRAP_MODE_NONE        -1

// Match  UnityEngine.LightType
#define URP_LIGHT_TYPE_SPOT        0
#define URP_LIGHT_TYPE_DIRECTIONAL 1
#define URP_LIGHT_TYPE_POINT       2
// Area and Rectangle are aliases
#define URP_LIGHT_TYPE_AREA        3
#define URP_LIGHT_TYPE_RECTANGLE   3
#define URP_LIGHT_TYPE_DISC        4

#endif //UNIVERSAL_UNITY_TYPES_HLSL
```
