---
title: "(Generated Code) <URP>/Shaders/2D/Include/Core2D.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/2D/Include/Core2D.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 108
- 파일 인덱스: [code/index.md](../../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `INPUT_CORE_2D_INCLUDED` | 2 | [go](#mc-input-core-2d-included-l2) |
| Macro | `COMMON_2D_LIT_OUTPUTS` | 14 | [go](#mc-common-2d-lit-outputs-l14) |
| Macro | `COMMON_2D_INPUTS` | 19 | [go](#mc-common-2d-inputs-l19) |
| Macro | `COMMON_2D_OUTPUTS_SHARED` | 25 | [go](#mc-common-2d-outputs-shared-l25) |
| Macro | `COMMON_2D_OUTPUTS` | 31 | [go](#mc-common-2d-outputs-l31) |
| Macro | `COMMON_2D_OUTPUTS` | 36 | [go](#mc-common-2d-outputs-l36) |
| Macro | `COMMON_2D_NORMALS_INPUTS` | 41 | [go](#mc-common-2d-normals-inputs-l41) |
| Macro | `COMMON_2D_NORMALS_OUTPUTS` | 45 | [go](#mc-common-2d-normals-outputs-l45) |
| Macro | `UNITY_SKINNED_VERTEX_INPUTS` | 53 | [go](#mc-unity-skinned-vertex-inputs-l53) |
| Macro | `UNITY_SKINNED_VERTEX_COMPUTE` | 54 | [go](#mc-unity-skinned-vertex-compute-l54) |
| Macro | `UNITY_SKINNED_VERTEX_INPUTS` | 58 | [go](#mc-unity-skinned-vertex-inputs-l58) |
| Macro | `UNITY_SKINNED_VERTEX_COMPUTE` | 59 | [go](#mc-unity-skinned-vertex-compute-l59) |
| Function | `UnityFlipSprite` | 65 | [go](#fn-unityflipsprite-l65) |
| Function | `UnitySkinSprite` | 70 | [go](#fn-unityskinsprite-l70) |
| Macro | `unity_SpriteColor` | 97 | [go](#mc-unity-spritecolor-l97) |
| Macro | `unity_SpriteFlip` | 98 | [go](#mc-unity-spriteflip-l98) |
| Function | `SetUpSpriteInstanceProperties` | 101 | [go](#fn-setupspriteinstanceproperties-l101) |

## Definitions

<a id="mc-input-core-2d-included-l2"></a>
### Macro: `INPUT_CORE_2D_INCLUDED`

- line: 2
- snippet: `#define INPUT_CORE_2D_INCLUDED`

<a id="mc-common-2d-lit-outputs-l14"></a>
### Macro: `COMMON_2D_LIT_OUTPUTS`

- line: 14
- snippet: `#define COMMON_2D_LIT_OUTPUTS           \`

<a id="mc-common-2d-inputs-l19"></a>
### Macro: `COMMON_2D_INPUTS`

- line: 19
- snippet: `#define COMMON_2D_INPUTS                 \`

<a id="mc-common-2d-outputs-shared-l25"></a>
### Macro: `COMMON_2D_OUTPUTS_SHARED`

- line: 25
- snippet: `#define COMMON_2D_OUTPUTS_SHARED              \`

<a id="mc-common-2d-outputs-l31"></a>
### Macro: `COMMON_2D_OUTPUTS`

- line: 31
- snippet: `#define COMMON_2D_OUTPUTS                \`

<a id="mc-common-2d-outputs-l36"></a>
### Macro: `COMMON_2D_OUTPUTS`

- line: 36
- snippet: `#define COMMON_2D_OUTPUTS                \`

<a id="mc-common-2d-normals-inputs-l41"></a>
### Macro: `COMMON_2D_NORMALS_INPUTS`

- line: 41
- snippet: `#define COMMON_2D_NORMALS_INPUTS       \`

<a id="mc-common-2d-normals-outputs-l45"></a>
### Macro: `COMMON_2D_NORMALS_OUTPUTS`

- line: 45
- snippet: `#define COMMON_2D_NORMALS_OUTPUTS          \`

<a id="mc-unity-skinned-vertex-inputs-l53"></a>
### Macro: `UNITY_SKINNED_VERTEX_INPUTS`

- line: 53
- snippet: `#define UNITY_SKINNED_VERTEX_INPUTS         float4 weights : BLENDWEIGHTS; uint4 indices : BLENDINDICES;`

<a id="mc-unity-skinned-vertex-compute-l54"></a>
### Macro: `UNITY_SKINNED_VERTEX_COMPUTE`

- line: 54
- snippet: `#define UNITY_SKINNED_VERTEX_COMPUTE(x)     x.positionOS = UnitySkinSprite(x.positionOS, x.indices, x.weights, unity_SpriteProps.z, 1.0f);`

<a id="mc-unity-skinned-vertex-inputs-l58"></a>
### Macro: `UNITY_SKINNED_VERTEX_INPUTS`

- line: 58
- snippet: `#define UNITY_SKINNED_VERTEX_INPUTS`

<a id="mc-unity-skinned-vertex-compute-l59"></a>
### Macro: `UNITY_SKINNED_VERTEX_COMPUTE`

- line: 59
- snippet: `#define UNITY_SKINNED_VERTEX_COMPUTE(x)`

<a id="fn-unityflipsprite-l65"></a>
### Function: `UnityFlipSprite`

- line: 65
- snippet: `float3 UnityFlipSprite( in float3 pos, in float2 flip )`

<a id="fn-unityskinsprite-l70"></a>
### Function: `UnitySkinSprite`

- line: 70
- snippet: `float3 UnitySkinSprite( in float3 inputData, in uint4 blendIndices, in float4 blendWeights, in float offset, in float w )`

<a id="mc-unity-spritecolor-l97"></a>
### Macro: `unity_SpriteColor`

- line: 97
- snippet: `#define unity_SpriteColor  UNITY_ACCESS_INSTANCED_PROP(PerDrawSprite, unity_SpriteRendererColorArray)`

<a id="mc-unity-spriteflip-l98"></a>
### Macro: `unity_SpriteFlip`

- line: 98
- snippet: `#define unity_SpriteFlip   UNITY_ACCESS_INSTANCED_PROP(PerDrawSprite, unity_SpriteFlipArray)`

<a id="fn-setupspriteinstanceproperties-l101"></a>
### Function: `SetUpSpriteInstanceProperties`

- line: 101
- snippet: `void SetUpSpriteInstanceProperties()`

## Code

```hlsl
#ifndef INPUT_CORE_2D_INCLUDED
#define INPUT_CORE_2D_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/DebugMipmapStreamingMacros.hlsl"

#include "Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/InputData2D.hlsl"
#include "Packages/com.unity.render-pipelines.universal/Shaders/2D/Include/SurfaceData2D.hlsl"
#if defined(DEBUG_DISPLAY)
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Debug/Debugging2D.hlsl"
#endif

// Lit
#define COMMON_2D_LIT_OUTPUTS           \
        COMMON_2D_OUTPUTS               \
        half2 lightingUV  : TEXCOORD1;

// Unlit
#define COMMON_2D_INPUTS                 \
        float3 positionOS   : POSITION;  \
        float2 uv           : TEXCOORD0; \
        float3 normal       : NORMAL;    \
        UNITY_VERTEX_INPUT_INSTANCE_ID

#define COMMON_2D_OUTPUTS_SHARED              \
        float4 positionCS      : SV_POSITION; \
        float2 uv              : TEXCOORD0;   \
        UNITY_VERTEX_OUTPUT_STEREO

#if defined(DEBUG_DISPLAY)
    #define COMMON_2D_OUTPUTS                \
            COMMON_2D_OUTPUTS_SHARED         \
            float3 positionWS  : TEXCOORD2;  \
            half3  normalWS    : TEXCOORD3;
#else
    #define COMMON_2D_OUTPUTS                \
            COMMON_2D_OUTPUTS_SHARED             
#endif

// Normals
#define COMMON_2D_NORMALS_INPUTS       \
        COMMON_2D_INPUTS               \
        float4 tangent      : TANGENT; \

#define COMMON_2D_NORMALS_OUTPUTS          \
        COMMON_2D_OUTPUTS_SHARED           \
        half3 normalWS        : TEXCOORD1; \
        half3 tangentWS       : TEXCOORD2; \
        half3 bitangentWS     : TEXCOORD3;

#if defined(SKINNED_SPRITE)

    #define UNITY_SKINNED_VERTEX_INPUTS         float4 weights : BLENDWEIGHTS; uint4 indices : BLENDINDICES;
    #define UNITY_SKINNED_VERTEX_COMPUTE(x)     x.positionOS = UnitySkinSprite(x.positionOS, x.indices, x.weights, unity_SpriteProps.z, 1.0f);

#else

    #define UNITY_SKINNED_VERTEX_INPUTS
    #define UNITY_SKINNED_VERTEX_COMPUTE(x)

#endif

uniform StructuredBuffer<float4x4> _SpriteBoneTransforms;

float3 UnityFlipSprite( in float3 pos, in float2 flip )
{
    return float3(pos.xy * flip, pos.z);
}

float3 UnitySkinSprite( in float3 inputData, in uint4 blendIndices, in float4 blendWeights, in float offset, in float w )
{
    float4 outputData = float4(inputData, w);

#if defined(SKINNED_SPRITE) && !defined(SHADERGRAPH_PREVIEW)
    UNITY_BRANCH
    if (offset >= 0)
    {
        outputData =
            mul(_SpriteBoneTransforms[uint(offset) + blendIndices.x], outputData) * blendWeights.x +
            mul(_SpriteBoneTransforms[uint(offset) + blendIndices.y], outputData) * blendWeights.y +
            mul(_SpriteBoneTransforms[uint(offset) + blendIndices.z], outputData) * blendWeights.z +
            mul(_SpriteBoneTransforms[uint(offset) + blendIndices.w], outputData) * blendWeights.w;
    }
#endif // SKINNED_SPRITE

    return outputData.xyz;
}

#ifdef UNITY_INSTANCING_ENABLED
    UNITY_INSTANCING_BUFFER_START(PerDrawSprite)
        // SpriteRenderer.Color while Non-Batched/Instanced.
        UNITY_DEFINE_INSTANCED_PROP(float4, unity_SpriteRendererColorArray)
        // this could be smaller but that's how bit each entry is regardless of type
        UNITY_DEFINE_INSTANCED_PROP(float2, unity_SpriteFlipArray)            
    UNITY_INSTANCING_BUFFER_END(PerDrawSprite)

    #define unity_SpriteColor  UNITY_ACCESS_INSTANCED_PROP(PerDrawSprite, unity_SpriteRendererColorArray)
    #define unity_SpriteFlip   UNITY_ACCESS_INSTANCED_PROP(PerDrawSprite, unity_SpriteFlipArray)
#endif // instancing

void SetUpSpriteInstanceProperties()
{
#ifdef UNITY_INSTANCING_ENABLED
    unity_SpriteProps.xy = unity_SpriteFlip;
#endif
}

#endif
```
