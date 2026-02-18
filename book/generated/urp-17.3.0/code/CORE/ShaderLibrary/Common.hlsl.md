---
title: "(Generated Code) <CORE>/ShaderLibrary/Common.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/Common.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 1741
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_COMMON_INCLUDED` | 2 | [go](#mc-unity-common-included-l2) |
| Macro | `UNITY_HW_WAVE_SIZE` | 84 | [go](#mc-unity-hw-wave-size-l84) |
| Macro | `UNITY_HW_WAVE_SIZE` | 86 | [go](#mc-unity-hw-wave-size-l86) |
| Macro | `UNITY_PLATFORM_SUPPORTS_WAVE` | 89 | [go](#mc-unity-platform-supports-wave-l89) |
| Macro | `UNITY_HW_WAVE_SIZE` | 97 | [go](#mc-unity-hw-wave-size-l97) |
| Macro | `UNITY_HW_WAVE_SIZE` | 99 | [go](#mc-unity-hw-wave-size-l99) |
| Macro | `UNITY_HW_WAVE_SIZE` | 101 | [go](#mc-unity-hw-wave-size-l101) |
| Macro | `UNITY_HW_WAVE_SIZE` | 103 | [go](#mc-unity-hw-wave-size-l103) |
| Macro | `UNITY_HW_WAVE_SIZE` | 105 | [go](#mc-unity-hw-wave-size-l105) |
| Macro | `UNITY_DEVICE_SUPPORTS_WAVE` | 108 | [go](#mc-unity-device-supports-wave-l108) |
| Macro | `UNITY_HW_SUPPORTS_WAVE` | 112 | [go](#mc-unity-hw-supports-wave-l112) |
| Macro | `HAS_HALF` | 125 | [go](#mc-has-half-l125) |
| Macro | `HAS_HALF` | 127 | [go](#mc-has-half-l127) |
| Macro | `PREFER_HALF` | 131 | [go](#mc-prefer-half-l131) |
| Macro | `REAL_IS_HALF` | 135 | [go](#mc-real-is-half-l135) |
| Macro | `REAL_IS_HALF` | 137 | [go](#mc-real-is-half-l137) |
| Macro | `HALF_IS_FLOAT` | 141 | [go](#mc-half-is-float-l141) |
| Macro | `half` | 142 | [go](#mc-half-l142) |
| Macro | `half2` | 143 | [go](#mc-half2-l143) |
| Macro | `half3` | 144 | [go](#mc-half3-l144) |
| Macro | `half4` | 145 | [go](#mc-half4-l145) |
| Macro | `half2x2` | 146 | [go](#mc-half2x2-l146) |
| Macro | `half2x3` | 147 | [go](#mc-half2x3-l147) |
| Macro | `half3x2` | 148 | [go](#mc-half3x2-l148) |
| Macro | `half3x3` | 149 | [go](#mc-half3x3-l149) |
| Macro | `half3x4` | 150 | [go](#mc-half3x4-l150) |
| Macro | `half4x3` | 151 | [go](#mc-half4x3-l151) |
| Macro | `half4x4` | 152 | [go](#mc-half4x4-l152) |
| Macro | `HALF_IS_FLOAT` | 154 | [go](#mc-half-is-float-l154) |
| Macro | `real` | 158 | [go](#mc-real-l158) |
| Macro | `real2` | 159 | [go](#mc-real2-l159) |
| Macro | `real3` | 160 | [go](#mc-real3-l160) |
| Macro | `real4` | 161 | [go](#mc-real4-l161) |
| Macro | `real2x2` | 163 | [go](#mc-real2x2-l163) |
| Macro | `real2x3` | 164 | [go](#mc-real2x3-l164) |
| Macro | `real2x4` | 165 | [go](#mc-real2x4-l165) |
| Macro | `real3x2` | 166 | [go](#mc-real3x2-l166) |
| Macro | `real3x3` | 167 | [go](#mc-real3x3-l167) |
| Macro | `real3x4` | 168 | [go](#mc-real3x4-l168) |
| Macro | `real4x3` | 169 | [go](#mc-real4x3-l169) |
| Macro | `real4x4` | 170 | [go](#mc-real4x4-l170) |
| Macro | `REAL_MIN` | 172 | [go](#mc-real-min-l172) |
| Macro | `REAL_MAX` | 173 | [go](#mc-real-max-l173) |
| Macro | `REAL_EPS` | 174 | [go](#mc-real-eps-l174) |
| Macro | `real` | 178 | [go](#mc-real-l178) |
| Macro | `real2` | 179 | [go](#mc-real2-l179) |
| Macro | `real3` | 180 | [go](#mc-real3-l180) |
| Macro | `real4` | 181 | [go](#mc-real4-l181) |
| Macro | `real2x2` | 183 | [go](#mc-real2x2-l183) |
| Macro | `real2x3` | 184 | [go](#mc-real2x3-l184) |
| Macro | `real2x4` | 185 | [go](#mc-real2x4-l185) |
| Macro | `real3x2` | 186 | [go](#mc-real3x2-l186) |
| Macro | `real3x3` | 187 | [go](#mc-real3x3-l187) |
| Macro | `real3x4` | 188 | [go](#mc-real3x4-l188) |
| Macro | `real4x3` | 189 | [go](#mc-real4x3-l189) |
| Macro | `real4x4` | 190 | [go](#mc-real4x4-l190) |
| Macro | `REAL_MIN` | 192 | [go](#mc-real-min-l192) |
| Macro | `REAL_MAX` | 193 | [go](#mc-real-max-l193) |
| Macro | `REAL_EPS` | 194 | [go](#mc-real-eps-l194) |
| Macro | `SHADER_TARGET` | 205 | [go](#mc-shader-target-l205) |
| Macro | `SHADER_TARGET` | 207 | [go](#mc-shader-target-l207) |
| Macro | `SV_POSITION_QUALIFIERS` | 214 | [go](#mc-sv-position-qualifiers-l214) |
| Macro | `DEPTH_OFFSET_SEMANTIC` | 215 | [go](#mc-depth-offset-semantic-l215) |
| Macro | `PushMarker` | 251 | [go](#mc-pushmarker-l251) |
| Macro | `PopMarker` | 252 | [go](#mc-popmarker-l252) |
| Macro | `PLATFORM_SUPPORTS_PRIMITIVE_ID_IN_PIXEL_SHADER` | 256 | [go](#mc-platform-supports-primitive-id-in-pixel-shader-l256) |
| Macro | `UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX` | 265 | [go](#mc-unity-dxc-subpass-input-type-index-l265) |
| Macro | `UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX_MS` | 266 | [go](#mc-unity-dxc-subpass-input-type-index-ms-l266) |
| Macro | `UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX` | 269 | [go](#mc-unity-dxc-subpass-input-type-index-l269) |
| Macro | `UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX_MS` | 270 | [go](#mc-unity-dxc-subpass-input-type-index-ms-l270) |
| Macro | `FRAMEBUFFER_INPUT_FLOAT` | 273 | [go](#mc-framebuffer-input-float-l273) |
| Macro | `FRAMEBUFFER_INPUT_FLOAT_MS` | 274 | [go](#mc-framebuffer-input-float-ms-l274) |
| Macro | `FRAMEBUFFER_INPUT_HALF` | 276 | [go](#mc-framebuffer-input-half-l276) |
| Macro | `FRAMEBUFFER_INPUT_HALF_MS` | 277 | [go](#mc-framebuffer-input-half-ms-l277) |
| Macro | `FRAMEBUFFER_INPUT_INT` | 279 | [go](#mc-framebuffer-input-int-l279) |
| Macro | `FRAMEBUFFER_INPUT_INT_MS` | 280 | [go](#mc-framebuffer-input-int-ms-l280) |
| Macro | `FRAMEBUFFER_INPUT_UINT` | 282 | [go](#mc-framebuffer-input-uint-l282) |
| Macro | `FRAMEBUFFER_INPUT_UINT_MS` | 283 | [go](#mc-framebuffer-input-uint-ms-l283) |
| Macro | `LOAD_FRAMEBUFFER_INPUT` | 286 | [go](#mc-load-framebuffer-input-l286) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_MS` | 287 | [go](#mc-load-framebuffer-input-ms-l287) |
| Macro | `LOAD_FRAMEBUFFER_INPUT` | 289 | [go](#mc-load-framebuffer-input-l289) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_MS` | 290 | [go](#mc-load-framebuffer-input-ms-l290) |
| Macro | `RENDERPASS_DECLARE_FALLBACK` | 312 | [go](#mc-renderpass-declare-fallback-l312) |
| Macro | `RENDERPASS_DECLARE_FALLBACK_MS` | 318 | [go](#mc-renderpass-declare-fallback-ms-l318) |
| Macro | `FRAMEBUFFER_INPUT_FLOAT` | 325 | [go](#mc-framebuffer-input-float-l325) |
| Macro | `FRAMEBUFFER_INPUT_FLOAT_MS` | 329 | [go](#mc-framebuffer-input-float-ms-l329) |
| Macro | `FRAMEBUFFER_INPUT_HALF` | 333 | [go](#mc-framebuffer-input-half-l333) |
| Macro | `FRAMEBUFFER_INPUT_HALF_MS` | 337 | [go](#mc-framebuffer-input-half-ms-l337) |
| Macro | `FRAMEBUFFER_INPUT_INT` | 341 | [go](#mc-framebuffer-input-int-l341) |
| Macro | `FRAMEBUFFER_INPUT_INT_MS` | 345 | [go](#mc-framebuffer-input-int-ms-l345) |
| Macro | `FRAMEBUFFER_INPUT_UINT` | 349 | [go](#mc-framebuffer-input-uint-l349) |
| Macro | `FRAMEBUFFER_INPUT_UINT_MS` | 353 | [go](#mc-framebuffer-input-uint-ms-l353) |
| Macro | `LOAD_FRAMEBUFFER_INPUT` | 357 | [go](#mc-load-framebuffer-input-l357) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_MS` | 358 | [go](#mc-load-framebuffer-input-ms-l358) |
| Macro | `FRAMEBUFFER_INPUT_FLOAT` | 363 | [go](#mc-framebuffer-input-float-l363) |
| Macro | `FRAMEBUFFER_INPUT_FLOAT_MS` | 364 | [go](#mc-framebuffer-input-float-ms-l364) |
| Macro | `FRAMEBUFFER_INPUT_HALF` | 366 | [go](#mc-framebuffer-input-half-l366) |
| Macro | `FRAMEBUFFER_INPUT_HALF_MS` | 367 | [go](#mc-framebuffer-input-half-ms-l367) |
| Macro | `FRAMEBUFFER_INPUT_INT` | 369 | [go](#mc-framebuffer-input-int-l369) |
| Macro | `FRAMEBUFFER_INPUT_INT_MS` | 370 | [go](#mc-framebuffer-input-int-ms-l370) |
| Macro | `FRAMEBUFFER_INPUT_UINT` | 372 | [go](#mc-framebuffer-input-uint-l372) |
| Macro | `FRAMEBUFFER_INPUT_UINT_MS` | 373 | [go](#mc-framebuffer-input-uint-ms-l373) |
| Macro | `LOAD_FRAMEBUFFER_INPUT` | 375 | [go](#mc-load-framebuffer-input-l375) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_MS` | 376 | [go](#mc-load-framebuffer-input-ms-l376) |
| Macro | `FRAMEBUFFER_INPUT_FLOAT` | 383 | [go](#mc-framebuffer-input-float-l383) |
| Macro | `FRAMEBUFFER_INPUT_HALF` | 384 | [go](#mc-framebuffer-input-half-l384) |
| Macro | `FRAMEBUFFER_INPUT_INT` | 385 | [go](#mc-framebuffer-input-int-l385) |
| Macro | `FRAMEBUFFER_INPUT_UINT` | 386 | [go](#mc-framebuffer-input-uint-l386) |
| Macro | `LOAD_FRAMEBUFFER_INPUT` | 388 | [go](#mc-load-framebuffer-input-l388) |
| Macro | `FRAMEBUFFER_INPUT_FLOAT_MS` | 390 | [go](#mc-framebuffer-input-float-ms-l390) |
| Macro | `FRAMEBUFFER_INPUT_HALF_MS` | 391 | [go](#mc-framebuffer-input-half-ms-l391) |
| Macro | `FRAMEBUFFER_INPUT_INT_MS` | 392 | [go](#mc-framebuffer-input-int-ms-l392) |
| Macro | `FRAMEBUFFER_INPUT_UINT_MS` | 393 | [go](#mc-framebuffer-input-uint-ms-l393) |
| Macro | `LOAD_FRAMEBUFFER_INPUT_MS` | 395 | [go](#mc-load-framebuffer-input-ms-l395) |
| Macro | `GLOBAL_RESOURCE` | 403 | [go](#mc-global-resource-l403) |
| Macro | `GLOBAL_CBUFFER_START` | 404 | [go](#mc-global-cbuffer-start-l404) |
| Macro | `GLOBAL_TEXTURE2D` | 405 | [go](#mc-global-texture2d-l405) |
| Macro | `GLOBAL_TEXTURE2D_ARRAY` | 406 | [go](#mc-global-texture2d-array-l406) |
| Macro | `GLOBAL_TEXTURECUBE_ARRAY` | 407 | [go](#mc-global-texturecube-array-l407) |
| Macro | `GLOBAL_RESOURCE` | 409 | [go](#mc-global-resource-l409) |
| Macro | `GLOBAL_CBUFFER_START` | 410 | [go](#mc-global-cbuffer-start-l410) |
| Macro | `GLOBAL_TEXTURE2D` | 411 | [go](#mc-global-texture2d-l411) |
| Macro | `GLOBAL_TEXTURE2D_ARRAY` | 412 | [go](#mc-global-texture2d-array-l412) |
| Macro | `GLOBAL_TEXTURECUBE_ARRAY` | 413 | [go](#mc-global-texturecube-array-l413) |
| Macro | `WaveActiveAllTrue` | 422 | [go](#mc-waveactivealltrue-l422) |
| Macro | `WaveActiveAnyTrue` | 423 | [go](#mc-waveactiveanytrue-l423) |
| Macro | `WaveGetLaneIndex` | 424 | [go](#mc-wavegetlaneindex-l424) |
| Macro | `WaveIsFirstLane` | 425 | [go](#mc-waveisfirstlane-l425) |
| Macro | `GetWaveID` | 426 | [go](#mc-getwaveid-l426) |
| Macro | `WaveActiveMin` | 427 | [go](#mc-waveactivemin-l427) |
| Macro | `WaveActiveMax` | 428 | [go](#mc-waveactivemax-l428) |
| Macro | `WaveActiveBallot` | 429 | [go](#mc-waveactiveballot-l429) |
| Macro | `WaveActiveSum` | 430 | [go](#mc-waveactivesum-l430) |
| Macro | `WaveActiveBitAnd` | 431 | [go](#mc-waveactivebitand-l431) |
| Macro | `WaveActiveBitOr` | 432 | [go](#mc-waveactivebitor-l432) |
| Macro | `WaveGetLaneCount` | 433 | [go](#mc-wavegetlanecount-l433) |
| Macro | `WaveIsHelperLane` | 434 | [go](#mc-waveishelperlane-l434) |
| Macro | `LANE_SWIZZLE_OFFSET` | 440 | [go](#mc-lane-swizzle-offset-l440) |
| Function | `BitFieldExtract` | 449 | [go](#fn-bitfieldextract-l449) |
| Function | `BitFieldExtractSignExtend` | 460 | [go](#fn-bitfieldextractsignextend-l460) |
| Function | `BitFieldInsert` | 472 | [go](#fn-bitfieldinsert-l472) |
| Function | `IsBitSet` | 478 | [go](#fn-isbitset-l478) |
| Function | `SetBit` | 483 | [go](#fn-setbit-l483) |
| Function | `ClearBit` | 488 | [go](#fn-clearbit-l488) |
| Function | `ToggleBit` | 493 | [go](#fn-togglebit-l493) |
| Function | `GetQuadOffset` | 522 | [go](#fn-getquadoffset-l522) |
| Function | `QuadReadAcrossX` | 528 | [go](#fn-quadreadacrossx-l528) |
| Function | `QuadReadAcrossY` | 533 | [go](#fn-quadreadacrossy-l533) |
| Function | `QuadReadAcrossDiagonal` | 538 | [go](#fn-quadreadacrossdiagonal-l538) |
| Function | `QuadReadFloat3AcrossX` | 547 | [go](#fn-quadreadfloat3acrossx-l547) |
| Function | `QuadReadFloat4AcrossX` | 552 | [go](#fn-quadreadfloat4acrossx-l552) |
| Function | `QuadReadFloat3AcrossY` | 557 | [go](#fn-quadreadfloat3acrossy-l557) |
| Function | `QuadReadFloat4AcrossY` | 562 | [go](#fn-quadreadfloat4acrossy-l562) |
| Function | `QuadReadFloat3AcrossDiagonal` | 567 | [go](#fn-quadreadfloat3acrossdiagonal-l567) |
| Function | `QuadReadFloat4AcrossDiagonal` | 572 | [go](#fn-quadreadfloat4acrossdiagonal-l572) |
| Macro | `CUBEMAPFACE_POSITIVE_X` | 579 | [go](#mc-cubemapface-positive-x-l579) |
| Macro | `CUBEMAPFACE_NEGATIVE_X` | 580 | [go](#mc-cubemapface-negative-x-l580) |
| Macro | `CUBEMAPFACE_POSITIVE_Y` | 581 | [go](#mc-cubemapface-positive-y-l581) |
| Macro | `CUBEMAPFACE_NEGATIVE_Y` | 582 | [go](#mc-cubemapface-negative-y-l582) |
| Macro | `CUBEMAPFACE_POSITIVE_Z` | 583 | [go](#mc-cubemapface-positive-z-l583) |
| Macro | `CUBEMAPFACE_NEGATIVE_Z` | 584 | [go](#mc-cubemapface-negative-z-l584) |
| Function | `CubeMapFaceID` | 587 | [go](#fn-cubemapfaceid-l587) |
| Function | `if` | 595 | [go](#fn-if-l595) |
| Function | `IsNaN` | 609 | [go](#fn-isnan-l609) |
| Function | `AnyIsNaN` | 614 | [go](#fn-anyisnan-l614) |
| Function | `AnyIsNaN` | 619 | [go](#fn-anyisnan-l619) |
| Function | `AnyIsNaN` | 624 | [go](#fn-anyisnan-l624) |
| Function | `IsInf` | 629 | [go](#fn-isinf-l629) |
| Function | `AnyIsInf` | 634 | [go](#fn-anyisinf-l634) |
| Function | `AnyIsInf` | 639 | [go](#fn-anyisinf-l639) |
| Function | `AnyIsInf` | 644 | [go](#fn-anyisinf-l644) |
| Function | `IsFinite` | 649 | [go](#fn-isfinite-l649) |
| Function | `SanitizeFinite` | 654 | [go](#fn-sanitizefinite-l654) |
| Function | `IsPositiveFinite` | 659 | [go](#fn-ispositivefinite-l659) |
| Function | `SanitizePositiveFinite` | 664 | [go](#fn-sanitizepositivefinite-l664) |
| Function | `DegToRad` | 673 | [go](#fn-degtorad-l673) |
| Function | `RadToDeg` | 678 | [go](#fn-radtodeg-l678) |
| Function | `IsPower2` | 687 | [go](#fn-ispower2-l687) |
| Function | `FastACosPos` | 694 | [go](#fn-fastacospos-l694) |
| Function | `FastACos` | 706 | [go](#fn-fastacos-l706) |
| Function | `FastASin` | 716 | [go](#fn-fastasin-l716) |
| Function | `FastATanPos` | 725 | [go](#fn-fastatanpos-l725) |
| Function | `FastATan` | 738 | [go](#fn-fastatan-l738) |
| Function | `FastAtan2` | 744 | [go](#fn-fastatan2-l744) |
| Function | `FastLog2` | 750 | [go](#fn-fastlog2-l750) |
| Function | `Eps_float` | 800 | [go](#fn-eps-float-l800) |
| Function | `Min_float` | 801 | [go](#fn-min-float-l801) |
| Function | `Max_float` | 802 | [go](#fn-max-float-l802) |
| Function | `Eps_half` | 803 | [go](#fn-eps-half-l803) |
| Function | `Min_half` | 804 | [go](#fn-min-half-l804) |
| Function | `Max_half` | 805 | [go](#fn-max-half-l805) |
| Function | `NearlyEqual` | 809 | [go](#fn-nearlyequal-l809) |
| Function | `CopySign` | 819 | [go](#fn-copysign-l819) |
| Function | `FastSign` | 840 | [go](#fn-fastsign-l840) |
| Function | `Orthonormalize` | 849 | [go](#fn-orthonormalize-l849) |
| Function | `RemapHalfTexelCoordTo01` | 862 | [go](#fn-remaphalftexelcoordto01-l862) |
| Function | `Remap01ToHalfTexelCoord` | 871 | [go](#fn-remap01tohalftexelcoord-l871) |
| Function | `Smoothstep01` | 880 | [go](#fn-smoothstep01-l880) |
| Function | `Smootherstep01` | 885 | [go](#fn-smootherstep01-l885) |
| Function | `Smootherstep` | 890 | [go](#fn-smootherstep-l890) |
| Function | `NLerp` | 897 | [go](#fn-nlerp-l897) |
| Function | `Length2` | 902 | [go](#fn-length2-l902) |
| Function | `Pow4` | 908 | [go](#fn-pow4-l908) |
| Function | `Inverse` | 917 | [go](#fn-inverse-l917) |
| Function | `Remap` | 957 | [go](#fn-remap-l957) |
| Function | `RotateVectorByQuat` | 962 | [go](#fn-rotatevectorbyquat-l962) |
| Function | `ComputeTextureLOD` | 998 | [go](#fn-computetexturelod-l998) |
| Function | `ComputeTextureLOD` | 1007 | [go](#fn-computetexturelod-l1007) |
| Function | `ComputeTextureLOD` | 1016 | [go](#fn-computetexturelod-l1016) |
| Function | `ComputeTextureLOD` | 1024 | [go](#fn-computetexturelod-l1024) |
| Macro | `MIP_COUNT_SUPPORTED` | 1032 | [go](#mc-mip-count-supported-l1032) |
| Macro | `MIP_COUNT_SUPPORTED` | 1039 | [go](#mc-mip-count-supported-l1039) |
| Function | `GetMipCount` | 1043 | [go](#fn-getmipcount-l1043) |
| Macro | `DXC_SAMPLER_COMPATIBILITY` | 1062 | [go](#mc-dxc-sampler-compatibility-l1062) |
| Macro | `sampler1D_f` | 1066 | [go](#mc-sampler1d-f-l1066) |
| Macro | `sampler2D_f` | 1067 | [go](#mc-sampler2d-f-l1067) |
| Macro | `sampler3D_f` | 1068 | [go](#mc-sampler3d-f-l1068) |
| Macro | `samplerCUBE_f` | 1069 | [go](#mc-samplercube-f-l1069) |
| Struct | `sampler1D_f` | 1072 | [go](#st-sampler1d-f-l1072) |
| Struct | `sampler2D_f` | 1073 | [go](#st-sampler2d-f-l1073) |
| Struct | `sampler3D_f` | 1074 | [go](#st-sampler3d-f-l1074) |
| Struct | `samplerCUBE_f` | 1075 | [go](#st-samplercube-f-l1075) |
| Struct | `sampler1D_h` | 1110 | [go](#st-sampler1d-h-l1110) |
| Struct | `sampler2D_h` | 1111 | [go](#st-sampler2d-h-l1111) |
| Struct | `sampler3D_h` | 1112 | [go](#st-sampler3d-h-l1112) |
| Struct | `samplerCUBE_h` | 1113 | [go](#st-samplercube-h-l1113) |
| Function | `DirectionToLatLongCoordinate` | 1148 | [go](#fn-directiontolatlongcoordinate-l1148) |
| Function | `LatlongToDirectionCoordinate` | 1155 | [go](#fn-latlongtodirectioncoordinate-l1155) |
| Function | `OrientationToDirection` | 1170 | [go](#fn-orientationtodirection-l1170) |
| Function | `Linear01DepthFromNear` | 1184 | [go](#fn-linear01depthfromnear-l1184) |
| Function | `Linear01Depth` | 1198 | [go](#fn-linear01depth-l1198) |
| Function | `LinearEyeDepth` | 1208 | [go](#fn-lineareyedepth-l1208) |
| Function | `LinearEyeDepth` | 1217 | [go](#fn-lineareyedepth-l1217) |
| Function | `LinearEyeDepth` | 1229 | [go](#fn-lineareyedepth-l1229) |
| Function | `EncodeLogarithmicDepthGeneralized` | 1244 | [go](#fn-encodelogarithmicdepthgeneralized-l1244) |
| Function | `DecodeLogarithmicDepthGeneralized` | 1258 | [go](#fn-decodelogarithmicdepthgeneralized-l1258) |
| Function | `EncodeLogarithmicDepth` | 1267 | [go](#fn-encodelogarithmicdepth-l1267) |
| Function | `DecodeLogarithmicDepth` | 1279 | [go](#fn-decodelogarithmicdepth-l1279) |
| Function | `EncodeInfiniteDepth` | 1288 | [go](#fn-encodeinfinitedepth-l1288) |
| Function | `DecodeInfiniteDepth` | 1294 | [go](#fn-decodeinfinitedepth-l1294) |
| Function | `CompositeOver` | 1299 | [go](#fn-compositeover-l1299) |
| Function | `CompositeOver` | 1304 | [go](#fn-compositeover-l1304) |
| Function | `ComputeClipSpacePosition` | 1325 | [go](#fn-computeclipspaceposition-l1325) |
| Function | `ComputeClipSpacePosition` | 1344 | [go](#fn-computeclipspaceposition-l1344) |
| Function | `ComputeNormalizedDeviceCoordinatesWithZ` | 1354 | [go](#fn-computenormalizeddevicecoordinateswithz-l1354) |
| Function | `ComputeNormalizedDeviceCoordinates` | 1376 | [go](#fn-computenormalizeddevicecoordinates-l1376) |
| Function | `ComputeViewSpacePosition` | 1381 | [go](#fn-computeviewspaceposition-l1381) |
| Function | `ComputeWorldSpacePosition` | 1390 | [go](#fn-computeworldspaceposition-l1390) |
| Function | `ComputeWorldSpacePosition` | 1397 | [go](#fn-computeworldspaceposition-l1397) |
| Struct | `PositionInputs` | 1408 | [go](#st-positioninputs-l1408) |
| Function | `GetPositionInput` | 1422 | [go](#fn-getpositioninput-l1422) |
| Function | `GetPositionInput` | 1439 | [go](#fn-getpositioninput-l1439) |
| Function | `GetPositionInput` | 1446 | [go](#fn-getpositioninput-l1446) |
| Function | `GetPositionInput` | 1456 | [go](#fn-getpositioninput-l1456) |
| Function | `GetPositionInput` | 1466 | [go](#fn-getpositioninput-l1466) |
| Function | `GetPositionInput` | 1474 | [go](#fn-getpositioninput-l1474) |
| Function | `GetPositionInput` | 1486 | [go](#fn-getpositioninput-l1486) |
| Function | `ApplyDepthOffsetPositionInput` | 1494 | [go](#fn-applydepthoffsetpositioninput-l1494) |
| Function | `PackHeightmap` | 1513 | [go](#fn-packheightmap-l1513) |
| Function | `UnpackHeightmap` | 1519 | [go](#fn-unpackheightmap-l1519) |
| Function | `PackHeightmap` | 1529 | [go](#fn-packheightmap-l1529) |
| Function | `UnpackHeightmap` | 1534 | [go](#fn-unpackheightmap-l1534) |
| Function | `HasFlag` | 1547 | [go](#fn-hasflag-l1547) |
| Function | `SafeNormalize` | 1553 | [go](#fn-safenormalize-l1553) |
| Function | `SafeNormalize` | 1559 | [go](#fn-safenormalize-l1559) |
| Function | `IsNormalized` | 1565 | [go](#fn-isnormalized-l1565) |
| Function | `IsNormalized` | 1571 | [go](#fn-isnormalized-l1571) |
| Function | `SafeDiv` | 1579 | [go](#fn-safediv-l1579) |
| Function | `SafeSqrt` | 1585 | [go](#fn-safesqrt-l1585) |
| Function | `SinFromCos` | 1591 | [go](#fn-sinfromcos-l1591) |
| Function | `SphericalDot` | 1597 | [go](#fn-sphericaldot-l1597) |
| Function | `GetFullScreenTriangleTexCoord` | 1604 | [go](#fn-getfullscreentriangletexcoord-l1604) |
| Function | `GetFullScreenTriangleVertexPosition` | 1613 | [go](#fn-getfullscreentrianglevertexposition-l1613) |
| Function | `GetQuadTexCoord` | 1632 | [go](#fn-getquadtexcoord-l1632) |
| Function | `GetQuadVertexPosition` | 1648 | [go](#fn-getquadvertexposition-l1648) |
| Function | `LODDitheringTransition` | 1667 | [go](#fn-lodditheringtransition-l1667) |
| Function | `GetStencilValue` | 1682 | [go](#fn-getstencilvalue-l1682) |
| Function | `SharpenAlpha` | 1694 | [go](#fn-sharpenalpha-l1694) |
| Function | `RepeatOctahedralUV` | 1706 | [go](#fn-repeatoctahedraluv-l1706) |
| Function | `if` | 1719 | [go](#fn-if-l1719) |

## Definitions

<a id="mc-unity-common-included-l2"></a>
### Macro: `UNITY_COMMON_INCLUDED`

- line: 2
- snippet: `#define UNITY_COMMON_INCLUDED`

<a id="mc-unity-hw-wave-size-l84"></a>
### Macro: `UNITY_HW_WAVE_SIZE`

- line: 84
- snippet: `#define UNITY_HW_WAVE_SIZE 32`

<a id="mc-unity-hw-wave-size-l86"></a>
### Macro: `UNITY_HW_WAVE_SIZE`

- line: 86
- snippet: `#define UNITY_HW_WAVE_SIZE 64`

<a id="mc-unity-platform-supports-wave-l89"></a>
### Macro: `UNITY_PLATFORM_SUPPORTS_WAVE`

- line: 89
- snippet: `#define UNITY_PLATFORM_SUPPORTS_WAVE 1`

<a id="mc-unity-hw-wave-size-l97"></a>
### Macro: `UNITY_HW_WAVE_SIZE`

- line: 97
- snippet: `#define UNITY_HW_WAVE_SIZE 8`

<a id="mc-unity-hw-wave-size-l99"></a>
### Macro: `UNITY_HW_WAVE_SIZE`

- line: 99
- snippet: `#define UNITY_HW_WAVE_SIZE 16`

<a id="mc-unity-hw-wave-size-l101"></a>
### Macro: `UNITY_HW_WAVE_SIZE`

- line: 101
- snippet: `#define UNITY_HW_WAVE_SIZE 32`

<a id="mc-unity-hw-wave-size-l103"></a>
### Macro: `UNITY_HW_WAVE_SIZE`

- line: 103
- snippet: `#define UNITY_HW_WAVE_SIZE 64`

<a id="mc-unity-hw-wave-size-l105"></a>
### Macro: `UNITY_HW_WAVE_SIZE`

- line: 105
- snippet: `#define UNITY_HW_WAVE_SIZE 128`

<a id="mc-unity-device-supports-wave-l108"></a>
### Macro: `UNITY_DEVICE_SUPPORTS_WAVE`

- line: 108
- snippet: `#define UNITY_DEVICE_SUPPORTS_WAVE 1`

<a id="mc-unity-hw-supports-wave-l112"></a>
### Macro: `UNITY_HW_SUPPORTS_WAVE`

- line: 112
- snippet: `#define UNITY_HW_SUPPORTS_WAVE 1`

<a id="mc-has-half-l125"></a>
### Macro: `HAS_HALF`

- line: 125
- snippet: `#define HAS_HALF 1`

<a id="mc-has-half-l127"></a>
### Macro: `HAS_HALF`

- line: 127
- snippet: `#define HAS_HALF 0`

<a id="mc-prefer-half-l131"></a>
### Macro: `PREFER_HALF`

- line: 131
- snippet: `#define PREFER_HALF 1`

<a id="mc-real-is-half-l135"></a>
### Macro: `REAL_IS_HALF`

- line: 135
- snippet: `#define REAL_IS_HALF 1`

<a id="mc-real-is-half-l137"></a>
### Macro: `REAL_IS_HALF`

- line: 137
- snippet: `#define REAL_IS_HALF 0`

<a id="mc-half-is-float-l141"></a>
### Macro: `HALF_IS_FLOAT`

- line: 141
- snippet: `#define HALF_IS_FLOAT 0`

<a id="mc-half-l142"></a>
### Macro: `half`

- line: 142
- snippet: `#define half min16float`

<a id="mc-half2-l143"></a>
### Macro: `half2`

- line: 143
- snippet: `#define half2 min16float2`

<a id="mc-half3-l144"></a>
### Macro: `half3`

- line: 144
- snippet: `#define half3 min16float3`

<a id="mc-half4-l145"></a>
### Macro: `half4`

- line: 145
- snippet: `#define half4 min16float4`

<a id="mc-half2x2-l146"></a>
### Macro: `half2x2`

- line: 146
- snippet: `#define half2x2 min16float2x2`

<a id="mc-half2x3-l147"></a>
### Macro: `half2x3`

- line: 147
- snippet: `#define half2x3 min16float2x3`

<a id="mc-half3x2-l148"></a>
### Macro: `half3x2`

- line: 148
- snippet: `#define half3x2 min16float3x2`

<a id="mc-half3x3-l149"></a>
### Macro: `half3x3`

- line: 149
- snippet: `#define half3x3 min16float3x3`

<a id="mc-half3x4-l150"></a>
### Macro: `half3x4`

- line: 150
- snippet: `#define half3x4 min16float3x4`

<a id="mc-half4x3-l151"></a>
### Macro: `half4x3`

- line: 151
- snippet: `#define half4x3 min16float4x3`

<a id="mc-half4x4-l152"></a>
### Macro: `half4x4`

- line: 152
- snippet: `#define half4x4 min16float4x4`

<a id="mc-half-is-float-l154"></a>
### Macro: `HALF_IS_FLOAT`

- line: 154
- snippet: `#define HALF_IS_FLOAT (!defined(UNITY_DEVICE_SUPPORTS_NATIVE_16BIT))`

<a id="mc-real-l158"></a>
### Macro: `real`

- line: 158
- snippet: `#define real half`

<a id="mc-real2-l159"></a>
### Macro: `real2`

- line: 159
- snippet: `#define real2 half2`

<a id="mc-real3-l160"></a>
### Macro: `real3`

- line: 160
- snippet: `#define real3 half3`

<a id="mc-real4-l161"></a>
### Macro: `real4`

- line: 161
- snippet: `#define real4 half4`

<a id="mc-real2x2-l163"></a>
### Macro: `real2x2`

- line: 163
- snippet: `#define real2x2 half2x2`

<a id="mc-real2x3-l164"></a>
### Macro: `real2x3`

- line: 164
- snippet: `#define real2x3 half2x3`

<a id="mc-real2x4-l165"></a>
### Macro: `real2x4`

- line: 165
- snippet: `#define real2x4 half2x4`

<a id="mc-real3x2-l166"></a>
### Macro: `real3x2`

- line: 166
- snippet: `#define real3x2 half3x2`

<a id="mc-real3x3-l167"></a>
### Macro: `real3x3`

- line: 167
- snippet: `#define real3x3 half3x3`

<a id="mc-real3x4-l168"></a>
### Macro: `real3x4`

- line: 168
- snippet: `#define real3x4 half3x4`

<a id="mc-real4x3-l169"></a>
### Macro: `real4x3`

- line: 169
- snippet: `#define real4x3 half4x3`

<a id="mc-real4x4-l170"></a>
### Macro: `real4x4`

- line: 170
- snippet: `#define real4x4 half4x4`

<a id="mc-real-min-l172"></a>
### Macro: `REAL_MIN`

- line: 172
- snippet: `#define REAL_MIN HALF_MIN`

<a id="mc-real-max-l173"></a>
### Macro: `REAL_MAX`

- line: 173
- snippet: `#define REAL_MAX HALF_MAX`

<a id="mc-real-eps-l174"></a>
### Macro: `REAL_EPS`

- line: 174
- snippet: `#define REAL_EPS HALF_EPS`

<a id="mc-real-l178"></a>
### Macro: `real`

- line: 178
- snippet: `#define real float`

<a id="mc-real2-l179"></a>
### Macro: `real2`

- line: 179
- snippet: `#define real2 float2`

<a id="mc-real3-l180"></a>
### Macro: `real3`

- line: 180
- snippet: `#define real3 float3`

<a id="mc-real4-l181"></a>
### Macro: `real4`

- line: 181
- snippet: `#define real4 float4`

<a id="mc-real2x2-l183"></a>
### Macro: `real2x2`

- line: 183
- snippet: `#define real2x2 float2x2`

<a id="mc-real2x3-l184"></a>
### Macro: `real2x3`

- line: 184
- snippet: `#define real2x3 float2x3`

<a id="mc-real2x4-l185"></a>
### Macro: `real2x4`

- line: 185
- snippet: `#define real2x4 float2x4`

<a id="mc-real3x2-l186"></a>
### Macro: `real3x2`

- line: 186
- snippet: `#define real3x2 float3x2`

<a id="mc-real3x3-l187"></a>
### Macro: `real3x3`

- line: 187
- snippet: `#define real3x3 float3x3`

<a id="mc-real3x4-l188"></a>
### Macro: `real3x4`

- line: 188
- snippet: `#define real3x4 float3x4`

<a id="mc-real4x3-l189"></a>
### Macro: `real4x3`

- line: 189
- snippet: `#define real4x3 float4x3`

<a id="mc-real4x4-l190"></a>
### Macro: `real4x4`

- line: 190
- snippet: `#define real4x4 float4x4`

<a id="mc-real-min-l192"></a>
### Macro: `REAL_MIN`

- line: 192
- snippet: `#define REAL_MIN FLT_MIN`

<a id="mc-real-max-l193"></a>
### Macro: `REAL_MAX`

- line: 193
- snippet: `#define REAL_MAX FLT_MAX`

<a id="mc-real-eps-l194"></a>
### Macro: `REAL_EPS`

- line: 194
- snippet: `#define REAL_EPS FLT_EPS`

<a id="mc-shader-target-l205"></a>
### Macro: `SHADER_TARGET`

- line: 205
- snippet: `#       define SHADER_TARGET 45`

<a id="mc-shader-target-l207"></a>
### Macro: `SHADER_TARGET`

- line: 207
- snippet: `#       define SHADER_TARGET 50`

<a id="mc-sv-position-qualifiers-l214"></a>
### Macro: `SV_POSITION_QUALIFIERS`

- line: 214
- snippet: `#define SV_POSITION_QUALIFIERS`

<a id="mc-depth-offset-semantic-l215"></a>
### Macro: `DEPTH_OFFSET_SEMANTIC`

- line: 215
- snippet: `#define DEPTH_OFFSET_SEMANTIC SV_Depth`

<a id="mc-pushmarker-l251"></a>
### Macro: `PushMarker`

- line: 251
- snippet: `#define PushMarker(str)`

<a id="mc-popmarker-l252"></a>
### Macro: `PopMarker`

- line: 252
- snippet: `#define PopMarker()`

<a id="mc-platform-supports-primitive-id-in-pixel-shader-l256"></a>
### Macro: `PLATFORM_SUPPORTS_PRIMITIVE_ID_IN_PIXEL_SHADER`

- line: 256
- snippet: `#define PLATFORM_SUPPORTS_PRIMITIVE_ID_IN_PIXEL_SHADER`

<a id="mc-unity-dxc-subpass-input-type-index-l265"></a>
### Macro: `UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX`

- line: 265
- snippet: `#define UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX(type, idx) [[vk::input_attachment_index(idx)]] SubpassInput<type##4> hlslcc_fbinput_##idx`

<a id="mc-unity-dxc-subpass-input-type-index-ms-l266"></a>
### Macro: `UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX_MS`

- line: 266
- snippet: `#define UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX_MS(type, idx) [[vk::input_attachment_index(idx)]] SubpassInputMS<type##4> hlslcc_fbinput_##idx`

<a id="mc-unity-dxc-subpass-input-type-index-l269"></a>
### Macro: `UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX`

- line: 269
- snippet: `#define UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX(type, idx) Texture2D dxc_dummy_fbinput_resource##idx; static type DXC_DummySubpassVariable##idx = type(0).xxxx;`

<a id="mc-unity-dxc-subpass-input-type-index-ms-l270"></a>
### Macro: `UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX_MS`

- line: 270
- snippet: `#define UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX_MS(type, idx) Texture2D dxc_dummy_fbinput_resource##idx; static type DXC_DummySubpassVariable##idx = type(0).xxxx`

<a id="mc-framebuffer-input-float-l273"></a>
### Macro: `FRAMEBUFFER_INPUT_FLOAT`

- line: 273
- snippet: `#define FRAMEBUFFER_INPUT_FLOAT(idx) UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX(float, idx)`

<a id="mc-framebuffer-input-float-ms-l274"></a>
### Macro: `FRAMEBUFFER_INPUT_FLOAT_MS`

- line: 274
- snippet: `#define FRAMEBUFFER_INPUT_FLOAT_MS(idx) UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX_MS(float, idx)`

<a id="mc-framebuffer-input-half-l276"></a>
### Macro: `FRAMEBUFFER_INPUT_HALF`

- line: 276
- snippet: `#define FRAMEBUFFER_INPUT_HALF(idx) UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX(half, idx)`

<a id="mc-framebuffer-input-half-ms-l277"></a>
### Macro: `FRAMEBUFFER_INPUT_HALF_MS`

- line: 277
- snippet: `#define FRAMEBUFFER_INPUT_HALF_MS(idx) UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX_MS(half, idx)`

<a id="mc-framebuffer-input-int-l279"></a>
### Macro: `FRAMEBUFFER_INPUT_INT`

- line: 279
- snippet: `#define FRAMEBUFFER_INPUT_INT(idx) UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX(int, idx)`

<a id="mc-framebuffer-input-int-ms-l280"></a>
### Macro: `FRAMEBUFFER_INPUT_INT_MS`

- line: 280
- snippet: `#define FRAMEBUFFER_INPUT_INT_MS(idx) UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX_MS(int, idx)`

<a id="mc-framebuffer-input-uint-l282"></a>
### Macro: `FRAMEBUFFER_INPUT_UINT`

- line: 282
- snippet: `#define FRAMEBUFFER_INPUT_UINT(idx) UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX(uint, idx)`

<a id="mc-framebuffer-input-uint-ms-l283"></a>
### Macro: `FRAMEBUFFER_INPUT_UINT_MS`

- line: 283
- snippet: `#define FRAMEBUFFER_INPUT_UINT_MS(idx) UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX_MS(uint, idx)`

<a id="mc-load-framebuffer-input-l286"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT`

- line: 286
- snippet: `#define LOAD_FRAMEBUFFER_INPUT(idx, v2fname) hlslcc_fbinput_##idx.SubpassLoad()`

<a id="mc-load-framebuffer-input-ms-l287"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT_MS`

- line: 287
- snippet: `#define LOAD_FRAMEBUFFER_INPUT_MS(idx, sampleIdx, v2fname) hlslcc_fbinput_##idx.SubpassLoad(sampleIdx)`

<a id="mc-load-framebuffer-input-l289"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT`

- line: 289
- snippet: `#define LOAD_FRAMEBUFFER_INPUT(idx, v2fname) DXC_DummySubpassVariable##idx`

<a id="mc-load-framebuffer-input-ms-l290"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT_MS`

- line: 290
- snippet: `#define LOAD_FRAMEBUFFER_INPUT_MS(idx, sampleIdx, v2fname) DXC_DummySubpassVariable##idx`

<a id="mc-renderpass-declare-fallback-l312"></a>
### Macro: `RENDERPASS_DECLARE_FALLBACK`

- line: 312
- snippet: `#define RENDERPASS_DECLARE_FALLBACK(T, idx)                                                             \`

<a id="mc-renderpass-declare-fallback-ms-l318"></a>
### Macro: `RENDERPASS_DECLARE_FALLBACK_MS`

- line: 318
- snippet: `#define RENDERPASS_DECLARE_FALLBACK_MS(T, idx)                                                          \`

<a id="mc-framebuffer-input-float-l325"></a>
### Macro: `FRAMEBUFFER_INPUT_FLOAT`

- line: 325
- snippet: `#define FRAMEBUFFER_INPUT_FLOAT(idx)                                                                    \`

<a id="mc-framebuffer-input-float-ms-l329"></a>
### Macro: `FRAMEBUFFER_INPUT_FLOAT_MS`

- line: 329
- snippet: `#define FRAMEBUFFER_INPUT_FLOAT_MS(idx)                                                                 \`

<a id="mc-framebuffer-input-half-l333"></a>
### Macro: `FRAMEBUFFER_INPUT_HALF`

- line: 333
- snippet: `#define FRAMEBUFFER_INPUT_HALF(idx)                                                                     \`

<a id="mc-framebuffer-input-half-ms-l337"></a>
### Macro: `FRAMEBUFFER_INPUT_HALF_MS`

- line: 337
- snippet: `#define FRAMEBUFFER_INPUT_HALF_MS(idx)                                                                  \`

<a id="mc-framebuffer-input-int-l341"></a>
### Macro: `FRAMEBUFFER_INPUT_INT`

- line: 341
- snippet: `#define FRAMEBUFFER_INPUT_INT(idx)                                                                      \`

<a id="mc-framebuffer-input-int-ms-l345"></a>
### Macro: `FRAMEBUFFER_INPUT_INT_MS`

- line: 345
- snippet: `#define FRAMEBUFFER_INPUT_INT_MS(idx)                                                                   \`

<a id="mc-framebuffer-input-uint-l349"></a>
### Macro: `FRAMEBUFFER_INPUT_UINT`

- line: 349
- snippet: `#define FRAMEBUFFER_INPUT_UINT(idx)                                                                     \`

<a id="mc-framebuffer-input-uint-ms-l353"></a>
### Macro: `FRAMEBUFFER_INPUT_UINT_MS`

- line: 353
- snippet: `#define FRAMEBUFFER_INPUT_UINT_MS(idx)                                                                  \`

<a id="mc-load-framebuffer-input-l357"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT`

- line: 357
- snippet: `#define LOAD_FRAMEBUFFER_INPUT(idx, v2fname) ReadFBInput_##idx(hlslcc_fbfetch_##idx, uint2(v2fname.xy))`

<a id="mc-load-framebuffer-input-ms-l358"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT_MS`

- line: 358
- snippet: `#define LOAD_FRAMEBUFFER_INPUT_MS(idx, sampleIdx, v2fname) ReadFBInput_##idx(hlslcc_fbfetch_##idx, uint2(v2fname.xy), sampleIdx)`

<a id="mc-framebuffer-input-float-l363"></a>
### Macro: `FRAMEBUFFER_INPUT_FLOAT`

- line: 363
- snippet: `#define FRAMEBUFFER_INPUT_FLOAT(idx) cbuffer hlslcc_SubpassInput_f_##idx { float4 hlslcc_fbinput_##idx; }`

<a id="mc-framebuffer-input-float-ms-l364"></a>
### Macro: `FRAMEBUFFER_INPUT_FLOAT_MS`

- line: 364
- snippet: `#define FRAMEBUFFER_INPUT_FLOAT_MS(idx) cbuffer hlslcc_SubpassInput_F_##idx { float4 hlslcc_fbinput_##idx[8]; }`

<a id="mc-framebuffer-input-half-l366"></a>
### Macro: `FRAMEBUFFER_INPUT_HALF`

- line: 366
- snippet: `#define FRAMEBUFFER_INPUT_HALF(idx) cbuffer hlslcc_SubpassInput_h_##idx { half4 hlslcc_fbinput_##idx; }`

<a id="mc-framebuffer-input-half-ms-l367"></a>
### Macro: `FRAMEBUFFER_INPUT_HALF_MS`

- line: 367
- snippet: `#define FRAMEBUFFER_INPUT_HALF_MS(idx) cbuffer hlslcc_SubpassInput_H_##idx { half4 hlslcc_fbinput_##idx[8]; }`

<a id="mc-framebuffer-input-int-l369"></a>
### Macro: `FRAMEBUFFER_INPUT_INT`

- line: 369
- snippet: `#define FRAMEBUFFER_INPUT_INT(idx) cbuffer hlslcc_SubpassInput_i_##idx { int4 hlslcc_fbinput_##idx; }`

<a id="mc-framebuffer-input-int-ms-l370"></a>
### Macro: `FRAMEBUFFER_INPUT_INT_MS`

- line: 370
- snippet: `#define FRAMEBUFFER_INPUT_INT_MS(idx) cbuffer hlslcc_SubpassInput_I_##idx { int4 hlslcc_fbinput_##idx[8]; }`

<a id="mc-framebuffer-input-uint-l372"></a>
### Macro: `FRAMEBUFFER_INPUT_UINT`

- line: 372
- snippet: `#define FRAMEBUFFER_INPUT_UINT(idx) cbuffer hlslcc_SubpassInput_u_##idx { uint4 hlslcc_fbinput_##idx; }`

<a id="mc-framebuffer-input-uint-ms-l373"></a>
### Macro: `FRAMEBUFFER_INPUT_UINT_MS`

- line: 373
- snippet: `#define FRAMEBUFFER_INPUT_UINT_MS(idx) cbuffer hlslcc_SubpassInput_U_##idx { uint4 hlslcc_fbinput_##idx[8]; }`

<a id="mc-load-framebuffer-input-l375"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT`

- line: 375
- snippet: `#define LOAD_FRAMEBUFFER_INPUT(idx, v2fname) hlslcc_fbinput_##idx`

<a id="mc-load-framebuffer-input-ms-l376"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT_MS`

- line: 376
- snippet: `#define LOAD_FRAMEBUFFER_INPUT_MS(idx, sampleIdx, v2fname) hlslcc_fbinput_##idx[sampleIdx]`

<a id="mc-framebuffer-input-float-l383"></a>
### Macro: `FRAMEBUFFER_INPUT_FLOAT`

- line: 383
- snippet: `#define FRAMEBUFFER_INPUT_FLOAT(idx) TEXTURE2D_FLOAT(_UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-framebuffer-input-half-l384"></a>
### Macro: `FRAMEBUFFER_INPUT_HALF`

- line: 384
- snippet: `#define FRAMEBUFFER_INPUT_HALF(idx) TEXTURE2D_HALF(_UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-framebuffer-input-int-l385"></a>
### Macro: `FRAMEBUFFER_INPUT_INT`

- line: 385
- snippet: `#define FRAMEBUFFER_INPUT_INT(idx) TYPED_TEXTURE2D(int4, _UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-framebuffer-input-uint-l386"></a>
### Macro: `FRAMEBUFFER_INPUT_UINT`

- line: 386
- snippet: `#define FRAMEBUFFER_INPUT_UINT(idx) TYPED_TEXTURE2D(uint4, _UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-load-framebuffer-input-l388"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT`

- line: 388
- snippet: `#define LOAD_FRAMEBUFFER_INPUT(idx, v2fvertexname) _UnityFBInput##idx.Load(uint3(v2fvertexname.xy, 0))`

<a id="mc-framebuffer-input-float-ms-l390"></a>
### Macro: `FRAMEBUFFER_INPUT_FLOAT_MS`

- line: 390
- snippet: `#define FRAMEBUFFER_INPUT_FLOAT_MS(idx) Texture2DMS<float4> _UnityFBInput##idx; float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-framebuffer-input-half-ms-l391"></a>
### Macro: `FRAMEBUFFER_INPUT_HALF_MS`

- line: 391
- snippet: `#define FRAMEBUFFER_INPUT_HALF_MS(idx) Texture2DMS<float4> _UnityFBInput##idx; float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-framebuffer-input-int-ms-l392"></a>
### Macro: `FRAMEBUFFER_INPUT_INT_MS`

- line: 392
- snippet: `#define FRAMEBUFFER_INPUT_INT_MS(idx) Texture2DMS<int4> _UnityFBInput##idx; float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-framebuffer-input-uint-ms-l393"></a>
### Macro: `FRAMEBUFFER_INPUT_UINT_MS`

- line: 393
- snippet: `#define FRAMEBUFFER_INPUT_UINT_MS(idx) Texture2DMS<uint4> _UnityFBInput##idx; float4 _UnityFBInput##idx##_TexelSize`

<a id="mc-load-framebuffer-input-ms-l395"></a>
### Macro: `LOAD_FRAMEBUFFER_INPUT_MS`

- line: 395
- snippet: `#define LOAD_FRAMEBUFFER_INPUT_MS(idx, sampleIdx, v2fvertexname) _UnityFBInput##idx.Load(uint2(v2fvertexname.xy), sampleIdx)`

<a id="mc-global-resource-l403"></a>
### Macro: `GLOBAL_RESOURCE`

- line: 403
- snippet: `#define GLOBAL_RESOURCE(type, name, reg) type name : register(reg, space1);`

<a id="mc-global-cbuffer-start-l404"></a>
### Macro: `GLOBAL_CBUFFER_START`

- line: 404
- snippet: `#define GLOBAL_CBUFFER_START(name, reg) cbuffer name : register(reg, space1) {`

<a id="mc-global-texture2d-l405"></a>
### Macro: `GLOBAL_TEXTURE2D`

- line: 405
- snippet: `#define GLOBAL_TEXTURE2D(name, reg) TEXTURE2D(name) : register(reg, space1)`

<a id="mc-global-texture2d-array-l406"></a>
### Macro: `GLOBAL_TEXTURE2D_ARRAY`

- line: 406
- snippet: `#define GLOBAL_TEXTURE2D_ARRAY(name, reg) TEXTURE2D_ARRAY(name) : register(reg, space1)`

<a id="mc-global-texturecube-array-l407"></a>
### Macro: `GLOBAL_TEXTURECUBE_ARRAY`

- line: 407
- snippet: `#define GLOBAL_TEXTURECUBE_ARRAY(name, reg) TEXTURECUBE_ARRAY(name) : register(reg, space1)`

<a id="mc-global-resource-l409"></a>
### Macro: `GLOBAL_RESOURCE`

- line: 409
- snippet: `#define GLOBAL_RESOURCE(type, name, reg) type name;`

<a id="mc-global-cbuffer-start-l410"></a>
### Macro: `GLOBAL_CBUFFER_START`

- line: 410
- snippet: `#define GLOBAL_CBUFFER_START(name, reg) CBUFFER_START(name)`

<a id="mc-global-texture2d-l411"></a>
### Macro: `GLOBAL_TEXTURE2D`

- line: 411
- snippet: `#define GLOBAL_TEXTURE2D(name, reg) TEXTURE2D(name)`

<a id="mc-global-texture2d-array-l412"></a>
### Macro: `GLOBAL_TEXTURE2D_ARRAY`

- line: 412
- snippet: `#define GLOBAL_TEXTURE2D_ARRAY(name, reg) TEXTURE2D_ARRAY(name)`

<a id="mc-global-texturecube-array-l413"></a>
### Macro: `GLOBAL_TEXTURECUBE_ARRAY`

- line: 413
- snippet: `#define GLOBAL_TEXTURECUBE_ARRAY(name, reg) TEXTURECUBE_ARRAY(name)`

<a id="mc-waveactivealltrue-l422"></a>
### Macro: `WaveActiveAllTrue`

- line: 422
- snippet: `#define WaveActiveAllTrue ERROR_ON_UNSUPPORTED_FUNCTION(WaveActiveAllTrue)`

<a id="mc-waveactiveanytrue-l423"></a>
### Macro: `WaveActiveAnyTrue`

- line: 423
- snippet: `#define WaveActiveAnyTrue ERROR_ON_UNSUPPORTED_FUNCTION(WaveActiveAnyTrue)`

<a id="mc-wavegetlaneindex-l424"></a>
### Macro: `WaveGetLaneIndex`

- line: 424
- snippet: `#define WaveGetLaneIndex ERROR_ON_UNSUPPORTED_FUNCTION(WaveGetLaneIndex)`

<a id="mc-waveisfirstlane-l425"></a>
### Macro: `WaveIsFirstLane`

- line: 425
- snippet: `#define WaveIsFirstLane ERROR_ON_UNSUPPORTED_FUNCTION(WaveIsFirstLane)`

<a id="mc-getwaveid-l426"></a>
### Macro: `GetWaveID`

- line: 426
- snippet: `#define GetWaveID ERROR_ON_UNSUPPORTED_FUNCTION(GetWaveID)`

<a id="mc-waveactivemin-l427"></a>
### Macro: `WaveActiveMin`

- line: 427
- snippet: `#define WaveActiveMin ERROR_ON_UNSUPPORTED_FUNCTION(WaveActiveMin)`

<a id="mc-waveactivemax-l428"></a>
### Macro: `WaveActiveMax`

- line: 428
- snippet: `#define WaveActiveMax ERROR_ON_UNSUPPORTED_FUNCTION(WaveActiveMax)`

<a id="mc-waveactiveballot-l429"></a>
### Macro: `WaveActiveBallot`

- line: 429
- snippet: `#define WaveActiveBallot ERROR_ON_UNSUPPORTED_FUNCTION(WaveActiveBallot)`

<a id="mc-waveactivesum-l430"></a>
### Macro: `WaveActiveSum`

- line: 430
- snippet: `#define WaveActiveSum ERROR_ON_UNSUPPORTED_FUNCTION(WaveActiveSum)`

<a id="mc-waveactivebitand-l431"></a>
### Macro: `WaveActiveBitAnd`

- line: 431
- snippet: `#define WaveActiveBitAnd ERROR_ON_UNSUPPORTED_FUNCTION(WaveActiveBitAnd)`

<a id="mc-waveactivebitor-l432"></a>
### Macro: `WaveActiveBitOr`

- line: 432
- snippet: `#define WaveActiveBitOr ERROR_ON_UNSUPPORTED_FUNCTION(WaveActiveBitOr)`

<a id="mc-wavegetlanecount-l433"></a>
### Macro: `WaveGetLaneCount`

- line: 433
- snippet: `#define WaveGetLaneCount ERROR_ON_UNSUPPORTED_FUNCTION(WaveGetLaneCount)`

<a id="mc-waveishelperlane-l434"></a>
### Macro: `WaveIsHelperLane`

- line: 434
- snippet: `#define WaveIsHelperLane ERROR_ON_UNSUPPORTED_FUNCTION(WaveIsHelperLane)`

<a id="mc-lane-swizzle-offset-l440"></a>
### Macro: `LANE_SWIZZLE_OFFSET`

- line: 440
- snippet: `#define LANE_SWIZZLE_OFFSET(andMask, orMask, xorMask)  (andMask | (orMask << 5) | (xorMask << 10))`

<a id="fn-bitfieldextract-l449"></a>
### Function: `BitFieldExtract`

- line: 449
- snippet: `uint BitFieldExtract(uint data, uint offset, uint numBits)`

<a id="fn-bitfieldextractsignextend-l460"></a>
### Function: `BitFieldExtractSignExtend`

- line: 460
- snippet: `int BitFieldExtractSignExtend(int data, uint offset, uint numBits)`

<a id="fn-bitfieldinsert-l472"></a>
### Function: `BitFieldInsert`

- line: 472
- snippet: `uint BitFieldInsert(uint mask, uint src, uint dst)`

<a id="fn-isbitset-l478"></a>
### Function: `IsBitSet`

- line: 478
- snippet: `bool IsBitSet(uint data, uint offset)`

<a id="fn-setbit-l483"></a>
### Function: `SetBit`

- line: 483
- snippet: `void SetBit(inout uint data, uint offset)`

<a id="fn-clearbit-l488"></a>
### Function: `ClearBit`

- line: 488
- snippet: `void ClearBit(inout uint data, uint offset)`

<a id="fn-togglebit-l493"></a>
### Function: `ToggleBit`

- line: 493
- snippet: `void ToggleBit(inout uint data, uint offset)`

<a id="fn-getquadoffset-l522"></a>
### Function: `GetQuadOffset`

- line: 522
- snippet: `float2 GetQuadOffset(int2 screenPos)`

<a id="fn-quadreadacrossx-l528"></a>
### Function: `QuadReadAcrossX`

- line: 528
- snippet: `float QuadReadAcrossX(float value, int2 screenPos)`

<a id="fn-quadreadacrossy-l533"></a>
### Function: `QuadReadAcrossY`

- line: 533
- snippet: `float QuadReadAcrossY(float value, int2 screenPos)`

<a id="fn-quadreadacrossdiagonal-l538"></a>
### Function: `QuadReadAcrossDiagonal`

- line: 538
- snippet: `float QuadReadAcrossDiagonal(float value, int2 screenPos)`

<a id="fn-quadreadfloat3acrossx-l547"></a>
### Function: `QuadReadFloat3AcrossX`

- line: 547
- snippet: `float3 QuadReadFloat3AcrossX(float3 val, int2 positionSS)`

<a id="fn-quadreadfloat4acrossx-l552"></a>
### Function: `QuadReadFloat4AcrossX`

- line: 552
- snippet: `float4 QuadReadFloat4AcrossX(float4 val, int2 positionSS)`

<a id="fn-quadreadfloat3acrossy-l557"></a>
### Function: `QuadReadFloat3AcrossY`

- line: 557
- snippet: `float3 QuadReadFloat3AcrossY(float3 val, int2 positionSS)`

<a id="fn-quadreadfloat4acrossy-l562"></a>
### Function: `QuadReadFloat4AcrossY`

- line: 562
- snippet: `float4 QuadReadFloat4AcrossY(float4 val, int2 positionSS)`

<a id="fn-quadreadfloat3acrossdiagonal-l567"></a>
### Function: `QuadReadFloat3AcrossDiagonal`

- line: 567
- snippet: `float3 QuadReadFloat3AcrossDiagonal(float3 val, int2 positionSS)`

<a id="fn-quadreadfloat4acrossdiagonal-l572"></a>
### Function: `QuadReadFloat4AcrossDiagonal`

- line: 572
- snippet: `float4 QuadReadFloat4AcrossDiagonal(float4 val, int2 positionSS)`

<a id="mc-cubemapface-positive-x-l579"></a>
### Macro: `CUBEMAPFACE_POSITIVE_X`

- line: 579
- snippet: `#define CUBEMAPFACE_POSITIVE_X 0`

<a id="mc-cubemapface-negative-x-l580"></a>
### Macro: `CUBEMAPFACE_NEGATIVE_X`

- line: 580
- snippet: `#define CUBEMAPFACE_NEGATIVE_X 1`

<a id="mc-cubemapface-positive-y-l581"></a>
### Macro: `CUBEMAPFACE_POSITIVE_Y`

- line: 581
- snippet: `#define CUBEMAPFACE_POSITIVE_Y 2`

<a id="mc-cubemapface-negative-y-l582"></a>
### Macro: `CUBEMAPFACE_NEGATIVE_Y`

- line: 582
- snippet: `#define CUBEMAPFACE_NEGATIVE_Y 3`

<a id="mc-cubemapface-positive-z-l583"></a>
### Macro: `CUBEMAPFACE_POSITIVE_Z`

- line: 583
- snippet: `#define CUBEMAPFACE_POSITIVE_Z 4`

<a id="mc-cubemapface-negative-z-l584"></a>
### Macro: `CUBEMAPFACE_NEGATIVE_Z`

- line: 584
- snippet: `#define CUBEMAPFACE_NEGATIVE_Z 5`

<a id="fn-cubemapfaceid-l587"></a>
### Function: `CubeMapFaceID`

- line: 587
- snippet: `float CubeMapFaceID(float3 dir)`

<a id="fn-if-l595"></a>
### Function: `if`

- line: 595
- snippet: `else if (abs(dir.y) >= abs(dir.x))`

<a id="fn-isnan-l609"></a>
### Function: `IsNaN`

- line: 609
- snippet: `bool IsNaN(float x)`

<a id="fn-anyisnan-l614"></a>
### Function: `AnyIsNaN`

- line: 614
- snippet: `bool AnyIsNaN(float2 v)`

<a id="fn-anyisnan-l619"></a>
### Function: `AnyIsNaN`

- line: 619
- snippet: `bool AnyIsNaN(float3 v)`

<a id="fn-anyisnan-l624"></a>
### Function: `AnyIsNaN`

- line: 624
- snippet: `bool AnyIsNaN(float4 v)`

<a id="fn-isinf-l629"></a>
### Function: `IsInf`

- line: 629
- snippet: `bool IsInf(float x)`

<a id="fn-anyisinf-l634"></a>
### Function: `AnyIsInf`

- line: 634
- snippet: `bool AnyIsInf(float2 v)`

<a id="fn-anyisinf-l639"></a>
### Function: `AnyIsInf`

- line: 639
- snippet: `bool AnyIsInf(float3 v)`

<a id="fn-anyisinf-l644"></a>
### Function: `AnyIsInf`

- line: 644
- snippet: `bool AnyIsInf(float4 v)`

<a id="fn-isfinite-l649"></a>
### Function: `IsFinite`

- line: 649
- snippet: `bool IsFinite(float x)`

<a id="fn-sanitizefinite-l654"></a>
### Function: `SanitizeFinite`

- line: 654
- snippet: `float SanitizeFinite(float x)`

<a id="fn-ispositivefinite-l659"></a>
### Function: `IsPositiveFinite`

- line: 659
- snippet: `bool IsPositiveFinite(float x)`

<a id="fn-sanitizepositivefinite-l664"></a>
### Function: `SanitizePositiveFinite`

- line: 664
- snippet: `float SanitizePositiveFinite(float x)`

<a id="fn-degtorad-l673"></a>
### Function: `DegToRad`

- line: 673
- snippet: `real DegToRad(real deg)`

<a id="fn-radtodeg-l678"></a>
### Function: `RadToDeg`

- line: 678
- snippet: `real RadToDeg(real rad)`

<a id="fn-ispower2-l687"></a>
### Function: `IsPower2`

- line: 687
- snippet: `bool IsPower2(uint x)`

<a id="fn-fastacospos-l694"></a>
### Function: `FastACosPos`

- line: 694
- snippet: `real FastACosPos(real inX)`

<a id="fn-fastacos-l706"></a>
### Function: `FastACos`

- line: 706
- snippet: `real FastACos(real inX)`

<a id="fn-fastasin-l716"></a>
### Function: `FastASin`

- line: 716
- snippet: `real FastASin(real x)`

<a id="fn-fastatanpos-l725"></a>
### Function: `FastATanPos`

- line: 725
- snippet: `real FastATanPos(real x)`

<a id="fn-fastatan-l738"></a>
### Function: `FastATan`

- line: 738
- snippet: `real FastATan(real x)`

<a id="fn-fastatan2-l744"></a>
### Function: `FastAtan2`

- line: 744
- snippet: `real FastAtan2(real y, real x)`

<a id="fn-fastlog2-l750"></a>
### Function: `FastLog2`

- line: 750
- snippet: `uint FastLog2(uint x)`

<a id="fn-eps-float-l800"></a>
### Function: `Eps_float`

- line: 800
- snippet: `float Eps_float() { return FLT_EPS; }`

<a id="fn-min-float-l801"></a>
### Function: `Min_float`

- line: 801
- snippet: `float Min_float() { return FLT_MIN; }`

<a id="fn-max-float-l802"></a>
### Function: `Max_float`

- line: 802
- snippet: `float Max_float() { return FLT_MAX; }`

<a id="fn-eps-half-l803"></a>
### Function: `Eps_half`

- line: 803
- snippet: `half Eps_half() { return HALF_EPS; }`

<a id="fn-min-half-l804"></a>
### Function: `Min_half`

- line: 804
- snippet: `half Min_half() { return HALF_MIN; }`

<a id="fn-max-half-l805"></a>
### Function: `Max_half`

- line: 805
- snippet: `half Max_half() { return HALF_MAX; }`

<a id="fn-nearlyequal-l809"></a>
### Function: `NearlyEqual`

- line: 809
- snippet: `bool NearlyEqual(float a, float b, float epsilon)`

<a id="fn-copysign-l819"></a>
### Function: `CopySign`

- line: 819
- snippet: `float CopySign(float x, float s, bool ignoreNegZero = true)`

<a id="fn-fastsign-l840"></a>
### Function: `FastSign`

- line: 840
- snippet: `float FastSign(float s, bool ignoreNegZero = true)`

<a id="fn-orthonormalize-l849"></a>
### Function: `Orthonormalize`

- line: 849
- snippet: `real3 Orthonormalize(real3 tangent, real3 normal)`

<a id="fn-remaphalftexelcoordto01-l862"></a>
### Function: `RemapHalfTexelCoordTo01`

- line: 862
- snippet: `real2 RemapHalfTexelCoordTo01(real2 coord, real2 size)`

<a id="fn-remap01tohalftexelcoord-l871"></a>
### Function: `Remap01ToHalfTexelCoord`

- line: 871
- snippet: `real2 Remap01ToHalfTexelCoord(real2 coord, real2 size)`

<a id="fn-smoothstep01-l880"></a>
### Function: `Smoothstep01`

- line: 880
- snippet: `real Smoothstep01(real x)`

<a id="fn-smootherstep01-l885"></a>
### Function: `Smootherstep01`

- line: 885
- snippet: `real Smootherstep01(real x)`

<a id="fn-smootherstep-l890"></a>
### Function: `Smootherstep`

- line: 890
- snippet: `real Smootherstep(real a, real b, real t)`

<a id="fn-nlerp-l897"></a>
### Function: `NLerp`

- line: 897
- snippet: `float3 NLerp(float3 A, float3 B, float t)`

<a id="fn-length2-l902"></a>
### Function: `Length2`

- line: 902
- snippet: `float Length2(float3 v)`

<a id="fn-pow4-l908"></a>
### Function: `Pow4`

- line: 908
- snippet: `real Pow4(real x)`

<a id="fn-inverse-l917"></a>
### Function: `Inverse`

- line: 917
- snippet: `float4x4 Inverse(float4x4 m)`

<a id="fn-remap-l957"></a>
### Function: `Remap`

- line: 957
- snippet: `float Remap(float origFrom, float origTo, float targetFrom, float targetTo, float value)`

<a id="fn-rotatevectorbyquat-l962"></a>
### Function: `RotateVectorByQuat`

- line: 962
- snippet: `float3 RotateVectorByQuat(float4 quarternion, float3 v)`

<a id="fn-computetexturelod-l998"></a>
### Function: `ComputeTextureLOD`

- line: 998
- snippet: `float ComputeTextureLOD(float2 uvdx, float2 uvdy, float2 scale, float bias = 0.0)`

<a id="fn-computetexturelod-l1007"></a>
### Function: `ComputeTextureLOD`

- line: 1007
- snippet: `float ComputeTextureLOD(float2 uv, float bias = 0.0)`

<a id="fn-computetexturelod-l1016"></a>
### Function: `ComputeTextureLOD`

- line: 1016
- snippet: `float ComputeTextureLOD(float2 uv, float2 texelSize, float bias = 0.0)`

<a id="fn-computetexturelod-l1024"></a>
### Function: `ComputeTextureLOD`

- line: 1024
- snippet: `float ComputeTextureLOD(float3 duvw_dx, float3 duvw_dy, float3 duvw_dz, float scale, float bias = 0.0)`

<a id="mc-mip-count-supported-l1032"></a>
### Macro: `MIP_COUNT_SUPPORTED`

- line: 1032
- snippet: `#define MIP_COUNT_SUPPORTED 1`

<a id="mc-mip-count-supported-l1039"></a>
### Macro: `MIP_COUNT_SUPPORTED`

- line: 1039
- snippet: `#define MIP_COUNT_SUPPORTED 1`

<a id="fn-getmipcount-l1043"></a>
### Function: `GetMipCount`

- line: 1043
- snippet: `uint GetMipCount(TEXTURE2D_PARAM(tex, smp))`

<a id="mc-dxc-sampler-compatibility-l1062"></a>
### Macro: `DXC_SAMPLER_COMPATIBILITY`

- line: 1062
- snippet: `#define DXC_SAMPLER_COMPATIBILITY 1`

<a id="mc-sampler1d-f-l1066"></a>
### Macro: `sampler1D_f`

- line: 1066
- snippet: `#define sampler1D_f sampler1D`

<a id="mc-sampler2d-f-l1067"></a>
### Macro: `sampler2D_f`

- line: 1067
- snippet: `#define sampler2D_f sampler2D`

<a id="mc-sampler3d-f-l1068"></a>
### Macro: `sampler3D_f`

- line: 1068
- snippet: `#define sampler3D_f sampler3D`

<a id="mc-samplercube-f-l1069"></a>
### Macro: `samplerCUBE_f`

- line: 1069
- snippet: `#define samplerCUBE_f samplerCUBE`

<a id="st-sampler1d-f-l1072"></a>
### Struct: `sampler1D_f`

- line: 1072
- snippet: `struct sampler1D_f      { Texture1D<float4> t; SamplerState s; };`

<a id="st-sampler2d-f-l1073"></a>
### Struct: `sampler2D_f`

- line: 1073
- snippet: `struct sampler2D_f      { Texture2D<float4> t; SamplerState s; };`

<a id="st-sampler3d-f-l1074"></a>
### Struct: `sampler3D_f`

- line: 1074
- snippet: `struct sampler3D_f      { Texture3D<float4> t; SamplerState s; };`

<a id="st-samplercube-f-l1075"></a>
### Struct: `samplerCUBE_f`

- line: 1075
- snippet: `struct samplerCUBE_f    { TextureCube<float4> t; SamplerState s; };`

<a id="st-sampler1d-h-l1110"></a>
### Struct: `sampler1D_h`

- line: 1110
- snippet: `struct sampler1D_h      { Texture1D<min16float4> t; SamplerState s; };`

<a id="st-sampler2d-h-l1111"></a>
### Struct: `sampler2D_h`

- line: 1111
- snippet: `struct sampler2D_h      { Texture2D<min16float4> t; SamplerState s; };`

<a id="st-sampler3d-h-l1112"></a>
### Struct: `sampler3D_h`

- line: 1112
- snippet: `struct sampler3D_h      { Texture3D<min16float4> t; SamplerState s; };`

<a id="st-samplercube-h-l1113"></a>
### Struct: `samplerCUBE_h`

- line: 1113
- snippet: `struct samplerCUBE_h    { TextureCube<min16float4> t; SamplerState s; };`

<a id="fn-directiontolatlongcoordinate-l1148"></a>
### Function: `DirectionToLatLongCoordinate`

- line: 1148
- snippet: `float2 DirectionToLatLongCoordinate(float3 unDir)`

<a id="fn-latlongtodirectioncoordinate-l1155"></a>
### Function: `LatlongToDirectionCoordinate`

- line: 1155
- snippet: `float3 LatlongToDirectionCoordinate(float2 coord)`

<a id="fn-orientationtodirection-l1170"></a>
### Function: `OrientationToDirection`

- line: 1170
- snippet: `float2 OrientationToDirection(float orientation)`

<a id="fn-linear01depthfromnear-l1184"></a>
### Function: `Linear01DepthFromNear`

- line: 1184
- snippet: `float Linear01DepthFromNear(float depth, float4 zBufferParam)`

<a id="fn-linear01depth-l1198"></a>
### Function: `Linear01Depth`

- line: 1198
- snippet: `float Linear01Depth(float depth, float4 zBufferParam)`

<a id="fn-lineareyedepth-l1208"></a>
### Function: `LinearEyeDepth`

- line: 1208
- snippet: `float LinearEyeDepth(float depth, float4 zBufferParam)`

<a id="fn-lineareyedepth-l1217"></a>
### Function: `LinearEyeDepth`

- line: 1217
- snippet: `float LinearEyeDepth(float2 positionNDC, float deviceDepth, float4 invProjParam)`

<a id="fn-lineareyedepth-l1229"></a>
### Function: `LinearEyeDepth`

- line: 1229
- snippet: `float LinearEyeDepth(float3 positionWS, float4x4 viewMatrix)`

<a id="fn-encodelogarithmicdepthgeneralized-l1244"></a>
### Function: `EncodeLogarithmicDepthGeneralized`

- line: 1244
- snippet: `float EncodeLogarithmicDepthGeneralized(float z, float4 encodingParams)`

<a id="fn-decodelogarithmicdepthgeneralized-l1258"></a>
### Function: `DecodeLogarithmicDepthGeneralized`

- line: 1258
- snippet: `float DecodeLogarithmicDepthGeneralized(float d, float4 decodingParams)`

<a id="fn-encodelogarithmicdepth-l1267"></a>
### Function: `EncodeLogarithmicDepth`

- line: 1267
- snippet: `float EncodeLogarithmicDepth(float z, float4 encodingParams)`

<a id="fn-decodelogarithmicdepth-l1279"></a>
### Function: `DecodeLogarithmicDepth`

- line: 1279
- snippet: `float DecodeLogarithmicDepth(float d, float4 encodingParams)`

<a id="fn-encodeinfinitedepth-l1288"></a>
### Function: `EncodeInfiniteDepth`

- line: 1288
- snippet: `float EncodeInfiniteDepth(float depth, float near)`

<a id="fn-decodeinfinitedepth-l1294"></a>
### Function: `DecodeInfiniteDepth`

- line: 1294
- snippet: `float DecodeInfiniteDepth(float z, float near)`

<a id="fn-compositeover-l1299"></a>
### Function: `CompositeOver`

- line: 1299
- snippet: `real4 CompositeOver(real4 front, real4 back)`

<a id="fn-compositeover-l1304"></a>
### Function: `CompositeOver`

- line: 1304
- snippet: `void CompositeOver(real3 colorFront, real3 alphaFront, real3 colorBack, real3 alphaBack, out real3 color, out real3 alpha)`

<a id="fn-computeclipspaceposition-l1325"></a>
### Function: `ComputeClipSpacePosition`

- line: 1325
- snippet: `float4 ComputeClipSpacePosition(float2 positionNDC, float deviceDepth)`

<a id="fn-computeclipspaceposition-l1344"></a>
### Function: `ComputeClipSpacePosition`

- line: 1344
- snippet: `float4 ComputeClipSpacePosition(float3 position, float4x4 clipSpaceTransform = k_identity4x4)`

<a id="fn-computenormalizeddevicecoordinateswithz-l1354"></a>
### Function: `ComputeNormalizedDeviceCoordinatesWithZ`

- line: 1354
- snippet: `float3 ComputeNormalizedDeviceCoordinatesWithZ(float3 position, float4x4 clipSpaceTransform = k_identity4x4)`

<a id="fn-computenormalizeddevicecoordinates-l1376"></a>
### Function: `ComputeNormalizedDeviceCoordinates`

- line: 1376
- snippet: `float2 ComputeNormalizedDeviceCoordinates(float3 position, float4x4 clipSpaceTransform = k_identity4x4)`

<a id="fn-computeviewspaceposition-l1381"></a>
### Function: `ComputeViewSpacePosition`

- line: 1381
- snippet: `float3 ComputeViewSpacePosition(float2 positionNDC, float deviceDepth, float4x4 invProjMatrix)`

<a id="fn-computeworldspaceposition-l1390"></a>
### Function: `ComputeWorldSpacePosition`

- line: 1390
- snippet: `float3 ComputeWorldSpacePosition(float2 positionNDC, float deviceDepth, float4x4 invViewProjMatrix)`

<a id="fn-computeworldspaceposition-l1397"></a>
### Function: `ComputeWorldSpacePosition`

- line: 1397
- snippet: `float3 ComputeWorldSpacePosition(float4 positionCS, float4x4 invViewProjMatrix)`

<a id="st-positioninputs-l1408"></a>
### Struct: `PositionInputs`

- line: 1408
- snippet: `struct PositionInputs`

<a id="fn-getpositioninput-l1422"></a>
### Function: `GetPositionInput`

- line: 1422
- snippet: `PositionInputs GetPositionInput(float2 positionSS, float2 invScreenSize, uint2 tileCoord) // Specify explicit tile coordinates so that we can easily make it lane invariant for compute evaluation.`

<a id="fn-getpositioninput-l1439"></a>
### Function: `GetPositionInput`

- line: 1439
- snippet: `PositionInputs GetPositionInput(float2 positionSS, float2 invScreenSize)`

<a id="fn-getpositioninput-l1446"></a>
### Function: `GetPositionInput`

- line: 1446
- snippet: `PositionInputs GetPositionInput(float2 positionSS, float2 invScreenSize, float3 positionWS)`

<a id="fn-getpositioninput-l1456"></a>
### Function: `GetPositionInput`

- line: 1456
- snippet: `PositionInputs GetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth, float linearDepth, float3 positionWS, uint2 tileCoord)`

<a id="fn-getpositioninput-l1466"></a>
### Function: `GetPositionInput`

- line: 1466
- snippet: `PositionInputs GetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth, float linearDepth, float3 positionWS)`

<a id="fn-getpositioninput-l1474"></a>
### Function: `GetPositionInput`

- line: 1474
- snippet: `PositionInputs GetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth, float4x4 invViewProjMatrix, float4x4 viewMatrix, uint2 tileCoord)`

<a id="fn-getpositioninput-l1486"></a>
### Function: `GetPositionInput`

- line: 1486
- snippet: `PositionInputs GetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth, float4x4 invViewProjMatrix, float4x4 viewMatrix)`

<a id="fn-applydepthoffsetpositioninput-l1494"></a>
### Function: `ApplyDepthOffsetPositionInput`

- line: 1494
- snippet: `void ApplyDepthOffsetPositionInput(float3 V, float depthOffsetVS, float3 viewForwardDir, float4x4 viewProjMatrix, inout PositionInputs posInput)`

<a id="fn-packheightmap-l1513"></a>
### Function: `PackHeightmap`

- line: 1513
- snippet: `real4 PackHeightmap(real height)`

<a id="fn-unpackheightmap-l1519"></a>
### Function: `UnpackHeightmap`

- line: 1519
- snippet: `real UnpackHeightmap(real4 height)`

<a id="fn-packheightmap-l1529"></a>
### Function: `PackHeightmap`

- line: 1529
- snippet: `real4 PackHeightmap(real height)`

<a id="fn-unpackheightmap-l1534"></a>
### Function: `UnpackHeightmap`

- line: 1534
- snippet: `real UnpackHeightmap(real4 height)`

<a id="fn-hasflag-l1547"></a>
### Function: `HasFlag`

- line: 1547
- snippet: `bool HasFlag(uint bitfield, uint flag)`

<a id="fn-safenormalize-l1553"></a>
### Function: `SafeNormalize`

- line: 1553
- snippet: `float3 SafeNormalize(float3 inVec)`

<a id="fn-safenormalize-l1559"></a>
### Function: `SafeNormalize`

- line: 1559
- snippet: `half3 SafeNormalize(half3 inVec)`

<a id="fn-isnormalized-l1565"></a>
### Function: `IsNormalized`

- line: 1565
- snippet: `bool IsNormalized(float3 inVec)`

<a id="fn-isnormalized-l1571"></a>
### Function: `IsNormalized`

- line: 1571
- snippet: `bool IsNormalized(half3 inVec)`

<a id="fn-safediv-l1579"></a>
### Function: `SafeDiv`

- line: 1579
- snippet: `real SafeDiv(real numer, real denom)`

<a id="fn-safesqrt-l1585"></a>
### Function: `SafeSqrt`

- line: 1585
- snippet: `real SafeSqrt(real x)`

<a id="fn-sinfromcos-l1591"></a>
### Function: `SinFromCos`

- line: 1591
- snippet: `real SinFromCos(real cosX)`

<a id="fn-sphericaldot-l1597"></a>
### Function: `SphericalDot`

- line: 1597
- snippet: `real SphericalDot(real cosTheta1, real phi1, real cosTheta2, real phi2)`

<a id="fn-getfullscreentriangletexcoord-l1604"></a>
### Function: `GetFullScreenTriangleTexCoord`

- line: 1604
- snippet: `float2 GetFullScreenTriangleTexCoord(uint vertexID)`

<a id="fn-getfullscreentrianglevertexposition-l1613"></a>
### Function: `GetFullScreenTriangleVertexPosition`

- line: 1613
- snippet: `float4 GetFullScreenTriangleVertexPosition(uint vertexID, float z = UNITY_NEAR_CLIP_VALUE)`

<a id="fn-getquadtexcoord-l1632"></a>
### Function: `GetQuadTexCoord`

- line: 1632
- snippet: `float2 GetQuadTexCoord(uint vertexID)`

<a id="fn-getquadvertexposition-l1648"></a>
### Function: `GetQuadVertexPosition`

- line: 1648
- snippet: `float4 GetQuadVertexPosition(uint vertexID, float z = UNITY_NEAR_CLIP_VALUE)`

<a id="fn-lodditheringtransition-l1667"></a>
### Function: `LODDitheringTransition`

- line: 1667
- snippet: `void LODDitheringTransition(uint2 fadeMaskSeed, float ditherFactor)`

<a id="fn-getstencilvalue-l1682"></a>
### Function: `GetStencilValue`

- line: 1682
- snippet: `uint GetStencilValue(uint2 stencilBufferVal)`

<a id="fn-sharpenalpha-l1694"></a>
### Function: `SharpenAlpha`

- line: 1694
- snippet: `float SharpenAlpha(float alpha, float alphaClipTreshold)`

<a id="fn-repeatoctahedraluv-l1706"></a>
### Function: `RepeatOctahedralUV`

- line: 1706
- snippet: `float2 RepeatOctahedralUV(float u, float v)`

<a id="fn-if-l1719"></a>
### Function: `if`

- line: 1719
- snippet: `else if (u < 1.0f)`

## Code

```hlsl
#ifndef UNITY_COMMON_INCLUDED
#define UNITY_COMMON_INCLUDED

#if SHADER_API_MOBILE || SHADER_API_GLES3 || SHADER_API_SWITCH || SHADER_API_SWITCH2 || defined(UNITY_UNIFIED_SHADER_PRECISION_MODEL)
#pragma warning (disable : 3205) // conversion of larger type to smaller
#endif

// Convention:

// Unity is Y up and left handed in world space
// Caution: When going from world space to view space, unity is right handed in view space and the determinant of the matrix is negative
// For cubemap capture (reflection probe) view space is still left handed (cubemap convention) and the determinant is positive.

// The lighting code assume that 1 Unity unit (1uu) == 1 meters.  This is very important regarding physically based light unit and inverse square attenuation

// space at the end of the variable name
// WS: world space
// RWS: Camera-Relative world space. A space where the translation of the camera have already been substract in order to improve precision
// VS: view space
// OS: object space
// CS: Homogenous clip spaces
// TS: tangent space
// TXS: texture space
// Example: NormalWS

// normalized / unormalized vector
// normalized direction are almost everywhere, we tag unormalized vector with un.
// Example: unL for unormalized light vector

// use capital letter for regular vector, vector are always pointing outward the current pixel position (ready for lighting equation)
// capital letter mean the vector is normalize, unless we put 'un' in front of it.
// V: View vector  (no eye vector)
// L: Light vector
// N: Normal vector
// H: Half vector

// Input/Outputs structs in PascalCase and prefixed by entry type
// struct AttributesDefault
// struct VaryingsDefault
// use input/output as variable name when using these structures

// Entry program name
// VertDefault
// FragDefault / FragForward / FragDeferred

// constant floating number written as 1.0  (not 1, not 1.0f, not 1.0h)

// uniform have _ as prefix + uppercase _LowercaseThenCamelCase

// Do not use "in", only "out" or "inout" as califier, no "inline" keyword either, useless.
// When declaring "out" argument of function, they are always last

// headers from ShaderLibrary do not include "common.hlsl", this should be included in the .shader using it (or Material.hlsl)

// All uniforms should be in contant buffer (nothing in the global namespace).
// The reason is that for compute shader we need to guarantee that the layout of CBs is consistent across kernels. Something that we can't control with the global namespace (uniforms get optimized out if not used, modifying the global CBuffer layout per kernel)

// Structure definition that are share between C# and hlsl.
// These structures need to be align on float4 to respect various packing rules from shader language. This mean that these structure need to be padded.
// Rules: When doing an array for constant buffer variables, we always use float4 to avoid any packing issue, particularly between compute shader and pixel shaders
// i.e don't use SetGlobalFloatArray or SetComputeFloatParams
// The array can be alias in hlsl. Exemple:
// uniform float4 packedArray[3];
// static float unpackedArray[12] = (float[12])packedArray;

// The function of the shader library are stateless, no uniform declare in it.
// Any function that require an explicit precision, use float or half qualifier, when the function can support both, it use real (see below)
// If a function require to have both a half and a float version, then both need to be explicitly define

///
/// Hardware Support for Wave Operations
///

// Support for wave operations is intentionally limited to the compute shader stage in order to make this functionality available to a wider range of hardware.
#if defined(SHADER_STAGE_COMPUTE)
    //
    // Platform Support
    //
    // Platforms may indicate support for wave operations at compile-time.
    // Shaders on these platforms may not always be compiled with a compiler that supports wave operations.
    // To simplify usage, we check for a supported compiler here before indicating that wave operations are supported.
    #if ((defined(UNITY_PLATFORM_SUPPORTS_WAVE_32) || defined(UNITY_PLATFORM_SUPPORTS_WAVE_64)) && (defined(UNITY_COMPILER_DXC) || defined(SHADER_API_PSSL)))
        #if defined(UNITY_PLATFORM_SUPPORTS_WAVE_32)
            #define UNITY_HW_WAVE_SIZE 32
        #elif defined(UNITY_PLATFORM_SUPPORTS_WAVE_64)
            #define UNITY_HW_WAVE_SIZE 64
        #endif

        #define UNITY_PLATFORM_SUPPORTS_WAVE 1
    //
    // Device Support
    //
    // Devices may indicate support for wave operations at run-time.
    // Shaders compiled with these defines are always compiled with a compiler that supports wave operations.
    #elif (defined(UNITY_DEVICE_SUPPORTS_WAVE_ANY) || defined(UNITY_DEVICE_SUPPORTS_WAVE_8) || defined(UNITY_DEVICE_SUPPORTS_WAVE_16) || defined(UNITY_DEVICE_SUPPORTS_WAVE_32) || defined(UNITY_DEVICE_SUPPORTS_WAVE_64) || defined(UNITY_DEVICE_SUPPORTS_WAVE_128))
        #if defined(UNITY_DEVICE_SUPPORTS_WAVE_8)
            #define UNITY_HW_WAVE_SIZE 8
        #elif defined(UNITY_DEVICE_SUPPORTS_WAVE_16)
            #define UNITY_HW_WAVE_SIZE 16
        #elif defined(UNITY_DEVICE_SUPPORTS_WAVE_32)
            #define UNITY_HW_WAVE_SIZE 32
        #elif defined(UNITY_DEVICE_SUPPORTS_WAVE_64)
            #define UNITY_HW_WAVE_SIZE 64
        #elif defined(UNITY_DEVICE_SUPPORTS_WAVE_128)
            #define UNITY_HW_WAVE_SIZE 128
        #endif

        #define UNITY_DEVICE_SUPPORTS_WAVE 1
    #endif

    #if (defined(UNITY_PLATFORM_SUPPORTS_WAVE) || defined(UNITY_DEVICE_SUPPORTS_WAVE))
        #define UNITY_HW_SUPPORTS_WAVE 1
    #endif
#endif

#ifndef real

// The including shader should define whether half
// precision is suitable for its needs.  The shader
// API (for now) can indicate whether half is possible.
//
// We do not define this on Switch2 currently, this would cause function DV_SmithJointGGX (that refers to value REAL_MIN)
// to return incorrect values, which then would cause specular highlights to look extremely bright and incorrect.
#if defined(SHADER_API_MOBILE) || defined(SHADER_API_SWITCH) || defined(UNITY_UNIFIED_SHADER_PRECISION_MODEL)
#define HAS_HALF 1
#else
#define HAS_HALF 0
#endif

#ifndef PREFER_HALF
#define PREFER_HALF 1
#endif

#if HAS_HALF && PREFER_HALF
#define REAL_IS_HALF 1
#else
#define REAL_IS_HALF 0
#endif // Do we have half?

#if REAL_IS_HALF
#define HALF_IS_FLOAT 0
#define half min16float
#define half2 min16float2
#define half3 min16float3
#define half4 min16float4
#define half2x2 min16float2x2
#define half2x3 min16float2x3
#define half3x2 min16float3x2
#define half3x3 min16float3x3
#define half3x4 min16float3x4
#define half4x3 min16float4x3
#define half4x4 min16float4x4
#else
#define HALF_IS_FLOAT (!defined(UNITY_DEVICE_SUPPORTS_NATIVE_16BIT))
#endif

#if REAL_IS_HALF
#define real half
#define real2 half2
#define real3 half3
#define real4 half4

#define real2x2 half2x2
#define real2x3 half2x3
#define real2x4 half2x4
#define real3x2 half3x2
#define real3x3 half3x3
#define real3x4 half3x4
#define real4x3 half4x3
#define real4x4 half4x4

#define REAL_MIN HALF_MIN
#define REAL_MAX HALF_MAX
#define REAL_EPS HALF_EPS

#else

#define real float
#define real2 float2
#define real3 float3
#define real4 float4

#define real2x2 float2x2
#define real2x3 float2x3
#define real2x4 float2x4
#define real3x2 float3x2
#define real3x3 float3x3
#define real3x4 float3x4
#define real4x3 float4x3
#define real4x4 float4x4

#define REAL_MIN FLT_MIN
#define REAL_MAX FLT_MAX
#define REAL_EPS FLT_EPS

#endif // REAL_IS_HALF

#endif // #ifndef real

// Target in compute shader are supported in 2018.2, for now define ours
// (Note only 45 and above support compute shader)
#ifdef  SHADER_STAGE_COMPUTE
#   ifndef SHADER_TARGET
#       if defined(SHADER_API_METAL)
#       define SHADER_TARGET 45
#       else
#       define SHADER_TARGET 50
#       endif
#   endif
#endif

// This is the default keyword combination and needs to be overriden by the platforms that need specific behaviors
// when enabling conservative depth overrides
#define SV_POSITION_QUALIFIERS
#define DEPTH_OFFSET_SEMANTIC SV_Depth

// Include language header
#if defined (SHADER_API_GAMECORE)
#include "Packages/com.unity.render-pipelines.gamecore/ShaderLibrary/API/GameCore.hlsl"
#elif defined(SHADER_API_XBOXONE)
#include "Packages/com.unity.render-pipelines.xboxone/ShaderLibrary/API/XBoxOne.hlsl"
#elif defined(SHADER_API_PS4)
#include "Packages/com.unity.render-pipelines.ps4/ShaderLibrary/API/PSSL.hlsl"
#elif defined(SHADER_API_PS5)
#include "Packages/com.unity.render-pipelines.ps5/ShaderLibrary/API/PSSL.hlsl"
#elif defined(SHADER_API_D3D11)
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/API/D3D11.hlsl"
#elif defined(SHADER_API_METAL)
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/API/Metal.hlsl"
#elif defined(SHADER_API_VULKAN)
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/API/Vulkan.hlsl"
#elif defined(SHADER_API_SWITCH)
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/API/Switch.hlsl"
#elif defined(SHADER_API_SWITCH2)
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/API/Switch2.hlsl"
#elif defined(SHADER_API_GLCORE)
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/API/GLCore.hlsl"
#elif defined(SHADER_API_GLES3)
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/API/GLES3.hlsl"
#elif defined(SHADER_API_WEBGPU)
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/API/WebGPU.hlsl"
#else
#error unsupported shader api
#endif
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/API/Validate.hlsl"

#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Macros.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Random.hlsl"

#if !defined(SHADER_API_PS5)
#define PushMarker(str)
#define PopMarker()
#endif

#ifdef SHADER_API_XBOXONE // TODO: to move in .nda package in 21.1
#define PLATFORM_SUPPORTS_PRIMITIVE_ID_IN_PIXEL_SHADER
#endif

#if defined(PLATFORM_SUPPORTS_NATIVE_RENDERPASS)

    #if defined(UNITY_COMPILER_DXC)

        //Subpass inputs are disallowed in non-fragment shader stages with DXC so we need some dummy value to use in the fragment function while it's not being compiled
        #if defined(SHADER_STAGE_FRAGMENT)
            #define UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX(type, idx) [[vk::input_attachment_index(idx)]] SubpassInput<type##4> hlslcc_fbinput_##idx
            #define UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX_MS(type, idx) [[vk::input_attachment_index(idx)]] SubpassInputMS<type##4> hlslcc_fbinput_##idx
        #else
            //declaring dummy resources here so that non-fragment shader stage automatic bindings wouldn't diverge from the fragment shader (important for vulkan)
            #define UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX(type, idx) Texture2D dxc_dummy_fbinput_resource##idx; static type DXC_DummySubpassVariable##idx = type(0).xxxx;
            #define UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX_MS(type, idx) Texture2D dxc_dummy_fbinput_resource##idx; static type DXC_DummySubpassVariable##idx = type(0).xxxx
        #endif
        // Renderpass inputs: Vulkan/Metal subpass input
        #define FRAMEBUFFER_INPUT_FLOAT(idx) UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX(float, idx)
        #define FRAMEBUFFER_INPUT_FLOAT_MS(idx) UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX_MS(float, idx)
        // For halfs
        #define FRAMEBUFFER_INPUT_HALF(idx) UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX(half, idx)
        #define FRAMEBUFFER_INPUT_HALF_MS(idx) UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX_MS(half, idx)
        // For ints
        #define FRAMEBUFFER_INPUT_INT(idx) UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX(int, idx)
        #define FRAMEBUFFER_INPUT_INT_MS(idx) UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX_MS(int, idx)
        // For uints
        #define FRAMEBUFFER_INPUT_UINT(idx) UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX(uint, idx)
        #define FRAMEBUFFER_INPUT_UINT_MS(idx) UNITY_DXC_SUBPASS_INPUT_TYPE_INDEX_MS(uint, idx)

        #if defined(SHADER_STAGE_FRAGMENT)
            #define LOAD_FRAMEBUFFER_INPUT(idx, v2fname) hlslcc_fbinput_##idx.SubpassLoad()
            #define LOAD_FRAMEBUFFER_INPUT_MS(idx, sampleIdx, v2fname) hlslcc_fbinput_##idx.SubpassLoad(sampleIdx)
        #else
            #define LOAD_FRAMEBUFFER_INPUT(idx, v2fname) DXC_DummySubpassVariable##idx
            #define LOAD_FRAMEBUFFER_INPUT_MS(idx, sampleIdx, v2fname) DXC_DummySubpassVariable##idx
        #endif

    #elif defined(SHADER_API_METAL) && defined(UNITY_NEEDS_RENDERPASS_FBFETCH_FALLBACK)

        // On desktop metal we need special magic due to the need to support both intel and apple silicon
        // since the former does not support framebuffer fetch
        // Due to this we have special considerations:
        // 1. since we might need to bind the copy texture, to simplify our lives we always declare _UnityFBInput texture
        //    in metal translation we will add function_constant, but we still want to generate binding in hlsl
        //    so that unity knows about the possibility
        // 2. hlsl do not have anything like function constants, hence we will add bool to the fake cbuffer for subpass
        //    again, this is done only for hlsl to generate proper code - in translation it will be changed to
        //    a proper function constant (i.e. hlslcc_SubpassInput_f_ cbuffer is just "metadata" and is absent in metal code)
        // 3. we want to generate an actual if command (not conditional move), hence we need to have an interim function
        //    alas we are not able to hide in it the texture coords: we are guaranteed to have just one "declare fb input"
        //    per index, but nothing stops users to have several "read fb input", hence we need to generate function code
        //    in the former, where we do not know the source of uv coords
        //    while the usage looks weird (we pass hlslcc_fbfetch_ in the function), it is ok due to the way hlsl compiler works
        //    it will generate an actual if and access hlslcc_fbfetch_ only if framebuffer fetch is available
        //    and when creating metal program, compiler takes care of this (function_constant magic)

        #define RENDERPASS_DECLARE_FALLBACK(T, idx)                                                             \
            Texture2D<T> _UnityFBInput##idx; float4 _UnityFBInput##idx##_TexelSize;                             \
            inline T ReadFBInput_##idx(bool var, uint2 coord) {                                                 \
                [branch]if(var) { return hlslcc_fbinput_##idx; }                                                \
                else { return _UnityFBInput##idx.Load(uint3(coord,0)); }                                        \
            }
        #define RENDERPASS_DECLARE_FALLBACK_MS(T, idx)                                                          \
            Texture2DMS<T> _UnityFBInput##idx; float4 _UnityFBInput##idx##_TexelSize;                           \
            inline T ReadFBInput_##idx(bool var, uint2 coord, uint sampleIdx) {                                 \
                [branch]if(var) { return hlslcc_fbinput_##idx[sampleIdx]; }                                     \
                else { return _UnityFBInput##idx.Load(coord,sampleIdx); }                                       \
            }

        #define FRAMEBUFFER_INPUT_FLOAT(idx)                                                                    \
            cbuffer hlslcc_SubpassInput_f_##idx { float4 hlslcc_fbinput_##idx; bool hlslcc_fbfetch_##idx; };    \
            RENDERPASS_DECLARE_FALLBACK(float4, idx)

        #define FRAMEBUFFER_INPUT_FLOAT_MS(idx)                                                                 \
            cbuffer hlslcc_SubpassInput_F_##idx { float4 hlslcc_fbinput_##idx[8]; bool hlslcc_fbfetch_##idx; }; \
            RENDERPASS_DECLARE_FALLBACK_MS(float4, idx)

        #define FRAMEBUFFER_INPUT_HALF(idx)                                                                     \
            cbuffer hlslcc_SubpassInput_h_##idx { half4 hlslcc_fbinput_##idx; bool hlslcc_fbfetch_##idx; };     \
            RENDERPASS_DECLARE_FALLBACK(half4, idx)

        #define FRAMEBUFFER_INPUT_HALF_MS(idx)                                                                  \
            cbuffer hlslcc_SubpassInput_H_##idx { half4 hlslcc_fbinput_##idx[8]; bool hlslcc_fbfetch_##idx; };  \
            RENDERPASS_DECLARE_FALLBACK_MS(half4, idx)

        #define FRAMEBUFFER_INPUT_INT(idx)                                                                      \
            cbuffer hlslcc_SubpassInput_i_##idx { int4 hlslcc_fbinput_##idx; bool hlslcc_fbfetch_##idx; };      \
            RENDERPASS_DECLARE_FALLBACK(int4, idx)

        #define FRAMEBUFFER_INPUT_INT_MS(idx)                                                                   \
            cbuffer hlslcc_SubpassInput_I_##idx { int4 hlslcc_fbinput_##idx[8]; bool hlslcc_fbfetch_##idx; };   \
            RENDERPASS_DECLARE_FALLBACK_MS(int4, idx)

        #define FRAMEBUFFER_INPUT_UINT(idx)                                                                     \
            cbuffer hlslcc_SubpassInput_u_##idx { uint4 hlslcc_fbinput_##idx; bool hlslcc_fbfetch_##idx; };     \
            RENDERPASS_DECLARE_FALLBACK(uint4, idx)

        #define FRAMEBUFFER_INPUT_UINT_MS(idx)                                                                  \
            cbuffer hlslcc_SubpassInput_U_##idx { uint4 hlslcc_fbinput_##idx[8]; bool hlslcc_fbfetch_##idx; };  \
            UNITY_RENDERPASS_DECLARE_FALLBACK_MS(uint4, idx)

        #define LOAD_FRAMEBUFFER_INPUT(idx, v2fname) ReadFBInput_##idx(hlslcc_fbfetch_##idx, uint2(v2fname.xy))
        #define LOAD_FRAMEBUFFER_INPUT_MS(idx, sampleIdx, v2fname) ReadFBInput_##idx(hlslcc_fbfetch_##idx, uint2(v2fname.xy), sampleIdx)

    #else

        // For floats
        #define FRAMEBUFFER_INPUT_FLOAT(idx) cbuffer hlslcc_SubpassInput_f_##idx { float4 hlslcc_fbinput_##idx; }
        #define FRAMEBUFFER_INPUT_FLOAT_MS(idx) cbuffer hlslcc_SubpassInput_F_##idx { float4 hlslcc_fbinput_##idx[8]; }
        // For halfs
        #define FRAMEBUFFER_INPUT_HALF(idx) cbuffer hlslcc_SubpassInput_h_##idx { half4 hlslcc_fbinput_##idx; }
        #define FRAMEBUFFER_INPUT_HALF_MS(idx) cbuffer hlslcc_SubpassInput_H_##idx { half4 hlslcc_fbinput_##idx[8]; }
        // For ints
        #define FRAMEBUFFER_INPUT_INT(idx) cbuffer hlslcc_SubpassInput_i_##idx { int4 hlslcc_fbinput_##idx; }
        #define FRAMEBUFFER_INPUT_INT_MS(idx) cbuffer hlslcc_SubpassInput_I_##idx { int4 hlslcc_fbinput_##idx[8]; }
        // For uints
        #define FRAMEBUFFER_INPUT_UINT(idx) cbuffer hlslcc_SubpassInput_u_##idx { uint4 hlslcc_fbinput_##idx; }
        #define FRAMEBUFFER_INPUT_UINT_MS(idx) cbuffer hlslcc_SubpassInput_U_##idx { uint4 hlslcc_fbinput_##idx[8]; }

        #define LOAD_FRAMEBUFFER_INPUT(idx, v2fname) hlslcc_fbinput_##idx
        #define LOAD_FRAMEBUFFER_INPUT_MS(idx, sampleIdx, v2fname) hlslcc_fbinput_##idx[sampleIdx]

    #endif

#else

    // Renderpass inputs: General fallback paths
    #define FRAMEBUFFER_INPUT_FLOAT(idx) TEXTURE2D_FLOAT(_UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize
    #define FRAMEBUFFER_INPUT_HALF(idx) TEXTURE2D_HALF(_UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize
    #define FRAMEBUFFER_INPUT_INT(idx) TYPED_TEXTURE2D(int4, _UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize
    #define FRAMEBUFFER_INPUT_UINT(idx) TYPED_TEXTURE2D(uint4, _UnityFBInput##idx); float4 _UnityFBInput##idx##_TexelSize

    #define LOAD_FRAMEBUFFER_INPUT(idx, v2fvertexname) _UnityFBInput##idx.Load(uint3(v2fvertexname.xy, 0))

    #define FRAMEBUFFER_INPUT_FLOAT_MS(idx) Texture2DMS<float4> _UnityFBInput##idx; float4 _UnityFBInput##idx##_TexelSize
    #define FRAMEBUFFER_INPUT_HALF_MS(idx) Texture2DMS<float4> _UnityFBInput##idx; float4 _UnityFBInput##idx##_TexelSize
    #define FRAMEBUFFER_INPUT_INT_MS(idx) Texture2DMS<int4> _UnityFBInput##idx; float4 _UnityFBInput##idx##_TexelSize
    #define FRAMEBUFFER_INPUT_UINT_MS(idx) Texture2DMS<uint4> _UnityFBInput##idx; float4 _UnityFBInput##idx##_TexelSize

    #define LOAD_FRAMEBUFFER_INPUT_MS(idx, sampleIdx, v2fvertexname) _UnityFBInput##idx.Load(uint2(v2fvertexname.xy), sampleIdx)

#endif

// ----------------------------------------------------------------------------
// Global resources API definitions for Ray Tracing
// ----------------------------------------------------------------------------
#if (SHADER_STAGE_RAY_TRACING && UNITY_RAY_TRACING_GLOBAL_RESOURCES)
    #define GLOBAL_RESOURCE(type, name, reg) type name : register(reg, space1);
    #define GLOBAL_CBUFFER_START(name, reg) cbuffer name : register(reg, space1) {
    #define GLOBAL_TEXTURE2D(name, reg) TEXTURE2D(name) : register(reg, space1)
    #define GLOBAL_TEXTURE2D_ARRAY(name, reg) TEXTURE2D_ARRAY(name) : register(reg, space1)
    #define GLOBAL_TEXTURECUBE_ARRAY(name, reg) TEXTURECUBE_ARRAY(name) : register(reg, space1)
#else
    #define GLOBAL_RESOURCE(type, name, reg) type name;
    #define GLOBAL_CBUFFER_START(name, reg) CBUFFER_START(name)
    #define GLOBAL_TEXTURE2D(name, reg) TEXTURE2D(name)
    #define GLOBAL_TEXTURE2D_ARRAY(name, reg) TEXTURE2D_ARRAY(name)
    #define GLOBAL_TEXTURECUBE_ARRAY(name, reg) TEXTURECUBE_ARRAY(name)
#endif

// ----------------------------------------------------------------------------
// Common intrinsic (general implementation of intrinsic available on some platform)
// ----------------------------------------------------------------------------

#if !defined(PLATFORM_SUPPORTS_WAVE_INTRINSICS) && !defined(UNITY_COMPILER_DXC) && !defined(UNITY_HW_SUPPORTS_WAVE)
// Intercept wave functions when they aren't supported to provide better error messages
#define WaveActiveAllTrue ERROR_ON_UNSUPPORTED_FUNCTION(WaveActiveAllTrue)
#define WaveActiveAnyTrue ERROR_ON_UNSUPPORTED_FUNCTION(WaveActiveAnyTrue)
#define WaveGetLaneIndex ERROR_ON_UNSUPPORTED_FUNCTION(WaveGetLaneIndex)
#define WaveIsFirstLane ERROR_ON_UNSUPPORTED_FUNCTION(WaveIsFirstLane)
#define GetWaveID ERROR_ON_UNSUPPORTED_FUNCTION(GetWaveID)
#define WaveActiveMin ERROR_ON_UNSUPPORTED_FUNCTION(WaveActiveMin)
#define WaveActiveMax ERROR_ON_UNSUPPORTED_FUNCTION(WaveActiveMax)
#define WaveActiveBallot ERROR_ON_UNSUPPORTED_FUNCTION(WaveActiveBallot)
#define WaveActiveSum ERROR_ON_UNSUPPORTED_FUNCTION(WaveActiveSum)
#define WaveActiveBitAnd ERROR_ON_UNSUPPORTED_FUNCTION(WaveActiveBitAnd)
#define WaveActiveBitOr ERROR_ON_UNSUPPORTED_FUNCTION(WaveActiveBitOr)
#define WaveGetLaneCount ERROR_ON_UNSUPPORTED_FUNCTION(WaveGetLaneCount)
#define WaveIsHelperLane ERROR_ON_UNSUPPORTED_FUNCTION(WaveIsHelperLane)
#endif

#if defined(PLATFORM_SUPPORTS_WAVE_INTRINSICS)
// Helper macro to compute lane swizzle offset starting from andMask, orMask and xorMask.
// IMPORTANT, to guarantee compatibility with all platforms, the masks need to be constant literals (constants at compile time)
#define LANE_SWIZZLE_OFFSET(andMask, orMask, xorMask)  (andMask | (orMask << 5) | (xorMask << 10))
#endif

#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/CommonDeprecated.hlsl"

#ifndef INTRINSIC_BITFIELD_EXTRACT
// Unsigned integer bit field extraction.
// Note that the intrinsic itself generates a vector instruction.
// Wrap this function with WaveReadLaneFirst() to get scalar output.
uint BitFieldExtract(uint data, uint offset, uint numBits)
{
    uint mask = (1u << numBits) - 1u;
    return (data >> offset) & mask;
}
#endif // INTRINSIC_BITFIELD_EXTRACT

#ifndef INTRINSIC_BITFIELD_EXTRACT_SIGN_EXTEND
// Integer bit field extraction with sign extension.
// Note that the intrinsic itself generates a vector instruction.
// Wrap this function with WaveReadLaneFirst() to get scalar output.
int BitFieldExtractSignExtend(int data, uint offset, uint numBits)
{
    int  shifted = data >> offset;      // Sign-extending (arithmetic) shift
    int  signBit = shifted & (1u << (numBits - 1u));
    uint mask    = (1u << numBits) - 1u;

    return -signBit | (shifted & mask); // Use 2-complement for negation to replicate the sign bit
}
#endif // INTRINSIC_BITFIELD_EXTRACT_SIGN_EXTEND

#ifndef INTRINSIC_BITFIELD_INSERT
// Inserts the bits indicated by 'mask' from 'src' into 'dst'.
uint BitFieldInsert(uint mask, uint src, uint dst)
{
    return (src & mask) | (dst & ~mask);
}
#endif // INTRINSIC_BITFIELD_INSERT

bool IsBitSet(uint data, uint offset)
{
    return BitFieldExtract(data, offset, 1u) != 0;
}

void SetBit(inout uint data, uint offset)
{
    data |= 1u << offset;
}

void ClearBit(inout uint data, uint offset)
{
    data &= ~(1u << offset);
}

void ToggleBit(inout uint data, uint offset)
{
    data ^= 1u << offset;
}

#ifndef INTRINSIC_WAVEREADFIRSTLANE
    // Warning: for correctness, the argument's value must be the same across all lanes of the wave.
    TEMPLATE_1_FLT_HALF(WaveReadLaneFirst, scalarValue, return scalarValue)
    TEMPLATE_1_INT(WaveReadLaneFirst, scalarValue, return scalarValue)
#endif

#ifndef INTRINSIC_MUL24
    TEMPLATE_2_INT(Mul24, a, b, return a * b)
#endif // INTRINSIC_MUL24

#ifndef INTRINSIC_MAD24
    TEMPLATE_3_INT(Mad24, a, b, c, return a * b + c)
#endif // INTRINSIC_MAD24

#ifndef INTRINSIC_MINMAX3
    TEMPLATE_3_FLT_HALF(Min3, a, b, c, return min(min(a, b), c))
    TEMPLATE_3_INT(Min3, a, b, c, return min(min(a, b), c))
    TEMPLATE_3_FLT_HALF(Max3, a, b, c, return max(max(a, b), c))
    TEMPLATE_3_INT(Max3, a, b, c, return max(max(a, b), c))
#endif // INTRINSIC_MINMAX3

TEMPLATE_3_FLT_HALF(Avg3, a, b, c, return (a + b + c) * 0.33333333)

// Important! Quad functions only valid in pixel shaders!
    float2 GetQuadOffset(int2 screenPos)
    {
        return float2(float(screenPos.x & 1) * 2.0 - 1.0, float(screenPos.y & 1) * 2.0 - 1.0);
    }

#ifndef INTRINSIC_QUAD_SHUFFLE
    float QuadReadAcrossX(float value, int2 screenPos)
    {
        return value - (ddx_fine(value) * (float(screenPos.x & 1) * 2.0 - 1.0));
    }

    float QuadReadAcrossY(float value, int2 screenPos)
    {
        return value - (ddy_fine(value) * (float(screenPos.y & 1) * 2.0 - 1.0));
    }

    float QuadReadAcrossDiagonal(float value, int2 screenPos)
    {
        float2 quadDir = GetQuadOffset(screenPos);
        float dX = ddx_fine(value);
        float X = value - (dX * quadDir.x);
        return X - (ddy_fine(X) * quadDir.y);
    }
#endif

    float3 QuadReadFloat3AcrossX(float3 val, int2 positionSS)
    {
        return float3(QuadReadAcrossX(val.x, positionSS), QuadReadAcrossX(val.y, positionSS), QuadReadAcrossX(val.z, positionSS));
    }

    float4 QuadReadFloat4AcrossX(float4 val, int2 positionSS)
    {
        return float4(QuadReadAcrossX(val.x, positionSS), QuadReadAcrossX(val.y, positionSS), QuadReadAcrossX(val.z, positionSS), QuadReadAcrossX(val.w, positionSS));
    }

    float3 QuadReadFloat3AcrossY(float3 val, int2 positionSS)
    {
        return float3(QuadReadAcrossY(val.x, positionSS), QuadReadAcrossY(val.y, positionSS), QuadReadAcrossY(val.z, positionSS));
    }

    float4 QuadReadFloat4AcrossY(float4 val, int2 positionSS)
    {
        return float4(QuadReadAcrossY(val.x, positionSS), QuadReadAcrossY(val.y, positionSS), QuadReadAcrossY(val.z, positionSS), QuadReadAcrossY(val.w, positionSS));
    }

    float3 QuadReadFloat3AcrossDiagonal(float3 val, int2 positionSS)
    {
        return float3(QuadReadAcrossDiagonal(val.x, positionSS), QuadReadAcrossDiagonal(val.y, positionSS), QuadReadAcrossDiagonal(val.z, positionSS));
    }

    float4 QuadReadFloat4AcrossDiagonal(float4 val, int2 positionSS)
    {
        return float4(QuadReadAcrossDiagonal(val.x, positionSS), QuadReadAcrossDiagonal(val.y, positionSS), QuadReadAcrossDiagonal(val.z, positionSS), QuadReadAcrossDiagonal(val.w, positionSS));
    }

TEMPLATE_SWAP(Swap) // Define a Swap(a, b) function for all types

#define CUBEMAPFACE_POSITIVE_X 0
#define CUBEMAPFACE_NEGATIVE_X 1
#define CUBEMAPFACE_POSITIVE_Y 2
#define CUBEMAPFACE_NEGATIVE_Y 3
#define CUBEMAPFACE_POSITIVE_Z 4
#define CUBEMAPFACE_NEGATIVE_Z 5

#ifndef INTRINSIC_CUBEMAP_FACE_ID
float CubeMapFaceID(float3 dir)
{
    float faceID;

    if (abs(dir.z) >= abs(dir.x) && abs(dir.z) >= abs(dir.y))
    {
        faceID = (dir.z < 0.0) ? CUBEMAPFACE_NEGATIVE_Z : CUBEMAPFACE_POSITIVE_Z;
    }
    else if (abs(dir.y) >= abs(dir.x))
    {
        faceID = (dir.y < 0.0) ? CUBEMAPFACE_NEGATIVE_Y : CUBEMAPFACE_POSITIVE_Y;
    }
    else
    {
        faceID = (dir.x < 0.0) ? CUBEMAPFACE_NEGATIVE_X : CUBEMAPFACE_POSITIVE_X;
    }

    return faceID;
}
#endif // INTRINSIC_CUBEMAP_FACE_ID

// Intrinsic isnan can't be used because it require /Gic to be enabled on fxc that we can't do. So use AnyIsNan instead
bool IsNaN(float x)
{
    return (asuint(x) & 0x7FFFFFFF) > 0x7F800000;
}

bool AnyIsNaN(float2 v)
{
    return (IsNaN(v.x) || IsNaN(v.y));
}

bool AnyIsNaN(float3 v)
{
    return (IsNaN(v.x) || IsNaN(v.y) || IsNaN(v.z));
}

bool AnyIsNaN(float4 v)
{
    return (IsNaN(v.x) || IsNaN(v.y) || IsNaN(v.z) || IsNaN(v.w));
}

bool IsInf(float x)
{
    return (asuint(x) & 0x7FFFFFFF) == 0x7F800000;
}

bool AnyIsInf(float2 v)
{
    return (IsInf(v.x) || IsInf(v.y));
}

bool AnyIsInf(float3 v)
{
    return (IsInf(v.x) || IsInf(v.y) || IsInf(v.z));
}

bool AnyIsInf(float4 v)
{
    return (IsInf(v.x) || IsInf(v.y) || IsInf(v.z) || IsInf(v.w));
}

bool IsFinite(float x)
{
    return (asuint(x) & 0x7F800000) != 0x7F800000;
}

float SanitizeFinite(float x)
{
    return IsFinite(x) ? x : 0;
}

bool IsPositiveFinite(float x)
{
    return asuint(x) < 0x7F800000;
}

float SanitizePositiveFinite(float x)
{
    return IsPositiveFinite(x) ? x : 0;
}

// ----------------------------------------------------------------------------
// Common math functions
// ----------------------------------------------------------------------------

real DegToRad(real deg)
{
    return deg * (PI / 180.0);
}

real RadToDeg(real rad)
{
    return rad * (180.0 / PI);
}

// Square functions for cleaner code
TEMPLATE_1_FLT_HALF(Sq, x, return (x) * (x))
TEMPLATE_1_INT(Sq, x, return (x) * (x))

bool IsPower2(uint x)
{
    return (x & (x - 1)) == 0;
}

// Input [0, 1] and output [0, PI/2]
// 9 VALU
real FastACosPos(real inX)
{
    real x = abs(inX);
    real res = (0.0468878 * x + -0.203471) * x + 1.570796; // p(x)
    res *= sqrt(1.0 - x);

    return res;
}

// Ref: https://seblagarde.wordpress.com/2014/12/01/inverse-trigonometric-functions-gpu-optimization-for-amd-gcn-architecture/
// Input [-1, 1] and output [0, PI]
// 12 VALU
real FastACos(real inX)
{
    real res = FastACosPos(inX);

    return (inX >= 0) ? res : PI - res; // Undo range reduction
}

// Same cost as Acos + 1 FR
// Same error
// input [-1, 1] and output [-PI/2, PI/2]
real FastASin(real x)
{
    return HALF_PI - FastACos(x);
}

// max absolute error 1.3x10^-3
// Eberly's odd polynomial degree 5 - respect bounds
// 4 VGPR, 14 FR (10 FR, 1 QR), 2 scalar
// input [0, infinity] and output [0, PI/2]
real FastATanPos(real x)
{
    real t0 = (x < 1.0) ? x : 1.0 / x;
    real t1 = t0 * t0;
    real poly = 0.0872929;
    poly = -0.301895 + poly * t1;
    poly = 1.0 + poly * t1;
    poly = poly * t0;
    return (x < 1.0) ? poly : HALF_PI - poly;
}

// 4 VGPR, 16 FR (12 FR, 1 QR), 2 scalar
// input [-infinity, infinity] and output [-PI/2, PI/2]
real FastATan(real x)
{
    real t0 = FastATanPos(abs(x));
    return (x < 0.0) ? -t0 : t0;
}

real FastAtan2(real y, real x)
{
    return FastATan(y / x) + real(y >= 0.0 ? PI : -PI) * (x < 0.0);
}

#if (SHADER_TARGET >= 45)
uint FastLog2(uint x)
{
    return firstbithigh(x);
}
#endif

// Using pow often result to a warning like this
// "pow(f, e) will not work for negative f, use abs(f) or conditionally handle negative values if you expect them"
// PositivePow remove this warning when you know the value is positive or 0 and avoid inf/NAN.
// Note: https://msdn.microsoft.com/en-us/library/windows/desktop/bb509636(v=vs.85).aspx pow(0, >0) == 0
TEMPLATE_2_FLT_HALF(PositivePow, base, power, return pow(abs(base), power))

// SafePositivePow: Same as pow(x,y) but considers x always positive and never exactly 0 such that
// SafePositivePow(0,y) will numerically converge to 1 as y -> 0, including SafePositivePow(0,0) returning 1.
//
// First, like PositivePow, SafePositivePow removes this warning for when you know the x value is positive or 0 and you know
// you avoid a NaN:
// ie you know that x == 0 and y > 0, such that pow(x,y) == pow(0, >0) == 0
// SafePositivePow(0, y) will however return close to 1 as y -> 0, see below.
//
// Also, pow(x,y) is most probably approximated as exp2(log2(x) * y), so pow(0,0) will give exp2(-inf * 0) == exp2(NaN) == NaN.
//
// SafePositivePow avoids NaN in allowing SafePositivePow(x,y) where (x,y) == (0,y) for any y including 0 by clamping x to a
// minimum of FLT_EPS. The consequences are:
//
// -As a replacement for pow(0,y) where y >= 1, the result of SafePositivePow(x,y) should be close enough to 0.
// -For cases where we substitute for pow(0,y) where 0 < y < 1, SafePositivePow(x,y) will quickly reach 1 as y -> 0, while
// normally pow(0,y) would give 0 instead of 1 for all 0 < y.
// eg: if we #define FLT_EPS  5.960464478e-8 (for fp32),
// SafePositivePow(0, 0.1)   = 0.1894646
// SafePositivePow(0, 0.01)  = 0.8467453
// SafePositivePow(0, 0.001) = 0.9835021
//
// Depending on the intended usage of pow(), this difference in behavior might be a moot point since:
// 1) by leaving "y" free to get to 0, we get a NaNs
// 2) the behavior of SafePositivePow() has more continuity when both x and y get closer together to 0, since
// when x is assured to be positive non-zero, pow(x,x) -> 1 as x -> 0.
//
// TL;DR: SafePositivePow(x,y) avoids NaN and is safe for positive (x,y) including (x,y) == (0,0),
//        but SafePositivePow(0, y) will return close to 1 as y -> 0, instead of 0, so watch out
//        for behavior depending on pow(0, y) giving always 0, especially for 0 < y < 1.
//
// Ref: https://msdn.microsoft.com/en-us/library/windows/desktop/bb509636(v=vs.85).aspx
TEMPLATE_2_FLT(SafePositivePow, base, power, return pow(max(abs(base), float(FLT_EPS)), power))
TEMPLATE_2_HALF(SafePositivePow, base, power, return pow(max(abs(base), min16float(HALF_EPS)), power))

// Helpers for making shadergraph functions consider precision spec through the same $precision token used for variable types
TEMPLATE_2_FLT(SafePositivePow_float, base, power, return pow(max(abs(base), float(FLT_EPS)), power))
TEMPLATE_2_HALF(SafePositivePow_half, base, power, return pow(max(abs(base), min16float(HALF_EPS)), power))

float Eps_float() { return FLT_EPS; }
float Min_float() { return FLT_MIN; }
float Max_float() { return FLT_MAX; }
half Eps_half() { return HALF_EPS; }
half Min_half() { return HALF_MIN; }
half Max_half() { return HALF_MAX; }

// Compute the 'epsilon equal' relative to the scale of 'a' & 'b'.
// Farther to 0.0f 'a' or 'b' are, larger epsilon have to be.
bool NearlyEqual(float a, float b, float epsilon)
{
    return abs(a - b) / (abs(a) + abs(b)) < epsilon;
}

TEMPLATE_2_FLT(NearlyEqual_Float, a, b, return abs(a - b) / (abs(a) + abs(b)) < float(FLT_EPS))
TEMPLATE_2_HALF(NearlyEqual_Half, a, b, return abs(a - b) / (abs(a) + abs(b)) < min16float(HALF_EPS))

// Composes a floating point value with the magnitude of 'x' and the sign of 's'.
// See the comment about FastSign() below.
float CopySign(float x, float s, bool ignoreNegZero = true)
{
    if (ignoreNegZero)
    {
        return (s >= 0) ? abs(x) : -abs(x);
    }
    else
    {
        uint negZero = 0x80000000u;
        uint signBit = negZero & asuint(s);
        return asfloat(BitFieldInsert(negZero, signBit, asuint(x)));
    }
}

// Returns -1 for negative numbers and 1 for positive numbers.
// 0 can be handled in 2 different ways.
// The IEEE floating point standard defines 0 as signed: +0 and -0.
// However, mathematics typically treats 0 as unsigned.
// Therefore, we treat -0 as +0 by default: FastSign(+0) = FastSign(-0) = 1.
// If (ignoreNegZero = false), FastSign(-0, false) = -1.
// Note that the sign() function in HLSL implements signum, which returns 0 for 0.
float FastSign(float s, bool ignoreNegZero = true)
{
    return CopySign(1.0, s, ignoreNegZero);
}

// Orthonormalizes the tangent frame using the Gram-Schmidt process.
// We assume that the normal is normalized and that the two vectors
// aren't collinear.
// Returns the new tangent (the normal is unaffected).
real3 Orthonormalize(real3 tangent, real3 normal)
{
    // TODO: use SafeNormalize()?
    return normalize(tangent - dot(tangent, normal) * normal);
}

// [start, end] -> [0, 1] : (x - start) / (end - start) = x * rcpLength - (start * rcpLength)
TEMPLATE_3_FLT_HALF(Remap01, x, rcpLength, startTimesRcpLength, return saturate(x * rcpLength - startTimesRcpLength))

// [start, end] -> [1, 0] : (end - x) / (end - start) = (end * rcpLength) - x * rcpLength
TEMPLATE_3_FLT_HALF(Remap10, x, rcpLength, endTimesRcpLength, return saturate(endTimesRcpLength - x * rcpLength))

// Remap: [0.5 / size, 1 - 0.5 / size] -> [0, 1]
real2 RemapHalfTexelCoordTo01(real2 coord, real2 size)
{
    const real2 rcpLen              = size * rcp(size - 1);
    const real2 startTimesRcpLength = 0.5 * rcp(size - 1);

    return Remap01(coord, rcpLen, startTimesRcpLength);
}

// Remap: [0, 1] -> [0.5 / size, 1 - 0.5 / size]
real2 Remap01ToHalfTexelCoord(real2 coord, real2 size)
{
    const real2 start = 0.5 * rcp(size);
    const real2 len   = 1 - rcp(size);

    return coord * len + start;
}

// smoothstep that assumes that 'x' lies within the [0, 1] interval.
real Smoothstep01(real x)
{
    return x * x * (3 - (2 * x));
}

real Smootherstep01(real x)
{
  return x * x * x * (x * (x * 6 - 15) + 10);
}

real Smootherstep(real a, real b, real t)
{
    real r = rcp(b - a);
    real x = Remap01(t, r, a * r);
    return Smootherstep01(x);
}

float3 NLerp(float3 A, float3 B, float t)
{
    return normalize(lerp(A, B, t));
}

float Length2(float3 v)
{
    return dot(v, v);
}

#ifndef BUILTIN_TARGET_API
real Pow4(real x)
{
    return (x * x) * (x * x);
}
#endif

TEMPLATE_3_FLT(RangeRemap, min, max, t, return saturate((t - min) / (max - min)))
TEMPLATE_3_FLT(RangeRemapFrom01, min, max, t,  return (max - min) * t + min)

float4x4 Inverse(float4x4 m)
{
    float n11 = m[0][0], n12 = m[1][0], n13 = m[2][0], n14 = m[3][0];
    float n21 = m[0][1], n22 = m[1][1], n23 = m[2][1], n24 = m[3][1];
    float n31 = m[0][2], n32 = m[1][2], n33 = m[2][2], n34 = m[3][2];
    float n41 = m[0][3], n42 = m[1][3], n43 = m[2][3], n44 = m[3][3];

    float t11 = n23 * n34 * n42 - n24 * n33 * n42 + n24 * n32 * n43 - n22 * n34 * n43 - n23 * n32 * n44 + n22 * n33 * n44;
    float t12 = n14 * n33 * n42 - n13 * n34 * n42 - n14 * n32 * n43 + n12 * n34 * n43 + n13 * n32 * n44 - n12 * n33 * n44;
    float t13 = n13 * n24 * n42 - n14 * n23 * n42 + n14 * n22 * n43 - n12 * n24 * n43 - n13 * n22 * n44 + n12 * n23 * n44;
    float t14 = n14 * n23 * n32 - n13 * n24 * n32 - n14 * n22 * n33 + n12 * n24 * n33 + n13 * n22 * n34 - n12 * n23 * n34;

    float det = n11 * t11 + n21 * t12 + n31 * t13 + n41 * t14;
    float idet = 1.0f / det;

    float4x4 ret;

    ret[0][0] = t11 * idet;
    ret[0][1] = (n24 * n33 * n41 - n23 * n34 * n41 - n24 * n31 * n43 + n21 * n34 * n43 + n23 * n31 * n44 - n21 * n33 * n44) * idet;
    ret[0][2] = (n22 * n34 * n41 - n24 * n32 * n41 + n24 * n31 * n42 - n21 * n34 * n42 - n22 * n31 * n44 + n21 * n32 * n44) * idet;
    ret[0][3] = (n23 * n32 * n41 - n22 * n33 * n41 - n23 * n31 * n42 + n21 * n33 * n42 + n22 * n31 * n43 - n21 * n32 * n43) * idet;

    ret[1][0] = t12 * idet;
    ret[1][1] = (n13 * n34 * n41 - n14 * n33 * n41 + n14 * n31 * n43 - n11 * n34 * n43 - n13 * n31 * n44 + n11 * n33 * n44) * idet;
    ret[1][2] = (n14 * n32 * n41 - n12 * n34 * n41 - n14 * n31 * n42 + n11 * n34 * n42 + n12 * n31 * n44 - n11 * n32 * n44) * idet;
    ret[1][3] = (n12 * n33 * n41 - n13 * n32 * n41 + n13 * n31 * n42 - n11 * n33 * n42 - n12 * n31 * n43 + n11 * n32 * n43) * idet;

    ret[2][0] = t13 * idet;
    ret[2][1] = (n14 * n23 * n41 - n13 * n24 * n41 - n14 * n21 * n43 + n11 * n24 * n43 + n13 * n21 * n44 - n11 * n23 * n44) * idet;
    ret[2][2] = (n12 * n24 * n41 - n14 * n22 * n41 + n14 * n21 * n42 - n11 * n24 * n42 - n12 * n21 * n44 + n11 * n22 * n44) * idet;
    ret[2][3] = (n13 * n22 * n41 - n12 * n23 * n41 - n13 * n21 * n42 + n11 * n23 * n42 + n12 * n21 * n43 - n11 * n22 * n43) * idet;

    ret[3][0] = t14 * idet;
    ret[3][1] = (n13 * n24 * n31 - n14 * n23 * n31 + n14 * n21 * n33 - n11 * n24 * n33 - n13 * n21 * n34 + n11 * n23 * n34) * idet;
    ret[3][2] = (n14 * n22 * n31 - n12 * n24 * n31 - n14 * n21 * n32 + n11 * n24 * n32 + n12 * n21 * n34 - n11 * n22 * n34) * idet;
    ret[3][3] = (n12 * n23 * n31 - n13 * n22 * n31 + n13 * n21 * n32 - n11 * n23 * n32 - n12 * n21 * n33 + n11 * n22 * n33) * idet;

    return ret;
}

float Remap(float origFrom, float origTo, float targetFrom, float targetTo, float value)
{
    return lerp(targetFrom, targetTo, (value - origFrom) / (origTo - origFrom));
}

float3 RotateVectorByQuat(float4 quarternion, float3 v)
{
    // Extract Quaternion components
    float qx = quarternion.x;
    float qy = quarternion.y;
    float qz = quarternion.z;
    float qw = quarternion.w;

    // Precompute products and scale factors
    float x = qx * 2.0f;
    float y = qy * 2.0f;
    float z = qz * 2.0f;
    float xx = qx * x;
    float yy = qy * y;
    float zz = qz * z;
    float xy = qx * y;
    float xz = qx * z;
    float yz = qy * z;
    float wx = qw * x;
    float wy = qw * y;
    float wz = qw * z;

    // Compute rotated vector
    float3 res;
    res.x = (1.0f - (yy + zz)) * v.x + (xy - wz) * v.y + (xz + wy) * v.z;
    res.y = (xy + wz) * v.x + (1.0f - (xx + zz)) * v.y + (yz - wx) * v.z;
    res.z = (xz - wy) * v.x + (yz + wx) * v.y + (1.0f - (xx + yy)) * v.z;

    return res;
}


// ----------------------------------------------------------------------------
// Texture utilities
// ----------------------------------------------------------------------------

float ComputeTextureLOD(float2 uvdx, float2 uvdy, float2 scale, float bias = 0.0)
{
    float2 ddx_ = scale * uvdx;
    float2 ddy_ = scale * uvdy;
    float  d    = max(dot(ddx_, ddx_), dot(ddy_, ddy_));

    return max(0.5 * log2(d) - bias, 0.0);
}

float ComputeTextureLOD(float2 uv, float bias = 0.0)
{
    float2 ddx_ = ddx(uv);
    float2 ddy_ = ddy(uv);

    return ComputeTextureLOD(ddx_, ddy_, 1.0, bias);
}

// x contains width, w contains height
float ComputeTextureLOD(float2 uv, float2 texelSize, float bias = 0.0)
{
    uv *= texelSize;

    return ComputeTextureLOD(uv, bias);
}

// LOD clamp is optional and happens outside the function.
float ComputeTextureLOD(float3 duvw_dx, float3 duvw_dy, float3 duvw_dz, float scale, float bias = 0.0)
{
    float d = Max3(dot(duvw_dx, duvw_dx), dot(duvw_dy, duvw_dy), dot(duvw_dz, duvw_dz));

    return max(0.5f * log2(d * (scale * scale)) - bias, 0.0);
}

#if defined(SHADER_API_D3D11) || defined(SHADER_API_D3D12) || defined(SHADER_API_D3D11_9X) || defined(SHADER_API_XBOXONE) || defined(SHADER_API_PSSL) || defined(SHADER_API_METAL)
    #define MIP_COUNT_SUPPORTED 1
#endif
    // TODO: Bug workaround, switch defines GLCORE when it shouldn't
#if ((defined(SHADER_API_GLCORE) && !defined(SHADER_API_SWITCH) && !defined(SHADER_API_SWITCH2)) || defined(SHADER_API_VULKAN)) && !defined(SHADER_STAGE_COMPUTE)
    // OpenGL only supports textureSize for width, height, depth
    // textureQueryLevels (GL_ARB_texture_query_levels) needs OpenGL 4.3 or above and doesn't compile in compute shaders
    // tex.GetDimensions converted to textureQueryLevels
    #define MIP_COUNT_SUPPORTED 1
#endif
    // Metal doesn't support high enough OpenGL version

uint GetMipCount(TEXTURE2D_PARAM(tex, smp))
{
#if defined(MIP_COUNT_SUPPORTED)
    uint mipLevel, width, height, mipCount;
    mipLevel = width = height = mipCount = 0;
    tex.GetDimensions(mipLevel, width, height, mipCount);
    return mipCount;
#else
    return 0;
#endif
}

// ----------------------------------------------------------------------------
// Texture format sampling
// ----------------------------------------------------------------------------

// DXC no longer supports DX9-style HLSL syntax for sampler2D, tex2D and the like.
// These are emulated for backwards compatibility using our own small structs and functions which manually combine samplers and textures.
#if defined(UNITY_COMPILER_DXC) && !defined(DXC_SAMPLER_COMPATIBILITY)
#define DXC_SAMPLER_COMPATIBILITY 1

// On DXC platforms which don't care about explicit sampler precison we want the emulated types to work directly e.g without needing to redefine 'sampler2D' to 'sampler2D_f'
#if !defined(SHADER_API_GLES3) && !defined(SHADER_API_VULKAN) && !defined(SHADER_API_METAL) && !defined(SHADER_API_SWITCH) && !defined(SHADER_API_SWITCH2) && !defined(SHADER_API_WEBGPU)
    #define sampler1D_f sampler1D
    #define sampler2D_f sampler2D
    #define sampler3D_f sampler3D
    #define samplerCUBE_f samplerCUBE
#endif

struct sampler1D_f      { Texture1D<float4> t; SamplerState s; };
struct sampler2D_f      { Texture2D<float4> t; SamplerState s; };
struct sampler3D_f      { Texture3D<float4> t; SamplerState s; };
struct samplerCUBE_f    { TextureCube<float4> t; SamplerState s; };

float4 tex1D(sampler1D_f x, float v)        { return x.t.Sample(x.s, v); }
float4 tex2D(sampler2D_f x, float2 v)       { return x.t.Sample(x.s, v); }
float4 tex3D(sampler3D_f x, float3 v)       { return x.t.Sample(x.s, v); }
float4 texCUBE(samplerCUBE_f x, float3 v)   { return x.t.Sample(x.s, v); }

float4 tex1Dbias(sampler1D_f x, in float4 t)        { return x.t.SampleBias(x.s, t.x, t.w); }
float4 tex2Dbias(sampler2D_f x, in float4 t)        { return x.t.SampleBias(x.s, t.xy, t.w); }
float4 tex3Dbias(sampler3D_f x, in float4 t)        { return x.t.SampleBias(x.s, t.xyz, t.w); }
float4 texCUBEbias(samplerCUBE_f x, in float4 t)    { return x.t.SampleBias(x.s, t.xyz, t.w); }

float4 tex1Dlod(sampler1D_f x, in float4 t)     { return x.t.SampleLevel(x.s, t.x, t.w); }
float4 tex2Dlod(sampler2D_f x, in float4 t)     { return x.t.SampleLevel(x.s, t.xy, t.w); }
float4 tex3Dlod(sampler3D_f x, in float4 t)     { return x.t.SampleLevel(x.s, t.xyz, t.w); }
float4 texCUBElod(samplerCUBE_f x, in float4 t) { return x.t.SampleLevel(x.s, t.xyz, t.w); }

float4 tex1Dgrad(sampler1D_f x, float t, float dx, float dy)        { return x.t.SampleGrad(x.s, t, dx, dy); }
float4 tex2Dgrad(sampler2D_f x, float2 t, float2 dx, float2 dy)     { return x.t.SampleGrad(x.s, t, dx, dy); }
float4 tex3Dgrad(sampler3D_f x, float3 t, float3 dx, float3 dy)     { return x.t.SampleGrad(x.s, t, dx, dy); }
float4 texCUBEgrad(samplerCUBE_f x, float3 t, float3 dx, float3 dy) { return x.t.SampleGrad(x.s, t, dx, dy); }

float4 tex1D(sampler1D_f x, float t, float dx, float dy)        { return x.t.SampleGrad(x.s, t, dx, dy); }
float4 tex2D(sampler2D_f x, float2 t, float2 dx, float2 dy)     { return x.t.SampleGrad(x.s, t, dx, dy); }
float4 tex3D(sampler3D_f x, float3 t, float3 dx, float3 dy)     { return x.t.SampleGrad(x.s, t, dx, dy); }
float4 texCUBE(samplerCUBE_f x, float3 t, float3 dx, float3 dy) { return x.t.SampleGrad(x.s, t, dx, dy); }

float4 tex1Dproj(sampler1D_f s, in float2 t)        { return tex1D(s, t.x / t.y); }
float4 tex1Dproj(sampler1D_f s, in float4 t)        { return tex1D(s, t.x / t.w); }
float4 tex2Dproj(sampler2D_f s, in float3 t)        { return tex2D(s, t.xy / t.z); }
float4 tex2Dproj(sampler2D_f s, in float4 t)        { return tex2D(s, t.xy / t.w); }
float4 tex3Dproj(sampler3D_f s, in float4 t)        { return tex3D(s, t.xyz / t.w); }
float4 texCUBEproj(samplerCUBE_f s, in float4 t)    { return texCUBE(s, t.xyz / t.w); }

// Half precision emulated samplers used instead the sampler.*_half unity types
struct sampler1D_h      { Texture1D<min16float4> t; SamplerState s; };
struct sampler2D_h      { Texture2D<min16float4> t; SamplerState s; };
struct sampler3D_h      { Texture3D<min16float4> t; SamplerState s; };
struct samplerCUBE_h    { TextureCube<min16float4> t; SamplerState s; };

min16float4 tex1D(sampler1D_h x, float v)       { return x.t.Sample(x.s, v); }
min16float4 tex2D(sampler2D_h x, float2 v)      { return x.t.Sample(x.s, v); }
min16float4 tex3D(sampler3D_h x, float3 v)      { return x.t.Sample(x.s, v); }
min16float4 texCUBE(samplerCUBE_h x, float3 v)  { return x.t.Sample(x.s, v); }

min16float4 tex1Dbias(sampler1D_h x, in float4 t)       { return x.t.SampleBias(x.s, t.x, t.w); }
min16float4 tex2Dbias(sampler2D_h x, in float4 t)       { return x.t.SampleBias(x.s, t.xy, t.w); }
min16float4 tex3Dbias(sampler3D_h x, in float4 t)       { return x.t.SampleBias(x.s, t.xyz, t.w); }
min16float4 texCUBEbias(samplerCUBE_h x, in float4 t)   { return x.t.SampleBias(x.s, t.xyz, t.w); }

min16float4 tex1Dlod(sampler1D_h x, in float4 t)        { return x.t.SampleLevel(x.s, t.x, t.w); }
min16float4 tex2Dlod(sampler2D_h x, in float4 t)        { return x.t.SampleLevel(x.s, t.xy, t.w); }
min16float4 tex3Dlod(sampler3D_h x, in float4 t)        { return x.t.SampleLevel(x.s, t.xyz, t.w); }
min16float4 texCUBElod(samplerCUBE_h x, in float4 t)    { return x.t.SampleLevel(x.s, t.xyz, t.w); }

min16float4 tex1Dgrad(sampler1D_h x, float t, float dx, float dy)           { return x.t.SampleGrad(x.s, t, dx, dy); }
min16float4 tex2Dgrad(sampler2D_h x, float2 t, float2 dx, float2 dy)        { return x.t.SampleGrad(x.s, t, dx, dy); }
min16float4 tex3Dgrad(sampler3D_h x, float3 t, float3 dx, float3 dy)        { return x.t.SampleGrad(x.s, t, dx, dy); }
min16float4 texCUBEgrad(samplerCUBE_h x, float3 t, float3 dx, float3 dy)    { return x.t.SampleGrad(x.s, t, dx, dy); }

min16float4 tex1D(sampler1D_h x, float t, float dx, float dy)           { return x.t.SampleGrad(x.s, t, dx, dy); }
min16float4 tex2D(sampler2D_h x, float2 t, float2 dx, float2 dy)        { return x.t.SampleGrad(x.s, t, dx, dy); }
min16float4 tex3D(sampler3D_h x, float3 t, float3 dx, float3 dy)        { return x.t.SampleGrad(x.s, t, dx, dy); }
min16float4 texCUBE(samplerCUBE_h x, float3 t, float3 dx, float3 dy)    { return x.t.SampleGrad(x.s, t, dx, dy); }

min16float4 tex1Dproj(sampler1D_h s, in float2 t)       { return tex1D(s, t.x / t.y); }
min16float4 tex1Dproj(sampler1D_h s, in float4 t)       { return tex1D(s, t.x / t.w); }
min16float4 tex2Dproj(sampler2D_h s, in float3 t)       { return tex2D(s, t.xy / t.z); }
min16float4 tex2Dproj(sampler2D_h s, in float4 t)       { return tex2D(s, t.xy / t.w); }
min16float4 tex3Dproj(sampler3D_h s, in float4 t)       { return tex3D(s, t.xyz / t.w); }
min16float4 texCUBEproj(samplerCUBE_h s, in float4 t)   { return texCUBE(s, t.xyz / t.w); }
#endif

float2 DirectionToLatLongCoordinate(float3 unDir)
{
    float3 dir = normalize(unDir);
    // coordinate frame is (-Z, X) meaning negative Z is primary axis and X is secondary axis.
    return float2(1.0 - 0.5 * INV_PI * atan2(dir.x, -dir.z), asin(dir.y) * INV_PI + 0.5);
}

float3 LatlongToDirectionCoordinate(float2 coord)
{
    float theta = coord.y * PI;
    float phi = (coord.x * 2.f * PI - PI*0.5f);

    float cosTheta = cos(theta);
    float sinTheta = sqrt(1.0 - min(1.0, cosTheta*cosTheta));
    float cosPhi = cos(phi);
    float sinPhi = sin(phi);

    float3 direction = float3(sinTheta*cosPhi, cosTheta, sinTheta*sinPhi);
    direction.xy *= -1.0;
    return direction;
}

float2 OrientationToDirection(float orientation)
{
    return float2(cos(orientation), sin(orientation));
}

// ----------------------------------------------------------------------------
// Depth encoding/decoding
// ----------------------------------------------------------------------------

// Z buffer to linear 0..1 depth (0 at near plane, 1 at far plane).
// Does NOT correctly handle oblique view frustums.
// Does NOT work with orthographic projection.
// zBufferParam (UNITY_REVERSED_Z) = { f/n - 1,   1, (1/n - 1/f), 1/f }
// zBufferParam                    = { 1 - f/n, f/n, (1/f - 1/n), 1/n }
float Linear01DepthFromNear(float depth, float4 zBufferParam)
{
    #if UNITY_REVERSED_Z
    return (1.0 - depth) / (zBufferParam.x * depth + zBufferParam.y);
    #else
    return depth / (zBufferParam.x * depth + zBufferParam.y);
    #endif
}

// Z buffer to linear 0..1 depth (0 at camera position, 1 at far plane).
// Does NOT work with orthographic projections.
// Does NOT correctly handle oblique view frustums.
// zBufferParam (UNITY_REVERSED_Z) = { f/n - 1,   1, (1/n - 1/f), 1/f }
// zBufferParam                    = { 1 - f/n, f/n, (1/f - 1/n), 1/n }
float Linear01Depth(float depth, float4 zBufferParam)
{
    return 1.0 / (zBufferParam.x * depth + zBufferParam.y);
}

// Z buffer to linear view space (eye) depth.
// Does NOT correctly handle oblique view frustums.
// Does NOT work with orthographic projection.
// zBufferParam (UNITY_REVERSED_Z) = { f/n - 1,   1, (1/n - 1/f), 1/f }
// zBufferParam                    = { 1 - f/n, f/n, (1/f - 1/n), 1/n }
float LinearEyeDepth(float depth, float4 zBufferParam)
{
    return 1.0 / (zBufferParam.z * depth + zBufferParam.w);
}

// Z buffer to linear depth.
// Correctly handles oblique view frustums.
// Does NOT work with orthographic projection.
// Ref: An Efficient Depth Linearization Method for Oblique View Frustums, Eq. 6.
float LinearEyeDepth(float2 positionNDC, float deviceDepth, float4 invProjParam)
{
    float viewSpaceZ = rcp(dot(float4(positionNDC, deviceDepth, 1.0), invProjParam));

    // If the matrix is right-handed, we have to flip the Z axis to get a positive value.
    return abs(viewSpaceZ);
}

// Z buffer to linear depth.
// Works in all cases.
// Typically, this is the cheapest variant, provided you've already computed 'positionWS'.
// Assumes that the 'positionWS' is in front of the camera.
float LinearEyeDepth(float3 positionWS, float4x4 viewMatrix)
{
    float viewSpaceZ = mul(viewMatrix, float4(positionWS, 1.0)).z;

    // If the matrix is right-handed, we have to flip the Z axis to get a positive value.
    return abs(viewSpaceZ);
}

// 'z' is the view space Z position (linear depth).
// saturate(z) the output of the function to clamp them to the [0, 1] range.
// d = log2(c * (z - n) + 1) / log2(c * (f - n) + 1)
//   = log2(c * (z - n + 1/c)) / log2(c * (f - n) + 1)
//   = log2(c) / log2(c * (f - n) + 1) + log2(z - (n - 1/c)) / log2(c * (f - n) + 1)
//   = E + F * log2(z - G)
// encodingParams = { E, F, G, 0 }
float EncodeLogarithmicDepthGeneralized(float z, float4 encodingParams)
{
    // Use max() to avoid NaNs.
    return encodingParams.x + encodingParams.y * log2(max(0, z - encodingParams.z));
}

// 'd' is the logarithmically encoded depth value.
// saturate(d) to clamp the output of the function to the [n, f] range.
// z = 1/c * (pow(c * (f - n) + 1, d) - 1) + n
//   = 1/c * pow(c * (f - n) + 1, d) + n - 1/c
//   = 1/c * exp2(d * log2(c * (f - n) + 1)) + (n - 1/c)
//   = L * exp2(d * M) + N
// decodingParams = { L, M, N, 0 }
// Graph: https://www.desmos.com/calculator/qrtatrlrba
float DecodeLogarithmicDepthGeneralized(float d, float4 decodingParams)
{
    return decodingParams.x * exp2(d * decodingParams.y) + decodingParams.z;
}

// 'z' is the view-space Z position (linear depth).
// saturate(z) the output of the function to clamp them to the [0, 1] range.
// encodingParams = { n, log2(f/n), 1/n, 1/log2(f/n) }
// This is an optimized version of EncodeLogarithmicDepthGeneralized() for (c = 2).
float EncodeLogarithmicDepth(float z, float4 encodingParams)
{
    // Use max() to avoid NaNs.
    // TODO: optimize to (log2(z) - log2(n)) / (log2(f) - log2(n)).
    return log2(max(0, z * encodingParams.z)) * encodingParams.w;
}

// 'd' is the logarithmically encoded depth value.
// saturate(d) to clamp the output of the function to the [n, f] range.
// encodingParams = { n, log2(f/n), 1/n, 1/log2(f/n) }
// This is an optimized version of DecodeLogarithmicDepthGeneralized() for (c = 2).
// Graph: https://www.desmos.com/calculator/qrtatrlrba
float DecodeLogarithmicDepth(float d, float4 encodingParams)
{
    // TODO: optimize to exp2(d * y + log2(x)).
    return encodingParams.x * exp2(d * encodingParams.y);
}

// Use an infinite far plane
// https://chaosinmotion.com/2010/09/06/goodbye-far-clipping-plane/
// 'depth' is the linear depth (view-space Z position)
float EncodeInfiniteDepth(float depth, float near)
{
    return saturate(near / depth);
}

// 'z' is the depth encoded in the depth buffer (1 at near plane, 0 at far plane)
float DecodeInfiniteDepth(float z, float near)
{
    return near / max(z, FLT_EPS);
}

real4 CompositeOver(real4 front, real4 back)
{
    return front + (1 - front.a) * back;
}

void CompositeOver(real3 colorFront, real3 alphaFront,
                   real3 colorBack,  real3 alphaBack,
                   out real3 color,  out real3 alpha)
{
    color = colorFront + (1 - alphaFront) * colorBack;
    alpha = alphaFront + (1 - alphaFront) * alphaBack;
}

// ----------------------------------------------------------------------------
// Space transformations
// ----------------------------------------------------------------------------

static const float3x3 k_identity3x3 = {1, 0, 0,
                                       0, 1, 0,
                                       0, 0, 1};

static const float4x4 k_identity4x4 = {1, 0, 0, 0,
                                       0, 1, 0, 0,
                                       0, 0, 1, 0,
                                       0, 0, 0, 1};

float4 ComputeClipSpacePosition(float2 positionNDC, float deviceDepth)
{
    float4 positionCS = float4(positionNDC * 2.0 - 1.0, deviceDepth, 1.0);

#if UNITY_UV_STARTS_AT_TOP
    // Our world space, view space, screen space and NDC space are Y-up.
    // Our clip space is flipped upside-down due to poor legacy Unity design.
    // The flip is baked into the projection matrix, so we only have to flip
    // manually when going from CS to NDC and back.
    positionCS.y = -positionCS.y;
#endif

    return positionCS;
}

// Use case examples:
// (position = positionCS) => (clipSpaceTransform = use default)
// (position = positionVS) => (clipSpaceTransform = UNITY_MATRIX_P)
// (position = positionWS) => (clipSpaceTransform = UNITY_MATRIX_VP)
float4 ComputeClipSpacePosition(float3 position, float4x4 clipSpaceTransform = k_identity4x4)
{
    return mul(clipSpaceTransform, float4(position, 1.0));
}

// The returned Z value is the depth buffer value (and NOT linear view space Z value).
// Use case examples:
// (position = positionCS) => (clipSpaceTransform = use default)
// (position = positionVS) => (clipSpaceTransform = UNITY_MATRIX_P)
// (position = positionWS) => (clipSpaceTransform = UNITY_MATRIX_VP)
float3 ComputeNormalizedDeviceCoordinatesWithZ(float3 position, float4x4 clipSpaceTransform = k_identity4x4)
{
    float4 positionCS = ComputeClipSpacePosition(position, clipSpaceTransform);

#if UNITY_UV_STARTS_AT_TOP
    // Our world space, view space, screen space and NDC space are Y-up.
    // Our clip space is flipped upside-down due to poor legacy Unity design.
    // The flip is baked into the projection matrix, so we only have to flip
    // manually when going from CS to NDC and back.
    positionCS.y = -positionCS.y;
#endif

    positionCS *= rcp(positionCS.w);
    positionCS.xy = positionCS.xy * 0.5 + 0.5;

    return positionCS.xyz;
}

// Use case examples:
// (position = positionCS) => (clipSpaceTransform = use default)
// (position = positionVS) => (clipSpaceTransform = UNITY_MATRIX_P)
// (position = positionWS) => (clipSpaceTransform = UNITY_MATRIX_VP)
float2 ComputeNormalizedDeviceCoordinates(float3 position, float4x4 clipSpaceTransform = k_identity4x4)
{
    return ComputeNormalizedDeviceCoordinatesWithZ(position, clipSpaceTransform).xy;
}

float3 ComputeViewSpacePosition(float2 positionNDC, float deviceDepth, float4x4 invProjMatrix)
{
    float4 positionCS = ComputeClipSpacePosition(positionNDC, deviceDepth);
    float4 positionVS = mul(invProjMatrix, positionCS);
    // The view space uses a right-handed coordinate system.
    positionVS.z = -positionVS.z;
    return positionVS.xyz / positionVS.w;
}

float3 ComputeWorldSpacePosition(float2 positionNDC, float deviceDepth, float4x4 invViewProjMatrix)
{
    float4 positionCS  = ComputeClipSpacePosition(positionNDC, deviceDepth);
    float4 hpositionWS = mul(invViewProjMatrix, positionCS);
    return hpositionWS.xyz / hpositionWS.w;
}

float3 ComputeWorldSpacePosition(float4 positionCS, float4x4 invViewProjMatrix)
{
    float4 hpositionWS = mul(invViewProjMatrix, positionCS);
    return hpositionWS.xyz / hpositionWS.w;
}

// ----------------------------------------------------------------------------
// PositionInputs
// ----------------------------------------------------------------------------

// Note: if you modify this struct, be sure to update the CustomPassFullscreenShader.template
struct PositionInputs
{
    float3 positionWS;  // World space position (could be camera-relative)
    float2 positionNDC; // Normalized screen coordinates within the viewport    : [0, 1) (with the half-pixel offset)
    uint2  positionSS;  // Screen space pixel coordinates                       : [0, NumPixels)
    uint2  tileCoord;   // Screen tile coordinates                              : [0, NumTiles)
    float  deviceDepth; // Depth from the depth buffer                          : [0, 1] (typically reversed)
    float  linearDepth; // View space Z coordinate                              : [Near, Far]
};

// This function is use to provide an easy way to sample into a screen texture, either from a pixel or a compute shaders.
// This allow to easily share code.
// If a compute shader call this function positionSS is an integer usually calculate like: uint2 positionSS = groupId.xy * BLOCK_SIZE + groupThreadId.xy
// else it is current unormalized screen coordinate like return by SV_Position
PositionInputs GetPositionInput(float2 positionSS, float2 invScreenSize, uint2 tileCoord)   // Specify explicit tile coordinates so that we can easily make it lane invariant for compute evaluation.
{
    PositionInputs posInput;
    ZERO_INITIALIZE(PositionInputs, posInput);

    posInput.positionNDC = positionSS;
#if defined(SHADER_STAGE_COMPUTE) || defined(SHADER_STAGE_RAY_TRACING)
    // In case of compute shader an extra half offset is added to the screenPos to shift the integer position to pixel center.
    posInput.positionNDC.xy += float2(0.5, 0.5);
#endif
    posInput.positionNDC *= invScreenSize;
    posInput.positionSS = uint2(positionSS);
    posInput.tileCoord = tileCoord;

    return posInput;
}

PositionInputs GetPositionInput(float2 positionSS, float2 invScreenSize)
{
    return GetPositionInput(positionSS, invScreenSize, uint2(0, 0));
}

// For Raytracing only
// This function does not initialize deviceDepth and linearDepth
PositionInputs GetPositionInput(float2 positionSS, float2 invScreenSize, float3 positionWS)
{
    PositionInputs posInput = GetPositionInput(positionSS, invScreenSize, uint2(0, 0));
    posInput.positionWS = positionWS;

    return posInput;
}

// From forward
// deviceDepth and linearDepth come directly from .zw of SV_Position
PositionInputs GetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth, float linearDepth, float3 positionWS, uint2 tileCoord)
{
    PositionInputs posInput = GetPositionInput(positionSS, invScreenSize, tileCoord);
    posInput.positionWS = positionWS;
    posInput.deviceDepth = deviceDepth;
    posInput.linearDepth = linearDepth;

    return posInput;
}

PositionInputs GetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth, float linearDepth, float3 positionWS)
{
    return GetPositionInput(positionSS, invScreenSize, deviceDepth, linearDepth, positionWS, uint2(0, 0));
}

// From deferred or compute shader
// depth must be the depth from the raw depth buffer. This allow to handle all kind of depth automatically with the inverse view projection matrix.
// For information. In Unity Depth is always in range 0..1 (even on OpenGL) but can be reversed.
PositionInputs GetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth,
    float4x4 invViewProjMatrix, float4x4 viewMatrix,
    uint2 tileCoord)
{
    PositionInputs posInput = GetPositionInput(positionSS, invScreenSize, tileCoord);
    posInput.positionWS = ComputeWorldSpacePosition(posInput.positionNDC, deviceDepth, invViewProjMatrix);
    posInput.deviceDepth = deviceDepth;
    posInput.linearDepth = LinearEyeDepth(posInput.positionWS, viewMatrix);

    return posInput;
}

PositionInputs GetPositionInput(float2 positionSS, float2 invScreenSize, float deviceDepth,
                                float4x4 invViewProjMatrix, float4x4 viewMatrix)
{
    return GetPositionInput(positionSS, invScreenSize, deviceDepth, invViewProjMatrix, viewMatrix, uint2(0, 0));
}

// The view direction 'V' points towards the camera.
// 'depthOffsetVS' is always applied in the opposite direction (-V).
void ApplyDepthOffsetPositionInput(float3 V, float depthOffsetVS, float3 viewForwardDir, float4x4 viewProjMatrix, inout PositionInputs posInput)
{
    posInput.positionWS += depthOffsetVS * (-V);
    posInput.deviceDepth = ComputeNormalizedDeviceCoordinatesWithZ(posInput.positionWS, viewProjMatrix).z;

    // Transform the displacement along the view vector to the displacement along the forward vector.
    // Use abs() to make sure we get the sign right.
    // 'depthOffsetVS' applies in the direction away from the camera.
    posInput.linearDepth += depthOffsetVS * abs(dot(V, viewForwardDir));
}

// ----------------------------------------------------------------------------
// Terrain/Brush heightmap encoding/decoding
// ----------------------------------------------------------------------------

#if defined(SHADER_API_VULKAN) || defined(SHADER_API_GLES3) || defined(SHADER_API_WEBGPU)

// For the built-in target this is already a defined symbol
#ifndef BUILTIN_TARGET_API
real4 PackHeightmap(real height)
{
    uint a = (uint)(65535.0 * height);
    return real4((a >> 0) & 0xFF, (a >> 8) & 0xFF, 0, 0) / 255.0;
}

real UnpackHeightmap(real4 height)
{
    return (height.r + height.g * 256.0) / 257.0; // (255.0 * height.r + 255.0 * 256.0 * height.g) / 65535.0
}
#endif

#else

// For the built-in target this is already a defined symbol
#ifndef BUILTIN_TARGET_API
real4 PackHeightmap(real height)
{
    return real4(height, 0, 0, 0);
}

real UnpackHeightmap(real4 height)
{
    return height.r;
}
#endif

#endif

// ----------------------------------------------------------------------------
// Misc utilities
// ----------------------------------------------------------------------------

// Simple function to test a bitfield
bool HasFlag(uint bitfield, uint flag)
{
    return (bitfield & flag) != 0;
}

// Normalize that account for vectors with zero length
float3 SafeNormalize(float3 inVec)
{
    float dp3 = max(FLT_MIN, dot(inVec, inVec));
    return inVec * rsqrt(dp3);
}

half3 SafeNormalize(half3 inVec)
{
    half dp3 = max(HALF_MIN, dot(inVec, inVec));
    return inVec * rsqrt(dp3);
}

bool IsNormalized(float3 inVec)
{
    float squaredLength = dot(inVec, inVec);
    return 0.9998 < squaredLength && squaredLength < 1.0002001;
}

bool IsNormalized(half3 inVec)
{
    half squaredLength = dot(inVec, inVec);
    return 0.998 < squaredLength && squaredLength < 1.002;
}

// Division which returns 1 for (inf/inf) and (0/0).
// If any of the input parameters are NaNs, the result is a NaN.
real SafeDiv(real numer, real denom)
{
    return (numer != denom) ? numer / denom : 1;
}

// Perform a square root safe of imaginary number.
real SafeSqrt(real x)
{
    return sqrt(max(0, x));
}

// Assumes that (0 <= x <= Pi).
real SinFromCos(real cosX)
{
    return sqrt(saturate(1 - cosX * cosX));
}

// Dot product in spherical coordinates.
real SphericalDot(real cosTheta1, real phi1, real cosTheta2, real phi2)
{
    return SinFromCos(cosTheta1) * SinFromCos(cosTheta2) * cos(phi1 - phi2) + cosTheta1 * cosTheta2;
}

// Generates a triangle in homogeneous clip space, s.t.
// v0 = (-1, -1, 1), v1 = (3, -1, 1), v2 = (-1, 3, 1).
float2 GetFullScreenTriangleTexCoord(uint vertexID)
{
#if UNITY_UV_STARTS_AT_TOP
    return float2((vertexID << 1) & 2, 1.0 - (vertexID & 2));
#else
    return float2((vertexID << 1) & 2, vertexID & 2);
#endif
}

float4 GetFullScreenTriangleVertexPosition(uint vertexID, float z = UNITY_NEAR_CLIP_VALUE)
{
    // note: the triangle vertex position coordinates are x2 so the returned UV coordinates are in range -1, 1 on the screen.
    float2 uv = float2((vertexID << 1) & 2, vertexID & 2);
    float4 pos = float4(uv * 2.0 - 1.0, z, 1.0);
#ifdef UNITY_PRETRANSFORM_TO_DISPLAY_ORIENTATION
    pos = ApplyPretransformRotation(pos);
#endif
    return pos;
}


// draw procedural with 2 triangles has index order (0,1,2)  (0,2,3)

// 0 - 0,0
// 1 - 0,1
// 2 - 1,1
// 3 - 1,0

float2 GetQuadTexCoord(uint vertexID)
{
    uint topBit = vertexID >> 1;
    uint botBit = (vertexID & 1);
    float u = topBit;
    float v = (topBit + botBit) & 1; // produces 0 for indices 0,3 and 1 for 1,2
#if UNITY_UV_STARTS_AT_TOP
    v = 1.0 - v;
#endif
    return float2(u, v);
}

// 0 - 0,1
// 1 - 0,0
// 2 - 1,0
// 3 - 1,1
float4 GetQuadVertexPosition(uint vertexID, float z = UNITY_NEAR_CLIP_VALUE)
{
    uint topBit = vertexID >> 1;
    uint botBit = (vertexID & 1);
    float x = topBit;
    float y = 1 - (topBit + botBit) & 1; // produces 1 for indices 0,3 and 0 for 1,2
    float4 pos = float4(x, y, z, 1.0);
#ifdef UNITY_PRETRANSFORM_TO_DISPLAY_ORIENTATION
    pos = ApplyPretransformRotation(pos);
#endif
    return pos;
}

#if !defined(SHADER_STAGE_RAY_TRACING)

// LOD dithering transition helper
// LOD0 must use this function with ditherFactor 1..0
// LOD1 must use this function with ditherFactor -1..0
// This is what is provided by unity_LODFade
void LODDitheringTransition(uint2 fadeMaskSeed, float ditherFactor)
{
    // Generate a spatially varying pattern.
    // Unfortunately, varying the pattern with time confuses the TAA, increasing the amount of noise.
    float p = GenerateHashedRandomFloat(fadeMaskSeed);

    // This preserves the symmetry s.t. if LOD 0 has f = x, LOD 1 has f = -x.
    float f = ditherFactor - CopySign(p, ditherFactor);
    clip(f);
}

#endif

// The resource that is bound when binding a stencil buffer from the depth buffer is two channel. On D3D11 the stencil value is in the green channel,
// while on other APIs is in the red channel. Note that on some platform, always using the green channel might work, but is not guaranteed.
uint GetStencilValue(uint2 stencilBufferVal)
{
#if defined(SHADER_API_D3D11) || defined(SHADER_API_XBOXONE) || defined(SHADER_API_GAMECORE)
    return stencilBufferVal.y;
#else
    return stencilBufferVal.x;
#endif
}

// Sharpens the alpha of a texture to the width of a single pixel
// Used for alpha to coverage
// source: https://medium.com/@bgolus/anti-aliased-alpha-test-the-esoteric-alpha-to-coverage-8b177335ae4f
float SharpenAlpha(float alpha, float alphaClipTreshold)
{
    return saturate((alpha - alphaClipTreshold) / max(fwidth(alpha), 0.0001) + 0.5);
}

// These clamping function to max of floating point 16 bit are use to prevent INF in code in case of extreme value
TEMPLATE_1_FLT(ClampToFloat16Max, value, return min(value, HALF_MAX))

#if SHADER_API_MOBILE || SHADER_API_GLES3 || SHADER_API_SWITCH || SHADER_API_SWITCH2
#pragma warning (enable : 3205) // conversion of larger type to smaller
#endif

float2 RepeatOctahedralUV(float u, float v)
{
    float2 uv;

    if (u < 0.0f)
    {
        if (v < 0.0f)
            uv = float2(1.0f + u, 1.0f + v);
        else if (v < 1.0f)
            uv = float2(-u, 1.0f - v);
        else
            uv = float2(1.0f + u, v - 1.0f);
    }
    else if (u < 1.0f)
    {
        if (v < 0.0f)
            uv = float2(1.0f - u, -v);
        else if (v < 1.0f)
            uv = float2(u, v);
        else
            uv = float2(1.0f - u, 2.0f - v);
    }
    else
    {
        if (v < 0.0f)
            uv = float2(u - 1.0f, 1.0f + v);
        else if (v < 1.0f)
            uv = float2(2.0f - u, 1.0f - v);
        else
            uv = float2(u - 1.0f, v - 1.0f);
    }

    return uv;
}

#endif // UNITY_COMMON_INCLUDED
```
