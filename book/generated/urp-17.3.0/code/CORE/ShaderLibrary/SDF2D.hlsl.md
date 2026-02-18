---
title: "(Generated Code) <CORE>/ShaderLibrary/SDF2D.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/SDF2D.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 28
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_SDF2D_INCLUDED` | 2 | [go](#mc-unity-sdf2d-included-l2) |
| Function | `CircleSDF` | 6 | [go](#fn-circlesdf-l6) |
| Function | `RectangleSDF` | 11 | [go](#fn-rectanglesdf-l11) |
| Function | `EllipseSDF` | 17 | [go](#fn-ellipsesdf-l17) |

## Definitions

<a id="mc-unity-sdf2d-included-l2"></a>
### Macro: `UNITY_SDF2D_INCLUDED`

- line: 2
- snippet: `#define UNITY_SDF2D_INCLUDED`

<a id="fn-circlesdf-l6"></a>
### Function: `CircleSDF`

- line: 6
- snippet: `float CircleSDF(float2 position, float radius)`

<a id="fn-rectanglesdf-l11"></a>
### Function: `RectangleSDF`

- line: 11
- snippet: `float RectangleSDF(float2 position, float2 bound)`

<a id="fn-ellipsesdf-l17"></a>
### Function: `EllipseSDF`

- line: 17
- snippet: `float EllipseSDF(float2 position, float2 r)`

## Code

```hlsl
#ifndef UNITY_SDF2D_INCLUDED
#define UNITY_SDF2D_INCLUDED

// Ref: https://www.iquilezles.org/www/articles/distfunctions2d/distfunctions2d.htm

float CircleSDF(float2 position, float radius)
{
    return length(position) - radius;
}

float RectangleSDF(float2 position, float2 bound)
{
    float2 d = abs(position) - bound;
    return length(max(d, float2(0, 0))) + min(max(d.x, d.y), 0.0);
}

float EllipseSDF(float2 position, float2 r)
{
    float2 p  = position;
    float2 r2 = r*r;

    float  k0 = length(p/r);
    float  k1 = length(p/r2);

    return k0*(k0 - 1.0)/k1;
}

#endif // UNITY_SDF2D_INCLUDED
```
