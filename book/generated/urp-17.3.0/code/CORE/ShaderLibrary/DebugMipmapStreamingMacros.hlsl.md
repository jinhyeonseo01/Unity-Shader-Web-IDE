---
title: "(Generated Code) <CORE>/ShaderLibrary/DebugMipmapStreamingMacros.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/DebugMipmapStreamingMacros.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 16
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_DEBUG_MIPMAP_STREAMING_MACROS_INCLUDED` | 2 | [go](#mc-unity-debug-mipmap-streaming-macros-included-l2) |
| Macro | `UNITY_TEXTURE_STREAMING_DEBUG_VARS` | 5 | [go](#mc-unity-texture-streaming-debug-vars-l5) |
| Macro | `UNITY_TEXTURE_STREAMING_DEBUG_VARS_FOR_TEX` | 12 | [go](#mc-unity-texture-streaming-debug-vars-for-tex-l12) |

## Definitions

<a id="mc-unity-debug-mipmap-streaming-macros-included-l2"></a>
### Macro: `UNITY_DEBUG_MIPMAP_STREAMING_MACROS_INCLUDED`

- line: 2
- snippet: `#define UNITY_DEBUG_MIPMAP_STREAMING_MACROS_INCLUDED`

<a id="mc-unity-texture-streaming-debug-vars-l5"></a>
### Macro: `UNITY_TEXTURE_STREAMING_DEBUG_VARS`

- line: 5
- snippet: `#define UNITY_TEXTURE_STREAMING_DEBUG_VARS        \`

<a id="mc-unity-texture-streaming-debug-vars-for-tex-l12"></a>
### Macro: `UNITY_TEXTURE_STREAMING_DEBUG_VARS_FOR_TEX`

- line: 12
- snippet: `#define UNITY_TEXTURE_STREAMING_DEBUG_VARS_FOR_TEX(tex) \`

## Code

```hlsl
#ifndef UNITY_DEBUG_MIPMAP_STREAMING_MACROS_INCLUDED
#define UNITY_DEBUG_MIPMAP_STREAMING_MACROS_INCLUDED

// Beware that this macro is used in constant buffers, so this should not change in size based on conditionals
#define UNITY_TEXTURE_STREAMING_DEBUG_VARS        \
    float4 unity_MipmapStreaming_DebugTex_ST;        \
    float4 unity_MipmapStreaming_DebugTex_TexelSize; \
    float4 unity_MipmapStreaming_DebugTex_MipInfo;   \
    float4 unity_MipmapStreaming_DebugTex_StreamInfo;

// Beware that this macro is used in constant buffers, so this should not change in size based on conditionals
#define UNITY_TEXTURE_STREAMING_DEBUG_VARS_FOR_TEX(tex) \
    float4 tex##_MipInfo;                                  \
    float4 tex##_StreamInfo;

#endif // UNITY_DEBUG_MIPMAP_STREAMING_MACROS_INCLUDED
```
