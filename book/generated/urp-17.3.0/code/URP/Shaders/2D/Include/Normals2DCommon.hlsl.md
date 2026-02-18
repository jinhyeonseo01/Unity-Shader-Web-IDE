---
title: "(Generated Code) <URP>/Shaders/2D/Include/Normals2DCommon.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/2D/Include/Normals2DCommon.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 35
- 파일 인덱스: [code/index.md](../../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `_NORMALS_2D_COMMON` | 2 | [go](#mc-normals-2d-common-l2) |
| Function | `CommonNormalsVertex` | 13 | [go](#fn-commonnormalsvertex-l13) |
| Function | `CommonNormalsFragment` | 27 | [go](#fn-commonnormalsfragment-l27) |

## Definitions

<a id="mc-normals-2d-common-l2"></a>
### Macro: `_NORMALS_2D_COMMON`

- line: 2
- snippet: `#define _NORMALS_2D_COMMON`

<a id="fn-commonnormalsvertex-l13"></a>
### Function: `CommonNormalsVertex`

- line: 13
- snippet: `Varyings CommonNormalsVertex(Attributes input)`

<a id="fn-commonnormalsfragment-l27"></a>
### Function: `CommonNormalsFragment`

- line: 27
- snippet: `half4 CommonNormalsFragment(Varyings input, half4 color)`

## Code

```hlsl
#ifndef _NORMALS_2D_COMMON
#define _NORMALS_2D_COMMON

#include "Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/NormalsRenderingShared.hlsl"

TEXTURE2D(_MainTex);
SAMPLER(sampler_MainTex);
UNITY_TEXTURE_STREAMING_DEBUG_VARS_FOR_TEX(_MainTex);

TEXTURE2D(_NormalMap);
SAMPLER(sampler_NormalMap);

Varyings CommonNormalsVertex(Attributes input)
{
    Varyings o = (Varyings) 0;
    UNITY_SETUP_INSTANCE_ID(input);
    UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(o);

    o.positionCS = TransformObjectToHClip(input.positionOS);
    o.uv = input.uv;
    o.normalWS = TransformObjectToWorldDir(input.normal);
    o.tangentWS = TransformObjectToWorldDir(input.tangent.xyz);
    o.bitangentWS = cross(o.normalWS, o.tangentWS) * input.tangent.w;
    return o;
}

half4 CommonNormalsFragment(Varyings input, half4 color)
{
    const half4 mainTex = color * SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, input.uv);
    const half3 normalTS = UnpackNormal(SAMPLE_TEXTURE2D(_NormalMap, sampler_NormalMap, input.uv));

    return NormalsRenderingShared(mainTex, normalTS, input.tangentWS.xyz, input.bitangentWS.xyz, input.normalWS.xyz);
}

#endif // _NORMALS_2D_COMMON
```
