---
title: "(Generated Code) <URP>/ShaderLibrary/SurfaceData.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/SurfaceData.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 19
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_SURFACE_DATA_INCLUDED` | 2 | [go](#mc-universal-surface-data-included-l2) |
| Struct | `SurfaceData` | 5 | [go](#st-surfacedata-l5) |

## Definitions

<a id="mc-universal-surface-data-included-l2"></a>
### Macro: `UNIVERSAL_SURFACE_DATA_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_SURFACE_DATA_INCLUDED`

<a id="st-surfacedata-l5"></a>
### Struct: `SurfaceData`

- line: 5
- snippet: `struct SurfaceData`

## Code

```hlsl
#ifndef UNIVERSAL_SURFACE_DATA_INCLUDED
#define UNIVERSAL_SURFACE_DATA_INCLUDED

// Must match Universal ShaderGraph master node
struct SurfaceData
{
    half3 albedo;
    half3 specular;
    half  metallic;
    half  smoothness;
    half3 normalTS;
    half3 emission;
    half  occlusion;
    half  alpha;
    half  clearCoatMask;
    half  clearCoatSmoothness;
};

#endif
```
