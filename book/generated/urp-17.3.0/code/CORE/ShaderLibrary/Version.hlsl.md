---
title: "(Generated Code) <CORE>/ShaderLibrary/Version.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/Version.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 9
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `SHADER_LIBRARY_VERSION_MAJOR` | 4 | [go](#mc-shader-library-version-major-l4) |
| Macro | `SHADER_LIBRARY_VERSION_MINOR` | 5 | [go](#mc-shader-library-version-minor-l5) |
| Macro | `VERSION_GREATER_EQUAL` | 7 | [go](#mc-version-greater-equal-l7) |
| Macro | `VERSION_LOWER` | 8 | [go](#mc-version-lower-l8) |
| Macro | `VERSION_EQUAL` | 9 | [go](#mc-version-equal-l9) |

## Definitions

<a id="mc-shader-library-version-major-l4"></a>
### Macro: `SHADER_LIBRARY_VERSION_MAJOR`

- line: 4
- snippet: `#define SHADER_LIBRARY_VERSION_MAJOR 13`

<a id="mc-shader-library-version-minor-l5"></a>
### Macro: `SHADER_LIBRARY_VERSION_MINOR`

- line: 5
- snippet: `#define SHADER_LIBRARY_VERSION_MINOR 1`

<a id="mc-version-greater-equal-l7"></a>
### Macro: `VERSION_GREATER_EQUAL`

- line: 7
- snippet: `#define VERSION_GREATER_EQUAL(major, minor) ((SHADER_LIBRARY_VERSION_MAJOR > major) || ((SHADER_LIBRARY_VERSION_MAJOR == major) && (SHADER_LIBRARY_VERSION_MINOR >= minor)))`

<a id="mc-version-lower-l8"></a>
### Macro: `VERSION_LOWER`

- line: 8
- snippet: `#define VERSION_LOWER(major, minor) ((SHADER_LIBRARY_VERSION_MAJOR < major) || ((SHADER_LIBRARY_VERSION_MAJOR == major) && (SHADER_LIBRARY_VERSION_MINOR < minor)))`

<a id="mc-version-equal-l9"></a>
### Macro: `VERSION_EQUAL`

- line: 9
- snippet: `#define VERSION_EQUAL(major, minor) ((SHADER_LIBRARY_VERSION_MAJOR == major) && (SHADER_LIBRARY_VERSION_MINOR == minor))`

## Code

```hlsl
// The old version number system below is deprecated whith Graphic Packages that have move as core package of Unity.
// User should rely on the Macro UNITY_VERSION now to detect which version of Unity is coupled to the current set of pipeline shader
// Example of usage #if UNITY_VERSION >= 202120 to check if the version is above or equal 2021.2
#define SHADER_LIBRARY_VERSION_MAJOR 13
#define SHADER_LIBRARY_VERSION_MINOR 1

#define VERSION_GREATER_EQUAL(major, minor) ((SHADER_LIBRARY_VERSION_MAJOR > major) || ((SHADER_LIBRARY_VERSION_MAJOR == major) && (SHADER_LIBRARY_VERSION_MINOR >= minor)))
#define VERSION_LOWER(major, minor) ((SHADER_LIBRARY_VERSION_MAJOR < major) || ((SHADER_LIBRARY_VERSION_MAJOR == major) && (SHADER_LIBRARY_VERSION_MINOR < minor)))
#define VERSION_EQUAL(major, minor) ((SHADER_LIBRARY_VERSION_MAJOR == major) && (SHADER_LIBRARY_VERSION_MINOR == minor))
```
