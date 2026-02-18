---
title: "(Generated Code) <URP>/Shaders/SimpleLitMetaPass.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/SimpleLitMetaPass.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 15
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_SIMPLE_LIT_META_PASS_INCLUDED` | 2 | [go](#mc-universal-simple-lit-meta-pass-included-l2) |
| Function | `UniversalFragmentMetaSimple` | 6 | [go](#fn-universalfragmentmetasimple-l6) |

## Definitions

<a id="mc-universal-simple-lit-meta-pass-included-l2"></a>
### Macro: `UNIVERSAL_SIMPLE_LIT_META_PASS_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_SIMPLE_LIT_META_PASS_INCLUDED`

<a id="fn-universalfragmentmetasimple-l6"></a>
### Function: `UniversalFragmentMetaSimple`

- line: 6
- snippet: `half4 UniversalFragmentMetaSimple(Varyings input) : SV_Target`

## Code

```hlsl
#ifndef UNIVERSAL_SIMPLE_LIT_META_PASS_INCLUDED
#define UNIVERSAL_SIMPLE_LIT_META_PASS_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/UniversalMetaPass.hlsl"

half4 UniversalFragmentMetaSimple(Varyings input) : SV_Target
{
    float2 uv = input.uv;
    MetaInput metaInput;
    metaInput.Albedo = _BaseColor.rgb * SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, uv).rgb;
    metaInput.Emission = SampleEmission(uv, _EmissionColor.rgb, TEXTURE2D_ARGS(_EmissionMap, sampler_EmissionMap));

    return UniversalFragmentMeta(input, metaInput);
}
#endif
```
