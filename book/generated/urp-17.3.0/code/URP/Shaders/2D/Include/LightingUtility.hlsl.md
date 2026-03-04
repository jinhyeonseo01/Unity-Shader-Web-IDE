---
title: "Shader Viewer - <URP>/Shaders/2D/Include/LightingUtility.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/Shaders/2D/Include/LightingUtility.hlsl`

- 생성일: 2026-03-04
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 216
- 파일 인덱스: [code/index.md](../../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../../symbols/macros.md)
- include 인덱스: [symbols/includes.md](../../../../../symbols/includes.md)
- compute 파일 인덱스: [symbols/compute-files.md](../../../../../symbols/compute-files.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../../xref/lit-key-symbols.md)

## Symbol Index

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `USE_STRUCTURED_BUFFER_FOR_LIGHT2D_DATA` | 2 | [go](#mc-use-structured-buffer-for-light2d-data-l2) |
| Macro | `NORMALS_LIGHTING_COORDS` | 6 | [go](#mc-normals-lighting-coords-l6) |
| Macro | `TRANSFER_NORMALS_LIGHTING` | 10 | [go](#mc-transfer-normals-lighting-l10) |
| Macro | `APPLY_NORMALS_LIGHTING` | 17 | [go](#mc-apply-normals-lighting-l17) |
| Macro | `NORMALS_LIGHTING_COORDS` | 23 | [go](#mc-normals-lighting-coords-l23) |
| Macro | `TRANSFER_NORMALS_LIGHTING` | 27 | [go](#mc-transfer-normals-lighting-l27) |
| Macro | `APPLY_NORMALS_LIGHTING` | 31 | [go](#mc-apply-normals-lighting-l31) |
| Macro | `NORMALS_LIGHTING_VARIABLES` | 40 | [go](#mc-normals-lighting-variables-l40) |
| Macro | `NORMALS_LIGHTING_COORDS` | 44 | [go](#mc-normals-lighting-coords-l44) |
| Macro | `NORMALS_LIGHTING_VARIABLES` | 45 | [go](#mc-normals-lighting-variables-l45) |
| Macro | `TRANSFER_NORMALS_LIGHTING` | 46 | [go](#mc-transfer-normals-lighting-l46) |
| Macro | `APPLY_NORMALS_LIGHTING` | 47 | [go](#mc-apply-normals-lighting-l47) |
| Macro | `SHADOW_COORDS` | 50 | [go](#mc-shadow-coords-l50) |
| Macro | `SHADOW_VARIABLES` | 53 | [go](#mc-shadow-variables-l53) |
| Macro | `APPLY_SHADOWS` | 58 | [go](#mc-apply-shadows-l58) |
| Macro | `TRANSFER_SHADOWS` | 66 | [go](#mc-transfer-shadows-l66) |
| Macro | `SHAPE_LIGHT` | 69 | [go](#mc-shape-light-l69) |
| Macro | `USE_DEFAULT_LIGHT_TYPE` | 93 | [go](#mc-use-default-light-type-l93) |
| Struct | `FragmentOutput` | 96 | [go](#st-fragmentoutput-l96) |
| Function | `ToFragmentOutput` | 112 | [go](#fn-tofragmentoutput-l112) |
| Macro | `LIGHT_OFFSET` | 132 | [go](#mc-light-offset-l132) |
| Struct | `PerLight2D` | 146 | [go](#st-perlight2d-l146) |
| Macro | `UNITY_LIGHT2D_DATA` | 163 | [go](#mc-unity-light2d-data-l163) |
| Function | `GetPerLight2D` | 169 | [go](#fn-getperlight2d-l169) |
| Macro | `_L2D_INVMATRIX` | 175 | [go](#mc-l2d-invmatrix-l175) |
| Macro | `_L2D_COLOR` | 176 | [go](#mc-l2d-color-l176) |
| Macro | `_L2D_POSITION` | 177 | [go](#mc-l2d-position-l177) |
| Macro | `_L2D_FALLOFF_INTENSITY` | 178 | [go](#mc-l2d-falloff-intensity-l178) |
| Macro | `_L2D_FALLOFF_DISTANCE` | 179 | [go](#mc-l2d-falloff-distance-l179) |
| Macro | `_L2D_OUTER_ANGLE` | 180 | [go](#mc-l2d-outer-angle-l180) |
| Macro | `_L2D_INNER_ANGLE` | 181 | [go](#mc-l2d-inner-angle-l181) |
| Macro | `_L2D_INNER_RADIUS_MULT` | 182 | [go](#mc-l2d-inner-radius-mult-l182) |
| Macro | `_L2D_VOLUME_OPACITY` | 183 | [go](#mc-l2d-volume-opacity-l183) |
| Macro | `_L2D_SHADOW_INTENSITY` | 184 | [go](#mc-l2d-shadow-intensity-l184) |
| Macro | `_L2D_LIGHT_TYPE` | 185 | [go](#mc-l2d-light-type-l185) |
| Macro | `UNITY_LIGHT2D_DATA` | 189 | [go](#mc-unity-light2d-data-l189) |
| Macro | `_L2D_INVMATRIX` | 203 | [go](#mc-l2d-invmatrix-l203) |
| Macro | `_L2D_COLOR` | 204 | [go](#mc-l2d-color-l204) |
| Macro | `_L2D_POSITION` | 205 | [go](#mc-l2d-position-l205) |
| Macro | `_L2D_FALLOFF_INTENSITY` | 206 | [go](#mc-l2d-falloff-intensity-l206) |
| Macro | `_L2D_FALLOFF_DISTANCE` | 207 | [go](#mc-l2d-falloff-distance-l207) |
| Macro | `_L2D_OUTER_ANGLE` | 208 | [go](#mc-l2d-outer-angle-l208) |
| Macro | `_L2D_INNER_ANGLE` | 209 | [go](#mc-l2d-inner-angle-l209) |
| Macro | `_L2D_INNER_RADIUS_MULT` | 210 | [go](#mc-l2d-inner-radius-mult-l210) |
| Macro | `_L2D_VOLUME_OPACITY` | 211 | [go](#mc-l2d-volume-opacity-l211) |
| Macro | `_L2D_SHADOW_INTENSITY` | 212 | [go](#mc-l2d-shadow-intensity-l212) |
| Macro | `_L2D_LIGHT_TYPE` | 213 | [go](#mc-l2d-light-type-l213) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/Shaders/2D/Include/LightingUtility.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/Shaders/2D/Include/LightingUtility.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-use-structured-buffer-for-light2d-data-l2"></a>
<a id="mc-normals-lighting-coords-l6"></a>
<a id="mc-transfer-normals-lighting-l10"></a>
<a id="mc-apply-normals-lighting-l17"></a>
<a id="mc-normals-lighting-coords-l23"></a>
<a id="mc-transfer-normals-lighting-l27"></a>
<a id="mc-apply-normals-lighting-l31"></a>
<a id="mc-normals-lighting-variables-l40"></a>
<a id="mc-normals-lighting-coords-l44"></a>
<a id="mc-normals-lighting-variables-l45"></a>
<a id="mc-transfer-normals-lighting-l46"></a>
<a id="mc-apply-normals-lighting-l47"></a>
<a id="mc-shadow-coords-l50"></a>
<a id="mc-shadow-variables-l53"></a>
<a id="mc-apply-shadows-l58"></a>
<a id="mc-transfer-shadows-l66"></a>
<a id="mc-shape-light-l69"></a>
<a id="mc-use-default-light-type-l93"></a>
<a id="st-fragmentoutput-l96"></a>
<a id="fn-tofragmentoutput-l112"></a>
<a id="mc-light-offset-l132"></a>
<a id="st-perlight2d-l146"></a>
<a id="mc-unity-light2d-data-l163"></a>
<a id="fn-getperlight2d-l169"></a>
<a id="mc-l2d-invmatrix-l175"></a>
<a id="mc-l2d-color-l176"></a>
<a id="mc-l2d-position-l177"></a>
<a id="mc-l2d-falloff-intensity-l178"></a>
<a id="mc-l2d-falloff-distance-l179"></a>
<a id="mc-l2d-outer-angle-l180"></a>
<a id="mc-l2d-inner-angle-l181"></a>
<a id="mc-l2d-inner-radius-mult-l182"></a>
<a id="mc-l2d-volume-opacity-l183"></a>
<a id="mc-l2d-shadow-intensity-l184"></a>
<a id="mc-l2d-light-type-l185"></a>
<a id="mc-unity-light2d-data-l189"></a>
<a id="mc-l2d-invmatrix-l203"></a>
<a id="mc-l2d-color-l204"></a>
<a id="mc-l2d-position-l205"></a>
<a id="mc-l2d-falloff-intensity-l206"></a>
<a id="mc-l2d-falloff-distance-l207"></a>
<a id="mc-l2d-outer-angle-l208"></a>
<a id="mc-l2d-inner-angle-l209"></a>
<a id="mc-l2d-inner-radius-mult-l210"></a>
<a id="mc-l2d-volume-opacity-l211"></a>
<a id="mc-l2d-shadow-intensity-l212"></a>
<a id="mc-l2d-light-type-l213"></a>
</div>
