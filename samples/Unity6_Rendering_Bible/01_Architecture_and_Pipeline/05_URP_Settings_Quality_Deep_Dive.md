# URP 설정/품질 딥다이브 (Unity 6.x)

URP에서 “옵션 하나”는 보통 다음 중 하나를 의미합니다.

- **GPU 연산 증가** (픽셀/정점/컴퓨트)
- **대역폭 증가** (텍스처 읽기/쓰기, Load/Store)
- **메모리 증가** (중간 텍스처, 버퍼)
- **셰이더 변종 증가** (키워드/멀티 컴파일)
- **아티팩트/품질 변화** (밴딩, 계단, 고스팅, 반짝임)

이 문서의 목표는 “URP Asset/Renderer/Quality”의 설정을 **프레임 구조 관점**에서 지도처럼 정리하는 것입니다.

---

## 1. URP 설정의 3계층 구조

### 1.1 Quality Settings (프로젝트 전역 스위처)

- 플랫폼/품질 프리셋 별로 **어떤 URP Asset을 쓸지** 결정합니다.
- 실무 팁:
  - “PC High / PC Low / Mobile” 같은 축으로 최소 3개는 만들어두는 편이 안전합니다.

### 1.2 URP Asset (파이프라인의 전역 정책)

예: Shadow 거리/캐스케이드, MSAA, HDR, Additional Lights, Render Scale.

### 1.3 Renderer (Renderer Asset, Renderer Features 포함)

- Forward/Deferred 같은 렌더러 단 선택(프로젝트/플랫폼에 따라)
- Renderer Feature(커스텀 패스)의 집합
- 특정 렌더링 입력(Depth/Normals/Opaque Texture) 생성 정책

---

## 2. “비용” 기준으로 보는 주요 옵션들

> 아래는 대체로 그렇다는 의미입니다. 실제 비용은 “해상도/플랫폼/장면”에 따라 달라집니다.

### 2.1 Opaque Texture

- 무엇: Opaque 패스가 끝난 뒤의 컬러 결과를 텍스처로 보관
- 장점: 굴절/투명/후처리에서 “바로” 샘플링 가능
- 비용: 해상도만큼 컬러 텍스처 1장 유지 + 복사/Store
- 언제 켜나:
  - 굴절, 화면 왜곡, 일부 투명 효과에서 필요
- 언제 끄나:
  - 모바일/TBDR에서 대역폭이 민감한 경우

### 2.2 Depth Texture

- 무엇: 카메라 뎁스를 텍스처로 노출
- 장점: SSAO/SSR/윤곽선/포그 등 스크린 스페이스 효과의 기반
- 비용: depth prepass 또는 depth copy 비용이 발생할 수 있음
- 함정:
  - 투명은 보통 depth에 포함되지 않음(처리 방식 설계 필요)

### 2.3 Depth Normal Texture (Normals)

- 무엇: 화면 공간 노멀을 생성
- 장점: SSAO/SSGI/윤곽선/라이트링/스페큘러 안정화 등
- 비용: 별도 패스(또는 MRT) + 저장/대역폭

### 2.4 Additional Lights / Forward+

- 무엇: 메인 라이트 외의 라이트 처리
- Forward+ 관점:
  - 라이트가 많아질수록 “픽셀당 반복”이 아니라 “타일당 라이트 리스트 + 픽셀에서 참조”로 바뀜
- 함정:
  - 라이트 수가 많아도, 병목은 종종 **대역폭/그림자/쿠키/프로브** 쪽에서 터짐

---

## 3. 흔한 목표별 추천 조합

### 3.1 모바일(TBDR)에서 60fps 방어

- Opaque Texture: 가능하면 Off(필요할 때만)
- Depth Texture: 필요한 효과가 있으면 On, 없으면 Off
- Post: 최소화(특히 full-res 다단 블러)
- MSAA: 상황에 따라 On(특히 XR/모바일), 대신 셰이더 비용/메모리 고려

### 3.2 PC/콘솔에서 품질 우선

- HDR: On
- Post: 톤매핑/색보정 + 적절한 블룸
- TAA/업스케일링: 필요하면 도입(모션 벡터 품질 확보가 선행)

### 3.3 XR에서 안정적 품질

- Single-pass/Multiview 등 렌더링 모드를 먼저 확정
- DRS/포비에이티드 사용 시:
  - 후처리의 위치/해상도/샤프닝 설계가 핵심

---

## 4. 실습 미션

1. **옵션-비용 맵 만들기**
   - Opaque/Depth/Normals를 하나씩 켜고 끄면서
   - Render Graph Viewer/Frame Debugger에서 패스와 리소스 변화를 기록
2. **해상도 스윕**
   - Render Scale 1.0 → 0.8 → 0.6에서
   - 어떤 효과가 품질/성능을 가장 흔드는지 찾기

