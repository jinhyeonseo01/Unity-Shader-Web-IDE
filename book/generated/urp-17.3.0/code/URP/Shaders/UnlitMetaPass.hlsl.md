---
title: "(Generated Code) <URP>/Shaders/UnlitMetaPass.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/UnlitMetaPass.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 13
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_UNLIT_META_PASS_INCLUDED` | 2 | [go](#mc-universal-unlit-meta-pass-included-l2) |
| Function | `UniversalFragmentMetaUnlit` | 6 | [go](#fn-universalfragmentmetaunlit-l6) |

## Definitions

<a id="mc-universal-unlit-meta-pass-included-l2"></a>
### Macro: `UNIVERSAL_UNLIT_META_PASS_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_UNLIT_META_PASS_INCLUDED`

<a id="fn-universalfragmentmetaunlit-l6"></a>
### Function: `UniversalFragmentMetaUnlit`

- line: 6
- snippet: `half4 UniversalFragmentMetaUnlit(Varyings input) : SV_Target`

## Code

```hlsl
#ifndef UNIVERSAL_UNLIT_META_PASS_INCLUDED
#define UNIVERSAL_UNLIT_META_PASS_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/UniversalMetaPass.hlsl"

half4 UniversalFragmentMetaUnlit(Varyings input) : SV_Target
{
    MetaInput metaInput = (MetaInput)0;
    metaInput.Albedo = _BaseColor.rgb * SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, input.uv).rgb;

    return UniversalFragmentMeta(input, metaInput);
}
#endif
```
