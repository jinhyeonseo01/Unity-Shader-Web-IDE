---
title: "(Generated Code) <CORE>/ShaderLibrary/MostRepresentativePoint.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/MostRepresentativePoint.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 76
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_AREA_MRP_INCLUDED` | 2 | [go](#mc-unity-area-mrp-included-l2) |
| Function | `SolidAngleRectangle` | 6 | [go](#fn-solidanglerectangle-l6) |
| Function | `SolidAngleRightPyramid` | 27 | [go](#fn-solidanglerightpyramid-l27) |
| Function | `FlatAngleSegment` | 36 | [go](#fn-flatanglesegment-l36) |
| Function | `ClosestPointRectangle` | 46 | [go](#fn-closestpointrectangle-l46) |
| Function | `ClosestPointLine` | 62 | [go](#fn-closestpointline-l62) |
| Function | `ClosestPointSegment` | 69 | [go](#fn-closestpointsegment-l69) |

## Definitions

<a id="mc-unity-area-mrp-included-l2"></a>
### Macro: `UNITY_AREA_MRP_INCLUDED`

- line: 2
- snippet: `#define UNITY_AREA_MRP_INCLUDED`

<a id="fn-solidanglerectangle-l6"></a>
### Function: `SolidAngleRectangle`

- line: 6
- snippet: `float SolidAngleRectangle(float3 positionWS, float4x3 lightVerts)`

<a id="fn-solidanglerightpyramid-l27"></a>
### Function: `SolidAngleRightPyramid`

- line: 27
- snippet: `float SolidAngleRightPyramid(float positionWS, float lightPositionWS, float halfWidth, float halfHeight)`

<a id="fn-flatanglesegment-l36"></a>
### Function: `FlatAngleSegment`

- line: 36
- snippet: `float FlatAngleSegment(float3 positionWS, float3 lightP1, float3 lightP2)`

<a id="fn-closestpointrectangle-l46"></a>
### Function: `ClosestPointRectangle`

- line: 46
- snippet: `float3 ClosestPointRectangle(float3 positionWS, float3 planeOrigin, float3 left, float3 up, float halfWidth, float halfHeight)`

<a id="fn-closestpointline-l62"></a>
### Function: `ClosestPointLine`

- line: 62
- snippet: `float3 ClosestPointLine(float3 a, float3 b, float3 c)`

<a id="fn-closestpointsegment-l69"></a>
### Function: `ClosestPointSegment`

- line: 69
- snippet: `float3 ClosestPointSegment(float3 a, float3 b, float3 c)`

## Code

```hlsl
#ifndef UNITY_AREA_MRP_INCLUDED
#define UNITY_AREA_MRP_INCLUDED

// Ref: Moving Frostbite to PBR (Listing 11).
// Returns the solid angle of a rectangle at the point.
float SolidAngleRectangle(float3 positionWS, float4x3 lightVerts)
{
    float3 v0 = lightVerts[0] - positionWS;
    float3 v1 = lightVerts[1] - positionWS;
    float3 v2 = lightVerts[2] - positionWS;
    float3 v3 = lightVerts[3] - positionWS;

    float3 n0 = normalize(cross(v0, v1));
    float3 n1 = normalize(cross(v1, v2));
    float3 n2 = normalize(cross(v2, v3));
    float3 n3 = normalize(cross(v3, v0));

    float g0 = FastACos(dot(-n0, n1));
    float g1 = FastACos(dot(-n1, n2));
    float g2 = FastACos(dot(-n2, n3));
    float g3 = FastACos(dot(-n3, n0));

    return g0 + g1 + g2 + g3 - TWO_PI;
}

// Optimized (and approximate) solid angle routine. Doesn't handle the horizon.
float SolidAngleRightPyramid(float positionWS, float lightPositionWS, float halfWidth, float halfHeight)
{
    const float a = halfWidth;
    const float b = halfHeight;
    const float h = length(positionWS - lightPositionWS);

    return 4.0 * FastASin(a * b / sqrt (( a * a + h * h) * (b * b + h * h) ));
}

float FlatAngleSegment(float3 positionWS, float3 lightP1, float3 lightP2)
{
    float3 v0 = normalize(lightP1 - positionWS);
    float3 v1 = normalize(lightP2 - positionWS);

    return FastACos(dot(v0,v1));
}

// Ref: Moving Frostbite to PBR (Appendix E, Listing E.2)
// Returns the closest point to a rectangular shape defined by right and up (and the rect extents).
float3 ClosestPointRectangle(float3 positionWS, float3 planeOrigin, float3 left, float3 up, float halfWidth, float halfHeight)
{
    float3 dir = positionWS - planeOrigin;

    // Project into the 2D light plane.
    float2 dist2D = float2(dot(dir, left), dot(dir, up));

    // Clamp within the rectangle.
    const float2 halfSize = float2(halfWidth, halfHeight);
    dist2D = clamp(dist2D, -halfSize, halfSize);

    // Compute the new world position.
    return planeOrigin + dist2D.x * left + dist2D.y * up;
}

// Ref: Moving Frostbite to PBR (Listing 13)
float3 ClosestPointLine(float3 a, float3 b, float3 c)
{
    float3 ab = b - a;
    float t = dot(c - a, ab) / dot(ab, ab);
    return a + t * ab;
}

float3 ClosestPointSegment(float3 a, float3 b, float3 c)
{
    float3 ab = b - a;
    float t = dot(c - a, ab) / dot(ab, ab);
    return a + saturate(t) * ab;
}

#endif // UNITY_AREA_MRP_INCLUDED
```
