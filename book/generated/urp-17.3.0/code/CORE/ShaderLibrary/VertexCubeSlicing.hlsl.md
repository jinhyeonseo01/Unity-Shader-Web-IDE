---
title: "(Generated Code) <CORE>/ShaderLibrary/VertexCubeSlicing.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/VertexCubeSlicing.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 54
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `VERTEX_CUBE_SLICING` | 2 | [go](#mc-vertex-cube-slicing-l2) |
| Function | `ComputeCubeSliceVertexPositionRWS` | 31 | [go](#fn-computecubeslicevertexpositionrws-l31) |

## Definitions

<a id="mc-vertex-cube-slicing-l2"></a>
### Macro: `VERTEX_CUBE_SLICING`

- line: 2
- snippet: `# define VERTEX_CUBE_SLICING`

<a id="fn-computecubeslicevertexpositionrws-l31"></a>
### Function: `ComputeCubeSliceVertexPositionRWS`

- line: 31
- snippet: `float3 ComputeCubeSliceVertexPositionRWS(float3 cameraViewDirection, float planeDistance, int vertexId)`

## Code

```hlsl
#ifndef VERTEX_CUBE_SLICING
# define VERTEX_CUBE_SLICING

// Box - plane slicing from 'A Vertex Program for Efficient Box-Plane Intersection'
// Optimized with 'A COMPARISON OF GPU BOX-PLANE INTERSECTION ALGORITHMS FOR DIRECT VOLUME RENDERING'

static const int sequence[16] = {
    0, 1, 2, 3, 4, 5, 6, 7,
    1, 2, 3, 0, 7, 4, 5, 6,
};

static const int v1[24] = {
    0, 1, 4, -1,
    1, 0, 1, 4,
    0, 2, 5, -1,
    2, 0, 2, 5,
    0, 3, 6, -1,
    3, 0, 3, 6
};

static const int v2[24] = {
    1, 4, 7, -1,
    5, 1, 4, 7,
    2, 5, 7, -1,
    6, 2, 5, 7,
    3, 6, 7, -1,
    4, 3, 6, 7
};

#ifdef GET_CUBE_VERTEX_POSITION
float3 ComputeCubeSliceVertexPositionRWS(float3 cameraViewDirection, float planeDistance, int vertexId)
{
    float3 position = 0;

    for (int i = 0; i < 4; ++i)
    {
        int vidx1 = sequence[int(v1[vertexId * 4 + i])];
        int vidx2 = sequence[int(v2[vertexId * 4 + i])];
        float3 vecV1 = GET_CUBE_VERTEX_POSITION(vidx1);
        float3 vecV2 = GET_CUBE_VERTEX_POSITION(vidx2);

        float3 intersection = 0;
        if (RayPlaneSegmentIntersect(vecV1, vecV2 - vecV1, cameraViewDirection, planeDistance, intersection))
        {
            position = intersection;
            break;
        }
    }

    return position;
}
#endif // GET_CUBE_VERTEX_POSITION

#endif // VERTEX_CUBE_SLICING
```
