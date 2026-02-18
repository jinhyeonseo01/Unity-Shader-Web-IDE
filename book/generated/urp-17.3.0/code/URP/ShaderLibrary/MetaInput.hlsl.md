---
title: "(Generated Code) <URP>/ShaderLibrary/MetaInput.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/MetaInput.hlsl`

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
| Macro | `UNIVERSAL_META_INPUT_INCLUDED` | 2 | [go](#mc-universal-meta-input-included-l2) |
| Macro | `MetaInput` | 8 | [go](#mc-metainput-l8) |
| Macro | `MetaFragment` | 9 | [go](#mc-metafragment-l9) |
| Function | `MetaVertexPosition` | 10 | [go](#fn-metavertexposition-l10) |

## Definitions

<a id="mc-universal-meta-input-included-l2"></a>
### Macro: `UNIVERSAL_META_INPUT_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_META_INPUT_INCLUDED`

<a id="mc-metainput-l8"></a>
### Macro: `MetaInput`

- line: 8
- snippet: `#define MetaInput UnityMetaInput`

<a id="mc-metafragment-l9"></a>
### Macro: `MetaFragment`

- line: 9
- snippet: `#define MetaFragment UnityMetaFragment`

<a id="fn-metavertexposition-l10"></a>
### Function: `MetaVertexPosition`

- line: 10
- snippet: `float4 MetaVertexPosition(float4 positionOS, float2 uv1, float2 uv2, float4 uv1ST, float4 uv2ST)`

## Code

```hlsl
#ifndef UNIVERSAL_META_INPUT_INCLUDED
#define UNIVERSAL_META_INPUT_INCLUDED

#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/MetaPass.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl"

#define MetaInput UnityMetaInput
#define MetaFragment UnityMetaFragment
float4 MetaVertexPosition(float4 positionOS, float2 uv1, float2 uv2, float4 uv1ST, float4 uv2ST)
{
    return UnityMetaVertexPosition(positionOS.xyz, uv1, uv2, uv1ST, uv2ST);
}
#endif
```
