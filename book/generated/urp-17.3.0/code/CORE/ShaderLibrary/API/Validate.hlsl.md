---
title: "(Generated Code) <CORE>/ShaderLibrary/API/Validate.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/API/Validate.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 38
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `REQUIRE_DEFINED` | 3 | [go](#mc-require-defined-l3) |
| Macro | `UNITY_BRANCH` | 25 | [go](#mc-unity-branch-l25) |
| Macro | `UNITY_FLATTEN` | 28 | [go](#mc-unity-flatten-l28) |
| Macro | `UNITY_UNROLL` | 31 | [go](#mc-unity-unroll-l31) |
| Macro | `UNITY_UNROLLX` | 34 | [go](#mc-unity-unrollx-l34) |
| Macro | `UNITY_LOOP` | 37 | [go](#mc-unity-loop-l37) |

## Definitions

<a id="mc-require-defined-l3"></a>
### Macro: `REQUIRE_DEFINED`

- line: 3
- snippet: `#define REQUIRE_DEFINED(X_) \`

<a id="mc-unity-branch-l25"></a>
### Macro: `UNITY_BRANCH`

- line: 25
- snippet: `#   define UNITY_BRANCH`

<a id="mc-unity-flatten-l28"></a>
### Macro: `UNITY_FLATTEN`

- line: 28
- snippet: `#   define UNITY_FLATTEN`

<a id="mc-unity-unroll-l31"></a>
### Macro: `UNITY_UNROLL`

- line: 31
- snippet: `#   define UNITY_UNROLL`

<a id="mc-unity-unrollx-l34"></a>
### Macro: `UNITY_UNROLLX`

- line: 34
- snippet: `#   define UNITY_UNROLLX(_x)`

<a id="mc-unity-loop-l37"></a>
### Macro: `UNITY_LOOP`

- line: 37
- snippet: `#   define UNITY_LOOP`

## Code

```hlsl
// Wait for a fix from Trunk #error not supported yet
/*
#define REQUIRE_DEFINED(X_) \
    #ifndef X_  \
        #error X_ must be defined (in) the platform include \
    #endif X_  \

REQUIRE_DEFINED(UNITY_UV_STARTS_AT_TOP)
REQUIRE_DEFINED(UNITY_REVERSED_Z)
REQUIRE_DEFINED(UNITY_NEAR_CLIP_VALUE)
REQUIRE_DEFINED(FACE)

REQUIRE_DEFINED(CBUFFER_START)
REQUIRE_DEFINED(CBUFFER_END)

REQUIRE_DEFINED(INITIALIZE_OUTPUT)

*/


// Default values for things that have not been defined in the platform headers

// default flow control attributes
#ifndef UNITY_BRANCH
#   define UNITY_BRANCH
#endif
#ifndef UNITY_FLATTEN
#   define UNITY_FLATTEN
#endif
#ifndef UNITY_UNROLL
#   define UNITY_UNROLL
#endif
#ifndef UNITY_UNROLLX
#   define UNITY_UNROLLX(_x)
#endif
#ifndef UNITY_LOOP
#   define UNITY_LOOP
#endif
```
