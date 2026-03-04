---
title: "URP HLSL Functions Index"
description: "Unity urp-17.3.0 URP/Core HLSL 함수 시그니처/정의 위치 모음."
---

# URP HLSL Functions Index

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- URP 소스: `D:/Files/_Projects/_Github IOs/Learning-Modern-Unity-Shaders/Packages/com.unity.render-pipelines.universal`
- Core 소스: `D:/Files/_Projects/_Github IOs/Learning-Modern-Unity-Shaders/Packages/com.unity.render-pipelines.core`
- Web IDE: [/ide/](/ide/)

## Index

| Name | Return | Params | File | Line |
|---|---|---|---|---:|
| [`Accumulate`](/ide/) | `void` | `half4 samp0, float2 uv, half4 disp, inout half4 farAcc, inout half4 nearAcc` | [`<URP>/Shaders/PostProcessing/BokehDepthOfField.shader`](/ide/) | [126](/ide/#code) |
| [`ACES_to_ACEScc`](/ide/) | `half` | `half x` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [224](/ide/#code) |
| [`ACES_to_ACEScc`](/ide/) | `half3` | `half3 x` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [240](/ide/#code) |
| [`ACES_to_ACEScc_fast`](/ide/) | `half` | `half x` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [234](/ide/#code) |
| [`ACES_to_ACEScg`](/ide/) | `float3` | `float3 x` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [296](/ide/#code) |
| [`ACES_to_unity`](/ide/) | `half3` | `half3 x` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [180](/ide/#code) |
| [`ACEScc_to_ACES`](/ide/) | `half` | `half x` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [268](/ide/#code) |
| [`ACEScc_to_ACES`](/ide/) | `half3` | `half3 x` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [279](/ide/#code) |
| [`ACEScg_to_ACES`](/ide/) | `float3` | `float3 x` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [309](/ide/#code) |
| [`ACEScg_to_Rec2020`](/ide/) | `half3` | `half3 x` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [210](/ide/#code) |
| [`ACEScg_to_unity`](/ide/) | `half3` | `half3 x` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [204](/ide/#code) |
| [`AcesLuminance`](/ide/) | `real` | `real3 linearRgb` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [183](/ide/#code) |
| [`AcesLuminance`](/ide/) | `real` | `real4 linearRgba` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [188](/ide/#code) |
| [`AcesTonemap`](/ide/) | `float3` | `float3 aces` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [635](/ide/#code) |
| [`ADD_FUNC_SUFFIX`](/ide/) | `real4` | `SampleUVMapping)(TEXTURE2D_PARAM(textureName, samplerName), UVMapping uvMapping, real param` | [`<CORE>/ShaderLibrary/Sampling/SampleUVMappingInternal.hlsl`](/ide/) | [7](/ide/#code) |
| [`ADD_FUNC_SUFFIX`](/ide/) | `real3` | `ADD_NORMAL_FUNC_SUFFIX(SampleUVMappingNormal))(TEXTURE2D_PARAM(textureName, samplerName), UVMapping uvMapping, real scale, real param` | [`<CORE>/ShaderLibrary/Sampling/SampleUVMappingNormalInternal.hlsl`](/ide/) | [1](/ide/#code) |
| [`AdditionalLightRealtimeShadow`](/ide/) | `half` | `int lightIndex, float3 positionWS, half3 lightDirection, half4 shadowParams, ShadowSamplingData shadowSamplingData` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [396](/ide/#code) |
| [`AdditionalLightRealtimeShadow`](/ide/) | `half` | `int lightIndex, float3 positionWS, half3 lightDirection` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [425](/ide/#code) |
| [`AdditionalLightRealtimeShadow`](/ide/) | `half` | `int lightIndex, float3 positionWS` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [614](/ide/#code) |
| [`AdditionalLightShadow`](/ide/) | `half` | `int lightIndex, float3 positionWS, half3 lightDirection, half4 shadowMask, half4 occlusionProbeChannels` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [497](/ide/#code) |
| [`AddTextureType`](/ide/) | `VTPropertyWithTextureType` | `VTProperty vtProperty, int layer0TextureType, int layer1TextureType = TEXTURETYPE_DEFAULT, int layer2TextureType = TEXTURETYPE_DEFAULT, int layer3TextureType = TEXTURETYPE_DEFAULT` | [`<CORE>/ShaderLibrary/TextureStack.hlsl`](/ide/) | [438](/ide/#code) |
| [`AdjustBestDepthOffset`](/ide/) | `void` | `inout half bestDepth, inout half bestX, inout half bestY, float2 uv, half currX, half currY` | [`<URP>/Shaders/PostProcessing/TemporalAA.hlsl`](/ide/) | [46](/ide/#code) |
| [`AdjustColorBox`](/ide/) | `void` | `inout half4 boxMin, inout half4 boxMax, inout half4 moment1, inout half4 moment2, float2 uv, half currX, half currY` | [`<URP>/Shaders/PostProcessing/TemporalAA.hlsl`](/ide/) | [156](/ide/#code) |
| [`Alpha`](/ide/) | `half` | `half albedoAlpha, half4 color, half cutoff` | [`<URP>/ShaderLibrary/SurfaceInput.hlsl`](/ide/) | [21](/ide/#code) |
| [`AlphaClip`](/ide/) | `half` | `half alpha, half cutoff` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [194](/ide/#code) |
| [`AlphaDiscard`](/ide/) | `real` | `real alpha, real cutoff, real offset = real(0.0)` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [229](/ide/#code) |
| [`AlphaModulate`](/ide/) | `half3` | `half3 albedo, half alpha` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [256](/ide/#code) |
| [`AlphaModulateAndPremultiply`](/ide/) | `half3` | `half3 albedo, half alpha` | [`<URP>/ShaderLibrary/Particles.hlsl`](/ide/) | [127](/ide/#code) |
| [`AlphaPremultiply`](/ide/) | `half3` | `half3 albedo, half alpha` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [269](/ide/#code) |
| [`AngleAttenuation`](/ide/) | `real` | `real cosFwd, real lightAngleScale, real lightAngleOffset` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [112](/ide/#code) |
| [`AngleAttenuation`](/ide/) | `half` | `half3 spotDirection, half3 lightDirection, half2 spotAttenuation` | [`<URP>/ShaderLibrary/RealtimeLights.hlsl`](/ide/) | [62](/ide/#code) |
| [`AngleFromDir`](/ide/) | `float` | `float3 dir` | [`<URP>/Shaders/2D/Include/ShadowProjectVertex.hlsl`](/ide/) | [30](/ide/#code) |
| [`AnyIsInf`](/ide/) | `bool` | `float2 v` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [634](/ide/#code) |
| [`AnyIsInf`](/ide/) | `bool` | `float3 v` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [639](/ide/#code) |
| [`AnyIsInf`](/ide/) | `bool` | `float4 v` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [644](/ide/#code) |
| [`AnyIsNaN`](/ide/) | `bool` | `float2 v` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [614](/ide/#code) |
| [`AnyIsNaN`](/ide/) | `bool` | `float3 v` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [619](/ide/#code) |
| [`AnyIsNaN`](/ide/) | `bool` | `float4 v` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [624](/ide/#code) |
| [`ApplyColorGrading`](/ide/) | `half3` | `half3 input, float postExposure, TEXTURE2D_PARAM(lutTex, lutSampler), float3 lutParams, TEXTURE2D_PARAM(userLutTex, userLutSampler), float3 userLutParams, float userLutContrib, float paperWhite, float oneOverPaperWhite` | [`<URP>/Shaders/PostProcessing/Common.hlsl`](/ide/) | [113](/ide/#code) |
| [`ApplyDecal`](/ide/) | `void` | `float4 positionCS, inout half3 baseColor, inout half3 specularColor, inout half3 normalWS, inout half metallic, inout half occlusion, inout half smoothness` | [`<URP>/ShaderLibrary/DBuffer.hlsl`](/ide/) | [120](/ide/#code) |
| [`ApplyDecalToBaseColor`](/ide/) | `void` | `float4 positionCS, inout half3 baseColor` | [`<URP>/ShaderLibrary/DBuffer.hlsl`](/ide/) | [163](/ide/#code) |
| [`ApplyDecalToBaseColorAndNormal`](/ide/) | `void` | `float4 positionCS, inout half3 baseColor, inout half3 normalWS` | [`<URP>/ShaderLibrary/DBuffer.hlsl`](/ide/) | [176](/ide/#code) |
| [`ApplyDecalToSurfaceData`](/ide/) | `void` | `float4 positionCS, inout SurfaceData surfaceData, inout InputData inputData` | [`<URP>/ShaderLibrary/DBuffer.hlsl`](/ide/) | [191](/ide/#code) |
| [`ApplyDepthOffsetPositionInput`](/ide/) | `void` | `float3 V, float depthOffsetVS, float3 viewForwardDir, float4x4 viewProjMatrix, inout PositionInputs posInput` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1494](/ide/#code) |
| [`ApplyDetailAlbedo`](/ide/) | `half3` | `float2 detailUv, half3 albedo, half detailMask` | [`<URP>/Shaders/LitInput.hlsl`](/ide/) | [215](/ide/#code) |
| [`ApplyDetailNormal`](/ide/) | `half3` | `float2 detailUv, half3 normalTS, half detailMask` | [`<URP>/Shaders/LitInput.hlsl`](/ide/) | [233](/ide/#code) |
| [`ApplyDithering`](/ide/) | `half3` | `half3 input, float2 uv, TEXTURE2D_PARAM(BlueNoiseTexture, BlueNoiseSampler), float2 scale, float2 offset, float paperWhite, float oneOverPaperWhite` | [`<URP>/Shaders/PostProcessing/Common.hlsl`](/ide/) | [188](/ide/#code) |
| [`ApplyExponentialFadeFactor`](/ide/) | `float` | `float fade, bool exponential, bool multiplyBlendMode` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [420](/ide/#code) |
| [`ApplyFXAA`](/ide/) | `half3` | `half3 color, float2 positionNDC, int2 positionSS, float4 sourceSize, TEXTURE2D_X(inputTexture), float paperWhite, float oneOverPaperWhite` | [`<URP>/Shaders/PostProcessing/Common.hlsl`](/ide/) | [214](/ide/#code) |
| [`ApplyGrain`](/ide/) | `half3` | `half3 input, float2 uv, TEXTURE2D_PARAM(GrainTexture, GrainSampler), float intensity, float response, float2 scale, float2 offset, float oneOverPaperWhite` | [`<URP>/Shaders/PostProcessing/Common.hlsl`](/ide/) | [169](/ide/#code) |
| [`ApplyHistoryColorLerp`](/ide/) | `half4` | `half4 workingAccumColor, half4 workingCenterColor, float t` | [`<URP>/Shaders/PostProcessing/TemporalAA.hlsl`](/ide/) | [165](/ide/#code) |
| [`ApplyLut2D`](/ide/) | `float3` | `TEXTURE2D_PARAM(tex, samplerTex), float3 uvw, float3 scaleOffset` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [484](/ide/#code) |
| [`ApplyLut3D`](/ide/) | `float3` | `TEXTURE3D_PARAM(tex, samplerTex), float3 uvw, float2 scaleOffset` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [476](/ide/#code) |
| [`ApplyMotionVectorZBias`](/ide/) | `void` | `inout float4 positionCS` | [`<URP>/ShaderLibrary/MotionVectorsCommon.hlsl`](/ide/) | [9](/ide/#code) |
| [`ApplyPerPixelDisplacement`](/ide/) | `void` | `half3 viewDirTS, inout float2 uv` | [`<URP>/Shaders/LitInput.hlsl`](/ide/) | [194](/ide/#code) |
| [`ApplyPretransformRotation`](/ide/) | `float4` | `float4 v` | [`<CORE>/ShaderLibrary/API/Vulkan.hlsl`](/ide/) | [172](/ide/#code) |
| [`ApplyShadowBias`](/ide/) | `float3` | `float3 positionWS, float3 normalWS, float3 lightDirection` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [533](/ide/#code) |
| [`ApplyShadowClamping`](/ide/) | `float4` | `float4 positionCS` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [544](/ide/#code) |
| [`ApplyShadowFade`](/ide/) | `float` | `float shadowAttenuation, float3 positionWS` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [580](/ide/#code) |
| [`ApplyTextureType`](/ide/) | `float4` | `float4 value, int textureType` | [`<CORE>/ShaderLibrary/TextureStack.hlsl`](/ide/) | [449](/ide/#code) |
| [`ApplyTonemap`](/ide/) | `half3` | `half3 input` | [`<URP>/Shaders/PostProcessing/Common.hlsl`](/ide/) | [101](/ide/#code) |
| [`ApplyVignette`](/ide/) | `half3` | `half3 input, float2 uv, float2 center, float intensity, float roundness, float smoothness, half3 color` | [`<URP>/Shaders/PostProcessing/Common.hlsl`](/ide/) | [91](/ide/#code) |
| [`BakedLitForwardPassFragment`](/ide/) | `void` | `Varyings input , out half4 outColor : SV_Target0 #ifdef _WRITE_RENDERING_LAYERS , out uint outRenderingLayers : SV_Target1 #endif` | [`<URP>/Shaders/BakedLitForwardPass.hlsl`](/ide/) | [135](/ide/#code) |
| [`BakedLitForwardPassVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/BakedLitForwardPass.hlsl`](/ide/) | [98](/ide/#code) |
| [`BakedShadow`](/ide/) | `half` | `half4 shadowMask, half4 occlusionProbeChannels, half4 shadowParams` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [465](/ide/#code) |
| [`BakedShadow`](/ide/) | `half` | `half4 shadowMask, half4 occlusionProbeChannels` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [620](/ide/#code) |
| [`BeckmannRoughnessToGGXRoughness`](/ide/) | `real` | `real roughnessBeckmann` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [82](/ide/#code) |
| [`BicubicFilter`](/ide/) | `void` | `float2 fracCoord, out float2 weights[2], out float2 offsets[2]` | [`<CORE>/ShaderLibrary/Filtering.hlsl`](/ide/) | [62](/ide/#code) |
| [`BinarySearchRow`](/ide/) | `uint` | `uint j, real needle, TEXTURE2D(haystack), uint n` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [588](/ide/#code) |
| [`BiquadraticFilter`](/ide/) | `void` | `float2 fracCoord, out float2 weights[2], out float2 offsets[2]` | [`<CORE>/ShaderLibrary/Filtering.hlsl`](/ide/) | [78](/ide/#code) |
| [`BitFieldExtract`](/ide/) | `uint` | `uint data, uint offset, uint numBits` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [449](/ide/#code) |
| [`BitFieldExtractSignExtend`](/ide/) | `int` | `int data, uint offset, uint numBits` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [460](/ide/#code) |
| [`BitFieldInsert`](/ide/) | `uint` | `uint mask, uint src, uint dst` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [472](/ide/#code) |
| [`BlendNormal`](/ide/) | `real3` | `real3 n1, real3 n2` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [314](/ide/#code) |
| [`BlendNormalRNM`](/ide/) | `real3` | `real3 n1, real3 n2` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [305](/ide/#code) |
| [`BlendNormalWorldspaceRNM`](/ide/) | `real3` | `real3 n1, real3 n2, real3 vtxNormal` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [291](/ide/#code) |
| [`BlendTexture`](/ide/) | `half4` | `TEXTURE2D_PARAM(_Texture, sampler_Texture), float2 uv, float3 blendUv` | [`<URP>/ShaderLibrary/Particles.hlsl`](/ide/) | [147](/ide/#code) |
| [`BlitScreenSpaceDigit`](/ide/) | `half4` | `half4 originalColor, uint2 screenSpaceCoords, int digit, uint spacing, bool invertColors` | [`<URP>/ShaderLibrary/Debug/DebuggingCommon.hlsl`](/ide/) | [137](/ide/#code) |
| [`Blur`](/ide/) | `half4` | `const float2 uv, const float2 delta` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [456](/ide/#code) |
| [`Blur`](/ide/) | `half4` | `Varyings input, float2 dir, float premultiply` | [`<URP>/Shaders/PostProcessing/GaussianDepthOfField.shader`](/ide/) | [139](/ide/#code) |
| [`BlurSmall`](/ide/) | `half` | `const float2 uv, const float2 delta` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [484](/ide/#code) |
| [`BoxDistanceAttenuation`](/ide/) | `real` | `real3 unL, real3 invHalfDim, real rangeAttenuationScale, real rangeAttenuationBias` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [228](/ide/#code) |
| [`BoxProjectedCubemapDirection`](/ide/) | `half3` | `half3 reflectionWS, float3 positionWS, float4 cubemapPositionWS, float4 boxMin, float4 boxMax` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [239](/ide/#code) |
| [`BoxProjectedCubemapDirection`](/ide/) | `half3` | `float4 rotation, half3 reflectionWS, float3 positionWS, float4 cubemapPositionWS, float4 boxMin, float4 boxMax` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [260](/ide/#code) |
| [`BRDFDataFromGbuffer`](/ide/) | `BRDFData` | `half4 gbuffer0, half4 gbuffer1, half4 gbuffer2` | [`<URP>/ShaderLibrary/UnityGBuffer.deprecated.hlsl`](/ide/) | [77](/ide/#code) |
| [`BRDFDataToGbuffer`](/ide/) | `GBufferFragOutput` | `BRDFData brdfData, InputData inputData, half smoothness, half3 globalIllumination, half occlusion = 1.0` | [`<URP>/ShaderLibrary/UnityGBuffer.deprecated.hlsl`](/ide/) | [50](/ide/#code) |
| [`BSpline2Left`](/ide/) | `real2` | `real2 x` | [`<CORE>/ShaderLibrary/Filtering.hlsl`](/ide/) | [14](/ide/#code) |
| [`BSpline2Middle`](/ide/) | `real2` | `real2 x` | [`<CORE>/ShaderLibrary/Filtering.hlsl`](/ide/) | [19](/ide/#code) |
| [`BSpline2Right`](/ide/) | `real2` | `real2 x` | [`<CORE>/ShaderLibrary/Filtering.hlsl`](/ide/) | [24](/ide/#code) |
| [`BSpline3Leftmost`](/ide/) | `real2` | `real2 x` | [`<CORE>/ShaderLibrary/Filtering.hlsl`](/ide/) | [39](/ide/#code) |
| [`BSpline3MiddleLeft`](/ide/) | `real2` | `real2 x` | [`<CORE>/ShaderLibrary/Filtering.hlsl`](/ide/) | [44](/ide/#code) |
| [`BSpline3MiddleRight`](/ide/) | `real2` | `real2 x` | [`<CORE>/ShaderLibrary/Filtering.hlsl`](/ide/) | [49](/ide/#code) |
| [`BSpline3Rightmost`](/ide/) | `real2` | `real2 x` | [`<CORE>/ShaderLibrary/Filtering.hlsl`](/ide/) | [54](/ide/#code) |
| [`bt1886_r`](/ide/) | `half` | `half L, half gamma, half Lw, half Lb` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [760](/ide/#code) |
| [`BT2390EETF`](/ide/) | `float` | `float x, float minLimit, float maxLimit` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [595](/ide/#code) |
| [`Build`](/ide/) | `void` | `float2 v0, float2 v1` | [`<CORE>/ShaderLibrary/Coverage.hlsl`](/ide/) | [218](/ide/#code) |
| [`BuildFlipped`](/ide/) | `void` | `float2 v0, float2 v1, out bool outFlipX, out bool outFlipAxis, out bool outIsRightHand, out bool outValid` | [`<CORE>/ShaderLibrary/Coverage.hlsl`](/ide/) | [230](/ide/#code) |
| [`BuildQuadMask`](/ide/) | `uint` | `uint incrementMask` | [`<CORE>/ShaderLibrary/Coverage.hlsl`](/ide/) | [138](/ide/#code) |
| [`BuildTangentToWorld`](/ide/) | `float3x3` | `float4 tangentWS, float3 normalWS` | [`<URP>/ShaderLibrary/ShaderGraphFunctions.hlsl`](/ide/) | [111](/ide/#code) |
| [`CalcAswNdcMotionVectorFromCsPositions`](/ide/) | `float3` | `float4 posCS, float4 prevPosCS` | [`<URP>/ShaderLibrary/MotionVectorsCommon.hlsl`](/ide/) | [59](/ide/#code) |
| [`CalcMSLE`](/ide/) | `float` | `float3 a, float3 b` | [`<CORE>/ShaderLibrary/BC6H.hlsl`](/ide/) | [5](/ide/#code) |
| [`CalcNdcMotionVectorFromCsPositions`](/ide/) | `float2` | `float4 posCS, float4 prevPosCS` | [`<URP>/ShaderLibrary/MotionVectorsCommon.hlsl`](/ide/) | [13](/ide/#code) |
| [`CalcTriTessFactorsFromEdgeTessFactors`](/ide/) | `real4` | `real3 triVertexFactors` | [`<CORE>/ShaderLibrary/Tessellation.hlsl`](/ide/) | [57](/ide/#code) |
| [`CalculateBlinnPhong`](/ide/) | `half3` | `Light light, InputData inputData, SurfaceData surfaceData` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [255](/ide/#code) |
| [`CalculateColorForDebug`](/ide/) | `bool` | `in InputData inputData, in SurfaceData surfaceData, inout half4 debugColor` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [213](/ide/#code) |
| [`CalculateColorForDebugMaterial`](/ide/) | `bool` | `in InputData inputData, in SurfaceData surfaceData, inout half4 debugColor` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [155](/ide/#code) |
| [`CalculateColorForDebugMipmapStreaming`](/ide/) | `bool` | `in SurfaceData2D surfaceData, in InputData2D inputData, inout half4 debugColor` | [`<URP>/ShaderLibrary/Debug/Debugging2D.hlsl`](/ide/) | [76](/ide/#code) |
| [`CalculateColorForDebugMipmapStreaming`](/ide/) | `bool` | `in InputData inputData, in SurfaceData surfaceData, inout half4 debugColor` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [208](/ide/#code) |
| [`CalculateColorForDebugMipmapStreaming`](/ide/) | `bool` | `in uint mipCount, uint2 screenSpaceCoords, in float4 texelSize, in float2 uv, in float4 mipInfo, in float4 streamInfo, in half3 originalColor, inout half4 debugColor` | [`<URP>/ShaderLibrary/Debug/DebuggingCommon.hlsl`](/ide/) | [173](/ide/#code) |
| [`CalculateColorForDebugSceneOverride`](/ide/) | `bool` | `out half4 color` | [`<URP>/ShaderLibrary/Debug/DebuggingCommon.hlsl`](/ide/) | [123](/ide/#code) |
| [`CalculateDebugColorForRenderingSettings`](/ide/) | `bool` | `in SurfaceData2D surfaceData, in InputData2D inputData, inout half4 debugColor` | [`<URP>/ShaderLibrary/Debug/Debugging2D.hlsl`](/ide/) | [81](/ide/#code) |
| [`CalculateDebugColorLightingSettings`](/ide/) | `bool` | `inout SurfaceData2D surfaceData, inout InputData2D inputData, inout half4 debugColor` | [`<URP>/ShaderLibrary/Debug/Debugging2D.hlsl`](/ide/) | [94](/ide/#code) |
| [`CalculateDebugColorMaterialSettings`](/ide/) | `bool` | `in SurfaceData2D surfaceData, in InputData2D inputData, inout half4 debugColor` | [`<URP>/ShaderLibrary/Debug/Debugging2D.hlsl`](/ide/) | [30](/ide/#code) |
| [`CalculateDebugColorRenderingSettings`](/ide/) | `bool` | `half4 color, float2 uv, inout half4 debugColor` | [`<URP>/ShaderLibrary/Debug/DebuggingFullscreen.hlsl`](/ide/) | [35](/ide/#code) |
| [`CalculateDebugColorValidationSettings`](/ide/) | `bool` | `in SurfaceData2D surfaceData, in InputData2D inputData, inout half4 debugColor` | [`<URP>/ShaderLibrary/Debug/Debugging2D.hlsl`](/ide/) | [117](/ide/#code) |
| [`CalculateDebugColorValidationSettings`](/ide/) | `bool` | `half4 color, float2 uv, inout half4 debugColor` | [`<URP>/ShaderLibrary/Debug/DebuggingFullscreen.hlsl`](/ide/) | [141](/ide/#code) |
| [`CalculateDebugLightingComplexityColor`](/ide/) | `half4` | `in InputData inputData, in SurfaceData surfaceData` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [252](/ide/#code) |
| [`CalculateDebugShadowCascadeColor`](/ide/) | `half3` | `in InputData inputData` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [237](/ide/#code) |
| [`CalculateFinalColor`](/ide/) | `half4` | `LightingData lightingData, half alpha` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [199](/ide/#code) |
| [`CalculateFinalColor`](/ide/) | `half4` | `LightingData lightingData, half3 albedo, half alpha, float fogCoord` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [206](/ide/#code) |
| [`CalculateIrradianceFromReflectionProbes`](/ide/) | `half3` | `half3 reflectVector, float3 positionWS, half perceptualRoughness, float2 normalizedScreenSpaceUV` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [287](/ide/#code) |
| [`CalculateLightingColor`](/ide/) | `half3` | `LightingData lightingData, half3 albedo` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [160](/ide/#code) |
| [`CalculateProbeVolumeSqrMagnitude`](/ide/) | `half` | `float4 probeBoxMin, float4 probeBoxMax` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [281](/ide/#code) |
| [`CalculateProbeWeight`](/ide/) | `float` | `float3 positionWS, float4 probeBoxMin, float4 probeBoxMax` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [274](/ide/#code) |
| [`CalculateShadowMask`](/ide/) | `half4` | `InputData inputData` | [`<URP>/ShaderLibrary/RealtimeLights.hlsl`](/ide/) | [284](/ide/#code) |
| [`CalculateShadowValue`](/ide/) | `float2` | `float shadowType` | [`<URP>/Shaders/2D/Include/ShadowProjectVertex.hlsl`](/ide/) | [43](/ide/#code) |
| [`CalculateValidationAlbedo`](/ide/) | `bool` | `half3 albedo, out half4 color` | [`<URP>/ShaderLibrary/Debug/DebuggingCommon.hlsl`](/ide/) | [85](/ide/#code) |
| [`CalculateValidationColorForDebug`](/ide/) | `bool` | `in InputData inputData, in SurfaceData surfaceData, inout half4 debugColor` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [116](/ide/#code) |
| [`CalculateValidationMetallic`](/ide/) | `bool` | `half3 albedo, half metallic, inout half4 debugColor` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [97](/ide/#code) |
| [`CameraFade`](/ide/) | `half` | `float near, float far, float4 projection` | [`<URP>/ShaderLibrary/Particles.hlsl`](/ide/) | [121](/ide/#code) |
| [`CanDebugOverrideOutputColor`](/ide/) | `bool` | `inout SurfaceData2D surfaceData, inout InputData2D inputData, inout half4 debugColor` | [`<URP>/ShaderLibrary/Debug/Debugging2D.hlsl`](/ide/) | [132](/ide/#code) |
| [`CanDebugOverrideOutputColor`](/ide/) | `bool` | `inout InputData inputData, inout SurfaceData surfaceData, inout BRDFData brdfData, inout half4 debugColor` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [289](/ide/#code) |
| [`CanDebugOverrideOutputColor`](/ide/) | `bool` | `inout InputData inputData, inout SurfaceData surfaceData, inout half4 debugColor` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [340](/ide/#code) |
| [`CanDebugOverrideOutputColor`](/ide/) | `bool` | `half4 color, float2 uv, inout half4 debugColor` | [`<URP>/ShaderLibrary/Debug/DebuggingFullscreen.hlsl`](/ide/) | [208](/ide/#code) |
| [`CapsuleWindowing`](/ide/) | `real` | `real3 center, real3 xAxis, real halfLength, real rangeAttenuationScale, real rangeAttenuationBias` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [145](/ide/#code) |
| [`center_hue`](/ide/) | `half` | `half hue, half centerH` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [373](/ide/#code) |
| [`CharlieL`](/ide/) | `real` | `real x, real r` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [587](/ide/#code) |
| [`CircleSDF`](/ide/) | `float` | `float2 position, float radius` | [`<CORE>/ShaderLibrary/SDF2D.hlsl`](/ide/) | [6](/ide/#code) |
| [`ClampAndScaleUV`](/ide/) | `float2` | `float2 UV, float2 texelSize, float numberOfTexels, float2 scale` | [`<CORE>/ShaderLibrary/DynamicScalingClamping.hlsl`](/ide/) | [17](/ide/#code) |
| [`ClampAndScaleUV`](/ide/) | `float2` | `float2 UV, float2 texelSize, float numberOfTexels` | [`<CORE>/ShaderLibrary/DynamicScalingClamping.hlsl`](/ide/) | [23](/ide/#code) |
| [`ClampAndScaleUVForBilinear`](/ide/) | `float2` | `float2 UV, float2 texelSize` | [`<CORE>/ShaderLibrary/DynamicScalingClamping.hlsl`](/ide/) | [39](/ide/#code) |
| [`ClampAndScaleUVForBilinear`](/ide/) | `float2` | `float2 UV` | [`<CORE>/ShaderLibrary/DynamicScalingClamping.hlsl`](/ide/) | [45](/ide/#code) |
| [`ClampAndScaleUVForPoint`](/ide/) | `float2` | `float2 UV` | [`<CORE>/ShaderLibrary/DynamicScalingClamping.hlsl`](/ide/) | [50](/ide/#code) |
| [`ClampNdotV`](/ide/) | `real` | `real NdotV` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [442](/ide/#code) |
| [`ClampPerceptualRoughnessForRaytracing`](/ide/) | `real` | `real perceptualRoughness` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [118](/ide/#code) |
| [`ClampRoughnessForAnalyticalLights`](/ide/) | `real` | `real roughness` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [107](/ide/#code) |
| [`ClampRoughnessForRaytracing`](/ide/) | `real` | `real roughness` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [114](/ide/#code) |
| [`ClampUV`](/ide/) | `float2` | `float2 UV, float2 texelSize, float numberOfTexels, float2 scale` | [`<CORE>/ShaderLibrary/DynamicScalingClamping.hlsl`](/ide/) | [6](/ide/#code) |
| [`ClampUV`](/ide/) | `float2` | `float2 UV, float2 texelSize, float numberOfTexels` | [`<CORE>/ShaderLibrary/DynamicScalingClamping.hlsl`](/ide/) | [12](/ide/#code) |
| [`ClampUVForBilinear`](/ide/) | `float2` | `float2 UV, float2 texelSize` | [`<CORE>/ShaderLibrary/DynamicScalingClamping.hlsl`](/ide/) | [29](/ide/#code) |
| [`ClampUVForBilinear`](/ide/) | `float2` | `float2 UV` | [`<CORE>/ShaderLibrary/DynamicScalingClamping.hlsl`](/ide/) | [34](/ide/#code) |
| [`ClampVelocity`](/ide/) | `half2` | `half2 velocity, half maxVelocity` | [`<URP>/Shaders/PostProcessing/CameraMotionBlur.shader`](/ide/) | [55](/ide/#code) |
| [`ClearBit`](/ide/) | `void` | `inout uint data, uint offset` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [488](/ide/#code) |
| [`ClipHoles`](/ide/) | `void` | `float2 uv` | [`<URP>/Shaders/Terrain/TerrainLitInput.hlsl`](/ide/) | [94](/ide/#code) |
| [`ClipToAABBCenter`](/ide/) | `half4` | `half4 history, half4 minimum, half4 maximum` | [`<URP>/Shaders/PostProcessing/TemporalAA.hlsl`](/ide/) | [233](/ide/#code) |
| [`ClosestPointLine`](/ide/) | `float3` | `float3 a, float3 b, float3 c` | [`<CORE>/ShaderLibrary/MostRepresentativePoint.hlsl`](/ide/) | [62](/ide/#code) |
| [`ClosestPointRectangle`](/ide/) | `float3` | `float3 positionWS, float3 planeOrigin, float3 left, float3 up, float halfWidth, float halfHeight` | [`<CORE>/ShaderLibrary/MostRepresentativePoint.hlsl`](/ide/) | [46](/ide/#code) |
| [`ClosestPointSegment`](/ide/) | `float3` | `float3 a, float3 b, float3 c` | [`<CORE>/ShaderLibrary/MostRepresentativePoint.hlsl`](/ide/) | [69](/ide/#code) |
| [`ClusterInit`](/ide/) | `ClusterIterator` | `float2 normalizedScreenSpaceUV, float3 positionWS, int headerIndex` | [`<URP>/ShaderLibrary/Clustering.hlsl`](/ide/) | [26](/ide/#code) |
| [`ClusterNext`](/ide/) | `bool` | `inout ClusterIterator it, out uint entityIndex` | [`<URP>/ShaderLibrary/Clustering.hlsl`](/ide/) | [113](/ide/#code) |
| [`CoatRefract`](/ide/) | `real3` | `real3 X, real3 N, real ieta` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [179](/ide/#code) |
| [`ColorFragment`](/ide/) | `half4` | `Varyings i` | [`<URP>/Shaders/2D/RenderAs2D-Flattening.shader`](/ide/) | [69](/ide/#code) |
| [`ColorGrade`](/ide/) | `float3` | `float3 colorLutSpace` | [`<URP>/Shaders/PostProcessing/LutBuilderHdr.shader`](/ide/) | [71](/ide/#code) |
| [`ColorVertex`](/ide/) | `Varyings` | `Attributes v` | [`<URP>/Shaders/2D/RenderAs2D-Flattening.shader`](/ide/) | [55](/ide/#code) |
| [`CombinedShapeLightShared`](/ide/) | `half4` | `in SurfaceData2D surfaceData, in InputData2D inputData` | [`<URP>/Shaders/2D/Include/CombinedShapeLightShared.hlsl`](/ide/) | [10](/ide/#code) |
| [`CommonLitFragment`](/ide/) | `half4` | `Varyings input, half4 color` | [`<URP>/Shaders/2D/Include/Lit2DCommon.hlsl`](/ide/) | [32](/ide/#code) |
| [`CommonLitVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/2D/Include/Lit2DCommon.hlsl`](/ide/) | [16](/ide/#code) |
| [`CommonNormalsFragment`](/ide/) | `half4` | `Varyings input, half4 color` | [`<URP>/Shaders/2D/Include/Normals2DCommon.hlsl`](/ide/) | [27](/ide/#code) |
| [`CommonNormalsVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/2D/Include/Normals2DCommon.hlsl`](/ide/) | [13](/ide/#code) |
| [`CommonUnlitFragment`](/ide/) | `half4` | `Varyings input, half4 color` | [`<URP>/Shaders/2D/Include/2DCommon.hlsl`](/ide/) | [22](/ide/#code) |
| [`CommonUnlitVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/2D/Include/2DCommon.hlsl`](/ide/) | [8](/ide/#code) |
| [`Compact1By1`](/ide/) | `uint` | `uint x` | [`<CORE>/ShaderLibrary/SpaceFillingCurves.hlsl`](/ide/) | [30](/ide/#code) |
| [`Compact1By2`](/ide/) | `uint` | `uint x` | [`<CORE>/ShaderLibrary/SpaceFillingCurves.hlsl`](/ide/) | [42](/ide/#code) |
| [`CompareNormal`](/ide/) | `half` | `half3 d1, half3 d2` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [168](/ide/#code) |
| [`CompositeOver`](/ide/) | `real4` | `real4 front, real4 back` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1299](/ide/#code) |
| [`CompositeOver`](/ide/) | `void` | `real3 colorFront, real3 alphaFront, real3 colorBack, real3 alphaBack, out real3 color, out real3 alpha` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1304](/ide/#code) |
| [`ComputeCascadeIndex`](/ide/) | `half` | `float3 positionWS` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [342](/ide/#code) |
| [`ComputeClipSpacePosition`](/ide/) | `float4` | `float2 positionNDC, float deviceDepth` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1325](/ide/#code) |
| [`ComputeClipSpacePosition`](/ide/) | `float4` | `float3 position, float4x4 clipSpaceTransform = k_identity4x4` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1344](/ide/#code) |
| [`ComputeCubemapTexelSolidAngle`](/ide/) | `real` | `real3 L, real texelArea` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [39](/ide/#code) |
| [`ComputeCubemapTexelSolidAngle`](/ide/) | `real` | `real2 uv` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [56](/ide/#code) |
| [`ComputeCubeSliceVertexPositionRWS`](/ide/) | `float3` | `float3 cameraViewDirection, float planeDistance, int vertexId` | [`<CORE>/ShaderLibrary/VertexCubeSlicing.hlsl`](/ide/) | [31](/ide/#code) |
| [`ComputeCubeToSphereMapSqMagnitude`](/ide/) | `real` | `real3 v` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [27](/ide/#code) |
| [`ComputeDensityScales`](/ide/) | `real3` | `real3 absorptionColor` | [`<CORE>/ShaderLibrary/SixWayLighting.hlsl`](/ide/) | [6](/ide/#code) |
| [`ComputeDiffuseColor`](/ide/) | `float3` | `float3 baseColor, float metallic` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [273](/ide/#code) |
| [`ComputeDOTSInstanceDataAddress`](/ide/) | `uint` | `uint metadata, uint stride` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [355](/ide/#code) |
| [`ComputeDOTSInstanceDataAddressOverridden`](/ide/) | `uint` | `uint metadata, uint stride` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [368](/ide/#code) |
| [`ComputeDOTSInstanceOffset`](/ide/) | `uint` | `uint instanceIndex, uint stride` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [350](/ide/#code) |
| [`ComputeEdgeFactor`](/ide/) | `real3` | `real3 V1, real3 V2` | [`<CORE>/ShaderLibrary/AreaLighting.hlsl`](/ide/) | [96](/ide/#code) |
| [`ComputeEV100`](/ide/) | `float` | `float aperture, float shutterSpeed, float ISO` | [`<CORE>/ShaderLibrary/PhysicalCamera.hlsl`](/ide/) | [12](/ide/#code) |
| [`ComputeEV100FromAvgLuminance`](/ide/) | `float` | `float avgLuminance, float calibrationConstant` | [`<CORE>/ShaderLibrary/PhysicalCamera.hlsl`](/ide/) | [24](/ide/#code) |
| [`ComputeEV100FromAvgLuminance`](/ide/) | `float` | `float avgLuminance` | [`<CORE>/ShaderLibrary/PhysicalCamera.hlsl`](/ide/) | [30](/ide/#code) |
| [`ComputeFadeMaskSeed`](/ide/) | `uint2` | `float3 V, uint2 positionSS` | [`<URP>/Shaders/Nature/SpeedTreeUtility.hlsl`](/ide/) | [4](/ide/#code) |
| [`ComputeFogFactor`](/ide/) | `real` | `float zPositionCS` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [349](/ide/#code) |
| [`ComputeFogFactorZ0ToFar`](/ide/) | `real` | `float z` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [315](/ide/#code) |
| [`ComputeFogIntensity`](/ide/) | `half` | `half fogFactor` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [355](/ide/#code) |
| [`ComputeFogIntensity`](/ide/) | `float` | `float fogFactor` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [422](/ide/#code) |
| [`ComputeFresnel0`](/ide/) | `float3` | `float3 baseColor, float metallic, float dielectricF0` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [278](/ide/#code) |
| [`ComputeGIColor`](/ide/) | `half3` | `SixWaySurfaceData surfaceData` | [`<URP>/ShaderLibrary/SixWayLighting.hlsl`](/ide/) | [81](/ide/#code) |
| [`ComputeHeightFogMultiplier`](/ide/) | `float` | `real height, real baseHeight, real2 heightExponents` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [128](/ide/#code) |
| [`ComputeIndex3`](/ide/) | `uint` | `float texelPos, float endPoint0Pos, float endPoint1Pos` | [`<CORE>/ShaderLibrary/BC6H.hlsl`](/ide/) | [45](/ide/#code) |
| [`ComputeIndex4`](/ide/) | `uint` | `float texelPos, float endPoint0Pos, float endPoint1Pos` | [`<CORE>/ShaderLibrary/BC6H.hlsl`](/ide/) | [51](/ide/#code) |
| [`ComputeISO`](/ide/) | `float` | `float aperture, float shutterSpeed, float targetEV100` | [`<CORE>/ShaderLibrary/PhysicalCamera.hlsl`](/ide/) | [60](/ide/#code) |
| [`ComputeLightCookieUVDirectional`](/ide/) | `float2` | `float4x4 worldToLight, float3 samplePositionWS, float4 atlasUVRect, uint2 uvWrap` | [`<URP>/ShaderLibrary/LightCookie/LightCookie.hlsl`](/ide/) | [16](/ide/#code) |
| [`ComputeLightCookieUVPoint`](/ide/) | `float2` | `float4x4 worldToLight, float3 samplePositionWS, float4 atlasUVRect` | [`<URP>/ShaderLibrary/LightCookie/LightCookie.hlsl`](/ide/) | [53](/ide/#code) |
| [`ComputeLightCookieUVSpot`](/ide/) | `float2` | `float4x4 worldToLightPerspective, float3 samplePositionWS, float4 atlasUVRect` | [`<URP>/ShaderLibrary/LightCookie/LightCookie.hlsl`](/ide/) | [38](/ide/#code) |
| [`ComputeLineWidthFactor`](/ide/) | `float` | `float3x3 invM, float3 ortho, float orthoSq` | [`<CORE>/ShaderLibrary/AreaLighting.hlsl`](/ide/) | [378](/ide/#code) |
| [`ComputeLuminanceAdaptation`](/ide/) | `float` | `float previousLuminance, float currentLuminance, float speedDarkToLight, float speedLightToDark, float deltaTime` | [`<CORE>/ShaderLibrary/PhysicalCamera.hlsl`](/ide/) | [66](/ide/#code) |
| [`ComputeMasks`](/ide/) | `void` | `out half4 masks[4], half4 hasMask, Varyings IN` | [`<URP>/Shaders/Terrain/TerrainLitPasses.hlsl`](/ide/) | [360](/ide/#code) |
| [`ComputeMicroShadowing`](/ide/) | `real` | `real AO, real NdotL, real opacity` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [399](/ide/#code) |
| [`ComputeNormalizedDeviceCoordinates`](/ide/) | `float2` | `float3 position, float4x4 clipSpaceTransform = k_identity4x4` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1376](/ide/#code) |
| [`ComputeNormalizedDeviceCoordinatesWithZ`](/ide/) | `float3` | `float3 position, float4x4 clipSpaceTransform = k_identity4x4` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1354](/ide/#code) |
| [`ComputePositionNormal`](/ide/) | `void` | `uint3 id : SV_DispatchThreadID` | [`<URP>/Shaders/Debug/ProbeVolumeSamplingDebugPositionNormal.compute`](/ide/) | [15](/ide/#code) |
| [`ComputeScreenPos`](/ide/) | `float4` | `float4 positionCS` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.deprecated.hlsl`](/ide/) | [9](/ide/#code) |
| [`ComputeShadowColor`](/ide/) | `real3` | `real shadow, real3 shadowTint, real penumbraFlag` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [406](/ide/#code) |
| [`ComputeShadowColor`](/ide/) | `real3` | `real3 shadow, real3 shadowTint, real penumbraFlag` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [422](/ide/#code) |
| [`ComputeTextureLOD`](/ide/) | `float` | `float2 uvdx, float2 uvdy, float2 scale, float bias = 0.0` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [998](/ide/#code) |
| [`ComputeTextureLOD`](/ide/) | `float` | `float2 uv, float bias = 0.0` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1007](/ide/#code) |
| [`ComputeTextureLOD`](/ide/) | `float` | `float2 uv, float2 texelSize, float bias = 0.0` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1016](/ide/#code) |
| [`ComputeTextureLOD`](/ide/) | `float` | `float3 duvw_dx, float3 duvw_dy, float3 duvw_dz, float scale, float bias = 0.0` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1024](/ide/#code) |
| [`ComputeTriplanarWeights`](/ide/) | `real3` | `real3 normal` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [324](/ide/#code) |
| [`ComputeViewFacingNormal`](/ide/) | `float3` | `float3 V, float3 T` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [73](/ide/#code) |
| [`ComputeViewSpacePosition`](/ide/) | `float3` | `float2 positionNDC, float deviceDepth, float4x4 invProjMatrix` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1381](/ide/#code) |
| [`ComputeVolumeFadeFactor`](/ide/) | `float` | `float3 coordNDC, float dist, float3 rcpPosFaceFade, float3 rcpNegFaceFade, bool invertFade, float rcpDistFadeLen, float endTimesRcpDistFadeLen, bool exponentialFalloff, bool multiplyBlendMode` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [432](/ide/#code) |
| [`ComputeWorldSpacePosition`](/ide/) | `float3` | `float2 positionNDC, float deviceDepth, float4x4 invViewProjMatrix` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1390](/ide/#code) |
| [`ComputeWorldSpacePosition`](/ide/) | `float3` | `float4 positionCS, float4x4 invViewProjMatrix` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1397](/ide/#code) |
| [`ComputeWrappedDiffuseLighting`](/ide/) | `real` | `real NdotL, real w` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [377](/ide/#code) |
| [`ComputeWrappedNormal`](/ide/) | `real3` | `real3 N, real3 L, real w` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [383](/ide/#code) |
| [`ComputeWrappedPowerDiffuseLighting`](/ide/) | `real` | `real NdotL, real w, real p` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [393](/ide/#code) |
| [`ConstructFloat`](/ide/) | `float` | `int m` | [`<CORE>/ShaderLibrary/Random.hlsl`](/ide/) | [44](/ide/#code) |
| [`ConstructFloat`](/ide/) | `float` | `uint m` | [`<CORE>/ShaderLibrary/Random.hlsl`](/ide/) | [55](/ide/#code) |
| [`ConvertAnisotropyToClampRoughness`](/ide/) | `void` | `real perceptualRoughness, real anisotropy, out real roughnessT, out real roughnessB` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [155](/ide/#code) |
| [`ConvertAnisotropyToRoughness`](/ide/) | `void` | `real perceptualRoughness, real anisotropy, out real roughnessT, out real roughnessB` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [131](/ide/#code) |
| [`ConvertEquiarealToCubemap`](/ide/) | `real3` | `real u, real v` | [`<CORE>/ShaderLibrary/Sampling/Sampling.hlsl`](/ide/) | [44](/ide/#code) |
| [`ConvertEV100ToExposure`](/ide/) | `float` | `float EV100, float exposureScale` | [`<CORE>/ShaderLibrary/PhysicalCamera.hlsl`](/ide/) | [42](/ide/#code) |
| [`ConvertEV100ToExposure`](/ide/) | `float` | `float EV100` | [`<CORE>/ShaderLibrary/PhysicalCamera.hlsl`](/ide/) | [54](/ide/#code) |
| [`ConvertEvToLuminance`](/ide/) | `real` | `real ev` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [62](/ide/#code) |
| [`ConvertF0ForClearCoat15`](/ide/) | `half3` | `half3 f0` | [`<URP>/ShaderLibrary/BRDF.hlsl`](/ide/) | [104](/ide/#code) |
| [`ConvertLuminanceToEv`](/ide/) | `real` | `real luminance` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [67](/ide/#code) |
| [`ConvertRoughnessTAndAnisotropyToRoughness`](/ide/) | `void` | `real roughnessT, real anisotropy, out real roughness` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [137](/ide/#code) |
| [`ConvertRoughnessTAndBToRoughness`](/ide/) | `real` | `real roughnessT, real roughnessB` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [142](/ide/#code) |
| [`ConvertRoughnessToAnisotropy`](/ide/) | `void` | `real roughnessT, real roughnessB, out real anisotropy` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [147](/ide/#code) |
| [`ConvertTangentSpaceNormalToHeightMapGradient`](/ide/) | `real2` | `real2 normalXY, real rcpNormalZ, real scale` | [`<CORE>/ShaderLibrary/NormalSurfaceGradient.hlsl`](/ide/) | [66](/ide/#code) |
| [`ConvertValueAnisotropyToValueTB`](/ide/) | `void` | `real value, real anisotropy, out real valueT, out real valueB` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [123](/ide/#code) |
| [`ConvolveZonal`](/ide/) | `void` | `inout float sh[27], float3 zh` | [`<CORE>/ShaderLibrary/SphericalHarmonics.hlsl`](/ide/) | [169](/ide/#code) |
| [`CopySign`](/ide/) | `float` | `float x, float s, bool ignoreNegZero = true` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [819](/ide/#code) |
| [`CopySign`](/ide/) | `half` | `half x, half s` | [`<URP>/ShaderLibrary/LODCrossFade.hlsl`](/ide/) | [10](/ide/#code) |
| [`CornetteShanksPhaseFunction`](/ide/) | `real` | `real anisotropy, real cosTheta` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [301](/ide/#code) |
| [`CornetteShanksPhasePartAsymmetrical`](/ide/) | `real` | `real anisotropy, real cosTheta` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [285](/ide/#code) |
| [`CornetteShanksPhasePartConstant`](/ide/) | `real` | `real anisotropy` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [271](/ide/#code) |
| [`CornetteShanksPhasePartSymmetrical`](/ide/) | `real` | `real cosTheta` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [279](/ide/#code) |
| [`CornetteShanksPhasePartVarying`](/ide/) | `real` | `real anisotropy, real cosTheta` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [293](/ide/#code) |
| [`CosCriticalAngle`](/ide/) | `real` | `real eta` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [91](/ide/#code) |
| [`CountBits`](/ide/) | `uint` | `` | [`<CORE>/ShaderLibrary/Threading.hlsl`](/ide/) | [99](/ide/#code) |
| [`Create`](/ide/) | `LineArea` | `float2 v0, float2 v1` | [`<CORE>/ShaderLibrary/Coverage.hlsl`](/ide/) | [315](/ide/#code) |
| [`CreateAmbientOcclusionFactor`](/ide/) | `AmbientOcclusionFactor` | `float2 normalizedScreenSpaceUV, half occlusion` | [`<URP>/ShaderLibrary/AmbientOcclusion.hlsl`](/ide/) | [55](/ide/#code) |
| [`CreateAmbientOcclusionFactor`](/ide/) | `AmbientOcclusionFactor` | `InputData inputData, SurfaceData surfaceData` | [`<URP>/ShaderLibrary/AmbientOcclusion.hlsl`](/ide/) | [63](/ide/#code) |
| [`CreateClearCoatBRDFData`](/ide/) | `BRDFData` | `SurfaceData surfaceData, inout BRDFData brdfData` | [`<URP>/ShaderLibrary/BRDF.hlsl`](/ide/) | [144](/ide/#code) |
| [`CreateCoverageMask`](/ide/) | `uint2` | `in LineArea lineArea` | [`<CORE>/ShaderLibrary/Coverage.hlsl`](/ide/) | [349](/ide/#code) |
| [`CreateLightingData`](/ide/) | `LightingData` | `InputData inputData, SurfaceData surfaceData` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [242](/ide/#code) |
| [`CreateLightingData`](/ide/) | `LightingData` | `SixWaySurfaceData surfaceData` | [`<URP>/ShaderLibrary/SixWayLighting.hlsl`](/ide/) | [26](/ide/#code) |
| [`CreateTangentToWorld`](/ide/) | `real3x3` | `real3 normal, real3 tangent, real flipSign` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [228](/ide/#code) |
| [`CubeMapFaceID`](/ide/) | `float` | `float3 dir` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [587](/ide/#code) |
| [`CubemapTexelToDirection`](/ide/) | `real3` | `real2 positionNVC, uint faceId` | [`<CORE>/ShaderLibrary/Sampling/Sampling.hlsl`](/ide/) | [100](/ide/#code) |
| [`CubemapTexelToNVC`](/ide/) | `real2` | `uint2 unPositionTXS, uint cubemapSize` | [`<CORE>/ShaderLibrary/Sampling/Sampling.hlsl`](/ide/) | [53](/ide/#code) |
| [`CullFullTriangleAndEdgesFrustum`](/ide/) | `bool4` | `float3 p0, float3 p1, float3 p2, float epsilon, float4 frustumPlanes[6], int numPlanes` | [`<CORE>/ShaderLibrary/GeometricTools.hlsl`](/ide/) | [253](/ide/#code) |
| [`CullTriangleBackFace`](/ide/) | `bool` | `float3 p0, float3 p1, float3 p2, float epsilon, float3 viewPos, float winding` | [`<CORE>/ShaderLibrary/GeometricTools.hlsl`](/ide/) | [307](/ide/#code) |
| [`CullTriangleBackFaceView`](/ide/) | `bool` | `float3 p0, float3 p1, float3 p2, float epsilon, float3 V, float winding` | [`<CORE>/ShaderLibrary/GeometricTools.hlsl`](/ide/) | [288](/ide/#code) |
| [`CullTriangleEdgesFrustum`](/ide/) | `bool3` | `float3 p0, float3 p1, float3 p2, float epsilon, float4 frustumPlanes[6], int numPlanes` | [`<CORE>/ShaderLibrary/GeometricTools.hlsl`](/ide/) | [283](/ide/#code) |
| [`CullTriangleFrustum`](/ide/) | `bool` | `float3 p0, float3 p1, float3 p2, float epsilon, float4 frustumPlanes[6], int numPlanes` | [`<CORE>/ShaderLibrary/GeometricTools.hlsl`](/ide/) | [232](/ide/#code) |
| [`CustomTonemap`](/ide/) | `real3` | `real3 x, real3 curve, real4 toeSegmentA, real2 toeSegmentB, real4 midSegmentA, real2 midSegmentB, real4 shoSegmentA, real2 shoSegmentB` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [605](/ide/#code) |
| [`D_Charlie`](/ide/) | `real` | `real NdotH, real roughness` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [582](/ide/#code) |
| [`D_CharlieNoPI`](/ide/) | `real` | `real NdotH, real roughness` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [573](/ide/#code) |
| [`D_GGX`](/ide/) | `real` | `real NdotH, real roughness` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [204](/ide/#code) |
| [`D_GGXAniso`](/ide/) | `real` | `real TdotH, real BdotH, real NdotH, real roughnessT, real roughnessB` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [319](/ide/#code) |
| [`D_GGXAnisoNoPI`](/ide/) | `real` | `real TdotH, real BdotH, real NdotH, real roughnessT, real roughnessB` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [308](/ide/#code) |
| [`D_GGXNoPI`](/ide/) | `real` | `real NdotH, real roughness` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [194](/ide/#code) |
| [`D_KajiyaKay`](/ide/) | `real3` | `real3 T, real3 H, real specularExponent` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [644](/ide/#code) |
| [`darkSurround_to_dimSurround`](/ide/) | `half3` | `half3 linearCV` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [734](/ide/#code) |
| [`DecodeFromDBuffer`](/ide/) | `void` | `DBufferType0 inDBuffer0 #if defined(_DBUFFER_MRT2) || defined(_DBUFFER_MRT3) , DBufferType1 inDBuffer1 #endif #if defined(_DBUFFER_MRT3) || defined(DECALS_4RT) , DBufferType2 inDBuffer2 #endif , out DecalSurfaceData surfaceData` | [`<URP>/ShaderLibrary/DBuffer.hlsl`](/ide/) | [91](/ide/#code) |
| [`DecodeHDR`](/ide/) | `half3` | `half4 data` | [`<URP>/Shaders/PostProcessing/Bloom.shader`](/ide/) | [38](/ide/#code) |
| [`DecodeHDREnvironment`](/ide/) | `real3` | `real4 encodedIrradiance, real4 decodeInstructions` | [`<CORE>/ShaderLibrary/EntityLighting.hlsl`](/ide/) | [194](/ide/#code) |
| [`DecodeInfiniteDepth`](/ide/) | `float` | `float z, float near` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1294](/ide/#code) |
| [`DecodeLightmap`](/ide/) | `real3` | `real4 encodedIlluminance, real4 decodeInstructions` | [`<CORE>/ShaderLibrary/EntityLighting.hlsl`](/ide/) | [182](/ide/#code) |
| [`DecodeLogarithmicDepth`](/ide/) | `float` | `float d, float4 encodingParams` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1279](/ide/#code) |
| [`DecodeLogarithmicDepthGeneralized`](/ide/) | `float` | `float d, float4 decodingParams` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1258](/ide/#code) |
| [`DecodeMorton2D`](/ide/) | `uint2` | `uint code` | [`<CORE>/ShaderLibrary/SpaceFillingCurves.hlsl`](/ide/) | [62](/ide/#code) |
| [`DecodeMorton3D`](/ide/) | `uint3` | `uint code` | [`<CORE>/ShaderLibrary/SpaceFillingCurves.hlsl`](/ide/) | [67](/ide/#code) |
| [`DecodeRGBM`](/ide/) | `half3` | `half4 rgbm` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [727](/ide/#code) |
| [`DecodeVariance`](/ide/) | `float` | `float gradientW` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [177](/ide/#code) |
| [`DeferredLightContribution`](/ide/) | `half3` | `Light light, InputData inputData, GBufferData gBufferData` | [`<URP>/Shaders/Utils/ClusterDeferred.hlsl`](/ide/) | [51](/ide/#code) |
| [`DeferredShading`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/Utils/StencilDeferred.hlsl`](/ide/) | [246](/ide/#code) |
| [`DeferredShadingClustered`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/Utils/ClusterDeferred.hlsl`](/ide/) | [86](/ide/#code) |
| [`DegToRad`](/ide/) | `real` | `real deg` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [673](/ide/#code) |
| [`DeinterleaveQuad`](/ide/) | `uint2` | `uint code` | [`<CORE>/ShaderLibrary/SpaceFillingCurves.hlsl`](/ide/) | [77](/ide/#code) |
| [`DelinearizeRGBA`](/ide/) | `real4` | `real4 value` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [77](/ide/#code) |
| [`DelinearizeRGBD`](/ide/) | `real4` | `real4 value` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [90](/ide/#code) |
| [`DepthNormalOnlyBillboardVertex`](/ide/) | `GrassVertexDepthNormalOutput` | `GrassVertexDepthNormalInput v` | [`<URP>/Shaders/Terrain/WavingGrassDepthNormalsPass.hlsl`](/ide/) | [46](/ide/#code) |
| [`DepthNormalOnlyFragment`](/ide/) | `void` | `VaryingsDepthNormal IN , out half4 outNormalWS : SV_Target0 #ifdef _WRITE_RENDERING_LAYERS , out uint outRenderingLayers : SV_Target1 #endif` | [`<URP>/Shaders/Terrain/TerrainLitDepthNormalsPass.hlsl`](/ide/) | [70](/ide/#code) |
| [`DepthNormalOnlyFragment`](/ide/) | `half4` | `GrassVertexDepthNormalOutput input` | [`<URP>/Shaders/Terrain/WavingGrassDepthNormalsPass.hlsl`](/ide/) | [68](/ide/#code) |
| [`DepthNormalOnlyVertex`](/ide/) | `VaryingsDepthNormal` | `AttributesDepthNormal v` | [`<URP>/Shaders/Terrain/TerrainLitDepthNormalsPass.hlsl`](/ide/) | [35](/ide/#code) |
| [`DepthNormalOnlyVertex`](/ide/) | `GrassVertexDepthNormalOutput` | `GrassVertexDepthNormalInput v` | [`<URP>/Shaders/Terrain/WavingGrassDepthNormalsPass.hlsl`](/ide/) | [25](/ide/#code) |
| [`DepthNormalsFragment`](/ide/) | `void` | `Varyings input , out half4 outNormalWS : SV_Target0 #ifdef _WRITE_RENDERING_LAYERS , out uint outRenderingLayers : SV_Target1 #endif` | [`<URP>/Shaders/BakedLitDepthNormalsPass.hlsl`](/ide/) | [57](/ide/#code) |
| [`DepthNormalsFragment`](/ide/) | `void` | `Varyings input , out half4 outNormalWS : SV_Target0 #ifdef _WRITE_RENDERING_LAYERS , out uint outRenderingLayers : SV_Target1 #endif` | [`<URP>/Shaders/DepthNormalsPass.hlsl`](/ide/) | [49](/ide/#code) |
| [`DepthNormalsFragment`](/ide/) | `void` | `Varyings input , out half4 outNormalWS : SV_Target0 #ifdef _WRITE_RENDERING_LAYERS , out uint outRenderingLayers : SV_Target1 #endif` | [`<URP>/Shaders/LitDepthNormalsPass.hlsl`](/ide/) | [91](/ide/#code) |
| [`DepthNormalsFragment`](/ide/) | `half4` | `VaryingsDepthNormalsParticle input` | [`<URP>/Shaders/Particles/ParticlesDepthNormalsPass.hlsl`](/ide/) | [48](/ide/#code) |
| [`DepthNormalsFragment`](/ide/) | `void` | `Varyings input , out half4 outNormalWS : SV_Target0 #ifdef _WRITE_RENDERING_LAYERS , out uint outRenderingLayers : SV_Target1 #endif` | [`<URP>/Shaders/SimpleLitDepthNormalsPass.hlsl`](/ide/) | [71](/ide/#code) |
| [`DepthNormalsFragment`](/ide/) | `void` | `Varyings input , out half4 outNormalWS : SV_Target0 #ifdef _WRITE_RENDERING_LAYERS , out uint outRenderingLayers : SV_Target1 #endif` | [`<URP>/Shaders/UnlitDepthNormalsPass.hlsl`](/ide/) | [48](/ide/#code) |
| [`DepthNormalsVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/BakedLitDepthNormalsPass.hlsl`](/ide/) | [33](/ide/#code) |
| [`DepthNormalsVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/DepthNormalsPass.hlsl`](/ide/) | [31](/ide/#code) |
| [`DepthNormalsVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/LitDepthNormalsPass.hlsl`](/ide/) | [57](/ide/#code) |
| [`DepthNormalsVertex`](/ide/) | `VaryingsDepthNormalsParticle` | `AttributesDepthNormalsParticle input` | [`<URP>/Shaders/Particles/ParticlesDepthNormalsPass.hlsl`](/ide/) | [6](/ide/#code) |
| [`DepthNormalsVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/SimpleLitDepthNormalsPass.hlsl`](/ide/) | [44](/ide/#code) |
| [`DepthNormalsVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/UnlitDepthNormalsPass.hlsl`](/ide/) | [30](/ide/#code) |
| [`DepthOnlyBillboardVertex`](/ide/) | `GrassVertexDepthOnlyOutput` | `GrassVertexDepthOnlyInput v` | [`<URP>/Shaders/Terrain/WavingGrassPasses.hlsl`](/ide/) | [282](/ide/#code) |
| [`DepthOnlyFragment`](/ide/) | `half` | `Varyings input` | [`<URP>/Shaders/DepthOnlyPass.hlsl`](/ide/) | [40](/ide/#code) |
| [`DepthOnlyFragment`](/ide/) | `half` | `VaryingsDepthOnlyParticle input` | [`<URP>/Shaders/Particles/ParticlesDepthOnlyPass.hlsl`](/ide/) | [33](/ide/#code) |
| [`DepthOnlyFragment`](/ide/) | `half4` | `VaryingsLean IN` | [`<URP>/Shaders/Terrain/TerrainLitPasses.hlsl`](/ide/) | [578](/ide/#code) |
| [`DepthOnlyFragment`](/ide/) | `half4` | `GrassVertexDepthOnlyOutput input` | [`<URP>/Shaders/Terrain/WavingGrassPasses.hlsl`](/ide/) | [300](/ide/#code) |
| [`DepthOnlyVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/DepthOnlyPass.hlsl`](/ide/) | [26](/ide/#code) |
| [`DepthOnlyVertex`](/ide/) | `VaryingsDepthOnlyParticle` | `AttributesDepthOnlyParticle input` | [`<URP>/Shaders/Particles/ParticlesDepthOnlyPass.hlsl`](/ide/) | [6](/ide/#code) |
| [`DepthOnlyVertex`](/ide/) | `VaryingsLean` | `AttributesLean v` | [`<URP>/Shaders/Terrain/TerrainLitPasses.hlsl`](/ide/) | [567](/ide/#code) |
| [`DepthOnlyVertex`](/ide/) | `GrassVertexDepthOnlyOutput` | `GrassVertexDepthOnlyInput v` | [`<URP>/Shaders/Terrain/WavingGrassPasses.hlsl`](/ide/) | [265](/ide/#code) |
| [`Desaturate`](/ide/) | `real3` | `real3 value, real saturation` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [412](/ide/#code) |
| [`DesaturateReducedICtCp`](/ide/) | `float3` | `float3 ICtCp, float lumaPre, float maxNits` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [631](/ide/#code) |
| [`DiffuseGGX`](/ide/) | `real3` | `real3 albedo, real NdotV, real NdotL, real NdotH, real LdotV, real roughness` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [449](/ide/#code) |
| [`DiffuseGGXNoPI`](/ide/) | `real3` | `real3 albedo, real NdotV, real NdotL, real NdotH, real LdotV, real roughness` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [436](/ide/#code) |
| [`DiffuseSphereLightIrradiance`](/ide/) | `real` | `real sinSqSigma, real cosOmega` | [`<CORE>/ShaderLibrary/AreaLighting.hlsl`](/ide/) | [11](/ide/#code) |
| [`DirectBDRF`](/ide/) | `half3` | `BRDFData brdfData, half3 normalWS, half3 lightDirectionWS, half3 viewDirectionWS, bool specularHighlightsOff` | [`<URP>/ShaderLibrary/BRDF.hlsl`](/ide/) | [223](/ide/#code) |
| [`DirectBRDF`](/ide/) | `half3` | `BRDFData brdfData, half3 normalWS, half3 lightDirectionWS, half3 viewDirectionWS` | [`<URP>/ShaderLibrary/BRDF.hlsl`](/ide/) | [243](/ide/#code) |
| [`DirectBRDFSpecular`](/ide/) | `half` | `BRDFData brdfData, half3 normalWS, half3 lightDirectionWS, half3 viewDirectionWS` | [`<URP>/ShaderLibrary/BRDF.hlsl`](/ide/) | [179](/ide/#code) |
| [`DirectionToLatLongCoordinate`](/ide/) | `float2` | `float3 unDir` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1148](/ide/#code) |
| [`DirFromAngle`](/ide/) | `float3` | `float angle` | [`<URP>/Shaders/2D/Include/ShadowProjectVertex.hlsl`](/ide/) | [38](/ide/#code) |
| [`DisneyDiffuse`](/ide/) | `real` | `real NdotV, real NdotL, real LdotV, real perceptualRoughness` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [429](/ide/#code) |
| [`DisneyDiffuseNoPI`](/ide/) | `real` | `real NdotV, real NdotL, real LdotV, real perceptualRoughness` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [410](/ide/#code) |
| [`DistanceAttenuation`](/ide/) | `float` | `float distanceSqr, half2 distanceAttenuation` | [`<URP>/ShaderLibrary/RealtimeLights.hlsl`](/ide/) | [47](/ide/#code) |
| [`DistanceFromPlane`](/ide/) | `float` | `float3 p, float4 plane` | [`<CORE>/ShaderLibrary/GeometricTools.hlsl`](/ide/) | [225](/ide/#code) |
| [`DistancePointBox`](/ide/) | `float` | `float3 position, float3 boxMin, float3 boxMax` | [`<CORE>/ShaderLibrary/GeometricTools.hlsl`](/ide/) | [212](/ide/#code) |
| [`DistanceWindowing`](/ide/) | `real` | `float distSquare, real rangeAttenuationScale, real rangeAttenuationBias` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [82](/ide/#code) |
| [`Distortion`](/ide/) | `half3` | `float4 baseColor, float3 normal, half strength, half blend, float4 projection` | [`<URP>/ShaderLibrary/Particles.hlsl`](/ide/) | [138](/ide/#code) |
| [`DistortUV`](/ide/) | `float2` | `float2 uv` | [`<URP>/Shaders/PostProcessing/UberPost.shader`](/ide/) | [122](/ide/#code) |
| [`DoCopy`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/TemporalAA.hlsl`](/ide/) | [376](/ide/#code) |
| [`DoMotionBlur`](/ide/) | `half4` | `VaryingsCMB input, int iterations, int useMotionVectors` | [`<URP>/Shaders/PostProcessing/CameraMotionBlur.shader`](/ide/) | [100](/ide/#code) |
| [`DoTemporalAA`](/ide/) | `half4` | `Varyings input, int clampQuality, int motionQuality, int historyQuality, int centralFiltering` | [`<URP>/Shaders/PostProcessing/TemporalAA.hlsl`](/ide/) | [285](/ide/#code) |
| [`DOTSInstanceData_Load`](/ide/) | `uint` | `uint address` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [391](/ide/#code) |
| [`DOTSInstanceData_Load`](/ide/) | `uint` | `uint address` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [441](/ide/#code) |
| [`DOTSInstanceData_Load2`](/ide/) | `uint2` | `uint address` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [397](/ide/#code) |
| [`DOTSInstanceData_Load2`](/ide/) | `uint2` | `uint address` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [445](/ide/#code) |
| [`DOTSInstanceData_Load3`](/ide/) | `uint3` | `uint address` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [408](/ide/#code) |
| [`DOTSInstanceData_Load3`](/ide/) | `uint3` | `uint address` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [449](/ide/#code) |
| [`DOTSInstanceData_Load4`](/ide/) | `uint4` | `uint address` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [403](/ide/#code) |
| [`DOTSInstanceData_Load4`](/ide/) | `uint4` | `uint address` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [453](/ide/#code) |
| [`DOTSInstanceData_Select`](/ide/) | `uint` | `uint addressOrOffset, uint4 v` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [376](/ide/#code) |
| [`DOTSInstanceData_Select2`](/ide/) | `uint2` | `uint addressOrOffset, uint4 v` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [385](/ide/#code) |
| [`DrawCharacter`](/ide/) | `void` | `uint asciiValue, float3 fontColor, uint2 currentUnormCoord, inout uint2 fixedUnormCoord, inout float3 color, int direction, int fontTextScaleWidth` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [208](/ide/#code) |
| [`DrawCharacter`](/ide/) | `void` | `uint asciiValue, float3 fontColor, uint2 currentUnormCoord, inout uint2 fixedUnormCoord, inout float3 color, int direction` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [231](/ide/#code) |
| [`DrawCharacter`](/ide/) | `void` | `uint asciiValue, float3 fontColor, uint2 currentUnormCoord, inout uint2 fixedUnormCoord, inout float3 color` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [237](/ide/#code) |
| [`DrawLabelBarBackground`](/ide/) | `void` | `float2 texCoord, float4 screenSize, inout real3 color` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [568](/ide/#code) |
| [`DrawLegendBackground`](/ide/) | `void` | `float2 texCoord, float4 screenSize, int numEntries, inout real3 color, out uint2 initialEntryPos` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [494](/ide/#code) |
| [`DrawLegendBar`](/ide/) | `void` | `float2 texCoord, float4 screenSize, inout real3 color` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [529](/ide/#code) |
| [`DrawLegendEntry`](/ide/) | `void` | `uint2 unormCoord, uint stringIndex, int code, float3 entryColor, bool hatched, real3 hatchingColor, inout uint2 pos, inout real3 outputColor` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [426](/ide/#code) |
| [`DrawLegendEntry`](/ide/) | `void` | `uint2 unormCoord, uint stringIndex, int code, float3 entryColor, inout uint2 pos, inout real3 outputColor` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [471](/ide/#code) |
| [`DrawLegendEntry`](/ide/) | `void` | `uint2 unormCoord, uint stringIndex, float3 entryColor, real3 hatchingColor, inout uint2 pos, inout real3 outputColor` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [477](/ide/#code) |
| [`DrawLegendEntry`](/ide/) | `void` | `uint2 unormCoord, uint stringIndex, float3 entryColor, bool hatched, inout uint2 pos, inout real3 outputColor` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [483](/ide/#code) |
| [`DrawLegendEntry`](/ide/) | `void` | `uint2 unormCoord, uint stringIndex, float3 entryColor, inout uint2 pos, inout real3 outputColor` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [489](/ide/#code) |
| [`DrawMipCountLegend`](/ide/) | `void` | `float2 texCoord, float4 screenSize, inout real3 color` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [618](/ide/#code) |
| [`DrawMipPriorityLegend`](/ide/) | `void` | `float2 texCoord, float4 screenSize, inout real3 color` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [664](/ide/#code) |
| [`DrawMipRatioLegend`](/ide/) | `void` | `float2 texCoord, float4 screenSize, inout real3 color` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [648](/ide/#code) |
| [`DrawMipRecentlyUpdatedLegend`](/ide/) | `void` | `float2 texCoord, float4 screenSize, bool perMaterial, inout real3 color` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [685](/ide/#code) |
| [`DrawMipStreamingStatusLegend`](/ide/) | `void` | `float2 texCoord, float4 screenSize, bool needsStatusCodes, inout real3 color` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [709](/ide/#code) |
| [`DrawMipStreamingStatusPerMaterialLegend`](/ide/) | `void` | `float2 texCoord, float4 screenSize, inout real3 color` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [739](/ide/#code) |
| [`DrawOverdrawLegend`](/ide/) | `void` | `real2 texCoord, real maxOverdrawCount, real4 screenSize, inout real3 color` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [370](/ide/#code) |
| [`DrawSegment`](/ide/) | `float4` | `float2 texcoord, float2 p1, float2 p2, float thickness, float3 color` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [458](/ide/#code) |
| [`DrawString`](/ide/) | `void` | `int stringIdx, uint2 unormCoord, float3 textColor, uint2 textLocation, bool alignRight, inout float3 outputColor` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [89](/ide/#code) |
| [`DrawString`](/ide/) | `void` | `int stringIdx, uint2 unormCoord, float3 textColor, uint2 textLocation, inout float3 outputColor` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [99](/ide/#code) |
| [`DrawTextureStreamingPerformanceLegend`](/ide/) | `void` | `float2 texCoord, float4 screenSize, inout real3 color` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [756](/ide/#code) |
| [`DrawTwoValueLabelBar`](/ide/) | `void` | `uint2 unormCoord, float4 screenSize, uint leftStringId, uint rightStringId, inout real3 color` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [586](/ide/#code) |
| [`DrawUniformlySpreadValues`](/ide/) | `void` | `uint2 unormCoord, float4 screenSize, uint numValues, uint startValue, inout real3 color` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [598](/ide/#code) |
| [`DV_SmithJointGGX`](/ide/) | `real` | `real NdotH, real NdotL, real NdotV, real roughness, real partLambdaV` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [256](/ide/#code) |
| [`DV_SmithJointGGX`](/ide/) | `real` | `real NdotH, real NdotL, real NdotV, real roughness` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [273](/ide/#code) |
| [`DV_SmithJointGGXAniso`](/ide/) | `real` | `real TdotH, real BdotH, real NdotH, real NdotV, real TdotL, real BdotL, real NdotL, real roughnessT, real roughnessB, real partLambdaV` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [346](/ide/#code) |
| [`DV_SmithJointGGXAniso`](/ide/) | `real` | `real TdotH, real BdotH, real NdotH, real TdotV, real BdotV, real NdotV, real TdotL, real BdotL, real NdotL, real roughnessT, real roughnessB` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [366](/ide/#code) |
| [`DynamicScalingApplyScaleBias`](/ide/) | `float2` | `float2 xy, float4 dynamicScalingScaleBias` | [`<CORE>/ShaderLibrary/DynamicScaling.hlsl`](/ide/) | [4](/ide/#code) |
| [`DynamicScalingRemoveScaleBias`](/ide/) | `float2` | `float2 xy, float4 dynamicScalingScaleBias` | [`<CORE>/ShaderLibrary/DynamicScaling.hlsl`](/ide/) | [9](/ide/#code) |
| [`EllipseSDF`](/ide/) | `float` | `float2 position, float2 r` | [`<CORE>/ShaderLibrary/SDF2D.hlsl`](/ide/) | [17](/ide/#code) |
| [`EllipsoidalDistanceAttenuation`](/ide/) | `real` | `real3 unL, real3 axis, real invAspectRatio, real rangeAttenuationScale, real rangeAttenuationBias` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [195](/ide/#code) |
| [`EllipsoidalDistanceAttenuation`](/ide/) | `real` | `real3 unL, real3 invHalfDim, real rangeAttenuationScale, real rangeAttenuationBias` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [213](/ide/#code) |
| [`EncodeAO`](/ide/) | `half` | `half x` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [159](/ide/#code) |
| [`EncodeHDR`](/ide/) | `half4` | `half3 color` | [`<URP>/Shaders/PostProcessing/Bloom.shader`](/ide/) | [29](/ide/#code) |
| [`EncodeInfiniteDepth`](/ide/) | `float` | `float depth, float near` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1288](/ide/#code) |
| [`EncodeIntoDBuffer`](/ide/) | `void` | `DecalSurfaceData surfaceData , out DBufferType0 outDBuffer0 #if defined(_DBUFFER_MRT2) || defined(_DBUFFER_MRT3) , out DBufferType1 outDBuffer1 #endif #if defined(_DBUFFER_MRT3) , out DBufferType2 outDBuffer2 #endif` | [`<URP>/ShaderLibrary/DBuffer.hlsl`](/ide/) | [72](/ide/#code) |
| [`EncodeLogarithmicDepth`](/ide/) | `float` | `float z, float4 encodingParams` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1267](/ide/#code) |
| [`EncodeLogarithmicDepthGeneralized`](/ide/) | `float` | `float z, float4 encodingParams` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1244](/ide/#code) |
| [`EncodeMeshRenderingLayer`](/ide/) | `uint` | `` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [612](/ide/#code) |
| [`EncodeMode11`](/ide/) | `void` | `inout uint4 block, inout float blockMSLE, float3 texels[ 16 ]` | [`<CORE>/ShaderLibrary/BC6H.hlsl`](/ide/) | [74](/ide/#code) |
| [`EncodeMorton2D`](/ide/) | `uint` | `uint2 coord` | [`<CORE>/ShaderLibrary/SpaceFillingCurves.hlsl`](/ide/) | [52](/ide/#code) |
| [`EncodeMorton3D`](/ide/) | `uint` | `uint3 coord` | [`<CORE>/ShaderLibrary/SpaceFillingCurves.hlsl`](/ide/) | [57](/ide/#code) |
| [`EncodeRGBM`](/ide/) | `half4` | `half3 color` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [719](/ide/#code) |
| [`EnvironmentBRDF`](/ide/) | `half3` | `BRDFData brdfData, half3 indirectDiffuse, half3 indirectSpecular, half fresnelTerm` | [`<URP>/ShaderLibrary/BRDF.hlsl`](/ide/) | [163](/ide/#code) |
| [`EnvironmentBRDFClearCoat`](/ide/) | `half3` | `BRDFData brdfData, half clearCoatMask, half3 indirectSpecular, half fresnelTerm` | [`<URP>/ShaderLibrary/BRDF.hlsl`](/ide/) | [171](/ide/#code) |
| [`EnvironmentBRDFSpecular`](/ide/) | `half3` | `BRDFData brdfData, half fresnelTerm` | [`<URP>/ShaderLibrary/BRDF.hlsl`](/ide/) | [157](/ide/#code) |
| [`Eps_float`](/ide/) | `float` | `` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [800](/ide/#code) |
| [`Eps_half`](/ide/) | `half` | `` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [803](/ide/#code) |
| [`Eval`](/ide/) | `float` | `float xval` | [`<CORE>/ShaderLibrary/Coverage.hlsl`](/ide/) | [259](/ide/#code) |
| [`Eval4`](/ide/) | `float4` | `float4 xvals` | [`<CORE>/ShaderLibrary/Coverage.hlsl`](/ide/) | [265](/ide/#code) |
| [`EvalCustomCurve`](/ide/) | `real` | `real x, real3 curve, real4 toeSegmentA, real2 toeSegmentB, real4 midSegmentA, real2 midSegmentB, real4 shoSegmentA, real2 shoSegmentB` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [580](/ide/#code) |
| [`EvalCustomSegment`](/ide/) | `real` | `real x, real4 segmentA, real2 segmentB` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [566](/ide/#code) |
| [`EvalIridescence`](/ide/) | `real3` | `real eta_1, real cosTheta1, real iridescenceThickness, real3 baseLayerFresnel0, real iorOverBaseLayer = 0.0` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [479](/ide/#code) |
| [`EvalSensitivity`](/ide/) | `real3` | `real opd, real shift` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [461](/ide/#code) |
| [`EvaluateAmbientProbe`](/ide/) | `real3` | `real3 normalWS` | [`<CORE>/ShaderLibrary/AmbientProbe.hlsl`](/ide/) | [45](/ide/#code) |
| [`EvaluateAmbientProbeL0`](/ide/) | `real3` | `` | [`<CORE>/ShaderLibrary/AmbientProbe.hlsl`](/ide/) | [87](/ide/#code) |
| [`EvaluateAmbientProbeL1`](/ide/) | `real3` | `real3 normalWS` | [`<CORE>/ShaderLibrary/AmbientProbe.hlsl`](/ide/) | [74](/ide/#code) |
| [`EvaluateAmbientProbeSRGB`](/ide/) | `real3` | `real3 normalWS` | [`<CORE>/ShaderLibrary/AmbientProbe.hlsl`](/ide/) | [60](/ide/#code) |
| [`EvaluateCurve`](/ide/) | `float` | `TEXTURE2D(curve), float t` | [`<URP>/Shaders/PostProcessing/LutBuilderHdr.shader`](/ide/) | [50](/ide/#code) |
| [`EvaluateCurve`](/ide/) | `half` | `TEXTURE2D(curve), float t` | [`<URP>/Shaders/PostProcessing/LutBuilderLdr.shader`](/ide/) | [35](/ide/#code) |
| [`ExtinctionFromMeanFreePath`](/ide/) | `float` | `float meanFreePath` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [450](/ide/#code) |
| [`F_FresnelConductor`](/ide/) | `real3` | `real3 eta, real3 etak2, real cosTheta` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [115](/ide/#code) |
| [`F_FresnelDielectric`](/ide/) | `real` | `real ior, real u` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [104](/ide/#code) |
| [`F_Schlick`](/ide/) | `real` | `real f0, real f90, real u` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [32](/ide/#code) |
| [`F_Schlick`](/ide/) | `real` | `real f0, real u` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [40](/ide/#code) |
| [`F_Schlick`](/ide/) | `real3` | `real3 f0, real f90, real u` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [45](/ide/#code) |
| [`F_Schlick`](/ide/) | `real3` | `real3 f0, real u` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [53](/ide/#code) |
| [`F_Transm_Schlick`](/ide/) | `real` | `real f0, real f90, real u` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [59](/ide/#code) |
| [`F_Transm_Schlick`](/ide/) | `real` | `real f0, real u` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [68](/ide/#code) |
| [`F_Transm_Schlick`](/ide/) | `real3` | `real3 f0, real f90, real u` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [74](/ide/#code) |
| [`F_Transm_Schlick`](/ide/) | `real3` | `real3 f0, real u` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [83](/ide/#code) |
| [`FabricLambert`](/ide/) | `real` | `real roughness` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [623](/ide/#code) |
| [`FabricLambertNoPI`](/ide/) | `real` | `real roughness` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [618](/ide/#code) |
| [`FastACos`](/ide/) | `real` | `real inX` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [706](/ide/#code) |
| [`FastACosPos`](/ide/) | `real` | `real inX` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [694](/ide/#code) |
| [`FastASin`](/ide/) | `real` | `real x` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [716](/ide/#code) |
| [`FastATan`](/ide/) | `real` | `real x` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [738](/ide/#code) |
| [`FastAtan2`](/ide/) | `real` | `real y, real x` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [744](/ide/#code) |
| [`FastATanPos`](/ide/) | `real` | `real x` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [725](/ide/#code) |
| [`FastLinearToSRGB`](/ide/) | `real` | `real c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [145](/ide/#code) |
| [`FastLinearToSRGB`](/ide/) | `real2` | `real2 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [150](/ide/#code) |
| [`FastLinearToSRGB`](/ide/) | `real3` | `real3 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [155](/ide/#code) |
| [`FastLinearToSRGB`](/ide/) | `real4` | `real4 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [160](/ide/#code) |
| [`FastLog2`](/ide/) | `uint` | `uint x` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [750](/ide/#code) |
| [`FastSign`](/ide/) | `float` | `float s, bool ignoreNegZero = true` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [840](/ide/#code) |
| [`FastSinCos`](/ide/) | `void` | `float4 val, out float4 s, out float4 c` | [`<URP>/Shaders/Terrain/WavingGrassInput.hlsl`](/ide/) | [38](/ide/#code) |
| [`FastSRGBToLinear`](/ide/) | `real` | `real c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [125](/ide/#code) |
| [`FastSRGBToLinear`](/ide/) | `real2` | `real2 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [130](/ide/#code) |
| [`FastSRGBToLinear`](/ide/) | `real3` | `real3 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [135](/ide/#code) |
| [`FastSRGBToLinear`](/ide/) | `real4` | `real4 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [140](/ide/#code) |
| [`FastTonemap`](/ide/) | `real3` | `real3 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [434](/ide/#code) |
| [`FastTonemap`](/ide/) | `real4` | `real4 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [439](/ide/#code) |
| [`FastTonemap`](/ide/) | `real3` | `real3 c, real w` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [444](/ide/#code) |
| [`FastTonemap`](/ide/) | `real4` | `real4 c, real w` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [449](/ide/#code) |
| [`FastTonemapInvert`](/ide/) | `real3` | `real3 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [464](/ide/#code) |
| [`FastTonemapInvert`](/ide/) | `real4` | `real4 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [469](/ide/#code) |
| [`FastTonemapPerChannel`](/ide/) | `real` | `real c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [424](/ide/#code) |
| [`FastTonemapPerChannel`](/ide/) | `real2` | `real2 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [429](/ide/#code) |
| [`FastTonemapPerChannelInvert`](/ide/) | `real` | `real c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [454](/ide/#code) |
| [`FastTonemapPerChannelInvert`](/ide/) | `real2` | `real2 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [459](/ide/#code) |
| [`Fibonacci2d`](/ide/) | `real2` | `uint i, uint sampleCount` | [`<CORE>/ShaderLibrary/Sampling/Fibonacci.hlsl`](/ide/) | [248](/ide/#code) |
| [`Fibonacci2dSeq`](/ide/) | `real2` | `real fibN1, real fibN2, uint i` | [`<CORE>/ShaderLibrary/Sampling/Fibonacci.hlsl`](/ide/) | [11](/ide/#code) |
| [`FilterColor`](/ide/) | `half4` | `float2 uv, float weights[9]` | [`<URP>/Shaders/PostProcessing/TemporalAA.hlsl`](/ide/) | [251](/ide/#code) |
| [`FinalBlur`](/ide/) | `half4` | `Varyings input` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [528](/ide/#code) |
| [`FindBiggestComponent`](/ide/) | `uint` | `real4 q` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [296](/ide/#code) |
| [`FinishUnquantize`](/ide/) | `float3` | `float3 endpoint0Unq, float3 endpoint1Unq, float weight` | [`<CORE>/ShaderLibrary/BC6H.hlsl`](/ide/) | [67](/ide/#code) |
| [`FlatAngleSegment`](/ide/) | `float` | `float3 positionWS, float3 lightP1, float3 lightP2` | [`<CORE>/ShaderLibrary/MostRepresentativePoint.hlsl`](/ide/) | [36](/ide/#code) |
| [`FlipNibble`](/ide/) | `uint` | `uint mask, int offset` | [`<CORE>/ShaderLibrary/Coverage.hlsl`](/ide/) | [157](/ide/#code) |
| [`FlipQuadInX`](/ide/) | `uint` | `uint mask` | [`<CORE>/ShaderLibrary/Coverage.hlsl`](/ide/) | [168](/ide/#code) |
| [`for`](/ide/) | `UNITY_LOOP` | `uint i = 0; i < 4; ++i` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [449](/ide/#code) |
| [`for`](/ide/) | `UNITY_LOOP` | `int i = 0; i <= 1; ++i` | [`<URP>/ShaderLibrary/Debug/DebuggingCommon.hlsl`](/ide/) | [145](/ide/#code) |
| [`for`](/ide/) | `[loop]` | `uint lightIndex = 0; lightIndex < min(URP_FP_DIRECTIONAL_LIGHTS_COUNT, MAX_VISIBLE_LIGHTS); lightIndex++` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [332](/ide/#code) |
| [`for`](/ide/) | `[loop]` | `uint lightIndex = 0; lightIndex < min(URP_FP_DIRECTIONAL_LIGHTS_COUNT, MAX_VISIBLE_LIGHTS); lightIndex++` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [430](/ide/#code) |
| [`for`](/ide/) | `UNITY_LOOP` | `uint lightIndex = 0; lightIndex < min(URP_FP_DIRECTIONAL_LIGHTS_COUNT, MAX_VISIBLE_LIGHTS); lightIndex++` | [`<URP>/Shaders/Utils/ClusterDeferred.hlsl`](/ide/) | [175](/ide/#code) |
| [`FoveatedGetPositionInput`](/ide/) | `PositionInputs` | `float2 positionSS, float2 invScreenSize, uint2 tileCoord` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [114](/ide/#code) |
| [`FoveatedGetPositionInput`](/ide/) | `PositionInputs` | `float2 positionSS, float2 invScreenSize` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [128](/ide/#code) |
| [`FoveatedGetPositionInput`](/ide/) | `PositionInputs` | `float2 positionSS, float2 invScreenSize, float3 positionWS` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [138](/ide/#code) |
| [`FoveatedGetPositionInput`](/ide/) | `PositionInputs` | `float2 positionSS, float2 invScreenSize, float deviceDepth, float linearDepth, float3 positionWS, uint2 tileCoord` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [152](/ide/#code) |
| [`FoveatedGetPositionInput`](/ide/) | `PositionInputs` | `float2 positionSS, float2 invScreenSize, float deviceDepth, float linearDepth, float3 positionWS` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [172](/ide/#code) |
| [`FoveatedGetPositionInput`](/ide/) | `PositionInputs` | `float2 positionSS, float2 invScreenSize, float deviceDepth, float4x4 invViewProjMatrix, float4x4 viewMatrix, uint2 tileCoord` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [182](/ide/#code) |
| [`FoveatedGetPositionInput`](/ide/) | `PositionInputs` | `float2 positionSS, float2 invScreenSize, float deviceDepth, float4x4 invViewProjMatrix, float4x4 viewMatrix` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [206](/ide/#code) |
| [`FoveatedPrevFrameGetPositionInput`](/ide/) | `PositionInputs` | `float2 positionSS, float2 invScreenSize, uint2 tileCoord` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [121](/ide/#code) |
| [`FoveatedPrevFrameGetPositionInput`](/ide/) | `PositionInputs` | `float2 positionSS, float2 invScreenSize` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [133](/ide/#code) |
| [`FoveatedPrevFrameGetPositionInput`](/ide/) | `PositionInputs` | `float2 positionSS, float2 invScreenSize, float3 positionWS` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [145](/ide/#code) |
| [`FoveatedPrevFrameGetPositionInput`](/ide/) | `PositionInputs` | `float2 positionSS, float2 invScreenSize, float deviceDepth, float linearDepth, float3 positionWS, uint2 tileCoord` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [162](/ide/#code) |
| [`FoveatedPrevFrameGetPositionInput`](/ide/) | `PositionInputs` | `float2 positionSS, float2 invScreenSize, float deviceDepth, float linearDepth, float3 positionWS` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [177](/ide/#code) |
| [`FoveatedPrevFrameGetPositionInput`](/ide/) | `PositionInputs` | `float2 positionSS, float2 invScreenSize, float deviceDepth, float4x4 invViewProjMatrix, float4x4 viewMatrix, uint2 tileCoord` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [194](/ide/#code) |
| [`FoveatedPrevFrameGetPositionInput`](/ide/) | `PositionInputs` | `float2 positionSS, float2 invScreenSize, float deviceDepth, float4x4 invViewProjMatrix, float4x4 viewMatrix` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [212](/ide/#code) |
| [`FoveatedRemapDensity`](/ide/) | `float2` | `float2 uv` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [42](/ide/#code) |
| [`FoveatedRemapDensity`](/ide/) | `float2` | `float2 uv` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [104](/ide/#code) |
| [`FoveatedRemapLinearToNonUniform`](/ide/) | `float2` | `float2 uv` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [20](/ide/#code) |
| [`FoveatedRemapLinearToNonUniform`](/ide/) | `float2` | `float2 uv` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [102](/ide/#code) |
| [`FoveatedRemapLinearToNonUniformCS`](/ide/) | `float2` | `float2 positionCS` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [87](/ide/#code) |
| [`FoveatedRemapLinearToNonUniformCS`](/ide/) | `float2` | `float2 positionCS` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [108](/ide/#code) |
| [`FoveatedRemapNonUniformToLinear`](/ide/) | `float2` | `float2 uv` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [64](/ide/#code) |
| [`FoveatedRemapNonUniformToLinear`](/ide/) | `float2` | `float2 uv` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [106](/ide/#code) |
| [`FoveatedRemapNonUniformToLinearCS`](/ide/) | `float2` | `float2 positionCS` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [92](/ide/#code) |
| [`FoveatedRemapNonUniformToLinearCS`](/ide/) | `float2` | `float2 positionCS` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [109](/ide/#code) |
| [`FoveatedRemapPrevFrameDensity`](/ide/) | `float2` | `float2 uv` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [53](/ide/#code) |
| [`FoveatedRemapPrevFrameDensity`](/ide/) | `float2` | `float2 uv` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [105](/ide/#code) |
| [`FoveatedRemapPrevFrameLinearToNonUniform`](/ide/) | `float2` | `float2 uv` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [31](/ide/#code) |
| [`FoveatedRemapPrevFrameLinearToNonUniform`](/ide/) | `float2` | `float2 uv` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [103](/ide/#code) |
| [`FoveatedRemapPrevFrameNonUniformToLinear`](/ide/) | `float2` | `float2 uv` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [75](/ide/#code) |
| [`FoveatedRemapPrevFrameNonUniformToLinear`](/ide/) | `float2` | `float2 uv` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [107](/ide/#code) |
| [`frag`](/ide/) | `float4` | `Varyings input` | [`<URP>/ShaderLibrary/ObjectMotionVectors.hlsl`](/ide/) | [95](/ide/#code) |
| [`frag`](/ide/) | `FragmentOutput` | `Varyings i` | [`<URP>/Shaders/2D/Light2D.shader`](/ide/) | [228](/ide/#code) |
| [`frag`](/ide/) | `half4` | `Varyings i` | [`<URP>/Shaders/2D/Shadow2D-Projected.shader`](/ide/) | [49](/ide/#code) |
| [`frag`](/ide/) | `half4` | `Varyings i` | [`<URP>/Shaders/2D/Shadow2D-Projected.shader`](/ide/) | [97](/ide/#code) |
| [`frag`](/ide/) | `half4` | `Varyings i` | [`<URP>/Shaders/2D/Shadow2D-Shadow-Geometry.shader`](/ide/) | [47](/ide/#code) |
| [`frag`](/ide/) | `half4` | `Varyings i` | [`<URP>/Shaders/2D/Shadow2D-Shadow-Sprite.shader`](/ide/) | [59](/ide/#code) |
| [`frag`](/ide/) | `half4` | `Varyings i` | [`<URP>/Shaders/2D/Shadow2D-Unshadow-Geometry.shader`](/ide/) | [57](/ide/#code) |
| [`frag`](/ide/) | `half4` | `Varyings i` | [`<URP>/Shaders/2D/Shadow2D-Unshadow-Geometry.shader`](/ide/) | [105](/ide/#code) |
| [`frag`](/ide/) | `half4` | `Varyings i` | [`<URP>/Shaders/2D/Shadow2D-Unshadow-Sprite.shader`](/ide/) | [66](/ide/#code) |
| [`frag`](/ide/) | `half4` | `Varyings i` | [`<URP>/Shaders/2D/Shadow2D-Unshadow-Sprite.shader`](/ide/) | [131](/ide/#code) |
| [`frag`](/ide/) | `half4` | `Varyings input, out float outDepth : SV_Depth` | [`<URP>/Shaders/CameraMotionVectors.shader`](/ide/) | [58](/ide/#code) |
| [`frag`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/Debug/DebugReplacement.shader`](/ide/) | [84](/ide/#code) |
| [`frag`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/SpatialMappingOcclusion.shader`](/ide/) | [55](/ide/#code) |
| [`frag`](/ide/) | `half4` | `g2f i` | [`<URP>/Shaders/SpatialMappingWireframe.shader`](/ide/) | [112](/ide/#code) |
| [`frag`](/ide/) | `float4` | `v2f i` | [`<URP>/Shaders/Utils/FallbackError.shader`](/ide/) | [58](/ide/#code) |
| [`frag`](/ide/) | `float4` | `v2f i` | [`<URP>/Shaders/Utils/FallbackLoading.shader`](/ide/) | [59](/ide/#code) |
| [`frag`](/ide/) | `float4` | `v2f i` | [`<URP>/Shaders/Utils/MaterialError.shader`](/ide/) | [53](/ide/#code) |
| [`frag`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/Utils/Universal2D.hlsl`](/ide/) | [32](/ide/#code) |
| [`Frag`](/ide/) | `void` | `PackedVaryingsToPS packedInput, out float4 outColor : SV_Target0 #ifdef UNITY_VIRTUAL_TEXTURING , out float4 outVTFeedback : SV_Target1 #endif , ...` | [`<CORE>/ShaderLibrary/TextureStack.hlsl`](/ide/) | [88](/ide/#code) |
| [`Frag`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/BRGPicking.shader`](/ide/) | [71](/ide/#code) |
| [`Frag`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/BRGPicking.shader`](/ide/) | [132](/ide/#code) |
| [`Frag`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/Debug/HDRDebugView.shader`](/ide/) | [209](/ide/#code) |
| [`Frag`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/Debug/HDRDebugView.shader`](/ide/) | [232](/ide/#code) |
| [`Frag`](/ide/) | `GBufferFragOutput` | `Varyings input` | [`<URP>/Shaders/Terrain/TerrainDetailLit.shader`](/ide/) | [162](/ide/#code) |
| [`Frag`](/ide/) | `half4` | `Varyings IN` | [`<URP>/Shaders/Terrain/TerrainLitBasemapGen.shader`](/ide/) | [81](/ide/#code) |
| [`Frag`](/ide/) | `half4` | `Varyings IN` | [`<URP>/Shaders/Terrain/TerrainLitBasemapGen.shader`](/ide/) | [161](/ide/#code) |
| [`Frag`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/Utils/FogDeferred.hlsl`](/ide/) | [36](/ide/#code) |
| [`Frag`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/XR/XRMotionVector.shader`](/ide/) | [81](/ide/#code) |
| [`Frag`](/ide/) | `float4` | `` | [`<URP>/Shaders/XR/XROcclusionMesh.shader`](/ide/) | [48](/ide/#code) |
| [`frag_point`](/ide/) | `FragmentOutput` | `Varyings i, PerLight2D light` | [`<URP>/Shaders/2D/Light2D.shader`](/ide/) | [184](/ide/#code) |
| [`frag_shape`](/ide/) | `FragmentOutput` | `Varyings i, PerLight2D light` | [`<URP>/Shaders/2D/Light2D.shader`](/ide/) | [150](/ide/#code) |
| [`FragBilateralAfterOpaque`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/Utils/ScreenSpaceAmbientOcclusion.shader`](/ide/) | [108](/ide/#code) |
| [`FragBilinear`](/ide/) | `float4` | `Varyings input` | [`<URP>/Shaders/XR/XRMirrorView.hlsl`](/ide/) | [48](/ide/#code) |
| [`FragBlend`](/ide/) | `float4` | `VaryingsBlend input` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasingBridge.hlsl`](/ide/) | [99](/ide/#code) |
| [`FragBlitHDR`](/ide/) | `float4` | `Varyings input, SamplerState s` | [`<URP>/Shaders/Utils/BlitHDROverlay.shader`](/ide/) | [41](/ide/#code) |
| [`FragBlur`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/BokehDepthOfField.shader`](/ide/) | [146](/ide/#code) |
| [`FragBlurH`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/Bloom.shader`](/ide/) | [120](/ide/#code) |
| [`FragBlurH`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/GaussianDepthOfField.shader`](/ide/) | [178](/ide/#code) |
| [`FragBlurV`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/Bloom.shader`](/ide/) | [144](/ide/#code) |
| [`FragBlurV`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/GaussianDepthOfField.shader`](/ide/) | [183](/ide/#code) |
| [`FragBoxDownsample`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/Utils/Sampling.shader`](/ide/) | [27](/ide/#code) |
| [`FragCMB`](/ide/) | `half4` | `VaryingsCMB input` | [`<URP>/Shaders/PostProcessing/CameraMotionBlur.shader`](/ide/) | [150](/ide/#code) |
| [`FragCMB`](/ide/) | `half4` | `VaryingsCMB input` | [`<URP>/Shaders/PostProcessing/CameraMotionBlur.shader`](/ide/) | [164](/ide/#code) |
| [`FragCMB`](/ide/) | `half4` | `VaryingsCMB input` | [`<URP>/Shaders/PostProcessing/CameraMotionBlur.shader`](/ide/) | [178](/ide/#code) |
| [`FragCMB`](/ide/) | `half4` | `VaryingsCMB input` | [`<URP>/Shaders/PostProcessing/CameraMotionBlur.shader`](/ide/) | [192](/ide/#code) |
| [`FragCMB`](/ide/) | `half4` | `VaryingsCMB input` | [`<URP>/Shaders/PostProcessing/CameraMotionBlur.shader`](/ide/) | [206](/ide/#code) |
| [`FragCMB`](/ide/) | `half4` | `VaryingsCMB input` | [`<URP>/Shaders/PostProcessing/CameraMotionBlur.shader`](/ide/) | [220](/ide/#code) |
| [`FragCoC`](/ide/) | `half` | `Varyings input` | [`<URP>/Shaders/PostProcessing/BokehDepthOfField.shader`](/ide/) | [32](/ide/#code) |
| [`FragCoC`](/ide/) | `half` | `Varyings input` | [`<URP>/Shaders/PostProcessing/GaussianDepthOfField.shader`](/ide/) | [64](/ide/#code) |
| [`FragComposite`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/BokehDepthOfField.shader`](/ide/) | [194](/ide/#code) |
| [`FragComposite`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/GaussianDepthOfField.shader`](/ide/) | [188](/ide/#code) |
| [`FragDualDownsample`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/Bloom.shader`](/ide/) | [204](/ide/#code) |
| [`FragDualUpsample`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/Bloom.shader`](/ide/) | [221](/ide/#code) |
| [`FragEASU`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/EdgeAdaptiveSpatialUpsampling.shader`](/ide/) | [16](/ide/#code) |
| [`FragEdge`](/ide/) | `float4` | `VaryingsEdge input` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasingBridge.hlsl`](/ide/) | [65](/ide/#code) |
| [`FragFinalPost`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/FinalPost.shader`](/ide/) | [61](/ide/#code) |
| [`FragGaussianAfterOpaque`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/Utils/ScreenSpaceAmbientOcclusion.shader`](/ide/) | [165](/ide/#code) |
| [`FragKawase`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/Bloom.shader`](/ide/) | [184](/ide/#code) |
| [`FragKawaseAfterOpaque`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/Utils/ScreenSpaceAmbientOcclusion.shader`](/ide/) | [209](/ide/#code) |
| [`FragLutBuilderHdr`](/ide/) | `float4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/LutBuilderHdr.shader`](/ide/) | [223](/ide/#code) |
| [`FragLutBuilderLdr`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/LutBuilderLdr.shader`](/ide/) | [41](/ide/#code) |
| [`Fragment`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/Utils/Blit.shader`](/ide/) | [29](/ide/#code) |
| [`Fragment`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/Utils/ScreenSpaceShadows.shader`](/ide/) | [19](/ide/#code) |
| [`FragmentURPBlit`](/ide/) | `half4` | `Varyings input, SamplerState blitsampler` | [`<URP>/Shaders/Utils/CoreBlit.shader`](/ide/) | [17](/ide/#code) |
| [`FragmentURPBlitBilinearSampler`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/Utils/BlitHDROverlay.shader`](/ide/) | [88](/ide/#code) |
| [`FragmentURPBlitBilinearSampler`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/Utils/CoreBlit.shader`](/ide/) | [339](/ide/#code) |
| [`FragmentURPBlitHDR`](/ide/) | `half4` | `Varyings input, SamplerState blitsampler` | [`<URP>/Shaders/Utils/BlitHDROverlay.shader`](/ide/) | [56](/ide/#code) |
| [`FragmentURPBlitPointSampler`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/Utils/BlitHDROverlay.shader`](/ide/) | [106](/ide/#code) |
| [`FragmentURPBlitPointSampler`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/Utils/CoreBlit.shader`](/ide/) | [358](/ide/#code) |
| [`FragNeighbor`](/ide/) | `float4` | `VaryingsNeighbor input` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasingBridge.hlsl`](/ide/) | [132](/ide/#code) |
| [`FragPaniniProjection`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/PaniniProjection.shader`](/ide/) | [95](/ide/#code) |
| [`fragParticleSceneClip`](/ide/) | `void` | `VaryingsParticle input` | [`<URP>/Shaders/Particles/ParticlesEditorPass.hlsl`](/ide/) | [39](/ide/#code) |
| [`fragParticleSceneHighlight`](/ide/) | `half4` | `VaryingsParticle input` | [`<URP>/Shaders/Particles/ParticlesEditorPass.hlsl`](/ide/) | [60](/ide/#code) |
| [`fragParticleScenePicking`](/ide/) | `half4` | `VaryingsParticle input` | [`<URP>/Shaders/Particles/ParticlesEditorPass.hlsl`](/ide/) | [66](/ide/#code) |
| [`fragParticleUnlit`](/ide/) | `half4` | `VaryingsParticle input` | [`<URP>/Shaders/Particles/ParticlesUnlitForwardPass.hlsl`](/ide/) | [138](/ide/#code) |
| [`FragPostBlur`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/BokehDepthOfField.shader`](/ide/) | [179](/ide/#code) |
| [`FragPrefilter`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/Bloom.shader`](/ide/) | [67](/ide/#code) |
| [`FragPrefilter`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/BokehDepthOfField.shader`](/ide/) | [47](/ide/#code) |
| [`FragPrefilter`](/ide/) | `PrefilterOutput` | `Varyings input` | [`<URP>/Shaders/PostProcessing/GaussianDepthOfField.shader`](/ide/) | [81](/ide/#code) |
| [`FragScalingSetup`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/ScalingSetup.shader`](/ide/) | [23](/ide/#code) |
| [`FragSSAOOnly`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/Utils/StencilDeferred.hlsl`](/ide/) | [335](/ide/#code) |
| [`FragStopNaN`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/StopNaN.shader`](/ide/) | [11](/ide/#code) |
| [`FragUberPost`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/UberPost.shader`](/ide/) | [149](/ide/#code) |
| [`FragUpsample`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/Bloom.shader`](/ide/) | [177](/ide/#code) |
| [`FragWhite`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/Utils/StencilDeferred.hlsl`](/ide/) | [94](/ide/#code) |
| [`FryHuePreserving`](/ide/) | `float3` | `float3 input, float minNits, float maxNits, float hueShift, int mode` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [688](/ide/#code) |
| [`FunctionName`](/ide/) | `float` | `float Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [55](/ide/#code) |
| [`FunctionName`](/ide/) | `uint` | `uint Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [56](/ide/#code) |
| [`FunctionName`](/ide/) | `int` | `int Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [57](/ide/#code) |
| [`FunctionName`](/ide/) | `float` | `float Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [60](/ide/#code) |
| [`FunctionName`](/ide/) | `float2` | `float2 Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [61](/ide/#code) |
| [`FunctionName`](/ide/) | `float3` | `float3 Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [62](/ide/#code) |
| [`FunctionName`](/ide/) | `float4` | `float4 Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [63](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float` | `min16float Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [66](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float2` | `min16float2 Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [67](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float3` | `min16float3 Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [68](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float4` | `min16float4 Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [69](/ide/#code) |
| [`FunctionName`](/ide/) | `float` | `float Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [70](/ide/#code) |
| [`FunctionName`](/ide/) | `float2` | `float2 Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [71](/ide/#code) |
| [`FunctionName`](/ide/) | `float3` | `float3 Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [72](/ide/#code) |
| [`FunctionName`](/ide/) | `float4` | `float4 Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [73](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float` | `min16float Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [76](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float2` | `min16float2 Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [77](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float3` | `min16float3 Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [78](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float4` | `min16float4 Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [79](/ide/#code) |
| [`FunctionName`](/ide/) | `int` | `int Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [82](/ide/#code) |
| [`FunctionName`](/ide/) | `int2` | `int2 Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [83](/ide/#code) |
| [`FunctionName`](/ide/) | `int3` | `int3 Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [84](/ide/#code) |
| [`FunctionName`](/ide/) | `int4` | `int4 Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [85](/ide/#code) |
| [`FunctionName`](/ide/) | `uint` | `uint Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [86](/ide/#code) |
| [`FunctionName`](/ide/) | `uint2` | `uint2 Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [87](/ide/#code) |
| [`FunctionName`](/ide/) | `uint3` | `uint3 Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [88](/ide/#code) |
| [`FunctionName`](/ide/) | `uint4` | `uint4 Parameter1` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [89](/ide/#code) |
| [`FunctionName`](/ide/) | `float` | `float Parameter1, float Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [92](/ide/#code) |
| [`FunctionName`](/ide/) | `float2` | `float2 Parameter1, float2 Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [93](/ide/#code) |
| [`FunctionName`](/ide/) | `float3` | `float3 Parameter1, float3 Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [94](/ide/#code) |
| [`FunctionName`](/ide/) | `float4` | `float4 Parameter1, float4 Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [95](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float` | `min16float Parameter1, min16float Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [98](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float2` | `min16float2 Parameter1, min16float2 Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [99](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float3` | `min16float3 Parameter1, min16float3 Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [100](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float4` | `min16float4 Parameter1, min16float4 Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [101](/ide/#code) |
| [`FunctionName`](/ide/) | `float` | `float Parameter1, float Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [102](/ide/#code) |
| [`FunctionName`](/ide/) | `float2` | `float2 Parameter1, float2 Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [103](/ide/#code) |
| [`FunctionName`](/ide/) | `float3` | `float3 Parameter1, float3 Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [104](/ide/#code) |
| [`FunctionName`](/ide/) | `float4` | `float4 Parameter1, float4 Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [105](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float` | `min16float Parameter1, min16float Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [108](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float2` | `min16float2 Parameter1, min16float2 Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [109](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float3` | `min16float3 Parameter1, min16float3 Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [110](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float4` | `min16float4 Parameter1, min16float4 Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [111](/ide/#code) |
| [`FunctionName`](/ide/) | `int` | `int Parameter1, int Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [114](/ide/#code) |
| [`FunctionName`](/ide/) | `int2` | `int2 Parameter1, int2 Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [115](/ide/#code) |
| [`FunctionName`](/ide/) | `int3` | `int3 Parameter1, int3 Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [116](/ide/#code) |
| [`FunctionName`](/ide/) | `int4` | `int4 Parameter1, int4 Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [117](/ide/#code) |
| [`FunctionName`](/ide/) | `uint` | `uint Parameter1, uint Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [118](/ide/#code) |
| [`FunctionName`](/ide/) | `uint2` | `uint2 Parameter1, uint2 Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [119](/ide/#code) |
| [`FunctionName`](/ide/) | `uint3` | `uint3 Parameter1, uint3 Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [120](/ide/#code) |
| [`FunctionName`](/ide/) | `uint4` | `uint4 Parameter1, uint4 Parameter2` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [121](/ide/#code) |
| [`FunctionName`](/ide/) | `float` | `float Parameter1, float Parameter2, float Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [124](/ide/#code) |
| [`FunctionName`](/ide/) | `float2` | `float2 Parameter1, float2 Parameter2, float2 Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [125](/ide/#code) |
| [`FunctionName`](/ide/) | `float3` | `float3 Parameter1, float3 Parameter2, float3 Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [126](/ide/#code) |
| [`FunctionName`](/ide/) | `float4` | `float4 Parameter1, float4 Parameter2, float4 Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [127](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float` | `min16float Parameter1, min16float Parameter2, min16float Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [130](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float2` | `min16float2 Parameter1, min16float2 Parameter2, min16float2 Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [131](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float3` | `min16float3 Parameter1, min16float3 Parameter2, min16float3 Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [132](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float4` | `min16float4 Parameter1, min16float4 Parameter2, min16float4 Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [133](/ide/#code) |
| [`FunctionName`](/ide/) | `float` | `float Parameter1, float Parameter2, float Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [134](/ide/#code) |
| [`FunctionName`](/ide/) | `float2` | `float2 Parameter1, float2 Parameter2, float2 Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [135](/ide/#code) |
| [`FunctionName`](/ide/) | `float3` | `float3 Parameter1, float3 Parameter2, float3 Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [136](/ide/#code) |
| [`FunctionName`](/ide/) | `float4` | `float4 Parameter1, float4 Parameter2, float4 Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [137](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float` | `min16float Parameter1, min16float Parameter2, min16float Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [140](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float2` | `min16float2 Parameter1, min16float2 Parameter2, min16float2 Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [141](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float3` | `min16float3 Parameter1, min16float3 Parameter2, min16float3 Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [142](/ide/#code) |
| [`FunctionName`](/ide/) | `min16float4` | `min16float4 Parameter1, min16float4 Parameter2, min16float4 Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [143](/ide/#code) |
| [`FunctionName`](/ide/) | `int` | `int Parameter1, int Parameter2, int Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [146](/ide/#code) |
| [`FunctionName`](/ide/) | `int2` | `int2 Parameter1, int2 Parameter2, int2 Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [147](/ide/#code) |
| [`FunctionName`](/ide/) | `int3` | `int3 Parameter1, int3 Parameter2, int3 Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [148](/ide/#code) |
| [`FunctionName`](/ide/) | `int4` | `int4 Parameter1, int4 Parameter2, int4 Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [149](/ide/#code) |
| [`FunctionName`](/ide/) | `uint` | `uint Parameter1, uint Parameter2, uint Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [150](/ide/#code) |
| [`FunctionName`](/ide/) | `uint2` | `uint2 Parameter1, uint2 Parameter2, uint2 Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [151](/ide/#code) |
| [`FunctionName`](/ide/) | `uint3` | `uint3 Parameter1, uint3 Parameter2, uint3 Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [152](/ide/#code) |
| [`FunctionName`](/ide/) | `uint4` | `uint4 Parameter1, uint4 Parameter2, uint4 Parameter3` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [153](/ide/#code) |
| [`FunctionName`](/ide/) | `void` | `inout min16float a, inout min16float b` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [156](/ide/#code) |
| [`FunctionName`](/ide/) | `void` | `inout min16float2 a, inout min16float2 b` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [157](/ide/#code) |
| [`FunctionName`](/ide/) | `void` | `inout min16float3 a, inout min16float3 b` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [158](/ide/#code) |
| [`FunctionName`](/ide/) | `void` | `inout min16float4 a, inout min16float4 b` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [159](/ide/#code) |
| [`FunctionName`](/ide/) | `void` | `inout float a, inout float b` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [160](/ide/#code) |
| [`FunctionName`](/ide/) | `void` | `inout float2 a, inout float2 b` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [161](/ide/#code) |
| [`FunctionName`](/ide/) | `void` | `inout float3 a, inout float3 b` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [162](/ide/#code) |
| [`FunctionName`](/ide/) | `void` | `inout float4 a, inout float4 b` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [163](/ide/#code) |
| [`FunctionName`](/ide/) | `void` | `inout int a, inout int b` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [164](/ide/#code) |
| [`FunctionName`](/ide/) | `void` | `inout int2 a, inout int2 b` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [165](/ide/#code) |
| [`FunctionName`](/ide/) | `void` | `inout int3 a, inout int3 b` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [166](/ide/#code) |
| [`FunctionName`](/ide/) | `void` | `inout int4 a, inout int4 b` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [167](/ide/#code) |
| [`FunctionName`](/ide/) | `void` | `inout uint a, inout uint b` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [168](/ide/#code) |
| [`FunctionName`](/ide/) | `void` | `inout uint2 a, inout uint2 b` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [169](/ide/#code) |
| [`FunctionName`](/ide/) | `void` | `inout uint3 a, inout uint3 b` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [170](/ide/#code) |
| [`FunctionName`](/ide/) | `void` | `inout uint4 a, inout uint4 b` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [171](/ide/#code) |
| [`FunctionName`](/ide/) | `void` | `inout bool a, inout bool b` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [172](/ide/#code) |
| [`FunctionName`](/ide/) | `void` | `inout bool2 a, inout bool2 b` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [173](/ide/#code) |
| [`FunctionName`](/ide/) | `void` | `inout bool3 a, inout bool3 b` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [174](/ide/#code) |
| [`FunctionName`](/ide/) | `void` | `inout bool4 a, inout bool4 b` | [`<CORE>/ShaderLibrary/Macros.hlsl`](/ide/) | [175](/ide/#code) |
| [`FxaaLuma`](/ide/) | `FxaaFloat` | `FxaaFloat4 rgba` | [`<URP>/Shaders/PostProcessing/FXAA3_11.hlsl`](/ide/) | [740](/ide/#code) |
| [`FxaaLuma`](/ide/) | `FxaaFloat` | `FxaaFloat4 rgba` | [`<URP>/Shaders/PostProcessing/FXAA3_11.hlsl`](/ide/) | [754](/ide/#code) |
| [`FxaaPixelShader`](/ide/) | `FxaaFloat4` | `// // Use noperspective interpolation here (turn off perspective interpolation). // {xy} = center of pixel FxaaFloat2 pos, // // Reuse the center sample as it's already available // {rgb_} = the color of the center pixel (alpha won't be used) FxaaFloat4 rgbyM, // // Used only for FXAA Console, and not used on the 360 version. // Use noperspective interpolation here (turn off perspective interpolation). // {xy__} = upper left of pixel // {__zw} = lower right of pixel FxaaFloat4 fxaaConsolePosPos, // // Input color texture. // {rgb_} = color in linear or perceptual color space // if (FXAA_GREEN_AS_LUMA == 0) // {___a} = luma in perceptual color space (not linear) FxaaTex tex, // // Only used on the optimized 360 version of FXAA Console. // For everything but 360, just use the same input here as for "tex". // For 360, same texture, just alias with a 2nd sampler. // This sampler needs to have an exponent bias of -1. FxaaTex fxaaConsole360TexExpBiasNegOne, // // Only used on the optimized 360 version of FXAA Console. // For everything but 360, just use the same input here as for "tex". // For 360, same texture, just alias with a 3nd sampler. // This sampler needs to have an exponent bias of -2. FxaaTex fxaaConsole360TexExpBiasNegTwo, // // Only used on FXAA Quality. // This must be from a constant/uniform. // {x_} = 1.0/screenWidthInPixels // {_y} = 1.0/screenHeightInPixels FxaaFloat2 fxaaQualityRcpFrame, // // Only used on FXAA Console. // This must be from a constant/uniform. // This effects sub-pixel AA quality and inversely sharpness. // Where N ranges between, // N = 0.50 (default) // N = 0.33 (sharper) // {x___} = -N/screenWidthInPixels // {_y__} = -N/screenHeightInPixels // {__z_} = N/screenWidthInPixels // {___w} = N/screenHeightInPixels FxaaFloat4 fxaaConsoleRcpFrameOpt, // // Only used on FXAA Console. // Not used on 360, but used on PS3 and PC. // This must be from a constant/uniform. // {x___} = -2.0/screenWidthInPixels // {_y__} = -2.0/screenHeightInPixels // {__z_} = 2.0/screenWidthInPixels // {___w} = 2.0/screenHeightInPixels FxaaFloat4 fxaaConsoleRcpFrameOpt2, // // Only used on FXAA Console. // Only used on 360 in place of fxaaConsoleRcpFrameOpt2. // This must be from a constant/uniform. // {x___} = 8.0/screenWidthInPixels // {_y__} = 8.0/screenHeightInPixels // {__z_} = -4.0/screenWidthInPixels // {___w} = -4.0/screenHeightInPixels FxaaFloat4 fxaaConsole360RcpFrameOpt2, // // Only used on FXAA Quality. // This used to be the FXAA_QUALITY__SUBPIX define. // It is here now to allow easier tuning. // Choose the amount of sub-pixel aliasing removal. // This can effect sharpness. // 1.00 - upper limit (softer) // 0.75 - default amount of filtering // 0.50 - lower limit (sharper, less sub-pixel aliasing removal) // 0.25 - almost off // 0.00 - completely off FxaaFloat fxaaQualitySubpix, // // Only used on FXAA Quality. // This used to be the FXAA_QUALITY__EDGE_THRESHOLD define. // It is here now to allow easier tuning. // The minimum amount of local contrast required to apply algorithm. // 0.333 - too little (faster) // 0.250 - low quality // 0.166 - default // 0.125 - high quality // 0.063 - overkill (slower) FxaaFloat fxaaQualityEdgeThreshold, // // Only used on FXAA Quality. // This used to be the FXAA_QUALITY__EDGE_THRESHOLD_MIN define. // It is here now to allow easier tuning. // Trims the algorithm from processing darks. // 0.0833 - upper limit (default, the start of visible unfiltered edges) // 0.0625 - high quality (faster) // 0.0312 - visible limit (slower) // Special notes when using FXAA_GREEN_AS_LUMA, // Likely want to set this to zero. // As colors that are mostly not-green // will appear very dark in the green channel! // Tune by looking at mostly non-green content, // then start at zero and increase until aliasing is a problem. FxaaFloat fxaaQualityEdgeThresholdMin, // // Only used on FXAA Console. // This used to be the FXAA_CONSOLE__EDGE_SHARPNESS define. // It is here now to allow easier tuning. // This does not effect PS3, as this needs to be compiled in. // Use FXAA_CONSOLE__PS3_EDGE_SHARPNESS for PS3. // Due to the PS3 being ALU bound, // there are only three safe values here: 2 and 4 and 8. // These options use the shaders ability to a free *|/ by 2|4|8. // For all other platforms can be a non-power of two. // 8.0 is sharper (default!!!) // 4.0 is softer // 2.0 is really soft (good only for vector graphics inputs) FxaaFloat fxaaConsoleEdgeSharpness, // // Only used on FXAA Console. // This used to be the FXAA_CONSOLE__EDGE_THRESHOLD define. // It is here now to allow easier tuning. // This does not effect PS3, as this needs to be compiled in. // Use FXAA_CONSOLE__PS3_EDGE_THRESHOLD for PS3. // Due to the PS3 being ALU bound, // there are only two safe values here: 1/4 and 1/8. // These options use the shaders ability to a free *|/ by 2|4|8. // The console setting has a different mapping than the quality setting. // Other platforms can use other values. // 0.125 leaves less aliasing, but is softer (default!!!) // 0.25 leaves more aliasing, and is sharper FxaaFloat fxaaConsoleEdgeThreshold, // // Only used on FXAA Console. // This used to be the FXAA_CONSOLE__EDGE_THRESHOLD_MIN define. // It is here now to allow easier tuning. // Trims the algorithm from processing darks. // The console setting has a different mapping than the quality setting. // This only applies when FXAA_EARLY_EXIT is 1. // This does not apply to PS3, // PS3 was simplified to avoid more shader instructions. // 0.06 - faster but more aliasing in darks // 0.05 - default // 0.04 - slower and less aliasing in darks // Special notes when using FXAA_GREEN_AS_LUMA, // Likely want to set this to zero. // As colors that are mostly not-green // will appear very dark in the green channel! // Tune by looking at mostly non-green content, // then start at zero and increase until aliasing is a problem. FxaaFloat fxaaConsoleEdgeThresholdMin, // // Extra constants for 360 FXAA Console only. // Use zeros or anything else for other platforms. // These must be in physical constant registers and NOT immedates. // Immedates will result in compiler un-optimizing. // {xyzw} = float4(1.0, -1.0, 0.25, -0.25) FxaaFloat4 fxaaConsole360ConstDir, // // PaperWhite and 1/PaperWhite in nits when the input/output are in HDR range. FxaaFloat2 fxaaHDROutputPaperWhiteNits` | [`<URP>/Shaders/PostProcessing/FXAA3_11.hlsl`](/ide/) | [774](/ide/#code) |
| [`FxaaPixelShader`](/ide/) | `FxaaFloat4` | `// See FXAA Quality FxaaPixelShader() source for docs on Inputs! FxaaFloat2 pos, FxaaFloat4 rgbyM, FxaaFloat4 fxaaConsolePosPos, FxaaTex tex, FxaaTex fxaaConsole360TexExpBiasNegOne, FxaaTex fxaaConsole360TexExpBiasNegTwo, FxaaFloat2 fxaaQualityRcpFrame, FxaaFloat4 fxaaConsoleRcpFrameOpt, FxaaFloat4 fxaaConsoleRcpFrameOpt2, FxaaFloat4 fxaaConsole360RcpFrameOpt2, FxaaFloat fxaaQualitySubpix, FxaaFloat fxaaQualityEdgeThreshold, FxaaFloat fxaaQualityEdgeThresholdMin, FxaaFloat fxaaConsoleEdgeSharpness, FxaaFloat fxaaConsoleEdgeThreshold, FxaaFloat fxaaConsoleEdgeThresholdMin, FxaaFloat4 fxaaConsole360ConstDir, FxaaFloat2 fxaaHDROutputPaperWhiteNits` | [`<URP>/Shaders/PostProcessing/FXAA3_11.hlsl`](/ide/) | [1315](/ide/#code) |
| [`FxaaPixelShader`](/ide/) | `float4` | `// See FXAA Quality FxaaPixelShader() source for docs on Inputs! FxaaFloat2 pos, FxaaFloat4 fxaaConsolePosPos, FxaaTex tex, FxaaTex fxaaConsole360TexExpBiasNegOne, FxaaTex fxaaConsole360TexExpBiasNegTwo, FxaaFloat2 fxaaQualityRcpFrame, FxaaFloat4 fxaaConsoleRcpFrameOpt, FxaaFloat4 fxaaConsoleRcpFrameOpt2, FxaaFloat4 fxaaConsole360RcpFrameOpt2, FxaaFloat fxaaQualitySubpix, FxaaFloat fxaaQualityEdgeThreshold, FxaaFloat fxaaQualityEdgeThresholdMin, FxaaFloat fxaaConsoleEdgeSharpness, FxaaFloat fxaaConsoleEdgeThreshold, FxaaFloat fxaaConsoleEdgeThresholdMin, FxaaFloat4 fxaaConsole360ConstDir, FxaaFloat2 fxaaHDROutputPaperWhiteNits` | [`<URP>/Shaders/PostProcessing/FXAA3_11.hlsl`](/ide/) | [1440](/ide/#code) |
| [`FxaaPixelShader`](/ide/) | `half4` | `// See FXAA Quality FxaaPixelShader() source for docs on Inputs! FxaaFloat2 pos, FxaaFloat4 fxaaConsolePosPos, FxaaTex tex, FxaaTex fxaaConsole360TexExpBiasNegOne, FxaaTex fxaaConsole360TexExpBiasNegTwo, FxaaFloat2 fxaaQualityRcpFrame, FxaaFloat4 fxaaConsoleRcpFrameOpt, FxaaFloat4 fxaaConsoleRcpFrameOpt2, FxaaFloat4 fxaaConsole360RcpFrameOpt2, FxaaFloat fxaaQualitySubpix, FxaaFloat fxaaQualityEdgeThreshold, FxaaFloat fxaaQualityEdgeThresholdMin, FxaaFloat fxaaConsoleEdgeSharpness, FxaaFloat fxaaConsoleEdgeThreshold, FxaaFloat fxaaConsoleEdgeThresholdMin, FxaaFloat4 fxaaConsole360ConstDir, FxaaFloat2 fxaaHDROutputPaperWhiteNits` | [`<URP>/Shaders/PostProcessing/FXAA3_11.hlsl`](/ide/) | [1680](/ide/#code) |
| [`FxaaPixelShader`](/ide/) | `half4` | `// See FXAA Quality FxaaPixelShader() source for docs on Inputs! FxaaFloat2 pos, FxaaFloat4 fxaaConsolePosPos, FxaaTex tex, FxaaTex fxaaConsole360TexExpBiasNegOne, FxaaTex fxaaConsole360TexExpBiasNegTwo, FxaaFloat2 fxaaQualityRcpFrame, FxaaFloat4 fxaaConsoleRcpFrameOpt, FxaaFloat4 fxaaConsoleRcpFrameOpt2, FxaaFloat4 fxaaConsole360RcpFrameOpt2, FxaaFloat fxaaQualitySubpix, FxaaFloat fxaaQualityEdgeThreshold, FxaaFloat fxaaQualityEdgeThresholdMin, FxaaFloat fxaaConsoleEdgeSharpness, FxaaFloat fxaaConsoleEdgeThreshold, FxaaFloat fxaaConsoleEdgeThresholdMin, FxaaFloat4 fxaaConsole360ConstDir, FxaaFloat2 fxaaHDROutputPaperWhiteNits` | [`<URP>/Shaders/PostProcessing/FXAA3_11.hlsl`](/ide/) | [1985](/ide/#code) |
| [`G_CookTorrance`](/ide/) | `real` | `real NdotH, real NdotV, real NdotL, real HdotV` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [628](/ide/#code) |
| [`G_MaskingSmithGGX`](/ide/) | `real` | `real NdotV, real roughness` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [211](/ide/#code) |
| [`Gamma20ToLinear`](/ide/) | `real` | `real c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [15](/ide/#code) |
| [`Gamma20ToLinear`](/ide/) | `real3` | `real3 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [20](/ide/#code) |
| [`Gamma20ToLinear`](/ide/) | `real4` | `real4 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [25](/ide/#code) |
| [`Gamma22ToLinear`](/ide/) | `real` | `real c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [46](/ide/#code) |
| [`Gamma22ToLinear`](/ide/) | `real3` | `real3 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [51](/ide/#code) |
| [`Gamma22ToLinear`](/ide/) | `real4` | `real4 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [56](/ide/#code) |
| [`GatherDiffuseGIData`](/ide/) | `void` | `float3 positionWS, float3 normalWS, float4 tangentWS, inout half4 diffuseGIData0, inout half4 diffuseGIData1, inout half4 diffuseGIData2` | [`<URP>/ShaderLibrary/SixWayLighting.hlsl`](/ide/) | [49](/ide/#code) |
| [`GatherSample`](/ide/) | `half4` | `half sampleNumber, half2 velocity, half invSampleCount, float2 centerUV, half randomVal, half velocitySign` | [`<URP>/Shaders/PostProcessing/CameraMotionBlur.shader`](/ide/) | [93](/ide/#code) |
| [`GaussianBlur`](/ide/) | `half` | `half2 uv, half2 pixelOffset` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [543](/ide/#code) |
| [`GBufferDataToBRDFData`](/ide/) | `BRDFData` | `GBufferData gBufferData` | [`<URP>/ShaderLibrary/GBufferInput.hlsl`](/ide/) | [149](/ide/#code) |
| [`GBufferDataToSurfaceData`](/ide/) | `SurfaceData` | `GBufferData gBufferData` | [`<URP>/ShaderLibrary/GBufferInput.hlsl`](/ide/) | [133](/ide/#code) |
| [`GenerateHashedRandomFloat`](/ide/) | `float` | `uint x` | [`<CORE>/ShaderLibrary/Random.hlsl`](/ide/) | [62](/ide/#code) |
| [`GenerateHashedRandomFloat`](/ide/) | `float` | `uint2 v` | [`<CORE>/ShaderLibrary/Random.hlsl`](/ide/) | [67](/ide/#code) |
| [`GenerateHashedRandomFloat`](/ide/) | `float` | `uint3 v` | [`<CORE>/ShaderLibrary/Random.hlsl`](/ide/) | [72](/ide/#code) |
| [`GenerateHashedRandomFloat`](/ide/) | `float` | `uint4 v` | [`<CORE>/ShaderLibrary/Random.hlsl`](/ide/) | [77](/ide/#code) |
| [`GenLUT`](/ide/) | `void` | `uint groupThreadIndex` | [`<CORE>/ShaderLibrary/Coverage.hlsl`](/ide/) | [189](/ide/#code) |
| [`geom`](/ide/) | `void` | `triangle v2g i[3], inout TriangleStream<g2f> triangleStream` | [`<URP>/Shaders/SpatialMappingWireframe.shader`](/ide/) | [70](/ide/#code) |
| [`GeometricNormalFiltering`](/ide/) | `float` | `float perceptualSmoothness, float3 geometricNormalWS, float screenSpaceVariance, float threshold` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [218](/ide/#code) |
| [`GeometricNormalVariance`](/ide/) | `float` | `float3 geometricNormalWS, float screenSpaceVariance` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [209](/ide/#code) |
| [`GetAbsolutePositionWS`](/ide/) | `float3` | `float3 positionRWS` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [54](/ide/#code) |
| [`GetAdditionalLight`](/ide/) | `Light` | `uint i, float3 positionWS` | [`<URP>/ShaderLibrary/RealtimeLights.hlsl`](/ide/) | [224](/ide/#code) |
| [`GetAdditionalLight`](/ide/) | `Light` | `uint i, float3 positionWS, half4 shadowMask` | [`<URP>/ShaderLibrary/RealtimeLights.hlsl`](/ide/) | [234](/ide/#code) |
| [`GetAdditionalLight`](/ide/) | `Light` | `uint i, InputData inputData, half4 shadowMask, AmbientOcclusionFactor aoFactor` | [`<URP>/ShaderLibrary/RealtimeLights.hlsl`](/ide/) | [257](/ide/#code) |
| [`GetAdditionalLightsCount`](/ide/) | `int` | `` | [`<URP>/ShaderLibrary/RealtimeLights.hlsl`](/ide/) | [271](/ide/#code) |
| [`GetAdditionalLightShadowFade`](/ide/) | `half` | `float3 positionWS` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [443](/ide/#code) |
| [`GetAdditionalLightShadowParams`](/ide/) | `half4` | `int lightIndex` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [197](/ide/#code) |
| [`GetAdditionalLightShadowSamplingData`](/ide/) | `ShadowSamplingData` | `int index` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [166](/ide/#code) |
| [`GetAdditionalLightShadowStrenth`](/ide/) | `half` | `int lightIndex` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [593](/ide/#code) |
| [`GetAdditionalPerObjectLight`](/ide/) | `Light` | `int perObjectLightIndex, float3 positionWS` | [`<URP>/ShaderLibrary/RealtimeLights.hlsl`](/ide/) | [137](/ide/#code) |
| [`GetAnisotropicModifiedNormal`](/ide/) | `real3` | `real3 grainDir, real3 N, real3 V, real anisotropy` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [81](/ide/#code) |
| [`GetBarycentricCoord`](/ide/) | `float3` | `float2 p, float2 a, float2 b, float2 c` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [424](/ide/#code) |
| [`GetBoundaryPoint`](/ide/) | `float2` | `uint i` | [`<CORE>/ShaderLibrary/Coverage.hlsl`](/ide/) | [296](/ide/#code) |
| [`GetBSDFAngle`](/ide/) | `void` | `real3 V, real3 L, real NdotL, real NdotV, out real LdotV, out real NdotH, out real LdotH, out real invLenLV` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [449](/ide/#code) |
| [`GetCameraPositionWS`](/ide/) | `float3` | `` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [54](/ide/#code) |
| [`GetCameraRelativePositionWS`](/ide/) | `float3` | `float3 positionWS` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [63](/ide/#code) |
| [`GetCameraVelocity`](/ide/) | `half2` | `float4 uv` | [`<URP>/Shaders/PostProcessing/CameraMotionBlur.shader`](/ide/) | [69](/ide/#code) |
| [`GetColorCodeFunction`](/ide/) | `real3` | `real value, real4 threshold` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [277](/ide/#code) |
| [`GetConstantBuffer`](/ide/) | `GraniteTilesetConstantBuffer` | `GraniteStreamingTextureConstantBuffer textureParamBlock` | [`<CORE>/ShaderLibrary/TextureStack.hlsl`](/ide/) | [200](/ide/#code) |
| [`GetCornetteShanksPhaseFunction`](/ide/) | `void` | `out float3 zh, float anisotropy` | [`<CORE>/ShaderLibrary/SphericalHarmonics.hlsl`](/ide/) | [160](/ide/#code) |
| [`GetCurrentExposureMultiplier`](/ide/) | `float` | `` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [619](/ide/#code) |
| [`GetCurrentViewPosition`](/ide/) | `float3` | `` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [70](/ide/#code) |
| [`GetDebugColor`](/ide/) | `half3` | `uint index` | [`<URP>/ShaderLibrary/Debug/DebuggingCommon.hlsl`](/ide/) | [59](/ide/#code) |
| [`GetDebugMipColor`](/ide/) | `float3` | `float3 originalColor, float4 texelSize, float2 uv` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [164](/ide/#code) |
| [`GetDebugMipColorIncludingMipReduction`](/ide/) | `float3` | `float3 originalColor, uint mipCount, float4 texelSize, float2 uv, float4 mipInfo` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [382](/ide/#code) |
| [`GetDebugMipCountColor`](/ide/) | `float3` | `uint mipCount, out bool needsHatching` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [173](/ide/#code) |
| [`GetDebugMipCountHatchingColor`](/ide/) | `float3` | `uint mipCount` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [203](/ide/#code) |
| [`GetDebugMipPriorityColor`](/ide/) | `float3` | `float value` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [334](/ide/#code) |
| [`GetDebugMipRatioColor`](/ide/) | `float3` | `float value` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [144](/ide/#code) |
| [`GetDebugMipRecentlyUpdatedColor`](/ide/) | `float3` | `float value` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [355](/ide/#code) |
| [`GetDebugPerMaterialStreamingStatusColor`](/ide/) | `float3` | `float4 streamInfo, out bool needsHatching` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [298](/ide/#code) |
| [`GetDebugStreamingMipColor`](/ide/) | `float3` | `uint mipCount, float4 mipInfo, float4 streamInfo, out bool needsHatching` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [217](/ide/#code) |
| [`GetDebugStreamingPriorityColor`](/ide/) | `float3` | `float4 streamInfo` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [345](/ide/#code) |
| [`GetDebugStreamingRecentlyUpdatedColor`](/ide/) | `float3` | `float currentTime, float cooldownTime, bool perMaterial, float4 streamInfo` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [361](/ide/#code) |
| [`GetDebugStreamingStatusColor`](/ide/) | `float3` | `float4 streamInfo, out bool needsHatching` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [265](/ide/#code) |
| [`GetDistanceBasedTessFactor`](/ide/) | `real3` | `real3 p0, real3 p1, real3 p2, real3 cameraPosWS, real tessMinDist, real tessMaxDist` | [`<CORE>/ShaderLibrary/Tessellation.hlsl`](/ide/) | [35](/ide/#code) |
| [`GetDOTSIndirectVisibleIndex`](/ide/) | `uint` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [244](/ide/#code) |
| [`GetDOTSInstanceCrossfadeSnorm8`](/ide/) | `int` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [338](/ide/#code) |
| [`GetDOTSInstanceIndex`](/ide/) | `uint` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [249](/ide/#code) |
| [`GetFullScreenTriangleTexCoord`](/ide/) | `float2` | `uint vertexID` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1604](/ide/#code) |
| [`GetFullScreenTriangleVertexPosition`](/ide/) | `float4` | `uint vertexID, float z = UNITY_NEAR_CLIP_VALUE` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1613](/ide/#code) |
| [`GetGGXAnisotropicModifiedNormalAndRoughness`](/ide/) | `void` | `real3 bitangentWS, real3 tangentWS, real3 N, real3 V, real anisotropy, real perceptualRoughness, out real3 iblN, out real iblPerceptualRoughness` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [92](/ide/#code) |
| [`GetHatchedColor`](/ide/) | `void` | `uint2 screenSpaceCoords, half4 hatchingColor, inout half4 debugColor` | [`<URP>/ShaderLibrary/Debug/DebuggingCommon.hlsl`](/ide/) | [159](/ide/#code) |
| [`GetHatchedColor`](/ide/) | `void` | `uint2 screenSpaceCoords, inout half4 debugColor` | [`<URP>/ShaderLibrary/Debug/DebuggingCommon.hlsl`](/ide/) | [167](/ide/#code) |
| [`GetHorizonOcclusion`](/ide/) | `real` | `real3 V, real3 normalWS, real3 vertexNormal, real horizonFade` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [270](/ide/#code) |
| [`GetIBLRuntimeFilterSampleCount`](/ide/) | `uint` | `uint mipLevel` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [394](/ide/#code) |
| [`GetIESTextureCoordinate`](/ide/) | `real2` | `real3x3 lightToWord, real3 L` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [250](/ide/#code) |
| [`GetIndexColor`](/ide/) | `real3` | `int index` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [39](/ide/#code) |
| [`getIorK2`](/ide/) | `real3` | `real3 f0, real3 n` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [172](/ide/#code) |
| [`GetIorN`](/ide/) | `real3` | `real3 f0, real3 edgeTint` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [166](/ide/#code) |
| [`GetLeftHandedViewSpaceMatrices`](/ide/) | `void` | `out float4x4 viewMatrix, out float4x4 projMatrix` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [144](/ide/#code) |
| [`GetLightCookieAtlasUVRect`](/ide/) | `float4` | `int lightIndex` | [`<URP>/ShaderLibrary/LightCookie/LightCookieInput.hlsl`](/ide/) | [49](/ide/#code) |
| [`GetLightCookieLightType`](/ide/) | `int` | `int lightIndex` | [`<URP>/ShaderLibrary/LightCookie/LightCookieInput.hlsl`](/ide/) | [58](/ide/#code) |
| [`GetLightCookieWorldToLightMatrix`](/ide/) | `float4x4` | `int lightIndex` | [`<URP>/ShaderLibrary/LightCookie/LightCookieInput.hlsl`](/ide/) | [40](/ide/#code) |
| [`GetLinearEyeDepth`](/ide/) | `float` | `float rawDepth` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [224](/ide/#code) |
| [`GetLinearToSRGB`](/ide/) | `real3` | `real3 c` | [`<URP>/Shaders/PostProcessing/Common.hlsl`](/ide/) | [69](/ide/#code) |
| [`GetLinearToSRGB`](/ide/) | `real4` | `real4 c` | [`<URP>/Shaders/PostProcessing/Common.hlsl`](/ide/) | [78](/ide/#code) |
| [`GetLocalFrame`](/ide/) | `real3x3` | `real3 localZ` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [501](/ide/#code) |
| [`GetLocalFrame`](/ide/) | `real3x3` | `real3 localZ, real3 localX` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [522](/ide/#code) |
| [`GetLuma`](/ide/) | `float` | `float3 color` | [`<URP>/Shaders/PostProcessing/TemporalAA.hlsl`](/ide/) | [62](/ide/#code) |
| [`GetLuminance`](/ide/) | `half` | `half3 colorLinear` | [`<URP>/Shaders/PostProcessing/Common.hlsl`](/ide/) | [42](/ide/#code) |
| [`GetLutStripValue`](/ide/) | `float3` | `float2 uv, float4 params` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [501](/ide/#code) |
| [`GetMainLight`](/ide/) | `Light` | `` | [`<URP>/ShaderLibrary/RealtimeLights.hlsl`](/ide/) | [81](/ide/#code) |
| [`GetMainLight`](/ide/) | `Light` | `float4 shadowCoord` | [`<URP>/ShaderLibrary/RealtimeLights.hlsl`](/ide/) | [102](/ide/#code) |
| [`GetMainLight`](/ide/) | `Light` | `float4 shadowCoord, float3 positionWS, half4 shadowMask` | [`<URP>/ShaderLibrary/RealtimeLights.hlsl`](/ide/) | [109](/ide/#code) |
| [`GetMainLight`](/ide/) | `Light` | `InputData inputData, half4 shadowMask, AmbientOcclusionFactor aoFactor` | [`<URP>/ShaderLibrary/RealtimeLights.hlsl`](/ide/) | [122](/ide/#code) |
| [`GetMainLightShadowFade`](/ide/) | `half` | `float3 positionWS` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [434](/ide/#code) |
| [`GetMainLightShadowParams`](/ide/) | `half4` | `` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [186](/ide/#code) |
| [`GetMainLightShadowSamplingData`](/ide/) | `ShadowSamplingData` | `` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [151](/ide/#code) |
| [`GetMainLightShadowStrength`](/ide/) | `half` | `` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [587](/ide/#code) |
| [`GetMeshRenderingLayer`](/ide/) | `uint` | `` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [607](/ide/#code) |
| [`GetMipCount`](/ide/) | `uint` | `TEXTURE2D_PARAM(tex, smp)` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1043](/ide/#code) |
| [`GetMipLevelColor`](/ide/) | `float3` | `float2 uv, float4 texelSize` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [152](/ide/#code) |
| [`GetMipMapLevel`](/ide/) | `uint` | `float2 nonNormalizedUVCoordinate` | [`<URP>/ShaderLibrary/Debug/DebuggingCommon.hlsl`](/ide/) | [73](/ide/#code) |
| [`GetNormalizedScreenSpaceUV`](/ide/) | `float2` | `float2 positionCS` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [563](/ide/#code) |
| [`GetNormalizedScreenSpaceUV`](/ide/) | `float2` | `float4 positionCS` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [570](/ide/#code) |
| [`GetObjectSpaceNormalizeViewDir`](/ide/) | `half3` | `float3 positionOS` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [111](/ide/#code) |
| [`GetObjectToWorldMatrix`](/ide/) | `float4x4` | `` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [11](/ide/#code) |
| [`GetOddNegativeScale`](/ide/) | `real` | `` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [71](/ide/#code) |
| [`GetOrthoBasisViewNormal`](/ide/) | `real3x3` | `real3 V, real3 N, real unclampedNdotV, bool testSingularity = true` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [531](/ide/#code) |
| [`GetOverdrawColor`](/ide/) | `real3` | `real overdrawCount, real maxOverdrawCount` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [320](/ide/#code) |
| [`GetPackedAO`](/ide/) | `half` | `half4 p` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [154](/ide/#code) |
| [`GetPackedNormal`](/ide/) | `half3` | `half4 p` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [149](/ide/#code) |
| [`GetPackedVTFeedback`](/ide/) | `float4` | `float4 feedback` | [`<CORE>/ShaderLibrary/TextureStack.hlsl`](/ide/) | [298](/ide/#code) |
| [`GetParticleColor`](/ide/) | `half4` | `half4 color` | [`<URP>/ShaderLibrary/Particles.hlsl`](/ide/) | [172](/ide/#code) |
| [`GetParticleTexcoords`](/ide/) | `void` | `out float2 outputTexcoord, out float3 outputTexcoord2AndBlend, in float4 inputTexcoords, in float inputBlend` | [`<URP>/ShaderLibrary/Particles.hlsl`](/ide/) | [184](/ide/#code) |
| [`GetParticleTexcoords`](/ide/) | `void` | `out float2 outputTexcoord, in float2 inputTexcoord` | [`<URP>/ShaderLibrary/Particles.hlsl`](/ide/) | [232](/ide/#code) |
| [`GetPerLight2D`](/ide/) | `PerLight2D` | `float4 color` | [`<URP>/Shaders/2D/Include/LightingUtility.hlsl`](/ide/) | [169](/ide/#code) |
| [`GetPerObjectLightIndex`](/ide/) | `int` | `uint index` | [`<URP>/ShaderLibrary/RealtimeLights.hlsl`](/ide/) | [184](/ide/#code) |
| [`GetPerObjectLightIndexOffset`](/ide/) | `uint` | `` | [`<URP>/ShaderLibrary/RealtimeLights.hlsl`](/ide/) | [173](/ide/#code) |
| [`GetPositionInput`](/ide/) | `PositionInputs` | `float2 positionSS, float2 invScreenSize, uint2 tileCoord` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1422](/ide/#code) |
| [`GetPositionInput`](/ide/) | `PositionInputs` | `float2 positionSS, float2 invScreenSize` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1439](/ide/#code) |
| [`GetPositionInput`](/ide/) | `PositionInputs` | `float2 positionSS, float2 invScreenSize, float3 positionWS` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1446](/ide/#code) |
| [`GetPositionInput`](/ide/) | `PositionInputs` | `float2 positionSS, float2 invScreenSize, float deviceDepth, float linearDepth, float3 positionWS, uint2 tileCoord` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1456](/ide/#code) |
| [`GetPositionInput`](/ide/) | `PositionInputs` | `float2 positionSS, float2 invScreenSize, float deviceDepth, float linearDepth, float3 positionWS` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1466](/ide/#code) |
| [`GetPositionInput`](/ide/) | `PositionInputs` | `float2 positionSS, float2 invScreenSize, float deviceDepth, float4x4 invViewProjMatrix, float4x4 viewMatrix, uint2 tileCoord` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1474](/ide/#code) |
| [`GetPositionInput`](/ide/) | `PositionInputs` | `float2 positionSS, float2 invScreenSize, float deviceDepth, float4x4 invViewProjMatrix, float4x4 viewMatrix` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1486](/ide/#code) |
| [`GetPrevObjectToWorldMatrix`](/ide/) | `float4x4` | `` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [21](/ide/#code) |
| [`GetPrevWorldToObjectMatrix`](/ide/) | `float4x4` | `` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [26](/ide/#code) |
| [`GetProjectedRoughness`](/ide/) | `float` | `float TdotV, float BdotV, float NdotV, float roughnessT, float roughnessB` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [380](/ide/#code) |
| [`GetQuadOffset`](/ide/) | `float2` | `int2 screenPos` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [522](/ide/#code) |
| [`GetQuadTexCoord`](/ide/) | `float2` | `uint vertexID` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1632](/ide/#code) |
| [`GetQuadVertexPosition`](/ide/) | `float4` | `uint vertexID, float z = UNITY_NEAR_CLIP_VALUE` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1648](/ide/#code) |
| [`GetRandomVal`](/ide/) | `half` | `half u, half sampleIndex` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [179](/ide/#code) |
| [`GetRawDepth`](/ide/) | `float` | `float2 uv` | [`<URP>/ShaderLibrary/NormalReconstruction.hlsl`](/ide/) | [14](/ide/#code) |
| [`GetReflectionProbeCenter`](/ide/) | `float3` | `float4 boxMin, float4 boxMax` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [229](/ide/#code) |
| [`GetRenderingLayerMasksDebugColor`](/ide/) | `float3` | `float4 positionCS, float3 normalWS` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [134](/ide/#code) |
| [`GetRotatedPoint`](/ide/) | `float3` | `float3 centerPosition, float4 quaternion, float3 pointToRotate` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [234](/ide/#code) |
| [`GetScaledScreenParams`](/ide/) | `float4` | `` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [43](/ide/#code) |
| [`GetScreenSpaceAmbientOcclusion`](/ide/) | `AmbientOcclusionFactor` | `float2 normalizedScreenSpaceUV` | [`<URP>/ShaderLibrary/AmbientOcclusion.hlsl`](/ide/) | [25](/ide/#code) |
| [`GetScreenSpacePosition`](/ide/) | `float2` | `float2 uv` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [173](/ide/#code) |
| [`GetScreenSpaceTessFactor`](/ide/) | `real3` | `real3 p0, real3 p1, real3 p2, real4x4 viewProjectionMatrix, real4 screenSize, real triangleSize` | [`<CORE>/ShaderLibrary/Tessellation.hlsl`](/ide/) | [19](/ide/#code) |
| [`GetShadowCoord`](/ide/) | `float4` | `VertexPositionInputs vertexInput` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [524](/ide/#code) |
| [`GetShadowFade`](/ide/) | `float` | `float3 positionWS` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [570](/ide/#code) |
| [`GetShadowPositionHClip`](/ide/) | `float4` | `Attributes input` | [`<URP>/Shaders/ShadowCasterPass.hlsl`](/ide/) | [33](/ide/#code) |
| [`GetShadowPosOffset`](/ide/) | `real3` | `real NdotL, real3 normalWS, real2 invShadowMapSize` | [`<CORE>/ShaderLibrary/CommonShadow.hlsl`](/ide/) | [6](/ide/#code) |
| [`GetSixWayDiffuseContributions`](/ide/) | `real3` | `real3 rightTopBack, real3 leftBottomFront, real4 baseColor, real3 L0, real3 diffuseGIData[3], real absorptionRange, bool alphaPremultiplied` | [`<CORE>/ShaderLibrary/SixWayLighting.hlsl`](/ide/) | [39](/ide/#code) |
| [`GetSmithJointGGXAnisoPartLambdaV`](/ide/) | `real` | `real TdotV, real BdotV, real NdotV, real roughnessT, real roughnessB` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [324](/ide/#code) |
| [`GetSmithJointGGXPartLambdaV`](/ide/) | `real` | `real NdotV, real roughness` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [224](/ide/#code) |
| [`GetSmithJointGGXPartLambdaVApprox`](/ide/) | `real` | `real NdotV, real roughness` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [284](/ide/#code) |
| [`GetSpecularDominantDir`](/ide/) | `real3` | `real3 N, real3 R, real perceptualRoughness, real NdotV` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [105](/ide/#code) |
| [`GetSpecularOcclusionFromAmbientOcclusion`](/ide/) | `real` | `real NdotV, real ambientOcclusion, real roughness` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [280](/ide/#code) |
| [`GetSpecularOcclusionFromBentAO`](/ide/) | `real` | `real3 V, real3 bentNormalWS, real3 normalWS, real ambientOcclusion, real roughness` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [342](/ide/#code) |
| [`GetSpecularOcclusionFromBentAO_ConeCone`](/ide/) | `real` | `real3 V, real3 bentNormalWS, real3 normalWS, real ambientOcclusion, real roughness` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [331](/ide/#code) |
| [`GetSplineParams_ODT1000Nits`](/ide/) | `SegmentedSplineParams_c9` | `` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [601](/ide/#code) |
| [`GetSplineParams_ODT2000Nits`](/ide/) | `SegmentedSplineParams_c9` | `` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [618](/ide/#code) |
| [`GetSplineParams_ODT4000Nits`](/ide/) | `SegmentedSplineParams_c9` | `` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [635](/ide/#code) |
| [`GetSplineParams_ODT48Nits`](/ide/) | `SegmentedSplineParams_c9` | `` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [584](/ide/#code) |
| [`GetSRGBToLinear`](/ide/) | `real3` | `real3 c` | [`<URP>/Shaders/PostProcessing/Common.hlsl`](/ide/) | [51](/ide/#code) |
| [`GetSRGBToLinear`](/ide/) | `real4` | `real4 c` | [`<URP>/Shaders/PostProcessing/Common.hlsl`](/ide/) | [60](/ide/#code) |
| [`GetStencilLight`](/ide/) | `Light` | `float3 posWS, float2 screen_uv, half4 shadowMask, uint materialFlags` | [`<URP>/Shaders/Utils/StencilDeferred.hlsl`](/ide/) | [169](/ide/#code) |
| [`GetStencilValue`](/ide/) | `uint` | `uint2 stencilBufferVal` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1682](/ide/#code) |
| [`GetTransformedUV`](/ide/) | `float2` | `float2 uv` | [`<CORE>/ShaderLibrary/Texture.hlsl`](/ide/) | [34](/ide/#code) |
| [`GetTransmissionWithAbsorption`](/ide/) | `real3` | `real transmission, real3 densityScales, real absorptionRange` | [`<CORE>/ShaderLibrary/SixWayLighting.hlsl`](/ide/) | [15](/ide/#code) |
| [`GetTransmissionWithAbsorption`](/ide/) | `real3` | `real transmission, real4 absorptionColor, real absorptionRange, bool alphaPremultiplied` | [`<CORE>/ShaderLibrary/SixWayLighting.hlsl`](/ide/) | [21](/ide/#code) |
| [`GetTriplanarCoordinate`](/ide/) | `void` | `float3 position, out float2 uvXZ, out float2 uvXY, out float2 uvZY` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [339](/ide/#code) |
| [`GetUpdateTimestamp`](/ide/) | `float` | `float4 streamInfo` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [137](/ide/#code) |
| [`GetVelocity`](/ide/) | `half2` | `float2 uv` | [`<URP>/Shaders/PostProcessing/CameraMotionBlur.shader`](/ide/) | [61](/ide/#code) |
| [`GetVelocityWithOffset`](/ide/) | `half2` | `float2 uv, half2 depthOffsetUv` | [`<URP>/Shaders/PostProcessing/TemporalAA.hlsl`](/ide/) | [39](/ide/#code) |
| [`GetVertexNormalInputs`](/ide/) | `VertexNormalInputs` | `float3 normalOS` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [22](/ide/#code) |
| [`GetVertexNormalInputs`](/ide/) | `VertexNormalInputs` | `float3 normalOS, float4 tangentOS` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [31](/ide/#code) |
| [`GetVertexPositionInputs`](/ide/) | `VertexPositionInputs` | `float3 positionOS` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [8](/ide/#code) |
| [`GetViewDirectionTangentSpace`](/ide/) | `half3` | `half4 tangentWS, half3 normalWS, half3 viewDirWS` | [`<CORE>/ShaderLibrary/ParallaxMapping.hlsl`](/ide/) | [5](/ide/#code) |
| [`GetViewForwardDir`](/ide/) | `float3` | `` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [89](/ide/#code) |
| [`GetViewReflectedNormal`](/ide/) | `real3` | `real3 N, real3 V, out real NdotV` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [462](/ide/#code) |
| [`GetViewToHClipMatrix`](/ide/) | `float4x4` | `` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [48](/ide/#code) |
| [`GetViewToWorldMatrix`](/ide/) | `float4x4` | `` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [36](/ide/#code) |
| [`GetWave`](/ide/) | `Wave` | `` | [`<CORE>/ShaderLibrary/Threading.hlsl`](/ide/) | [119](/ide/#code) |
| [`GetWorldSpaceNormalizeViewDir`](/ide/) | `half3` | `float3 positionWS` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [126](/ide/#code) |
| [`GetWorldSpaceViewDir`](/ide/) | `float3` | `float3 positionWS` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [96](/ide/#code) |
| [`GetWorldToHClipMatrix`](/ide/) | `float4x4` | `` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [42](/ide/#code) |
| [`GetWorldToObjectMatrix`](/ide/) | `float4x4` | `` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [16](/ide/#code) |
| [`GetWorldToViewMatrix`](/ide/) | `float4x4` | `` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [31](/ide/#code) |
| [`GGXRoughnessToBeckmannRoughness`](/ide/) | `real` | `real roughnessGGX` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [93](/ide/#code) |
| [`GlobalIllumination`](/ide/) | `half3` | `BRDFData brdfData, BRDFData brdfDataClearCoat, float clearCoatMask, half3 bakedGI, half occlusion, float3 positionWS, half3 normalWS, half3 viewDirectionWS, float2 normalizedScreenSpaceUV` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [508](/ide/#code) |
| [`GlobalIllumination`](/ide/) | `half3` | `BRDFData brdfData, BRDFData brdfDataClearCoat, float clearCoatMask, half3 bakedGI, half occlusion, float3 positionWS, half3 normalWS, half3 viewDirectionWS` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [542](/ide/#code) |
| [`GlobalIllumination`](/ide/) | `half3` | `BRDFData brdfData, half3 bakedGI, half occlusion, float3 positionWS, half3 normalWS, half3 viewDirectionWS` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [551](/ide/#code) |
| [`GlobalIllumination`](/ide/) | `half3` | `BRDFData brdfData, BRDFData brdfDataClearCoat, float clearCoatMask, half3 bakedGI, half occlusion, half3 normalWS, half3 viewDirectionWS` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [557](/ide/#code) |
| [`GlobalIllumination`](/ide/) | `half3` | `BRDFData brdfData, half3 bakedGI, half occlusion, half3 normalWS, half3 viewDirectionWS` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [586](/ide/#code) |
| [`GlossyEnvironmentReflection`](/ide/) | `half3` | `half3 reflectVector, float3 positionWS, half perceptualRoughness, half occlusion, float2 normalizedScreenSpaceUV` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [420](/ide/#code) |
| [`GlossyEnvironmentReflection`](/ide/) | `half3` | `half3 reflectVector, float3 positionWS, half perceptualRoughness, half occlusion` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [458](/ide/#code) |
| [`GlossyEnvironmentReflection`](/ide/) | `half3` | `half3 reflectVector, half perceptualRoughness, half occlusion` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [464](/ide/#code) |
| [`glow_fwd`](/ide/) | `half` | `half ycIn, half glowGainIn, half glowMid` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [391](/ide/#code) |
| [`Golden2dSeq`](/ide/) | `real2` | `uint i, real n` | [`<CORE>/ShaderLibrary/Sampling/Fibonacci.hlsl`](/ide/) | [23](/ide/#code) |
| [`Granite_ApplyResolutionOffset`](/ide/) | `GraniteTilesetConstantBuffer` | `in GraniteTilesetConstantBuffer INtsCB, in float resolutionOffsetPow2` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [505](/ide/#code) |
| [`Granite_ApplyResolutionOffset`](/ide/) | `void` | `inout GraniteTilesetConstantBuffer tsCB, in float resolutionOffsetPow2` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [522](/ide/#code) |
| [`Granite_DebugPackedTileId64`](/ide/) | `gra_Float4` | `in gra_Float4 PackedTile` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [466](/ide/#code) |
| [`Granite_DitherResolveOutput`](/ide/) | `void` | `in gra_Float4 resolve, in RWTexture2D<GRA_UNORM gra_Float4> resolveTexture, in gra_Float2 screenPos, in float alpha` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [554](/ide/#code) |
| [`Granite_GetTextureDimensions`](/ide/) | `gra_Float2` | `in GraniteStreamingTextureConstantBuffer grSTCB` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [861](/ide/#code) |
| [`Granite_MergeResolveOutputs`](/ide/) | `gra_Float4` | `in gra_Float4 resolve0, in gra_Float4 resolve1, in gra_Float2 pixelLocation` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [541](/ide/#code) |
| [`Granite_PackTileId`](/ide/) | `gra_Float4` | `in gra_Float4 unpackedTileID` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [548](/ide/#code) |
| [`Granite_SetMaxAnisotropy`](/ide/) | `GraniteTilesetConstantBuffer` | `in GraniteTilesetConstantBuffer INtsCB, in float maxAnisotropyLog2` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [515](/ide/#code) |
| [`Granite_SetMaxAnisotropy`](/ide/) | `void` | `inout GraniteTilesetConstantBuffer tsCB, in float maxAnisotropyLog2` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [530](/ide/#code) |
| [`Granite_Transform`](/ide/) | `gra_Float2` | `in GraniteStreamingTextureConstantBuffer grSTCB, in gra_Float2 textureCoord` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [536](/ide/#code) |
| [`Granite_UnpackNormal`](/ide/) | `gra_Float3` | `in gra_Float4 PackedNormal, float scale` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [491](/ide/#code) |
| [`Granite_UnpackNormal`](/ide/) | `gra_Float3` | `in gra_Float4 PackedNormal` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [499](/ide/#code) |
| [`GranitePrivate_CalcMiplevelAnisotropic`](/ide/) | `float` | `in GraniteTilesetConstantBuffer tsCB, in GraniteStreamingTextureConstantBuffer grSTCB, in gra_Float2 ddxTc, in gra_Float2 ddyTc` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [601](/ide/#code) |
| [`GranitePrivate_CalcMiplevelLinear`](/ide/) | `float` | `in GraniteTilesetConstantBuffer tsCB, in GraniteStreamingTextureConstantBuffer grSTCB, in gra_Float2 ddxTc, in gra_Float2 ddyTc` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [632](/ide/#code) |
| [`GranitePrivate_CalculateCubemapCoordinates`](/ide/) | `void` | `in gra_Float3 inputTexCoord, in gra_Float3 dVx, in gra_Float3 dVy, in GraniteStreamingTextureCubeConstantBuffer transforms, out int faceIdx, out gra_Float2 texCoord, out gra_Float2 dX, out gra_Float2 dY` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [770](/ide/#code) |
| [`GranitePrivate_CalculateCubemapCoordinates`](/ide/) | `void` | `in gra_Float3 inputTexCoord, in GraniteStreamingTextureCubeConstantBuffer transforms, out int faceIdx, out gra_Float2 texCoord, out gra_Float2 dX, out gra_Float2 dY` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [853](/ide/#code) |
| [`GranitePrivate_ClampUV`](/ide/) | `gra_Float2` | `in gra_Float2 uv, in GraniteStreamingTextureConstantBuffer grSTCB` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [450](/ide/#code) |
| [`GranitePrivate_DrawDebugTiles`](/ide/) | `gra_Float4` | `in gra_Float4 sourceColor, in gra_Float2 textureCoord, in gra_Float2 numPagesOnLevel` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [731](/ide/#code) |
| [`GranitePrivate_FloatAsUint`](/ide/) | `uint` | `float value` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [421](/ide/#code) |
| [`GranitePrivate_Load`](/ide/) | `gra_Float4` | `in GraniteTranslationTexture tex, in gra_Int3 location` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [382](/ide/#code) |
| [`GranitePrivate_MakeResolveOutput`](/ide/) | `gra_Float4` | `in GraniteTilesetConstantBuffer tsCB, in gra_Float2 tileXY, in float level` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [746](/ide/#code) |
| [`GranitePrivate_MirrorUV`](/ide/) | `gra_Float2` | `in gra_Float2 uv, in GraniteStreamingTextureConstantBuffer grSTCB` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [456](/ide/#code) |
| [`GranitePrivate_PackTileId`](/ide/) | `gra_Float4` | `in gra_Float2 tileXY, in float level, in float textureID` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [652](/ide/#code) |
| [`GranitePrivate_Pow2`](/ide/) | `float` | `uint exponent` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [431](/ide/#code) |
| [`GranitePrivate_RepeatUV`](/ide/) | `gra_Float2` | `in gra_Float2 uv, in GraniteStreamingTextureConstantBuffer grSTCB` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [440](/ide/#code) |
| [`GranitePrivate_ResolverPixel`](/ide/) | `gra_Float4` | `in GraniteTilesetConstantBuffer tsCB, in gra_Float2 inputTexCoord, in float LOD` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [755](/ide/#code) |
| [`GranitePrivate_Sample`](/ide/) | `gra_Float4` | `in GraniteCacheTexture tex, in gra_Float2 texCoord` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [341](/ide/#code) |
| [`GranitePrivate_SampleArray`](/ide/) | `gra_Float4` | `in GraniteCacheTexture tex, in gra_Float3 texCoord` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [308](/ide/#code) |
| [`GranitePrivate_SampleGrad`](/ide/) | `gra_Float4` | `in GraniteCacheTexture tex, in gra_Float2 texCoord, in gra_Float2 dX, in gra_Float2 dY` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [367](/ide/#code) |
| [`GranitePrivate_SampleGradArray`](/ide/) | `gra_Float4` | `in GraniteCacheTexture tex, in gra_Float3 texCoord, in gra_Float2 dX, in gra_Float2 dY` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [319](/ide/#code) |
| [`GranitePrivate_SampleLevel`](/ide/) | `gra_Float4` | `in GraniteCacheTexture tex, in gra_Float2 texCoord, in float level` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [354](/ide/#code) |
| [`GranitePrivate_SampleLevel_Translation`](/ide/) | `gra_Float4` | `in GraniteTranslationTexture tex, in gra_Float2 texCoord, in float level` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [398](/ide/#code) |
| [`GranitePrivate_SampleLevelArray`](/ide/) | `gra_Float4` | `in GraniteCacheTexture tex, in gra_Float3 texCoord, in float level` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [330](/ide/#code) |
| [`GranitePrivate_Saturate`](/ide/) | `float` | `in float value` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [411](/ide/#code) |
| [`GranitePrivate_TranslateCoord`](/ide/) | `gra_Float3` | `in GraniteTilesetConstantBuffer tsCB, in gra_Float2 inputTexCoord, in gra_Float4 translationData, in int layer, out gra_Float2 numPagesOnLevel` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [706](/ide/#code) |
| [`GranitePrivate_UdimUV`](/ide/) | `gra_Float2` | `in gra_Float2 uv, in GraniteStreamingTextureConstantBuffer grSTCB` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [445](/ide/#code) |
| [`GranitePrivate_UnpackTileId`](/ide/) | `gra_Float4` | `in gra_Float4 packedTile` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [688](/ide/#code) |
| [`GTAOMultiBounce`](/ide/) | `real3` | `real visibility, real3 albedo` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [287](/ide/#code) |
| [`GTSApproxLinToPQ`](/ide/) | `float3` | `float3 inputCol` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [470](/ide/#code) |
| [`Hammersley2d`](/ide/) | `real2` | `uint i, uint sampleCount` | [`<CORE>/ShaderLibrary/Sampling/Hammersley.hlsl`](/ide/) | [421](/ide/#code) |
| [`Hammersley2dSeq`](/ide/) | `real2` | `uint i, uint sequenceLength` | [`<CORE>/ShaderLibrary/Sampling/Hammersley.hlsl`](/ide/) | [28](/ide/#code) |
| [`HasFlag`](/ide/) | `bool` | `uint bitfield, uint flag` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1547](/ide/#code) |
| [`Hash`](/ide/) | `float` | `uint s` | [`<CORE>/ShaderLibrary/Random.hlsl`](/ide/) | [4](/ide/#code) |
| [`Hash_BetterSine_2_1_float`](/ide/) | `void` | `float2 i, out float o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [165](/ide/#code) |
| [`Hash_BetterSine_2_1_half`](/ide/) | `void` | `half2 i, out half o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [175](/ide/#code) |
| [`Hash_LegacyMod_2_1_float`](/ide/) | `void` | `float2 i, out float o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [207](/ide/#code) |
| [`Hash_LegacyMod_2_1_half`](/ide/) | `void` | `half2 i, out half o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [218](/ide/#code) |
| [`Hash_LegacySine_2_1_float`](/ide/) | `void` | `float2 i, out float o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [145](/ide/#code) |
| [`Hash_LegacySine_2_1_half`](/ide/) | `void` | `half2 i, out half o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [155](/ide/#code) |
| [`Hash_LegacySine_2_2_float`](/ide/) | `void` | `float2 i, out float2 o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [185](/ide/#code) |
| [`Hash_LegacySine_2_2_half`](/ide/) | `void` | `half2 i, out half2 o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [196](/ide/#code) |
| [`Hash_Tchou_2_1_float`](/ide/) | `void` | `float2 i, out float o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [12](/ide/#code) |
| [`Hash_Tchou_2_1_half`](/ide/) | `void` | `half2 i, out half o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [20](/ide/#code) |
| [`Hash_Tchou_2_1_uint`](/ide/) | `void` | `uint2 v, out uint o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [1](/ide/#code) |
| [`Hash_Tchou_2_2_float`](/ide/) | `void` | `float2 i, out float2 o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [71](/ide/#code) |
| [`Hash_Tchou_2_2_half`](/ide/) | `void` | `half2 i, out half2 o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [79](/ide/#code) |
| [`Hash_Tchou_2_2_uint`](/ide/) | `void` | `uint2 v, out uint2 o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [59](/ide/#code) |
| [`Hash_Tchou_2_3_float`](/ide/) | `void` | `float2 i, out float3 o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [43](/ide/#code) |
| [`Hash_Tchou_2_3_half`](/ide/) | `void` | `half2 i, out half3 o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [51](/ide/#code) |
| [`Hash_Tchou_2_3_uint`](/ide/) | `void` | `uint2 q, out uint3 o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [28](/ide/#code) |
| [`Hash_Tchou_3_1_float`](/ide/) | `void` | `float3 i, out float o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [100](/ide/#code) |
| [`Hash_Tchou_3_1_half`](/ide/) | `void` | `half3 i, out half o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [108](/ide/#code) |
| [`Hash_Tchou_3_1_uint`](/ide/) | `void` | `uint3 v, out uint o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [87](/ide/#code) |
| [`Hash_Tchou_3_3_float`](/ide/) | `void` | `float3 i, out float3 o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [131](/ide/#code) |
| [`Hash_Tchou_3_3_half`](/ide/) | `void` | `half3 i, out half3 o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [138](/ide/#code) |
| [`Hash_Tchou_3_3_uint`](/ide/) | `void` | `uint3 v, out uint3 o` | [`<CORE>/ShaderLibrary/Hashes.hlsl`](/ide/) | [116](/ide/#code) |
| [`HatchColor`](/ide/) | `void` | `uint2 unormCoord, real3 hatchingColor, inout real3 color` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [400](/ide/#code) |
| [`HatchColor`](/ide/) | `void` | `uint2 unormCoord, inout real3 color` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [408](/ide/#code) |
| [`HDRMappingACES`](/ide/) | `float3` | `float3 aces, float hdrBoost, float minNits, float maxNits, int reductionMode, bool skipOETF = false` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [798](/ide/#code) |
| [`HDRMappingFromRec2020`](/ide/) | `float3` | `float3 Rec2020Input, float paperWhite, float minNits, float maxNits, int reductionMode, float hueShift, bool skipOETF = false` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [777](/ide/#code) |
| [`HDRMappingFromRec709`](/ide/) | `float3` | `float3 Rec709Input, float paperWhite, float minNits, float maxNits, int reductionMode, float hueShift, bool skipOETF = false` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [787](/ide/#code) |
| [`HeightBasedSplatModify`](/ide/) | `void` | `inout half4 splatControl, in half4 masks[4]` | [`<URP>/Shaders/Terrain/TerrainLitPasses.hlsl`](/ide/) | [220](/ide/#code) |
| [`HenyeyGreensteinPhaseFunction`](/ide/) | `real` | `real anisotropy, real cosTheta` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [227](/ide/#code) |
| [`HenyeyGreensteinPhasePartConstant`](/ide/) | `real` | `real anisotropy` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [211](/ide/#code) |
| [`HenyeyGreensteinPhasePartVarying`](/ide/) | `real` | `real anisotropy, real cosTheta` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [218](/ide/#code) |
| [`HorizontalBlur`](/ide/) | `half4` | `Varyings input` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [510](/ide/#code) |
| [`HorizontalGaussianBlur`](/ide/) | `half4` | `Varyings input` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [572](/ide/#code) |
| [`HsvToRgb`](/ide/) | `real3` | `real3 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [290](/ide/#code) |
| [`HuePreservingRangeReduction`](/ide/) | `float3` | `float3 input, float minNits, float maxNits, int mode` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [656](/ide/#code) |
| [`HueShiftingRangeReduction`](/ide/) | `float3` | `float3 input, float minNits, float maxNits, int mode` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [669](/ide/#code) |
| [`I_diffuse_line`](/ide/) | `float` | `float3 C, float3 A, float hl` | [`<CORE>/ShaderLibrary/AreaLighting.hlsl`](/ide/) | [326](/ide/#code) |
| [`I_ltc_line`](/ide/) | `float` | `float3x3 invM, float3 center, float3 axis, float halfLength` | [`<CORE>/ShaderLibrary/AreaLighting.hlsl`](/ide/) | [399](/ide/#code) |
| [`if`](/ide/) | `else` | `j == 2` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [442](/ide/#code) |
| [`if`](/ide/) | `else` | `j == 1` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [447](/ide/#code) |
| [`if`](/ide/) | `else` | `j == 0` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [452](/ide/#code) |
| [`if`](/ide/) | `else` | `(logx > log10(minPoint.x)) && (logx < log10(midPoint.x))` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [498](/ide/#code) |
| [`if`](/ide/) | `else` | `(logx >= log10(midPoint.x)) && (logx < log10(maxPoint.x))` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [508](/ide/#code) |
| [`if`](/ide/) | `else` | `(logx > log10(params.minPoint.x)) && (logx < log10(params.midPoint.x))` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [554](/ide/#code) |
| [`if`](/ide/) | `else` | `(logx >= log10(params.midPoint.x)) && (logx < log10(params.maxPoint.x))` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [564](/ide/#code) |
| [`if`](/ide/) | `else` | `x < curve.z` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [590](/ide/#code) |
| [`if`](/ide/) | `else` | `abs(dir.y) >= abs(dir.x)` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [595](/ide/#code) |
| [`if`](/ide/) | `else` | `u < 1.0f` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1719](/ide/#code) |
| [`if`](/ide/) | `else` | `rd >= r1 + r2` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [311](/ide/#code) |
| [`if`](/ide/) | `else` | `number <= 99` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [145](/ide/#code) |
| [`if`](/ide/) | `else` | `value >= threshold[0] && value < threshold[1]` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [289](/ide/#code) |
| [`if`](/ide/) | `else` | `value >= threshold[1] && value < threshold[2]` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [294](/ide/#code) |
| [`if`](/ide/) | `else` | `value >= threshold[2] && value < threshold[3]` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [299](/ide/#code) |
| [`if`](/ide/) | `else` | `mipCountDesired < originalTextureMipCount` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [240](/ide/#code) |
| [`if`](/ide/) | `else` | `hasNonStreamingTextures && !hasStreamingTextures` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [322](/ide/#code) |
| [`if`](/ide/) | `UNITY_FLATTEN` | `isFont` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [452](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [22](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [33](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [44](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [55](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [66](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | [`<CORE>/ShaderLibrary/FoveatedRendering.hlsl`](/ide/) | [77](/ide/#code) |
| [`if`](/ide/) | `else` | `alpha != 1.0` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [565](/ide/#code) |
| [`if`](/ide/) | `gra_Branch` | `dither` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [590](/ide/#code) |
| [`if`](/ide/) | `else` | `abs(inputTexCoord.y) >= abs(inputTexCoord.x)` | [`<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`](/ide/) | [797](/ide/#code) |
| [`if`](/ide/) | `else` | `_HDRColorspace == HDRCOLORSPACE_P3D65` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [182](/ide/#code) |
| [`if`](/ide/) | `else` | `_HDRColorspace == HDRCOLORSPACE_P3D65` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [199](/ide/#code) |
| [`if`](/ide/) | `else` | `_HDRColorspace == HDRCOLORSPACE_P3D65` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [215](/ide/#code) |
| [`if`](/ide/) | `else` | `_HDRColorspace == HDRCOLORSPACE_P3D65` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [283](/ide/#code) |
| [`if`](/ide/) | `else` | `_HDRColorspace == HDRCOLORSPACE_P3D65` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [328](/ide/#code) |
| [`if`](/ide/) | `else` | `_HDRColorspace == HDRCOLORSPACE_P3D65` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [376](/ide/#code) |
| [`if`](/ide/) | `else` | `_HDRColorspace == HDRCOLORSPACE_P3D65` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [426](/ide/#code) |
| [`if`](/ide/) | `else` | `_HDREncoding == HDRENCODING_PQ` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [486](/ide/#code) |
| [`if`](/ide/) | `else` | `_HDREncoding == HDRENCODING_GAMMA22` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [496](/ide/#code) |
| [`if`](/ide/) | `else` | `_HDREncoding == HDRENCODING_S_RGB` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [500](/ide/#code) |
| [`if`](/ide/) | `else` | `hdrEncoding == HDRENCODING_PQ` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [540](/ide/#code) |
| [`if`](/ide/) | `else` | `hdrEncoding == HDRENCODING_GAMMA22` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [545](/ide/#code) |
| [`if`](/ide/) | `else` | `hdrEncoding == HDRENCODING_S_RGB` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [549](/ide/#code) |
| [`if`](/ide/) | `else` | `mode == HDRRANGEREDUCTION_BT2390` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [648](/ide/#code) |
| [`if`](/ide/) | `else` | `mode == HDRRANGEREDUCTION_BT2390` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [678](/ide/#code) |
| [`if`](/ide/) | `else` | `!reduceLuma && needHueShiftVersion` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [753](/ide/#code) |
| [`if`](/ide/) | `else` | `reductionMode == HDRRANGEREDUCTION_ACES2000NITS` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [810](/ide/#code) |
| [`if`](/ide/) | `else` | `reductionMode == HDRRANGEREDUCTION_ACES4000NITS` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [814](/ide/#code) |
| [`if`](/ide/) | `else` | `_HDRColorspace == HDRCOLORSPACE_P3D65` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [825](/ide/#code) |
| [`if`](/ide/) | `else` | `unity_VisualizationMode == EDITORVIZ_SHOWLIGHTMASK` | [`<CORE>/ShaderLibrary/MetaPass.hlsl`](/ide/) | [71](/ide/#code) |
| [`if`](/ide/) | `else` | `unity_VisualizationMode == EDITORVIZ_SHOWLIGHTMASK` | [`<CORE>/ShaderLibrary/MetaPass.hlsl`](/ide/) | [156](/ide/#code) |
| [`if`](/ide/) | `else` | `unity_EditorViz_LightType == 1` | [`<CORE>/ShaderLibrary/MetaPass.hlsl`](/ide/) | [167](/ide/#code) |
| [`if`](/ide/) | `else` | `unity_EditorViz_LightType == 2` | [`<CORE>/ShaderLibrary/MetaPass.hlsl`](/ide/) | [172](/ide/#code) |
| [`if`](/ide/) | `else` | `uvMapping.mappingType == UV_MAPPING_PLANAR` | [`<CORE>/ShaderLibrary/Sampling/SampleUVMappingNormalInternal.hlsl`](/ide/) | [39](/ide/#code) |
| [`if`](/ide/) | `else` | `textureType == TEXTURETYPE_NORMALOBJECTSPACE` | [`<CORE>/ShaderLibrary/TextureStack.hlsl`](/ide/) | [456](/ide/#code) |
| [`if`](/ide/) | `else` | `input.levelMode == VtLevel_Bias` | [`<CORE>/ShaderLibrary/VirtualTexturing.hlsl`](/ide/) | [55](/ide/#code) |
| [`if`](/ide/) | `else` | `input.levelMode == VtLevel_Derivatives` | [`<CORE>/ShaderLibrary/VirtualTexturing.hlsl`](/ide/) | [72](/ide/#code) |
| [`if`](/ide/) | `else` | `input.addressMode == VtAddressMode_Clamp` | [`<CORE>/ShaderLibrary/VirtualTexturing.hlsl`](/ide/) | [128](/ide/#code) |
| [`if`](/ide/) | `else` | `input.addressMode == VtAddressMode_Udim` | [`<CORE>/ShaderLibrary/VirtualTexturing.hlsl`](/ide/) | [133](/ide/#code) |
| [`if`](/ide/) | `[branch]` | `!specularHighlightsOff` | [`<URP>/ShaderLibrary/BRDF.hlsl`](/ide/) | [227](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | [`<URP>/ShaderLibrary/Clustering.hlsl`](/ide/) | [31](/ide/#code) |
| [`if`](/ide/) | `else` | `CalculateColorForDebugMipmapStreaming(surfaceData, inputData, debugColor)` | [`<URP>/ShaderLibrary/Debug/Debugging2D.hlsl`](/ide/) | [87](/ide/#code) |
| [`if`](/ide/) | `else` | `CalculateDebugColorForRenderingSettings(surfaceData, inputData, debugColor)` | [`<URP>/ShaderLibrary/Debug/Debugging2D.hlsl`](/ide/) | [138](/ide/#code) |
| [`if`](/ide/) | `else` | `CalculateDebugColorLightingSettings(surfaceData, inputData, debugColor)` | [`<URP>/ShaderLibrary/Debug/Debugging2D.hlsl`](/ide/) | [142](/ide/#code) |
| [`if`](/ide/) | `else` | `CalculateDebugColorValidationSettings(surfaceData, inputData, debugColor)` | [`<URP>/ShaderLibrary/Debug/Debugging2D.hlsl`](/ide/) | [146](/ide/#code) |
| [`if`](/ide/) | `else` | `_DebugLightingMode == DEBUGLIGHTINGMODE_REFLECTIONS || _DebugLightingMode == DEBUGLIGHTINGMODE_REFLECTIONS_WITH_SMOOTHNESS` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [66](/ide/#code) |
| [`if`](/ide/) | `else` | `metallic > _DebugValidateMetallicMaxValue` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [103](/ide/#code) |
| [`if`](/ide/) | `else` | `CalculateColorForDebugMipmapStreaming(inputData, surfaceData, debugColor)` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [219](/ide/#code) |
| [`if`](/ide/) | `else` | `CalculateColorForDebugMaterial(inputData, surfaceData, debugColor)` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [223](/ide/#code) |
| [`if`](/ide/) | `else` | `CalculateValidationColorForDebug(inputData, surfaceData, debugColor)` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [227](/ide/#code) |
| [`if`](/ide/) | `else` | `_DebugLightingMode == DEBUGLIGHTINGMODE_GLOBAL_ILLUMINATION` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [296](/ide/#code) |
| [`if`](/ide/) | `else` | `_DebugLightingMode == DEBUGLIGHTINGMODE_GLOBAL_ILLUMINATION` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [347](/ide/#code) |
| [`if`](/ide/) | `else` | `luminance > _DebugValidateAlbedoMaxLuminance` | [`<URP>/ShaderLibrary/Debug/DebuggingCommon.hlsl`](/ide/) | [93](/ide/#code) |
| [`if`](/ide/) | `else` | `(sat > compSat + _DebugValidateAlbedoSaturationTolerance) || ((hue > compHue + _DebugValidateAlbedoHueTolerance) && (hue > compHue + _DebugValidateAlbedoHueTolerance - 1.0))` | [`<URP>/ShaderLibrary/Debug/DebuggingCommon.hlsl`](/ide/) | [111](/ide/#code) |
| [`if`](/ide/) | `else` | `_DebugFullScreenMode == DEBUGFULLSCREENMODE_MOTION_VECTOR` | [`<URP>/ShaderLibrary/Debug/DebuggingFullscreen.hlsl`](/ide/) | [111](/ide/#code) |
| [`if`](/ide/) | `else` | `_DebugFullScreenMode == DEBUGFULLSCREENMODE_STP` | [`<URP>/ShaderLibrary/Debug/DebuggingFullscreen.hlsl`](/ide/) | [116](/ide/#code) |
| [`if`](/ide/) | `else` | `AnyIsInf(color)` | [`<URP>/ShaderLibrary/Debug/DebuggingFullscreen.hlsl`](/ide/) | [151](/ide/#code) |
| [`if`](/ide/) | `else` | `color.r < 0 || color.g < 0 || color.b < 0 || color.a < 0` | [`<URP>/ShaderLibrary/Debug/DebuggingFullscreen.hlsl`](/ide/) | [155](/ide/#code) |
| [`if`](/ide/) | `else` | `_ValidationChannels == PIXELVALIDATIONCHANNELS_R` | [`<URP>/ShaderLibrary/Debug/DebuggingFullscreen.hlsl`](/ide/) | [174](/ide/#code) |
| [`if`](/ide/) | `else` | `_ValidationChannels == PIXELVALIDATIONCHANNELS_G` | [`<URP>/ShaderLibrary/Debug/DebuggingFullscreen.hlsl`](/ide/) | [178](/ide/#code) |
| [`if`](/ide/) | `else` | `_ValidationChannels == PIXELVALIDATIONCHANNELS_B` | [`<URP>/ShaderLibrary/Debug/DebuggingFullscreen.hlsl`](/ide/) | [182](/ide/#code) |
| [`if`](/ide/) | `else` | `_ValidationChannels == PIXELVALIDATIONCHANNELS_A` | [`<URP>/ShaderLibrary/Debug/DebuggingFullscreen.hlsl`](/ide/) | [186](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `(materialFlags & kMaterialFlagSpecularSetup) != 0` | [`<URP>/ShaderLibrary/GBufferInput.hlsl`](/ide/) | [164](/ide/#code) |
| [`if`](/ide/) | `else` | `isDirectional` | [`<URP>/ShaderLibrary/LightCookie/LightCookie.hlsl`](/ide/) | [101](/ide/#code) |
| [`if`](/ide/) | `[branch]` | `!specularHighlightsOff` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [58](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | [`<URP>/ShaderLibrary/MotionVectorsCommon.hlsl`](/ide/) | [27](/ide/#code) |
| [`if`](/ide/) | `else` | `samplingData.softShadowQuality == SOFT_SHADOW_QUALITY_MEDIUM` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [294](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [243](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [365](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [411](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | [`<URP>/Shaders/CameraMotionVectors.shader`](/ide/) | [70](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | [`<URP>/Shaders/CameraMotionVectors.shader`](/ide/) | [91](/ide/#code) |
| [`if`](/ide/) | `else` | `IsPointInTriangle(xy, r_p3, g_p3, b_p3)` | [`<URP>/Shaders/Debug/HDRDebugView.shader`](/ide/) | [122](/ide/#code) |
| [`if`](/ide/) | `else` | `IsPointInTriangle(xy, r_2020, g_2020, b_2020)` | [`<URP>/Shaders/Debug/HDRDebugView.shader`](/ide/) | [126](/ide/#code) |
| [`if`](/ide/) | `else` | `IsPointInTriangle(uv, r_p3, g_p3, b_p3)` | [`<URP>/Shaders/Debug/HDRDebugView.shader`](/ide/) | [158](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_HDR_OVERLAY` | [`<URP>/Shaders/Debug/HDRDebugView.shader`](/ide/) | [241](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | [`<URP>/Shaders/PostProcessing/Bloom.shader`](/ide/) | [73](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_HDR_OVERLAY` | [`<URP>/Shaders/PostProcessing/FinalPost.shader`](/ide/) | [129](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | [`<URP>/Shaders/PostProcessing/UberPost.shader`](/ide/) | [189](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_HDR_OVERLAY` | [`<URP>/Shaders/PostProcessing/UberPost.shader`](/ide/) | [280](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | [`<URP>/Shaders/Utils/ClusterDeferred.hlsl`](/ide/) | [95](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | [`<URP>/Shaders/Utils/ClusterDeferred.hlsl`](/ide/) | [107](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `!materialReceiveShadowsOff` | [`<URP>/Shaders/Utils/ClusterDeferred.hlsl`](/ide/) | [138](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `materialReceiveShadowsOff` | [`<URP>/Shaders/Utils/ClusterDeferred.hlsl`](/ide/) | [167](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `materialReceiveShadowsOff` | [`<URP>/Shaders/Utils/ClusterDeferred.hlsl`](/ide/) | [180](/ide/#code) |
| [`if`](/ide/) | `[flatten]` | `any(positionOS.xyz)` | [`<URP>/Shaders/Utils/StencilDeferred.hlsl`](/ide/) | [45](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | [`<URP>/Shaders/Utils/StencilDeferred.hlsl`](/ide/) | [255](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | [`<URP>/Shaders/Utils/StencilDeferred.hlsl`](/ide/) | [273](/ide/#code) |
| [`if`](/ide/) | `UNITY_BRANCH` | `_FOVEATED_RENDERING_NON_UNIFORM_RASTER` | [`<URP>/Shaders/XR/XRMirrorView.hlsl`](/ide/) | [55](/ide/#code) |
| [`ImportanceSampleAnisoGGX`](/ide/) | `void` | `real2 u, real3 V, real3x3 localToWorld, real roughnessT, real roughnessB, real NdotV, out real3 L, out real VdotH, out real NdotL, out real weightOverPdf` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [292](/ide/#code) |
| [`ImportanceSampleExponentialMedium`](/ide/) | `void` | `real rndVal, real extinction, real falloff, out real offset, out real rcpPdf` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [333](/ide/#code) |
| [`ImportanceSampleGGX`](/ide/) | `void` | `real2 u, real3 V, real3x3 localToWorld, real roughness, real NdotV, out real3 L, out real VdotH, out real NdotL, out real weightOverPdf` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [265](/ide/#code) |
| [`ImportanceSampleHomogeneousMedium`](/ide/) | `void` | `real rndVal, real extinction, real intervalLength, out real offset, out real weight` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [315](/ide/#code) |
| [`ImportanceSampleLambert`](/ide/) | `void` | `real2 u, real3x3 localToWorld, out real3 L, out real NdotL, out real weightOverPdf` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [234](/ide/#code) |
| [`ImportanceSamplePunctualLight`](/ide/) | `void` | `real rndVal, real3 lightPosition, real lightSqRadius, real3 rayOrigin, real3 rayDirection, real tMin, real tMax, out real t, out real sqDist, out real rcpPdf` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [350](/ide/#code) |
| [`ImportanceSampleRayleighPhase`](/ide/) | `real` | `real rndVal` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [399](/ide/#code) |
| [`InfluenceFadeNormalWeight`](/ide/) | `float` | `float3 normal, float3 centerToPos` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [693](/ide/#code) |
| [`InitializeBakedGIData`](/ide/) | `void` | `Varyings input, inout InputData inputData` | [`<URP>/Shaders/BakedLitForwardPass.hlsl`](/ide/) | [83](/ide/#code) |
| [`InitializeBakedGIData`](/ide/) | `void` | `Varyings input, inout InputData inputData` | [`<URP>/Shaders/LitForwardPass.hlsl`](/ide/) | [132](/ide/#code) |
| [`InitializeBakedGIData`](/ide/) | `void` | `Varyings input, inout InputData inputData` | [`<URP>/Shaders/LitGBufferPass.hlsl`](/ide/) | [113](/ide/#code) |
| [`InitializeBakedGIData`](/ide/) | `void` | `Varyings input, inout InputData inputData` | [`<URP>/Shaders/SimpleLitForwardPass.hlsl`](/ide/) | [115](/ide/#code) |
| [`InitializeBakedGIData`](/ide/) | `void` | `Varyings input, inout InputData inputData` | [`<URP>/Shaders/SimpleLitGBufferPass.hlsl`](/ide/) | [111](/ide/#code) |
| [`InitializeBakedGIData`](/ide/) | `void` | `Varyings IN, inout InputData inputData` | [`<URP>/Shaders/Terrain/TerrainLitPasses.hlsl`](/ide/) | [118](/ide/#code) |
| [`InitializeBRDFData`](/ide/) | `void` | `half3 albedo, half metallic, half3 specular, half smoothness, inout half alpha, out BRDFData outBRDFData` | [`<URP>/ShaderLibrary/BRDF.hlsl`](/ide/) | [82](/ide/#code) |
| [`InitializeBRDFData`](/ide/) | `void` | `inout SurfaceData surfaceData, out BRDFData brdfData` | [`<URP>/ShaderLibrary/BRDF.hlsl`](/ide/) | [99](/ide/#code) |
| [`InitializeBRDFDataClearCoat`](/ide/) | `void` | `half clearCoatMask, half clearCoatSmoothness, inout BRDFData baseBRDFData, out BRDFData outBRDFData` | [`<URP>/ShaderLibrary/BRDF.hlsl`](/ide/) | [109](/ide/#code) |
| [`InitializeBRDFDataDirect`](/ide/) | `void` | `half3 albedo, half3 diffuse, half3 specular, half reflectivity, half oneMinusReflectivity, half smoothness, inout half alpha, out BRDFData outBRDFData` | [`<URP>/ShaderLibrary/BRDF.hlsl`](/ide/) | [50](/ide/#code) |
| [`InitializeBRDFDataDirect`](/ide/) | `void` | `half3 diffuse, half3 specular, half reflectivity, half oneMinusReflectivity, half smoothness, inout half alpha, out BRDFData outBRDFData` | [`<URP>/ShaderLibrary/BRDF.hlsl`](/ide/) | [76](/ide/#code) |
| [`InitializeData`](/ide/) | `void` | `inout SpeedTreeVertexInput input, out half2 outUV, out half outHueVariation` | [`<URP>/Shaders/Nature/SpeedTree7BillboardPasses.hlsl`](/ide/) | [7](/ide/#code) |
| [`InitializeData`](/ide/) | `void` | `inout SpeedTreeVertexInput input, float lodValue` | [`<URP>/Shaders/Nature/SpeedTree7Passes.hlsl`](/ide/) | [7](/ide/#code) |
| [`InitializeData`](/ide/) | `void` | `inout SpeedTreeVertexInput input, float lodValue` | [`<URP>/Shaders/Nature/SpeedTree8Passes.hlsl`](/ide/) | [98](/ide/#code) |
| [`InitializeInputData`](/ide/) | `void` | `float2 uv, half2 lightingUV, out InputData2D inputData` | [`<URP>/Shaders/2D/Include/InputData2D.hlsl`](/ide/) | [22](/ide/#code) |
| [`InitializeInputData`](/ide/) | `void` | `float2 uv, out InputData2D inputData` | [`<URP>/Shaders/2D/Include/InputData2D.hlsl`](/ide/) | [30](/ide/#code) |
| [`InitializeInputData`](/ide/) | `void` | `Varyings input, half3 normalTS, out InputData inputData` | [`<URP>/Shaders/BakedLitForwardPass.hlsl`](/ide/) | [42](/ide/#code) |
| [`InitializeInputData`](/ide/) | `void` | `Varyings input, half3 normalTS, out InputData inputData` | [`<URP>/Shaders/LitForwardPass.hlsl`](/ide/) | [72](/ide/#code) |
| [`InitializeInputData`](/ide/) | `void` | `Varyings input, half3 normalTS, out InputData inputData` | [`<URP>/Shaders/LitGBufferPass.hlsl`](/ide/) | [73](/ide/#code) |
| [`InitializeInputData`](/ide/) | `void` | `SpeedTreeVertexOutput input, half3 normalTS, out InputData inputData` | [`<URP>/Shaders/Nature/SpeedTree7CommonPasses.hlsl`](/ide/) | [91](/ide/#code) |
| [`InitializeInputData`](/ide/) | `void` | `SpeedTreeFragmentInput input, half3 normalTS, out InputData inputData` | [`<URP>/Shaders/Nature/SpeedTree8Passes.hlsl`](/ide/) | [322](/ide/#code) |
| [`InitializeInputData`](/ide/) | `void` | `VaryingsParticle input, half3 normalTS, out InputData inputData` | [`<URP>/Shaders/Particles/ParticlesLitForwardPass.hlsl`](/ide/) | [7](/ide/#code) |
| [`InitializeInputData`](/ide/) | `void` | `VaryingsParticle input, half3 normalTS, out InputData inputData` | [`<URP>/Shaders/Particles/ParticlesLitGbufferPass.hlsl`](/ide/) | [7](/ide/#code) |
| [`InitializeInputData`](/ide/) | `void` | `VaryingsParticle input, half3 normalTS, out InputData inputData` | [`<URP>/Shaders/Particles/ParticlesSimpleLitForwardPass.hlsl`](/ide/) | [7](/ide/#code) |
| [`InitializeInputData`](/ide/) | `void` | `VaryingsParticle input, half3 normalTS, out InputData inputData` | [`<URP>/Shaders/Particles/ParticlesSimpleLitGBufferPass.hlsl`](/ide/) | [8](/ide/#code) |
| [`InitializeInputData`](/ide/) | `void` | `VaryingsParticle input, SurfaceData surfaceData, out InputData inputData` | [`<URP>/Shaders/Particles/ParticlesUnlitForwardPass.hlsl`](/ide/) | [7](/ide/#code) |
| [`InitializeInputData`](/ide/) | `void` | `Varyings input, half3 normalTS, out InputData inputData` | [`<URP>/Shaders/SimpleLitForwardPass.hlsl`](/ide/) | [59](/ide/#code) |
| [`InitializeInputData`](/ide/) | `void` | `Varyings input, half3 normalTS, out InputData inputData` | [`<URP>/Shaders/SimpleLitGBufferPass.hlsl`](/ide/) | [59](/ide/#code) |
| [`InitializeInputData`](/ide/) | `void` | `Varyings input, out InputData inputData` | [`<URP>/Shaders/Terrain/TerrainDetailLitPasses.hlsl`](/ide/) | [37](/ide/#code) |
| [`InitializeInputData`](/ide/) | `void` | `Varyings IN, half3 normalTS, out InputData inputData` | [`<URP>/Shaders/Terrain/TerrainLitPasses.hlsl`](/ide/) | [58](/ide/#code) |
| [`InitializeInputData`](/ide/) | `void` | `GrassVertexOutput input, out InputData inputData` | [`<URP>/Shaders/Terrain/WavingGrassPasses.hlsl`](/ide/) | [45](/ide/#code) |
| [`InitializeInputData`](/ide/) | `void` | `Varyings input, out InputData inputData` | [`<URP>/Shaders/UnlitForwardPass.hlsl`](/ide/) | [40](/ide/#code) |
| [`InitializeInputData`](/ide/) | `void` | `Varyings input, out InputData inputData` | [`<URP>/Shaders/UnlitGBufferPass.hlsl`](/ide/) | [29](/ide/#code) |
| [`InitializeInputDataFog`](/ide/) | `real` | `float4 positionWS, real vertFogFactor` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [387](/ide/#code) |
| [`InitializeParticleLitSurfaceData`](/ide/) | `void` | `float2 uv, float3 blendUv, float4 particleColor, float4 projectedPosition, out SurfaceData outSurfaceData` | [`<URP>/Shaders/Particles/ParticlesLitInput.hlsl`](/ide/) | [90](/ide/#code) |
| [`InitializeParticleLitSurfaceData`](/ide/) | `void` | `ParticleParams params, out SurfaceData outSurfaceData` | [`<URP>/Shaders/Particles/ParticlesLitInput.hlsl`](/ide/) | [128](/ide/#code) |
| [`InitializeParticleSimpleLitSurfaceData`](/ide/) | `void` | `VaryingsParticle input, out SurfaceData outSurfaceData` | [`<URP>/Shaders/Particles/ParticlesSimpleLitGBufferPass.hlsl`](/ide/) | [63](/ide/#code) |
| [`InitializeSimpleLitSurfaceData`](/ide/) | `void` | `float2 uv, out SurfaceData outSurfaceData` | [`<URP>/Shaders/SimpleLitInput.hlsl`](/ide/) | [72](/ide/#code) |
| [`InitializeSimpleLitSurfaceData`](/ide/) | `void` | `GrassVertexOutput input, out SurfaceData outSurfaceData` | [`<URP>/Shaders/Terrain/WavingGrassPasses.hlsl`](/ide/) | [193](/ide/#code) |
| [`InitializeStandardLitSurfaceData`](/ide/) | `void` | `float2 uv, out SurfaceData outSurfaceData` | [`<URP>/Shaders/LitInput.hlsl`](/ide/) | [252](/ide/#code) |
| [`InitializeStandardLitSurfaceData`](/ide/) | `void` | `float2 uv, out SurfaceData outSurfaceData` | [`<URP>/Shaders/Terrain/TerrainLitInput.hlsl`](/ide/) | [125](/ide/#code) |
| [`InitializeSurfaceData`](/ide/) | `void` | `half3 albedo, half alpha, half4 mask, half3 normalTS, out SurfaceData2D surfaceData` | [`<URP>/Shaders/2D/Include/SurfaceData2D.hlsl`](/ide/) | [16](/ide/#code) |
| [`InitializeSurfaceData`](/ide/) | `void` | `half3 albedo, half alpha, half4 mask, out SurfaceData2D surfaceData` | [`<URP>/Shaders/2D/Include/SurfaceData2D.hlsl`](/ide/) | [26](/ide/#code) |
| [`InitializeSurfaceData`](/ide/) | `void` | `half3 albedo, half alpha, out SurfaceData2D surfaceData` | [`<URP>/Shaders/2D/Include/SurfaceData2D.hlsl`](/ide/) | [33](/ide/#code) |
| [`InitializeSurfaceData`](/ide/) | `void` | `ParticleParams particleParams, out SurfaceData surfaceData` | [`<URP>/Shaders/Particles/ParticlesUnlitForwardPass.hlsl`](/ide/) | [54](/ide/#code) |
| [`InitializeSurfaceData`](/ide/) | `void` | `half3 albedo, half alpha, out SurfaceData surfaceData` | [`<URP>/Shaders/Terrain/TerrainDetailLitPasses.hlsl`](/ide/) | [81](/ide/#code) |
| [`InitializeVertData`](/ide/) | `void` | `GrassVertexInput input, inout GrassVertexOutput vertData` | [`<URP>/Shaders/Terrain/WavingGrassPasses.hlsl`](/ide/) | [113](/ide/#code) |
| [`InitializeVertData`](/ide/) | `void` | `GrassVertexDepthOnlyInput input, inout GrassVertexDepthOnlyOutput vertData` | [`<URP>/Shaders/Terrain/WavingGrassPasses.hlsl`](/ide/) | [257](/ide/#code) |
| [`InitParticleParams`](/ide/) | `void` | `VaryingsParticle input, out ParticleParams output` | [`<URP>/ShaderLibrary/Particles.hlsl`](/ide/) | [23](/ide/#code) |
| [`InitRandom`](/ide/) | `float2` | `float2 input` | [`<CORE>/ShaderLibrary/Random.hlsl`](/ide/) | [82](/ide/#code) |
| [`InputDataFromGbufferAndWorldPosition`](/ide/) | `InputData` | `half4 gbuffer2, float3 wsPos` | [`<URP>/ShaderLibrary/UnityGBuffer.deprecated.hlsl`](/ide/) | [115](/ide/#code) |
| [`InsideLegendBar`](/ide/) | `bool` | `float2 texCoord, float4 screenSize, out float xCoord` | [`<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl`](/ide/) | [550](/ide/#code) |
| [`IntegrateGGXAndDisneyDiffuseFGD`](/ide/) | `real4` | `real NdotV, real roughness, uint sampleCount = 4096` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [339](/ide/#code) |
| [`IntegrateLD`](/ide/) | `float4` | `TEXTURECUBE_PARAM(tex, sampl), TEXTURE2D(ggxIblSamples), real3 V, real3 N, real roughness, real index, // Current MIP level minus one real invOmegaP, uint sampleCount, // Must be a Fibonacci number bool prefilter, bool usePrecomputedSamples` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [419](/ide/#code) |
| [`IntegrateLD_MIS`](/ide/) | `real4` | `TEXTURECUBE_PARAM(envMap, sampler_envMap), TEXTURE2D(marginalRowDensities), TEXTURE2D(conditionalDensities), real3 V, real3 N, real roughness, real invOmegaP, uint width, uint height, uint sampleCount, bool prefilter` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [608](/ide/#code) |
| [`IntegrateLDCharlie`](/ide/) | `real4` | `TEXTURECUBE_PARAM(tex, sampl), real3 N, real roughness, uint sampleCount, real invFaceCenterTexelSolidAngle` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [535](/ide/#code) |
| [`InterleavedGradientNoise`](/ide/) | `float` | `float2 pixCoord, int frameCount` | [`<CORE>/ShaderLibrary/Random.hlsl`](/ide/) | [93](/ide/#code) |
| [`InterleaveQuad`](/ide/) | `uint` | `uint2 quad` | [`<CORE>/ShaderLibrary/SpaceFillingCurves.hlsl`](/ide/) | [72](/ide/#code) |
| [`IntersectRayAABB`](/ide/) | `bool` | `float3 rayOrigin, float3 rayDirection, float3 boxMin, float3 boxMax, float tMin, float tMax, out float tEntr, out float tExit` | [`<CORE>/ShaderLibrary/GeometricTools.hlsl`](/ide/) | [48](/ide/#code) |
| [`IntersectRayAABBSimple`](/ide/) | `float` | `float3 start, float3 dir, float3 boxMin, float3 boxMax` | [`<CORE>/ShaderLibrary/GeometricTools.hlsl`](/ide/) | [78](/ide/#code) |
| [`IntersectRayCone`](/ide/) | `bool` | `float3 rayOrigin, float3 rayDirection, float3 coneOrigin, float3 coneDirection, float3 coneAxisX, float3 coneAxisY, float tMin, float tMax, out float tEntr, out float tExit` | [`<CORE>/ShaderLibrary/GeometricTools.hlsl`](/ide/) | [152](/ide/#code) |
| [`IntersectRayPlane`](/ide/) | `float3` | `float3 rayOrigin, float3 rayDirection, float3 planeOrigin, float3 planeNormal` | [`<CORE>/ShaderLibrary/GeometricTools.hlsl`](/ide/) | [113](/ide/#code) |
| [`IntersectRayPlane`](/ide/) | `bool` | `float3 rayOrigin, float3 rayDirection, float3 planePosition, float3 planeNormal, out float t` | [`<CORE>/ShaderLibrary/GeometricTools.hlsl`](/ide/) | [120](/ide/#code) |
| [`IntersectRaySphere`](/ide/) | `bool` | `float3 start, float3 dir, float radius, out float2 intersections` | [`<CORE>/ShaderLibrary/GeometricTools.hlsl`](/ide/) | [92](/ide/#code) |
| [`IntersectRaySphereSimple`](/ide/) | `float` | `float3 start, float3 dir, float radius` | [`<CORE>/ShaderLibrary/GeometricTools.hlsl`](/ide/) | [104](/ide/#code) |
| [`IntersectSphereAABB`](/ide/) | `bool` | `float3 position, float radius, float3 aabbMin, float3 aabbMax` | [`<CORE>/ShaderLibrary/GeometricTools.hlsl`](/ide/) | [198](/ide/#code) |
| [`Inverse`](/ide/) | `float4x4` | `float4x4 m` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [917](/ide/#code) |
| [`InverseOETF`](/ide/) | `float3` | `float3 inputCol, float maxNits, int hdrEncoding` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [532](/ide/#code) |
| [`InvertibleTonemap`](/ide/) | `real3` | `real3 x` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [617](/ide/#code) |
| [`InvertibleTonemapInverse`](/ide/) | `real3` | `real3 x` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [623](/ide/#code) |
| [`IorToFresnel0`](/ide/) | `real` | `real transmittedIor` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [139](/ide/#code) |
| [`IsAdditionalLightsCookieAtlasTextureAlphaFormat`](/ide/) | `bool` | `` | [`<URP>/ShaderLibrary/LightCookie/LightCookieInput.hlsl`](/ide/) | [82](/ide/#code) |
| [`IsAdditionalLightsCookieAtlasTextureRGBFormat`](/ide/) | `bool` | `` | [`<URP>/ShaderLibrary/LightCookie/LightCookieInput.hlsl`](/ide/) | [77](/ide/#code) |
| [`IsAlphaDiscardEnabled`](/ide/) | `bool` | `` | [`<URP>/ShaderLibrary/Debug/DebuggingCommon.hlsl`](/ide/) | [257](/ide/#code) |
| [`IsAlphaToMaskAvailable`](/ide/) | `bool` | `` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [179](/ide/#code) |
| [`IsBitSet`](/ide/) | `bool` | `uint data, uint offset` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [478](/ide/#code) |
| [`IsDirectionalLight`](/ide/) | `half` | `` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [125](/ide/#code) |
| [`IsDOTSInstancedProperty`](/ide/) | `bool` | `uint metadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [343](/ide/#code) |
| [`IsFinite`](/ide/) | `bool` | `float x` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [649](/ide/#code) |
| [`IsFogEnabled`](/ide/) | `bool` | `` | [`<URP>/ShaderLibrary/Debug/DebuggingCommon.hlsl`](/ide/) | [266](/ide/#code) |
| [`IsInCIExyMapping`](/ide/) | `bool` | `float2 xy` | [`<URP>/Shaders/Debug/HDRDebugView.shader`](/ide/) | [52](/ide/#code) |
| [`IsInf`](/ide/) | `bool` | `float x` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [629](/ide/#code) |
| [`IsLightCookieEnabled`](/ide/) | `bool` | `int lightBufferIndex` | [`<URP>/ShaderLibrary/LightCookie/LightCookieInput.hlsl`](/ide/) | [106](/ide/#code) |
| [`IsLightingFeatureEnabled`](/ide/) | `bool` | `uint bitMask` | [`<URP>/ShaderLibrary/Debug/DebuggingCommon.hlsl`](/ide/) | [282](/ide/#code) |
| [`IsMainLightCookieEnabled`](/ide/) | `bool` | `` | [`<URP>/ShaderLibrary/LightCookie/LightCookieInput.hlsl`](/ide/) | [101](/ide/#code) |
| [`IsMainLightCookieTextureAlphaFormat`](/ide/) | `bool` | `` | [`<URP>/ShaderLibrary/LightCookie/LightCookieInput.hlsl`](/ide/) | [72](/ide/#code) |
| [`IsMainLightCookieTextureRGBFormat`](/ide/) | `bool` | `` | [`<URP>/ShaderLibrary/LightCookie/LightCookieInput.hlsl`](/ide/) | [67](/ide/#code) |
| [`IsMatchingLightLayer`](/ide/) | `bool` | `uint lightLayers, uint renderingLayers` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [550](/ide/#code) |
| [`IsNaN`](/ide/) | `bool` | `float x` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [609](/ide/#code) |
| [`IsNormalized`](/ide/) | `bool` | `float3 inVec` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1565](/ide/#code) |
| [`IsNormalized`](/ide/) | `bool` | `half3 inVec` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1571](/ide/#code) |
| [`IsOnlyAOLightingFeatureEnabled`](/ide/) | `bool` | `` | [`<URP>/ShaderLibrary/Debug/DebuggingCommon.hlsl`](/ide/) | [291](/ide/#code) |
| [`IsotropicPhaseFunction`](/ide/) | `real` | `` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [200](/ide/#code) |
| [`IsPerspectiveProjection`](/ide/) | `bool` | `` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [49](/ide/#code) |
| [`IsPointInTriangle`](/ide/) | `bool` | `float2 p, float2 a, float2 b, float2 c` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [443](/ide/#code) |
| [`IsPointLight`](/ide/) | `half` | `` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [130](/ide/#code) |
| [`IsPositiveFinite`](/ide/) | `bool` | `float x` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [659](/ide/#code) |
| [`IsPower2`](/ide/) | `bool` | `uint x` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [687](/ide/#code) |
| [`IsSpotLight`](/ide/) | `half` | `` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [120](/ide/#code) |
| [`IsSurfaceTypeOpaque`](/ide/) | `bool` | `half surfaceType` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [160](/ide/#code) |
| [`IsSurfaceTypeTransparent`](/ide/) | `bool` | `half surfaceType` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [166](/ide/#code) |
| [`JenkinsHash`](/ide/) | `uint` | `uint x` | [`<CORE>/ShaderLibrary/Random.hlsl`](/ide/) | [16](/ide/#code) |
| [`JenkinsHash`](/ide/) | `uint` | `uint2 v` | [`<CORE>/ShaderLibrary/Random.hlsl`](/ide/) | [27](/ide/#code) |
| [`JenkinsHash`](/ide/) | `uint` | `uint3 v` | [`<CORE>/ShaderLibrary/Random.hlsl`](/ide/) | [32](/ide/#code) |
| [`JenkinsHash`](/ide/) | `uint` | `uint4 v` | [`<CORE>/ShaderLibrary/Random.hlsl`](/ide/) | [37](/ide/#code) |
| [`KawaseBlur`](/ide/) | `half4` | `Varyings input` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [641](/ide/#code) |
| [`KawaseBlurFilter`](/ide/) | `half` | `half2 texCoord, half2 pixelSize, half iteration` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [604](/ide/#code) |
| [`Lambda_GGX`](/ide/) | `float` | `float roughness, float3 V` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [189](/ide/#code) |
| [`Lambert`](/ide/) | `real` | `` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [405](/ide/#code) |
| [`LambertNoPI`](/ide/) | `real` | `` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [400](/ide/#code) |
| [`LatlongToDirectionCoordinate`](/ide/) | `float3` | `float2 coord` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1155](/ide/#code) |
| [`Length2`](/ide/) | `float` | `float3 v` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [902](/ide/#code) |
| [`LerpWhiteTo`](/ide/) | `real` | `real b, real t` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [352](/ide/#code) |
| [`LerpWhiteTo`](/ide/) | `real3` | `real3 b, real t` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [359](/ide/#code) |
| [`LightingLambert`](/ide/) | `half3` | `half3 lightColor, half3 lightDir, half3 normal` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [32](/ide/#code) |
| [`LightingPhysicallyBased`](/ide/) | `half3` | `BRDFData brdfData, BRDFData brdfDataClearCoat, half3 lightColor, half3 lightDirectionWS, float lightAttenuation, half3 normalWS, half3 viewDirectionWS, half clearCoatMask, bool specularHighlightsOff` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [48](/ide/#code) |
| [`LightingPhysicallyBased`](/ide/) | `half3` | `BRDFData brdfData, BRDFData brdfDataClearCoat, Light light, half3 normalWS, half3 viewDirectionWS, half clearCoatMask, bool specularHighlightsOff` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [83](/ide/#code) |
| [`LightingPhysicallyBased`](/ide/) | `half3` | `BRDFData brdfData, Light light, half3 normalWS, half3 viewDirectionWS` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [89](/ide/#code) |
| [`LightingPhysicallyBased`](/ide/) | `half3` | `BRDFData brdfData, half3 lightColor, half3 lightDirectionWS, float lightAttenuation, half3 normalWS, half3 viewDirectionWS` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [100](/ide/#code) |
| [`LightingPhysicallyBased`](/ide/) | `half3` | `BRDFData brdfData, Light light, half3 normalWS, half3 viewDirectionWS, bool specularHighlightsOff` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [110](/ide/#code) |
| [`LightingPhysicallyBased`](/ide/) | `half3` | `BRDFData brdfData, half3 lightColor, half3 lightDirectionWS, float lightAttenuation, half3 normalWS, half3 viewDirectionWS, bool specularHighlightsOff` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [116](/ide/#code) |
| [`LightingSpecular`](/ide/) | `half3` | `half3 lightColor, half3 lightDir, half3 normal, half3 viewDir, half4 specular, half smoothness` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [38](/ide/#code) |
| [`linear_to_bt1886`](/ide/) | `half3` | `half3 x, half gamma, half Lw, half Lb` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [795](/ide/#code) |
| [`Linear01Depth`](/ide/) | `float` | `float depth, float4 zBufferParam` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1198](/ide/#code) |
| [`Linear01DepthFromNear`](/ide/) | `float` | `float depth, float4 zBufferParam` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1184](/ide/#code) |
| [`LinearDepthToEyeDepth`](/ide/) | `half` | `half rawDepth` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [524](/ide/#code) |
| [`LinearDepthToEyeDepth`](/ide/) | `float` | `float rawDepth` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [533](/ide/#code) |
| [`LinearEyeDepth`](/ide/) | `float` | `float depth, float4 zBufferParam` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1208](/ide/#code) |
| [`LinearEyeDepth`](/ide/) | `float` | `float2 positionNDC, float deviceDepth, float4 invProjParam` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1217](/ide/#code) |
| [`LinearEyeDepth`](/ide/) | `float` | `float3 positionWS, float4x4 viewMatrix` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1229](/ide/#code) |
| [`LinearizeRGBA`](/ide/) | `real4` | `real4 value` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [51](/ide/#code) |
| [`LinearizeRGBD`](/ide/) | `real4` | `real4 value` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [64](/ide/#code) |
| [`LinearToGamma20`](/ide/) | `real` | `real c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [30](/ide/#code) |
| [`LinearToGamma20`](/ide/) | `real3` | `real3 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [35](/ide/#code) |
| [`LinearToGamma20`](/ide/) | `real4` | `real4 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [40](/ide/#code) |
| [`LinearToGamma22`](/ide/) | `real` | `real c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [61](/ide/#code) |
| [`LinearToGamma22`](/ide/) | `real3` | `real3 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [66](/ide/#code) |
| [`LinearToGamma22`](/ide/) | `real4` | `real4 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [71](/ide/#code) |
| [`LinearToLMS`](/ide/) | `float3` | `float3 x` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [252](/ide/#code) |
| [`LinearToLogC`](/ide/) | `float3` | `float3 x` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [371](/ide/#code) |
| [`LinearToLogC_Precise`](/ide/) | `real` | `real x` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [360](/ide/#code) |
| [`LinearToPostFxSpace`](/ide/) | `half4` | `float4 src` | [`<URP>/Shaders/PostProcessing/TemporalAA.hlsl`](/ide/) | [112](/ide/#code) |
| [`LinearToPQ`](/ide/) | `float` | `float value, float maxPQValue` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [43](/ide/#code) |
| [`LinearToPQ`](/ide/) | `float` | `float value` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [52](/ide/#code) |
| [`LinearToPQ`](/ide/) | `float3` | `float3 value, float maxPQValue` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [57](/ide/#code) |
| [`LinearToPQ`](/ide/) | `float3` | `float3 value` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [66](/ide/#code) |
| [`LinearToPQForLUT`](/ide/) | `float3` | `float3 inputCol` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [511](/ide/#code) |
| [`LinearToSRGB`](/ide/) | `real` | `real c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [103](/ide/#code) |
| [`LinearToSRGB`](/ide/) | `real2` | `real2 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [108](/ide/#code) |
| [`LinearToSRGB`](/ide/) | `real3` | `real3 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [113](/ide/#code) |
| [`LinearToSRGB`](/ide/) | `real4` | `real4 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [118](/ide/#code) |
| [`LineCoverageMask`](/ide/) | `uint2` | `float2 v0, float2 v1, float thickness, float caps` | [`<CORE>/ShaderLibrary/Coverage.hlsl`](/ide/) | [408](/ide/#code) |
| [`LitFragment`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/2D/Mesh2D-Lit-Default.shader`](/ide/) | [61](/ide/#code) |
| [`LitFragment`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/2D/Sprite-Lit-Default.shader`](/ide/) | [74](/ide/#code) |
| [`LitGBufferPassFragment`](/ide/) | `GBufferFragOutput` | `Varyings input` | [`<URP>/Shaders/LitGBufferPass.hlsl`](/ide/) | [199](/ide/#code) |
| [`LitGBufferPassVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/LitGBufferPass.hlsl`](/ide/) | [139](/ide/#code) |
| [`LitPassFragment`](/ide/) | `void` | `Varyings input , out half4 outColor : SV_Target0 #ifdef _WRITE_RENDERING_LAYERS , out uint outRenderingLayers : SV_Target1 #endif` | [`<URP>/Shaders/LitForwardPass.hlsl`](/ide/) | [223](/ide/#code) |
| [`LitPassFragmentSimple`](/ide/) | `void` | `Varyings input , out half4 outColor : SV_Target0 #ifdef _WRITE_RENDERING_LAYERS , out uint outRenderingLayers : SV_Target1 #endif` | [`<URP>/Shaders/SimpleLitForwardPass.hlsl`](/ide/) | [192](/ide/#code) |
| [`LitPassFragmentSimple`](/ide/) | `GBufferFragOutput` | `Varyings input` | [`<URP>/Shaders/SimpleLitGBufferPass.hlsl`](/ide/) | [180](/ide/#code) |
| [`LitPassVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/LitForwardPass.hlsl`](/ide/) | [158](/ide/#code) |
| [`LitPassVertexSimple`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/SimpleLitForwardPass.hlsl`](/ide/) | [141](/ide/#code) |
| [`LitPassVertexSimple`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/SimpleLitGBufferPass.hlsl`](/ide/) | [137](/ide/#code) |
| [`LitVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/2D/Mesh2D-Lit-Default.shader`](/ide/) | [56](/ide/#code) |
| [`LitVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/2D/Sprite-Lit-Default.shader`](/ide/) | [62](/ide/#code) |
| [`LMSToLinear`](/ide/) | `float3` | `float3 x` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [264](/ide/#code) |
| [`LoadDOTSIndirectInstanceIndex`](/ide/) | `uint` | `uint indirectIndex` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [303](/ide/#code) |
| [`LoadDOTSInstancedData_float2x4`](/ide/) | `float2x4` | `uint metadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [626](/ide/#code) |
| [`LoadDOTSInstancedData_float2x4`](/ide/) | `float2x4` | `float4 default_value[2], uint metadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [653](/ide/#code) |
| [`LoadDOTSInstancedData_float2x4`](/ide/) | `float2x4` | `float2x4 default_value, uint metadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [659](/ide/#code) |
| [`LoadDOTSInstancedData_float4x4`](/ide/) | `float4x4` | `uint metadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [570](/ide/#code) |
| [`LoadDOTSInstancedData_float4x4`](/ide/) | `float4x4` | `float4x4 default_value, uint metadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [641](/ide/#code) |
| [`LoadDOTSInstancedData_float4x4_from_float3x4`](/ide/) | `float4x4` | `uint metadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [597](/ide/#code) |
| [`LoadDOTSInstancedData_float4x4_from_float3x4`](/ide/) | `float4x4` | `float4x4 default_value, uint metadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [647](/ide/#code) |
| [`LoadDOTSInstancedData_half`](/ide/) | `half` | `uint metadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [513](/ide/#code) |
| [`LoadDOTSInstancedData_half4`](/ide/) | `half4` | `uint metadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [526](/ide/#code) |
| [`LoadDOTSInstancedData_LightData`](/ide/) | `float4` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [694](/ide/#code) |
| [`LoadDOTSInstancedData_LODFade`](/ide/) | `float4` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [703](/ide/#code) |
| [`LoadDOTSInstancedData_MeshLocalBoundCenter`](/ide/) | `float3` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [670](/ide/#code) |
| [`LoadDOTSInstancedData_MeshLocalBoundExtent`](/ide/) | `float3` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [675](/ide/#code) |
| [`LoadDOTSInstancedData_min16float`](/ide/) | `min16float` | `uint metadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [539](/ide/#code) |
| [`LoadDOTSInstancedData_min16float`](/ide/) | `min16float` | `min16float default_value, uint metadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [557](/ide/#code) |
| [`LoadDOTSInstancedData_min16float4`](/ide/) | `min16float4` | `uint metadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [548](/ide/#code) |
| [`LoadDOTSInstancedData_min16float4`](/ide/) | `min16float4` | `min16float4 default_value, uint metadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [563](/ide/#code) |
| [`LoadDOTSInstancedData_MotionVectorsParams`](/ide/) | `float4` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [680](/ide/#code) |
| [`LoadDOTSInstancedData_ProbesOcclusion`](/ide/) | `real4` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [758](/ide/#code) |
| [`LoadDOTSInstancedData_RendererBounds_Max`](/ide/) | `float3` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [760](/ide/#code) |
| [`LoadDOTSInstancedData_RendererBounds_Min`](/ide/) | `float3` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [759](/ide/#code) |
| [`LoadDOTSInstancedData_RenderingLayer`](/ide/) | `float4` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [665](/ide/#code) |
| [`LoadDOTSInstancedData_SelectionValue`](/ide/) | `float4` | `uint metadata, uint submeshIndex, float4 globalSelectionID` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [762](/ide/#code) |
| [`LoadDOTSInstancedData_SHAb`](/ide/) | `real4` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [753](/ide/#code) |
| [`LoadDOTSInstancedData_SHAg`](/ide/) | `real4` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [752](/ide/#code) |
| [`LoadDOTSInstancedData_SHAr`](/ide/) | `real4` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [751](/ide/#code) |
| [`LoadDOTSInstancedData_SHBb`](/ide/) | `real4` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [756](/ide/#code) |
| [`LoadDOTSInstancedData_SHBg`](/ide/) | `real4` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [755](/ide/#code) |
| [`LoadDOTSInstancedData_SHBr`](/ide/) | `real4` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [754](/ide/#code) |
| [`LoadDOTSInstancedData_SHC`](/ide/) | `real4` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [757](/ide/#code) |
| [`LoadDOTSInstancedData_WorldTransformParams`](/ide/) | `float4` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [688](/ide/#code) |
| [`LoadDOTSInstancedDataOverridden_float2x4`](/ide/) | `float2x4` | `uint metadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [633](/ide/#code) |
| [`LoadDOTSInstancedDataOverridden_float4x4`](/ide/) | `float4x4` | `uint metadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [583](/ide/#code) |
| [`LoadDOTSInstancedDataOverridden_float4x4_from_float3x4`](/ide/) | `float4x4` | `uint metadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [611](/ide/#code) |
| [`LoadDOTSInstancedDataOverridden_half`](/ide/) | `half` | `uint metadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [519](/ide/#code) |
| [`LoadDOTSInstancedDataOverridden_half4`](/ide/) | `half4` | `uint metadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [532](/ide/#code) |
| [`LoadDOTSInstancedDataOverridden_min16float`](/ide/) | `min16float` | `uint metadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [543](/ide/#code) |
| [`LoadDOTSInstancedDataOverridden_min16float4`](/ide/) | `min16float4` | `uint metadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [552](/ide/#code) |
| [`LoadGBuffers`](/ide/) | `void` | `uint2 unCoord2, out half4 gBuffer0, out half4 gBuffer1, out half4 gBuffer2, out float depth, out uint renderingLayers, out half4 shadowMask` | [`<URP>/ShaderLibrary/GBufferInput.hlsl`](/ide/) | [63](/ide/#code) |
| [`LoadSceneColor`](/ide/) | `float3` | `uint2 uv` | [`<URP>/ShaderLibrary/DeclareOpaqueTexture.hlsl`](/ide/) | [16](/ide/#code) |
| [`LoadSceneDepth`](/ide/) | `float` | `uint2 pixelCoords` | [`<URP>/ShaderLibrary/DeclareDepthTexture.hlsl`](/ide/) | [23](/ide/#code) |
| [`LoadSceneNormals`](/ide/) | `float3` | `uint2 pixelCoords` | [`<URP>/ShaderLibrary/DeclareNormalsTexture.hlsl`](/ide/) | [31](/ide/#code) |
| [`LoadSceneRenderingLayer`](/ide/) | `uint` | `uint2 uvCoord` | [`<URP>/ShaderLibrary/DeclareRenderingLayerTexture.hlsl`](/ide/) | [7](/ide/#code) |
| [`LODDitheringTransition`](/ide/) | `void` | `uint2 fadeMaskSeed, float ditherFactor` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1667](/ide/#code) |
| [`LODDitheringTransition`](/ide/) | `void` | `uint3 fadeMaskSeed, float ditherFactor` | [`<CORE>/ShaderLibrary/CommonDeprecated.hlsl`](/ide/) | [8](/ide/#code) |
| [`LODFadeCrossFade`](/ide/) | `void` | `float4 positionCS` | [`<URP>/ShaderLibrary/LODCrossFade.hlsl`](/ide/) | [15](/ide/#code) |
| [`LogCToLinear`](/ide/) | `float3` | `float3 x` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [395](/ide/#code) |
| [`LogCToLinear_Precise`](/ide/) | `real` | `real x` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [384](/ide/#code) |
| [`LumaRangeReduction`](/ide/) | `float` | `float input, float minNits, float maxNits, int mode` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [641](/ide/#code) |
| [`Luminance`](/ide/) | `real` | `real3 linearRgb` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [172](/ide/#code) |
| [`Luminance`](/ide/) | `real` | `real4 linearRgba` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [178](/ide/#code) |
| [`MainLightRealtimeShadow`](/ide/) | `half` | `float4 shadowCoord, half4 shadowParams, ShadowSamplingData shadowSamplingData` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [372](/ide/#code) |
| [`MainLightRealtimeShadow`](/ide/) | `half` | `float4 shadowCoord` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [385](/ide/#code) |
| [`MainLightShadow`](/ide/) | `half` | `float4 shadowCoord, float3 positionWS, half4 shadowMask, half4 occlusionProbeChannels` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [477](/ide/#code) |
| [`MakeStackInfo`](/ide/) | `StackInfo` | `VtInputParameters vt` | [`<CORE>/ShaderLibrary/TextureStack.hlsl`](/ide/) | [363](/ide/#code) |
| [`MapCubeToSphere`](/ide/) | `real3` | `real3 v` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [19](/ide/#code) |
| [`MaskRenderingFragment`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/2D/Include/SpriteMaskShared.hlsl`](/ide/) | [34](/ide/#code) |
| [`MaskRenderingVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/2D/Include/SpriteMaskShared.hlsl`](/ide/) | [24](/ide/#code) |
| [`Max_float`](/ide/) | `float` | `` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [802](/ide/#code) |
| [`Max_half`](/ide/) | `half` | `` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [805](/ide/#code) |
| [`MetallicFromReflectivity`](/ide/) | `half` | `half reflectivity` | [`<URP>/ShaderLibrary/BRDF.hlsl`](/ide/) | [44](/ide/#code) |
| [`MetaVertexPosition`](/ide/) | `float4` | `float4 positionOS, float2 uv1, float2 uv2, float4 uv1ST, float4 uv2ST` | [`<URP>/ShaderLibrary/MetaInput.hlsl`](/ide/) | [10](/ide/#code) |
| [`Min_float`](/ide/) | `float` | `` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [801](/ide/#code) |
| [`Min_half`](/ide/) | `half` | `` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [804](/ide/#code) |
| [`MipmapLevelToPerceptualRoughness`](/ide/) | `real` | `real mipmapLevel` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [61](/ide/#code) |
| [`MixFog`](/ide/) | `half3` | `half3 fragColor, half fogFactor` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [513](/ide/#code) |
| [`MixFog`](/ide/) | `float3` | `float3 fragColor, float fogFactor` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [518](/ide/#code) |
| [`MixFogColor`](/ide/) | `half3` | `half3 fragColor, half3 fogColor, half fogFactor` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [452](/ide/#code) |
| [`MixFogColor`](/ide/) | `float3` | `float3 fragColor, float3 fogColor, float fogFactor` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [483](/ide/#code) |
| [`MixParticleColor`](/ide/) | `half4` | `half4 baseColor, half4 particleColor, half4 colorAddSubDiff` | [`<URP>/ShaderLibrary/Particles.hlsl`](/ide/) | [63](/ide/#code) |
| [`MixRealtimeAndBakedGI`](/ide/) | `void` | `inout Light light, half3 normalWS, inout half3 bakedGI` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [592](/ide/#code) |
| [`MixRealtimeAndBakedGI`](/ide/) | `void` | `inout Light light, half3 normalWS, inout half3 bakedGI, half4 shadowMask` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [600](/ide/#code) |
| [`MixRealtimeAndBakedGI`](/ide/) | `void` | `inout Light light, half3 normalWS, inout half3 bakedGI, AmbientOcclusionFactor aoFactor` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [605](/ide/#code) |
| [`MixRealtimeAndBakedShadows`](/ide/) | `half` | `half realtimeShadow, half bakedShadow, half shadowFade` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [456](/ide/#code) |
| [`moncurve_r`](/ide/) | `half` | `half y, half gamma, half offs` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [747](/ide/#code) |
| [`NearlyEqual`](/ide/) | `bool` | `float a, float b, float epsilon` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [809](/ide/#code) |
| [`NeutralCurve`](/ide/) | `real3` | `float3 x, real a, real b, real c, real d, real e, real f` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [525](/ide/#code) |
| [`NeutralTonemap`](/ide/) | `real3` | `real3 x` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [535](/ide/#code) |
| [`NLerp`](/ide/) | `float3` | `float3 A, float3 B, float t` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [897](/ide/#code) |
| [`NormalFiltering`](/ide/) | `float` | `float perceptualSmoothness, float variance, float threshold` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [183](/ide/#code) |
| [`NormalizeNormalPerPixel`](/ide/) | `half3` | `half3 normalWS` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [294](/ide/#code) |
| [`NormalizeNormalPerPixel`](/ide/) | `float3` | `float3 normalWS` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [304](/ide/#code) |
| [`NormalizeNormalPerVertex`](/ide/) | `half3` | `half3 normalWS` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [284](/ide/#code) |
| [`NormalizeNormalPerVertex`](/ide/) | `float3` | `float3 normalWS` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [289](/ide/#code) |
| [`NormalMapMix`](/ide/) | `void` | `float4 uvSplat01, float4 uvSplat23, inout half4 splatControl, inout half3 mixedNormal` | [`<URP>/Shaders/Terrain/TerrainLitPasses.hlsl`](/ide/) | [147](/ide/#code) |
| [`NormalsRenderingFragment`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/2D/Mesh2D-Lit-Default.shader`](/ide/) | [100](/ide/#code) |
| [`NormalsRenderingFragment`](/ide/) | `half4` | `Varyings i` | [`<URP>/Shaders/2D/RenderAs2D-Flattening.shader`](/ide/) | [130](/ide/#code) |
| [`NormalsRenderingFragment`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/2D/Sprite-Lit-Default.shader`](/ide/) | [127](/ide/#code) |
| [`NormalsRenderingShared`](/ide/) | `half4` | `half4 color, half3 normalTS, half3 tangent, half3 bitangent, half3 normal` | [`<URP>/Shaders/2D/Include/NormalsRenderingShared.hlsl`](/ide/) | [4](/ide/#code) |
| [`NormalsRenderingVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/2D/Mesh2D-Lit-Default.shader`](/ide/) | [95](/ide/#code) |
| [`NormalsRenderingVertex`](/ide/) | `Varyings` | `Attributes attributes` | [`<URP>/Shaders/2D/RenderAs2D-Flattening.shader`](/ide/) | [114](/ide/#code) |
| [`NormalsRenderingVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/2D/Sprite-Lit-Default.shader`](/ide/) | [115](/ide/#code) |
| [`ODT_1000nits_ToAP1`](/ide/) | `half3` | `half3 oces` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [1470](/ide/#code) |
| [`ODT_2000nits_ToAP1`](/ide/) | `half3` | `half3 oces` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [1486](/ide/#code) |
| [`ODT_4000nits_ToAP1`](/ide/) | `half3` | `half3 oces` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [1502](/ide/#code) |
| [`ODT_P3DCI_48nits`](/ide/) | `half3` | `half3 oces` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [1362](/ide/#code) |
| [`ODT_Rec2020_1000nits_ToLinear`](/ide/) | `half3` | `half3 oces` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [1434](/ide/#code) |
| [`ODT_Rec2020_100nits_dim`](/ide/) | `half3` | `half3 oces` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [1278](/ide/#code) |
| [`ODT_Rec709_100nits_dim`](/ide/) | `half3` | `half3 oces` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [1072](/ide/#code) |
| [`ODT_Rec709_D60sim_100nits_dim`](/ide/) | `half3` | `half3 oces` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [1166](/ide/#code) |
| [`ODT_RGBmonitor_100nits_dim`](/ide/) | `half3` | `half3 oces` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [860](/ide/#code) |
| [`ODT_RGBmonitor_D60sim_100nits_dim`](/ide/) | `half3` | `half3 oces` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [960](/ide/#code) |
| [`OETF`](/ide/) | `float3` | `float3 inputCol, float maxNits` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [478](/ide/#code) |
| [`OneMinusReflectivityMetallic`](/ide/) | `half` | `half metallic` | [`<URP>/ShaderLibrary/BRDF.hlsl`](/ide/) | [33](/ide/#code) |
| [`OpacityFromOpticalDepth`](/ide/) | `float` | `float opticalDepth` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [22](/ide/#code) |
| [`OpacityFromOpticalDepth`](/ide/) | `float3` | `float3 opticalDepth` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [27](/ide/#code) |
| [`OpticalDepthFromOpacity`](/ide/) | `float` | `float opacity` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [32](/ide/#code) |
| [`OpticalDepthFromOpacity`](/ide/) | `float3` | `float3 opacity` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [37](/ide/#code) |
| [`OpticalDepthHeightFog`](/ide/) | `float` | `real baseExtinction, real baseHeight, real2 heightExponents, real cosZenith, real startHeight, real intervalLength` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [137](/ide/#code) |
| [`OpticalDepthHeightFog`](/ide/) | `float` | `real baseExtinction, real baseHeight, real2 heightExponents, real cosZenith, real startHeight` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [162](/ide/#code) |
| [`OpticalDepthHomogeneousMedium`](/ide/) | `real` | `real extinction, real intervalLength` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [105](/ide/#code) |
| [`OptimizeProjectionMatrix`](/ide/) | `float4x4` | `float4x4 M` | [`<URP>/ShaderLibrary/UnityInput.hlsl`](/ide/) | [301](/ide/#code) |
| [`OrientationToDirection`](/ide/) | `float2` | `float orientation` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1170](/ide/#code) |
| [`Orthonormalize`](/ide/) | `real3` | `real3 tangent, real3 normal` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [849](/ide/#code) |
| [`OutputAlpha`](/ide/) | `half` | `half alpha, bool isTransparent` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [239](/ide/#code) |
| [`OverdrawLegendBucketInterval`](/ide/) | `uint` | `uint maxOverdrawCount` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [344](/ide/#code) |
| [`OverlayHeatMap`](/ide/) | `float4` | `uint2 pixCoord, uint2 tileSize, uint n, uint maxN, float opacity` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [244](/ide/#code) |
| [`OverlayHeatMapNoNumber`](/ide/) | `float4` | `uint2 pixCoord, uint2 tileSize, uint n, uint maxN, float opacity` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [265](/ide/#code) |
| [`P`](/ide/) | `float` | `float B, float Ks, float L_max` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [583](/ide/#code) |
| [`PACK_BITS25`](/ide/) | `{` | `_,_,x,_,_, _,_,x,_,_, _,x,x,x,_, x,x,x,x,x, _,_,_,x,_), PACK_BITS25(x,x,x,x,x, _,x,x,x,_, x,x,x,x,x, _,x,x,x,_, _,x,x,x,_` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [83](/ide/#code) |
| [`PACK_BITS25`](/ide/) | `{` | `_,x,_,x,_, _,x,x,_,_, x,_,_,_,x, _,_,_,_,x, _,_,_,x,_), PACK_BITS25(x,_,_,_,_, x,_,_,_,x, _,_,_,_,x, x,_,_,_,x, x,_,_,_,x` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [84](/ide/#code) |
| [`PACK_BITS25`](/ide/) | `{` | `x,_,_,_,x, x,_,x,_,_, x,_,_,_,x, _,_,_,x,_, _,_,x,x,_), PACK_BITS25(x,_,_,_,_, x,_,_,_,_, _,_,_,x,_, x,_,_,_,x, x,_,_,_,x` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [85](/ide/#code) |
| [`PACK_BITS25`](/ide/) | `{` | `x,_,_,_,x, _,_,x,_,_, _,_,_,_,x, _,_,x,_,_, _,x,_,x,_), PACK_BITS25(x,_,x,x,_, x,_,_,_,_, _,_,_,x,_, x,_,_,_,x, x,_,_,_,x` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [86](/ide/#code) |
| [`PACK_BITS25`](/ide/) | `{` | `x,_,_,_,x, _,_,x,_,_, _,_,_,x,_, _,x,x,x,_, _,x,_,x,_), PACK_BITS25(x,x,_,_,x, x,x,x,x,_, _,_,x,_,_, _,x,x,x,_, _,x,x,x,x` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [87](/ide/#code) |
| [`PACK_BITS25`](/ide/) | `{` | `x,_,_,_,x, _,_,x,_,_, _,_,x,_,_, _,_,_,_,x, x,_,_,x,_), PACK_BITS25(_,_,_,_,x, x,_,_,_,x, _,_,x,_,_, x,_,_,_,x, _,_,_,_,x` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [88](/ide/#code) |
| [`PACK_BITS25`](/ide/) | `{` | `x,_,_,_,x, _,_,x,_,_, _,x,_,_,_, _,_,_,_,x, x,x,x,x,x), PACK_BITS25(_,_,_,_,x, x,_,_,_,x, _,x,_,_,_, x,_,_,_,x, _,_,_,_,x` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [89](/ide/#code) |
| [`PACK_BITS25`](/ide/) | `{` | `_,x,_,x,_, _,_,x,_,_, x,_,_,_,_, x,_,_,_,x, _,_,_,x,_), PACK_BITS25(x,_,_,_,x, x,_,_,_,x, _,x,_,_,_, x,_,_,_,x, x,_,_,_,x` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [90](/ide/#code) |
| [`Pack2Byte`](/ide/) | `real` | `real2 inputs` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [395](/ide/#code) |
| [`PackAONormal`](/ide/) | `half4` | `half ao, half3 n` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [142](/ide/#code) |
| [`PackByte`](/ide/) | `real` | `uint i` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [358](/ide/#code) |
| [`PackEmissiveRGBM`](/ide/) | `real4` | `real3 rgb` | [`<CORE>/ShaderLibrary/EntityLighting.hlsl`](/ide/) | [151](/ide/#code) |
| [`PackFloat2To8`](/ide/) | `float` | `float2 f` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [562](/ide/#code) |
| [`PackFloat2To888`](/ide/) | `float3` | `float2 f` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [538](/ide/#code) |
| [`PackFloat2To888UInt`](/ide/) | `uint3` | `float2 f` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [527](/ide/#code) |
| [`PackFloatInt`](/ide/) | `real` | `real f, uint i, real maxi, real precision` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [421](/ide/#code) |
| [`PackFloatInt10bit`](/ide/) | `real` | `real f, uint i, real maxi` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [456](/ide/#code) |
| [`PackFloatInt16bit`](/ide/) | `real` | `real f, uint i, real maxi` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [466](/ide/#code) |
| [`PackFloatInt8bit`](/ide/) | `real` | `real f, uint i, real maxi` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [446](/ide/#code) |
| [`PackFloatToR8G8`](/ide/) | `real2` | `real f` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [511](/ide/#code) |
| [`PackFloatToUInt`](/ide/) | `uint` | `real src, uint offset, uint numBits` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [481](/ide/#code) |
| [`PackGBufferMaterialFlags`](/ide/) | `float` | `uint materialFlags` | [`<URP>/ShaderLibrary/GBufferCommon.hlsl`](/ide/) | [108](/ide/#code) |
| [`PackGBufferNormal`](/ide/) | `half3` | `half3 normalWS` | [`<URP>/ShaderLibrary/GBufferCommon.hlsl`](/ide/) | [120](/ide/#code) |
| [`PackGBufferNormal`](/ide/) | `half3` | `half3 normalWS` | [`<URP>/ShaderLibrary/GBufferCommon.hlsl`](/ide/) | [136](/ide/#code) |
| [`PackGBuffersBRDFData`](/ide/) | `GBufferFragOutput` | `BRDFData brdfData, InputData inputData, half smoothness, half3 globalIllumination, half occlusion = 1.0` | [`<URP>/ShaderLibrary/GBufferOutput.hlsl`](/ide/) | [76](/ide/#code) |
| [`PackGBuffersSurfaceData`](/ide/) | `GBufferFragOutput` | `SurfaceData surfaceData, InputData inputData, half3 globalIllumination` | [`<URP>/ShaderLibrary/GBufferOutput.hlsl`](/ide/) | [38](/ide/#code) |
| [`PackHeightmap`](/ide/) | `real4` | `real height` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1513](/ide/#code) |
| [`PackHeightmap`](/ide/) | `real4` | `real height` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1529](/ide/#code) |
| [`PackInt`](/ide/) | `real` | `uint i, uint numBits` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [344](/ide/#code) |
| [`PackMaterialFlags`](/ide/) | `float` | `uint materialFlags` | [`<URP>/ShaderLibrary/UnityGBuffer.deprecated.hlsl`](/ide/) | [135](/ide/#code) |
| [`PackNormal`](/ide/) | `half3` | `half3 n` | [`<URP>/ShaderLibrary/UnityGBuffer.deprecated.hlsl`](/ide/) | [147](/ide/#code) |
| [`PackNormalHemiOctEncode`](/ide/) | `real2` | `real3 n` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [86](/ide/#code) |
| [`PackNormalMaxComponent`](/ide/) | `real3` | `real3 n` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [12](/ide/#code) |
| [`PackNormalOctQuadEncode`](/ide/) | `float2` | `float3 n` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [57](/ide/#code) |
| [`PackNormalOctRectEncode`](/ide/) | `real2` | `real3 n` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [25](/ide/#code) |
| [`PackNormalTetraEncode`](/ide/) | `real2` | `float3 n, out uint faceIndex` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [128](/ide/#code) |
| [`PackQuat`](/ide/) | `real4` | `real4 quat` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [307](/ide/#code) |
| [`PackSH`](/ide/) | `void` | `RWStructuredBuffer<float4> buffer, float sh[27]` | [`<CORE>/ShaderLibrary/SphericalHarmonics.hlsl`](/ide/) | [193](/ide/#code) |
| [`PackShort`](/ide/) | `real` | `uint i` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [370](/ide/#code) |
| [`PackShortHi`](/ide/) | `real` | `uint i` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [389](/ide/#code) |
| [`PackShortLo`](/ide/) | `real` | `uint i` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [382](/ide/#code) |
| [`PackToLogLuv`](/ide/) | `real4` | `real3 vRGB` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [236](/ide/#code) |
| [`PackToR10G10B10A2`](/ide/) | `uint` | `real4 rgba` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [492](/ide/#code) |
| [`PackToR11G11B10f`](/ide/) | `uint` | `float3 rgb` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [272](/ide/#code) |
| [`PackToR5G6B5`](/ide/) | `float2` | `float3 rgb` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [592](/ide/#code) |
| [`PackToR7G7B6`](/ide/) | `uint` | `float3 rgb` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [608](/ide/#code) |
| [`Panini_Generic`](/ide/) | `float2` | `float2 view_pos, float d` | [`<URP>/Shaders/PostProcessing/PaniniProjection.shader`](/ide/) | [55](/ide/#code) |
| [`Panini_UnitDistance`](/ide/) | `float2` | `float2 view_pos` | [`<URP>/Shaders/PostProcessing/PaniniProjection.shader`](/ide/) | [13](/ide/#code) |
| [`ParallaxMapping`](/ide/) | `float2` | `TEXTURE2D_PARAM(heightMap, sampler_heightMap), half3 viewDirTS, half scale, float2 uv` | [`<CORE>/ShaderLibrary/ParallaxMapping.hlsl`](/ide/) | [39](/ide/#code) |
| [`ParallaxMappingChannel`](/ide/) | `float2` | `TEXTURE2D_PARAM(heightMap, sampler_heightMap), half3 viewDirTS, half scale, float2 uv, int channel` | [`<CORE>/ShaderLibrary/ParallaxMapping.hlsl`](/ide/) | [46](/ide/#code) |
| [`ParallaxOffset1Step`](/ide/) | `half2` | `half height, half amplitude, half3 viewDirTS` | [`<CORE>/ShaderLibrary/ParallaxMapping.hlsl`](/ide/) | [30](/ide/#code) |
| [`Part1By1`](/ide/) | `uint` | `uint x` | [`<CORE>/ShaderLibrary/SpaceFillingCurves.hlsl`](/ide/) | [6](/ide/#code) |
| [`Part1By2`](/ide/) | `uint` | `uint x` | [`<CORE>/ShaderLibrary/SpaceFillingCurves.hlsl`](/ide/) | [18](/ide/#code) |
| [`ParticleInstancingMatrices`](/ide/) | `void` | `out float4x4 objectToWorld, out float4x4 worldToObject` | [`<URP>/ShaderLibrary/ParticlesInstancing.hlsl`](/ide/) | [25](/ide/#code) |
| [`ParticleInstancingSetup`](/ide/) | `void` | `` | [`<URP>/ShaderLibrary/ParticlesInstancing.hlsl`](/ide/) | [55](/ide/#code) |
| [`ParticleInstancingSetup`](/ide/) | `void` | `` | [`<URP>/ShaderLibrary/ParticlesInstancing.hlsl`](/ide/) | [62](/ide/#code) |
| [`ParticlesGBufferFragment`](/ide/) | `GBufferFragOutput` | `VaryingsParticle input` | [`<URP>/Shaders/Particles/ParticlesLitGbufferPass.hlsl`](/ide/) | [112](/ide/#code) |
| [`ParticlesGBufferVertex`](/ide/) | `VaryingsParticle` | `AttributesParticle input` | [`<URP>/Shaders/Particles/ParticlesLitGbufferPass.hlsl`](/ide/) | [66](/ide/#code) |
| [`ParticlesLitFragment`](/ide/) | `half4` | `VaryingsParticle input` | [`<URP>/Shaders/Particles/ParticlesLitForwardPass.hlsl`](/ide/) | [121](/ide/#code) |
| [`ParticlesLitFragment`](/ide/) | `half4` | `VaryingsParticle input` | [`<URP>/Shaders/Particles/ParticlesSimpleLitForwardPass.hlsl`](/ide/) | [119](/ide/#code) |
| [`ParticlesLitGBufferFragment`](/ide/) | `GBufferFragOutput` | `VaryingsParticle input` | [`<URP>/Shaders/Particles/ParticlesSimpleLitGBufferPass.hlsl`](/ide/) | [145](/ide/#code) |
| [`ParticlesLitGBufferVertex`](/ide/) | `VaryingsParticle` | `AttributesParticle input` | [`<URP>/Shaders/Particles/ParticlesSimpleLitGBufferPass.hlsl`](/ide/) | [95](/ide/#code) |
| [`ParticlesLitVertex`](/ide/) | `VaryingsParticle` | `AttributesParticle input` | [`<URP>/Shaders/Particles/ParticlesLitForwardPass.hlsl`](/ide/) | [66](/ide/#code) |
| [`ParticlesLitVertex`](/ide/) | `VaryingsParticle` | `AttributesParticle input` | [`<URP>/Shaders/Particles/ParticlesSimpleLitForwardPass.hlsl`](/ide/) | [65](/ide/#code) |
| [`PatryApproxLinToPQ`](/ide/) | `float3` | `float3 x` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [461](/ide/#code) |
| [`PerceptualInvWeight`](/ide/) | `float` | `float3 c` | [`<URP>/Shaders/PostProcessing/TemporalAA.hlsl`](/ide/) | [81](/ide/#code) |
| [`PerceptualRoughnessBeckmannToGGX`](/ide/) | `real` | `real perceptualRoughnessBeckmann` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [87](/ide/#code) |
| [`PerceptualRoughnessToMipmapLevel`](/ide/) | `real` | `real perceptualRoughness, uint maxMipLevel` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [27](/ide/#code) |
| [`PerceptualRoughnessToMipmapLevel`](/ide/) | `real` | `real perceptualRoughness` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [34](/ide/#code) |
| [`PerceptualRoughnessToMipmapLevel`](/ide/) | `real` | `real perceptualRoughness, real NdotR` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [44](/ide/#code) |
| [`PerceptualRoughnessToPerceptualSmoothness`](/ide/) | `real` | `real perceptualRoughness` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [98](/ide/#code) |
| [`PerceptualRoughnessToRoughness`](/ide/) | `real` | `real perceptualRoughness` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [29](/ide/#code) |
| [`PerceptualSmoothnessToPerceptualRoughness`](/ide/) | `real` | `real perceptualSmoothness` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [50](/ide/#code) |
| [`PerceptualSmoothnessToRoughness`](/ide/) | `real` | `real perceptualSmoothness` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [45](/ide/#code) |
| [`PerceptualToWorking`](/ide/) | `float4` | `float4 c` | [`<URP>/Shaders/PostProcessing/TemporalAA.hlsl`](/ide/) | [96](/ide/#code) |
| [`PerceptualWeight`](/ide/) | `float` | `float3 c` | [`<URP>/Shaders/PostProcessing/TemporalAA.hlsl`](/ide/) | [72](/ide/#code) |
| [`PerformRangeReduction`](/ide/) | `float3` | `float3 input, float minNits, float maxNits` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [615](/ide/#code) |
| [`PerformRangeReduction`](/ide/) | `float3` | `float3 input, float minNits, float maxNits, int mode, float hueShift` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [734](/ide/#code) |
| [`PhongTessellation`](/ide/) | `real3` | `real3 positionWS, real3 p0, real3 p1, real3 p2, real3 n0, real3 n1, real3 n2, real3 baryCoords, real shape` | [`<CORE>/ShaderLibrary/Tessellation.hlsl`](/ide/) | [5](/ide/#code) |
| [`PickSamplePoint`](/ide/) | `half3` | `float2 uv, int sampleIndex, half sampleIndexHalf, half rcpSampleCount, half3 normal_o, float2 pixelDensity` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [185](/ide/#code) |
| [`PillowWindowing`](/ide/) | `real` | `real3 center, real3 xAxis, real3 yAxis, real halfLength, real halfHeight, real rangeAttenuationScale, real rangeAttenuationBias` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [169](/ide/#code) |
| [`Pixel`](/ide/) | `void` | `Varyings input` | [`<URP>/Shaders/Utils/StencilDitherMaskSeed.shader`](/ide/) | [48](/ide/#code) |
| [`PointAt`](/ide/) | `float2` | `float xv` | [`<CORE>/ShaderLibrary/Coverage.hlsl`](/ide/) | [271](/ide/#code) |
| [`PolygonFormFactor`](/ide/) | `real3` | `real4x3 L, real3 L4, uint n` | [`<CORE>/ShaderLibrary/AreaLighting.hlsl`](/ide/) | [130](/ide/#code) |
| [`PolygonIrradiance`](/ide/) | `real` | `real4x3 L, out real3 F` | [`<CORE>/ShaderLibrary/AreaLighting.hlsl`](/ide/) | [196](/ide/#code) |
| [`PolygonIrradianceFromVectorFormFactor`](/ide/) | `real` | `float3 F` | [`<CORE>/ShaderLibrary/AreaLighting.hlsl`](/ide/) | [180](/ide/#code) |
| [`PostFxSpaceToLinear`](/ide/) | `half4` | `float4 src` | [`<URP>/Shaders/PostProcessing/TemporalAA.hlsl`](/ide/) | [102](/ide/#code) |
| [`Pow4`](/ide/) | `real` | `real x` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [908](/ide/#code) |
| [`PQToLinear`](/ide/) | `float` | `float value` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [71](/ide/#code) |
| [`PQToLinear`](/ide/) | `float` | `float value, float maxPQValue` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [78](/ide/#code) |
| [`PQToLinear`](/ide/) | `float3` | `float3 value, float maxPQValue` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [83](/ide/#code) |
| [`PQToLinear`](/ide/) | `float3` | `float3 value` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [92](/ide/#code) |
| [`PrepareVT`](/ide/) | `StackInfo` | `VTProperty vtProperty, VtInputParameters vtParams` | [`<CORE>/ShaderLibrary/TextureStack.hlsl`](/ide/) | [282](/ide/#code) |
| [`PrepareVT`](/ide/) | `StackInfo` | `VTProperty vtProperty, VtInputParameters vtParams` | [`<CORE>/ShaderLibrary/TextureStack.hlsl`](/ide/) | [404](/ide/#code) |
| [`ProcessColorForHDR`](/ide/) | `float3` | `float3 colorLinear` | [`<URP>/Shaders/PostProcessing/LutBuilderHdr.shader`](/ide/) | [206](/ide/#code) |
| [`ProcessUIForHDR`](/ide/) | `float3` | `float3 uiSample, float paperWhite, float maxNits` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [847](/ide/#code) |
| [`ProjectedSpaceGeometricNormalFiltering`](/ide/) | `float` | `float perceptualSmoothness, float3 geometricNormalWS, float screenSpaceVariance, float threshold` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [224](/ide/#code) |
| [`ProjectedSpaceNormalFiltering`](/ide/) | `float` | `float perceptualSmoothness, float variance, float threshold` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [192](/ide/#code) |
| [`ProjectPointOnPlane`](/ide/) | `float3` | `float3 position, float3 planePosition, float3 planeNormal` | [`<CORE>/ShaderLibrary/GeometricTools.hlsl`](/ide/) | [217](/ide/#code) |
| [`ProjectShadow`](/ide/) | `Varyings` | `Attributes v` | [`<URP>/Shaders/2D/Include/ShadowProjectVertex.hlsl`](/ide/) | [99](/ide/#code) |
| [`ProjectShadowVertexToWS`](/ide/) | `float4` | `float2 vertex, float2 otherEndPt, float2 contractDir, float shadowType, float3 lightPos, float3 shadowModelScale, float4x4 shadowModelMatrix, float4x4 shadowModelInvMatrix, float shadowContractionDistance, float shadowRadius, float softShadowAngle` | [`<URP>/Shaders/2D/Include/ShadowProjectVertex.hlsl`](/ide/) | [61](/ide/#code) |
| [`PunctualLightAttenuation`](/ide/) | `real` | `real4 distances, real rangeAttenuationScale, real rangeAttenuationBias, real lightAngleScale, real lightAngleOffset` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [125](/ide/#code) |
| [`QuadReadAcrossDiagonal`](/ide/) | `float` | `float value, int2 screenPos` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [538](/ide/#code) |
| [`QuadReadAcrossX`](/ide/) | `float` | `float value, int2 screenPos` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [528](/ide/#code) |
| [`QuadReadAcrossY`](/ide/) | `float` | `float value, int2 screenPos` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [533](/ide/#code) |
| [`QuadReadFloat3AcrossDiagonal`](/ide/) | `float3` | `float3 val, int2 positionSS` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [567](/ide/#code) |
| [`QuadReadFloat3AcrossX`](/ide/) | `float3` | `float3 val, int2 positionSS` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [547](/ide/#code) |
| [`QuadReadFloat3AcrossY`](/ide/) | `float3` | `float3 val, int2 positionSS` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [557](/ide/#code) |
| [`QuadReadFloat4AcrossDiagonal`](/ide/) | `float4` | `float4 val, int2 positionSS` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [572](/ide/#code) |
| [`QuadReadFloat4AcrossX`](/ide/) | `float4` | `float4 val, int2 positionSS` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [552](/ide/#code) |
| [`QuadReadFloat4AcrossY`](/ide/) | `float4` | `float4 val, int2 positionSS` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [562](/ide/#code) |
| [`Quantize10`](/ide/) | `float3` | `float3 x` | [`<CORE>/ShaderLibrary/BC6H.hlsl`](/ide/) | [23](/ide/#code) |
| [`Quantize7`](/ide/) | `float3` | `float3 x` | [`<CORE>/ShaderLibrary/BC6H.hlsl`](/ide/) | [13](/ide/#code) |
| [`Quantize9`](/ide/) | `float3` | `float3 x` | [`<CORE>/ShaderLibrary/BC6H.hlsl`](/ide/) | [18](/ide/#code) |
| [`RadToDeg`](/ide/) | `real` | `real rad` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [678](/ide/#code) |
| [`RayleighPhaseFunction`](/ide/) | `real` | `real cosTheta` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [205](/ide/#code) |
| [`RayPlaneSegmentIntersect`](/ide/) | `bool` | `in float3 rayOrigin, in float3 rayDirection, float3 planeNormal, float planeDistance, inout float3 intersectionPoint` | [`<CORE>/ShaderLibrary/GeometricTools.hlsl`](/ide/) | [136](/ide/#code) |
| [`ReconstructNormal`](/ide/) | `half3` | `float2 uv, float linearDepth, float3 vpos, float2 pixelDensity` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [276](/ide/#code) |
| [`ReconstructNormalDerivative`](/ide/) | `half3` | `float2 positionSS, float deviceDepth` | [`<URP>/ShaderLibrary/NormalReconstruction.hlsl`](/ide/) | [35](/ide/#code) |
| [`ReconstructNormalDerivative`](/ide/) | `half3` | `float2 positionSS` | [`<URP>/ShaderLibrary/NormalReconstruction.hlsl`](/ide/) | [56](/ide/#code) |
| [`ReconstructNormalTap3`](/ide/) | `half3` | `float2 positionSS` | [`<URP>/ShaderLibrary/NormalReconstruction.hlsl`](/ide/) | [66](/ide/#code) |
| [`ReconstructNormalTap4`](/ide/) | `half3` | `float2 positionSS` | [`<URP>/ShaderLibrary/NormalReconstruction.hlsl`](/ide/) | [87](/ide/#code) |
| [`ReconstructNormalTap5`](/ide/) | `half3` | `float2 positionSS` | [`<URP>/ShaderLibrary/NormalReconstruction.hlsl`](/ide/) | [107](/ide/#code) |
| [`ReconstructNormalTap9`](/ide/) | `half3` | `float2 positionSS` | [`<URP>/ShaderLibrary/NormalReconstruction.hlsl`](/ide/) | [136](/ide/#code) |
| [`ReconstructViewPos`](/ide/) | `half3` | `float2 uv, float linearDepth` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [240](/ide/#code) |
| [`ReconvolveAmbientProbeWithPower`](/ide/) | `void` | `float diffusePower, inout float4 SHCoefficients[7]` | [`<CORE>/ShaderLibrary/AmbientProbe.hlsl`](/ide/) | [9](/ide/#code) |
| [`RectangleSDF`](/ide/) | `float` | `float2 position, float2 bound` | [`<CORE>/ShaderLibrary/SDF2D.hlsl`](/ide/) | [11](/ide/#code) |
| [`ReflectivitySpecular`](/ide/) | `half` | `half3 specular` | [`<URP>/ShaderLibrary/BRDF.hlsl`](/ide/) | [28](/ide/#code) |
| [`RefractionModelBox`](/ide/) | `RefractionModelResult` | `real3 V, float3 positionWS, real3 normalWS, real ior, real thickness` | [`<CORE>/ShaderLibrary/Refraction.hlsl`](/ide/) | [51](/ide/#code) |
| [`RefractionModelSphere`](/ide/) | `RefractionModelResult` | `real3 V, float3 positionWS, real3 normalWS, real ior, real thickness` | [`<CORE>/ShaderLibrary/Refraction.hlsl`](/ide/) | [15](/ide/#code) |
| [`ReinhardTonemap`](/ide/) | `float` | `float x, float peakValue` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [571](/ide/#code) |
| [`Remap`](/ide/) | `float` | `float origFrom, float origTo, float targetFrom, float targetTo, float value` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [957](/ide/#code) |
| [`Remap01ToHalfTexelCoord`](/ide/) | `real2` | `real2 coord, real2 size` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [871](/ide/#code) |
| [`RemapFoveatedRenderingDensity`](/ide/) | `float2` | `float2 uv, bool yFlip = false` | [`<CORE>/ShaderLibrary/API/FoveatedRendering_Metal.hlsl`](/ide/) | [34](/ide/#code) |
| [`RemapFoveatedRenderingLinearToNonUniform`](/ide/) | `float2` | `float2 uv, bool yFlip = false` | [`<CORE>/ShaderLibrary/API/FoveatedRendering_Metal.hlsl`](/ide/) | [15](/ide/#code) |
| [`RemapFoveatedRenderingNonUniformToLinear`](/ide/) | `float2` | `float2 uv, bool yFlip = false` | [`<CORE>/ShaderLibrary/API/FoveatedRendering_Metal.hlsl`](/ide/) | [46](/ide/#code) |
| [`RemapFoveatedRenderingNonUniformToLinearCS`](/ide/) | `float2` | `float2 uv, bool yFlip = false` | [`<CORE>/ShaderLibrary/API/FoveatedRendering_Metal.hlsl`](/ide/) | [65](/ide/#code) |
| [`RemapFoveatedRenderingPrevFrameDensity`](/ide/) | `float2` | `float2 uv, bool yFlip = false` | [`<CORE>/ShaderLibrary/API/FoveatedRendering_Metal.hlsl`](/ide/) | [40](/ide/#code) |
| [`RemapFoveatedRenderingPrevFrameLinearToNonUniform`](/ide/) | `float2` | `float2 uv, bool yFlip = false` | [`<CORE>/ShaderLibrary/API/FoveatedRendering_Metal.hlsl`](/ide/) | [28](/ide/#code) |
| [`RemapFoveatedRenderingPrevFrameNonUniformToLinear`](/ide/) | `float2` | `float2 uv, bool yFlip = false` | [`<CORE>/ShaderLibrary/API/FoveatedRendering_Metal.hlsl`](/ide/) | [59](/ide/#code) |
| [`RemapHalfTexelCoordTo01`](/ide/) | `real2` | `real2 coord, real2 size` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [862](/ide/#code) |
| [`RemapLaneTo8x16`](/ide/) | `uint2` | `` | [`<CORE>/ShaderLibrary/Threading.hlsl`](/ide/) | [151](/ide/#code) |
| [`RemapSourceRange`](/ide/) | `half4` | `half4 source` | [`<URP>/ShaderLibrary/Debug/DebuggingFullscreen.hlsl`](/ide/) | [23](/ide/#code) |
| [`RenderDebugHDR`](/ide/) | `void` | `half4 color, float2 uv, inout half4 debugColor` | [`<URP>/Shaders/Debug/HDRDebugView.shader`](/ide/) | [79](/ide/#code) |
| [`RepeatOctahedralUV`](/ide/) | `float2` | `float u, float v` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1706](/ide/#code) |
| [`ReverseBits32`](/ide/) | `uint` | `uint bits` | [`<CORE>/ShaderLibrary/Sampling/Hammersley.hlsl`](/ide/) | [9](/ide/#code) |
| [`rgb_2_hue`](/ide/) | `half` | `half3 rgb` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [358](/ide/#code) |
| [`rgb_2_saturation`](/ide/) | `half` | `half3 rgb` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [320](/ide/#code) |
| [`rgb_2_yc`](/ide/) | `half` | `half3 rgb` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [328](/ide/#code) |
| [`RgbToHsv`](/ide/) | `real3` | `real3 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [280](/ide/#code) |
| [`RGBtoxy`](/ide/) | `float2` | `float3 rgb` | [`<URP>/Shaders/Debug/HDRDebugView.shader`](/ide/) | [31](/ide/#code) |
| [`RGBToYCoCg`](/ide/) | `real3` | `real3 rgb` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [214](/ide/#code) |
| [`roll_white_fwd`](/ide/) | `half` | `half x, // color value to adjust (white scaled to around 1.0) half new_wht, // white adjustment (e.g. 0.9 for 10% darkening) half width // adjusted width (e.g. 0.25 for top quarter of the tone scale)` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [770](/ide/#code) |
| [`Rotate`](/ide/) | `float3` | `float3 pivot, float3 position, float3 rotationAxis, float angle` | [`<CORE>/ShaderLibrary/GeometricTools.hlsl`](/ide/) | [9](/ide/#code) |
| [`Rotate709ToLMS`](/ide/) | `float3` | `float3 Rec709Input` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [238](/ide/#code) |
| [`RotateHue`](/ide/) | `real` | `real value, real low, real hi` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [297](/ide/#code) |
| [`RotateICtCpToOutputSpace`](/ide/) | `float3` | `float3 ICtCp` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [420](/ide/#code) |
| [`RotateICtCpToP3D65`](/ide/) | `float3` | `float3 ICtCp` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [415](/ide/#code) |
| [`RotateICtCpToPQLMS`](/ide/) | `float3` | `float3 ICtCp` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [387](/ide/#code) |
| [`RotateICtCpToRec2020`](/ide/) | `float3` | `float3 ICtCp` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [405](/ide/#code) |
| [`RotateICtCpToRec709`](/ide/) | `float3` | `float3 ICtCp` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [410](/ide/#code) |
| [`RotateICtCpToXYZ`](/ide/) | `float3` | `float3 ICtCp` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [398](/ide/#code) |
| [`RotateLMSToICtCp`](/ide/) | `float3` | `float3 lms` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [261](/ide/#code) |
| [`RotateLMSToXYZ`](/ide/) | `float3` | `float3 LMSInput` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [291](/ide/#code) |
| [`RotateOutputSpaceToICtCp`](/ide/) | `float3` | `float3 inputColor` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [276](/ide/#code) |
| [`RotateOutputSpaceToRec709`](/ide/) | `float3` | `float3 ODTInput` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [209](/ide/#code) |
| [`RotateOutputSpaceToXYZ`](/ide/) | `float3` | `float3 rgb` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [370](/ide/#code) |
| [`RotateP3D65ToRec2020`](/ide/) | `float3` | `float3 P3D65Input` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [165](/ide/#code) |
| [`RotateP3D65ToRec709`](/ide/) | `float3` | `float3 P3D65Input` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [154](/ide/#code) |
| [`RotateP3D65ToXYZ`](/ide/) | `float3` | `float3 rgb` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [359](/ide/#code) |
| [`RotatePQLMSToICtCp`](/ide/) | `float3` | `float3 LMSInput` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [250](/ide/#code) |
| [`RotateRec2020ToICtCp`](/ide/) | `float3` | `float3 Rec2020` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [267](/ide/#code) |
| [`RotateRec2020ToLMS`](/ide/) | `float3` | `float3 Rec2020Input` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [226](/ide/#code) |
| [`RotateRec2020ToOutputSpace`](/ide/) | `float3` | `float3 Rec2020Input` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [193](/ide/#code) |
| [`RotateRec2020ToP3D65`](/ide/) | `float3` | `float3 Rec2020Input` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [144](/ide/#code) |
| [`RotateRec2020ToRec709`](/ide/) | `float3` | `float3 Rec2020Input` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [134](/ide/#code) |
| [`RotateRec2020ToXYZ`](/ide/) | `float3` | `float3 rgb` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [348](/ide/#code) |
| [`RotateRec709ToOutputSpace`](/ide/) | `float3` | `float3 Rec709Input` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [176](/ide/#code) |
| [`RotateRec709ToP3D65`](/ide/) | `float3` | `float3 Rec709Input` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [123](/ide/#code) |
| [`RotateRec709ToRec2020`](/ide/) | `float3` | `float3 Rec709Input` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [111](/ide/#code) |
| [`RotateRec709ToXYZ`](/ide/) | `float3` | `float3 rgb` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [338](/ide/#code) |
| [`RotateToColorGradeOutputSpace`](/ide/) | `float3` | `float3 gradedColor` | [`<URP>/Shaders/PostProcessing/LutBuilderHdr.shader`](/ide/) | [56](/ide/#code) |
| [`RotateVectorByQuat`](/ide/) | `float3` | `float4 quarternion, float3 v` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [962](/ide/#code) |
| [`RotateXYZToOutputSpace`](/ide/) | `float3` | `float3 xyz` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [322](/ide/#code) |
| [`RotateXYZToP3D65`](/ide/) | `float3` | `float3 XYZ` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [317](/ide/#code) |
| [`RotateXYZToRec2020`](/ide/) | `float3` | `float3 XYZ` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [301](/ide/#code) |
| [`RotateXYZToRec709`](/ide/) | `float3` | `float3 XYZ` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [312](/ide/#code) |
| [`RotationFromAxisAngle`](/ide/) | `float3x3` | `float3 A, float sinAngle, float cosAngle` | [`<CORE>/ShaderLibrary/GeometricTools.hlsl`](/ide/) | [16](/ide/#code) |
| [`RoughnessToPerceptualRoughness`](/ide/) | `real` | `real roughness` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [34](/ide/#code) |
| [`RoughnessToPerceptualSmoothness`](/ide/) | `real` | `real roughness` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [40](/ide/#code) |
| [`RoughnessToVariance`](/ide/) | `real` | `real roughness` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [164](/ide/#code) |
| [`RRT`](/ide/) | `half3` | `half3 aces` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [668](/ide/#code) |
| [`SafeDiv`](/ide/) | `real` | `real numer, real denom` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1579](/ide/#code) |
| [`SafeNormalize`](/ide/) | `float3` | `float3 inVec` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1553](/ide/#code) |
| [`SafeNormalize`](/ide/) | `half3` | `half3 inVec` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1559](/ide/#code) |
| [`SafeSqrt`](/ide/) | `real` | `real x` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1585](/ide/#code) |
| [`SampleAdditionalLightCookie`](/ide/) | `real3` | `int perObjectLightIndex, float3 samplePositionWS` | [`<URP>/ShaderLibrary/LightCookie/LightCookie.hlsl`](/ide/) | [84](/ide/#code) |
| [`SampleAdditionalLightCookieDeferred`](/ide/) | `half4` | `int perObjectLightIndex, float3 samplePositionWS` | [`<URP>/Shaders/Utils/StencilDeferred.hlsl`](/ide/) | [146](/ide/#code) |
| [`SampleAdditionalLightsCookieAtlasTexture`](/ide/) | `real4` | `float2 uv` | [`<URP>/ShaderLibrary/LightCookie/LightCookieInput.hlsl`](/ide/) | [94](/ide/#code) |
| [`SampleAlbedo`](/ide/) | `half4` | `float2 uv, float3 blendUv, half4 color, float4 particleColor, float4 projectedPosition, TEXTURE2D_PARAM(albedoMap, sampler_albedoMap)` | [`<URP>/Shaders/Particles/ParticlesLitInput.hlsl`](/ide/) | [42](/ide/#code) |
| [`SampleAlbedo`](/ide/) | `half4` | `TEXTURE2D_PARAM(albedoMap, sampler_albedoMap), ParticleParams params` | [`<URP>/Shaders/Particles/ParticlesLitInput.hlsl`](/ide/) | [66](/ide/#code) |
| [`SampleAlbedo`](/ide/) | `half4` | `float2 uv, float3 blendUv, half4 color, float4 particleColor, float4 projectedPosition, TEXTURE2D_PARAM(albedoMap, sampler_albedoMap)` | [`<URP>/Shaders/Particles/ParticlesSimpleLitInput.hlsl`](/ide/) | [36](/ide/#code) |
| [`SampleAlbedo`](/ide/) | `half4` | `TEXTURE2D_PARAM(albedoMap, sampler_albedoMap), ParticleParams params` | [`<URP>/Shaders/Particles/ParticlesSimpleLitInput.hlsl`](/ide/) | [59](/ide/#code) |
| [`SampleAlbedo`](/ide/) | `half4` | `float2 uv, float3 blendUv, half4 color, float4 particleColor, float4 projectedPosition, TEXTURE2D_PARAM(albedoMap, sampler_albedoMap)` | [`<URP>/Shaders/Particles/ParticlesUnlitInput.hlsl`](/ide/) | [32](/ide/#code) |
| [`SampleAlbedo`](/ide/) | `half4` | `TEXTURE2D_PARAM(albedoMap, sampler_albedoMap), ParticleParams params` | [`<URP>/Shaders/Particles/ParticlesUnlitInput.hlsl`](/ide/) | [58](/ide/#code) |
| [`SampleAlbedoAlpha`](/ide/) | `half4` | `float2 uv, TEXTURE2D_PARAM(albedoAlphaMap, sampler_albedoAlphaMap)` | [`<URP>/ShaderLibrary/SurfaceInput.hlsl`](/ide/) | [34](/ide/#code) |
| [`SampleAmbientOcclusion`](/ide/) | `half` | `float2 normalizedScreenSpaceUV` | [`<URP>/ShaderLibrary/AmbientOcclusion.hlsl`](/ide/) | [19](/ide/#code) |
| [`SampleAndGetLinearEyeDepth`](/ide/) | `float` | `float2 uv` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [233](/ide/#code) |
| [`SampleAnisoGGXDir`](/ide/) | `void` | `real2 u, real3 V, real3 N, real3 tangentX, real3 tangentY, real roughnessT, real roughnessB, out real3 H, out real3 L` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [167](/ide/#code) |
| [`SampleAnisoGGXVisibleNormal`](/ide/) | `void` | `float2 u, float3 V, float3x3 localToWorld, float roughnessX, float roughnessY, out float3 localV, out float3 localH, out float VdotH` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [187](/ide/#code) |
| [`SampleAPVSixWay`](/ide/) | `void` | `APVSample apvSample, half3x3 tbn, out half4 diffuseGIData[3]` | [`<URP>/ShaderLibrary/SixWayLighting.hlsl`](/ide/) | [38](/ide/#code) |
| [`SampleBicubic5TapHalf`](/ide/) | `half4` | `TEXTURE2D_X(sourceTexture), float2 UV, float4 sourceTexture_TexelSize` | [`<URP>/Shaders/PostProcessing/TemporalAA.hlsl`](/ide/) | [179](/ide/#code) |
| [`SampleClearCoat`](/ide/) | `half2` | `float2 uv` | [`<URP>/Shaders/LitInput.hlsl`](/ide/) | [179](/ide/#code) |
| [`SampleColorLinear`](/ide/) | `half4` | `float2 uv, float2 texelOffset` | [`<URP>/Shaders/PostProcessing/TemporalAA.hlsl`](/ide/) | [151](/ide/#code) |
| [`SampleColorPoint`](/ide/) | `half4` | `float2 uv, float2 texelOffset` | [`<URP>/Shaders/PostProcessing/TemporalAA.hlsl`](/ide/) | [146](/ide/#code) |
| [`SampleCone`](/ide/) | `void` | `real2 u, real cosHalfAngle, out real3 dir, out real rcpPdf` | [`<CORE>/ShaderLibrary/Sampling/Sampling.hlsl`](/ide/) | [301](/ide/#code) |
| [`SampleConeStrata`](/ide/) | `real3` | `uint sampleIdx, real rcpSampleCount, real cosHalfApexAngle` | [`<CORE>/ShaderLibrary/Sampling/Sampling.hlsl`](/ide/) | [314](/ide/#code) |
| [`SampleConeUniform`](/ide/) | `real3` | `real u1, real u2, real cosTheta` | [`<CORE>/ShaderLibrary/Sampling/Sampling.hlsl`](/ide/) | [139](/ide/#code) |
| [`SampleCylinder`](/ide/) | `void` | `real2 u, real4x4 localToWorld, real radius, real width, out real lightPdf, out real3 P, out real3 Ns` | [`<CORE>/ShaderLibrary/Sampling/Sampling.hlsl`](/ide/) | [231](/ide/#code) |
| [`SampleDebugFont`](/ide/) | `bool` | `int2 pixCoord, uint digit` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [97](/ide/#code) |
| [`SampleDebugFontNumber2Digits`](/ide/) | `bool` | `int2 pixCoord, uint number` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [115](/ide/#code) |
| [`SampleDebugFontNumber3Digits`](/ide/) | `bool` | `int2 pixCoord, uint number` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [138](/ide/#code) |
| [`SampleDebugFontNumberAllDigits`](/ide/) | `bool` | `int2 pixCoord, uint number` | [`<CORE>/ShaderLibrary/Debug.hlsl`](/ide/) | [165](/ide/#code) |
| [`SampleDepth`](/ide/) | `float` | `float2 uv` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [219](/ide/#code) |
| [`SampleDepth`](/ide/) | `float` | `float2 uv` | [`<URP>/Shaders/Utils/CopyDepthPass.hlsl`](/ide/) | [45](/ide/#code) |
| [`SampleDirectionalLightmap`](/ide/) | `void` | `TEXTURE2D_LIGHTMAP_PARAM(lightmapTex, lightmapSampler), TEXTURE2D_LIGHTMAP_PARAM(lightmapDirTex, lightmapDirSampler), LIGHTMAP_EXTRA_ARGS, float4 transform, float3 normalWS, float3 backNormalWS, bool isStaticLightmap, inout real3 bakeDiffuseLighting, inout real3 backBakeDiffuseLighting` | [`<CORE>/ShaderLibrary/EntityLighting.hlsl`](/ide/) | [289](/ide/#code) |
| [`SampleDirectionalLightmap`](/ide/) | `void` | `TEXTURE2D_LIGHTMAP_PARAM(lightmapTex, lightmapSampler), TEXTURE2D_LIGHTMAP_PARAM(lightmapDirTex, lightmapDirSampler), LIGHTMAP_EXTRA_ARGS, float4 transform, float3 normalWS, float3 backNormalWS, bool isStaticLightmap, real4 ignore, inout real3 bakeDiffuseLighting, inout real3 backBakeDiffuseLighting` | [`<CORE>/ShaderLibrary/EntityLighting.hlsl`](/ide/) | [318](/ide/#code) |
| [`SampleDirectionalLightmap`](/ide/) | `real3` | `TEXTURE2D_LIGHTMAP_PARAM(lightmapTex, lightmapSampler), TEXTURE2D_LIGHTMAP_PARAM(lightmapDirTex, lightmapDirSampler), LIGHTMAP_EXTRA_ARGS, float4 transform, float3 normalWS, bool isStaticLightmap` | [`<CORE>/ShaderLibrary/EntityLighting.hlsl`](/ide/) | [326](/ide/#code) |
| [`SampleDirectionalLightmap`](/ide/) | `real3` | `TEXTURE2D_LIGHTMAP_PARAM(lightmapTex, lightmapSampler), TEXTURE2D_LIGHTMAP_PARAM(lightmapDirTex, lightmapDirSampler), LIGHTMAP_EXTRA_ARGS, float4 transform, float3 normalWS, bool isStaticLightmap, real4 ignore` | [`<CORE>/ShaderLibrary/EntityLighting.hlsl`](/ide/) | [338](/ide/#code) |
| [`SampleDisk`](/ide/) | `void` | `real2 u, real4x4 localToWorld, real radius, out real lightPdf, out real3 P, out real3 Ns` | [`<CORE>/ShaderLibrary/Sampling/Sampling.hlsl`](/ide/) | [280](/ide/#code) |
| [`SampleDiskCubic`](/ide/) | `real2` | `real u1, real u2` | [`<CORE>/ShaderLibrary/Sampling/Sampling.hlsl`](/ide/) | [128](/ide/#code) |
| [`SampleDiskFibonacci`](/ide/) | `real2` | `uint i, uint sampleCount` | [`<CORE>/ShaderLibrary/Sampling/Fibonacci.hlsl`](/ide/) | [282](/ide/#code) |
| [`SampleDiskGolden`](/ide/) | `real2` | `uint i, uint sampleCount` | [`<CORE>/ShaderLibrary/Sampling/Fibonacci.hlsl`](/ide/) | [275](/ide/#code) |
| [`SampleDiskUniform`](/ide/) | `real2` | `real u1, real u2` | [`<CORE>/ShaderLibrary/Sampling/Sampling.hlsl`](/ide/) | [116](/ide/#code) |
| [`SampleEmission`](/ide/) | `half3` | `float2 uv, half3 emissionColor, TEXTURE2D_PARAM(emissionMap, sampler_emissionMap)` | [`<URP>/ShaderLibrary/SurfaceInput.hlsl`](/ide/) | [53](/ide/#code) |
| [`SampleGGXDir`](/ide/) | `void` | `real2 u, real3 V, real3x3 localToWorld, real roughness, out real3 L, out real NdotL, out real NdotH, out real VdotH, bool VeqN = false` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [127](/ide/#code) |
| [`SampleGGXVisibleNormal`](/ide/) | `void` | `float2 u, float3 V, float3x3 localToWorld, float roughness, out float3 localV, out float3 localH, out float VdotH` | [`<CORE>/ShaderLibrary/ImageBasedLighting.hlsl`](/ide/) | [222](/ide/#code) |
| [`SampleHDR`](/ide/) | `half3` | `float2 uv, float2 offset` | [`<URP>/Shaders/PostProcessing/Bloom.shader`](/ide/) | [49](/ide/#code) |
| [`SampleHemisphere`](/ide/) | `void` | `real2 u, real4x4 localToWorld, real radius, out real lightPdf, out real3 P, out real3 Ns` | [`<CORE>/ShaderLibrary/Sampling/Sampling.hlsl`](/ide/) | [208](/ide/#code) |
| [`SampleHemisphereCosine`](/ide/) | `real3` | `real u1, real u2` | [`<CORE>/ShaderLibrary/Sampling/Sampling.hlsl`](/ide/) | [156](/ide/#code) |
| [`SampleHemisphereCosine`](/ide/) | `real3` | `real u1, real u2, real3 normal` | [`<CORE>/ShaderLibrary/Sampling/Sampling.hlsl`](/ide/) | [172](/ide/#code) |
| [`SampleHemisphereFibonacci`](/ide/) | `real2` | `uint i, uint sampleCount` | [`<CORE>/ShaderLibrary/Sampling/Fibonacci.hlsl`](/ide/) | [289](/ide/#code) |
| [`SampleHemisphereUniform`](/ide/) | `real3` | `real u1, real u2` | [`<CORE>/ShaderLibrary/Sampling/Sampling.hlsl`](/ide/) | [181](/ide/#code) |
| [`SampleHenyeyGreenstein`](/ide/) | `bool` | `real3 incomingDir, real anisotropy, real3 inputSample, out real3 outgoingDir, out real pdf` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [234](/ide/#code) |
| [`SampleLightmap`](/ide/) | `half3` | `float2 staticLightmapUV, float2 dynamicLightmapUV, half3 normalWS` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [174](/ide/#code) |
| [`SampleLightmap`](/ide/) | `half3` | `float2 staticLightmapUV, half3 normalWS` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [204](/ide/#code) |
| [`SampleLightmapBicubic`](/ide/) | `float4` | `TEXTURE2D_LIGHTMAP_PARAM(tex, smp), LIGHTMAP_EXTRA_ARGS` | [`<CORE>/ShaderLibrary/EntityLighting.hlsl`](/ide/) | [245](/ide/#code) |
| [`SampleMainLightCookie`](/ide/) | `real3` | `float3 samplePositionWS` | [`<URP>/ShaderLibrary/LightCookie/LightCookie.hlsl`](/ide/) | [71](/ide/#code) |
| [`SampleMainLightCookieTexture`](/ide/) | `real4` | `float2 uv` | [`<URP>/ShaderLibrary/LightCookie/LightCookieInput.hlsl`](/ide/) | [89](/ide/#code) |
| [`SampleMetallicSpecGloss`](/ide/) | `half4` | `float2 uv, half albedoAlpha` | [`<URP>/Shaders/LitInput.hlsl`](/ide/) | [137](/ide/#code) |
| [`SampleMetallicSpecGloss`](/ide/) | `half4` | `float2 uv, half albedoAlpha` | [`<URP>/Shaders/Terrain/TerrainLitInput.hlsl`](/ide/) | [117](/ide/#code) |
| [`SampleNormal`](/ide/) | `half3` | `float2 uv, float linearDepth, float2 pixelDensity` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [335](/ide/#code) |
| [`SampleNormal`](/ide/) | `half3` | `float2 uv, TEXTURE2D_PARAM(bumpMap, sampler_bumpMap), half scale = half(1.0)` | [`<URP>/ShaderLibrary/SurfaceInput.hlsl`](/ide/) | [39](/ide/#code) |
| [`SampleNormalTS`](/ide/) | `half3` | `float2 uv, float3 blendUv, TEXTURE2D_PARAM(bumpMap, sampler_bumpMap), half scale = half(1.0)` | [`<URP>/ShaderLibrary/Particles.hlsl`](/ide/) | [158](/ide/#code) |
| [`SampleOcclusion`](/ide/) | `half` | `float2 uv` | [`<URP>/Shaders/LitInput.hlsl`](/ide/) | [165](/ide/#code) |
| [`SamplePrefilter`](/ide/) | `half3` | `float2 uv, float2 offset` | [`<URP>/Shaders/PostProcessing/Bloom.shader`](/ide/) | [55](/ide/#code) |
| [`SampleProbeOcclusion`](/ide/) | `float4` | `TEXTURE3D_PARAM(SHVolumeTexture, SHVolumeSampler), float3 positionWS, float4x4 WorldToTexture, float transformToLocal, float texelSizeX, float3 probeVolumeMin, float3 probeVolumeSizeInv` | [`<CORE>/ShaderLibrary/EntityLighting.hlsl`](/ide/) | [123](/ide/#code) |
| [`SampleProbeSHVertex`](/ide/) | `half3` | `in float3 absolutePositionWS, in float3 normalWS, in float3 viewDir, out float4 probeOcclusion` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [138](/ide/#code) |
| [`SampleProbeSHVertex`](/ide/) | `half3` | `in float3 absolutePositionWS, in float3 normalWS, in float3 viewDir` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [149](/ide/#code) |
| [`SampleProbeVolumePixel`](/ide/) | `half3` | `in half3 vertexValue, in float3 absolutePositionWS, in float3 normalWS, in float3 viewDir, in float2 positionSS, in float4 vertexProbeOcclusion, out float4 probeOcclusion` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [105](/ide/#code) |
| [`SampleProbeVolumePixel`](/ide/) | `half3` | `in half3 vertexValue, in float3 absolutePositionWS, in float3 normalWS, in float3 viewDir, in float2 positionSS` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [131](/ide/#code) |
| [`SampleProbeVolumeSH4`](/ide/) | `void` | `TEXTURE3D_PARAM(SHVolumeTexture, SHVolumeSampler), float3 positionWS, float3 normalWS, float3 backNormalWS, float4x4 WorldToTexture, float transformToLocal, float texelSizeX, float3 probeVolumeMin, float3 probeVolumeSizeInv, inout float3 bakeDiffuseLighting, inout float3 backBakeDiffuseLighting` | [`<CORE>/ShaderLibrary/EntityLighting.hlsl`](/ide/) | [42](/ide/#code) |
| [`SampleProbeVolumeSH4`](/ide/) | `float3` | `TEXTURE3D_PARAM(SHVolumeTexture, SHVolumeSampler), float3 positionWS, float3 normalWS, float4x4 WorldToTexture, float transformToLocal, float texelSizeX, float3 probeVolumeMin, float3 probeVolumeSizeInv` | [`<CORE>/ShaderLibrary/EntityLighting.hlsl`](/ide/) | [66](/ide/#code) |
| [`SampleProbeVolumeSH9`](/ide/) | `void` | `TEXTURE3D_PARAM(SHVolumeTexture, SHVolumeSampler), float3 positionWS, float3 normalWS, float3 backNormalWS, float4x4 WorldToTexture, float transformToLocal, float texelSizeX, float3 probeVolumeMin, float3 probeVolumeSizeInv, inout float3 bakeDiffuseLighting, inout float3 backBakeDiffuseLighting` | [`<CORE>/ShaderLibrary/EntityLighting.hlsl`](/ide/) | [82](/ide/#code) |
| [`SampleProbeVolumeSH9`](/ide/) | `float3` | `TEXTURE3D_PARAM(SHVolumeTexture, SHVolumeSampler), float3 positionWS, float3 normalWS, float4x4 WorldToTexture, float transformToLocal, float texelSizeX, float3 probeVolumeMin, float3 probeVolumeSizeInv` | [`<CORE>/ShaderLibrary/EntityLighting.hlsl`](/ide/) | [111](/ide/#code) |
| [`SampleProbeVolumeVertex`](/ide/) | `half3` | `in float3 absolutePositionWS, in float3 normalWS, in float3 viewDir, out float4 probeOcclusion` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [80](/ide/#code) |
| [`SampleRectangle`](/ide/) | `void` | `real2 u, real4x4 localToWorld, real width, real height, out real lightPdf, out real3 P, out real3 Ns` | [`<CORE>/ShaderLibrary/Sampling/Sampling.hlsl`](/ide/) | [260](/ide/#code) |
| [`SampleSceneColor`](/ide/) | `float3` | `float2 uv` | [`<URP>/ShaderLibrary/DeclareOpaqueTexture.hlsl`](/ide/) | [10](/ide/#code) |
| [`SampleSceneDepth`](/ide/) | `float` | `float2 uv, SAMPLER(samplerParam)` | [`<URP>/ShaderLibrary/DeclareDepthTexture.hlsl`](/ide/) | [12](/ide/#code) |
| [`SampleSceneDepth`](/ide/) | `float` | `float2 uv` | [`<URP>/ShaderLibrary/DeclareDepthTexture.hlsl`](/ide/) | [18](/ide/#code) |
| [`SampleSceneNormals`](/ide/) | `float3` | `float2 uv, SAMPLER(samplerParam)` | [`<URP>/ShaderLibrary/DeclareNormalsTexture.hlsl`](/ide/) | [12](/ide/#code) |
| [`SampleSceneNormals`](/ide/) | `float3` | `float2 uv` | [`<URP>/ShaderLibrary/DeclareNormalsTexture.hlsl`](/ide/) | [26](/ide/#code) |
| [`SampleScreenSpaceGI`](/ide/) | `half3` | `float2 pos` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [21](/ide/#code) |
| [`SampleScreenSpaceShadowmap`](/ide/) | `half` | `float4 shadowCoord` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [218](/ide/#code) |
| [`SampleSH`](/ide/) | `real3` | `real3 normalWS` | [`<CORE>/ShaderLibrary/AmbientProbe.hlsl`](/ide/) | [69](/ide/#code) |
| [`SampleSH4_L1`](/ide/) | `half3` | `half4 SHCoefficients[3], half3 N` | [`<CORE>/ShaderLibrary/SphericalHarmonics.hlsl`](/ide/) | [90](/ide/#code) |
| [`SampleSH4_L1`](/ide/) | `float3` | `float4 SHCoefficients[3], float3 N` | [`<CORE>/ShaderLibrary/SphericalHarmonics.hlsl`](/ide/) | [144](/ide/#code) |
| [`SampleSH9`](/ide/) | `half3` | `half4 SHCoefficients[7], half3 N` | [`<CORE>/ShaderLibrary/SphericalHarmonics.hlsl`](/ide/) | [67](/ide/#code) |
| [`SampleSH9`](/ide/) | `float3` | `float4 SHCoefficients[7], float3 N` | [`<CORE>/ShaderLibrary/SphericalHarmonics.hlsl`](/ide/) | [107](/ide/#code) |
| [`SampleSH9`](/ide/) | `float3` | `StructuredBuffer<float4> data, float3 N` | [`<CORE>/ShaderLibrary/SphericalHarmonics.hlsl`](/ide/) | [130](/ide/#code) |
| [`SampleShadow_ComputeSamples_Tent_3x3`](/ide/) | `void` | `real4 shadowMapTexture_TexelSize, float2 coord, out real fetchesWeights[4], out real2 fetchesUV[4]` | [`<CORE>/ShaderLibrary/Shadow/ShadowSamplingTent.hlsl`](/ide/) | [109](/ide/#code) |
| [`SampleShadow_ComputeSamples_Tent_5x5`](/ide/) | `void` | `real4 shadowMapTexture_TexelSize, float2 coord, out real fetchesWeights[9], out real2 fetchesUV[9]` | [`<CORE>/ShaderLibrary/Shadow/ShadowSamplingTent.hlsl`](/ide/) | [189](/ide/#code) |
| [`SampleShadow_ComputeSamples_Tent_7x7`](/ide/) | `void` | `real4 shadowMapTexture_TexelSize, float2 coord, out real fetchesWeights[16], out real2 fetchesUV[16]` | [`<CORE>/ShaderLibrary/Shadow/ShadowSamplingTent.hlsl`](/ide/) | [257](/ide/#code) |
| [`SampleShadow_GetTexelAreas_Tent_3x3`](/ide/) | `void` | `real offset, out real4 computedArea, out real4 computedAreaUncut` | [`<CORE>/ShaderLibrary/Shadow/ShadowSamplingTent.hlsl`](/ide/) | [27](/ide/#code) |
| [`SampleShadow_GetTexelWeights_Tent_3x3`](/ide/) | `void` | `real offset, out real4 computedWeight` | [`<CORE>/ShaderLibrary/Shadow/ShadowSamplingTent.hlsl`](/ide/) | [53](/ide/#code) |
| [`SampleShadow_GetTexelWeights_Tent_5x5`](/ide/) | `void` | `real offset, out real3 texelsWeightsA, out real3 texelsWeightsB` | [`<CORE>/ShaderLibrary/Shadow/ShadowSamplingTent.hlsl`](/ide/) | [65](/ide/#code) |
| [`SampleShadow_GetTexelWeights_Tent_7x7`](/ide/) | `void` | `real offset, out real4 texelsWeightsA, out real4 texelsWeightsB` | [`<CORE>/ShaderLibrary/Shadow/ShadowSamplingTent.hlsl`](/ide/) | [88](/ide/#code) |
| [`SampleShadow_GetTriangleTexelArea`](/ide/) | `real` | `real triangleHeight` | [`<CORE>/ShaderLibrary/Shadow/ShadowSamplingTent.hlsl`](/ide/) | [15](/ide/#code) |
| [`SampleShadowmap`](/ide/) | `real` | `TEXTURE2D_SHADOW_PARAM(ShadowMap, sampler_ShadowMap), float4 shadowCoord, ShadowSamplingData samplingData, half4 shadowParams, bool isPerspectiveProjection = true` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [306](/ide/#code) |
| [`SampleShadowmap`](/ide/) | `real` | `float4 shadowCoord, TEXTURE2D_SHADOW_PARAM(ShadowMap, sampler_ShadowMap), ShadowSamplingData samplingData, half shadowStrength, bool isPerspectiveProjection = true` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [607](/ide/#code) |
| [`SampleShadowmapFiltered`](/ide/) | `real` | `TEXTURE2D_SHADOW_PARAM(ShadowMap, sampler_ShadowMap), float4 shadowCoord, ShadowSamplingData samplingData` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [286](/ide/#code) |
| [`SampleShadowmapFilteredHighQuality`](/ide/) | `real` | `TEXTURE2D_SHADOW_PARAM(ShadowMap, sampler_ShadowMap), float4 shadowCoord, ShadowSamplingData samplingData` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [262](/ide/#code) |
| [`SampleShadowmapFilteredLowQuality`](/ide/) | `real` | `TEXTURE2D_SHADOW_PARAM(ShadowMap, sampler_ShadowMap), float4 shadowCoord, ShadowSamplingData samplingData` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [234](/ide/#code) |
| [`SampleShadowmapFilteredMediumQuality`](/ide/) | `real` | `TEXTURE2D_SHADOW_PARAM(ShadowMap, sampler_ShadowMap), float4 shadowCoord, ShadowSamplingData samplingData` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [245](/ide/#code) |
| [`SampleSHPixel`](/ide/) | `half3` | `half3 L2Term, half3 normalWS` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [60](/ide/#code) |
| [`SampleSHVertex`](/ide/) | `half3` | `half3 normalWS` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [45](/ide/#code) |
| [`SampleSingleLightmap`](/ide/) | `real3` | `TEXTURE2D_LIGHTMAP_PARAM(lightmapTex, lightmapSampler), LIGHTMAP_EXTRA_ARGS, float4 transform, bool isStaticLightmap` | [`<CORE>/ShaderLibrary/EntityLighting.hlsl`](/ide/) | [266](/ide/#code) |
| [`SampleSingleLightmap`](/ide/) | `real3` | `TEXTURE2D_LIGHTMAP_PARAM(lightmapTex, lightmapSampler), LIGHTMAP_EXTRA_ARGS, float4 transform, bool isStaticLightmap, real4 ignore` | [`<CORE>/ShaderLibrary/EntityLighting.hlsl`](/ide/) | [284](/ide/#code) |
| [`SampleSpecularSmoothness`](/ide/) | `half4` | `float2 uv, float3 blendUv, half alpha, half4 specColor, TEXTURE2D_PARAM(specGlossMap, sampler_specGlossMap)` | [`<URP>/Shaders/Particles/ParticlesSimpleLitInput.hlsl`](/ide/) | [82](/ide/#code) |
| [`SampleSpecularSmoothness`](/ide/) | `half4` | `float2 uv, half alpha, half4 specColor, TEXTURE2D_PARAM(specMap, sampler_specMap)` | [`<URP>/Shaders/SimpleLitInput.hlsl`](/ide/) | [56](/ide/#code) |
| [`SampleSphere`](/ide/) | `void` | `real2 u, real4x4 localToWorld, real radius, out real lightPdf, out real3 P, out real3 Ns` | [`<CORE>/ShaderLibrary/Sampling/Sampling.hlsl`](/ide/) | [189](/ide/#code) |
| [`SampleSphereFibonacci`](/ide/) | `real2` | `uint i, uint sampleCount` | [`<CORE>/ShaderLibrary/Sampling/Fibonacci.hlsl`](/ide/) | [296](/ide/#code) |
| [`SampleSphereUniform`](/ide/) | `real3` | `real u1, real u2` | [`<CORE>/ShaderLibrary/Sampling/Sampling.hlsl`](/ide/) | [147](/ide/#code) |
| [`SampleTerrainHolesTexture`](/ide/) | `float` | `float2 uv` | [`<URP>/Shaders/Terrain/TerrainLitInput.hlsl`](/ide/) | [89](/ide/#code) |
| [`SampleTexture2DArrayBicubic`](/ide/) | `float4` | `TEXTURE2D_ARRAY_PARAM(tex, smp), float2 coord, float slice, float4 texSize` | [`<CORE>/ShaderLibrary/Filtering.hlsl`](/ide/) | [126](/ide/#code) |
| [`SampleTexture2DArrayBicubicLOD`](/ide/) | `float4` | `TEXTURE2D_ARRAY_PARAM(tex, smp), float2 coord, float slice, float4 texSize, int lod` | [`<CORE>/ShaderLibrary/Filtering.hlsl`](/ide/) | [141](/ide/#code) |
| [`SampleTexture2DBicubic`](/ide/) | `float4` | `TEXTURE2D_PARAM(tex, smp), float2 coord, float4 texSize, float2 maxCoord, uint unused /* needed to match signature of texarray version below */` | [`<CORE>/ShaderLibrary/Filtering.hlsl`](/ide/) | [111](/ide/#code) |
| [`SampleTexture2DBicubic`](/ide/) | `float4` | `TEXTURE2D_ARRAY_PARAM(tex, smp), float2 coord, float4 texSize, float2 maxCoord, uint slice` | [`<CORE>/ShaderLibrary/Filtering.hlsl`](/ide/) | [158](/ide/#code) |
| [`SampleTexture2DBiquadratic`](/ide/) | `float4` | `TEXTURE2D_PARAM(tex, smp), float2 coord, float4 texSize` | [`<CORE>/ShaderLibrary/Filtering.hlsl`](/ide/) | [94](/ide/#code) |
| [`SampleVTFallbackToTexture`](/ide/) | `float4` | `StackInfo info, int vtLevelMode, TEXTURE2D_PARAM(layerTexture, layerSampler)` | [`<CORE>/ShaderLibrary/TextureStack.hlsl`](/ide/) | [378](/ide/#code) |
| [`SampleVTLayer`](/ide/) | `float4` | `VTProperty vtProperty, VtInputParameters vtParams, StackInfo info, int layerIndex` | [`<CORE>/ShaderLibrary/TextureStack.hlsl`](/ide/) | [291](/ide/#code) |
| [`SanitizeFinite`](/ide/) | `float` | `float x` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [654](/ide/#code) |
| [`SanitizePositiveFinite`](/ide/) | `float` | `float x` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [664](/ide/#code) |
| [`ScaleDetailAlbedo`](/ide/) | `half3` | `half3 detailAlbedo, half scale` | [`<URP>/Shaders/LitInput.hlsl`](/ide/) | [204](/ide/#code) |
| [`SceneComposition`](/ide/) | `float4` | `float4 color, float4 uiSample` | [`<URP>/Shaders/Utils/BlitHDROverlay.shader`](/ide/) | [28](/ide/#code) |
| [`SceneToWorkingSpace`](/ide/) | `half4` | `half4 src` | [`<URP>/Shaders/PostProcessing/TemporalAA.hlsl`](/ide/) | [123](/ide/#code) |
| [`SceneUIComposition`](/ide/) | `float3` | `float4 uiSample, float3 sceneColor, float paperWhite, float maxNits` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [855](/ide/#code) |
| [`ScotopicLuminance`](/ide/) | `real` | `real3 xyzRgb` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [197](/ide/#code) |
| [`ScotopicLuminance`](/ide/) | `real` | `real4 xyzRgba` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [205](/ide/#code) |
| [`ScreenCoordApplyScaleBias`](/ide/) | `float2` | `float2 xy, float4 screenCoordScaleBias` | [`<CORE>/ShaderLibrary/ScreenCoordOverride.hlsl`](/ide/) | [4](/ide/#code) |
| [`ScreenCoordRemoveScaleBias`](/ide/) | `float2` | `float2 xy, float4 screenCoordScaleBias` | [`<CORE>/ShaderLibrary/ScreenCoordOverride.hlsl`](/ide/) | [9](/ide/#code) |
| [`segmented_spline_c5_fwd`](/ide/) | `half` | `half x` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [473](/ide/#code) |
| [`segmented_spline_c9_fwd`](/ide/) | `half` | `half x, SegmentedSplineParams_c9 params` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [537](/ide/#code) |
| [`segmented_spline_c9_fwd`](/ide/) | `half` | `half x` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [653](/ide/#code) |
| [`Select4`](/ide/) | `uint` | `uint4 v, uint i` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [581](/ide/#code) |
| [`SetBit`](/ide/) | `void` | `inout uint data, uint offset` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [483](/ide/#code) |
| [`SetupDebugData`](/ide/) | `void` | `inout InputData2D inputData, float3 positionWS, float4 positionCS` | [`<URP>/ShaderLibrary/Debug/Debugging2D.hlsl`](/ide/) | [14](/ide/#code) |
| [`SetupDebugDataBrdf`](/ide/) | `void` | `inout InputData inputData, half3 brdfDiffuse, half3 brdfSpecular` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [37](/ide/#code) |
| [`SetupDebugDataTerrain`](/ide/) | `void` | `inout InputData inputData` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [43](/ide/#code) |
| [`SetupDebugDataTexture`](/ide/) | `void` | `inout InputData2D inputData, float3 positionWS, float4 positionCS, float4 texelSize, float4 mipInfo, float4 streamInfo, uint mipCount` | [`<URP>/ShaderLibrary/Debug/Debugging2D.hlsl`](/ide/) | [20](/ide/#code) |
| [`SetupDebugDataTexture`](/ide/) | `void` | `inout InputData inputData, float2 uv, float4 texelSize, float4 mipInfo, float4 streamInfo, TEXTURE2D(tex)` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [22](/ide/#code) |
| [`SetupDOTSBakedLitMaterialPropertyCaches`](/ide/) | `void` | `` | [`<URP>/Shaders/BakedLitInput.hlsl`](/ide/) | [34](/ide/#code) |
| [`SetupDOTSInstanceSelectMasks`](/ide/) | `void` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [267](/ide/#code) |
| [`SetupDOTSInstanceSelectMasks`](/ide/) | `void` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [291](/ide/#code) |
| [`SetupDOTSLitMaterialPropertyCaches`](/ide/) | `void` | `` | [`<URP>/Shaders/LitInput.hlsl`](/ide/) | [84](/ide/#code) |
| [`SetupDOTSRendererBounds`](/ide/) | `void` | `float4x4 objectToWorld` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [712](/ide/#code) |
| [`SetupDOTSSHCoeffs`](/ide/) | `void` | `uint shMetadata` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [724](/ide/#code) |
| [`SetupDOTSSimpleLitMaterialPropertyCaches`](/ide/) | `void` | `` | [`<URP>/Shaders/SimpleLitInput.hlsl`](/ide/) | [34](/ide/#code) |
| [`SetupDOTSUnlitMaterialPropertyCaches`](/ide/) | `void` | `` | [`<URP>/Shaders/UnlitInput.hlsl`](/ide/) | [27](/ide/#code) |
| [`SetupDOTSVisibleInstancingData`](/ide/) | `void` | `` | [`<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`](/ide/) | [314](/ide/#code) |
| [`SetUpSpriteInstanceProperties`](/ide/) | `void` | `` | [`<URP>/Shaders/2D/Include/Core2D.hlsl`](/ide/) | [101](/ide/#code) |
| [`SetupTerrainDebugTextureData`](/ide/) | `void` | `inout InputData inputData, float2 uv` | [`<URP>/Shaders/Terrain/TerrainLitPasses.hlsl`](/ide/) | [259](/ide/#code) |
| [`ShaderDebugFrameNumber`](/ide/) | `int` | `` | [`<CORE>/ShaderLibrary/ShaderDebugPrint.hlsl`](/ide/) | [51](/ide/#code) |
| [`ShaderDebugMouseButtonLeft`](/ide/) | `int` | `` | [`<CORE>/ShaderLibrary/ShaderDebugPrint.hlsl`](/ide/) | [47](/ide/#code) |
| [`ShaderDebugMouseButtonRight`](/ide/) | `int` | `` | [`<CORE>/ShaderLibrary/ShaderDebugPrint.hlsl`](/ide/) | [48](/ide/#code) |
| [`ShaderDebugMouseCoords`](/ide/) | `int2` | `` | [`<CORE>/ShaderLibrary/ShaderDebugPrint.hlsl`](/ide/) | [43](/ide/#code) |
| [`shadergraph_LWBakedGI`](/ide/) | `float3` | `float3 positionWS, float3 normalWS, uint2 positionSS, float2 uvStaticLightmap, float2 uvDynamicLightmap, bool applyScaling` | [`<URP>/ShaderLibrary/ShaderGraphFunctions.hlsl`](/ide/) | [56](/ide/#code) |
| [`shadergraph_LWFog`](/ide/) | `void` | `float3 positionOS, out float4 color, out float density` | [`<URP>/ShaderLibrary/ShaderGraphFunctions.hlsl`](/ide/) | [95](/ide/#code) |
| [`shadergraph_LWReflectionProbe`](/ide/) | `float3` | `float3 viewDir, float3 normalOS, float lod` | [`<URP>/ShaderLibrary/ShaderGraphFunctions.hlsl`](/ide/) | [85](/ide/#code) |
| [`shadergraph_LWSampleSceneColor`](/ide/) | `float3` | `float2 uv` | [`<URP>/ShaderLibrary/ShaderGraphFunctions.hlsl`](/ide/) | [38](/ide/#code) |
| [`shadergraph_LWSampleSceneDepth`](/ide/) | `float` | `float2 uv` | [`<URP>/ShaderLibrary/ShaderGraphFunctions.hlsl`](/ide/) | [29](/ide/#code) |
| [`shadergraph_LWSampleSceneNormals`](/ide/) | `float3` | `float2 uv` | [`<URP>/ShaderLibrary/ShaderGraphFunctions.hlsl`](/ide/) | [47](/ide/#code) |
| [`shadergraph_RendererBoundsWS_Max`](/ide/) | `float3` | `` | [`<URP>/ShaderLibrary/ShaderGraphFunctions.hlsl`](/ide/) | [142](/ide/#code) |
| [`shadergraph_RendererBoundsWS_Min`](/ide/) | `float3` | `` | [`<URP>/ShaderLibrary/ShaderGraphFunctions.hlsl`](/ide/) | [137](/ide/#code) |
| [`shadergraph_URPMainLightDirection`](/ide/) | `float3` | `` | [`<URP>/ShaderLibrary/ShaderGraphFunctions.hlsl`](/ide/) | [132](/ide/#code) |
| [`ShadowPassFragment`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/ShadowCasterPass.hlsl`](/ide/) | [63](/ide/#code) |
| [`ShadowPassFragment`](/ide/) | `half4` | `VaryingsLean IN` | [`<URP>/Shaders/Terrain/TerrainLitPasses.hlsl`](/ide/) | [557](/ide/#code) |
| [`ShadowPassVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/ShadowCasterPass.hlsl`](/ide/) | [49](/ide/#code) |
| [`ShadowPassVertex`](/ide/) | `VaryingsLean` | `AttributesLean v` | [`<URP>/Shaders/Terrain/TerrainLitPasses.hlsl`](/ide/) | [527](/ide/#code) |
| [`SharpenAlpha`](/ide/) | `float` | `float alpha, float alphaClipTreshold` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1694](/ide/#code) |
| [`SharpenAlphaStrict`](/ide/) | `half` | `half alpha, half alphaClipTreshold` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [186](/ide/#code) |
| [`SHEvalLinearL0L1`](/ide/) | `real3` | `real3 N, real4 shAr, real4 shAg, real4 shAb` | [`<CORE>/ShaderLibrary/SphericalHarmonics.hlsl`](/ide/) | [27](/ide/#code) |
| [`SHEvalLinearL1`](/ide/) | `real3` | `real3 N, real3 shAr, real3 shAg, real3 shAb` | [`<CORE>/ShaderLibrary/SphericalHarmonics.hlsl`](/ide/) | [40](/ide/#code) |
| [`SHEvalLinearL2`](/ide/) | `real3` | `real3 N, real4 shBr, real4 shBg, real4 shBb, real4 shC` | [`<CORE>/ShaderLibrary/SphericalHarmonics.hlsl`](/ide/) | [50](/ide/#code) |
| [`ShiftTangent`](/ide/) | `real3` | `real3 T, real3 N, real shift` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [638](/ide/#code) |
| [`sigmoid_shaper`](/ide/) | `half` | `half x` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [381](/ide/#code) |
| [`SignExtend`](/ide/) | `void` | `inout float3 v1, uint mask, uint signFlag` | [`<CORE>/ShaderLibrary/BC6H.hlsl`](/ide/) | [57](/ide/#code) |
| [`SinFromCos`](/ide/) | `real` | `real cosX` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1591](/ide/#code) |
| [`SixWayLightBlend`](/ide/) | `half3` | `SixWaySurfaceData surfaceData, Light light, half3x3 tangentToWorld` | [`<URP>/ShaderLibrary/SixWayLighting.hlsl`](/ide/) | [104](/ide/#code) |
| [`SMAAArea`](/ide/) | `float2` | `SMAATexture2D_Non_Array(areaTex), float2 dist, float e1, float e2, float offset` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [1114](/ide/#code) |
| [`SMAAAreaDiag`](/ide/) | `float2` | `SMAATexture2D_Non_Array(areaTex), float2 dist, float2 e, float offset` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [921](/ide/#code) |
| [`SMAABlendingWeightCalculationPS`](/ide/) | `float4` | `float2 texcoord, float2 pixcoord, float4 offset[3], SMAATexture2D(edgesTex), SMAATexture2D_Non_Array(areaTex), SMAATexture2D_Non_Array(searchTex), float4 subsampleIndices` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [1169](/ide/#code) |
| [`SMAABlendingWeightCalculationVS`](/ide/) | `void` | `float2 texcoord, out float2 pixcoord, out float4 offset[3]` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [668](/ide/#code) |
| [`SMAACalculateDiagWeights`](/ide/) | `float2` | `SMAATexture2D(edgesTex), SMAATexture2D_Non_Array(areaTex), float2 texcoord, float2 e, float4 subsampleIndices` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [940](/ide/#code) |
| [`SMAACalculatePredicatedThreshold`](/ide/) | `float2` | `float2 texcoord, float4 offset[3], SMAATexture2D(predicationTex)` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [628](/ide/#code) |
| [`SMAAColorEdgeDetectionPS`](/ide/) | `float2` | `float2 texcoord, float4 offset[3], SMAATexture2D(colorTex) #if SMAA_PREDICATION , SMAATexture2D(predicationTex) #endif` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [765](/ide/#code) |
| [`SMAADecodeDiagBilinearAccess`](/ide/) | `float2` | `float2 e` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [857](/ide/#code) |
| [`SMAADecodeDiagBilinearAccess`](/ide/) | `float4` | `float4 e` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [875](/ide/#code) |
| [`SMAADepthEdgeDetectionPS`](/ide/) | `float2` | `float2 texcoord, float4 offset[3], SMAATexture2D(depthTex)` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [836](/ide/#code) |
| [`SMAADetectHorizontalCornerPattern`](/ide/) | `void` | `SMAATexture2D(edgesTex), inout float2 weights, float4 texcoord, float2 d` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [1131](/ide/#code) |
| [`SMAADetectVerticalCornerPattern`](/ide/) | `void` | `SMAATexture2D(edgesTex), inout float2 weights, float4 texcoord, float2 d` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [1148](/ide/#code) |
| [`SMAAEdgeDetectionVS`](/ide/) | `void` | `float2 texcoord, out float4 offset[3]` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [658](/ide/#code) |
| [`SMAAGatherNeighbours`](/ide/) | `float3` | `float2 texcoord, float4 offset[3], SMAATexture2D(tex)` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [612](/ide/#code) |
| [`SMAALumaEdgeDetectionPS`](/ide/) | `float2` | `float2 texcoord, float4 offset[3], SMAATexture2D(colorTex) #if SMAA_PREDICATION , SMAATexture2D(predicationTex) #endif` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [702](/ide/#code) |
| [`SMAAMovc`](/ide/) | `void` | `bool2 cond, inout float2 variable, float2 value` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [640](/ide/#code) |
| [`SMAAMovc`](/ide/) | `void` | `bool4 cond, inout float4 variable, float4 value` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [645](/ide/#code) |
| [`SMAANeighborhoodBlendingPS`](/ide/) | `float4` | `float2 texcoord, float4 offset, SMAATexture2D(colorTex), SMAATexture2D(blendTex) #if SMAA_REPROJECTION , SMAATexture2D(velocityTex) #endif` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [1298](/ide/#code) |
| [`SMAANeighborhoodBlendingVS`](/ide/) | `void` | `float2 texcoord, out float4 offset` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [686](/ide/#code) |
| [`SMAAReproject`](/ide/) | `float2` | `float2 texcoord` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [1278](/ide/#code) |
| [`SMAAResolvePS`](/ide/) | `float4` | `float2 texcoord, SMAATexture2D(currentColorTex), SMAATexture2D(previousColorTex) #if SMAA_REPROJECTION , SMAATexture2D(velocityTex) #endif` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [1370](/ide/#code) |
| [`SMAASearchDiag1`](/ide/) | `float2` | `SMAATexture2D(edgesTex), float2 texcoord, float2 dir, out float2 e` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [883](/ide/#code) |
| [`SMAASearchDiag2`](/ide/) | `float2` | `SMAATexture2D(edgesTex), float2 texcoord, float2 dir, out float2 e` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [895](/ide/#code) |
| [`SMAASearchLength`](/ide/) | `float` | `SMAATexture2D_Non_Array(searchTex), float2 e, float offset` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [1020](/ide/#code) |
| [`SMAASearchXLeft`](/ide/) | `float` | `SMAATexture2D(edgesTex), SMAATexture2D_Non_Array(searchTex), float2 texcoord, float end` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [1042](/ide/#code) |
| [`SMAASearchXRight`](/ide/) | `float` | `SMAATexture2D(edgesTex), SMAATexture2D_Non_Array(searchTex), float2 texcoord, float end` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [1074](/ide/#code) |
| [`SMAASearchYDown`](/ide/) | `float` | `SMAATexture2D(edgesTex), SMAATexture2D_Non_Array(searchTex), float2 texcoord, float end` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [1098](/ide/#code) |
| [`SMAASearchYUp`](/ide/) | `float` | `SMAATexture2D(edgesTex), SMAATexture2D_Non_Array(searchTex), float2 texcoord, float end` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [1086](/ide/#code) |
| [`SMAASeparatePS`](/ide/) | `void` | `float4 position, float2 texcoord, out float4 target0, out float4 target1, SMAATexture2DMS2(colorTexMS)` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasing.hlsl`](/ide/) | [1428](/ide/#code) |
| [`SmoothAngleAttenuation`](/ide/) | `real` | `real cosFwd, real lightAngleScale, real lightAngleOffset` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [117](/ide/#code) |
| [`SmoothDistanceWindowing`](/ide/) | `real` | `real distSquare, real rangeAttenuationScale, real rangeAttenuationBias` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [93](/ide/#code) |
| [`Smootherstep`](/ide/) | `real` | `real a, real b, real t` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [890](/ide/#code) |
| [`Smootherstep01`](/ide/) | `real` | `real x` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [885](/ide/#code) |
| [`Smoothstep01`](/ide/) | `real` | `real x` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [880](/ide/#code) |
| [`SmoothWindowedDistanceAttenuation`](/ide/) | `real` | `real distSquare, real distRcp, real rangeAttenuationScale, real rangeAttenuationBias` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [102](/ide/#code) |
| [`SoftLight`](/ide/) | `float3` | `float3 base, float3 blend` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [327](/ide/#code) |
| [`SoftParticles`](/ide/) | `float` | `float near, float far, float4 projection` | [`<URP>/ShaderLibrary/Particles.hlsl`](/ide/) | [87](/ide/#code) |
| [`SoftParticles`](/ide/) | `float` | `float near, float far, ParticleParams params` | [`<URP>/ShaderLibrary/Particles.hlsl`](/ide/) | [104](/ide/#code) |
| [`SoftShadowDir`](/ide/) | `float3` | `float3 lightDir, float3 vertex0, float3 vertex1, float angleOp, float softShadowAngle` | [`<URP>/Shaders/2D/Include/ShadowProjectVertex.hlsl`](/ide/) | [52](/ide/#code) |
| [`SolidAngleRectangle`](/ide/) | `float` | `float3 positionWS, float4x3 lightVerts` | [`<CORE>/ShaderLibrary/MostRepresentativePoint.hlsl`](/ide/) | [6](/ide/#code) |
| [`SolidAngleRightPyramid`](/ide/) | `float` | `float positionWS, float lightPositionWS, float halfWidth, float halfHeight` | [`<CORE>/ShaderLibrary/MostRepresentativePoint.hlsl`](/ide/) | [27](/ide/#code) |
| [`SolveQuadraticEquation`](/ide/) | `bool` | `float a, float b, float c, out float2 roots` | [`<CORE>/ShaderLibrary/GeometricTools.hlsl`](/ide/) | [33](/ide/#code) |
| [`SpeedTree7FragDepth`](/ide/) | `half4` | `SpeedTreeVertexDepthOutput input` | [`<URP>/Shaders/Nature/SpeedTree7CommonPasses.hlsl`](/ide/) | [228](/ide/#code) |
| [`SpeedTree7FragDepthNormal`](/ide/) | `half4` | `SpeedTreeVertexDepthNormalOutput input` | [`<URP>/Shaders/Nature/SpeedTree7CommonPasses.hlsl`](/ide/) | [253](/ide/#code) |
| [`SpeedTree7FragDepthNormalBillboard`](/ide/) | `half4` | `SpeedTreeVertexDepthNormalOutput input` | [`<URP>/Shaders/Nature/SpeedTree7BillboardPasses.hlsl`](/ide/) | [175](/ide/#code) |
| [`SpeedTree7Vert`](/ide/) | `SpeedTreeVertexOutput` | `SpeedTreeVertexInput input` | [`<URP>/Shaders/Nature/SpeedTree7BillboardPasses.hlsl`](/ide/) | [68](/ide/#code) |
| [`SpeedTree7Vert`](/ide/) | `SpeedTreeVertexOutput` | `SpeedTreeVertexInput input` | [`<URP>/Shaders/Nature/SpeedTree7Passes.hlsl`](/ide/) | [101](/ide/#code) |
| [`SpeedTree7VertDepth`](/ide/) | `SpeedTreeVertexDepthOutput` | `SpeedTreeVertexInput input` | [`<URP>/Shaders/Nature/SpeedTree7BillboardPasses.hlsl`](/ide/) | [115](/ide/#code) |
| [`SpeedTree7VertDepth`](/ide/) | `SpeedTreeVertexDepthOutput` | `SpeedTreeVertexInput input` | [`<URP>/Shaders/Nature/SpeedTree7Passes.hlsl`](/ide/) | [170](/ide/#code) |
| [`SpeedTree7VertDepthNormal`](/ide/) | `SpeedTreeVertexDepthNormalOutput` | `SpeedTreeVertexInput input` | [`<URP>/Shaders/Nature/SpeedTree7Passes.hlsl`](/ide/) | [200](/ide/#code) |
| [`SpeedTree7VertDepthNormalBillboard`](/ide/) | `SpeedTreeVertexDepthNormalOutput` | `SpeedTreeVertexInput input` | [`<URP>/Shaders/Nature/SpeedTree7BillboardPasses.hlsl`](/ide/) | [142](/ide/#code) |
| [`SpeedTree8FragDepth`](/ide/) | `half4` | `SpeedTreeVertexDepthOutput input` | [`<URP>/Shaders/Nature/SpeedTree8Passes.hlsl`](/ide/) | [505](/ide/#code) |
| [`SpeedTree8FragDepthNormal`](/ide/) | `half4` | `SpeedTreeDepthNormalFragmentInput input` | [`<URP>/Shaders/Nature/SpeedTree8Passes.hlsl`](/ide/) | [562](/ide/#code) |
| [`SpeedTree8Vert`](/ide/) | `SpeedTreeVertexOutput` | `SpeedTreeVertexInput input` | [`<URP>/Shaders/Nature/SpeedTree8Passes.hlsl`](/ide/) | [227](/ide/#code) |
| [`SpeedTree8VertDepth`](/ide/) | `SpeedTreeVertexDepthOutput` | `SpeedTreeVertexInput input` | [`<URP>/Shaders/Nature/SpeedTree8Passes.hlsl`](/ide/) | [288](/ide/#code) |
| [`SpeedTree8VertDepthNormal`](/ide/) | `SpeedTreeVertexDepthNormalOutput` | `SpeedTreeVertexInput input` | [`<URP>/Shaders/Nature/SpeedTree8Passes.hlsl`](/ide/) | [528](/ide/#code) |
| [`SphericalCapIntersectionSolidArea`](/ide/) | `real` | `real cosC1, real cosC2, real cosB` | [`<CORE>/ShaderLibrary/CommonLighting.hlsl`](/ide/) | [299](/ide/#code) |
| [`SphericalDot`](/ide/) | `real` | `real cosTheta1, real phi1, real cosTheta2, real phi2` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1597](/ide/#code) |
| [`SphericalToCartesian`](/ide/) | `real3` | `real cosPhi, real sinPhi, real cosTheta` | [`<CORE>/ShaderLibrary/Sampling/Sampling.hlsl`](/ide/) | [20](/ide/#code) |
| [`SphericalToCartesian`](/ide/) | `real3` | `real phi, real cosTheta` | [`<CORE>/ShaderLibrary/Sampling/Sampling.hlsl`](/ide/) | [27](/ide/#code) |
| [`SplatmapFinalColor`](/ide/) | `void` | `inout half4 color, half fogCoord` | [`<URP>/Shaders/Terrain/TerrainLitPasses.hlsl`](/ide/) | [244](/ide/#code) |
| [`SplatmapMix`](/ide/) | `void` | `float4 uvMainAndLM, float4 uvSplat01, float4 uvSplat23, inout half4 splatControl, out half weight, out half4 mixedDiffuse, out half4 defaultSmoothness, inout half3 mixedNormal` | [`<URP>/Shaders/Terrain/TerrainLitPasses.hlsl`](/ide/) | [167](/ide/#code) |
| [`SplatmapVert`](/ide/) | `Varyings` | `Attributes v` | [`<URP>/Shaders/Terrain/TerrainLitPasses.hlsl`](/ide/) | [301](/ide/#code) |
| [`SRGBToLinear`](/ide/) | `real` | `real c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [77](/ide/#code) |
| [`SRGBToLinear`](/ide/) | `real2` | `real2 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [88](/ide/#code) |
| [`SRGBToLinear`](/ide/) | `real3` | `real3 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [93](/ide/#code) |
| [`SRGBToLinear`](/ide/) | `real4` | `real4 c` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [98](/ide/#code) |
| [`SSAO`](/ide/) | `half4` | `Varyings input` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [348](/ide/#code) |
| [`SubtractDirectMainLightFromLightmap`](/ide/) | `half3` | `Light mainLight, half3 normalWS, half3 bakedGI` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [480](/ide/#code) |
| [`SurfaceDataFromGbuffer`](/ide/) | `SurfaceData` | `half4 gbuffer0, half4 gbuffer1, half4 gbuffer2, int lightingMode` | [`<URP>/ShaderLibrary/UnityGBuffer.deprecated.hlsl`](/ide/) | [56](/ide/#code) |
| [`SurfaceDataToGbuffer`](/ide/) | `GBufferFragOutput` | `SurfaceData surfaceData, InputData inputData, half3 globalIllumination, int lightingMode` | [`<URP>/ShaderLibrary/UnityGBuffer.deprecated.hlsl`](/ide/) | [44](/ide/#code) |
| [`SurfaceGradientFromPerturbedNormal`](/ide/) | `real3` | `real3 nrmVertexNormal, real3 v` | [`<CORE>/ShaderLibrary/NormalSurfaceGradient.hlsl`](/ide/) | [31](/ide/#code) |
| [`SurfaceGradientFromTangentSpaceNormalAndFromTBN`](/ide/) | `real3` | `real3 normalTS, real3 vT, real3 vB, real scale = 1.0` | [`<CORE>/ShaderLibrary/NormalSurfaceGradient.hlsl`](/ide/) | [72](/ide/#code) |
| [`SurfaceGradientFromTBN`](/ide/) | `real3` | `real2 deriv, real3 vT, real3 vB` | [`<CORE>/ShaderLibrary/NormalSurfaceGradient.hlsl`](/ide/) | [22](/ide/#code) |
| [`SurfaceGradientFromTriplanarProjection`](/ide/) | `real3` | `real3 nrmVertexNormal, real3 triplanarWeights, real2 deriv_xplane, real2 deriv_yplane, real2 deriv_zplane` | [`<CORE>/ShaderLibrary/NormalSurfaceGradient.hlsl`](/ide/) | [49](/ide/#code) |
| [`SurfaceGradientFromVolumeGradient`](/ide/) | `real3` | `real3 nrmVertexNormal, real3 grad` | [`<CORE>/ShaderLibrary/NormalSurfaceGradient.hlsl`](/ide/) | [41](/ide/#code) |
| [`SurfaceGradientGenBasisTB`](/ide/) | `void` | `float3 nrmVertexNormal, float3 sigmaX, float3 sigmaY, float flipSign, float2 texST, out float3 vT, out float3 vB` | [`<CORE>/ShaderLibrary/NormalSurfaceGradient.hlsl`](/ide/) | [6](/ide/#code) |
| [`SurfaceGradientResolveNormal`](/ide/) | `real3` | `real3 nrmVertexNormal, real3 surfGrad` | [`<CORE>/ShaderLibrary/NormalSurfaceGradient.hlsl`](/ide/) | [61](/ide/#code) |
| [`T`](/ide/) | `float` | `float A, float Ks` | [`<CORE>/ShaderLibrary/HDROutput.hlsl`](/ide/) | [578](/ide/#code) |
| [`TaaFrag`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/TemporalAA.shader`](/ide/) | [27](/ide/#code) |
| [`TaaFrag`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/TemporalAA.shader`](/ide/) | [44](/ide/#code) |
| [`TaaFrag`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/TemporalAA.shader`](/ide/) | [59](/ide/#code) |
| [`TaaFrag`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/TemporalAA.shader`](/ide/) | [74](/ide/#code) |
| [`TaaFrag`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/TemporalAA.shader`](/ide/) | [91](/ide/#code) |
| [`TaaFrag`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/PostProcessing/TemporalAA.shader`](/ide/) | [112](/ide/#code) |
| [`TerrainBillboardGrass`](/ide/) | `void` | `inout float4 pos, float2 offset` | [`<URP>/Shaders/Terrain/WavingGrassInput.hlsl`](/ide/) | [107](/ide/#code) |
| [`TerrainFragmentMeta`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/Terrain/TerrainLitMetaPass.hlsl`](/ide/) | [17](/ide/#code) |
| [`TerrainInstancing`](/ide/) | `void` | `inout float4 positionOS, inout float3 normal, inout float2 uv` | [`<URP>/Shaders/Terrain/TerrainLitInput.hlsl`](/ide/) | [143](/ide/#code) |
| [`TerrainInstancing`](/ide/) | `void` | `inout float4 positionOS, inout float3 normal` | [`<URP>/Shaders/Terrain/TerrainLitInput.hlsl`](/ide/) | [164](/ide/#code) |
| [`TerrainInstancing`](/ide/) | `void` | `inout float4 positionOS` | [`<URP>/Shaders/Terrain/TerrainLitInput.hlsl`](/ide/) | [170](/ide/#code) |
| [`TerrainLitForwardFragment`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/Terrain/TerrainDetailLitPasses.hlsl`](/ide/) | [189](/ide/#code) |
| [`TerrainLitGBufferFragment`](/ide/) | `GBufferFragOutput` | `Varyings input` | [`<URP>/Shaders/Terrain/TerrainDetailLitPasses.hlsl`](/ide/) | [203](/ide/#code) |
| [`TerrainLitVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/Terrain/TerrainDetailLitPasses.hlsl`](/ide/) | [133](/ide/#code) |
| [`TerrainVertexMeta`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/Terrain/TerrainLitMetaPass.hlsl`](/ide/) | [6](/ide/#code) |
| [`TerrainWaveGrass`](/ide/) | `half4` | `inout float4 vertex, float waveAmount, half4 color` | [`<URP>/Shaders/Terrain/WavingGrassInput.hlsl`](/ide/) | [62](/ide/#code) |
| [`TextureNormalFiltering`](/ide/) | `float` | `float perceptualSmoothness, float avgNormalLength, float threshold` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [263](/ide/#code) |
| [`TextureNormalVariance`](/ide/) | `float` | `float avgNormalLength` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [241](/ide/#code) |
| [`ToFragmentOutput`](/ide/) | `FragmentOutput` | `half4 finalColor` | [`<URP>/Shaders/2D/Include/LightingUtility.hlsl`](/ide/) | [112](/ide/#code) |
| [`ToggleBit`](/ide/) | `void` | `inout uint data, uint offset` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [493](/ide/#code) |
| [`Tonemap`](/ide/) | `float3` | `float3 colorLinear` | [`<URP>/Shaders/PostProcessing/LutBuilderHdr.shader`](/ide/) | [189](/ide/#code) |
| [`TransformGLtoDX`](/ide/) | `real3` | `real3 v` | [`<CORE>/ShaderLibrary/Sampling/Sampling.hlsl`](/ide/) | [38](/ide/#code) |
| [`TransformNormalizedScreenUV`](/ide/) | `void` | `inout float2 uv` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [556](/ide/#code) |
| [`TransformObjectToHClip`](/ide/) | `float4` | `float3 positionOS` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [108](/ide/#code) |
| [`TransformObjectToTangent`](/ide/) | `real3` | `real3 dirOS, real3x3 tangentToWorld` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [332](/ide/#code) |
| [`TransformObjectToWorld`](/ide/) | `float3` | `float3 positionOS` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [79](/ide/#code) |
| [`TransformObjectToWorldDir`](/ide/) | `float3` | `float3 dirOS, bool doNormalize = true` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [127](/ide/#code) |
| [`TransformObjectToWorldNormal`](/ide/) | `float3` | `float3 normalOS, bool doNormalize = true` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [199](/ide/#code) |
| [`TransformScreenUV`](/ide/) | `void` | `inout float2 uv, float screenHeight` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [542](/ide/#code) |
| [`TransformScreenUV`](/ide/) | `void` | `inout float2 uv` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [549](/ide/#code) |
| [`TransformTangentToObject`](/ide/) | `real3` | `real3 dirTS, real3x3 tangentToWorld` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [324](/ide/#code) |
| [`TransformTangentToWorld`](/ide/) | `real3` | `float3 normalTS, real3x3 tangentToWorld, bool doNormalize = false` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [239](/ide/#code) |
| [`TransformTangentToWorldDir`](/ide/) | `real3` | `real3 dirWS, real3x3 tangentToWorld, bool doNormalize = false` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [295](/ide/#code) |
| [`TransformViewToWorld`](/ide/) | `float3` | `float3 positionVS` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [102](/ide/#code) |
| [`TransformViewToWorldDir`](/ide/) | `real3` | `real3 dirVS, bool doNormalize = false` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [165](/ide/#code) |
| [`TransformViewToWorldNormal`](/ide/) | `real3` | `real3 normalVS, bool doNormalize = false` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [182](/ide/#code) |
| [`TransformWorldToHClip`](/ide/) | `float4` | `float3 positionWS` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [115](/ide/#code) |
| [`TransformWorldToHClipDir`](/ide/) | `real3` | `real3 directionWS, bool doNormalize = false` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [189](/ide/#code) |
| [`TransformWorldToObject`](/ide/) | `float3` | `float3 positionWS` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [88](/ide/#code) |
| [`TransformWorldToObjectDir`](/ide/) | `float3` | `float3 dirWS, bool doNormalize = true` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [141](/ide/#code) |
| [`TransformWorldToObjectNormal`](/ide/) | `float3` | `float3 normalWS, bool doNormalize = true` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [214](/ide/#code) |
| [`TransformWorldToShadowCoord`](/ide/) | `float4` | `float3 positionWS` | [`<URP>/ShaderLibrary/Shadows.hlsl`](/ide/) | [356](/ide/#code) |
| [`TransformWorldToTangent`](/ide/) | `real3` | `real3 normalWS, real3x3 tangentToWorld, bool doNormalize = true` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [253](/ide/#code) |
| [`TransformWorldToTangentDir`](/ide/) | `real3` | `real3 dirWS, real3x3 tangentToWorld, bool doNormalize = false` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [283](/ide/#code) |
| [`TransformWorldToView`](/ide/) | `float3` | `float3 positionWS` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [97](/ide/#code) |
| [`TransformWorldToViewDir`](/ide/) | `real3` | `real3 dirWS, bool doNormalize = false` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [155](/ide/#code) |
| [`TransformWorldToViewNormal`](/ide/) | `real3` | `real3 normalWS, bool doNormalize = false` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [175](/ide/#code) |
| [`TransformWViewToHClip`](/ide/) | `float4` | `float3 positionVS` | [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl`](/ide/) | [121](/ide/#code) |
| [`TransmittanceColorAtDistanceToAbsorption`](/ide/) | `real3` | `real3 transmittanceColor, real atDistance` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [415](/ide/#code) |
| [`TransmittanceFromOpticalDepth`](/ide/) | `float` | `float opticalDepth` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [12](/ide/#code) |
| [`TransmittanceFromOpticalDepth`](/ide/) | `float3` | `float3 opticalDepth` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [17](/ide/#code) |
| [`TransmittanceHeightFog`](/ide/) | `float` | `real baseExtinction, real baseHeight, real2 heightExponents, real cosZenith, real startHeight, real intervalLength` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [180](/ide/#code) |
| [`TransmittanceHeightFog`](/ide/) | `float` | `real baseExtinction, real baseHeight, real2 heightExponents, real cosZenith, real startHeight` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [188](/ide/#code) |
| [`TransmittanceHomogeneousMedium`](/ide/) | `real` | `real extinction, real intervalLength` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [110](/ide/#code) |
| [`TransmittanceIntegralHomogeneousMedium`](/ide/) | `real` | `real extinction, real intervalLength` | [`<CORE>/ShaderLibrary/VolumeRendering.hlsl`](/ide/) | [116](/ide/#code) |
| [`TransposeQuad`](/ide/) | `uint` | `uint mask` | [`<CORE>/ShaderLibrary/Coverage.hlsl`](/ide/) | [173](/ide/#code) |
| [`TriangleCoverageMask`](/ide/) | `uint2` | `float2 v0, float2 v1, float2 v2, bool showFrontFace, bool showBackface` | [`<CORE>/ShaderLibrary/Coverage.hlsl`](/ide/) | [398](/ide/#code) |
| [`TryGetDebugColorInvalidMode`](/ide/) | `bool` | `out half4 debugColor` | [`<URP>/ShaderLibrary/Debug/DebuggingCommon.hlsl`](/ide/) | [65](/ide/#code) |
| [`unity_to_ACES`](/ide/) | `half3` | `half3 x` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [168](/ide/#code) |
| [`unity_to_ACEScg`](/ide/) | `half3` | `half3 x` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [192](/ide/#code) |
| [`UnityBuildSamplerStateStructInternal`](/ide/) | `UnitySamplerState` | `SAMPLER(samplerstate)` | [`<CORE>/ShaderLibrary/Texture.hlsl`](/ide/) | [13](/ide/#code) |
| [`UnityBuildTexture2DArrayStructInternal`](/ide/) | `UnityTexture2DArray` | `TEXTURE2D_ARRAY_PARAM(tex, samplerstate)` | [`<CORE>/ShaderLibrary/Texture.hlsl`](/ide/) | [110](/ide/#code) |
| [`UnityBuildTexture2DStructInternal`](/ide/) | `UnityTexture2D` | `TEXTURE2D_PARAM(tex, samplerstate), float4 texelSize, float4 scaleTranslate` | [`<CORE>/ShaderLibrary/Texture.hlsl`](/ide/) | [66](/ide/#code) |
| [`UnityBuildTexture2DStructNoTexelSizeInternal`](/ide/) | `UnityTexture2D` | `TEXTURE2D_PARAM(tex, samplerstate), float4 scaleTranslate` | [`<CORE>/ShaderLibrary/Texture.hlsl`](/ide/) | [78](/ide/#code) |
| [`UnityBuildTexture3DStructInternal`](/ide/) | `UnityTexture3D` | `TEXTURE3D_PARAM(tex, samplerstate)` | [`<CORE>/ShaderLibrary/Texture.hlsl`](/ide/) | [171](/ide/#code) |
| [`UnityBuildTextureCubeStructInternal`](/ide/) | `UnityTextureCube` | `TEXTURECUBE_PARAM(tex, samplerstate)` | [`<CORE>/ShaderLibrary/Texture.hlsl`](/ide/) | [144](/ide/#code) |
| [`UnityEditorVizData`](/ide/) | `void` | `float3 positionOS, float2 uv0, float2 uv1, float2 uv2, float4 st, out float2 VizUV, out float4 LightCoord` | [`<CORE>/ShaderLibrary/MetaPass.hlsl`](/ide/) | [66](/ide/#code) |
| [`UnityEditorVizData`](/ide/) | `void` | `float3 positionOS, float2 uv0, float2 uv1, float2 uv2, out float2 VizUV, out float4 LightCoord` | [`<CORE>/ShaderLibrary/MetaPass.hlsl`](/ide/) | [79](/ide/#code) |
| [`UnityFlipSprite`](/ide/) | `float3` | `in float3 pos, in float2 flip` | [`<URP>/Shaders/2D/Include/Core2D.hlsl`](/ide/) | [65](/ide/#code) |
| [`UnityLightFromPunctualLightDataAndWorldSpacePosition`](/ide/) | `Light` | `PunctualLightData punctualLightData, float3 positionWS, half4 shadowMask, int shadowLightIndex, bool materialFlagReceiveShadowsOff` | [`<URP>/Shaders/Utils/StencilDeferred.hlsl`](/ide/) | [113](/ide/#code) |
| [`UnityMetaFragment`](/ide/) | `half4` | `UnityMetaInput IN` | [`<CORE>/ShaderLibrary/MetaPass.hlsl`](/ide/) | [119](/ide/#code) |
| [`UnityMetaVertexPosition`](/ide/) | `float4` | `float3 vertex, float2 uv1, float2 uv2, float4 lightmapST, float4 dynlightmapST` | [`<CORE>/ShaderLibrary/MetaPass.hlsl`](/ide/) | [87](/ide/#code) |
| [`UnityMetaVertexPosition`](/ide/) | `float4` | `float3 vertex, float2 uv1, float2 uv2` | [`<CORE>/ShaderLibrary/MetaPass.hlsl`](/ide/) | [110](/ide/#code) |
| [`UnityMetaVizUV`](/ide/) | `float2` | `int uvIndex, float2 uv0, float2 uv1, float2 uv2, float4 st` | [`<CORE>/ShaderLibrary/MetaPass.hlsl`](/ide/) | [56](/ide/#code) |
| [`UnitySetupInstanceID`](/ide/) | `void` | `uint inputInstanceID` | [`<CORE>/ShaderLibrary/UnityInstancing.hlsl`](/ide/) | [189](/ide/#code) |
| [`UnitySkinSprite`](/ide/) | `float3` | `in float3 inputData, in uint4 blendIndices, in float4 blendWeights, in float offset, in float w` | [`<URP>/Shaders/2D/Include/Core2D.hlsl`](/ide/) | [70](/ide/#code) |
| [`UniversalFragmentBakedLit`](/ide/) | `half4` | `InputData inputData, SurfaceData surfaceData` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [484](/ide/#code) |
| [`UniversalFragmentBakedLit`](/ide/) | `half4` | `InputData inputData, half3 color, half alpha, half3 normalTS` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [507](/ide/#code) |
| [`UniversalFragmentBlinnPhong`](/ide/) | `half4` | `InputData inputData, SurfaceData surfaceData` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [398](/ide/#code) |
| [`UniversalFragmentBlinnPhong`](/ide/) | `half4` | `InputData inputData, half3 diffuse, half4 specularGloss, half smoothness, half3 emission, half alpha, half3 normalTS` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [463](/ide/#code) |
| [`UniversalFragmentMeta`](/ide/) | `half4` | `Varyings fragIn, MetaInput metaInput` | [`<URP>/ShaderLibrary/UniversalMetaPass.hlsl`](/ide/) | [37](/ide/#code) |
| [`UniversalFragmentMetaLit`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/LitMetaPass.hlsl`](/ide/) | [6](/ide/#code) |
| [`UniversalFragmentMetaSimple`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/SimpleLitMetaPass.hlsl`](/ide/) | [6](/ide/#code) |
| [`UniversalFragmentMetaUnlit`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/UnlitMetaPass.hlsl`](/ide/) | [6](/ide/#code) |
| [`UniversalFragmentPBR`](/ide/) | `half4` | `InputData inputData, SurfaceData surfaceData` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [282](/ide/#code) |
| [`UniversalFragmentPBR`](/ide/) | `half4` | `InputData inputData, half3 albedo, half metallic, half3 specular, half smoothness, half occlusion, half3 emission, half alpha` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [376](/ide/#code) |
| [`UniversalFragmentSixWay`](/ide/) | `half4` | `InputData inputData, SixWaySurfaceData surfaceData` | [`<URP>/ShaderLibrary/SixWayLighting.hlsl`](/ide/) | [124](/ide/#code) |
| [`UniversalFragmentUnlit`](/ide/) | `half4` | `InputData inputData, SurfaceData surfaceData` | [`<URP>/ShaderLibrary/Unlit.hlsl`](/ide/) | [9](/ide/#code) |
| [`UniversalFragmentUnlit`](/ide/) | `half4` | `InputData inputData, half3 color, half alpha` | [`<URP>/ShaderLibrary/Unlit.hlsl`](/ide/) | [28](/ide/#code) |
| [`UniversalTerrainLit`](/ide/) | `half4` | `InputData inputData, SurfaceData surfaceData` | [`<URP>/Shaders/Terrain/TerrainDetailLitPasses.hlsl`](/ide/) | [97](/ide/#code) |
| [`UniversalTerrainLit`](/ide/) | `half4` | `InputData inputData, half3 albedo, half alpha` | [`<URP>/Shaders/Terrain/TerrainDetailLitPasses.hlsl`](/ide/) | [125](/ide/#code) |
| [`UniversalVertexMeta`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/ShaderLibrary/UniversalMetaPass.hlsl`](/ide/) | [26](/ide/#code) |
| [`UnlitFragment`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/2D/Mesh2D-Lit-Default.shader`](/ide/) | [139](/ide/#code) |
| [`UnlitFragment`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/2D/Mesh2D-Unlit-Default.shader`](/ide/) | [61](/ide/#code) |
| [`UnlitFragment`](/ide/) | `float4` | `Varyings i` | [`<URP>/Shaders/2D/RenderAs2D-Flattening.shader`](/ide/) | [175](/ide/#code) |
| [`UnlitFragment`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/2D/Sprite-Lit-Default.shader`](/ide/) | [179](/ide/#code) |
| [`UnlitFragment`](/ide/) | `half4` | `Varyings input` | [`<URP>/Shaders/2D/Sprite-Unlit-Default.shader`](/ide/) | [67](/ide/#code) |
| [`UnlitPassFragment`](/ide/) | `void` | `Varyings input , out half4 outColor : SV_Target0 #ifdef _WRITE_RENDERING_LAYERS , out uint outRenderingLayers : SV_Target1 #endif` | [`<URP>/Shaders/UnlitForwardPass.hlsl`](/ide/) | [96](/ide/#code) |
| [`UnlitPassFragment`](/ide/) | `GBufferFragOutput` | `Varyings input` | [`<URP>/Shaders/UnlitGBufferPass.hlsl`](/ide/) | [64](/ide/#code) |
| [`UnlitPassVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/UnlitForwardPass.hlsl`](/ide/) | [62](/ide/#code) |
| [`UnlitPassVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/UnlitGBufferPass.hlsl`](/ide/) | [45](/ide/#code) |
| [`UnlitVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/2D/Mesh2D-Lit-Default.shader`](/ide/) | [134](/ide/#code) |
| [`UnlitVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/2D/Mesh2D-Unlit-Default.shader`](/ide/) | [56](/ide/#code) |
| [`UnlitVertex`](/ide/) | `Varyings` | `Attributes attributes` | [`<URP>/Shaders/2D/RenderAs2D-Flattening.shader`](/ide/) | [165](/ide/#code) |
| [`UnlitVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/2D/Sprite-Lit-Default.shader`](/ide/) | [168](/ide/#code) |
| [`UnlitVertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/2D/Sprite-Unlit-Default.shader`](/ide/) | [56](/ide/#code) |
| [`Unpack2Byte`](/ide/) | `real2` | `real inputs` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [404](/ide/#code) |
| [`Unpack888ToFloat2`](/ide/) | `float2` | `float3 x` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [555](/ide/#code) |
| [`Unpack888UIntToFloat2`](/ide/) | `float2` | `uint3 x` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [544](/ide/#code) |
| [`Unpack8ToFloat2`](/ide/) | `float2` | `float f` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [573](/ide/#code) |
| [`UnpackByte`](/ide/) | `uint` | `real f` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [364](/ide/#code) |
| [`UnpackDerivativeNormalAG`](/ide/) | `real2` | `real4 packedNormal, real scale = 1.0` | [`<CORE>/ShaderLibrary/NormalSurfaceGradient.hlsl`](/ide/) | [88](/ide/#code) |
| [`UnpackDerivativeNormalRGB`](/ide/) | `real2` | `real4 packedNormal, real scale = 1.0` | [`<CORE>/ShaderLibrary/NormalSurfaceGradient.hlsl`](/ide/) | [79](/ide/#code) |
| [`UnpackDerivativeNormalRGorAG`](/ide/) | `real2` | `real4 packedNormal, real scale = 1.0` | [`<CORE>/ShaderLibrary/NormalSurfaceGradient.hlsl`](/ide/) | [97](/ide/#code) |
| [`UnpackFloatFromR8G8`](/ide/) | `real` | `real2 f` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [518](/ide/#code) |
| [`UnpackFloatInt`](/ide/) | `void` | `real val, real maxi, real precision, out real f, out uint i` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [431](/ide/#code) |
| [`UnpackFloatInt10bit`](/ide/) | `void` | `real val, real maxi, out real f, out uint i` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [461](/ide/#code) |
| [`UnpackFloatInt16bit`](/ide/) | `void` | `real val, real maxi, out real f, out uint i` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [471](/ide/#code) |
| [`UnpackFloatInt8bit`](/ide/) | `void` | `real val, real maxi, out real f, out uint i` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [451](/ide/#code) |
| [`UnpackFromLogLuv`](/ide/) | `real3` | `real4 vLogLuv` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [254](/ide/#code) |
| [`UnpackFromR10G10B10A2`](/ide/) | `real4` | `uint rgba` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [500](/ide/#code) |
| [`UnpackFromR11G11B10f`](/ide/) | `float3` | `uint rgb` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [280](/ide/#code) |
| [`UnpackFromR5G6B5`](/ide/) | `float3` | `float2 rgb` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [600](/ide/#code) |
| [`UnpackFromR7G7B6`](/ide/) | `float3` | `uint rgb` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [616](/ide/#code) |
| [`UnpackFromR8G8B8A8`](/ide/) | `float4` | `uint rgba` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [587](/ide/#code) |
| [`UnpackGBufferMaterialFlags`](/ide/) | `uint` | `float packedMaterialFlags` | [`<URP>/ShaderLibrary/GBufferCommon.hlsl`](/ide/) | [113](/ide/#code) |
| [`UnpackGBufferNormal`](/ide/) | `half3` | `half3 packedNormalWS` | [`<URP>/ShaderLibrary/GBufferCommon.hlsl`](/ide/) | [127](/ide/#code) |
| [`UnpackGBufferNormal`](/ide/) | `half3` | `half3 packedNormalWS` | [`<URP>/ShaderLibrary/GBufferCommon.hlsl`](/ide/) | [139](/ide/#code) |
| [`UnpackGBuffers`](/ide/) | `GBufferData` | `uint2 unCoord2` | [`<URP>/ShaderLibrary/GBufferInput.hlsl`](/ide/) | [104](/ide/#code) |
| [`UnpackHeightmap`](/ide/) | `real` | `real4 height` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1519](/ide/#code) |
| [`UnpackHeightmap`](/ide/) | `real` | `real4 height` | [`<CORE>/ShaderLibrary/Common.hlsl`](/ide/) | [1534](/ide/#code) |
| [`UnpackInt`](/ide/) | `uint` | `real f, uint numBits` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [351](/ide/#code) |
| [`UnpackLightmapDoubleLDR`](/ide/) | `real3` | `real4 encodedColor, real4 decodeInstructions` | [`<CORE>/ShaderLibrary/EntityLighting.hlsl`](/ide/) | [176](/ide/#code) |
| [`UnpackLightmapRGBM`](/ide/) | `real3` | `real4 rgbmInput, real4 decodeInstructions` | [`<CORE>/ShaderLibrary/EntityLighting.hlsl`](/ide/) | [167](/ide/#code) |
| [`UnpackMaterialFlags`](/ide/) | `uint` | `float packedMaterialFlags` | [`<URP>/ShaderLibrary/UnityGBuffer.deprecated.hlsl`](/ide/) | [141](/ide/#code) |
| [`UnpackNormal`](/ide/) | `real3` | `real4 packedNormal` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [207](/ide/#code) |
| [`UnpackNormal`](/ide/) | `half3` | `half3 pn` | [`<URP>/ShaderLibrary/UnityGBuffer.deprecated.hlsl`](/ide/) | [153](/ide/#code) |
| [`UnpackNormalAG`](/ide/) | `real3` | `real4 packedNormal, real scale = 1.0` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [181](/ide/#code) |
| [`UnpackNormalHemiOctEncode`](/ide/) | `real3` | `real2 f` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [94](/ide/#code) |
| [`UnpackNormalMapRGorAG`](/ide/) | `real3` | `real4 packedNormal, real scale = 1.0` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [199](/ide/#code) |
| [`UnpackNormalMaxComponent`](/ide/) | `real3` | `real3 n` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [17](/ide/#code) |
| [`UnpackNormalOctQuadEncode`](/ide/) | `float3` | `float2 f` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [71](/ide/#code) |
| [`UnpackNormalOctRectEncode`](/ide/) | `real3` | `real2 f` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [40](/ide/#code) |
| [`UnpackNormalRGB`](/ide/) | `real3` | `real4 packedNormal, real scale = 1.0` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [168](/ide/#code) |
| [`UnpackNormalRGBNoScale`](/ide/) | `real3` | `real4 packedNormal` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [176](/ide/#code) |
| [`UnpackNormalScale`](/ide/) | `real3` | `real4 packedNormal, real bumpScale` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [220](/ide/#code) |
| [`UnpackNormalTetraEncode`](/ide/) | `real3` | `real2 f, uint faceIndex` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [159](/ide/#code) |
| [`UnpackQuat`](/ide/) | `real4` | `real4 packedQuat` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [324](/ide/#code) |
| [`UnpackShort`](/ide/) | `uint` | `real f` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [376](/ide/#code) |
| [`UnpackUIntToFloat`](/ide/) | `real` | `uint src, uint offset, uint numBits` | [`<CORE>/ShaderLibrary/Packing.hlsl`](/ide/) | [486](/ide/#code) |
| [`Unquantize10`](/ide/) | `float3` | `float3 x` | [`<CORE>/ShaderLibrary/BC6H.hlsl`](/ide/) | [38](/ide/#code) |
| [`Unquantize7`](/ide/) | `float3` | `float3 x` | [`<CORE>/ShaderLibrary/BC6H.hlsl`](/ide/) | [28](/ide/#code) |
| [`Unquantize9`](/ide/) | `float3` | `float3 x` | [`<CORE>/ShaderLibrary/BC6H.hlsl`](/ide/) | [33](/ide/#code) |
| [`UpdateSurfaceAndInputDataForDebug`](/ide/) | `bool` | `inout SurfaceData surfaceData, inout InputData inputData` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [50](/ide/#code) |
| [`Upsample`](/ide/) | `half3` | `float2 uv` | [`<URP>/Shaders/PostProcessing/Bloom.shader`](/ide/) | [164](/ide/#code) |
| [`URP_FirstBitLow`](/ide/) | `uint` | `uint m` | [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl`](/ide/) | [595](/ide/#code) |
| [`uvToGamut`](/ide/) | `float3` | `float2 uv` | [`<URP>/Shaders/Debug/HDRDebugView.shader`](/ide/) | [37](/ide/#code) |
| [`V_Ashikhmin`](/ide/) | `real` | `real NdotL, real NdotV` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [611](/ide/#code) |
| [`V_Charlie`](/ide/) | `real` | `real NdotL, real NdotV, real roughness` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [602](/ide/#code) |
| [`V_SmithJointGGX`](/ide/) | `real` | `real NdotL, real NdotV, real roughness, real partLambdaV` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [232](/ide/#code) |
| [`V_SmithJointGGX`](/ide/) | `real` | `real NdotL, real NdotV, real roughness` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [249](/ide/#code) |
| [`V_SmithJointGGXAniso`](/ide/) | `real` | `real TdotV, real BdotV, real NdotV, real TdotL, real BdotL, real NdotL, real roughnessT, real roughnessB, real partLambdaV` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [331](/ide/#code) |
| [`V_SmithJointGGXAniso`](/ide/) | `real` | `real TdotV, real BdotV, real NdotV, real TdotL, real BdotL, real NdotL, real roughnessT, real roughnessB` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [339](/ide/#code) |
| [`V_SmithJointGGXApprox`](/ide/) | `real` | `real NdotL, real NdotV, real roughness, real partLambdaV` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [290](/ide/#code) |
| [`V_SmithJointGGXApprox`](/ide/) | `real` | `real NdotL, real NdotV, real roughness` | [`<CORE>/ShaderLibrary/BSDF.hlsl`](/ide/) | [300](/ide/#code) |
| [`ValuesAbovePaperWhite`](/ide/) | `float3` | `half4 color, float2 uv` | [`<URP>/Shaders/Debug/HDRDebugView.shader`](/ide/) | [57](/ide/#code) |
| [`VanDerCorputBase2`](/ide/) | `real` | `uint i` | [`<CORE>/ShaderLibrary/Sampling/Hammersley.hlsl`](/ide/) | [23](/ide/#code) |
| [`VarianceToRoughness`](/ide/) | `real` | `real variance` | [`<CORE>/ShaderLibrary/CommonMaterial.hlsl`](/ide/) | [169](/ide/#code) |
| [`vert`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/ShaderLibrary/ObjectMotionVectors.hlsl`](/ide/) | [58](/ide/#code) |
| [`vert`](/ide/) | `Varyings` | `Attributes attributes` | [`<URP>/Shaders/2D/Light2D.shader`](/ide/) | [119](/ide/#code) |
| [`vert`](/ide/) | `Varyings` | `Attributes v` | [`<URP>/Shaders/2D/Shadow2D-Projected.shader`](/ide/) | [44](/ide/#code) |
| [`vert`](/ide/) | `Varyings` | `Attributes v` | [`<URP>/Shaders/2D/Shadow2D-Projected.shader`](/ide/) | [92](/ide/#code) |
| [`vert`](/ide/) | `Varyings` | `Attributes v` | [`<URP>/Shaders/2D/Shadow2D-Shadow-Geometry.shader`](/ide/) | [40](/ide/#code) |
| [`vert`](/ide/) | `Varyings` | `Attributes v` | [`<URP>/Shaders/2D/Shadow2D-Shadow-Sprite.shader`](/ide/) | [50](/ide/#code) |
| [`vert`](/ide/) | `Varyings` | `Attributes v` | [`<URP>/Shaders/2D/Shadow2D-Unshadow-Geometry.shader`](/ide/) | [49](/ide/#code) |
| [`vert`](/ide/) | `Varyings` | `Attributes v` | [`<URP>/Shaders/2D/Shadow2D-Unshadow-Geometry.shader`](/ide/) | [98](/ide/#code) |
| [`vert`](/ide/) | `Varyings` | `Attributes v` | [`<URP>/Shaders/2D/Shadow2D-Unshadow-Sprite.shader`](/ide/) | [57](/ide/#code) |
| [`vert`](/ide/) | `Varyings` | `Attributes v` | [`<URP>/Shaders/2D/Shadow2D-Unshadow-Sprite.shader`](/ide/) | [122](/ide/#code) |
| [`vert`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/CameraMotionVectors.shader`](/ide/) | [41](/ide/#code) |
| [`vert`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/Debug/DebugReplacement.shader`](/ide/) | [65](/ide/#code) |
| [`vert`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/SpatialMappingOcclusion.shader`](/ide/) | [41](/ide/#code) |
| [`vert`](/ide/) | `v2g` | `Attributes input` | [`<URP>/Shaders/SpatialMappingWireframe.shader`](/ide/) | [47](/ide/#code) |
| [`vert`](/ide/) | `v2f` | `appdata_t v` | [`<URP>/Shaders/Utils/FallbackError.shader`](/ide/) | [49](/ide/#code) |
| [`vert`](/ide/) | `v2f` | `appdata_t v` | [`<URP>/Shaders/Utils/FallbackLoading.shader`](/ide/) | [50](/ide/#code) |
| [`vert`](/ide/) | `v2f` | `appdata_t v` | [`<URP>/Shaders/Utils/MaterialError.shader`](/ide/) | [44](/ide/#code) |
| [`vert`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/Utils/Universal2D.hlsl`](/ide/) | [18](/ide/#code) |
| [`Vert`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/BRGPicking.shader`](/ide/) | [57](/ide/#code) |
| [`Vert`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/BRGPicking.shader`](/ide/) | [120](/ide/#code) |
| [`Vert`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/Terrain/TerrainDetailLit.shader`](/ide/) | [117](/ide/#code) |
| [`Vert`](/ide/) | `Varyings` | `Attributes IN` | [`<URP>/Shaders/Terrain/TerrainLitBasemapGen.shader`](/ide/) | [63](/ide/#code) |
| [`Vert`](/ide/) | `Varyings` | `Attributes IN` | [`<URP>/Shaders/Terrain/TerrainLitBasemapGen.shader`](/ide/) | [145](/ide/#code) |
| [`Vert`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/XR/XRMotionVector.shader`](/ide/) | [59](/ide/#code) |
| [`Vert`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/XR/XROcclusionMesh.shader`](/ide/) | [31](/ide/#code) |
| [`vert_point`](/ide/) | `Varyings` | `Attributes a, PerLight2D light` | [`<URP>/Shaders/2D/Light2D.shader`](/ide/) | [100](/ide/#code) |
| [`vert_shape`](/ide/) | `Varyings` | `Attributes a, PerLight2D light` | [`<URP>/Shaders/2D/Light2D.shader`](/ide/) | [74](/ide/#code) |
| [`VertBlend`](/ide/) | `VaryingsBlend` | `Attributes input` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasingBridge.hlsl`](/ide/) | [83](/ide/#code) |
| [`VertCMB`](/ide/) | `VaryingsCMB` | `Attributes input` | [`<URP>/Shaders/PostProcessing/CameraMotionBlur.shader`](/ide/) | [36](/ide/#code) |
| [`VertEdge`](/ide/) | `VaryingsEdge` | `Attributes input` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasingBridge.hlsl`](/ide/) | [49](/ide/#code) |
| [`Vertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/Utils/FogDeferred.hlsl`](/ide/) | [22](/ide/#code) |
| [`Vertex`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/Utils/StencilDeferred.hlsl`](/ide/) | [31](/ide/#code) |
| [`VertexFullScreen`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/Utils/ClusterDeferred.hlsl`](/ide/) | [26](/ide/#code) |
| [`VertexLighting`](/ide/) | `half3` | `float3 positionWS, half3 normalWS` | [`<URP>/ShaderLibrary/Lighting.hlsl`](/ide/) | [126](/ide/#code) |
| [`VerticalBlur`](/ide/) | `half4` | `Varyings input` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [519](/ide/#code) |
| [`VerticalGaussianBlur`](/ide/) | `half4` | `Varyings input` | [`<URP>/ShaderLibrary/SSAO.hlsl`](/ide/) | [583](/ide/#code) |
| [`VertNeighbor`](/ide/) | `VaryingsNeighbor` | `Attributes input` | [`<URP>/Shaders/PostProcessing/SubpixelMorphologicalAntialiasingBridge.hlsl`](/ide/) | [116](/ide/#code) |
| [`vertParticleEditor`](/ide/) | `VaryingsParticle` | `AttributesParticle input` | [`<URP>/Shaders/Particles/ParticlesEditorPass.hlsl`](/ide/) | [17](/ide/#code) |
| [`vertParticleUnlit`](/ide/) | `VaryingsParticle` | `AttributesParticle input` | [`<URP>/Shaders/Particles/ParticlesUnlitForwardPass.hlsl`](/ide/) | [88](/ide/#code) |
| [`VertQuad`](/ide/) | `Varyings` | `Attributes input` | [`<URP>/Shaders/XR/XRMirrorView.hlsl`](/ide/) | [32](/ide/#code) |
| [`VertVFX`](/ide/) | `void` | `#if NULL_GEOMETRY_INPUT uint vertexID : VERTEXID_SEMANTIC , uint instanceID : INSTANCEID_SEMANTIC #else Attributes input #endif #if (SHADERPASS == SHADERPASS_MOTION_VECTORS || SHADERPASS == SHADERPASS_XR_MOTION_VECTORS) , out PackedMotionVectorPassVaryings packedMvOutput #endif , out PackedVaryings packedOutput` | [`<URP>/ShaderLibrary/VisualEffectVertex.hlsl`](/ide/) | [2](/ide/#code) |
| [`VertVisibilityMeshXR`](/ide/) | `Varyings` | `AttributesXR IN` | [`<URP>/Shaders/XR/XRVisibilityMeshHelper.hlsl`](/ide/) | [11](/ide/#code) |
| [`ViewSpacePosAtPixelPosition`](/ide/) | `float3` | `float2 positionSS, float deviceDepth` | [`<URP>/ShaderLibrary/NormalReconstruction.hlsl`](/ide/) | [29](/ide/#code) |
| [`ViewSpacePosAtPixelPosition`](/ide/) | `float3` | `float2 positionSS` | [`<URP>/ShaderLibrary/NormalReconstruction.hlsl`](/ide/) | [50](/ide/#code) |
| [`ViewSpacePosAtScreenUV`](/ide/) | `float3` | `float2 uv, float deviceDepth` | [`<URP>/ShaderLibrary/NormalReconstruction.hlsl`](/ide/) | [23](/ide/#code) |
| [`ViewSpacePosAtScreenUV`](/ide/) | `float3` | `float2 uv` | [`<URP>/ShaderLibrary/NormalReconstruction.hlsl`](/ide/) | [43](/ide/#code) |
| [`VirtualTexturingLookup`](/ide/) | `int` | `in GraniteConstantBuffers grCB, in GraniteTranslationTexture translationTable, in VtInputParameters input, out GraniteLookupData graniteLookupData, out float4 resolveResult` | [`<CORE>/ShaderLibrary/VirtualTexturing.hlsl`](/ide/) | [34](/ide/#code) |
| [`VirtualTexturingSample`](/ide/) | `int` | `in GraniteTilesetConstantBuffer tsCB, in GraniteLookupData graniteLookupData, in GraniteCacheTexture cacheTexture, in int layer, in int levelMode, in int quality, out float4 result` | [`<CORE>/ShaderLibrary/VirtualTexturing.hlsl`](/ide/) | [181](/ide/#code) |
| [`WavingGrassBillboardVert`](/ide/) | `GrassVertexOutput` | `GrassVertexInput v` | [`<URP>/Shaders/Terrain/WavingGrassPasses.hlsl`](/ide/) | [176](/ide/#code) |
| [`WavingGrassVert`](/ide/) | `GrassVertexOutput` | `GrassVertexInput v` | [`<URP>/Shaders/Terrain/WavingGrassPasses.hlsl`](/ide/) | [159](/ide/#code) |
| [`while`](/ide/) | `[loop]` | `it.tileMask == 0 && (it.entityIndexNextMax & 0xFFFF) <= maxIndex` | [`<URP>/ShaderLibrary/Clustering.hlsl`](/ide/) | [117](/ide/#code) |
| [`while`](/ide/) | `[loop]` | `ClusterNext(it, entityIndex)` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [258](/ide/#code) |
| [`while`](/ide/) | `[loop]` | `ClusterNext(it, entityIndex)` | [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl`](/ide/) | [263](/ide/#code) |
| [`while`](/ide/) | `[loop]` | `ClusterNext(it, probeIndex) && totalWeight < 0.99f` | [`<URP>/ShaderLibrary/GlobalIllumination.hlsl`](/ide/) | [295](/ide/#code) |
| [`while`](/ide/) | `[loop]` | `ClusterNext(_urp_internal_clusterIterator, lightIndex)` | [`<URP>/ShaderLibrary/RealtimeLights.hlsl`](/ide/) | [31](/ide/#code) |
| [`WorkingSpaceToScene`](/ide/) | `half4` | `half4 src` | [`<URP>/Shaders/PostProcessing/TemporalAA.hlsl`](/ide/) | [134](/ide/#code) |
| [`WorkingToPerceptual`](/ide/) | `float4` | `float4 c` | [`<URP>/Shaders/PostProcessing/TemporalAA.hlsl`](/ide/) | [90](/ide/#code) |
| [`XorShift`](/ide/) | `uint` | `inout uint rngState` | [`<CORE>/ShaderLibrary/Random.hlsl`](/ide/) | [102](/ide/#code) |
| [`xyY_2_XYZ`](/ide/) | `half3` | `half3 xyY` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [724](/ide/#code) |
| [`xyYtoXYZ`](/ide/) | `float3` | `float3 xyY` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [307](/ide/#code) |
| [`XYZ_2_xyY`](/ide/) | `half3` | `half3 XYZ` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [718](/ide/#code) |
| [`XYZtoxy`](/ide/) | `float2` | `float3 XYZ` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [320](/ide/#code) |
| [`Y_2_linCV`](/ide/) | `half3` | `half3 Y, half Ymax, half Ymin` | [`<CORE>/ShaderLibrary/ACES.hlsl`](/ide/) | [713](/ide/#code) |
| [`YCoCgCheckBoardEdgeFilter`](/ide/) | `real` | `real centerLum, real2 a0, real2 a1, real2 a2, real2 a3` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [240](/ide/#code) |
| [`YCoCgToRGB`](/ide/) | `real3` | `real3 YCoCg` | [`<CORE>/ShaderLibrary/Color.hlsl`](/ide/) | [224](/ide/#code) |

> NOTE: 자동 생성 파일입니다. 정의/시그니처의 최종 판단은 로컬 URP/Core 소스를 기준으로 하세요.
