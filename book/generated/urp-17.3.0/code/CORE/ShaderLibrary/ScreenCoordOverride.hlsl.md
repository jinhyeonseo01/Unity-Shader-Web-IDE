---
title: "(Generated Code) <CORE>/ShaderLibrary/ScreenCoordOverride.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/ScreenCoordOverride.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 25
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_SCREEN_COORD_OVERRIDE_INCLUDED` | 2 | [go](#mc-unity-screen-coord-override-included-l2) |
| Function | `ScreenCoordApplyScaleBias` | 4 | [go](#fn-screencoordapplyscalebias-l4) |
| Function | `ScreenCoordRemoveScaleBias` | 9 | [go](#fn-screencoordremovescalebias-l9) |
| Macro | `SCREEN_COORD_APPLY_SCALEBIAS` | 16 | [go](#mc-screen-coord-apply-scalebias-l16) |
| Macro | `SCREEN_COORD_REMOVE_SCALEBIAS` | 17 | [go](#mc-screen-coord-remove-scalebias-l17) |
| Macro | `SCREEN_SIZE_OVERRIDE` | 18 | [go](#mc-screen-size-override-l18) |
| Macro | `SCREEN_COORD_APPLY_SCALEBIAS` | 20 | [go](#mc-screen-coord-apply-scalebias-l20) |
| Macro | `SCREEN_COORD_REMOVE_SCALEBIAS` | 21 | [go](#mc-screen-coord-remove-scalebias-l21) |
| Macro | `SCREEN_SIZE_OVERRIDE` | 22 | [go](#mc-screen-size-override-l22) |

## Definitions

<a id="mc-unity-screen-coord-override-included-l2"></a>
### Macro: `UNITY_SCREEN_COORD_OVERRIDE_INCLUDED`

- line: 2
- snippet: `#define UNITY_SCREEN_COORD_OVERRIDE_INCLUDED`

<a id="fn-screencoordapplyscalebias-l4"></a>
### Function: `ScreenCoordApplyScaleBias`

- line: 4
- snippet: `float2 ScreenCoordApplyScaleBias(float2 xy, float4 screenCoordScaleBias)`

<a id="fn-screencoordremovescalebias-l9"></a>
### Function: `ScreenCoordRemoveScaleBias`

- line: 9
- snippet: `float2 ScreenCoordRemoveScaleBias(float2 xy, float4 screenCoordScaleBias)`

<a id="mc-screen-coord-apply-scalebias-l16"></a>
### Macro: `SCREEN_COORD_APPLY_SCALEBIAS`

- line: 16
- snippet: `#define SCREEN_COORD_APPLY_SCALEBIAS(xy)          ScreenCoordApplyScaleBias(xy, _ScreenCoordScaleBias)`

<a id="mc-screen-coord-remove-scalebias-l17"></a>
### Macro: `SCREEN_COORD_REMOVE_SCALEBIAS`

- line: 17
- snippet: `#define SCREEN_COORD_REMOVE_SCALEBIAS(xy)         ScreenCoordRemoveScaleBias(xy, _ScreenCoordScaleBias)`

<a id="mc-screen-size-override-l18"></a>
### Macro: `SCREEN_SIZE_OVERRIDE`

- line: 18
- snippet: `#define SCREEN_SIZE_OVERRIDE                     _ScreenSizeOverride`

<a id="mc-screen-coord-apply-scalebias-l20"></a>
### Macro: `SCREEN_COORD_APPLY_SCALEBIAS`

- line: 20
- snippet: `#define SCREEN_COORD_APPLY_SCALEBIAS(xy)          xy`

<a id="mc-screen-coord-remove-scalebias-l21"></a>
### Macro: `SCREEN_COORD_REMOVE_SCALEBIAS`

- line: 21
- snippet: `#define SCREEN_COORD_REMOVE_SCALEBIAS(xy)         xy`

<a id="mc-screen-size-override-l22"></a>
### Macro: `SCREEN_SIZE_OVERRIDE`

- line: 22
- snippet: `#define SCREEN_SIZE_OVERRIDE                     _ScreenSize`

## Code

```hlsl
#ifndef UNITY_SCREEN_COORD_OVERRIDE_INCLUDED
#define UNITY_SCREEN_COORD_OVERRIDE_INCLUDED

float2 ScreenCoordApplyScaleBias(float2 xy, float4 screenCoordScaleBias)
{
    return screenCoordScaleBias.zw + xy * screenCoordScaleBias.xy;
}

float2 ScreenCoordRemoveScaleBias(float2 xy, float4 screenCoordScaleBias)
{
    return (xy - screenCoordScaleBias.zw) / screenCoordScaleBias.xy;
}

// Note that SCREEN_SIZE_OVERRIDE will be redefined in HDRP to use _PostProcessScreenSize.
#if defined(SCREEN_COORD_OVERRIDE)
    #define SCREEN_COORD_APPLY_SCALEBIAS(xy)          ScreenCoordApplyScaleBias(xy, _ScreenCoordScaleBias)
    #define SCREEN_COORD_REMOVE_SCALEBIAS(xy)         ScreenCoordRemoveScaleBias(xy, _ScreenCoordScaleBias)
    #define SCREEN_SIZE_OVERRIDE                     _ScreenSizeOverride
#else
    #define SCREEN_COORD_APPLY_SCALEBIAS(xy)          xy
    #define SCREEN_COORD_REMOVE_SCALEBIAS(xy)         xy
    #define SCREEN_SIZE_OVERRIDE                     _ScreenSize
#endif

#endif // UNITY_SCREEN_COORD_OVERRIDE_INCLUDED
```
