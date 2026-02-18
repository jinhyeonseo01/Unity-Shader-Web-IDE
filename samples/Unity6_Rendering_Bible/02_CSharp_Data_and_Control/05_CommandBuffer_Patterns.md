# CommandBuffer 패턴 가이드 (Unity 6.x / URP)

CommandBuffer는 그래픽스 프로그래밍에서 “가장 쉽고 가장 위험한” 도구 중 하나입니다.

- 쉽게: 원하는 GPU 명령을 프레임 중간 어디든 끼워 넣을 수 있다
- 위험: 잘못 쓰면 **프레임 스톨**, **전역 상태 오염**, **멀티 카메라 버그**가 나온다

---

## 1. CommandBuffer를 쓰는 목적을 명확히 하기

### 1.1 대표 목적 4가지

1. **전역 셰이더 변수 바인딩**
   - `SetGlobalTexture`, `SetGlobalBuffer`, `SetGlobalVector` 등
2. **렌더 타겟 제어**
   - 임시 RT, SetRenderTarget, Clear
3. **드로우 호출**
   - `DrawMesh`, `DrawRenderer` 등(단, SRP/URP 구조와 타이밍이 중요)
4. **GPU 작업 스케줄링**
   - Compute dispatch, Copy, Async Readback 관련 준비

### 1.2 “대부분의 경우” 더 나은 선택

URP를 쓰고 있다면, 커맨드 버퍼를 “아무 곳에서나” 실행하기보다 다음을 먼저 고려합니다.

- **Renderer Feature / ScriptableRenderPass**
- **Render Graph 기반 패스** (`RecordRenderGraph`)

커맨드 버퍼는 “패스 내부에서” 도구로 쓰는 편이 안전합니다.

---

## 2. 안전한 기본 패턴

### 2.1 이름/프로파일 스코프는 필수

디버깅이 전부입니다.

```csharp
var cmd = CommandBufferPool.Get("MyEffect");
using (new ProfilingScope(cmd, new ProfilingSampler("MyEffect")))
{
    // 명령 기록
}
context.ExecuteCommandBuffer(cmd);
CommandBufferPool.Release(cmd);
```

### 2.2 전역 바인딩은 “카메라 스코프”로 제한

전역 바인딩은 편하지만, 다음이 문제를 만듭니다.

- 여러 카메라에서 서로 다른 텍스처를 바인딩해야 하는데 덮어씀
- XR(멀티뷰)에서 뷰/레이어 리소스가 섞임

권장:

- 가능한 한 “패스 내부 로컬 바인딩”으로 해결
- 전역 바인딩이 필요하면, **그 바인딩을 소비하는 패스와 최대한 가까이** 배치

---

## 3. 스톨(Stop-the-world)을 만드는 흔한 실수

### 3.1 CPU↔GPU 동기화

아래는 대표적인 “스톨 유발” 패턴입니다.

- GPU가 아직 쓰는 리소스를 CPU가 읽으려 함
- Readback 결과를 “지금 당장” 필요로 해서 대기

이 문서집에서의 원칙:

- **Readback은 한 프레임 이상 늦게 쓰는 구조**를 기본으로 한다
- “바로 필요하다”면, 구조를 다시 설계한다(예: 예측/근사/캐시)

### 3.2 GetTemporaryRT 남발

레거시 패턴으로 임시 RT를 많이 만들면:

- 메모리 파편화/대역폭 증가
- Render Graph 최적화 이점 감소

가능하면 Render Graph로 이전하는 방향을 권장합니다.

---

## 4. 실습 미션

1. **전역 바인딩 충돌 실험**
   - 카메라 2개에서 서로 다른 텍스처를 전역으로 바인딩해보고
   - 어떤 카메라에서 깨지는지 재현 후 해결책 설계
2. **스톨 재현**
   - AsyncGPUReadback 결과를 같은 프레임에서 강제로 소비해보고
   - Profiler에서 스톨을 확인한 뒤, 1프레임 지연 구조로 바꾸기

