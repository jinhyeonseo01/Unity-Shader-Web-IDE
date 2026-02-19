---
title: "Shader Viewer - <URP>/ShaderLibrary/Debug/DebugViewEnums.cs.hlsl"
description: "Unity urp-17.3.0 Shader/HLSL Code Viewer"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/Debug/DebugViewEnums.cs.hlsl`

- 생성일: 2026-02-20
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 148
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- include 인덱스: [symbols/includes.md](../../../../symbols/includes.md)
- compute 파일 인덱스: [symbols/compute-files.md](../../../../symbols/compute-files.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Index

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `DEBUGVIEWENUMS_CS_HLSL` | 6 | [go](#mc-debugviewenums-cs-hlsl-l6) |
| Macro | `DEBUGFULLSCREENMODE_NONE` | 10 | [go](#mc-debugfullscreenmode-none-l10) |
| Macro | `DEBUGFULLSCREENMODE_DEPTH` | 11 | [go](#mc-debugfullscreenmode-depth-l11) |
| Macro | `DEBUGFULLSCREENMODE_MOTION_VECTOR` | 12 | [go](#mc-debugfullscreenmode-motion-vector-l12) |
| Macro | `DEBUGFULLSCREENMODE_ADDITIONAL_LIGHTS_SHADOW_MAP` | 13 | [go](#mc-debugfullscreenmode-additional-lights-shadow-map-l13) |
| Macro | `DEBUGFULLSCREENMODE_MAIN_LIGHT_SHADOW_MAP` | 14 | [go](#mc-debugfullscreenmode-main-light-shadow-map-l14) |
| Macro | `DEBUGFULLSCREENMODE_ADDITIONAL_LIGHTS_COOKIE_ATLAS` | 15 | [go](#mc-debugfullscreenmode-additional-lights-cookie-atlas-l15) |
| Macro | `DEBUGFULLSCREENMODE_REFLECTION_PROBE_ATLAS` | 16 | [go](#mc-debugfullscreenmode-reflection-probe-atlas-l16) |
| Macro | `DEBUGFULLSCREENMODE_STP` | 17 | [go](#mc-debugfullscreenmode-stp-l17) |
| Macro | `DEBUGLIGHTINGFEATUREFLAGS_NONE` | 22 | [go](#mc-debuglightingfeatureflags-none-l22) |
| Macro | `DEBUGLIGHTINGFEATUREFLAGS_GLOBAL_ILLUMINATION` | 23 | [go](#mc-debuglightingfeatureflags-global-illumination-l23) |
| Macro | `DEBUGLIGHTINGFEATUREFLAGS_MAIN_LIGHT` | 24 | [go](#mc-debuglightingfeatureflags-main-light-l24) |
| Macro | `DEBUGLIGHTINGFEATUREFLAGS_ADDITIONAL_LIGHTS` | 25 | [go](#mc-debuglightingfeatureflags-additional-lights-l25) |
| Macro | `DEBUGLIGHTINGFEATUREFLAGS_VERTEX_LIGHTING` | 26 | [go](#mc-debuglightingfeatureflags-vertex-lighting-l26) |
| Macro | `DEBUGLIGHTINGFEATUREFLAGS_EMISSION` | 27 | [go](#mc-debuglightingfeatureflags-emission-l27) |
| Macro | `DEBUGLIGHTINGFEATUREFLAGS_AMBIENT_OCCLUSION` | 28 | [go](#mc-debuglightingfeatureflags-ambient-occlusion-l28) |
| Macro | `DEBUGLIGHTINGMODE_NONE` | 33 | [go](#mc-debuglightingmode-none-l33) |
| Macro | `DEBUGLIGHTINGMODE_SHADOW_CASCADES` | 34 | [go](#mc-debuglightingmode-shadow-cascades-l34) |
| Macro | `DEBUGLIGHTINGMODE_LIGHTING_WITHOUT_NORMAL_MAPS` | 35 | [go](#mc-debuglightingmode-lighting-without-normal-maps-l35) |
| Macro | `DEBUGLIGHTINGMODE_LIGHTING_WITH_NORMAL_MAPS` | 36 | [go](#mc-debuglightingmode-lighting-with-normal-maps-l36) |
| Macro | `DEBUGLIGHTINGMODE_REFLECTIONS` | 37 | [go](#mc-debuglightingmode-reflections-l37) |
| Macro | `DEBUGLIGHTINGMODE_REFLECTIONS_WITH_SMOOTHNESS` | 38 | [go](#mc-debuglightingmode-reflections-with-smoothness-l38) |
| Macro | `DEBUGLIGHTINGMODE_GLOBAL_ILLUMINATION` | 39 | [go](#mc-debuglightingmode-global-illumination-l39) |
| Macro | `DEBUGMATERIALMODE_NONE` | 44 | [go](#mc-debugmaterialmode-none-l44) |
| Macro | `DEBUGMATERIALMODE_ALBEDO` | 45 | [go](#mc-debugmaterialmode-albedo-l45) |
| Macro | `DEBUGMATERIALMODE_SPECULAR` | 46 | [go](#mc-debugmaterialmode-specular-l46) |
| Macro | `DEBUGMATERIALMODE_ALPHA` | 47 | [go](#mc-debugmaterialmode-alpha-l47) |
| Macro | `DEBUGMATERIALMODE_SMOOTHNESS` | 48 | [go](#mc-debugmaterialmode-smoothness-l48) |
| Macro | `DEBUGMATERIALMODE_AMBIENT_OCCLUSION` | 49 | [go](#mc-debugmaterialmode-ambient-occlusion-l49) |
| Macro | `DEBUGMATERIALMODE_EMISSION` | 50 | [go](#mc-debugmaterialmode-emission-l50) |
| Macro | `DEBUGMATERIALMODE_NORMAL_WORLD_SPACE` | 51 | [go](#mc-debugmaterialmode-normal-world-space-l51) |
| Macro | `DEBUGMATERIALMODE_NORMAL_TANGENT_SPACE` | 52 | [go](#mc-debugmaterialmode-normal-tangent-space-l52) |
| Macro | `DEBUGMATERIALMODE_LIGHTING_COMPLEXITY` | 53 | [go](#mc-debugmaterialmode-lighting-complexity-l53) |
| Macro | `DEBUGMATERIALMODE_METALLIC` | 54 | [go](#mc-debugmaterialmode-metallic-l54) |
| Macro | `DEBUGMATERIALMODE_SPRITE_MASK` | 55 | [go](#mc-debugmaterialmode-sprite-mask-l55) |
| Macro | `DEBUGMATERIALMODE_RENDERING_LAYER_MASKS` | 56 | [go](#mc-debugmaterialmode-rendering-layer-masks-l56) |
| Macro | `DEBUGMATERIALVALIDATIONMODE_NONE` | 61 | [go](#mc-debugmaterialvalidationmode-none-l61) |
| Macro | `DEBUGMATERIALVALIDATIONMODE_ALBEDO` | 62 | [go](#mc-debugmaterialvalidationmode-albedo-l62) |
| Macro | `DEBUGMATERIALVALIDATIONMODE_METALLIC` | 63 | [go](#mc-debugmaterialvalidationmode-metallic-l63) |
| Macro | `DEBUGMIPINFOMODE_NONE` | 68 | [go](#mc-debugmipinfomode-none-l68) |
| Macro | `DEBUGMIPINFOMODE_MIP_STREAMING_PERFORMANCE` | 69 | [go](#mc-debugmipinfomode-mip-streaming-performance-l69) |
| Macro | `DEBUGMIPINFOMODE_MIP_STREAMING_STATUS` | 70 | [go](#mc-debugmipinfomode-mip-streaming-status-l70) |
| Macro | `DEBUGMIPINFOMODE_MIP_STREAMING_ACTIVITY` | 71 | [go](#mc-debugmipinfomode-mip-streaming-activity-l71) |
| Macro | `DEBUGMIPINFOMODE_MIP_STREAMING_PRIORITY` | 72 | [go](#mc-debugmipinfomode-mip-streaming-priority-l72) |
| Macro | `DEBUGMIPINFOMODE_MIP_COUNT` | 73 | [go](#mc-debugmipinfomode-mip-count-l73) |
| Macro | `DEBUGMIPINFOMODE_MIP_RATIO` | 74 | [go](#mc-debugmipinfomode-mip-ratio-l74) |
| Macro | `DEBUGMIPMAPMODETERRAINTEXTURE_CONTROL` | 79 | [go](#mc-debugmipmapmodeterraintexture-control-l79) |
| Macro | `DEBUGMIPMAPMODETERRAINTEXTURE_LAYER0` | 80 | [go](#mc-debugmipmapmodeterraintexture-layer0-l80) |
| Macro | `DEBUGMIPMAPMODETERRAINTEXTURE_LAYER1` | 81 | [go](#mc-debugmipmapmodeterraintexture-layer1-l81) |
| Macro | `DEBUGMIPMAPMODETERRAINTEXTURE_LAYER2` | 82 | [go](#mc-debugmipmapmodeterraintexture-layer2-l82) |
| Macro | `DEBUGMIPMAPMODETERRAINTEXTURE_LAYER3` | 83 | [go](#mc-debugmipmapmodeterraintexture-layer3-l83) |
| Macro | `DEBUGMIPMAPSTATUSMODE_MATERIAL` | 88 | [go](#mc-debugmipmapstatusmode-material-l88) |
| Macro | `DEBUGMIPMAPSTATUSMODE_TEXTURE` | 89 | [go](#mc-debugmipmapstatusmode-texture-l89) |
| Macro | `DEBUGPOSTPROCESSINGMODE_DISABLED` | 94 | [go](#mc-debugpostprocessingmode-disabled-l94) |
| Macro | `DEBUGPOSTPROCESSINGMODE_AUTO` | 95 | [go](#mc-debugpostprocessingmode-auto-l95) |
| Macro | `DEBUGPOSTPROCESSINGMODE_ENABLED` | 96 | [go](#mc-debugpostprocessingmode-enabled-l96) |
| Macro | `DEBUGSCENEOVERRIDEMODE_NONE` | 101 | [go](#mc-debugsceneoverridemode-none-l101) |
| Macro | `DEBUGSCENEOVERRIDEMODE_OVERDRAW` | 102 | [go](#mc-debugsceneoverridemode-overdraw-l102) |
| Macro | `DEBUGSCENEOVERRIDEMODE_WIREFRAME` | 103 | [go](#mc-debugsceneoverridemode-wireframe-l103) |
| Macro | `DEBUGSCENEOVERRIDEMODE_SOLID_WIREFRAME` | 104 | [go](#mc-debugsceneoverridemode-solid-wireframe-l104) |
| Macro | `DEBUGSCENEOVERRIDEMODE_SHADED_WIREFRAME` | 105 | [go](#mc-debugsceneoverridemode-shaded-wireframe-l105) |
| Macro | `DEBUGVALIDATIONMODE_NONE` | 110 | [go](#mc-debugvalidationmode-none-l110) |
| Macro | `DEBUGVALIDATIONMODE_HIGHLIGHT_NAN_INF_NEGATIVE` | 111 | [go](#mc-debugvalidationmode-highlight-nan-inf-negative-l111) |
| Macro | `DEBUGVALIDATIONMODE_HIGHLIGHT_OUTSIDE_OF_RANGE` | 112 | [go](#mc-debugvalidationmode-highlight-outside-of-range-l112) |
| Macro | `DEBUGVERTEXATTRIBUTEMODE_NONE` | 117 | [go](#mc-debugvertexattributemode-none-l117) |
| Macro | `DEBUGVERTEXATTRIBUTEMODE_TEXCOORD0` | 118 | [go](#mc-debugvertexattributemode-texcoord0-l118) |
| Macro | `DEBUGVERTEXATTRIBUTEMODE_TEXCOORD1` | 119 | [go](#mc-debugvertexattributemode-texcoord1-l119) |
| Macro | `DEBUGVERTEXATTRIBUTEMODE_TEXCOORD2` | 120 | [go](#mc-debugvertexattributemode-texcoord2-l120) |
| Macro | `DEBUGVERTEXATTRIBUTEMODE_TEXCOORD3` | 121 | [go](#mc-debugvertexattributemode-texcoord3-l121) |
| Macro | `DEBUGVERTEXATTRIBUTEMODE_TEXCOORD4` | 122 | [go](#mc-debugvertexattributemode-texcoord4-l122) |
| Macro | `DEBUGVERTEXATTRIBUTEMODE_TEXCOORD5` | 123 | [go](#mc-debugvertexattributemode-texcoord5-l123) |
| Macro | `DEBUGVERTEXATTRIBUTEMODE_TEXCOORD6` | 124 | [go](#mc-debugvertexattributemode-texcoord6-l124) |
| Macro | `DEBUGVERTEXATTRIBUTEMODE_TEXCOORD7` | 125 | [go](#mc-debugvertexattributemode-texcoord7-l125) |
| Macro | `DEBUGVERTEXATTRIBUTEMODE_COLOR` | 126 | [go](#mc-debugvertexattributemode-color-l126) |
| Macro | `DEBUGVERTEXATTRIBUTEMODE_TANGENT` | 127 | [go](#mc-debugvertexattributemode-tangent-l127) |
| Macro | `DEBUGVERTEXATTRIBUTEMODE_NORMAL` | 128 | [go](#mc-debugvertexattributemode-normal-l128) |
| Macro | `HDRDEBUGMODE_NONE` | 133 | [go](#mc-hdrdebugmode-none-l133) |
| Macro | `HDRDEBUGMODE_GAMUT_VIEW` | 134 | [go](#mc-hdrdebugmode-gamut-view-l134) |
| Macro | `HDRDEBUGMODE_GAMUT_CLIP` | 135 | [go](#mc-hdrdebugmode-gamut-clip-l135) |
| Macro | `HDRDEBUGMODE_VALUES_ABOVE_PAPER_WHITE` | 136 | [go](#mc-hdrdebugmode-values-above-paper-white-l136) |
| Macro | `PIXELVALIDATIONCHANNELS_RGB` | 141 | [go](#mc-pixelvalidationchannels-rgb-l141) |
| Macro | `PIXELVALIDATIONCHANNELS_R` | 142 | [go](#mc-pixelvalidationchannels-r-l142) |
| Macro | `PIXELVALIDATIONCHANNELS_G` | 143 | [go](#mc-pixelvalidationchannels-g-l143) |
| Macro | `PIXELVALIDATIONCHANNELS_B` | 144 | [go](#mc-pixelvalidationchannels-b-l144) |
| Macro | `PIXELVALIDATIONCHANNELS_A` | 145 | [go](#mc-pixelvalidationchannels-a-l145) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/Debug/DebugViewEnums.cs.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/Debug/DebugViewEnums.cs.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-debugviewenums-cs-hlsl-l6"></a>
<a id="mc-debugfullscreenmode-none-l10"></a>
<a id="mc-debugfullscreenmode-depth-l11"></a>
<a id="mc-debugfullscreenmode-motion-vector-l12"></a>
<a id="mc-debugfullscreenmode-additional-lights-shadow-map-l13"></a>
<a id="mc-debugfullscreenmode-main-light-shadow-map-l14"></a>
<a id="mc-debugfullscreenmode-additional-lights-cookie-atlas-l15"></a>
<a id="mc-debugfullscreenmode-reflection-probe-atlas-l16"></a>
<a id="mc-debugfullscreenmode-stp-l17"></a>
<a id="mc-debuglightingfeatureflags-none-l22"></a>
<a id="mc-debuglightingfeatureflags-global-illumination-l23"></a>
<a id="mc-debuglightingfeatureflags-main-light-l24"></a>
<a id="mc-debuglightingfeatureflags-additional-lights-l25"></a>
<a id="mc-debuglightingfeatureflags-vertex-lighting-l26"></a>
<a id="mc-debuglightingfeatureflags-emission-l27"></a>
<a id="mc-debuglightingfeatureflags-ambient-occlusion-l28"></a>
<a id="mc-debuglightingmode-none-l33"></a>
<a id="mc-debuglightingmode-shadow-cascades-l34"></a>
<a id="mc-debuglightingmode-lighting-without-normal-maps-l35"></a>
<a id="mc-debuglightingmode-lighting-with-normal-maps-l36"></a>
<a id="mc-debuglightingmode-reflections-l37"></a>
<a id="mc-debuglightingmode-reflections-with-smoothness-l38"></a>
<a id="mc-debuglightingmode-global-illumination-l39"></a>
<a id="mc-debugmaterialmode-none-l44"></a>
<a id="mc-debugmaterialmode-albedo-l45"></a>
<a id="mc-debugmaterialmode-specular-l46"></a>
<a id="mc-debugmaterialmode-alpha-l47"></a>
<a id="mc-debugmaterialmode-smoothness-l48"></a>
<a id="mc-debugmaterialmode-ambient-occlusion-l49"></a>
<a id="mc-debugmaterialmode-emission-l50"></a>
<a id="mc-debugmaterialmode-normal-world-space-l51"></a>
<a id="mc-debugmaterialmode-normal-tangent-space-l52"></a>
<a id="mc-debugmaterialmode-lighting-complexity-l53"></a>
<a id="mc-debugmaterialmode-metallic-l54"></a>
<a id="mc-debugmaterialmode-sprite-mask-l55"></a>
<a id="mc-debugmaterialmode-rendering-layer-masks-l56"></a>
<a id="mc-debugmaterialvalidationmode-none-l61"></a>
<a id="mc-debugmaterialvalidationmode-albedo-l62"></a>
<a id="mc-debugmaterialvalidationmode-metallic-l63"></a>
<a id="mc-debugmipinfomode-none-l68"></a>
<a id="mc-debugmipinfomode-mip-streaming-performance-l69"></a>
<a id="mc-debugmipinfomode-mip-streaming-status-l70"></a>
<a id="mc-debugmipinfomode-mip-streaming-activity-l71"></a>
<a id="mc-debugmipinfomode-mip-streaming-priority-l72"></a>
<a id="mc-debugmipinfomode-mip-count-l73"></a>
<a id="mc-debugmipinfomode-mip-ratio-l74"></a>
<a id="mc-debugmipmapmodeterraintexture-control-l79"></a>
<a id="mc-debugmipmapmodeterraintexture-layer0-l80"></a>
<a id="mc-debugmipmapmodeterraintexture-layer1-l81"></a>
<a id="mc-debugmipmapmodeterraintexture-layer2-l82"></a>
<a id="mc-debugmipmapmodeterraintexture-layer3-l83"></a>
<a id="mc-debugmipmapstatusmode-material-l88"></a>
<a id="mc-debugmipmapstatusmode-texture-l89"></a>
<a id="mc-debugpostprocessingmode-disabled-l94"></a>
<a id="mc-debugpostprocessingmode-auto-l95"></a>
<a id="mc-debugpostprocessingmode-enabled-l96"></a>
<a id="mc-debugsceneoverridemode-none-l101"></a>
<a id="mc-debugsceneoverridemode-overdraw-l102"></a>
<a id="mc-debugsceneoverridemode-wireframe-l103"></a>
<a id="mc-debugsceneoverridemode-solid-wireframe-l104"></a>
<a id="mc-debugsceneoverridemode-shaded-wireframe-l105"></a>
<a id="mc-debugvalidationmode-none-l110"></a>
<a id="mc-debugvalidationmode-highlight-nan-inf-negative-l111"></a>
<a id="mc-debugvalidationmode-highlight-outside-of-range-l112"></a>
<a id="mc-debugvertexattributemode-none-l117"></a>
<a id="mc-debugvertexattributemode-texcoord0-l118"></a>
<a id="mc-debugvertexattributemode-texcoord1-l119"></a>
<a id="mc-debugvertexattributemode-texcoord2-l120"></a>
<a id="mc-debugvertexattributemode-texcoord3-l121"></a>
<a id="mc-debugvertexattributemode-texcoord4-l122"></a>
<a id="mc-debugvertexattributemode-texcoord5-l123"></a>
<a id="mc-debugvertexattributemode-texcoord6-l124"></a>
<a id="mc-debugvertexattributemode-texcoord7-l125"></a>
<a id="mc-debugvertexattributemode-color-l126"></a>
<a id="mc-debugvertexattributemode-tangent-l127"></a>
<a id="mc-debugvertexattributemode-normal-l128"></a>
<a id="mc-hdrdebugmode-none-l133"></a>
<a id="mc-hdrdebugmode-gamut-view-l134"></a>
<a id="mc-hdrdebugmode-gamut-clip-l135"></a>
<a id="mc-hdrdebugmode-values-above-paper-white-l136"></a>
<a id="mc-pixelvalidationchannels-rgb-l141"></a>
<a id="mc-pixelvalidationchannels-r-l142"></a>
<a id="mc-pixelvalidationchannels-g-l143"></a>
<a id="mc-pixelvalidationchannels-b-l144"></a>
<a id="mc-pixelvalidationchannels-a-l145"></a>
</div>
