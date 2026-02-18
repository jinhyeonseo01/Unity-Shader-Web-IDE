---
title: "(Generated Code) <URP>/ShaderLibrary/DecalInput.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/DecalInput.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 14
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_DECAL_INPUT_INCLUDED` | 2 | [go](#mc-universal-decal-input-included-l2) |
| Struct | `DecalSurfaceData` | 4 | [go](#st-decalsurfacedata-l4) |

## Definitions

<a id="mc-universal-decal-input-included-l2"></a>
### Macro: `UNIVERSAL_DECAL_INPUT_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_DECAL_INPUT_INCLUDED`

<a id="st-decalsurfacedata-l4"></a>
### Struct: `DecalSurfaceData`

- line: 4
- snippet: `struct DecalSurfaceData`

## Code

```hlsl
#ifndef UNIVERSAL_DECAL_INPUT_INCLUDED
#define UNIVERSAL_DECAL_INPUT_INCLUDED

struct DecalSurfaceData
{
    half4 baseColor;
    half4 normalWS;
    half3 emissive;
    half metallic;
    half occlusion;
    half smoothness;
    half MAOSAlpha;
};
#endif // UNIVERSAL_DECAL_INPUT_INCLUDED
```
