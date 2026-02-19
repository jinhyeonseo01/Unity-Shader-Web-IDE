---
title: "URP HLSL Xref: Lit key symbols"
description: "Unity urp-17.3.0 Lit 학습 핵심 심볼 정의/참조 위치 모음."
---

# URP HLSL Xref: Lit key symbols

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- URP 소스: `D:/Files/_Projects/_Github IOs/Learning-Modern-Unity-Shaders/Packages/com.unity.render-pipelines.universal`
- Core 소스: `D:/Files/_Projects/_Github IOs/Learning-Modern-Unity-Shaders/Packages/com.unity.render-pipelines.core`
- Code Browser: [code/index.md](../code/index.md)

## `TransformObjectToHClip`

**Definitions**
- [`<CORE>/ShaderLibrary/SpaceTransforms.hlsl:108`](../code/CORE/ShaderLibrary/SpaceTransforms.hlsl.md#fn-transformobjecttohclip-l108) — `float4 TransformObjectToHClip(float3 positionOS)`

**References (top 30)**
- [`<CORE>/ShaderLibrary/MetaPass.hlsl:106`](../code/CORE/ShaderLibrary/MetaPass.hlsl.md#code) — `return TransformObjectToHClip(vertex);`
- [`<URP>/Shaders/2D/Include/2DCommon.hlsl:14`](../code/URP/Shaders/2D/Include/2DCommon.hlsl.md#code) — `o.positionCS = TransformObjectToHClip(input.positionOS);`
- [`<URP>/Shaders/2D/Include/Lit2DCommon.hlsl:22`](../code/URP/Shaders/2D/Include/Lit2DCommon.hlsl.md#code) — `o.positionCS = TransformObjectToHClip(input.positionOS);`
- [`<URP>/Shaders/2D/Include/Normals2DCommon.hlsl:19`](../code/URP/Shaders/2D/Include/Normals2DCommon.hlsl.md#code) — `o.positionCS = TransformObjectToHClip(input.positionOS);`
- [`<URP>/Shaders/2D/Include/SpriteMaskShared.hlsl:28`](../code/URP/Shaders/2D/Include/SpriteMaskShared.hlsl.md#code) — `output.positionCS = TransformObjectToHClip(input.positionOS.xyz);`
- [`<URP>/Shaders/2D/Light2D.shader:82`](../code/URP/Shaders/2D/Light2D.shader.md#code) — `o.positionCS = TransformObjectToHClip(positionOS);`
- [`<URP>/Shaders/2D/Light2D.shader:103`](../code/URP/Shaders/2D/Light2D.shader.md#code) — `output.positionCS = TransformObjectToHClip(a.positionOS);`
- [`<URP>/Shaders/2D/RenderAs2D-Flattening.shader:62`](../code/URP/Shaders/2D/RenderAs2D-Flattening.shader.md#code) — `float4 originCS = TransformObjectToHClip(float3(0, 0, 0));`
- [`<URP>/Shaders/2D/RenderAs2D-Flattening.shader:63`](../code/URP/Shaders/2D/RenderAs2D-Flattening.shader.md#code) — `o.positionCS = TransformObjectToHClip(v.positionOS);`
- [`<URP>/Shaders/2D/RenderAs2D-Flattening.shader:120`](../code/URP/Shaders/2D/RenderAs2D-Flattening.shader.md#code) — `float4 originCS = TransformObjectToHClip(float3(0, 0, 0));`
- [`<URP>/Shaders/2D/RenderAs2D-Flattening.shader:121`](../code/URP/Shaders/2D/RenderAs2D-Flattening.shader.md#code) — `o.positionCS = TransformObjectToHClip(attributes.positionOS);`
- [`<URP>/Shaders/2D/RenderAs2D-Flattening.shader:171`](../code/URP/Shaders/2D/RenderAs2D-Flattening.shader.md#code) — `o.positionCS = TransformObjectToHClip(attributes.positionOS);`
- [`<URP>/Shaders/2D/Shadow2D-Shadow-Geometry.shader:43`](../code/URP/Shaders/2D/Shadow2D-Shadow-Geometry.shader.md#code) — `o.vertex = TransformObjectToHClip(v.vertex.xyz);`
- [`<URP>/Shaders/2D/Shadow2D-Shadow-Sprite.shader:53`](../code/URP/Shaders/2D/Shadow2D-Shadow-Sprite.shader.md#code) — `o.vertex = TransformObjectToHClip(v.vertex.xyz);`
- [`<URP>/Shaders/2D/Shadow2D-Unshadow-Geometry.shader:52`](../code/URP/Shaders/2D/Shadow2D-Unshadow-Geometry.shader.md#code) — `o.vertex = TransformObjectToHClip(v.vertex.xyz);`
- [`<URP>/Shaders/2D/Shadow2D-Unshadow-Geometry.shader:101`](../code/URP/Shaders/2D/Shadow2D-Unshadow-Geometry.shader.md#code) — `o.vertex = TransformObjectToHClip(v.vertex.xyz);`
- [`<URP>/Shaders/2D/Shadow2D-Unshadow-Sprite.shader:60`](../code/URP/Shaders/2D/Shadow2D-Unshadow-Sprite.shader.md#code) — `o.vertex = TransformObjectToHClip(v.vertex.xyz);`
- [`<URP>/Shaders/2D/Shadow2D-Unshadow-Sprite.shader:125`](../code/URP/Shaders/2D/Shadow2D-Unshadow-Sprite.shader.md#code) — `o.vertex = TransformObjectToHClip(v.vertex.xyz);`
- [`<URP>/Shaders/BRGPicking.shader:126`](../code/URP/Shaders/BRGPicking.shader.md#code) — `output.positionCS = TransformObjectToHClip(input.positionOS.xyz);`
- [`<URP>/Shaders/Debug/DebugReplacement.shader:80`](../code/URP/Shaders/Debug/DebugReplacement.shader.md#code) — `output.positionCS = TransformObjectToHClip(input.positionOS.xyz);`
- [`<URP>/Shaders/DepthNormalsPass.hlsl:41`](../code/URP/Shaders/DepthNormalsPass.hlsl.md#code) — `output.positionCS = TransformObjectToHClip(input.positionOS.xyz);`
- [`<URP>/Shaders/DepthOnlyPass.hlsl:36`](../code/URP/Shaders/DepthOnlyPass.hlsl.md#code) — `output.positionCS = TransformObjectToHClip(input.position.xyz);`
- [`<URP>/Shaders/LitDepthNormalsPass.hlsl:67`](../code/URP/Shaders/LitDepthNormalsPass.hlsl.md#code) — `output.positionCS = TransformObjectToHClip(input.positionOS.xyz);`
- [`<URP>/Shaders/SimpleLitDepthNormalsPass.hlsl:54`](../code/URP/Shaders/SimpleLitDepthNormalsPass.hlsl.md#code) — `output.positionCS = TransformObjectToHClip(input.positionOS.xyz);`
- [`<URP>/Shaders/Terrain/TerrainLitPasses.hlsl:573`](../code/URP/Shaders/Terrain/TerrainLitPasses.hlsl.md#code) — `o.clipPos = TransformObjectToHClip(v.position.xyz);`
- [`<URP>/Shaders/UnlitDepthNormalsPass.hlsl:40`](../code/URP/Shaders/UnlitDepthNormalsPass.hlsl.md#code) — `output.positionCS = TransformObjectToHClip(input.positionOS.xyz);`
- [`<URP>/Shaders/Utils/FallbackError.shader:54`](../code/URP/Shaders/Utils/FallbackError.shader.md#code) — `o.vertex = TransformObjectToHClip(v.vertex.xyz);`
- [`<URP>/Shaders/Utils/FallbackLoading.shader:55`](../code/URP/Shaders/Utils/FallbackLoading.shader.md#code) — `o.vertex = TransformObjectToHClip(v.vertex.xyz);`
- [`<URP>/Shaders/Utils/MaterialError.shader:49`](../code/URP/Shaders/Utils/MaterialError.shader.md#code) — `o.vertex = TransformObjectToHClip(v.vertex.xyz);`

## `GetVertexPositionInputs`

**Definitions**
- [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl:8`](../code/URP/ShaderLibrary/ShaderVariablesFunctions.hlsl.md#fn-getvertexpositioninputs-l8) — `VertexPositionInputs GetVertexPositionInputs(float3 positionOS)`

**References (top 30)**
- [`<URP>/ShaderLibrary/ObjectMotionVectors.hlsl:66`](../code/URP/ShaderLibrary/ObjectMotionVectors.hlsl.md#code) — `const VertexPositionInputs vertexInput = GetVertexPositionInputs(input.position.xyz);`
- [`<URP>/ShaderLibrary/ShaderVariablesFunctions.deprecated.hlsl:7`](../code/URP/ShaderLibrary/ShaderVariablesFunctions.deprecated.hlsl.md#code) — `// Use GetVertexPositionInputs().positionNDC instead for vertex shader`
- [`<URP>/Shaders/BakedLitDepthNormalsPass.hlsl:40`](../code/URP/Shaders/BakedLitDepthNormalsPass.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.positionOS.xyz);`
- [`<URP>/Shaders/BakedLitForwardPass.hlsl:106`](../code/URP/Shaders/BakedLitForwardPass.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.positionOS.xyz);`
- [`<URP>/Shaders/LitDepthNormalsPass.hlsl:69`](../code/URP/Shaders/LitDepthNormalsPass.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.positionOS.xyz);`
- [`<URP>/Shaders/LitForwardPass.hlsl:166`](../code/URP/Shaders/LitForwardPass.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.positionOS.xyz);`
- [`<URP>/Shaders/LitGBufferPass.hlsl:147`](../code/URP/Shaders/LitGBufferPass.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.positionOS.xyz);`
- [`<URP>/Shaders/Nature/SpeedTree7BillboardPasses.hlsl:78`](../code/URP/Shaders/Nature/SpeedTree7BillboardPasses.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.vertex.xyz);`
- [`<URP>/Shaders/Nature/SpeedTree7BillboardPasses.hlsl:79`](../code/URP/Shaders/Nature/SpeedTree7BillboardPasses.hlsl.md#code) — `half3 normalWS = input.normal; // Already calculated in world space. Can probably get rid of the world space transform in GetVertexPositionInputs too.`
- [`<URP>/Shaders/Nature/SpeedTree7BillboardPasses.hlsl:124`](../code/URP/Shaders/Nature/SpeedTree7BillboardPasses.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.vertex.xyz);`
- [`<URP>/Shaders/Nature/SpeedTree7BillboardPasses.hlsl:151`](../code/URP/Shaders/Nature/SpeedTree7BillboardPasses.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.vertex.xyz);`
- [`<URP>/Shaders/Nature/SpeedTree7Passes.hlsl:130`](../code/URP/Shaders/Nature/SpeedTree7Passes.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.vertex.xyz);`
- [`<URP>/Shaders/Nature/SpeedTree7Passes.hlsl:180`](../code/URP/Shaders/Nature/SpeedTree7Passes.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.vertex.xyz);`
- [`<URP>/Shaders/Nature/SpeedTree7Passes.hlsl:210`](../code/URP/Shaders/Nature/SpeedTree7Passes.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.vertex.xyz);`
- [`<URP>/Shaders/Nature/SpeedTree8Passes.hlsl:248`](../code/URP/Shaders/Nature/SpeedTree8Passes.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.vertex.xyz);`
- [`<URP>/Shaders/Nature/SpeedTree8Passes.hlsl:300`](../code/URP/Shaders/Nature/SpeedTree8Passes.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.vertex.xyz);`
- [`<URP>/Shaders/Nature/SpeedTree8Passes.hlsl:540`](../code/URP/Shaders/Nature/SpeedTree8Passes.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.vertex.xyz);`
- [`<URP>/Shaders/Particles/ParticlesDepthNormalsPass.hlsl:13`](../code/URP/Shaders/Particles/ParticlesDepthNormalsPass.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.vertex.xyz);`
- [`<URP>/Shaders/Particles/ParticlesDepthOnlyPass.hlsl:13`](../code/URP/Shaders/Particles/ParticlesDepthOnlyPass.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.vertex.xyz);`
- [`<URP>/Shaders/Particles/ParticlesEditorPass.hlsl:25`](../code/URP/Shaders/Particles/ParticlesEditorPass.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.positionOS.xyz);`
- [`<URP>/Shaders/Particles/ParticlesLitForwardPass.hlsl:74`](../code/URP/Shaders/Particles/ParticlesLitForwardPass.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.positionOS.xyz);`
- [`<URP>/Shaders/Particles/ParticlesLitGbufferPass.hlsl:74`](../code/URP/Shaders/Particles/ParticlesLitGbufferPass.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.positionOS.xyz);`
- [`<URP>/Shaders/Particles/ParticlesSimpleLitForwardPass.hlsl:73`](../code/URP/Shaders/Particles/ParticlesSimpleLitForwardPass.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.positionOS.xyz);`
- [`<URP>/Shaders/Particles/ParticlesSimpleLitGBufferPass.hlsl:103`](../code/URP/Shaders/Particles/ParticlesSimpleLitGBufferPass.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.positionOS.xyz);`
- [`<URP>/Shaders/Particles/ParticlesUnlitForwardPass.hlsl:96`](../code/URP/Shaders/Particles/ParticlesUnlitForwardPass.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.positionOS.xyz);`
- [`<URP>/Shaders/SimpleLitDepthNormalsPass.hlsl:56`](../code/URP/Shaders/SimpleLitDepthNormalsPass.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.positionOS.xyz);`
- [`<URP>/Shaders/SimpleLitForwardPass.hlsl:149`](../code/URP/Shaders/SimpleLitForwardPass.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.positionOS.xyz);`
- [`<URP>/Shaders/SimpleLitGBufferPass.hlsl:145`](../code/URP/Shaders/SimpleLitGBufferPass.hlsl.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.positionOS.xyz);`
- [`<URP>/Shaders/SpatialMappingOcclusion.shader:49`](../code/URP/Shaders/SpatialMappingOcclusion.shader.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.positionOS.xyz);`
- [`<URP>/Shaders/SpatialMappingWireframe.shader:54`](../code/URP/Shaders/SpatialMappingWireframe.shader.md#code) — `VertexPositionInputs vertexInput = GetVertexPositionInputs(input.positionOS.xyz);`

## `GetVertexNormalInputs`

**Definitions**
- [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl:22`](../code/URP/ShaderLibrary/ShaderVariablesFunctions.hlsl.md#fn-getvertexnormalinputs-l22) — `VertexNormalInputs GetVertexNormalInputs(float3 normalOS)`
- [`<URP>/ShaderLibrary/ShaderVariablesFunctions.hlsl:31`](../code/URP/ShaderLibrary/ShaderVariablesFunctions.hlsl.md#fn-getvertexnormalinputs-l31) — `VertexNormalInputs GetVertexNormalInputs(float3 normalOS, float4 tangentOS)`

**References (top 30)**
- [`<URP>/Shaders/BakedLitDepthNormalsPass.hlsl:47`](../code/URP/Shaders/BakedLitDepthNormalsPass.hlsl.md#code) — `VertexNormalInputs normalInput = GetVertexNormalInputs(input.normalOS, input.tangentOS);`
- [`<URP>/Shaders/BakedLitForwardPass.hlsl:118`](../code/URP/Shaders/BakedLitForwardPass.hlsl.md#code) — `VertexNormalInputs normalInput = GetVertexNormalInputs(input.normalOS, input.tangentOS);`
- [`<URP>/Shaders/DepthNormalsPass.hlsl:43`](../code/URP/Shaders/DepthNormalsPass.hlsl.md#code) — `VertexNormalInputs normalInput = GetVertexNormalInputs(input.normal, input.tangentOS);`
- [`<URP>/Shaders/LitDepthNormalsPass.hlsl:70`](../code/URP/Shaders/LitDepthNormalsPass.hlsl.md#code) — `VertexNormalInputs normalInput = GetVertexNormalInputs(input.normal, input.tangentOS);`
- [`<URP>/Shaders/LitForwardPass.hlsl:171`](../code/URP/Shaders/LitForwardPass.hlsl.md#code) — `VertexNormalInputs normalInput = GetVertexNormalInputs(input.normalOS, input.tangentOS);`
- [`<URP>/Shaders/LitGBufferPass.hlsl:152`](../code/URP/Shaders/LitGBufferPass.hlsl.md#code) — `VertexNormalInputs normalInput = GetVertexNormalInputs(input.normalOS, input.tangentOS);`
- [`<URP>/Shaders/Particles/ParticlesDepthNormalsPass.hlsl:14`](../code/URP/Shaders/Particles/ParticlesDepthNormalsPass.hlsl.md#code) — `VertexNormalInputs normalInput = GetVertexNormalInputs(input.normal, input.tangent);`
- [`<URP>/Shaders/Particles/ParticlesLitForwardPass.hlsl:75`](../code/URP/Shaders/Particles/ParticlesLitForwardPass.hlsl.md#code) — `VertexNormalInputs normalInput = GetVertexNormalInputs(input.normalOS, input.tangentOS);`
- [`<URP>/Shaders/Particles/ParticlesLitGbufferPass.hlsl:75`](../code/URP/Shaders/Particles/ParticlesLitGbufferPass.hlsl.md#code) — `VertexNormalInputs normalInput = GetVertexNormalInputs(input.normalOS, input.tangentOS);`
- [`<URP>/Shaders/Particles/ParticlesSimpleLitForwardPass.hlsl:74`](../code/URP/Shaders/Particles/ParticlesSimpleLitForwardPass.hlsl.md#code) — `VertexNormalInputs normalInput = GetVertexNormalInputs(input.normalOS, input.tangentOS);`
- [`<URP>/Shaders/Particles/ParticlesSimpleLitGBufferPass.hlsl:104`](../code/URP/Shaders/Particles/ParticlesSimpleLitGBufferPass.hlsl.md#code) — `VertexNormalInputs normalInput = GetVertexNormalInputs(input.normalOS, input.tangentOS);`
- [`<URP>/Shaders/Particles/ParticlesUnlitForwardPass.hlsl:97`](../code/URP/Shaders/Particles/ParticlesUnlitForwardPass.hlsl.md#code) — `VertexNormalInputs normalInput = GetVertexNormalInputs(input.normalOS, input.tangentOS);`
- [`<URP>/Shaders/SimpleLitDepthNormalsPass.hlsl:57`](../code/URP/Shaders/SimpleLitDepthNormalsPass.hlsl.md#code) — `VertexNormalInputs normalInput = GetVertexNormalInputs(input.normal, input.tangentOS);`
- [`<URP>/Shaders/SimpleLitForwardPass.hlsl:150`](../code/URP/Shaders/SimpleLitForwardPass.hlsl.md#code) — `VertexNormalInputs normalInput = GetVertexNormalInputs(input.normalOS, input.tangentOS);`
- [`<URP>/Shaders/SimpleLitGBufferPass.hlsl:146`](../code/URP/Shaders/SimpleLitGBufferPass.hlsl.md#code) — `VertexNormalInputs normalInput = GetVertexNormalInputs(input.normalOS, input.tangentOS);`
- [`<URP>/Shaders/Terrain/TerrainLitDepthNormalsPass.hlsl:57`](../code/URP/Shaders/Terrain/TerrainLitDepthNormalsPass.hlsl.md#code) — `VertexNormalInputs normalInput = GetVertexNormalInputs(v.normalOS, vertexTangent);`
- [`<URP>/Shaders/Terrain/TerrainLitPasses.hlsl:328`](../code/URP/Shaders/Terrain/TerrainLitPasses.hlsl.md#code) — `VertexNormalInputs normalInput = GetVertexNormalInputs(v.normalOS, vertexTangent);`
- [`<URP>/Shaders/UnlitDepthNormalsPass.hlsl:42`](../code/URP/Shaders/UnlitDepthNormalsPass.hlsl.md#code) — `VertexNormalInputs normalInput = GetVertexNormalInputs(input.normal, input.tangentOS);`
- [`<URP>/Shaders/UnlitForwardPass.hlsl:84`](../code/URP/Shaders/UnlitForwardPass.hlsl.md#code) — `VertexNormalInputs normalInput = GetVertexNormalInputs(input.normalOS, input.tangentOS);`
- [`<URP>/Shaders/UnlitGBufferPass.hlsl:58`](../code/URP/Shaders/UnlitGBufferPass.hlsl.md#code) — `VertexNormalInputs normalInput = GetVertexNormalInputs(input.normalOS);`

## `LitPassVertex`

**Definitions**
- [`<URP>/Shaders/LitForwardPass.hlsl:158`](../code/URP/Shaders/LitForwardPass.hlsl.md#fn-litpassvertex-l158) — `Varyings LitPassVertex(Attributes input)`

**References (top 30)**
- [`<URP>/Shaders/ComplexLit.shader:115`](../code/URP/Shaders/ComplexLit.shader.md#code) — `#pragma vertex LitPassVertex`
- [`<URP>/Shaders/Lit.shader:116`](../code/URP/Shaders/Lit.shader.md#code) — `#pragma vertex LitPassVertex`

## `LitPassFragment`

**Definitions**
- [`<URP>/Shaders/LitForwardPass.hlsl:223`](../code/URP/Shaders/LitForwardPass.hlsl.md#fn-litpassfragment-l223) — `void LitPassFragment(`

**References (top 30)**
- [`<URP>/Shaders/ComplexLit.shader:116`](../code/URP/Shaders/ComplexLit.shader.md#code) — `#pragma fragment LitPassFragment`
- [`<URP>/Shaders/Lit.shader:117`](../code/URP/Shaders/Lit.shader.md#code) — `#pragma fragment LitPassFragment`

## `InitializeInputData`

**Definitions**
- [`<URP>/Shaders/2D/Include/InputData2D.hlsl:22`](../code/URP/Shaders/2D/Include/InputData2D.hlsl.md#fn-initializeinputdata-l22) — `void InitializeInputData(float2 uv, half2 lightingUV, out InputData2D inputData)`
- [`<URP>/Shaders/2D/Include/InputData2D.hlsl:30`](../code/URP/Shaders/2D/Include/InputData2D.hlsl.md#fn-initializeinputdata-l30) — `void InitializeInputData(float2 uv, out InputData2D inputData)`
- [`<URP>/Shaders/BakedLitForwardPass.hlsl:42`](../code/URP/Shaders/BakedLitForwardPass.hlsl.md#fn-initializeinputdata-l42) — `void InitializeInputData(Varyings input, half3 normalTS, out InputData inputData)`
- [`<URP>/Shaders/LitForwardPass.hlsl:72`](../code/URP/Shaders/LitForwardPass.hlsl.md#fn-initializeinputdata-l72) — `void InitializeInputData(Varyings input, half3 normalTS, out InputData inputData)`
- [`<URP>/Shaders/LitGBufferPass.hlsl:73`](../code/URP/Shaders/LitGBufferPass.hlsl.md#fn-initializeinputdata-l73) — `void InitializeInputData(Varyings input, half3 normalTS, out InputData inputData)`
- [`<URP>/Shaders/Nature/SpeedTree7CommonPasses.hlsl:91`](../code/URP/Shaders/Nature/SpeedTree7CommonPasses.hlsl.md#fn-initializeinputdata-l91) — `void InitializeInputData(SpeedTreeVertexOutput input, half3 normalTS, out InputData inputData)`
- [`<URP>/Shaders/Nature/SpeedTree8Passes.hlsl:322`](../code/URP/Shaders/Nature/SpeedTree8Passes.hlsl.md#fn-initializeinputdata-l322) — `void InitializeInputData(SpeedTreeFragmentInput input, half3 normalTS, out InputData inputData)`
- [`<URP>/Shaders/Particles/ParticlesLitForwardPass.hlsl:7`](../code/URP/Shaders/Particles/ParticlesLitForwardPass.hlsl.md#fn-initializeinputdata-l7) — `void InitializeInputData(VaryingsParticle input, half3 normalTS, out InputData inputData)`
- [`<URP>/Shaders/Particles/ParticlesLitGbufferPass.hlsl:7`](../code/URP/Shaders/Particles/ParticlesLitGbufferPass.hlsl.md#fn-initializeinputdata-l7) — `void InitializeInputData(VaryingsParticle input, half3 normalTS, out InputData inputData)`
- [`<URP>/Shaders/Particles/ParticlesSimpleLitForwardPass.hlsl:7`](../code/URP/Shaders/Particles/ParticlesSimpleLitForwardPass.hlsl.md#fn-initializeinputdata-l7) — `void InitializeInputData(VaryingsParticle input, half3 normalTS, out InputData inputData)`

**References (top 30)**
- [`<URP>/Shaders/2D/Include/2DCommon.hlsl:32`](../code/URP/Shaders/2D/Include/2DCommon.hlsl.md#code) — `InitializeInputData(input.uv, inputData);`
- [`<URP>/Shaders/2D/Include/InputData2D.hlsl:32`](../code/URP/Shaders/2D/Include/InputData2D.hlsl.md#code) — `InitializeInputData(uv, 0, inputData);`
- [`<URP>/Shaders/2D/Include/Lit2DCommon.hlsl:42`](../code/URP/Shaders/2D/Include/Lit2DCommon.hlsl.md#code) — `InitializeInputData(input.uv, input.lightingUV, inputData);`
- [`<URP>/Shaders/BakedLitForwardPass.hlsl:153`](../code/URP/Shaders/BakedLitForwardPass.hlsl.md#code) — `InitializeInputData(input, normalTS, inputData);`
- [`<URP>/Shaders/LitForwardPass.hlsl:252`](../code/URP/Shaders/LitForwardPass.hlsl.md#code) — `InitializeInputData(input, surfaceData.normalTS, inputData);`
- [`<URP>/Shaders/LitGBufferPass.hlsl:222`](../code/URP/Shaders/LitGBufferPass.hlsl.md#code) — `InitializeInputData(input, surfaceData.normalTS, inputData);`
- [`<URP>/Shaders/Nature/SpeedTree7CommonPasses.hlsl:194`](../code/URP/Shaders/Nature/SpeedTree7CommonPasses.hlsl.md#code) — `InitializeInputData(input, normalTs, inputData);`
- [`<URP>/Shaders/Nature/SpeedTree8Passes.hlsl:445`](../code/URP/Shaders/Nature/SpeedTree8Passes.hlsl.md#code) — `InitializeInputData(input, normalTs, inputData);`
- [`<URP>/Shaders/Particles/ParticlesLitForwardPass.hlsl:133`](../code/URP/Shaders/Particles/ParticlesLitForwardPass.hlsl.md#code) — `InitializeInputData(input, surfaceData.normalTS, inputData);`
- [`<URP>/Shaders/Particles/ParticlesLitGbufferPass.hlsl:131`](../code/URP/Shaders/Particles/ParticlesLitGbufferPass.hlsl.md#code) — `InitializeInputData(input, surfaceData.normalTS, inputData);`
- [`<URP>/Shaders/Particles/ParticlesSimpleLitForwardPass.hlsl:143`](../code/URP/Shaders/Particles/ParticlesSimpleLitForwardPass.hlsl.md#code) — `InitializeInputData(input, normalTS, inputData);`
- [`<URP>/Shaders/Particles/ParticlesSimpleLitGBufferPass.hlsl:154`](../code/URP/Shaders/Particles/ParticlesSimpleLitGBufferPass.hlsl.md#code) — `InitializeInputData(input, surfaceData.normalTS, inputData);`
- [`<URP>/Shaders/Particles/ParticlesUnlitForwardPass.hlsl:149`](../code/URP/Shaders/Particles/ParticlesUnlitForwardPass.hlsl.md#code) — `InitializeInputData(input, surfaceData, inputData);`
- [`<URP>/Shaders/SimpleLitForwardPass.hlsl:211`](../code/URP/Shaders/SimpleLitForwardPass.hlsl.md#code) — `InitializeInputData(input, surfaceData.normalTS, inputData);`
- [`<URP>/Shaders/SimpleLitGBufferPass.hlsl:193`](../code/URP/Shaders/SimpleLitGBufferPass.hlsl.md#code) — `InitializeInputData(input, surfaceData.normalTS, inputData);`
- [`<URP>/Shaders/Terrain/TerrainDetailLitPasses.hlsl:194`](../code/URP/Shaders/Terrain/TerrainDetailLitPasses.hlsl.md#code) — `InitializeInputData(input, inputData);`
- [`<URP>/Shaders/Terrain/TerrainDetailLitPasses.hlsl:210`](../code/URP/Shaders/Terrain/TerrainDetailLitPasses.hlsl.md#code) — `InitializeInputData(input, inputData);`
- [`<URP>/Shaders/Terrain/TerrainLitPasses.hlsl:449`](../code/URP/Shaders/Terrain/TerrainLitPasses.hlsl.md#code) — `InitializeInputData(IN, normalTS, inputData);`
- [`<URP>/Shaders/Terrain/WavingGrassPasses.hlsl:226`](../code/URP/Shaders/Terrain/WavingGrassPasses.hlsl.md#code) — `InitializeInputData(input, inputData);`
- [`<URP>/Shaders/UnlitForwardPass.hlsl:120`](../code/URP/Shaders/UnlitForwardPass.hlsl.md#code) — `InitializeInputData(input, inputData);`
- [`<URP>/Shaders/UnlitGBufferPass.hlsl:82`](../code/URP/Shaders/UnlitGBufferPass.hlsl.md#code) — `InitializeInputData(input, inputData);`

## `InitializeStandardLitSurfaceData`

**Definitions**
- [`<URP>/Shaders/LitInput.hlsl:252`](../code/URP/Shaders/LitInput.hlsl.md#fn-initializestandardlitsurfacedata-l252) — `inline void InitializeStandardLitSurfaceData(float2 uv, out SurfaceData outSurfaceData)`
- [`<URP>/Shaders/Terrain/TerrainLitInput.hlsl:125`](../code/URP/Shaders/Terrain/TerrainLitInput.hlsl.md#fn-initializestandardlitsurfacedata-l125) — `inline void InitializeStandardLitSurfaceData(float2 uv, out SurfaceData outSurfaceData)`

**References (top 30)**
- [`<URP>/Shaders/LitForwardPass.hlsl:245`](../code/URP/Shaders/LitForwardPass.hlsl.md#code) — `InitializeStandardLitSurfaceData(input.uv, surfaceData);`
- [`<URP>/Shaders/LitGBufferPass.hlsl:215`](../code/URP/Shaders/LitGBufferPass.hlsl.md#code) — `InitializeStandardLitSurfaceData(input.uv, surfaceData);`
- [`<URP>/Shaders/LitMetaPass.hlsl:9`](../code/URP/Shaders/LitMetaPass.hlsl.md#code) — `InitializeStandardLitSurfaceData(input.uv, surfaceData);`

## `UniversalFragmentPBR`

**Definitions**
- [`<URP>/ShaderLibrary/Lighting.hlsl:282`](../code/URP/ShaderLibrary/Lighting.hlsl.md#fn-universalfragmentpbr-l282) — `half4 UniversalFragmentPBR(InputData inputData, SurfaceData surfaceData)`
- [`<URP>/ShaderLibrary/Lighting.hlsl:376`](../code/URP/ShaderLibrary/Lighting.hlsl.md#fn-universalfragmentpbr-l376) — `half4 UniversalFragmentPBR(InputData inputData, half3 albedo, half metallic, half3 specular,`

**References (top 30)**
- [`<URP>/ShaderLibrary/Lighting.hlsl:392`](../code/URP/ShaderLibrary/Lighting.hlsl.md#code) — `return UniversalFragmentPBR(inputData, surfaceData);`
- [`<URP>/Shaders/LitForwardPass.hlsl:261`](../code/URP/Shaders/LitForwardPass.hlsl.md#code) — `half4 color = UniversalFragmentPBR(inputData, surfaceData);`
- [`<URP>/Shaders/LitGBufferPass.hlsl:231`](../code/URP/Shaders/LitGBufferPass.hlsl.md#code) — `// Stripped down version of UniversalFragmentPBR().`
- [`<URP>/Shaders/LitGBufferPass.hlsl:233`](../code/URP/Shaders/LitGBufferPass.hlsl.md#code) — `// in LitForwardPass GlobalIllumination (and temporarily LightingPhysicallyBased) are called inside UniversalFragmentPBR`
- [`<URP>/Shaders/Nature/SpeedTree8Passes.hlsl:466`](../code/URP/Shaders/Nature/SpeedTree8Passes.hlsl.md#code) — `// in LitForwardPass GlobalIllumination (and temporarily LightingPhysicallyBased) are called inside UniversalFragmentPBR`
- [`<URP>/Shaders/Nature/SpeedTree8Passes.hlsl:495`](../code/URP/Shaders/Nature/SpeedTree8Passes.hlsl.md#code) — `half4 color = UniversalFragmentPBR(inputData, surfaceData);`
- [`<URP>/Shaders/Particles/ParticlesLitForwardPass.hlsl:136`](../code/URP/Shaders/Particles/ParticlesLitForwardPass.hlsl.md#code) — `half4 color = UniversalFragmentPBR(inputData, surfaceData);`
- [`<URP>/Shaders/Particles/ParticlesLitGbufferPass.hlsl:134`](../code/URP/Shaders/Particles/ParticlesLitGbufferPass.hlsl.md#code) — `// Stripped down version of UniversalFragmentPBR().`
- [`<URP>/Shaders/Particles/ParticlesLitGbufferPass.hlsl:136`](../code/URP/Shaders/Particles/ParticlesLitGbufferPass.hlsl.md#code) — `// in LitForwardPass GlobalIllumination (and temporarily LightingPhysicallyBased) are called inside UniversalFragmentPBR`
- [`<URP>/Shaders/Terrain/TerrainLitPasses.hlsl:492`](../code/URP/Shaders/Terrain/TerrainLitPasses.hlsl.md#code) — `half4 color = UniversalFragmentPBR(inputData, albedo, metallic, /* specular */ half3(0.0h, 0.0h, 0.0h), smoothness, occlusion, /* emission */ half3(0, 0, 0), alpha);`

## `GetMainLight`

**Definitions**
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:81`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#fn-getmainlight-l81) — `Light GetMainLight()`
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:102`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#fn-getmainlight-l102) — `Light GetMainLight(float4 shadowCoord)`
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:109`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#fn-getmainlight-l109) — `Light GetMainLight(float4 shadowCoord, float3 positionWS, half4 shadowMask)`
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:122`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#fn-getmainlight-l122) — `Light GetMainLight(InputData inputData, half4 shadowMask, AmbientOcclusionFactor aoFactor)`

**References (top 30)**
- [`<URP>/ShaderLibrary/Lighting.hlsl:308`](../code/URP/ShaderLibrary/Lighting.hlsl.md#code) — `Light mainLight = GetMainLight(inputData, shadowMask, aoFactor);`
- [`<URP>/ShaderLibrary/Lighting.hlsl:412`](../code/URP/ShaderLibrary/Lighting.hlsl.md#code) — `Light mainLight = GetMainLight(inputData, shadowMask, aoFactor);`
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:104`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#code) — `Light light = GetMainLight();`
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:111`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#code) — `Light light = GetMainLight();`
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:124`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#code) — `Light light = GetMainLight(inputData.shadowCoord, inputData.positionWS, shadowMask);`
- [`<URP>/ShaderLibrary/ShaderGraphFunctions.hlsl:134`](../code/URP/ShaderLibrary/ShaderGraphFunctions.hlsl.md#code) — `return -GetMainLight().direction;`
- [`<URP>/ShaderLibrary/SixWayLighting.hlsl:131`](../code/URP/ShaderLibrary/SixWayLighting.hlsl.md#code) — `Light mainLight = GetMainLight(inputData, shadowMask, aoFactor);`
- [`<URP>/Shaders/LitGBufferPass.hlsl:238`](../code/URP/Shaders/LitGBufferPass.hlsl.md#code) — `Light mainLight = GetMainLight(inputData.shadowCoord, inputData.positionWS, inputData.shadowMask);`
- [`<URP>/Shaders/Nature/SpeedTree8_PBRLit.shadergraph:2695`](../code/URP/Shaders/Nature/SpeedTree8_PBRLit.shadergraph.md#code) — `"m_FunctionBody": "Light mainLight = GetMainLight();\nMainLightColor = mainLight.color;\nMainLightDirWS = mainLight.direction;\nfloat4 shadowCoord = TransformWorldToShadowCoord(PositionWS);\nMainLightShadow = MainLightRealtimeShadow(shadowCoord);"`
- [`<URP>/Shaders/Nature/SpeedTree8Passes.hlsl:449`](../code/URP/Shaders/Nature/SpeedTree8Passes.hlsl.md#code) — `Light mainLight = GetMainLight(inputData.shadowCoord, inputData.positionWS, inputData.shadowMask);`
- [`<URP>/Shaders/Nature/SpeedTree9_URP.shadergraph:2409`](../code/URP/Shaders/Nature/SpeedTree9_URP.shadergraph.md#code) — `"m_FunctionBody": "Light mainLight = GetMainLight();\nMainLightColor = mainLight.color;\nMainLightDirWS = mainLight.direction;\nfloat4 shadowCoord = TransformWorldToShadowCoord(PositionWS);\nMainLightShadow = MainLightRealtimeShadow(shadowCoord);"`
- [`<URP>/Shaders/Particles/ParticlesLitGbufferPass.hlsl:141`](../code/URP/Shaders/Particles/ParticlesLitGbufferPass.hlsl.md#code) — `Light mainLight = GetMainLight(inputData.shadowCoord, inputData.positionWS, inputData.shadowMask);`
- [`<URP>/Shaders/SimpleLitGBufferPass.hlsl:202`](../code/URP/Shaders/SimpleLitGBufferPass.hlsl.md#code) — `Light mainLight = GetMainLight(inputData.shadowCoord, inputData.positionWS, inputData.shadowMask);`
- [`<URP>/Shaders/Terrain/TerrainDetailLit.shader:140`](../code/URP/Shaders/Terrain/TerrainDetailLit.shader.md#code) — `Light mainLight = GetMainLight();`
- [`<URP>/Shaders/Terrain/TerrainDetailLitPasses.hlsl:155`](../code/URP/Shaders/Terrain/TerrainDetailLitPasses.hlsl.md#code) — `Light mainLight = GetMainLight();`
- [`<URP>/Shaders/Terrain/TerrainLitPasses.hlsl:472`](../code/URP/Shaders/Terrain/TerrainLitPasses.hlsl.md#code) — `Light mainLight = GetMainLight(inputData.shadowCoord, inputData.positionWS, inputData.shadowMask);`
- [`<URP>/Shaders/Utils/ClusterDeferred.hlsl:135`](../code/URP/Shaders/Utils/ClusterDeferred.hlsl.md#code) — `Light mainLight = GetMainLight();`
- [`<URP>/Shaders/Utils/StencilDeferred.hlsl:179`](../code/URP/Shaders/Utils/StencilDeferred.hlsl.md#code) — `unityLight = GetMainLight();`

## `GetAdditionalLight`

**Definitions**
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:224`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#fn-getadditionallight-l224) — `Light GetAdditionalLight(uint i, float3 positionWS)`
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:234`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#fn-getadditionallight-l234) — `Light GetAdditionalLight(uint i, float3 positionWS, half4 shadowMask)`
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:257`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#fn-getadditionallight-l257) — `Light GetAdditionalLight(uint i, InputData inputData, half4 shadowMask, AmbientOcclusionFactor aoFactor)`

**References (top 30)**
- [`<URP>/ShaderLibrary/Lighting.hlsl:135`](../code/URP/ShaderLibrary/Lighting.hlsl.md#code) — `Light light = GetAdditionalLight(lightIndex, positionWS);`
- [`<URP>/ShaderLibrary/Lighting.hlsl:336`](../code/URP/ShaderLibrary/Lighting.hlsl.md#code) — `Light light = GetAdditionalLight(lightIndex, inputData, shadowMask, aoFactor);`
- [`<URP>/ShaderLibrary/Lighting.hlsl:350`](../code/URP/ShaderLibrary/Lighting.hlsl.md#code) — `Light light = GetAdditionalLight(lightIndex, inputData, shadowMask, aoFactor);`
- [`<URP>/ShaderLibrary/Lighting.hlsl:434`](../code/URP/ShaderLibrary/Lighting.hlsl.md#code) — `Light light = GetAdditionalLight(lightIndex, inputData, shadowMask, aoFactor);`
- [`<URP>/ShaderLibrary/Lighting.hlsl:445`](../code/URP/ShaderLibrary/Lighting.hlsl.md#code) — `Light light = GetAdditionalLight(lightIndex, inputData, shadowMask, aoFactor);`
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:166`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#code) — `light.shadowAttenuation = 1.0; // This value can later be overridden in GetAdditionalLight(uint i, float3 positionWS, half4 shadowMask)`
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:259`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#code) — `Light light = GetAdditionalLight(i, inputData.positionWS, shadowMask);`
- [`<URP>/ShaderLibrary/SixWayLighting.hlsl:152`](../code/URP/ShaderLibrary/SixWayLighting.hlsl.md#code) — `Light light = GetAdditionalLight(lightIndex, inputData, shadowMask, aoFactor);`
- [`<URP>/ShaderLibrary/SixWayLighting.hlsl:164`](../code/URP/ShaderLibrary/SixWayLighting.hlsl.md#code) — `Light light = GetAdditionalLight(lightIndex, inputData, shadowMask, aoFactor);`
- [`<URP>/Shaders/Terrain/TerrainDetailLit.shader:147`](../code/URP/Shaders/Terrain/TerrainDetailLit.shader.md#code) — `Light light = GetAdditionalLight(i, vertexInput.positionWS);`
- [`<URP>/Shaders/Terrain/TerrainDetailLitPasses.hlsl:171`](../code/URP/Shaders/Terrain/TerrainDetailLitPasses.hlsl.md#code) — `Light light = GetAdditionalLight(i, vertexInput.positionWS);`
- [`<URP>/Shaders/Utils/ClusterDeferred.hlsl:165`](../code/URP/Shaders/Utils/ClusterDeferred.hlsl.md#code) — `Light light = GetAdditionalLight(lightIndex, inputData, gBufferData.shadowMask, aoFactor);`
- [`<URP>/Shaders/Utils/ClusterDeferred.hlsl:178`](../code/URP/Shaders/Utils/ClusterDeferred.hlsl.md#code) — `Light light = GetAdditionalLight(lightIndex, inputData, gBufferData.shadowMask, aoFactor);`

## `GetAdditionalLightsCount`

**Definitions**
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:271`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#fn-getadditionallightscount-l271) — `int GetAdditionalLightsCount()`

**References (top 30)**
- [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl:269`](../code/URP/ShaderLibrary/Debug/Debugging3D.hlsl.md#code) — `int numLights = GetAdditionalLightsCount() + 1;`
- [`<URP>/ShaderLibrary/Lighting.hlsl:131`](../code/URP/ShaderLibrary/Lighting.hlsl.md#code) — `uint lightsCount = GetAdditionalLightsCount();`
- [`<URP>/ShaderLibrary/Lighting.hlsl:329`](../code/URP/ShaderLibrary/Lighting.hlsl.md#code) — `uint pixelLightCount = GetAdditionalLightsCount();`
- [`<URP>/ShaderLibrary/Lighting.hlsl:427`](../code/URP/ShaderLibrary/Lighting.hlsl.md#code) — `uint pixelLightCount = GetAdditionalLightsCount();`
- [`<URP>/ShaderLibrary/SixWayLighting.hlsl:145`](../code/URP/ShaderLibrary/SixWayLighting.hlsl.md#code) — `uint pixelLightCount = GetAdditionalLightsCount();`
- [`<URP>/Shaders/Terrain/TerrainDetailLit.shader:144`](../code/URP/Shaders/Terrain/TerrainDetailLit.shader.md#code) — `int pixelLightCount = GetAdditionalLightsCount();`
- [`<URP>/Shaders/Terrain/TerrainDetailLitPasses.hlsl:168`](../code/URP/Shaders/Terrain/TerrainDetailLitPasses.hlsl.md#code) — `int pixelLightCount = GetAdditionalLightsCount();`
- [`<URP>/Shaders/Utils/ClusterDeferred.hlsl:163`](../code/URP/Shaders/Utils/ClusterDeferred.hlsl.md#code) — `uint pixelLightCount = GetAdditionalLightsCount();`

## `USE_CLUSTER_LIGHT_LOOP`

**Definitions**
- [`<URP>/ShaderLibrary/Core.hlsl:14`](../code/URP/ShaderLibrary/Core.hlsl.md#mc-use-cluster-light-loop-l14) — `#define USE_CLUSTER_LIGHT_LOOP 1`
- [`<URP>/ShaderLibrary/Core.hlsl:16`](../code/URP/ShaderLibrary/Core.hlsl.md#mc-use-cluster-light-loop-l16) — `#define USE_CLUSTER_LIGHT_LOOP 0`

**References (top 30)**
- [`<URP>/ShaderLibrary/Clustering.hlsl:6`](../code/URP/ShaderLibrary/Clustering.hlsl.md#code) — `#if USE_CLUSTER_LIGHT_LOOP`
- [`<URP>/ShaderLibrary/Clustering.hlsl:151`](../code/URP/ShaderLibrary/Clustering.hlsl.md#code) — `#endif // USE_CLUSTER_LIGHT_LOOP`
- [`<URP>/ShaderLibrary/Core.hlsl:19`](../code/URP/ShaderLibrary/Core.hlsl.md#code) — `#if USE_CLUSTER_LIGHT_LOOP`
- [`<URP>/ShaderLibrary/Debug/Debugging3D.hlsl:254`](../code/URP/ShaderLibrary/Debug/Debugging3D.hlsl.md#code) — `#if USE_CLUSTER_LIGHT_LOOP`
- [`<URP>/ShaderLibrary/ForwardPlusKeyword.deprecated.hlsl:10`](../code/URP/ShaderLibrary/ForwardPlusKeyword.deprecated.hlsl.md#code) — `// USE_FORWARD_PLUS                      USE_CLUSTER_LIGHT_LOOP`
- [`<URP>/ShaderLibrary/ForwardPlusKeyword.deprecated.hlsl:17`](../code/URP/ShaderLibrary/ForwardPlusKeyword.deprecated.hlsl.md#code) — `#define USE_FORWARD_PLUS USE_CLUSTER_LIGHT_LOOP`
- [`<URP>/ShaderLibrary/GlobalIllumination.hlsl:14`](../code/URP/ShaderLibrary/GlobalIllumination.hlsl.md#code) — `#if USE_CLUSTER_LIGHT_LOOP`
- [`<URP>/ShaderLibrary/GlobalIllumination.hlsl:291`](../code/URP/ShaderLibrary/GlobalIllumination.hlsl.md#code) — `#if USE_CLUSTER_LIGHT_LOOP && CLUSTER_HAS_REFLECTION_PROBES`
- [`<URP>/ShaderLibrary/GlobalIllumination.hlsl:457`](../code/URP/ShaderLibrary/GlobalIllumination.hlsl.md#code) — `#if !USE_CLUSTER_LIGHT_LOOP`
- [`<URP>/ShaderLibrary/GlobalIllumination.hlsl:541`](../code/URP/ShaderLibrary/GlobalIllumination.hlsl.md#code) — `#if !USE_CLUSTER_LIGHT_LOOP`
- [`<URP>/ShaderLibrary/Input.hlsl:138`](../code/URP/ShaderLibrary/Input.hlsl.md#code) — `#if USE_CLUSTER_LIGHT_LOOP`
- [`<URP>/ShaderLibrary/Input.hlsl:180`](../code/URP/ShaderLibrary/Input.hlsl.md#code) — `#if USE_CLUSTER_LIGHT_LOOP`
- [`<URP>/ShaderLibrary/Lighting.hlsl:331`](../code/URP/ShaderLibrary/Lighting.hlsl.md#code) — `#if USE_CLUSTER_LIGHT_LOOP`
- [`<URP>/ShaderLibrary/Lighting.hlsl:429`](../code/URP/ShaderLibrary/Lighting.hlsl.md#code) — `#if USE_CLUSTER_LIGHT_LOOP`
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:21`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#code) — `#if USE_CLUSTER_LIGHT_LOOP && defined(LIGHTMAP_ON) && defined(LIGHTMAP_SHADOW_MIXING)`
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:27`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#code) — `#if USE_CLUSTER_LIGHT_LOOP`
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:85`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#code) — `#if USE_CLUSTER_LIGHT_LOOP`
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:226`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#code) — `#if USE_CLUSTER_LIGHT_LOOP`
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:236`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#code) — `#if USE_CLUSTER_LIGHT_LOOP`
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:273`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#code) — `#if USE_CLUSTER_LIGHT_LOOP`
- [`<URP>/ShaderLibrary/ShaderGraphFunctions.hlsl:88`](../code/URP/ShaderLibrary/ShaderGraphFunctions.hlsl.md#code) — `#if USE_CLUSTER_LIGHT_LOOP`
- [`<URP>/ShaderLibrary/SixWayLighting.hlsl:147`](../code/URP/ShaderLibrary/SixWayLighting.hlsl.md#code) — `#if USE_CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/Terrain/TerrainDetailLitPasses.hlsl:164`](../code/URP/Shaders/Terrain/TerrainDetailLitPasses.hlsl.md#code) — `// Adding !defined(USE_CLUSTER_LIGHT_LOOP): in Forward+ we can't possibly get the light list in a vertex shader.`
- [`<URP>/Shaders/Terrain/TerrainDetailLitPasses.hlsl:165`](../code/URP/Shaders/Terrain/TerrainDetailLitPasses.hlsl.md#code) — `#if (defined(_ADDITIONAL_LIGHTS) || defined(_ADDITIONAL_LIGHTS_VERTEX)) && !defined(USE_CLUSTER_LIGHT_LOOP)`

## `LIGHT_LOOP_BEGIN`

**Definitions**
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:28`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#mc-light-loop-begin-l28) — `#define LIGHT_LOOP_BEGIN(lightCount) { \`
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:36`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#mc-light-loop-begin-l36) — `#define LIGHT_LOOP_BEGIN(lightCount) \`

**References (top 30)**
- [`<URP>/ShaderLibrary/Lighting.hlsl:134`](../code/URP/ShaderLibrary/Lighting.hlsl.md#code) — `LIGHT_LOOP_BEGIN(lightsCount)`
- [`<URP>/ShaderLibrary/Lighting.hlsl:349`](../code/URP/ShaderLibrary/Lighting.hlsl.md#code) — `LIGHT_LOOP_BEGIN(pixelLightCount)`
- [`<URP>/ShaderLibrary/Lighting.hlsl:444`](../code/URP/ShaderLibrary/Lighting.hlsl.md#code) — `LIGHT_LOOP_BEGIN(pixelLightCount)`
- [`<URP>/ShaderLibrary/SixWayLighting.hlsl:163`](../code/URP/ShaderLibrary/SixWayLighting.hlsl.md#code) — `LIGHT_LOOP_BEGIN(pixelLightCount)`
- [`<URP>/Shaders/Utils/ClusterDeferred.hlsl:164`](../code/URP/Shaders/Utils/ClusterDeferred.hlsl.md#code) — `LIGHT_LOOP_BEGIN(pixelLightCount)`

## `LIGHT_LOOP_END`

**Definitions**
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:34`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#mc-light-loop-end-l34) — `#define LIGHT_LOOP_END } }`
- [`<URP>/ShaderLibrary/RealtimeLights.hlsl:38`](../code/URP/ShaderLibrary/RealtimeLights.hlsl.md#mc-light-loop-end-l38) — `#define LIGHT_LOOP_END }`

**References (top 30)**
- [`<URP>/ShaderLibrary/Lighting.hlsl:145`](../code/URP/ShaderLibrary/Lighting.hlsl.md#code) — `LIGHT_LOOP_END`
- [`<URP>/ShaderLibrary/Lighting.hlsl:360`](../code/URP/ShaderLibrary/Lighting.hlsl.md#code) — `LIGHT_LOOP_END`
- [`<URP>/ShaderLibrary/Lighting.hlsl:452`](../code/URP/ShaderLibrary/Lighting.hlsl.md#code) — `LIGHT_LOOP_END`
- [`<URP>/ShaderLibrary/SixWayLighting.hlsl:172`](../code/URP/ShaderLibrary/SixWayLighting.hlsl.md#code) — `LIGHT_LOOP_END`
- [`<URP>/Shaders/Utils/ClusterDeferred.hlsl:173`](../code/URP/Shaders/Utils/ClusterDeferred.hlsl.md#code) — `LIGHT_LOOP_END`

## `_CLUSTER_LIGHT_LOOP`

**Definitions**
- [`<URP>/ShaderLibrary/ForwardPlusKeyword.deprecated.hlsl:20`](../code/URP/ShaderLibrary/ForwardPlusKeyword.deprecated.hlsl.md#mc-cluster-light-loop-l20) — `#define _CLUSTER_LIGHT_LOOP 1`
- [`<URP>/Shaders/Utils/ClusterDeferred.shader:55`](../code/URP/Shaders/Utils/ClusterDeferred.shader.md#mc-cluster-light-loop-l55) — `#define _CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/Utils/ClusterDeferred.shader:118`](../code/URP/Shaders/Utils/ClusterDeferred.shader.md#mc-cluster-light-loop-l118) — `#define _CLUSTER_LIGHT_LOOP`

**References (top 30)**
- [`<URP>/ShaderLibrary/Core.hlsl:9`](../code/URP/ShaderLibrary/Core.hlsl.md#code) — `// We will emit a warning and define _CLUSTER_LIGHT_LOOP for backwards compatibility.`
- [`<URP>/ShaderLibrary/Core.hlsl:13`](../code/URP/ShaderLibrary/Core.hlsl.md#code) — `#if defined(_CLUSTER_LIGHT_LOOP)`
- [`<URP>/ShaderLibrary/ForwardPlusKeyword.deprecated.hlsl:9`](../code/URP/ShaderLibrary/ForwardPlusKeyword.deprecated.hlsl.md#code) — `// _FORWARD_PLUS                         _CLUSTER_LIGHT_LOOP`
- [`<URP>/ShaderLibrary/ForwardPlusKeyword.deprecated.hlsl:13`](../code/URP/ShaderLibrary/ForwardPlusKeyword.deprecated.hlsl.md#code) — `#warning _FORWARD_PLUS shader keyword has been deprecated. Please update your shaders to use _CLUSTER_LIGHT_LOOP shader keyword instead, otherwise shader compilation times may be negatively affected.`
- [`<URP>/ShaderLibrary/ForwardPlusKeyword.deprecated.hlsl:19`](../code/URP/ShaderLibrary/ForwardPlusKeyword.deprecated.hlsl.md#code) — `#if !defined(_CLUSTER_LIGHT_LOOP)`
- [`<URP>/Shaders/ComplexLit.shader:142`](../code/URP/Shaders/ComplexLit.shader.md#code) — `#pragma multi_compile _ _CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/ComplexLit.shader:290`](../code/URP/Shaders/ComplexLit.shader.md#code) — `#pragma multi_compile _ _CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/Lit.shader:151`](../code/URP/Shaders/Lit.shader.md#code) — `#pragma multi_compile _ _CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/Lit.shader:287`](../code/URP/Shaders/Lit.shader.md#code) — `#pragma multi_compile _ _CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/Nature/SpeedTree7.shader:51`](../code/URP/Shaders/Nature/SpeedTree7.shader.md#code) — `#pragma multi_compile _ _CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/Nature/SpeedTree7Billboard.shader:40`](../code/URP/Shaders/Nature/SpeedTree7Billboard.shader.md#code) — `#pragma multi_compile _ _CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/Nature/SpeedTree8.shader:59`](../code/URP/Shaders/Nature/SpeedTree8.shader.md#code) — `#pragma multi_compile _ _CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/Nature/SpeedTree8.shader:152`](../code/URP/Shaders/Nature/SpeedTree8.shader.md#code) — `#pragma multi_compile _ _CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/Particles/ParticlesLit.shader:146`](../code/URP/Shaders/Particles/ParticlesLit.shader.md#code) — `#pragma multi_compile _ _CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/Particles/ParticlesLit.shader:223`](../code/URP/Shaders/Particles/ParticlesLit.shader.md#code) — `#pragma multi_compile _ _CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/Particles/ParticlesSimpleLit.shader:146`](../code/URP/Shaders/Particles/ParticlesSimpleLit.shader.md#code) — `#pragma multi_compile _ _CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/SimpleLit.shader:109`](../code/URP/Shaders/SimpleLit.shader.md#code) — `#pragma multi_compile _ _CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/Terrain/TerrainDetailLit.shader:31`](../code/URP/Shaders/Terrain/TerrainDetailLit.shader.md#code) — `#pragma multi_compile _ _CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/Terrain/TerrainLit.shader:73`](../code/URP/Shaders/Terrain/TerrainLit.shader.md#code) — `#pragma multi_compile _ _CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/Terrain/TerrainLit.shader:169`](../code/URP/Shaders/Terrain/TerrainLit.shader.md#code) — `#pragma multi_compile _ _CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/Terrain/TerrainLitAdd.shader:68`](../code/URP/Shaders/Terrain/TerrainLitAdd.shader.md#code) — `#pragma multi_compile _ _CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/Terrain/TerrainLitAdd.shader:141`](../code/URP/Shaders/Terrain/TerrainLitAdd.shader.md#code) — `#pragma multi_compile _ _CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/Terrain/TerrainLitBase.shader:46`](../code/URP/Shaders/Terrain/TerrainLitBase.shader.md#code) — `#pragma multi_compile _ _CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/Terrain/TerrainLitBase.shader:133`](../code/URP/Shaders/Terrain/TerrainLitBase.shader.md#code) — `#pragma multi_compile _ _CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/Terrain/WavingGrass.shader:36`](../code/URP/Shaders/Terrain/WavingGrass.shader.md#code) — `#pragma multi_compile _ _CLUSTER_LIGHT_LOOP`
- [`<URP>/Shaders/Terrain/WavingGrassBillboard.shader:37`](../code/URP/Shaders/Terrain/WavingGrassBillboard.shader.md#code) — `#pragma multi_compile _ _CLUSTER_LIGHT_LOOP`

> NOTE: 자동 생성 파일입니다. 최종 판단은 로컬 URP/Core 소스를 기준으로 하세요.
