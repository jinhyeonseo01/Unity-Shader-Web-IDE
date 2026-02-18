---
title: "(Generated Code) <CORE>/ShaderLibrary/TextureStack.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/TextureStack.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 471
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `TEXTURESTACK_include` | 2 | [go](#mc-texturestack-include-l2) |
| Macro | `GRA_HLSL_5` | 4 | [go](#mc-gra-hlsl-5-l4) |
| Macro | `GRA_ROW_MAJOR` | 5 | [go](#mc-gra-row-major-l5) |
| Macro | `GRA_TEXTURE_ARRAY_SUPPORT` | 6 | [go](#mc-gra-texture-array-support-l6) |
| Macro | `GRA_PACK_RESOLVE_OUTPUT` | 7 | [go](#mc-gra-pack-resolve-output-l7) |
| Macro | `GRA_NO_UNORM` | 9 | [go](#mc-gra-no-unorm-l9) |
| Struct | `StackInfo` | 21 | [go](#st-stackinfo-l21) |
| Struct | `VTProperty` | 22 | [go](#st-vtproperty-l22) |
| Struct | `VTPropertyWithTextureType` | 23 | [go](#st-vtpropertywithtexturetype-l23) |
| Function | `Frag` | 88 | [go](#fn-frag-l88) |
| Struct | `StackInfo` | 124 | [go](#st-stackinfo-l124) |
| Struct | `VTProperty` | 131 | [go](#st-vtproperty-l131) |
| Macro | `GR_LOOKUP` | 141 | [go](#mc-gr-lookup-l141) |
| Macro | `GR_LOOKUP_LOD` | 142 | [go](#mc-gr-lookup-lod-l142) |
| Macro | `GR_LOOKUP` | 144 | [go](#mc-gr-lookup-l144) |
| Macro | `GR_LOOKUP_LOD` | 145 | [go](#mc-gr-lookup-lod-l145) |
| Macro | `RESOLVE_SCALE_OVERRIDE` | 150 | [go](#mc-resolve-scale-override-l150) |
| Macro | `VT_CACHE_SAMPLER` | 154 | [go](#mc-vt-cache-sampler-l154) |
| Macro | `DECLARE_STACK_CB` | 160 | [go](#mc-declare-stack-cb-l160) |
| Macro | `DECLARE_STACK_BASE` | 163 | [go](#mc-declare-stack-base-l163) |
| Function | `GetConstantBuffer` | 200 | [go](#fn-getconstantbuffer-l200) |
| Macro | `jj2` | 212 | [go](#mc-jj2-l212) |
| Macro | `jj` | 213 | [go](#mc-jj-l213) |
| Macro | `DECLARE_STACK_LAYER` | 215 | [go](#mc-declare-stack-layer-l215) |
| Macro | `DECLARE_BUILD_PROPERTIES` | 218 | [go](#mc-declare-build-properties-l218) |
| Macro | `DECLARE_STACK` | 251 | [go](#mc-declare-stack-l251) |
| Macro | `DECLARE_STACK2` | 256 | [go](#mc-declare-stack2-l256) |
| Macro | `DECLARE_STACK3` | 262 | [go](#mc-declare-stack3-l262) |
| Macro | `DECLARE_STACK4` | 269 | [go](#mc-declare-stack4-l269) |
| Macro | `PrepareStack` | 277 | [go](#mc-preparestack-l277) |
| Macro | `SampleStack` | 278 | [go](#mc-samplestack-l278) |
| Macro | `GetResolveOutput` | 279 | [go](#mc-getresolveoutput-l279) |
| Macro | `PackResolveOutput` | 280 | [go](#mc-packresolveoutput-l280) |
| Function | `PrepareVT` | 282 | [go](#fn-preparevt-l282) |
| Function | `SampleVTLayer` | 291 | [go](#fn-samplevtlayer-l291) |
| Function | `GetPackedVTFeedback` | 298 | [go](#fn-getpackedvtfeedback-l298) |
| Macro | `VIRTUAL_TEXTURING_SHADER_ENABLED` | 303 | [go](#mc-virtual-texturing-shader-enabled-l303) |
| Macro | `DECLARE_BUILD_PROPERTIES` | 308 | [go](#mc-declare-build-properties-l308) |
| Macro | `DECLARE_STACK` | 328 | [go](#mc-declare-stack-l328) |
| Macro | `DECLARE_STACK2` | 331 | [go](#mc-declare-stack2-l331) |
| Macro | `DECLARE_STACK3` | 334 | [go](#mc-declare-stack3-l334) |
| Macro | `DECLARE_STACK4` | 337 | [go](#mc-declare-stack4-l337) |
| Macro | `DECLARE_STACK_CB` | 340 | [go](#mc-declare-stack-cb-l340) |
| Struct | `StackInfo` | 345 | [go](#st-stackinfo-l345) |
| Struct | `VTProperty` | 350 | [go](#st-vtproperty-l350) |
| Function | `MakeStackInfo` | 363 | [go](#fn-makestackinfo-l363) |
| Macro | `PrepareStack` | 371 | [go](#mc-preparestack-l371) |
| Macro | `SampleStack` | 374 | [go](#mc-samplestack-l374) |
| Function | `SampleVTFallbackToTexture` | 378 | [go](#fn-samplevtfallbacktotexture-l378) |
| Function | `PrepareVT` | 404 | [go](#fn-preparevt-l404) |
| Macro | `SampleVTLayer` | 413 | [go](#mc-samplevtlayer-l413) |
| Macro | `GetResolveOutput` | 417 | [go](#mc-getresolveoutput-l417) |
| Macro | `PackResolveOutput` | 418 | [go](#mc-packresolveoutput-l418) |
| Macro | `GetPackedVTFeedback` | 419 | [go](#mc-getpackedvtfeedback-l419) |
| Macro | `TEXTURETYPE_DEFAULT` | 428 | [go](#mc-texturetype-default-l428) |
| Macro | `TEXTURETYPE_NORMALTANGENTSPACE` | 429 | [go](#mc-texturetype-normaltangentspace-l429) |
| Macro | `TEXTURETYPE_NORMALOBJECTSPACE` | 430 | [go](#mc-texturetype-normalobjectspace-l430) |
| Struct | `VTPropertyWithTextureType` | 432 | [go](#st-vtpropertywithtexturetype-l432) |
| Function | `AddTextureType` | 438 | [go](#fn-addtexturetype-l438) |
| Function | `ApplyTextureType` | 449 | [go](#fn-applytexturetype-l449) |
| Function | `if` | 456 | [go](#fn-if-l456) |
| Macro | `SampleVTLayerWithTextureType` | 468 | [go](#mc-samplevtlayerwithtexturetype-l468) |

## Definitions

<a id="mc-texturestack-include-l2"></a>
### Macro: `TEXTURESTACK_include`

- line: 2
- snippet: `#define TEXTURESTACK_include`

<a id="mc-gra-hlsl-5-l4"></a>
### Macro: `GRA_HLSL_5`

- line: 4
- snippet: `#define GRA_HLSL_5 1`

<a id="mc-gra-row-major-l5"></a>
### Macro: `GRA_ROW_MAJOR`

- line: 5
- snippet: `#define GRA_ROW_MAJOR 1`

<a id="mc-gra-texture-array-support-l6"></a>
### Macro: `GRA_TEXTURE_ARRAY_SUPPORT`

- line: 6
- snippet: `#define GRA_TEXTURE_ARRAY_SUPPORT 1`

<a id="mc-gra-pack-resolve-output-l7"></a>
### Macro: `GRA_PACK_RESOLVE_OUTPUT`

- line: 7
- snippet: `#define GRA_PACK_RESOLVE_OUTPUT 0`

<a id="mc-gra-no-unorm-l9"></a>
### Macro: `GRA_NO_UNORM`

- line: 9
- snippet: `#define GRA_NO_UNORM 1`

<a id="st-stackinfo-l21"></a>
### Struct: `StackInfo`

- line: 21
- snippet: `struct StackInfo { opaque struct ... }`

<a id="st-vtproperty-l22"></a>
### Struct: `VTProperty`

- line: 22
- snippet: `struct VTProperty { opaque struct ... }`

<a id="st-vtpropertywithtexturetype-l23"></a>
### Struct: `VTPropertyWithTextureType`

- line: 23
- snippet: `struct VTPropertyWithTextureType { VTProperty + int layerTextureType[4] }`

<a id="fn-frag-l88"></a>
### Function: `Frag`

- line: 88
- snippet: `void Frag(PackedVaryingsToPS packedInput, out float4 outColor : SV_Target0 #ifdef UNITY_VIRTUAL_TEXTURING , out float4 outVTFeedback : SV_Target1 #endif , ...)`

<a id="st-stackinfo-l124"></a>
### Struct: `StackInfo`

- line: 124
- snippet: `struct StackInfo`

<a id="st-vtproperty-l131"></a>
### Struct: `VTProperty`

- line: 131
- snippet: `struct VTProperty`

<a id="mc-gr-lookup-l141"></a>
### Macro: `GR_LOOKUP`

- line: 141
- snippet: `#define GR_LOOKUP Granite_Lookup_Clamp_Linear`

<a id="mc-gr-lookup-lod-l142"></a>
### Macro: `GR_LOOKUP_LOD`

- line: 142
- snippet: `#define GR_LOOKUP_LOD Granite_Lookup_Clamp`

<a id="mc-gr-lookup-l144"></a>
### Macro: `GR_LOOKUP`

- line: 144
- snippet: `#define GR_LOOKUP Granite_Lookup_Anisotropic`

<a id="mc-gr-lookup-lod-l145"></a>
### Macro: `GR_LOOKUP_LOD`

- line: 145
- snippet: `#define GR_LOOKUP_LOD Granite_Lookup`

<a id="mc-resolve-scale-override-l150"></a>
### Macro: `RESOLVE_SCALE_OVERRIDE`

- line: 150
- snippet: `#define RESOLVE_SCALE_OVERRIDE float2(1,1)`

<a id="mc-vt-cache-sampler-l154"></a>
### Macro: `VT_CACHE_SAMPLER`

- line: 154
- snippet: `#define VT_CACHE_SAMPLER sampler_clamp_trilinear_aniso4`

<a id="mc-declare-stack-cb-l160"></a>
### Macro: `DECLARE_STACK_CB`

- line: 160
- snippet: `#define DECLARE_STACK_CB(stackName) \`

<a id="mc-declare-stack-base-l163"></a>
### Macro: `DECLARE_STACK_BASE`

- line: 163
- snippet: `#define DECLARE_STACK_BASE(stackName) \`

<a id="fn-getconstantbuffer-l200"></a>
### Function: `GetConstantBuffer`

- line: 200
- snippet: `GraniteTilesetConstantBuffer GetConstantBuffer(GraniteStreamingTextureConstantBuffer textureParamBlock)`

<a id="mc-jj2-l212"></a>
### Macro: `jj2`

- line: 212
- snippet: `#define jj2(a, b) a##b`

<a id="mc-jj-l213"></a>
### Macro: `jj`

- line: 213
- snippet: `#define jj(a, b) jj2(a, b)`

<a id="mc-declare-stack-layer-l215"></a>
### Macro: `DECLARE_STACK_LAYER`

- line: 215
- snippet: `#define DECLARE_STACK_LAYER(stackName, layerSamplerName, layerIndex) \`

<a id="mc-declare-build-properties-l218"></a>
### Macro: `DECLARE_BUILD_PROPERTIES`

- line: 218
- snippet: `#define DECLARE_BUILD_PROPERTIES(stackName, layers, layer0Index, layer1Index, layer2Index, layer3Index)\`

<a id="mc-declare-stack-l251"></a>
### Macro: `DECLARE_STACK`

- line: 251
- snippet: `#define DECLARE_STACK(stackName, layer0SamplerName)\`

<a id="mc-declare-stack2-l256"></a>
### Macro: `DECLARE_STACK2`

- line: 256
- snippet: `#define DECLARE_STACK2(stackName, layer0SamplerName, layer1SamplerName)\`

<a id="mc-declare-stack3-l262"></a>
### Macro: `DECLARE_STACK3`

- line: 262
- snippet: `#define DECLARE_STACK3(stackName, layer0SamplerName, layer1SamplerName, layer2SamplerName)\`

<a id="mc-declare-stack4-l269"></a>
### Macro: `DECLARE_STACK4`

- line: 269
- snippet: `#define DECLARE_STACK4(stackName, layer0SamplerName, layer1SamplerName, layer2SamplerName, layer3SamplerName)\`

<a id="mc-preparestack-l277"></a>
### Macro: `PrepareStack`

- line: 277
- snippet: `#define PrepareStack(inputParams, stackName) PrepareVT_##stackName(inputParams)`

<a id="mc-samplestack-l278"></a>
### Macro: `SampleStack`

- line: 278
- snippet: `#define SampleStack(info, lodMode, quality, textureName) SampleVT_##textureName(info, lodMode, quality)`

<a id="mc-getresolveoutput-l279"></a>
### Macro: `GetResolveOutput`

- line: 279
- snippet: `#define GetResolveOutput(info) info.resolveOutput`

<a id="mc-packresolveoutput-l280"></a>
### Macro: `PackResolveOutput`

- line: 280
- snippet: `#define PackResolveOutput(output) Granite_PackTileId(output)`

<a id="fn-preparevt-l282"></a>
### Function: `PrepareVT`

- line: 282
- snippet: `StackInfo PrepareVT(VTProperty vtProperty, VtInputParameters vtParams)`

<a id="fn-samplevtlayer-l291"></a>
### Function: `SampleVTLayer`

- line: 291
- snippet: `float4 SampleVTLayer(VTProperty vtProperty, VtInputParameters vtParams, StackInfo info, int layerIndex)`

<a id="fn-getpackedvtfeedback-l298"></a>
### Function: `GetPackedVTFeedback`

- line: 298
- snippet: `float4 GetPackedVTFeedback(float4 feedback)`

<a id="mc-virtual-texturing-shader-enabled-l303"></a>
### Macro: `VIRTUAL_TEXTURING_SHADER_ENABLED`

- line: 303
- snippet: `#define VIRTUAL_TEXTURING_SHADER_ENABLED`

<a id="mc-declare-build-properties-l308"></a>
### Macro: `DECLARE_BUILD_PROPERTIES`

- line: 308
- snippet: `#define DECLARE_BUILD_PROPERTIES(stackName, layers, layer0, layer1, layer2, layer3)\`

<a id="mc-declare-stack-l328"></a>
### Macro: `DECLARE_STACK`

- line: 328
- snippet: `#define DECLARE_STACK(stackName, layer0) \`

<a id="mc-declare-stack2-l331"></a>
### Macro: `DECLARE_STACK2`

- line: 331
- snippet: `#define DECLARE_STACK2(stackName, layer0, layer1) \`

<a id="mc-declare-stack3-l334"></a>
### Macro: `DECLARE_STACK3`

- line: 334
- snippet: `#define DECLARE_STACK3(stackName, layer0, layer1, layer2) \`

<a id="mc-declare-stack4-l337"></a>
### Macro: `DECLARE_STACK4`

- line: 337
- snippet: `#define DECLARE_STACK4(stackName, layer0, layer1, layer2, layer3) \`

<a id="mc-declare-stack-cb-l340"></a>
### Macro: `DECLARE_STACK_CB`

- line: 340
- snippet: `#define DECLARE_STACK_CB(stackName)`

<a id="st-stackinfo-l345"></a>
### Struct: `StackInfo`

- line: 345
- snippet: `struct StackInfo`

<a id="st-vtproperty-l350"></a>
### Struct: `VTProperty`

- line: 350
- snippet: `struct VTProperty`

<a id="fn-makestackinfo-l363"></a>
### Function: `MakeStackInfo`

- line: 363
- snippet: `StackInfo MakeStackInfo(VtInputParameters vt)`

<a id="mc-preparestack-l371"></a>
### Macro: `PrepareStack`

- line: 371
- snippet: `#define PrepareStack(inputParams, stackName) MakeStackInfo(inputParams)`

<a id="mc-samplestack-l374"></a>
### Macro: `SampleStack`

- line: 374
- snippet: `#define SampleStack(info, vtLevelMode, quality, texture) \`

<a id="fn-samplevtfallbacktotexture-l378"></a>
### Function: `SampleVTFallbackToTexture`

- line: 378
- snippet: `float4 SampleVTFallbackToTexture(StackInfo info, int vtLevelMode, TEXTURE2D_PARAM(layerTexture, layerSampler))`

<a id="fn-preparevt-l404"></a>
### Function: `PrepareVT`

- line: 404
- snippet: `StackInfo PrepareVT(VTProperty vtProperty, VtInputParameters vtParams)`

<a id="mc-samplevtlayer-l413"></a>
### Macro: `SampleVTLayer`

- line: 413
- snippet: `#define SampleVTLayer(vtProperty, vtParams, info, layerIndex) \`

<a id="mc-getresolveoutput-l417"></a>
### Macro: `GetResolveOutput`

- line: 417
- snippet: `#define GetResolveOutput(info) float4(1,1,1,1)`

<a id="mc-packresolveoutput-l418"></a>
### Macro: `PackResolveOutput`

- line: 418
- snippet: `#define PackResolveOutput(output) output`

<a id="mc-getpackedvtfeedback-l419"></a>
### Macro: `GetPackedVTFeedback`

- line: 419
- snippet: `#define GetPackedVTFeedback(feedback) feedback`

<a id="mc-texturetype-default-l428"></a>
### Macro: `TEXTURETYPE_DEFAULT`

- line: 428
- snippet: `#define TEXTURETYPE_DEFAULT 0                   // LayerTextureType.Default`

<a id="mc-texturetype-normaltangentspace-l429"></a>
### Macro: `TEXTURETYPE_NORMALTANGENTSPACE`

- line: 429
- snippet: `#define TEXTURETYPE_NORMALTANGENTSPACE 1        // LayerTextureType.NormalTangentSpace`

<a id="mc-texturetype-normalobjectspace-l430"></a>
### Macro: `TEXTURETYPE_NORMALOBJECTSPACE`

- line: 430
- snippet: `#define TEXTURETYPE_NORMALOBJECTSPACE 2         // LayerTextureType.NormalObjectSpace`

<a id="st-vtpropertywithtexturetype-l432"></a>
### Struct: `VTPropertyWithTextureType`

- line: 432
- snippet: `struct VTPropertyWithTextureType`

<a id="fn-addtexturetype-l438"></a>
### Function: `AddTextureType`

- line: 438
- snippet: `VTPropertyWithTextureType AddTextureType(VTProperty vtProperty, int layer0TextureType, int layer1TextureType = TEXTURETYPE_DEFAULT, int layer2TextureType = TEXTURETYPE_DEFAULT, int layer3TextureType = TEXTURETYPE_DEFAULT)`

<a id="fn-applytexturetype-l449"></a>
### Function: `ApplyTextureType`

- line: 449
- snippet: `float4 ApplyTextureType(float4 value, int textureType)`

<a id="fn-if-l456"></a>
### Function: `if`

- line: 456
- snippet: `else if (textureType == TEXTURETYPE_NORMALOBJECTSPACE)`

<a id="mc-samplevtlayerwithtexturetype-l468"></a>
### Macro: `SampleVTLayerWithTextureType`

- line: 468
- snippet: `#define SampleVTLayerWithTextureType(vtPropWithTexType, vtParams, info, layerIndex) \`

## Code

```hlsl
#ifndef TEXTURESTACK_include
#define TEXTURESTACK_include

#define GRA_HLSL_5 1
#define GRA_ROW_MAJOR 1
#define GRA_TEXTURE_ARRAY_SUPPORT 1
#define GRA_PACK_RESOLVE_OUTPUT 0
#if SHADER_API_PSSL
#define GRA_NO_UNORM 1
#endif
#include "VirtualTexturing.hlsl"
#include "Packing.hlsl"

/*
    Warning: the following guide is subject to change due to VT's experimental status.
    For more information, visit https://docs.unity3d.com/ScriptReference/UnityEngine.VirtualTexturingModule.html.

    This header adds the following pseudo definitions. Actual types etc may vary depending
    on vt- being on or off.

        struct StackInfo { opaque struct ... }
        struct VTProperty { opaque struct ... }
        struct VTPropertyWithTextureType { VTProperty + int layerTextureType[4] }

        StackInfo PrepareVT(VTProperty vtProperty, VtInputParameters vtParams)
        float4 SampleVTLayerWithTextureType(VTPropertyWithTextureType vtPropWithTexType, VtInputParameters vtParams, StackInfo info, [immediate] int layerIndex)
        ("int layerIndex" cannot be a variable or expression, must be an immediate constant)

    To use this in your materials add the following to various locations in the shader:

    In shaderlab "Properties" section add:

        [TextureStack.MyFancyStack] DiffuseTexture ("DiffuseTexture", 2D) = "white" {}
        [TextureStack.MyFancyStack] NormalTexture ("NormalTexture", 2D) = "white" {}

    This will declare a texture stack with two textures.

    Then add the following to the PerMaterial constant buffer:

        CBUFFER_START(UnityPerMaterial)
        ...
        DECLARE_STACK_CB(MyFancyStack)
        ...
        CBUFFER_END

    Then in your shader root add the following:

        ...

        DECLARE_STACK(MyFancyStack, DiffuseTexture)
        or
        DECLARE_STACK2(MyFancyStack, DiffuseTexture, NormalTexture)
        or
        DECLARE_STACK3(MyFancyStack, TextureSlot1, TextureSlot2, TextureSlot2)
        etc...

    NOTE: The Stack shaderlab property and DECLARE_STACKn define need to match i.e. the same name and same texture slots.

    Then in the pixel shader function (likely somewhere at the beginning) do:

        VTPropertyWithTextureType vtPropWithTexType = AddTextureType(BuildVTProperties_MyFancyStack(), TEXTURETYPE_DEFAULT, TEXTURETYPE_DEFAULT, ...);
        // or: TEXTURETYPE_NORMALTANGENTSPACE / TEXTURETYPE_NORMALOBJECTSPACE, match with each texture slot's actual texture type.

        VtInputParameters vtParams;
        vtParams.uv = uv;
        vtParams.lodOrOffset = 0.0f;
        ...
        StackInfo info = PrepareVT(vtPropWithTexType.vtProperty, vtParams);

    Then later on when you want to sample the actual texture do a call(s):

        // LayerIndex must be an immediate constant, do not use a variable or expression.
        float4 color1 = SampleVTLayerWithTextureType(vtPropWithTexType, vtParams, info, 0);
        float4 color2 = SampleVTLayerWithTextureType(vtPropWithTexType, vtParams, info, 1);
        ...

    The above steps can be repeated for multiple stacks. But be sure that when using the SampleVTLayerWithTextureType you always
    pass in the VtInputParameters + the result of the AddTextureType and PrepareVT for the correct stack the texture belongs to.

    Also, for tiles to be automatically loaded, you need to write to the VT Feedback texture
    (SV_Target1) by yourself in the "ForwardOnly" pass. For example:

        #if defined(UNITY_VIRTUAL_TEXTURING) && defined(SHADER_API_PSSL)
            // Prevent loss of precision on some Sony platforms.
            #pragma PSSL_target_output_format(target 1 FMT_32_ABGR)
        #endif

        void Frag(PackedVaryingsToPS packedInput, out float4 outColor : SV_Target0
            #ifdef UNITY_VIRTUAL_TEXTURING
                , out float4 outVTFeedback : SV_Target1
            #endif
            , ...)
        {
            ... (PrepareVT and SampleVTLayerWithTextureType called at some point)

            #ifdef UNITY_VIRTUAL_TEXTURING
                float4 resolveOutput = GetResolveOutput(info);
                float4 vtPackedFeedback = GetPackedVTFeedback(resolveOutput);
                outVTFeedback = PackVTFeedbackWithAlpha(vtPackedFeedback, screenSpacePos.xy, color1.a);
                // Include "Packages/com.unity.render-pipelines.high-definition/Runtime/ShaderLibrary/ShaderVariables.hlsl"
                // for "PackVTFeedbackWithAlpha".
            #endif

            ...
        }

    If multiple stacks are present on the same pixel, alternate between resolve outputs in the following manner
    and pass the result to "GetPackedVTFeedback", etc... to ensure that all relevant tiles get loaded properly:

        ...
        float4 resolveOutput = GetResolveOutput(info);
        float4 resolveOutput2 = GetResolveOutput(info2);
        float4 resolveOutputs[2] = { resolveOutput, resolveOutput2 };

        uint pixelColumn = screenSpacePos.x;
        float4 actualResolveOutput = resolveOutputs[(pixelColumn + _FrameCount) % 2];
        float4 vtPackedFeedback = GetPackedVTFeedback(actualResolveOutput);
        outVTFeedback = PackVTFeedbackWithAlpha(vtPackedFeedback, ...
        ...
*/

#if defined(UNITY_VIRTUAL_TEXTURING) && !defined(FORCE_VIRTUAL_TEXTURING_OFF)

struct StackInfo
{
    GraniteLookupData lookupData;
    GraniteLODLookupData lookupDataLod;
    float4 resolveOutput;
};

struct VTProperty
{
    GraniteConstantBuffers grCB;
    GraniteTranslationTexture translationTable;
    GraniteCacheTexture cacheLayer[4];
    int layerCount;
    int layerIndex[4];
};

#ifdef TEXTURESTACK_CLAMP
    #define GR_LOOKUP Granite_Lookup_Clamp_Linear
    #define GR_LOOKUP_LOD Granite_Lookup_Clamp
#else
    #define GR_LOOKUP Granite_Lookup_Anisotropic
    #define GR_LOOKUP_LOD Granite_Lookup
#endif

// This can be used by certain resolver implementations to override screen space derivatives
#ifndef RESOLVE_SCALE_OVERRIDE
#define RESOLVE_SCALE_OVERRIDE float2(1,1)
#endif

#ifndef VT_CACHE_SAMPLER
    #define VT_CACHE_SAMPLER sampler_clamp_trilinear_aniso4
    SAMPLER(VT_CACHE_SAMPLER);
#endif

StructuredBuffer<GraniteTilesetConstantBuffer> _VTTilesetBuffer;

#define DECLARE_STACK_CB(stackName) \
    float4 stackName##_atlasparams[2]

#define DECLARE_STACK_BASE(stackName) \
TEXTURE2D(stackName##_transtab);\
SAMPLER(sampler##stackName##_transtab);\
\
GraniteTilesetConstantBuffer GetConstantBuffer_##stackName() \
{ \
    int idx = (int)stackName##_atlasparams[1].w; \
    GraniteTilesetConstantBuffer graniteParamBlock; \
    graniteParamBlock = _VTTilesetBuffer[idx]; \
    \
    graniteParamBlock.data[0][2][0] *= RESOLVE_SCALE_OVERRIDE.x; \
    graniteParamBlock.data[0][3][0] *= RESOLVE_SCALE_OVERRIDE.y; \
    \
    return graniteParamBlock; \
} \
StackInfo PrepareVT_##stackName(VtInputParameters par)\
{\
    GraniteStreamingTextureConstantBuffer textureParamBlock;\
    textureParamBlock.data[0] = stackName##_atlasparams[0];\
    textureParamBlock.data[1] = stackName##_atlasparams[1];\
\
    GraniteTilesetConstantBuffer graniteParamBlock = GetConstantBuffer_##stackName(); \
\
    GraniteConstantBuffers grCB;\
    grCB.tilesetBuffer = graniteParamBlock;\
    grCB.streamingTextureBuffer = textureParamBlock;\
\
    GraniteTranslationTexture translationTable;\
    translationTable.Texture = stackName##_transtab;\
    translationTable.Sampler = sampler##stackName##_transtab;\
\
    StackInfo info;\
    VirtualTexturingLookup(grCB, translationTable, par, info.lookupData, info.resolveOutput);\
    return info;\
}

// TODO: we could replace all uses of GetConstantBuffer_*() with this one:
GraniteTilesetConstantBuffer GetConstantBuffer(GraniteStreamingTextureConstantBuffer textureParamBlock)
{
    int idx = (int)textureParamBlock.data[1].w;
    GraniteTilesetConstantBuffer graniteParamBlock;
    graniteParamBlock = _VTTilesetBuffer[idx];

    graniteParamBlock.data[0][2][0] *= RESOLVE_SCALE_OVERRIDE.x;
    graniteParamBlock.data[0][3][0] *= RESOLVE_SCALE_OVERRIDE.y;

    return graniteParamBlock;
}

#define jj2(a, b) a##b
#define jj(a, b) jj2(a, b)

#define DECLARE_STACK_LAYER(stackName, layerSamplerName, layerIndex) \
TEXTURE2D_ARRAY(stackName##_c##layerIndex);

#define DECLARE_BUILD_PROPERTIES(stackName, layers, layer0Index, layer1Index, layer2Index, layer3Index)\
    VTProperty BuildVTProperties_##stackName()\
    {\
        VTProperty vtProperty; \
        \
        GraniteStreamingTextureConstantBuffer textureParamBlock; \
        textureParamBlock.data[0] = stackName##_atlasparams[0]; \
        textureParamBlock.data[1] = stackName##_atlasparams[1]; \
        \
        vtProperty.grCB.tilesetBuffer = GetConstantBuffer(textureParamBlock); \
        vtProperty.grCB.streamingTextureBuffer = textureParamBlock; \
        \
        vtProperty.translationTable.Texture = stackName##_transtab; \
        vtProperty.translationTable.Sampler = sampler##stackName##_transtab; \
        \
        vtProperty.layerCount = layers; \
        vtProperty.layerIndex[0] = layer0Index; \
        vtProperty.layerIndex[1] = layer1Index; \
        vtProperty.layerIndex[2] = layer2Index; \
        vtProperty.layerIndex[3] = layer3Index; \
        \
        vtProperty.cacheLayer[0].TextureArray = stackName##_c##layer0Index; \
        ASSIGN_SAMPLER(vtProperty.cacheLayer[0].Sampler, VT_CACHE_SAMPLER);\
        vtProperty.cacheLayer[1].TextureArray = stackName##_c##layer1Index; \
        ASSIGN_SAMPLER(vtProperty.cacheLayer[1].Sampler, VT_CACHE_SAMPLER);\
        vtProperty.cacheLayer[2].TextureArray = stackName##_c##layer2Index; \
        ASSIGN_SAMPLER(vtProperty.cacheLayer[2].Sampler, VT_CACHE_SAMPLER);\
        vtProperty.cacheLayer[3].TextureArray = stackName##_c##layer3Index; \
        ASSIGN_SAMPLER(vtProperty.cacheLayer[3].Sampler, VT_CACHE_SAMPLER);\
        \
        return vtProperty; \
    }

#define DECLARE_STACK(stackName, layer0SamplerName)\
    DECLARE_STACK_BASE(stackName)\
    DECLARE_STACK_LAYER(stackName, layer0SamplerName, 0)\
    DECLARE_BUILD_PROPERTIES(stackName, 1, 0, 0, 0, 0)

#define DECLARE_STACK2(stackName, layer0SamplerName, layer1SamplerName)\
    DECLARE_STACK_BASE(stackName)\
    DECLARE_STACK_LAYER(stackName, layer0SamplerName, 0)\
    DECLARE_STACK_LAYER(stackName, layer1SamplerName, 1)\
    DECLARE_BUILD_PROPERTIES(stackName, 2, 0, 1, 1, 1)

#define DECLARE_STACK3(stackName, layer0SamplerName, layer1SamplerName, layer2SamplerName)\
    DECLARE_STACK_BASE(stackName)\
    DECLARE_STACK_LAYER(stackName, layer0SamplerName, 0)\
    DECLARE_STACK_LAYER(stackName, layer1SamplerName, 1)\
    DECLARE_STACK_LAYER(stackName, layer2SamplerName, 2)\
    DECLARE_BUILD_PROPERTIES(stackName, 3, 0, 1, 2, 2)

#define DECLARE_STACK4(stackName, layer0SamplerName, layer1SamplerName, layer2SamplerName, layer3SamplerName)\
    DECLARE_STACK_BASE(stackName)\
    DECLARE_STACK_LAYER(stackName, layer0SamplerName, 0)\
    DECLARE_STACK_LAYER(stackName, layer1SamplerName, 1)\
    DECLARE_STACK_LAYER(stackName, layer2SamplerName, 2)\
    DECLARE_STACK_LAYER(stackName, layer3SamplerName, 3)\
    DECLARE_BUILD_PROPERTIES(stackName, 4, 0, 1, 2, 3)

#define PrepareStack(inputParams, stackName) PrepareVT_##stackName(inputParams)
#define SampleStack(info, lodMode, quality, textureName) SampleVT_##textureName(info, lodMode, quality)
#define GetResolveOutput(info) info.resolveOutput
#define PackResolveOutput(output) Granite_PackTileId(output)

StackInfo PrepareVT(VTProperty vtProperty, VtInputParameters vtParams)
{
    StackInfo info;
    VirtualTexturingLookup(vtProperty.grCB, vtProperty.translationTable, vtParams, info.lookupData, info.resolveOutput);
    return info;
}

// NOTE: layerIndex here can only be an immediate constant (i.e. 0,1,2, or 3) -- it CANNOT be a variable or expression
// this is because we use macro concatentation on it when VT is disabled
float4 SampleVTLayer(VTProperty vtProperty, VtInputParameters vtParams, StackInfo info, int layerIndex)
{
    float4 result;
    VirtualTexturingSample(vtProperty.grCB.tilesetBuffer, info.lookupData, vtProperty.cacheLayer[layerIndex], vtProperty.layerIndex[layerIndex], vtParams.levelMode, vtParams.sampleQuality, result);
    return result;
}

float4 GetPackedVTFeedback(float4 feedback)
{
    return Granite_PackTileId(feedback);
}

#define VIRTUAL_TEXTURING_SHADER_ENABLED

#else
// Virtual Texturing Disabled -- fallback to regular texture sampling

#define DECLARE_BUILD_PROPERTIES(stackName, layers, layer0, layer1, layer2, layer3)\
    VTProperty BuildVTProperties_##stackName()\
    {\
        VTProperty vtProperty; \
        \
        vtProperty.layerCount = layers; \
        vtProperty.Layer0 = layer0; \
        vtProperty.Layer1 = layer1; \
        vtProperty.Layer2 = layer2; \
        vtProperty.Layer3 = layer3; \
        \
        ASSIGN_SAMPLER(vtProperty.samplerLayer0, sampler##layer0); \
        ASSIGN_SAMPLER(vtProperty.samplerLayer1, sampler##layer1); \
        ASSIGN_SAMPLER(vtProperty.samplerLayer2, sampler##layer2); \
        ASSIGN_SAMPLER(vtProperty.samplerLayer3, sampler##layer3); \
        \
        return vtProperty; \
    }

// Stacks amount to nothing when VT is off
#define DECLARE_STACK(stackName, layer0) \
    DECLARE_BUILD_PROPERTIES(stackName, 1, layer0, layer0, layer0, layer0)

#define DECLARE_STACK2(stackName, layer0, layer1) \
    DECLARE_BUILD_PROPERTIES(stackName, 2, layer0, layer1, layer1, layer1)

#define DECLARE_STACK3(stackName, layer0, layer1, layer2) \
    DECLARE_BUILD_PROPERTIES(stackName, 3, layer0, layer1, layer2, layer2)

#define DECLARE_STACK4(stackName, layer0, layer1, layer2, layer3) \
    DECLARE_BUILD_PROPERTIES(stackName, 4, layer0, layer1, layer2, layer3)

#define DECLARE_STACK_CB(stackName)

// Info is just the uv's
// We could do a straight #define StackInfo float2 but this makes it a bit more type safe
// and allows us to do things like function overloads,...
struct StackInfo
{
    VtInputParameters vt;
};

struct VTProperty
{
    int layerCount;
    TEXTURE2D(Layer0);
    TEXTURE2D(Layer1);
    TEXTURE2D(Layer2);
    TEXTURE2D(Layer3);
    SAMPLER(samplerLayer0);
    SAMPLER(samplerLayer1);
    SAMPLER(samplerLayer2);
    SAMPLER(samplerLayer3);
};

StackInfo MakeStackInfo(VtInputParameters vt)
{
    StackInfo result;
    result.vt = vt;
    return result;
}

// Prepare just passes the texture coord around
#define PrepareStack(inputParams, stackName) MakeStackInfo(inputParams)

// Sample just samples the texture
#define SampleStack(info, vtLevelMode, quality, texture) \
    SampleVTFallbackToTexture(info, vtLevelMode, TEXTURE2D_ARGS(texture, sampler##texture))


float4 SampleVTFallbackToTexture(StackInfo info, int vtLevelMode, TEXTURE2D_PARAM(layerTexture, layerSampler))
{
    if (info.vt.enableGlobalMipBias)
    {
        if (vtLevelMode == VtLevel_Automatic)
            return SAMPLE_TEXTURE2D(layerTexture, layerSampler, info.vt.uv);
        else if (vtLevelMode == VtLevel_Lod)
            return SAMPLE_TEXTURE2D_LOD(layerTexture, layerSampler, info.vt.uv, info.vt.lodOrOffset);
        else if (vtLevelMode == VtLevel_Bias)
            return SAMPLE_TEXTURE2D_BIAS(layerTexture, layerSampler, info.vt.uv, info.vt.lodOrOffset);
        else // vtLevelMode == VtLevel_Derivatives
            return SAMPLE_TEXTURE2D_GRAD(layerTexture, layerSampler, info.vt.uv, info.vt.dx, info.vt.dy);
    }
    else
    {
        if (vtLevelMode == VtLevel_Automatic)
            return PLATFORM_SAMPLE_TEXTURE2D(layerTexture, layerSampler, info.vt.uv);
        else if (vtLevelMode == VtLevel_Lod)
            return PLATFORM_SAMPLE_TEXTURE2D_LOD(layerTexture, layerSampler, info.vt.uv, info.vt.lodOrOffset);
        else if (vtLevelMode == VtLevel_Bias)
            return PLATFORM_SAMPLE_TEXTURE2D_BIAS(layerTexture, layerSampler, info.vt.uv, info.vt.lodOrOffset);
        else // vtLevelMode == VtLevel_Derivatives
            return PLATFORM_SAMPLE_TEXTURE2D_GRAD(layerTexture, layerSampler, info.vt.uv, info.vt.dx, info.vt.dy);
    }
}

StackInfo PrepareVT(VTProperty vtProperty, VtInputParameters vtParams)
{
    StackInfo result;
    result.vt = vtParams;
    return result;
}

// NOTE: layerIndex here can only be an immediate constant (i.e. 0,1,2, or 3) -- it CANNOT be a variable or expression
// this is because we use macro concatentation on it when VT is disabled
#define SampleVTLayer(vtProperty, vtParams, info, layerIndex) \
    SampleVTFallbackToTexture(info, vtParams.levelMode, TEXTURE2D_ARGS(vtProperty.Layer##layerIndex, vtProperty.samplerLayer##layerIndex))

// Resolve does nothing
#define GetResolveOutput(info) float4(1,1,1,1)
#define PackResolveOutput(output) output
#define GetPackedVTFeedback(feedback) feedback

#endif



// Shared code between VT enabled and VT disabled, adding TextureType handling

// these texture types should be kept in sync with LayerTextureType in C# code
#define TEXTURETYPE_DEFAULT 0                   // LayerTextureType.Default
#define TEXTURETYPE_NORMALTANGENTSPACE 1        // LayerTextureType.NormalTangentSpace
#define TEXTURETYPE_NORMALOBJECTSPACE 2         // LayerTextureType.NormalObjectSpace

struct VTPropertyWithTextureType
{
    VTProperty vtProperty;
    int layerTextureType[4];
};

VTPropertyWithTextureType AddTextureType(VTProperty vtProperty, int layer0TextureType, int layer1TextureType = TEXTURETYPE_DEFAULT, int layer2TextureType = TEXTURETYPE_DEFAULT, int layer3TextureType = TEXTURETYPE_DEFAULT)
{
    VTPropertyWithTextureType result;
    result.vtProperty = vtProperty;
    result.layerTextureType[0] = layer0TextureType;
    result.layerTextureType[1] = layer1TextureType;
    result.layerTextureType[2] = layer2TextureType;
    result.layerTextureType[3] = layer3TextureType;
    return result;
}

float4 ApplyTextureType(float4 value, int textureType)
{
    // NOTE: when textureType is a compile-time constant, the branches compile out
    if (textureType == TEXTURETYPE_NORMALTANGENTSPACE)
    {
        value.rgb = UnpackNormalMapRGorAG(value);
    }
    else if (textureType == TEXTURETYPE_NORMALOBJECTSPACE)
    {
        value.rgb = UnpackNormalRGB(value);
    }
    return value;
}

// if we _could_ express it as a function, the function signature would be:
//   float4 SampleVTLayerWithTextureType(VTPropertyWithTextureType vtPropWithTexType, VtInputParameters vtParams, StackInfo info, [immediate] int layerIndex)
// NOTE: layerIndex here can only be an immediate constant (i.e. 0,1,2, or 3) -- it CANNOT be a variable or expression
// this is because we use macro concatentation on it when VT is disabled

#define SampleVTLayerWithTextureType(vtPropWithTexType, vtParams, info, layerIndex) \
    ApplyTextureType(SampleVTLayer(vtPropWithTexType.vtProperty, vtParams, info, layerIndex), vtPropWithTexType.layerTextureType[layerIndex])

#endif //TEXTURESTACK_include
```
