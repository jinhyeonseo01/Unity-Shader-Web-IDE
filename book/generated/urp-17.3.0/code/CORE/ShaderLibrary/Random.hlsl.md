---
title: "(Generated Code) <CORE>/ShaderLibrary/Random.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/Random.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 110
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_RANDOM_INCLUDED` | 2 | [go](#mc-unity-random-included-l2) |
| Function | `Hash` | 4 | [go](#fn-hash-l4) |
| Function | `JenkinsHash` | 16 | [go](#fn-jenkinshash-l16) |
| Function | `JenkinsHash` | 27 | [go](#fn-jenkinshash-l27) |
| Function | `JenkinsHash` | 32 | [go](#fn-jenkinshash-l32) |
| Function | `JenkinsHash` | 37 | [go](#fn-jenkinshash-l37) |
| Function | `ConstructFloat` | 44 | [go](#fn-constructfloat-l44) |
| Function | `ConstructFloat` | 55 | [go](#fn-constructfloat-l55) |
| Function | `GenerateHashedRandomFloat` | 62 | [go](#fn-generatehashedrandomfloat-l62) |
| Function | `GenerateHashedRandomFloat` | 67 | [go](#fn-generatehashedrandomfloat-l67) |
| Function | `GenerateHashedRandomFloat` | 72 | [go](#fn-generatehashedrandomfloat-l72) |
| Function | `GenerateHashedRandomFloat` | 77 | [go](#fn-generatehashedrandomfloat-l77) |
| Function | `InitRandom` | 82 | [go](#fn-initrandom-l82) |
| Function | `InterleavedGradientNoise` | 93 | [go](#fn-interleavedgradientnoise-l93) |
| Function | `XorShift` | 102 | [go](#fn-xorshift-l102) |

## Definitions

<a id="mc-unity-random-included-l2"></a>
### Macro: `UNITY_RANDOM_INCLUDED`

- line: 2
- snippet: `#define UNITY_RANDOM_INCLUDED`

<a id="fn-hash-l4"></a>
### Function: `Hash`

- line: 4
- snippet: `float Hash(uint s)`

<a id="fn-jenkinshash-l16"></a>
### Function: `JenkinsHash`

- line: 16
- snippet: `uint JenkinsHash(uint x)`

<a id="fn-jenkinshash-l27"></a>
### Function: `JenkinsHash`

- line: 27
- snippet: `uint JenkinsHash(uint2 v)`

<a id="fn-jenkinshash-l32"></a>
### Function: `JenkinsHash`

- line: 32
- snippet: `uint JenkinsHash(uint3 v)`

<a id="fn-jenkinshash-l37"></a>
### Function: `JenkinsHash`

- line: 37
- snippet: `uint JenkinsHash(uint4 v)`

<a id="fn-constructfloat-l44"></a>
### Function: `ConstructFloat`

- line: 44
- snippet: `float ConstructFloat(int m) {`

<a id="fn-constructfloat-l55"></a>
### Function: `ConstructFloat`

- line: 55
- snippet: `float ConstructFloat(uint m)`

<a id="fn-generatehashedrandomfloat-l62"></a>
### Function: `GenerateHashedRandomFloat`

- line: 62
- snippet: `float GenerateHashedRandomFloat(uint x)`

<a id="fn-generatehashedrandomfloat-l67"></a>
### Function: `GenerateHashedRandomFloat`

- line: 67
- snippet: `float GenerateHashedRandomFloat(uint2 v)`

<a id="fn-generatehashedrandomfloat-l72"></a>
### Function: `GenerateHashedRandomFloat`

- line: 72
- snippet: `float GenerateHashedRandomFloat(uint3 v)`

<a id="fn-generatehashedrandomfloat-l77"></a>
### Function: `GenerateHashedRandomFloat`

- line: 77
- snippet: `float GenerateHashedRandomFloat(uint4 v)`

<a id="fn-initrandom-l82"></a>
### Function: `InitRandom`

- line: 82
- snippet: `float2 InitRandom(float2 input)`

<a id="fn-interleavedgradientnoise-l93"></a>
### Function: `InterleavedGradientNoise`

- line: 93
- snippet: `float InterleavedGradientNoise(float2 pixCoord, int frameCount)`

<a id="fn-xorshift-l102"></a>
### Function: `XorShift`

- line: 102
- snippet: `uint XorShift(inout uint rngState)`

## Code

```hlsl
#ifndef UNITY_RANDOM_INCLUDED
#define UNITY_RANDOM_INCLUDED

float Hash(uint s)
{
    s = s ^ 2747636419u;
    s = s * 2654435769u;
    s = s ^ (s >> 16);
    s = s * 2654435769u;
    s = s ^ (s >> 16);
    s = s * 2654435769u;
    return float(s) * rcp(4294967296.0); // 2^-32
}

// A single iteration of Bob Jenkins' One-At-A-Time hashing algorithm.
uint JenkinsHash(uint x)
{
    x += (x << 10u);
    x ^= (x >>  6u);
    x += (x <<  3u);
    x ^= (x >> 11u);
    x += (x << 15u);
    return x;
}

// Compound versions of the hashing algorithm.
uint JenkinsHash(uint2 v)
{
    return JenkinsHash(v.x ^ JenkinsHash(v.y));
}

uint JenkinsHash(uint3 v)
{
    return JenkinsHash(v.x ^ JenkinsHash(v.yz));
}

uint JenkinsHash(uint4 v)
{
    return JenkinsHash(v.x ^ JenkinsHash(v.yzw));
}

// Construct a float with half-open range [0, 1) using low 23 bits.
// All zeros yields 0, all ones yields the next smallest representable value below 1.
float ConstructFloat(int m) {
    const int ieeeMantissa = 0x007FFFFF; // Binary FP32 mantissa bitmask
    const int ieeeOne      = 0x3F800000; // 1.0 in FP32 IEEE

    m &= ieeeMantissa;                   // Keep only mantissa bits (fractional part)
    m |= ieeeOne;                        // Add fractional part to 1.0

    float  f = asfloat(m);               // Range [1, 2)
    return f - 1;                        // Range [0, 1)
}

float ConstructFloat(uint m)
{
    return ConstructFloat(asint(m));
}

// Pseudo-random value in half-open range [0, 1). The distribution is reasonably uniform.
// Ref: https://stackoverflow.com/a/17479300
float GenerateHashedRandomFloat(uint x)
{
    return ConstructFloat(JenkinsHash(x));
}

float GenerateHashedRandomFloat(uint2 v)
{
    return ConstructFloat(JenkinsHash(v));
}

float GenerateHashedRandomFloat(uint3 v)
{
    return ConstructFloat(JenkinsHash(v));
}

float GenerateHashedRandomFloat(uint4 v)
{
    return ConstructFloat(JenkinsHash(v));
}

float2 InitRandom(float2 input)
{
    float2 r;
    r.x = Hash(uint(input.x * UINT_MAX));
    r.y = Hash(uint(input.y * UINT_MAX));

    return r;
}

//From  Next Generation Post Processing in Call of Duty: Advanced Warfare [Jimenez 2014]
// http://advances.realtimerendering.com/s2014/index.html
float InterleavedGradientNoise(float2 pixCoord, int frameCount)
{
    const float3 magic = float3(0.06711056f, 0.00583715f, 52.9829189f);
    float2 frameMagicScale = float2(2.083f, 4.867f);
    pixCoord += frameCount * frameMagicScale;
    return frac(magic.z * frac(dot(pixCoord, magic.xy)));
}

// 32-bit Xorshift random number generator
uint XorShift(inout uint rngState)
{
    rngState ^= rngState << 13;
    rngState ^= rngState >> 17;
    rngState ^= rngState << 5;
    return rngState;
}

#endif // UNITY_RANDOM_INCLUDED
```
