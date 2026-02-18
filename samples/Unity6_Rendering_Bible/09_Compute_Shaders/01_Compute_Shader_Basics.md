# 컴퓨트 쉐이더 (Compute Shader) 아키텍처 및 GPGPU 실전

## 1. GPGPU의 시대

Compute Shader는 렌더링 파이프라인(Vertex -> Fragment)과 완전히 독립적으로 돌아가는 **GPU 범용 연산 프로그램**입니다.

- **용도**: GPU 파티클, Boids 군중 시뮬레이션, 유체 시뮬레이션, 텍스처 프로세싱(Blur, Erosion), 지형 생성.
- **장점**: 수만~수십만 개의 병렬 작업을 순식간에 처리합니다.

---

## 2. 핵심 개념: Thread & Group

Compute Shader를 이해하려면 GPU의 하드웨어 구조를 알아야 합니다.

1.  **Thread (스레드)**: 가장 작은 실행 단위. (예: 픽셀 하나, 파티클 하나).
2.  **Thread Group (그룹)**: 스레드들의 묶음. 하나의 그룹은 하나의 **SM (Streaming Multiprocessor)** 에서 실행됩니다. 그룹 내 스레드끼리는 **공유 메모리(Group Shared Memory)**를 통해 데이터를 빠르게 교환할 수 있습니다.
3.  **Dispatch (발송)**: C#에서 `Dispatch(X, Y, Z)`를 호출하면 X*Y*Z 개의 그룹이 생성되어 GPU에 뿌려집니다.

### ID 시스템 (`SV_DispatchThreadID`)

```hlsl
// [numthreads(8, 8, 1)] : 하나의 그룹 안에 8x8=64개의 스레드가 있다.
// Dispatch(10, 10, 1)   : 이런 그룹을 가로 10개, 세로 10개 만든다.
// 총 스레드 개수 = (8*10) * (8*10) = 80*80 = 6400개.

void CSMain (uint3 id : SV_DispatchThreadID)
{
    // id.x (0 ~ 79), id.y (0 ~ 79)
    // 이 좌표를 이용해 텍스처나 버퍼의 인덱스에 접근합니다.
}
```

### [numthreads] 최적화 팁

하드웨어마다 'Wavefront'(AMD/GCN) 혹은 'Warp'(NVIDIA) 단위로 스레드를 묶어서 실행합니다. 보통 32(NVIDIA) 또는 64(AMD)입니다.
따라서 `numthreads`의 총합은 **64의 배수**로 맞추는 것이 가장 효율적입니다.

- `[numthreads(64, 1, 1)]` (1D 배열 처리)
- `[numthreads(8, 8, 1)]` (2D 텍스처 처리)

---

## 3. 메모리 모델 (Buffers)

Compute Shader에서 사용하는 메모리는 크게 3가지입니다.

1.  **StructuredBuffer<T> / RWStructuredBuffer<T>**
    - 구조체 배열. 가장 많이 씀. Read/Write 가능(`RW`).
    - 범위 체크가 없으므로 인덱스 초과 시 GPU가 뻗거나(Device Lost) 깨진 값이 나옵니다.
2.  **Texture2D<float4> / RWTexture2D<float4>**
    - 텍스처 이미지 처리용. **UAV (Unordered Access View)**라고도 부릅니다.
    - 읽기/쓰기 동시에 가능. Random Access 가능.

3.  **AppendStructuredBuffer / ConsumeStructuredBuffer**
    - 스택(Stack)처럼 데이터를 쌓거나(`Append`) 꺼낼(`Consume`) 수 있는 동적 리스트.
    - 유효한 파티클만 리스트에 모을 때 유용합니다. (Culling).

---

## 4. 실전 패턴: DrawIndirect (GPU Instancing 연동)

Compute Shader로 계산한 파티클 위치 데이터를 **CPU로 가져오지 않고(`GetData` 금지)**, 바로 GPU에서 그리는 기법입니다. 이것이 진정한 GPU 파티클입니다.

### 4.1 `Graphics.DrawMeshInstancedIndirect`

이 함수는 "그릴 개수(Count)"조차 CPU가 모를 때 사용합니다. Compute Shader가 계산한 유효 파티클 개수를 `argsBuffer`에 적어놓으면, GPU가 그 개수만큼 그립니다.

```csharp
// Argument Buffer 구조 (uint 5개)
// [0]: Index Count per Instance (메쉬 인덱스 수)
// [1]: Instance Count (그릴 개수 - Compute Shader가 여기에 씀!)
// [2]: Start Index
// [3]: Base Vertex
// [4]: Start Instance
uint[] args = new uint[5] { mesh.GetIndexCount(0), 0, 0, 0, 0 };
argsBuffer.SetData(args);

// ... Compute Shader가 argsBuffer[1]을 수정함 ...

// 렌더링
Graphics.DrawMeshInstancedIndirect(mesh, 0, material, bounds, argsBuffer);
```

### 4.2 쉐이더 코드 (Procedural Rendering)

```hlsl
// Vertex Shader
StructuredBuffer<ParticleData> _Particles;

Varyings Vertex(uint vID : SV_VertexID, uint iID : SV_InstanceID)
{
    // iID를 이용해 버퍼에서 위치 정보를 가져옴
    ParticleData p = _Particles[iID];

    float3 worldPos = p.position + input.positionOS;
    // ...
}
```

---

## 5. Async Compute (비동기 컴퓨트)

Compute Shader는 렌더링 파이프라인(Graphics Queue)과 별도의 **Compute Queue**에서 병렬로 실행될 수 있습니다.
예를 들어 Shadow Map을 그리는 동안(GPU가 놀고 있는 ALU 자원 활용), 물리 시뮬레이션을 동시에 돌릴 수 있습니다.

Unity CommandBuffer에서 `CommandBufferType.Compute` 또는 `Compute` 큐 타입을 명시하여 실행해야 합니다. (모바일 지원 여부 확인 필수).

---

## 6. 주의사항 (Pitfalls)

1.  **Device Lost (TDR)**: Compute Shader 루프가 너무 길어서 2초 이상 응답이 없으면, OS가 "GPU 감지됨"이라 판단하고 드라이버를 리셋시킵니다. 작업 단위를 작게 쪼개서 `Dispatch`를 여러 번 하세요.
2.  **Race Condition**: 여러 스레드가 동시에 `RWBuffer[0]`에 값을 쓰면 누가 이길지 모릅니다. `InterlockedAdd` 같은 원자적(Atomic) 연산을 써야 하지만 느립니다. 설계 단계에서 충돌을 피해야 합니다.
3.  **Mobile Support**: iOS(Metal), Android(Vulkan) 모두 잘 지원하지만, 오래된 ES 3.0 기기에서는 제약이 많습니다. `SystemInfo.supportsComputeShaders`를 반드시 확인하세요.
