---
title: "(Generated Code) <URP>/Shaders/2D/Include/NormalsRenderingShared.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/2D/Include/NormalsRenderingShared.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 16
- 파일 인덱스: [code/index.md](../../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `NORMALS_RENDERING_PASS` | 2 | [go](#mc-normals-rendering-pass-l2) |
| Function | `NormalsRenderingShared` | 4 | [go](#fn-normalsrenderingshared-l4) |

## Definitions

<a id="mc-normals-rendering-pass-l2"></a>
### Macro: `NORMALS_RENDERING_PASS`

- line: 2
- snippet: `#define NORMALS_RENDERING_PASS`

<a id="fn-normalsrenderingshared-l4"></a>
### Function: `NormalsRenderingShared`

- line: 4
- snippet: `half4 NormalsRenderingShared(half4 color, half3 normalTS, half3 tangent, half3 bitangent, half3 normal)`

## Code

```hlsl
#if !defined(NORMALS_RENDERING_PASS)
#define NORMALS_RENDERING_PASS

half4 NormalsRenderingShared(half4 color, half3 normalTS, half3 tangent, half3 bitangent, half3 normal)
{
    // Account for sprite flip
    normalTS.xy *= unity_SpriteProps.xy;
    half3 normalWS = TransformTangentToWorld(normalTS, half3x3(tangent.xyz, bitangent.xyz, normal.xyz));

    half4 normalColor;
    normalColor.rgb = 0.5 * ((normalWS)+1);
    normalColor.a = color.a;  // used for blending

    return normalColor;
}
#endif
```
