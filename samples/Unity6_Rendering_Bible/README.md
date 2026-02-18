# Unity 6 Rendering Bible (Professional Edition)

**Unity 6 Universal Render Pipeline (URP) 완전 정복을 위한 심층 기술 문서집입니다.**

이 자료는 단순한 기능 소개를 넘어, **GPU 아키텍처, 수학적 이론, 엔진 내부 동작 원리(Under the Hood), 그리고 실무 레벨의 최적화 패턴**을 다룹니다. 테크니컬 아티스트(TA)와 그래픽스 프로그래머가 실무에서 바로 참고할 수 있도록 작성되었습니다.

> Unity 6.3은 에디터 버전 표기로는 **`6000.3.x`** 계열입니다. (예: 6000.3.0f1)  
> “최신 정보 기반”으로 학습하려면, 항상 릴리즈 노트/패키지 체인지로그를 같이 확인하는 습관이 필요합니다.  
> 자세한 가이드는 **[`00_Unity_6_3_Rendering_Update_Notes.md`](./00_Unity_6_3_Rendering_Update_Notes.md)** 를 참고하세요.

---

## 📂 챕터별 목차 (Table of Contents)

### 0. Study Guide (학습 가이드)

- **[`00_Study_Guide.md`](./00_Study_Guide.md)**: 이 문서를 “교재”처럼 쓰는 방법(환경설정, 추천 순서, 실습 로드맵).
- **[`00_Labs_and_MiniProjects.md`](./00_Labs_and_MiniProjects.md)**: 실습 미션 모음(체크리스트/합격 기준/확장 과제).
- **[`00_Unity_6_3_Rendering_Update_Notes.md`](./00_Unity_6_3_Rendering_Update_Notes.md)**: Unity 6.3(=6000.3) 기준 렌더링/쉐이더 변화 포인트와 업그레이드 체크리스트.
- **[`00_Glossary.md`](./00_Glossary.md)**: 렌더링/쉐이더 용어 사전(URP/SRP/Render Graph/HLSL/색공간 등).

### 1. Architecture & Pipeline (아키텍처)

URP의 근간이 되는 SRP 구조와 렌더링 흐름을 이해합니다.

- **[`01_SRP_Intro.md`](./01_Architecture_and_Pipeline/01_SRP_Intro.md)**: Scriptable Render Pipeline의 철학, URP vs HDRP 비교, Minimal 아키텍처 구현.
- **[`02_URP_Lifecycle.md`](./01_Architecture_and_Pipeline/02_URP_Lifecycle.md)**: 프레임 렌더링 순서 상세 분석, `RenderPassEvent` 주입 시점 완벽 가이드.
- **[`03_Forward_Plus.md`](./01_Architecture_and_Pipeline/03_Forward_Plus.md)**: Unity 6 표준인 Forward+ (Tile-based Light Culling) 알고리즘 심층 분석.
- **[`04_URP_Renderer_Features_Design.md`](./01_Architecture_and_Pipeline/04_URP_Renderer_Features_Design.md)**: Renderer Feature 설계 원칙(렌더 그래프/카메라/리소스 수명 관점).
- **[`05_URP_Settings_Quality_Deep_Dive.md`](./01_Architecture_and_Pipeline/05_URP_Settings_Quality_Deep_Dive.md)**: URP Asset/Renderer/Quality 설정이 프레임/품질에 미치는 영향 지도.

### 2. C# Data & Control (데이터 핸들링)

CPU(C#)에서 GPU(Shader)로 데이터를 효율적으로 전송하는 방법들입니다.

- **[`01_Material_Property_Block.md`](./02_CSharp_Data_and_Control/01_Material_Property_Block.md)**: **(필독)** Draw Call 폭발을 막는 MPB 패턴, GPU Instancing 연동.
- **[`02_Global_Shader_Variables.md`](./02_CSharp_Data_and_Control/02_Global_Shader_Variables.md)**: 전역 변수(Uniform) 처리, CommandBuffer 활용법.
- **[`03_ComputeBuffer_StructuredBuffer.md`](./02_CSharp_Data_and_Control/03_ComputeBuffer_StructuredBuffer.md)**: 대용량 데이터 버퍼(StructuredBuffer) 메모리 레이아웃 및 최적화.
- **[`04_SRP_Batcher_Requirements.md`](./02_CSharp_Data_and_Control/04_SRP_Batcher_Requirements.md)**: CPU 비용을 0으로 만드는 SRP Batcher의 엄격한 호환성 규칙.
- **[`05_CommandBuffer_Patterns.md`](./02_CSharp_Data_and_Control/05_CommandBuffer_Patterns.md)**: 커맨드 버퍼의 “올바른” 사용 패턴과 함정(스톨/가비지/동기화).
- **[`06_GraphicsBuffer_AsyncGPUReadback.md`](./02_CSharp_Data_and_Control/06_GraphicsBuffer_AsyncGPUReadback.md)**: GraphicsBuffer/AsyncGPUReadback로 고성능 데이터 파이프라인 구성.

### 3. HLSL Language & Functions (쉐이더 언어)

HLSL 작성의 기초 체력과 URP 내부 라이브러리 해부입니다.

- **[`Math_Functions_Basics.md`](./03_HLSL_Language_and_Functions/Math_Functions_Basics.md)**: `lerp`, `smoothstep` 등 필수 수학 함수의 기하학적 의미와 성능 팁.
- **[`Space_Transformations.md`](./03_HLSL_Language_and_Functions/Space_Transformations.md)**: 5단계 좌표 변환(OS -> WS -> VS -> CS -> SS) 및 행렬 활용.
- **[`Texture_Sampling_Macros.md`](./03_HLSL_Language_and_Functions/Texture_Sampling_Macros.md)**: 멀티플랫폼 호환을 위한 매크로(`SAMPLE_TEXTURE2D`) 사용법.
- **[`04_URP_Library_Internals.md`](./03_HLSL_Language_and_Functions/04_URP_Library_Internals.md)**: `Core.hlsl`, `Lighting.hlsl` 등 URP 핵심 내부 파일 구조 분석.
- **[`05_Derivatives_Mip_Lod.md`](./03_HLSL_Language_and_Functions/05_Derivatives_Mip_Lod.md)**: ddx/ddy/fwidth, Mip 선택, Grad/Lod 샘플링 실전.
- **[`06_Surface_Structs_URP.md`](./03_HLSL_Language_and_Functions/06_Surface_Structs_URP.md)**: URP의 SurfaceData/InputData/BRDFData 구조로 “조명”을 해부하기.

### 4. Render Graph System (렌더 그래프)

Unity 6 렌더링의 핵심, 지연 실행(Retained Mode) 아키텍처입니다.

- **[`01_RenderGraph_Basics.md`](./04_Render_Graph_System/01_RenderGraph_Basics.md)**: Render Graph 개념, Transient Memory 관리, 마이그레이션 가이드.
- **[`02_Writing_Custom_Pass.md`](./04_Render_Graph_System/02_Writing_Custom_Pass.md)**: `AddRasterRenderPass`, `Blitter` API를 이용한 커스텀 패스 작성 실전.
- **[`03_RecordRenderGraph_Migration_Checklist.md`](./04_Render_Graph_System/03_RecordRenderGraph_Migration_Checklist.md)**: 레거시 패스를 Render Graph로 옮길 때의 체크리스트/금지사항/샘플.
- **[`04_RenderGraph_Debugging_and_Culling.md`](./04_Render_Graph_System/04_RenderGraph_Debugging_and_Culling.md)**: Pass culling, 리소스 수명, 디버깅 루프(검은 화면의 80%).

### 5. Lighting & Shadows (조명과 그림자)

현대적인 렌더링의 꽃, 조명 연산의 깊이 있는 이론입니다.

- **[`01_Lighting_Models.md`](./05_Lighting_and_Shadows/01_Lighting_Models.md)**: 커스텀 라이팅 루프 작성법 (Main Light + Additional Lights).
- **[`02_PBR_Theory_and_Implementation.md`](./05_Lighting_and_Shadows/02_PBR_Theory_and_Implementation.md)**: 에너지 보존 법칙, BRDF, Microfacet 이론 완벽 정리.
- **[`03_Shadows_and_Atlas.md`](./05_Lighting_and_Shadows/03_Shadows_and_Atlas.md)**: Shadow Mapping 원리, CSM, PCF 필터링, Shadow Atlas 할당 로직.
- **[`04_Global_Illumination.md`](./05_Lighting_and_Shadows/04_Global_Illumination.md)**: Lightmap, Light Probe(SH), Unity 6 APV, Reflection Probe.
- **[`05_IBL_ReflectionProbes_SH.md`](./05_Lighting_and_Shadows/05_IBL_ReflectionProbes_SH.md)**: IBL, SH, Reflection Probe(박스 프로젝션/블렌딩)로 “환경광” 마스터.
- **[`06_APV_Deep_Dive.md`](./05_Lighting_and_Shadows/06_APV_Deep_Dive.md)**: Adaptive Probe Volumes(APV) 실전(베이킹/스트리밍/품질-성능 트레이드오프).

### 6. Optimization & Debugging (최적화)

60fps 방어를 위해 반드시 알아야 할 프로파일링 기술입니다.

- **[`01_Frame_Debugger_Mastery.md`](./06_Optimization_and_Debugging/01_Frame_Debugger_Mastery.md)**: 배칭 실패 원인(Batch Breaking) 분석 및 Render Graph Viewer 활용.
- **[`02_Mobile_Optimization.md`](./06_Optimization_and_Debugging/02_Mobile_Optimization.md)**: 모바일 TBDR 아키텍처 특성, Load/Store Action, Alpha Test의 위험성.
- **[`03_Shader_Variant_Management.md`](./06_Optimization_and_Debugging/03_Shader_Variant_Management.md)**: 쉐이더 변종 폭발 방지, `shader_feature` vs `multi_compile`, 스트리핑 전략.
- **[`04_GPU_Profiling_RenderDoc.md`](./06_Optimization_and_Debugging/04_GPU_Profiling_RenderDoc.md)**: GPU 병목을 “증거”로 잡는 툴체인(RenderDoc/PIX/Xcode) 실전.
- **[`06_Shader_Optimization_Cookbook.md`](./06_Optimization_and_Debugging/06_Shader_Optimization_Cookbook.md)**: 분기/정밀도/대역폭/루프/텍스처 샘플 최적화 레시피 모음.

### 7. Effects & Patterns (특수 효과)

- **[`01_Noise_and_Patterns.md`](./07_Shader_Effects_and_Patterns/01_Noise_and_Patterns.md)**: 고급 노이즈 알고리즘 (Value, Perlin, Voronoi, Domain Warping) 코드.
- **[`02_Parallax_Mapping.md`](./07_Shader_Effects_and_Patterns/02_Parallax_Mapping.md)**: 깊이감을 속이는 기술, POM(Parallax Occlusion Mapping) 구현.

### 8. Post Processing (후처리)

- **[`01_Custom_Post_Processing.md`](./08_Post_Processing/01_Custom_Post_Processing.md)**: Volume Component + Render Graph 연동 + Full Screen Shader.
- **[`02_Gaussian_Blur_Algorithm.md`](./08_Post_Processing/02_Gaussian_Blur_Algorithm.md)**: Separable Kernel 최적화 및 Dual Filtering (Down/Upsampling).
- **[`03_Color_Grading_Tonemapping.md`](./08_Post_Processing/03_Color_Grading_Tonemapping.md)**: HDR/노출/톤매핑/컬러그레이딩 파이프라인을 “렌더러 관점”에서 이해.
- **[`05_TAA_MotionVectors.md`](./08_Post_Processing/05_TAA_MotionVectors.md)**: 모션 벡터·지터·재투영 기반 TAA 설계(고스팅/샤프닝 포함).

### 9. Compute Shaders (GPGPU)

- **[`01_Compute_Shader_Basics.md`](./09_Compute_Shaders/01_Compute_Shader_Basics.md)**: 스레드 그룹 구조, 메모리 모델(UAV), `DrawIndirect`를 이용한 GPU 파티클.
- **[`02_PrefixSum_Scan.md`](./09_Compute_Shaders/02_PrefixSum_Scan.md)**: Prefix Sum(Scan)으로 모든 GPU 알고리즘의 기반 다지기.
- **[`05_Indirect_Draw_and_Culling.md`](./09_Compute_Shaders/05_Indirect_Draw_and_Culling.md)**: GPU 프러스텀/오클루전 컬링 + Indirect Draw로 “GPU-Driven” 맛보기.

### 10. Advanced Graphics Techniques (심화 그래픽스)

- **[`01_SSR_SSGI.md`](./10_Advanced_Graphics_Techniques/01_SSR_SSGI.md)**: SSR/SSGI의 원리(깊이버퍼 기반 레이마칭)와 디노이즈/품질 튜닝.
- **[`03_GPU_Occlusion_Culling.md`](./10_Advanced_Graphics_Techniques/03_GPU_Occlusion_Culling.md)**: Hi-Z 기반 GPU 오클루전 컬링 설계(프레임 구조/버퍼/동기화).
- **[`05_XR_Rendering_Foveated.md`](./10_Advanced_Graphics_Techniques/05_XR_Rendering_Foveated.md)**: XR 렌더링(싱글패스/멀티뷰/포비에이티드/DRS) 실전 체크리스트.

---

## 📈 학습 로드맵 (Learning Path)

1.  **입문자**: 0(Study Guide) -> 1(아키텍처) -> 3(HLSL 기초) -> 5(라이팅 기본)  
2.  **중급자**: 2(C#↔GPU 데이터) -> 4(Render Graph) -> 8(후처리)  
3.  **전문가**: 6(최적화) -> 9(GPGPU) -> 10(심화: SSR/오클루전/XR)

이 문서는 Unity 6 정식 릴리즈(LTS) 기준으로 작성되었습니다. 버전 업데이트에 따라 API가 변경될 수 있으므로 `URP_Library_Internals.md`를 참고하여 실제 코드를 확인하는 습관을 들이세요.
