---
title: "(Generated Code) <CORE>/ShaderLibrary/VirtualTexturing.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/VirtualTexturing.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 220
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `VtAddressMode_Wrap` | 3 | [go](#mc-vtaddressmode-wrap-l3) |
| Macro | `VtAddressMode_Clamp` | 4 | [go](#mc-vtaddressmode-clamp-l4) |
| Macro | `VtAddressMode_Udim` | 5 | [go](#mc-vtaddressmode-udim-l5) |
| Macro | `VtFilter_Anisotropic` | 7 | [go](#mc-vtfilter-anisotropic-l7) |
| Macro | `VtLevel_Automatic` | 9 | [go](#mc-vtlevel-automatic-l9) |
| Macro | `VtLevel_Lod` | 10 | [go](#mc-vtlevel-lod-l10) |
| Macro | `VtLevel_Bias` | 11 | [go](#mc-vtlevel-bias-l11) |
| Macro | `VtLevel_Derivatives` | 12 | [go](#mc-vtlevel-derivatives-l12) |
| Macro | `VtUvSpace_Regular` | 14 | [go](#mc-vtuvspace-regular-l14) |
| Macro | `VtUvSpace_PreTransformed` | 15 | [go](#mc-vtuvspace-pretransformed-l15) |
| Macro | `VtSampleQuality_Low` | 17 | [go](#mc-vtsamplequality-low-l17) |
| Macro | `VtSampleQuality_High` | 18 | [go](#mc-vtsamplequality-high-l18) |
| Struct | `VtInputParameters` | 20 | [go](#st-vtinputparameters-l20) |
| Function | `VirtualTexturingLookup` | 34 | [go](#fn-virtualtexturinglookup-l34) |
| Function | `if` | 55 | [go](#fn-if-l55) |
| Function | `if` | 72 | [go](#fn-if-l72) |
| Function | `if` | 128 | [go](#fn-if-l128) |
| Function | `if` | 133 | [go](#fn-if-l133) |
| Function | `VirtualTexturingSample` | 181 | [go](#fn-virtualtexturingsample-l181) |

## Definitions

<a id="mc-vtaddressmode-wrap-l3"></a>
### Macro: `VtAddressMode_Wrap`

- line: 3
- snippet: `#define VtAddressMode_Wrap 0`

<a id="mc-vtaddressmode-clamp-l4"></a>
### Macro: `VtAddressMode_Clamp`

- line: 4
- snippet: `#define VtAddressMode_Clamp 1`

<a id="mc-vtaddressmode-udim-l5"></a>
### Macro: `VtAddressMode_Udim`

- line: 5
- snippet: `#define VtAddressMode_Udim 2`

<a id="mc-vtfilter-anisotropic-l7"></a>
### Macro: `VtFilter_Anisotropic`

- line: 7
- snippet: `#define VtFilter_Anisotropic 0`

<a id="mc-vtlevel-automatic-l9"></a>
### Macro: `VtLevel_Automatic`

- line: 9
- snippet: `#define VtLevel_Automatic 0`

<a id="mc-vtlevel-lod-l10"></a>
### Macro: `VtLevel_Lod`

- line: 10
- snippet: `#define VtLevel_Lod 1`

<a id="mc-vtlevel-bias-l11"></a>
### Macro: `VtLevel_Bias`

- line: 11
- snippet: `#define VtLevel_Bias 2`

<a id="mc-vtlevel-derivatives-l12"></a>
### Macro: `VtLevel_Derivatives`

- line: 12
- snippet: `#define VtLevel_Derivatives 3`

<a id="mc-vtuvspace-regular-l14"></a>
### Macro: `VtUvSpace_Regular`

- line: 14
- snippet: `#define VtUvSpace_Regular 0`

<a id="mc-vtuvspace-pretransformed-l15"></a>
### Macro: `VtUvSpace_PreTransformed`

- line: 15
- snippet: `#define VtUvSpace_PreTransformed 1`

<a id="mc-vtsamplequality-low-l17"></a>
### Macro: `VtSampleQuality_Low`

- line: 17
- snippet: `#define VtSampleQuality_Low 0`

<a id="mc-vtsamplequality-high-l18"></a>
### Macro: `VtSampleQuality_High`

- line: 18
- snippet: `#define VtSampleQuality_High 1`

<a id="st-vtinputparameters-l20"></a>
### Struct: `VtInputParameters`

- line: 20
- snippet: `struct VtInputParameters`

<a id="fn-virtualtexturinglookup-l34"></a>
### Function: `VirtualTexturingLookup`

- line: 34
- snippet: `int VirtualTexturingLookup( in GraniteConstantBuffers grCB, in GraniteTranslationTexture translationTable, in VtInputParameters input, out GraniteLookupData graniteLookupData, out float4 resolveResult )`

<a id="fn-if-l55"></a>
### Function: `if`

- line: 55
- snippet: `else if (input.levelMode == VtLevel_Bias)`

<a id="fn-if-l72"></a>
### Function: `if`

- line: 72
- snippet: `else if (input.levelMode == VtLevel_Derivatives)`

<a id="fn-if-l128"></a>
### Function: `if`

- line: 128
- snippet: `else if (input.addressMode == VtAddressMode_Clamp)`

<a id="fn-if-l133"></a>
### Function: `if`

- line: 133
- snippet: `else if (input.addressMode == VtAddressMode_Udim)`

<a id="fn-virtualtexturingsample-l181"></a>
### Function: `VirtualTexturingSample`

- line: 181
- snippet: `int VirtualTexturingSample( in GraniteTilesetConstantBuffer tsCB, in GraniteLookupData graniteLookupData, in GraniteCacheTexture cacheTexture, in int layer, in int levelMode, in int quality, out float4 result)`

## Code

```hlsl
#include "GraniteShaderLibBase.hlsl"

#define VtAddressMode_Wrap 0
#define VtAddressMode_Clamp 1
#define VtAddressMode_Udim 2

#define VtFilter_Anisotropic 0

#define VtLevel_Automatic 0
#define VtLevel_Lod 1
#define VtLevel_Bias 2
#define VtLevel_Derivatives 3

#define VtUvSpace_Regular 0
#define VtUvSpace_PreTransformed 1

#define VtSampleQuality_Low 0
#define VtSampleQuality_High 1

struct VtInputParameters
{
    float2 uv;
    float lodOrOffset;
    float2 dx;
    float2 dy;
    int addressMode;
    int filterMode;
    int levelMode;
    int uvMode;
    int sampleQuality;
    int enableGlobalMipBias;
};

int VirtualTexturingLookup(
    in GraniteConstantBuffers grCB,
    in GraniteTranslationTexture translationTable,
    in VtInputParameters input,
    out GraniteLookupData graniteLookupData,
    out float4 resolveResult
)
{
    GraniteStreamingTextureConstantBuffer grSTCB = grCB.streamingTextureBuffer;
    GraniteTilesetConstantBuffer tsCB = grCB.tilesetBuffer;

    float2 texCoord = input.uv;
    float2 dx;
    float2 dy;
    float mipLevel; //interger

    if (input.levelMode == VtLevel_Automatic)
    {
        dx = ddx(texCoord);
        dy = ddy(texCoord);
    }
    else if (input.levelMode == VtLevel_Bias)
    {
        // We can't simply add the bias after the mip-calculation since the derivatives
        // are also used when sampling the cache so make sure we apply bias by scaling derivatives
        if ( input.sampleQuality == VtSampleQuality_High )
        {
            float offsetPow2 = pow(2.0f, input.lodOrOffset);
            dx = ddx(texCoord) * offsetPow2;
            dy = ddy(texCoord) * offsetPow2;
        }
        // In low quality we don't care about cache derivatives and will add the bias later
        else
        {
            dx = ddx(texCoord);
            dy = ddy(texCoord);
        }
    }
    else if (input.levelMode == VtLevel_Derivatives)
    {
        dx = input.dx;
        dy = input.dy;
    }
    else /*input.levelMode == VtLevel_Lod*/
    {
        //gra_TrilinearOffset ensures we do round-nearest for no-trilinear and
        //round-floor for trilinear.
        float clampedLevel = clamp(input.lodOrOffset + gra_TrilinearOffset, 0.0f, gra_NumLevels);
        mipLevel = floor(clampedLevel);
        dx = float2(frac(clampedLevel), 0.0f); // trilinear blend ratio
        dy = float2(0.0f,0.0f);
    }

    // Transform the derivatives to atlas space if needed
    if (input.uvMode == VtUvSpace_Regular && input.levelMode != VtLevel_Lod)
    {
        dx = gra_Transform.zw * dx;
        dy = gra_Transform.zw * dy;
    }

    if (input.levelMode != VtLevel_Lod)
    {
        #ifdef VT_GLOBAL_MIP_BIAS_MULTIPLIER
        if (input.enableGlobalMipBias)
        {
            dx *= VT_GLOBAL_MIP_BIAS_MULTIPLIER;
            dy *= VT_GLOBAL_MIP_BIAS_MULTIPLIER;
        }
        #endif

        mipLevel = GranitePrivate_CalcMiplevelAnisotropic(grCB.tilesetBuffer, grCB.streamingTextureBuffer, dx, dy);

        // Simply add it here derivatives are wrong from this point onwards but not used anymore
        if ( input.sampleQuality == VtSampleQuality_Low && input.levelMode == VtLevel_Bias)
        {
            mipLevel += input.lodOrOffset;
            // GranitePrivate_CalcMiplevelAnisotropic will already clamp between 0 gra_NumLevels
            // But we need to do it again here. The alternative is modifying dx,dy before passing to
            // GranitePrivate_CalcMiplevelAnisotropic adding a pow2 + 4 fmuls so probably
            // the exra clamp is more appropriate here.
            mipLevel = clamp(mipLevel, 0.0f, gra_NumLevels);
        }

        mipLevel = floor(mipLevel + 0.5f); //round nearest
    }

    // Apply clamp/wrap mode if needed and transform into atlas space
    // If the user passes in pre-transformed texture coords clamping and wrapping should be handled by the user
    if (input.uvMode == VtUvSpace_Regular)
    {
        if (input.addressMode == VtAddressMode_Wrap)
        {
            texCoord = frac(input.uv);
        }
        else if (input.addressMode == VtAddressMode_Clamp)
        {
            float2 epsilon2 = float2(gra_AssetWidthRcp, gra_AssetHeightRcp);
            texCoord = clamp(input.uv, epsilon2, float2(1,1) - epsilon2);
        }
        else if (input.addressMode == VtAddressMode_Udim)
        {
            // not modified (i.e outside of the 0-1 range, atlas transform below will take care of it)
            texCoord = input.uv;
        }

        texCoord = Granite_Transform(gra_StreamingTextureCB, texCoord);
    }

    // calculate resolver data
    float2 level0NumTiles = float2(gra_Level0NumTilesX, gra_Level0NumTilesX*gra_NumTilesYScale);
    float2 virtualTilesUv = floor(texCoord * level0NumTiles * pow(0.5, mipLevel));
    resolveResult = GranitePrivate_MakeResolveOutput(tsCB, virtualTilesUv, mipLevel);

    float4 translationTableData;
    if (input.levelMode != VtLevel_Lod)
    {
        // Look up the physical page indexes and the number of pages on the mipmap
        // level of the page in the translation texture
        // Note: this is equal for both anisotropic and linear sampling
        // We could use a sample bias here for 'auto' mip level detection
#if (GRA_LOAD_INSTR==0)
        translationTableData = GranitePrivate_SampleLevel_Translation(translationTable, texCoord, mipLevel);
#else
        translationTableData = GranitePrivate_Load(translationTable, gra_Int3(virtualTilesUv, mipLevel));
#endif
    }
    else
    {
        // Look up the physical page indexes and the number of pages on the mipmap
        // level of the page in the translation texture
        // Note: this is equal for both anisotropic and linear sampling
        // We could use a sample bias here for 'auto' mip level detection
#if (GRA_LOAD_INSTR==0)
        translationTableData = GranitePrivate_SampleLevel_Translation(translationTable, texCoord, mipLevel);
#else
        translationTableData = GranitePrivate_Load(translationTable, gra_Int3(virtualTilesUv, mipLevel));
#endif
    }

    graniteLookupData.translationTableData = translationTableData;
    graniteLookupData.textureCoordinates = texCoord;
    graniteLookupData.dX = dx;
    graniteLookupData.dY = dy;

    return 1;
}

int VirtualTexturingSample(
    in GraniteTilesetConstantBuffer tsCB,
    in GraniteLookupData graniteLookupData,
    in GraniteCacheTexture cacheTexture,
    in int layer,
    in int levelMode,
    in int quality,
    out float4 result)
{
    // Convert from pixels to [0-1] and look up in the physical page texture
    float2 deltaScale;
    float3 cacheCoord = GranitePrivate_TranslateCoord(tsCB, graniteLookupData.textureCoordinates, graniteLookupData.translationTableData, layer, deltaScale);

    if ( levelMode != VtLevel_Lod )
    {
        if ( quality == VtSampleQuality_Low )
        {
            // This leads to small artefacts at tile borders but is generally not noticable unless the texture
            // is greatly magnified
            result = GranitePrivate_SampleArray(cacheTexture, cacheCoord);
        }
        else /* quality == VtSampleQuality_High */
        {
            deltaScale *= gra_LodBiasPow2;

            // Calculate the delta scale this works by first converting the [0-1] texcoord deltas to
            // pixel deltas on the current mip level, then dividing by the cache size to convert to [0-1] cache deltas
            float2 sampDeltaX = graniteLookupData.dX*deltaScale;
            float2 sampDeltaY = graniteLookupData.dY*deltaScale;

            result = GranitePrivate_SampleGradArray(cacheTexture, cacheCoord, sampDeltaX, sampDeltaY);
        }
    }
    else
    {
        result = GranitePrivate_SampleLevelArray(cacheTexture, cacheCoord, graniteLookupData.dX.x);
    }

    return 1;
}
```
