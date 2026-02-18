# PBR 이론 및 물리 기반 렌더링 구현 분석

## 1. PBR (Physically Based Rendering) 개요

PBR은 현실 세계의 빛과 물질의 상호작용을 물리학 법칙에 근거하여 시뮬레이션하는 렌더링 방식입니다. "그럴듯해 보이는" 것이 아니라 **"에너지 보존 법칙에 따라 수학적으로 올바른"** 결과를 목표로 합니다.

URP의 `Lit` 쉐이더는 **Disney Principled BRDF**를 모바일 및 실시간 렌더링에 맞게 간소화한 모델을 사용합니다.

---

## 2. 핵심 이론: 에너지 보존 (Energy Conservation)

PBR의 대전제입니다. **"물체에 들어온 빛의 양보다 나가는 빛의 양이 많을 수 없다."**

$$ Incoming Light = Diffuse + Specular + Absorption $$

물체 표면에 빛이 닿으면 두 가지 일이 일어납니다.

1.  **Refraction (굴절/흡수)**: 표면 안으로 뚫고 들어가서 산란되다가 다시 튀어나옵니다 -> **Diffuse (알베도 색상을 띠게 됨)**.
2.  **Reflection (반사)**: 표면에서 즉시 튕겨 나갑니다 -> **Specular (광원 색상을 띰)**.

### 금속(Metals) vs 비금속(Dielectrics)

- **비금속 (Dielectrics)**: 플라스틱, 나무, 피부 등. 들어온 빛의 대부분이 굴절(Diffuse)되고 약 4%만 반사(Specular)됩니다. 반사광은 하얀색입니다.
- **금속 (Metals)**: 들어온 빛을 거의 100% 반사합니다 (Diffuse가 0에 가까움). 그리고 반사광 자체가 **고유의 색상**을 띱니다 (금은 노란색 반사).

---

## 3. BRDF (Bidirectional Reflectance Distribution Function)

빛이 표면의 한 점 `P`에 입사각 `Wi`로 들어와서 반사각 `Wo`로 나갈 때, 얼마나 많은 빛이 반사되는지를 정의하는 함수입니다. Unity URP는 주로 **Cook-Torrance Specular BRDF**를 사용합니다.

$$ f\_{specular} = \frac{D(h) \cdot F(v, h) \cdot G(l, v, h)}{4 \cdot (n \cdot l) \cdot (n \cdot v)} $$

이 수식은 세 가지 핵심 항(Term)으로 구성됩니다.

### 3.1 D (Distribution): 미세면 정규 분포 함수

- **의미**: 표면의 미세한 굴곡(Microfacets) 중 얼마나 많은 비율이 하프 벡터(H)와 일치하는가? 즉, 하이라이트의 **크기와 모양**을 결정합니다.
- **사용 함수**: GGX (Trowbridge-Reitz) 분포를 사용합니다. `Roughness` 값이 클수록 분포가 넓어져 하이라이트가 퍼지고 흐려집니다.

### 3.2 F (Fresnel): 프레넬 효과

- **의미**: 보는 각도에 따른 반사율의 변화입니다. 정면에서 볼 때보다 **비스듬히 볼 때 반사율이 급격히 증가**하는 현상입니다.
- **사용 함수**: Schlick 근사식 (Schlick's approximation).
  $$ F\_{schlick} = F_0 + (1 - F_0)(1 - (h \cdot v))^5 $$
  여기서 **F0**는 표면을 수직으로 봤을 때의 기본 반사율입니다. (비금속은 0.04, 금속은 알베도 색상).

### 3.3 G (Geometry): 기하 감쇠 함수

- **의미**: 표면의 거칠기 때문에 미세면끼리 서로 빛을 가리는 현상(Self-Shadowing / Masking)을 시뮬레이션합니다.
- **역할**: 거친 표면에서 스펙큘러가 지나치게 밝아지는 것을 방지합니다.

---

## 4. Unity URP에서의 파라미터 매핑

우리가 인스펙터에서 조절하는 값들이 내부 수식에 어떻게 들어가는지 이해해야 합니다.

| 파라미터       | 내부 변수          | 설명                                                                                                                   |
| :------------- | :----------------- | :--------------------------------------------------------------------------------------------------------------------- |
| **Base Color** | `albedo`           | 비금속의 `Diffuse` 색상. 금속의 `F0` (반사 색상).                                                                      |
| **Metallic**   | `metallic` (0~1)   | 0이면 비금속(`F0=0.04`), 1이면 금속(`F0=BaseColor`). 그 사이는 블렌딩.                                                 |
| **Smoothness** | `smoothness` (0~1) | 내부적으로 `PerceptualRoughness = 1 - Smoothness`로 변환됨. 다시 `Roughness = PerceptualRoughness^2` 하여 수식에 사용. |

### 4.1 Smoothness vs Roughness

아티스트는 "매끄러움(Smoothness)"을 직관적으로 이해하지만, 물리학 수식은 "거칠기(Roughness)"를 사용합니다. Unity는 이 둘 사이의 변환을 자동으로 처리합니다. 사람이 인지하는 거칠기는 선형적이지 않기 때문에 제곱 변환이 들어갑니다.

---

## 5. Environment Reflections (IBL)

PBR에서 직접광(Direct Light)만큼 중요한 것이 **간접광(Indirect Light)** 특히 **환경 반사**입니다. 금속 재질은 표면에 주변 환경이 비쳐야 금속처럼 보입니다.

- **Diffuse GI**: Light Probe / Lightmap에서 가져옵니다 (SH: Spherical Harmonics).
- **Specular GI**: Reflection Probe에서 가져옵니다 (Cube Map). 표면의 Roughness에 따라 큐브맵의 Mipmap 레벨을 선택하여 흐릿한 반사를 표현합니다.

> **결론**: PBR 재질을 사용하려면 씬에 반드시 **Reflection Probe**가 배치되어 있어야 합니다. 그렇지 않으면 금속 재질이 까맣게 나옵니다.
