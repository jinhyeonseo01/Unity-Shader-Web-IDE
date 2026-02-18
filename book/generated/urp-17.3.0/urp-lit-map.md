---
title: "(Generated) URP Lit Map"
description: "com.unity.render-pipelines.universal 기반으로 Lit.shader의 Pass/LightMode/#include 및 주요 함수 정의 위치를 자동 추출한 문서"
---

# (Generated) URP Lit Map

- 생성일: 2026-02-18
- URP 경로: `<URP>`
- Core 경로: `<CORE>`
- Lit.shader: `<URP>/Shaders/Lit.shader`
- Code Browser: [code/index.md](code/index.md)

## All includes (unique scan)

- [`Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl`](code/CORE/ShaderLibrary/FoveatedRenderingKeywords.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl`](code/URP/ShaderLibrary/DOTS.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl`](code/URP/ShaderLibrary/Fog.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/ShaderLibrary/ObjectMotionVectors.hlsl`](code/URP/ShaderLibrary/ObjectMotionVectors.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl`](code/URP/ShaderLibrary/ProbeVolumeVariants.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl`](code/URP/ShaderLibrary/RenderingLayers.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/DepthOnlyPass.hlsl`](code/URP/Shaders/DepthOnlyPass.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/LitDepthNormalsPass.hlsl`](code/URP/Shaders/LitDepthNormalsPass.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/LitForwardPass.hlsl`](code/URP/Shaders/LitForwardPass.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/LitGBufferPass.hlsl`](code/URP/Shaders/LitGBufferPass.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl`](code/URP/Shaders/LitInput.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/LitMetaPass.hlsl`](code/URP/Shaders/LitMetaPass.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/ShadowCasterPass.hlsl`](code/URP/Shaders/ShadowCasterPass.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/Utils/Universal2D.hlsl`](code/URP/Shaders/Utils/Universal2D.hlsl.md)

## Passes (LightMode)

| Name | LightMode | Includes count |
|---|---|---:|
| ForwardLit | UniversalForward | 7 |
| ShadowCaster | ShadowCaster | 3 |
| GBuffer | UniversalGBuffer | 6 |
| DepthOnly | DepthOnly | 3 |
| DepthNormals | DepthNormals | 4 |
| Meta | Meta | 2 |
| Universal2D | Universal2D | 3 |
| MotionVectors | MotionVectors | 2 |
| XRMotionVectors | XRMotionVectors | 2 |

### Pass: ForwardLit (UniversalForward)

- [`Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl`](code/CORE/ShaderLibrary/FoveatedRenderingKeywords.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl`](code/URP/ShaderLibrary/DOTS.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl`](code/URP/ShaderLibrary/Fog.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl`](code/URP/ShaderLibrary/ProbeVolumeVariants.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl`](code/URP/ShaderLibrary/RenderingLayers.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/LitForwardPass.hlsl`](code/URP/Shaders/LitForwardPass.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl`](code/URP/Shaders/LitInput.hlsl.md)

### Pass: ShadowCaster (ShadowCaster)

- [`Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl`](code/URP/ShaderLibrary/DOTS.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl`](code/URP/Shaders/LitInput.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/ShadowCasterPass.hlsl`](code/URP/Shaders/ShadowCasterPass.hlsl.md)

### Pass: GBuffer (UniversalGBuffer)

- [`Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl`](code/CORE/ShaderLibrary/FoveatedRenderingKeywords.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl`](code/URP/ShaderLibrary/DOTS.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl`](code/URP/ShaderLibrary/ProbeVolumeVariants.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl`](code/URP/ShaderLibrary/RenderingLayers.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/LitGBufferPass.hlsl`](code/URP/Shaders/LitGBufferPass.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl`](code/URP/Shaders/LitInput.hlsl.md)

### Pass: DepthOnly (DepthOnly)

- [`Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl`](code/URP/ShaderLibrary/DOTS.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/DepthOnlyPass.hlsl`](code/URP/Shaders/DepthOnlyPass.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl`](code/URP/Shaders/LitInput.hlsl.md)

### Pass: DepthNormals (DepthNormals)

- [`Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl`](code/URP/ShaderLibrary/DOTS.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl`](code/URP/ShaderLibrary/RenderingLayers.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/LitDepthNormalsPass.hlsl`](code/URP/Shaders/LitDepthNormalsPass.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl`](code/URP/Shaders/LitInput.hlsl.md)

### Pass: Meta (Meta)

- [`Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl`](code/URP/Shaders/LitInput.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/LitMetaPass.hlsl`](code/URP/Shaders/LitMetaPass.hlsl.md)

### Pass: Universal2D (Universal2D)

- [`Packages/com.unity.render-pipelines.universal/ShaderLibrary/DOTS.hlsl`](code/URP/ShaderLibrary/DOTS.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl`](code/URP/Shaders/LitInput.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/Utils/Universal2D.hlsl`](code/URP/Shaders/Utils/Universal2D.hlsl.md)

### Pass: MotionVectors (MotionVectors)

- [`Packages/com.unity.render-pipelines.universal/ShaderLibrary/ObjectMotionVectors.hlsl`](code/URP/ShaderLibrary/ObjectMotionVectors.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl`](code/URP/Shaders/LitInput.hlsl.md)

### Pass: XRMotionVectors (XRMotionVectors)

- [`Packages/com.unity.render-pipelines.universal/ShaderLibrary/ObjectMotionVectors.hlsl`](code/URP/ShaderLibrary/ObjectMotionVectors.hlsl.md)
- [`Packages/com.unity.render-pipelines.universal/Shaders/LitInput.hlsl`](code/URP/Shaders/LitInput.hlsl.md)

## Key symbol definition map

| Symbol | File | Line |
|---|---|---:|
| [`LitPassVertex`](code/URP/Shaders/LitForwardPass.hlsl.md#fn-litpassvertex-l158) | [`<URP>/Shaders/LitForwardPass.hlsl`](code/URP/Shaders/LitForwardPass.hlsl.md) | 158 |
| [`LitPassFragment`](code/URP/Shaders/LitForwardPass.hlsl.md#fn-litpassfragment-l223) | [`<URP>/Shaders/LitForwardPass.hlsl`](code/URP/Shaders/LitForwardPass.hlsl.md) | 223 |
| [`InitializeInputData`](code/URP/Shaders/2D/Include/InputData2D.hlsl.md#fn-initializeinputdata-l22) | [`<URP>/Shaders/2D/Include/InputData2D.hlsl`](code/URP/Shaders/2D/Include/InputData2D.hlsl.md) | 22 |
| [`InitializeStandardLitSurfaceData`](code/URP/Shaders/Terrain/TerrainLitInput.hlsl.md#fn-initializestandardlitsurfacedata-l125) | [`<URP>/Shaders/Terrain/TerrainLitInput.hlsl`](code/URP/Shaders/Terrain/TerrainLitInput.hlsl.md) | 125 |
| [`UniversalFragmentPBR`](code/URP/ShaderLibrary/Lighting.hlsl.md#fn-universalfragmentpbr-l282) | [`<URP>/ShaderLibrary/Lighting.hlsl`](code/URP/ShaderLibrary/Lighting.hlsl.md) | 282 |
| [`GetMainLight`](code/URP/ShaderLibrary/RealtimeLights.hlsl.md#fn-getmainlight-l81) | [`<URP>/ShaderLibrary/RealtimeLights.hlsl`](code/URP/ShaderLibrary/RealtimeLights.hlsl.md) | 81 |
| [`GetAdditionalLight`](code/URP/ShaderLibrary/RealtimeLights.hlsl.md#fn-getadditionallight-l224) | [`<URP>/ShaderLibrary/RealtimeLights.hlsl`](code/URP/ShaderLibrary/RealtimeLights.hlsl.md) | 224 |
| [`GetAdditionalLightsCount`](code/URP/ShaderLibrary/RealtimeLights.hlsl.md#fn-getadditionallightscount-l271) | [`<URP>/ShaderLibrary/RealtimeLights.hlsl`](code/URP/ShaderLibrary/RealtimeLights.hlsl.md) | 271 |
| [`TransformObjectToHClip`](code/CORE/ShaderLibrary/SpaceTransforms.hlsl.md#fn-transformobjecttohclip-l108) | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](code/CORE/ShaderLibrary/SpaceTransforms.hlsl.md) | 108 |

> NOTE: 이 파일은 자동 생성 결과입니다. 책의 설명(16장)과 함께 보되, 최종 판단은 URP 소스를 기준으로 하세요.
