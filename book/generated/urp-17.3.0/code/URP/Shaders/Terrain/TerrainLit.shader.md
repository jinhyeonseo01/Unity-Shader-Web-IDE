---
title: "(Generated Code) <URP>/Shaders/Terrain/TerrainLit.shader"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/Terrain/TerrainLit.shader`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 304
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Function | `_Control` | 12 | [go](#fn-control-l12) |
| Function | `_Splat3` | 13 | [go](#fn-splat3-l13) |
| Function | `_Splat2` | 14 | [go](#fn-splat2-l14) |
| Function | `_Splat1` | 15 | [go](#fn-splat1-l15) |
| Function | `_Splat0` | 16 | [go](#fn-splat0-l16) |
| Function | `_Normal3` | 17 | [go](#fn-normal3-l17) |
| Function | `_Normal2` | 18 | [go](#fn-normal2-l18) |
| Function | `_Normal1` | 19 | [go](#fn-normal1-l19) |
| Function | `_Normal0` | 20 | [go](#fn-normal0-l20) |
| Function | `_Mask3` | 21 | [go](#fn-mask3-l21) |
| Function | `_Mask2` | 22 | [go](#fn-mask2-l22) |
| Function | `_Mask1` | 23 | [go](#fn-mask1-l23) |
| Function | `_Mask0` | 24 | [go](#fn-mask0-l24) |
| Function | `_MainTex` | 35 | [go](#fn-maintex-l35) |
| Function | `_TerrainHolesTexture` | 38 | [go](#fn-terrainholestexture-l38) |
| Macro | `_METALLICSPECGLOSSMAP` | 63 | [go](#mc-metallicspecglossmap-l63) |
| Macro | `_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A` | 64 | [go](#mc-smoothness-texture-albedo-channel-a-l64) |
| Macro | `SKIP_SHADOWS_LIGHT_INDEX_CHECK` | 106 | [go](#mc-skip-shadows-light-index-check-l106) |
| Macro | `_METALLICSPECGLOSSMAP` | 157 | [go](#mc-metallicspecglossmap-l157) |
| Macro | `_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A` | 158 | [go](#mc-smoothness-texture-albedo-channel-a-l158) |
| Macro | `TERRAIN_GBUFFER` | 194 | [go](#mc-terrain-gbuffer-l194) |
| Macro | `SKIP_SHADOWS_LIGHT_INDEX_CHECK` | 197 | [go](#mc-skip-shadows-light-index-check-l197) |
| Macro | `SCENESELECTIONPASS` | 265 | [go](#mc-sceneselectionpass-l265) |
| Macro | `_METALLICSPECGLOSSMAP` | 286 | [go](#mc-metallicspecglossmap-l286) |
| Macro | `_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A` | 287 | [go](#mc-smoothness-texture-albedo-channel-a-l287) |

## Definitions

<a id="fn-control-l12"></a>
### Function: `_Control`

- line: 12
- snippet: `[HideInInspector] _Control("Control (RGBA)", 2D) = "red" {}`

<a id="fn-splat3-l13"></a>
### Function: `_Splat3`

- line: 13
- snippet: `[HideInInspector] _Splat3("Layer 3 (A)", 2D) = "grey" {}`

<a id="fn-splat2-l14"></a>
### Function: `_Splat2`

- line: 14
- snippet: `[HideInInspector] _Splat2("Layer 2 (B)", 2D) = "grey" {}`

<a id="fn-splat1-l15"></a>
### Function: `_Splat1`

- line: 15
- snippet: `[HideInInspector] _Splat1("Layer 1 (G)", 2D) = "grey" {}`

<a id="fn-splat0-l16"></a>
### Function: `_Splat0`

- line: 16
- snippet: `[HideInInspector] _Splat0("Layer 0 (R)", 2D) = "grey" {}`

<a id="fn-normal3-l17"></a>
### Function: `_Normal3`

- line: 17
- snippet: `[HideInInspector] _Normal3("Normal 3 (A)", 2D) = "bump" {}`

<a id="fn-normal2-l18"></a>
### Function: `_Normal2`

- line: 18
- snippet: `[HideInInspector] _Normal2("Normal 2 (B)", 2D) = "bump" {}`

<a id="fn-normal1-l19"></a>
### Function: `_Normal1`

- line: 19
- snippet: `[HideInInspector] _Normal1("Normal 1 (G)", 2D) = "bump" {}`

<a id="fn-normal0-l20"></a>
### Function: `_Normal0`

- line: 20
- snippet: `[HideInInspector] _Normal0("Normal 0 (R)", 2D) = "bump" {}`

<a id="fn-mask3-l21"></a>
### Function: `_Mask3`

- line: 21
- snippet: `[HideInInspector] _Mask3("Mask 3 (A)", 2D) = "grey" {}`

<a id="fn-mask2-l22"></a>
### Function: `_Mask2`

- line: 22
- snippet: `[HideInInspector] _Mask2("Mask 2 (B)", 2D) = "grey" {}`

<a id="fn-mask1-l23"></a>
### Function: `_Mask1`

- line: 23
- snippet: `[HideInInspector] _Mask1("Mask 1 (G)", 2D) = "grey" {}`

<a id="fn-mask0-l24"></a>
### Function: `_Mask0`

- line: 24
- snippet: `[HideInInspector] _Mask0("Mask 0 (R)", 2D) = "grey" {}`

<a id="fn-maintex-l35"></a>
### Function: `_MainTex`

- line: 35
- snippet: `[HideInInspector] _MainTex("BaseMap (RGB)", 2D) = "grey" {}`

<a id="fn-terrainholestexture-l38"></a>
### Function: `_TerrainHolesTexture`

- line: 38
- snippet: `[HideInInspector] _TerrainHolesTexture("Holes Map (RGB)", 2D) = "white" {}`

<a id="mc-metallicspecglossmap-l63"></a>
### Macro: `_METALLICSPECGLOSSMAP`

- line: 63
- snippet: `#define _METALLICSPECGLOSSMAP 1`

<a id="mc-smoothness-texture-albedo-channel-a-l64"></a>
### Macro: `_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A`

- line: 64
- snippet: `#define _SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A 1`

<a id="mc-skip-shadows-light-index-check-l106"></a>
### Macro: `SKIP_SHADOWS_LIGHT_INDEX_CHECK`

- line: 106
- snippet: `#define SKIP_SHADOWS_LIGHT_INDEX_CHECK 1`

<a id="mc-metallicspecglossmap-l157"></a>
### Macro: `_METALLICSPECGLOSSMAP`

- line: 157
- snippet: `#define _METALLICSPECGLOSSMAP 1`

<a id="mc-smoothness-texture-albedo-channel-a-l158"></a>
### Macro: `_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A`

- line: 158
- snippet: `#define _SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A 1`

<a id="mc-terrain-gbuffer-l194"></a>
### Macro: `TERRAIN_GBUFFER`

- line: 194
- snippet: `#define TERRAIN_GBUFFER 1`

<a id="mc-skip-shadows-light-index-check-l197"></a>
### Macro: `SKIP_SHADOWS_LIGHT_INDEX_CHECK`

- line: 197
- snippet: `#define SKIP_SHADOWS_LIGHT_INDEX_CHECK 1`

<a id="mc-sceneselectionpass-l265"></a>
### Macro: `SCENESELECTIONPASS`

- line: 265
- snippet: `#define SCENESELECTIONPASS`

<a id="mc-metallicspecglossmap-l286"></a>
### Macro: `_METALLICSPECGLOSSMAP`

- line: 286
- snippet: `#define _METALLICSPECGLOSSMAP 1`

<a id="mc-smoothness-texture-albedo-channel-a-l287"></a>
### Macro: `_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A`

- line: 287
- snippet: `#define _SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A 1`

## Code

```shader
Shader "Universal Render Pipeline/Terrain/Lit"
{
    Properties
    {
        [HideInInspector] [ToggleUI] _EnableHeightBlend("EnableHeightBlend", Float) = 0.0
        _HeightTransition("Height Transition", Range(0, 1.0)) = 0.0
        // Layer count is passed down to guide height-blend enable/disable, due
        // to the fact that heigh-based blend will be broken with multipass.
        [HideInInspector] [PerRendererData] _NumLayersCount ("Total Layer Count", Float) = 1.0

        // set by terrain engine
        [HideInInspector] _Control("Control (RGBA)", 2D) = "red" {}
        [HideInInspector] _Splat3("Layer 3 (A)", 2D) = "grey" {}
        [HideInInspector] _Splat2("Layer 2 (B)", 2D) = "grey" {}
        [HideInInspector] _Splat1("Layer 1 (G)", 2D) = "grey" {}
        [HideInInspector] _Splat0("Layer 0 (R)", 2D) = "grey" {}
        [HideInInspector] _Normal3("Normal 3 (A)", 2D) = "bump" {}
        [HideInInspector] _Normal2("Normal 2 (B)", 2D) = "bump" {}
        [HideInInspector] _Normal1("Normal 1 (G)", 2D) = "bump" {}
        [HideInInspector] _Normal0("Normal 0 (R)", 2D) = "bump" {}
        [HideInInspector] _Mask3("Mask 3 (A)", 2D) = "grey" {}
        [HideInInspector] _Mask2("Mask 2 (B)", 2D) = "grey" {}
        [HideInInspector] _Mask1("Mask 1 (G)", 2D) = "grey" {}
        [HideInInspector] _Mask0("Mask 0 (R)", 2D) = "grey" {}
        [HideInInspector][Gamma] _Metallic0("Metallic 0", Range(0.0, 1.0)) = 0.0
        [HideInInspector][Gamma] _Metallic1("Metallic 1", Range(0.0, 1.0)) = 0.0
        [HideInInspector][Gamma] _Metallic2("Metallic 2", Range(0.0, 1.0)) = 0.0
        [HideInInspector][Gamma] _Metallic3("Metallic 3", Range(0.0, 1.0)) = 0.0
        [HideInInspector] _Smoothness0("Smoothness 0", Range(0.0, 1.0)) = 0.5
        [HideInInspector] _Smoothness1("Smoothness 1", Range(0.0, 1.0)) = 0.5
        [HideInInspector] _Smoothness2("Smoothness 2", Range(0.0, 1.0)) = 0.5
        [HideInInspector] _Smoothness3("Smoothness 3", Range(0.0, 1.0)) = 0.5

        // used in fallback on old cards & base map
        [HideInInspector] _MainTex("BaseMap (RGB)", 2D) = "grey" {}
        [HideInInspector] _BaseColor("Main Color", Color) = (1,1,1,1)

        [HideInInspector] _TerrainHolesTexture("Holes Map (RGB)", 2D) = "white" {}

        [ToggleUI] _EnableInstancedPerPixelNormal("Enable Instanced per-pixel normal", Float) = 1.0
    }

    HLSLINCLUDE

    #pragma multi_compile_fragment __ _ALPHATEST_ON

    ENDHLSL

    SubShader
    {
        Tags { "Queue" = "Geometry-100" "RenderType" = "Opaque" "RenderPipeline" = "UniversalPipeline" "UniversalMaterialType" = "Lit" "IgnoreProjector" = "False" "TerrainCompatible" = "True"}

        Pass
        {
            Name "ForwardLit"
            Tags { "LightMode" = "UniversalForward" }
            HLSLPROGRAM
            #pragma target 3.0

            #pragma vertex SplatmapVert
            #pragma fragment SplatmapFragment

            #define _METALLICSPECGLOSSMAP 1
            #define _SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A 1

            // -------------------------------------
            // Universal Pipeline keywords
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE _MAIN_LIGHT_SHADOWS_SCREEN
            #pragma multi_compile _ _ADDITIONAL_LIGHTS_VERTEX _ADDITIONAL_LIGHTS
            #pragma multi_compile _ LIGHTMAP_SHADOW_MIXING
            #pragma multi_compile _ SHADOWS_SHADOWMASK
            #pragma multi_compile _ _LIGHT_LAYERS
            #pragma multi_compile _ _CLUSTER_LIGHT_LOOP
            #pragma multi_compile _ EVALUATE_SH_MIXED EVALUATE_SH_VERTEX
            #pragma multi_compile_fragment _ _ADDITIONAL_LIGHT_SHADOWS
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_BLENDING
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_ATLAS
            #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
            #pragma multi_compile_fragment _ _SCREEN_SPACE_OCCLUSION
            #pragma multi_compile_fragment _ _SCREEN_SPACE_IRRADIANCE
            #pragma multi_compile_fragment _ _DBUFFER_MRT1 _DBUFFER_MRT2 _DBUFFER_MRT3
            #pragma multi_compile_fragment _ _LIGHT_COOKIES
            #include_with_pragmas "Packages/com.unity.render-pipelines.core/ShaderLibrary/FoveatedRenderingKeywords.hlsl"
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Fog.hlsl"
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl"

            // -------------------------------------
            // Unity defined keywords
            #pragma multi_compile _ DIRLIGHTMAP_COMBINED
            #pragma multi_compile _ LIGHTMAP_ON
            #pragma multi_compile_fragment _ LIGHTMAP_BICUBIC_SAMPLING
            #pragma multi_compile_fragment _ REFLECTION_PROBE_ROTATION
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl"
            #pragma multi_compile _ DYNAMICLIGHTMAP_ON
            #pragma multi_compile_fragment _ DEBUG_DISPLAY
            #pragma multi_compile_instancing
            #pragma instancing_options assumeuniformscaling nomatrices nolightprobe nolightmap

            #pragma shader_feature_local_fragment _TERRAIN_BLEND_HEIGHT
            #pragma shader_feature_local _NORMALMAP
            #pragma shader_feature_local_fragment _MASKMAP
            // Sample normal in pixel shader when doing instancing
            #pragma shader_feature_local _TERRAIN_INSTANCED_PERPIXEL_NORMAL

            #if USE_DYNAMIC_BRANCH_FOG_KEYWORD && SHADER_API_VULKAN && SHADER_API_MOBILE
            #define SKIP_SHADOWS_LIGHT_INDEX_CHECK 1
            #endif

            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitPasses.hlsl"
            ENDHLSL
        }

        Pass
        {
            Name "ShadowCaster"
            Tags{"LightMode" = "ShadowCaster"}

            ZWrite On
            ColorMask 0

            HLSLPROGRAM
            #pragma target 2.0

            #pragma vertex ShadowPassVertex
            #pragma fragment ShadowPassFragment

            #pragma multi_compile_instancing
            #pragma instancing_options assumeuniformscaling nomatrices nolightprobe nolightmap

            // -------------------------------------
            // Universal Pipeline keywords

            // This is used during shadow map generation to differentiate between directional and punctual light shadows, as they use different formulas to apply Normal Bias
            #pragma multi_compile_vertex _ _CASTING_PUNCTUAL_LIGHT_SHADOW

            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitPasses.hlsl"
            ENDHLSL
        }

        Pass
        {
            Name "GBuffer"
            Tags{"LightMode" = "UniversalGBuffer"}

            HLSLPROGRAM
            #pragma target 4.5

            // Deferred Rendering Path does not support the OpenGL-based graphics API:
            // Desktop OpenGL, OpenGL ES 3.0, WebGL 2.0.
            #pragma exclude_renderers gles3 glcore

            #pragma vertex SplatmapVert
            #pragma fragment SplatmapFragment

            #define _METALLICSPECGLOSSMAP 1
            #define _SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A 1

            // -------------------------------------
            // Universal Pipeline keywords
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE _MAIN_LIGHT_SHADOWS_SCREEN
            //#pragma multi_compile _ _ADDITIONAL_LIGHTS_VERTEX _ADDITIONAL_LIGHTS
            //#pragma multi_compile _ _ADDITIONAL_LIGHT_SHADOWS
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_BLENDING
            #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
            #pragma multi_compile_fragment _ _DBUFFER_MRT1 _DBUFFER_MRT2 _DBUFFER_MRT3
            #pragma multi_compile_fragment _ _RENDER_PASS_ENABLED
            #pragma multi_compile _ _CLUSTER_LIGHT_LOOP
            #pragma multi_compile _ EVALUATE_SH_MIXED EVALUATE_SH_VERTEX
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl"

            // -------------------------------------
            // Unity defined keywords
            #pragma multi_compile _ LIGHTMAP_SHADOW_MIXING
            #pragma multi_compile _ SHADOWS_SHADOWMASK
            #pragma multi_compile _ DIRLIGHTMAP_COMBINED
            #pragma multi_compile_fragment _ _SCREEN_SPACE_IRRADIANCE
            #pragma multi_compile _ LIGHTMAP_ON
            #pragma multi_compile_fragment _ LIGHTMAP_BICUBIC_SAMPLING
            #pragma multi_compile_fragment _ REFLECTION_PROBE_ROTATION
            #pragma multi_compile _ DYNAMICLIGHTMAP_ON
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/ProbeVolumeVariants.hlsl"
            #pragma multi_compile_fragment _ _GBUFFER_NORMALS_OCT

            #pragma multi_compile_instancing
            #pragma instancing_options assumeuniformscaling nomatrices nolightprobe nolightmap

            #pragma shader_feature_local _TERRAIN_BLEND_HEIGHT
            #pragma shader_feature_local _NORMALMAP
            #pragma shader_feature_local _MASKMAP
            // Sample normal in pixel shader when doing instancing
            #pragma shader_feature_local _TERRAIN_INSTANCED_PERPIXEL_NORMAL
            #define TERRAIN_GBUFFER 1

            #if USE_DYNAMIC_BRANCH_FOG_KEYWORD && SHADER_API_VULKAN && SHADER_API_MOBILE
            #define SKIP_SHADOWS_LIGHT_INDEX_CHECK 1
            #endif

            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitPasses.hlsl"
            ENDHLSL
        }

        Pass
        {
            Name "DepthOnly"
            Tags{"LightMode" = "DepthOnly"}

            ZWrite On
            ColorMask R

            HLSLPROGRAM
            #pragma target 2.0

            #pragma vertex DepthOnlyVertex
            #pragma fragment DepthOnlyFragment

            #pragma multi_compile_instancing
            #pragma instancing_options assumeuniformscaling nomatrices nolightprobe nolightmap

            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitPasses.hlsl"
            ENDHLSL
        }

        // This pass is used when drawing to a _CameraNormalsTexture texture
        Pass
        {
            Name "DepthNormals"
            Tags{"LightMode" = "DepthNormals"}

            ZWrite On

            HLSLPROGRAM
            #pragma target 2.0
            #pragma vertex DepthNormalOnlyVertex
            #pragma fragment DepthNormalOnlyFragment

            #pragma shader_feature_local _NORMALMAP
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/RenderingLayers.hlsl"

            #pragma multi_compile_instancing
            #pragma instancing_options assumeuniformscaling nomatrices nolightprobe nolightmap

            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitDepthNormalsPass.hlsl"
            ENDHLSL
        }

        Pass
        {
            Name "SceneSelectionPass"
            Tags { "LightMode" = "SceneSelectionPass" }

            HLSLPROGRAM
            #pragma target 2.0

            #pragma vertex DepthOnlyVertex
            #pragma fragment DepthOnlyFragment

            #pragma multi_compile_instancing
            #pragma instancing_options assumeuniformscaling nomatrices nolightprobe nolightmap

            #define SCENESELECTIONPASS
            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitPasses.hlsl"
            ENDHLSL
        }

        // This pass it not used during regular rendering, only for lightmap baking.
        Pass
        {
            Name "Meta"
            Tags{"LightMode" = "Meta"}

            Cull Off

            HLSLPROGRAM
            #pragma vertex TerrainVertexMeta
            #pragma fragment TerrainFragmentMeta

            #pragma multi_compile_instancing
            #pragma instancing_options assumeuniformscaling nomatrices nolightprobe nolightmap
            #pragma shader_feature EDITOR_VISUALIZATION
            #define _METALLICSPECGLOSSMAP 1
            #define _SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A 1

            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitInput.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/Shaders/Terrain/TerrainLitMetaPass.hlsl"

            ENDHLSL
        }

        UsePass "Hidden/Nature/Terrain/Utilities/PICKING"
    }
    Dependency "AddPassShader" = "Hidden/Universal Render Pipeline/Terrain/Lit (Add Pass)"
    Dependency "BaseMapShader" = "Hidden/Universal Render Pipeline/Terrain/Lit (Base Pass)"
    Dependency "BaseMapGenShader" = "Hidden/Universal Render Pipeline/Terrain/Lit (Basemap Gen)"

    CustomEditor "UnityEditor.Rendering.Universal.TerrainLitShaderGUI"

    Fallback "Hidden/Universal Render Pipeline/FallbackError"
}
```
