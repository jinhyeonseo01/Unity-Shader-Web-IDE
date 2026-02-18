# 용어 사전 (Glossary)

그래픽스/쉐이더는 “같은 단어를 다르게 쓰는” 일이 자주 발생합니다.  
이 문서는 Unity/URP 맥락에서 자주 나오는 용어를 **API/현상/실무 함정** 중심으로 정리합니다.

---

## A

### Albedo

- “표면의 기본 반사율”을 뜻하는 경우가 많지만, PBR에서 알베도는
  - 금속/비금속 모델에 따라 역할이 달라집니다.
- 함정: sRGB 텍스처를 Linear로 잘못 해석하면 알베도가 틀어지고, 결국 조명 전체가 틀어집니다.

### APV (Adaptive Probe Volumes)

- Unity 6에서 중요한 GI(간접광) 솔루션 중 하나.
- 실무 포인트:
  - “베이킹”과 “스트리밍”을 같이 생각해야 함
  - 셰이더에서 “어떤 데이터가 들어오는지” (SH/프로브 샘플 방식) 이해가 필요

---

## B

### BRDF (Bidirectional Reflectance Distribution Function)

- “표면이 빛을 어떻게 반사하는지”를 수식으로 모델링한 함수.
- 실무에서 중요한 건:
  - 에너지 보존(과하게 밝아지지 않게)
  - Fresnel/Normal Distribution/Geometry Term의 상호작용

### Batching

- CPU에서 드로우콜 제출 비용을 줄이기 위한 기법.
- Unity에서 흔히 혼재되는 개념:
  - Static Batching / Dynamic Batching
  - SRP Batcher
  - GPU Instancing
- 함정: “배칭이 되면 무조건 빠르다”가 아니라, **메모리/버텍스 중복/상태 변경**까지 같이 봐야 함.

---

## C

### Camera Color / Camera Depth

- URP에서 현재 카메라의 컬러/뎁스 결과 텍스처를 말할 때 자주 쓰는 표현.
- Render Graph 환경에서는 “그 텍스처가 실제로 어떤 핸들/리소스로 존재하는지”가 중요합니다.

### CommandBuffer

- GPU 명령을 “즉시 실행”하는 것이 아니라, 모아서 제출하는 컨테이너.
- 함정:
  - 잘못된 타이밍에 `SetGlobalTexture`를 하면 다른 카메라에 영향
  - `AsyncGPUReadback`을 잘못 쓰면 프레임 스톨 유발

---

## D

### DDX / DDY / FWIDTH

- 픽셀 셰이더에서 화면 공간 변화량(미분)을 구하는 연산.
- 사용처:
  - Mip 선택(Grad 샘플링)
  - 안티앨리어싱/엣지 폭 계산
  - 노이즈/패턴에서 스케일 불변 효과 만들기

---

## F

### Forward+ (Forward Plus)

- Forward 렌더링에서 “픽셀당 조명 제한”을 줄이기 위해, 타일 단위로 조명 리스트를 만들고 픽셀에서 참조하는 방식.
- 함정:
  - 조명 수가 늘면 “연산”도 늘지만, 더 큰 병목은 **대역폭/버퍼 접근**인 경우가 많습니다.

---

## G

### Gamma / Linear

- Gamma: 사람이 느끼는 밝기(비선형) 기반
- Linear: 빛의 물리적 합성(선형) 기반
- 실무 규칙:
  - **조명 연산은 Linear**
  - “표현/저장”에서 sRGB 변환이 붙는 경우가 있음

### GBuffer

- Deferred 렌더링에서 여러 지오메트리 속성(노멀/알베도/러프니스 등)을 저장하는 버퍼.
- URP는 Forward+가 기본이지만, 일부 상황/플랫폼에서 Deferred를 사용할 수 있습니다.

---

## H

### Hi-Z (Hierarchical Z)

- 뎁스 버퍼를 계층적으로 다운샘플해서, 오클루전 테스트를 빠르게 하는 테크닉.
- 주로 쓰임:
  - SSR/SSAO/SSGI 레이마칭에서 빠른 early-out
  - GPU 오클루전 컬링

---

## M

### Motion Vectors

- 픽셀 단위로 “이전 프레임에서 현재 프레임으로 얼마나 움직였는지”를 표현.
- 사용처:
  - TAA(재투영)
  - 모션 블러
  - 일부 SSR/리프로젝션 기반 디노이즈

---

## R

### Render Graph

- 렌더링 패스를 “선언(Record)”하고, 리소스 수명/의존성을 그래프 기반으로 최적화하는 시스템.
- 가장 중요한 사고 전환:
  - “내가 임시 텍스처를 만들고 직접 지우는” 모델 → “그래프가 수명/alias를 관리”하는 모델

### Render Pass

- “어떤 출력(Attachment/Texture)을 만들기 위해 어떤 입력을 읽고 어떤 셰이더로 그리는지”의 단위.
- Render Graph에서는
  - 읽기/쓰기 선언이 곧 “최적화 힌트”가 됩니다.

---

## S

### SRP Batcher

- CPU 비용을 줄이기 위해, 같은 SRP Batcher 호환 셰이더들을 효율적으로 묶어 제출하는 시스템.
- 함정:
  - CBUFFER 레이아웃 규칙을 깨면 배처가 작동하지 않습니다.
  - “GPU Instancing과 다르다”를 명확히 구분해야 합니다.

### Shader Variant

- 키워드/멀티 컴파일로 인해 파생되는 셰이더 컴파일 결과들.
- 실무 함정:
  - 빌드 시간 증가
  - 런타임 로딩/메모리 증가
  - 실제로는 거의 쓰지 않는 조합이 엄청 많아짐

---

## T

### TAA (Temporal Anti-Aliasing)

- 프레임 간 정보를 이용해 계단 현상/노이즈를 줄이는 방식.
- 함정:
  - 모션 벡터 품질이 나쁘면 고스팅
  - 샤프닝이 과하면 링잉
  - UI/투명 오브젝트 처리에서 예외 케이스 다수

