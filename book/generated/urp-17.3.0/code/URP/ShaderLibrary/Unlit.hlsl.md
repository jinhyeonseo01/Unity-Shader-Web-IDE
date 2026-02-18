---
title: "(Generated Code) <URP>/ShaderLibrary/Unlit.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/Unlit.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 46
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNLIT_INCLUDED` | 3 | [go](#mc-unlit-included-l3) |
| Function | `UniversalFragmentUnlit` | 9 | [go](#fn-universalfragmentunlit-l9) |
| Function | `UniversalFragmentUnlit` | 28 | [go](#fn-universalfragmentunlit-l28) |

## Definitions

<a id="mc-unlit-included-l3"></a>
### Macro: `UNLIT_INCLUDED`

- line: 3
- snippet: `#define UNLIT_INCLUDED`

<a id="fn-universalfragmentunlit-l9"></a>
### Function: `UniversalFragmentUnlit`

- line: 9
- snippet: `half4 UniversalFragmentUnlit(InputData inputData, SurfaceData surfaceData)`

<a id="fn-universalfragmentunlit-l28"></a>
### Function: `UniversalFragmentUnlit`

- line: 28
- snippet: `half4 UniversalFragmentUnlit(InputData inputData, half3 color, half alpha)`

## Code

```hlsl

#ifndef UNLIT_INCLUDED
#define UNLIT_INCLUDED

#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Debug/Debugging3D.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Input.hlsl"
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/SurfaceData.hlsl"

half4 UniversalFragmentUnlit(InputData inputData, SurfaceData surfaceData)
{
    half3 albedo = surfaceData.albedo;

    #if defined(DEBUG_DISPLAY)
    half4 debugColor;

    if (CanDebugOverrideOutputColor(inputData, surfaceData, debugColor))
    {
        return debugColor;
    }
    #endif

    half4 finalColor = half4(albedo + surfaceData.emission, surfaceData.alpha);

    return finalColor;
}

// Deprecated: Use the version which takes "SurfaceData" instead of passing all of these arguments.
half4 UniversalFragmentUnlit(InputData inputData, half3 color, half alpha)
{
    SurfaceData surfaceData;

    surfaceData.albedo = color;
    surfaceData.alpha = alpha;
    surfaceData.emission = 0;
    surfaceData.metallic = 0;
    surfaceData.occlusion = 1;
    surfaceData.smoothness = 1;
    surfaceData.specular = 0;
    surfaceData.clearCoatMask = 0;
    surfaceData.clearCoatSmoothness = 1;
    surfaceData.normalTS = half3(0, 0, 1);

    return UniversalFragmentUnlit(inputData, surfaceData);
}

#endif
```
