---
title: "(Generated Code) <URP>/Shaders/Terrain/TerrainLitMetaPass.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/Terrain/TerrainLitMetaPass.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 25
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `TERRAIN_LIT_META_PASS_INCLUDED` | 2 | [go](#mc-terrain-lit-meta-pass-included-l2) |
| Macro | `_BaseMap_ST` | 3 | [go](#mc-basemap-st-l3) |
| Function | `TerrainVertexMeta` | 6 | [go](#fn-terrainvertexmeta-l6) |
| Function | `TerrainFragmentMeta` | 17 | [go](#fn-terrainfragmentmeta-l17) |

## Definitions

<a id="mc-terrain-lit-meta-pass-included-l2"></a>
### Macro: `TERRAIN_LIT_META_PASS_INCLUDED`

- line: 2
- snippet: `#define TERRAIN_LIT_META_PASS_INCLUDED`

<a id="mc-basemap-st-l3"></a>
### Macro: `_BaseMap_ST`

- line: 3
- snippet: `#define _BaseMap_ST _MainTex_ST`

<a id="fn-terrainvertexmeta-l6"></a>
### Function: `TerrainVertexMeta`

- line: 6
- snippet: `Varyings TerrainVertexMeta(Attributes input)`

<a id="fn-terrainfragmentmeta-l17"></a>
### Function: `TerrainFragmentMeta`

- line: 17
- snippet: `half4 TerrainFragmentMeta(Varyings input) : SV_Target`

## Code

```hlsl
#ifndef TERRAIN_LIT_META_PASS_INCLUDED
#define TERRAIN_LIT_META_PASS_INCLUDED
#define _BaseMap_ST _MainTex_ST
#include "Packages/com.unity.render-pipelines.universal/Shaders/LitMetaPass.hlsl"

Varyings TerrainVertexMeta(Attributes input)
{
    Varyings output;
    UNITY_SETUP_INSTANCE_ID(input);
    TerrainInstancing(input.positionOS, input.normalOS, input.uv0);
    // For some reason, uv1 and uv2 are not populated for instanced terrain. Use uv0.
    input.uv1 = input.uv2 = input.uv0;
    output = UniversalVertexMeta(input);
    return output;
}

half4 TerrainFragmentMeta(Varyings input) : SV_Target
{
#ifdef _ALPHATEST_ON
    ClipHoles(input.uv);
#endif
    return UniversalFragmentMetaLit(input);
}

#endif
```
