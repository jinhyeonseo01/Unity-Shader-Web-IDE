---
title: "(Generated Code) <CORE>/ShaderLibrary/FoveatedRenderingKeywords.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/FoveatedRenderingKeywords.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 18
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_FOVEATED_RENDERING_KEYWORDS_INCLUDED` | 2 | [go](#mc-unity-foveated-rendering-keywords-included-l2) |
| Macro | `SUPPORTS_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | 6 | [go](#mc-supports-foveated-rendering-non-uniform-raster-l6) |

## Definitions

<a id="mc-unity-foveated-rendering-keywords-included-l2"></a>
### Macro: `UNITY_FOVEATED_RENDERING_KEYWORDS_INCLUDED`

- line: 2
- snippet: `#define UNITY_FOVEATED_RENDERING_KEYWORDS_INCLUDED`

<a id="mc-supports-foveated-rendering-non-uniform-raster-l6"></a>
### Macro: `SUPPORTS_FOVEATED_RENDERING_NON_UNIFORM_RASTER`

- line: 6
- snippet: `#define SUPPORTS_FOVEATED_RENDERING_NON_UNIFORM_RASTER 1`

## Code

```hlsl
#ifndef UNITY_FOVEATED_RENDERING_KEYWORDS_INCLUDED
#define UNITY_FOVEATED_RENDERING_KEYWORDS_INCLUDED

#if (!defined(UNITY_COMPILER_DXC) && (defined(UNITY_PLATFORM_OSX) || defined(UNITY_PLATFORM_IOS) || defined(UNITY_PLATFORM_VISIONOS)) && defined(SHADER_API_METAL)) || defined(SHADER_API_PS5)

    #define SUPPORTS_FOVEATED_RENDERING_NON_UNIFORM_RASTER 1

    // On Metal Foveated Rendering is currently not supported with DXC
    #pragma warning (disable : 3568) // unknown pragma ignored

    #pragma never_use_dxc metal
    #pragma dynamic_branch _ _FOVEATED_RENDERING_NON_UNIFORM_RASTER

    #pragma warning (default : 3568) // restore unknown pragma ignored

#endif

#endif // UNITY_FOVEATED_RENDERING_KEYWORDS_INCLUDED
```
