---
title: "(Generated Code) <URP>/Shaders/Utils/StencilDitherMaskSeed.shader"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/Utils/StencilDitherMaskSeed.shader`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 61
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Function | `Pixel` | 48 | [go](#fn-pixel-l48) |

## Definitions

<a id="fn-pixel-l48"></a>
### Function: `Pixel`

- line: 48
- snippet: `void Pixel(Varyings input)`

## Code

```shader
Shader "Hidden/Universal Render Pipeline/StencilDitherMaskSeed"
{
    Properties
    {
        _StencilRefDitherMask ("StencilRefDitherMask", Int) = 0
        _StencilWriteDitherMask ("StencilWriteDitherMask", Int) = 0
    }

    SubShader
    {
        Tags { "RenderType" = "Opaque" "RenderPipeline" = "UniversalPipeline"}

        Pass
        {
            Name "StencilDitherMaskSeed"

            // -------------------------------------
            // Render State Commands
            ZWrite Off
            ZTest Always
            Blend Off
            Cull Off

            // -------------------------------------
            // Stencil Settings
            Stencil
            {
                Ref [_StencilRefDitherMask]
                WriteMask [_StencilWriteDitherMask]
                CompFront Always
                PassFront Replace
                PassBack Replace
            }

            HLSLPROGRAM
            #pragma target 4.5

            // -------------------------------------
            // Shader Stages
            #pragma vertex Vert
            #pragma fragment Pixel

            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl"

            uint _StencilDitherPattern;

            void Pixel(Varyings input)
            {
                UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(input);

                uint a = (uint)input.positionCS.x & 0x1;
                uint b = (((uint)input.positionCS.y & 0x1) ^ a) << 1;
                if ((a + b) != _StencilDitherPattern)
                    discard;
            }

            ENDHLSL
        }
    }
}
```
