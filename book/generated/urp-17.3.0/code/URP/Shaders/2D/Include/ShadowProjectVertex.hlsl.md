---
title: "(Generated Code) <URP>/Shaders/2D/Include/ShadowProjectVertex.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/Shaders/2D/Include/ShadowProjectVertex.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 115
- 파일 인덱스: [code/index.md](../../../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `SHADOW_PROJECT_VERTEX` | 2 | [go](#mc-shadow-project-vertex-l2) |
| Macro | `ToFloat` | 4 | [go](#mc-tofloat-l4) |
| Macro | `Deg2Rad` | 5 | [go](#mc-deg2rad-l5) |
| Macro | `MIN_SHADOW_Y` | 7 | [go](#mc-min-shadow-y-l7) |
| Struct | `Attributes` | 9 | [go](#st-attributes-l9) |
| Struct | `Varyings` | 15 | [go](#st-varyings-l15) |
| Function | `AngleFromDir` | 30 | [go](#fn-anglefromdir-l30) |
| Function | `DirFromAngle` | 38 | [go](#fn-dirfromangle-l38) |
| Function | `CalculateShadowValue` | 43 | [go](#fn-calculateshadowvalue-l43) |
| Function | `SoftShadowDir` | 52 | [go](#fn-softshadowdir-l52) |
| Function | `ProjectShadowVertexToWS` | 61 | [go](#fn-projectshadowvertextows-l61) |
| Function | `ProjectShadow` | 99 | [go](#fn-projectshadow-l99) |

## Definitions

<a id="mc-shadow-project-vertex-l2"></a>
### Macro: `SHADOW_PROJECT_VERTEX`

- line: 2
- snippet: `#define SHADOW_PROJECT_VERTEX`

<a id="mc-tofloat-l4"></a>
### Macro: `ToFloat`

- line: 4
- snippet: `#define ToFloat(x) x`

<a id="mc-deg2rad-l5"></a>
### Macro: `Deg2Rad`

- line: 5
- snippet: `#define Deg2Rad(x) (x * 3.14159265359f / 180)`

<a id="mc-min-shadow-y-l7"></a>
### Macro: `MIN_SHADOW_Y`

- line: 7
- snippet: `#define MIN_SHADOW_Y 0.000001f`

<a id="st-attributes-l9"></a>
### Struct: `Attributes`

- line: 9
- snippet: `struct Attributes`

<a id="st-varyings-l15"></a>
### Struct: `Varyings`

- line: 15
- snippet: `struct Varyings`

<a id="fn-anglefromdir-l30"></a>
### Function: `AngleFromDir`

- line: 30
- snippet: `float AngleFromDir(float3 dir)`

<a id="fn-dirfromangle-l38"></a>
### Function: `DirFromAngle`

- line: 38
- snippet: `float3 DirFromAngle(float angle)`

<a id="fn-calculateshadowvalue-l43"></a>
### Function: `CalculateShadowValue`

- line: 43
- snippet: `float2 CalculateShadowValue(float shadowType)`

<a id="fn-softshadowdir-l52"></a>
### Function: `SoftShadowDir`

- line: 52
- snippet: `float3 SoftShadowDir(float3 lightDir, float3 vertex0, float3 vertex1, float angleOp, float softShadowAngle)`

<a id="fn-projectshadowvertextows-l61"></a>
### Function: `ProjectShadowVertexToWS`

- line: 61
- snippet: `float4 ProjectShadowVertexToWS(float2 vertex, float2 otherEndPt, float2 contractDir, float shadowType, float3 lightPos, float3 shadowModelScale, float4x4 shadowModelMatrix, float4x4 shadowModelInvMatrix, float shadowContractionDistance, float shadowRadius, float softShadowAngle)`

<a id="fn-projectshadow-l99"></a>
### Function: `ProjectShadow`

- line: 99
- snippet: `Varyings ProjectShadow(Attributes v)`

## Code

```hlsl
#if !defined(SHADOW_PROJECT_VERTEX)
#define SHADOW_PROJECT_VERTEX

#define ToFloat(x) x
#define Deg2Rad(x) (x * 3.14159265359f / 180)

#define MIN_SHADOW_Y 0.000001f

struct Attributes
{
    float3 vertex  : POSITION;
    float4 packed0 : TANGENT;
};

struct Varyings
{
    float4 vertex      : SV_POSITION;
    float2 shadow      : TEXCOORD0;

};

uniform float3 _LightPos;
uniform float4x4 _ShadowModelMatrix;    // This is a custom model matrix without scaling
uniform float4x4 _ShadowModelInvMatrix;
uniform float3 _ShadowModelScale;       // This is the scale
uniform float  _ShadowRadius;
uniform float  _ShadowContractionDistance;
uniform float  _SoftShadowAngle;

float AngleFromDir(float3 dir)
{
    // Assumes dir is normalized. Will return -180 to 180
    float angle = acos(dir.x);
    float gt180 = ceil(saturate(-dir.y));  // Greater than 180
    return gt180 * -angle + (1 - gt180) * angle;
}

float3 DirFromAngle(float angle)
{
    return float3(cos(angle), sin(angle), 0);
}

float2 CalculateShadowValue(float shadowType)
{
    float isLeft = ToFloat(shadowType == 1);
    float isRight = ToFloat(shadowType == 3);

    return float2(-isLeft + isRight, isLeft + isRight);
}


float3 SoftShadowDir(float3 lightDir, float3 vertex0, float3 vertex1, float angleOp, float softShadowAngle)
{
    float lightAngle = AngleFromDir(lightDir);
    float edgeAngle = AngleFromDir(normalize(vertex1 - vertex0));
    float softAngle = lightAngle + angleOp * softShadowAngle;

    return DirFromAngle(softAngle);
}

float4 ProjectShadowVertexToWS(float2 vertex, float2 otherEndPt, float2 contractDir, float shadowType, float3 lightPos, float3 shadowModelScale, float4x4 shadowModelMatrix, float4x4 shadowModelInvMatrix, float shadowContractionDistance, float shadowRadius, float softShadowAngle)
{
    float3 vertexOS0 = float3(vertex.x * shadowModelScale.x, vertex.y * shadowModelScale.y, 0);
    float3 vertexOS1 = float3(otherEndPt.x * shadowModelScale.x, otherEndPt.y * shadowModelScale.y, 0);  // the tangent has the adjacent point stored in zw
    float3 lightPosOS = float3(mul(shadowModelInvMatrix, float4(lightPos.x, lightPos.y, lightPos.z, 1)).xy, 0);  // Transform the light into local space

    float3 unnormalizedLightDir0 = vertexOS0 - lightPosOS;
    float3 unnormalizedLightDir1 = vertexOS1 - lightPosOS;

    float3 lightDir0 = normalize(unnormalizedLightDir0);
    float3 lightDir1 = normalize(unnormalizedLightDir1);
    float3 avgLightDir = normalize(lightDir0 + lightDir1);

    float isSoftShadow = ToFloat(shadowType >= 1);
    float isHardShadow = ToFloat(shadowType == 0);

    float isShadowVertex = saturate(isSoftShadow + isHardShadow);

    float3 softShadowDir = SoftShadowDir(lightDir0, vertexOS0, vertexOS1, shadowType - 2, softShadowAngle);
    float3 hardShadowDir = lightDir0;

    float3 shadowDir = isSoftShadow * softShadowDir + isHardShadow * hardShadowDir;

    float lightDistance = length(unnormalizedLightDir0);
    float hardShadowLength = max(shadowRadius / dot(lightDir0, avgLightDir), lightDistance);
    float softShadowLength = shadowRadius * (1 / cos(softShadowAngle));

    // Tests to make sure the light is between 0-90 degrees to the normal. Will be one if it is, zero if not.
    float3 shadowOffset =  (isSoftShadow * softShadowLength + isHardShadow * hardShadowLength) * shadowDir;
    float3 contractedVertexPos = vertexOS0 + float3(shadowContractionDistance * contractDir.xy, 0);

    // If we are suppose to extrude this point, then
    float3 finalVertexOS = isShadowVertex * (lightPosOS + shadowOffset) + (1 - isShadowVertex) * contractedVertexPos;

    return mul(shadowModelMatrix, float4(finalVertexOS, 1));
}


Varyings ProjectShadow(Attributes v)
{
    Varyings o;

    float2 otherEndPt = v.packed0.zw;
    float  shadowType = v.packed0.x;
    float2 position = v.vertex.xy;
    float  softShadowAngle = _SoftShadowAngle;
    float2  contractDir = 0;

    float4 positionWS = ProjectShadowVertexToWS(position, otherEndPt, contractDir, shadowType,  _LightPos, _ShadowModelScale, _ShadowModelMatrix, _ShadowModelInvMatrix, _ShadowContractionDistance, _ShadowRadius, softShadowAngle);
    o.vertex = mul(GetWorldToHClipMatrix(), positionWS);
    o.shadow = CalculateShadowValue(shadowType);
    return o;
}

#endif
```
