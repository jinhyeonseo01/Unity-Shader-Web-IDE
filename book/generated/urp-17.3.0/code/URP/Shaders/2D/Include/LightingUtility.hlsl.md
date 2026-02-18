---
title: "(Generated Code) <URP>/Shaders/2D/Include/LightingUtility.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/2D/Include/LightingUtility.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 215
- 파일 인덱스: [code/index.md](../../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../../xref/lit-key-symbols.md)

## Symbol Anchors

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

## Definitions

<a id="mc-use-structured-buffer-for-light2d-data-l2"></a>
### Macro: `USE_STRUCTURED_BUFFER_FOR_LIGHT2D_DATA`

- line: 2
- snippet: `#define USE_STRUCTURED_BUFFER_FOR_LIGHT2D_DATA 0`

<a id="mc-normals-lighting-coords-l6"></a>
### Macro: `NORMALS_LIGHTING_COORDS`

- line: 6
- snippet: `#define NORMALS_LIGHTING_COORDS(TEXCOORDA, TEXCOORDB) \`

<a id="mc-transfer-normals-lighting-l10"></a>
### Macro: `TRANSFER_NORMALS_LIGHTING`

- line: 10
- snippet: `#define TRANSFER_NORMALS_LIGHTING(output, worldSpacePos, lightPosition, lightZDistance)\`

<a id="mc-apply-normals-lighting-l17"></a>
### Macro: `APPLY_NORMALS_LIGHTING`

- line: 17
- snippet: `#define APPLY_NORMALS_LIGHTING(input, lightColor, lightPosition, lightZDistance)\`

<a id="mc-normals-lighting-coords-l23"></a>
### Macro: `NORMALS_LIGHTING_COORDS`

- line: 23
- snippet: `#define NORMALS_LIGHTING_COORDS(TEXCOORDA, TEXCOORDB) \`

<a id="mc-transfer-normals-lighting-l27"></a>
### Macro: `TRANSFER_NORMALS_LIGHTING`

- line: 27
- snippet: `#define TRANSFER_NORMALS_LIGHTING(output, worldSpacePos, lightPosition, lightZDistance) \`

<a id="mc-apply-normals-lighting-l31"></a>
### Macro: `APPLY_NORMALS_LIGHTING`

- line: 31
- snippet: `#define APPLY_NORMALS_LIGHTING(input, lightColor, lightPosition, lightZDistance)\`

<a id="mc-normals-lighting-variables-l40"></a>
### Macro: `NORMALS_LIGHTING_VARIABLES`

- line: 40
- snippet: `#define NORMALS_LIGHTING_VARIABLES \`

<a id="mc-normals-lighting-coords-l44"></a>
### Macro: `NORMALS_LIGHTING_COORDS`

- line: 44
- snippet: `#define NORMALS_LIGHTING_COORDS(TEXCOORDA, TEXCOORDB)`

<a id="mc-normals-lighting-variables-l45"></a>
### Macro: `NORMALS_LIGHTING_VARIABLES`

- line: 45
- snippet: `#define NORMALS_LIGHTING_VARIABLES`

<a id="mc-transfer-normals-lighting-l46"></a>
### Macro: `TRANSFER_NORMALS_LIGHTING`

- line: 46
- snippet: `#define TRANSFER_NORMALS_LIGHTING(output, worldSpacePos, lightPosition, lightZDistance)`

<a id="mc-apply-normals-lighting-l47"></a>
### Macro: `APPLY_NORMALS_LIGHTING`

- line: 47
- snippet: `#define APPLY_NORMALS_LIGHTING(input, lightColor, lightPosition, lightZDistance)`

<a id="mc-shadow-coords-l50"></a>
### Macro: `SHADOW_COORDS`

- line: 50
- snippet: `#define SHADOW_COORDS(TEXCOORDA)\`

<a id="mc-shadow-variables-l53"></a>
### Macro: `SHADOW_VARIABLES`

- line: 53
- snippet: `#define SHADOW_VARIABLES\`

<a id="mc-apply-shadows-l58"></a>
### Macro: `APPLY_SHADOWS`

- line: 58
- snippet: `#define APPLY_SHADOWS(input, color, intensity)\`

<a id="mc-transfer-shadows-l66"></a>
### Macro: `TRANSFER_SHADOWS`

- line: 66
- snippet: `#define TRANSFER_SHADOWS(output)\`

<a id="mc-shape-light-l69"></a>
### Macro: `SHAPE_LIGHT`

- line: 69
- snippet: `#define SHAPE_LIGHT(index)\`

<a id="mc-use-default-light-type-l93"></a>
### Macro: `USE_DEFAULT_LIGHT_TYPE`

- line: 93
- snippet: `#define USE_DEFAULT_LIGHT_TYPE 1`

<a id="st-fragmentoutput-l96"></a>
### Struct: `FragmentOutput`

- line: 96
- snippet: `struct FragmentOutput`

<a id="fn-tofragmentoutput-l112"></a>
### Function: `ToFragmentOutput`

- line: 112
- snippet: `FragmentOutput ToFragmentOutput(half4 finalColor)`

<a id="mc-light-offset-l132"></a>
### Macro: `LIGHT_OFFSET`

- line: 132
- snippet: `#define LIGHT_OFFSET(TEXCOORD)\`

<a id="st-perlight2d-l146"></a>
### Struct: `PerLight2D`

- line: 146
- snippet: `struct PerLight2D`

<a id="mc-unity-light2d-data-l163"></a>
### Macro: `UNITY_LIGHT2D_DATA`

- line: 163
- snippet: `#define UNITY_LIGHT2D_DATA                  \`

<a id="fn-getperlight2d-l169"></a>
### Function: `GetPerLight2D`

- line: 169
- snippet: `PerLight2D GetPerLight2D(float4 color) \`

<a id="mc-l2d-invmatrix-l175"></a>
### Macro: `_L2D_INVMATRIX`

- line: 175
- snippet: `#define _L2D_INVMATRIX          light.InvMatrix`

<a id="mc-l2d-color-l176"></a>
### Macro: `_L2D_COLOR`

- line: 176
- snippet: `#define _L2D_COLOR              light.Color`

<a id="mc-l2d-position-l177"></a>
### Macro: `_L2D_POSITION`

- line: 177
- snippet: `#define _L2D_POSITION           light.Position`

<a id="mc-l2d-falloff-intensity-l178"></a>
### Macro: `_L2D_FALLOFF_INTENSITY`

- line: 178
- snippet: `#define _L2D_FALLOFF_INTENSITY  light.FalloffIntensity`

<a id="mc-l2d-falloff-distance-l179"></a>
### Macro: `_L2D_FALLOFF_DISTANCE`

- line: 179
- snippet: `#define _L2D_FALLOFF_DISTANCE   light.FalloffDistance`

<a id="mc-l2d-outer-angle-l180"></a>
### Macro: `_L2D_OUTER_ANGLE`

- line: 180
- snippet: `#define _L2D_OUTER_ANGLE        light.OuterAngle`

<a id="mc-l2d-inner-angle-l181"></a>
### Macro: `_L2D_INNER_ANGLE`

- line: 181
- snippet: `#define _L2D_INNER_ANGLE        light.InnerAngle`

<a id="mc-l2d-inner-radius-mult-l182"></a>
### Macro: `_L2D_INNER_RADIUS_MULT`

- line: 182
- snippet: `#define _L2D_INNER_RADIUS_MULT  light.InnerRadiusMult`

<a id="mc-l2d-volume-opacity-l183"></a>
### Macro: `_L2D_VOLUME_OPACITY`

- line: 183
- snippet: `#define _L2D_VOLUME_OPACITY     light.VolumeOpacity`

<a id="mc-l2d-shadow-intensity-l184"></a>
### Macro: `_L2D_SHADOW_INTENSITY`

- line: 184
- snippet: `#define _L2D_SHADOW_INTENSITY   light.ShadowIntensity`

<a id="mc-l2d-light-type-l185"></a>
### Macro: `_L2D_LIGHT_TYPE`

- line: 185
- snippet: `#define _L2D_LIGHT_TYPE         light.LightType`

<a id="mc-unity-light2d-data-l189"></a>
### Macro: `UNITY_LIGHT2D_DATA`

- line: 189
- snippet: `#define UNITY_LIGHT2D_DATA                  \`

<a id="mc-l2d-invmatrix-l203"></a>
### Macro: `_L2D_INVMATRIX`

- line: 203
- snippet: `#define _L2D_INVMATRIX          L2DInvMatrix`

<a id="mc-l2d-color-l204"></a>
### Macro: `_L2D_COLOR`

- line: 204
- snippet: `#define _L2D_COLOR              L2DColor`

<a id="mc-l2d-position-l205"></a>
### Macro: `_L2D_POSITION`

- line: 205
- snippet: `#define _L2D_POSITION           L2DPosition`

<a id="mc-l2d-falloff-intensity-l206"></a>
### Macro: `_L2D_FALLOFF_INTENSITY`

- line: 206
- snippet: `#define _L2D_FALLOFF_INTENSITY  L2DFalloffIntensity`

<a id="mc-l2d-falloff-distance-l207"></a>
### Macro: `_L2D_FALLOFF_DISTANCE`

- line: 207
- snippet: `#define _L2D_FALLOFF_DISTANCE   L2DFalloffDistance`

<a id="mc-l2d-outer-angle-l208"></a>
### Macro: `_L2D_OUTER_ANGLE`

- line: 208
- snippet: `#define _L2D_OUTER_ANGLE        L2DOuterAngle`

<a id="mc-l2d-inner-angle-l209"></a>
### Macro: `_L2D_INNER_ANGLE`

- line: 209
- snippet: `#define _L2D_INNER_ANGLE        L2DInnerAngle`

<a id="mc-l2d-inner-radius-mult-l210"></a>
### Macro: `_L2D_INNER_RADIUS_MULT`

- line: 210
- snippet: `#define _L2D_INNER_RADIUS_MULT  L2DInnerRadiusMult`

<a id="mc-l2d-volume-opacity-l211"></a>
### Macro: `_L2D_VOLUME_OPACITY`

- line: 211
- snippet: `#define _L2D_VOLUME_OPACITY     L2DVolumeOpacity`

<a id="mc-l2d-shadow-intensity-l212"></a>
### Macro: `_L2D_SHADOW_INTENSITY`

- line: 212
- snippet: `#define _L2D_SHADOW_INTENSITY   L2DShadowIntensity`

<a id="mc-l2d-light-type-l213"></a>
### Macro: `_L2D_LIGHT_TYPE`

- line: 213
- snippet: `#define _L2D_LIGHT_TYPE         L2DLightType`

## Code

```hlsl
// Must match: LightBatch.isBatchingSupported
#define USE_STRUCTURED_BUFFER_FOR_LIGHT2D_DATA 0

#if USE_NORMAL_MAP
    #if LIGHT_QUALITY_FAST
        #define NORMALS_LIGHTING_COORDS(TEXCOORDA, TEXCOORDB) \
            half4   lightDirection  : TEXCOORDA;\
            float2  screenUV   : TEXCOORDB;

        #define TRANSFER_NORMALS_LIGHTING(output, worldSpacePos, lightPosition, lightZDistance)\
            output.screenUV = ComputeNormalizedDeviceCoordinates(output.positionCS.xyz / output.positionCS.w);\
            half3 planeNormal = -GetViewForwardDir();\
            half3 projLightPos = lightPosition.xyz - (dot(lightPosition.xyz - worldSpacePos.xyz, planeNormal) - lightZDistance) * planeNormal;\
            output.lightDirection.xyz = projLightPos - worldSpacePos.xyz;\
            output.lightDirection.w = 0;

        #define APPLY_NORMALS_LIGHTING(input, lightColor, lightPosition, lightZDistance)\
            half4 normal = SAMPLE_TEXTURE2D(_NormalMap, sampler_NormalMap, input.screenUV);\
            half3 normalUnpacked = UnpackNormalRGBNoScale(normal);\
            half3 dirToLight = normalize(input.lightDirection.xyz);\
            lightColor = lightColor * saturate(dot(dirToLight, normalUnpacked));
    #else
        #define NORMALS_LIGHTING_COORDS(TEXCOORDA, TEXCOORDB) \
            half4   positionWS : TEXCOORDA;\
            float2  screenUV   : TEXCOORDB;

        #define TRANSFER_NORMALS_LIGHTING(output, worldSpacePos, lightPosition, lightZDistance) \
            output.screenUV = ComputeNormalizedDeviceCoordinates(output.positionCS.xyz / output.positionCS.w); \
            output.positionWS = worldSpacePos;

        #define APPLY_NORMALS_LIGHTING(input, lightColor, lightPosition, lightZDistance)\
            half4 normal = SAMPLE_TEXTURE2D(_NormalMap, sampler_NormalMap, input.screenUV);\
            half3 normalUnpacked = UnpackNormalRGBNoScale(normal);\
            half3 planeNormal = -GetViewForwardDir();\
            half3 projLightPos = lightPosition.xyz - (dot(lightPosition.xyz - input.positionWS.xyz, planeNormal) - lightZDistance) * planeNormal;\
            half3 dirToLight = normalize(projLightPos - input.positionWS.xyz);\
            lightColor = lightColor * saturate(dot(dirToLight, normalUnpacked));
    #endif

    #define NORMALS_LIGHTING_VARIABLES \
            TEXTURE2D(_NormalMap); \
            SAMPLER(sampler_NormalMap);
#else
    #define NORMALS_LIGHTING_COORDS(TEXCOORDA, TEXCOORDB)
    #define NORMALS_LIGHTING_VARIABLES
    #define TRANSFER_NORMALS_LIGHTING(output, worldSpacePos, lightPosition, lightZDistance)
    #define APPLY_NORMALS_LIGHTING(input, lightColor, lightPosition, lightZDistance)
#endif

#define SHADOW_COORDS(TEXCOORDA)\
    float2  shadowUV    : TEXCOORDA;

#define SHADOW_VARIABLES\
    TEXTURE2D(_ShadowTex);\
    SAMPLER(sampler_ShadowTex);

// Need to look at shadow caster to remove issue with shadows
#define APPLY_SHADOWS(input, color, intensity)\
    if(intensity < 1)\
    {\
        half4 shadowTex = SAMPLE_TEXTURE2D(_ShadowTex, sampler_ShadowTex, input.shadowUV); \
        half4 shadowIntensity = 1-max(shadowTex.r, shadowTex.g * 1-shadowTex.b);\
        color.rgb = (color.rgb * shadowIntensity.rgb) + (color.rgb * intensity*(1 - shadowIntensity.rgb));\
     }

#define TRANSFER_SHADOWS(output)\
    output.shadowUV = ComputeNormalizedDeviceCoordinates(output.positionCS.xyz / output.positionCS.w);

#define SHAPE_LIGHT(index)\
    TEXTURE2D(_ShapeLightTexture##index);\
    SAMPLER(sampler_ShapeLightTexture##index);\
    half2 _ShapeLightBlendFactors##index;\
    half4 _ShapeLightMaskFilter##index;\
    half4 _ShapeLightInvertedFilter##index;

#if USE_SHAPE_LIGHT_TYPE_0
    SHAPE_LIGHT(0)
#endif

#if USE_SHAPE_LIGHT_TYPE_1
    SHAPE_LIGHT(1)
#endif

#if USE_SHAPE_LIGHT_TYPE_2
    SHAPE_LIGHT(2)
#endif

#if USE_SHAPE_LIGHT_TYPE_3
    SHAPE_LIGHT(3)
#endif

#if !defined(USE_SHAPE_LIGHT_TYPE_0) && !defined(USE_SHAPE_LIGHT_TYPE_1) && !defined(USE_SHAPE_LIGHT_TYPE_2) && !defined(USE_SHAPE_LIGHT_TYPE_3)
#define USE_DEFAULT_LIGHT_TYPE 1
#endif

struct FragmentOutput
{
#if USE_SHAPE_LIGHT_TYPE_0 || USE_DEFAULT_LIGHT_TYPE
   half4 GLightBuffer0 : SV_Target0;
#endif
#if USE_SHAPE_LIGHT_TYPE_1
    half4 GLightBuffer1 : SV_Target1;
#endif
#if USE_SHAPE_LIGHT_TYPE_2
    half4 GLightBuffer2 : SV_Target2;
#endif
#if USE_SHAPE_LIGHT_TYPE_3
    half4 GLightBuffer3 : SV_Target3;
#endif
};

FragmentOutput ToFragmentOutput(half4 finalColor)
{
    FragmentOutput output;

    #if USE_SHAPE_LIGHT_TYPE_0 || USE_DEFAULT_LIGHT_TYPE
    output.GLightBuffer0 = finalColor;
    #endif
    #if USE_SHAPE_LIGHT_TYPE_1
    output.GLightBuffer1 = finalColor;
    #endif
    #if USE_SHAPE_LIGHT_TYPE_2
    output.GLightBuffer2 = finalColor;
    #endif
    #if USE_SHAPE_LIGHT_TYPE_3
    output.GLightBuffer3 = finalColor;
    #endif

    return output;
}

#define LIGHT_OFFSET(TEXCOORD)\
    float4 lightOffset : TEXCOORD;

// Light-Batcher mapping for Reference.
// OuterAngle;                  // 1-0 where 1 is the value at 0 degrees and 1 is the value at 180 degrees
// InnerAngle;                  // 1-0 where 1 is the value at 0 degrees and 1 is the value at 180 degrees
// InnerRadiusMult;             // 1-0 where 1 is the value at the center and 0 is the value at the outer radius

// Note: IsFullSpotlight        // Is no longer fed but deduced within the shader. Value basically is test for InnerAngle = 1.0f
// Likewise InnerAngleMult is also deduced and is basically 1 / (Outer - Inner)
// Position.xyz         => _LightPosition
// Position.w           => _LightZDistance
// ShadowIntensity      => In case of Volumetric Lighting this represents ShadowVolumeIntensity

struct PerLight2D
{
    float4x4    InvMatrix;
    float4      Color;
    float4      Position;
    float       FalloffIntensity;
    float       FalloffDistance;
    float       OuterAngle;
    float       InnerAngle;
    float       InnerRadiusMult;
    float       VolumeOpacity;
    float       ShadowIntensity;
    int         LightType;
};

#if USE_STRUCTURED_BUFFER_FOR_LIGHT2D_DATA

    #define UNITY_LIGHT2D_DATA                  \
                                                \
        uniform StructuredBuffer<PerLight2D> _Light2DBuffer;    \
                                                                \
        int _BatchBufferOffset;                                 \
                                                                \
        PerLight2D GetPerLight2D(float4 color)                  \
        {                                                       \
            int idx = (int)(color.b * 64) + _BatchBufferOffset; \
            return _Light2DBuffer[idx];                         \
        }

    #define _L2D_INVMATRIX          light.InvMatrix
    #define _L2D_COLOR              light.Color
    #define _L2D_POSITION           light.Position
    #define _L2D_FALLOFF_INTENSITY  light.FalloffIntensity
    #define _L2D_FALLOFF_DISTANCE   light.FalloffDistance
    #define _L2D_OUTER_ANGLE        light.OuterAngle
    #define _L2D_INNER_ANGLE        light.InnerAngle
    #define _L2D_INNER_RADIUS_MULT  light.InnerRadiusMult
    #define _L2D_VOLUME_OPACITY     light.VolumeOpacity
    #define _L2D_SHADOW_INTENSITY   light.ShadowIntensity
    #define _L2D_LIGHT_TYPE         light.LightType

#else

    #define UNITY_LIGHT2D_DATA                  \
                                                \
            float4x4    L2DInvMatrix;           \
            float4      L2DColor;               \
            float4      L2DPosition;            \
            float       L2DFalloffIntensity;    \
            float       L2DFalloffDistance;     \
            float       L2DOuterAngle;          \
            float       L2DInnerAngle;          \
            float       L2DInnerRadiusMult;     \
            float       L2DVolumeOpacity;       \
            float       L2DShadowIntensity;     \
            int         L2DLightType;           \

    #define _L2D_INVMATRIX          L2DInvMatrix
    #define _L2D_COLOR              L2DColor
    #define _L2D_POSITION           L2DPosition
    #define _L2D_FALLOFF_INTENSITY  L2DFalloffIntensity
    #define _L2D_FALLOFF_DISTANCE   L2DFalloffDistance
    #define _L2D_OUTER_ANGLE        L2DOuterAngle
    #define _L2D_INNER_ANGLE        L2DInnerAngle
    #define _L2D_INNER_RADIUS_MULT  L2DInnerRadiusMult
    #define _L2D_VOLUME_OPACITY     L2DVolumeOpacity
    #define _L2D_SHADOW_INTENSITY   L2DShadowIntensity
    #define _L2D_LIGHT_TYPE         L2DLightType

#endif
```
