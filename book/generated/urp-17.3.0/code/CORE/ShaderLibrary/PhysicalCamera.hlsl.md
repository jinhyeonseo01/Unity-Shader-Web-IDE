---
title: "(Generated Code) <CORE>/ShaderLibrary/PhysicalCamera.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/PhysicalCamera.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 75
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_PHYSICAL_CAMERA_INCLUDED` | 2 | [go](#mc-unity-physical-camera-included-l2) |
| Function | `ComputeEV100` | 12 | [go](#fn-computeev100-l12) |
| Function | `ComputeEV100FromAvgLuminance` | 24 | [go](#fn-computeev100fromavgluminance-l24) |
| Function | `ComputeEV100FromAvgLuminance` | 30 | [go](#fn-computeev100fromavgluminance-l30) |
| Function | `ConvertEV100ToExposure` | 42 | [go](#fn-convertev100toexposure-l42) |
| Function | `ConvertEV100ToExposure` | 54 | [go](#fn-convertev100toexposure-l54) |
| Function | `ComputeISO` | 60 | [go](#fn-computeiso-l60) |
| Function | `ComputeLuminanceAdaptation` | 66 | [go](#fn-computeluminanceadaptation-l66) |

## Definitions

<a id="mc-unity-physical-camera-included-l2"></a>
### Macro: `UNITY_PHYSICAL_CAMERA_INCLUDED`

- line: 2
- snippet: `#define UNITY_PHYSICAL_CAMERA_INCLUDED`

<a id="fn-computeev100-l12"></a>
### Function: `ComputeEV100`

- line: 12
- snippet: `float ComputeEV100(float aperture, float shutterSpeed, float ISO)`

<a id="fn-computeev100fromavgluminance-l24"></a>
### Function: `ComputeEV100FromAvgLuminance`

- line: 24
- snippet: `float ComputeEV100FromAvgLuminance(float avgLuminance, float calibrationConstant)`

<a id="fn-computeev100fromavgluminance-l30"></a>
### Function: `ComputeEV100FromAvgLuminance`

- line: 30
- snippet: `float ComputeEV100FromAvgLuminance(float avgLuminance)`

<a id="fn-convertev100toexposure-l42"></a>
### Function: `ConvertEV100ToExposure`

- line: 42
- snippet: `float ConvertEV100ToExposure(float EV100, float exposureScale)`

<a id="fn-convertev100toexposure-l54"></a>
### Function: `ConvertEV100ToExposure`

- line: 54
- snippet: `float ConvertEV100ToExposure(float EV100)`

<a id="fn-computeiso-l60"></a>
### Function: `ComputeISO`

- line: 60
- snippet: `float ComputeISO(float aperture, float shutterSpeed, float targetEV100)`

<a id="fn-computeluminanceadaptation-l66"></a>
### Function: `ComputeLuminanceAdaptation`

- line: 66
- snippet: `float ComputeLuminanceAdaptation(float previousLuminance, float currentLuminance, float speedDarkToLight, float speedLightToDark, float deltaTime)`

## Code

```hlsl
#ifndef UNITY_PHYSICAL_CAMERA_INCLUDED
#define UNITY_PHYSICAL_CAMERA_INCLUDED

// Has to be kept in sync with ColorUtils.cs

// References:
// "Moving Frostbite to PBR" (Sebastien Lagarde & Charles de Rousiers)
//   https://seblagarde.files.wordpress.com/2015/07/course_notes_moving_frostbite_to_pbr_v32.pdf
// "Implementing a Physically Based Camera" (Padraic Hennessy)
//   https://placeholderart.wordpress.com/2014/11/16/implementing-a-physically-based-camera-understanding-exposure/

float ComputeEV100(float aperture, float shutterSpeed, float ISO)
{
    // EV number is defined as:
    //   2^ EV_s = N^2 / t and EV_s = EV_100 + log2 (S /100)
    // This gives
    //   EV_s = log2 (N^2 / t)
    //   EV_100 + log2 (S /100) = log2 (N^2 / t)
    //   EV_100 = log2 (N^2 / t) - log2 (S /100)
    //   EV_100 = log2 (N^2 / t . 100 / S)
    return log2((aperture * aperture) / shutterSpeed * 100.0 / ISO);
}

float ComputeEV100FromAvgLuminance(float avgLuminance, float calibrationConstant)
{
    const float K = calibrationConstant;
    return log2(avgLuminance * 100.0 / K);
}

float ComputeEV100FromAvgLuminance(float avgLuminance)
{
    // We later use the middle gray at 12.7% in order to have
    // a middle gray at 18% with a sqrt(2) room for specular highlights
    // But here we deal with the spot meter measuring the middle gray
    // which is fixed at 12.5 for matching standard camera
    // constructor settings (i.e. calibration constant K = 12.5)
    // Reference: http://en.wikipedia.org/wiki/Film_speed
    const float K = 12.5; // Reflected-light meter calibration constant
    return ComputeEV100FromAvgLuminance(avgLuminance, K);
}

float ConvertEV100ToExposure(float EV100, float exposureScale)
{
    // Compute the maximum luminance possible with H_sbs sensitivity
    // maxLum = 78 / ( S * q ) * N^2 / t
    //        = 78 / ( S * q ) * 2^ EV_100
    //        = 78 / (100 * s_LensAttenuation) * 2^ EV_100
    //        = exposureScale * 2^ EV
    // Reference: http://en.wikipedia.org/wiki/Film_speed
    float maxLuminance = exposureScale * pow(2.0, EV100);
    return 1.0 / maxLuminance;
}

float ConvertEV100ToExposure(float EV100)
{
    const float exposureScale = 1.2;
    return ConvertEV100ToExposure(EV100, exposureScale);
}

float ComputeISO(float aperture, float shutterSpeed, float targetEV100)
{
    // Compute the required ISO to reach the target EV100
    return ((aperture * aperture) * 100.0) / (shutterSpeed * pow(2.0, targetEV100));
}

float ComputeLuminanceAdaptation(float previousLuminance, float currentLuminance, float speedDarkToLight, float speedLightToDark, float deltaTime)
{
    float delta = currentLuminance - previousLuminance;
    float speed = delta > 0.0 ? speedDarkToLight : speedLightToDark;

    // Exponential decay
    return previousLuminance + delta * (1.0 - exp2(-deltaTime * speed));
}

#endif // UNITY_PHYSICAL_CAMERA_INCLUDED
```
