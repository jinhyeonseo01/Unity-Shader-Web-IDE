# 전역 조명 (Global Illumination) 및 Probes

## 1. 개요: GI란 무엇인가?

직접광(Direct Light)만으로는 현실감 있는 씬을 만들 수 없습니다. 현실 세계의 빛은 표면에 튕겨서 구석구석 퍼지기 때문입니다(Indirect Light). 이를 시뮬레이션하는 기술을 **Global Illumination (GI)** 라고 합니다.

- **Direct Light**: 광원 -> 물체 -> 카메라
- **Indirect Light (GI)**: 광원 -> 벽 -> 바닥 -> 물체 -> 카메라 (무한 반사)

실시간으로 이를 완벽히 계산하는 것(Ray Tracing)은 매우 비싸므로, Unity는 다양한 **베이크(Baking)** 및 **근사(Approximation)** 기술을 제공합니다.

---

## 2. Lightmap (정적 오브젝트용)

가장 전통적인 방식입니다. 움직이지 않는(Static) 물체들의 조명 연산 결과를 미리 텍스처(Lightmap)로 구워서 붙여버립니다.

- **장점**: 런타임 성능 부하가 0에 가깝습니다. 퀄리티가 매우 높습니다.
- **단점**: 물체가 움직일 수 없습니다. 메모리(텍스처) 용량을 많이 차지합니다.

---

## 3. Light Probes (동적 오브젝트용)

캐릭터처럼 움직이는 물체는 라이트맵을 쓸 수 없습니다. 대신 공간 상의 여러 지점(Probe)에 "그 지점에 들어오는 빛의 평균값"을 미리 구워서 저장해둡니다. 캐릭터가 지나갈 때 가장 가까운 프로브들의 값을 보간(Blend)해서 사용합니다.

### 3.1 SH (Spherical Harmonics)

라이트 프로브는 들어오는 빛을 텍스처로 저장하지 않고, **구면 조화 함수(Spherical Harmonics)**라는 수학적 계수(Coefficient)만 저장합니다 (상당히 적은 데이터). 그래서 매우 효율적이지만, "고주파(High Frequency)" 디테일(선명한 그림자 등)은 표현할 수 없고 부드러운 빛만 표현 가능합니다.

### 3.2 Adaptive Probe Volumes (Unity 6 신기능)

기존 Light Probe Group은 수동으로 배치해야 해서 매우 번거로웠습니다.
**Adaptive Probe Volumes (APV)**는 씬 구조를 분석하여 복잡한 곳에는 프로브를 촘촘하게, 빈 공간은 듬성듬성하게 **자동으로 배치**하는 혁신적인 기능입니다. (URP High Fidelity 설정 필요). 라이팅 시나리오 블렌딩도 지원합니다.

---

## 4. Reflection Probes (반사광)

금속 재질이나 거울을 표현하려면 주변 환경이 비쳐야 합니다.
Reflection Probe는 해당 위치에서 360도 사진(Cube Map)을 찍어서 저장해둡니다.

- **Box Projection**: 실내 환경(방)에서 반사 위치가 어긋나 보이는 것을 보정해주는 기술입니다.
- **Blending**: 두 개의 리플렉션 프로브 영역이 겹칠 때, URP는 비용 문제로 보통 1개만 선택하거나 간단히 블렌딩합니다.

---

## 5. 실시간 GI (SSGI / Ray Tracing)

Unity 6 URP는 하드웨어 사양이 받쳐준다면 베이크 없이 실시간 GI를 구현할 수도 있습니다.

### 5.1 SSGI (Screen Space Global Illumination)

화면 공간(Depth & Normal Buffer) 정보를 이용해서, 현재 화면에 보이는 정보만으로 간접광을 계산합니다.

- 장점: 별도의 베이크가 필요 없음. 동적인 물체에도 반응함.
- 단점: 화면 밖의 물체는 빛을 반사하지 못함.

---

## 6. HLSL 구현: GI 데이터 샘플링

커스텀 쉐이더에서 GI 데이터를 가져오고 싶다면 `Lighting.hlsl`의 헬퍼 함수를 쓰면 됩니다.

```hlsl
// 1. Light Map 혹은 Light Probe 샘플링 (Diffuse GI)
// bakedGI 변수에 간접광 색상이 담김
float3 bakedGI = SampleSH(normalWS);

// 2. Reflection Probe 샘플링 (Specular GI)
// 반사 벡터와 거칠기(Roughness) 필요
// GlossyEnvironmentReflection은 URP 내부 함수
float3 reflection = GlossyEnvironmentReflection(reflectVector, roughness, occlusion);
```

> **주의**: 커스텀 쉐이더를 짤 때 `Meta Pass`를 구현하지 않으면, 이 쉐이더가 적용된 물체는 라이트맵 베이킹 시스템에서 "빛을 반사하지 않는 검은 물체"로 인식됩니다. (GI에 기여하지 않음).
