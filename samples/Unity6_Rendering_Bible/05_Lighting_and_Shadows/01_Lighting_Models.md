# 커스텀 조명 모델 구현 (Custom Lighting Models)

## 1. 개요

URP는 기본적으로 `UniversalFragmentPBR`이나 `UniversalFragmentBlinnPhong` 같은 완성된 함수를 제공합니다.
하지만 카툰 렌더링, 피부 렌더링(SSS), 물 렌더링 등 특수한 표현을 위해서는 **직접 조명 연산(Lighting Loop)을 작성**해야 할 때가 많습니다.

이 문서는 HLSL 코드로 직접 라이팅 루프를 구성하는 패턴을 다룹니다.

---

## 2. 라이팅 루프의 정석 (The Loop Structure)

URP에서 커스텀 라이팅을 구현하려면 **메인 라이트(Main Light)**와 **추가 라이트(Additional Lights)**를 순차적으로 계산하여 더해야 합니다.

### 2.1 기본 템플릿

```hlsl
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

half4 CustomFragment(Varyings input) : SV_Target
{
    // 1. 필수 데이터 준비
    float3 normalWS = normalize(input.normalWS);
    float3 viewDirWS = normalize(_WorldSpaceCameraPos - input.positionWS);

    // 그림자 좌표 계산 (Clip Space -> Shadow Map UV)
    float4 shadowCoord = TransformWorldToShadowCoord(input.positionWS);

    // 2. 최종 색상 누적 변수
    half3 finalColor = half3(0, 0, 0);

    // ===================================
    // 3. Main Light 계산 (가장 밝은 빛, 보통 태양)
    // ===================================
    Light mainLight = GetMainLight(shadowCoord);

    // 조명 계산 함수 호출 (직접 만듦)
    finalColor += CalculateCustomLighting(mainLight, normalWS, viewDirWS);

    // ===================================
    // 4. Additional Lights 계산 (포인트, 스포트 라이트)
    // ===================================
    #ifdef _ADDITIONAL_LIGHTS
        uint pixelLightCount = GetAdditionalLightsCount();

        // 반복문 최적화 팁: 모바일에서는 LIGHT_LOOP_LIMIT 매크로 등을 써서 제한하기도 함
        for (uint lightIndex = 0u; lightIndex < pixelLightCount; ++lightIndex)
        {
            // Forward+ 일 경우 내부적으로 타일링된 라이트를 가져옴
            // (input.positionWS 등의 인자가 추가될 수 있음 - 버전별 확인 필요)
            Light light = GetAdditionalLight(lightIndex, input.positionWS, shadowCoord);

            finalColor += CalculateCustomLighting(light, normalWS, viewDirWS);
        }
    #endif

    // 5. 환경광(Ambient) 및 GI 추가
    finalColor += SampleSH(normalWS) * _BaseColor.rgb; // Light Probe

    return half4(finalColor, 1.0);
}
```

---

## 3. 커스텀 라이팅 함수 작성 예시

### 3.1 툰 쉐이딩 (Toon Shading - Ramp Texture)

단순한 `dot(N, L)` 대신, 램프 텍스처(Ramp Texture)를 사용하여 색조 변화를 제어합니다.

```hlsl
half3 CalculateCustomLighting(Light light, float3 N, float3 V)
{
    float3 L = normalize(light.direction);

    // 1. Lambert (Diffuse)
    float NdotL = dot(N, L); // -1 ~ 1

    // 2. Half-Lambert로 변환 (0 ~ 1) - 어두운 부분이 너무 까맣게 타지 않게 함
    float halfLambert = NdotL * 0.5 + 0.5;

    // 3. Ramp Texture 샘플링 (핵심)
    // halfLambert 값을 UV의 U 좌표로 사용
    half3 rampColor = SAMPLE_TEXTURE2D(_RampTex, sampler_RampTex, float2(halfLambert, 0.5)).rgb;

    // 4. 감쇠(Attenuation) 적용
    // 거리 감쇠(Distance) * 그림자 감쇠(Shadow)
    float attenuation = light.distanceAttenuation * light.shadowAttenuation;

    // 5. 최종 합성
    // 빛 색상 * 램프 색상 * 감쇠
    return light.color * rampColor * attenuation;
}
```

### 3.2 반사광 (Specular) 직접 구현 (Blinn-Phong)

```hlsl
// Specular
float3 H = normalize(L + V); // Half Vector
float NdotH = saturate(dot(N, H));

float specularIntensity = pow(NdotH, _Shininess * 128.0);
float3 specularColor = light.color * specularIntensity * _SpecularColor.rgb;

// 툰 쉐이딩에서는 Specular도 Step으로 끊어주는 것이 좋음
specularIntensity = step(_SpecularThreshold, specularIntensity);
```

---

## 4. `GetMainLight`와 그림자 좌표의 비밀

`GetMainLight(float4 shadowCoord)` 함수는 내부적으로 그림자 맵 샘플링을 수행하여 `shadowAttenuation` 값을 채워줍니다.
만약 그림자가 필요 없는 오브젝트라면(`Receive Shadows = Off`), 인자 없이 `GetMainLight()`를 호출하면 더 빠릅니다.

```hlsl
// 그림자 계산 안 함 (성능 최적화)
Light mainLight = GetMainLight();
// mainLight.shadowAttenuation은 항상 1.0이 됨
```

### 4.1 Forward+ 에서의 주의점

URP 버전이 올라가면서(Unity 6) `GetAdditionalLight` 함수의 시그니처가 바뀌었습니다. Forward+를 지원하기 위해 단순히 인덱스만 넣는 게 아니라 **월드 포지션과 마스크** 정보가 필요할 수 있습니다.
반드시 `Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl` 파일을 열어서 현재 버전의 정확한 인자를 확인하는 습관을 들여야 합니다.

```hlsl
// Unity 6 예시 (근사)
Light light = GetAdditionalLight(lightIndex, input.positionWS, half4(1,1,1,1));
```
