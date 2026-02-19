---
title: "Shader Viewer - <CORE>/ShaderLibrary/CommonMaterial.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<CORE>/ShaderLibrary/CommonMaterial.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 370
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
| Macro | `UNITY_COMMON_MATERIAL_INCLUDED` | 2 | [go](#mc-unity-common-material-included-l2) |
| Macro | `DEFAULT_SPECULAR_VALUE` | 12 | [go](#mc-default-specular-value-l12) |
| Macro | `CLEAR_COAT_IOR` | 15 | [go](#mc-clear-coat-ior-l15) |
| Macro | `CLEAR_COAT_IETA` | 16 | [go](#mc-clear-coat-ieta-l16) |
| Macro | `CLEAR_COAT_F0` | 17 | [go](#mc-clear-coat-f0-l17) |
| Macro | `CLEAR_COAT_ROUGHNESS` | 18 | [go](#mc-clear-coat-roughness-l18) |
| Macro | `CLEAR_COAT_PERCEPTUAL_SMOOTHNESS` | 19 | [go](#mc-clear-coat-perceptual-smoothness-l19) |
| Macro | `CLEAR_COAT_PERCEPTUAL_ROUGHNESS` | 20 | [go](#mc-clear-coat-perceptual-roughness-l20) |
| Macro | `CLEAR_COAT_SSR_PERCEPTUAL_ROUGHNESS` | 21 | [go](#mc-clear-coat-ssr-perceptual-roughness-l21) |
| Function | `PerceptualRoughnessToRoughness` | 29 | [go](#fn-perceptualroughnesstoroughness-l29) |
| Function | `RoughnessToPerceptualRoughness` | 34 | [go](#fn-roughnesstoperceptualroughness-l34) |
| Function | `RoughnessToPerceptualSmoothness` | 40 | [go](#fn-roughnesstoperceptualsmoothness-l40) |
| Function | `PerceptualSmoothnessToRoughness` | 45 | [go](#fn-perceptualsmoothnesstoroughness-l45) |
| Function | `PerceptualSmoothnessToPerceptualRoughness` | 50 | [go](#fn-perceptualsmoothnesstoperceptualroughness-l50) |
| Function | `BeckmannRoughnessToGGXRoughness` | 82 | [go](#fn-beckmannroughnesstoggxroughness-l82) |
| Function | `PerceptualRoughnessBeckmannToGGX` | 87 | [go](#fn-perceptualroughnessbeckmanntoggx-l87) |
| Function | `GGXRoughnessToBeckmannRoughness` | 93 | [go](#fn-ggxroughnesstobeckmannroughness-l93) |
| Function | `PerceptualRoughnessToPerceptualSmoothness` | 98 | [go](#fn-perceptualroughnesstoperceptualsmoothness-l98) |
| Function | `ClampRoughnessForAnalyticalLights` | 107 | [go](#fn-clamproughnessforanalyticallights-l107) |
| Function | `ClampRoughnessForRaytracing` | 114 | [go](#fn-clamproughnessforraytracing-l114) |
| Function | `ClampPerceptualRoughnessForRaytracing` | 118 | [go](#fn-clampperceptualroughnessforraytracing-l118) |
| Function | `ConvertValueAnisotropyToValueTB` | 123 | [go](#fn-convertvalueanisotropytovaluetb-l123) |
| Function | `ConvertAnisotropyToRoughness` | 131 | [go](#fn-convertanisotropytoroughness-l131) |
| Function | `ConvertRoughnessTAndAnisotropyToRoughness` | 137 | [go](#fn-convertroughnesstandanisotropytoroughness-l137) |
| Function | `ConvertRoughnessTAndBToRoughness` | 142 | [go](#fn-convertroughnesstandbtoroughness-l142) |
| Function | `ConvertRoughnessToAnisotropy` | 147 | [go](#fn-convertroughnesstoanisotropy-l147) |
| Function | `ConvertAnisotropyToClampRoughness` | 155 | [go](#fn-convertanisotropytoclamproughness-l155) |
| Function | `RoughnessToVariance` | 164 | [go](#fn-roughnesstovariance-l164) |
| Function | `VarianceToRoughness` | 169 | [go](#fn-variancetoroughness-l169) |
| Macro | `NORMALMAP_HIGHEST_VARIANCE` | 175 | [go](#mc-normalmap-highest-variance-l175) |
| Function | `DecodeVariance` | 177 | [go](#fn-decodevariance-l177) |
| Function | `NormalFiltering` | 183 | [go](#fn-normalfiltering-l183) |
| Function | `ProjectedSpaceNormalFiltering` | 192 | [go](#fn-projectedspacenormalfiltering-l192) |
| Function | `GeometricNormalVariance` | 209 | [go](#fn-geometricnormalvariance-l209) |
| Function | `GeometricNormalFiltering` | 218 | [go](#fn-geometricnormalfiltering-l218) |
| Function | `ProjectedSpaceGeometricNormalFiltering` | 224 | [go](#fn-projectedspacegeometricnormalfiltering-l224) |
| Function | `TextureNormalVariance` | 241 | [go](#fn-texturenormalvariance-l241) |
| Function | `TextureNormalFiltering` | 263 | [go](#fn-texturenormalfiltering-l263) |
| Function | `ComputeDiffuseColor` | 273 | [go](#fn-computediffusecolor-l273) |
| Function | `ComputeFresnel0` | 278 | [go](#fn-computefresnel0-l278) |
| Function | `BlendNormalWorldspaceRNM` | 291 | [go](#fn-blendnormalworldspacernm-l291) |
| Function | `BlendNormalRNM` | 305 | [go](#fn-blendnormalrnm-l305) |
| Function | `BlendNormal` | 314 | [go](#fn-blendnormal-l314) |
| Function | `ComputeTriplanarWeights` | 324 | [go](#fn-computetriplanarweights-l324) |
| Function | `GetTriplanarCoordinate` | 339 | [go](#fn-gettriplanarcoordinate-l339) |
| Function | `LerpWhiteTo` | 352 | [go](#fn-lerpwhiteto-l352) |
| Function | `LerpWhiteTo` | 359 | [go](#fn-lerpwhiteto-l359) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;CORE&gt;/ShaderLibrary/CommonMaterial.hlsl" data-route-path="/generated/urp-17.3.0/code/CORE/ShaderLibrary/CommonMaterial.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-unity-common-material-included-l2"></a>
<a id="mc-default-specular-value-l12"></a>
<a id="mc-clear-coat-ior-l15"></a>
<a id="mc-clear-coat-ieta-l16"></a>
<a id="mc-clear-coat-f0-l17"></a>
<a id="mc-clear-coat-roughness-l18"></a>
<a id="mc-clear-coat-perceptual-smoothness-l19"></a>
<a id="mc-clear-coat-perceptual-roughness-l20"></a>
<a id="mc-clear-coat-ssr-perceptual-roughness-l21"></a>
<a id="fn-perceptualroughnesstoroughness-l29"></a>
<a id="fn-roughnesstoperceptualroughness-l34"></a>
<a id="fn-roughnesstoperceptualsmoothness-l40"></a>
<a id="fn-perceptualsmoothnesstoroughness-l45"></a>
<a id="fn-perceptualsmoothnesstoperceptualroughness-l50"></a>
<a id="fn-beckmannroughnesstoggxroughness-l82"></a>
<a id="fn-perceptualroughnessbeckmanntoggx-l87"></a>
<a id="fn-ggxroughnesstobeckmannroughness-l93"></a>
<a id="fn-perceptualroughnesstoperceptualsmoothness-l98"></a>
<a id="fn-clamproughnessforanalyticallights-l107"></a>
<a id="fn-clamproughnessforraytracing-l114"></a>
<a id="fn-clampperceptualroughnessforraytracing-l118"></a>
<a id="fn-convertvalueanisotropytovaluetb-l123"></a>
<a id="fn-convertanisotropytoroughness-l131"></a>
<a id="fn-convertroughnesstandanisotropytoroughness-l137"></a>
<a id="fn-convertroughnesstandbtoroughness-l142"></a>
<a id="fn-convertroughnesstoanisotropy-l147"></a>
<a id="fn-convertanisotropytoclamproughness-l155"></a>
<a id="fn-roughnesstovariance-l164"></a>
<a id="fn-variancetoroughness-l169"></a>
<a id="mc-normalmap-highest-variance-l175"></a>
<a id="fn-decodevariance-l177"></a>
<a id="fn-normalfiltering-l183"></a>
<a id="fn-projectedspacenormalfiltering-l192"></a>
<a id="fn-geometricnormalvariance-l209"></a>
<a id="fn-geometricnormalfiltering-l218"></a>
<a id="fn-projectedspacegeometricnormalfiltering-l224"></a>
<a id="fn-texturenormalvariance-l241"></a>
<a id="fn-texturenormalfiltering-l263"></a>
<a id="fn-computediffusecolor-l273"></a>
<a id="fn-computefresnel0-l278"></a>
<a id="fn-blendnormalworldspacernm-l291"></a>
<a id="fn-blendnormalrnm-l305"></a>
<a id="fn-blendnormal-l314"></a>
<a id="fn-computetriplanarweights-l324"></a>
<a id="fn-gettriplanarcoordinate-l339"></a>
<a id="fn-lerpwhiteto-l352"></a>
<a id="fn-lerpwhiteto-l359"></a>
</div>
