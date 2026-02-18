---
title: "(Generated Code) <URP>/ShaderLibrary/UniversalDOTSInstancing.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/UniversalDOTSInstancing.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 74
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_DOTS_INSTANCING_INCLUDED` | 2 | [go](#mc-universal-dots-instancing-included-l2) |
| Macro | `unity_LODFade` | 25 | [go](#mc-unity-lodfade-l25) |
| Macro | `unity_SpecCube0_HDR` | 26 | [go](#mc-unity-speccube0-hdr-l26) |
| Macro | `unity_LightmapST` | 27 | [go](#mc-unity-lightmapst-l27) |
| Macro | `unity_LightmapIndex` | 28 | [go](#mc-unity-lightmapindex-l28) |
| Macro | `unity_DynamicLightmapST` | 29 | [go](#mc-unity-dynamiclightmapst-l29) |
| Macro | `unity_RendererUserValue` | 30 | [go](#mc-unity-rendereruservalue-l30) |
| Macro | `unity_SHAr` | 31 | [go](#mc-unity-shar-l31) |
| Macro | `unity_SHAg` | 32 | [go](#mc-unity-shag-l32) |
| Macro | `unity_SHAb` | 33 | [go](#mc-unity-shab-l33) |
| Macro | `unity_SHBr` | 34 | [go](#mc-unity-shbr-l34) |
| Macro | `unity_SHBg` | 35 | [go](#mc-unity-shbg-l35) |
| Macro | `unity_SHBb` | 36 | [go](#mc-unity-shbb-l36) |
| Macro | `unity_SHC` | 37 | [go](#mc-unity-shc-l37) |
| Macro | `unity_ProbesOcclusion` | 38 | [go](#mc-unity-probesocclusion-l38) |
| Macro | `unity_LightData` | 39 | [go](#mc-unity-lightdata-l39) |
| Macro | `unity_WorldTransformParams` | 40 | [go](#mc-unity-worldtransformparams-l40) |
| Macro | `unity_RenderingLayer` | 41 | [go](#mc-unity-renderinglayer-l41) |
| Macro | `unity_MotionVectorsParams` | 42 | [go](#mc-unity-motionvectorsparams-l42) |
| Macro | `unity_RendererBounds_Min` | 43 | [go](#mc-unity-rendererbounds-min-l43) |
| Macro | `unity_RendererBounds_Max` | 44 | [go](#mc-unity-rendererbounds-max-l44) |
| Macro | `UNITY_SETUP_DOTS_SH_COEFFS` | 46 | [go](#mc-unity-setup-dots-sh-coeffs-l46) |
| Macro | `UNITY_SETUP_DOTS_RENDER_BOUNDS` | 47 | [go](#mc-unity-setup-dots-render-bounds-l47) |
| Macro | `unity_SelectionID` | 65 | [go](#mc-unity-selectionid-l65) |
| Macro | `unity_SelectionID` | 69 | [go](#mc-unity-selectionid-l69) |
| Macro | `UNITY_SETUP_DOTS_RENDER_BOUNDS` | 70 | [go](#mc-unity-setup-dots-render-bounds-l70) |

## Definitions

<a id="mc-universal-dots-instancing-included-l2"></a>
### Macro: `UNIVERSAL_DOTS_INSTANCING_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_DOTS_INSTANCING_INCLUDED`

<a id="mc-unity-lodfade-l25"></a>
### Macro: `unity_LODFade`

- line: 25
- snippet: `#define unity_LODFade               LoadDOTSInstancedData_LODFade()`

<a id="mc-unity-speccube0-hdr-l26"></a>
### Macro: `unity_SpecCube0_HDR`

- line: 26
- snippet: `#define unity_SpecCube0_HDR         UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_CUSTOM_DEFAULT(float4, unity_SpecCube0_HDR, unity_DOTS_SpecCube0_HDR)`

<a id="mc-unity-lightmapst-l27"></a>
### Macro: `unity_LightmapST`

- line: 27
- snippet: `#define unity_LightmapST            UNITY_ACCESS_DOTS_INSTANCED_PROP(float4,   unity_LightmapST)`

<a id="mc-unity-lightmapindex-l28"></a>
### Macro: `unity_LightmapIndex`

- line: 28
- snippet: `#define unity_LightmapIndex         UNITY_ACCESS_DOTS_INSTANCED_PROP(float4,   unity_LightmapIndex)`

<a id="mc-unity-dynamiclightmapst-l29"></a>
### Macro: `unity_DynamicLightmapST`

- line: 29
- snippet: `#define unity_DynamicLightmapST     UNITY_ACCESS_DOTS_INSTANCED_PROP(float4,   unity_DynamicLightmapST)`

<a id="mc-unity-rendereruservalue-l30"></a>
### Macro: `unity_RendererUserValue`

- line: 30
- snippet: `#define unity_RendererUserValue    (UNITY_ACCESS_DOTS_INSTANCED_PROP(uint,   unity_RendererUserValuesPropertyEntry))`

<a id="mc-unity-shar-l31"></a>
### Macro: `unity_SHAr`

- line: 31
- snippet: `#define unity_SHAr                  LoadDOTSInstancedData_SHAr()`

<a id="mc-unity-shag-l32"></a>
### Macro: `unity_SHAg`

- line: 32
- snippet: `#define unity_SHAg                  LoadDOTSInstancedData_SHAg()`

<a id="mc-unity-shab-l33"></a>
### Macro: `unity_SHAb`

- line: 33
- snippet: `#define unity_SHAb                  LoadDOTSInstancedData_SHAb()`

<a id="mc-unity-shbr-l34"></a>
### Macro: `unity_SHBr`

- line: 34
- snippet: `#define unity_SHBr                  LoadDOTSInstancedData_SHBr()`

<a id="mc-unity-shbg-l35"></a>
### Macro: `unity_SHBg`

- line: 35
- snippet: `#define unity_SHBg                  LoadDOTSInstancedData_SHBg()`

<a id="mc-unity-shbb-l36"></a>
### Macro: `unity_SHBb`

- line: 36
- snippet: `#define unity_SHBb                  LoadDOTSInstancedData_SHBb()`

<a id="mc-unity-shc-l37"></a>
### Macro: `unity_SHC`

- line: 37
- snippet: `#define unity_SHC                   LoadDOTSInstancedData_SHC()`

<a id="mc-unity-probesocclusion-l38"></a>
### Macro: `unity_ProbesOcclusion`

- line: 38
- snippet: `#define unity_ProbesOcclusion       LoadDOTSInstancedData_ProbesOcclusion()`

<a id="mc-unity-lightdata-l39"></a>
### Macro: `unity_LightData`

- line: 39
- snippet: `#define unity_LightData             LoadDOTSInstancedData_LightData()`

<a id="mc-unity-worldtransformparams-l40"></a>
### Macro: `unity_WorldTransformParams`

- line: 40
- snippet: `#define unity_WorldTransformParams  LoadDOTSInstancedData_WorldTransformParams()`

<a id="mc-unity-renderinglayer-l41"></a>
### Macro: `unity_RenderingLayer`

- line: 41
- snippet: `#define unity_RenderingLayer        LoadDOTSInstancedData_RenderingLayer()`

<a id="mc-unity-motionvectorsparams-l42"></a>
### Macro: `unity_MotionVectorsParams`

- line: 42
- snippet: `#define unity_MotionVectorsParams   LoadDOTSInstancedData_MotionVectorsParams()`

<a id="mc-unity-rendererbounds-min-l43"></a>
### Macro: `unity_RendererBounds_Min`

- line: 43
- snippet: `#define unity_RendererBounds_Min    LoadDOTSInstancedData_RendererBounds_Min()`

<a id="mc-unity-rendererbounds-max-l44"></a>
### Macro: `unity_RendererBounds_Max`

- line: 44
- snippet: `#define unity_RendererBounds_Max    LoadDOTSInstancedData_RendererBounds_Max()`

<a id="mc-unity-setup-dots-sh-coeffs-l46"></a>
### Macro: `UNITY_SETUP_DOTS_SH_COEFFS`

- line: 46
- snippet: `#define UNITY_SETUP_DOTS_SH_COEFFS  SetupDOTSSHCoeffs(UNITY_DOTS_INSTANCED_METADATA_NAME(SH, unity_SHCoefficients))`

<a id="mc-unity-setup-dots-render-bounds-l47"></a>
### Macro: `UNITY_SETUP_DOTS_RENDER_BOUNDS`

- line: 47
- snippet: `#define UNITY_SETUP_DOTS_RENDER_BOUNDS  SetupDOTSRendererBounds(UNITY_DOTS_MATRIX_M)`

<a id="mc-unity-selectionid-l65"></a>
### Macro: `unity_SelectionID`

- line: 65
- snippet: `#define unity_SelectionID UNITY_ACCESS_DOTS_INSTANCED_SELECTION_VALUE(unity_EntityId, unity_SubmeshIndex, _SelectionID)`

<a id="mc-unity-selectionid-l69"></a>
### Macro: `unity_SelectionID`

- line: 69
- snippet: `#define unity_SelectionID _SelectionID`

<a id="mc-unity-setup-dots-render-bounds-l70"></a>
### Macro: `UNITY_SETUP_DOTS_RENDER_BOUNDS`

- line: 70
- snippet: `#define UNITY_SETUP_DOTS_RENDER_BOUNDS`

## Code

```hlsl
#ifndef UNIVERSAL_DOTS_INSTANCING_INCLUDED
#define UNIVERSAL_DOTS_INSTANCING_INCLUDED

#ifdef UNITY_DOTS_INSTANCING_ENABLED

#undef unity_ObjectToWorld
#undef unity_WorldToObject
#undef unity_MatrixPreviousM
#undef unity_MatrixPreviousMI
// TODO: This might not work correctly in all cases, double check!
UNITY_DOTS_INSTANCING_START(BuiltinPropertyMetadata)
    UNITY_DOTS_INSTANCED_PROP_OVERRIDE_SUPPORTED(float3x4, unity_ObjectToWorld)
    UNITY_DOTS_INSTANCED_PROP_OVERRIDE_SUPPORTED(float3x4, unity_WorldToObject)
    UNITY_DOTS_INSTANCED_PROP_OVERRIDE_SUPPORTED(float4,   unity_SpecCube0_HDR)
    UNITY_DOTS_INSTANCED_PROP_OVERRIDE_SUPPORTED(float4,   unity_LightmapST)
    UNITY_DOTS_INSTANCED_PROP_OVERRIDE_SUPPORTED(float4,   unity_LightmapIndex)
    UNITY_DOTS_INSTANCED_PROP_OVERRIDE_SUPPORTED(float4,   unity_DynamicLightmapST)
    UNITY_DOTS_INSTANCED_PROP_OVERRIDE_SUPPORTED(float3x4, unity_MatrixPreviousM)
    UNITY_DOTS_INSTANCED_PROP_OVERRIDE_SUPPORTED(float3x4, unity_MatrixPreviousMI)
    UNITY_DOTS_INSTANCED_PROP_OVERRIDE_SUPPORTED(SH,       unity_SHCoefficients)
    UNITY_DOTS_INSTANCED_PROP_OVERRIDE_SUPPORTED(uint2,    unity_EntityId)
    UNITY_DOTS_INSTANCED_PROP_OVERRIDE_SUPPORTED(uint,     unity_RendererUserValuesPropertyEntry)
UNITY_DOTS_INSTANCING_END(BuiltinPropertyMetadata)

#define unity_LODFade               LoadDOTSInstancedData_LODFade()
#define unity_SpecCube0_HDR         UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_CUSTOM_DEFAULT(float4, unity_SpecCube0_HDR, unity_DOTS_SpecCube0_HDR)
#define unity_LightmapST            UNITY_ACCESS_DOTS_INSTANCED_PROP(float4,   unity_LightmapST)
#define unity_LightmapIndex         UNITY_ACCESS_DOTS_INSTANCED_PROP(float4,   unity_LightmapIndex)
#define unity_DynamicLightmapST     UNITY_ACCESS_DOTS_INSTANCED_PROP(float4,   unity_DynamicLightmapST)
#define unity_RendererUserValue    (UNITY_ACCESS_DOTS_INSTANCED_PROP(uint,   unity_RendererUserValuesPropertyEntry))
#define unity_SHAr                  LoadDOTSInstancedData_SHAr()
#define unity_SHAg                  LoadDOTSInstancedData_SHAg()
#define unity_SHAb                  LoadDOTSInstancedData_SHAb()
#define unity_SHBr                  LoadDOTSInstancedData_SHBr()
#define unity_SHBg                  LoadDOTSInstancedData_SHBg()
#define unity_SHBb                  LoadDOTSInstancedData_SHBb()
#define unity_SHC                   LoadDOTSInstancedData_SHC()
#define unity_ProbesOcclusion       LoadDOTSInstancedData_ProbesOcclusion()
#define unity_LightData             LoadDOTSInstancedData_LightData()
#define unity_WorldTransformParams  LoadDOTSInstancedData_WorldTransformParams()
#define unity_RenderingLayer        LoadDOTSInstancedData_RenderingLayer()
#define unity_MotionVectorsParams   LoadDOTSInstancedData_MotionVectorsParams()
#define unity_RendererBounds_Min    LoadDOTSInstancedData_RendererBounds_Min()
#define unity_RendererBounds_Max    LoadDOTSInstancedData_RendererBounds_Max()

#define UNITY_SETUP_DOTS_SH_COEFFS  SetupDOTSSHCoeffs(UNITY_DOTS_INSTANCED_METADATA_NAME(SH, unity_SHCoefficients))
#define UNITY_SETUP_DOTS_RENDER_BOUNDS  SetupDOTSRendererBounds(UNITY_DOTS_MATRIX_M)

// Not supported by BatchRendererGroup. Just define them as constants.
// ------------------------------------------------------------------------------
static const float2x4 unity_LightIndices = float2x4(0,0,0,0, 0,0,0,0);

static const float4 unity_SpecCube0_BoxMax = float4(1,1,1,1);
static const float4 unity_SpecCube0_BoxMin = float4(0,0,0,0);
static const float4 unity_SpecCube0_ProbePosition = float4(0,0,0,0);
static const float4 unity_SpecCube0_Rotation = float4(0,0,0,0);
static const float4 unity_SpecCube1_BoxMax = float4(1,1,1,1);
static const float4 unity_SpecCube1_BoxMin = float4(0,0,0,0);
static const float4 unity_SpecCube1_ProbePosition = float4(0,0,0,0);
static const float4 unity_SpecCube1_Rotation = float4(0,0,0,0);
static const float4 unity_SpecCube1_HDR = float4(0,0,0,0);

// Set up by BRG picking/selection code
int unity_SubmeshIndex;
#define unity_SelectionID UNITY_ACCESS_DOTS_INSTANCED_SELECTION_VALUE(unity_EntityId, unity_SubmeshIndex, _SelectionID)

#else

#define unity_SelectionID _SelectionID
#define UNITY_SETUP_DOTS_RENDER_BOUNDS

#endif

#endif
```
