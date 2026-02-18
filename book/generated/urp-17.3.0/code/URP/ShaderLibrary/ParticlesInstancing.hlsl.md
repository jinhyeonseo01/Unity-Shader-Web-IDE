---
title: "(Generated Code) <URP>/ShaderLibrary/ParticlesInstancing.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/ParticlesInstancing.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 66
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_PARTICLESINSTANCING_INCLUDED` | 2 | [go](#mc-universal-particlesinstancing-included-l2) |
| Macro | `UNITY_PARTICLE_INSTANCING_ENABLED` | 5 | [go](#mc-unity-particle-instancing-enabled-l5) |
| Macro | `UNITY_PARTICLE_INSTANCE_DATA` | 11 | [go](#mc-unity-particle-instance-data-l11) |
| Struct | `DefaultParticleInstanceData` | 14 | [go](#st-defaultparticleinstancedata-l14) |
| Function | `ParticleInstancingMatrices` | 25 | [go](#fn-particleinstancingmatrices-l25) |
| Function | `ParticleInstancingSetup` | 55 | [go](#fn-particleinstancingsetup-l55) |
| Function | `ParticleInstancingSetup` | 62 | [go](#fn-particleinstancingsetup-l62) |

## Definitions

<a id="mc-universal-particlesinstancing-included-l2"></a>
### Macro: `UNIVERSAL_PARTICLESINSTANCING_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_PARTICLESINSTANCING_INCLUDED`

<a id="mc-unity-particle-instancing-enabled-l5"></a>
### Macro: `UNITY_PARTICLE_INSTANCING_ENABLED`

- line: 5
- snippet: `#define UNITY_PARTICLE_INSTANCING_ENABLED`

<a id="mc-unity-particle-instance-data-l11"></a>
### Macro: `UNITY_PARTICLE_INSTANCE_DATA`

- line: 11
- snippet: `#define UNITY_PARTICLE_INSTANCE_DATA DefaultParticleInstanceData`

<a id="st-defaultparticleinstancedata-l14"></a>
### Struct: `DefaultParticleInstanceData`

- line: 14
- snippet: `struct DefaultParticleInstanceData`

<a id="fn-particleinstancingmatrices-l25"></a>
### Function: `ParticleInstancingMatrices`

- line: 25
- snippet: `void ParticleInstancingMatrices(out float4x4 objectToWorld, out float4x4 worldToObject)`

<a id="fn-particleinstancingsetup-l55"></a>
### Function: `ParticleInstancingSetup`

- line: 55
- snippet: `void ParticleInstancingSetup()`

<a id="fn-particleinstancingsetup-l62"></a>
### Function: `ParticleInstancingSetup`

- line: 62
- snippet: `void ParticleInstancingSetup() {}`

## Code

```hlsl
#ifndef UNIVERSAL_PARTICLESINSTANCING_INCLUDED
#define UNIVERSAL_PARTICLESINSTANCING_INCLUDED

#if defined(UNITY_PROCEDURAL_INSTANCING_ENABLED) && !defined(SHADER_TARGET_SURFACE_ANALYSIS)
#define UNITY_PARTICLE_INSTANCING_ENABLED
#endif

#if defined(UNITY_PARTICLE_INSTANCING_ENABLED)

#ifndef UNITY_PARTICLE_INSTANCE_DATA
#define UNITY_PARTICLE_INSTANCE_DATA DefaultParticleInstanceData
#endif

struct DefaultParticleInstanceData
{
    float3x4 transform;
    uint color;
    float animFrame;
};

StructuredBuffer<UNITY_PARTICLE_INSTANCE_DATA> unity_ParticleInstanceData;
float4 unity_ParticleUVShiftData;
half unity_ParticleUseMeshColors;

void ParticleInstancingMatrices(out float4x4 objectToWorld, out float4x4 worldToObject)
{
    UNITY_PARTICLE_INSTANCE_DATA data = unity_ParticleInstanceData[unity_InstanceID];

    // transform matrix
    objectToWorld._11_21_31_41 = float4(data.transform._11_21_31, 0.0f);
    objectToWorld._12_22_32_42 = float4(data.transform._12_22_32, 0.0f);
    objectToWorld._13_23_33_43 = float4(data.transform._13_23_33, 0.0f);
    objectToWorld._14_24_34_44 = float4(data.transform._14_24_34, 1.0f);

    // inverse transform matrix (TODO: replace with a library implementation if/when available)
    float3x3 worldToObject3x3;
    worldToObject3x3[0] = objectToWorld[1].yzx * objectToWorld[2].zxy - objectToWorld[1].zxy * objectToWorld[2].yzx;
    worldToObject3x3[1] = objectToWorld[0].zxy * objectToWorld[2].yzx - objectToWorld[0].yzx * objectToWorld[2].zxy;
    worldToObject3x3[2] = objectToWorld[0].yzx * objectToWorld[1].zxy - objectToWorld[0].zxy * objectToWorld[1].yzx;

    float det = dot(objectToWorld[0].xyz, worldToObject3x3[0]);

    worldToObject3x3 = transpose(worldToObject3x3);

    worldToObject3x3 *= rcp(det);

    float3 worldToObjectPosition = mul(worldToObject3x3, -objectToWorld._14_24_34);

    worldToObject._11_21_31_41 = float4(worldToObject3x3._11_21_31, 0.0f);
    worldToObject._12_22_32_42 = float4(worldToObject3x3._12_22_32, 0.0f);
    worldToObject._13_23_33_43 = float4(worldToObject3x3._13_23_33, 0.0f);
    worldToObject._14_24_34_44 = float4(worldToObjectPosition, 1.0f);
}

void ParticleInstancingSetup()
{
    ParticleInstancingMatrices(UNITY_MATRIX_M, unity_WorldToObject);
}

#else

void ParticleInstancingSetup() {}

#endif

#endif // UNIVERSAL_PARTICLESINSTANCING_INCLUDED
```
