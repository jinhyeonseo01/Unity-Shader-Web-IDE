---
title: "(Generated Code) <URP>/ShaderLibrary/VisualEffectVertex.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/VisualEffectVertex.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 29
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Function | `VertVFX` | 2 | [go](#fn-vertvfx-l2) |

## Definitions

<a id="fn-vertvfx-l2"></a>
### Function: `VertVFX`

- line: 2
- snippet: `void VertVFX( #if NULL_GEOMETRY_INPUT uint vertexID : VERTEXID_SEMANTIC , uint instanceID : INSTANCEID_SEMANTIC #else Attributes input #endif #if (SHADERPASS == SHADERPASS_MOTION_VECTORS || SHADERPASS == SHADERPASS_XR_MOTION_VECTORS) , out PackedMotionVectorPassVaryings packedMvOutput #endif , out PackedVaryings packedOutput )`

## Code

```hlsl
// Wrapper vertex invocations for VFX. Necessary to work around various null input geometry issues for vertex input layout on DX12 and Vulkan.
void VertVFX(
#if NULL_GEOMETRY_INPUT
    uint vertexID : VERTEXID_SEMANTIC
    , uint instanceID : INSTANCEID_SEMANTIC
#else
    Attributes input
#endif

#if (SHADERPASS == SHADERPASS_MOTION_VECTORS || SHADERPASS == SHADERPASS_XR_MOTION_VECTORS)
    , out PackedMotionVectorPassVaryings packedMvOutput
#endif
    , out PackedVaryings packedOutput
)
{
#if NULL_GEOMETRY_INPUT
    Attributes input;
    ZERO_INITIALIZE(Attributes, input);
    input.vertexID = vertexID;
    input.instanceID = instanceID;
#endif

#if (SHADERPASS != SHADERPASS_MOTION_VECTORS || SHADERPASS == SHADERPASS_XR_MOTION_VECTORS)
    packedOutput = vert(input);
#else
    MotionVectorPassAttributes dummy = (MotionVectorPassAttributes)0;
    vert(input, dummy, packedMvOutput, packedOutput);
#endif
}
```
