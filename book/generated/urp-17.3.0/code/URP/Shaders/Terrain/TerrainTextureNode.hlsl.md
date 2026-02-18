---
title: "(Generated Code) <URP>/Shaders/Terrain/TerrainTextureNode.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/Terrain/TerrainTextureNode.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 6
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_TERRAIN_PREVIEW_TEXTURE` | 2 | [go](#mc-unity-terrain-preview-texture-l2) |

## Definitions

<a id="mc-unity-terrain-preview-texture-l2"></a>
### Macro: `UNITY_TERRAIN_PREVIEW_TEXTURE`

- line: 2
- snippet: `#define UNITY_TERRAIN_PREVIEW_TEXTURE`

## Code

```hlsl
#ifndef UNITY_TERRAIN_PREVIEW_TEXTURE
#define UNITY_TERRAIN_PREVIEW_TEXTURE
TEXTURE2D(_TerrainPreviewTexture);
SAMPLER(sampler_TerrainPreviewTexture);
float4 _TerrainPreviewTexture_TexelSize;
#endif
```
