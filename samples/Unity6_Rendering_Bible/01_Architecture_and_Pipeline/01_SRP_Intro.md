# SRP (Scriptable Render Pipeline) 심층 분석

## 1. SRP란 무엇인가?

**SRP (Scriptable Render Pipeline)**는 Unity의 렌더링 아키텍처를 근본적으로 재정의하는 시스템입니다. 과거 Unity의 'Built-in Render Pipeline'은 C++ 엔진 코어 깊숙한 곳에 블랙박스 형태로 존재하여, 개발자가 렌더링 과정을 커스터마이징하는 데 극도로 제한적이었습니다. SRP는 이러한 제약을 철폐하고, **렌더링 루프의 제어권을 C# 레벨로 완전히 이양**한 아키텍처입니다.

Unity 2018에서 처음 실험적으로 도입된 이래, Unity 6에 이르러 SRP는 선택이 아닌 **필수 표준**이 되었습니다. 이제 Unity의 모든 차세대 그래픽스 기능(Render Graph, GPU Resident Drawer 등)은 SRP를 기반으로만 동작합니다.

### 1.1 핵심 철학

- **투명성 (Transparency)**: "어떻게 그려지는지"를 코드로 확인할 수 있습니다.
- **확장성 (Extensibility)**: Rendering Path를 마음대로 수정하거나, 특정 하드웨어에 특화된 전용 파이프라인을 구축할 수 있습니다.
- **세분화 (Granularity)**: 불필요한 기능을 제거하여 프로젝트에 최적화된 린(Lean) 파이프라인 구성이 가능합니다.

---

## 2. SRP 아키텍처 및 작동 원리

SRP는 단순히 "C#으로 짠다"는 개념을 넘어, 엔진(C++)과 스크립트(C#) 간의 정교한 데이터 교환으로 이루어집니다.

### 2.1 주요 클래스 및 역할

SRP를 이해하기 위해서는 다음 세 가지 핵심 클래스의 관계를 파악해야 합니다.

1.  **`RenderPipelineAsset` (설정 및 팩토리)**
    - `ScriptableObject`를 상속받습니다.
    - 프로젝트 뷰에서 파일로 존재하며, 렌더링 품질 설정(그림자 해상도, MSAA 레벨 등)을 저장합니다.
    - **역할**: `CreatePipeline()` 메서드를 통해 실제 렌더링을 수행할 `RenderPipeline` 인스턴스를 생성하는 **팩토리** 역할을 수행합니다.

2.  **`RenderPipeline` (런타임 제어자)**
    - 실제 렌더링 로직이 구현되는 클래스입니다.
    - Unity 엔진은 매 프레임마다 이 클래스의 `Render()` 메서드를 호출합니다.
    - **역할**: 컬링(Culling), 렌더링 명령(Draw Calls), 커맨드 버퍼 실행 등을 조율합니다.

3.  **`ScriptableRenderContext` (명령 수행자)**
    - C# 스크립트와 저수준 그래픽스 API(DirectX, Vulkan, Metal) 사이의 **가교**입니다.
    - 우리가 직접 `GL.Draw` 등을 호출하는 대신, 이 컨텍스트에 "이거 그려줘", "커맨드 버퍼 실행해줘"라고 명령을 예약(Schedule)합니다.
    - `Submit()`을 호출하는 순간 예약된 명령들이 실제 GPU로 전송됩니다.

### 2.2 실행 흐름 (Runtime Flow)

```mermaid
sequenceDiagram
    participant Engine as Unity Engine (C++)
    participant RP as RenderPipeline (C#)
    participant Context as ScriptableRenderContext
    participant GPU as GPU Queue

    Engine->>RP: Render(context, cameras)
    loop Every Camera
        RP->>Context: Culling (CullResults 계산)
        RP->>Context: Setup Camera Properties (뷰/프로젝션 행렬)
        RP->>Context: DrawRenderers (불투명 물체)
        RP->>Context: DrawSkybox
        RP->>Context: DrawRenderers (투명 물체)
        RP->>Context: ExecuteCommandBuffer (후처리 등)
    end
    RP->>Context: Submit()
    Context->>GPU: Flush Commands
```

---

## 3. Unity가 제공하는 Pre-built Pipelines

Unity는 SRP를 기반으로 완성도 높은 두 가지 파이프라인을 제공합니다. 대부분의 프로젝트는 이 둘 중 하나를 선택하여 시작합니다.

### 3.1 URP (Universal Render Pipeline)

- **철학**: "Write Once, Deploy Anywhere". 최고의 확장성과 성능을 지향합니다.
- **특징**:
  - **Forward+ Rendering**: Unity 6부터 기본 채택. 조명 연산의 효율성 극대화.
  - **Render Graph System**: 메모리 관리 및 의존성 처리 자동화.
  - **플랫폼**: 모바일, VR/AR, 닌텐도 스위치, 중급 PC/콘솔.
- **변경점**: 과거 'LWRP(Lightweight)' 시절의 저사양 이미지를 탈피하고, 현재는 물리 기반 렌더링(PBR)과 고품질 그래픽 기능을 대거 탑재하여 HDRP의 영역을 넘보고 있습니다.

### 3.2 HDRP (High Definition Render Pipeline)

- **철학**: "무타협(Uncompromising) 그래픽 품질". 물리적으로 정확한(Physically Correct) 빛의 시뮬레이션.
- **특징**:
  - **Deferred Rendering** 기반 (Forward도 지원하지만 주력은 Deferred).
  - **Volumetric Clouds, Water System** 등 고급 환경 시뮬레이션 내장.
  - **Ray Tracing**의 적극적인 활용.
  - **플랫폼**: 고사양 PC, PS5, Xbox Series X.
- **주의**: 모바일에서는 구동이 사실상 불가능하거나 매우 비효율적입니다.

### 3.3 Built-in vs URP vs HDRP 비교 (Unity 6 기준)

| 기능             | Built-in (Legacy)            | URP (Universal)                                 | HDRP (High Def)       |
| :--------------- | :--------------------------- | :---------------------------------------------- | :-------------------- |
| **렌더링 경로**  | Forward, Deferred (Legacy)   | **Forward+**, Deferred                          | Deferred, Forward     |
| **확장성**       | 낮음 (Command Buffer로 땜질) | **최상** (Render Graph, Scriptable Render Pass) | 높음 (복잡도 높음)    |
| **조명 제한**    | 픽셀당 4~8개                 | **타일당 수백 개 (Forward+)**                   | 타일당 수백 개        |
| **VFX Graph**    | 제한적 지원                  | **완전 지원**                                   | **완전 지원**         |
| **Shader Graph** | 미지원 (일부 꼼수 존재)      | **기본**                                        | **기본**              |
| **권장 대상**    | 레거시 프로젝트 유지보수     | **90%의 신규 프로젝트**                         | AAA급 그래픽 프로젝트 |

---

## 4. Minimal SRP 구현 예제

SRP의 구조를 이해하기 위해 가장 단순한 형태의 파이프라인 코드를 살펴봅시다.

### 4.1 Asset 파일 생성

```csharp
using UnityEngine;
using UnityEngine.Rendering;

[CreateAssetMenu(menuName = "Rendering/MyCustomRenderPipelineAsset")]
public class MyCustomRenderPipelineAsset : RenderPipelineAsset
{
    // 에디터에서 설정할 변수들을 여기에 선언
    public Color clearColor = Color.black;

    // 실제 파이프라인 인스턴스를 생성하여 반환
    protected override RenderPipeline CreatePipeline()
    {
        return new MyCustomRenderPipeline(this);
    }
}
```

### 4.2 Pipeline 인스턴스 구현

```csharp
using UnityEngine;
using UnityEngine.Rendering;

public class MyCustomRenderPipeline : RenderPipeline
{
    private MyCustomRenderPipelineAsset asset;

    public MyCustomRenderPipeline(MyCustomRenderPipelineAsset asset)
    {
        this.asset = asset;
    }

    protected override void Render(ScriptableRenderContext context, Camera[] cameras)
    {
        foreach (var camera in cameras)
        {
            context.SetupCameraProperties(camera);

            // 1. 화면을 특정 색으로 클리어 (지우기)
            var cmd = CommandBufferPool.Get("Clear");
            cmd.ClearRenderTarget(true, true, asset.clearColor);
            context.ExecuteCommandBuffer(cmd);
            CommandBufferPool.Release(cmd);

            // 2. 컬링 (화면 밖 물체 걸러내기)
            if (!camera.TryGetCullingParameters(out var cullingParams))
                continue;
            var cullingResults = context.Cull(ref cullingParams);

            // 3. 불투명 오브젝트 그리기
            var sortingSettings = new SortingSettings(camera) { criteria = SortingCriteria.CommonOpaque };
            var drawingSettings = new DrawingSettings(new ShaderTagId("SRPDefaultUnlit"), sortingSettings);
            var filteringSettings = new FilteringSettings(RenderQueueRange.opaque);

            context.DrawRenderers(cullingResults, ref drawingSettings, ref filteringSettings);

            // 4. 스카이박스 그리기
            context.DrawSkybox(camera);
        }

        // GPU로 명령 전송
        context.Submit();
    }
}
```

---

## 5. Unity 6와 SRP의 미래: Render Graph System

Unity 6에서 SRP는 **Render Graph System**의 완전한 도입으로 또 한 번 진화했습니다.
기존 방식이 "명령을 순서대로 쌓아서 실행"하는 방식이었다면, Render Graph는 "무엇을 만들지 정의하고, 의존성을 분석해 최적의 경로를 계산"하는 방식입니다.

- **자동 메모리 관리**: 사용하지 않는 텍스처 메모리를 알아서 해제하고 재사용합니다.
- **병렬 실행 최적화**: 의존성이 없는 패스들을 자동으로 파악하여 실행 순서를 재배치하거나 병렬화할 잠재력을 가집니다.
- **디버깅**: 그래프 시각화 도구를 통해 렌더링 흐름을 한눈에 볼 수 있습니다.

> **Note**: 앞으로의 URP 커스텀 기능 개발은 `ScriptableRenderPass`를 직접 상속받는 구형 방식에서, `RenderGraph` API를 사용하는 방식으로 전환해야 합니다.
