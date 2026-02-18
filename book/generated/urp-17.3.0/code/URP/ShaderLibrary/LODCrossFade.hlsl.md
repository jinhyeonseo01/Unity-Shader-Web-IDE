---
title: "(Generated Code) <URP>/ShaderLibrary/LODCrossFade.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/LODCrossFade.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 26
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_PIPELINE_LODCROSSFADE_INCLUDED` | 2 | [go](#mc-universal-pipeline-lodcrossfade-included-l2) |
| Function | `CopySign` | 10 | [go](#fn-copysign-l10) |
| Function | `LODFadeCrossFade` | 15 | [go](#fn-lodfadecrossfade-l15) |

## Definitions

<a id="mc-universal-pipeline-lodcrossfade-included-l2"></a>
### Macro: `UNIVERSAL_PIPELINE_LODCROSSFADE_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_PIPELINE_LODCROSSFADE_INCLUDED`

<a id="fn-copysign-l10"></a>
### Function: `CopySign`

- line: 10
- snippet: `half CopySign(half x, half s)`

<a id="fn-lodfadecrossfade-l15"></a>
### Function: `LODFadeCrossFade`

- line: 15
- snippet: `void LODFadeCrossFade(float4 positionCS)`

## Code

```hlsl
#ifndef UNIVERSAL_PIPELINE_LODCROSSFADE_INCLUDED
#define UNIVERSAL_PIPELINE_LODCROSSFADE_INCLUDED

#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/GlobalSamplers.hlsl"

float _DitheringTextureInvSize;

TEXTURE2D(_DitheringTexture);

half CopySign(half x, half s)
{
    return (s >= 0) ? abs(x) : -abs(x);
}

void LODFadeCrossFade(float4 positionCS)
{
    half2 uv = positionCS.xy * _DitheringTextureInvSize;

    half d = SAMPLE_TEXTURE2D(_DitheringTexture, sampler_PointRepeat, uv).a;

    d = unity_LODFade.x - CopySign(d, unity_LODFade.x);

    clip(d);
}

#endif
```
