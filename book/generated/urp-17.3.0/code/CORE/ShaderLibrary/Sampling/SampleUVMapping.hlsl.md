---
title: "(Generated Code) <CORE>/ShaderLibrary/Sampling/SampleUVMapping.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/Sampling/SampleUVMapping.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 75
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `__SAMPLEUVMAPPING_HLSL__` | 5 | [go](#mc-sampleuvmapping-hlsl-l5) |
| Macro | `UV_MAPPING_UVSET` | 9 | [go](#mc-uv-mapping-uvset-l9) |
| Macro | `UV_MAPPING_PLANAR` | 10 | [go](#mc-uv-mapping-planar-l10) |
| Macro | `UV_MAPPING_TRIPLANAR` | 11 | [go](#mc-uv-mapping-triplanar-l11) |
| Struct | `UVMapping` | 13 | [go](#st-uvmapping-l13) |
| Macro | `ADD_FUNC_SUFFIX` | 38 | [go](#mc-add-func-suffix-l38) |
| Macro | `SAMPLE_TEXTURE_FUNC` | 39 | [go](#mc-sample-texture-func-l39) |
| Macro | `ADD_FUNC_SUFFIX` | 45 | [go](#mc-add-func-suffix-l45) |
| Macro | `SAMPLE_TEXTURE_FUNC` | 46 | [go](#mc-sample-texture-func-l46) |
| Macro | `ADD_FUNC_SUFFIX` | 52 | [go](#mc-add-func-suffix-l52) |
| Macro | `SAMPLE_TEXTURE_FUNC` | 53 | [go](#mc-sample-texture-func-l53) |
| Macro | `SAMPLE_UVMAPPING_TEXTURE2D` | 59 | [go](#mc-sample-uvmapping-texture2d-l59) |
| Macro | `SAMPLE_UVMAPPING_TEXTURE2D_LOD` | 60 | [go](#mc-sample-uvmapping-texture2d-lod-l60) |
| Macro | `SAMPLE_UVMAPPING_TEXTURE2D_BIAS` | 61 | [go](#mc-sample-uvmapping-texture2d-bias-l61) |
| Macro | `SAMPLE_UVMAPPING_NORMALMAP` | 63 | [go](#mc-sample-uvmapping-normalmap-l63) |
| Macro | `SAMPLE_UVMAPPING_NORMALMAP_LOD` | 64 | [go](#mc-sample-uvmapping-normalmap-lod-l64) |
| Macro | `SAMPLE_UVMAPPING_NORMALMAP_BIAS` | 65 | [go](#mc-sample-uvmapping-normalmap-bias-l65) |
| Macro | `SAMPLE_UVMAPPING_NORMALMAP_AG` | 67 | [go](#mc-sample-uvmapping-normalmap-ag-l67) |
| Macro | `SAMPLE_UVMAPPING_NORMALMAP_AG_LOD` | 68 | [go](#mc-sample-uvmapping-normalmap-ag-lod-l68) |
| Macro | `SAMPLE_UVMAPPING_NORMALMAP_AG_BIAS` | 69 | [go](#mc-sample-uvmapping-normalmap-ag-bias-l69) |
| Macro | `SAMPLE_UVMAPPING_NORMALMAP_RGB` | 71 | [go](#mc-sample-uvmapping-normalmap-rgb-l71) |
| Macro | `SAMPLE_UVMAPPING_NORMALMAP_RGB_LOD` | 72 | [go](#mc-sample-uvmapping-normalmap-rgb-lod-l72) |
| Macro | `SAMPLE_UVMAPPING_NORMALMAP_RGB_BIAS` | 73 | [go](#mc-sample-uvmapping-normalmap-rgb-bias-l73) |

## Definitions

<a id="mc-sampleuvmapping-hlsl-l5"></a>
### Macro: `__SAMPLEUVMAPPING_HLSL__`

- line: 5
- snippet: `#define __SAMPLEUVMAPPING_HLSL__`

<a id="mc-uv-mapping-uvset-l9"></a>
### Macro: `UV_MAPPING_UVSET`

- line: 9
- snippet: `#define UV_MAPPING_UVSET 0`

<a id="mc-uv-mapping-planar-l10"></a>
### Macro: `UV_MAPPING_PLANAR`

- line: 10
- snippet: `#define UV_MAPPING_PLANAR 1`

<a id="mc-uv-mapping-triplanar-l11"></a>
### Macro: `UV_MAPPING_TRIPLANAR`

- line: 11
- snippet: `#define UV_MAPPING_TRIPLANAR 2`

<a id="st-uvmapping-l13"></a>
### Struct: `UVMapping`

- line: 13
- snippet: `struct UVMapping`

<a id="mc-add-func-suffix-l38"></a>
### Macro: `ADD_FUNC_SUFFIX`

- line: 38
- snippet: `#define ADD_FUNC_SUFFIX(Name) Name`

<a id="mc-sample-texture-func-l39"></a>
### Macro: `SAMPLE_TEXTURE_FUNC`

- line: 39
- snippet: `#define SAMPLE_TEXTURE_FUNC(textureName, samplerName, uvMapping, unused) SAMPLE_TEXTURE2D(textureName, samplerName, uvMapping)`

<a id="mc-add-func-suffix-l45"></a>
### Macro: `ADD_FUNC_SUFFIX`

- line: 45
- snippet: `#define ADD_FUNC_SUFFIX(Name) MERGE_NAME(Name, Lod)`

<a id="mc-sample-texture-func-l46"></a>
### Macro: `SAMPLE_TEXTURE_FUNC`

- line: 46
- snippet: `#define SAMPLE_TEXTURE_FUNC(textureName, samplerName, uvMapping, lod) SAMPLE_TEXTURE2D_LOD(textureName, samplerName, uvMapping, lod)`

<a id="mc-add-func-suffix-l52"></a>
### Macro: `ADD_FUNC_SUFFIX`

- line: 52
- snippet: `#define ADD_FUNC_SUFFIX(Name) MERGE_NAME(Name, Bias)`

<a id="mc-sample-texture-func-l53"></a>
### Macro: `SAMPLE_TEXTURE_FUNC`

- line: 53
- snippet: `#define SAMPLE_TEXTURE_FUNC(textureName, samplerName, uvMapping, bias) SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, uvMapping, bias)`

<a id="mc-sample-uvmapping-texture2d-l59"></a>
### Macro: `SAMPLE_UVMAPPING_TEXTURE2D`

- line: 59
- snippet: `#define SAMPLE_UVMAPPING_TEXTURE2D(textureName, samplerName, uvMapping)             SampleUVMapping(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, 0.0) // Last 0.0 is unused`

<a id="mc-sample-uvmapping-texture2d-lod-l60"></a>
### Macro: `SAMPLE_UVMAPPING_TEXTURE2D_LOD`

- line: 60
- snippet: `#define SAMPLE_UVMAPPING_TEXTURE2D_LOD(textureName, samplerName, uvMapping, lod)    SampleUVMappingLod(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, lod)`

<a id="mc-sample-uvmapping-texture2d-bias-l61"></a>
### Macro: `SAMPLE_UVMAPPING_TEXTURE2D_BIAS`

- line: 61
- snippet: `#define SAMPLE_UVMAPPING_TEXTURE2D_BIAS(textureName, samplerName, uvMapping, bias)  SampleUVMappingBias(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, bias)`

<a id="mc-sample-uvmapping-normalmap-l63"></a>
### Macro: `SAMPLE_UVMAPPING_NORMALMAP`

- line: 63
- snippet: `#define SAMPLE_UVMAPPING_NORMALMAP(textureName, samplerName, uvMapping, scale)              SampleUVMappingNormal(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, scale, 0.0)`

<a id="mc-sample-uvmapping-normalmap-lod-l64"></a>
### Macro: `SAMPLE_UVMAPPING_NORMALMAP_LOD`

- line: 64
- snippet: `#define SAMPLE_UVMAPPING_NORMALMAP_LOD(textureName, samplerName, uvMapping, scale, lod)     SampleUVMappingNormalLod(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, scale, lod)`

<a id="mc-sample-uvmapping-normalmap-bias-l65"></a>
### Macro: `SAMPLE_UVMAPPING_NORMALMAP_BIAS`

- line: 65
- snippet: `#define SAMPLE_UVMAPPING_NORMALMAP_BIAS(textureName, samplerName, uvMapping, scale, bias)   SampleUVMappingNormalBias(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, scale, bias)`

<a id="mc-sample-uvmapping-normalmap-ag-l67"></a>
### Macro: `SAMPLE_UVMAPPING_NORMALMAP_AG`

- line: 67
- snippet: `#define SAMPLE_UVMAPPING_NORMALMAP_AG(textureName, samplerName, uvMapping, scale)              SampleUVMappingNormalAG(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, scale, 0.0)`

<a id="mc-sample-uvmapping-normalmap-ag-lod-l68"></a>
### Macro: `SAMPLE_UVMAPPING_NORMALMAP_AG_LOD`

- line: 68
- snippet: `#define SAMPLE_UVMAPPING_NORMALMAP_AG_LOD(textureName, samplerName, uvMapping, scale, lod)     SampleUVMappingNormalAGLod(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, scale, lod)`

<a id="mc-sample-uvmapping-normalmap-ag-bias-l69"></a>
### Macro: `SAMPLE_UVMAPPING_NORMALMAP_AG_BIAS`

- line: 69
- snippet: `#define SAMPLE_UVMAPPING_NORMALMAP_AG_BIAS(textureName, samplerName, uvMapping, scale, bias)   SampleUVMappingNormalAGBias(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, scale, bias)`

<a id="mc-sample-uvmapping-normalmap-rgb-l71"></a>
### Macro: `SAMPLE_UVMAPPING_NORMALMAP_RGB`

- line: 71
- snippet: `#define SAMPLE_UVMAPPING_NORMALMAP_RGB(textureName, samplerName, uvMapping, scale)              SampleUVMappingNormalRGB(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, scale, 0.0)`

<a id="mc-sample-uvmapping-normalmap-rgb-lod-l72"></a>
### Macro: `SAMPLE_UVMAPPING_NORMALMAP_RGB_LOD`

- line: 72
- snippet: `#define SAMPLE_UVMAPPING_NORMALMAP_RGB_LOD(textureName, samplerName, uvMapping, scale, lod)     SampleUVMappingNormalRGBLod(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, scale, lod)`

<a id="mc-sample-uvmapping-normalmap-rgb-bias-l73"></a>
### Macro: `SAMPLE_UVMAPPING_NORMALMAP_RGB_BIAS`

- line: 73
- snippet: `#define SAMPLE_UVMAPPING_NORMALMAP_RGB_BIAS(textureName, samplerName, uvMapping, scale, bias)   SampleUVMappingNormalRGBBias(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, scale, bias)`

## Code

```hlsl
// This structure abstract uv mapping inside one struct.
// It represent a mapping of any uv (with its associated tangent space for derivative if SurfaceGradient mode) - UVSet0 to 4, planar, triplanar

#ifndef __SAMPLEUVMAPPING_HLSL__
#define __SAMPLEUVMAPPING_HLSL__

#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/NormalSurfaceGradient.hlsl"

#define UV_MAPPING_UVSET 0
#define UV_MAPPING_PLANAR 1
#define UV_MAPPING_TRIPLANAR 2

struct UVMapping
{
    int mappingType;
    float2 uv;  // Current uv or planar uv

    // Triplanar specific
    float2 uvZY;
    float2 uvXZ;
    float2 uvXY;

    float3 normalWS; // vertex normal
    float3 triplanarWeights;

#ifdef SURFACE_GRADIENT
    // tangent basis to use when mappingType is UV_MAPPING_UVSET
    // these are vertex level in world space
    float3 tangentWS;
    float3 bitangentWS;
    // TODO: store also object normal map for object triplanar
#endif
};

// Multiple includes of the file to handle all variations of textures sampling for regular, lod and bias

// Regular sampling functions
#define ADD_FUNC_SUFFIX(Name) Name
#define SAMPLE_TEXTURE_FUNC(textureName, samplerName, uvMapping, unused) SAMPLE_TEXTURE2D(textureName, samplerName, uvMapping)
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Sampling/SampleUVMappingInternal.hlsl"
#undef ADD_FUNC_SUFFIX
#undef SAMPLE_TEXTURE_FUNC

// Lod sampling functions
#define ADD_FUNC_SUFFIX(Name) MERGE_NAME(Name, Lod)
#define SAMPLE_TEXTURE_FUNC(textureName, samplerName, uvMapping, lod) SAMPLE_TEXTURE2D_LOD(textureName, samplerName, uvMapping, lod)
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Sampling/SampleUVMappingInternal.hlsl"
#undef ADD_FUNC_SUFFIX
#undef SAMPLE_TEXTURE_FUNC

// Bias sampling functions
#define ADD_FUNC_SUFFIX(Name) MERGE_NAME(Name, Bias)
#define SAMPLE_TEXTURE_FUNC(textureName, samplerName, uvMapping, bias) SAMPLE_TEXTURE2D_BIAS(textureName, samplerName, uvMapping, bias)
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Sampling/SampleUVMappingInternal.hlsl"
#undef ADD_FUNC_SUFFIX
#undef SAMPLE_TEXTURE_FUNC

// Macro to improve readibility of surface data
#define SAMPLE_UVMAPPING_TEXTURE2D(textureName, samplerName, uvMapping)             SampleUVMapping(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, 0.0) // Last 0.0 is unused
#define SAMPLE_UVMAPPING_TEXTURE2D_LOD(textureName, samplerName, uvMapping, lod)    SampleUVMappingLod(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, lod)
#define SAMPLE_UVMAPPING_TEXTURE2D_BIAS(textureName, samplerName, uvMapping, bias)  SampleUVMappingBias(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, bias)

#define SAMPLE_UVMAPPING_NORMALMAP(textureName, samplerName, uvMapping, scale)              SampleUVMappingNormal(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, scale, 0.0)
#define SAMPLE_UVMAPPING_NORMALMAP_LOD(textureName, samplerName, uvMapping, scale, lod)     SampleUVMappingNormalLod(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, scale, lod)
#define SAMPLE_UVMAPPING_NORMALMAP_BIAS(textureName, samplerName, uvMapping, scale, bias)   SampleUVMappingNormalBias(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, scale, bias)

#define SAMPLE_UVMAPPING_NORMALMAP_AG(textureName, samplerName, uvMapping, scale)              SampleUVMappingNormalAG(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, scale, 0.0)
#define SAMPLE_UVMAPPING_NORMALMAP_AG_LOD(textureName, samplerName, uvMapping, scale, lod)     SampleUVMappingNormalAGLod(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, scale, lod)
#define SAMPLE_UVMAPPING_NORMALMAP_AG_BIAS(textureName, samplerName, uvMapping, scale, bias)   SampleUVMappingNormalAGBias(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, scale, bias)

#define SAMPLE_UVMAPPING_NORMALMAP_RGB(textureName, samplerName, uvMapping, scale)              SampleUVMappingNormalRGB(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, scale, 0.0)
#define SAMPLE_UVMAPPING_NORMALMAP_RGB_LOD(textureName, samplerName, uvMapping, scale, lod)     SampleUVMappingNormalRGBLod(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, scale, lod)
#define SAMPLE_UVMAPPING_NORMALMAP_RGB_BIAS(textureName, samplerName, uvMapping, scale, bias)   SampleUVMappingNormalRGBBias(TEXTURE2D_ARGS(textureName, samplerName), uvMapping, scale, bias)

#endif //__SAMPLEUVMAPPING_HLSL__
```
