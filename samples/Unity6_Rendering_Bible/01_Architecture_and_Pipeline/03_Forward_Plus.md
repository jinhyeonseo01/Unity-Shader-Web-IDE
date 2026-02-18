# Forward+ Rendering (포워드 플러스) 심층 분석

## 1. 배경: 왜 Forward+인가?

**Forward+ Rendering**은 기존 "Forward Rendering"의 단순함과 "Deferred Rendering"의 라이팅 처리 능력을 결합한 현대적인 렌더링 기법입니다. Unity 2023.2부터 URP에 정식 도입되었으며, **Unity 6 URP의 기본(Standard) 렌더링 경로**입니다.

### 1.1 기존 Forward Rendering의 한계

- **문제점**: 전통적인 포워드 렌더링은 오브젝트당 픽셀 쉐이더가 실행될 때, 모든 활성화된 조명을 순회해야 했습니다. 성능 문제로 인해 오브젝트 하나에 영향을 줄 수 있는 조명 개수를 엄격히 제한했습니다 (Pixel Light 4~8개).
- **증상**: 씬에 조명이 많으면, 중요한 조명 몇 개만 선택되고 나머지는 갑자기 꺼지는 **라이트 팝핑(Light Popping)** 현상이 발생하여 품질이 급격히 떨어집니다.

### 1.2 Deferred Rendering의 한계

- **문제점**: 조명 개수는 무제한에 가깝지만, **G-Buffer**라 불리는 거대한 텍스처 여러 장을 생성해야 하므로 **메모리 대역폭(Memory Bandwidth)**을 엄청나게 소모합니다. 이는 특히 모바일 기기에서 치명적입니다.
- **제약**: 반투명(Transparent) 물체 처리가 어렵고, MSAA(안티앨리어싱) 적용이 까다롭습니다.

---

## 2. Forward+ 작동 원리 (Tile-based Light Culling)

Forward+의 핵심은 **"화면을 타일로 나누고, 각 타일에 필요한 조명 리스트만 추려낸다"**입니다. 전체 씬의 조명을 다 계산하는 것이 아니라, 해당 픽셀 근처에 있는 조명만 검사하는 것입니다.

### 2.1 3단계 프로세스

1.  **Depth Prepass (깊이 우선 패스)**
    - 먼저 장면의 깊이(Z-Buffer) 정보를 렌더링합니다. 이렇게 하면 각 타일 내의 픽셀들이 카메라로부터 얼마나 떨어져 있는지(Min Z, Max Z) 알 수 있습니다.

2.  **Light Culling (Compute Shader)**
    - 화면을 작은 격자(예: 16x16 픽셀)로 나눕니다.
    - 각 타일의 깊이 범위(Z-Range)와 절두체(Frustum)를 계산하여, 이 타일 공간과 겹치는 광원(Light)들을 선별합니다.
    - 선별된 광원들의 인덱스 리스트를 GPU 메모리(Buffer)에 저장합니다.

3.  **Final Shading (최종 렌더링)**
    - 실제 오브젝트를 그릴 때, 픽셀 쉐이더는 자신이 속한 타일의 인덱스를 조회합니다.
    - 그 타일에 할당된 조명 리스트(예: 3, 5, 21번 조명)만 반복문을 돌며 계산합니다.

### 2.2 Z-Binning (최적화)

Unity 6의 구현체는 단순 타일링을 넘어 **Z-Binning** 기술을 사용합니다. 같은 타일 내에서도 깊이에 따라 조명 리스트를 더 세분화하여, 불필요한 연산을 더욱 줄입니다.

---

## 3. Forward+의 장점과 기술적 특성

| 특성            | 설명                                                                                                       |
| :-------------- | :--------------------------------------------------------------------------------------------------------- |
| **조명 개수**   | 하드웨어 성능만 받쳐준다면 이론상 **무제한**. (실제 설정에서는 타일당 256개 등으로 제한 가능)              |
| **반투명 지원** | Deferred와 달리 반투명 오브젝트도 똑같은 로직으로 완벽하게 조명을 받을 수 있습니다.                        |
| **MSAA 지원**   | 하드웨어 MSAA를 문제없이 사용할 수 있습니다.                                                               |
| **메모리 효율** | G-Buffer를 쓰지 않으므로 대역폭 소모가 적습니다. (모바일 친화적)                                           |
| **재질 표현**   | 쉐이더 모델이 복잡해도(예: Anisotropic Hair, Skin) G-Buffer 구조에 구애받지 않고 자유롭게 구현 가능합니다. |

---

## 4. Unity 6 설정 및 사용 가이드

### 4.1 활성화 방법

1.  프로젝트의 `URP Asset`을 선택합니다.
2.  **Rendering** 탭 -> **Rendering Path**를 **Forward+**로 설정합니다.
3.  아무런 추가 설정 없이도 씬의 조명 제한이 풀리는 것을 확인할 수 있습니다.

### 4.2 쉐이더 작성 가이드 (HLSL)

커스텀 쉐이더를 작성할 때, Forward+를 지원하기 위해 복잡한 코드를 짤 필요는 없습니다. URP 라이브러리가 대부분 추상화해두었습니다.

```hlsl
// URP Lighting.hlsl 내부 로직 (개념적 코드)

// 픽셀의 화면 좌표(ScreenUV)를 기반으로 조명 리스트를 가져옴
uint lightCount = GetAdditionalLightCount(inputData, mask, aoFactor);

// URP가 내부적으로 Forward+ 인지 아닌지에 따라 다른 로직을 수행함
for (uint lightIndex = 0; lightIndex < lightCount; lightIndex++)
{
    // Forward+일 경우: 타일별 리스트에서 실제 라이트 데이터를 가져옴
    // Simple Forward일 경우: 전역 리스트에서 가져옴
    Light light = GetAdditionalLight(lightIndex, inputData, mask, aoFactor);

    // 조명 계산 (Lambert, Blinn-Phong 등)
    color += LightingPhysicallyBased(brdfData, light, inputData.normalWS, inputData.viewDirectionWS);
}
```

> **주의**: `_ADDITIONAL_LIGHTS` 키워드는 반드시 활성화되어 있어야 합니다. 쉐이더 그래프(Shader Graph)를 쓴다면 자동으로 처리됩니다.

### 4.3 플랫폼 제약 사항

- **Compute Shader 필수**: Forward+의 핵심인 Light Culling은 Compute Shader를 사용합니다. 따라서 OpenGLES 3.0 구형 기기 등 Compute Shader를 지원하지 않는 하드웨어에서는 자동으로 **Simple Forward**로 폴백(Fallback)됩니다.
- **Target Architectures**: PC(DX11+), Console, Vulkan/Metal을 지원하는 최신 모바일 기기.

---

## 5. 성능 고려사항 (Performance)

Forward+가 만능은 아닙니다.

1.  **Overdraw에 취약**: G-Buffer를 쓰는 Deferred는 픽셀당 딱 한 번만 라이팅 연산을 하지만, Forward+는 오브젝트가 겹쳐 있으면(Overdraw) 겹친 만큼 라이팅 연산을 중복 수행합니다. 파티클이 화면을 가득 채우는 상황에서는 성능이 저하될 수 있습니다.
2.  **Depth Prepass 강제**: Light Culling을 위해 Depth Prepass가 필수적으로 선행되어야 하므로, 버텍스 연산 비용이 두 배로 들 수 있습니다 (버텍스가 매우 많은 씬에서는 부담일 수 있음).
