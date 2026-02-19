---
title: "16. URP ShaderLibrary actual map: Lit-based include chain"
description: "In Unity 6.3 (6000.3) + URP (17.x), map ‘actual source base’ which HLSL files/functions/keywords are connected based on Lit.shader."
---

# 16. URP ShaderLibrary actual map: Lit-based include chain

The goal of this chapter is to help you answer the following questions “without losing track.”

- What paths (LightMode) does URP `Lit.shader` consist of?
- Which `.hlsl` does each pass include, and which **entry functions** (vertex/fragment) are defined there?
- From **which file** do functions like `TransformObjectToHClip`, `GetMainLight`, `UniversalFragmentPBR` come from?

> Very important  
> In URP, the file configuration/function names change slightly when the package version changes.  
> This document is designed to help you understand by fixing the “role/connection structure” based on **URP Lit, and to do the final verification using the local package source.

## 16.0 Accurate Reference (Generated, URP 17.3.0)

The “accuracy anchor” for this chapter is the automatic creation below.

- Lit Pass/Include Map (Stable): [@@TOK_5_14164784@@](book/generated/urp-lit-map.md)
- Lit Pass/Include Map (Versioned): [@@TOK_6_34501e9e@@](book/generated/urp-17.3.0/urp-lit-map.md)
- Lit core symbol xref (definition/representation reference): [@@TOK_7_8394c928@@](book/generated/urp-17.3.0/xref/lit-key-symbols.md)
- Function signature index: [@@TOK_8_20e1594e@@](book/generated/urp-17.3.0/symbols/functions.md)
- Structure index (including field list): [@@TOK_9_11a7626e@@](book/generated/urp-17.3.0/symbols/structs.md)

> Principle: For “Definition location (file/line)”, generated is the first correct answer.  
> The context (why it is implemented that way) is read by opening the local URP/Core source.

Predecessor:

- [08. URP HLSL 라이브러리 구조 지도](08-urp-hlsl-library-map.md)
- [09. URP 호환 셰이더 작성 가이드](09-writing-urp-compatible-shaders.md)

## 16.1 First, let’s fix the version (the reality of “Unity 6.3”)

Unity 6.3 usually means the editor version `6000.3.*`, but the shader include chain is determined by the **URP package version**.

Practice check:

1. Check the `com.unity.render-pipelines.universal` version in Package Manager.
2. Open the local package source (`Packages/` or `Library/PackageCache/`) to check **actual file**

Related: [01. 큰그림](01-introduction.md)

## 16.2 Lit.shader is a “pass bundle” (URP 17.3.0: 9 LightMode types)

URP `Lit.shader` consists of **a bundle of several ShaderLab Passes** to allow “Lit Materials” to participate in multiple stages of the pipeline.

There are 9 LightMode Passes below in `Lit.shader` in URP 17.3.0 (see [@@TOK_16_14164784@@](book/generated/urp-lit-map.md) for exact list/include).

| Pass Name | LightMode | When is it consumed (Summary) |
|---|---|---|
| `ForwardLit` | `UniversalForward` | Default Forward color (including Forward+) |
| `GBuffer` | `UniversalGBuffer` | GBuffer output in deferred rendering |
| `ShadowCaster` | `ShadowCaster` | Shadow map rendering |
| `DepthOnly` | `DepthOnly` | Camera Depth/Depth Freepass |
| `DepthNormals` | `DepthNormals` | Depth+Normals texture creation (SSAO/Outline based) |
| `Meta` | `Meta` | For lightmap baking |
| `MotionVectors` | `MotionVectors` | Object motion vector (velocity) |
| `XRMotionVectors` | `XRMotionVectors` | XR Motion Vector (+Stencil Agreement Included) |
| `Universal2D` | `Universal2D` | 2D Renderer Compatibility Pass |

These passes are selected when URP's Render Pass (=C# pipeline stage) looks for a “ShaderLab Pass with a specific LightMode”.

Related: [09. URP 호환 셰이더 작성](09-writing-urp-compatible-shaders.md#-911-a-패스-2종-a-셰이더-패스-vs-b-렌더-패스)

## 16.3 Lit standard “include chain” large map

The inclusion of Lit shaders is stable if you think of them as three layers.1. **Core layer (base)**: Coordinate transformation/platform macro/utility/definition
2. **Functional Layer (Input/Lighting/Shadow/GI)**: Light Access, BRDF, Shadow Sampling, Lightmap/Probe.
3. **Pass layer (entry)**: vertex/fragment entry function of Forward/Depth/Shadow/Meta

### 16.3.1 Chain as Mermaid (Concept Map)

> This graph represents “what roles are connected to where”.  
> The exact file name may be different in the URP version, so follow the graph and check in your local package.
```mermaid
graph TD
  LitShader["Lit.shader (ShaderLab)"]

  %% Pass blocks (LightMode)
  ForwardPass["ForwardLit (UniversalForward)"]
  GBufferPass["GBuffer (UniversalGBuffer)"]
  ShadowPass["ShadowCaster (ShadowCaster)"]
  DepthOnlyPass["DepthOnly (DepthOnly)"]
  DepthNormalsPass["DepthNormals (DepthNormals)"]
  MetaPass["Meta (Meta)"]
  MotionPass["MotionVectors (MotionVectors)"]
  XRMotionPass["XRMotionVectors (XRMotionVectors)"]
  Pass2D["Universal2D (Universal2D)"]

  %% URP pass HLSL (entry/include roots)
  LitForward["LitForwardPass.hlsl (LitPassVertex/LitPassFragment)"]
  LitGBuffer["LitGBufferPass.hlsl (LitGBufferPassVertex/LitGBufferPassFragment)"]
  LitInput["LitInput.hlsl (Surface/Material 입력)"]
  LitMeta["LitMetaPass.hlsl (Meta 엔트리)"]
  LitDepthNormals["LitDepthNormalsPass.hlsl (DepthNormals 엔트리)"]
  DepthOnlyHlsl["DepthOnlyPass.hlsl (DepthOnly 엔트리)"]
  ShadowCasterHlsl["ShadowCasterPass.hlsl (ShadowCaster 엔트리)"]
  ObjectMotion["ObjectMotionVectors.hlsl (MotionVectors 엔트리)"]
  Universal2D["Utils/Universal2D.hlsl (2D 엔트리)"]

  %% Core/Lighting
  Core["Core.hlsl / SpaceTransforms / UnityInput"]
  Surface["SurfaceInput.hlsl (BaseMap/NormalMap 등)"]
  Lights["Lighting.hlsl / RealtimeLights.hlsl"]
  Shadows["Shadows.hlsl"]
  GI["GlobalIllumination.hlsl (SAMPLE_GI 등)"]

  LitShader --> ForwardPass --> LitForward
  LitShader --> GBufferPass --> LitGBuffer
  LitShader --> ShadowPass --> ShadowCasterHlsl
  LitShader --> DepthOnlyPass --> DepthOnlyHlsl
  LitShader --> DepthNormalsPass --> LitDepthNormals
  LitShader --> MetaPass --> LitMeta
  LitShader --> MotionPass --> ObjectMotion
  LitShader --> XRMotionPass --> ObjectMotion
  LitShader --> Pass2D --> Universal2D

  LitForward --> LitInput
  LitGBuffer --> LitInput
  ObjectMotion --> LitInput
  Universal2D --> LitInput
  LitForward --> Core
  LitForward --> Surface
  LitForward --> Lights
  LitForward --> Shadows
  LitForward --> GI
```
Based on this map, we keep track of where the functions are coming from.

## 16.4 “Entry functions” and main responsibilities for each pass (URP 17.3.0)

The most important thing in a URP shader is “which entry/output each pass is responsible for (= contract).”

| Pass Name | LightMode | Entry (Representative) | Core Responsibilities (Summary) |
|---|---|---|---|
| ForwardLit | `UniversalForward` | `LitPassVertex` / `LitPassFragment` | SurfaceData/InputData configuration → PBR synthesis → Fog/Alpha → `SV_Target*` output |
| GBuffer | `UniversalGBuffer` | `LitGBufferPassVertex` / `LitGBufferPassFragment` | GBuffer output for Deferred |
| ShadowCaster | `ShadowCaster` | `ShadowPassVertex` / `ShadowPassFragment` | Shadow map depth recording (+alpha clip/bias) |
| DepthOnly | `DepthOnly` | `DepthOnlyVertex` / `DepthOnlyFragment` | depth recording (+alpha clip) |
| DepthNormals | `DepthNormals` | `DepthNormalsVertex` / `DepthNormalsFragment` | depth+normal recording (based on SSAO/outline) |
| Meta | `Meta` | `UniversalVertexMeta` / `UniversalFragmentMetaLit` | Meta output for baking (albedo/emission centered) |
| MotionVectors | `MotionVectors` | (entry provided by ObjectMotionVectors) | velocity output (ColorMask RG) |
| XRMotionVectors | `XRMotionVectors` | (entry provided by ObjectMotionVectors) | XR velocity output (+stencil contract) |
| Universal2D | `Universal2D` | `vert` / `frag`(Universal2D) | 2D Renderer compatible color path |

> Practical points  
> “Fully compliant” is not just ForwardLit, it is **providing a LightMode Pass that the project actually consumes**.  
> Contract full table (when/why consumed): [@@TOK_24_b865c9ce@@](book/20-urp-pass-tags-and-lightmode-contract.md)

Related: [09. URP 호환 셰이더 작성](09-writing-urp-compatible-shaders.md)

## 16.5 Fixing Lit Forward (UniversalForward) to the “correct reference”

Lit Forward is the most customized area in URP, so it is recommended that the symbols below be fixed to the **signature/return value/definition position**.

> Original: [@@TOK_25_8394c928@@](book/generated/urp-17.3.0/xref/lit-key-symbols.md)

### 16.5.1 Key symbols (return value/definition location)

| Symbol | Returns | Params (Summary) | Defined-in |
|---|---|---|---|
| `TransformObjectToHClip` | `float4` | `float3 positionOS` | `<CORE>/ShaderLibrary/SpaceTransforms.hlsl:108` |
| `LitPassVertex` | `Varyings` | `Attributes input` | `<URP>/Shaders/LitForwardPass.hlsl:158` |
| `LitPassFragment` | `void` | `out SV_Target*` output | `<URP>/Shaders/LitForwardPass.hlsl:223` |
| `InitializeStandardLitSurfaceData` | `void` | `float2 uv, out SurfaceData` | `<URP>/Shaders/LitInput.hlsl:252` |
| `InitializeInputData` | `void` | `Varyings, normalTS, out InputData` | `<URP>/Shaders/LitForwardPass.hlsl:72` |
| `UniversalFragmentPBR` | `half4` | `InputData, SurfaceData` | `<URP>/ShaderLibrary/Lighting.hlsl:282` |

### 16.5.2 Why `LitPassFragment` is not `half4 return`: `out SV_Target`(MRT/Rendering Layers)

In URP 17.3.0, `LitPassFragment` outputs `SV_Target0` (and the conditional `SV_Target1`) as an **out parameter** instead of the return value.

- Definition: `<URP>/Shaders/LitForwardPass.hlsl:223`

This form:

- Maintain scalable form with MRT (Multiple Render Target Output),
- It is easy to attach additional output when features such as Rendering Layers are turned on.
- Increases the likelihood that “fully compatible” custom shaders will be combined with URP features.### 16.5.3 Lit Forward call flow (step fixation)

The URP Lit Forward fragment is roughly structured in the following order (the exact call point is fixed by the generated xref):

1. `InitializeStandardLitSurfaceData` — Construct SurfaceData with UV/Texture  
2. `InitializeInputData` — Configuring InputData with Varyings/normalTS  
3. (Optional) Combining peripheral functions such as Decal/GI/APV  
4. `UniversalFragmentPBR` — Main/Additional Light/Shadow/GI Composition  
5. Output `SV_Target*` after post-processing `MixFog`, `OutputAlpha`, etc.
```mermaid
flowchart TD
  A[LitPassFragment] --> B[InitializeStandardLitSurfaceData]
  B --> C[InitializeInputData]
  C --> D{Feature hooks}
  D -->|Decal| E[ApplyDecalToSurfaceData]
  D -->|Baked GI| F[InitializeBakedGIData]
  E --> G[UniversalFragmentPBR]
  F --> G
  G --> H[MixFog / OutputAlpha]
  H --> I[SV_Target0 outColor]
```
### 16.5.4 Forward+ loop branch (summary)

In Forward+, the additional light loop contract is different.

- `GetAdditionalLightsCount()` can return 0 (contract).  
  - Definition: `<URP>/ShaderLibrary/RealtimeLights.hlsl:271`
- URP simultaneously satisfies the Forward/Forward+ loop with `LIGHT_LOOP_BEGIN/END`.  
  - Definition: `<URP>/ShaderLibrary/RealtimeLights.hlsl:28` / `:36`

More details/debugging routines: [07. Forward/Forward+/Lights](07-forward-forwardplus-and-lights.md)

## 16.6 SurfaceData vs InputData: “What do you put where?”

The best way to understand URP Lit is to separate these two structures and memorize them.

### 16.6.1 SurfaceData (Surface/Material input)

SurfaceData is information about “what surface the material is.”

- Albedo (Base Color/Base Map)
- Normal Map
- Metallic/Smoothness/Occlusion/Emission
- Alpha/Cutoff

In other words, **texture sampling and organizing material parameters** are key.

### 16.6.2 InputData (space/camera/light input)

InputData is information “where that surface is in the scene and under what camera/lighting conditions.”

- positionWS / normalWS / viewDirectionWS
-shadowCoord
-fogCoord
- bakedGI / shadowMask
-normalizedScreenSpaceUV

In other words, **space/coordinates/camera/shadow/GI preparation** is key.

Understanding this separation:

- “I want to change the surface model” → SurfaceData creation/transformation page
- “I want to change the lighting calculation” → PBR function or light access side
- “Depth/Screen UV is needed” → InputData/Core Utility page

You can quickly get your bearings.

## 16.7 How to automatically generate “accurate references” locally (recommended)

Since this book aims to learn based on the “original (package source)”, it provides a workflow that automatically extracts **include/symbols/xref** to create an “accurate reference”.

- One-click runner: `tools/generate-all.ps1`
- Output root: `book/generated/` (stable) + `book/generated/urp-17.3.0/` (versioned)
- Product list/implementation method: [@@TOK_8_396718ca@@](book/generated/README.md)

`tools/generate-all.ps1` does the following in order:

1. Create Lit Pass/Include map: [@@TOK_10_14164784@@](book/generated/urp-lit-map.md)
2. Create symbol index (function/structure/macro/file): `book/generated/urp-17.3.0/symbols/*`
3. Creation of Lit core symbol xref: [@@TOK_12_8394c928@@](book/generated/urp-17.3.0/xref/lit-key-symbols.md)

Run (example):
```powershell
powershell -ExecutionPolicy Bypass -File tools/generate-all.ps1 -UnityProjectRoot "<YOUR_UNITY_PROJECT_ROOT>"
```
The product does not expose the absolute path as is, but replaces it with `<URP>`, `<CORE>`.

> Note  
> If you need individual executions, you can also use a single script like `tools/generate-urp-lit-map.ps1`,  
> To maintain the “document-reference link”, a one-click runner is recommended as the default routine.

## 16.8 What should we watch next?

- “A template that reflects this include/path structure” is: [18. 완전 호환 Pass 템플릿](18-urp-lit-compatible-pass-template.md)
- “If you want to create SSAO/SSR type with Compute/UAV pattern”: [17. RenderGraph Compute/UAV 패턴](17-rendergraph-compute-uav-patterns.md)

## 16.9 Practice assignment (recommended)

1. Run `tools/generate-all.ps1` and open [@@TOK_4_14164784@@](book/generated/urp-lit-map.md).
2. Look at the include list in the `ForwardLit (UniversalForward)` section.
3. Trace the following from [@@TOK_6_8394c928@@](book/generated/urp-17.3.0/xref/lit-key-symbols.md) to “Definition location → Call destination”.
   - `LitPassFragment`
   - `InitializeStandardLitSurfaceData`
   - `InitializeInputData`
   - `UniversalFragmentPBR`
4. Use the Frame Debugger to check “when DepthNormals pass is called” in the actual frame.
