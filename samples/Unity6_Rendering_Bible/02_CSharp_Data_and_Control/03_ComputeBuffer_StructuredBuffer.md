# ComputeBuffer & StructuredBuffer 데이터 핸들링

## 1. 개요: 텍스처 그 이상의 데이터

그래픽스 프로그래밍에서 텍스처(Texture)는 훌륭한 데이터 컨테이너지만, 구조화된 데이터(Struct)나 배열(Array)을 다루기에는 한계가 있습니다.
**ComputeBuffer** (또는 최신 Unity 버전의 **GraphicsBuffer**)는 GPU 메모리에 **임의의 바이너리 데이터**를 할당하고, C#과 쉐이더 간에 데이터를 자유롭게 주고받을 수 있게 해주는 강력한 도구입니다.

### 1.1 주요 사용처

- **Boids Simulation**: 수천 마리의 물고기/새의 위치, 속도, 방향 계산.
- **Particle System**: GPU 기반 파티클의 상태 관리.
- **Procedural Geometry**: 메쉬 데이터(Vertex, Index)를 실시간으로 생성.
- **Debug Data**: 쉐이더 내부 값을 `RWStructuredBuffer`에 기록해서 C#으로 읽어와 `Debug.Log`로 출력.

---

## 2. 메모리 레이아웃: C# vs HLSL (매우 중요)

C#의 구조체 메모리 배치와 HLSL의 메모리 배치가 **1바이트라도 어긋나면** 데이터는 깨집니다. 이를 맞추는 것이 핵심입니다.

### 2.1 데이터 정렬 (Padding & Alignment)

HLSL의 `StructuredBuffer`는 기본적으로 4바이트 정렬을 따르지만, `float3` 같은 타입은 주의가 필요합니다. HLSL에서 `struct`는 **16바이트(float4) 정렬**을 선호하는 경우가 많습니다 (std140 규칙 등).
가장 안전한 방법은 **4바이트(float) 단위로 꽉 채워(Packing)** 구조체를 설계하는 것입니다.

#### 나쁜 예 (Padding 발생 위험)

```csharp
// C#
struct BadData {
    Vector3 pos; // 12 bytes
    float heat;  // 4 bytes (총 16 bytes - 운 좋게 맞을 수 있음)
    bool isActive; // 1 byte -> 3 bytes Padding ???
};
```

#### 좋은 예 (명시적 사이즈)

```csharp
// C#
struct AgentData {
    public Vector3 position; // 12 bytes
    public float velocity;   // 4 bytes
    public Vector4 color;    // 16 bytes
}; // Total: 32 bytes (2의 거듭제곱 혹은 16의 배수가 가장 성능이 좋음)
```

```hlsl
// HLSL
struct AgentData {
    float3 position;
    float velocity;
    float4 color;
};
```

---

## 3. 구현 프로세스 (Step-by-Step)

### 3.1 C# 구현

Unity 2021부터는 `ComputeBuffer`와 `GraphicsBuffer`가 공존합니다. 기능은 유사하나 `GraphicsBuffer`가 최신 API(`DrawProcedural` 등)와 호환성이 더 좋습니다. 여기서는 범용적인 `ComputeBuffer`로 설명합니다.

```csharp
using UnityEngine;
using System.Runtime.InteropServices; // Marshal.SizeOf 사용

public class BufferManager : MonoBehaviour
{
    // 구조체 정의
    struct AgentData {
        public Vector3 position;
        public float velocity;
        public Vector4 color;
    }

    private ComputeBuffer _buffer;
    private AgentData[] _cpuData;
    public int count = 1000;

    void Start()
    {
        int stride = Marshal.SizeOf(typeof(AgentData)); // 32 bytes

        // 1. 버퍼 생성
        // ComputeBufferType.Default는 StructuredBuffer를 의미
        _buffer = new ComputeBuffer(count, stride, ComputeBufferType.Default);

        // 2. 초기 데이터 설정
        _cpuData = new AgentData[count];
        for(int i=0; i<count; i++) {
            _cpuData[i] = new AgentData {
                position = Random.insideUnitSphere * 10f,
                velocity = Random.Range(1f, 5f),
                color = Color.white
            };
        }
        _buffer.SetData(_cpuData); // GPU로 업로드
    }

    void Update()
    {
        // 매 프레임 업데이트가 필요하다면 SetData를 호출 (대역폭 주의!)
        // 보통은 Compute Shader로 GPU 안에서만 데이터를 돌립니다.

        // 쉐이더에 바인딩
        GetComponent<Renderer>().material.SetBuffer("_AgentBuffer", _buffer);
    }

    void OnDestroy()
    {
        // 3. 반드시 해제 (메모리 누수 방지)
        if (_buffer != null) {
            _buffer.Release();
            _buffer = null;
        }
    }
}
```

### 3.2 HLSL 구현

```hlsl
// 데이터 구조체 정의
struct AgentData {
    float3 position;
    float velocity;
    float4 color;
};

// 1. 읽기 전용 (Vertex/Fragment Shader용)
StructuredBuffer<AgentData> _AgentBuffer;

// 2. 읽기/쓰기 가능 (Compute Shader용, UAV)
// RWStructuredBuffer<AgentData> _AgentRWBuffer;

Varyings Vertex(Attributes input, uint instanceID : SV_InstanceID)
{
    Varyings output;

    // 인스턴스 ID로 배열 접근
    AgentData data = _AgentBuffer[instanceID];

    // 데이터 활용
    float3 worldPos = input.positionOS + data.position;
    output.positionCS = TransformWorldToHClip(worldPos);
    output.color = data.color;

    return output;
}
```

---

## 4. 고급: Async GPU Readback (비동기 읽기)

GPU에서 계산된 결과(예: 충돌 감지 결과)를 CPU로 가져와야 할 때, `buffer.GetData()`를 쓰면 치명적입니다.
`GetData()`는 **GPU가 작업을 다 끝낼 때까지 메인 스레드를 멈추고 기다립니다(Stall)**. 성능을 수십 ms 갉아먹는 주범입니다.

대신 **AsyncGPUReadback**을 사용해야 합니다.

```csharp
void RequestData()
{
    // 비동기 요청: "GPU야, 이 버퍼 다 처리되면 나한테 좀 보내줘. 기다리진 않을게."
    AsyncGPUReadback.Request(_buffer, OnCompleteReadback);
}

void OnCompleteReadback(AsyncGPUReadbackRequest request)
{
    if (request.hasError) return;

    // 데이터 도착. 이때는 기다리지 않고 바로 읽을 수 있음.
    var data = request.GetData<AgentData>();
    // 처리 로직...
}
```

---

## 5. StructuredBuffer vs ConstantBuffer vs Texture

| 특징          | ConstantBuffer (UnityPerMaterial) | StructuredBuffer              | Texture (2D/3D)     |
| :------------ | :-------------------------------- | :---------------------------- | :------------------ |
| **용량**      | 매우 작음 (64KB 이하 권장)        | **매우 큼** (GB 단위 가능)    | 큼                  |
| **접근 방식** | 변수 이름으로 접근                | **배열 인덱스** (`buffer[i]`) | UV 좌표 + Sampler   |
| **용도**      | Material 프로퍼티 (Color, Float)  | 파티클, 메쉬 데이터, 리스트   | 이미지, 노이즈, LUT |
| **속도**      | 캐시 적중률 최상 (가장 빠름)      | 인덱스 접근에 따라 다름       | 텍스처 캐시 활용    |

> **결론**: 몇 개의 변수라면 `CBUFFER`, 수천 개의 데이터라면 `StructuredBuffer`를 사용하세요.

---

## 6. GraphicsBuffer (Unity 2021+) 관련

`ComputeBuffer`는 레거시 성격이 강해지고 있습니다. `GraphicsBuffer`는 Vertex Buffer나 Index Buffer로 직접 바인딩하여 `DrawProcedural`을 호출할 때 훨씬 유연합니다. API 사용법은 99% 동일하므로, 신규 프로젝트라면 `GraphicsBuffer`로 이름을 바꿔 사용하는 것을 권장합니다. Target을 명시해야 합니다.

```csharp
// StructuredBuffer 용도로 생성
var gb = new GraphicsBuffer(GraphicsBuffer.Target.Structured, count, stride);
```
