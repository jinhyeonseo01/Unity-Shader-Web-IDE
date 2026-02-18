---
title: "(Generated Code) <URP>/ShaderLibrary/ForwardPlusKeyword.deprecated.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/ForwardPlusKeyword.deprecated.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 24
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_FORWARD_PLUS_KEYWORD_DEPRECATED_INCLUDED` | 2 | [go](#mc-universal-forward-plus-keyword-deprecated-included-l2) |
| Macro | `USE_FORWARD_PLUS` | 17 | [go](#mc-use-forward-plus-l17) |
| Macro | `FORWARD_PLUS_SUBTRACTIVE_LIGHT_CHECK` | 18 | [go](#mc-forward-plus-subtractive-light-check-l18) |
| Macro | `_CLUSTER_LIGHT_LOOP` | 20 | [go](#mc-cluster-light-loop-l20) |

## Definitions

<a id="mc-universal-forward-plus-keyword-deprecated-included-l2"></a>
### Macro: `UNIVERSAL_FORWARD_PLUS_KEYWORD_DEPRECATED_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_FORWARD_PLUS_KEYWORD_DEPRECATED_INCLUDED`

<a id="mc-use-forward-plus-l17"></a>
### Macro: `USE_FORWARD_PLUS`

- line: 17
- snippet: `#define USE_FORWARD_PLUS USE_CLUSTER_LIGHT_LOOP`

<a id="mc-forward-plus-subtractive-light-check-l18"></a>
### Macro: `FORWARD_PLUS_SUBTRACTIVE_LIGHT_CHECK`

- line: 18
- snippet: `#define FORWARD_PLUS_SUBTRACTIVE_LIGHT_CHECK CLUSTER_LIGHT_LOOP_SUBTRACTIVE_LIGHT_CHECK`

<a id="mc-cluster-light-loop-l20"></a>
### Macro: `_CLUSTER_LIGHT_LOOP`

- line: 20
- snippet: `#define _CLUSTER_LIGHT_LOOP 1`

## Code

```hlsl
#ifndef UNIVERSAL_FORWARD_PLUS_KEYWORD_DEPRECATED_INCLUDED
#define UNIVERSAL_FORWARD_PLUS_KEYWORD_DEPRECATED_INCLUDED

// _FORWARD_PLUS keyword deprecated in 6.1
// We will emit a warning and define deprecated macros for backwards compatibility.
// This file will be removed in a future release.

// To upgrade custom shaders, replace all instances of the deprecated macros (left) with the new macros (right):
// _FORWARD_PLUS                         _CLUSTER_LIGHT_LOOP
// USE_FORWARD_PLUS                      USE_CLUSTER_LIGHT_LOOP
// FORWARD_PLUS_SUBTRACTIVE_LIGHT_CHECK  CLUSTER_LIGHT_LOOP_SUBTRACTIVE_LIGHT_CHECK
#if defined(_FORWARD_PLUS_KEYWORD_DECLARED) || defined(_FORWARD_PLUS)
#warning _FORWARD_PLUS shader keyword has been deprecated. Please update your shaders to use _CLUSTER_LIGHT_LOOP shader keyword instead, otherwise shader compilation times may be negatively affected.
#endif

#if defined(_FORWARD_PLUS)
#define USE_FORWARD_PLUS USE_CLUSTER_LIGHT_LOOP
#define FORWARD_PLUS_SUBTRACTIVE_LIGHT_CHECK CLUSTER_LIGHT_LOOP_SUBTRACTIVE_LIGHT_CHECK
#if !defined(_CLUSTER_LIGHT_LOOP)
#define _CLUSTER_LIGHT_LOOP 1
#endif
#endif

#endif
```
