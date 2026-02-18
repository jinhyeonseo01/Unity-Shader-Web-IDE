# 커스텀 포스트 프로세싱 (Custom Post-Processing) 완전 정복

## 1. URP 포스트 프로세싱 아키텍처

Unity URP에서 포스트 프로세싱은 **Volume Framework**를 통해 제어됩니다. 사용자가 씬에 `Global Volume`을 배치하고 값을 조절하면, **ScriptableRenderFeature**가 그 값을 읽어서 실제 화면 렌더링에 반영하는 구조입니다.

### 1.1 구성 요소 3형제

1.  **VolumeComponent (C#)**: 데이터 컨테이너. Inspector UI 담당.
2.  **ScriptableRenderFeature (C#)**: 렌더링 파이프라인에 Pass를 끼워넣는 연결 고리.
3.  **Shader (HLSL)**: 실제 픽셀을 변조하는 로직.

---

## 2. 1단계: Volume Component 작성 (데이터 정의)

`UnityEngine.Rendering.VolumeComponent`를 상속받아 데이터를 정의합니다. 이 코드는 에디터와 런타임 모두에서 데이터를 들고 있는 역할을 합니다.

```csharp
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

[Serializable, VolumeComponentMenuForRenderPipeline("Custom/Glitch Effect", typeof(UniversalRenderPipeline))]
public class GlitchVolume : VolumeComponent, IPostProcessComponent
{
    // float, color, int, bool 등은 전용 Parameter 클래스로 감싸야 애니메이션/블렌딩이 됩니다.

    [Tooltip("글리치 강도")]
    public ClampedFloatParameter intensity = new ClampedFloatParameter(0f, 0f, 1f);

    [Tooltip("가로 스캔라인 개수")]
    public IntParameter scanLines = new IntParameter(10);

    [Tooltip("색상 분산 효과")]
    public ColorParameter tint = new ColorParameter(Color.white);

    // IPostProcessComponent 인터페이스 구현
    // 이 효과가 현재 활성화 상태인지 판단하는 로직
    public bool IsActive() => intensity.value > 0f && active;

    // 타일 기반 렌더링(디퍼드 등) 호환 여부 - 포스트 프로세싱은 보통 false
    public bool IsTileCompatible() => false;
}
```

---

## 3. 2단계: Render Feature & Pass (Render Graph)

Unity 6 스타일의 Render Graph를 사용하여 Pass를 구현합니다.

### 3.1 Feature 구현

```csharp
public class GlitchFeature : ScriptableRendererFeature
{
    class GlitchPass : ScriptableRenderPass
    {
        private Material _material;
        private string _profilerTag = "Glitch Pass";

        // Pass 내부에서 사용할 데이터
        class PassData
        {
            public TextureHandle Source;
            public Material Mat;
        }

        public GlitchPass(Material mat)
        {
            _material = mat;
        }

        public override void RecordRenderGraph(RenderGraph renderGraph, ContextContainer frameData)
        {
            // 1. Volume Stack에서 데이터 가져오기
            var stack = VolumeManager.instance.stack;
            var component = stack.GetComponent<GlitchVolume>();

            // 활성화 안 됐으면 패스 등록 자체를 안 함 (성능 절약)
            if (component == null || !component.IsActive()) return;

            var resources = frameData.Get<UniversalResourceData>();
            TextureHandle cameraColor = resources.activeColorTexture;

            // 2. 패스 등록
            using (var builder = renderGraph.AddRasterRenderPass<PassData>(_profilerTag, out var passData))
            {
                passData.Source = cameraColor;
                passData.Mat = _material;

                // Shader에 파라미터 전달 (매 프레임)
                passData.Mat.SetFloat("_Intensity", component.intensity.value);
                passData.Mat.SetInt("_ScanLines", component.scanLines.value);
                passData.Mat.SetColor("_TintColor", component.tint.value);

                builder.UseTexture(passData.Source, AccessFlags.Read);
                builder.SetRenderAttachment(resources.activeColorTexture, AccessFlags.Write); // 화면에 덮어쓰기? (주의)

                // * 중요 Strategy *:
                // 포스트 프로세싱은 보통 (Source) -> (Temp) -> (Source)로 복사하는 핑퐁 방식이 필요합니다.
                // URP Render Graph에서는 'Blitter.BlitCameraTexture'가 이를 내부적으로 처리해주기도 하지만,
                // 가장 안전한 방법은 'SwapBuffer' 패턴을 쓰는 것입니다.

                builder.SetRenderFunc((PassData data, RasterGraphContext context) =>
                {
                    // Full Screen Pass 그리기
                    Blitter.BlitTexture(context.cmd, data.Source, new Vector4(1, 1, 0, 0), data.Mat, 0);
                });
            }
        }
    }

    [SerializeField] private Shader shader;
    private Material _material;
    private GlitchPass _pass;

    public override void Create()
    {
        if (shader != null) _material = CoreUtils.CreateEngineMaterial(shader);
        _pass = new GlitchPass(_material);

        // 투명 물체 다 그리고, 다른 포스트 프로세싱 직전에 실행
        _pass.renderPassEvent = RenderPassEvent.BeforeRenderingPostProcessing;
    }

    public override void AddRenderPasses(ScriptableRenderer renderer, ref RenderingData renderingData)
    {
        if (renderingData.cameraData.cameraType == CameraType.Game)
            renderer.EnqueuePass(_pass);
    }
}
```

---

## 4. 3단계: Full Screen Shader (Draw Fullscreen Triangle)

전통적으로는 사각형(Quad) 메쉬를 그렸지만, 최신 방식은 **삼각형 하나**로 화면 전체를 덮는 방식(Big Triangle)을 사용합니다. (버텍스 쉐이더 호출 4번 -> 3번으로 최적화 및 Quad 경계선 이슈 제거).

`Blit.hlsl`을 포함하면 Vertex Shader를 짤 필요가 없습니다.

```hlsl
Shader "Hidden/Custom/Glitch"
{
    Properties
    {
        _MainTex ("Source", 2D) = "white" {}
    }

    SubShader
    {
        Tags { "RenderType"="Opaque" "RenderPipeline"="UniversalPipeline" }
        ZTest Always ZWrite Off Cull Off

        Pass
        {
            Name "GlitchPass"

            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag

            // URP Core 필수 함수
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            // Blit용 유틸리티 (Vert 함수가 여기 들어있음)
            #include "Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl"

            float _Intensity;
            int _ScanLines;
            float4 _TintColor;

            half4 Frag (Varyings input) : SV_Target
            {
                // input.texcoord에 화면 UV가 들어옴
                float2 uv = input.texcoord;

                // 글리치 로직: UV를 옆으로 찍찍 긋기
                float scanline = step(0.5, sin(uv.y * _ScanLines * 3.14 + _Time.y * 10.0));
                uv.x += scanline * _Intensity * 0.05;

                // Blitter가 전달해주는 텍스처 이름은 보통 '_BlitTexture' 임
                half4 color = SAMPLE_TEXTURE2D(_BlitTexture, sampler_LinearClamp, uv);

                return color * _TintColor;
            }
            ENDHLSL
        }
    }
}
```

---

## 5. 최적화 팁

1.  **쉐이더 변종 줄이기**: 포스트 프로세싱용 쉐이더는 보통 `multi_compile`을 쓰지 않습니다. 키워드가 필요하다면 `local keyword`를 쓰거나 분기를 최소화하세요.
2.  **Half Precision**: 색상 변조 작업은 `half`로 충분합니다. UV 좌표만 `float`을 쓰세요.
3.  **RenderPassEvent**: 불투명한 물체만 처리해도 된다면 `AfterRenderingOpaques`에 배치하여 오버헤드를 줄일 수 있는지 고민해보세요. 하지만 보통은 반투명 이펙트까지 다 포함해야 하므로 `BeforeRenderingPostProcessing`이 표준입니다.
