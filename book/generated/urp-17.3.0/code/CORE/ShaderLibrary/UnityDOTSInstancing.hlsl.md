---
title: "Shader Viewer - <CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 803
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
| Macro | `UNITY_DOTS_INSTANCING_INCLUDED` | 2 | [go](#mc-unity-dots-instancing-included-l2) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_float` | 39 | [go](#mc-unity-dots-instancing-typespec-float-l39) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_float1` | 40 | [go](#mc-unity-dots-instancing-typespec-float1-l40) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_float2` | 41 | [go](#mc-unity-dots-instancing-typespec-float2-l41) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_float3` | 42 | [go](#mc-unity-dots-instancing-typespec-float3-l42) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_float4` | 43 | [go](#mc-unity-dots-instancing-typespec-float4-l43) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_float1x2` | 44 | [go](#mc-unity-dots-instancing-typespec-float1x2-l44) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_float2x2` | 45 | [go](#mc-unity-dots-instancing-typespec-float2x2-l45) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_float3x2` | 46 | [go](#mc-unity-dots-instancing-typespec-float3x2-l46) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_float4x2` | 47 | [go](#mc-unity-dots-instancing-typespec-float4x2-l47) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_float1x3` | 48 | [go](#mc-unity-dots-instancing-typespec-float1x3-l48) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_float2x3` | 49 | [go](#mc-unity-dots-instancing-typespec-float2x3-l49) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_float3x3` | 50 | [go](#mc-unity-dots-instancing-typespec-float3x3-l50) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_float4x3` | 51 | [go](#mc-unity-dots-instancing-typespec-float4x3-l51) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_float1x4` | 52 | [go](#mc-unity-dots-instancing-typespec-float1x4-l52) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_float2x4` | 53 | [go](#mc-unity-dots-instancing-typespec-float2x4-l53) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_float3x4` | 54 | [go](#mc-unity-dots-instancing-typespec-float3x4-l54) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_float4x4` | 55 | [go](#mc-unity-dots-instancing-typespec-float4x4-l55) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_int` | 56 | [go](#mc-unity-dots-instancing-typespec-int-l56) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_int1` | 57 | [go](#mc-unity-dots-instancing-typespec-int1-l57) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_int2` | 58 | [go](#mc-unity-dots-instancing-typespec-int2-l58) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_int3` | 59 | [go](#mc-unity-dots-instancing-typespec-int3-l59) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_int4` | 60 | [go](#mc-unity-dots-instancing-typespec-int4-l60) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_int1x2` | 61 | [go](#mc-unity-dots-instancing-typespec-int1x2-l61) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_int2x2` | 62 | [go](#mc-unity-dots-instancing-typespec-int2x2-l62) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_int3x2` | 63 | [go](#mc-unity-dots-instancing-typespec-int3x2-l63) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_int4x2` | 64 | [go](#mc-unity-dots-instancing-typespec-int4x2-l64) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_int1x3` | 65 | [go](#mc-unity-dots-instancing-typespec-int1x3-l65) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_int2x3` | 66 | [go](#mc-unity-dots-instancing-typespec-int2x3-l66) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_int3x3` | 67 | [go](#mc-unity-dots-instancing-typespec-int3x3-l67) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_int4x3` | 68 | [go](#mc-unity-dots-instancing-typespec-int4x3-l68) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_int1x4` | 69 | [go](#mc-unity-dots-instancing-typespec-int1x4-l69) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_int2x4` | 70 | [go](#mc-unity-dots-instancing-typespec-int2x4-l70) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_int3x4` | 71 | [go](#mc-unity-dots-instancing-typespec-int3x4-l71) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_int4x4` | 72 | [go](#mc-unity-dots-instancing-typespec-int4x4-l72) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_uint` | 73 | [go](#mc-unity-dots-instancing-typespec-uint-l73) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_uint1` | 74 | [go](#mc-unity-dots-instancing-typespec-uint1-l74) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_uint2` | 75 | [go](#mc-unity-dots-instancing-typespec-uint2-l75) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_uint3` | 76 | [go](#mc-unity-dots-instancing-typespec-uint3-l76) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_uint4` | 77 | [go](#mc-unity-dots-instancing-typespec-uint4-l77) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_uint1x2` | 78 | [go](#mc-unity-dots-instancing-typespec-uint1x2-l78) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_uint2x2` | 79 | [go](#mc-unity-dots-instancing-typespec-uint2x2-l79) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_uint3x2` | 80 | [go](#mc-unity-dots-instancing-typespec-uint3x2-l80) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_uint4x2` | 81 | [go](#mc-unity-dots-instancing-typespec-uint4x2-l81) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_uint1x3` | 82 | [go](#mc-unity-dots-instancing-typespec-uint1x3-l82) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_uint2x3` | 83 | [go](#mc-unity-dots-instancing-typespec-uint2x3-l83) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_uint3x3` | 84 | [go](#mc-unity-dots-instancing-typespec-uint3x3-l84) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_uint4x3` | 85 | [go](#mc-unity-dots-instancing-typespec-uint4x3-l85) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_uint1x4` | 86 | [go](#mc-unity-dots-instancing-typespec-uint1x4-l86) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_uint2x4` | 87 | [go](#mc-unity-dots-instancing-typespec-uint2x4-l87) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_uint3x4` | 88 | [go](#mc-unity-dots-instancing-typespec-uint3x4-l88) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_uint4x4` | 89 | [go](#mc-unity-dots-instancing-typespec-uint4x4-l89) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_half` | 90 | [go](#mc-unity-dots-instancing-typespec-half-l90) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_half1` | 91 | [go](#mc-unity-dots-instancing-typespec-half1-l91) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_half2` | 92 | [go](#mc-unity-dots-instancing-typespec-half2-l92) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_half3` | 93 | [go](#mc-unity-dots-instancing-typespec-half3-l93) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_half4` | 94 | [go](#mc-unity-dots-instancing-typespec-half4-l94) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_half1x2` | 95 | [go](#mc-unity-dots-instancing-typespec-half1x2-l95) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_half2x2` | 96 | [go](#mc-unity-dots-instancing-typespec-half2x2-l96) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_half3x2` | 97 | [go](#mc-unity-dots-instancing-typespec-half3x2-l97) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_half4x2` | 98 | [go](#mc-unity-dots-instancing-typespec-half4x2-l98) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_half1x3` | 99 | [go](#mc-unity-dots-instancing-typespec-half1x3-l99) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_half2x3` | 100 | [go](#mc-unity-dots-instancing-typespec-half2x3-l100) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_half3x3` | 101 | [go](#mc-unity-dots-instancing-typespec-half3x3-l101) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_half4x3` | 102 | [go](#mc-unity-dots-instancing-typespec-half4x3-l102) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_half1x4` | 103 | [go](#mc-unity-dots-instancing-typespec-half1x4-l103) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_half2x4` | 104 | [go](#mc-unity-dots-instancing-typespec-half2x4-l104) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_half3x4` | 105 | [go](#mc-unity-dots-instancing-typespec-half3x4-l105) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_half4x4` | 106 | [go](#mc-unity-dots-instancing-typespec-half4x4-l106) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_min16float` | 107 | [go](#mc-unity-dots-instancing-typespec-min16float-l107) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_min16float4` | 108 | [go](#mc-unity-dots-instancing-typespec-min16float4-l108) |
| Macro | `UNITY_DOTS_INSTANCING_TYPESPEC_SH` | 109 | [go](#mc-unity-dots-instancing-typespec-sh-l109) |
| Macro | `UNITY_DOTS_INSTANCING_CONCAT2` | 115 | [go](#mc-unity-dots-instancing-concat2-l115) |
| Macro | `UNITY_DOTS_INSTANCING_CONCAT4` | 116 | [go](#mc-unity-dots-instancing-concat4-l116) |
| Macro | `UNITY_DOTS_INSTANCING_CONCAT_WITH_METADATA` | 117 | [go](#mc-unity-dots-instancing-concat-with-metadata-l117) |
| Macro | `UNITY_DOTS_INSTANCED_METADATA_NAME` | 129 | [go](#mc-unity-dots-instanced-metadata-name-l129) |
| Macro | `UNITY_DOTS_INSTANCED_PROP_OVERRIDE_MODE_NAME` | 130 | [go](#mc-unity-dots-instanced-prop-override-mode-name-l130) |
| Macro | `UNITY_DOTS_INSTANCING_START` | 132 | [go](#mc-unity-dots-instancing-start-l132) |
| Macro | `UNITY_DOTS_INSTANCING_END` | 133 | [go](#mc-unity-dots-instancing-end-l133) |
| Macro | `UNITY_DOTS_INSTANCED_PROP_OVERRIDE_DISABLED` | 135 | [go](#mc-unity-dots-instanced-prop-override-disabled-l135) |
| Macro | `UNITY_DOTS_INSTANCED_PROP_OVERRIDE_SUPPORTED` | 138 | [go](#mc-unity-dots-instanced-prop-override-supported-l138) |
| Macro | `UNITY_DOTS_INSTANCED_PROP_OVERRIDE_REQUIRED` | 141 | [go](#mc-unity-dots-instanced-prop-override-required-l141) |
| Macro | `UNITY_DOTS_INSTANCED_PROP` | 145 | [go](#mc-unity-dots-instanced-prop-l145) |
| Macro | `UNITY_DOTS_INSTANCED_PROP` | 147 | [go](#mc-unity-dots-instanced-prop-l147) |
| Macro | `UNITY_DOTS_INSTANCED_PROP_IS_OVERRIDE_DISABLED` | 150 | [go](#mc-unity-dots-instanced-prop-is-override-disabled-l150) |
| Macro | `UNITY_DOTS_INSTANCED_PROP_IS_OVERRIDE_ENABLED` | 151 | [go](#mc-unity-dots-instanced-prop-is-override-enabled-l151) |
| Macro | `UNITY_DOTS_INSTANCED_PROP_IS_OVERRIDE_REQUIRED` | 152 | [go](#mc-unity-dots-instanced-prop-is-override-required-l152) |
| Macro | `UNITY_ACCESS_DOTS_INSTANCED_PROP` | 154 | [go](#mc-unity-access-dots-instanced-prop-l154) |
| Macro | `UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT` | 160 | [go](#mc-unity-access-dots-instanced-prop-with-default-l160) |
| Macro | `UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_CUSTOM_DEFAULT` | 166 | [go](#mc-unity-access-dots-instanced-prop-with-custom-default-l166) |
| Macro | `UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP` | 172 | [go](#mc-unity-access-dots-and-traditional-instanced-prop-l172) |
| Macro | `UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP_WITH_DEFAULT` | 173 | [go](#mc-unity-access-dots-and-traditional-instanced-prop-with-default-l173) |
| Macro | `UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP_WITH_CUSTOM_DEFAULT` | 174 | [go](#mc-unity-access-dots-and-traditional-instanced-prop-with-custom-default-l174) |
| Macro | `UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES` | 176 | [go](#mc-unity-setup-dots-material-property-caches-l176) |
| Struct | `DOTSVisibleData` | 206 | [go](#st-dotsvisibledata-l206) |
| Function | `GetDOTSIndirectVisibleIndex` | 244 | [go](#fn-getdotsindirectvisibleindex-l244) |
| Function | `GetDOTSInstanceIndex` | 249 | [go](#fn-getdotsinstanceindex-l249) |
| Function | `SetupDOTSInstanceSelectMasks` | 267 | [go](#fn-setupdotsinstanceselectmasks-l267) |
| Function | `SetupDOTSInstanceSelectMasks` | 291 | [go](#fn-setupdotsinstanceselectmasks-l291) |
| Function | `LoadDOTSIndirectInstanceIndex` | 303 | [go](#fn-loaddotsindirectinstanceindex-l303) |
| Function | `SetupDOTSVisibleInstancingData` | 314 | [go](#fn-setupdotsvisibleinstancingdata-l314) |
| Function | `GetDOTSInstanceCrossfadeSnorm8` | 338 | [go](#fn-getdotsinstancecrossfadesnorm8-l338) |
| Function | `IsDOTSInstancedProperty` | 343 | [go](#fn-isdotsinstancedproperty-l343) |
| Function | `ComputeDOTSInstanceOffset` | 350 | [go](#fn-computedotsinstanceoffset-l350) |
| Function | `ComputeDOTSInstanceDataAddress` | 355 | [go](#fn-computedotsinstancedataaddress-l355) |
| Function | `ComputeDOTSInstanceDataAddressOverridden` | 368 | [go](#fn-computedotsinstancedataaddressoverridden-l368) |
| Function | `DOTSInstanceData_Select` | 376 | [go](#fn-dotsinstancedata-select-l376) |
| Function | `DOTSInstanceData_Select2` | 385 | [go](#fn-dotsinstancedata-select2-l385) |
| Function | `DOTSInstanceData_Load` | 391 | [go](#fn-dotsinstancedata-load-l391) |
| Function | `DOTSInstanceData_Load2` | 397 | [go](#fn-dotsinstancedata-load2-l397) |
| Function | `DOTSInstanceData_Load4` | 403 | [go](#fn-dotsinstancedata-load4-l403) |
| Function | `DOTSInstanceData_Load3` | 408 | [go](#fn-dotsinstancedata-load3-l408) |
| Function | `DOTSInstanceData_Load` | 441 | [go](#fn-dotsinstancedata-load-l441) |
| Function | `DOTSInstanceData_Load2` | 445 | [go](#fn-dotsinstancedata-load2-l445) |
| Function | `DOTSInstanceData_Load3` | 449 | [go](#fn-dotsinstancedata-load3-l449) |
| Function | `DOTSInstanceData_Load4` | 453 | [go](#fn-dotsinstancedata-load4-l453) |
| Macro | `DEFINE_DOTS_LOAD_INSTANCE_SCALAR` | 459 | [go](#mc-define-dots-load-instance-scalar-l459) |
| Macro | `DEFINE_DOTS_LOAD_INSTANCE_VECTOR` | 477 | [go](#mc-define-dots-load-instance-vector-l477) |
| Function | `LoadDOTSInstancedData_half` | 513 | [go](#fn-loaddotsinstanceddata-half-l513) |
| Function | `LoadDOTSInstancedDataOverridden_half` | 519 | [go](#fn-loaddotsinstanceddataoverridden-half-l519) |
| Function | `LoadDOTSInstancedData_half4` | 526 | [go](#fn-loaddotsinstanceddata-half4-l526) |
| Function | `LoadDOTSInstancedDataOverridden_half4` | 532 | [go](#fn-loaddotsinstanceddataoverridden-half4-l532) |
| Function | `LoadDOTSInstancedData_min16float` | 539 | [go](#fn-loaddotsinstanceddata-min16float-l539) |
| Function | `LoadDOTSInstancedDataOverridden_min16float` | 543 | [go](#fn-loaddotsinstanceddataoverridden-min16float-l543) |
| Function | `LoadDOTSInstancedData_min16float4` | 548 | [go](#fn-loaddotsinstanceddata-min16float4-l548) |
| Function | `LoadDOTSInstancedDataOverridden_min16float4` | 552 | [go](#fn-loaddotsinstanceddataoverridden-min16float4-l552) |
| Function | `LoadDOTSInstancedData_min16float` | 557 | [go](#fn-loaddotsinstanceddata-min16float-l557) |
| Function | `LoadDOTSInstancedData_min16float4` | 563 | [go](#fn-loaddotsinstanceddata-min16float4-l563) |
| Function | `LoadDOTSInstancedData_float4x4` | 570 | [go](#fn-loaddotsinstanceddata-float4x4-l570) |
| Function | `LoadDOTSInstancedDataOverridden_float4x4` | 583 | [go](#fn-loaddotsinstanceddataoverridden-float4x4-l583) |
| Function | `LoadDOTSInstancedData_float4x4_from_float3x4` | 597 | [go](#fn-loaddotsinstanceddata-float4x4-from-float3x4-l597) |
| Function | `LoadDOTSInstancedDataOverridden_float4x4_from_float3x4` | 611 | [go](#fn-loaddotsinstanceddataoverridden-float4x4-from-float3x4-l611) |
| Function | `LoadDOTSInstancedData_float2x4` | 626 | [go](#fn-loaddotsinstanceddata-float2x4-l626) |
| Function | `LoadDOTSInstancedDataOverridden_float2x4` | 633 | [go](#fn-loaddotsinstanceddataoverridden-float2x4-l633) |
| Function | `LoadDOTSInstancedData_float4x4` | 641 | [go](#fn-loaddotsinstanceddata-float4x4-l641) |
| Function | `LoadDOTSInstancedData_float4x4_from_float3x4` | 647 | [go](#fn-loaddotsinstanceddata-float4x4-from-float3x4-l647) |
| Function | `LoadDOTSInstancedData_float2x4` | 653 | [go](#fn-loaddotsinstanceddata-float2x4-l653) |
| Function | `LoadDOTSInstancedData_float2x4` | 659 | [go](#fn-loaddotsinstanceddata-float2x4-l659) |
| Function | `LoadDOTSInstancedData_RenderingLayer` | 665 | [go](#fn-loaddotsinstanceddata-renderinglayer-l665) |
| Function | `LoadDOTSInstancedData_MeshLocalBoundCenter` | 670 | [go](#fn-loaddotsinstanceddata-meshlocalboundcenter-l670) |
| Function | `LoadDOTSInstancedData_MeshLocalBoundExtent` | 675 | [go](#fn-loaddotsinstanceddata-meshlocalboundextent-l675) |
| Function | `LoadDOTSInstancedData_MotionVectorsParams` | 680 | [go](#fn-loaddotsinstanceddata-motionvectorsparams-l680) |
| Function | `LoadDOTSInstancedData_WorldTransformParams` | 688 | [go](#fn-loaddotsinstanceddata-worldtransformparams-l688) |
| Function | `LoadDOTSInstancedData_LightData` | 694 | [go](#fn-loaddotsinstanceddata-lightdata-l694) |
| Function | `LoadDOTSInstancedData_LODFade` | 703 | [go](#fn-loaddotsinstanceddata-lodfade-l703) |
| Function | `SetupDOTSRendererBounds` | 712 | [go](#fn-setupdotsrendererbounds-l712) |
| Function | `SetupDOTSSHCoeffs` | 724 | [go](#fn-setupdotsshcoeffs-l724) |
| Function | `LoadDOTSInstancedData_SHAr` | 751 | [go](#fn-loaddotsinstanceddata-shar-l751) |
| Function | `LoadDOTSInstancedData_SHAg` | 752 | [go](#fn-loaddotsinstanceddata-shag-l752) |
| Function | `LoadDOTSInstancedData_SHAb` | 753 | [go](#fn-loaddotsinstanceddata-shab-l753) |
| Function | `LoadDOTSInstancedData_SHBr` | 754 | [go](#fn-loaddotsinstanceddata-shbr-l754) |
| Function | `LoadDOTSInstancedData_SHBg` | 755 | [go](#fn-loaddotsinstanceddata-shbg-l755) |
| Function | `LoadDOTSInstancedData_SHBb` | 756 | [go](#fn-loaddotsinstanceddata-shbb-l756) |
| Function | `LoadDOTSInstancedData_SHC` | 757 | [go](#fn-loaddotsinstanceddata-shc-l757) |
| Function | `LoadDOTSInstancedData_ProbesOcclusion` | 758 | [go](#fn-loaddotsinstanceddata-probesocclusion-l758) |
| Function | `LoadDOTSInstancedData_RendererBounds_Min` | 759 | [go](#fn-loaddotsinstanceddata-rendererbounds-min-l759) |
| Function | `LoadDOTSInstancedData_RendererBounds_Max` | 760 | [go](#fn-loaddotsinstanceddata-rendererbounds-max-l760) |
| Function | `LoadDOTSInstancedData_SelectionValue` | 762 | [go](#fn-loaddotsinstanceddata-selectionvalue-l762) |
| Macro | `UNITY_ACCESS_DOTS_INSTANCED_SELECTION_VALUE` | 794 | [go](#mc-unity-access-dots-instanced-selection-value-l794) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/UnityDOTSInstancing.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/UnityDOTSInstancing.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-dots-instancing-included-l2"></a>
<a id="mc-unity-dots-instancing-typespec-float-l39"></a>
<a id="mc-unity-dots-instancing-typespec-float1-l40"></a>
<a id="mc-unity-dots-instancing-typespec-float2-l41"></a>
<a id="mc-unity-dots-instancing-typespec-float3-l42"></a>
<a id="mc-unity-dots-instancing-typespec-float4-l43"></a>
<a id="mc-unity-dots-instancing-typespec-float1x2-l44"></a>
<a id="mc-unity-dots-instancing-typespec-float2x2-l45"></a>
<a id="mc-unity-dots-instancing-typespec-float3x2-l46"></a>
<a id="mc-unity-dots-instancing-typespec-float4x2-l47"></a>
<a id="mc-unity-dots-instancing-typespec-float1x3-l48"></a>
<a id="mc-unity-dots-instancing-typespec-float2x3-l49"></a>
<a id="mc-unity-dots-instancing-typespec-float3x3-l50"></a>
<a id="mc-unity-dots-instancing-typespec-float4x3-l51"></a>
<a id="mc-unity-dots-instancing-typespec-float1x4-l52"></a>
<a id="mc-unity-dots-instancing-typespec-float2x4-l53"></a>
<a id="mc-unity-dots-instancing-typespec-float3x4-l54"></a>
<a id="mc-unity-dots-instancing-typespec-float4x4-l55"></a>
<a id="mc-unity-dots-instancing-typespec-int-l56"></a>
<a id="mc-unity-dots-instancing-typespec-int1-l57"></a>
<a id="mc-unity-dots-instancing-typespec-int2-l58"></a>
<a id="mc-unity-dots-instancing-typespec-int3-l59"></a>
<a id="mc-unity-dots-instancing-typespec-int4-l60"></a>
<a id="mc-unity-dots-instancing-typespec-int1x2-l61"></a>
<a id="mc-unity-dots-instancing-typespec-int2x2-l62"></a>
<a id="mc-unity-dots-instancing-typespec-int3x2-l63"></a>
<a id="mc-unity-dots-instancing-typespec-int4x2-l64"></a>
<a id="mc-unity-dots-instancing-typespec-int1x3-l65"></a>
<a id="mc-unity-dots-instancing-typespec-int2x3-l66"></a>
<a id="mc-unity-dots-instancing-typespec-int3x3-l67"></a>
<a id="mc-unity-dots-instancing-typespec-int4x3-l68"></a>
<a id="mc-unity-dots-instancing-typespec-int1x4-l69"></a>
<a id="mc-unity-dots-instancing-typespec-int2x4-l70"></a>
<a id="mc-unity-dots-instancing-typespec-int3x4-l71"></a>
<a id="mc-unity-dots-instancing-typespec-int4x4-l72"></a>
<a id="mc-unity-dots-instancing-typespec-uint-l73"></a>
<a id="mc-unity-dots-instancing-typespec-uint1-l74"></a>
<a id="mc-unity-dots-instancing-typespec-uint2-l75"></a>
<a id="mc-unity-dots-instancing-typespec-uint3-l76"></a>
<a id="mc-unity-dots-instancing-typespec-uint4-l77"></a>
<a id="mc-unity-dots-instancing-typespec-uint1x2-l78"></a>
<a id="mc-unity-dots-instancing-typespec-uint2x2-l79"></a>
<a id="mc-unity-dots-instancing-typespec-uint3x2-l80"></a>
<a id="mc-unity-dots-instancing-typespec-uint4x2-l81"></a>
<a id="mc-unity-dots-instancing-typespec-uint1x3-l82"></a>
<a id="mc-unity-dots-instancing-typespec-uint2x3-l83"></a>
<a id="mc-unity-dots-instancing-typespec-uint3x3-l84"></a>
<a id="mc-unity-dots-instancing-typespec-uint4x3-l85"></a>
<a id="mc-unity-dots-instancing-typespec-uint1x4-l86"></a>
<a id="mc-unity-dots-instancing-typespec-uint2x4-l87"></a>
<a id="mc-unity-dots-instancing-typespec-uint3x4-l88"></a>
<a id="mc-unity-dots-instancing-typespec-uint4x4-l89"></a>
<a id="mc-unity-dots-instancing-typespec-half-l90"></a>
<a id="mc-unity-dots-instancing-typespec-half1-l91"></a>
<a id="mc-unity-dots-instancing-typespec-half2-l92"></a>
<a id="mc-unity-dots-instancing-typespec-half3-l93"></a>
<a id="mc-unity-dots-instancing-typespec-half4-l94"></a>
<a id="mc-unity-dots-instancing-typespec-half1x2-l95"></a>
<a id="mc-unity-dots-instancing-typespec-half2x2-l96"></a>
<a id="mc-unity-dots-instancing-typespec-half3x2-l97"></a>
<a id="mc-unity-dots-instancing-typespec-half4x2-l98"></a>
<a id="mc-unity-dots-instancing-typespec-half1x3-l99"></a>
<a id="mc-unity-dots-instancing-typespec-half2x3-l100"></a>
<a id="mc-unity-dots-instancing-typespec-half3x3-l101"></a>
<a id="mc-unity-dots-instancing-typespec-half4x3-l102"></a>
<a id="mc-unity-dots-instancing-typespec-half1x4-l103"></a>
<a id="mc-unity-dots-instancing-typespec-half2x4-l104"></a>
<a id="mc-unity-dots-instancing-typespec-half3x4-l105"></a>
<a id="mc-unity-dots-instancing-typespec-half4x4-l106"></a>
<a id="mc-unity-dots-instancing-typespec-min16float-l107"></a>
<a id="mc-unity-dots-instancing-typespec-min16float4-l108"></a>
<a id="mc-unity-dots-instancing-typespec-sh-l109"></a>
<a id="mc-unity-dots-instancing-concat2-l115"></a>
<a id="mc-unity-dots-instancing-concat4-l116"></a>
<a id="mc-unity-dots-instancing-concat-with-metadata-l117"></a>
<a id="mc-unity-dots-instanced-metadata-name-l129"></a>
<a id="mc-unity-dots-instanced-prop-override-mode-name-l130"></a>
<a id="mc-unity-dots-instancing-start-l132"></a>
<a id="mc-unity-dots-instancing-end-l133"></a>
<a id="mc-unity-dots-instanced-prop-override-disabled-l135"></a>
<a id="mc-unity-dots-instanced-prop-override-supported-l138"></a>
<a id="mc-unity-dots-instanced-prop-override-required-l141"></a>
<a id="mc-unity-dots-instanced-prop-l145"></a>
<a id="mc-unity-dots-instanced-prop-l147"></a>
<a id="mc-unity-dots-instanced-prop-is-override-disabled-l150"></a>
<a id="mc-unity-dots-instanced-prop-is-override-enabled-l151"></a>
<a id="mc-unity-dots-instanced-prop-is-override-required-l152"></a>
<a id="mc-unity-access-dots-instanced-prop-l154"></a>
<a id="mc-unity-access-dots-instanced-prop-with-default-l160"></a>
<a id="mc-unity-access-dots-instanced-prop-with-custom-default-l166"></a>
<a id="mc-unity-access-dots-and-traditional-instanced-prop-l172"></a>
<a id="mc-unity-access-dots-and-traditional-instanced-prop-with-default-l173"></a>
<a id="mc-unity-access-dots-and-traditional-instanced-prop-with-custom-default-l174"></a>
<a id="mc-unity-setup-dots-material-property-caches-l176"></a>
<a id="st-dotsvisibledata-l206"></a>
<a id="fn-getdotsindirectvisibleindex-l244"></a>
<a id="fn-getdotsinstanceindex-l249"></a>
<a id="fn-setupdotsinstanceselectmasks-l267"></a>
<a id="fn-setupdotsinstanceselectmasks-l291"></a>
<a id="fn-loaddotsindirectinstanceindex-l303"></a>
<a id="fn-setupdotsvisibleinstancingdata-l314"></a>
<a id="fn-getdotsinstancecrossfadesnorm8-l338"></a>
<a id="fn-isdotsinstancedproperty-l343"></a>
<a id="fn-computedotsinstanceoffset-l350"></a>
<a id="fn-computedotsinstancedataaddress-l355"></a>
<a id="fn-computedotsinstancedataaddressoverridden-l368"></a>
<a id="fn-dotsinstancedata-select-l376"></a>
<a id="fn-dotsinstancedata-select2-l385"></a>
<a id="fn-dotsinstancedata-load-l391"></a>
<a id="fn-dotsinstancedata-load2-l397"></a>
<a id="fn-dotsinstancedata-load4-l403"></a>
<a id="fn-dotsinstancedata-load3-l408"></a>
<a id="fn-dotsinstancedata-load-l441"></a>
<a id="fn-dotsinstancedata-load2-l445"></a>
<a id="fn-dotsinstancedata-load3-l449"></a>
<a id="fn-dotsinstancedata-load4-l453"></a>
<a id="mc-define-dots-load-instance-scalar-l459"></a>
<a id="mc-define-dots-load-instance-vector-l477"></a>
<a id="fn-loaddotsinstanceddata-half-l513"></a>
<a id="fn-loaddotsinstanceddataoverridden-half-l519"></a>
<a id="fn-loaddotsinstanceddata-half4-l526"></a>
<a id="fn-loaddotsinstanceddataoverridden-half4-l532"></a>
<a id="fn-loaddotsinstanceddata-min16float-l539"></a>
<a id="fn-loaddotsinstanceddataoverridden-min16float-l543"></a>
<a id="fn-loaddotsinstanceddata-min16float4-l548"></a>
<a id="fn-loaddotsinstanceddataoverridden-min16float4-l552"></a>
<a id="fn-loaddotsinstanceddata-min16float-l557"></a>
<a id="fn-loaddotsinstanceddata-min16float4-l563"></a>
<a id="fn-loaddotsinstanceddata-float4x4-l570"></a>
<a id="fn-loaddotsinstanceddataoverridden-float4x4-l583"></a>
<a id="fn-loaddotsinstanceddata-float4x4-from-float3x4-l597"></a>
<a id="fn-loaddotsinstanceddataoverridden-float4x4-from-float3x4-l611"></a>
<a id="fn-loaddotsinstanceddata-float2x4-l626"></a>
<a id="fn-loaddotsinstanceddataoverridden-float2x4-l633"></a>
<a id="fn-loaddotsinstanceddata-float4x4-l641"></a>
<a id="fn-loaddotsinstanceddata-float4x4-from-float3x4-l647"></a>
<a id="fn-loaddotsinstanceddata-float2x4-l653"></a>
<a id="fn-loaddotsinstanceddata-float2x4-l659"></a>
<a id="fn-loaddotsinstanceddata-renderinglayer-l665"></a>
<a id="fn-loaddotsinstanceddata-meshlocalboundcenter-l670"></a>
<a id="fn-loaddotsinstanceddata-meshlocalboundextent-l675"></a>
<a id="fn-loaddotsinstanceddata-motionvectorsparams-l680"></a>
<a id="fn-loaddotsinstanceddata-worldtransformparams-l688"></a>
<a id="fn-loaddotsinstanceddata-lightdata-l694"></a>
<a id="fn-loaddotsinstanceddata-lodfade-l703"></a>
<a id="fn-setupdotsrendererbounds-l712"></a>
<a id="fn-setupdotsshcoeffs-l724"></a>
<a id="fn-loaddotsinstanceddata-shar-l751"></a>
<a id="fn-loaddotsinstanceddata-shag-l752"></a>
<a id="fn-loaddotsinstanceddata-shab-l753"></a>
<a id="fn-loaddotsinstanceddata-shbr-l754"></a>
<a id="fn-loaddotsinstanceddata-shbg-l755"></a>
<a id="fn-loaddotsinstanceddata-shbb-l756"></a>
<a id="fn-loaddotsinstanceddata-shc-l757"></a>
<a id="fn-loaddotsinstanceddata-probesocclusion-l758"></a>
<a id="fn-loaddotsinstanceddata-rendererbounds-min-l759"></a>
<a id="fn-loaddotsinstanceddata-rendererbounds-max-l760"></a>
<a id="fn-loaddotsinstanceddata-selectionvalue-l762"></a>
<a id="mc-unity-access-dots-instanced-selection-value-l794"></a>
</div>
