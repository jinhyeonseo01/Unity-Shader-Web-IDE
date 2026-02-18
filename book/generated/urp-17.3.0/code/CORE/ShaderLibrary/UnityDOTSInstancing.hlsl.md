---
title: "(Generated Code) <CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/UnityDOTSInstancing.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 802
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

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

## Definitions

<a id="mc-unity-dots-instancing-included-l2"></a>
### Macro: `UNITY_DOTS_INSTANCING_INCLUDED`

- line: 2
- snippet: `#define UNITY_DOTS_INSTANCING_INCLUDED`

<a id="mc-unity-dots-instancing-typespec-float-l39"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_float`

- line: 39
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_float F4`

<a id="mc-unity-dots-instancing-typespec-float1-l40"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_float1`

- line: 40
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_float1 F4`

<a id="mc-unity-dots-instancing-typespec-float2-l41"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_float2`

- line: 41
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_float2 F8`

<a id="mc-unity-dots-instancing-typespec-float3-l42"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_float3`

- line: 42
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_float3 F12`

<a id="mc-unity-dots-instancing-typespec-float4-l43"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_float4`

- line: 43
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_float4 F16`

<a id="mc-unity-dots-instancing-typespec-float1x2-l44"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_float1x2`

- line: 44
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_float1x2 F8`

<a id="mc-unity-dots-instancing-typespec-float2x2-l45"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_float2x2`

- line: 45
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_float2x2 F16`

<a id="mc-unity-dots-instancing-typespec-float3x2-l46"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_float3x2`

- line: 46
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_float3x2 F24`

<a id="mc-unity-dots-instancing-typespec-float4x2-l47"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_float4x2`

- line: 47
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_float4x2 F32`

<a id="mc-unity-dots-instancing-typespec-float1x3-l48"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_float1x3`

- line: 48
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_float1x3 F12`

<a id="mc-unity-dots-instancing-typespec-float2x3-l49"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_float2x3`

- line: 49
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_float2x3 F24`

<a id="mc-unity-dots-instancing-typespec-float3x3-l50"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_float3x3`

- line: 50
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_float3x3 F36`

<a id="mc-unity-dots-instancing-typespec-float4x3-l51"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_float4x3`

- line: 51
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_float4x3 F48`

<a id="mc-unity-dots-instancing-typespec-float1x4-l52"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_float1x4`

- line: 52
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_float1x4 F16`

<a id="mc-unity-dots-instancing-typespec-float2x4-l53"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_float2x4`

- line: 53
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_float2x4 F32`

<a id="mc-unity-dots-instancing-typespec-float3x4-l54"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_float3x4`

- line: 54
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_float3x4 F48`

<a id="mc-unity-dots-instancing-typespec-float4x4-l55"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_float4x4`

- line: 55
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_float4x4 F64`

<a id="mc-unity-dots-instancing-typespec-int-l56"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_int`

- line: 56
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_int I4`

<a id="mc-unity-dots-instancing-typespec-int1-l57"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_int1`

- line: 57
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_int1 I4`

<a id="mc-unity-dots-instancing-typespec-int2-l58"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_int2`

- line: 58
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_int2 I8`

<a id="mc-unity-dots-instancing-typespec-int3-l59"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_int3`

- line: 59
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_int3 I12`

<a id="mc-unity-dots-instancing-typespec-int4-l60"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_int4`

- line: 60
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_int4 I16`

<a id="mc-unity-dots-instancing-typespec-int1x2-l61"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_int1x2`

- line: 61
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_int1x2 I8`

<a id="mc-unity-dots-instancing-typespec-int2x2-l62"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_int2x2`

- line: 62
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_int2x2 I16`

<a id="mc-unity-dots-instancing-typespec-int3x2-l63"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_int3x2`

- line: 63
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_int3x2 I24`

<a id="mc-unity-dots-instancing-typespec-int4x2-l64"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_int4x2`

- line: 64
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_int4x2 I32`

<a id="mc-unity-dots-instancing-typespec-int1x3-l65"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_int1x3`

- line: 65
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_int1x3 I12`

<a id="mc-unity-dots-instancing-typespec-int2x3-l66"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_int2x3`

- line: 66
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_int2x3 I24`

<a id="mc-unity-dots-instancing-typespec-int3x3-l67"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_int3x3`

- line: 67
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_int3x3 I36`

<a id="mc-unity-dots-instancing-typespec-int4x3-l68"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_int4x3`

- line: 68
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_int4x3 I48`

<a id="mc-unity-dots-instancing-typespec-int1x4-l69"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_int1x4`

- line: 69
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_int1x4 I16`

<a id="mc-unity-dots-instancing-typespec-int2x4-l70"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_int2x4`

- line: 70
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_int2x4 I32`

<a id="mc-unity-dots-instancing-typespec-int3x4-l71"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_int3x4`

- line: 71
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_int3x4 I48`

<a id="mc-unity-dots-instancing-typespec-int4x4-l72"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_int4x4`

- line: 72
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_int4x4 I64`

<a id="mc-unity-dots-instancing-typespec-uint-l73"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_uint`

- line: 73
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_uint U4`

<a id="mc-unity-dots-instancing-typespec-uint1-l74"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_uint1`

- line: 74
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_uint1 U4`

<a id="mc-unity-dots-instancing-typespec-uint2-l75"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_uint2`

- line: 75
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_uint2 U8`

<a id="mc-unity-dots-instancing-typespec-uint3-l76"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_uint3`

- line: 76
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_uint3 U12`

<a id="mc-unity-dots-instancing-typespec-uint4-l77"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_uint4`

- line: 77
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_uint4 U16`

<a id="mc-unity-dots-instancing-typespec-uint1x2-l78"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_uint1x2`

- line: 78
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_uint1x2 U8`

<a id="mc-unity-dots-instancing-typespec-uint2x2-l79"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_uint2x2`

- line: 79
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_uint2x2 U16`

<a id="mc-unity-dots-instancing-typespec-uint3x2-l80"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_uint3x2`

- line: 80
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_uint3x2 U24`

<a id="mc-unity-dots-instancing-typespec-uint4x2-l81"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_uint4x2`

- line: 81
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_uint4x2 U32`

<a id="mc-unity-dots-instancing-typespec-uint1x3-l82"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_uint1x3`

- line: 82
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_uint1x3 U12`

<a id="mc-unity-dots-instancing-typespec-uint2x3-l83"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_uint2x3`

- line: 83
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_uint2x3 U24`

<a id="mc-unity-dots-instancing-typespec-uint3x3-l84"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_uint3x3`

- line: 84
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_uint3x3 U36`

<a id="mc-unity-dots-instancing-typespec-uint4x3-l85"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_uint4x3`

- line: 85
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_uint4x3 U48`

<a id="mc-unity-dots-instancing-typespec-uint1x4-l86"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_uint1x4`

- line: 86
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_uint1x4 U16`

<a id="mc-unity-dots-instancing-typespec-uint2x4-l87"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_uint2x4`

- line: 87
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_uint2x4 U32`

<a id="mc-unity-dots-instancing-typespec-uint3x4-l88"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_uint3x4`

- line: 88
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_uint3x4 U48`

<a id="mc-unity-dots-instancing-typespec-uint4x4-l89"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_uint4x4`

- line: 89
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_uint4x4 U64`

<a id="mc-unity-dots-instancing-typespec-half-l90"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_half`

- line: 90
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_half H2`

<a id="mc-unity-dots-instancing-typespec-half1-l91"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_half1`

- line: 91
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_half1 H2`

<a id="mc-unity-dots-instancing-typespec-half2-l92"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_half2`

- line: 92
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_half2 H4`

<a id="mc-unity-dots-instancing-typespec-half3-l93"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_half3`

- line: 93
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_half3 H6`

<a id="mc-unity-dots-instancing-typespec-half4-l94"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_half4`

- line: 94
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_half4 H8`

<a id="mc-unity-dots-instancing-typespec-half1x2-l95"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_half1x2`

- line: 95
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_half1x2 H4`

<a id="mc-unity-dots-instancing-typespec-half2x2-l96"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_half2x2`

- line: 96
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_half2x2 H8`

<a id="mc-unity-dots-instancing-typespec-half3x2-l97"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_half3x2`

- line: 97
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_half3x2 H12`

<a id="mc-unity-dots-instancing-typespec-half4x2-l98"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_half4x2`

- line: 98
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_half4x2 H16`

<a id="mc-unity-dots-instancing-typespec-half1x3-l99"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_half1x3`

- line: 99
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_half1x3 H6`

<a id="mc-unity-dots-instancing-typespec-half2x3-l100"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_half2x3`

- line: 100
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_half2x3 H12`

<a id="mc-unity-dots-instancing-typespec-half3x3-l101"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_half3x3`

- line: 101
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_half3x3 H18`

<a id="mc-unity-dots-instancing-typespec-half4x3-l102"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_half4x3`

- line: 102
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_half4x3 H24`

<a id="mc-unity-dots-instancing-typespec-half1x4-l103"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_half1x4`

- line: 103
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_half1x4 H8`

<a id="mc-unity-dots-instancing-typespec-half2x4-l104"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_half2x4`

- line: 104
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_half2x4 H16`

<a id="mc-unity-dots-instancing-typespec-half3x4-l105"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_half3x4`

- line: 105
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_half3x4 H24`

<a id="mc-unity-dots-instancing-typespec-half4x4-l106"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_half4x4`

- line: 106
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_half4x4 H32`

<a id="mc-unity-dots-instancing-typespec-min16float-l107"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_min16float`

- line: 107
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_min16float H2`

<a id="mc-unity-dots-instancing-typespec-min16float4-l108"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_min16float4`

- line: 108
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_min16float4 H8`

<a id="mc-unity-dots-instancing-typespec-sh-l109"></a>
### Macro: `UNITY_DOTS_INSTANCING_TYPESPEC_SH`

- line: 109
- snippet: `#define UNITY_DOTS_INSTANCING_TYPESPEC_SH F128`

<a id="mc-unity-dots-instancing-concat2-l115"></a>
### Macro: `UNITY_DOTS_INSTANCING_CONCAT2`

- line: 115
- snippet: `#define UNITY_DOTS_INSTANCING_CONCAT2(a, b) a ## b`

<a id="mc-unity-dots-instancing-concat4-l116"></a>
### Macro: `UNITY_DOTS_INSTANCING_CONCAT4`

- line: 116
- snippet: `#define UNITY_DOTS_INSTANCING_CONCAT4(a, b, c, d) a ## b ## c ## d`

<a id="mc-unity-dots-instancing-concat-with-metadata-l117"></a>
### Macro: `UNITY_DOTS_INSTANCING_CONCAT_WITH_METADATA`

- line: 117
- snippet: `#define UNITY_DOTS_INSTANCING_CONCAT_WITH_METADATA(metadata_prefix, typespec, name) UNITY_DOTS_INSTANCING_CONCAT4(metadata_prefix, typespec, _Metadata, name)`

<a id="mc-unity-dots-instanced-metadata-name-l129"></a>
### Macro: `UNITY_DOTS_INSTANCED_METADATA_NAME`

- line: 129
- snippet: `#define UNITY_DOTS_INSTANCED_METADATA_NAME(type, name) UNITY_DOTS_INSTANCING_CONCAT_WITH_METADATA(unity_DOTSInstancing, UNITY_DOTS_INSTANCING_CONCAT2(UNITY_DOTS_INSTANCING_TYPESPEC_, type), name)`

<a id="mc-unity-dots-instanced-prop-override-mode-name-l130"></a>
### Macro: `UNITY_DOTS_INSTANCED_PROP_OVERRIDE_MODE_NAME`

- line: 130
- snippet: `#define UNITY_DOTS_INSTANCED_PROP_OVERRIDE_MODE_NAME(name) UNITY_DOTS_INSTANCING_CONCAT2(name, _DOTSInstancingOverrideMode)`

<a id="mc-unity-dots-instancing-start-l132"></a>
### Macro: `UNITY_DOTS_INSTANCING_START`

- line: 132
- snippet: `#define UNITY_DOTS_INSTANCING_START(name) cbuffer UnityDOTSInstancing_##name {`

<a id="mc-unity-dots-instancing-end-l133"></a>
### Macro: `UNITY_DOTS_INSTANCING_END`

- line: 133
- snippet: `#define UNITY_DOTS_INSTANCING_END(name)   }`

<a id="mc-unity-dots-instanced-prop-override-disabled-l135"></a>
### Macro: `UNITY_DOTS_INSTANCED_PROP_OVERRIDE_DISABLED`

- line: 135
- snippet: `#define UNITY_DOTS_INSTANCED_PROP_OVERRIDE_DISABLED(type, name) static const uint UNITY_DOTS_INSTANCED_METADATA_NAME(type, name) = 0; \`

<a id="mc-unity-dots-instanced-prop-override-supported-l138"></a>
### Macro: `UNITY_DOTS_INSTANCED_PROP_OVERRIDE_SUPPORTED`

- line: 138
- snippet: `#define UNITY_DOTS_INSTANCED_PROP_OVERRIDE_SUPPORTED(type, name) uint UNITY_DOTS_INSTANCED_METADATA_NAME(type, name); \`

<a id="mc-unity-dots-instanced-prop-override-required-l141"></a>
### Macro: `UNITY_DOTS_INSTANCED_PROP_OVERRIDE_REQUIRED`

- line: 141
- snippet: `#define UNITY_DOTS_INSTANCED_PROP_OVERRIDE_REQUIRED(type, name) uint UNITY_DOTS_INSTANCED_METADATA_NAME(type, name); \`

<a id="mc-unity-dots-instanced-prop-l145"></a>
### Macro: `UNITY_DOTS_INSTANCED_PROP`

- line: 145
- snippet: `#define UNITY_DOTS_INSTANCED_PROP(type, name) UNITY_DOTS_INSTANCED_PROP_OVERRIDE_DISABLED(type, name)`

<a id="mc-unity-dots-instanced-prop-l147"></a>
### Macro: `UNITY_DOTS_INSTANCED_PROP`

- line: 147
- snippet: `#define UNITY_DOTS_INSTANCED_PROP(type, name) UNITY_DOTS_INSTANCED_PROP_OVERRIDE_SUPPORTED(type, name)`

<a id="mc-unity-dots-instanced-prop-is-override-disabled-l150"></a>
### Macro: `UNITY_DOTS_INSTANCED_PROP_IS_OVERRIDE_DISABLED`

- line: 150
- snippet: `#define UNITY_DOTS_INSTANCED_PROP_IS_OVERRIDE_DISABLED(name) (UNITY_DOTS_INSTANCED_PROP_OVERRIDE_MODE_NAME(name) == kDotsInstancedPropOverrideDisabled)`

<a id="mc-unity-dots-instanced-prop-is-override-enabled-l151"></a>
### Macro: `UNITY_DOTS_INSTANCED_PROP_IS_OVERRIDE_ENABLED`

- line: 151
- snippet: `#define UNITY_DOTS_INSTANCED_PROP_IS_OVERRIDE_ENABLED(name) (UNITY_DOTS_INSTANCED_PROP_OVERRIDE_MODE_NAME(name) == kDotsInstancedPropOverrideSupported)`

<a id="mc-unity-dots-instanced-prop-is-override-required-l152"></a>
### Macro: `UNITY_DOTS_INSTANCED_PROP_IS_OVERRIDE_REQUIRED`

- line: 152
- snippet: `#define UNITY_DOTS_INSTANCED_PROP_IS_OVERRIDE_REQUIRED(name) (UNITY_DOTS_INSTANCED_PROP_OVERRIDE_MODE_NAME(name) == kDotsInstancedPropOverrideRequired)`

<a id="mc-unity-access-dots-instanced-prop-l154"></a>
### Macro: `UNITY_ACCESS_DOTS_INSTANCED_PROP`

- line: 154
- snippet: `#define UNITY_ACCESS_DOTS_INSTANCED_PROP(type, var) ( /* Compile-time branches */ \`

<a id="mc-unity-access-dots-instanced-prop-with-default-l160"></a>
### Macro: `UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT`

- line: 160
- snippet: `#define UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(type, var) ( /* Compile-time branches */ \`

<a id="mc-unity-access-dots-instanced-prop-with-custom-default-l166"></a>
### Macro: `UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_CUSTOM_DEFAULT`

- line: 166
- snippet: `#define UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_CUSTOM_DEFAULT(type, var, default_value) ( /* Compile-time branches */ \`

<a id="mc-unity-access-dots-and-traditional-instanced-prop-l172"></a>
### Macro: `UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP`

- line: 172
- snippet: `#define UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP(type, arr, var) UNITY_ACCESS_DOTS_INSTANCED_PROP(type, var)`

<a id="mc-unity-access-dots-and-traditional-instanced-prop-with-default-l173"></a>
### Macro: `UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP_WITH_DEFAULT`

- line: 173
- snippet: `#define UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP_WITH_DEFAULT(type, arr, var) UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(type, var)`

<a id="mc-unity-access-dots-and-traditional-instanced-prop-with-custom-default-l174"></a>
### Macro: `UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP_WITH_CUSTOM_DEFAULT`

- line: 174
- snippet: `#define UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP_WITH_CUSTOM_DEFAULT(type, arr, var, default_value) UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_CUSTOM_DEFAULT(type, var, default_value)`

<a id="mc-unity-setup-dots-material-property-caches-l176"></a>
### Macro: `UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES`

- line: 176
- snippet: `#define UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES() // No-op by default`

<a id="st-dotsvisibledata-l206"></a>
### Struct: `DOTSVisibleData`

- line: 206
- snippet: `struct DOTSVisibleData`

<a id="fn-getdotsindirectvisibleindex-l244"></a>
### Function: `GetDOTSIndirectVisibleIndex`

- line: 244
- snippet: `uint GetDOTSIndirectVisibleIndex()`

<a id="fn-getdotsinstanceindex-l249"></a>
### Function: `GetDOTSInstanceIndex`

- line: 249
- snippet: `uint GetDOTSInstanceIndex()`

<a id="fn-setupdotsinstanceselectmasks-l267"></a>
### Function: `SetupDOTSInstanceSelectMasks`

- line: 267
- snippet: `void SetupDOTSInstanceSelectMasks()`

<a id="fn-setupdotsinstanceselectmasks-l291"></a>
### Function: `SetupDOTSInstanceSelectMasks`

- line: 291
- snippet: `void SetupDOTSInstanceSelectMasks() {}`

<a id="fn-loaddotsindirectinstanceindex-l303"></a>
### Function: `LoadDOTSIndirectInstanceIndex`

- line: 303
- snippet: `uint LoadDOTSIndirectInstanceIndex(uint indirectIndex)`

<a id="fn-setupdotsvisibleinstancingdata-l314"></a>
### Function: `SetupDOTSVisibleInstancingData`

- line: 314
- snippet: `void SetupDOTSVisibleInstancingData()`

<a id="fn-getdotsinstancecrossfadesnorm8-l338"></a>
### Function: `GetDOTSInstanceCrossfadeSnorm8`

- line: 338
- snippet: `int GetDOTSInstanceCrossfadeSnorm8()`

<a id="fn-isdotsinstancedproperty-l343"></a>
### Function: `IsDOTSInstancedProperty`

- line: 343
- snippet: `bool IsDOTSInstancedProperty(uint metadata)`

<a id="fn-computedotsinstanceoffset-l350"></a>
### Function: `ComputeDOTSInstanceOffset`

- line: 350
- snippet: `uint ComputeDOTSInstanceOffset(uint instanceIndex, uint stride)`

<a id="fn-computedotsinstancedataaddress-l355"></a>
### Function: `ComputeDOTSInstanceDataAddress`

- line: 355
- snippet: `uint ComputeDOTSInstanceDataAddress(uint metadata, uint stride)`

<a id="fn-computedotsinstancedataaddressoverridden-l368"></a>
### Function: `ComputeDOTSInstanceDataAddressOverridden`

- line: 368
- snippet: `uint ComputeDOTSInstanceDataAddressOverridden(uint metadata, uint stride)`

<a id="fn-dotsinstancedata-select-l376"></a>
### Function: `DOTSInstanceData_Select`

- line: 376
- snippet: `uint DOTSInstanceData_Select(uint addressOrOffset, uint4 v)`

<a id="fn-dotsinstancedata-select2-l385"></a>
### Function: `DOTSInstanceData_Select2`

- line: 385
- snippet: `uint2 DOTSInstanceData_Select2(uint addressOrOffset, uint4 v)`

<a id="fn-dotsinstancedata-load-l391"></a>
### Function: `DOTSInstanceData_Load`

- line: 391
- snippet: `uint DOTSInstanceData_Load(uint address)`

<a id="fn-dotsinstancedata-load2-l397"></a>
### Function: `DOTSInstanceData_Load2`

- line: 397
- snippet: `uint2 DOTSInstanceData_Load2(uint address)`

<a id="fn-dotsinstancedata-load4-l403"></a>
### Function: `DOTSInstanceData_Load4`

- line: 403
- snippet: `uint4 DOTSInstanceData_Load4(uint address)`

<a id="fn-dotsinstancedata-load3-l408"></a>
### Function: `DOTSInstanceData_Load3`

- line: 408
- snippet: `uint3 DOTSInstanceData_Load3(uint address)`

<a id="fn-dotsinstancedata-load-l441"></a>
### Function: `DOTSInstanceData_Load`

- line: 441
- snippet: `uint DOTSInstanceData_Load(uint address)`

<a id="fn-dotsinstancedata-load2-l445"></a>
### Function: `DOTSInstanceData_Load2`

- line: 445
- snippet: `uint2 DOTSInstanceData_Load2(uint address)`

<a id="fn-dotsinstancedata-load3-l449"></a>
### Function: `DOTSInstanceData_Load3`

- line: 449
- snippet: `uint3 DOTSInstanceData_Load3(uint address)`

<a id="fn-dotsinstancedata-load4-l453"></a>
### Function: `DOTSInstanceData_Load4`

- line: 453
- snippet: `uint4 DOTSInstanceData_Load4(uint address)`

<a id="mc-define-dots-load-instance-scalar-l459"></a>
### Macro: `DEFINE_DOTS_LOAD_INSTANCE_SCALAR`

- line: 459
- snippet: `#define DEFINE_DOTS_LOAD_INSTANCE_SCALAR(type, conv, sizeof_type) \`

<a id="mc-define-dots-load-instance-vector-l477"></a>
### Macro: `DEFINE_DOTS_LOAD_INSTANCE_VECTOR`

- line: 477
- snippet: `#define DEFINE_DOTS_LOAD_INSTANCE_VECTOR(type, width, conv, sizeof_type) \`

<a id="fn-loaddotsinstanceddata-half-l513"></a>
### Function: `LoadDOTSInstancedData_half`

- line: 513
- snippet: `half LoadDOTSInstancedData_half(uint metadata)`

<a id="fn-loaddotsinstanceddataoverridden-half-l519"></a>
### Function: `LoadDOTSInstancedDataOverridden_half`

- line: 519
- snippet: `half LoadDOTSInstancedDataOverridden_half(uint metadata)`

<a id="fn-loaddotsinstanceddata-half4-l526"></a>
### Function: `LoadDOTSInstancedData_half4`

- line: 526
- snippet: `half4 LoadDOTSInstancedData_half4(uint metadata)`

<a id="fn-loaddotsinstanceddataoverridden-half4-l532"></a>
### Function: `LoadDOTSInstancedDataOverridden_half4`

- line: 532
- snippet: `half4 LoadDOTSInstancedDataOverridden_half4(uint metadata)`

<a id="fn-loaddotsinstanceddata-min16float-l539"></a>
### Function: `LoadDOTSInstancedData_min16float`

- line: 539
- snippet: `min16float LoadDOTSInstancedData_min16float(uint metadata)`

<a id="fn-loaddotsinstanceddataoverridden-min16float-l543"></a>
### Function: `LoadDOTSInstancedDataOverridden_min16float`

- line: 543
- snippet: `min16float LoadDOTSInstancedDataOverridden_min16float(uint metadata)`

<a id="fn-loaddotsinstanceddata-min16float4-l548"></a>
### Function: `LoadDOTSInstancedData_min16float4`

- line: 548
- snippet: `min16float4 LoadDOTSInstancedData_min16float4(uint metadata)`

<a id="fn-loaddotsinstanceddataoverridden-min16float4-l552"></a>
### Function: `LoadDOTSInstancedDataOverridden_min16float4`

- line: 552
- snippet: `min16float4 LoadDOTSInstancedDataOverridden_min16float4(uint metadata)`

<a id="fn-loaddotsinstanceddata-min16float-l557"></a>
### Function: `LoadDOTSInstancedData_min16float`

- line: 557
- snippet: `min16float LoadDOTSInstancedData_min16float(min16float default_value, uint metadata)`

<a id="fn-loaddotsinstanceddata-min16float4-l563"></a>
### Function: `LoadDOTSInstancedData_min16float4`

- line: 563
- snippet: `min16float4 LoadDOTSInstancedData_min16float4(min16float4 default_value, uint metadata)`

<a id="fn-loaddotsinstanceddata-float4x4-l570"></a>
### Function: `LoadDOTSInstancedData_float4x4`

- line: 570
- snippet: `float4x4 LoadDOTSInstancedData_float4x4(uint metadata)`

<a id="fn-loaddotsinstanceddataoverridden-float4x4-l583"></a>
### Function: `LoadDOTSInstancedDataOverridden_float4x4`

- line: 583
- snippet: `float4x4 LoadDOTSInstancedDataOverridden_float4x4(uint metadata)`

<a id="fn-loaddotsinstanceddata-float4x4-from-float3x4-l597"></a>
### Function: `LoadDOTSInstancedData_float4x4_from_float3x4`

- line: 597
- snippet: `float4x4 LoadDOTSInstancedData_float4x4_from_float3x4(uint metadata)`

<a id="fn-loaddotsinstanceddataoverridden-float4x4-from-float3x4-l611"></a>
### Function: `LoadDOTSInstancedDataOverridden_float4x4_from_float3x4`

- line: 611
- snippet: `float4x4 LoadDOTSInstancedDataOverridden_float4x4_from_float3x4(uint metadata)`

<a id="fn-loaddotsinstanceddata-float2x4-l626"></a>
### Function: `LoadDOTSInstancedData_float2x4`

- line: 626
- snippet: `float2x4 LoadDOTSInstancedData_float2x4(uint metadata)`

<a id="fn-loaddotsinstanceddataoverridden-float2x4-l633"></a>
### Function: `LoadDOTSInstancedDataOverridden_float2x4`

- line: 633
- snippet: `float2x4 LoadDOTSInstancedDataOverridden_float2x4(uint metadata)`

<a id="fn-loaddotsinstanceddata-float4x4-l641"></a>
### Function: `LoadDOTSInstancedData_float4x4`

- line: 641
- snippet: `float4x4 LoadDOTSInstancedData_float4x4(float4x4 default_value, uint metadata)`

<a id="fn-loaddotsinstanceddata-float4x4-from-float3x4-l647"></a>
### Function: `LoadDOTSInstancedData_float4x4_from_float3x4`

- line: 647
- snippet: `float4x4 LoadDOTSInstancedData_float4x4_from_float3x4(float4x4 default_value, uint metadata)`

<a id="fn-loaddotsinstanceddata-float2x4-l653"></a>
### Function: `LoadDOTSInstancedData_float2x4`

- line: 653
- snippet: `float2x4 LoadDOTSInstancedData_float2x4(float4 default_value[2], uint metadata)`

<a id="fn-loaddotsinstanceddata-float2x4-l659"></a>
### Function: `LoadDOTSInstancedData_float2x4`

- line: 659
- snippet: `float2x4 LoadDOTSInstancedData_float2x4(float2x4 default_value, uint metadata)`

<a id="fn-loaddotsinstanceddata-renderinglayer-l665"></a>
### Function: `LoadDOTSInstancedData_RenderingLayer`

- line: 665
- snippet: `float4 LoadDOTSInstancedData_RenderingLayer()`

<a id="fn-loaddotsinstanceddata-meshlocalboundcenter-l670"></a>
### Function: `LoadDOTSInstancedData_MeshLocalBoundCenter`

- line: 670
- snippet: `float3 LoadDOTSInstancedData_MeshLocalBoundCenter()`

<a id="fn-loaddotsinstanceddata-meshlocalboundextent-l675"></a>
### Function: `LoadDOTSInstancedData_MeshLocalBoundExtent`

- line: 675
- snippet: `float3 LoadDOTSInstancedData_MeshLocalBoundExtent()`

<a id="fn-loaddotsinstanceddata-motionvectorsparams-l680"></a>
### Function: `LoadDOTSInstancedData_MotionVectorsParams`

- line: 680
- snippet: `float4 LoadDOTSInstancedData_MotionVectorsParams()`

<a id="fn-loaddotsinstanceddata-worldtransformparams-l688"></a>
### Function: `LoadDOTSInstancedData_WorldTransformParams`

- line: 688
- snippet: `float4 LoadDOTSInstancedData_WorldTransformParams()`

<a id="fn-loaddotsinstanceddata-lightdata-l694"></a>
### Function: `LoadDOTSInstancedData_LightData`

- line: 694
- snippet: `float4 LoadDOTSInstancedData_LightData()`

<a id="fn-loaddotsinstanceddata-lodfade-l703"></a>
### Function: `LoadDOTSInstancedData_LODFade`

- line: 703
- snippet: `float4 LoadDOTSInstancedData_LODFade()`

<a id="fn-setupdotsrendererbounds-l712"></a>
### Function: `SetupDOTSRendererBounds`

- line: 712
- snippet: `void SetupDOTSRendererBounds(float4x4 objectToWorld)`

<a id="fn-setupdotsshcoeffs-l724"></a>
### Function: `SetupDOTSSHCoeffs`

- line: 724
- snippet: `void SetupDOTSSHCoeffs(uint shMetadata)`

<a id="fn-loaddotsinstanceddata-shar-l751"></a>
### Function: `LoadDOTSInstancedData_SHAr`

- line: 751
- snippet: `real4 LoadDOTSInstancedData_SHAr() { return unity_DOTS_Sampled_SHAr; }`

<a id="fn-loaddotsinstanceddata-shag-l752"></a>
### Function: `LoadDOTSInstancedData_SHAg`

- line: 752
- snippet: `real4 LoadDOTSInstancedData_SHAg() { return unity_DOTS_Sampled_SHAg; }`

<a id="fn-loaddotsinstanceddata-shab-l753"></a>
### Function: `LoadDOTSInstancedData_SHAb`

- line: 753
- snippet: `real4 LoadDOTSInstancedData_SHAb() { return unity_DOTS_Sampled_SHAb; }`

<a id="fn-loaddotsinstanceddata-shbr-l754"></a>
### Function: `LoadDOTSInstancedData_SHBr`

- line: 754
- snippet: `real4 LoadDOTSInstancedData_SHBr() { return unity_DOTS_Sampled_SHBr; }`

<a id="fn-loaddotsinstanceddata-shbg-l755"></a>
### Function: `LoadDOTSInstancedData_SHBg`

- line: 755
- snippet: `real4 LoadDOTSInstancedData_SHBg() { return unity_DOTS_Sampled_SHBg; }`

<a id="fn-loaddotsinstanceddata-shbb-l756"></a>
### Function: `LoadDOTSInstancedData_SHBb`

- line: 756
- snippet: `real4 LoadDOTSInstancedData_SHBb() { return unity_DOTS_Sampled_SHBb; }`

<a id="fn-loaddotsinstanceddata-shc-l757"></a>
### Function: `LoadDOTSInstancedData_SHC`

- line: 757
- snippet: `real4 LoadDOTSInstancedData_SHC() { return unity_DOTS_Sampled_SHC; }`

<a id="fn-loaddotsinstanceddata-probesocclusion-l758"></a>
### Function: `LoadDOTSInstancedData_ProbesOcclusion`

- line: 758
- snippet: `real4 LoadDOTSInstancedData_ProbesOcclusion() { return unity_DOTS_Sampled_ProbesOcclusion; }`

<a id="fn-loaddotsinstanceddata-rendererbounds-min-l759"></a>
### Function: `LoadDOTSInstancedData_RendererBounds_Min`

- line: 759
- snippet: `float3 LoadDOTSInstancedData_RendererBounds_Min() { return unity_DOTS_RendererBounds_Min; }`

<a id="fn-loaddotsinstanceddata-rendererbounds-max-l760"></a>
### Function: `LoadDOTSInstancedData_RendererBounds_Max`

- line: 760
- snippet: `float3 LoadDOTSInstancedData_RendererBounds_Max() { return unity_DOTS_RendererBounds_Max; }`

<a id="fn-loaddotsinstanceddata-selectionvalue-l762"></a>
### Function: `LoadDOTSInstancedData_SelectionValue`

- line: 762
- snippet: `float4 LoadDOTSInstancedData_SelectionValue(uint metadata, uint submeshIndex, float4 globalSelectionID)`

<a id="mc-unity-access-dots-instanced-selection-value-l794"></a>
### Macro: `UNITY_ACCESS_DOTS_INSTANCED_SELECTION_VALUE`

- line: 794
- snippet: `#define UNITY_ACCESS_DOTS_INSTANCED_SELECTION_VALUE(name, submesh, selectionID) \`

## Code

```hlsl
#ifndef UNITY_DOTS_INSTANCING_INCLUDED
#define UNITY_DOTS_INSTANCING_INCLUDED

#ifdef UNITY_DOTS_INSTANCING_ENABLED

#if UNITY_OLD_PREPROCESSOR
#error DOTS Instancing requires the new shader preprocessor. Please enable Caching Preprocessor in the Editor settings!
#endif

// Config defines
// ==========================================================================================
// #define UNITY_DOTS_INSTANCED_PROP_OVERRIDE_DISABLED_BY_DEFAULT





/*
Here's a bit of python code to generate these repetitive typespecs without
a lot of C macro magic

def print_dots_instancing_typespecs(elem_type, id_char, elem_size):
    print(f"#define UNITY_DOTS_INSTANCING_TYPESPEC_{elem_type} {id_char}{elem_size}")
    for y in range(1, 5):
        for x in range(1, 5):
            rows = "" if y == 1 else f"x{y}"
            size = elem_size * x * y
            print(f"#define UNITY_DOTS_INSTANCING_TYPESPEC_{elem_type}{x}{rows} {id_char}{size}")

for t, c, sz in (
        ('float', 'F', 4),
        ('int',   'I', 4),
        ('uint',  'U', 4),
        ('half',  'H', 2)
        ):
    print_dots_instancing_typespecs(t, c, sz)
*/

#define UNITY_DOTS_INSTANCING_TYPESPEC_float F4
#define UNITY_DOTS_INSTANCING_TYPESPEC_float1 F4
#define UNITY_DOTS_INSTANCING_TYPESPEC_float2 F8
#define UNITY_DOTS_INSTANCING_TYPESPEC_float3 F12
#define UNITY_DOTS_INSTANCING_TYPESPEC_float4 F16
#define UNITY_DOTS_INSTANCING_TYPESPEC_float1x2 F8
#define UNITY_DOTS_INSTANCING_TYPESPEC_float2x2 F16
#define UNITY_DOTS_INSTANCING_TYPESPEC_float3x2 F24
#define UNITY_DOTS_INSTANCING_TYPESPEC_float4x2 F32
#define UNITY_DOTS_INSTANCING_TYPESPEC_float1x3 F12
#define UNITY_DOTS_INSTANCING_TYPESPEC_float2x3 F24
#define UNITY_DOTS_INSTANCING_TYPESPEC_float3x3 F36
#define UNITY_DOTS_INSTANCING_TYPESPEC_float4x3 F48
#define UNITY_DOTS_INSTANCING_TYPESPEC_float1x4 F16
#define UNITY_DOTS_INSTANCING_TYPESPEC_float2x4 F32
#define UNITY_DOTS_INSTANCING_TYPESPEC_float3x4 F48
#define UNITY_DOTS_INSTANCING_TYPESPEC_float4x4 F64
#define UNITY_DOTS_INSTANCING_TYPESPEC_int I4
#define UNITY_DOTS_INSTANCING_TYPESPEC_int1 I4
#define UNITY_DOTS_INSTANCING_TYPESPEC_int2 I8
#define UNITY_DOTS_INSTANCING_TYPESPEC_int3 I12
#define UNITY_DOTS_INSTANCING_TYPESPEC_int4 I16
#define UNITY_DOTS_INSTANCING_TYPESPEC_int1x2 I8
#define UNITY_DOTS_INSTANCING_TYPESPEC_int2x2 I16
#define UNITY_DOTS_INSTANCING_TYPESPEC_int3x2 I24
#define UNITY_DOTS_INSTANCING_TYPESPEC_int4x2 I32
#define UNITY_DOTS_INSTANCING_TYPESPEC_int1x3 I12
#define UNITY_DOTS_INSTANCING_TYPESPEC_int2x3 I24
#define UNITY_DOTS_INSTANCING_TYPESPEC_int3x3 I36
#define UNITY_DOTS_INSTANCING_TYPESPEC_int4x3 I48
#define UNITY_DOTS_INSTANCING_TYPESPEC_int1x4 I16
#define UNITY_DOTS_INSTANCING_TYPESPEC_int2x4 I32
#define UNITY_DOTS_INSTANCING_TYPESPEC_int3x4 I48
#define UNITY_DOTS_INSTANCING_TYPESPEC_int4x4 I64
#define UNITY_DOTS_INSTANCING_TYPESPEC_uint U4
#define UNITY_DOTS_INSTANCING_TYPESPEC_uint1 U4
#define UNITY_DOTS_INSTANCING_TYPESPEC_uint2 U8
#define UNITY_DOTS_INSTANCING_TYPESPEC_uint3 U12
#define UNITY_DOTS_INSTANCING_TYPESPEC_uint4 U16
#define UNITY_DOTS_INSTANCING_TYPESPEC_uint1x2 U8
#define UNITY_DOTS_INSTANCING_TYPESPEC_uint2x2 U16
#define UNITY_DOTS_INSTANCING_TYPESPEC_uint3x2 U24
#define UNITY_DOTS_INSTANCING_TYPESPEC_uint4x2 U32
#define UNITY_DOTS_INSTANCING_TYPESPEC_uint1x3 U12
#define UNITY_DOTS_INSTANCING_TYPESPEC_uint2x3 U24
#define UNITY_DOTS_INSTANCING_TYPESPEC_uint3x3 U36
#define UNITY_DOTS_INSTANCING_TYPESPEC_uint4x3 U48
#define UNITY_DOTS_INSTANCING_TYPESPEC_uint1x4 U16
#define UNITY_DOTS_INSTANCING_TYPESPEC_uint2x4 U32
#define UNITY_DOTS_INSTANCING_TYPESPEC_uint3x4 U48
#define UNITY_DOTS_INSTANCING_TYPESPEC_uint4x4 U64
#define UNITY_DOTS_INSTANCING_TYPESPEC_half H2
#define UNITY_DOTS_INSTANCING_TYPESPEC_half1 H2
#define UNITY_DOTS_INSTANCING_TYPESPEC_half2 H4
#define UNITY_DOTS_INSTANCING_TYPESPEC_half3 H6
#define UNITY_DOTS_INSTANCING_TYPESPEC_half4 H8
#define UNITY_DOTS_INSTANCING_TYPESPEC_half1x2 H4
#define UNITY_DOTS_INSTANCING_TYPESPEC_half2x2 H8
#define UNITY_DOTS_INSTANCING_TYPESPEC_half3x2 H12
#define UNITY_DOTS_INSTANCING_TYPESPEC_half4x2 H16
#define UNITY_DOTS_INSTANCING_TYPESPEC_half1x3 H6
#define UNITY_DOTS_INSTANCING_TYPESPEC_half2x3 H12
#define UNITY_DOTS_INSTANCING_TYPESPEC_half3x3 H18
#define UNITY_DOTS_INSTANCING_TYPESPEC_half4x3 H24
#define UNITY_DOTS_INSTANCING_TYPESPEC_half1x4 H8
#define UNITY_DOTS_INSTANCING_TYPESPEC_half2x4 H16
#define UNITY_DOTS_INSTANCING_TYPESPEC_half3x4 H24
#define UNITY_DOTS_INSTANCING_TYPESPEC_half4x4 H32
#define UNITY_DOTS_INSTANCING_TYPESPEC_min16float H2
#define UNITY_DOTS_INSTANCING_TYPESPEC_min16float4 H8
#define UNITY_DOTS_INSTANCING_TYPESPEC_SH F128

static const int kDotsInstancedPropOverrideDisabled = 0;
static const int kDotsInstancedPropOverrideSupported = 1;
static const int kDotsInstancedPropOverrideRequired = 2;

#define UNITY_DOTS_INSTANCING_CONCAT2(a, b) a ## b
#define UNITY_DOTS_INSTANCING_CONCAT4(a, b, c, d) a ## b ## c ## d
#define UNITY_DOTS_INSTANCING_CONCAT_WITH_METADATA(metadata_prefix, typespec, name) UNITY_DOTS_INSTANCING_CONCAT4(metadata_prefix, typespec, _Metadata, name)

// Metadata constants for properties have the following name format:
// unity_DOTSInstancing<Type><Size>_Metadata<Name>
// where
// <Type> is a single character element type specifier (e.g. F for float4x4)
//          F = float, I = int, U = uint, H = half
// <Size> is the total size of the property in bytes (e.g. 64 for float4x4)
// <Name> is the name of the property
// NOTE: There is no underscore between 'Metadata' and <Name> to avoid a double
//       underscore in the common case where the property name starts with an underscore.
//       A prefix double underscore is illegal on some platforms like OpenGL.
#define UNITY_DOTS_INSTANCED_METADATA_NAME(type, name) UNITY_DOTS_INSTANCING_CONCAT_WITH_METADATA(unity_DOTSInstancing, UNITY_DOTS_INSTANCING_CONCAT2(UNITY_DOTS_INSTANCING_TYPESPEC_, type), name)
#define UNITY_DOTS_INSTANCED_PROP_OVERRIDE_MODE_NAME(name) UNITY_DOTS_INSTANCING_CONCAT2(name, _DOTSInstancingOverrideMode)

#define UNITY_DOTS_INSTANCING_START(name) cbuffer UnityDOTSInstancing_##name {
#define UNITY_DOTS_INSTANCING_END(name)   }

#define UNITY_DOTS_INSTANCED_PROP_OVERRIDE_DISABLED(type, name) static const uint UNITY_DOTS_INSTANCED_METADATA_NAME(type, name) = 0; \
static const int UNITY_DOTS_INSTANCED_PROP_OVERRIDE_MODE_NAME(name) = kDotsInstancedPropOverrideDisabled;

#define UNITY_DOTS_INSTANCED_PROP_OVERRIDE_SUPPORTED(type, name) uint UNITY_DOTS_INSTANCED_METADATA_NAME(type, name); \
static const int UNITY_DOTS_INSTANCED_PROP_OVERRIDE_MODE_NAME(name) = kDotsInstancedPropOverrideSupported;

#define UNITY_DOTS_INSTANCED_PROP_OVERRIDE_REQUIRED(type, name) uint UNITY_DOTS_INSTANCED_METADATA_NAME(type, name); \
static const int UNITY_DOTS_INSTANCED_PROP_OVERRIDE_MODE_NAME(name) = kDotsInstancedPropOverrideRequired;

#ifdef UNITY_DOTS_INSTANCED_PROP_OVERRIDE_DISABLED_BY_DEFAULT
#define UNITY_DOTS_INSTANCED_PROP(type, name) UNITY_DOTS_INSTANCED_PROP_OVERRIDE_DISABLED(type, name)
#else
#define UNITY_DOTS_INSTANCED_PROP(type, name) UNITY_DOTS_INSTANCED_PROP_OVERRIDE_SUPPORTED(type, name)
#endif

#define UNITY_DOTS_INSTANCED_PROP_IS_OVERRIDE_DISABLED(name) (UNITY_DOTS_INSTANCED_PROP_OVERRIDE_MODE_NAME(name) == kDotsInstancedPropOverrideDisabled)
#define UNITY_DOTS_INSTANCED_PROP_IS_OVERRIDE_ENABLED(name) (UNITY_DOTS_INSTANCED_PROP_OVERRIDE_MODE_NAME(name) == kDotsInstancedPropOverrideSupported)
#define UNITY_DOTS_INSTANCED_PROP_IS_OVERRIDE_REQUIRED(name) (UNITY_DOTS_INSTANCED_PROP_OVERRIDE_MODE_NAME(name) == kDotsInstancedPropOverrideRequired)

#define UNITY_ACCESS_DOTS_INSTANCED_PROP(type, var) ( /* Compile-time branches */ \
UNITY_DOTS_INSTANCED_PROP_IS_OVERRIDE_ENABLED(var) ? LoadDOTSInstancedData_##type(UNITY_DOTS_INSTANCED_METADATA_NAME(type, var)) \
: UNITY_DOTS_INSTANCED_PROP_IS_OVERRIDE_REQUIRED(var) ? LoadDOTSInstancedDataOverridden_##type(UNITY_DOTS_INSTANCED_METADATA_NAME(type, var)) \
: ((type)0) \
)

#define UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(type, var) ( /* Compile-time branches */ \
UNITY_DOTS_INSTANCED_PROP_IS_OVERRIDE_ENABLED(var) ? LoadDOTSInstancedData_##type(var, UNITY_DOTS_INSTANCED_METADATA_NAME(type, var)) \
: UNITY_DOTS_INSTANCED_PROP_IS_OVERRIDE_REQUIRED(var) ? LoadDOTSInstancedDataOverridden_##type(UNITY_DOTS_INSTANCED_METADATA_NAME(type, var)) \
: (var) \
)

#define UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_CUSTOM_DEFAULT(type, var, default_value) ( /* Compile-time branches */ \
UNITY_DOTS_INSTANCED_PROP_IS_OVERRIDE_ENABLED(var) ? LoadDOTSInstancedData_##type(default_value, UNITY_DOTS_INSTANCED_METADATA_NAME(type, var)) \
: UNITY_DOTS_INSTANCED_PROP_IS_OVERRIDE_REQUIRED(var) ? LoadDOTSInstancedDataOverridden_##type(UNITY_DOTS_INSTANCED_METADATA_NAME(type, var)) \
: (default_value) \
)

#define UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP(type, arr, var) UNITY_ACCESS_DOTS_INSTANCED_PROP(type, var)
#define UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP_WITH_DEFAULT(type, arr, var) UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_DEFAULT(type, var)
#define UNITY_ACCESS_DOTS_AND_TRADITIONAL_INSTANCED_PROP_WITH_CUSTOM_DEFAULT(type, arr, var, default_value) UNITY_ACCESS_DOTS_INSTANCED_PROP_WITH_CUSTOM_DEFAULT(type, var, default_value)

#define UNITY_SETUP_DOTS_MATERIAL_PROPERTY_CACHES() // No-op by default

#ifdef UNITY_DOTS_INSTANCING_UNIFORM_BUFFER
CBUFFER_START(unity_DOTSInstanceData)
    float4 unity_DOTSInstanceDataRaw[1024];	// warning: if you change 1024 value, you should also change BatchRendererGroup::GetConstantBufferMaxWindowSize() function in the c++ code base
CBUFFER_END
#else
ByteAddressBuffer unity_DOTSInstanceData;
#endif

// DOTS instanced shaders do not get globals from UnityPerDraw automatically.
// Instead, the BatchRendererGroup user must provide this cbuffer and/or
// set up DOTS instanced properties for the values.
// NOTE: Do *NOT* use the string "Globals" in this cbuffer name, cbuffers
// with those kinds of names will be automatically renamed.
CBUFFER_START(unity_DOTSInstanceGlobalValues)
    float4 unity_DOTS_ProbesOcclusion;
    float4 unity_DOTS_SpecCube0_HDR;
    float4 unity_DOTS_SpecCube1_HDR;
    float4 unity_DOTS_SHAr;
    float4 unity_DOTS_SHAg;
    float4 unity_DOTS_SHAb;
    float4 unity_DOTS_SHBr;
    float4 unity_DOTS_SHBg;
    float4 unity_DOTS_SHBb;
    float4 unity_DOTS_SHC;
CBUFFER_END

// The data has to be wrapped inside a struct, otherwise the instancing code path
// on some platforms does not trigger.
struct DOTSVisibleData
{
    uint4 VisibleData;
};

// The name of this cbuffer has to start with "UnityInstancing" and a struct so it's
// detected as an "instancing cbuffer" by some platforms that use string matching
// to detect this.
CBUFFER_START(UnityInstancingDOTS_InstanceVisibility)
    DOTSVisibleData unity_DOTSVisibleInstances[256];	// warning: if you change this value you should also change kBRGVisibilityUBOShaderArraySize in c++ code base
CBUFFER_END

// Keep these in sync with SRP Batcher DOTSInstancingFlags
static const uint kDOTSInstancingFlagFlipWinding      = (1 << 0); // Flip triangle winding when rendering, e.g. when the scale is negative
static const uint kDOTSInstancingFlagForceZeroMotion  = (1 << 1); // Object should produce zero motion vectors when rendered in the motion pass
static const uint kDOTSInstancingFlagCameraMotion     = (1 << 2); // Object uses Camera motion (i.e. not per-Object motion)
static const uint kDOTSInstancingFlagHasPrevPosition  = (1 << 3); // Object has a separate previous frame position vertex streams (e.g. for deformed objects)
static const uint kDOTSInstancingFlagMainLightEnabled = (1 << 4); // Object should receive direct lighting from the main light (e.g. light not baked into lightmap)
static const uint kDOTSInstancingFlagLODCrossFadeValuePacked = (1 << 5); // Object's cross fade value is encoded in the higher 8 bits of the instance index

static const uint kPerInstanceDataBit = 0x80000000;
static const uint kAddressMask        = 0x7fffffff;

static const uint kIndirectVisibleOffsetEnabledBit = 0x80000000;
static uint unity_SampledDOTSIndirectVisibleIndex;
static uint unity_SampledDOTSInstanceIndex;
static int unity_SampledLODCrossfade;
static real4 unity_DOTS_Sampled_SHAr;
static real4 unity_DOTS_Sampled_SHAg;
static real4 unity_DOTS_Sampled_SHAb;
static real4 unity_DOTS_Sampled_SHBr;
static real4 unity_DOTS_Sampled_SHBg;
static real4 unity_DOTS_Sampled_SHBb;
static real4 unity_DOTS_Sampled_SHC;
static real4 unity_DOTS_Sampled_ProbesOcclusion;
static float3 unity_DOTS_RendererBounds_Min;
static float3 unity_DOTS_RendererBounds_Max;

uint GetDOTSIndirectVisibleIndex()
{
    return unity_SampledDOTSIndirectVisibleIndex;
}

uint GetDOTSInstanceIndex()
{
    return unity_SampledDOTSInstanceIndex;
}

#ifdef UNITY_DOTS_INSTANCING_UNIFORM_BUFFER
// In UBO mode we precompute our select masks based on our instance index.
// All base addresses are aligned by 16, so we already know which offsets
// the instance index will load (modulo 16).
// All float1 loads will share the select4 masks, and all float2 loads
// will share the select2 mask.
// These variables are single assignment only, and should hopefully be well
// optimizable and dead code eliminatable for the compiler.
static uint unity_DOTSInstanceData_Select4_Mask0;
static uint unity_DOTSInstanceData_Select4_Mask1;
static uint unity_DOTSInstanceData_Select2_Mask;

// The compiler should dead code eliminate the parts of this that are not used by the shader.
void SetupDOTSInstanceSelectMasks()
{
    uint instanceIndex = GetDOTSInstanceIndex();
    uint offsetSingleChannel = instanceIndex << 2; // float: stride 4 bytes

    // x = 0 = 00
    // y = 1 = 01
    // z = 2 = 10
    // w = 3 = 11
    // Lowest 2 bits are zero, all accesses are aligned,
    // and base addresses are aligned by 16.
    // Bits 29 and 28 give the channel index.
    // NOTE: Mask generation was rewritten to this form specifically to avoid codegen
    // correctness issues on GLES.
    unity_DOTSInstanceData_Select4_Mask0 = (offsetSingleChannel & 0x4) ? 0xffffffff : 0;
    unity_DOTSInstanceData_Select4_Mask1 = (offsetSingleChannel & 0x8) ? 0xffffffff : 0;
    // Select2 mask is the same as the low bit mask of select4, since
    // (x << 3) << 28 == (x << 2) << 29
    unity_DOTSInstanceData_Select2_Mask = unity_DOTSInstanceData_Select4_Mask0;
}

#else

// This is a no-op in SSBO mode
void SetupDOTSInstanceSelectMasks() {}

#endif

#ifdef UNITY_DOTS_INSTANCING_UNIFORM_BUFFER
CBUFFER_START(unity_DOTSInstancing_IndirectInstanceVisibility)
    float4 unity_DOTSInstancing_IndirectInstanceVisibilityRaw[1024];
CBUFFER_END
#else
ByteAddressBuffer unity_DOTSInstancing_IndirectInstanceVisibility;
#endif

uint LoadDOTSIndirectInstanceIndex(uint indirectIndex)
{
#ifdef UNITY_DOTS_INSTANCING_UNIFORM_BUFFER
    uint4 raw = asuint(unity_DOTSInstancing_IndirectInstanceVisibilityRaw[indirectIndex >> 2]);
    uint2 tmp = (indirectIndex & 0x2) ? raw.zw : raw.xy;
    return (indirectIndex & 0x1) ? tmp.y : tmp.x;
#else
    return unity_DOTSInstancing_IndirectInstanceVisibility.Load(indirectIndex << 2);
#endif
}

void SetupDOTSVisibleInstancingData()
{
    uint packedIndirectVisibleOffset = unity_DOTSVisibleInstances[0].VisibleData.y;
    uint crossFadeValuePacked = unity_DOTSVisibleInstances[0].VisibleData.w & kDOTSInstancingFlagLODCrossFadeValuePacked;
    unity_SampledDOTSIndirectVisibleIndex = (packedIndirectVisibleOffset & ~kIndirectVisibleOffsetEnabledBit) + unity_InstanceID;

    if (packedIndirectVisibleOffset != 0)
        unity_SampledDOTSInstanceIndex = LoadDOTSIndirectInstanceIndex(unity_SampledDOTSIndirectVisibleIndex);
    else
        unity_SampledDOTSInstanceIndex = unity_DOTSVisibleInstances[unity_InstanceID].VisibleData.x;

    if(crossFadeValuePacked != 0)
    {
        unity_SampledLODCrossfade = int(unity_SampledDOTSInstanceIndex) >> 24;
        unity_SampledDOTSInstanceIndex &= 0x00ffffff;
    }
    else
    {
        unity_SampledLODCrossfade = 0;
    }

    SetupDOTSInstanceSelectMasks();
}

int GetDOTSInstanceCrossfadeSnorm8()
{
    return unity_SampledLODCrossfade;
}

bool IsDOTSInstancedProperty(uint metadata)
{
    return (metadata & kPerInstanceDataBit) != 0;
}

// Stride is typically expected to be a compile-time literal here, so this should
// be optimized into shifts and other cheap ALU ops by the compiler.
uint ComputeDOTSInstanceOffset(uint instanceIndex, uint stride)
{
    return instanceIndex * stride;
}

uint ComputeDOTSInstanceDataAddress(uint metadata, uint stride)
{
    uint isOverridden = metadata & kPerInstanceDataBit;
    // Sign extend per-instance data bit so it can just be ANDed with the offset
    uint offsetMask  = (uint)((int)isOverridden >> 31);
    uint baseAddress = metadata & kAddressMask;
    uint offset      = ComputeDOTSInstanceOffset(GetDOTSInstanceIndex(), stride);
    offset          &= offsetMask;
    return baseAddress + offset;
}

// This version assumes that the high bit of the metadata is set (= per instance data).
// Useful if the call site has already branched over this.
uint ComputeDOTSInstanceDataAddressOverridden(uint metadata, uint stride)
{
    uint baseAddress = metadata & kAddressMask;
    uint offset      = ComputeDOTSInstanceOffset(GetDOTSInstanceIndex(), stride);
    return baseAddress + offset;
}

#ifdef UNITY_DOTS_INSTANCING_UNIFORM_BUFFER
uint DOTSInstanceData_Select(uint addressOrOffset, uint4 v)
{
    uint mask0 = unity_DOTSInstanceData_Select4_Mask0;
    uint mask1 = unity_DOTSInstanceData_Select4_Mask1;
    return
        (((v.w & mask0) | (v.z & ~mask0)) & mask1) |
        (((v.y & mask0) | (v.x & ~mask0)) & ~mask1);
}

uint2 DOTSInstanceData_Select2(uint addressOrOffset, uint4 v)
{
    uint mask0 = unity_DOTSInstanceData_Select2_Mask;
    return (v.zw & mask0) | (v.xy & ~mask0);
}

uint DOTSInstanceData_Load(uint address)
{
    uint float4Index = address >> 4;
    uint4 raw = asuint(unity_DOTSInstanceDataRaw[float4Index]);
    return DOTSInstanceData_Select(address, raw);
}
uint2 DOTSInstanceData_Load2(uint address)
{
    uint float4Index = address >> 4;
    uint4 raw = asuint(unity_DOTSInstanceDataRaw[float4Index]);
    return DOTSInstanceData_Select2(address, raw);
}
uint4 DOTSInstanceData_Load4(uint address)
{
    uint float4Index = address >> 4;
    return asuint(unity_DOTSInstanceDataRaw[float4Index]);
}
uint3 DOTSInstanceData_Load3(uint address)
{
    // This is likely to be slow, tightly packed float3s are tricky
    switch (address & 0xf)
    {
    default:
    case 0:
        return DOTSInstanceData_Load4(address).xyz;
    case 4:
        return DOTSInstanceData_Load4(address).yzw;
    case 8:
        {
            uint float4Index = address >> 4;
            uint4 raw0 = asuint(unity_DOTSInstanceDataRaw[float4Index]);
            uint4 raw1 = asuint(unity_DOTSInstanceDataRaw[float4Index + 1]);
            uint3 v;
            v.xy = raw0.zw;
            v.z  = raw1.x;
            return v;
        }
    case 12:
        {
            uint float4Index = address >> 4;
            uint4 raw0 = asuint(unity_DOTSInstanceDataRaw[float4Index]);
            uint4 raw1 = asuint(unity_DOTSInstanceDataRaw[float4Index + 1]);
            uint3 v;
            v.x  = raw0.w;
            v.yz = raw1.xy;
            return v;
        }
    }
}
#else
uint DOTSInstanceData_Load(uint address)
{
    return unity_DOTSInstanceData.Load(address);
}
uint2 DOTSInstanceData_Load2(uint address)
{
    return unity_DOTSInstanceData.Load2(address);
}
uint3 DOTSInstanceData_Load3(uint address)
{
    return unity_DOTSInstanceData.Load3(address);
}
uint4 DOTSInstanceData_Load4(uint address)
{
    return unity_DOTSInstanceData.Load4(address);
}
#endif

#define DEFINE_DOTS_LOAD_INSTANCE_SCALAR(type, conv, sizeof_type) \
type LoadDOTSInstancedData_##type(uint metadata) \
{ \
    uint address = ComputeDOTSInstanceDataAddress(metadata, sizeof_type); \
    return conv(DOTSInstanceData_Load(address)); \
} \
type LoadDOTSInstancedDataOverridden_##type(uint metadata) \
{ \
    uint address = ComputeDOTSInstanceDataAddressOverridden(metadata, sizeof_type); \
    return conv(DOTSInstanceData_Load(address)); \
} \
type LoadDOTSInstancedData_##type(type default_value, uint metadata) \
{ \
    uint address = ComputeDOTSInstanceDataAddressOverridden(metadata, sizeof_type); \
    return IsDOTSInstancedProperty(metadata) ? \
        conv(DOTSInstanceData_Load(address)) : default_value; \
}

#define DEFINE_DOTS_LOAD_INSTANCE_VECTOR(type, width, conv, sizeof_type) \
type##width LoadDOTSInstancedData_##type##width(uint metadata) \
{ \
    uint address = ComputeDOTSInstanceDataAddress(metadata, sizeof_type * width); \
    return conv(DOTSInstanceData_Load##width(address)); \
} \
type##width LoadDOTSInstancedDataOverridden_##type##width(uint metadata) \
{ \
    uint address = ComputeDOTSInstanceDataAddressOverridden(metadata, sizeof_type * width); \
    return conv(DOTSInstanceData_Load##width(address)); \
} \
type##width LoadDOTSInstancedData_##type##width(type##width default_value, uint metadata) \
{ \
    uint address = ComputeDOTSInstanceDataAddressOverridden(metadata, sizeof_type * width); \
    return IsDOTSInstancedProperty(metadata) ? \
        conv(DOTSInstanceData_Load##width(address)) : default_value; \
}

DEFINE_DOTS_LOAD_INSTANCE_SCALAR(float, asfloat, 4)
DEFINE_DOTS_LOAD_INSTANCE_SCALAR(int,   int,     4)
DEFINE_DOTS_LOAD_INSTANCE_SCALAR(uint,  uint,    4)
//DEFINE_DOTS_LOAD_INSTANCE_SCALAR(half,  half,    2)

DEFINE_DOTS_LOAD_INSTANCE_VECTOR(float, 2, asfloat, 4)
DEFINE_DOTS_LOAD_INSTANCE_VECTOR(float, 3, asfloat, 4)
DEFINE_DOTS_LOAD_INSTANCE_VECTOR(float, 4, asfloat, 4)
DEFINE_DOTS_LOAD_INSTANCE_VECTOR(int,   2, int2,    4)
DEFINE_DOTS_LOAD_INSTANCE_VECTOR(int,   3, int3,    4)
DEFINE_DOTS_LOAD_INSTANCE_VECTOR(int,   4, int4,    4)
DEFINE_DOTS_LOAD_INSTANCE_VECTOR(uint,  2, uint2,   4)
DEFINE_DOTS_LOAD_INSTANCE_VECTOR(uint,  3, uint3,   4)
DEFINE_DOTS_LOAD_INSTANCE_VECTOR(uint,  4, uint4,   4)
//DEFINE_DOTS_LOAD_INSTANCE_VECTOR(half,  2, half2,   2)
//DEFINE_DOTS_LOAD_INSTANCE_VECTOR(half,  3, half3,   2)
//DEFINE_DOTS_LOAD_INSTANCE_VECTOR(half,  4, half4,   2)

half LoadDOTSInstancedData_half(uint metadata)
{
    float f = LoadDOTSInstancedData_float(metadata);
    min16float f16 = min16float(f);
    return f16;
}
half LoadDOTSInstancedDataOverridden_half(uint metadata)
{
    float f = LoadDOTSInstancedDataOverridden_float(metadata);
    min16float f16 = min16float(f);
    return f16;
}

half4 LoadDOTSInstancedData_half4(uint metadata)
{
    float4 f = LoadDOTSInstancedData_float4(metadata);
    min16float4 f16x4 = min16float4(f.x, f.y, f.z, f.w);
    return f16x4;
}
half4 LoadDOTSInstancedDataOverridden_half4(uint metadata)
{
    float4 f = LoadDOTSInstancedDataOverridden_float4(metadata);
    min16float4 f16x4 = min16float4(f.x, f.y, f.z, f.w);
    return f16x4;
}

min16float LoadDOTSInstancedData_min16float(uint metadata)
{
    return min16float(LoadDOTSInstancedData_half(metadata));
}
min16float LoadDOTSInstancedDataOverridden_min16float(uint metadata)
{
    return min16float(LoadDOTSInstancedDataOverridden_half(metadata));
}

min16float4 LoadDOTSInstancedData_min16float4(uint metadata)
{
    return min16float4(LoadDOTSInstancedData_half4(metadata));
}
min16float4 LoadDOTSInstancedDataOverridden_min16float4(uint metadata)
{
    return min16float4(LoadDOTSInstancedDataOverridden_half4(metadata));
}

min16float LoadDOTSInstancedData_min16float(min16float default_value, uint metadata)
{
    return IsDOTSInstancedProperty(metadata) ?
        LoadDOTSInstancedData_min16float(metadata) : default_value;
}

min16float4 LoadDOTSInstancedData_min16float4(min16float4 default_value, uint metadata)
{
    return IsDOTSInstancedProperty(metadata) ?
        LoadDOTSInstancedData_min16float4(metadata) : default_value;
}

// TODO: Other matrix sizes
float4x4 LoadDOTSInstancedData_float4x4(uint metadata)
{
    uint address = ComputeDOTSInstanceDataAddress(metadata, 4 * 16);
    float4 p1 = asfloat(DOTSInstanceData_Load4(address + 0 * 16));
    float4 p2 = asfloat(DOTSInstanceData_Load4(address + 1 * 16));
    float4 p3 = asfloat(DOTSInstanceData_Load4(address + 2 * 16));
    float4 p4 = asfloat(DOTSInstanceData_Load4(address + 3 * 16));
    return float4x4(
        p1.x, p2.x, p3.x, p4.x,
        p1.y, p2.y, p3.y, p4.y,
        p1.z, p2.z, p3.z, p4.z,
        p1.w, p2.w, p3.w, p4.w);
}
float4x4 LoadDOTSInstancedDataOverridden_float4x4(uint metadata)
{
    uint address = ComputeDOTSInstanceDataAddressOverridden(metadata, 4 * 16);
    float4 p1 = asfloat(DOTSInstanceData_Load4(address + 0 * 16));
    float4 p2 = asfloat(DOTSInstanceData_Load4(address + 1 * 16));
    float4 p3 = asfloat(DOTSInstanceData_Load4(address + 2 * 16));
    float4 p4 = asfloat(DOTSInstanceData_Load4(address + 3 * 16));
    return float4x4(
        p1.x, p2.x, p3.x, p4.x,
        p1.y, p2.y, p3.y, p4.y,
        p1.z, p2.z, p3.z, p4.z,
        p1.w, p2.w, p3.w, p4.w);
}

float4x4 LoadDOTSInstancedData_float4x4_from_float3x4(uint metadata)
{
    uint address = ComputeDOTSInstanceDataAddress(metadata, 3 * 16);
    float4 p1 = asfloat(DOTSInstanceData_Load4(address + 0 * 16));
    float4 p2 = asfloat(DOTSInstanceData_Load4(address + 1 * 16));
    float4 p3 = asfloat(DOTSInstanceData_Load4(address + 2 * 16));

    return float4x4(
        p1.x, p1.w, p2.z, p3.y,
        p1.y, p2.x, p2.w, p3.z,
        p1.z, p2.y, p3.x, p3.w,
        0.0,  0.0,  0.0,  1.0
    );
}
float4x4 LoadDOTSInstancedDataOverridden_float4x4_from_float3x4(uint metadata)
{
    uint address = ComputeDOTSInstanceDataAddressOverridden(metadata, 3 * 16);
    float4 p1 = asfloat(DOTSInstanceData_Load4(address + 0 * 16));
    float4 p2 = asfloat(DOTSInstanceData_Load4(address + 1 * 16));
    float4 p3 = asfloat(DOTSInstanceData_Load4(address + 2 * 16));

    return float4x4(
        p1.x, p1.w, p2.z, p3.y,
        p1.y, p2.x, p2.w, p3.z,
        p1.z, p2.y, p3.x, p3.w,
        0.0,  0.0,  0.0,  1.0
    );
}

float2x4 LoadDOTSInstancedData_float2x4(uint metadata)
{
    uint address = ComputeDOTSInstanceDataAddress(metadata, 4 * 8);
    return float2x4(
        asfloat(DOTSInstanceData_Load4(address + 0 * 8)),
        asfloat(DOTSInstanceData_Load4(address + 1 * 8)));
}
float2x4 LoadDOTSInstancedDataOverridden_float2x4(uint metadata)
{
    uint address = ComputeDOTSInstanceDataAddressOverridden(metadata, 4 * 8);
    return float2x4(
        asfloat(DOTSInstanceData_Load4(address + 0 * 8)),
        asfloat(DOTSInstanceData_Load4(address + 1 * 8)));
}

float4x4 LoadDOTSInstancedData_float4x4(float4x4 default_value, uint metadata)
{
    return IsDOTSInstancedProperty(metadata) ?
        LoadDOTSInstancedData_float4x4(metadata) : default_value;
}

float4x4 LoadDOTSInstancedData_float4x4_from_float3x4(float4x4 default_value, uint metadata)
{
    return IsDOTSInstancedProperty(metadata) ?
        LoadDOTSInstancedData_float4x4_from_float3x4(metadata) : default_value;
}

float2x4 LoadDOTSInstancedData_float2x4(float4 default_value[2], uint metadata)
{
    return IsDOTSInstancedProperty(metadata) ?
        LoadDOTSInstancedData_float2x4(metadata) : float2x4(default_value[0], default_value[1]);
}

float2x4 LoadDOTSInstancedData_float2x4(float2x4 default_value, uint metadata)
{
    return IsDOTSInstancedProperty(metadata) ?
        LoadDOTSInstancedData_float2x4(metadata) : default_value;
}

float4 LoadDOTSInstancedData_RenderingLayer()
{
    return float4(asfloat(unity_DOTSVisibleInstances[0].VisibleData.z), 0,0,0);
}

float3 LoadDOTSInstancedData_MeshLocalBoundCenter()
{
    return float3(asfloat(unity_DOTSVisibleInstances[1].VisibleData.z), asfloat(unity_DOTSVisibleInstances[1].VisibleData.w), asfloat(unity_DOTSVisibleInstances[2].VisibleData.z));
}

float3 LoadDOTSInstancedData_MeshLocalBoundExtent()
{
    return float3(asfloat(unity_DOTSVisibleInstances[2].VisibleData.w), asfloat(unity_DOTSVisibleInstances[3].VisibleData.z), asfloat(unity_DOTSVisibleInstances[3].VisibleData.w));
}

float4 LoadDOTSInstancedData_MotionVectorsParams()
{
    // See MotionVectorRendererLoop.cpp
    static const float s_bias = -0.001;
    uint flags = unity_DOTSVisibleInstances[0].VisibleData.w;
    return float4(0, flags & kDOTSInstancingFlagForceZeroMotion ? 0.0f : 1.0f, s_bias, flags & kDOTSInstancingFlagCameraMotion ? 0.0f : 1.0f);
}

float4 LoadDOTSInstancedData_WorldTransformParams()
{
    uint flags = unity_DOTSVisibleInstances[0].VisibleData.w;
    return float4(0, 0, 0, flags & kDOTSInstancingFlagFlipWinding ? -1.0f : 1.0f);
}

float4 LoadDOTSInstancedData_LightData()
{
    uint flags = unity_DOTSVisibleInstances[0].VisibleData.w;
    // X channel = light start index (not supported in DOTS instancing)
    // Y channel = light count (not supported in DOTS instancing)
    // Z channel = main light strength
    return float4(0, 0, flags & kDOTSInstancingFlagMainLightEnabled ? 1.0f : 0.0f, 0);
}

float4 LoadDOTSInstancedData_LODFade()
{
    int crossfadeSNorm8 = GetDOTSInstanceCrossfadeSnorm8();
    float crossfade = clamp((float)crossfadeSNorm8, -127, 127);
    crossfade *= 1.0 / 127;
    return crossfade;
}


void SetupDOTSRendererBounds(float4x4 objectToWorld)
{
    float3 vCenter = mul(objectToWorld, float4(LoadDOTSInstancedData_MeshLocalBoundCenter(), 1.0f)).xyz;
    float3 vInputExt = LoadDOTSInstancedData_MeshLocalBoundExtent();
    float3 vExtent = abs(objectToWorld[0].xyz * vInputExt.x) +
                     abs(objectToWorld[1].xyz * vInputExt.y) +
                     abs(objectToWorld[2].xyz * vInputExt.z);

    unity_DOTS_RendererBounds_Min = vCenter - vExtent;
    unity_DOTS_RendererBounds_Max = vCenter + vExtent;
}

void SetupDOTSSHCoeffs(uint shMetadata)
{
    if (IsDOTSInstancedProperty(shMetadata))
    {
        uint address = ComputeDOTSInstanceDataAddressOverridden(shMetadata, 8 * 16);
        unity_DOTS_Sampled_SHAr = real4(asfloat(DOTSInstanceData_Load4(address + 0 * 16)));
        unity_DOTS_Sampled_SHAg = real4(asfloat(DOTSInstanceData_Load4(address + 1 * 16)));
        unity_DOTS_Sampled_SHAb = real4(asfloat(DOTSInstanceData_Load4(address + 2 * 16)));
        unity_DOTS_Sampled_SHBr = real4(asfloat(DOTSInstanceData_Load4(address + 3 * 16)));
        unity_DOTS_Sampled_SHBg = real4(asfloat(DOTSInstanceData_Load4(address + 4 * 16)));
        unity_DOTS_Sampled_SHBb = real4(asfloat(DOTSInstanceData_Load4(address + 5 * 16)));
        unity_DOTS_Sampled_SHC  = real4(asfloat(DOTSInstanceData_Load4(address + 6 * 16)));
        unity_DOTS_Sampled_ProbesOcclusion = real4(asfloat(DOTSInstanceData_Load4(address + 7 * 16)));
    }
    else
    {
        unity_DOTS_Sampled_SHAr = real4(unity_DOTS_SHAr);
        unity_DOTS_Sampled_SHAg = real4(unity_DOTS_SHAg);
        unity_DOTS_Sampled_SHAb = real4(unity_DOTS_SHAb);
        unity_DOTS_Sampled_SHBr = real4(unity_DOTS_SHBr);
        unity_DOTS_Sampled_SHBg = real4(unity_DOTS_SHBg);
        unity_DOTS_Sampled_SHBb = real4(unity_DOTS_SHBb);
        unity_DOTS_Sampled_SHC  = real4(unity_DOTS_SHC);
        unity_DOTS_Sampled_ProbesOcclusion = real4(unity_DOTS_ProbesOcclusion);
    }
}

real4 LoadDOTSInstancedData_SHAr() { return unity_DOTS_Sampled_SHAr; }
real4 LoadDOTSInstancedData_SHAg() { return unity_DOTS_Sampled_SHAg; }
real4 LoadDOTSInstancedData_SHAb() { return unity_DOTS_Sampled_SHAb; }
real4 LoadDOTSInstancedData_SHBr() { return unity_DOTS_Sampled_SHBr; }
real4 LoadDOTSInstancedData_SHBg() { return unity_DOTS_Sampled_SHBg; }
real4 LoadDOTSInstancedData_SHBb() { return unity_DOTS_Sampled_SHBb; }
real4 LoadDOTSInstancedData_SHC()  { return unity_DOTS_Sampled_SHC; }
real4 LoadDOTSInstancedData_ProbesOcclusion()  { return unity_DOTS_Sampled_ProbesOcclusion; }
float3 LoadDOTSInstancedData_RendererBounds_Min() { return unity_DOTS_RendererBounds_Min; }
float3 LoadDOTSInstancedData_RendererBounds_Max() { return unity_DOTS_RendererBounds_Max; }

float4 LoadDOTSInstancedData_SelectionValue(uint metadata, uint submeshIndex, float4 globalSelectionID)
{
    // If there is a DOTS instanced per-instance ID, get that.
    if (IsDOTSInstancedProperty(metadata))
    {
        // Add 1 to the EntityID, so the EntityID 0 gets a value that is not equal to the clear value.
        uint selectionID = LoadDOTSInstancedData_uint2(metadata).x;
        uint idValue = selectionID + 1;

        // 26 bits for the entity index.
        // 5 bits for the submesh index.
        // 1 bit which must be set when outputting an EntityID/SubmeshIndex bitpack to let Unity know that it is not a regular selection ID.
        // When the high-bit is set, Unity will internally interpret the data as a 26-5-1 encoded bitmask and extract the EntityIndex/SubmeshIndex accordingly.

        // Encode entity index with 26 bits. idValue & ((1 << 26) - 1) == idValue % (1 << 26)
        uint idValueBits = idValue & ((1 << 26) - 1);

        // Encode submesh index with 5 bits. submeshIndex & ((1 << 5) - 1) == submeshIndex % (1 << 5)
        uint submeshBits = submeshIndex & ((1 << 5) - 1);
        // Shift to high-bits. The 26 first bits are used by the entity index.
        submeshBits <<= 26;

        uint pickingID = (1 << 31) | submeshBits | idValueBits;

        // Pack a 32-bit integer into four 8-bit color channels such that the integer can be exactly reconstructed afterwards.
        return float4(uint4(pickingID >> 0, pickingID >> 8, pickingID >> 16, pickingID >> 24) & 0xFF) / 255.0f;
    }
    else
    {
        return globalSelectionID;
    }
}
#define UNITY_ACCESS_DOTS_INSTANCED_SELECTION_VALUE(name, submesh, selectionID) \
    LoadDOTSInstancedData_SelectionValue(UNITY_DOTS_INSTANCED_METADATA_NAME(uint2, name), submesh, selectionID)

#undef DEFINE_DOTS_LOAD_INSTANCE_SCALAR
#undef DEFINE_DOTS_LOAD_INSTANCE_VECTOR

#endif // UNITY_DOTS_INSTANCING_ENABLED

#endif // UNITY_DOTS_INSTANCING_INCLUDED
```
