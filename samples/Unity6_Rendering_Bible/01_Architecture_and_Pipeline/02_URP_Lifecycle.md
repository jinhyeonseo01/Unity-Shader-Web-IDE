# URP 프레임 라이프사이클 (URP Frame Lifecycle)

## 1. 개요: 라이프사이클을 왜 알아야 하는가?

**URP (Universal Render Pipeline)**가 한 프레임을 그리는 과정은 고정되어 있지 않고, 설정과 커스텀 패스(Render Pass)에 따라 유동적으로 변화합니다. 이 "라이프사이클"을 정확히 이해하는 것은 테크니컬 아티스트와 그래픽스 프로그래머에게 필수적입니다.

- **정확한 개입 시점**: "캐릭터 뒤에 아우라를 그리고 싶다", "화면 전체를 왜곡하고 싶다" 등의 요구사항을 구현할 때, 어느 단계에 끼어들어야(Inject) 하는지 알 수 있습니다.
- **성능 최적화**: 불필요한 텍스처 복사가 일어나는 시점이나, 병목이 발생하는 단계를 파악할 수 있습니다.
- **디버깅**: 화면이 검게 나오거나 오브젝트가 사라졌을 때, 어느 단계에서 문제가 발생했는지 유추할 수 있습니다.

---

## 2. URP Render Loop 상세 분석 (Unity 6 Render Graph 기준)

Unity 6부터는 **Render Graph System**이 기본으로 활성화되어 있습니다. 따라서 기존의 즉시 실행(Execute) 방식이 아닌, **기록(Record) -> 컴파일(Compile) -> 실행(Execute)**의 과정을 거칩니다.

### 2.1 전체 흐름도 (Flowchart)

```mermaid
graph TD
    A[Setup & Culling] --> B[Shadow Rendering]
    B --> C{Depth Prepass?}
    C -- Yes --> D[Depth Only Pass]
    C -- No --> E[Main Rendering]
    D --> E
    subgraph Forward+ Rendering
        E --> F[Light Culling (Compute)]
        F --> G[Opaque Objects]
    end
    G --> H[Skybox]
    H --> I[Transparent Objects]
    I --> J[Post Processing]
    J --> K[UI & Overlay]
```

### 2.2 각 단계별 상세 설명

#### 1. Setup & Culling

- **RenderPipelineManager**가 렌더링을 시작합니다.
- **Camera Culling**: 카메라의 시야(Frustum) 밖이나, 다른 물체에 가려진(Occlusion) 오브젝트를 걸러냅니다.
- **Light Culling (CPU)**: 각 오브젝트에 영향을 주는 실시간 조명을 계산합니다.

#### 2. Shadow Rendering (그림자)

- 가장 먼저 실행되는 무거운 작업 중 하나입니다.
- **Main Light Shadow**: 가장 밝은 빛(주로 태양)의 그림자 맵(Shadow Map)을 그립니다. (Cascade Shadow Map 사용)
- **Additional Lights Shadow**: 포인트 라이트, 스포트 라이트들의 그림자를 하나의 거대한 '그림자 아틀라스(Atlas)' 텍스처에 모아서 그립니다.

#### 3. Depth Prepass (선택적 실행)

- **목적**: 화면의 깊이 정보(`_CameraDepthTexture`)만 미리 그려둡니다.
- **실행 조건**:
  - `Depth Texture` 옵션이 켜져 있을 때.
  - SSA (Screen Space Ambient Occlusion) 같은 효과가 켜져 있을 때.
- **이점**: 뒤에 가려질 복잡한 픽셀 쉐이더 연산을 미리 방지(Early-Z)할 수 있어 성능 최적화에 도움이 되기도 합니다.

#### 4. Light Culling (Forward+ 전용)

- **Compute Shader**를 사용하여 화면을 16x16 등의 타일로 쪼갭니다.
- 각 타일마다 어떤 조명이 영향을 주는지 계산하여 `Z-Binning` 데이터를 생성합니다.
- 이 단계 덕분에 수백 개의 동적 광원을 실시간으로 처리할 수 있습니다.

#### 5. Opaque Rendering (불투명 물체)

- **가장 중요한 단계**: 씬의 대부분을 차지하는 불투명한 물체들을 그립니다.
- **순서**: 카메라에서 가까운 순서대로(Front-to-Back) 그려서, GPU의 'Early-Z Culling' 기능을 극대화합니다. (이미 그려진 픽셀 뒤에 있는 픽셀은 쉐이딩 연산을 건너뜀)
- `RenderQueue`: 0 ~ 2500

#### 6. Skybox & Transparent (반투명 물체)

- **스카이박스**: 불투명 물체를 다 그린 뒤, 빈 공간에 하늘을 그립니다.
- **Transparent**: 유리, 물, 이펙트 파티클 등을 그립니다.
- **순서**: 카메라에서 먼 순서대로(Back-to-Front) 그려야 알파 블렌딩(Alpha Blending)이 올바르게 작동합니다.
- **주의**: 이 단계는 Depth Write를 끄는 경우가 많아, 서로 겹칠 때 정렬 문제가 발생할 수 있습니다.

#### 7. Post Processing (후처리)

- 렌더링된 이미지를 가공합니다.
- **순서**: Bloom -> Tonemapping -> Color Grading -> Vignette 등.
- 이 단계부터는 3D 공간이 아닌 2D 이미지 처리 영역입니다.

---

## 3. 커스텀 렌더 패스 주입 시점 (`RenderPassEvent`)

나만의 그래픽 효과를 추가할 때, `ScriptableRenderPass`를 상속받고 `RenderPassEvent`를 지정해야 합니다. 아래는 주요 이벤트들에 대한 가이드입니다.

| RenderPassEvent                 | 설명 및 용도                                                                             |
| :------------------------------ | :--------------------------------------------------------------------------------------- |
| `BeforeRenderingShadows`        | 그림자조차 그려지기 전. 렌더링 데이터를 조작하거나 초기화할 때 사용.                     |
| `AfterRenderingPrePasses`       | Depth Texture가 생성된 직후. **지형 스캔 이펙트**, **데칼(Decal)** 처리에 적합.          |
| `BeforeRenderingOpaques`        | 불투명 물체 그리기 직전.                                                                 |
| `AfterRenderingOpaques`         | 불투명 물체는 다 그려짐. **Outline(외곽선)** 그리기에 최적. 스카이박스는 아직 안 그려짐. |
| `BeforeRenderingTransparents`   | 스카이박스까지 그려짐. 반투명 물체 그리기 전.                                            |
| `AfterRenderingTransparents`    | 3D 씬이 완성된 상태. 왜곡(Distortion) 효과 등에 적합.                                    |
| `BeforeRenderingPostProcessing` | 후처리 전. 순수 렌더링 결과물에 접근 가능.                                               |
| `AfterRenderingPostProcessing`  | 후처리 후. UI 그리기 직전. 화면 덮는 효과(페이드 인/아웃) 등에 사용.                     |

### 🔍 Tip: Render Graph에서의 데이터 접근

Render Graph 시스템에서는 각 단계(`RenderPassEvent`)마다 접근할 수 있는 텍스처가 엄격히 관리됩니다.
예를 들어, `AfterRenderingOpaques` 시점에는 `CameraColor` 텍스처를 **읽기(Read)**는 가능하지만, 동시에 **쓰기(Write)**는 불가능할 수 있습니다. (임시 텍스처를 만들어 복사해서 써야 함). 이는 GPU 메모리 대역폭을 보호하기 위한 Unity의 안전장치입니다.

---

## 4. G-Buffer와 Deferred Rendering (참고)

URP가 **Deferred** 경로를 사용할 경우 렌더링 순서가 크게 바뀝니다 (특히 모바일보다는 PC 타겟).

1.  **G-Buffer Pass**: 불투명 물체를 그릴 때, 색상 대신 **Albedo, Normal, Metallic/Smoothness** 정보를 각각 별도의 텍스처(G-Buffer)에 기록합니다. ( MRT: Multiple Render Targets 기술 사용)
2.  **Deferred Shading**: G-Buffer 텍스처들을 읽어서 화면 전체의 조명을 한 번에 계산합니다.
3.  이후 Transparent와 Post Processing은 Forward와 동일하게 진행됩니다.

> **선택 가이드**:
>
> - 라이트 개수가 적고 특수한 쉐이딩 모델(카툰 렌더링 등)이 중요하다면 **Forward+**가 유리합니다.
> - 수많은 라이트와 데칼 등을 겹겹이 쌓아야 한다면 **Deferred**가 유리했지만, Unity 6 **Forward+**의 등장으로 그 경계가 모호해졌습니다. 현재는 대부분 **Forward+**를 권장합니다.
