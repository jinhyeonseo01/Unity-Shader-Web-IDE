---
title: "Shader Viewer - <CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/GraniteShaderLibBase.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 865
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- include 인덱스: [symbols/includes.md](../../../symbols/includes.md)
- compute 파일 인덱스: [symbols/compute-files.md](../../../symbols/compute-files.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Index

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

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/GraniteShaderLibBase.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/GraniteShaderLibBase.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-gra-hlsl-3-l2"></a>
<a id="mc-gra-hlsl-4-l6"></a>
<a id="mc-gra-hlsl-5-l10"></a>
<a id="mc-gra-glsl-120-l14"></a>
<a id="mc-gra-glsl-130-l18"></a>
<a id="mc-gra-glsl-330-l22"></a>
<a id="mc-gra-vertex-shader-l26"></a>
<a id="mc-gra-pixel-shader-l30"></a>
<a id="mc-gra-hq-cubemapping-l34"></a>
<a id="mc-gra-debug-tiles-l38"></a>
<a id="mc-gra-bgra-l42"></a>
<a id="mc-gra-row-major-l46"></a>
<a id="mc-gra-debug-l50"></a>
<a id="mc-gra-64bit-resolver-l54"></a>
<a id="mc-gra-rwtexture2d-scale-l58"></a>
<a id="mc-gra-disable-tex-load-l62"></a>
<a id="mc-gra-pack-resolve-output-l66"></a>
<a id="mc-gra-unorm-l71"></a>
<a id="mc-gra-unorm-l73"></a>
<a id="mc-gra-texture-array-support-l78"></a>
<a id="mc-gra-texture-array-support-l80"></a>
<a id="mc-gra-hlsl-family-l84"></a>
<a id="mc-gra-glsl-family-l85"></a>
<a id="mc-gra-float2-l88"></a>
<a id="mc-gra-float3-l89"></a>
<a id="mc-gra-float4-l90"></a>
<a id="mc-gra-int3-l91"></a>
<a id="mc-gra-float4x4-l92"></a>
<a id="mc-gra-unroll-l93"></a>
<a id="mc-gra-branch-l94"></a>
<a id="mc-gra-float2-l99"></a>
<a id="mc-gra-float3-l100"></a>
<a id="mc-gra-float4-l101"></a>
<a id="mc-gra-int3-l102"></a>
<a id="mc-gra-float4x4-l103"></a>
<a id="mc-gra-unroll-l104"></a>
<a id="mc-gra-branch-l105"></a>
<a id="mc-ddx-l107"></a>
<a id="mc-ddy-l108"></a>
<a id="mc-ddx-l110"></a>
<a id="mc-ddy-l111"></a>
<a id="mc-frac-l113"></a>
<a id="mc-lerp-l114"></a>
<a id="mc-fmod-l116"></a>
<a id="mc-gra-load-instr-l124"></a>
<a id="mc-gra-load-instr-l126"></a>
<a id="mc-gra-load-instr-l129"></a>
<a id="st-granitetranslationtexture-l136"></a>
<a id="st-granitecachetexture-l141"></a>
<a id="mc-granitetranslationtexture-l152"></a>
<a id="mc-granitecachetexture-l155"></a>
<a id="mc-granitecachetexture-l157"></a>
<a id="st-granitestreamingtextureconstantbuffer-l168"></a>
<a id="mc-grstreamingtexturecbsize-l170"></a>
<a id="st-granitestreamingtexturecubeconstantbuffer-l178"></a>
<a id="mc-grstreamingtexturecubecbsize-l180"></a>
<a id="st-granitetilesetconstantbuffer-l188"></a>
<a id="mc-grtilesetcbsize-l190"></a>
<a id="st-graniteconstantbuffers-l197"></a>
<a id="st-granitecubeconstantbuffers-l206"></a>
<a id="st-granitelookupdata-l217"></a>
<a id="st-granitelodlookupdata-l226"></a>
<a id="mc-gra-tilesetbuffer-l242"></a>
<a id="mc-gra-tilesetbufferinternal-l243"></a>
<a id="mc-gra-tilesetcachebuffer-l244"></a>
<a id="mc-gra-streamingtexturecb-l246"></a>
<a id="mc-gra-streamingtexturecubecb-l247"></a>
<a id="mc-gra-transform-l249"></a>
<a id="mc-gra-cubetransform-l250"></a>
<a id="mc-gra-streamingtexturetransform-l252"></a>
<a id="mc-gra-streamingtextureinfo-l253"></a>
<a id="mc-gra-numlevels-l255"></a>
<a id="mc-gra-assetwidthrcp-l256"></a>
<a id="mc-gra-assetheightrcp-l257"></a>
<a id="mc-gra-translationtablebias-l261"></a>
<a id="mc-gra-maxanisotropylog2-l262"></a>
<a id="mc-gra-calcmipleveldeltascale-l263"></a>
<a id="mc-gra-calcmipleveldeltascalex-l264"></a>
<a id="mc-gra-calcmipleveldeltascaley-l265"></a>
<a id="mc-gra-lodbiaspow2-l266"></a>
<a id="mc-gra-trilinearoffset-l267"></a>
<a id="mc-gra-tilecontentintiles-l268"></a>
<a id="mc-gra-level0numtilesx-l269"></a>
<a id="mc-gra-numtilesyscale-l270"></a>
<a id="mc-gra-texturemagic-l271"></a>
<a id="mc-gra-textureid-l272"></a>
<a id="mc-gra-rcpcacheintiles-l274"></a>
<a id="mc-gra-borderpixelsrcpcache-l275"></a>
<a id="mc-gra-translationtablebias-l279"></a>
<a id="mc-gra-maxanisotropylog2-l280"></a>
<a id="mc-gra-calcmipleveldeltascale-l281"></a>
<a id="mc-gra-calcmipleveldeltascalex-l282"></a>
<a id="mc-gra-calcmipleveldeltascaley-l283"></a>
<a id="mc-gra-lodbiaspow2-l284"></a>
<a id="mc-gra-trilinearoffset-l285"></a>
<a id="mc-gra-tilecontentintiles-l286"></a>
<a id="mc-gra-level0numtilesx-l287"></a>
<a id="mc-gra-numtilesyscale-l288"></a>
<a id="mc-gra-texturemagic-l289"></a>
<a id="mc-gra-textureid-l290"></a>
<a id="mc-gra-rcpcacheintiles-l292"></a>
<a id="mc-gra-borderpixelsrcpcache-l293"></a>
<a id="fn-graniteprivate-samplearray-l308"></a>
<a id="fn-graniteprivate-samplegradarray-l319"></a>
<a id="fn-graniteprivate-samplelevelarray-l330"></a>
<a id="fn-graniteprivate-sample-l341"></a>
<a id="fn-graniteprivate-samplelevel-l354"></a>
<a id="fn-graniteprivate-samplegrad-l367"></a>
<a id="fn-graniteprivate-load-l382"></a>
<a id="fn-graniteprivate-samplelevel-translation-l398"></a>
<a id="fn-graniteprivate-saturate-l411"></a>
<a id="fn-graniteprivate-floatasuint-l421"></a>
<a id="fn-graniteprivate-pow2-l431"></a>
<a id="fn-graniteprivate-repeatuv-l440"></a>
<a id="fn-graniteprivate-udimuv-l445"></a>
<a id="fn-graniteprivate-clampuv-l450"></a>
<a id="fn-graniteprivate-mirroruv-l456"></a>
<a id="fn-granite-debugpackedtileid64-l466"></a>
<a id="fn-granite-unpacknormal-l491"></a>
<a id="fn-granite-unpacknormal-l499"></a>
<a id="fn-granite-applyresolutionoffset-l505"></a>
<a id="fn-granite-setmaxanisotropy-l515"></a>
<a id="fn-granite-applyresolutionoffset-l522"></a>
<a id="fn-granite-setmaxanisotropy-l530"></a>
<a id="fn-granite-transform-l536"></a>
<a id="fn-granite-mergeresolveoutputs-l541"></a>
<a id="fn-granite-packtileid-l548"></a>
<a id="fn-granite-ditherresolveoutput-l554"></a>
<a id="fn-if-l565"></a>
<a id="fn-if-l590"></a>
<a id="fn-graniteprivate-calcmiplevelanisotropic-l601"></a>
<a id="fn-graniteprivate-calcmiplevellinear-l632"></a>
<a id="fn-graniteprivate-packtileid-l652"></a>
<a id="fn-graniteprivate-unpacktileid-l688"></a>
<a id="fn-graniteprivate-translatecoord-l706"></a>
<a id="fn-graniteprivate-drawdebugtiles-l731"></a>
<a id="fn-graniteprivate-makeresolveoutput-l746"></a>
<a id="fn-graniteprivate-resolverpixel-l755"></a>
<a id="fn-graniteprivate-calculatecubemapcoordinates-l770"></a>
<a id="fn-if-l797"></a>
<a id="fn-graniteprivate-calculatecubemapcoordinates-l853"></a>
<a id="fn-granite-gettexturedimensions-l861"></a>
</div>
