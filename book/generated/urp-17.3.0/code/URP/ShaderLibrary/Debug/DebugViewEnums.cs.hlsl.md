---
title: "(Generated Code) <URP>/ShaderLibrary/Debug/DebugViewEnums.cs.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/Debug/DebugViewEnums.cs.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 148
- 파일 인덱스: [code/index.md](../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../xref/lit-key-symbols.md)

## Symbol Anchors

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

## Definitions

<a id="mc-debugviewenums-cs-hlsl-l6"></a>
### Macro: `DEBUGVIEWENUMS_CS_HLSL`

- line: 6
- snippet: `#define DEBUGVIEWENUMS_CS_HLSL`

<a id="mc-debugfullscreenmode-none-l10"></a>
### Macro: `DEBUGFULLSCREENMODE_NONE`

- line: 10
- snippet: `#define DEBUGFULLSCREENMODE_NONE (0)`

<a id="mc-debugfullscreenmode-depth-l11"></a>
### Macro: `DEBUGFULLSCREENMODE_DEPTH`

- line: 11
- snippet: `#define DEBUGFULLSCREENMODE_DEPTH (1)`

<a id="mc-debugfullscreenmode-motion-vector-l12"></a>
### Macro: `DEBUGFULLSCREENMODE_MOTION_VECTOR`

- line: 12
- snippet: `#define DEBUGFULLSCREENMODE_MOTION_VECTOR (2)`

<a id="mc-debugfullscreenmode-additional-lights-shadow-map-l13"></a>
### Macro: `DEBUGFULLSCREENMODE_ADDITIONAL_LIGHTS_SHADOW_MAP`

- line: 13
- snippet: `#define DEBUGFULLSCREENMODE_ADDITIONAL_LIGHTS_SHADOW_MAP (3)`

<a id="mc-debugfullscreenmode-main-light-shadow-map-l14"></a>
### Macro: `DEBUGFULLSCREENMODE_MAIN_LIGHT_SHADOW_MAP`

- line: 14
- snippet: `#define DEBUGFULLSCREENMODE_MAIN_LIGHT_SHADOW_MAP (4)`

<a id="mc-debugfullscreenmode-additional-lights-cookie-atlas-l15"></a>
### Macro: `DEBUGFULLSCREENMODE_ADDITIONAL_LIGHTS_COOKIE_ATLAS`

- line: 15
- snippet: `#define DEBUGFULLSCREENMODE_ADDITIONAL_LIGHTS_COOKIE_ATLAS (5)`

<a id="mc-debugfullscreenmode-reflection-probe-atlas-l16"></a>
### Macro: `DEBUGFULLSCREENMODE_REFLECTION_PROBE_ATLAS`

- line: 16
- snippet: `#define DEBUGFULLSCREENMODE_REFLECTION_PROBE_ATLAS (6)`

<a id="mc-debugfullscreenmode-stp-l17"></a>
### Macro: `DEBUGFULLSCREENMODE_STP`

- line: 17
- snippet: `#define DEBUGFULLSCREENMODE_STP (7)`

<a id="mc-debuglightingfeatureflags-none-l22"></a>
### Macro: `DEBUGLIGHTINGFEATUREFLAGS_NONE`

- line: 22
- snippet: `#define DEBUGLIGHTINGFEATUREFLAGS_NONE (0)`

<a id="mc-debuglightingfeatureflags-global-illumination-l23"></a>
### Macro: `DEBUGLIGHTINGFEATUREFLAGS_GLOBAL_ILLUMINATION`

- line: 23
- snippet: `#define DEBUGLIGHTINGFEATUREFLAGS_GLOBAL_ILLUMINATION (1)`

<a id="mc-debuglightingfeatureflags-main-light-l24"></a>
### Macro: `DEBUGLIGHTINGFEATUREFLAGS_MAIN_LIGHT`

- line: 24
- snippet: `#define DEBUGLIGHTINGFEATUREFLAGS_MAIN_LIGHT (2)`

<a id="mc-debuglightingfeatureflags-additional-lights-l25"></a>
### Macro: `DEBUGLIGHTINGFEATUREFLAGS_ADDITIONAL_LIGHTS`

- line: 25
- snippet: `#define DEBUGLIGHTINGFEATUREFLAGS_ADDITIONAL_LIGHTS (4)`

<a id="mc-debuglightingfeatureflags-vertex-lighting-l26"></a>
### Macro: `DEBUGLIGHTINGFEATUREFLAGS_VERTEX_LIGHTING`

- line: 26
- snippet: `#define DEBUGLIGHTINGFEATUREFLAGS_VERTEX_LIGHTING (8)`

<a id="mc-debuglightingfeatureflags-emission-l27"></a>
### Macro: `DEBUGLIGHTINGFEATUREFLAGS_EMISSION`

- line: 27
- snippet: `#define DEBUGLIGHTINGFEATUREFLAGS_EMISSION (16)`

<a id="mc-debuglightingfeatureflags-ambient-occlusion-l28"></a>
### Macro: `DEBUGLIGHTINGFEATUREFLAGS_AMBIENT_OCCLUSION`

- line: 28
- snippet: `#define DEBUGLIGHTINGFEATUREFLAGS_AMBIENT_OCCLUSION (32)`

<a id="mc-debuglightingmode-none-l33"></a>
### Macro: `DEBUGLIGHTINGMODE_NONE`

- line: 33
- snippet: `#define DEBUGLIGHTINGMODE_NONE (0)`

<a id="mc-debuglightingmode-shadow-cascades-l34"></a>
### Macro: `DEBUGLIGHTINGMODE_SHADOW_CASCADES`

- line: 34
- snippet: `#define DEBUGLIGHTINGMODE_SHADOW_CASCADES (1)`

<a id="mc-debuglightingmode-lighting-without-normal-maps-l35"></a>
### Macro: `DEBUGLIGHTINGMODE_LIGHTING_WITHOUT_NORMAL_MAPS`

- line: 35
- snippet: `#define DEBUGLIGHTINGMODE_LIGHTING_WITHOUT_NORMAL_MAPS (2)`

<a id="mc-debuglightingmode-lighting-with-normal-maps-l36"></a>
### Macro: `DEBUGLIGHTINGMODE_LIGHTING_WITH_NORMAL_MAPS`

- line: 36
- snippet: `#define DEBUGLIGHTINGMODE_LIGHTING_WITH_NORMAL_MAPS (3)`

<a id="mc-debuglightingmode-reflections-l37"></a>
### Macro: `DEBUGLIGHTINGMODE_REFLECTIONS`

- line: 37
- snippet: `#define DEBUGLIGHTINGMODE_REFLECTIONS (4)`

<a id="mc-debuglightingmode-reflections-with-smoothness-l38"></a>
### Macro: `DEBUGLIGHTINGMODE_REFLECTIONS_WITH_SMOOTHNESS`

- line: 38
- snippet: `#define DEBUGLIGHTINGMODE_REFLECTIONS_WITH_SMOOTHNESS (5)`

<a id="mc-debuglightingmode-global-illumination-l39"></a>
### Macro: `DEBUGLIGHTINGMODE_GLOBAL_ILLUMINATION`

- line: 39
- snippet: `#define DEBUGLIGHTINGMODE_GLOBAL_ILLUMINATION (6)`

<a id="mc-debugmaterialmode-none-l44"></a>
### Macro: `DEBUGMATERIALMODE_NONE`

- line: 44
- snippet: `#define DEBUGMATERIALMODE_NONE (0)`

<a id="mc-debugmaterialmode-albedo-l45"></a>
### Macro: `DEBUGMATERIALMODE_ALBEDO`

- line: 45
- snippet: `#define DEBUGMATERIALMODE_ALBEDO (1)`

<a id="mc-debugmaterialmode-specular-l46"></a>
### Macro: `DEBUGMATERIALMODE_SPECULAR`

- line: 46
- snippet: `#define DEBUGMATERIALMODE_SPECULAR (2)`

<a id="mc-debugmaterialmode-alpha-l47"></a>
### Macro: `DEBUGMATERIALMODE_ALPHA`

- line: 47
- snippet: `#define DEBUGMATERIALMODE_ALPHA (3)`

<a id="mc-debugmaterialmode-smoothness-l48"></a>
### Macro: `DEBUGMATERIALMODE_SMOOTHNESS`

- line: 48
- snippet: `#define DEBUGMATERIALMODE_SMOOTHNESS (4)`

<a id="mc-debugmaterialmode-ambient-occlusion-l49"></a>
### Macro: `DEBUGMATERIALMODE_AMBIENT_OCCLUSION`

- line: 49
- snippet: `#define DEBUGMATERIALMODE_AMBIENT_OCCLUSION (5)`

<a id="mc-debugmaterialmode-emission-l50"></a>
### Macro: `DEBUGMATERIALMODE_EMISSION`

- line: 50
- snippet: `#define DEBUGMATERIALMODE_EMISSION (6)`

<a id="mc-debugmaterialmode-normal-world-space-l51"></a>
### Macro: `DEBUGMATERIALMODE_NORMAL_WORLD_SPACE`

- line: 51
- snippet: `#define DEBUGMATERIALMODE_NORMAL_WORLD_SPACE (7)`

<a id="mc-debugmaterialmode-normal-tangent-space-l52"></a>
### Macro: `DEBUGMATERIALMODE_NORMAL_TANGENT_SPACE`

- line: 52
- snippet: `#define DEBUGMATERIALMODE_NORMAL_TANGENT_SPACE (8)`

<a id="mc-debugmaterialmode-lighting-complexity-l53"></a>
### Macro: `DEBUGMATERIALMODE_LIGHTING_COMPLEXITY`

- line: 53
- snippet: `#define DEBUGMATERIALMODE_LIGHTING_COMPLEXITY (9)`

<a id="mc-debugmaterialmode-metallic-l54"></a>
### Macro: `DEBUGMATERIALMODE_METALLIC`

- line: 54
- snippet: `#define DEBUGMATERIALMODE_METALLIC (10)`

<a id="mc-debugmaterialmode-sprite-mask-l55"></a>
### Macro: `DEBUGMATERIALMODE_SPRITE_MASK`

- line: 55
- snippet: `#define DEBUGMATERIALMODE_SPRITE_MASK (11)`

<a id="mc-debugmaterialmode-rendering-layer-masks-l56"></a>
### Macro: `DEBUGMATERIALMODE_RENDERING_LAYER_MASKS`

- line: 56
- snippet: `#define DEBUGMATERIALMODE_RENDERING_LAYER_MASKS (12)`

<a id="mc-debugmaterialvalidationmode-none-l61"></a>
### Macro: `DEBUGMATERIALVALIDATIONMODE_NONE`

- line: 61
- snippet: `#define DEBUGMATERIALVALIDATIONMODE_NONE (0)`

<a id="mc-debugmaterialvalidationmode-albedo-l62"></a>
### Macro: `DEBUGMATERIALVALIDATIONMODE_ALBEDO`

- line: 62
- snippet: `#define DEBUGMATERIALVALIDATIONMODE_ALBEDO (1)`

<a id="mc-debugmaterialvalidationmode-metallic-l63"></a>
### Macro: `DEBUGMATERIALVALIDATIONMODE_METALLIC`

- line: 63
- snippet: `#define DEBUGMATERIALVALIDATIONMODE_METALLIC (2)`

<a id="mc-debugmipinfomode-none-l68"></a>
### Macro: `DEBUGMIPINFOMODE_NONE`

- line: 68
- snippet: `#define DEBUGMIPINFOMODE_NONE (0)`

<a id="mc-debugmipinfomode-mip-streaming-performance-l69"></a>
### Macro: `DEBUGMIPINFOMODE_MIP_STREAMING_PERFORMANCE`

- line: 69
- snippet: `#define DEBUGMIPINFOMODE_MIP_STREAMING_PERFORMANCE (1)`

<a id="mc-debugmipinfomode-mip-streaming-status-l70"></a>
### Macro: `DEBUGMIPINFOMODE_MIP_STREAMING_STATUS`

- line: 70
- snippet: `#define DEBUGMIPINFOMODE_MIP_STREAMING_STATUS (2)`

<a id="mc-debugmipinfomode-mip-streaming-activity-l71"></a>
### Macro: `DEBUGMIPINFOMODE_MIP_STREAMING_ACTIVITY`

- line: 71
- snippet: `#define DEBUGMIPINFOMODE_MIP_STREAMING_ACTIVITY (3)`

<a id="mc-debugmipinfomode-mip-streaming-priority-l72"></a>
### Macro: `DEBUGMIPINFOMODE_MIP_STREAMING_PRIORITY`

- line: 72
- snippet: `#define DEBUGMIPINFOMODE_MIP_STREAMING_PRIORITY (4)`

<a id="mc-debugmipinfomode-mip-count-l73"></a>
### Macro: `DEBUGMIPINFOMODE_MIP_COUNT`

- line: 73
- snippet: `#define DEBUGMIPINFOMODE_MIP_COUNT (5)`

<a id="mc-debugmipinfomode-mip-ratio-l74"></a>
### Macro: `DEBUGMIPINFOMODE_MIP_RATIO`

- line: 74
- snippet: `#define DEBUGMIPINFOMODE_MIP_RATIO (6)`

<a id="mc-debugmipmapmodeterraintexture-control-l79"></a>
### Macro: `DEBUGMIPMAPMODETERRAINTEXTURE_CONTROL`

- line: 79
- snippet: `#define DEBUGMIPMAPMODETERRAINTEXTURE_CONTROL (0)`

<a id="mc-debugmipmapmodeterraintexture-layer0-l80"></a>
### Macro: `DEBUGMIPMAPMODETERRAINTEXTURE_LAYER0`

- line: 80
- snippet: `#define DEBUGMIPMAPMODETERRAINTEXTURE_LAYER0 (1)`

<a id="mc-debugmipmapmodeterraintexture-layer1-l81"></a>
### Macro: `DEBUGMIPMAPMODETERRAINTEXTURE_LAYER1`

- line: 81
- snippet: `#define DEBUGMIPMAPMODETERRAINTEXTURE_LAYER1 (2)`

<a id="mc-debugmipmapmodeterraintexture-layer2-l82"></a>
### Macro: `DEBUGMIPMAPMODETERRAINTEXTURE_LAYER2`

- line: 82
- snippet: `#define DEBUGMIPMAPMODETERRAINTEXTURE_LAYER2 (3)`

<a id="mc-debugmipmapmodeterraintexture-layer3-l83"></a>
### Macro: `DEBUGMIPMAPMODETERRAINTEXTURE_LAYER3`

- line: 83
- snippet: `#define DEBUGMIPMAPMODETERRAINTEXTURE_LAYER3 (4)`

<a id="mc-debugmipmapstatusmode-material-l88"></a>
### Macro: `DEBUGMIPMAPSTATUSMODE_MATERIAL`

- line: 88
- snippet: `#define DEBUGMIPMAPSTATUSMODE_MATERIAL (0)`

<a id="mc-debugmipmapstatusmode-texture-l89"></a>
### Macro: `DEBUGMIPMAPSTATUSMODE_TEXTURE`

- line: 89
- snippet: `#define DEBUGMIPMAPSTATUSMODE_TEXTURE (1)`

<a id="mc-debugpostprocessingmode-disabled-l94"></a>
### Macro: `DEBUGPOSTPROCESSINGMODE_DISABLED`

- line: 94
- snippet: `#define DEBUGPOSTPROCESSINGMODE_DISABLED (0)`

<a id="mc-debugpostprocessingmode-auto-l95"></a>
### Macro: `DEBUGPOSTPROCESSINGMODE_AUTO`

- line: 95
- snippet: `#define DEBUGPOSTPROCESSINGMODE_AUTO (1)`

<a id="mc-debugpostprocessingmode-enabled-l96"></a>
### Macro: `DEBUGPOSTPROCESSINGMODE_ENABLED`

- line: 96
- snippet: `#define DEBUGPOSTPROCESSINGMODE_ENABLED (2)`

<a id="mc-debugsceneoverridemode-none-l101"></a>
### Macro: `DEBUGSCENEOVERRIDEMODE_NONE`

- line: 101
- snippet: `#define DEBUGSCENEOVERRIDEMODE_NONE (0)`

<a id="mc-debugsceneoverridemode-overdraw-l102"></a>
### Macro: `DEBUGSCENEOVERRIDEMODE_OVERDRAW`

- line: 102
- snippet: `#define DEBUGSCENEOVERRIDEMODE_OVERDRAW (1)`

<a id="mc-debugsceneoverridemode-wireframe-l103"></a>
### Macro: `DEBUGSCENEOVERRIDEMODE_WIREFRAME`

- line: 103
- snippet: `#define DEBUGSCENEOVERRIDEMODE_WIREFRAME (2)`

<a id="mc-debugsceneoverridemode-solid-wireframe-l104"></a>
### Macro: `DEBUGSCENEOVERRIDEMODE_SOLID_WIREFRAME`

- line: 104
- snippet: `#define DEBUGSCENEOVERRIDEMODE_SOLID_WIREFRAME (3)`

<a id="mc-debugsceneoverridemode-shaded-wireframe-l105"></a>
### Macro: `DEBUGSCENEOVERRIDEMODE_SHADED_WIREFRAME`

- line: 105
- snippet: `#define DEBUGSCENEOVERRIDEMODE_SHADED_WIREFRAME (4)`

<a id="mc-debugvalidationmode-none-l110"></a>
### Macro: `DEBUGVALIDATIONMODE_NONE`

- line: 110
- snippet: `#define DEBUGVALIDATIONMODE_NONE (0)`

<a id="mc-debugvalidationmode-highlight-nan-inf-negative-l111"></a>
### Macro: `DEBUGVALIDATIONMODE_HIGHLIGHT_NAN_INF_NEGATIVE`

- line: 111
- snippet: `#define DEBUGVALIDATIONMODE_HIGHLIGHT_NAN_INF_NEGATIVE (1)`

<a id="mc-debugvalidationmode-highlight-outside-of-range-l112"></a>
### Macro: `DEBUGVALIDATIONMODE_HIGHLIGHT_OUTSIDE_OF_RANGE`

- line: 112
- snippet: `#define DEBUGVALIDATIONMODE_HIGHLIGHT_OUTSIDE_OF_RANGE (2)`

<a id="mc-debugvertexattributemode-none-l117"></a>
### Macro: `DEBUGVERTEXATTRIBUTEMODE_NONE`

- line: 117
- snippet: `#define DEBUGVERTEXATTRIBUTEMODE_NONE (0)`

<a id="mc-debugvertexattributemode-texcoord0-l118"></a>
### Macro: `DEBUGVERTEXATTRIBUTEMODE_TEXCOORD0`

- line: 118
- snippet: `#define DEBUGVERTEXATTRIBUTEMODE_TEXCOORD0 (1)`

<a id="mc-debugvertexattributemode-texcoord1-l119"></a>
### Macro: `DEBUGVERTEXATTRIBUTEMODE_TEXCOORD1`

- line: 119
- snippet: `#define DEBUGVERTEXATTRIBUTEMODE_TEXCOORD1 (2)`

<a id="mc-debugvertexattributemode-texcoord2-l120"></a>
### Macro: `DEBUGVERTEXATTRIBUTEMODE_TEXCOORD2`

- line: 120
- snippet: `#define DEBUGVERTEXATTRIBUTEMODE_TEXCOORD2 (3)`

<a id="mc-debugvertexattributemode-texcoord3-l121"></a>
### Macro: `DEBUGVERTEXATTRIBUTEMODE_TEXCOORD3`

- line: 121
- snippet: `#define DEBUGVERTEXATTRIBUTEMODE_TEXCOORD3 (4)`

<a id="mc-debugvertexattributemode-texcoord4-l122"></a>
### Macro: `DEBUGVERTEXATTRIBUTEMODE_TEXCOORD4`

- line: 122
- snippet: `#define DEBUGVERTEXATTRIBUTEMODE_TEXCOORD4 (5)`

<a id="mc-debugvertexattributemode-texcoord5-l123"></a>
### Macro: `DEBUGVERTEXATTRIBUTEMODE_TEXCOORD5`

- line: 123
- snippet: `#define DEBUGVERTEXATTRIBUTEMODE_TEXCOORD5 (6)`

<a id="mc-debugvertexattributemode-texcoord6-l124"></a>
### Macro: `DEBUGVERTEXATTRIBUTEMODE_TEXCOORD6`

- line: 124
- snippet: `#define DEBUGVERTEXATTRIBUTEMODE_TEXCOORD6 (7)`

<a id="mc-debugvertexattributemode-texcoord7-l125"></a>
### Macro: `DEBUGVERTEXATTRIBUTEMODE_TEXCOORD7`

- line: 125
- snippet: `#define DEBUGVERTEXATTRIBUTEMODE_TEXCOORD7 (8)`

<a id="mc-debugvertexattributemode-color-l126"></a>
### Macro: `DEBUGVERTEXATTRIBUTEMODE_COLOR`

- line: 126
- snippet: `#define DEBUGVERTEXATTRIBUTEMODE_COLOR (9)`

<a id="mc-debugvertexattributemode-tangent-l127"></a>
### Macro: `DEBUGVERTEXATTRIBUTEMODE_TANGENT`

- line: 127
- snippet: `#define DEBUGVERTEXATTRIBUTEMODE_TANGENT (10)`

<a id="mc-debugvertexattributemode-normal-l128"></a>
### Macro: `DEBUGVERTEXATTRIBUTEMODE_NORMAL`

- line: 128
- snippet: `#define DEBUGVERTEXATTRIBUTEMODE_NORMAL (11)`

<a id="mc-hdrdebugmode-none-l133"></a>
### Macro: `HDRDEBUGMODE_NONE`

- line: 133
- snippet: `#define HDRDEBUGMODE_NONE (0)`

<a id="mc-hdrdebugmode-gamut-view-l134"></a>
### Macro: `HDRDEBUGMODE_GAMUT_VIEW`

- line: 134
- snippet: `#define HDRDEBUGMODE_GAMUT_VIEW (1)`

<a id="mc-hdrdebugmode-gamut-clip-l135"></a>
### Macro: `HDRDEBUGMODE_GAMUT_CLIP`

- line: 135
- snippet: `#define HDRDEBUGMODE_GAMUT_CLIP (2)`

<a id="mc-hdrdebugmode-values-above-paper-white-l136"></a>
### Macro: `HDRDEBUGMODE_VALUES_ABOVE_PAPER_WHITE`

- line: 136
- snippet: `#define HDRDEBUGMODE_VALUES_ABOVE_PAPER_WHITE (3)`

<a id="mc-pixelvalidationchannels-rgb-l141"></a>
### Macro: `PIXELVALIDATIONCHANNELS_RGB`

- line: 141
- snippet: `#define PIXELVALIDATIONCHANNELS_RGB (0)`

<a id="mc-pixelvalidationchannels-r-l142"></a>
### Macro: `PIXELVALIDATIONCHANNELS_R`

- line: 142
- snippet: `#define PIXELVALIDATIONCHANNELS_R (1)`

<a id="mc-pixelvalidationchannels-g-l143"></a>
### Macro: `PIXELVALIDATIONCHANNELS_G`

- line: 143
- snippet: `#define PIXELVALIDATIONCHANNELS_G (2)`

<a id="mc-pixelvalidationchannels-b-l144"></a>
### Macro: `PIXELVALIDATIONCHANNELS_B`

- line: 144
- snippet: `#define PIXELVALIDATIONCHANNELS_B (3)`

<a id="mc-pixelvalidationchannels-a-l145"></a>
### Macro: `PIXELVALIDATIONCHANNELS_A`

- line: 145
- snippet: `#define PIXELVALIDATIONCHANNELS_A (4)`

## Code

```hlsl
//
// This file was automatically generated. Please don't edit by hand. Execute Editor command [ Edit > Rendering > Generate Shader Includes ] instead
//

#ifndef DEBUGVIEWENUMS_CS_HLSL
#define DEBUGVIEWENUMS_CS_HLSL
//
// UnityEngine.Rendering.Universal.DebugFullScreenMode:  static fields
//
#define DEBUGFULLSCREENMODE_NONE (0)
#define DEBUGFULLSCREENMODE_DEPTH (1)
#define DEBUGFULLSCREENMODE_MOTION_VECTOR (2)
#define DEBUGFULLSCREENMODE_ADDITIONAL_LIGHTS_SHADOW_MAP (3)
#define DEBUGFULLSCREENMODE_MAIN_LIGHT_SHADOW_MAP (4)
#define DEBUGFULLSCREENMODE_ADDITIONAL_LIGHTS_COOKIE_ATLAS (5)
#define DEBUGFULLSCREENMODE_REFLECTION_PROBE_ATLAS (6)
#define DEBUGFULLSCREENMODE_STP (7)

//
// UnityEngine.Rendering.Universal.DebugLightingFeatureFlags:  static fields
//
#define DEBUGLIGHTINGFEATUREFLAGS_NONE (0)
#define DEBUGLIGHTINGFEATUREFLAGS_GLOBAL_ILLUMINATION (1)
#define DEBUGLIGHTINGFEATUREFLAGS_MAIN_LIGHT (2)
#define DEBUGLIGHTINGFEATUREFLAGS_ADDITIONAL_LIGHTS (4)
#define DEBUGLIGHTINGFEATUREFLAGS_VERTEX_LIGHTING (8)
#define DEBUGLIGHTINGFEATUREFLAGS_EMISSION (16)
#define DEBUGLIGHTINGFEATUREFLAGS_AMBIENT_OCCLUSION (32)

//
// UnityEngine.Rendering.Universal.DebugLightingMode:  static fields
//
#define DEBUGLIGHTINGMODE_NONE (0)
#define DEBUGLIGHTINGMODE_SHADOW_CASCADES (1)
#define DEBUGLIGHTINGMODE_LIGHTING_WITHOUT_NORMAL_MAPS (2)
#define DEBUGLIGHTINGMODE_LIGHTING_WITH_NORMAL_MAPS (3)
#define DEBUGLIGHTINGMODE_REFLECTIONS (4)
#define DEBUGLIGHTINGMODE_REFLECTIONS_WITH_SMOOTHNESS (5)
#define DEBUGLIGHTINGMODE_GLOBAL_ILLUMINATION (6)

//
// UnityEngine.Rendering.Universal.DebugMaterialMode:  static fields
//
#define DEBUGMATERIALMODE_NONE (0)
#define DEBUGMATERIALMODE_ALBEDO (1)
#define DEBUGMATERIALMODE_SPECULAR (2)
#define DEBUGMATERIALMODE_ALPHA (3)
#define DEBUGMATERIALMODE_SMOOTHNESS (4)
#define DEBUGMATERIALMODE_AMBIENT_OCCLUSION (5)
#define DEBUGMATERIALMODE_EMISSION (6)
#define DEBUGMATERIALMODE_NORMAL_WORLD_SPACE (7)
#define DEBUGMATERIALMODE_NORMAL_TANGENT_SPACE (8)
#define DEBUGMATERIALMODE_LIGHTING_COMPLEXITY (9)
#define DEBUGMATERIALMODE_METALLIC (10)
#define DEBUGMATERIALMODE_SPRITE_MASK (11)
#define DEBUGMATERIALMODE_RENDERING_LAYER_MASKS (12)

//
// UnityEngine.Rendering.Universal.DebugMaterialValidationMode:  static fields
//
#define DEBUGMATERIALVALIDATIONMODE_NONE (0)
#define DEBUGMATERIALVALIDATIONMODE_ALBEDO (1)
#define DEBUGMATERIALVALIDATIONMODE_METALLIC (2)

//
// UnityEngine.Rendering.Universal.DebugMipInfoMode:  static fields
//
#define DEBUGMIPINFOMODE_NONE (0)
#define DEBUGMIPINFOMODE_MIP_STREAMING_PERFORMANCE (1)
#define DEBUGMIPINFOMODE_MIP_STREAMING_STATUS (2)
#define DEBUGMIPINFOMODE_MIP_STREAMING_ACTIVITY (3)
#define DEBUGMIPINFOMODE_MIP_STREAMING_PRIORITY (4)
#define DEBUGMIPINFOMODE_MIP_COUNT (5)
#define DEBUGMIPINFOMODE_MIP_RATIO (6)

//
// UnityEngine.Rendering.Universal.DebugMipMapModeTerrainTexture:  static fields
//
#define DEBUGMIPMAPMODETERRAINTEXTURE_CONTROL (0)
#define DEBUGMIPMAPMODETERRAINTEXTURE_LAYER0 (1)
#define DEBUGMIPMAPMODETERRAINTEXTURE_LAYER1 (2)
#define DEBUGMIPMAPMODETERRAINTEXTURE_LAYER2 (3)
#define DEBUGMIPMAPMODETERRAINTEXTURE_LAYER3 (4)

//
// UnityEngine.Rendering.Universal.DebugMipMapStatusMode:  static fields
//
#define DEBUGMIPMAPSTATUSMODE_MATERIAL (0)
#define DEBUGMIPMAPSTATUSMODE_TEXTURE (1)

//
// UnityEngine.Rendering.Universal.DebugPostProcessingMode:  static fields
//
#define DEBUGPOSTPROCESSINGMODE_DISABLED (0)
#define DEBUGPOSTPROCESSINGMODE_AUTO (1)
#define DEBUGPOSTPROCESSINGMODE_ENABLED (2)

//
// UnityEngine.Rendering.Universal.DebugSceneOverrideMode:  static fields
//
#define DEBUGSCENEOVERRIDEMODE_NONE (0)
#define DEBUGSCENEOVERRIDEMODE_OVERDRAW (1)
#define DEBUGSCENEOVERRIDEMODE_WIREFRAME (2)
#define DEBUGSCENEOVERRIDEMODE_SOLID_WIREFRAME (3)
#define DEBUGSCENEOVERRIDEMODE_SHADED_WIREFRAME (4)

//
// UnityEngine.Rendering.Universal.DebugValidationMode:  static fields
//
#define DEBUGVALIDATIONMODE_NONE (0)
#define DEBUGVALIDATIONMODE_HIGHLIGHT_NAN_INF_NEGATIVE (1)
#define DEBUGVALIDATIONMODE_HIGHLIGHT_OUTSIDE_OF_RANGE (2)

//
// UnityEngine.Rendering.Universal.DebugVertexAttributeMode:  static fields
//
#define DEBUGVERTEXATTRIBUTEMODE_NONE (0)
#define DEBUGVERTEXATTRIBUTEMODE_TEXCOORD0 (1)
#define DEBUGVERTEXATTRIBUTEMODE_TEXCOORD1 (2)
#define DEBUGVERTEXATTRIBUTEMODE_TEXCOORD2 (3)
#define DEBUGVERTEXATTRIBUTEMODE_TEXCOORD3 (4)
#define DEBUGVERTEXATTRIBUTEMODE_TEXCOORD4 (5)
#define DEBUGVERTEXATTRIBUTEMODE_TEXCOORD5 (6)
#define DEBUGVERTEXATTRIBUTEMODE_TEXCOORD6 (7)
#define DEBUGVERTEXATTRIBUTEMODE_TEXCOORD7 (8)
#define DEBUGVERTEXATTRIBUTEMODE_COLOR (9)
#define DEBUGVERTEXATTRIBUTEMODE_TANGENT (10)
#define DEBUGVERTEXATTRIBUTEMODE_NORMAL (11)

//
// UnityEngine.Rendering.Universal.HDRDebugMode:  static fields
//
#define HDRDEBUGMODE_NONE (0)
#define HDRDEBUGMODE_GAMUT_VIEW (1)
#define HDRDEBUGMODE_GAMUT_CLIP (2)
#define HDRDEBUGMODE_VALUES_ABOVE_PAPER_WHITE (3)

//
// UnityEngine.Rendering.Universal.PixelValidationChannels:  static fields
//
#define PIXELVALIDATIONCHANNELS_RGB (0)
#define PIXELVALIDATIONCHANNELS_R (1)
#define PIXELVALIDATIONCHANNELS_G (2)
#define PIXELVALIDATIONCHANNELS_B (3)
#define PIXELVALIDATIONCHANNELS_A (4)


#endif
```
