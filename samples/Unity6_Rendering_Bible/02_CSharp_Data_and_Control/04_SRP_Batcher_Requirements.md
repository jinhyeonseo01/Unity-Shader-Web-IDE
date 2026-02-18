# SRP Batcher 호환성 가이드 및 심층 분석

## 1. SRP Batcher의 본질

**SRP Batcher**는 Unity 6(및 URP/HDRP)의 렌더링 성능을 지탱하는 가장 중요한 중추 기술입니다.
많은 개발자가 이를 단순한 "Draw Call 줄이는 기능" 정도로 생각하지만, 실제로는 **CPU의 렌더링 루프 비용(SetPass Call 비용)을 획기적으로 낮추는 아키텍처**입니다.

### 1.1 기존 배칭과의 차이점

| 기술                 | 원리                                               | SRP Batcher와 차이                                    |
| :------------------- | :------------------------------------------------- | :---------------------------------------------------- |
| **Static Batching**  | 메쉬를 런타임 전에 미리 합쳐버림                   | 메모리를 엄청나게 먹음 / 움직이는 물체 불가           |
| **Dynamic Batching** | CPU가 매 프레임 버텍스를 변환해서 합침             | 버텍스가 적은(300개 미만) 물체만 가능 / CPU 부하 높음 |
| **GPU Instancing**   | 같은 메쉬를 한 번에 그림                           | **같은 메쉬**여야 함                                  |
| **SRP Batcher**      | **상태 변경(SetPass)을 최소화**하고 CBUFFER만 교체 | **메쉬가 달라도 됨(!)** / Shader Variant만 같으면 됨  |

> **핵심**: SRP Batcher는 Draw Call 자체를 1개로 합치지는 않습니다(Draw Call 수는 여전히 오브젝트 수만큼 찍힘). 하지만 각 Draw Call 사이에 발생하는 **Render State 변경 비용을 거의 0에 가깝게** 만듭니다. 그래서 수천 개의 Draw Call이 발생해도 프레임이 떨어지지 않는 것입니다.

---

## 2. 호환성 조건 (Strict Requirements)

SRP Batcher가 작동하려면 쉐이더와 데이터 레이아웃이 **엄격한 규칙**을 따라야 합니다. 하나라도 어긋나면 작동하지 않습니다.

### 2.1 "UnityPerMaterial" CBUFFER 필수

쉐이더 내의 **모든 Material Property**는 반드시 하나의 `CBUFFER` 안에 선언되어야 합니다 (Texture, Sampler 제외).

- **블록 이름**: 반드시 **`UnityPerMaterial`** 이어야 합니다.
- **변수 포함**: `Properties`에 노출된 변수 중 `float`, `vector`, `color` 타입은 **모두** 이 안에 있어야 합니다.

```hlsl
// [O] 올바른 예시
CBUFFER_START(UnityPerMaterial)
    float4 _BaseColor;
    float _Smoothness;
    float4 _MainTex_ST; // 텍스처 자체는 밖이어도, Tiling/Offset은 여기 포함
CBUFFER_END

// 텍스처와 샘플러는 CBUFFER 밖이 정상입니다.
TEXTURE2D(_MainTex);
SAMPLER(sampler_MainTex);
```

### 2.2 "UnityPerDraw" CBUFFER

Unity가 내부적으로 사용하는 World Matrix (`unity_ObjectToWorld`) 등의 시스템 변수는 `UnityPerDraw`라는 별도의 거대한 CBUFFER에 모여 있습니다.
SRP Batcher는 **"UnityPerMaterial(재질 데이터)은 GPU에 딱 한 번만 올려두고, 오브젝트 그릴 때마다 UnityPerDraw(변환 행렬)의 오프셋만 바꿔가며 그리는"** 방식입니다.
따라서, 사용자가 실수로 내장 변수(예: `unity_ObjectToWorld` 등)를 재정의하면 배칭이 깨집니다.

---

## 3. 호환성 확인 및 디버깅

### 3.1 Frame Debugger

가장 확실한 확인 방법입니다.

1.  **Window > Analysis > Frame Debugger** 실행.
2.  Enable 클릭 후 씬 렌더링.
3.  **RenderLoop.DrawSRPBatcher** 항목이 존재하는지 확인.
4.  만약 배칭이 깨졌다면, 해당 Draw Call을 클릭했을 때 **"SRP Batcher code path properly was not used because..."** 라는 메시지가 뜹니다.

### 3.2 자주 발생하는 실패 사유 (Why broken?)

- **Material Property Block 사용**: `Renderer.SetPropertyBlock`을 사용하면 해당 오브젝트는 SRP Batcher에서 제외됩니다 (GPU Instancing 경로를 타거나, 그냥 깨짐).
- **Uniform 실종**: 쉐이더 코드에서 변수를 선언했지만 `CBUFFER` 안에 넣는 걸 깜빡함.
- **Particle System**: 쉐이더 호환성이 없는 경우.
- **Skinning**: 애니메이션되는 Skinned Mesh는 SRP Batcher 지원이 까다로웠으나 Unity 최신 버전에서 지원이 강화됨.

---

## 4. 성능 최적화 전략

### 4.1 Shader Variant 관리

SRP Batcher는 **"동일한 Shader Variant"** 끼리만 묶습니다.

- Material A (Keyword: `_NORMALMAP_ON`)
- Material B (Keyword: `_NORMALMAP_OFF`)
  이 둘은 쉐이더 파일이 같아도 **Variant가 다르므로** 배칭되지 않습니다.
  가능하면 키워드 조합을 줄여서 Variant를 통일시키는 것이 좋습니다.

### 4.2 데이터 사이즈

`UnityPerMaterial` CBUFFER의 크기는 작을수록 좋습니다. 사용하지 않는 변수가 잔뜩 들어있으면, 매번 GPU로 전송해야 할 데이터 양이 늘어납니다. 4KB, 64KB 등 GPU 하드웨어에 따라 Fast Path 용량 제한이 있을 수 있으므로 꼭 필요한 변수만 넣으세요.

---

## 5. 결론: 언제 무엇을 써야 하나?

| 상황                                                         | 추천 기술                            |
| :----------------------------------------------------------- | :----------------------------------- |
| **같은 메쉬**를 쓰는 수많은 물체 (풀, 나무, 탄환)            | **GPU Instancing**                   |
| **서로 다른 메쉬**, 같은 쉐이더 (몬스터 A, B, C, 건물, 바위) | **SRP Batcher**                      |
| 움직이지 않는 정적인 배경                                    | **Static Batching** (메모리 여유 시) |

대부분의 일반적인 게임 오브젝트는 **SRP Batcher**가 1순위 해결책입니다.
