---
title: "(Generated Code) <URP>/ShaderLibrary/Shadows.deprecated.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/Shadows.deprecated.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 10
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_SHADOWS_DEPRECATED_INCLUDED` | 2 | [go](#mc-universal-shadows-deprecated-included-l2) |
| Macro | `sampler_ScreenSpaceShadowmapTexture` | 6 | [go](#mc-sampler-screenspaceshadowmaptexture-l6) |
| Macro | `sampler_MainLightShadowmapTexture` | 7 | [go](#mc-sampler-mainlightshadowmaptexture-l7) |
| Macro | `sampler_AdditionalLightsShadowmapTexture` | 8 | [go](#mc-sampler-additionallightsshadowmaptexture-l8) |

## Definitions

<a id="mc-universal-shadows-deprecated-included-l2"></a>
### Macro: `UNIVERSAL_SHADOWS_DEPRECATED_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_SHADOWS_DEPRECATED_INCLUDED`

<a id="mc-sampler-screenspaceshadowmaptexture-l6"></a>
### Macro: `sampler_ScreenSpaceShadowmapTexture`

- line: 6
- snippet: `#define sampler_ScreenSpaceShadowmapTexture sampler_PointClamp`

<a id="mc-sampler-mainlightshadowmaptexture-l7"></a>
### Macro: `sampler_MainLightShadowmapTexture`

- line: 7
- snippet: `#define sampler_MainLightShadowmapTexture sampler_LinearClampCompare`

<a id="mc-sampler-additionallightsshadowmaptexture-l8"></a>
### Macro: `sampler_AdditionalLightsShadowmapTexture`

- line: 8
- snippet: `#define sampler_AdditionalLightsShadowmapTexture sampler_LinearClampCompare`

## Code

```hlsl
#ifndef UNIVERSAL_SHADOWS_DEPRECATED_INCLUDED
#define UNIVERSAL_SHADOWS_DEPRECATED_INCLUDED

// Deprecated: Reduce the number of unique samplers by using inline samplers instead.
// Some graphics APIs support only a low number of unique active samplers.
#define sampler_ScreenSpaceShadowmapTexture sampler_PointClamp
#define sampler_MainLightShadowmapTexture sampler_LinearClampCompare
#define sampler_AdditionalLightsShadowmapTexture sampler_LinearClampCompare

#endif
```
