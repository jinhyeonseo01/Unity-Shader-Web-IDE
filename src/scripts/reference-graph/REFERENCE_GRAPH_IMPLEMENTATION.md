# Reference Graph Implementation

## 목적

`Shader Reference Graph`는 `viewer/manifest.json` include 관계를 루트 중심으로 탐색하는 인터랙티브 그래프 런타임이다.
최근 개편 목표는 다음 3가지다.

- Obsidian Graph View처럼 유기적인 움직임(organic motion)
- 루트 기준 중요도 시각화(GraphSAGE 스타일 점수)
- 대형 파일 유지보수성을 위한 보수적 분할

## 모듈 분할

- `src/scripts/reference-graph/types.ts`
  - Reference Graph가 실제로 사용하는 manifest 최소 타입 집합
  - Shader Viewer 타입 모듈과 직접 결합되지 않도록 분리
- `src/scripts/reference-graph/reference-graph-core.ts`
  - 순수 그래프 계산
  - 모델 구성, 검색, BFS traversal(depth), radial layout, edge path
  - 대표 간선 선정(primary/aux) + 참조 간선(reference) 분류
  - `computeRootRelevanceScores()` 포함 (GraphSAGE-style neighborhood aggregation)
- `src/scripts/reference-graph/reference-graph-force.ts`
  - 순수 물리 시뮬레이션
  - center/link/repulsion/radial 힘 계산
  - 노드 상태(`x/y/vx/vy`)와 alpha 기반 냉각 관리
- `src/scripts/reference-graph/reference-graph.ts`
  - DOM/UI/이벤트 오케스트레이션
  - controls, pan/zoom/drag, hover 하이라이트, URL sync, 시뮬레이션 루프 연결
  - 루트 선택/히스토리 헬퍼(`selectRootFromInteraction`, `selectRootFromHistory`)와
    노드 액션 헬퍼(`isNodeActionTarget`, `createRootActionButton`, `createNodeRemoveButton`) 포함
  - 컨트롤 입력 바인딩 헬퍼(`bindPercentForceControl`, `bumpSimulationFromControlInput`) 포함

## 데이터 흐름

1. `bootstrapRoot()`에서 manifest fetch
2. `buildGraphModel()`로 파일/엣지 인덱스 생성
3. 초기 루트 결정 (`query > data-file-id > Lit.shader > first shader`)
4. `renderGraph()`:
   - `traverseGraph(..., { maxDepth, excludedFileIds, allowedFileIds })`
   - `buildRadialLayout()`
   - `computeRootRelevanceScores()`
   - SVG 노드/엣지 재생성
   - force simulation 초기화
5. `requestAnimationFrame` 루프에서 `stepForceSimulation()` 반복
6. `refreshGraphGeometry()`로 DOM 좌표 반영

## `manifest.json`과 심볼 인덱스의 관계

- Reference Graph Viewer는 `manifest.json`만 사용한다.
1. 사용 필드: `files`, `includeGraph`
2. 목적: include 기반 탐색/BFS/depth/layout/edge 스타일 계산
- `symbol-index.json` 및 symbol chunk는 사용하지 않는다.
1. 해당 데이터는 Shader Code Viewer의 정의 이동/참조/hover 기능 전용
- 즉, 구조적으로 역할은 분리되어 있다.
1. `manifest`: 전역 인덱스
2. `symbol-index`: 심볼 도메인 인덱스

## 임시 노드 제거/도달성 필터 규칙

- 노드 카드 우상단에는 `Set as root` / `Open route` / `Remove node (temporary)` 3개 아이콘 액션을 유지한다.
  - 좌→우 슬롯 순서는 `remove` / `set-as-root` / `open-route`로 유지한다.
- `Remove node (temporary)`는 세션 상태(`transientRemovedNodeIds`)에만 반영된다.
  - 현재 root 노드에서는 remove 버튼이 비활성(`aria-disabled`)이다.
- 제거 직후 `renderGraph()`는 아래 필터를 같이 적용한다.
  - `excludedFileIds`: `transientRemovedNodeIds`
  - `allowedFileIds`: 현재 root 기준 무방향 연결 컴포넌트(BFS/Union-Find 동등)
- 결과적으로 root에 도달 불가능한 독립 컴포넌트는 렌더에서 제외된다.
- 대표 간선(primary/aux-primary) 재선정은 필터 적용 후 동일 V2/legacy 로직으로 재평가된다.
  - 삭제로 사라진 부모 후보는 남은 간선 후보에서 자동 재선정된다.
- 복구 트리거:
  - `Reset graph controls` 클릭 시 `transientRemovedNodeIds.clear()`
  - 컴포넌트 재마운트(bootstrap 재실행) 시 런타임 상태 재생성으로 자동 복구

## 레이아웃과 시뮬레이션

- 베이스 좌표는 radial layout(원형 방사형)
- 최종 좌표는 force simulation 결과를 우선 사용
- 간선 베지어 곡률은 `refreshGraphGeometry()` 시점마다 `edgePath()`로 재계산된다.
  - 곡률 크기: 노드 간 거리 + 방향(월드 방사 방향 대비 접선성) 기반
  - 곡률 방향: 기하 신호가 안정적일 때 방향 기반, 불안정할 때 depth 힌트 fallback
- 힘 구성:
  - `radial`: 베이스 링으로 복귀시키는 앵커
  - `center`: 전체를 중심으로 응집
  - `link`: 참조(edge) 기반 spring
  - `repulsion`: 노드 간 반발
  - `linkDistance`: spring 목표 길이 배율
- alpha(heat) 기반으로 점진 냉각, 상호작용 시 재가열

## V2 하이브리드 레이아웃 (Topology-first + Constrained-force)

- 기본 레이아웃 버전은 `v2`이며, URL `?rg-layout=v1`로 즉시 fallback 가능하다.
- 탐색 모드는 기본 `bfs`이며, 실험용으로 URL `?rg-traversal=dfs`를 지원한다.
- 대표 간선 재평가 모드는 기본 `v2`이며, URL `?rg-primary=legacy`로 fallback 가능하다.
- `v2`는 다음 순서로 배치된다.
  - Topology-first:
    - depth 레이어 유지 + 대표 부모(anchor) 보존
    - 섹터 블록 정렬(`sector -> parent anchor -> sibling`) 후 각도 윈도우 배정
    - 각 노드는 `angle + 소반경 offset` 후보를 평가해 빈 공간 점유 점수가 가장 낮은 슬롯으로 배치
    - deep + sparse 레이어는 ring 간격을 부분 축소해 근접 빈 공간을 우선 사용
  - Constrained-force:
    - force는 자유 배치가 아니라 보정 용도로만 사용
    - target 반경 soft limit + parent-child 최대 거리 soft limit 적용
    - depth 1~2 섹터 응집 강화, depth 3+ 감쇠
    - deep 노드의 target/parent 허용 반경을 보수적으로 제한해 장거리 outlier를 억제
    - direct neighbor가 아닌 노드 쌍은 반발 가중치를 높여 비연결 카드 겹침을 줄임
  - Spatial pair interaction:
    - 대규모 노드에서 샘플링 pair 대신 uniform-grid 인접 셀 기반 반발/충돌 사용

### V2 런타임 순서

1. URL 토글 파싱: `rg-layout`, `rg-traversal`, `rg-primary`
2. Pass A traversal: 대표 간선 1차 재평가(섹터 힌트 없음)
3. Pass A 결과로 provisional `resolveSectorContext()` 계산
4. Pass B traversal: pass/sector 힌트 주입 후 대표 간선 최종 재평가
5. 최종 traversal로 `resolveSectorContext()` + `buildRadialLayout(..., options)` 수행
6. `layoutTransition(220ms)`로 이전 좌표 -> 신규 target 보간
7. `stepForceSimulation()`에서 제약형 force + spatial pair 적용
8. 통합 이후 `resolveResidualOverlaps()`로 잔여 카드 겹침 해소
9. 전환 종료 후 일반 냉각 루프 유지 (`alpha` 감쇠)

### V2 핵심 헬퍼 경로

- `reference-graph.ts`
  - `resolveSectorContext()`
  - `resolveRadialLayoutOptions()`
  - `buildForceStepContext()`
- `reference-graph-core.ts`
  - `buildLayerAnglesV2()`
  - `buildSectorWindowGroups()`
- `reference-graph-force.ts`
  - `applyPairInteractions()` (spatial path 포함)
  - `applySoftDistanceLimit()` (target/parent 제약 공통)
  - `resolveResidualOverlaps()` (통합 이후 잔여 충돌 보정)

## 섹터 컨텍스트 규칙 (V2)

- `.shader` 루트
  - depth 1: pass range 기반 섹터 할당
  - depth 2: 부모 pass 섹터 영향 강 유지
  - depth 3+: pass 영향 감쇠, package+dir 섹터와 혼합
  - 다중 pass 연결 노드: `Shared Sector`
- 비 `.shader` 루트
  - 전 depth에서 `Package+Dir` 섹터 고정
- pass range 소스
  - 우선 `manifest.shaderPassRanges[fileId]`
  - 구 데이터(미존재)에서는 include line 분포 기반 추론 fallback 사용

## 레이아웃 검증 스크립트

- 명령: `pnpm check:refgraph-layout`
- 스크립트: `tools/check-reference-graph-layout.mjs`
- 출력 지표
  - target 이탈: `p50/p90/p95/p99/max`
  - outlier 개수
  - 카드 중심 겹침 비율
  - edge 길이 분산
  - sector assigned 비율 / shared 비율
- 지표는 목표치(지향) 확인용이며, 하드 게이트는 런타임 안정성(붕괴/NaN/실패 없음)이다.

## 대표 간선 검증 스크립트

- 명령: `pnpm check:refgraph-primary`
- 스크립트: `tools/check-reference-graph-primary.mjs`
- 출력 지표
  - `primary churn ratio`
  - `hub-primary ratio`
  - `pass-consistent primary ratio`
  - `auxiliary-primary ratio`

## 실선/참조 간선 분류 규칙

- depth 계산은 BFS로 유지
- 대표 간선 V2 기본 규칙:
  - 각 노드(depth > 0)는 `depth-1` 부모 후보만 수집
  - `.shader` 루트에서 pass/sector 맥락 후보를 우선 선택하고, 비면 전체 후보 fallback
  - 기본 대표 1개(primary) + near-tie 조건에서 보조 대표 1개(aux-primary, thin solid) 허용
  - 나머지는 reference(thin solid)
- 점수식:
  - `score = passMatch + roleCompat + dirAffinity + count + specificity + languageSignal - hubPenalty` (루트 타입별 가중치 프로파일 적용)
  - `.shader` 루트: `passMatch`/`roleCompat` 비중 강화
  - `.hlsl`/`.compute` 루트: `dirAffinity`/`specificity`/`count` 비중 강화
- 컨텍스트 신호:
  - `manifest.includeGraph`의 `kind`, `languageContext`, `range.start.line`
  - `manifest.shaderPassRanges`
  - 경로/파일명 기반 role 추론(`core/api/input/lighting/material/shadow/postfx/utility/entry-shader`)
- 허브 페널티(정적 목록):
  - `*/ShaderLibrary/API/*`
  - `*/Core.hlsl`
  - `*/Common.hlsl`
- 안정화(hysteresis):
  - 기존 primary를 기억하고, 새 1위가 기존 대비 `11%` 이상 우세할 때만 교체
  - tie-break는 부모 `fileId` 사전순 고정
- 보조 대표(aux-primary):
  - 2위가 1위의 `94%` 이상이고 parent role이 다르면 1개 허용
  - aux-primary는 얇은 실선으로 렌더링되며, force/layout의 solid hierarchy 계산에서는 제외된다.
- 참조 간선(reference):
  - 의미는 기존과 동일하게 비대표(secondary) 간선으로 유지
  - 시각 표현은 점선 대신 primary보다 살짝 얇은 실선으로 렌더링

## GraphSAGE 스타일 점수

- `computeRootRelevanceScores(traversal, root, steps)`를 사용
- 구조 피처(depth/in/out/root bias) + 이웃 집계(반복) + cosine 유사도
- 노드 카드 우하단 score(0~100)로 표시
- 루트는 항상 100으로 고정

## 인터랙션

- 좌클릭 빈 공간 드래그: pan
- 중클릭(휠 클릭) 드래그: pan (노드 위 포함)
- 휠 스크롤: 커서 중심 zoom
- 모바일 두 손가락(pinch + center 이동): wheel 대체 zoom + pan
- 모바일 길게 누르기(long-press): 우클릭 동등 동작(핀 해제 + hover 해제 + 모션 freeze)
- 빈 공간 더블클릭: fit-to-bounds
- 노드 좌클릭/Enter/Space: 포커스 고정(hover lock)
- 노드의 `Set as root` 버튼 또는 검색 결과 선택: 루트 변경
- 노드의 `Remove node (temporary)` 버튼: 현재 루트가 아닌 노드를 세션에서 임시 제외
- 노드 드래그:
  - 선택 노드 + 인접 노드에 감쇠(weighted) 이동 전파
  - 전파 대상은 `buildDragInfluenceMap()` 기준
  - 이동량은 `client` 델타를 직접 쓰지 않고 `client -> canvas -> world` 선형 변환 후
    world delta를 사용 (zoom/pan 상태에서도 드래그 이동량 일관성 유지)
  - 드래그 시작 임계치(`NODE_DRAG_MOVE_THRESHOLD_PX`) 판정은 화면 px 기준으로 유지
  - force의 dragged lock은 임계치 통과(`moved=true`) 이후에만 활성화되어, 클릭 직후 snapback을 방지
  - 임계치 통과 시 시작 기준점을 client/world 모두 재설정(rebase)해 초기 팝(jump) 방지
- 노드 hover/focus:
  - incoming/outgoing 방향 강조
  - 비관련 노드/엣지 dim 처리
  - 기본 상태에서 marker 화살표는 노드 뒤 레이어
  - 포커스 시 간선 path는 노드 아래를 유지하고, marker 화살표만 상단 오버레이 레이어로 승격
- 루트/필터 전환 시 보간:
  - 전환 보간은 `220ms` 고정
  - 검색 Enter/검색 클릭/Set as root 모두 동일 안정화 경로를 사용
  - 큰 오차(outlier) 노드는 전환 시 target 근처로 재초기화하여 점프를 억제

### 루트 선택 흐름

- 검색/버튼 기반 선택: `selectRootFromInteraction(...)`
  - `interactionBoost`를 자동 적용
  - 필요 시 `freezeMotion` 옵션으로 모션 고정 후 전환
- 히스토리 전환(뒤로/앞으로): `selectRootFromHistory(...)`
  - 공통 경로로 pinned hover 해제 + URL/그래프 재동기화

## 최근 리팩터링 (2026-02-19)

- `reference-graph.ts`
  - 오버레이 blur 처리 공통화: `blurActiveElementInside()`
  - 히스토리 루트 전환 공통화: `selectRootFromHistory()`
  - force range input 공통 바인딩: `bindPercentForceControl()`
  - 수치 입력 반응(프레임 승격 + 재가열) 공통화: `bumpSimulationFromControlInput()`
- `reference-graph-core.ts`
  - traversal 방향 분기 공통화: `getTraversalNeighbors()`, `resolveTraversalEdge()`
  - 무방향 인접맵 삽입 공통화: `addUndirectedNeighbor()`
- `reference-graph-force.ts`
  - leaf 판정 공통화: `isLeafNode()`
  - 속도/틱 이동 제한 공통화: `applyVelocityLimits()`
  - pair 상호작용 루프 공통화: `applyPairInteractions()`

위 변경은 동작 보존을 전제로, 가독성과 수정 안전성(변경 지점 축소)을 높이기 위한 구조 정리에 집중했다.

## 최근 리팩터링 (2026-02-20)

- `reference-graph.ts`
  - 오버레이 열림 상태 필드명을 `searchPanelOpen` / `settingsPanelOpen`으로 정리했다.
  - 오버레이 토글 진입점을 `setSearchOverlayOpen()` / `setSettingsOverlayOpen()`으로 단일화했다.
  - search/settings 상태 동기화는 루트 전역 클래스 대신 각 오버레이 컨테이너 `data-* state`로 반영한다.
  - `File search`는 settings와 동일하게 `토글 버튼(외부) + 패널(하단)` 구조로 분리했다.
  - `transientRemovedNodeIds` 상태를 도입해 노드 임시 제거를 런타임 세션으로 관리한다.
  - 루트 히스토리(back/forward)는 임시 제거된 루트 후보를 자동 prune/skip한다.
  - `renderGraph()` traversal에 `excludedFileIds` + root 무방향 컴포넌트 `allowedFileIds` 필터를 함께 적용한다.
- `reference-graph.css`
  - 검색/설정 오버레이 표시 조건을 `data-search-state` / `data-settings-state` 기반으로 재구성했다.
  - `File search` / `Graph Controls` 텍스트 버튼을 공용 `shader-refgraph-action-button`으로 통합했다.
  - 노드 우상단 remove(휴지통) 버튼 스타일/비활성 상태를 추가했다.

위 변경은 버튼/오버레이 스타일 수정 시 파급 범위를 해당 컨테이너 내부로 제한해, 반복 수정에서 깨지기 쉬운 구조를 완화하기 위한 것이다.

## UI 컨트롤

- Direction: downstream/upstream
- Type filter: all/shader/hlsl/compute
- Depth slider: BFS 최대 깊이
- Force sliders: Center, Repel, Link, Radial, Link Dist
- Overlay `section` 패널(검색/설정)은 반투명 + blur 처리로 그래프 컨텍스트를 유지한다.
- 오버레이 패널은 가독성을 해치지 않는 범위에서 높은 투명도/약한 blur를 우선한다.
- 기본 스타일 기준: 오버레이 알파 0.2~0.24, blur 1px 초저강도 처리.
- `Graph Controls` 설정 패널은 오픈 시 뷰포트/그래프 루트 경계 안으로 위치를 자동 보정한다.
- 검색 결과 리스트는 기존 대비 1.25x 세로 공간(Desktop `13.75rem/40vh`, Mobile `11.5rem/35vh`)을 사용한다.
- 상태 요약 문구(`Downstream · ... · sim`)는 `0.58rem` + compact line-height(`1.15`)로 유지하며, prose 기본 문단 스타일보다 우선 적용한다.
- `File search`는 기본 상태에서 Lucide `Search` 아이콘 + `File search` 텍스트 버튼만 노출하고, 클릭 시 버튼 하단에 검색 패널을 펼친다.
- `Back/Forward/Reset` 및 `File search` 아이콘 버튼 크기는 `Graph Controls` 토글 높이와 동일하게 맞춘다.
- search/settings 오버레이 열림 상태는 루트 클래스가 아니라 각 섹션의 `data-search-state` / `data-settings-state`로 관리한다.
- 노드 연결 간선 색상 규칙:
  - 기본 라인/화살표는 블루 톤이 섞인 청회색 실선 계열
  - 보조(incoming/cycle) 계열은 주황 실선 계열
- 배경 격자는 viewport 고정이 아니라 world 좌표계(SVG panzoom 그룹) 기준으로 렌더링된다.
- world 배경 격자 규칙:
  - 기본 minor grid는 흰 점선(`stroke-width: 1.4`, alpha `120/255`)
  - 10칸 단위 major grid는 더 굵은 흰 점선(`stroke-width: 1.8`, alpha `175/255`)
  - major 라인은 배경색 underlay로 겹치는 minor를 먼저 지운 뒤 렌더링해 중첩 노이즈를 줄인다.
  - 배경은 `rgb(162,186,240)` 기준의 옅은 블루 톤
  - `x=0`, `y=0` 축은 흰 점선(`stroke-width: 2.0`, alpha `200/255`)으로 렌더링
  - 축선도 배경색 underlay를 먼저 그려 minor/major 중첩을 예외 처리한다.
  - 축선/축 underlay는 `non-scaling-stroke`를 사용하지 않아 dash 간격이 world 좌표계 줌을 그대로 따른다.

## 상태 핵심

- `currentTraversal`: 루트+방향+깊이 제한 결과
- `currentLayout`: radial 기준 좌표
- `nodeOffsets`: 사용자 드래그 누적 오프셋
- `simulation`: 물리 상태(Map + alpha + stepCount)
- `adjacencyIn/out`: hover 방향 하이라이트용
- `rootScores`: 루트 기준 relevance 점수
- `viewport`: pan/zoom 변환
- `transientRemovedNodeIds`: 세션 한정 임시 제거 노드 집합

## 호환 레이어

- 기존 경로 호환을 위해 아래 파일은 re-export만 담당:
  - `src/scripts/shader-viewer/reference-graph.ts`
  - `src/scripts/shader-viewer/reference-graph-core.ts`
  - `src/scripts/shader-viewer/reference-graph-force.ts`
- 실제 구현/수정 대상은 `src/scripts/reference-graph/*` 기준으로 유지

## 확장 포인트

- 점수 정책 교체: `reference-graph-core.ts`의 `computeRootRelevanceScores()`
- 물리 엔진 파라미터/규칙 교체: `reference-graph-force.ts`
- hover 강조 정책/UI 변경: `reference-graph.ts`의 `applyHoverState()`
- edge 경로 스타일: `edgePath()`
