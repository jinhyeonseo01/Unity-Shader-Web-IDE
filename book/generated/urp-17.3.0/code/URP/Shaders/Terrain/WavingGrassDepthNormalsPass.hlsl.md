---
title: "(Generated Code) <URP>/Shaders/Terrain/WavingGrassDepthNormalsPass.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/Terrain/WavingGrassDepthNormalsPass.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 82
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_WAVING_GRASS_DEPTH_NORMAL_PASSE_INCLUDED` | 2 | [go](#mc-universal-waving-grass-depth-normal-passe-included-l2) |
| Struct | `GrassVertexDepthNormalInput` | 4 | [go](#st-grassvertexdepthnormalinput-l4) |
| Struct | `GrassVertexDepthNormalOutput` | 14 | [go](#st-grassvertexdepthnormaloutput-l14) |
| Function | `DepthNormalOnlyVertex` | 25 | [go](#fn-depthnormalonlyvertex-l25) |
| Function | `DepthNormalOnlyBillboardVertex` | 46 | [go](#fn-depthnormalonlybillboardvertex-l46) |
| Function | `DepthNormalOnlyFragment` | 68 | [go](#fn-depthnormalonlyfragment-l68) |

## Definitions

<a id="mc-universal-waving-grass-depth-normal-passe-included-l2"></a>
### Macro: `UNIVERSAL_WAVING_GRASS_DEPTH_NORMAL_PASSE_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_WAVING_GRASS_DEPTH_NORMAL_PASSE_INCLUDED`

<a id="st-grassvertexdepthnormalinput-l4"></a>
### Struct: `GrassVertexDepthNormalInput`

- line: 4
- snippet: `struct GrassVertexDepthNormalInput`

<a id="st-grassvertexdepthnormaloutput-l14"></a>
### Struct: `GrassVertexDepthNormalOutput`

- line: 14
- snippet: `struct GrassVertexDepthNormalOutput`

<a id="fn-depthnormalonlyvertex-l25"></a>
### Function: `DepthNormalOnlyVertex`

- line: 25
- snippet: `GrassVertexDepthNormalOutput DepthNormalOnlyVertex(GrassVertexDepthNormalInput v)`

<a id="fn-depthnormalonlybillboardvertex-l46"></a>
### Function: `DepthNormalOnlyBillboardVertex`

- line: 46
- snippet: `GrassVertexDepthNormalOutput DepthNormalOnlyBillboardVertex(GrassVertexDepthNormalInput v)`

<a id="fn-depthnormalonlyfragment-l68"></a>
### Function: `DepthNormalOnlyFragment`

- line: 68
- snippet: `half4 DepthNormalOnlyFragment(GrassVertexDepthNormalOutput input) : SV_TARGET`

## Code

```hlsl
#ifndef UNIVERSAL_WAVING_GRASS_DEPTH_NORMAL_PASSE_INCLUDED
#define UNIVERSAL_WAVING_GRASS_DEPTH_NORMAL_PASSE_INCLUDED

struct GrassVertexDepthNormalInput
{
    float4 vertex       : POSITION;
    float3 normal       : NORMAL;
    float4 tangent      : TANGENT;
    half4 color         : COLOR;
    float2 texcoord     : TEXCOORD0;
    UNITY_VERTEX_INPUT_INSTANCE_ID
};

struct GrassVertexDepthNormalOutput
{
    float2 uv           : TEXCOORD0;
    half3 normal        : TEXCOORD1;
    half4 color         : TEXCOORD2;
    float3 viewDirWS    : TEXCOORD3;
    float4 clipPos      : SV_POSITION;
    UNITY_VERTEX_INPUT_INSTANCE_ID
    UNITY_VERTEX_OUTPUT_STEREO
};

GrassVertexDepthNormalOutput DepthNormalOnlyVertex(GrassVertexDepthNormalInput v)
{
    GrassVertexDepthNormalOutput o = (GrassVertexDepthNormalOutput)0;
    UNITY_SETUP_INSTANCE_ID(v);
    UNITY_TRANSFER_INSTANCE_ID(v, o);
    UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(o);

    // MeshGrass v.color.a: 1 on top vertices, 0 on bottom vertices
    // _WaveAndDistance.z == 0 for MeshLit
    float waveAmount = v.color.a * _WaveAndDistance.z;
    o.color = TerrainWaveGrass(v.vertex, waveAmount, v.color);

    VertexPositionInputs vertexInput = GetVertexPositionInputs(v.vertex.xyz);

    o.uv = v.texcoord;
    o.normal = TransformObjectToWorldNormal(v.normal);
    o.clipPos = vertexInput.positionCS;
    o.viewDirWS = GetCameraPositionWS() - vertexInput.positionWS;
    return o;
}

GrassVertexDepthNormalOutput DepthNormalOnlyBillboardVertex(GrassVertexDepthNormalInput v)
{
    GrassVertexDepthNormalOutput o = (GrassVertexDepthNormalOutput)0;
    UNITY_SETUP_INSTANCE_ID(v);
    UNITY_TRANSFER_INSTANCE_ID(v, o);
    UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(o);

    TerrainBillboardGrass (v.vertex, v.tangent.xy);

    // wave amount defined by the grass height
    float waveAmount = v.tangent.y;
    o.color = TerrainWaveGrass(v.vertex, waveAmount, v.color);

    VertexPositionInputs vertexInput = GetVertexPositionInputs(v.vertex.xyz);

    o.uv = v.texcoord;
    o.normal = TransformObjectToWorldNormal(v.normal);
    o.clipPos = vertexInput.positionCS;
    o.viewDirWS = GetCameraPositionWS() - vertexInput.positionWS;
    return o;
}

half4 DepthNormalOnlyFragment(GrassVertexDepthNormalOutput input) : SV_TARGET
{
    Alpha(SampleAlbedoAlpha(input.uv, TEXTURE2D_ARGS(_MainTex, sampler_MainTex)).a, input.color, _Cutoff);
    #if defined(_GBUFFER_NORMALS_OCT)
        float3 normalWS = NormalizeNormalPerPixel(input.normal);
        float2 octNormalWS = PackNormalOctQuadEncode(normalWS);           // values between [-1, +1], must use fp32 on Nintendo Switch.
        float2 remappedOctNormalWS = saturate(octNormalWS * 0.5 + 0.5);   // values between [ 0,  1]
        half3 packedNormalWS = PackFloat2To888(remappedOctNormalWS);      // values between [ 0,  1]
        return half4(packedNormalWS, 0.0);
    #else
        return half4(NormalizeNormalPerPixel(input.normal), 0.0);
    #endif
}

#endif
```
