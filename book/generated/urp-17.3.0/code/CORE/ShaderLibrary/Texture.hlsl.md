---
title: "(Generated Code) <CORE>/ShaderLibrary/Texture.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/Texture.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 179
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_TEXTURE_INCLUDED` | 2 | [go](#mc-unity-texture-included-l2) |
| Struct | `UnitySamplerState` | 6 | [go](#st-unitysamplerstate-l6) |
| Macro | `UnityBuildSamplerStateStruct` | 11 | [go](#mc-unitybuildsamplerstatestruct-l11) |
| Function | `UnityBuildSamplerStateStructInternal` | 13 | [go](#fn-unitybuildsamplerstatestructinternal-l13) |
| Struct | `UnityTexture2D` | 20 | [go](#st-unitytexture2d-l20) |
| Function | `GetTransformedUV` | 34 | [go](#fn-gettransformeduv-l34) |
| Macro | `UnityBuildTexture2DStruct` | 64 | [go](#mc-unitybuildtexture2dstruct-l64) |
| Macro | `UnityBuildTexture2DStructNoScale` | 65 | [go](#mc-unitybuildtexture2dstructnoscale-l65) |
| Function | `UnityBuildTexture2DStructInternal` | 66 | [go](#fn-unitybuildtexture2dstructinternal-l66) |
| Macro | `UnityBuildTexture2DStructNoTexelSize` | 76 | [go](#mc-unitybuildtexture2dstructnotexelsize-l76) |
| Macro | `UnityBuildTexture2DStructNoScaleNoTexelSize` | 77 | [go](#mc-unitybuildtexture2dstructnoscalenotexelsize-l77) |
| Function | `UnityBuildTexture2DStructNoTexelSizeInternal` | 78 | [go](#fn-unitybuildtexture2dstructnotexelsizeinternal-l78) |
| Struct | `UnityTexture2DArray` | 89 | [go](#st-unitytexture2darray-l89) |
| Macro | `UnityBuildTexture2DArrayStruct` | 109 | [go](#mc-unitybuildtexture2darraystruct-l109) |
| Function | `UnityBuildTexture2DArrayStructInternal` | 110 | [go](#fn-unitybuildtexture2darraystructinternal-l110) |
| Struct | `UnityTextureCube` | 119 | [go](#st-unitytexturecube-l119) |
| Macro | `UnityBuildTextureCubeStruct` | 143 | [go](#mc-unitybuildtexturecubestruct-l143) |
| Function | `UnityBuildTextureCubeStructInternal` | 144 | [go](#fn-unitybuildtexturecubestructinternal-l144) |
| Struct | `UnityTexture3D` | 153 | [go](#st-unitytexture3d-l153) |
| Macro | `UnityBuildTexture3DStruct` | 170 | [go](#mc-unitybuildtexture3dstruct-l170) |
| Function | `UnityBuildTexture3DStructInternal` | 171 | [go](#fn-unitybuildtexture3dstructinternal-l171) |

## Definitions

<a id="mc-unity-texture-included-l2"></a>
### Macro: `UNITY_TEXTURE_INCLUDED`

- line: 2
- snippet: `#define UNITY_TEXTURE_INCLUDED`

<a id="st-unitysamplerstate-l6"></a>
### Struct: `UnitySamplerState`

- line: 6
- snippet: `struct UnitySamplerState`

<a id="mc-unitybuildsamplerstatestruct-l11"></a>
### Macro: `UnityBuildSamplerStateStruct`

- line: 11
- snippet: `#define UnityBuildSamplerStateStruct(n) UnityBuildSamplerStateStructInternal(n)`

<a id="fn-unitybuildsamplerstatestructinternal-l13"></a>
### Function: `UnityBuildSamplerStateStructInternal`

- line: 13
- snippet: `UnitySamplerState UnityBuildSamplerStateStructInternal(SAMPLER(samplerstate))`

<a id="st-unitytexture2d-l20"></a>
### Struct: `UnityTexture2D`

- line: 20
- snippet: `struct UnityTexture2D`

<a id="fn-gettransformeduv-l34"></a>
### Function: `GetTransformedUV`

- line: 34
- snippet: `float2 GetTransformedUV(float2 uv) { return uv * scaleTranslate.xy + scaleTranslate.zw; }`

<a id="mc-unitybuildtexture2dstruct-l64"></a>
### Macro: `UnityBuildTexture2DStruct`

- line: 64
- snippet: `#define UnityBuildTexture2DStruct(n) UnityBuildTexture2DStructInternal(TEXTURE2D_ARGS(n, sampler##n), n##_TexelSize, n##_ST)`

<a id="mc-unitybuildtexture2dstructnoscale-l65"></a>
### Macro: `UnityBuildTexture2DStructNoScale`

- line: 65
- snippet: `#define UnityBuildTexture2DStructNoScale(n) UnityBuildTexture2DStructInternal(TEXTURE2D_ARGS(n, sampler##n), n##_TexelSize, float4(1, 1, 0, 0))`

<a id="fn-unitybuildtexture2dstructinternal-l66"></a>
### Function: `UnityBuildTexture2DStructInternal`

- line: 66
- snippet: `UnityTexture2D UnityBuildTexture2DStructInternal(TEXTURE2D_PARAM(tex, samplerstate), float4 texelSize, float4 scaleTranslate)`

<a id="mc-unitybuildtexture2dstructnotexelsize-l76"></a>
### Macro: `UnityBuildTexture2DStructNoTexelSize`

- line: 76
- snippet: `#define UnityBuildTexture2DStructNoTexelSize(n) UnityBuildTexture2DStructNoTexelSizeInternal(TEXTURE2D_ARGS(n, sampler##n), n##_ST)`

<a id="mc-unitybuildtexture2dstructnoscalenotexelsize-l77"></a>
### Macro: `UnityBuildTexture2DStructNoScaleNoTexelSize`

- line: 77
- snippet: `#define UnityBuildTexture2DStructNoScaleNoTexelSize(n) UnityBuildTexture2DStructNoTexelSizeInternal(TEXTURE2D_ARGS(n, sampler##n), float4(1, 1, 0, 0))`

<a id="fn-unitybuildtexture2dstructnotexelsizeinternal-l78"></a>
### Function: `UnityBuildTexture2DStructNoTexelSizeInternal`

- line: 78
- snippet: `UnityTexture2D UnityBuildTexture2DStructNoTexelSizeInternal(TEXTURE2D_PARAM(tex, samplerstate), float4 scaleTranslate)`

<a id="st-unitytexture2darray-l89"></a>
### Struct: `UnityTexture2DArray`

- line: 89
- snippet: `struct UnityTexture2DArray`

<a id="mc-unitybuildtexture2darraystruct-l109"></a>
### Macro: `UnityBuildTexture2DArrayStruct`

- line: 109
- snippet: `#define UnityBuildTexture2DArrayStruct(n) UnityBuildTexture2DArrayStructInternal(TEXTURE2D_ARRAY_ARGS(n, sampler##n))`

<a id="fn-unitybuildtexture2darraystructinternal-l110"></a>
### Function: `UnityBuildTexture2DArrayStructInternal`

- line: 110
- snippet: `UnityTexture2DArray UnityBuildTexture2DArrayStructInternal(TEXTURE2D_ARRAY_PARAM(tex, samplerstate))`

<a id="st-unitytexturecube-l119"></a>
### Struct: `UnityTextureCube`

- line: 119
- snippet: `struct UnityTextureCube`

<a id="mc-unitybuildtexturecubestruct-l143"></a>
### Macro: `UnityBuildTextureCubeStruct`

- line: 143
- snippet: `#define UnityBuildTextureCubeStruct(n) UnityBuildTextureCubeStructInternal(TEXTURECUBE_ARGS(n, sampler##n))`

<a id="fn-unitybuildtexturecubestructinternal-l144"></a>
### Function: `UnityBuildTextureCubeStructInternal`

- line: 144
- snippet: `UnityTextureCube UnityBuildTextureCubeStructInternal(TEXTURECUBE_PARAM(tex, samplerstate))`

<a id="st-unitytexture3d-l153"></a>
### Struct: `UnityTexture3D`

- line: 153
- snippet: `struct UnityTexture3D`

<a id="mc-unitybuildtexture3dstruct-l170"></a>
### Macro: `UnityBuildTexture3DStruct`

- line: 170
- snippet: `#define UnityBuildTexture3DStruct(n) UnityBuildTexture3DStructInternal(TEXTURE3D_ARGS(n, sampler##n))`

<a id="fn-unitybuildtexture3dstructinternal-l171"></a>
### Function: `UnityBuildTexture3DStructInternal`

- line: 171
- snippet: `UnityTexture3D UnityBuildTexture3DStructInternal(TEXTURE3D_PARAM(tex, samplerstate))`

## Code

```hlsl
#ifndef UNITY_TEXTURE_INCLUDED
#define UNITY_TEXTURE_INCLUDED

SAMPLER(default_sampler_Linear_Repeat);

struct UnitySamplerState
{
    SAMPLER(samplerstate);
};

#define UnityBuildSamplerStateStruct(n) UnityBuildSamplerStateStructInternal(n)

UnitySamplerState UnityBuildSamplerStateStructInternal(SAMPLER(samplerstate))
{
    UnitySamplerState result;
    result.samplerstate = samplerstate;
    return result;
}

struct UnityTexture2D
{
    TEXTURE2D(tex);
    SAMPLER(samplerstate);
    float4 texelSize;
    float4 scaleTranslate;

    // these functions allows users to convert code using Texture2D to UnityTexture2D by simply changing the type of the variable
    // the existing texture macros will call these functions, which will forward the call to the texture appropriately
    float4 Sample(UnitySamplerState s, float2 uv)                       { return SAMPLE_TEXTURE2D(tex, s.samplerstate, uv); }
    float4 SampleLevel(UnitySamplerState s, float2 uv, float lod)       { return SAMPLE_TEXTURE2D_LOD(tex, s.samplerstate, uv, lod); }
    float4 SampleBias(UnitySamplerState s, float2 uv, float bias)       { return SAMPLE_TEXTURE2D_BIAS(tex, s.samplerstate, uv, bias); }
    float4 SampleGrad(UnitySamplerState s, float2 uv, float2 dpdx, float2 dpdy) { return SAMPLE_TEXTURE2D_GRAD(tex, s.samplerstate, uv, dpdx, dpdy); }

    float2 GetTransformedUV(float2 uv)                                  { return uv * scaleTranslate.xy + scaleTranslate.zw; }

    float4 Sample(SAMPLER(s), float2 uv)                                { return SAMPLE_TEXTURE2D(tex, s, uv); }
    float4 SampleLevel(SAMPLER(s), float2 uv, float lod)                { return SAMPLE_TEXTURE2D_LOD(tex, s, uv, lod); }
    float4 SampleBias(SAMPLER(s), float2 uv, float bias)                { return SAMPLE_TEXTURE2D_BIAS(tex, s, uv, bias); }
    float4 SampleGrad(SAMPLER(s), float2 uv, float2 dpdx, float2 dpdy)  { return SAMPLE_TEXTURE2D_GRAD(tex, s, uv, dpdx, dpdy); }
    float4 SampleCmpLevelZero(SAMPLER_CMP(s), float2 uv, float cmp)     { return SAMPLE_TEXTURE2D_SHADOW(tex, s, float3(uv, cmp)); }
    float4 Load(int3 pixel)                                             { return LOAD_TEXTURE2D_LOD(tex, pixel.xy, pixel.z); }
    float CalculateLevelOfDetail(SAMPLER(s), float2 uv)                 { return CALCULATE_TEXTURE2D_LOD(tex, s, uv); }
    float CalculateLevelOfDetail(UnitySamplerState s, float2 uv)        { return CALCULATE_TEXTURE2D_LOD(tex, s.samplerstate, uv); }

#ifdef PLATFORM_SUPPORT_GATHER
    float4 Gather(UnitySamplerState s, float2 uv)                       { return GATHER_TEXTURE2D(tex, s.samplerstate, uv); }
    float4 GatherRed(UnitySamplerState s, float2 uv)                    { return GATHER_RED_TEXTURE2D(tex, s.samplerstate, uv); }
    float4 GatherGreen(UnitySamplerState s, float2 uv)                  { return GATHER_GREEN_TEXTURE2D(tex, s.samplerstate, uv); }
    float4 GatherBlue(UnitySamplerState s, float2 uv)                   { return GATHER_BLUE_TEXTURE2D(tex, s.samplerstate, uv); }
    float4 GatherAlpha(UnitySamplerState s, float2 uv)                  { return GATHER_ALPHA_TEXTURE2D(tex, s.samplerstate, uv); }

    float4 Gather(SAMPLER(s), float2 uv)                                { return GATHER_TEXTURE2D(tex, s, uv);  }
    float4 GatherRed(SAMPLER(s), float2 uv)                             { return GATHER_RED_TEXTURE2D(tex, s, uv); }
    float4 GatherGreen(SAMPLER(s), float2 uv)                           { return GATHER_GREEN_TEXTURE2D(tex, s, uv); }
    float4 GatherBlue(SAMPLER(s), float2 uv)                            { return GATHER_BLUE_TEXTURE2D(tex, s, uv); }
    float4 GatherAlpha(SAMPLER(s), float2 uv)                           { return GATHER_ALPHA_TEXTURE2D(tex, s, uv); }
#endif
};

float4 tex2D(UnityTexture2D tex, float2 uv)                 { return SAMPLE_TEXTURE2D(tex.tex, tex.samplerstate, uv); }
float4 tex2Dlod(UnityTexture2D tex, float4 uv0l)            { return SAMPLE_TEXTURE2D_LOD(tex.tex, tex.samplerstate, uv0l.xy, uv0l.w); }
float4 tex2Dbias(UnityTexture2D tex, float4 uv0b)           { return SAMPLE_TEXTURE2D_BIAS(tex.tex, tex.samplerstate, uv0b.xy, uv0b.w); }

#define UnityBuildTexture2DStruct(n) UnityBuildTexture2DStructInternal(TEXTURE2D_ARGS(n, sampler##n), n##_TexelSize, n##_ST)
#define UnityBuildTexture2DStructNoScale(n) UnityBuildTexture2DStructInternal(TEXTURE2D_ARGS(n, sampler##n), n##_TexelSize, float4(1, 1, 0, 0))
UnityTexture2D UnityBuildTexture2DStructInternal(TEXTURE2D_PARAM(tex, samplerstate), float4 texelSize, float4 scaleTranslate)
{
    UnityTexture2D result;
    result.tex = tex;
    result.samplerstate = samplerstate;
    result.texelSize = texelSize;
    result.scaleTranslate = scaleTranslate;
    return result;
}

#define UnityBuildTexture2DStructNoTexelSize(n) UnityBuildTexture2DStructNoTexelSizeInternal(TEXTURE2D_ARGS(n, sampler##n), n##_ST)
#define UnityBuildTexture2DStructNoScaleNoTexelSize(n) UnityBuildTexture2DStructNoTexelSizeInternal(TEXTURE2D_ARGS(n, sampler##n), float4(1, 1, 0, 0))
UnityTexture2D UnityBuildTexture2DStructNoTexelSizeInternal(TEXTURE2D_PARAM(tex, samplerstate), float4 scaleTranslate)
{
    UnityTexture2D result;
    result.tex = tex;
    result.samplerstate = samplerstate;
    result.texelSize = float4(1, 1, 1, 1);
    result.scaleTranslate = scaleTranslate;
    return result;
}


struct UnityTexture2DArray
{
    TEXTURE2D_ARRAY(tex);
    SAMPLER(samplerstate);

    // these functions allows users to convert code using Texture2DArray to UnityTexture2DArray by simply changing the type of the variable
    // the existing texture macros will call these functions, which will forward the call to the texture appropriately
    float4 Sample(UnitySamplerState s, float3 uv)                               { return SAMPLE_TEXTURE2D_ARRAY(tex, s.samplerstate, uv.xy, uv.z); }
    float4 SampleLevel(UnitySamplerState s, float3 uv, float lod)               { return SAMPLE_TEXTURE2D_ARRAY_LOD(tex, s.samplerstate, uv.xy, uv.z, lod); }
    float4 SampleBias(UnitySamplerState s, float3 uv, float bias)               { return SAMPLE_TEXTURE2D_ARRAY_BIAS(tex, s.samplerstate, uv.xy, uv.z, bias); }
    float4 SampleGrad(UnitySamplerState s, float3 uv, float2 dpdx, float2 dpdy) { return SAMPLE_TEXTURE2D_ARRAY_GRAD(tex, s.samplerstate, uv.xy, uv.z, dpdx, dpdy); }

    float4 Sample(SAMPLER(s), float3 uv)                                        { return SAMPLE_TEXTURE2D_ARRAY(tex, s, uv.xy, uv.z); }
    float4 SampleLevel(SAMPLER(s), float3 uv, float lod)                        { return SAMPLE_TEXTURE2D_ARRAY_LOD(tex, s, uv.xy, uv.z, lod); }
    float4 SampleBias(SAMPLER(s), float3 uv, float bias)                        { return SAMPLE_TEXTURE2D_ARRAY_BIAS(tex, s, uv.xy, uv.z, bias); }
    float4 SampleGrad(SAMPLER(s), float3 uv, float2 dpdx, float2 dpdy)          { return SAMPLE_TEXTURE2D_ARRAY_GRAD(tex, s, uv.xy, uv.z, dpdx, dpdy); }
    float4 SampleCmpLevelZero(SAMPLER_CMP(s), float3 uv, float cmp)             { return SAMPLE_TEXTURE2D_ARRAY_SHADOW(tex, s, float3(uv.xy, cmp), uv.z); }
    float4 Load(int4 pixel)                                                     { return LOAD_TEXTURE2D_ARRAY(tex, pixel.xy, pixel.z); }
};

#define UnityBuildTexture2DArrayStruct(n) UnityBuildTexture2DArrayStructInternal(TEXTURE2D_ARRAY_ARGS(n, sampler##n))
UnityTexture2DArray UnityBuildTexture2DArrayStructInternal(TEXTURE2D_ARRAY_PARAM(tex, samplerstate))
{
    UnityTexture2DArray result;
    result.tex = tex;
    result.samplerstate = samplerstate;
    return result;
}


struct UnityTextureCube
{
    TEXTURECUBE(tex);
    SAMPLER(samplerstate);

    // these functions allows users to convert code using TextureCube to UnityTextureCube by simply changing the type of the variable
    // the existing texture macros will call these functions, which will forward the call to the texture appropriately
    float4 Sample(UnitySamplerState s, float3 dir)                      { return SAMPLE_TEXTURECUBE(tex, s.samplerstate, dir); }
    float4 SampleLevel(UnitySamplerState s, float3 dir, float lod)      { return SAMPLE_TEXTURECUBE_LOD(tex, s.samplerstate, dir, lod); }
    float4 SampleBias(UnitySamplerState s, float3 dir, float bias)      { return SAMPLE_TEXTURECUBE_BIAS(tex, s.samplerstate, dir, bias); }

    float4 Sample(SAMPLER(s), float3 dir)                               { return SAMPLE_TEXTURECUBE(tex, s, dir); }
    float4 SampleLevel(SAMPLER(s), float3 dir, float lod)               { return SAMPLE_TEXTURECUBE_LOD(tex, s, dir, lod); }
    float4 SampleBias(SAMPLER(s), float3 dir, float bias)               { return SAMPLE_TEXTURECUBE_BIAS(tex, s, dir, bias); }

#ifdef PLATFORM_SUPPORT_GATHER
    float4 Gather(UnitySamplerState s, float3 dir)                      { return GATHER_TEXTURECUBE(tex, s.samplerstate, dir); }
    float4 Gather(SAMPLER(s), float3 dir)                               { return GATHER_TEXTURECUBE(tex, s, dir);  }
#endif
};

float4 texCUBE(UnityTextureCube tex, float3 dir)                        { return SAMPLE_TEXTURECUBE(tex.tex, tex.samplerstate, dir); }
float4 texCUBEbias(UnityTextureCube tex, float4 dirBias)                { return SAMPLE_TEXTURECUBE_BIAS(tex.tex, tex.samplerstate, dirBias.xyz, dirBias.w); }

#define UnityBuildTextureCubeStruct(n) UnityBuildTextureCubeStructInternal(TEXTURECUBE_ARGS(n, sampler##n))
UnityTextureCube UnityBuildTextureCubeStructInternal(TEXTURECUBE_PARAM(tex, samplerstate))
{
    UnityTextureCube result;
    result.tex = tex;
    result.samplerstate = samplerstate;
    return result;
}


struct UnityTexture3D
{
    TEXTURE3D(tex);
    SAMPLER(samplerstate);

    // these functions allows users to convert code using Texture3D to UnityTexture3D by simply changing the type of the variable
    // the existing texture macros will call these functions, which will forward the call to the texture appropriately
    float4 Sample(UnitySamplerState s, float3 uvw)                      { return SAMPLE_TEXTURE3D(tex, s.samplerstate, uvw); }
    float4 SampleLevel(UnitySamplerState s, float3 uvw, float lod)      { return SAMPLE_TEXTURE3D_LOD(tex, s.samplerstate, uvw, lod); }

    float4 Sample(SAMPLER(s), float3 uvw)                               { return SAMPLE_TEXTURE2D(tex, s, uvw); }
    float4 SampleLevel(SAMPLER(s), float3 uvw, float lod)               { return SAMPLE_TEXTURE2D_LOD(tex, s, uvw, lod); }
    float4 Load(int4 pixel)                                             { return LOAD_TEXTURE3D_LOD(tex, pixel.xyz, pixel.w); }
};

float4 tex3D(UnityTexture3D tex, float3 uvw)                            { return SAMPLE_TEXTURE3D(tex.tex, tex.samplerstate, uvw); }

#define UnityBuildTexture3DStruct(n) UnityBuildTexture3DStructInternal(TEXTURE3D_ARGS(n, sampler##n))
UnityTexture3D UnityBuildTexture3DStructInternal(TEXTURE3D_PARAM(tex, samplerstate))
{
    UnityTexture3D result;
    result.tex = tex;
    result.samplerstate = samplerstate;
    return result;
}

#endif // UNITY_TEXTURE_INCLUDED
```
