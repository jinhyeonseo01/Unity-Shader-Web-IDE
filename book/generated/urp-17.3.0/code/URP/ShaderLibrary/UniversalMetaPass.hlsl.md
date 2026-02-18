---
title: "(Generated Code) <URP>/ShaderLibrary/UniversalMetaPass.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/UniversalMetaPass.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 46
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_META_PASS_INCLUDED` | 2 | [go](#mc-universal-meta-pass-included-l2) |
| Struct | `Attributes` | 6 | [go](#st-attributes-l6) |
| Struct | `Varyings` | 16 | [go](#st-varyings-l16) |
| Function | `UniversalVertexMeta` | 26 | [go](#fn-universalvertexmeta-l26) |
| Function | `UniversalFragmentMeta` | 37 | [go](#fn-universalfragmentmeta-l37) |

## Definitions

<a id="mc-universal-meta-pass-included-l2"></a>
### Macro: `UNIVERSAL_META_PASS_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_META_PASS_INCLUDED`

<a id="st-attributes-l6"></a>
### Struct: `Attributes`

- line: 6
- snippet: `struct Attributes`

<a id="st-varyings-l16"></a>
### Struct: `Varyings`

- line: 16
- snippet: `struct Varyings`

<a id="fn-universalvertexmeta-l26"></a>
### Function: `UniversalVertexMeta`

- line: 26
- snippet: `Varyings UniversalVertexMeta(Attributes input)`

<a id="fn-universalfragmentmeta-l37"></a>
### Function: `UniversalFragmentMeta`

- line: 37
- snippet: `half4 UniversalFragmentMeta(Varyings fragIn, MetaInput metaInput)`

## Code

```hlsl
#ifndef UNIVERSAL_META_PASS_INCLUDED
#define UNIVERSAL_META_PASS_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/MetaInput.hlsl"

struct Attributes
{
    float4 positionOS   : POSITION;
    float3 normalOS     : NORMAL;
    float2 uv0          : TEXCOORD0;
    float2 uv1          : TEXCOORD1;
    float2 uv2          : TEXCOORD2;
    UNITY_VERTEX_INPUT_INSTANCE_ID
};

struct Varyings
{
    float4 positionCS   : SV_POSITION;
    float2 uv           : TEXCOORD0;
#ifdef EDITOR_VISUALIZATION
    float2 VizUV        : TEXCOORD1;
    float4 LightCoord   : TEXCOORD2;
#endif
};

Varyings UniversalVertexMeta(Attributes input)
{
    Varyings output = (Varyings)0;
    output.positionCS = UnityMetaVertexPosition(input.positionOS.xyz, input.uv1, input.uv2);
    output.uv = TRANSFORM_TEX(input.uv0, _BaseMap);
#ifdef EDITOR_VISUALIZATION
    UnityEditorVizData(input.positionOS.xyz, input.uv0, input.uv1, input.uv2, output.VizUV, output.LightCoord);
#endif
    return output;
}

half4 UniversalFragmentMeta(Varyings fragIn, MetaInput metaInput)
{
#ifdef EDITOR_VISUALIZATION
    metaInput.VizUV = fragIn.VizUV;
    metaInput.LightCoord = fragIn.LightCoord;
#endif

    return UnityMetaFragment(metaInput);
}
#endif
```
