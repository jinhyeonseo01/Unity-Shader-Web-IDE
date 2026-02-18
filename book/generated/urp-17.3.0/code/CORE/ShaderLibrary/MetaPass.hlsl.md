---
title: "(Generated Code) <CORE>/ShaderLibrary/MetaPass.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/MetaPass.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 188
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_META_PASS_INCLUDED` | 2 | [go](#mc-unity-meta-pass-included-l2) |
| Struct | `UnityMetaInput` | 21 | [go](#st-unitymetainput-l21) |
| Macro | `EDITORVIZ_PBR_VALIDATION_ALBEDO` | 35 | [go](#mc-editorviz-pbr-validation-albedo-l35) |
| Macro | `EDITORVIZ_PBR_VALIDATION_METALSPECULAR` | 36 | [go](#mc-editorviz-pbr-validation-metalspecular-l36) |
| Macro | `EDITORVIZ_TEXTURE` | 37 | [go](#mc-editorviz-texture-l37) |
| Macro | `EDITORVIZ_SHOWLIGHTMASK` | 38 | [go](#mc-editorviz-showlightmask-l38) |
| Macro | `unity_EditorViz_ChannelSelect` | 50 | [go](#mc-unity-editorviz-channelselect-l50) |
| Macro | `unity_EditorViz_Color` | 51 | [go](#mc-unity-editorviz-color-l51) |
| Macro | `unity_EditorViz_LightType` | 52 | [go](#mc-unity-editorviz-lighttype-l52) |
| Function | `UnityMetaVizUV` | 56 | [go](#fn-unitymetavizuv-l56) |
| Function | `UnityEditorVizData` | 66 | [go](#fn-unityeditorvizdata-l66) |
| Function | `if` | 71 | [go](#fn-if-l71) |
| Function | `UnityEditorVizData` | 79 | [go](#fn-unityeditorvizdata-l79) |
| Function | `UnityMetaVertexPosition` | 87 | [go](#fn-unitymetavertexposition-l87) |
| Function | `UnityMetaVertexPosition` | 110 | [go](#fn-unitymetavertexposition-l110) |
| Function | `UnityMetaFragment` | 119 | [go](#fn-unitymetafragment-l119) |
| Function | `if` | 156 | [go](#fn-if-l156) |
| Function | `if` | 167 | [go](#fn-if-l167) |
| Function | `if` | 172 | [go](#fn-if-l172) |

## Definitions

<a id="mc-unity-meta-pass-included-l2"></a>
### Macro: `UNITY_META_PASS_INCLUDED`

- line: 2
- snippet: `#define UNITY_META_PASS_INCLUDED`

<a id="st-unitymetainput-l21"></a>
### Struct: `UnityMetaInput`

- line: 21
- snippet: `struct UnityMetaInput`

<a id="mc-editorviz-pbr-validation-albedo-l35"></a>
### Macro: `EDITORVIZ_PBR_VALIDATION_ALBEDO`

- line: 35
- snippet: `#define EDITORVIZ_PBR_VALIDATION_ALBEDO         0`

<a id="mc-editorviz-pbr-validation-metalspecular-l36"></a>
### Macro: `EDITORVIZ_PBR_VALIDATION_METALSPECULAR`

- line: 36
- snippet: `#define EDITORVIZ_PBR_VALIDATION_METALSPECULAR  1`

<a id="mc-editorviz-texture-l37"></a>
### Macro: `EDITORVIZ_TEXTURE`

- line: 37
- snippet: `#define EDITORVIZ_TEXTURE                       2`

<a id="mc-editorviz-showlightmask-l38"></a>
### Macro: `EDITORVIZ_SHOWLIGHTMASK`

- line: 38
- snippet: `#define EDITORVIZ_SHOWLIGHTMASK                 3`

<a id="mc-unity-editorviz-channelselect-l50"></a>
### Macro: `unity_EditorViz_ChannelSelect`

- line: 50
- snippet: `#define unity_EditorViz_ChannelSelect unity_EditorViz_ColorMul`

<a id="mc-unity-editorviz-color-l51"></a>
### Macro: `unity_EditorViz_Color`

- line: 51
- snippet: `#define unity_EditorViz_Color         unity_EditorViz_ColorAdd`

<a id="mc-unity-editorviz-lighttype-l52"></a>
### Macro: `unity_EditorViz_LightType`

- line: 52
- snippet: `#define unity_EditorViz_LightType     unity_EditorViz_UVIndex`

<a id="fn-unitymetavizuv-l56"></a>
### Function: `UnityMetaVizUV`

- line: 56
- snippet: `float2 UnityMetaVizUV(int uvIndex, float2 uv0, float2 uv1, float2 uv2, float4 st)`

<a id="fn-unityeditorvizdata-l66"></a>
### Function: `UnityEditorVizData`

- line: 66
- snippet: `void UnityEditorVizData(float3 positionOS, float2 uv0, float2 uv1, float2 uv2, float4 st, out float2 VizUV, out float4 LightCoord)`

<a id="fn-if-l71"></a>
### Function: `if`

- line: 71
- snippet: `else if (unity_VisualizationMode == EDITORVIZ_SHOWLIGHTMASK)`

<a id="fn-unityeditorvizdata-l79"></a>
### Function: `UnityEditorVizData`

- line: 79
- snippet: `void UnityEditorVizData(float3 positionOS, float2 uv0, float2 uv1, float2 uv2, out float2 VizUV, out float4 LightCoord)`

<a id="fn-unitymetavertexposition-l87"></a>
### Function: `UnityMetaVertexPosition`

- line: 87
- snippet: `float4 UnityMetaVertexPosition(float3 vertex, float2 uv1, float2 uv2, float4 lightmapST, float4 dynlightmapST)`

<a id="fn-unitymetavertexposition-l110"></a>
### Function: `UnityMetaVertexPosition`

- line: 110
- snippet: `float4 UnityMetaVertexPosition(float3 vertex, float2 uv1, float2 uv2)`

<a id="fn-unitymetafragment-l119"></a>
### Function: `UnityMetaFragment`

- line: 119
- snippet: `half4 UnityMetaFragment (UnityMetaInput IN)`

<a id="fn-if-l156"></a>
### Function: `if`

- line: 156
- snippet: `else if (unity_VisualizationMode == EDITORVIZ_SHOWLIGHTMASK)`

<a id="fn-if-l167"></a>
### Function: `if`

- line: 167
- snippet: `else if (unity_EditorViz_LightType == 1)`

<a id="fn-if-l172"></a>
### Function: `if`

- line: 172
- snippet: `else if (unity_EditorViz_LightType == 2)`

## Code

```hlsl
#ifndef UNITY_META_PASS_INCLUDED
#define UNITY_META_PASS_INCLUDED

#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl"
#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/EntityLighting.hlsl"

CBUFFER_START(UnityMetaPass)
    // x = use uv1 as raster position
    // y = use uv2 as raster position
    bool4 unity_MetaVertexControl;

    // x = return albedo
    // y = return normal
    bool4 unity_MetaFragmentControl;

    // Control which VisualizationMode we will
    // display in the editor
    int unity_VisualizationMode;
CBUFFER_END

struct UnityMetaInput
{
    half3 Albedo;
    half3 Emission;
#ifdef EDITOR_VISUALIZATION
    float2 VizUV;
    float4 LightCoord;
#endif
};

#ifdef EDITOR_VISUALIZATION
// Visualization defines
// Should be kept in sync with the EditorVisualizationMode enum in EditorCameraDrawing.cpp
// First two are unused.
#define EDITORVIZ_PBR_VALIDATION_ALBEDO         0
#define EDITORVIZ_PBR_VALIDATION_METALSPECULAR  1
#define EDITORVIZ_TEXTURE                       2
#define EDITORVIZ_SHOWLIGHTMASK                 3

uniform sampler2D unity_EditorViz_Texture;
uniform half4 unity_EditorViz_Texture_ST;
uniform int unity_EditorViz_UVIndex;
uniform half4 unity_EditorViz_Decode_HDR;
uniform bool unity_EditorViz_ConvertToLinearSpace;
uniform half4 unity_EditorViz_ColorMul;
uniform half4 unity_EditorViz_ColorAdd;
uniform half unity_EditorViz_Exposure;
uniform sampler2D unity_EditorViz_LightTexture;
uniform sampler2D unity_EditorViz_LightTextureB;
#define unity_EditorViz_ChannelSelect unity_EditorViz_ColorMul
#define unity_EditorViz_Color         unity_EditorViz_ColorAdd
#define unity_EditorViz_LightType     unity_EditorViz_UVIndex
uniform float4x4 unity_EditorViz_WorldToLight;
#endif // EDITOR_VISUALIZATION

float2 UnityMetaVizUV(int uvIndex, float2 uv0, float2 uv1, float2 uv2, float4 st)
{
    if (uvIndex == 0)
        return uv0 * st.xy + st.zw;
    else if (uvIndex == 1)
        return uv1 * st.xy + st.zw;
    else
        return uv2 * st.xy + st.zw;
}

void UnityEditorVizData(float3 positionOS, float2 uv0, float2 uv1, float2 uv2, float4 st, out float2 VizUV, out float4 LightCoord)
{
#ifdef EDITOR_VISUALIZATION
    if (unity_VisualizationMode == EDITORVIZ_TEXTURE)
        VizUV = UnityMetaVizUV(unity_EditorViz_UVIndex, uv0, uv1, uv2, unity_EditorViz_Texture_ST);
    else if (unity_VisualizationMode == EDITORVIZ_SHOWLIGHTMASK)
    {
        VizUV = uv1 * st.xy + st.zw;
        LightCoord = mul(unity_EditorViz_WorldToLight, float4(TransformObjectToWorld(positionOS), 1));
    }
#endif
}

void UnityEditorVizData(float3 positionOS, float2 uv0, float2 uv1, float2 uv2, out float2 VizUV, out float4 LightCoord)
{
    float4 st = unity_LightmapST;
    if (unity_MetaVertexControl.y)
        st = unity_DynamicLightmapST;
    UnityEditorVizData(positionOS, uv0, uv1, uv2, st, VizUV, LightCoord);
}

float4 UnityMetaVertexPosition(float3 vertex, float2 uv1, float2 uv2, float4 lightmapST, float4 dynlightmapST)
{
#ifndef EDITOR_VISUALIZATION
    if (unity_MetaVertexControl.x)
    {
        vertex.xy = uv1 * lightmapST.xy + lightmapST.zw;
        // OpenGL right now needs to actually use incoming vertex position,
        // so use it in a very dummy way
        vertex.z = vertex.z > 0 ? REAL_MIN : 0.0f;
    }
    if (unity_MetaVertexControl.y)
    {
        vertex.xy = uv2 * dynlightmapST.xy + dynlightmapST.zw;
        // OpenGL right now needs to actually use incoming vertex position,
        // so use it in a very dummy way
        vertex.z = vertex.z > 0 ? REAL_MIN : 0.0f;
    }
    return TransformWorldToHClip(vertex);
#else
    return TransformObjectToHClip(vertex);
#endif
}

float4 UnityMetaVertexPosition(float3 vertex, float2 uv1, float2 uv2)
{
    return UnityMetaVertexPosition(vertex, uv1, uv2, unity_LightmapST, unity_DynamicLightmapST);
}

float unity_OneOverOutputBoost;
float unity_MaxOutputValue;
float unity_UseLinearSpace;

half4 UnityMetaFragment (UnityMetaInput IN)
{
    half4 res = 0;
#ifndef EDITOR_VISUALIZATION
    if (unity_MetaFragmentControl.x)
    {
        res = half4(IN.Albedo,1);

        // Apply Albedo Boost from LightmapSettings.
        res.rgb = clamp(pow(abs(res.rgb), saturate(unity_OneOverOutputBoost)), 0, unity_MaxOutputValue);
    }
    if (unity_MetaFragmentControl.y)
    {
        half3 emission;
        if (unity_UseLinearSpace)
            emission = IN.Emission;
        else
            emission = Gamma20ToLinear(IN.Emission);

        res = half4(emission, 1.0);
    }
#else
    // SRPs don't support EDITORVIZ_PBR_VALIDATION_ALBEDO or EDITORVIZ_PBR_VALIDATION_METALSPECULAR
    if (unity_VisualizationMode == EDITORVIZ_TEXTURE)
    {
        res = tex2D(unity_EditorViz_Texture, IN.VizUV);

        if (unity_EditorViz_Decode_HDR.x > 0)
            res = half4(DecodeHDREnvironment(res, unity_EditorViz_Decode_HDR), 1);

        if (unity_EditorViz_ConvertToLinearSpace)
            res.rgb = LinearToGamma20(res.rgb);

        res *= unity_EditorViz_ColorMul;
        res += unity_EditorViz_ColorAdd;
        res *= exp2(unity_EditorViz_Exposure);
    }
    else if (unity_VisualizationMode == EDITORVIZ_SHOWLIGHTMASK)
    {
        float result = dot(unity_EditorViz_ChannelSelect, tex2D(unity_EditorViz_Texture, IN.VizUV).rgba);
        if (result == 0)
            discard;

        float atten = 1;
        if (unity_EditorViz_LightType == 0)
        {
            // directional:  no attenuation
        }
        else if (unity_EditorViz_LightType == 1)
        {
            // point
            atten = tex2D(unity_EditorViz_LightTexture, dot(IN.LightCoord.xyz, IN.LightCoord.xyz).xx).r;
        }
        else if (unity_EditorViz_LightType == 2)
        {
            // spot
            atten = tex2D(unity_EditorViz_LightTexture, dot(IN.LightCoord.xyz, IN.LightCoord.xyz).xx).r;
            float cookie = tex2D(unity_EditorViz_LightTextureB, IN.LightCoord.xy / max(IN.LightCoord.w, 0.0001) + 0.5).w;
            atten *= (IN.LightCoord.z > 0) * cookie;
        }
        clip(atten - 0.001f);

        res = float4(unity_EditorViz_Color.xyz * result, unity_EditorViz_Color.w);
    }
#endif // EDITOR_VISUALIZATION
    return res;
}


#endif // UNITY_META_PASS_INCLUDED
```
