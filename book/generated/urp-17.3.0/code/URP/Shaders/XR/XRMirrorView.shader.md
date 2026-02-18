---
title: "(Generated Code) <URP>/Shaders/XR/XRMirrorView.shader"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/XR/XRMirrorView.shader`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 34
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `SRC_TEXTURE2D_X_ARRAY` | 23 | [go](#mc-src-texture2d-x-array-l23) |
| Macro | `SRC_TEXTURE2D_X_ARRAY` | 25 | [go](#mc-src-texture2d-x-array-l25) |

## Definitions

<a id="mc-src-texture2d-x-array-l23"></a>
### Macro: `SRC_TEXTURE2D_X_ARRAY`

- line: 23
- snippet: `#define SRC_TEXTURE2D_X_ARRAY 0`

<a id="mc-src-texture2d-x-array-l25"></a>
### Macro: `SRC_TEXTURE2D_X_ARRAY`

- line: 25
- snippet: `#define SRC_TEXTURE2D_X_ARRAY 1`

## Code

```shader
Shader "Hidden/Universal Render Pipeline/XR/XRMirrorView"
{
    SubShader
    {
        Tags{ "RenderPipeline" = "UniversalPipeline" }

        HLSLINCLUDE
            // Foveated rendering currently not supported in dxc on metal
            #pragma never_use_dxc metal
        ENDHLSL

        Pass
        {
            ZWrite Off ZTest Always Blend Off Cull Off

            HLSLPROGRAM
                #pragma vertex VertQuad
                #pragma fragment FragBilinear
                #pragma multi_compile_local_fragment _ HDR_COLORSPACE_CONVERSION_AND_ENCODING
                #pragma multi_compile_fragment _ DISABLE_TEXTURE2D_X_ARRAY

                #if defined(DISABLE_TEXTURE2D_X_ARRAY)
                #define SRC_TEXTURE2D_X_ARRAY 0
                #else
                #define SRC_TEXTURE2D_X_ARRAY 1
                #endif
                #include_with_pragmas "Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl"
                #include "Packages/com.unity.render-pipelines.universal/Shaders/XR/XRMirrorView.hlsl"
            ENDHLSL
        }
    }

    Fallback Off
}
```
