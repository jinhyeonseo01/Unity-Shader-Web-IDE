---
title: "(Generated Code) <URP>/ShaderLibrary/DeclareRenderingLayerTexture.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/DeclareRenderingLayerTexture.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 11
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_DECLARE_RENDERING_LAYER_TEXTURE_INCLUDED` | 2 | [go](#mc-unity-declare-rendering-layer-texture-included-l2) |
| Function | `LoadSceneRenderingLayer` | 7 | [go](#fn-loadscenerenderinglayer-l7) |

## Definitions

<a id="mc-unity-declare-rendering-layer-texture-included-l2"></a>
### Macro: `UNITY_DECLARE_RENDERING_LAYER_TEXTURE_INCLUDED`

- line: 2
- snippet: `#define UNITY_DECLARE_RENDERING_LAYER_TEXTURE_INCLUDED`

<a id="fn-loadscenerenderinglayer-l7"></a>
### Function: `LoadSceneRenderingLayer`

- line: 7
- snippet: `uint LoadSceneRenderingLayer(uint2 uvCoord)`

## Code

```hlsl
#ifndef UNITY_DECLARE_RENDERING_LAYER_TEXTURE_INCLUDED
#define UNITY_DECLARE_RENDERING_LAYER_TEXTURE_INCLUDED
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

TYPED_TEXTURE2D_X(uint4, _CameraRenderingLayersTexture);

uint LoadSceneRenderingLayer(uint2 uvCoord)
{
    return LOAD_TEXTURE2D_X(_CameraRenderingLayersTexture, uvCoord).r;
}
#endif
```
