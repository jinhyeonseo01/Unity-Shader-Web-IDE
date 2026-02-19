# Reference Graph Implementation

## 목적

`Shader Reference Graph`는 `viewer/manifest.json`의 include 관계를 기반으로, 선택한 루트 파일의 upstream/downstream 참조를 인터랙티브하게 탐색하기 위한 클라이언트 런타임이다.

## 파일 구조

- `src/scripts/shader-viewer/reference-graph-core.ts`
  - 순수 로직 전용 모듈
  - 그래프 모델 구성, 검색 스코어링, BFS traversal, radial layout, edge geometry, drag influence 계산 포함
- `src/scripts/shader-viewer/reference-graph.ts`
  - DOM 마운트/렌더링/입력 이벤트 처리
  - viewport(pan/zoom), node drag, 검색 UI, URL sync 담당

이번 리팩토링에서 기존 단일 파일에서 **순수 계산 로직과 런타임 UI 로직을 분리**했다.

## 데이터 흐름

1. `bootstrapRoot()`가 `manifest.json`을 fetch
2. `buildGraphModel()`로 파일 메타 + include adjacency(outgoing/incoming) 생성
3. 루트 파일 결정(`query param > data-file-id > Lit.shader > 첫 shader`)
4. `renderGraph()` 실행
5. `traverseGraph()`로 노드/엣지 집합 계산
6. `buildRadialLayout()`로 노드 좌표 계산(원형 방사형)
7. DOM 노드/엣지 생성 후 `refreshGraphGeometry()`로 최종 좌표 반영

## 레이아웃

- 루트(depth 0)는 중심 `(0,0)`에 배치
- depth별로 동심원 링을 사용해 노드를 배치
- 노드 수가 많은 링은 자동으로 반지름을 확장해 겹침을 완화
- edge는 사각 노드 경계점 기준으로 quadratic 곡선 경로 생성

## 인터랙션

- 좌클릭 빈 영역 드래그: pan
- 가운데 휠 클릭(중클릭) 드래그: pan (노드 위에서도 가능)
- 휠 스크롤: 줌 인/아웃 (커서 중심)
- 더블클릭 빈 영역: 현재 노드 집합 기준 fit
- 노드 좌클릭: 루트 변경
- 노드 드래그: 해당 노드 이동 + 인접 노드에 감쇠 가중치 적용 이동
  - depth 기반 influence(1-hop/2-hop/3-hop)로 “조금씩” 따라오게 처리

## 상태 모델 핵심

- `currentTraversal`: 현재 루트+방향으로 계산된 그래프 집합
- `currentLayout`: radial base 좌표
- `nodeOffsets`: 사용자 드래그로 추가된 오프셋
- `viewport`: pan/zoom transform
- `panState`, `nodeDragState`: 포인터 기반 상호작용 상태

렌더 좌표는 `base layout + node offset`으로 계산된다.

## 확장 포인트

- 레이아웃 교체: `buildRadialLayout()` 대체
- 드래그 전파 강도 조정: `buildDragInfluenceMap()` 가중치/깊이
- 검색 랭킹 조정: `scoreFileMatch()` 로직
- edge 스타일/경로 조정: `edgePath()`
