---
title: "(Generated Code) <CORE>/ShaderLibrary/Sampling/SampleUVMappingInternal.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/Sampling/SampleUVMappingInternal.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 64
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Function | `ADD_FUNC_SUFFIX` | 7 | [go](#fn-add-func-suffix-l7) |
| Macro | `ADD_NORMAL_FUNC_SUFFIX` | 32 | [go](#mc-add-normal-func-suffix-l32) |
| Macro | `UNPACK_NORMAL_FUNC` | 34 | [go](#mc-unpack-normal-func-l34) |
| Macro | `UNPACK_DERIVATIVE_FUNC` | 35 | [go](#mc-unpack-derivative-func-l35) |
| Macro | `UNPACK_NORMAL_FUNC` | 37 | [go](#mc-unpack-normal-func-l37) |
| Macro | `UNPACK_DERIVATIVE_FUNC` | 38 | [go](#mc-unpack-derivative-func-l38) |
| Macro | `UNPACK_NORMAL_FUNC` | 40 | [go](#mc-unpack-normal-func-l40) |
| Macro | `UNPACK_DERIVATIVE_FUNC` | 41 | [go](#mc-unpack-derivative-func-l41) |
| Macro | `ADD_NORMAL_FUNC_SUFFIX` | 49 | [go](#mc-add-normal-func-suffix-l49) |
| Macro | `UNPACK_NORMAL_FUNC` | 50 | [go](#mc-unpack-normal-func-l50) |
| Macro | `UNPACK_DERIVATIVE_FUNC` | 51 | [go](#mc-unpack-derivative-func-l51) |
| Macro | `ADD_NORMAL_FUNC_SUFFIX` | 58 | [go](#mc-add-normal-func-suffix-l58) |
| Macro | `UNPACK_NORMAL_FUNC` | 59 | [go](#mc-unpack-normal-func-l59) |
| Macro | `UNPACK_DERIVATIVE_FUNC` | 60 | [go](#mc-unpack-derivative-func-l60) |

## Definitions

<a id="fn-add-func-suffix-l7"></a>
### Function: `ADD_FUNC_SUFFIX`

- line: 7
- snippet: `real4 ADD_FUNC_SUFFIX(SampleUVMapping)(TEXTURE2D_PARAM(textureName, samplerName), UVMapping uvMapping, real param)`

<a id="mc-add-normal-func-suffix-l32"></a>
### Macro: `ADD_NORMAL_FUNC_SUFFIX`

- line: 32
- snippet: `#define ADD_NORMAL_FUNC_SUFFIX(Name) Name`

<a id="mc-unpack-normal-func-l34"></a>
### Macro: `UNPACK_NORMAL_FUNC`

- line: 34
- snippet: `#define UNPACK_NORMAL_FUNC UnpackNormalAG`

<a id="mc-unpack-derivative-func-l35"></a>
### Macro: `UNPACK_DERIVATIVE_FUNC`

- line: 35
- snippet: `#define UNPACK_DERIVATIVE_FUNC UnpackDerivativeNormalAG`

<a id="mc-unpack-normal-func-l37"></a>
### Macro: `UNPACK_NORMAL_FUNC`

- line: 37
- snippet: `#define UNPACK_NORMAL_FUNC UnpackNormalRGB`

<a id="mc-unpack-derivative-func-l38"></a>
### Macro: `UNPACK_DERIVATIVE_FUNC`

- line: 38
- snippet: `#define UNPACK_DERIVATIVE_FUNC UnpackDerivativeNormalRGB`

<a id="mc-unpack-normal-func-l40"></a>
### Macro: `UNPACK_NORMAL_FUNC`

- line: 40
- snippet: `#define UNPACK_NORMAL_FUNC UnpackNormalMapRGorAG`

<a id="mc-unpack-derivative-func-l41"></a>
### Macro: `UNPACK_DERIVATIVE_FUNC`

- line: 41
- snippet: `#define UNPACK_DERIVATIVE_FUNC UnpackDerivativeNormalRGorAG`

<a id="mc-add-normal-func-suffix-l49"></a>
### Macro: `ADD_NORMAL_FUNC_SUFFIX`

- line: 49
- snippet: `#define ADD_NORMAL_FUNC_SUFFIX(Name) MERGE_NAME(Name, AG)`

<a id="mc-unpack-normal-func-l50"></a>
### Macro: `UNPACK_NORMAL_FUNC`

- line: 50
- snippet: `#define UNPACK_NORMAL_FUNC UnpackNormalAG`

<a id="mc-unpack-derivative-func-l51"></a>
### Macro: `UNPACK_DERIVATIVE_FUNC`

- line: 51
- snippet: `#define UNPACK_DERIVATIVE_FUNC UnpackDerivativeNormalAG`

<a id="mc-add-normal-func-suffix-l58"></a>
### Macro: `ADD_NORMAL_FUNC_SUFFIX`

- line: 58
- snippet: `#define ADD_NORMAL_FUNC_SUFFIX(Name) MERGE_NAME(Name, RGB)`

<a id="mc-unpack-normal-func-l59"></a>
### Macro: `UNPACK_NORMAL_FUNC`

- line: 59
- snippet: `#define UNPACK_NORMAL_FUNC UnpackNormalRGB`

<a id="mc-unpack-derivative-func-l60"></a>
### Macro: `UNPACK_DERIVATIVE_FUNC`

- line: 60
- snippet: `#define UNPACK_DERIVATIVE_FUNC UnpackDerivativeNormalRGB`

## Code

```hlsl

// These functions are use to hide the handling of triplanar mapping
// Normal need a specific treatment as they use special encoding for both base and detail map
// Also we use multiple inclusion to handle the various variation for lod and bias

// param can be unused, lod or bias
real4 ADD_FUNC_SUFFIX(SampleUVMapping)(TEXTURE2D_PARAM(textureName, samplerName), UVMapping uvMapping, real param)
{
    if (uvMapping.mappingType == UV_MAPPING_TRIPLANAR)
    {
        real3 triplanarWeights = uvMapping.triplanarWeights;
        real4 val = real4(0.0, 0.0, 0.0, 0.0);

        if (triplanarWeights.x > 0.0)
            val += triplanarWeights.x * SAMPLE_TEXTURE_FUNC(textureName, samplerName, uvMapping.uvZY, param);
        if (triplanarWeights.y > 0.0)
            val += triplanarWeights.y * SAMPLE_TEXTURE_FUNC(textureName, samplerName, uvMapping.uvXZ, param);
        if (triplanarWeights.z > 0.0)
            val += triplanarWeights.z * SAMPLE_TEXTURE_FUNC(textureName, samplerName, uvMapping.uvXY, param);

        return val;
    }
    else // UV_MAPPING_UVSET / UV_MAPPING_PLANAR
    {
        return SAMPLE_TEXTURE_FUNC(textureName, samplerName, uvMapping.uv, param);
    }
}

// Nested multiple includes of the file to handle all variations of normal map (AG, RG or RGB)

// This version is use for the base normal map (BC5 or DXT5nm)
#define ADD_NORMAL_FUNC_SUFFIX(Name) Name
#if defined(UNITY_ASTC_NORMALMAP_ENCODING)
#define UNPACK_NORMAL_FUNC UnpackNormalAG
#define UNPACK_DERIVATIVE_FUNC UnpackDerivativeNormalAG
#elif defined(UNITY_NO_DXT5nm)
#define UNPACK_NORMAL_FUNC UnpackNormalRGB
#define UNPACK_DERIVATIVE_FUNC UnpackDerivativeNormalRGB
#else
#define UNPACK_NORMAL_FUNC UnpackNormalMapRGorAG
#define UNPACK_DERIVATIVE_FUNC UnpackDerivativeNormalRGorAG
#endif
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Sampling/SampleUVMappingNormalInternal.hlsl"
#undef ADD_NORMAL_FUNC_SUFFIX
#undef UNPACK_NORMAL_FUNC
#undef UNPACK_DERIVATIVE_FUNC

// This version is for normalmap with AG encoding only. Use with details map encoded with others properties (like smoothness).
#define ADD_NORMAL_FUNC_SUFFIX(Name) MERGE_NAME(Name, AG)
#define UNPACK_NORMAL_FUNC UnpackNormalAG
#define UNPACK_DERIVATIVE_FUNC UnpackDerivativeNormalAG
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Sampling/SampleUVMappingNormalInternal.hlsl"
#undef ADD_NORMAL_FUNC_SUFFIX
#undef UNPACK_NORMAL_FUNC
#undef UNPACK_DERIVATIVE_FUNC

// This version is for normalmap with RGB encoding only, i.e uncompress or BC7.
#define ADD_NORMAL_FUNC_SUFFIX(Name) MERGE_NAME(Name, RGB)
#define UNPACK_NORMAL_FUNC UnpackNormalRGB
#define UNPACK_DERIVATIVE_FUNC UnpackDerivativeNormalRGB
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Sampling/SampleUVMappingNormalInternal.hlsl"
#undef ADD_NORMAL_FUNC_SUFFIX
#undef UNPACK_NORMAL_FUNC
#undef UNPACK_DERIVATIVE_FUNC
```
