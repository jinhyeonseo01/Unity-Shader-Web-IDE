# 전역 쉐이더 변수 (Global Shader Variables) 심층 분석

## 1. 개요

**Global Shader Variable**은 Unity 프로젝트 내의 **모든 쉐이더**가 공유하는 전역 변수 공간입니다.
마치 C#의 `public static` 변수처럼 동작하며, 주로 씬(Scene) 전체에 영향을 주는 환경 데이터(Environment Data)를 전달하는 데 사용됩니다.

### 1.1 사용 사례 (Use Cases)

- **날씨 시스템**: 바람의 방향(`_GlobalWindDir`), 세기(`_WindStrength`), 비 내림 정도(`_RainIntensity`).
- **게임플레이**: 플레이어의 위치(`_PlayerPosition`), 팀 컬러(`_TeamColor`).
- **시간**: 쉐이더 내부 `_Time` 변수 외에, 게임 로직에 동기화된 커스텀 시간(`_GameTime`).
- **포스트 프로세싱 연계**: 특정 렌더링 효과를 위한 전역 마스크나 뎁스 데이터.

---

## 2. 내부 동작 원리 (Under the Hood)

Unity 렌더링 엔진 내부적으로 전역 변수는 특별한 처리를 거칩니다.

1.  **Global Constant Buffer**: Unity는 내부적으로 전역 변수들을 모아두는 거대한 버퍼나 레지스트리(Registry)를 관리합니다.
2.  **Binding**: 쉐이더가 로드되고 컴파일될 때, 이름이 매칭되는 전역 변수가 있다면 해당 쉐이더 프로그램의 Constant Buffer 슬롯에 자동으로 연결합니다.
3.  **Command Buffer**: `Shader.SetGlobal...` 함수는 즉시 GPU 메모리를 바꾸는 것이 아니라, 렌더링 커맨드 큐에 "이 변수 값을 업데이트하라"는 명령을 넣는 방식으로 동작할 때가 많습니다.

---

## 3. C# API 상세 및 최적화

`Shader` 클래스의 정적 메서드를 사용합니다. `Material.Set...`과 달리 인스턴스를 지정할 필요가 없습니다.

### 3.1 ID 캐싱 (String Hashing 회피)

`Shader.PropertyToID`는 문자열을 내부 고유 식별자(int)로 해싱합니다. 문자열 버전을 매 프레임 호출하면 GC 할당과 해싱 오버헤드가 발생하므로 반드시 캐싱해야 합니다.

```csharp
public class EnvironmentManager : MonoBehaviour
{
    // 정적 읽기 전용으로 ID 캐싱
    private static readonly int WindDirId = Shader.PropertyToID("_GlobalWindDirection");
    private static readonly int PlayerPosId = Shader.PropertyToID("_PlayerPosition");

    void Update()
    {
        // 1. Vector 전송
        Vector4 windDir = transform.forward;
        windDir.w = 1.0f; // w 컴포넌트에 강도(Strength)를 채워 보내는 테크닉
        Shader.SetGlobalVector(WindDirId, windDir);

        // 2. Matrix 전송 (최적화 주의: 행렬은 데이터가 큼)
        // Shader.SetGlobalMatrix(...);

        // 3. Texture 전송 (전역 텍스처)
        // Shader.SetGlobalTexture(...);
    }
}
```

### 3.2 CommandBuffer를 이용한 예약 설정

`Shader.SetGlobal...`은 즉시 적용되지만, `CommandBuffer.SetGlobal...`을 사용하면 렌더링 파이프라인의 **특정 시점**에 값이 바뀌도록 예약할 수 있습니다.
이는 "화면의 절반은 A설정으로, 나머지 절반은 B설정으로" 그리는 식의 고급 테크닉에 유용합니다.

```csharp
CommandBuffer cmd = new CommandBuffer();
cmd.SetGlobalFloat(waterLevelId, 5.0f);
// ... 드로우 콜 ...
cmd.SetGlobalFloat(waterLevelId, 10.0f);
// ... 다른 드로우 콜 ...
Graphics.ExecuteCommandBuffer(cmd);
```

---

## 4. HLSL 수신 방법 및 범위(Scope)

### 4.1 선언 위치

Unity 쉐이더(.shader) 파일의 `Properties` 블록에 선언할 필요가 **전혀 없습니다**. HLSL 코드 블록(`HLSLPROGRAM` ~ `ENDHLSL`) 내부, 함수 밖 전역 스코프에 변수명만 일치시켜 선언하면 됩니다.

```hlsl
// UnityShaderVariables.cginc 등에 이미 선언된 내장 변수들과 동일한 방식
float4 _GlobalWindDirection; // C#에서 보낸 이름과 정확히 일치해야 함
float3 _PlayerPosition;

half4 Fragment(Varyings input) : SV_Target
{
    // 일반 변수처럼 사용
    float windStrength = _GlobalWindDirection.w;
    ...
}
```

### 4.2 우선순위 (Override Rules)

매우 중요한 규칙입니다. **Material Property vs Global Variable**
만약 쉐이더에 `_Color`라는 변수가 있고,

1.  `Material.SetColor("_Color", red)`를 호출했고,
2.  `Shader.SetGlobalColor("_Color", blue)`를 호출했다면?

-> **Material의 설정값이 우선**합니다. 전역 변수는 Material에 해당 프로퍼티가 **없거나**, 값이 할당되지 않았을 때의 'Fallback' 혹은 'Default' 값으로 동작하지 않습니다. 그냥 **같은 이름의 변수가 Material Property Block에 있다면 Global 값은 무시됩니다.**

> **설계 팁**: 따라서 전역 변수는 `_Color` 처럼 흔한 이름을 절대 피해아 합니다. 반드시 `_Global_` 접두사나 프로젝트 고유의 네이밍 컨벤션을 따르세요.

---

## 5. Global Keyword (전역 키워드)

변수 값뿐만 아니라 `#pragma multi_compile` 분기를 제어하는 **Keywords**도 전역으로 설정 가능합니다.

```csharp
// 전역적으로 "WINTER_MODE" 쉐이더 기능 켜기
Shader.EnableKeyword("WINTER_MODE");
// 끄기
Shader.DisableKeyword("WINTER_MODE");
```

이는 모든 쉐이더가 동시에 겨울 테마로 바뀌거나, 비에 젖는 효과를 활성화하는 데 매우 효율적입니다. 하지만 너무 잦은 키워드 변경은 쉐이더 베리언트 교체를 유발할 수 있으므로 주의해야 합니다.

---

## 6. 주의사항 & 트러블슈팅

1.  **초기화 문제**: 에디터에서 플레이 모드를 종료해도 `Shader.SetGlobal`로 설정한 값은 **유지될 수 있습니다**. (Unity 에디터의 특성). 따라서 게임 시작 시(`Start`나 `RuntimeInitializeOnLoadMethod`)에 모든 전역 변수를 명시적으로 초기화해주는 코드가 필요합니다.
2.  **데이터 타입 불일치**: C#에서 `SetGlobalVector`로 보내고 HLSL에서 `float`로 받으면 데이터가 꼬이거나 0으로 나올 수 있습니다. `float4`는 `Vector`, `float`는 `Float`로 타입을 엄격히 맞춰야 합니다.
3.  **Texture Sampler**: 전역 텍스처를 사용할 때 Sampler State도 전역 설정을 따릅니다.
