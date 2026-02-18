---
title: "(Generated Code) <URP>/Shaders/LitMetaPass.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/LitMetaPass.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 19
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_LIT_META_PASS_INCLUDED` | 2 | [go](#mc-universal-lit-meta-pass-included-l2) |
| Function | `UniversalFragmentMetaLit` | 6 | [go](#fn-universalfragmentmetalit-l6) |

## Definitions

<a id="mc-universal-lit-meta-pass-included-l2"></a>
### Macro: `UNIVERSAL_LIT_META_PASS_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_LIT_META_PASS_INCLUDED`

<a id="fn-universalfragmentmetalit-l6"></a>
### Function: `UniversalFragmentMetaLit`

- line: 6
- snippet: `half4 UniversalFragmentMetaLit(Varyings input) : SV_Target`

## Code

```hlsl
#ifndef UNIVERSAL_LIT_META_PASS_INCLUDED
#define UNIVERSAL_LIT_META_PASS_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/UniversalMetaPass.hlsl"

half4 UniversalFragmentMetaLit(Varyings input) : SV_Target
{
    SurfaceData surfaceData;
    InitializeStandardLitSurfaceData(input.uv, surfaceData);

    BRDFData brdfData;
    InitializeBRDFData(surfaceData.albedo, surfaceData.metallic, surfaceData.specular, surfaceData.smoothness, surfaceData.alpha, brdfData);

    MetaInput metaInput;
    metaInput.Albedo = brdfData.diffuse + brdfData.specular * brdfData.roughness * 0.5;
    metaInput.Emission = surfaceData.emission;
    return UniversalFragmentMeta(input, metaInput);
}
#endif
```
