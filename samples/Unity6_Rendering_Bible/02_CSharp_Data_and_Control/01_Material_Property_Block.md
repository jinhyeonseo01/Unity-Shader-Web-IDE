# MaterialPropertyBlock (MPB) 심층 분석 및 최적화

## 1. 개요와 아키텍처 배경

`MaterialPropertyBlock`(이하 MPB)은 Unity 렌더링 시스템에서 **"Material 인스턴싱 없이 프로퍼티를 오버라이드"**하기 위한 핵심 메커니즘입니다.

### 1.1 Material 인스턴싱의 함정

Unity에서 `Renderer.material`에 접근하여 값을 수정하는 순간 `(Clone)`이 생성됩니다.

```csharp
// 나쁜 예
void Update() {
    // 이 순간 새로운 Material 인스턴스가 메모리에 할당됩니다.
    // 오브젝트가 1000개라면 1000개의 Material 복사본이 생깁니다.
    GetComponent<Renderer>().material.color = Color.red;
}
```

이는 CPU 메모리 증가뿐만 아니라, **배칭(Batching)을 깨뜨려** 드로우 콜(Draw Call)을 폭발적으로 증가시키는 주원인입니다.

### 1.2 MPB의 작동 원리 (C++ 엔진 레벨)

MPB는 별도의 Material 객체를 생성하지 않습니다. 대신, 렌더링 파이프라인이 오브젝트를 그리기 직전(`DrawCall` 수행 직전), GPU에 바인딩된 **Uniform Buffer(Constant Buffer)의 일부 값만 교체**하도록 명령합니다.
즉, **"이 메쉬를 그릴 때는 원래 Material을 쓰되, `_BaseColor`만 이걸로 바꿔서 그려라"**라는 식의 메타데이터 패킷입니다.

---

## 2. 고급 사용 패턴 (Best Practices)

실무 수준의 MPB 구현 패턴입니다.

### 2.1 Static Caching 및 재사용

MPB 인스턴스를 매번 `new` 할 필요가 없습니다. 재사용이 가능하므로 멤버 변수나 정적 변수로 캐싱해야 GC(Garbage Collection)를 방지할 수 있습니다.

```csharp
using UnityEngine;

public class OptimizedColorChanger : MonoBehaviour
{
    private Renderer _renderer;

    // 정적 변수로 선언하여 모든 인스턴스가 하나의 MPB를 재사용할 수도 있습니다
    // (단, 동시에 여러 쓰레드에서 접근하거나 꼬이지 않게 주의. 보통 멤버 변수가 안전)
    private static MaterialPropertyBlock _mpb;
    private static readonly int BaseColorId = Shader.PropertyToID("_BaseColor");

    void Awake()
    {
        _renderer = GetComponent<Renderer>();
        if (_mpb == null)
            _mpb = new MaterialPropertyBlock();
    }

    public void SetColor(Color color)
    {
        // 1. 기존에 설정된 값들을 가져옵니다 (생략 시 기존 오버라이드 값 초기화됨)
        _renderer.GetPropertyBlock(_mpb);

        // 2. 값 변경
        _mpb.SetColor(BaseColorId, color);

        // 3. 적용
        _renderer.SetPropertyBlock(_mpb);
    }
}
```

### 2.2 Texture Sheet Animation (Sprite 아님)

쉐이더에서 `_MainTex_ST` (Tiling/Offset)를 조작하여 메쉬 기반의 프레임 애니메이션을 만들 때 MPB는 필수적입니다.

```csharp
_mpb.SetVector(MainTexST_Id, new Vector4(tilingX, tilingY, offsetX, offsetY));
```

이렇게 하면 수백 명의 군중 캐릭터가 각자 다른 애니메이션 프레임을 재생하더라도 **단 하나의 Draw Call**로 처리될 수 있습니다 (GPU Instancing과 결합 시).

---

## 3. GPU Instancing과 MPB의 결합

MPB의 진정한 강력함은 GPU Instancing과 결합될 때 나옵니다.
Unity URP 쉐이더에서 "Enable GPU Instancing"을 체크했더라도, 단순히 위치만 다르면 인스턴싱되지만 **색상이 다르면 배칭이 깨질 수 있습니다**. 하지만 MPB를 통해 색상을 전달하면 인스턴싱이 유지됩니다.

### 3.1 쉐이더에서 구현해야 할 사항 (HLSL)

단순히 `CBUFFER`에 변수를 넣는 것으로는 MPB의 인스턴싱 데이터를 받을 수 없습니다. `UNITY_INSTANCING_BUFFER` 매크로를 사용해야 합니다.

```hlsl
// 1. 인스턴싱 버퍼 정의
UNITY_INSTANCING_BUFFER_START(Props)
    UNITY_DEFINE_INSTANCED_PROP(float4, _BaseColor)
    UNITY_DEFINE_INSTANCED_PROP(float, _Cutoff)
UNITY_INSTANCING_BUFFER_END(Props)

// 2. Vertex Shader 구조체
struct Attributes
{
    float4 positionOS : POSITION;
    UNITY_VERTEX_INPUT_INSTANCE_ID // 필수
};

struct Varyings
{
    float4 positionCS : SV_POSITION;
    UNITY_VERTEX_INPUT_INSTANCE_ID // 필수 (Fragment로 전달 위함)
};

// 3. Vertex Function
Varyings Vertex(Attributes input)
{
    Varyings output;
    UNITY_SETUP_INSTANCE_ID(input); // 인스턴스 ID 설정
    UNITY_TRANSFER_INSTANCE_ID(input, output); // ID 전달
    ...
}

// 4. Fragment Function
half4 Fragment(Varyings input) : SV_Target
{
    UNITY_SETUP_INSTANCE_ID(input); // 인스턴스 ID 다시 셋업

    // MPB로 전달된 값 접근 매크로
    float4 color = UNITY_ACCESS_INSTANCED_PROP(Props, _BaseColor);
    return color;
}
```

---

## 4. SRP Batcher vs MPB (기술적 충돌과 해결)

이 부분은 많은 개발자가 혼동하는 부분입니다.

- **SRP Batcher**: "동일한 Shader Variant를쓰면 Material이 달라도 묶어준다". (엄밀히는 CBUFFER 바인딩만 갈아끼움).
- **GPU Instancing (w/ MPB)**: "동일한 Mesh와 Material이면 한번에 그린다".

**Q: 둘 다 켜면 어떻게 되나요?**
A: **충돌합니다.** 일반적으로 Unity는 **SRP Batcher를 우선**시합니다. 하지만 Renderer에 MPB가 설정되어 있으면 Unity는 *해당 오브젝트를 SRP Batcher 경로에서 제외*하고 Instancing 경로를 태울 수 있습니다 (조건 충족 시).

**권장 전략**:

1.  오브젝트가 서로 다른 모양(Mesh)이고 Material 파라미터만 다르다 -> **SRP Batcher**가 유리.
2.  오브젝트가 같은 모양(Mesh)이고(예: 나무, 풀, 군중) 색상만 다르다 -> **GPU Instancing + MPB**가 압도적으로 유리.

---

## 5. 성능 주의사항

1.  **Renderer.SetPropertyBlock 호출 비용**: 이 함수는 공짜가 아닙니다. 매 프레임 모든 오브젝트에 대해 호출하면 CPU 오버헤드가 발생할 수 있습니다. 값이 바뀔 때만(`dirty` 플래그 패턴) 호출하세요.
2.  **데이터 초기화**: MPB를 재사용할 때 `Clear()` 메서드를 통해 내부 딕셔너리를 비워주는 것이 안전할 때가 있습니다. 그렇지 않으면 이전에 세팅한 불필요한 프로퍼티가 계속 남아서 전송될 수 있습니다.
3.  **Hierarchy 구조**: 부모 오브젝트의 MPB 값은 자식에게 상속되지 않습니다. 각 Renderer마다 개별 적용해야 합니다.
