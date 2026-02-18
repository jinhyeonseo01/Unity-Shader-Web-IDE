# 모바일 URP 아키텍처 및 GPU 최적화 (TBDR)

## 1. 모바일 GPU 아키텍처 이해: TBDR

PC(Immediate Mode Renderer)와 달리, 모바일 GPU(Adreno, Mali, Apple)는 **Tile-Based Deferred Rendering (TBDR)** 아키텍처를 사용합니다. 이 차이를 모르면 아무리 쉐이더 코드를 줄여도 성능이 안 나옵니다.

### 1.1 TBDR 작동 원리

1.  **Tiling**: 화면을 작은 타일(예: 32x32 픽셀)로 쪼갭니다.
2.  **On-Chip Memory**: 각 타일 데이터를 메인 메모리(DRAM)에서 **GPU 내부의 초고속 캐시(On-Chip Memory)**로 가져옵니다.
3.  **Rendering**: 타일 내부에서 지지고 볶고(알파 블렌딩, Depth Test)를 다 수행합니다.
4.  **Write Back**: 완성된 타일만 다시 메인 메모리(DRAM)로 보냅니다.

> **최적화의 핵심**: "메인 메모리(DRAM)와 GPU 사이의 데이터 이동(Bandwidth)을 최소화하라." 데이터 이동이 연산보다 배터리를 10배 더 소모합니다.

---

## 2. Load/Store Action 최적화 (가장 중요)

매 렌더 패스(Render Pass)가 시작하고 끝날 때 일어나는 일입니다.

- **Load Action**: 렌더링 시작 전, 기존 텍스처 내용을 GPU로 가져올 것인가?
  - **Load**: 가져온다. (비쌈). 블렌딩이 필요할 때 사용.
  - **Clear**: 0으로 민다. (쌈). 전체 화면을 새로 그릴 때 사용.
  - **DontCare**: 상관없다. (가장 쌈).
- **Store Action**: 렌더링 끝난 후, 결과를 메모리에 저장할 것인가?
  - **Store**: 저장한다. (비쌈). 화면에 보여줘야 하거나 다음 패스에서 읽어야 할 때.
  - **DontCare (Resolve None)**: 버린다. (공짜). 예를 들어 **Depth Buffer**는 렌더링 끝나면 보통 필요 없으므로 버리는 게 이득입니다.

> **Unity 설정**: URP Asset 설정에서 `Depth Texture`를 끄거나, `Copy Depth` 모드를 적절히 조절해야 불필요한 Depth Store/Load를 막을 수 있습니다.

---

## 3. Alpha Test (Discard) vs Alpha Blend

- **Alpha Blend (Transparent)**:
  - Transparent Queue. 뒤에 있는 물체를 먼저 그리고(Read) 내 색을 섞어서(Math) 다시 씀(Write). 오버드로우 발생 시 부하 누적.
- **Alpha Test (Cutout/Discard)**:
  - Opaque Queue. 구멍 뚫린 부분은 그리지 않음.
  - **치명적 단점**: 모바일 GPU의 **Early-Z** (HSR: Hidden Surface Removal) 최적화를 무력화시킵니다. GPU는 픽셀을 그리기 전에 깊이(Depth)만 먼저 보고 "앞에 벽이 있네? 안 그려!" 하고 스킵하는데, `discard` 명령어가 있으면 "일단 쉐이더 돌려봐야 구멍인지 아닌지 알 수 있음" 상태가 되어 Early-Z가 작동하지 않습니다.

> **결론**: 모바일에서 풀밭이나 나뭇잎을 렌더링할 때, **Alpha Test(Cutout)가 Alpha Blend보다 느린 경우**가 의외로 많습니다. 가능하다면 메쉬 자체를 모양대로 잘라서(Polygon 증가) Opaque로 그리는 것이 베스트입니다.

---

## 4. 쉐이더 연산 레벨 최적화

### 4.1 Precision (정밀도)

- `float` (32bit): 위치(Position), 뎁스(Depth), 텍스처 좌표(UV)에만 사용. (UV도 반정밀도면 텍스처가 뭉개질 수 있음).
- `half` (16bit): 색상(Color), 라이팅 벡터, 그 외 모든 연산. **PC에서는 float와 차이가 없지만, 모바일에서는 2배 이상의 처리량 차이**가 납니다.
- `fixed` (11bit): 레거시(Built-in) 전유물. URP HLSL에서는 `half`와 동일 취급되므로 굳이 안 써도 됩니다.

### 4.2 텍스처 룩업 (Texture Fetch)

- **Dependent Texture Read**: 쉐이더에서 계산한 값(UV)으로 텍스처를 읽는 것. UV가 버텍스에서 오지 않고 픽셀 쉐이더 내부에서 계산되면, GPU는 미리 데이터를 가져올 수(Prefetch) 없어 대기 시간(Latency)이 발생합니다.

---

## 5. URP Asset 설정 가이드 (모바일용)

| 설정 항목             | 권장 값                        | 이유                                                                       |
| :-------------------- | :----------------------------- | :------------------------------------------------------------------------- |
| **Depth Texture**     | Off (필요시 On)                | 대역폭 절약. 포스트 프로세싱(DOF) 등 꼭 필요할 때만 켬.                    |
| **Opaque Texture**    | Off                            | 화면을 복사하는 과정(Copy Pass)은 매우 비쌈. 굴절(Refraction) 효과 최소화. |
| **S.R.P Batcher**     | On                             | CPU 드로우 콜 비용 절감.                                                   |
| **Additional Lights** | Per Vertex / Per Pixel (1~2개) | 픽셀 라이트는 비쌈. 중요하지 않은 불빛은 버텍스로 처리.                    |
| **Shadows**           | Cascade: 1 / Distance: <50m    | 쉐도우 맵 렌더링 비용 최소화.                                              |
| **Render Scale**      | 0.7 ~ 0.85                     | 해상도를 살짝 낮추는 것이 쉐이더 수백 줄 줄이는 것보다 효과적임.           |
