---
title: "(Generated Code) <URP>/Shaders/Nature/SpeedTreeUtility.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/Nature/SpeedTreeUtility.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 32
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_SPEEDTREE_UTILITY` | 2 | [go](#mc-universal-speedtree-utility-l2) |
| Function | `ComputeFadeMaskSeed` | 4 | [go](#fn-computefademaskseed-l4) |

## Definitions

<a id="mc-universal-speedtree-utility-l2"></a>
### Macro: `UNIVERSAL_SPEEDTREE_UTILITY`

- line: 2
- snippet: `#define UNIVERSAL_SPEEDTREE_UTILITY`

<a id="fn-computefademaskseed-l4"></a>
### Function: `ComputeFadeMaskSeed`

- line: 4
- snippet: `uint2 ComputeFadeMaskSeed(float3 V, uint2 positionSS)`

## Code

```hlsl
#ifndef UNIVERSAL_SPEEDTREE_UTILITY
#define UNIVERSAL_SPEEDTREE_UTILITY

uint2 ComputeFadeMaskSeed(float3 V, uint2 positionSS)
{
    uint2 fadeMaskSeed;

    // Is this a reasonable quality gate?
    if (IsPerspectiveProjection())
    {
        // Start with the world-space direction V. It is independent from the orientation of the camera,
        // and only depends on the position of the camera and the position of the fragment.
        // Now, project and transform it into [-1, 1].
        float2 pv = PackNormalOctQuadEncode(V);
        // Rescale it to account for the resolution of the screen.
        pv *= _ScreenParams.xy;
        // The camera only sees a small portion of the sphere, limited by hFoV and vFoV.
        // Therefore, we must rescale again (before quantization), roughly, by 1/tan(FoV/2).
        pv *= UNITY_MATRIX_P._m00_m11;
        // Truncate and quantize.
        fadeMaskSeed = asuint((int2)pv);
    }
    else
    {
        // Can't use the view direction, it is the same across the entire screen.
        fadeMaskSeed = positionSS;
    }

    return fadeMaskSeed;
}

#endif
```
