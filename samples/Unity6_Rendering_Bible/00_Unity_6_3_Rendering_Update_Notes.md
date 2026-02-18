# Unity 6.3(=6000.3) 렌더링/쉐이더 업데이트 노트

이 문서는 “Unity 6.3에서 그래픽스/쉐이더 학습을 할 때 **달라진 점/확인해야 할 점**”을 한 곳에 모은 체크리스트입니다.

> Unity는 Unity 6.x를 **6000.x** 버전 표기로도 제공합니다.  
> 예: Unity 6.3 = **6000.3.x**

---

## 1. 반드시 확인해야 하는 3가지 “소스 오브 트루스”

1. **Unity Editor Release Notes (6000.3 계열)**
   - 에디터/플랫폼/그래픽스 모듈 단의 변화가 가장 먼저 잡힙니다.
2. **URP 패키지(Change Log)**
   - 그래픽스 기능 변화의 상당수는 패키지(URP/HDRP/ShaderGraph)로 옵니다.
3. **Manual / Scripting API**
   - “설명”과 “실제 API 계약”은 여기서 확인해야 합니다.

참고 링크(공식):

- Unity 6000.3.0f1 Release Notes: https://unity.com/releases/editor/whats-new/6000.3.0f1
- URP Render Graph(개요/모드): https://docs.unity3d.com/6000.0/Documentation/Manual/urp/render-graph-introduction.html

---

## 2. Unity 6.3에서 학습 관점으로 중요한 변경 포인트(렌더링/쉐이더)

아래 항목은 “학습 자료 업데이트가 필요한 지점” 중심으로 요약합니다.  
(세부는 릴리즈 노트에서 버전별로 확인하세요.)

### 2.1 Render Graph: 호환성 모드(Compatibility Mode)의 “한계”를 전제로 학습

URP에서 Render Graph는 **기본(Default) 모드**이며, 레거시/호환성 모드는 임시 방편입니다.

- Compatibility Mode는 “일부 패스는 Render Graph, 일부는 레거시”가 섞이는 구조라서
  - 리소스 수명 추론이 어려워지고
  - 패스 culling/alias 최적화가 약해질 수 있습니다.
- 학습/실무 모두에서 목표는:
  - `ScriptableRenderPass.Execute(...)` 중심 사고 →  
    `RecordRenderGraph(...)` 중심 사고로 전환

> 공식 문서 기준으로도 Compatibility Mode는 미래 버전에서 제거 예정이라는 뉘앙스가 있습니다(문서 참고).

### 2.2 Shader Graph: 템플릿/툴링 변화는 “결과”보다 “출력된 HLSL”로 확인

Shader Graph는 버전별로 템플릿/생성 코드가 바뀔 수 있습니다.  

- 같은 그래프라도 생성된 패스/키워드/멀티 컴파일이 달라질 수 있습니다.
- “왜 이 기능이 느리지?”의 답은 대부분
  - 생성된 HLSL의 분기/샘플링/정밀도
  - 패스 구성(DepthOnly/ShadowCaster/Meta 등)
  - 키워드/변종(Variants)
  에 있습니다.

학습/디버깅 습관:

1. Shader Graph 결과물의 **Generated Code**를 항상 확인
2. Frame Debugger에서 “어떤 패스가 실제로 호출되는지” 확인
3. `Shader Variant Log`/스트리핑 설정으로 변종 폭발을 관리

### 2.3 XR/멀티뷰 환경: “타일 기반 최적화”와 뷰 개수의 변화 가능성

Unity는 릴리즈 노트에서 URP의 XR 관련 최적화/뷰 지원 관련 업데이트를 종종 포함합니다.

- XR은 뷰(눈) 개수, 렌더 타겟 레이아웃(Texture2DArray 등), MSAA/DRS 같은 선택이
  “후처리” 비용/대역폭에 직접 영향을 줍니다.
- XR 환경에서 가장 많이 터지는 문제:
  - 포비에이티드/DRS에서 업스케일링 후처리 품질 저하
  - 모션 벡터/리프로젝션 기반 효과(TAA/SSR)의 고스팅
  - 타일 기반 GPU에서의 Load/Store 비용 폭증

### 2.4 Render Graph API의 “작은 변화”도 커스텀 패스에 큰 영향을 줌

Render Graph는 URP의 핵심이기 때문에, 작은 API 변화도 커스텀 패스 코드에 영향을 줍니다.

- 예: “글로벌 텍스처 바인딩”을 어디에서/어떤 인터페이스로 하느냐
- 예: Raster/Compute 패스의 커맨드 버퍼 추상화 변경

학습 시에는 “정확한 메서드 이름”을 외우는 것보다,

- **리소스 선언(읽기/쓰기)**
- **패스의 부작용(글로벌 바인딩, UAV 쓰기, 카메라 컬러 교체)**
- **패스 culling 조건**

을 중심으로 사고하는 것이 버전 변화에 강합니다.

### 2.5 (예시) 6000.3.0f1 릴리즈 노트에서 확인되는 그래픽스 관련 항목들

아래는 “공식 릴리즈 노트에서 실제로 등장하는 변화의 예”입니다.  
프로젝트에 적용하기 전에, 반드시 **사용 중인 정확한 6000.3.x 버전의 릴리즈 노트**에서 다시 확인하세요.

- Shader Graph:
  - Terrain용 템플릿/시스템의 개선이 언급될 수 있음(지형 셰이더/템플릿 워크플로우 영향)
- URP (XR):
  - XR에서의 후처리/타일 기반 최적화, 멀티뷰 지원 관련 항목이 언급될 수 있음(플랫폼 비용에 영향)
- Render Graph:
  - 인터페이스/커맨드 버퍼 추상화(IResourceWriter, IRasterCommandBuffer 등) 관련 변화가 언급될 수 있음(커스텀 패스 코드 영향)

---

## 3. Unity 6.3로 올릴 때(또는 6.3에서 시작할 때) 업그레이드 체크리스트

### 3.1 프로젝트/패키지 버전 고정

- 에디터 버전(6000.3.x) 고정
- 패키지(URP/Shader Graph/VFX Graph) 버전 고정
- 팀이면: `Packages/manifest.json`의 변경을 PR로 관리

### 3.2 커스텀 렌더링 코드 점검

- 레거시 `ScriptableRenderPass.Execute(...)` 기반 코드가 있는가?
  - 있으면 `RecordRenderGraph(...)` 기반으로 이전 계획 수립
- `CommandBuffer.GetTemporaryRT/ReleaseTemporaryRT` 패턴이 있는가?
  - Render Graph로 가면 “직접 해제” 사고를 버려야 함
- 카메라 스태킹/멀티 카메라에서 커스텀 패스가 안전한가?
  - “한 카메라에서만” 통하던 전역 바인딩/싱글턴 리소스가 깨지기 쉬움

### 3.3 셰이더/키워드/변종 점검

- `multi_compile` 남발 여부
- 플랫폼 분기(모바일/XR)에서 키워드가 폭증하는지
- `shader_feature_local`로 바꿀 수 있는지(가능한 범위 내)

---

## 4. 이 문서집의 “Unity 6.3 대응” 원칙

- 기능 설명은 “원리/구조/디버깅 루프” 중심으로 작성(버전 변화 내성)
- 버전 의존성이 강한 항목은
  - **공식 링크**를 근거로 남기고
  - “확인 방법(어디서 무엇을 봐야 하는지)”을 제공

추천: 이 문서집을 보며 작업할 때 항상 옆에 열어두기

- Unity Release Notes(사용 중인 6000.3.x 버전)
- URP/ShaderGraph 패키지 changelog
- Render Graph Viewer / Frame Debugger
