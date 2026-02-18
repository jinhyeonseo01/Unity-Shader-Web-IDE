---
title: "(Generated Code) <CORE>/ShaderLibrary/SpaceFillingCurves.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/SpaceFillingCurves.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 82
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_SPACE_FILLING_CURVES_INCLUDED` | 2 | [go](#mc-unity-space-filling-curves-included-l2) |
| Function | `Part1By1` | 6 | [go](#fn-part1by1-l6) |
| Function | `Part1By2` | 18 | [go](#fn-part1by2-l18) |
| Function | `Compact1By1` | 30 | [go](#fn-compact1by1-l30) |
| Function | `Compact1By2` | 42 | [go](#fn-compact1by2-l42) |
| Function | `EncodeMorton2D` | 52 | [go](#fn-encodemorton2d-l52) |
| Function | `EncodeMorton3D` | 57 | [go](#fn-encodemorton3d-l57) |
| Function | `DecodeMorton2D` | 62 | [go](#fn-decodemorton2d-l62) |
| Function | `DecodeMorton3D` | 67 | [go](#fn-decodemorton3d-l67) |
| Function | `InterleaveQuad` | 72 | [go](#fn-interleavequad-l72) |
| Function | `DeinterleaveQuad` | 77 | [go](#fn-deinterleavequad-l77) |

## Definitions

<a id="mc-unity-space-filling-curves-included-l2"></a>
### Macro: `UNITY_SPACE_FILLING_CURVES_INCLUDED`

- line: 2
- snippet: `#define UNITY_SPACE_FILLING_CURVES_INCLUDED`

<a id="fn-part1by1-l6"></a>
### Function: `Part1By1`

- line: 6
- snippet: `uint Part1By1(uint x)`

<a id="fn-part1by2-l18"></a>
### Function: `Part1By2`

- line: 18
- snippet: `uint Part1By2(uint x)`

<a id="fn-compact1by1-l30"></a>
### Function: `Compact1By1`

- line: 30
- snippet: `uint Compact1By1(uint x)`

<a id="fn-compact1by2-l42"></a>
### Function: `Compact1By2`

- line: 42
- snippet: `uint Compact1By2(uint x)`

<a id="fn-encodemorton2d-l52"></a>
### Function: `EncodeMorton2D`

- line: 52
- snippet: `uint EncodeMorton2D(uint2 coord)`

<a id="fn-encodemorton3d-l57"></a>
### Function: `EncodeMorton3D`

- line: 57
- snippet: `uint EncodeMorton3D(uint3 coord)`

<a id="fn-decodemorton2d-l62"></a>
### Function: `DecodeMorton2D`

- line: 62
- snippet: `uint2 DecodeMorton2D(uint code)`

<a id="fn-decodemorton3d-l67"></a>
### Function: `DecodeMorton3D`

- line: 67
- snippet: `uint3 DecodeMorton3D(uint code)`

<a id="fn-interleavequad-l72"></a>
### Function: `InterleaveQuad`

- line: 72
- snippet: `uint InterleaveQuad(uint2 quad)`

<a id="fn-deinterleavequad-l77"></a>
### Function: `DeinterleaveQuad`

- line: 77
- snippet: `uint2 DeinterleaveQuad(uint code)`

## Code

```hlsl
#ifndef UNITY_SPACE_FILLING_CURVES_INCLUDED
#define UNITY_SPACE_FILLING_CURVES_INCLUDED

// "Insert" a 0 bit after each of the 16 low bits of x.
// Ref: https://fgiesen.wordpress.com/2009/12/13/decoding-morton-codes/
uint Part1By1(uint x)
{
    x &= 0x0000ffff;                  // x = ---- ---- ---- ---- fedc ba98 7654 3210
    x = (x ^ (x <<  8)) & 0x00ff00ff; // x = ---- ---- fedc ba98 ---- ---- 7654 3210
    x = (x ^ (x <<  4)) & 0x0f0f0f0f; // x = ---- fedc ---- ba98 ---- 7654 ---- 3210
    x = (x ^ (x <<  2)) & 0x33333333; // x = --fe --dc --ba --98 --76 --54 --32 --10
    x = (x ^ (x <<  1)) & 0x55555555; // x = -f-e -d-c -b-a -9-8 -7-6 -5-4 -3-2 -1-0
    return x;
}

// "Insert" two 0 bits after each of the 10 low bits of x.
// Ref: https://fgiesen.wordpress.com/2009/12/13/decoding-morton-codes/
uint Part1By2(uint x)
{
    x &= 0x000003ff;                  // x = ---- ---- ---- ---- ---- --98 7654 3210
    x = (x ^ (x << 16)) & 0xff0000ff; // x = ---- --98 ---- ---- ---- ---- 7654 3210
    x = (x ^ (x <<  8)) & 0x0300f00f; // x = ---- --98 ---- ---- 7654 ---- ---- 3210
    x = (x ^ (x <<  4)) & 0x030c30c3; // x = ---- --98 ---- 76-- --54 ---- 32-- --10
    x = (x ^ (x <<  2)) & 0x09249249; // x = ---- 9--8 --7- -6-- 5--4 --3- -2-- 1--0
    return x;
}

// Inverse of Part1By1 - "delete" all odd-indexed bits.
// Ref: https://fgiesen.wordpress.com/2009/12/13/decoding-morton-codes/
uint Compact1By1(uint x)
{
    x &= 0x55555555;                  // x = -f-e -d-c -b-a -9-8 -7-6 -5-4 -3-2 -1-0
    x = (x ^ (x >>  1)) & 0x33333333; // x = --fe --dc --ba --98 --76 --54 --32 --10
    x = (x ^ (x >>  2)) & 0x0f0f0f0f; // x = ---- fedc ---- ba98 ---- 7654 ---- 3210
    x = (x ^ (x >>  4)) & 0x00ff00ff; // x = ---- ---- fedc ba98 ---- ---- 7654 3210
    x = (x ^ (x >>  8)) & 0x0000ffff; // x = ---- ---- ---- ---- fedc ba98 7654 3210
    return x;
}

// Inverse of Part1By2 - "delete" all bits not at positions divisible by 3.
// Ref: https://fgiesen.wordpress.com/2009/12/13/decoding-morton-codes/
uint Compact1By2(uint x)
{
    x &= 0x09249249;                  // x = ---- 9--8 --7- -6-- 5--4 --3- -2-- 1--0
    x = (x ^ (x >>  2)) & 0x030c30c3; // x = ---- --98 ---- 76-- --54 ---- 32-- --10
    x = (x ^ (x >>  4)) & 0x0300f00f; // x = ---- --98 ---- ---- 7654 ---- ---- 3210
    x = (x ^ (x >>  8)) & 0xff0000ff; // x = ---- --98 ---- ---- ---- ---- 7654 3210
    x = (x ^ (x >> 16)) & 0x000003ff; // x = ---- ---- ---- ---- ---- --98 7654 3210
    return x;
}

uint EncodeMorton2D(uint2 coord)
{
    return (Part1By1(coord.y) << 1) + Part1By1(coord.x);
}

uint EncodeMorton3D(uint3 coord)
{
    return (Part1By2(coord.z) << 2) + (Part1By2(coord.y) << 1) + Part1By2(coord.x);
}

uint2 DecodeMorton2D(uint code)
{
    return uint2(Compact1By1(code >> 0), Compact1By1(code >> 1));
}

uint3 DecodeMorton3D(uint code)
{
    return uint3(Compact1By2(code >> 0), Compact1By2(code >> 1), Compact1By2(code >> 2));
}

uint InterleaveQuad(uint2 quad)
{
    return quad.x + 2 * quad.y;
}

uint2 DeinterleaveQuad(uint code)
{
    return uint2(code & 1, (code >> 1) & 1);
}

#endif // UNITY_SPACE_FILLING_CURVES_INCLUDED
```
