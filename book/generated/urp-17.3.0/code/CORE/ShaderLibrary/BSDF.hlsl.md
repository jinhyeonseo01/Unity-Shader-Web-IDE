---
title: "Shader Viewer - <CORE>/ShaderLibrary/BSDF.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/BSDF.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 666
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
| Macro | `UNITY_BSDF_INCLUDED` | 2 | [go](#mc-unity-bsdf-included-l2) |
| Include | `Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl` | 8 | [go](#in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l8) |
| Struct | `CBSDF` | 20 | [go](#st-cbsdf-l20) |
| Function | `F_Schlick` | 32 | [go](#fn-f-schlick-l32) |
| Function | `F_Schlick` | 40 | [go](#fn-f-schlick-l40) |
| Function | `F_Schlick` | 45 | [go](#fn-f-schlick-l45) |
| Function | `F_Schlick` | 53 | [go](#fn-f-schlick-l53) |
| Function | `F_Transm_Schlick` | 59 | [go](#fn-f-transm-schlick-l59) |
| Function | `F_Transm_Schlick` | 68 | [go](#fn-f-transm-schlick-l68) |
| Function | `F_Transm_Schlick` | 74 | [go](#fn-f-transm-schlick-l74) |
| Function | `F_Transm_Schlick` | 83 | [go](#fn-f-transm-schlick-l83) |
| Function | `CosCriticalAngle` | 91 | [go](#fn-coscriticalangle-l91) |
| Function | `F_FresnelDielectric` | 104 | [go](#fn-f-fresneldielectric-l104) |
| Function | `F_FresnelConductor` | 115 | [go](#fn-f-fresnelconductor-l115) |
| Function | `IorToFresnel0` | 139 | [go](#fn-iortofresnel0-l139) |
| Function | `GetIorN` | 166 | [go](#fn-getiorn-l166) |
| Function | `getIorK2` | 172 | [go](#fn-getiork2-l172) |
| Function | `CoatRefract` | 179 | [go](#fn-coatrefract-l179) |
| Function | `Lambda_GGX` | 189 | [go](#fn-lambda-ggx-l189) |
| Function | `D_GGXNoPI` | 194 | [go](#fn-d-ggxnopi-l194) |
| Function | `D_GGX` | 204 | [go](#fn-d-ggx-l204) |
| Function | `G_MaskingSmithGGX` | 211 | [go](#fn-g-maskingsmithggx-l211) |
| Function | `GetSmithJointGGXPartLambdaV` | 224 | [go](#fn-getsmithjointggxpartlambdav-l224) |
| Function | `V_SmithJointGGX` | 232 | [go](#fn-v-smithjointggx-l232) |
| Function | `V_SmithJointGGX` | 249 | [go](#fn-v-smithjointggx-l249) |
| Function | `DV_SmithJointGGX` | 256 | [go](#fn-dv-smithjointggx-l256) |
| Function | `DV_SmithJointGGX` | 273 | [go](#fn-dv-smithjointggx-l273) |
| Function | `GetSmithJointGGXPartLambdaVApprox` | 284 | [go](#fn-getsmithjointggxpartlambdavapprox-l284) |
| Function | `V_SmithJointGGXApprox` | 290 | [go](#fn-v-smithjointggxapprox-l290) |
| Function | `V_SmithJointGGXApprox` | 300 | [go](#fn-v-smithjointggxapprox-l300) |
| Function | `D_GGXAnisoNoPI` | 308 | [go](#fn-d-ggxanisonopi-l308) |
| Function | `D_GGXAniso` | 319 | [go](#fn-d-ggxaniso-l319) |
| Function | `GetSmithJointGGXAnisoPartLambdaV` | 324 | [go](#fn-getsmithjointggxanisopartlambdav-l324) |
| Function | `V_SmithJointGGXAniso` | 331 | [go](#fn-v-smithjointggxaniso-l331) |
| Function | `V_SmithJointGGXAniso` | 339 | [go](#fn-v-smithjointggxaniso-l339) |
| Function | `DV_SmithJointGGXAniso` | 346 | [go](#fn-dv-smithjointggxaniso-l346) |
| Function | `DV_SmithJointGGXAniso` | 366 | [go](#fn-dv-smithjointggxaniso-l366) |
| Function | `GetProjectedRoughness` | 380 | [go](#fn-getprojectedroughness-l380) |
| Function | `LambertNoPI` | 400 | [go](#fn-lambertnopi-l400) |
| Function | `Lambert` | 405 | [go](#fn-lambert-l405) |
| Function | `DisneyDiffuseNoPI` | 410 | [go](#fn-disneydiffusenopi-l410) |
| Function | `DisneyDiffuse` | 429 | [go](#fn-disneydiffuse-l429) |
| Function | `DiffuseGGXNoPI` | 436 | [go](#fn-diffuseggxnopi-l436) |
| Function | `DiffuseGGX` | 449 | [go](#fn-diffuseggx-l449) |
| Function | `EvalSensitivity` | 461 | [go](#fn-evalsensitivity-l461) |
| Function | `EvalIridescence` | 479 | [go](#fn-evaliridescence-l479) |
| Function | `D_CharlieNoPI` | 573 | [go](#fn-d-charlienopi-l573) |
| Function | `D_Charlie` | 582 | [go](#fn-d-charlie-l582) |
| Function | `CharlieL` | 587 | [go](#fn-charliel-l587) |
| Function | `V_Charlie` | 602 | [go](#fn-v-charlie-l602) |
| Function | `V_Ashikhmin` | 611 | [go](#fn-v-ashikhmin-l611) |
| Function | `FabricLambertNoPI` | 618 | [go](#fn-fabriclambertnopi-l618) |
| Function | `FabricLambert` | 623 | [go](#fn-fabriclambert-l623) |
| Function | `G_CookTorrance` | 628 | [go](#fn-g-cooktorrance-l628) |
| Function | `ShiftTangent` | 638 | [go](#fn-shifttangent-l638) |
| Function | `D_KajiyaKay` | 644 | [go](#fn-d-kajiyakay-l644) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/BSDF.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/BSDF.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-bsdf-included-l2"></a>
<a id="in-packages-com-unity-render-pipelines-core-shaderlibrary-color-hlsl-l8"></a>
<a id="st-cbsdf-l20"></a>
<a id="fn-f-schlick-l32"></a>
<a id="fn-f-schlick-l40"></a>
<a id="fn-f-schlick-l45"></a>
<a id="fn-f-schlick-l53"></a>
<a id="fn-f-transm-schlick-l59"></a>
<a id="fn-f-transm-schlick-l68"></a>
<a id="fn-f-transm-schlick-l74"></a>
<a id="fn-f-transm-schlick-l83"></a>
<a id="fn-coscriticalangle-l91"></a>
<a id="fn-f-fresneldielectric-l104"></a>
<a id="fn-f-fresnelconductor-l115"></a>
<a id="fn-iortofresnel0-l139"></a>
<a id="fn-getiorn-l166"></a>
<a id="fn-getiork2-l172"></a>
<a id="fn-coatrefract-l179"></a>
<a id="fn-lambda-ggx-l189"></a>
<a id="fn-d-ggxnopi-l194"></a>
<a id="fn-d-ggx-l204"></a>
<a id="fn-g-maskingsmithggx-l211"></a>
<a id="fn-getsmithjointggxpartlambdav-l224"></a>
<a id="fn-v-smithjointggx-l232"></a>
<a id="fn-v-smithjointggx-l249"></a>
<a id="fn-dv-smithjointggx-l256"></a>
<a id="fn-dv-smithjointggx-l273"></a>
<a id="fn-getsmithjointggxpartlambdavapprox-l284"></a>
<a id="fn-v-smithjointggxapprox-l290"></a>
<a id="fn-v-smithjointggxapprox-l300"></a>
<a id="fn-d-ggxanisonopi-l308"></a>
<a id="fn-d-ggxaniso-l319"></a>
<a id="fn-getsmithjointggxanisopartlambdav-l324"></a>
<a id="fn-v-smithjointggxaniso-l331"></a>
<a id="fn-v-smithjointggxaniso-l339"></a>
<a id="fn-dv-smithjointggxaniso-l346"></a>
<a id="fn-dv-smithjointggxaniso-l366"></a>
<a id="fn-getprojectedroughness-l380"></a>
<a id="fn-lambertnopi-l400"></a>
<a id="fn-lambert-l405"></a>
<a id="fn-disneydiffusenopi-l410"></a>
<a id="fn-disneydiffuse-l429"></a>
<a id="fn-diffuseggxnopi-l436"></a>
<a id="fn-diffuseggx-l449"></a>
<a id="fn-evalsensitivity-l461"></a>
<a id="fn-evaliridescence-l479"></a>
<a id="fn-d-charlienopi-l573"></a>
<a id="fn-d-charlie-l582"></a>
<a id="fn-charliel-l587"></a>
<a id="fn-v-charlie-l602"></a>
<a id="fn-v-ashikhmin-l611"></a>
<a id="fn-fabriclambertnopi-l618"></a>
<a id="fn-fabriclambert-l623"></a>
<a id="fn-g-cooktorrance-l628"></a>
<a id="fn-shifttangent-l638"></a>
<a id="fn-d-kajiyakay-l644"></a>
</div>
