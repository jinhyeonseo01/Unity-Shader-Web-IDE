---
title: "Shader Viewer - <CORE>/ShaderLibrary/TextureStack.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/TextureStack.hlsl`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 472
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
| Macro | `TEXTURESTACK_include` | 2 | [go](#mc-texturestack-include-l2) |
| Macro | `GRA_HLSL_5` | 4 | [go](#mc-gra-hlsl-5-l4) |
| Macro | `GRA_ROW_MAJOR` | 5 | [go](#mc-gra-row-major-l5) |
| Macro | `GRA_TEXTURE_ARRAY_SUPPORT` | 6 | [go](#mc-gra-texture-array-support-l6) |
| Macro | `GRA_PACK_RESOLVE_OUTPUT` | 7 | [go](#mc-gra-pack-resolve-output-l7) |
| Macro | `GRA_NO_UNORM` | 9 | [go](#mc-gra-no-unorm-l9) |
| Include | `VirtualTexturing.hlsl` | 11 | [go](#in-virtualtexturing-hlsl-l11) |
| Include | `Packing.hlsl` | 12 | [go](#in-packing-hlsl-l12) |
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

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/TextureStack.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/TextureStack.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-texturestack-include-l2"></a>
<a id="mc-gra-hlsl-5-l4"></a>
<a id="mc-gra-row-major-l5"></a>
<a id="mc-gra-texture-array-support-l6"></a>
<a id="mc-gra-pack-resolve-output-l7"></a>
<a id="mc-gra-no-unorm-l9"></a>
<a id="in-virtualtexturing-hlsl-l11"></a>
<a id="in-packing-hlsl-l12"></a>
<a id="st-stackinfo-l21"></a>
<a id="st-vtproperty-l22"></a>
<a id="st-vtpropertywithtexturetype-l23"></a>
<a id="fn-frag-l88"></a>
<a id="st-stackinfo-l124"></a>
<a id="st-vtproperty-l131"></a>
<a id="mc-gr-lookup-l141"></a>
<a id="mc-gr-lookup-lod-l142"></a>
<a id="mc-gr-lookup-l144"></a>
<a id="mc-gr-lookup-lod-l145"></a>
<a id="mc-resolve-scale-override-l150"></a>
<a id="mc-vt-cache-sampler-l154"></a>
<a id="mc-declare-stack-cb-l160"></a>
<a id="mc-declare-stack-base-l163"></a>
<a id="fn-getconstantbuffer-l200"></a>
<a id="mc-jj2-l212"></a>
<a id="mc-jj-l213"></a>
<a id="mc-declare-stack-layer-l215"></a>
<a id="mc-declare-build-properties-l218"></a>
<a id="mc-declare-stack-l251"></a>
<a id="mc-declare-stack2-l256"></a>
<a id="mc-declare-stack3-l262"></a>
<a id="mc-declare-stack4-l269"></a>
<a id="mc-preparestack-l277"></a>
<a id="mc-samplestack-l278"></a>
<a id="mc-getresolveoutput-l279"></a>
<a id="mc-packresolveoutput-l280"></a>
<a id="fn-preparevt-l282"></a>
<a id="fn-samplevtlayer-l291"></a>
<a id="fn-getpackedvtfeedback-l298"></a>
<a id="mc-virtual-texturing-shader-enabled-l303"></a>
<a id="mc-declare-build-properties-l308"></a>
<a id="mc-declare-stack-l328"></a>
<a id="mc-declare-stack2-l331"></a>
<a id="mc-declare-stack3-l334"></a>
<a id="mc-declare-stack4-l337"></a>
<a id="mc-declare-stack-cb-l340"></a>
<a id="st-stackinfo-l345"></a>
<a id="st-vtproperty-l350"></a>
<a id="fn-makestackinfo-l363"></a>
<a id="mc-preparestack-l371"></a>
<a id="mc-samplestack-l374"></a>
<a id="fn-samplevtfallbacktotexture-l378"></a>
<a id="fn-preparevt-l404"></a>
<a id="mc-samplevtlayer-l413"></a>
<a id="mc-getresolveoutput-l417"></a>
<a id="mc-packresolveoutput-l418"></a>
<a id="mc-getpackedvtfeedback-l419"></a>
<a id="mc-texturetype-default-l428"></a>
<a id="mc-texturetype-normaltangentspace-l429"></a>
<a id="mc-texturetype-normalobjectspace-l430"></a>
<a id="st-vtpropertywithtexturetype-l432"></a>
<a id="fn-addtexturetype-l438"></a>
<a id="fn-applytexturetype-l449"></a>
<a id="fn-if-l456"></a>
<a id="mc-samplevtlayerwithtexturetype-l468"></a>
</div>
