---
title: "(Generated Code) <URP>/Shaders/2D/Include/SurfaceData2D.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/2D/Include/SurfaceData2D.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 38
- 파일 인덱스: [code/index.md](../../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `SURFACE_DATA_2D_INCLUDED` | 3 | [go](#mc-surface-data-2d-included-l3) |
| Struct | `SurfaceData2D` | 5 | [go](#st-surfacedata2d-l5) |
| Function | `InitializeSurfaceData` | 16 | [go](#fn-initializesurfacedata-l16) |
| Function | `InitializeSurfaceData` | 26 | [go](#fn-initializesurfacedata-l26) |
| Function | `InitializeSurfaceData` | 33 | [go](#fn-initializesurfacedata-l33) |

## Definitions

<a id="mc-surface-data-2d-included-l3"></a>
### Macro: `SURFACE_DATA_2D_INCLUDED`

- line: 3
- snippet: `#define SURFACE_DATA_2D_INCLUDED`

<a id="st-surfacedata2d-l5"></a>
### Struct: `SurfaceData2D`

- line: 5
- snippet: `struct SurfaceData2D`

<a id="fn-initializesurfacedata-l16"></a>
### Function: `InitializeSurfaceData`

- line: 16
- snippet: `void InitializeSurfaceData(half3 albedo, half alpha, half4 mask, half3 normalTS, out SurfaceData2D surfaceData)`

<a id="fn-initializesurfacedata-l26"></a>
### Function: `InitializeSurfaceData`

- line: 26
- snippet: `void InitializeSurfaceData(half3 albedo, half alpha, half4 mask, out SurfaceData2D surfaceData)`

<a id="fn-initializesurfacedata-l33"></a>
### Function: `InitializeSurfaceData`

- line: 33
- snippet: `void InitializeSurfaceData(half3 albedo, half alpha, out SurfaceData2D surfaceData)`

## Code

```hlsl

#ifndef SURFACE_DATA_2D_INCLUDED
#define SURFACE_DATA_2D_INCLUDED

struct SurfaceData2D
{
    half3 albedo;
    half alpha;
    half4 mask;
    half3 normalTS;
#if defined(DEBUG_DISPLAY)
    half3 normalWS;
#endif
};

void InitializeSurfaceData(half3 albedo, half alpha, half4 mask, half3 normalTS, out SurfaceData2D surfaceData)
{
    surfaceData = (SurfaceData2D)0;

    surfaceData.albedo = albedo;
    surfaceData.alpha = alpha;
    surfaceData.mask = mask;
    surfaceData.normalTS = normalTS;
}

void InitializeSurfaceData(half3 albedo, half alpha, half4 mask, out SurfaceData2D surfaceData)
{
    const half3 normalTS = half3(0, 0, 1);

    InitializeSurfaceData(albedo, alpha, mask, normalTS, surfaceData);
}

void InitializeSurfaceData(half3 albedo, half alpha, out SurfaceData2D surfaceData)
{
    InitializeSurfaceData(albedo, alpha, 1, surfaceData);
}

#endif
```
