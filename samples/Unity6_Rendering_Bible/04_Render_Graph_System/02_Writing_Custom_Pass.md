# 커스텀 Render Graph Pass 작성 실전 가이드

## 1. URP ScriptableRenderFeature 구조

Render Graph를 사용하더라도 여전히 진입점은 `ScriptableRenderFeature`입니다. 여기서 Pass 인스턴스를 만들고 `AddRenderPasses` 단계에서 그래프에 주입합니다.

### 1.1 기본 템플릿

```csharp
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.Rendering.RenderGraphModule; // 필수 네임스페이스

public class MyCustomFeature : ScriptableRenderFeature
{
    class MyCustomPass : ScriptableRenderPass
    {
        // 1. Pass Data 클래스 정의
        // 람다 함수로 데이터를 넘기기 위한 DTO(Data Transfer Object)
        class PassData
        {
            public TextureHandle Source;
            public TextureHandle Destination;
            public Material EffectsMaterial;
            public float Intensity;
        }

        private Material _material;
        private string _profilerTag = "My Custom Pass";

        public MyCustomPass(Material mat)
        {
            _material = mat;
            // Render Graph 미지원 기기에서도 돌아가게 하려면 false,
            // Unity 6 전용이면 true.
            requiresIntermediateTexture = true;
        }

        // 2. 그래프 기록 (Record)
        public override void RecordRenderGraph(RenderGraph renderGraph, ContextContainer frameData)
        {
            // 리소스 데이터 가져오기
            var resourceData = frameData.Get<UniversalResourceData>();

            // 입력 텍스처 (보통은 카메라 컬러)
            TextureHandle cameraColor = resourceData.activeColorTexture;

            // 출력 텍스처 생성 (Desc 설정)
            // 참고: 카메라 사이즈와 똑같이 만드려면 TextureDesc 대신 그냥 복사도 가능하나,
            // 보통 직접 기술자(Descriptor)를 만듭니다.
            TextureDesc desc = resourceData.cameraColorDesc;
            desc.name = "MyCustomProcessOutput";
            desc.clearBuffer = true;
            desc.clearColor = Color.black;

            TextureHandle destTexture = renderGraph.CreateTexture(desc);

            // 3. 패스 추가 (AddRasterRenderPass)
            // 'PassData' 타입의 인스턴스가 자동으로 생성되어 'passData' 변수로 나옵니다.
            using (var builder = renderGraph.AddRasterRenderPass<PassData>(_profilerTag, out var passData))
            {
                // 데이터 채우기
                passData.Source = cameraColor;
                passData.Destination = destTexture;
                passData.EffectsMaterial = _material;
                passData.Intensity = 1.0f;

                // 의존성 명시 (Builder Pattern)
                // 이걸 안 하면 Graph Compiler가 "어? 이 텍스처 안 쓰네?" 하고 날려버립니다 (Culling).
                builder.UseTexture(passData.Source, AccessFlags.Read);

                // 렌더링 타겟 지정 (SetRenderTarget 대신 사용)
                builder.SetRenderAttachment(passData.Destination, AccessFlags.Write);

                // 4. 실행 로직 (Execute)
                // static 함수로 짜는 것을 강력 권장 (GC 할당 방지)
                builder.SetRenderFunc((PassData data, RasterGraphContext context) =>
                {
                    // 여기서는 'data'와 'context'만 사용 가능. 외부 변수 접근 금지 (Closure 캡처 방지)
                    if (data.EffectsMaterial != null)
                    {
                        // Blitter API 사용 (Unity 6 표준)
                        Blitter.BlitTexture(context.cmd, data.Source, new Vector4(1,1,0,0), data.EffectsMaterial, 0);
                    }
                });
            }

            // 주의: 만약 이 결과물을 다시 화면(Camera Color)으로 복사하고 싶다면?
            // 별도의 Blit Pass를 하나 더 만들거나,
            // 리소스 스왑 로직이 필요할 수 있습니다.
        }
    }

    MyCustomPass _scriptablePass;
    public Material settingsMaterial;

    public override void Create()
    {
        _scriptablePass = new MyCustomPass(settingsMaterial);
        _scriptablePass.renderPassEvent = RenderPassEvent.AfterRenderingTransparents;
    }

    public override void AddRenderPasses(ScriptableRenderer renderer, ref RenderingData renderingData)
    {
        renderer.EnqueuePass(_scriptablePass);
    }
}
```

---

## 2. 주요 API 상세 분석

### 2.1 `GenerateRenderPassClass` 삭제 (GC 최적화)

과거에는 `PassData`를 매번 `new` 해야 했으나, Unity 6의 `renderGraph.AddRasterRenderPass<T>`는 내부적으로 **오브젝트 풀링(Object Pooling)**을 사용합니다.
따라서 `out var passData`로 받은 객체는 재사용된 객체일 수 있으므로, 모든 필드를 확실하게 초기화해야 합니다.

### 2.2 `SetRenderFunc`와 Static Lambda

```csharp
// 나쁜 예 (Closure 할당 발생)
int intense = 5;
builder.SetRenderFunc((data, ctx) => {
    // 외부 변수 'intense'를 캡처함 -> 매 프레임 GC 발생!
    Use(intense);
});

// 좋은 예 (Static)
builder.SetRenderFunc(static (data, ctx) => {
    // 오직 'data' 안에 있는 것만 사용 가능. 빠르고 안전함.
    Use(data.Intensity);
});
```

이 패턴은 Render Graph의 핵심 성능 최적화 포인트입니다.

### 2.3 `Blitter` API

`cmd.Blit`은 더 이상 권장되지 않습니다 (Render Graph에서 TextureHandle을 제대로 인식하지 못할 수 있음).
반드시 `UnityEngine.Rendering.Blitter` 클래스를 사용해야 합니다.

- `Blitter.BlitTexture(cmd, src, scaleBias, material, pass)`
- `Blitter.BlitCameraTexture(...)`

---

## 3. 리소스 읽기/쓰기 권한 (`AccessFlags`)

- `AccessFlags.Read`: 텍스처를 쉐이더 리소스(SRV)로 입력받을 때. (`_MainTex` 처럼 읽음)
- `AccessFlags.Write`: 렌더 타겟(RTV)이나 UAV로 쓸 때.
- `AccessFlags.ReadWrite`: 읽고 쓰기 모두 할 때 (Compute Shader 등).
- **주의**: `SetRenderAttachment`로 설정한 텍스처는 자동으로 Write 권한을 가지므로 `UseTexture`를 또 호출할 필요는 없습니다. 하지만 `AccessFlags.Write`를 명시적으로 적어주는 것이 가독성에 좋습니다.
