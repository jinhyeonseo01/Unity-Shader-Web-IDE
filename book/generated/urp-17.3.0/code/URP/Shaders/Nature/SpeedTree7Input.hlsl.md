---
title: "(Generated Code) <URP>/Shaders/Nature/SpeedTree7Input.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/Nature/SpeedTree7Input.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 29
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_SPEEDTREE7_INPUT_INCLUDED` | 2 | [go](#mc-universal-speedtree7-input-included-l2) |
| Macro | `SPEEDTREE_Y_UP` | 4 | [go](#mc-speedtree-y-up-l4) |
| Macro | `GEOM_TYPE_BRANCH` | 7 | [go](#mc-geom-type-branch-l7) |
| Macro | `SPEEDTREE_ALPHATEST` | 12 | [go](#mc-speedtree-alphatest-l12) |
| Macro | `_Surface` | 27 | [go](#mc-surface-l27) |

## Definitions

<a id="mc-universal-speedtree7-input-included-l2"></a>
### Macro: `UNIVERSAL_SPEEDTREE7_INPUT_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_SPEEDTREE7_INPUT_INCLUDED`

<a id="mc-speedtree-y-up-l4"></a>
### Macro: `SPEEDTREE_Y_UP`

- line: 4
- snippet: `#define SPEEDTREE_Y_UP`

<a id="mc-geom-type-branch-l7"></a>
### Macro: `GEOM_TYPE_BRANCH`

- line: 7
- snippet: `#define GEOM_TYPE_BRANCH`

<a id="mc-speedtree-alphatest-l12"></a>
### Macro: `SPEEDTREE_ALPHATEST`

- line: 12
- snippet: `#define SPEEDTREE_ALPHATEST`

<a id="mc-surface-l27"></a>
### Macro: `_Surface`

- line: 27
- snippet: `#define _Surface 0.0 // Speed Trees are always opaque`

## Code

```hlsl
#ifndef UNIVERSAL_SPEEDTREE7_INPUT_INCLUDED
#define UNIVERSAL_SPEEDTREE7_INPUT_INCLUDED

#define SPEEDTREE_Y_UP

#ifdef GEOM_TYPE_BRANCH_DETAIL
    #define GEOM_TYPE_BRANCH
#endif


#if defined(GEOM_TYPE_FROND) || defined(GEOM_TYPE_LEAF) || defined(GEOM_TYPE_FACING_LEAF)
#define SPEEDTREE_ALPHATEST
    half _Cutoff;
#endif

#ifdef SCENESELECTIONPASS
    int _ObjectId;
    int _PassValue;
#endif

#include "SpeedTree7CommonInput.hlsl"

#ifdef GEOM_TYPE_BRANCH_DETAIL
    sampler2D _DetailTex;
#endif

#define _Surface 0.0 // Speed Trees are always opaque

#endif
```
