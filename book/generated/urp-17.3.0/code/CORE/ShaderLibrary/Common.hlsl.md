---
title: "Shader Viewer - <CORE>/ShaderLibrary/Common.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/Common.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 1742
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
| Include | `Packages/com.unity.render-pipelines.gamecore/ShaderLibrary/API/GameCore.hlsl` | 219 | [go](#in-packages-com-unity-render-pipelines-gamecore-shaderlibrary-api-gamecore-hlsl-l219) |
| Include | `Packages/com.unity.render-pipelines.xboxone/ShaderLibrary/API/XBoxOne.hlsl` | 221 | [go](#in-packages-com-unity-render-pipelines-xboxone-shaderlibrary-api-xboxone-hlsl-l221) |
| Include | `Packages/com.unity.render-pipelines.ps4/ShaderLibrary/API/PSSL.hlsl` | 223 | [go](#in-packages-com-unity-render-pipelines-ps4-shaderlibrary-api-pssl-hlsl-l223) |
| Include | `Packages/com.unity.render-pipelines.ps5/ShaderLibrary/API/PSSL.hlsl` | 225 | [go](#in-packages-com-unity-render-pipelines-ps5-shaderlibrary-api-pssl-hlsl-l225) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/API/D3D11.hlsl` | 227 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-api-d3d11-hlsl-l227) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/API/Metal.hlsl` | 229 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-api-metal-hlsl-l229) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/API/Vulkan.hlsl` | 231 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-api-vulkan-hlsl-l231) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/API/Switch.hlsl` | 233 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-api-switch-hlsl-l233) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/API/Switch2.hlsl` | 235 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-api-switch2-hlsl-l235) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/API/GLCore.hlsl` | 237 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-api-glcore-hlsl-l237) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/API/GLES3.hlsl` | 239 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-api-gles3-hlsl-l239) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/API/WebGPU.hlsl` | 241 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-api-webgpu-hlsl-l241) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/API/Validate.hlsl` | 245 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-api-validate-hlsl-l245) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Macros.hlsl` | 247 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-macros-hlsl-l247) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Random.hlsl` | 248 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-random-hlsl-l248) |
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
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/CommonDeprecated.hlsl` | 443 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-commondeprecated-hlsl-l443) |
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

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/Common.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/Common.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-common-included-l2"></a>
<a id="mc-unity-hw-wave-size-l84"></a>
<a id="mc-unity-hw-wave-size-l86"></a>
<a id="mc-unity-platform-supports-wave-l89"></a>
<a id="mc-unity-hw-wave-size-l97"></a>
<a id="mc-unity-hw-wave-size-l99"></a>
<a id="mc-unity-hw-wave-size-l101"></a>
<a id="mc-unity-hw-wave-size-l103"></a>
<a id="mc-unity-hw-wave-size-l105"></a>
<a id="mc-unity-device-supports-wave-l108"></a>
<a id="mc-unity-hw-supports-wave-l112"></a>
<a id="mc-has-half-l125"></a>
<a id="mc-has-half-l127"></a>
<a id="mc-prefer-half-l131"></a>
<a id="mc-real-is-half-l135"></a>
<a id="mc-real-is-half-l137"></a>
<a id="mc-half-is-float-l141"></a>
<a id="mc-half-l142"></a>
<a id="mc-half2-l143"></a>
<a id="mc-half3-l144"></a>
<a id="mc-half4-l145"></a>
<a id="mc-half2x2-l146"></a>
<a id="mc-half2x3-l147"></a>
<a id="mc-half3x2-l148"></a>
<a id="mc-half3x3-l149"></a>
<a id="mc-half3x4-l150"></a>
<a id="mc-half4x3-l151"></a>
<a id="mc-half4x4-l152"></a>
<a id="mc-half-is-float-l154"></a>
<a id="mc-real-l158"></a>
<a id="mc-real2-l159"></a>
<a id="mc-real3-l160"></a>
<a id="mc-real4-l161"></a>
<a id="mc-real2x2-l163"></a>
<a id="mc-real2x3-l164"></a>
<a id="mc-real2x4-l165"></a>
<a id="mc-real3x2-l166"></a>
<a id="mc-real3x3-l167"></a>
<a id="mc-real3x4-l168"></a>
<a id="mc-real4x3-l169"></a>
<a id="mc-real4x4-l170"></a>
<a id="mc-real-min-l172"></a>
<a id="mc-real-max-l173"></a>
<a id="mc-real-eps-l174"></a>
<a id="mc-real-l178"></a>
<a id="mc-real2-l179"></a>
<a id="mc-real3-l180"></a>
<a id="mc-real4-l181"></a>
<a id="mc-real2x2-l183"></a>
<a id="mc-real2x3-l184"></a>
<a id="mc-real2x4-l185"></a>
<a id="mc-real3x2-l186"></a>
<a id="mc-real3x3-l187"></a>
<a id="mc-real3x4-l188"></a>
<a id="mc-real4x3-l189"></a>
<a id="mc-real4x4-l190"></a>
<a id="mc-real-min-l192"></a>
<a id="mc-real-max-l193"></a>
<a id="mc-real-eps-l194"></a>
<a id="mc-shader-target-l205"></a>
<a id="mc-shader-target-l207"></a>
<a id="mc-sv-position-qualifiers-l214"></a>
<a id="mc-depth-offset-semantic-l215"></a>
<a id="in-packages-com-unity-render-pipelines-gamecore-shaderlibrary-api-gamecore-hlsl-l219"></a>
<a id="in-packages-com-unity-render-pipelines-xboxone-shaderlibrary-api-xboxone-hlsl-l221"></a>
<a id="in-packages-com-unity-render-pipelines-ps4-shaderlibrary-api-pssl-hlsl-l223"></a>
<a id="in-packages-com-unity-render-pipelines-ps5-shaderlibrary-api-pssl-hlsl-l225"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-api-d3d11-hlsl-l227"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-api-metal-hlsl-l229"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-api-vulkan-hlsl-l231"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-api-switch-hlsl-l233"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-api-switch2-hlsl-l235"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-api-glcore-hlsl-l237"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-api-gles3-hlsl-l239"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-api-webgpu-hlsl-l241"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-api-validate-hlsl-l245"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-macros-hlsl-l247"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-random-hlsl-l248"></a>
<a id="mc-pushmarker-l251"></a>
<a id="mc-popmarker-l252"></a>
<a id="mc-platform-supports-primitive-id-in-pixel-shader-l256"></a>
<a id="mc-unity-dxc-subpass-input-type-index-l265"></a>
<a id="mc-unity-dxc-subpass-input-type-index-ms-l266"></a>
<a id="mc-unity-dxc-subpass-input-type-index-l269"></a>
<a id="mc-unity-dxc-subpass-input-type-index-ms-l270"></a>
<a id="mc-framebuffer-input-float-l273"></a>
<a id="mc-framebuffer-input-float-ms-l274"></a>
<a id="mc-framebuffer-input-half-l276"></a>
<a id="mc-framebuffer-input-half-ms-l277"></a>
<a id="mc-framebuffer-input-int-l279"></a>
<a id="mc-framebuffer-input-int-ms-l280"></a>
<a id="mc-framebuffer-input-uint-l282"></a>
<a id="mc-framebuffer-input-uint-ms-l283"></a>
<a id="mc-load-framebuffer-input-l286"></a>
<a id="mc-load-framebuffer-input-ms-l287"></a>
<a id="mc-load-framebuffer-input-l289"></a>
<a id="mc-load-framebuffer-input-ms-l290"></a>
<a id="mc-renderpass-declare-fallback-l312"></a>
<a id="mc-renderpass-declare-fallback-ms-l318"></a>
<a id="mc-framebuffer-input-float-l325"></a>
<a id="mc-framebuffer-input-float-ms-l329"></a>
<a id="mc-framebuffer-input-half-l333"></a>
<a id="mc-framebuffer-input-half-ms-l337"></a>
<a id="mc-framebuffer-input-int-l341"></a>
<a id="mc-framebuffer-input-int-ms-l345"></a>
<a id="mc-framebuffer-input-uint-l349"></a>
<a id="mc-framebuffer-input-uint-ms-l353"></a>
<a id="mc-load-framebuffer-input-l357"></a>
<a id="mc-load-framebuffer-input-ms-l358"></a>
<a id="mc-framebuffer-input-float-l363"></a>
<a id="mc-framebuffer-input-float-ms-l364"></a>
<a id="mc-framebuffer-input-half-l366"></a>
<a id="mc-framebuffer-input-half-ms-l367"></a>
<a id="mc-framebuffer-input-int-l369"></a>
<a id="mc-framebuffer-input-int-ms-l370"></a>
<a id="mc-framebuffer-input-uint-l372"></a>
<a id="mc-framebuffer-input-uint-ms-l373"></a>
<a id="mc-load-framebuffer-input-l375"></a>
<a id="mc-load-framebuffer-input-ms-l376"></a>
<a id="mc-framebuffer-input-float-l383"></a>
<a id="mc-framebuffer-input-half-l384"></a>
<a id="mc-framebuffer-input-int-l385"></a>
<a id="mc-framebuffer-input-uint-l386"></a>
<a id="mc-load-framebuffer-input-l388"></a>
<a id="mc-framebuffer-input-float-ms-l390"></a>
<a id="mc-framebuffer-input-half-ms-l391"></a>
<a id="mc-framebuffer-input-int-ms-l392"></a>
<a id="mc-framebuffer-input-uint-ms-l393"></a>
<a id="mc-load-framebuffer-input-ms-l395"></a>
<a id="mc-global-resource-l403"></a>
<a id="mc-global-cbuffer-start-l404"></a>
<a id="mc-global-texture2d-l405"></a>
<a id="mc-global-texture2d-array-l406"></a>
<a id="mc-global-texturecube-array-l407"></a>
<a id="mc-global-resource-l409"></a>
<a id="mc-global-cbuffer-start-l410"></a>
<a id="mc-global-texture2d-l411"></a>
<a id="mc-global-texture2d-array-l412"></a>
<a id="mc-global-texturecube-array-l413"></a>
<a id="mc-waveactivealltrue-l422"></a>
<a id="mc-waveactiveanytrue-l423"></a>
<a id="mc-wavegetlaneindex-l424"></a>
<a id="mc-waveisfirstlane-l425"></a>
<a id="mc-getwaveid-l426"></a>
<a id="mc-waveactivemin-l427"></a>
<a id="mc-waveactivemax-l428"></a>
<a id="mc-waveactiveballot-l429"></a>
<a id="mc-waveactivesum-l430"></a>
<a id="mc-waveactivebitand-l431"></a>
<a id="mc-waveactivebitor-l432"></a>
<a id="mc-wavegetlanecount-l433"></a>
<a id="mc-waveishelperlane-l434"></a>
<a id="mc-lane-swizzle-offset-l440"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-commondeprecated-hlsl-l443"></a>
<a id="fn-bitfieldextract-l449"></a>
<a id="fn-bitfieldextractsignextend-l460"></a>
<a id="fn-bitfieldinsert-l472"></a>
<a id="fn-isbitset-l478"></a>
<a id="fn-setbit-l483"></a>
<a id="fn-clearbit-l488"></a>
<a id="fn-togglebit-l493"></a>
<a id="fn-getquadoffset-l522"></a>
<a id="fn-quadreadacrossx-l528"></a>
<a id="fn-quadreadacrossy-l533"></a>
<a id="fn-quadreadacrossdiagonal-l538"></a>
<a id="fn-quadreadfloat3acrossx-l547"></a>
<a id="fn-quadreadfloat4acrossx-l552"></a>
<a id="fn-quadreadfloat3acrossy-l557"></a>
<a id="fn-quadreadfloat4acrossy-l562"></a>
<a id="fn-quadreadfloat3acrossdiagonal-l567"></a>
<a id="fn-quadreadfloat4acrossdiagonal-l572"></a>
<a id="mc-cubemapface-positive-x-l579"></a>
<a id="mc-cubemapface-negative-x-l580"></a>
<a id="mc-cubemapface-positive-y-l581"></a>
<a id="mc-cubemapface-negative-y-l582"></a>
<a id="mc-cubemapface-positive-z-l583"></a>
<a id="mc-cubemapface-negative-z-l584"></a>
<a id="fn-cubemapfaceid-l587"></a>
<a id="fn-if-l595"></a>
<a id="fn-isnan-l609"></a>
<a id="fn-anyisnan-l614"></a>
<a id="fn-anyisnan-l619"></a>
<a id="fn-anyisnan-l624"></a>
<a id="fn-isinf-l629"></a>
<a id="fn-anyisinf-l634"></a>
<a id="fn-anyisinf-l639"></a>
<a id="fn-anyisinf-l644"></a>
<a id="fn-isfinite-l649"></a>
<a id="fn-sanitizefinite-l654"></a>
<a id="fn-ispositivefinite-l659"></a>
<a id="fn-sanitizepositivefinite-l664"></a>
<a id="fn-degtorad-l673"></a>
<a id="fn-radtodeg-l678"></a>
<a id="fn-ispower2-l687"></a>
<a id="fn-fastacospos-l694"></a>
<a id="fn-fastacos-l706"></a>
<a id="fn-fastasin-l716"></a>
<a id="fn-fastatanpos-l725"></a>
<a id="fn-fastatan-l738"></a>
<a id="fn-fastatan2-l744"></a>
<a id="fn-fastlog2-l750"></a>
<a id="fn-eps-float-l800"></a>
<a id="fn-min-float-l801"></a>
<a id="fn-max-float-l802"></a>
<a id="fn-eps-half-l803"></a>
<a id="fn-min-half-l804"></a>
<a id="fn-max-half-l805"></a>
<a id="fn-nearlyequal-l809"></a>
<a id="fn-copysign-l819"></a>
<a id="fn-fastsign-l840"></a>
<a id="fn-orthonormalize-l849"></a>
<a id="fn-remaphalftexelcoordto01-l862"></a>
<a id="fn-remap01tohalftexelcoord-l871"></a>
<a id="fn-smoothstep01-l880"></a>
<a id="fn-smootherstep01-l885"></a>
<a id="fn-smootherstep-l890"></a>
<a id="fn-nlerp-l897"></a>
<a id="fn-length2-l902"></a>
<a id="fn-pow4-l908"></a>
<a id="fn-inverse-l917"></a>
<a id="fn-remap-l957"></a>
<a id="fn-rotatevectorbyquat-l962"></a>
<a id="fn-computetexturelod-l998"></a>
<a id="fn-computetexturelod-l1007"></a>
<a id="fn-computetexturelod-l1016"></a>
<a id="fn-computetexturelod-l1024"></a>
<a id="mc-mip-count-supported-l1032"></a>
<a id="mc-mip-count-supported-l1039"></a>
<a id="fn-getmipcount-l1043"></a>
<a id="mc-dxc-sampler-compatibility-l1062"></a>
<a id="mc-sampler1d-f-l1066"></a>
<a id="mc-sampler2d-f-l1067"></a>
<a id="mc-sampler3d-f-l1068"></a>
<a id="mc-samplercube-f-l1069"></a>
<a id="st-sampler1d-f-l1072"></a>
<a id="st-sampler2d-f-l1073"></a>
<a id="st-sampler3d-f-l1074"></a>
<a id="st-samplercube-f-l1075"></a>
<a id="st-sampler1d-h-l1110"></a>
<a id="st-sampler2d-h-l1111"></a>
<a id="st-sampler3d-h-l1112"></a>
<a id="st-samplercube-h-l1113"></a>
<a id="fn-directiontolatlongcoordinate-l1148"></a>
<a id="fn-latlongtodirectioncoordinate-l1155"></a>
<a id="fn-orientationtodirection-l1170"></a>
<a id="fn-linear01depthfromnear-l1184"></a>
<a id="fn-linear01depth-l1198"></a>
<a id="fn-lineareyedepth-l1208"></a>
<a id="fn-lineareyedepth-l1217"></a>
<a id="fn-lineareyedepth-l1229"></a>
<a id="fn-encodelogarithmicdepthgeneralized-l1244"></a>
<a id="fn-decodelogarithmicdepthgeneralized-l1258"></a>
<a id="fn-encodelogarithmicdepth-l1267"></a>
<a id="fn-decodelogarithmicdepth-l1279"></a>
<a id="fn-encodeinfinitedepth-l1288"></a>
<a id="fn-decodeinfinitedepth-l1294"></a>
<a id="fn-compositeover-l1299"></a>
<a id="fn-compositeover-l1304"></a>
<a id="fn-computeclipspaceposition-l1325"></a>
<a id="fn-computeclipspaceposition-l1344"></a>
<a id="fn-computenormalizeddevicecoordinateswithz-l1354"></a>
<a id="fn-computenormalizeddevicecoordinates-l1376"></a>
<a id="fn-computeviewspaceposition-l1381"></a>
<a id="fn-computeworldspaceposition-l1390"></a>
<a id="fn-computeworldspaceposition-l1397"></a>
<a id="st-positioninputs-l1408"></a>
<a id="fn-getpositioninput-l1422"></a>
<a id="fn-getpositioninput-l1439"></a>
<a id="fn-getpositioninput-l1446"></a>
<a id="fn-getpositioninput-l1456"></a>
<a id="fn-getpositioninput-l1466"></a>
<a id="fn-getpositioninput-l1474"></a>
<a id="fn-getpositioninput-l1486"></a>
<a id="fn-applydepthoffsetpositioninput-l1494"></a>
<a id="fn-packheightmap-l1513"></a>
<a id="fn-unpackheightmap-l1519"></a>
<a id="fn-packheightmap-l1529"></a>
<a id="fn-unpackheightmap-l1534"></a>
<a id="fn-hasflag-l1547"></a>
<a id="fn-safenormalize-l1553"></a>
<a id="fn-safenormalize-l1559"></a>
<a id="fn-isnormalized-l1565"></a>
<a id="fn-isnormalized-l1571"></a>
<a id="fn-safediv-l1579"></a>
<a id="fn-safesqrt-l1585"></a>
<a id="fn-sinfromcos-l1591"></a>
<a id="fn-sphericaldot-l1597"></a>
<a id="fn-getfullscreentriangletexcoord-l1604"></a>
<a id="fn-getfullscreentrianglevertexposition-l1613"></a>
<a id="fn-getquadtexcoord-l1632"></a>
<a id="fn-getquadvertexposition-l1648"></a>
<a id="fn-lodditheringtransition-l1667"></a>
<a id="fn-getstencilvalue-l1682"></a>
<a id="fn-sharpenalpha-l1694"></a>
<a id="fn-repeatoctahedraluv-l1706"></a>
<a id="fn-if-l1719"></a>
</div>
