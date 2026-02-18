---
title: "(Generated Code) <CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 864
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `GRA_HLSL_3` | 2 | [go](#mc-gra-hlsl-3-l2) |
| Macro | `GRA_HLSL_4` | 6 | [go](#mc-gra-hlsl-4-l6) |
| Macro | `GRA_HLSL_5` | 10 | [go](#mc-gra-hlsl-5-l10) |
| Macro | `GRA_GLSL_120` | 14 | [go](#mc-gra-glsl-120-l14) |
| Macro | `GRA_GLSL_130` | 18 | [go](#mc-gra-glsl-130-l18) |
| Macro | `GRA_GLSL_330` | 22 | [go](#mc-gra-glsl-330-l22) |
| Macro | `GRA_VERTEX_SHADER` | 26 | [go](#mc-gra-vertex-shader-l26) |
| Macro | `GRA_PIXEL_SHADER` | 30 | [go](#mc-gra-pixel-shader-l30) |
| Macro | `GRA_HQ_CUBEMAPPING` | 34 | [go](#mc-gra-hq-cubemapping-l34) |
| Macro | `GRA_DEBUG_TILES` | 38 | [go](#mc-gra-debug-tiles-l38) |
| Macro | `GRA_BGRA` | 42 | [go](#mc-gra-bgra-l42) |
| Macro | `GRA_ROW_MAJOR` | 46 | [go](#mc-gra-row-major-l46) |
| Macro | `GRA_DEBUG` | 50 | [go](#mc-gra-debug-l50) |
| Macro | `GRA_64BIT_RESOLVER` | 54 | [go](#mc-gra-64bit-resolver-l54) |
| Macro | `GRA_RWTEXTURE2D_SCALE` | 58 | [go](#mc-gra-rwtexture2d-scale-l58) |
| Macro | `GRA_DISABLE_TEX_LOAD` | 62 | [go](#mc-gra-disable-tex-load-l62) |
| Macro | `GRA_PACK_RESOLVE_OUTPUT` | 66 | [go](#mc-gra-pack-resolve-output-l66) |
| Macro | `GRA_UNORM` | 71 | [go](#mc-gra-unorm-l71) |
| Macro | `GRA_UNORM` | 73 | [go](#mc-gra-unorm-l73) |
| Macro | `GRA_TEXTURE_ARRAY_SUPPORT` | 78 | [go](#mc-gra-texture-array-support-l78) |
| Macro | `GRA_TEXTURE_ARRAY_SUPPORT` | 80 | [go](#mc-gra-texture-array-support-l80) |
| Macro | `GRA_HLSL_FAMILY` | 84 | [go](#mc-gra-hlsl-family-l84) |
| Macro | `GRA_GLSL_FAMILY` | 85 | [go](#mc-gra-glsl-family-l85) |
| Macro | `gra_Float2` | 88 | [go](#mc-gra-float2-l88) |
| Macro | `gra_Float3` | 89 | [go](#mc-gra-float3-l89) |
| Macro | `gra_Float4` | 90 | [go](#mc-gra-float4-l90) |
| Macro | `gra_Int3` | 91 | [go](#mc-gra-int3-l91) |
| Macro | `gra_Float4x4` | 92 | [go](#mc-gra-float4x4-l92) |
| Macro | `gra_Unroll` | 93 | [go](#mc-gra-unroll-l93) |
| Macro | `gra_Branch` | 94 | [go](#mc-gra-branch-l94) |
| Macro | `gra_Float2` | 99 | [go](#mc-gra-float2-l99) |
| Macro | `gra_Float3` | 100 | [go](#mc-gra-float3-l100) |
| Macro | `gra_Float4` | 101 | [go](#mc-gra-float4-l101) |
| Macro | `gra_Int3` | 102 | [go](#mc-gra-int3-l102) |
| Macro | `gra_Float4x4` | 103 | [go](#mc-gra-float4x4-l103) |
| Macro | `gra_Unroll` | 104 | [go](#mc-gra-unroll-l104) |
| Macro | `gra_Branch` | 105 | [go](#mc-gra-branch-l105) |
| Macro | `ddx` | 107 | [go](#mc-ddx-l107) |
| Macro | `ddy` | 108 | [go](#mc-ddy-l108) |
| Macro | `ddx` | 110 | [go](#mc-ddx-l110) |
| Macro | `ddy` | 111 | [go](#mc-ddy-l111) |
| Macro | `frac` | 113 | [go](#mc-frac-l113) |
| Macro | `lerp` | 114 | [go](#mc-lerp-l114) |
| Macro | `fmod` | 116 | [go](#mc-fmod-l116) |
| Macro | `GRA_LOAD_INSTR` | 124 | [go](#mc-gra-load-instr-l124) |
| Macro | `GRA_LOAD_INSTR` | 126 | [go](#mc-gra-load-instr-l126) |
| Macro | `GRA_LOAD_INSTR` | 129 | [go](#mc-gra-load-instr-l129) |
| Struct | `GraniteTranslationTexture` | 136 | [go](#st-granitetranslationtexture-l136) |
| Struct | `GraniteCacheTexture` | 141 | [go](#st-granitecachetexture-l141) |
| Macro | `GraniteTranslationTexture` | 152 | [go](#mc-granitetranslationtexture-l152) |
| Macro | `GraniteCacheTexture` | 155 | [go](#mc-granitecachetexture-l155) |
| Macro | `GraniteCacheTexture` | 157 | [go](#mc-granitecachetexture-l157) |
| Struct | `GraniteStreamingTextureConstantBuffer` | 168 | [go](#st-granitestreamingtextureconstantbuffer-l168) |
| Macro | `_grStreamingTextureCBSize` | 170 | [go](#mc-grstreamingtexturecbsize-l170) |
| Struct | `GraniteStreamingTextureCubeConstantBuffer` | 178 | [go](#st-granitestreamingtexturecubeconstantbuffer-l178) |
| Macro | `_grStreamingTextureCubeCBSize` | 180 | [go](#mc-grstreamingtexturecubecbsize-l180) |
| Struct | `GraniteTilesetConstantBuffer` | 188 | [go](#st-granitetilesetconstantbuffer-l188) |
| Macro | `_grTilesetCBSize` | 190 | [go](#mc-grtilesetcbsize-l190) |
| Struct | `GraniteConstantBuffers` | 197 | [go](#st-graniteconstantbuffers-l197) |
| Struct | `GraniteCubeConstantBuffers` | 206 | [go](#st-granitecubeconstantbuffers-l206) |
| Struct | `GraniteLookupData` | 217 | [go](#st-granitelookupdata-l217) |
| Struct | `GraniteLODLookupData` | 226 | [go](#st-granitelodlookupdata-l226) |
| Macro | `gra_TilesetBuffer` | 242 | [go](#mc-gra-tilesetbuffer-l242) |
| Macro | `gra_TilesetBufferInternal` | 243 | [go](#mc-gra-tilesetbufferinternal-l243) |
| Macro | `gra_TilesetCacheBuffer` | 244 | [go](#mc-gra-tilesetcachebuffer-l244) |
| Macro | `gra_StreamingTextureCB` | 246 | [go](#mc-gra-streamingtexturecb-l246) |
| Macro | `gra_StreamingTextureCubeCB` | 247 | [go](#mc-gra-streamingtexturecubecb-l247) |
| Macro | `gra_Transform` | 249 | [go](#mc-gra-transform-l249) |
| Macro | `gra_CubeTransform` | 250 | [go](#mc-gra-cubetransform-l250) |
| Macro | `gra_StreamingTextureTransform` | 252 | [go](#mc-gra-streamingtexturetransform-l252) |
| Macro | `gra_StreamingTextureInfo` | 253 | [go](#mc-gra-streamingtextureinfo-l253) |
| Macro | `gra_NumLevels` | 255 | [go](#mc-gra-numlevels-l255) |
| Macro | `gra_AssetWidthRcp` | 256 | [go](#mc-gra-assetwidthrcp-l256) |
| Macro | `gra_AssetHeightRcp` | 257 | [go](#mc-gra-assetheightrcp-l257) |
| Macro | `gra_TranslationTableBias` | 261 | [go](#mc-gra-translationtablebias-l261) |
| Macro | `gra_MaxAnisotropyLog2` | 262 | [go](#mc-gra-maxanisotropylog2-l262) |
| Macro | `gra_CalcMiplevelDeltaScale` | 263 | [go](#mc-gra-calcmipleveldeltascale-l263) |
| Macro | `gra_CalcMiplevelDeltaScaleX` | 264 | [go](#mc-gra-calcmipleveldeltascalex-l264) |
| Macro | `gra_CalcMiplevelDeltaScaleY` | 265 | [go](#mc-gra-calcmipleveldeltascaley-l265) |
| Macro | `gra_LodBiasPow2` | 266 | [go](#mc-gra-lodbiaspow2-l266) |
| Macro | `gra_TrilinearOffset` | 267 | [go](#mc-gra-trilinearoffset-l267) |
| Macro | `gra_TileContentInTiles` | 268 | [go](#mc-gra-tilecontentintiles-l268) |
| Macro | `gra_Level0NumTilesX` | 269 | [go](#mc-gra-level0numtilesx-l269) |
| Macro | `gra_NumTilesYScale` | 270 | [go](#mc-gra-numtilesyscale-l270) |
| Macro | `gra_TextureMagic` | 271 | [go](#mc-gra-texturemagic-l271) |
| Macro | `gra_TextureId` | 272 | [go](#mc-gra-textureid-l272) |
| Macro | `gra_RcpCacheInTiles` | 274 | [go](#mc-gra-rcpcacheintiles-l274) |
| Macro | `gra_BorderPixelsRcpCache` | 275 | [go](#mc-gra-borderpixelsrcpcache-l275) |
| Macro | `gra_TranslationTableBias` | 279 | [go](#mc-gra-translationtablebias-l279) |
| Macro | `gra_MaxAnisotropyLog2` | 280 | [go](#mc-gra-maxanisotropylog2-l280) |
| Macro | `gra_CalcMiplevelDeltaScale` | 281 | [go](#mc-gra-calcmipleveldeltascale-l281) |
| Macro | `gra_CalcMiplevelDeltaScaleX` | 282 | [go](#mc-gra-calcmipleveldeltascalex-l282) |
| Macro | `gra_CalcMiplevelDeltaScaleY` | 283 | [go](#mc-gra-calcmipleveldeltascaley-l283) |
| Macro | `gra_LodBiasPow2` | 284 | [go](#mc-gra-lodbiaspow2-l284) |
| Macro | `gra_TrilinearOffset` | 285 | [go](#mc-gra-trilinearoffset-l285) |
| Macro | `gra_TileContentInTiles` | 286 | [go](#mc-gra-tilecontentintiles-l286) |
| Macro | `gra_Level0NumTilesX` | 287 | [go](#mc-gra-level0numtilesx-l287) |
| Macro | `gra_NumTilesYScale` | 288 | [go](#mc-gra-numtilesyscale-l288) |
| Macro | `gra_TextureMagic` | 289 | [go](#mc-gra-texturemagic-l289) |
| Macro | `gra_TextureId` | 290 | [go](#mc-gra-textureid-l290) |
| Macro | `gra_RcpCacheInTiles` | 292 | [go](#mc-gra-rcpcacheintiles-l292) |
| Macro | `gra_BorderPixelsRcpCache` | 293 | [go](#mc-gra-borderpixelsrcpcache-l293) |
| Function | `GranitePrivate_SampleArray` | 308 | [go](#fn-graniteprivate-samplearray-l308) |
| Function | `GranitePrivate_SampleGradArray` | 319 | [go](#fn-graniteprivate-samplegradarray-l319) |
| Function | `GranitePrivate_SampleLevelArray` | 330 | [go](#fn-graniteprivate-samplelevelarray-l330) |
| Function | `GranitePrivate_Sample` | 341 | [go](#fn-graniteprivate-sample-l341) |
| Function | `GranitePrivate_SampleLevel` | 354 | [go](#fn-graniteprivate-samplelevel-l354) |
| Function | `GranitePrivate_SampleGrad` | 367 | [go](#fn-graniteprivate-samplegrad-l367) |
| Function | `GranitePrivate_Load` | 382 | [go](#fn-graniteprivate-load-l382) |
| Function | `GranitePrivate_SampleLevel_Translation` | 398 | [go](#fn-graniteprivate-samplelevel-translation-l398) |
| Function | `GranitePrivate_Saturate` | 411 | [go](#fn-graniteprivate-saturate-l411) |
| Function | `GranitePrivate_FloatAsUint` | 421 | [go](#fn-graniteprivate-floatasuint-l421) |
| Function | `GranitePrivate_Pow2` | 431 | [go](#fn-graniteprivate-pow2-l431) |
| Function | `GranitePrivate_RepeatUV` | 440 | [go](#fn-graniteprivate-repeatuv-l440) |
| Function | `GranitePrivate_UdimUV` | 445 | [go](#fn-graniteprivate-udimuv-l445) |
| Function | `GranitePrivate_ClampUV` | 450 | [go](#fn-graniteprivate-clampuv-l450) |
| Function | `GranitePrivate_MirrorUV` | 456 | [go](#fn-graniteprivate-mirroruv-l456) |
| Function | `Granite_DebugPackedTileId64` | 466 | [go](#fn-granite-debugpackedtileid64-l466) |
| Function | `Granite_UnpackNormal` | 491 | [go](#fn-granite-unpacknormal-l491) |
| Function | `Granite_UnpackNormal` | 499 | [go](#fn-granite-unpacknormal-l499) |
| Function | `Granite_ApplyResolutionOffset` | 505 | [go](#fn-granite-applyresolutionoffset-l505) |
| Function | `Granite_SetMaxAnisotropy` | 515 | [go](#fn-granite-setmaxanisotropy-l515) |
| Function | `Granite_ApplyResolutionOffset` | 522 | [go](#fn-granite-applyresolutionoffset-l522) |
| Function | `Granite_SetMaxAnisotropy` | 530 | [go](#fn-granite-setmaxanisotropy-l530) |
| Function | `Granite_Transform` | 536 | [go](#fn-granite-transform-l536) |
| Function | `Granite_MergeResolveOutputs` | 541 | [go](#fn-granite-mergeresolveoutputs-l541) |
| Function | `Granite_PackTileId` | 548 | [go](#fn-granite-packtileid-l548) |
| Function | `Granite_DitherResolveOutput` | 554 | [go](#fn-granite-ditherresolveoutput-l554) |
| Function | `if` | 565 | [go](#fn-if-l565) |
| Function | `if` | 590 | [go](#fn-if-l590) |
| Function | `GranitePrivate_CalcMiplevelAnisotropic` | 601 | [go](#fn-graniteprivate-calcmiplevelanisotropic-l601) |
| Function | `GranitePrivate_CalcMiplevelLinear` | 632 | [go](#fn-graniteprivate-calcmiplevellinear-l632) |
| Function | `GranitePrivate_PackTileId` | 652 | [go](#fn-graniteprivate-packtileid-l652) |
| Function | `GranitePrivate_UnpackTileId` | 688 | [go](#fn-graniteprivate-unpacktileid-l688) |
| Function | `GranitePrivate_TranslateCoord` | 706 | [go](#fn-graniteprivate-translatecoord-l706) |
| Function | `GranitePrivate_DrawDebugTiles` | 731 | [go](#fn-graniteprivate-drawdebugtiles-l731) |
| Function | `GranitePrivate_MakeResolveOutput` | 746 | [go](#fn-graniteprivate-makeresolveoutput-l746) |
| Function | `GranitePrivate_ResolverPixel` | 755 | [go](#fn-graniteprivate-resolverpixel-l755) |
| Function | `GranitePrivate_CalculateCubemapCoordinates` | 770 | [go](#fn-graniteprivate-calculatecubemapcoordinates-l770) |
| Function | `if` | 797 | [go](#fn-if-l797) |
| Function | `GranitePrivate_CalculateCubemapCoordinates` | 853 | [go](#fn-graniteprivate-calculatecubemapcoordinates-l853) |
| Function | `Granite_GetTextureDimensions` | 861 | [go](#fn-granite-gettexturedimensions-l861) |

## Definitions

<a id="mc-gra-hlsl-3-l2"></a>
### Macro: `GRA_HLSL_3`

- line: 2
- snippet: `#define GRA_HLSL_3 0`

<a id="mc-gra-hlsl-4-l6"></a>
### Macro: `GRA_HLSL_4`

- line: 6
- snippet: `#define GRA_HLSL_4 0`

<a id="mc-gra-hlsl-5-l10"></a>
### Macro: `GRA_HLSL_5`

- line: 10
- snippet: `#define GRA_HLSL_5 0`

<a id="mc-gra-glsl-120-l14"></a>
### Macro: `GRA_GLSL_120`

- line: 14
- snippet: `#define GRA_GLSL_120 0`

<a id="mc-gra-glsl-130-l18"></a>
### Macro: `GRA_GLSL_130`

- line: 18
- snippet: `#define GRA_GLSL_130 0`

<a id="mc-gra-glsl-330-l22"></a>
### Macro: `GRA_GLSL_330`

- line: 22
- snippet: `#define GRA_GLSL_330 0`

<a id="mc-gra-vertex-shader-l26"></a>
### Macro: `GRA_VERTEX_SHADER`

- line: 26
- snippet: `#define GRA_VERTEX_SHADER 0`

<a id="mc-gra-pixel-shader-l30"></a>
### Macro: `GRA_PIXEL_SHADER`

- line: 30
- snippet: `#define GRA_PIXEL_SHADER 0`

<a id="mc-gra-hq-cubemapping-l34"></a>
### Macro: `GRA_HQ_CUBEMAPPING`

- line: 34
- snippet: `#define GRA_HQ_CUBEMAPPING 0`

<a id="mc-gra-debug-tiles-l38"></a>
### Macro: `GRA_DEBUG_TILES`

- line: 38
- snippet: `#define GRA_DEBUG_TILES 0`

<a id="mc-gra-bgra-l42"></a>
### Macro: `GRA_BGRA`

- line: 42
- snippet: `#define GRA_BGRA 0`

<a id="mc-gra-row-major-l46"></a>
### Macro: `GRA_ROW_MAJOR`

- line: 46
- snippet: `#define GRA_ROW_MAJOR 1`

<a id="mc-gra-debug-l50"></a>
### Macro: `GRA_DEBUG`

- line: 50
- snippet: `#define GRA_DEBUG 1`

<a id="mc-gra-64bit-resolver-l54"></a>
### Macro: `GRA_64BIT_RESOLVER`

- line: 54
- snippet: `#define GRA_64BIT_RESOLVER 0`

<a id="mc-gra-rwtexture2d-scale-l58"></a>
### Macro: `GRA_RWTEXTURE2D_SCALE`

- line: 58
- snippet: `#define GRA_RWTEXTURE2D_SCALE 16`

<a id="mc-gra-disable-tex-load-l62"></a>
### Macro: `GRA_DISABLE_TEX_LOAD`

- line: 62
- snippet: `#define GRA_DISABLE_TEX_LOAD 0`

<a id="mc-gra-pack-resolve-output-l66"></a>
### Macro: `GRA_PACK_RESOLVE_OUTPUT`

- line: 66
- snippet: `#define GRA_PACK_RESOLVE_OUTPUT 1`

<a id="mc-gra-unorm-l71"></a>
### Macro: `GRA_UNORM`

- line: 71
- snippet: `#define GRA_UNORM`

<a id="mc-gra-unorm-l73"></a>
### Macro: `GRA_UNORM`

- line: 73
- snippet: `#define GRA_UNORM unorm`

<a id="mc-gra-texture-array-support-l78"></a>
### Macro: `GRA_TEXTURE_ARRAY_SUPPORT`

- line: 78
- snippet: `#define GRA_TEXTURE_ARRAY_SUPPORT 1`

<a id="mc-gra-texture-array-support-l80"></a>
### Macro: `GRA_TEXTURE_ARRAY_SUPPORT`

- line: 80
- snippet: `#define GRA_TEXTURE_ARRAY_SUPPORT 0`

<a id="mc-gra-hlsl-family-l84"></a>
### Macro: `GRA_HLSL_FAMILY`

- line: 84
- snippet: `#define GRA_HLSL_FAMILY ((GRA_HLSL_3 == 1) || (GRA_HLSL_5 == 1) || (GRA_HLSL_4 == 1))`

<a id="mc-gra-glsl-family-l85"></a>
### Macro: `GRA_GLSL_FAMILY`

- line: 85
- snippet: `#define GRA_GLSL_FAMILY ((GRA_GLSL_120 == 1) || (GRA_GLSL_130 == 1) || (GRA_GLSL_330 == 1))`

<a id="mc-gra-float2-l88"></a>
### Macro: `gra_Float2`

- line: 88
- snippet: `#define gra_Float2 float2`

<a id="mc-gra-float3-l89"></a>
### Macro: `gra_Float3`

- line: 89
- snippet: `#define gra_Float3 float3`

<a id="mc-gra-float4-l90"></a>
### Macro: `gra_Float4`

- line: 90
- snippet: `#define gra_Float4 float4`

<a id="mc-gra-int3-l91"></a>
### Macro: `gra_Int3`

- line: 91
- snippet: `#define gra_Int3 int3`

<a id="mc-gra-float4x4-l92"></a>
### Macro: `gra_Float4x4`

- line: 92
- snippet: `#define gra_Float4x4 float4x4`

<a id="mc-gra-unroll-l93"></a>
### Macro: `gra_Unroll`

- line: 93
- snippet: `#define gra_Unroll [unroll]`

<a id="mc-gra-branch-l94"></a>
### Macro: `gra_Branch`

- line: 94
- snippet: `#define gra_Branch [branch]`

<a id="mc-gra-float2-l99"></a>
### Macro: `gra_Float2`

- line: 99
- snippet: `#define gra_Float2 vec2`

<a id="mc-gra-float3-l100"></a>
### Macro: `gra_Float3`

- line: 100
- snippet: `#define gra_Float3 vec3`

<a id="mc-gra-float4-l101"></a>
### Macro: `gra_Float4`

- line: 101
- snippet: `#define gra_Float4 vec4`

<a id="mc-gra-int3-l102"></a>
### Macro: `gra_Int3`

- line: 102
- snippet: `#define gra_Int3 ivec3`

<a id="mc-gra-float4x4-l103"></a>
### Macro: `gra_Float4x4`

- line: 103
- snippet: `#define gra_Float4x4 mat4`

<a id="mc-gra-unroll-l104"></a>
### Macro: `gra_Unroll`

- line: 104
- snippet: `#define gra_Unroll`

<a id="mc-gra-branch-l105"></a>
### Macro: `gra_Branch`

- line: 105
- snippet: `#define gra_Branch`

<a id="mc-ddx-l107"></a>
### Macro: `ddx`

- line: 107
- snippet: `#define ddx`

<a id="mc-ddy-l108"></a>
### Macro: `ddy`

- line: 108
- snippet: `#define ddy`

<a id="mc-ddx-l110"></a>
### Macro: `ddx`

- line: 110
- snippet: `#define ddx dFdx`

<a id="mc-ddy-l111"></a>
### Macro: `ddy`

- line: 111
- snippet: `#define ddy dFdy`

<a id="mc-frac-l113"></a>
### Macro: `frac`

- line: 113
- snippet: `#define frac fract`

<a id="mc-lerp-l114"></a>
### Macro: `lerp`

- line: 114
- snippet: `#define lerp mix`

<a id="mc-fmod-l116"></a>
### Macro: `fmod`

- line: 116
- snippet: `#define fmod mod`

<a id="mc-gra-load-instr-l124"></a>
### Macro: `GRA_LOAD_INSTR`

- line: 124
- snippet: `#define GRA_LOAD_INSTR 1`

<a id="mc-gra-load-instr-l126"></a>
### Macro: `GRA_LOAD_INSTR`

- line: 126
- snippet: `#define GRA_LOAD_INSTR 0`

<a id="mc-gra-load-instr-l129"></a>
### Macro: `GRA_LOAD_INSTR`

- line: 129
- snippet: `#define GRA_LOAD_INSTR 0`

<a id="st-granitetranslationtexture-l136"></a>
### Struct: `GraniteTranslationTexture`

- line: 136
- snippet: `struct GraniteTranslationTexture`

<a id="st-granitecachetexture-l141"></a>
### Struct: `GraniteCacheTexture`

- line: 141
- snippet: `struct GraniteCacheTexture`

<a id="mc-granitetranslationtexture-l152"></a>
### Macro: `GraniteTranslationTexture`

- line: 152
- snippet: `#define GraniteTranslationTexture sampler2D`

<a id="mc-granitecachetexture-l155"></a>
### Macro: `GraniteCacheTexture`

- line: 155
- snippet: `#define GraniteCacheTexture sampler2DArray`

<a id="mc-granitecachetexture-l157"></a>
### Macro: `GraniteCacheTexture`

- line: 157
- snippet: `#define GraniteCacheTexture sampler2D`

<a id="st-granitestreamingtextureconstantbuffer-l168"></a>
### Struct: `GraniteStreamingTextureConstantBuffer`

- line: 168
- snippet: `struct GraniteStreamingTextureConstantBuffer`

<a id="mc-grstreamingtexturecbsize-l170"></a>
### Macro: `_grStreamingTextureCBSize`

- line: 170
- snippet: `#define _grStreamingTextureCBSize 2`

<a id="st-granitestreamingtexturecubeconstantbuffer-l178"></a>
### Struct: `GraniteStreamingTextureCubeConstantBuffer`

- line: 178
- snippet: `struct GraniteStreamingTextureCubeConstantBuffer`

<a id="mc-grstreamingtexturecubecbsize-l180"></a>
### Macro: `_grStreamingTextureCubeCBSize`

- line: 180
- snippet: `#define _grStreamingTextureCubeCBSize 6`

<a id="st-granitetilesetconstantbuffer-l188"></a>
### Struct: `GraniteTilesetConstantBuffer`

- line: 188
- snippet: `struct GraniteTilesetConstantBuffer`

<a id="mc-grtilesetcbsize-l190"></a>
### Macro: `_grTilesetCBSize`

- line: 190
- snippet: `#define _grTilesetCBSize 2`

<a id="st-graniteconstantbuffers-l197"></a>
### Struct: `GraniteConstantBuffers`

- line: 197
- snippet: `struct GraniteConstantBuffers`

<a id="st-granitecubeconstantbuffers-l206"></a>
### Struct: `GraniteCubeConstantBuffers`

- line: 206
- snippet: `struct GraniteCubeConstantBuffers`

<a id="st-granitelookupdata-l217"></a>
### Struct: `GraniteLookupData`

- line: 217
- snippet: `struct GraniteLookupData`

<a id="st-granitelodlookupdata-l226"></a>
### Struct: `GraniteLODLookupData`

- line: 226
- snippet: `struct GraniteLODLookupData`

<a id="mc-gra-tilesetbuffer-l242"></a>
### Macro: `gra_TilesetBuffer`

- line: 242
- snippet: `#define gra_TilesetBuffer grCB.tilesetBuffer`

<a id="mc-gra-tilesetbufferinternal-l243"></a>
### Macro: `gra_TilesetBufferInternal`

- line: 243
- snippet: `#define gra_TilesetBufferInternal  tsCB.data[0]`

<a id="mc-gra-tilesetcachebuffer-l244"></a>
### Macro: `gra_TilesetCacheBuffer`

- line: 244
- snippet: `#define gra_TilesetCacheBuffer  tsCB.data[1]`

<a id="mc-gra-streamingtexturecb-l246"></a>
### Macro: `gra_StreamingTextureCB`

- line: 246
- snippet: `#define gra_StreamingTextureCB grCB.streamingTextureBuffer`

<a id="mc-gra-streamingtexturecubecb-l247"></a>
### Macro: `gra_StreamingTextureCubeCB`

- line: 247
- snippet: `#define gra_StreamingTextureCubeCB grCB.streamingTextureCubeBuffer`

<a id="mc-gra-transform-l249"></a>
### Macro: `gra_Transform`

- line: 249
- snippet: `#define gra_Transform grCB.streamingTextureBuffer.data[0]`

<a id="mc-gra-cubetransform-l250"></a>
### Macro: `gra_CubeTransform`

- line: 250
- snippet: `#define gra_CubeTransform grCB.streamingTextureCubeBuffer.data`

<a id="mc-gra-streamingtexturetransform-l252"></a>
### Macro: `gra_StreamingTextureTransform`

- line: 252
- snippet: `#define gra_StreamingTextureTransform grSTCB.data[0]`

<a id="mc-gra-streamingtextureinfo-l253"></a>
### Macro: `gra_StreamingTextureInfo`

- line: 253
- snippet: `#define gra_StreamingTextureInfo grSTCB.data[1]`

<a id="mc-gra-numlevels-l255"></a>
### Macro: `gra_NumLevels`

- line: 255
- snippet: `#define gra_NumLevels gra_StreamingTextureInfo.x`

<a id="mc-gra-assetwidthrcp-l256"></a>
### Macro: `gra_AssetWidthRcp`

- line: 256
- snippet: `#define gra_AssetWidthRcp gra_StreamingTextureInfo.y`

<a id="mc-gra-assetheightrcp-l257"></a>
### Macro: `gra_AssetHeightRcp`

- line: 257
- snippet: `#define gra_AssetHeightRcp gra_StreamingTextureInfo.z`

<a id="mc-gra-translationtablebias-l261"></a>
### Macro: `gra_TranslationTableBias`

- line: 261
- snippet: `#define gra_TranslationTableBias            gra_TilesetBufferInternal[0][0]`

<a id="mc-gra-maxanisotropylog2-l262"></a>
### Macro: `gra_MaxAnisotropyLog2`

- line: 262
- snippet: `#define gra_MaxAnisotropyLog2               gra_TilesetBufferInternal[1][0]`

<a id="mc-gra-calcmipleveldeltascale-l263"></a>
### Macro: `gra_CalcMiplevelDeltaScale`

- line: 263
- snippet: `#define gra_CalcMiplevelDeltaScale      gra_Float2(gra_TilesetBufferInternal[2][0], gra_TilesetBufferInternal[3][0])`

<a id="mc-gra-calcmipleveldeltascalex-l264"></a>
### Macro: `gra_CalcMiplevelDeltaScaleX`

- line: 264
- snippet: `#define gra_CalcMiplevelDeltaScaleX     gra_TilesetBufferInternal[2][0]`

<a id="mc-gra-calcmipleveldeltascaley-l265"></a>
### Macro: `gra_CalcMiplevelDeltaScaleY`

- line: 265
- snippet: `#define gra_CalcMiplevelDeltaScaleY     gra_TilesetBufferInternal[3][0]`

<a id="mc-gra-lodbiaspow2-l266"></a>
### Macro: `gra_LodBiasPow2`

- line: 266
- snippet: `#define gra_LodBiasPow2                             gra_TilesetBufferInternal[0][1]`

<a id="mc-gra-trilinearoffset-l267"></a>
### Macro: `gra_TrilinearOffset`

- line: 267
- snippet: `#define gra_TrilinearOffset                         gra_TilesetBufferInternal[0][2]`

<a id="mc-gra-tilecontentintiles-l268"></a>
### Macro: `gra_TileContentInTiles`

- line: 268
- snippet: `#define gra_TileContentInTiles              gra_Float2(gra_TilesetBufferInternal[0][2], gra_TilesetBufferInternal[1][2])`

<a id="mc-gra-level0numtilesx-l269"></a>
### Macro: `gra_Level0NumTilesX`

- line: 269
- snippet: `#define gra_Level0NumTilesX                     gra_TilesetBufferInternal[0][3]`

<a id="mc-gra-numtilesyscale-l270"></a>
### Macro: `gra_NumTilesYScale`

- line: 270
- snippet: `#define gra_NumTilesYScale                      gra_TilesetBufferInternal[1][3]`

<a id="mc-gra-texturemagic-l271"></a>
### Macro: `gra_TextureMagic`

- line: 271
- snippet: `#define gra_TextureMagic                            gra_TilesetBufferInternal[2][3]`

<a id="mc-gra-textureid-l272"></a>
### Macro: `gra_TextureId`

- line: 272
- snippet: `#define gra_TextureId                               gra_TilesetBufferInternal[3][3]`

<a id="mc-gra-rcpcacheintiles-l274"></a>
### Macro: `gra_RcpCacheInTiles`

- line: 274
- snippet: `#define gra_RcpCacheInTiles(l)              gra_Float2(gra_TilesetCacheBuffer[0][l], gra_TilesetCacheBuffer[1][l])`

<a id="mc-gra-borderpixelsrcpcache-l275"></a>
### Macro: `gra_BorderPixelsRcpCache`

- line: 275
- snippet: `#define gra_BorderPixelsRcpCache(l)     gra_Float2(gra_TilesetCacheBuffer[2][l], gra_TilesetCacheBuffer[3][l])`

<a id="mc-gra-translationtablebias-l279"></a>
### Macro: `gra_TranslationTableBias`

- line: 279
- snippet: `#define gra_TranslationTableBias            gra_TilesetBufferInternal[0][0]`

<a id="mc-gra-maxanisotropylog2-l280"></a>
### Macro: `gra_MaxAnisotropyLog2`

- line: 280
- snippet: `#define gra_MaxAnisotropyLog2               gra_TilesetBufferInternal[0][1]`

<a id="mc-gra-calcmipleveldeltascale-l281"></a>
### Macro: `gra_CalcMiplevelDeltaScale`

- line: 281
- snippet: `#define gra_CalcMiplevelDeltaScale      gra_Float2(gra_TilesetBufferInternal[0][2], gra_TilesetBufferInternal[0][3])`

<a id="mc-gra-calcmipleveldeltascalex-l282"></a>
### Macro: `gra_CalcMiplevelDeltaScaleX`

- line: 282
- snippet: `#define gra_CalcMiplevelDeltaScaleX     gra_TilesetBufferInternal[0][2]`

<a id="mc-gra-calcmipleveldeltascaley-l283"></a>
### Macro: `gra_CalcMiplevelDeltaScaleY`

- line: 283
- snippet: `#define gra_CalcMiplevelDeltaScaleY     gra_TilesetBufferInternal[0][3]`

<a id="mc-gra-lodbiaspow2-l284"></a>
### Macro: `gra_LodBiasPow2`

- line: 284
- snippet: `#define gra_LodBiasPow2                             gra_TilesetBufferInternal[1][0]`

<a id="mc-gra-trilinearoffset-l285"></a>
### Macro: `gra_TrilinearOffset`

- line: 285
- snippet: `#define gra_TrilinearOffset                         gra_TilesetBufferInternal[2][0]`

<a id="mc-gra-tilecontentintiles-l286"></a>
### Macro: `gra_TileContentInTiles`

- line: 286
- snippet: `#define gra_TileContentInTiles              gra_Float2(gra_TilesetBufferInternal[2][0], gra_TilesetBufferInternal[2][1])`

<a id="mc-gra-level0numtilesx-l287"></a>
### Macro: `gra_Level0NumTilesX`

- line: 287
- snippet: `#define gra_Level0NumTilesX                     gra_TilesetBufferInternal[3][0]`

<a id="mc-gra-numtilesyscale-l288"></a>
### Macro: `gra_NumTilesYScale`

- line: 288
- snippet: `#define gra_NumTilesYScale                      gra_TilesetBufferInternal[3][1]`

<a id="mc-gra-texturemagic-l289"></a>
### Macro: `gra_TextureMagic`

- line: 289
- snippet: `#define gra_TextureMagic                            gra_TilesetBufferInternal[3][2]`

<a id="mc-gra-textureid-l290"></a>
### Macro: `gra_TextureId`

- line: 290
- snippet: `#define gra_TextureId                               gra_TilesetBufferInternal[3][3]`

<a id="mc-gra-rcpcacheintiles-l292"></a>
### Macro: `gra_RcpCacheInTiles`

- line: 292
- snippet: `#define gra_RcpCacheInTiles(l)              gra_Float2(gra_TilesetCacheBuffer[l][0], gra_TilesetCacheBuffer[l][1])`

<a id="mc-gra-borderpixelsrcpcache-l293"></a>
### Macro: `gra_BorderPixelsRcpCache`

- line: 293
- snippet: `#define gra_BorderPixelsRcpCache(l)     gra_Float2(gra_TilesetCacheBuffer[l][2], gra_TilesetCacheBuffer[l][3])`

<a id="fn-graniteprivate-samplearray-l308"></a>
### Function: `GranitePrivate_SampleArray`

- line: 308
- snippet: `gra_Float4 GranitePrivate_SampleArray(in GraniteCacheTexture tex, in gra_Float3 texCoord)`

<a id="fn-graniteprivate-samplegradarray-l319"></a>
### Function: `GranitePrivate_SampleGradArray`

- line: 319
- snippet: `gra_Float4 GranitePrivate_SampleGradArray(in GraniteCacheTexture tex, in gra_Float3 texCoord, in gra_Float2 dX, in gra_Float2 dY)`

<a id="fn-graniteprivate-samplelevelarray-l330"></a>
### Function: `GranitePrivate_SampleLevelArray`

- line: 330
- snippet: `gra_Float4 GranitePrivate_SampleLevelArray(in GraniteCacheTexture tex, in gra_Float3 texCoord, in float level)`

<a id="fn-graniteprivate-sample-l341"></a>
### Function: `GranitePrivate_Sample`

- line: 341
- snippet: `gra_Float4 GranitePrivate_Sample(in GraniteCacheTexture tex, in gra_Float2 texCoord)`

<a id="fn-graniteprivate-samplelevel-l354"></a>
### Function: `GranitePrivate_SampleLevel`

- line: 354
- snippet: `gra_Float4 GranitePrivate_SampleLevel(in GraniteCacheTexture tex, in gra_Float2 texCoord, in float level)`

<a id="fn-graniteprivate-samplegrad-l367"></a>
### Function: `GranitePrivate_SampleGrad`

- line: 367
- snippet: `gra_Float4 GranitePrivate_SampleGrad(in GraniteCacheTexture tex, in gra_Float2 texCoord, in gra_Float2 dX, in gra_Float2 dY)`

<a id="fn-graniteprivate-load-l382"></a>
### Function: `GranitePrivate_Load`

- line: 382
- snippet: `gra_Float4 GranitePrivate_Load(in GraniteTranslationTexture tex, in gra_Int3 location)`

<a id="fn-graniteprivate-samplelevel-translation-l398"></a>
### Function: `GranitePrivate_SampleLevel_Translation`

- line: 398
- snippet: `gra_Float4 GranitePrivate_SampleLevel_Translation(in GraniteTranslationTexture tex, in gra_Float2 texCoord, in float level)`

<a id="fn-graniteprivate-saturate-l411"></a>
### Function: `GranitePrivate_Saturate`

- line: 411
- snippet: `float GranitePrivate_Saturate(in float value)`

<a id="fn-graniteprivate-floatasuint-l421"></a>
### Function: `GranitePrivate_FloatAsUint`

- line: 421
- snippet: `uint GranitePrivate_FloatAsUint(float value)`

<a id="fn-graniteprivate-pow2-l431"></a>
### Function: `GranitePrivate_Pow2`

- line: 431
- snippet: `float GranitePrivate_Pow2(uint exponent)`

<a id="fn-graniteprivate-repeatuv-l440"></a>
### Function: `GranitePrivate_RepeatUV`

- line: 440
- snippet: `gra_Float2 GranitePrivate_RepeatUV(in gra_Float2 uv, in GraniteStreamingTextureConstantBuffer grSTCB)`

<a id="fn-graniteprivate-udimuv-l445"></a>
### Function: `GranitePrivate_UdimUV`

- line: 445
- snippet: `gra_Float2 GranitePrivate_UdimUV(in gra_Float2 uv, in GraniteStreamingTextureConstantBuffer grSTCB)`

<a id="fn-graniteprivate-clampuv-l450"></a>
### Function: `GranitePrivate_ClampUV`

- line: 450
- snippet: `gra_Float2 GranitePrivate_ClampUV(in gra_Float2 uv, in GraniteStreamingTextureConstantBuffer grSTCB)`

<a id="fn-graniteprivate-mirroruv-l456"></a>
### Function: `GranitePrivate_MirrorUV`

- line: 456
- snippet: `gra_Float2 GranitePrivate_MirrorUV(in gra_Float2 uv, in GraniteStreamingTextureConstantBuffer grSTCB)`

<a id="fn-granite-debugpackedtileid64-l466"></a>
### Function: `Granite_DebugPackedTileId64`

- line: 466
- snippet: `gra_Float4 Granite_DebugPackedTileId64(in gra_Float4 PackedTile)`

<a id="fn-granite-unpacknormal-l491"></a>
### Function: `Granite_UnpackNormal`

- line: 491
- snippet: `gra_Float3 Granite_UnpackNormal(in gra_Float4 PackedNormal, float scale)`

<a id="fn-granite-unpacknormal-l499"></a>
### Function: `Granite_UnpackNormal`

- line: 499
- snippet: `gra_Float3 Granite_UnpackNormal(in gra_Float4 PackedNormal)`

<a id="fn-granite-applyresolutionoffset-l505"></a>
### Function: `Granite_ApplyResolutionOffset`

- line: 505
- snippet: `GraniteTilesetConstantBuffer Granite_ApplyResolutionOffset(in GraniteTilesetConstantBuffer INtsCB, in float resolutionOffsetPow2)`

<a id="fn-granite-setmaxanisotropy-l515"></a>
### Function: `Granite_SetMaxAnisotropy`

- line: 515
- snippet: `GraniteTilesetConstantBuffer Granite_SetMaxAnisotropy(in GraniteTilesetConstantBuffer INtsCB, in float maxAnisotropyLog2)`

<a id="fn-granite-applyresolutionoffset-l522"></a>
### Function: `Granite_ApplyResolutionOffset`

- line: 522
- snippet: `void Granite_ApplyResolutionOffset(inout GraniteTilesetConstantBuffer tsCB, in float resolutionOffsetPow2)`

<a id="fn-granite-setmaxanisotropy-l530"></a>
### Function: `Granite_SetMaxAnisotropy`

- line: 530
- snippet: `void Granite_SetMaxAnisotropy(inout GraniteTilesetConstantBuffer tsCB, in float maxAnisotropyLog2)`

<a id="fn-granite-transform-l536"></a>
### Function: `Granite_Transform`

- line: 536
- snippet: `gra_Float2 Granite_Transform(in GraniteStreamingTextureConstantBuffer grSTCB, in gra_Float2 textureCoord)`

<a id="fn-granite-mergeresolveoutputs-l541"></a>
### Function: `Granite_MergeResolveOutputs`

- line: 541
- snippet: `gra_Float4 Granite_MergeResolveOutputs(in gra_Float4 resolve0, in gra_Float4 resolve1, in gra_Float2 pixelLocation)`

<a id="fn-granite-packtileid-l548"></a>
### Function: `Granite_PackTileId`

- line: 548
- snippet: `gra_Float4 Granite_PackTileId(in gra_Float4 unpackedTileID)`

<a id="fn-granite-ditherresolveoutput-l554"></a>
### Function: `Granite_DitherResolveOutput`

- line: 554
- snippet: `void Granite_DitherResolveOutput(in gra_Float4 resolve, in RWTexture2D<GRA_UNORM gra_Float4> resolveTexture, in gra_Float2 screenPos, in float alpha)`

<a id="fn-if-l565"></a>
### Function: `if`

- line: 565
- snippet: `else if (alpha != 1.0)`

<a id="fn-if-l590"></a>
### Function: `if`

- line: 590
- snippet: `gra_Branch if (dither)`

<a id="fn-graniteprivate-calcmiplevelanisotropic-l601"></a>
### Function: `GranitePrivate_CalcMiplevelAnisotropic`

- line: 601
- snippet: `float GranitePrivate_CalcMiplevelAnisotropic(in GraniteTilesetConstantBuffer tsCB, in GraniteStreamingTextureConstantBuffer grSTCB, in gra_Float2 ddxTc, in gra_Float2 ddyTc)`

<a id="fn-graniteprivate-calcmiplevellinear-l632"></a>
### Function: `GranitePrivate_CalcMiplevelLinear`

- line: 632
- snippet: `float GranitePrivate_CalcMiplevelLinear(in GraniteTilesetConstantBuffer tsCB, in GraniteStreamingTextureConstantBuffer grSTCB, in gra_Float2 ddxTc, in gra_Float2 ddyTc)`

<a id="fn-graniteprivate-packtileid-l652"></a>
### Function: `GranitePrivate_PackTileId`

- line: 652
- snippet: `gra_Float4 GranitePrivate_PackTileId(in gra_Float2 tileXY, in float level, in float textureID)`

<a id="fn-graniteprivate-unpacktileid-l688"></a>
### Function: `GranitePrivate_UnpackTileId`

- line: 688
- snippet: `gra_Float4 GranitePrivate_UnpackTileId(in gra_Float4 packedTile)`

<a id="fn-graniteprivate-translatecoord-l706"></a>
### Function: `GranitePrivate_TranslateCoord`

- line: 706
- snippet: `gra_Float3 GranitePrivate_TranslateCoord(in GraniteTilesetConstantBuffer tsCB, in gra_Float2 inputTexCoord, in gra_Float4 translationData, in int layer, out gra_Float2 numPagesOnLevel)`

<a id="fn-graniteprivate-drawdebugtiles-l731"></a>
### Function: `GranitePrivate_DrawDebugTiles`

- line: 731
- snippet: `gra_Float4 GranitePrivate_DrawDebugTiles(in gra_Float4 sourceColor, in gra_Float2 textureCoord, in gra_Float2 numPagesOnLevel)`

<a id="fn-graniteprivate-makeresolveoutput-l746"></a>
### Function: `GranitePrivate_MakeResolveOutput`

- line: 746
- snippet: `gra_Float4 GranitePrivate_MakeResolveOutput(in GraniteTilesetConstantBuffer tsCB, in gra_Float2 tileXY, in float level)`

<a id="fn-graniteprivate-resolverpixel-l755"></a>
### Function: `GranitePrivate_ResolverPixel`

- line: 755
- snippet: `gra_Float4 GranitePrivate_ResolverPixel(in GraniteTilesetConstantBuffer tsCB, in gra_Float2 inputTexCoord, in float LOD)`

<a id="fn-graniteprivate-calculatecubemapcoordinates-l770"></a>
### Function: `GranitePrivate_CalculateCubemapCoordinates`

- line: 770
- snippet: `void GranitePrivate_CalculateCubemapCoordinates(in gra_Float3 inputTexCoord, in gra_Float3 dVx, in gra_Float3 dVy, in GraniteStreamingTextureCubeConstantBuffer transforms, out int faceIdx, out gra_Float2 texCoord, out gra_Float2 dX, out gra_Float2 dY)`

<a id="fn-if-l797"></a>
### Function: `if`

- line: 797
- snippet: `else if (abs(inputTexCoord.y) >= abs(inputTexCoord.x))`

<a id="fn-graniteprivate-calculatecubemapcoordinates-l853"></a>
### Function: `GranitePrivate_CalculateCubemapCoordinates`

- line: 853
- snippet: `void GranitePrivate_CalculateCubemapCoordinates(in gra_Float3 inputTexCoord, in GraniteStreamingTextureCubeConstantBuffer transforms, out int faceIdx, out gra_Float2 texCoord, out gra_Float2 dX, out gra_Float2 dY)`

<a id="fn-granite-gettexturedimensions-l861"></a>
### Function: `Granite_GetTextureDimensions`

- line: 861
- snippet: `gra_Float2 Granite_GetTextureDimensions(in GraniteStreamingTextureConstantBuffer grSTCB)`

## Code

```hlsl
#ifndef GRA_HLSL_3
#define GRA_HLSL_3 0
#endif

#ifndef GRA_HLSL_4
#define GRA_HLSL_4 0
#endif

#ifndef GRA_HLSL_5
#define GRA_HLSL_5 0
#endif

#ifndef GRA_GLSL_120
#define GRA_GLSL_120 0
#endif

#ifndef GRA_GLSL_130
#define GRA_GLSL_130 0
#endif

#ifndef GRA_GLSL_330
#define GRA_GLSL_330 0
#endif

#ifndef GRA_VERTEX_SHADER
#define GRA_VERTEX_SHADER 0
#endif

#ifndef GRA_PIXEL_SHADER
#define GRA_PIXEL_SHADER 0
#endif

#ifndef GRA_HQ_CUBEMAPPING
#define GRA_HQ_CUBEMAPPING 0
#endif

#ifndef GRA_DEBUG_TILES
#define GRA_DEBUG_TILES 0
#endif

#ifndef GRA_BGRA
#define GRA_BGRA 0
#endif

#ifndef GRA_ROW_MAJOR
#define GRA_ROW_MAJOR 1
#endif

#ifndef GRA_DEBUG
#define GRA_DEBUG 1
#endif

#ifndef GRA_64BIT_RESOLVER
#define GRA_64BIT_RESOLVER 0
#endif

#ifndef GRA_RWTEXTURE2D_SCALE
#define GRA_RWTEXTURE2D_SCALE 16
#endif

#ifndef GRA_DISABLE_TEX_LOAD
#define GRA_DISABLE_TEX_LOAD 0
#endif

#ifndef GRA_PACK_RESOLVE_OUTPUT
#define GRA_PACK_RESOLVE_OUTPUT 1
#endif

// Temp workaround for some platforms's lack of unorm.
#ifdef GRA_NO_UNORM
    #define GRA_UNORM
#else
    #define GRA_UNORM unorm
#endif

#ifndef GRA_TEXTURE_ARRAY_SUPPORT
    #if (GRA_HLSL_5 == 1) || (GRA_HLSL_4 == 1) || (GRA_GLSL_330 == 1)
        #define GRA_TEXTURE_ARRAY_SUPPORT 1
    #else
        #define GRA_TEXTURE_ARRAY_SUPPORT 0
    #endif
#endif

#define GRA_HLSL_FAMILY ((GRA_HLSL_3 == 1) || (GRA_HLSL_5 == 1) || (GRA_HLSL_4 == 1))
#define GRA_GLSL_FAMILY ((GRA_GLSL_120 == 1) || (GRA_GLSL_130 == 1) || (GRA_GLSL_330 == 1))

#if GRA_HLSL_FAMILY
    #define gra_Float2 float2
    #define gra_Float3 float3
    #define gra_Float4 float4
    #define gra_Int3 int3
    #define gra_Float4x4 float4x4
    #define gra_Unroll [unroll]
    #define gra_Branch [branch]
#elif GRA_GLSL_FAMILY
    #if (GRA_VERTEX_SHADER == 0) && (GRA_PIXEL_SHADER ==0)
        #error GLSL requires knowledge of the shader stage! Neither GRA_VERTEX_SHADER or GRA_PIXEL_SHADER are defined!
    #else
        #define gra_Float2 vec2
        #define gra_Float3 vec3
        #define gra_Float4 vec4
        #define gra_Int3 ivec3
        #define gra_Float4x4 mat4
        #define gra_Unroll
        #define gra_Branch
        #if (GRA_VERTEX_SHADER == 1)
            #define ddx
            #define ddy
        #elif (GRA_PIXEL_SHADER == 1)
            #define ddx dFdx
            #define ddy dFdy
        #endif
        #define frac fract
        #define lerp mix
        /** This is not correct (http://stackoverflow.com/questions/7610631/glsl-mod-vs-hlsl-fmod) but it is for our case */
        #define fmod mod
    #endif
#else
    #error unknown shader architecture
#endif

#if (GRA_DISABLE_TEX_LOAD!=1)
    #if (GRA_HLSL_5 == 1) || (GRA_HLSL_4 == 1) || (GRA_GLSL_130 == 1) || (GRA_GLSL_330 == 1)
        #define GRA_LOAD_INSTR 1
    #else
        #define GRA_LOAD_INSTR 0
    #endif
#else
    #define GRA_LOAD_INSTR 0
#endif

/**
    a cross API texture handle
*/
#if (GRA_HLSL_5 == 1) || (GRA_HLSL_4 == 1)
    struct GraniteTranslationTexture
    {
        SamplerState Sampler;
        Texture2D Texture;
    };
    struct GraniteCacheTexture
    {
        SamplerState Sampler;

        #if GRA_TEXTURE_ARRAY_SUPPORT
            Texture2DArray TextureArray;
        #else
            Texture2D Texture;
        #endif
    };
#elif (GRA_HLSL_3 == 1) || (GRA_GLSL_120 == 1) || (GRA_GLSL_130 == 1) || (GRA_GLSL_330 == 1)
    #define GraniteTranslationTexture sampler2D

    #if GRA_TEXTURE_ARRAY_SUPPORT
        #define GraniteCacheTexture sampler2DArray
    #else
        #define GraniteCacheTexture sampler2D
    #endif

#else
    #error unknow shader archtecture
#endif

/**
        Struct defining the constant buffer for each streaming texture.
        Use IStreamingTexture::GetConstantBuffer to fill this struct.
*/
struct GraniteStreamingTextureConstantBuffer
{
    #define _grStreamingTextureCBSize 2
    gra_Float4 data[_grStreamingTextureCBSize];
};

/**
        Struct defining the constant buffer for each cube streaming texture.
        Use multiple calls to IStreamingTexture::GetConstantBuffer this struct (one call for each face).
    */
struct GraniteStreamingTextureCubeConstantBuffer
{
    #define _grStreamingTextureCubeCBSize 6
    GraniteStreamingTextureConstantBuffer data[_grStreamingTextureCubeCBSize];
};

/**
        Struct defining the constant buffer for each tileset.
        Use ITileSet::GetConstantBuffer to fill this struct.
*/
struct GraniteTilesetConstantBuffer
{
    #define _grTilesetCBSize 2
    gra_Float4x4 data[_grTilesetCBSize];
};

/**
        Utility struct used by the shaderlib to wrap up all required constant buffers needed to perform a VT lookup/sample.
    */
struct GraniteConstantBuffers
{
    GraniteTilesetConstantBuffer                        tilesetBuffer;
    GraniteStreamingTextureConstantBuffer   streamingTextureBuffer;
};

/**
        Utility struct used by the shaderlib to wrap up all required constant buffers needed to perform a Cube VT lookup/sample.
    */
struct GraniteCubeConstantBuffers
{
    GraniteTilesetConstantBuffer                                tilesetBuffer;
    GraniteStreamingTextureCubeConstantBuffer   streamingTextureCubeBuffer;
};

/**
    The Granite lookup data for the different sampling functions.
*/

// Granite lookup data for automatic mip level selecting sampling
struct GraniteLookupData
{
    gra_Float4 translationTableData;
    gra_Float2 textureCoordinates;
    gra_Float2 dX;
    gra_Float2 dY;
};

// Granite lookup data for explicit level-of-detail sampling
struct GraniteLODLookupData
{
    gra_Float4 translationTableData;
    gra_Float2 textureCoordinates;
    float cacheLevel;
};
//@IGNORE_END

// public interface

/*
    END OF PUBLIC INTERFACE
    Everything below this point should be treated as private to GraniteShaderLib.h
*/

//@INSERT_DEFINES
#define gra_TilesetBuffer grCB.tilesetBuffer
#define gra_TilesetBufferInternal  tsCB.data[0]
#define gra_TilesetCacheBuffer  tsCB.data[1]

#define gra_StreamingTextureCB grCB.streamingTextureBuffer
#define gra_StreamingTextureCubeCB grCB.streamingTextureCubeBuffer

#define gra_Transform grCB.streamingTextureBuffer.data[0]
#define gra_CubeTransform grCB.streamingTextureCubeBuffer.data

#define gra_StreamingTextureTransform grSTCB.data[0]
#define gra_StreamingTextureInfo grSTCB.data[1]

#define gra_NumLevels gra_StreamingTextureInfo.x
#define gra_AssetWidthRcp gra_StreamingTextureInfo.y
#define gra_AssetHeightRcp gra_StreamingTextureInfo.z

#if GRA_ROW_MAJOR == 1

    #define gra_TranslationTableBias            gra_TilesetBufferInternal[0][0]
    #define gra_MaxAnisotropyLog2               gra_TilesetBufferInternal[1][0]
    #define gra_CalcMiplevelDeltaScale      gra_Float2(gra_TilesetBufferInternal[2][0], gra_TilesetBufferInternal[3][0])
    #define gra_CalcMiplevelDeltaScaleX     gra_TilesetBufferInternal[2][0]
    #define gra_CalcMiplevelDeltaScaleY     gra_TilesetBufferInternal[3][0]
    #define gra_LodBiasPow2                             gra_TilesetBufferInternal[0][1]
    #define gra_TrilinearOffset                         gra_TilesetBufferInternal[0][2]
    #define gra_TileContentInTiles              gra_Float2(gra_TilesetBufferInternal[0][2], gra_TilesetBufferInternal[1][2])
    #define gra_Level0NumTilesX                     gra_TilesetBufferInternal[0][3]
    #define gra_NumTilesYScale                      gra_TilesetBufferInternal[1][3]
    #define gra_TextureMagic                            gra_TilesetBufferInternal[2][3]
    #define gra_TextureId                               gra_TilesetBufferInternal[3][3]

    #define gra_RcpCacheInTiles(l)              gra_Float2(gra_TilesetCacheBuffer[0][l], gra_TilesetCacheBuffer[1][l])
    #define gra_BorderPixelsRcpCache(l)     gra_Float2(gra_TilesetCacheBuffer[2][l], gra_TilesetCacheBuffer[3][l])

#else

    #define gra_TranslationTableBias            gra_TilesetBufferInternal[0][0]
    #define gra_MaxAnisotropyLog2               gra_TilesetBufferInternal[0][1]
    #define gra_CalcMiplevelDeltaScale      gra_Float2(gra_TilesetBufferInternal[0][2], gra_TilesetBufferInternal[0][3])
    #define gra_CalcMiplevelDeltaScaleX     gra_TilesetBufferInternal[0][2]
    #define gra_CalcMiplevelDeltaScaleY     gra_TilesetBufferInternal[0][3]
    #define gra_LodBiasPow2                             gra_TilesetBufferInternal[1][0]
    #define gra_TrilinearOffset                         gra_TilesetBufferInternal[2][0]
    #define gra_TileContentInTiles              gra_Float2(gra_TilesetBufferInternal[2][0], gra_TilesetBufferInternal[2][1])
    #define gra_Level0NumTilesX                     gra_TilesetBufferInternal[3][0]
    #define gra_NumTilesYScale                      gra_TilesetBufferInternal[3][1]
    #define gra_TextureMagic                            gra_TilesetBufferInternal[3][2]
    #define gra_TextureId                               gra_TilesetBufferInternal[3][3]

    #define gra_RcpCacheInTiles(l)              gra_Float2(gra_TilesetCacheBuffer[l][0], gra_TilesetCacheBuffer[l][1])
    #define gra_BorderPixelsRcpCache(l)     gra_Float2(gra_TilesetCacheBuffer[l][2], gra_TilesetCacheBuffer[l][3])

#endif

#if (GRA_GLSL_120==1)
    // Extension needed for texture2DLod
    //extension GL_ARB_shader_texture_lod : enable
    // Extensions needed fot texture2DGrad
    //extension GL_EXT_gpu_shader4 : enable
    // Extensions needed for bit manipulation
    //extension GL_ARB_shader_bit_encoding : enable
#endif


#if (GRA_TEXTURE_ARRAY_SUPPORT==1)
    gra_Float4 GranitePrivate_SampleArray(in GraniteCacheTexture tex, in gra_Float3 texCoord)
    {
    #if (GRA_HLSL_5 == 1) || (GRA_HLSL_4 == 1)
        return tex.TextureArray.Sample(tex.Sampler, texCoord);
    #elif (GRA_GLSL_330 == 1)
        return texture(tex, texCoord);
    #else
        #error using unsupported function
    #endif
    }

    gra_Float4 GranitePrivate_SampleGradArray(in GraniteCacheTexture tex, in gra_Float3 texCoord, in gra_Float2 dX, in gra_Float2 dY)
    {
    #if (GRA_HLSL_5 == 1) || (GRA_HLSL_4 == 1)
        return tex.TextureArray.SampleGrad(tex.Sampler,texCoord,dX,dY);
    #elif (GRA_GLSL_330 == 1)
        return textureGrad(tex, texCoord, dX, dY);
    #else
        #error using unsupported function
    #endif
    }

    gra_Float4 GranitePrivate_SampleLevelArray(in GraniteCacheTexture tex, in gra_Float3 texCoord, in float level)
    {
    #if (GRA_HLSL_5 == 1) || (GRA_HLSL_4 == 1)
        return tex.TextureArray.SampleLevel(tex.Sampler, texCoord, level);
    #elif (GRA_GLSL_330 == 1)
        return textureLod(tex, texCoord, level);
    #else
        #error using unsupported function
    #endif
    }
#else
    gra_Float4 GranitePrivate_Sample(in GraniteCacheTexture tex, in gra_Float2 texCoord)
    {
    #if (GRA_HLSL_5 == 1) || (GRA_HLSL_4 == 1)
        return tex.Texture.Sample(tex.Sampler,texCoord);
    #elif (GRA_HLSL_3 == 1)
        return tex2D(tex,texCoord);
    #elif (GRA_GLSL_120 == 1) || (GRA_GLSL_130 == 1)
        return texture2D(tex, texCoord);
    #elif (GRA_GLSL_330 == 1)
        return texture(tex, texCoord);
    #endif
    }

    gra_Float4 GranitePrivate_SampleLevel(in GraniteCacheTexture tex, in gra_Float2 texCoord, in float level)
    {
    #if (GRA_HLSL_5 == 1) || (GRA_HLSL_4 == 1)
        return tex.Texture.SampleLevel(tex.Sampler, texCoord, level);
    #elif (GRA_HLSL_3 == 1)
        return tex2Dlod(tex,gra_Float4(texCoord,0.0,level));
    #elif (GRA_GLSL_120 == 1)
        return texture2DLod(tex, texCoord, level);
    #elif (GRA_GLSL_130 == 1) || (GRA_GLSL_330 == 1)
        return textureLod(tex, texCoord, level);
    #endif
    }

    gra_Float4 GranitePrivate_SampleGrad(in GraniteCacheTexture tex, in gra_Float2 texCoord, in gra_Float2 dX, in gra_Float2 dY)
    {
    #if (GRA_HLSL_5 == 1) || (GRA_HLSL_4 == 1)
        return tex.Texture.SampleGrad(tex.Sampler,texCoord,dX,dY);
    #elif (GRA_HLSL_3 == 1)
        return tex2D(tex,texCoord,dX,dY);
    #elif (GRA_GLSL_120 == 1)
        return texture2DGrad(tex, texCoord, dX, dY);
    #elif (GRA_GLSL_130 == 1) || (GRA_GLSL_330 == 1)
        return textureGrad(tex, texCoord, dX, dY);
    #endif
    }
#endif //#if (GRA_TEXTURE_ARRAY_SUPPORT==1)

#if (GRA_LOAD_INSTR==1)
gra_Float4 GranitePrivate_Load(in GraniteTranslationTexture tex, in gra_Int3 location)
{
#if (GRA_HLSL_5 == 1) || (GRA_HLSL_4 == 1)
    return tex.Texture.Load(location);
#elif (GRA_GLSL_130 == 1) || (GRA_GLSL_330 == 1)
    return texelFetch(tex, location.xy, location.z);
#elif (GRA_HLSL_3 == 1) || (GRA_GLSL_120 == 1)
    #error using unsupported function
#endif
}
#endif

//work-around shader compiler bug
//compiler gets confused with GranitePrivate_SampleLevel taking a GraniteCacheTexture as argument when array support is disabled
//Without array support, GraniteCacheTexture and GraniteTranslationTexture are the same (but still different types!)
//compiler is confused (ERR_AMBIGUOUS_FUNCTION_CALL). Looks like somebody is over enthusiastic optimizing...
gra_Float4 GranitePrivate_SampleLevel_Translation(in GraniteTranslationTexture tex, in gra_Float2 texCoord, in float level)
{
#if (GRA_HLSL_5 == 1) || (GRA_HLSL_4 == 1)
    return tex.Texture.SampleLevel(tex.Sampler, texCoord, level);
#elif (GRA_HLSL_3 == 1)
    return tex2Dlod(tex,gra_Float4(texCoord,0.0,level));
#elif (GRA_GLSL_120 == 1)
    return texture2DLod(tex, texCoord, level);
#elif (GRA_GLSL_130 == 1) || (GRA_GLSL_330 == 1)
    return textureLod(tex, texCoord, level);
#endif
}

float GranitePrivate_Saturate(in float value)
{
#if GRA_HLSL_FAMILY
    return saturate(value);
#elif GRA_GLSL_FAMILY
    return clamp(value, 0.0f, 1.0f);
#endif
}

#if (GRA_HLSL_5 == 1) || (GRA_HLSL_4 == 1) || (GRA_GLSL_330 == 1)
uint GranitePrivate_FloatAsUint(float value)
{
#if (GRA_HLSL_5 == 1) || (GRA_HLSL_4 == 1)
    return asuint(value);
#elif (GRA_GLSL_330 == 1)
    return floatBitsToUint(value);
#endif
}
#endif

float GranitePrivate_Pow2(uint exponent)
{
#if GRA_HLSL_FAMILY
    return pow(2.0, exponent);
#else
    return pow(2.0, float(exponent));
#endif
}

gra_Float2 GranitePrivate_RepeatUV(in gra_Float2 uv, in GraniteStreamingTextureConstantBuffer grSTCB)
{
    return frac(uv);
}

gra_Float2 GranitePrivate_UdimUV(in gra_Float2 uv, in GraniteStreamingTextureConstantBuffer grSTCB)
{
    return uv;
}

gra_Float2 GranitePrivate_ClampUV(in gra_Float2 uv, in GraniteStreamingTextureConstantBuffer grSTCB)
{
  gra_Float2 epsilon2 = gra_Float2(gra_AssetWidthRcp, gra_AssetHeightRcp);
  return clamp(uv, epsilon2, gra_Float2(1,1) - epsilon2);
}

gra_Float2 GranitePrivate_MirrorUV(in gra_Float2 uv, in GraniteStreamingTextureConstantBuffer grSTCB)
{
    gra_Float2 t = frac(uv*0.5)*2.0;
    gra_Float2 l = gra_Float2(1.0,1.0);
    return l-abs(t-l);
}

// function definitons for private functions
gra_Float4 GranitePrivate_PackTileId(in gra_Float2 tileXY, in float level, in float textureID);

gra_Float4 Granite_DebugPackedTileId64(in gra_Float4 PackedTile)
{
#if GRA_64BIT_RESOLVER
    gra_Float4 output;

    const float scale = 1.0f / 65535.0f;
    gra_Float4 temp = PackedTile / scale;

    output.x = fmod(temp.x, 256.0f);
    output.y = floor(temp.x / 256.0f) + fmod(temp.y, 16.0f) * 16.0f;
    output.z = floor(temp.y / 16.0f);
    output.w = temp.z + temp.a * 16.0f;

    return gra_Float4
    (
        (float)output.x / 255.0f,
        (float)output.y / 255.0f,
        (float)output.z / 255.0f,
        (float)output.w / 255.0f
    );
#else
    return PackedTile;
#endif
}

gra_Float3 Granite_UnpackNormal(in gra_Float4 PackedNormal, float scale)
{
    gra_Float2 reconstructed = gra_Float2(PackedNormal.x * PackedNormal.a, PackedNormal.y) * 2.0f - 1.0f;
    reconstructed *= scale;
    float z = sqrt(1.0f - GranitePrivate_Saturate(dot(reconstructed, reconstructed)));
    return gra_Float3(reconstructed, z);
}

gra_Float3 Granite_UnpackNormal(in gra_Float4 PackedNormal)
{
    return Granite_UnpackNormal(PackedNormal, 1.0);
}

#if GRA_HLSL_FAMILY
GraniteTilesetConstantBuffer Granite_ApplyResolutionOffset(in GraniteTilesetConstantBuffer INtsCB, in float resolutionOffsetPow2)
{
    GraniteTilesetConstantBuffer tsCB = INtsCB;
    gra_LodBiasPow2 *= resolutionOffsetPow2;
    //resolutionOffsetPow2 *= resolutionOffsetPow2; //Square it before multiplying it in below
    gra_CalcMiplevelDeltaScaleX *= resolutionOffsetPow2;
    gra_CalcMiplevelDeltaScaleY *= resolutionOffsetPow2;
    return tsCB;
}

GraniteTilesetConstantBuffer Granite_SetMaxAnisotropy(in GraniteTilesetConstantBuffer INtsCB, in float maxAnisotropyLog2)
{
    GraniteTilesetConstantBuffer tsCB = INtsCB;
    gra_MaxAnisotropyLog2 = min(gra_MaxAnisotropyLog2, maxAnisotropyLog2);
    return tsCB;
}
#else
void Granite_ApplyResolutionOffset(inout GraniteTilesetConstantBuffer tsCB, in float resolutionOffsetPow2)
{
    gra_LodBiasPow2 *= resolutionOffsetPow2;
    //resolutionOffsetPow2 *= resolutionOffsetPow2; //Square it before multiplying it in below
    gra_CalcMiplevelDeltaScaleX *= resolutionOffsetPow2;
    gra_CalcMiplevelDeltaScaleY *= resolutionOffsetPow2;
}

void Granite_SetMaxAnisotropy(inout GraniteTilesetConstantBuffer tsCB, in float maxAnisotropyLog2)
{
    gra_MaxAnisotropyLog2 = min(gra_MaxAnisotropyLog2, maxAnisotropyLog2);
}
#endif

gra_Float2 Granite_Transform(in GraniteStreamingTextureConstantBuffer grSTCB, in gra_Float2 textureCoord)
{
    return textureCoord * gra_StreamingTextureTransform.zw  + gra_StreamingTextureTransform.xy;
}

gra_Float4 Granite_MergeResolveOutputs(in gra_Float4 resolve0, in gra_Float4 resolve1, in gra_Float2 pixelLocation)
{
    gra_Float2 screenPos = frac(pixelLocation * 0.5f);
    bool dither = (screenPos.x != screenPos.y);
    return (dither) ? resolve0 : resolve1;
}

gra_Float4 Granite_PackTileId(in gra_Float4 unpackedTileID)
{
    return GranitePrivate_PackTileId(unpackedTileID.xy, unpackedTileID.z, unpackedTileID.w);
}

#if (GRA_HLSL_5 == 1)
void Granite_DitherResolveOutput(in gra_Float4 resolve, in RWTexture2D<GRA_UNORM gra_Float4> resolveTexture, in gra_Float2 screenPos, in float alpha)
{
    const uint2 pixelPos = int2(screenPos);
    const uint2 pixelLocation = pixelPos % GRA_RWTEXTURE2D_SCALE;
    bool dither = (pixelLocation.x  == 0) && (pixelLocation.y  == 0);
    uint2 writePos = pixelPos / GRA_RWTEXTURE2D_SCALE;

    if ( alpha == 0 )
    {
        dither = false;
    }
    else if (alpha != 1.0)
    {
        // Do a 4x4 dither patern so alternating pixels resolve to the first or the second texture
        gra_Float2 pixelLocationAlpha = frac(screenPos * 0.25f); // We don't scale after the frac so this will give coords 0, 0.25, 0.5, 0.75
        int pixelId = (int)(pixelLocationAlpha.y * 16 + pixelLocationAlpha.x * 4); //faster as a dot2 ?

        // Clamp
        // This ensures that for example alpha=0.95 still resolves some tiles of the surfaces behind it
        // and alpha=0.05 still resolves some tiles of this surface
        alpha = min(max(alpha, 0.0625), 0.9375);

        // Modern hardware supports array indexing with per pixel varying indexes
        // on old hardware this will be expanded to a conditional tree by the compiler
        const float thresholdMaxtrix[16] = {    1.0f / 17.0f, 9.0f / 17.0f, 3.0f / 17.0f, 11.0f / 17.0f,
                                                    13.0f / 17.0f,  5.0f / 17.0f, 15.0f / 17.0f, 7.0f / 17.0f,
                                                    4.0f / 17.0f, 12.0f / 17.0f, 2.0f / 17.0f, 10.0f / 17.0f,
                                                    16.0f / 17.0f, 8.0f / 17.0f, 14.0f / 17.0f, 6.0f / 17.0f};
        float threshold = thresholdMaxtrix[pixelId];

        if (alpha < threshold)
        {
            dither = false;
        }
    }

    gra_Branch if (dither)
    {
#if (GRA_PACK_RESOLVE_OUTPUT==0)
        resolveTexture[writePos] = Granite_PackTileId(resolve);
#else
        resolveTexture[writePos] = resolve;
#endif
    }
}
#endif

float GranitePrivate_CalcMiplevelAnisotropic(in GraniteTilesetConstantBuffer tsCB, in GraniteStreamingTextureConstantBuffer grSTCB, in gra_Float2 ddxTc, in gra_Float2 ddyTc)
{
    // Calculate the required mipmap level, this uses a similar
    // formula as the GL spec.
    // To reduce sqrt's and log2's we do some stuff in squared space here and further below in log space
    // i.e. we wait with the sqrt untill we can do it for 'free' later during the log2

  ddxTc *= gra_CalcMiplevelDeltaScale;
  ddyTc *= gra_CalcMiplevelDeltaScale;

  float lenDxSqr = dot(ddxTc, ddxTc);
    float lenDySqr = dot(ddyTc, ddyTc);
    float dMaxSqr = max(lenDxSqr, lenDySqr);
    float dMinSqr = min(lenDxSqr, lenDySqr);

    // Calculate mipmap levels directly from sqared distances. This uses log2(sqrt(x)) = 0.5 * log2(x) to save some sqrt's
    float maxLevel = 0.5 * log2( dMaxSqr );
    float minLevel = 0.5 * log2( dMinSqr );

    // Calculate the log2 of the anisotropy and clamp it by the max supported. This uses log2(a/b) = log2(a)-log2(b) and min(log(a),log(b)) = log(min(a,b))
    float anisoLog2 = maxLevel - minLevel;
    anisoLog2 = min( anisoLog2, gra_MaxAnisotropyLog2 );

    // Adjust for anisotropy & clamp to level 0
    float result = max(maxLevel - anisoLog2 - 0.5f, 0.0f); //Subtract 0.5 to compensate for trilinear mipmapping

    // Added clamping to avoid "hot pink" on small tilesets that try to sample past the 1x1 tile miplevel
    // This happens if you for example import a relatively small texture and zoom out
    return min(result, gra_NumLevels);
}

float GranitePrivate_CalcMiplevelLinear(in  GraniteTilesetConstantBuffer tsCB, in GraniteStreamingTextureConstantBuffer grSTCB, in gra_Float2 ddxTc, in gra_Float2 ddyTc)
{
    // Calculate the required mipmap level, this uses a similar
    // formula as the GL spec.
    // To reduce sqrt's and log2's we do some stuff in squared space here and further below in log space
    // i.e. we wait with the sqrt untill we can do it for 'free' later during the log2

  ddxTc *= gra_CalcMiplevelDeltaScale;
  ddyTc *= gra_CalcMiplevelDeltaScale;

    float lenDxSqr = dot(ddxTc, ddxTc);
    float lenDySqr = dot(ddyTc, ddyTc);
    float dMaxSqr = max(lenDxSqr, lenDySqr);

    // Calculate mipmap levels directly from squared distances. This uses log2(sqrt(x)) = 0.5 * log2(x) to save some sqrt's
    float maxLevel = 0.5 * log2(dMaxSqr) - 0.5f;  //Subtract 0.5 to compensate for trilinear mipmapping

    return clamp(maxLevel, 0.0f, gra_NumLevels);
}

gra_Float4 GranitePrivate_PackTileId(in gra_Float2 tileXY, in float level, in float textureID)
{
#if GRA_64BIT_RESOLVER == 0
    gra_Float4 resultBits;

    resultBits.x = fmod(tileXY.x, 256.0f);
    resultBits.y = floor(tileXY.x / 256.0f) + fmod(tileXY.y, 32.0f) * 8.0f;
    resultBits.z = floor(tileXY.y / 32.0f) + fmod(level, 4.0f) * 64.0f;
    resultBits.w = floor(level / 4.0f) + textureID * 4.0f;

    const float scale = 1.0f / 255.0f;

#if GRA_BGRA == 0
    return scale * gra_Float4
    (
        float(resultBits.x),
        float(resultBits.y),
        float(resultBits.z),
        float(resultBits.w)
    );
#else
    return scale * gra_Float4
    (
        float(resultBits.z),
        float(resultBits.y),
        float(resultBits.x),
        float(resultBits.w)
    );
#endif
#else
    const float scale = 1.0f / 65535.0f;
    return gra_Float4(tileXY.x, tileXY.y, level, textureID) * scale;
#endif

}

gra_Float4 GranitePrivate_UnpackTileId(in gra_Float4 packedTile)
{
    gra_Float4 swiz;
#if GRA_BGRA == 0
    swiz = packedTile;
#else
    swiz = packedTile.zyxw;
#endif
    swiz *= 255.0f;

    float tileX = swiz.x + fmod(swiz.y, 16.0f) * 256.0f;
    float tileY = floor(swiz.y / 16.0f) + swiz.z * 16.0f;
    float level = fmod(swiz.w, 16.0f);
    float tex   = floor(swiz.w /  16.0f);

    return gra_Float4(tileX, tileY, level, tex);
}

gra_Float3 GranitePrivate_TranslateCoord(in GraniteTilesetConstantBuffer tsCB, in gra_Float2 inputTexCoord, in gra_Float4 translationData, in int layer, out gra_Float2 numPagesOnLevel)
{
    // The translation table contains uint32_t values so we have to get to the individual bits of the float data
    uint data = GranitePrivate_FloatAsUint(translationData[layer]);

    // Slice Index: 7 bits, Cache X: 10 bits, Cache Y: 10 bits, Tile Level: 4 bits
    uint slice  = (data >> 24u) & 0x7Fu;
    uint cacheX = (data >> 14u) & 0x3FFu;
    uint cacheY = (data >> 4u) & 0x3FFu;
    uint revLevel = data & 0xFu;

    gra_Float2 numTilesOnLevel;
    numTilesOnLevel.x = GranitePrivate_Pow2(revLevel);
    numTilesOnLevel.y = numTilesOnLevel.x * gra_NumTilesYScale;

    gra_Float2 tileTexCoord = frac(inputTexCoord * numTilesOnLevel);

    gra_Float2 tileTexCoordCache = tileTexCoord * gra_TileContentInTiles + gra_Float2(cacheX, cacheY);
    gra_Float3 final = gra_Float3(tileTexCoordCache * gra_RcpCacheInTiles(layer) + gra_BorderPixelsRcpCache(layer), slice);

    numPagesOnLevel = numTilesOnLevel * gra_TileContentInTiles * gra_RcpCacheInTiles(layer);

    return final;
}

gra_Float4 GranitePrivate_DrawDebugTiles(in gra_Float4 sourceColor, in gra_Float2 textureCoord, in gra_Float2 numPagesOnLevel)
{
    // Calculate the border values
    gra_Float2 cacheOffs = frac(textureCoord * numPagesOnLevel);
    float borderTemp = max(cacheOffs.x, 1.0-cacheOffs.x);
    borderTemp = max(max(cacheOffs.y, 1.0-cacheOffs.y), borderTemp);
    float border = smoothstep(0.98, 0.99, borderTemp);

    // White
    gra_Float4 borderColor = gra_Float4(1,1,1,1);

    //Lerp it over the source color
    return lerp(sourceColor, borderColor, border);
}

gra_Float4 GranitePrivate_MakeResolveOutput(in GraniteTilesetConstantBuffer tsCB, in gra_Float2 tileXY, in float level)
{
#if GRA_PACK_RESOLVE_OUTPUT
    return GranitePrivate_PackTileId(tileXY, level, gra_TextureId);
#else
    return gra_Float4(tileXY, level, gra_TextureId);
#endif
}

gra_Float4 GranitePrivate_ResolverPixel(in GraniteTilesetConstantBuffer tsCB, in gra_Float2 inputTexCoord, in float LOD)
{
    float level = floor(LOD + 0.5f);

    // Number of tiles on level zero
    gra_Float2 level0NumTiles;
    level0NumTiles.x = gra_Level0NumTilesX;
    level0NumTiles.y = gra_Level0NumTilesX * gra_NumTilesYScale;

    // Calculate xy of the tiles to load
    gra_Float2 virtualTilesUv = floor(inputTexCoord * level0NumTiles * pow(0.5, level));

    return GranitePrivate_MakeResolveOutput(tsCB, virtualTilesUv, level);
}

void GranitePrivate_CalculateCubemapCoordinates(in gra_Float3 inputTexCoord, in gra_Float3 dVx, in gra_Float3 dVy, in GraniteStreamingTextureCubeConstantBuffer transforms, out int faceIdx, out gra_Float2 texCoord, out gra_Float2 dX, out gra_Float2 dY)
{
    gra_Float2 contTexCoord;
    gra_Float3 derivX;
    gra_Float3 derivY;

    float majorAxis;
    if (abs(inputTexCoord.z) >= abs(inputTexCoord.x) && abs(inputTexCoord.z) >= abs(inputTexCoord.y))
    {
        // Z major axis
        if(inputTexCoord.z < 0.0)
        {
            faceIdx = 5;
            texCoord.x = -inputTexCoord.x;
        }
        else
        {
            faceIdx = 4;
            texCoord.x = inputTexCoord.x;
        }
        texCoord.y = -inputTexCoord.y;
        majorAxis = inputTexCoord.z;

        contTexCoord = gra_Float2(inputTexCoord.x, inputTexCoord.y);
        derivX = gra_Float3(dVx.x, dVx.y, dVx.z);
        derivY = gra_Float3(dVy.x, dVy.y, dVy.z);
    }
    else if (abs(inputTexCoord.y) >= abs(inputTexCoord.x))
    {
        // Y major axis
        if(inputTexCoord.y < 0.0)
        {
            faceIdx = 3;
            texCoord.y = -inputTexCoord.z;
        }
        else
        {
            faceIdx = 2;
            texCoord.y = inputTexCoord.z;
        }
        texCoord.x = inputTexCoord.x;
        majorAxis = inputTexCoord.y;

        contTexCoord = gra_Float2(inputTexCoord.x, inputTexCoord.z);
        derivX = gra_Float3(dVx.x, dVx.z, dVx.y);
        derivY = gra_Float3(dVy.x, dVy.z, dVy.y);
    }
    else
    {
        // X major axis
        if(inputTexCoord.x < 0.0)
        {
            faceIdx = 1;
            texCoord.x = inputTexCoord.z;
        }
        else
        {
            faceIdx = 0;
            texCoord.x = -inputTexCoord.z;
        }
        texCoord.y = -inputTexCoord.y;
        majorAxis = inputTexCoord.x;

        contTexCoord = gra_Float2(inputTexCoord.z, inputTexCoord.y);
        derivX = gra_Float3(dVx.z, dVx.y, dVx.x);
        derivY = gra_Float3(dVy.z, dVy.y, dVy.x);
    }
    texCoord = (texCoord + majorAxis) / (2.0 * abs(majorAxis));

#if GRA_HQ_CUBEMAPPING
    dX = /*contTexCoord **/ ((contTexCoord + derivX.xy) / ( 2.0 * (majorAxis + derivX.z)) - (contTexCoord / (2.0 * majorAxis)));
    dY = /*contTexCoord **/ ((contTexCoord + derivY.xy) / ( 2.0 * (majorAxis + derivY.z)) - (contTexCoord / (2.0 * majorAxis)));
#else
    dX = ((/*contTexCoord **/ derivX.xy) / (2.0 * abs(majorAxis)));
    dY = ((/*contTexCoord **/ derivY.xy) / (2.0 * abs(majorAxis)));
#endif

    // Now scale the derivatives with the texture transform scale
    dX *= transforms.data[faceIdx].data[0].zw;
    dY *= transforms.data[faceIdx].data[0].zw;
}

// Auto-level
void GranitePrivate_CalculateCubemapCoordinates(in gra_Float3 inputTexCoord, in GraniteStreamingTextureCubeConstantBuffer transforms, out int faceIdx, out gra_Float2 texCoord, out gra_Float2 dX, out gra_Float2 dY)
{
    gra_Float3 dVx = ddx(inputTexCoord);
    gra_Float3 dVy = ddy(inputTexCoord);

    GranitePrivate_CalculateCubemapCoordinates(inputTexCoord, dVx, dVy, transforms, faceIdx, texCoord, dX, dY);
}

gra_Float2 Granite_GetTextureDimensions(in GraniteStreamingTextureConstantBuffer grSTCB)
{
    return gra_Float2(1.0 / gra_AssetWidthRcp, 1.0 / gra_AssetHeightRcp); //TODO(ddebaets) use HLSL rcp here
}
```
