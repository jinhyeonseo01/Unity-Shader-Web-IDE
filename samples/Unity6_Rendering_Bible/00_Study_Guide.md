# 학습 가이드 (Study Guide)

이 문서집은 “좋은 글 모음”이 아니라, **Unity 6.x(특히 URP)에서 그래픽스/쉐이더를 실무 수준으로 끌어올리기 위한 커리큘럼**입니다.

---

## 0. 이 문서집이 목표로 하는 것

### 0.1 당신이 얻게 될 능력

- URP가 한 프레임을 **어떤 순서**와 **어떤 리소스 흐름**으로 그리는지 설명할 수 있다.
- Render Graph 기반 커스텀 패스를 “안전하게” 작성하고, **검은 화면/깜빡임/스톨**을 스스로 해결할 수 있다.
- C#↔GPU 데이터 전송에서 병목을 만들지 않고, **Instancing / Indirect / Readback**을 적절히 선택할 수 있다.
- 조명/그림자/PBR에서 “수식”이 아니라 **구현 관점**으로 문제를 진단할 수 있다.
- 최적화가 “감”이 아니라, **측정(Profiler/Frame Debugger/RenderDoc)** 기반으로 진행된다.

### 0.2 비목표(이 문서가 다루지 않는 것)

- 아트 스타일(콘셉트)이나 애니메이션 워크플로우 자체
- Unity 에디터의 일반 사용법(기초 UI, 씬 배치 등)
- 특정 GPU 벤더의 마이크로 최적화(다만 원리/툴 사용법은 다룸)

---

## 1. 권장 선행지식 체크리스트

### 1.1 수학

- 벡터/행렬(내적, 외적, 정규화, 행렬 곱의 의미)
- 좌표계: Object/World/View/Clip/Screen
- 삼각함수/지수함수의 “그래픽스에서의 쓰임”

### 1.2 컴퓨터 그래픽스

- GPU 파이프라인(정점→래스터→픽셀) 기본 흐름
- 텍스처/샘플링(MipMap, 필터링, 압축)
- 색공간(Linear vs Gamma), HDR 개념

### 1.3 Unity/URP

- Material, Shader, Shader Graph, RenderTexture
- URP Asset/Renderer/Volume의 역할 구분
- Frame Debugger를 열고 “드로우콜”을 한 번이라도 따라가 본 경험

---

## 2. Unity 6.3 학습 환경 추천 세팅(프로젝트 단위)

> 아래는 “권장”입니다. 프로젝트 목적에 따라 다르게 가져가도 됩니다.

### 2.1 렌더링 기본 설정

- Color Space: **Linear**
- HDR: 플랫폼 가능하면 **On**(후처리/톤매핑 학습에 유리)
- MSAA: 모바일/VR이면 켜고, PC에서 TAA 학습이면 꺼도 됨(상황별)
- Render Scale / DRS: 실험용으로 토글 가능하게(품질-성능 비교)

### 2.2 샘플 씬 3종(반드시 만들기)

1. **Material Zoo**
   - 금속/비금속, 거칠기 범위, normal/height/emission
   - 같은 머티리얼을 여러 메시에 적용(Instancing/Batching 관찰)
2. **Lighting Zoo**
   - Main/Additional Light, Mixed/Baked, Reflection Probe/APV
   - 그림자 설정을 극단 값으로 바꿔보기(해상도/캐스케이드/필터)
3. **Post Zoo**
   - Bloom/Tonemap/Color Grading/TAA(가능하면) 전부 토글
   - 커스텀 풀스크린 패스 1개 이상 포함

---

## 3. 추천 학습 순서(빠른 성취 → 깊이)

### 3.1 “첫 1주” 루트(많이 막히는 지점 먼저)

1. `01_SRP_Intro.md` → `02_URP_Lifecycle.md`
2. `01_RenderGraph_Basics.md` → `02_Writing_Custom_Pass.md`
3. `01_Frame_Debugger_Mastery.md`

이 3개만 제대로 이해해도, URP 작업에서 “무엇이 어디서 그려지는지” 감이 잡힙니다.

### 3.2 쉐이더 실전 루트(문제 해결이 빨라지는 순서)

1. `Space_Transformations.md`
2. `Texture_Sampling_Macros.md` + `05_Derivatives_Mip_Lod.md`
3. `02_PBR_Theory_and_Implementation.md` → `06_Surface_Structs_URP.md`

---

## 4. 실습(Lab) 운영 방식

각 문서에는 “실습 미션”을 붙일 수 있도록 구성했습니다. 실습의 핵심은 다음 4단계를 반복하는 것입니다.

1. **가설 세우기**: “이 옵션/코드가 바뀌면, 이 리소스가 늘/줄 것이다.”
2. **측정하기**: Frame Debugger/Profiler/RenderDoc로 증거 확보
3. **변경하기**: 설정/코드/쉐이더 수정
4. **검증하기**: 같은 기준으로 다시 측정

### 4.1 최소 실습 10개(추천)

- MPB로 인스턴싱 활성화/비활성화 비교(드로우콜/배칭)
- CommandBuffer로 전역 텍스처/버퍼 바인딩(프레임 순서 확인)
- Render Graph 커스텀 패스 1개 작성(검은 화면/리소스 수명 디버깅)
- 노이즈/패턴 1개를 “텍스처 없이” 구현(연산량 체감)
- PBR 머티리얼에서 roughness/normal이 IBL에 미치는 영향 관찰
- Shadow 설정 3종(해상도/필터/캐스케이드) 비교(품질과 비용)
- HDR+톤매핑을 켰을 때/껐을 때 emissive 표현 비교
- TAA(또는 모션 벡터 기반 후처리)에서 고스팅 원인 찾기
- Compute Scan을 이용해 파티클 “압축/컴팩트”하기
- Indirect Draw로 프러스텀 컬링 파이프라인 구축(최소 예제)

---

## 5. “부실해 보이는” 문제를 막는 사용법

학습 자료는 “항목의 많음”보다, **반복 가능한 문제 해결 루프**가 핵심입니다.

- 문서를 읽을 때마다: “지금 내 프로젝트에서 이걸 어디에 적용할까?”를 1줄로 적기
- 1개 문서를 끝낼 때마다: “증거(캡처/프로파일)”를 남기기
- 새로운 Unity 버전으로 갈 때마다: **릴리즈 노트 기반**으로 “깨질 포인트”를 먼저 확인하기

