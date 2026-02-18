---
title: "(Generated Code) <CORE>/ShaderLibrary/SixWayLighting.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/SixWayLighting.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 70
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNITY_SIX_WAY_COMMON_INCLUDED` | 2 | [go](#mc-unity-six-way-common-included-l2) |
| Macro | `ABSORPTION_EPSILON` | 4 | [go](#mc-absorption-epsilon-l4) |
| Function | `ComputeDensityScales` | 6 | [go](#fn-computedensityscales-l6) |
| Function | `GetTransmissionWithAbsorption` | 15 | [go](#fn-gettransmissionwithabsorption-l15) |
| Function | `GetTransmissionWithAbsorption` | 21 | [go](#fn-gettransmissionwithabsorption-l21) |
| Function | `GetSixWayDiffuseContributions` | 39 | [go](#fn-getsixwaydiffusecontributions-l39) |

## Definitions

<a id="mc-unity-six-way-common-included-l2"></a>
### Macro: `UNITY_SIX_WAY_COMMON_INCLUDED`

- line: 2
- snippet: `#define UNITY_SIX_WAY_COMMON_INCLUDED`

<a id="mc-absorption-epsilon-l4"></a>
### Macro: `ABSORPTION_EPSILON`

- line: 4
- snippet: `#define ABSORPTION_EPSILON max(REAL_MIN, 1e-5)`

<a id="fn-computedensityscales-l6"></a>
### Function: `ComputeDensityScales`

- line: 6
- snippet: `real3 ComputeDensityScales(real3 absorptionColor)`

<a id="fn-gettransmissionwithabsorption-l15"></a>
### Function: `GetTransmissionWithAbsorption`

- line: 15
- snippet: `real3 GetTransmissionWithAbsorption(real transmission, real3 densityScales, real absorptionRange)`

<a id="fn-gettransmissionwithabsorption-l21"></a>
### Function: `GetTransmissionWithAbsorption`

- line: 21
- snippet: `real3 GetTransmissionWithAbsorption(real transmission, real4 absorptionColor, real absorptionRange, bool alphaPremultiplied)`

<a id="fn-getsixwaydiffusecontributions-l39"></a>
### Function: `GetSixWayDiffuseContributions`

- line: 39
- snippet: `real3 GetSixWayDiffuseContributions(real3 rightTopBack, real3 leftBottomFront, real4 baseColor, real3 L0, real3 diffuseGIData[3], real absorptionRange, bool alphaPremultiplied)`

## Code

```hlsl
#ifndef UNITY_SIX_WAY_COMMON_INCLUDED
#define UNITY_SIX_WAY_COMMON_INCLUDED

#define ABSORPTION_EPSILON max(REAL_MIN, 1e-5)

real3 ComputeDensityScales(real3 absorptionColor)
{
    absorptionColor.rgb = max(ABSORPTION_EPSILON, absorptionColor.rgb);

    // Empirical value used to parametrize absorption from color
    const real absorptionStrength = 0.2f;
    return 1.0f + log2(absorptionColor.rgb) / log2(absorptionStrength);
}

real3 GetTransmissionWithAbsorption(real transmission, real3 densityScales, real absorptionRange)
{
    // Recompute transmission based on density scaling
    return pow(saturate(transmission / absorptionRange), densityScales);
}

real3 GetTransmissionWithAbsorption(real transmission, real4 absorptionColor, real absorptionRange, bool alphaPremultiplied)
{
#if defined(_SIX_WAY_COLOR_ABSORPTION)
    real3 densityScales = ComputeDensityScales(absorptionColor.rgb);

    if(alphaPremultiplied)
        absorptionRange *= (absorptionColor.a > 0) ? absorptionColor.a : 1.0f;

    real3 outTransmission = GetTransmissionWithAbsorption(transmission, densityScales, absorptionRange);
    outTransmission *= absorptionRange;

    return outTransmission;
#else
    return transmission.xxx * absorptionColor.rgb; // simple multiply
#endif
}


real3 GetSixWayDiffuseContributions(real3 rightTopBack, real3 leftBottomFront, real4 baseColor, real3 L0, real3 diffuseGIData[3], real absorptionRange, bool alphaPremultiplied)
{
    real3 giColor = real3(0,0,0);

    // Scale to be energy conserving: Total energy = 4*pi; divided by 6 directions
    real scale = 4.0f * PI / 6.0f;
    #if defined(_SIX_WAY_COLOR_ABSORPTION)
        real3 densityScales = ComputeDensityScales(baseColor.rgb);
        if(alphaPremultiplied)
            absorptionRange *= (baseColor.a > 0) ? baseColor.a : 1.0f;
        for(int i = 0; i < 3; i++)
        {
            real3 bakeDiffuseLighting = L0 + diffuseGIData[i];
            giColor += GetTransmissionWithAbsorption(rightTopBack[i], densityScales, absorptionRange) * bakeDiffuseLighting;
            bakeDiffuseLighting = L0 - diffuseGIData[i];
            giColor += GetTransmissionWithAbsorption(leftBottomFront[i], densityScales, absorptionRange) * bakeDiffuseLighting;
        }
        giColor *= absorptionRange;
    #else
        for(int i = 0; i < 3; i++)
        {
            real3 bakeDiffuseLighting = L0 + diffuseGIData[i];
            giColor += rightTopBack[i] * bakeDiffuseLighting;
            bakeDiffuseLighting = L0 - diffuseGIData[i];
            giColor += leftBottomFront[i] * bakeDiffuseLighting;
        }
        giColor *= baseColor.rgb;
    #endif
    return giColor * scale;
}

#endif // UNITY_SIX_WAY_COMMON_INCLUDED
```
