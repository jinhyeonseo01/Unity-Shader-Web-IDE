---
title: "Shader Viewer - <CORE>/ShaderLibrary/Packing.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/Packing.hlsl`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 629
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
| Macro | `UNITY_PACKING_INCLUDED` | 2 | [go](#mc-unity-packing-included-l2) |
| Function | `PackNormalMaxComponent` | 12 | [go](#fn-packnormalmaxcomponent-l12) |
| Function | `UnpackNormalMaxComponent` | 17 | [go](#fn-unpacknormalmaxcomponent-l17) |
| Function | `PackNormalOctRectEncode` | 25 | [go](#fn-packnormaloctrectencode-l25) |
| Function | `UnpackNormalOctRectEncode` | 40 | [go](#fn-unpacknormaloctrectencode-l40) |
| Function | `PackNormalOctQuadEncode` | 57 | [go](#fn-packnormaloctquadencode-l57) |
| Function | `UnpackNormalOctQuadEncode` | 71 | [go](#fn-unpacknormaloctquadencode-l71) |
| Function | `PackNormalHemiOctEncode` | 86 | [go](#fn-packnormalhemioctencode-l86) |
| Function | `UnpackNormalHemiOctEncode` | 94 | [go](#fn-unpacknormalhemioctencode-l94) |
| Function | `PackNormalTetraEncode` | 128 | [go](#fn-packnormaltetraencode-l128) |
| Function | `UnpackNormalTetraEncode` | 159 | [go](#fn-unpacknormaltetraencode-l159) |
| Function | `UnpackNormalRGB` | 168 | [go](#fn-unpacknormalrgb-l168) |
| Function | `UnpackNormalRGBNoScale` | 176 | [go](#fn-unpacknormalrgbnoscale-l176) |
| Function | `UnpackNormalAG` | 181 | [go](#fn-unpacknormalag-l181) |
| Function | `UnpackNormalMapRGorAG` | 199 | [go](#fn-unpacknormalmaprgorag-l199) |
| Function | `UnpackNormal` | 207 | [go](#fn-unpacknormal-l207) |
| Function | `UnpackNormalScale` | 220 | [go](#fn-unpacknormalscale-l220) |
| Function | `PackToLogLuv` | 236 | [go](#fn-packtologluv-l236) |
| Function | `UnpackFromLogLuv` | 254 | [go](#fn-unpackfromlogluv-l254) |
| Function | `PackToR11G11B10f` | 272 | [go](#fn-packtor11g11b10f-l272) |
| Function | `UnpackFromR11G11B10f` | 280 | [go](#fn-unpackfromr11g11b10f-l280) |
| Function | `FindBiggestComponent` | 296 | [go](#fn-findbiggestcomponent-l296) |
| Function | `PackQuat` | 307 | [go](#fn-packquat-l307) |
| Function | `UnpackQuat` | 324 | [go](#fn-unpackquat-l324) |
| Function | `PackInt` | 344 | [go](#fn-packint-l344) |
| Function | `UnpackInt` | 351 | [go](#fn-unpackint-l351) |
| Function | `PackByte` | 358 | [go](#fn-packbyte-l358) |
| Function | `UnpackByte` | 364 | [go](#fn-unpackbyte-l364) |
| Function | `PackShort` | 370 | [go](#fn-packshort-l370) |
| Function | `UnpackShort` | 376 | [go](#fn-unpackshort-l376) |
| Function | `PackShortLo` | 382 | [go](#fn-packshortlo-l382) |
| Function | `PackShortHi` | 389 | [go](#fn-packshorthi-l389) |
| Function | `Pack2Byte` | 395 | [go](#fn-pack2byte-l395) |
| Function | `Unpack2Byte` | 404 | [go](#fn-unpack2byte-l404) |
| Function | `PackFloatInt` | 421 | [go](#fn-packfloatint-l421) |
| Function | `UnpackFloatInt` | 431 | [go](#fn-unpackfloatint-l431) |
| Function | `PackFloatInt8bit` | 446 | [go](#fn-packfloatint8bit-l446) |
| Function | `UnpackFloatInt8bit` | 451 | [go](#fn-unpackfloatint8bit-l451) |
| Function | `PackFloatInt10bit` | 456 | [go](#fn-packfloatint10bit-l456) |
| Function | `UnpackFloatInt10bit` | 461 | [go](#fn-unpackfloatint10bit-l461) |
| Function | `PackFloatInt16bit` | 466 | [go](#fn-packfloatint16bit-l466) |
| Function | `UnpackFloatInt16bit` | 471 | [go](#fn-unpackfloatint16bit-l471) |
| Function | `PackFloatToUInt` | 481 | [go](#fn-packfloattouint-l481) |
| Function | `UnpackUIntToFloat` | 486 | [go](#fn-unpackuinttofloat-l486) |
| Function | `PackToR10G10B10A2` | 492 | [go](#fn-packtor10g10b10a2-l492) |
| Function | `UnpackFromR10G10B10A2` | 500 | [go](#fn-unpackfromr10g10b10a2-l500) |
| Function | `PackFloatToR8G8` | 511 | [go](#fn-packfloattor8g8-l511) |
| Function | `UnpackFloatFromR8G8` | 518 | [go](#fn-unpackfloatfromr8g8-l518) |
| Function | `PackFloat2To888UInt` | 527 | [go](#fn-packfloat2to888uint-l527) |
| Function | `PackFloat2To888` | 538 | [go](#fn-packfloat2to888-l538) |
| Function | `Unpack888UIntToFloat2` | 544 | [go](#fn-unpack888uinttofloat2-l544) |
| Function | `Unpack888ToFloat2` | 555 | [go](#fn-unpack888tofloat2-l555) |
| Function | `PackFloat2To8` | 562 | [go](#fn-packfloat2to8-l562) |
| Function | `Unpack8ToFloat2` | 573 | [go](#fn-unpack8tofloat2-l573) |
| Function | `UnpackFromR8G8B8A8` | 587 | [go](#fn-unpackfromr8g8b8a8-l587) |
| Function | `PackToR5G6B5` | 592 | [go](#fn-packtor5g6b5-l592) |
| Function | `UnpackFromR5G6B5` | 600 | [go](#fn-unpackfromr5g6b5-l600) |
| Function | `PackToR7G7B6` | 608 | [go](#fn-packtor7g7b6-l608) |
| Function | `UnpackFromR7G7B6` | 616 | [go](#fn-unpackfromr7g7b6-l616) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/Packing.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/Packing.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-packing-included-l2"></a>
<a id="fn-packnormalmaxcomponent-l12"></a>
<a id="fn-unpacknormalmaxcomponent-l17"></a>
<a id="fn-packnormaloctrectencode-l25"></a>
<a id="fn-unpacknormaloctrectencode-l40"></a>
<a id="fn-packnormaloctquadencode-l57"></a>
<a id="fn-unpacknormaloctquadencode-l71"></a>
<a id="fn-packnormalhemioctencode-l86"></a>
<a id="fn-unpacknormalhemioctencode-l94"></a>
<a id="fn-packnormaltetraencode-l128"></a>
<a id="fn-unpacknormaltetraencode-l159"></a>
<a id="fn-unpacknormalrgb-l168"></a>
<a id="fn-unpacknormalrgbnoscale-l176"></a>
<a id="fn-unpacknormalag-l181"></a>
<a id="fn-unpacknormalmaprgorag-l199"></a>
<a id="fn-unpacknormal-l207"></a>
<a id="fn-unpacknormalscale-l220"></a>
<a id="fn-packtologluv-l236"></a>
<a id="fn-unpackfromlogluv-l254"></a>
<a id="fn-packtor11g11b10f-l272"></a>
<a id="fn-unpackfromr11g11b10f-l280"></a>
<a id="fn-findbiggestcomponent-l296"></a>
<a id="fn-packquat-l307"></a>
<a id="fn-unpackquat-l324"></a>
<a id="fn-packint-l344"></a>
<a id="fn-unpackint-l351"></a>
<a id="fn-packbyte-l358"></a>
<a id="fn-unpackbyte-l364"></a>
<a id="fn-packshort-l370"></a>
<a id="fn-unpackshort-l376"></a>
<a id="fn-packshortlo-l382"></a>
<a id="fn-packshorthi-l389"></a>
<a id="fn-pack2byte-l395"></a>
<a id="fn-unpack2byte-l404"></a>
<a id="fn-packfloatint-l421"></a>
<a id="fn-unpackfloatint-l431"></a>
<a id="fn-packfloatint8bit-l446"></a>
<a id="fn-unpackfloatint8bit-l451"></a>
<a id="fn-packfloatint10bit-l456"></a>
<a id="fn-unpackfloatint10bit-l461"></a>
<a id="fn-packfloatint16bit-l466"></a>
<a id="fn-unpackfloatint16bit-l471"></a>
<a id="fn-packfloattouint-l481"></a>
<a id="fn-unpackuinttofloat-l486"></a>
<a id="fn-packtor10g10b10a2-l492"></a>
<a id="fn-unpackfromr10g10b10a2-l500"></a>
<a id="fn-packfloattor8g8-l511"></a>
<a id="fn-unpackfloatfromr8g8-l518"></a>
<a id="fn-packfloat2to888uint-l527"></a>
<a id="fn-packfloat2to888-l538"></a>
<a id="fn-unpack888uinttofloat2-l544"></a>
<a id="fn-unpack888tofloat2-l555"></a>
<a id="fn-packfloat2to8-l562"></a>
<a id="fn-unpack8tofloat2-l573"></a>
<a id="fn-unpackfromr8g8b8a8-l587"></a>
<a id="fn-packtor5g6b5-l592"></a>
<a id="fn-unpackfromr5g6b5-l600"></a>
<a id="fn-packtor7g7b6-l608"></a>
<a id="fn-unpackfromr7g7b6-l616"></a>
</div>
