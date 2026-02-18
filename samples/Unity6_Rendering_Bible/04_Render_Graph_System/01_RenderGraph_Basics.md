# Render Graph 시스템 심층 분석

## 1. 패러다임의 변화

Unity 6 렌더링 파이프라인의 가장 큰 변화는 **"즉시 실행 모드(Immediate Mode)"에서 "지연 실행 모드(Retained Mode)"로의 전환**입니다.

### 1.1 기존 시스템의 문제점 (`ScriptableRenderPass`)

기존에는 `Execute(ScriptableRenderContext context, ...)` 함수 안에서 `GetTemporaryRT`를 호출하고 명령을 바로 큐에 넣었습니다.

- **문제 1**: A 패스에서 만든 임시 텍스처를 B 패스가 쓰고 버릴지, C 패스까지 쓸지 엔진은 알 방법이 없습니다. 그래서 개발자가 `ReleaseTemporaryRT`를 수동으로 관리해야 했고, 실수하면 메모리 누수나 낭비가 발생했습니다.
- **문제 2**: GPU의 비동기 연산(Async Compute)을 활용하려면 복잡한 동기화 장벽(Fence/Barrier)을 직접 쳐야 했습니다.

### 1.2 Render Graph의 해결책

Render Graph는 **"선언(Record)"**과 **"실행(Execute)"**을 분리합니다.

1.  **Record 단계**: "나는 A 텍스처를 읽어서 B 텍스처를 만들 거야. B는 C 패스에서 쓰일 예정이야." 라고 그래프에 신고만 합니다.
2.  **Compilation 단계**: 그래프 전체를 보고 "B 텍스처는 C 패스 이후에는 안 쓰이네? 그럼 그 메모리는 D 패스에서 재활용(Alias)하자!" 라고 최적화 계획을 짭니다.
3.  **Execute 단계**: 최적화된 계획대로 GPU 명령을 수행합니다.

이로 인해 모바일 기기에서의 **Transient Memory(일시적 메모리)** 효율이 극대화됩니다.

---

## 2. Render Graph의 3가지 구성 요소

Render Graph 코드를 처음 보면 낯선 용어들이 등장합니다.

### 2.1 Pass (Render Pass)

- **Raster Pass**: 일반적인 그리기 작업 (Vertex/Pixel Shader). `AddRasterRenderPass`로 추가.
- **Compute Pass**: Compute Shader 작업. `AddComputePass`로 추가.
- **Unsafe Pass**: Render Graph의 관리 밖에서 동작하는 레거시 호환 모드(권장하지 않음).

### 2.2 Resource (Handle System)

렌더 그래프 내부에서는 실제 `Texture`, `RenderTexture`, `ComputeBuffer` 객체를 직접 다루지 않습니다. 대신 **인트형 ID**에 가까운 핸들(Handle)을 사용합니다.

- `TextureHandle`: 텍스처를 가리키는 추상 핸들.
- `BufferHandle`: 버퍼 핸들.
- **특징**: 핸들 자체는 메모리를 차지하지 않습니다. 그래프가 실행될 때 비로소 실제 물리적인 텍스처가 할당됩니다.

### 2.3 ContextData (Frame Data)

프레임 전체에 걸쳐 공유되는 데이터 꾸러미입니다.

- `UniversalResourceData`: 현재 프레임의 핵심 텍스처들(Camera Color, Depth, Motion Vector 등)에 접근할 수 있게 해줍니다.
- `UniversalCameraData`: 카메라 설정 정보.

---

## 3. Render Graph 시각화 (Viewer)

이 모든 복잡한 과정을 눈으로 확인할 수 있는 도구가 Unity 6에 내장되어 있습니다.
**Window > Analysis > Render Graph Viewer**

- **Pass Dependency**: 어떤 패스가 어떤 리소스를 읽고 쓰는지 화살표로 보여줍니다.
- **Resource Lifetime**: 텍스처가 어느 시점에 생성(Alloc)되고 언제 해제(Release)되는지 타임라인으로 보여줍니다.
- **유용성**: "왜 내 패스가 실행이 안 되지?" (Culling됨), "왜 텍스처가 검게 나오지?" (동기화 이슈) 같은 문제를 해결할 때 필수적입니다.

---

## 4. 마이그레이션 가이드 (Legacy -> RG)

기존 `ScriptableRenderPass`를 Render Graph 호환 패스로 바꾸는 것은 선택이 아닌 필수입니다.

| 기능                 | Legacy 코드                   | Render Graph 코드                                  |
| :------------------- | :---------------------------- | :------------------------------------------------- |
| **임시 텍스처 생성** | `cmd.GetTemporaryRT(...)`     | `renderGraph.CreateTexture(desc)`                  |
| **텍스처 해제**      | `cmd.ReleaseTemporaryRT(...)` | **자동 (불필요)**                                  |
| **Blit (복사)**      | `Blit(cmd, src, dst)`         | `Blitter.BlitTexture(cmd, src, dst, ...)`          |
| **타겟 바인딩**      | `cmd.SetRenderTarget(...)`    | `builder.SetRenderAttachment(...)`                 |
| **실행 함수**        | `Execute(Context...)`         | `builder.SetRenderFunc(static (data, ctx) => ...)` |

> **주의**: `RecordRenderGraph` 메서드 안에서 `CommandBuffer`를 직접 꺼내서 `DrawMesh`를 즉시 호출하면 안 됩니다. 반드시 `SetRenderFunc` 내부의 람다 식 안에서 `context.cmd`를 사용해야 합니다.
