---
title: "(Generated Code) <URP>/Shaders/Nature/SpeedTree7BillboardInput.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/Nature/SpeedTree7BillboardInput.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 27
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_SPEEDTREE7BILLBOARD_INPUT_INCLUDED` | 2 | [go](#mc-universal-speedtree7billboard-input-included-l2) |
| Macro | `SPEEDTREE_PI` | 4 | [go](#mc-speedtree-pi-l4) |
| Macro | `SPEEDTREE_ALPHATEST` | 6 | [go](#mc-speedtree-alphatest-l6) |
| Macro | `unity_BillboardCameraPosition` | 15 | [go](#mc-unity-billboardcameraposition-l15) |
| Macro | `unity_BillboardCameraXZAngle` | 16 | [go](#mc-unity-billboardcameraxzangle-l16) |
| Macro | `_Surface` | 25 | [go](#mc-surface-l25) |

## Definitions

<a id="mc-universal-speedtree7billboard-input-included-l2"></a>
### Macro: `UNIVERSAL_SPEEDTREE7BILLBOARD_INPUT_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_SPEEDTREE7BILLBOARD_INPUT_INCLUDED`

<a id="mc-speedtree-pi-l4"></a>
### Macro: `SPEEDTREE_PI`

- line: 4
- snippet: `#define SPEEDTREE_PI 3.14159265359`

<a id="mc-speedtree-alphatest-l6"></a>
### Macro: `SPEEDTREE_ALPHATEST`

- line: 6
- snippet: `#define SPEEDTREE_ALPHATEST`

<a id="mc-unity-billboardcameraposition-l15"></a>
### Macro: `unity_BillboardCameraPosition`

- line: 15
- snippet: `#define unity_BillboardCameraPosition (unity_BillboardCameraParams.xyz)`

<a id="mc-unity-billboardcameraxzangle-l16"></a>
### Macro: `unity_BillboardCameraXZAngle`

- line: 16
- snippet: `#define unity_BillboardCameraXZAngle (unity_BillboardCameraParams.w)`

<a id="mc-surface-l25"></a>
### Macro: `_Surface`

- line: 25
- snippet: `#define _Surface 0.0 // Speed Trees are always opaque`

## Code

```hlsl
#ifndef UNIVERSAL_SPEEDTREE7BILLBOARD_INPUT_INCLUDED
#define UNIVERSAL_SPEEDTREE7BILLBOARD_INPUT_INCLUDED

#define SPEEDTREE_PI 3.14159265359

#define SPEEDTREE_ALPHATEST
half _Cutoff;

#include "SpeedTree7CommonInput.hlsl"

CBUFFER_START(UnityBillboardPerCamera)
float3 unity_BillboardNormal;
float3 unity_BillboardTangent;
float4 unity_BillboardCameraParams;
#define unity_BillboardCameraPosition (unity_BillboardCameraParams.xyz)
#define unity_BillboardCameraXZAngle (unity_BillboardCameraParams.w)
CBUFFER_END

CBUFFER_START(UnityBillboardPerBatch)
float4 unity_BillboardInfo; // x: num of billboard slices; y: 1.0f / (delta angle between slices)
float4 unity_BillboardSize; // x: width; y: height; z: bottom
float4 unity_BillboardImageTexCoords[16];
CBUFFER_END

#define _Surface 0.0 // Speed Trees are always opaque

#endif
```
