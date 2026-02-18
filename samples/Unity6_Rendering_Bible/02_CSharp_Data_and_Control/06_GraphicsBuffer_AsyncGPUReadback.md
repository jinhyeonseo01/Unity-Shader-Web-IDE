# GraphicsBuffer & AsyncGPUReadback 실전

Unity 6.x에서 “C#↔GPU 데이터 파이프라인”을 잘 만들면, 다음이 가능해집니다.

- GPU 파티클/군중/잔디 같은 **대량 인스턴싱**
- Compute 기반의 **컬링/정렬/컴팩트**
- GPU 결과를 CPU로 가져와서 게임 로직에 활용(단, 스톨 없이)

---

## 1. ComputeBuffer vs GraphicsBuffer (개념)

둘 다 GPU 버퍼지만, Unity API/사용처가 다를 수 있습니다.

- ComputeBuffer:
  - 오래된 API, 여전히 많이 사용됨
  - Structured/Append/Counter 등 모델을 쉽게 사용
- GraphicsBuffer:
  - 좀 더 “그래픽스 파이프라인”과 가까운 개념
  - 인덱스/버텍스/구조화 버퍼 등으로 폭넓게 사용

실무 원칙:

- 기존 코드베이스가 ComputeBuffer 중심이면 무리하게 바꾸지 말고
- 새로운 시스템(특히 렌더링 연동)을 짤 때 GraphicsBuffer를 우선 고려

---

## 2. 버퍼 레이아웃(메모리)부터 설계하기

### 2.1 규칙 3가지

1. **16바이트 정렬**을 의식하기(특히 float3/half3)
2. CPU(C#) 구조체와 HLSL 구조체가 **완전히 동일한 바이트 레이아웃**인지 확인
3. 작은 데이터라도 “자주 업데이트”하면 병목이 되므로 업데이트 빈도를 설계

### 2.2 (개념 예시) 구조체 일치

```csharp
// C# (개념)
struct Particle
{
    public Vector3 position; // 12 bytes
    public float lifetime;   // 4 bytes  -> 16 bytes
}
```

```hlsl
// HLSL (개념)
struct Particle
{
    float3 position;
    float lifetime;
};
```

---

## 3. AsyncGPUReadback: “스톨 없는” 읽기 구조

### 3.1 왜 스톨이 생기나?

GPU는 비동기로 일을 합니다. CPU가 “지금 당장 결과 줘”라고 하면,

- GPU 큐를 비우기 위해 기다리거나
- 파이프라인을 강제로 동기화합니다.

결과: 프레임이 끊깁니다.

### 3.2 기본 패턴: 1~N프레임 지연 소비

- 프레임 N에서 Readback 요청
- 프레임 N+1(또는 N+2)에서 결과가 준비되면 소비

```csharp
// 개념 예시: 콜백 기반
AsyncGPUReadback.Request(buffer, request =>
{
    if (request.hasError) return;
    var data = request.GetData<int>(); // 또는 struct
    // 다음 프레임 로직에 반영(즉시 반영 금지)
});
```

### 3.3 함정 3가지

- 매 프레임 너무 큰 버퍼를 읽어오면 결국 대역폭이 병목
- 콜백에서 “무거운 작업”을 하면 메인 스레드가 막힘
- XR/멀티 카메라에서 어떤 카메라의 버퍼를 읽는지 혼동

---

## 4. 실습 미션

1. **작은 버퍼부터**
   - 프레임마다 int 1024개를 GPU에서 쓰고(Compute)
   - CPU로 1프레임 지연해서 읽어오기
2. **스톨 만들기**
   - 같은 코드를 “즉시 소비” 방식으로 바꿔보고, Profiler에서 끊김 확인
3. **데이터 레이아웃 깨보기**
   - float3 다음에 int를 두는 등 구조체를 바꿔서
   - 값이 깨지는 이유를 정렬 관점에서 설명하기

