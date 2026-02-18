# Frame Debugger 프로파일링 및 렌더링 분석 마스터리

## 1. Frame Debugger의 진정한 가치

많은 개발자가 Frame Debugger를 단순히 "렌더링 순서 확인용"으로만 씁니다. 하지만 이것은 GPU가 수행하는 작업의 **청구서(Bill)**를 한 줄 한 줄 검사하는 도구입니다.
배칭이 깨지는 이유, 불필요한 렌더 타겟 클리어, 과도한 쉐이더 키워드 사용 등 성능 저하의 원인을 정확히 짚어낼 수 있습니다.

---

## 2. 배칭 브레이킹(Batch Breaking) 심층 분석

Frame Debugger 우측 상단의 **Why this draw call cannot be batched** 메시지는 성능 최적화의 보물지도입니다.

| 메시지                                                    | 상세 원인 및 해결책                                                                                         |
| :-------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------- |
| **Different Combined Meshes**                             | Static Batching된 그룹이 서로 다릅니다. (어쩔 수 없음).                                                     |
| **Objects have different materials**                      | 가장 흔함. Material 인스턴스가 다르거나, `Renderer.material`로 접근해 `(Clone)`이 생성된 경우입니다.        |
| **Objects use different shader keywords**                 | 같은 Material이라도 내부 옵션(예: `_EMISSION_ON`)이 다르면 다른 쉐이더로 취급됩니다. -> 불필요한 기능 끄기. |
| **Material properties are overridden**                    | `MaterialPropertyBlock`이 사용됨. SRP Batcher가 켜져 있다면 문제 없으나, 꺼져 있다면 배칭이 깨진 것입니다.  |
| **SRP Batcher code path properly was not used...**        | **치명적**. 쉐이더가 SRP Batcher 호환성(CBUFFER 구조 등)을 지키지 않음. 쉐이더 수정 필수.                   |
| **Nodes share the same shader but different keywords...** | Shader Graph에서 사용하지 않는 노드가 키워드를 발생시키는 경우.                                             |

---

## 3. Render Graph Viewer (Unity 6 필수)

Unity 6에서는 기존 Frame Debugger만으로는 부족합니다. **Render Graph Viewer**를 통해 리소스(메모리) 흐름을 봐야 합니다.

### 3.1 주요 분석 포인트

1.  **Culling 확인**: 내가 등록한 Pass가 `Grayed Out` (회색 처리) 되어 있다면, 그 패스의 출력물을 아무도 쓰지 않아서 엔진이 자동으로 생략(Cull)한 것입니다. (의도치 않은 버그일 수도 있고, 최적화일 수도 있음).
2.  **Resource Lifetime**: 타임라인 막대(Bar)를 봅니다.
    - 초록색 막대가 너무 길다면? -> 텍스처를 너무 오랫동안 점유하고 있음.
    - 막대가 겹치지 않는 텍스처들이 같은 색상(메모리 주소)을 공유하는가? -> **Aliasing(메모리 재사용)**이 잘 되고 있는지 확인.
3.  **Synchronization**: 노란색이나 빨간색 경고 아이콘은 **Sync Point(동기화 지점)**가 발생하여 GPU 파이프라인이 멈칫(Stall)하는 구간입니다. (예: Compute Shader 와 Graphics Queue 간의 전환).

---

## 4. RenderDoc 심화 활용

Frame Debugger는 "Unity가 시킨 일"만 보여주지만, **RenderDoc**은 "GPU가 실제로 받은 일"을 보여줍니다.
특히 URP의 `Clear` 명령어나 `Bandwidth` 이슈를 잡는 데 탁월합니다.

### 4.1 Load/Store Action 분석 (모바일 필수)

RenderDoc에서 Render Pass 탭을 열어봅니다.

- **Load Op**: `Load` (읽어오기) vs `Clear` (지우기) vs `DontCare` (무시).
  - 화면 전체를 다 그리는 Skybox가 있다면 초기 `Clear`는 낭비입니다. (`DontCare`가 더 빠름).
- **Store Op**: `Store` (저장) vs `DontCare` (버리기).
  - Depth Buffer를 다음 패스에서 안 쓴다면 반드시 `DontCare`로 설정되어야 대역폭을 아낄 수 있습니다. Unity 설정을 통해 이를 제어해야 합니다.

### 4.2 쉐이더 어셈블리(ISA) 확인

HLSL 코드가 실제 하드웨어 명령어로 어떻게 변환되었는지 볼 수 있습니다.

- `mad` (Multiply-Add) 명령어가 잘 생성되었는가?
- 레지스터(Register) 사용량이 너무 높지 않은가? (레지스터를 많이 쓰면 병렬 처리 효율(Occupancy)이 떨어짐).
