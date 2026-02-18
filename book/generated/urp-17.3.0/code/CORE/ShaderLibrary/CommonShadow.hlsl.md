---
title: "(Generated Code) <CORE>/ShaderLibrary/CommonShadow.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/CommonShadow.hlsl`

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
| Macro | `UNITY_COMMON_SHADOW_INCLUDED` | 2 | [go](#mc-unity-common-shadow-included-l2) |
| Function | `GetShadowPosOffset` | 6 | [go](#fn-getshadowposoffset-l6) |

## Definitions

<a id="mc-unity-common-shadow-included-l2"></a>
### Macro: `UNITY_COMMON_SHADOW_INCLUDED`

- line: 2
- snippet: `#define UNITY_COMMON_SHADOW_INCLUDED`

<a id="fn-getshadowposoffset-l6"></a>
### Function: `GetShadowPosOffset`

- line: 6
- snippet: `real3 GetShadowPosOffset(real NdotL, real3 normalWS, real2 invShadowMapSize)`

## Code

```hlsl
#ifndef UNITY_COMMON_SHADOW_INCLUDED
#define UNITY_COMMON_SHADOW_INCLUDED

// Ref: https://mynameismjp.wordpress.com/2015/02/18/shadow-sample-update/
// Calculates the offset to use for sampling the shadow map, based on the surface normal
real3 GetShadowPosOffset(real NdotL, real3 normalWS, real2 invShadowMapSize)
{
    real texelSize = 2.0 * invShadowMapSize.x;
    real offsetScaleNormalize = saturate(1.0 - NdotL);
    // return texelSize * OffsetScale * offsetScaleNormalize * normalWS;
    return texelSize * offsetScaleNormalize * normalWS;
}

#endif // UNITY_COMMON_SHADOW_INCLUDED
```
