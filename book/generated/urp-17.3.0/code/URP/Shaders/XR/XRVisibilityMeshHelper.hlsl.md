---
title: "(Generated Code) <URP>/Shaders/XR/XRVisibilityMeshHelper.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/XR/XRVisibilityMeshHelper.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 35
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Struct | `AttributesXR` | 5 | [go](#st-attributesxr-l5) |
| Function | `VertVisibilityMeshXR` | 11 | [go](#fn-vertvisibilitymeshxr-l11) |

## Definitions

<a id="st-attributesxr-l5"></a>
### Struct: `AttributesXR`

- line: 5
- snippet: `struct AttributesXR`

<a id="fn-vertvisibilitymeshxr-l11"></a>
### Function: `VertVisibilityMeshXR`

- line: 11
- snippet: `Varyings VertVisibilityMeshXR(AttributesXR IN)`

## Code

```hlsl
// Helper include for using XRVisibilityMesh vertex shader 
#include "Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

struct AttributesXR
{
    float4 vertex : POSITION;
    UNITY_VERTEX_INPUT_INSTANCE_ID
};

Varyings VertVisibilityMeshXR(AttributesXR IN)
{
    Varyings OUT;
    UNITY_SETUP_INSTANCE_ID(IN);
    UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(OUT);

    OUT.positionCS = mul(UNITY_MATRIX_M, float4(IN.vertex.xy * float2(2.0f, -2.0f) + float2(-1.0f, 1.0), UNITY_NEAR_CLIP_VALUE, 1.0f));
    
#if defined(UNITY_STEREO_INSTANCING_ENABLED)
    OUT.stereoTargetEyeIndexAsRTArrayIdx = IN.vertex.z;    
#elif defined(UNITY_STEREO_MULTIVIEW_ENABLED)
    if (unity_StereoEyeIndex != uint(IN.vertex.z))
        OUT.positionCS = float4(0.0f, 0.0f, 0.0f, 0.0f);
#endif

    // Mimic same logic of GetFullScreenTriangleVertexPosition, where the v is flipped
    // This matches the orientation of the screen to avoid additional y-flips
#if UNITY_UV_STARTS_AT_TOP
    OUT.texcoord.xy = DYNAMIC_SCALING_APPLY_SCALEBIAS((OUT.positionCS.xy) * float2(0.5f, -0.5f) + float2(0.5f, 0.5f));
#else
    OUT.texcoord.xy = DYNAMIC_SCALING_APPLY_SCALEBIAS((OUT.positionCS.xy) * float2(0.5f, 0.5f) + float2(0.5f, 0.5f));
#endif
    
    return OUT;
}
```
