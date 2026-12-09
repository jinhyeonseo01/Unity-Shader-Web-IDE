---
title: Graph 페이지 재설계 — include 관계를 읽히게
status: accepted
created: 2026-12-09
updated: 2026-12-09
scope: src/scripts/reference-graph/**, src/scripts/shader-ide/bootstrap/workbench-pages-*.ts, src/scripts/shader-ide/graph/**, src/styles/reference-graph.css, src/styles/shader-ide.css(graph 부분), src/i18n/*/ui.ts, src/scripts/shader-ide/docs/content/*/graph.md
---

# Graph 페이지 재설계 — include 관계를 읽히게

> 계획 문서다. §6의 결정(2026-12-09)대로 §5의 단계를 진행한다. 파괴적 변경을 허용한다(호환 계층 없음, 대체만).
> 목업: [`graph-redesign-mockup.svg`](graph-redesign-mockup.svg) — 실제 데이터(`Lighting.hlsl` 주변)로 그렸다.

## 0. 요약

- **문제**: 지금 Graph는 고른 파일의 include 폐포 전체(Lit.shader면 99개 파일, 175개 선)를 방사형 배치와 힘 시뮬레이션으로 한 화면에 그린다. 결과는 "털뭉치"이고, 색과 컨트롤도 IDE와 따로 논다(남색 팔레트, 떠 있는 큰 버튼, 힘 튜닝 슬라이더).
- **데이터의 성질**: include 그래프는 **사이클이 없는 DAG**(패키지 521개 파일, 1,198개 고유 선, 강연결요소 0개)이고 **깊다**(Lit.shader의 최장 include 체인 17단). 허브가 강하다(`Core.hlsl`를 90개, `Common.hlsl`을 69개 파일이 include).
- **조사 결론**: 참조 구조는 (1) 방향이 있으면 **레이어드(Sugiyama) 배치**가 표준이고, (2) 큰 그래프는 전체를 그리지 않고 **초점 파일 주변만 보여 준 뒤 필요할 때 펼치는** 방식(Search → Show Context → Expand on Demand)이 정석이며, (3) IDE들은 include 관계를 그래프보다 **계층 트리**(Includes / Included by)로 먼저 보여 준다.
- **제안**:
  1. 기본 보기 = **이웃 보기**: 가운데에 고른 파일, 왼쪽에 이 파일을 include하는 곳, 오른쪽에 이 파일이 include하는 파일(소스 줄 순서). 처음에는 양쪽 2단계까지, `+N` 배지로 한 열씩 더 펼친다. 파일이 많은 열은 폴더로 묶어 접는다.
  2. **전체 구조 보기**: 폐포 전체를 레이어드로. 간접 선(이행적으로 함의되는 선)을 기본으로 숨긴다(Lit.shader: 175 → 137개 선, 가상 노드 293 → 129개).
  3. 사이드바에 **Include 계층** 트리 뷰: 전처리 순서대로 펼치고, include guard 때문에 다시 들어오지 않는 파일은 "이미 포함"으로 흐리게. 그래프와 선택을 맞춘다.
  4. 스타일은 IDE 토큰(`--ide-*`)만 쓴다. 노드는 파일 트리 한 줄처럼(아이콘 + 이름 + 줄 번호), 컨트롤은 편집기 제목줄 도구 막대로.
  5. 배치: 이웃 보기는 직접 구현(열 배치 + 무게중심 정렬, 수십 줄 수준), 전체 구조는 `@dagrejs/dagre`(gzip 17KB). 힘 시뮬레이션·방사형·대표 간선 점수 코드는 지운다.

## 1. 현재 상태

### 1.1 코드

| 부분 | 파일 | 줄 수 | 하는 일 |
|---|---|---:|---|
| 진입 | `reference-graph/reference-graph.ts` | 177 | 상태 생성, 루트 결정(`?file=` > dataset > `Lit.shader`) |
| 모델·탐색·배치 | `reference-graph-core.ts` | 2,280 | BFS/DFS 탐색(최대 1,000노드), **대표 간선 점수**(역할·허브·Pass 일치·히스테리시스), **방사형 링 + 섹터**(Pass 범위가 씨앗) 배치 |
| 힘 시뮬레이션 | `reference-graph-force.ts` | 1,095 | 중심·반발·링크·방사 힘, FPS 제한, 끌기 영향 |
| 렌더 | `reference-graph-render.ts`, `-scene.ts` | 1,897 | SVG DOM 노드(244×72px), 팬·줌, 강조 |
| 컨트롤 | `-controls.ts`, `-interactions.ts`, `-layout.ts` | 1,589 | 파일 검색 오버레이, 그래프 컨트롤 패널, 기록 ‹ › |
| 스타일 | `styles/reference-graph.css` + `shader-ide.css`의 `--srg-*` | 1,250+ | 남색 팔레트(`#111820`, `#172230` …), 격자 배경 |

- 입력: 뷰어 manifest의 `includeGraph`(Index v5, `[출발 파일, 줄, 대상, 문자열, 열, with_pragmas]`)에 워크스페이스 가상 간선을 더한 것(`workbench-pages-surface.ts` `graphManifestWithWorkspace`). 페이지 로드당 한 번 읽는다.
- 빌드 결과: `reference-graph` 청크 75.6KB(gzip 19.5KB), Graph 페이지에서만 지연 로드.

### 1.2 화면에서 보이는 문제 (`/ide/graph/?file=<URP>/Shaders/Lit.shader`, 1440×900)

1. **털뭉치**: 깊이 7·99개 파일이 한 번에 나온다. 맞춤(30%)에서는 글자를 못 읽고, 100%에서는 구조가 안 보인다. 어느 배율에서도 "이 파일이 무엇을 끌어오는가"에 답하지 못한다.
2. **선의 의미가 흐리다**: BFS 트리에 든 선은 회색, 나머지는 주황(“트리에서 빠진 include”). 어떤 선이 트리에 드는지는 점수 휴리스틱이 정하므로 사용자가 예측할 수 없다. BFS 깊이로 열을 나누니 Lit.shader의 선 175개 중 56개가 **같은 깊이이거나 거꾸로** 간다(같은 깊이 34, 역방향 22, 한 단계 정방향 119).
3. **배치가 매번 다르고 움직인다**: 힘 시뮬레이션이 돌아서 같은 파일을 열어도 모양이 달라지고, 노드가 떠다닌다.
4. **IDE와 다른 시각 언어**: IDE는 VS Code 계열 `#1e1e1e`/`#252526`/`#3c3c3c`인데 Graph만 남색 + 격자. 노드가 244×72px 카드(파일 트리 한 줄의 10배 면적)라 화면에 몇 개 안 들어간다.
5. **컨트롤 과잉**: 힘 5종·FPS 슬라이더, 깊이 슬라이더, "모든 include 선", 파일 검색 오버레이(사이드바 파일 검색과 중복).
6. **들어오는 쪽(include하는 곳)이 약하다**: 방향을 바꾸면 같은 털뭉치가 반대로 생긴다. `Core.hlsl`처럼 90곳이 include하는 허브는 한 겹만 열어도 90개 노드다.

### 1.3 데이터 측정 (`release/index-v5/data/manifest.json`, 2026-12-09)

| 항목 | 값 |
|---|---|
| 파일 / include 줄 / 고유 선 | 521 / 1,505 / 1,198 (해석 실패 0) |
| include하는 파일 / include되는 파일 | 350 / 311 |
| 사이클(강연결요소 ≥2) | **0** — 패키지 그래프는 DAG |
| 들어오는 선 상위 | `URP/Core.hlsl` 90, `CORE/Common.hlsl` 69, `CORE/Color.hlsl` 28, `URP/Lighting.hlsl` 28, `FoveatedRenderingKeywords.hlsl` 26, `Blit.hlsl` 23 |
| 나가는 선 상위 | `TerrainDetailLit.shader` 16, `ComplexLit/Lit/SimpleLit.shader` 15 |
| `Lit.shader` 폐포 | 99개 파일, 175개 선 → 이행 축약 후 **137개** |
| `Lit.shader` BFS 깊이별 | 1·15·16·19·29·14·3·2 (최대 7) |
| `Lit.shader` 최장 체인 | **17단**: Lit.shader → LitMetaPass → UniversalMetaPass → MetaInput → Lighting → Debugging3D → GlobalIllumination → RealtimeLights → Shadows → Core → ShaderVariablesFunctions → DebuggingCommon → DebugMipmapStreaming → Debug → Color → ACES → Common → Random |
| `Lit.shader` 레이어드(최장 경로) | 18개 레이어, 최대 폭 12, 가상 노드 **293개 → 축약 후 129개** |
| `Lighting.hlsl` | 직접 include 6개 중 **4개는 이미 다른 include가 끌어온다**(축약 후 2개: Debugging3D, DBuffer). include하는 곳 28(폴더 7개). 폐포 71 |

의미:
- 사이클 제거 단계가 사실상 필요 없다(워크스페이스 파일이 사이클을 만들 수 있으니 안전장치만 둔다).
- 폐포 전체를 그리면 깊고(18열) 긴 선이 많다. **기본은 이웃만** 그려야 읽힌다.
- 이행 축약은 선과 가상 노드를 크게 줄인다. "직접 필요한 include"라는 정보 자체도 쓸모 있다(위 `Lighting.hlsl`의 6 → 2).

## 2. 조사: 참조 구조는 보통 어떻게 그리나

### 2.1 레이어드 배치 (Sugiyama 프레임워크) — 방향 그래프의 표준

Sugiyama·Tagawa·Toda(1981)가 정리한 4단계가 지금도 Graphviz `dot`, ELK Layered, dagre, d3-dag의 뼈대다.[^sugiyama]

| 단계 | 하는 일 | 대표 알고리즘 | 비용·성질 |
|---|---|---|---|
| 1. 사이클 제거 | 몇 개 선을 뒤집어 DAG로 | DFS 역방향 선 뒤집기, Eades 탐욕 | 선형. **우리 데이터는 DAG라 생략 가능** |
| 2. 레이어 배정 | 노드마다 열(층) 번호 | **최장 경로**(빠름, 넓어지기 쉬움), **네트워크 심플렉스**(선 길이 합 최소, `dot`·ELK 기본), Coffman–Graham(폭 제한) | 최장 경로 O(V+E). 네트워크 심플렉스는 실제로 빠르지만 다항 시간 상한은 증명되지 않음[^gansner] |
| (2b) 가상 노드 | 여러 층을 건너는 선을 층마다 가상 노드로 쪼갬 | — | 긴 선이 많으면 노드 수가 몇 배로 늘어난다(Lit: 99 + 293) |
| 3. 교차 최소화 | 층 안의 순서 | 층 훑기(layer sweep) + **무게중심(barycenter)** 또는 **중앙값(median)**, 이웃 교환(greedy switch/transpose) | 두 층 사이 교차 최소화조차 NP-난해(Eades–Wormald 1994). 중앙값 휴리스틱은 3-근사 보장[^eades] |
| 4. 좌표 배정 | 층 안의 실제 좌표 | **Brandes–Köpf**(선형 시간, 선을 곧게·노드를 정렬), 네트워크 심플렉스(`dot`) | BK는 O(V+E)[^bk] (2020 정오표에 두 결함과 수정)[^bk-erratum] |
| 5. 선 경로 | 스플라인 / 직교 | `dot` 스플라인, ELK 직교 라우팅 | — |

- `dot`은 레이어 배정·좌표 배정을 네트워크 심플렉스로 풀고, 층 순서는 중앙값 기반 반복 휴리스틱으로 정한다.[^gansner]
- ELK Layered 기본값: 레이어 배정 NETWORK_SIMPLEX(대안 LONGEST_PATH), 교차 최소화 LAYER_SWEEP + 탐욕 교환, 좌표 BRANDES_KOEPF(대안 NETWORK_SIMPLEX).[^elk][^elk-blog]
- 가까운 노드끼리 붙이는 계산은 사실상 **3·4단계**다: 무게중심/중앙값은 "이웃의 평균(중앙) 위치 근처로" 보내 교차를 줄이고, BK는 이웃과 같은 높이에 맞춰 선을 곧게 만든다. 노드 간격은 4단계의 최소 간격 제약(층 간격, 노드 간격)으로 준다.
- 규모: 수십~수백 노드에서 가장 읽기 좋다. 수천 노드도 계산은 되지만(긴 선이 많으면 가상 노드가 폭증) 그림이 넓고 길어져 읽기 어렵다.

### 2.2 힘-기반 배치

- 선을 스프링, 노드를 서로 미는 입자로 보고 시뮬레이션한다(지금 Graph 방식). d3-force의 many-body 힘은 Barnes–Hut 근사(`theta` 기본 0.9)로 반복당 대략 O(n log n)이다.[^d3force]
- 장점: 무방향·군집 구조(소셜 네트워크)를 잘 드러낸다. 단점: **방향(누가 누구를 include)을 표현하지 못한다**. 매번 결과가 달라지고, 노드가 많으면 털뭉치가 된다. 의존성처럼 방향이 핵심인 그래프에는 맞지 않는다.

### 2.3 트리·들여쓰기 트리·방사형

- **들여쓰기 트리(outline)**: 파일 트리처럼 한 줄에 하나. 그래프의 공유 노드는 반복되므로 "이미 나옴" 표시가 필요하다. 가장 많은 수를 가장 읽기 좋게 보여 준다(수천 줄도 가상 스크롤로).
- **방사형 트리**: 루트를 중심에 두고 깊이를 동심원으로. 공간 효율은 좋지만 글자가 비스듬하고 방향을 읽기 어렵다(지금의 링 배치).
- IDE의 실제 선택: CLion의 Imports Hierarchy는 "이 파일을 어디서 include하나"와 "이 파일이 무엇을 include하나"를 계층 트리로 보여 준다.[^clion] Qt Creator의 Include Hierarchy, ReSharper의 Includers/Includees 창도 모두 트리다.[^qt][^resharper]

### 2.4 행렬(DSM)

- 의존 구조 행렬: 행·열이 모듈, 칸이 의존. Sangal 외(2005)가 수천 클래스 규모 아키텍처 관리에 쓴 방식이다.[^dsm]
- 노드 20개를 넘는 조밀한 그래프에서는 행렬이 대부분의 과제에서 node-link보다 낫지만, **경로 찾기**(A에서 B까지)는 node-link가 낫다(Ghoniem 외 2004).[^ghoniem]
- include 질문의 핵심은 "어떻게 이 파일까지 오나"라는 경로 질문이 많다. 그래서 기본은 node-link, 행렬은 패키지·폴더 단위 개요로만 의미가 있다(이 문서에서는 보류).

### 2.5 선 묶기·폴더 묶기

- **계층 선 묶기**(Holten 2006): 소프트웨어처럼 포함 계층(폴더)과 인접 관계(include)를 같이 가진 그래프에서, 선을 계층 경로를 따라 휘게 해 묶는다. 많은 선의 시각 잡음을 줄인다.[^holten]
- **복합 노드(compound/cluster)**: 같은 폴더·패키지를 상자로 묶는다. `dot`의 cluster, ELK의 계층 노드, dagre의 compound 그래프.
- **선 합치기**: Graphviz `concentrate=true`는 평행한 선이 경로 일부를 공유하게 한다.[^gv-concentrate]
- 우리에게 맞는 형태: 들어오는 쪽(include하는 곳)처럼 같은 대상으로 몰리는 선은 **폴더 묶음 노드**로 접고, 펼치면 줄 단위로.

### 2.6 초점 + 맥락, 이웃(ego) 보기

- van Ham·Perer(2009) "Search, Show Context, Expand on Demand": 큰 그래프는 전체 개요가 오히려 도움이 안 된다. 관심 노드를 찾고, 관심도(DOI)가 높은 주변만 보여 주고, 사용자가 필요한 쪽만 펼치게 한다. Furnas의 DOI를 일반 그래프로 넓혔다.[^vanham]
- N-홉 이웃(ego network) 보기는 이 방식의 가장 단순한 형태다. 1홉에서 시작해 펼친다.
- 초점을 바꿀 때 이미 보이던 노드는 자리를 지키거나 부드럽게 옮겨 "머릿속 지도"를 유지한다.

### 2.7 도구들이 include 그래프를 보여 주는 방식

- **Doxygen**: 파일마다 include 그래프와 그 역(included-by) 그래프를 `dot`으로 그린다. 크기는 `DOT_GRAPH_MAX_NODES`·`MAX_DOT_GRAPH_DEPTH`로 자른다.[^doxygen] 큰 프로젝트에서는 included-by 그래프가 너무 커져 끄기도 한다(Dune 사례).
- **IDE**: 위 2.3처럼 트리가 기본. 그래프 그림은 별도 도구로.
- **공통점**: (1) 한 파일 중심, (2) 두 방향을 따로, (3) 크기·깊이 제한, (4) 방향이 있는 위→아래 또는 왼→오 배치.

### 2.8 규모별 정리

| 방식 | 잘 읽히는 규모 | 방향 표현 | 결정적(같은 입력 = 같은 그림) | 우리 쓰임 |
|---|---|---|---|---|
| 이웃(1~2홉) 열 배치 | 수십 | 좋음 | 예 | **기본 보기** |
| 레이어드(Sugiyama) | 수십~수백 | 좋음 | 예 | **전체 구조 보기** |
| 들여쓰기 트리 | 수천(스크롤) | 좋음(부모→자식) | 예 | **Include 계층 사이드 뷰** |
| 힘-기반 | 수백(근사 시 수천) | 약함 | 아니오 | 지운다 |
| 방사형 | 수십~수백 | 약함 | 예 | 지운다 |
| 행렬(DSM) | 수백~수천 | 칸으로 | 예 | 보류 |

## 3. 판단

1. **기본 화면은 전체가 아니라 이웃**이다. 깊이 17·폐포 99의 그래프를 한 장에 그리면 어떤 배치 알고리즘도 읽히는 그림을 못 만든다(§1.3). Doxygen·IDE·van Ham 모두 "한 파일 중심, 두 방향, 제한 + 펼치기"다.
2. **배치는 레이어드**다. include는 방향 그래프이고 사이클이 없다. 힘-기반은 방향을 못 보여 주고 결과가 매번 다르다.
3. **트리를 함께 둔다.** 셰이더에서는 전처리 순서가 의미가 있다(어떤 파일이 어느 줄에서 처음 들어오나, 어느 include가 guard 때문에 빈 줄이 되나). 이 정보는 그래프보다 트리가 정확하게 보여 준다. IDE 사용자가 익숙한 형태이기도 하다.
4. **선은 두 종류로만**: 직접 필요한 include(실선)와, 다른 include가 이미 끌어오는 include(점선, 기본 숨김 가능). 지금의 "대표 간선 점수"처럼 사용자가 예측할 수 없는 분류는 없앤다.

## 4. 제안 디자인

### 4.1 화면 구성

![Graph 재설계 목업](graph-redesign-mockup.svg)

- **편집기 제목줄 도구 막대**(높이 32px, `--ide-panel-header`): 왼쪽 경로 이동줄(`<URP> › ShaderLibrary › Lighting.hlsl`, 누르면 폴더 아래 파일 고르기), 오른쪽 토글 칩: `이웃 | 전체 구조`, `← 1단계`(include하는 곳 깊이), `1단계 →`(include 깊이), `간접 선 숨김`, `폴더로 묶기`, 맞춤·줌.
- **캔버스**(`--ide-bg`, 격자 없음): 열은 왼→오가 include 방향. 화살표는 "include한다".
- **사이드바 Include 계층 뷰**: `include하는 파일 | include하는 곳 (28)` 전환, 전처리 순서 트리, 줄 번호, "이미 포함" 흐림.
- **상태 줄**: `Lighting.hlsl · include 6 (직접 필요 2) · include하는 곳 28 · 보이는 노드 18`. 지금 왼쪽 아래 떠 있는 띠를 대신한다.
- 지운다: 떠 있는 "파일 검색" 버튼과 오버레이(사이드바 파일 검색이 같은 일), "그래프 컨트롤" 패널, 힘 튜닝, 범례 패널(선 종류가 둘뿐이라 도구 막대 칩의 툴팁으로 충분).

### 4.2 보기 세 가지

**A. 이웃 보기(기본)**
- 열 0 = 초점 파일. 열 +1 = 직접 include(소스 줄 순서, 오른쪽 끝에 `:4` 같은 줄 번호). 열 −1 = 직접 include하는 곳.
- **기본 표시량**(결정 1, 처음 제안보다 크게):

  | 값 | 기본 | 근거(2026-12-09 데이터) |
  |---|---|---|
  | 펼치는 깊이 | 양쪽 **2단계**(도구 막대에서 0~6) | include 쪽 2단계: Lit 31, Unlit 25, TerrainLit 19, Lighting 23, Shadows 24개. 전체 파일의 2+2단계 합: 중앙값 11, 90% 32 |
  | 열을 폴더로 묶는 기준 | 한 열에 파일 **20개 초과** | include 쪽 열은 거의 20 이하(Lit 2단계 열 16개). 묶이는 건 허브의 include하는 곳 쪽: Lighting 28, Color 28, Core 90, Common 69 |
  | 묶음을 펼쳤을 때 | 처음 **12개** + "N개 더 보기" | 가장 큰 폴더 묶음도 한 화면 높이 안 |

- 묶음은 폴더 단위(`<URP>/Shaders · 9`). 하나를 펼치면 파일들이 나온다.
- **`.shader` 초점의 Pass 선택**: `.shader`의 Pass는 따로 전처리된다(Lit.shader: 9개 Pass가 각자 `LitInput.hlsl` + 자기 Pass 파일을 include). 도구 막대에 `모든 Pass | ForwardLit | ShadowCaster | …` 선택을 두고, 하나를 고르면 그 Pass의 include만 보인다. Pass 범위는 Index v5 unit의 `structure`(Pass 시작 줄)에서 얻는다.
- 노드 오른쪽 `+N` 배지 = 아직 안 보인 include 수. 누르면 그 노드의 include가 다음 열에 열린다(이미 화면에 있는 파일은 새로 만들지 않고 그 노드로 선만 잇는다). 왼쪽 쪽도 같다.
- 같은 열 안의 include(예: Debugging3D → BRDF)는 열 오른쪽의 작은 고리로 그린다. "간접 선 숨김"이 켜져 있으면 초점→BRDF 선은 점선으로 흐리게(직접 필요 없음).
- 열 배치 규칙: 열 = 초점에서의 홉 수(BFS). 펼쳐도 이미 있는 노드의 열은 바뀌지 않는다(머릿속 지도 유지). 열 +1은 줄 순서를 지키고, 그보다 먼 열은 무게중심으로 정렬해 교차를 줄인다.

**B. 전체 구조 보기**
- 초점 파일의 폐포 전체(또는 include하는 곳 쪽 폐포 전체)를 레이어드로. 간접 선 숨김 기본 켬(이행 축약).
- 노드 색 띠로 패키지 구분(URP / CORE / BUILTIN / 워크스페이스). "폴더로 묶기"가 켜지면 폴더를 복합 노드(상자)로.
- **경로 보기**: 노드를 고르고 "여기까지 경로"를 누르면 초점 → 그 노드의 모든 경로만 강조하고 나머지는 흐리게. "왜 이 파일이 들어오나"에 답한다(17단 체인 같은 것).
- 노드 수가 많을 때(예: `Common.hlsl`의 include하는 곳 폐포) 수백 개가 되면 폴더 묶음 상태로 시작한다.

**C. Include 계층(사이드바 트리)**
- `include하는 파일`: 초점 파일을 전처리하듯 펼친다. 각 include 줄을 순서대로, 처음 들어오는 파일만 펼칠 수 있고, 다시 나오면 "이미 포함(어디서)"로 흐리게. include guard가 있다고 가정한다(Unity 헤더는 `#ifndef` guard를 쓴다). 실제 비활성 분기까지 반영하는 건 범위 밖(정적 그래프).
- `.shader`는 Pass마다 따로 전처리되므로 트리의 첫 단계가 Pass다(`ForwardLit` 아래에 그 Pass의 include). "이미 포함"은 같은 Pass 안에서만 따진다. SubShader 머리(첫 Pass 앞)의 include는 그 SubShader의 모든 Pass 앞에 붙는다.
- `include하는 곳`: 역방향 트리. 허브 파일에서도 한 줄씩이라 90개도 읽힌다.
- 트리 줄을 고르면 캔버스에서 같은 노드를 선택·화면 안으로, 캔버스 노드를 고르면 트리 줄을 선택(양방향 동기화). 줄 번호를 누르면 편집기에서 그 include 줄을 연다.
- 접근성: 워크스페이스 트리와 같은 `tree`/`treeitem` 구조와 키보드.

### 4.3 상호작용

| 동작 | 결과 |
|---|---|
| 노드 한 번 누름 | 선택(사이드바 트리·상태 줄 갱신). 이 노드의 선과 이웃을 강조, 나머지 흐림 |
| 노드 두 번 누름 / `Enter` | 그 파일을 초점으로(재루트). 남는 노드는 제자리에서 새 자리로 200ms 이동, `prefers-reduced-motion`이면 바로 |
| `+N` 배지 / `Space` | 그 방향으로 한 열 펼치기 / 접기 |
| `←` `→` | include하는 곳 / include 쪽 이웃으로 선택 이동. `↑` `↓`는 같은 열 안 |
| `Alt+←` `Alt+→` | 초점 기록 뒤로/앞으로(지금의 ‹ ›) |
| 노드 오른쪽 클릭 | 열기(Shaders/Workspaces 페이지), 경로 보기, 이 노드를 초점으로, 경로 복사 |
| 마우스 휠 / 끌기 | 줌 / 팬. 빈 곳 두 번 누름 = 맞춤 |

- URL: `?file=…&view=neighbors|structure&up=2&down=2&pass=…`(기본값은 URL에서 뺀다). 펼친 노드 목록은 URL에 넣지 않는다(공유 링크는 초점·보기·깊이까지).
- 기본 초점은 지금처럼 `?file=` > 사이드바에서 고른 파일 > `Lit.shader`.

### 4.4 시각 스타일

- 색은 `--ide-*` 토큰만: 배경 `--ide-bg`, 노드 `--ide-panel` + 테두리 `--ide-border`, 글자 `--ide-text`/`--ide-muted`, 선택·초점 `--ide-docs-accent`(#3794ff) 테두리와 옅은 채움, 선 회색 1.2px, 강조 선 accent. `--srg-*` 팔레트와 격자 배경은 지운다.
- 노드 = 파일 트리 한 줄: 높이 30px, 너비 180~220px(이름 길이에 맞춤), 파일 아이콘(사이드바와 같은 종류 색: shader·hlsl·compute·워크스페이스), 이름, 오른쪽에 줄 번호. 폴더 경로는 툴팁과 상태 줄로(지금은 노드 안 둘째 줄).
- 선: 가로 방향 베지어, 작은 화살촉. 간접 선은 점선·45% 불투명. 선 위 `x2` 표시는 툴팁으로.
- 많이 축소하면 노드는 이름만, 더 축소하면 막대만(지금의 "멀리서 이름만"을 단순화).
- 도구 막대 칩·토글은 IDE의 기존 토글 버튼 스타일을 그대로 쓴다.

### 4.5 배치 알고리즘

**이웃 보기(직접 구현)**
1. 초점에서 BFS로 보이는 노드의 열(홉 수, include하는 곳은 음수)을 정한다. 펼치기는 열을 하나 더할 뿐 기존 열을 바꾸지 않는다.
2. 열 +1은 소스 줄 순서, 열 −1은 폴더 묶음 순서(패키지 → 폴더 이름). 그 밖의 열은 앞 열 이웃 위치의 무게중심으로 정렬하고, 이웃 교환으로 교차를 한 번 더 줄인다.
3. 좌표: 열 x는 고정 간격, 열 안 y는 순서대로 쌓고, 한 노드의 자식 묶음이 부모 높이 근처에 오도록 묶음 단위로 민다(BK의 정렬 아이디어를 묶음 단위로 단순화).
4. 노드 수십 개 수준이라 메인 스레드에서 1ms 안쪽.

**전체 구조 보기(`@dagrejs/dagre`)**
1. 폐포 추출 → 이행 축약(DAG에서 각 선 u→v에 대해 다른 자식 w에서 v에 닿으면 제거. 노드 100개대는 비트셋 도달성으로 충분)[^tr] → 사이클 안전장치(워크스페이스 선이 만든 역방향 선만 뒤집음).
2. dagre: `rankdir: LR`(도구 막대의 방향 전환으로 `TB`, 결정 5), 레이어 배정 network-simplex, 교차 최소화(무게중심 층 훑기), 좌표 BK. 노드 크기는 이름 길이로.
3. 결과 좌표를 우리 SVG 렌더러에 넣는다. 선은 dagre의 점 목록을 베지어로.
4. 측정 기준: Lit.shader(99노드·137선) 배치가 16ms를 넘으면 기존 분석 워커와 별개의 작은 워커로 옮긴다. 넘지 않으면 메인 스레드.

### 4.6 라이브러리 비교 (npm에서 받아 직접 잰 값, 2026-12-09)

| 선택 | 버전 | min | gzip | 레이어드 품질 | 복합 노드 | 비고 |
|---|---|---:|---:|---|---|---|
| 직접 구현 | — | — | ~3–5KB 예상 | 이웃 보기엔 충분. 전체 구조는 교차·좌표 품질을 맞추려면 큰 작업 | 직접 | 이웃 보기에만 쓴다 |
| **`@dagrejs/dagre`** | 3.1.4 | 49KB | **17KB** | network-simplex 레이어 + 무게중심 + BK | 지원 | 유지되는 포크(2026-11 갱신). **전체 구조 보기 추천** |
| `d3-dag` | 2.0.0 | 147KB(IIFE) | 47KB | Sugiyama + 작은 그래프는 LP로 최적 교차 | 없음 | 최적 교차는 작은 그래프만(문서 명시)[^d3dag] |
| `elkjs` | 0.12.2 | 1.63MB | **476KB** | 가장 좋음(포트, 직교 라우팅, 계층) | 지원 | 워커 기본 제공[^elkjs]. 지금 그래프 청크(19.5KB)의 24배 |

- 추천: **이웃 보기 = 직접 구현, 전체 구조 = dagre**. 전체 구조 보기에서 폴더 상자 + 직교 라우팅 품질이 꼭 필요해지면 그때 ELK를 워커로 검토한다.

### 4.7 지우는 것 (호환 계층 없이)

- `reference-graph-force.ts` 전체, `reference-graph-core.ts`의 방사형·섹터·대표 간선 점수(역할 호환표, 허브 패턴, 히스테리시스, Pass 섹터)·끌기 영향, DFS 실험 경로(`?rg-traversal=dfs`).
- 오버레이: 파일 검색, 그래프 컨트롤 패널, 범례, 고급 배치 설정. 저장 상태(`reference-graph-persisted-state.ts`)의 힘·FPS·파일 종류 필터 키.
- `--srg-*` 팔레트·격자 CSS와 쓰이지 않게 되는 i18n 문자열(10개 언어).
- 노드 휴지통(그래프에서 잠시 치우기): 접기·폴더 묶음이 같은 목적을 대신한다.
- 남기는 것: 팬·줌 처리, 기록 ‹ ›(키보드로도), `shader-refgraph:set-root` 이벤트(이름은 정리 단계에서 결정), 워크스페이스 가상 간선 합치기.

## 5. 단계별 계획

각 단계 = `dev`에 커밋 하나(이상), 끝에 `pnpm verify`. 빌드가 되면 `preview`에 합친다.

| 단계 | 내용 | 완료 기준 |
|---|---|---|
| **G1 모델** | 순수 함수 모듈: 이웃 추출(방향별 N단계, 펼친 노드), 이행 축약, 폴더 묶음(20개 초과), Pass 단위 나누기, 전처리 순서 트리(처음 포함 / 이미 포함, Pass별), 경로 질의(초점→X 모든 경로). Node 검사 스크립트 | 검사: Lit 폐포 99/175/137, Lighting 직접 6·축약 2·include하는 곳 28(폴더 7), Lit 2단계 31, Lit ForwardLit Pass의 include, 같은 입력 = 같은 출력 |
| **G2 이웃 보기 + IDE 스타일** | 새 SVG 렌더러(트리 한 줄 노드, 열 배치), 도구 막대, 상태 줄, 폴더 묶음, `+N` 펼치기. 힘·방사형·대표 점수·오버레이·`--srg-*` 삭제. i18n 10개 언어 | Lit·Lighting·Core.hlsl(허브)에서 겹치는 노드 0, 처음 화면 칸(노드 + 묶음) ≤ 60, 그래프 청크 gzip ≤ 지금(19.5KB) |
| **G3 상호작용** | 선택 강조, 재루트 이동 애니메이션, 키보드 이동, 오른쪽 클릭 메뉴, URL 상태 | 키보드만으로 초점 바꾸기·펼치기·열기 가능, reduced-motion 존중 |
| **G4 Include 계층 뷰** | 사이드바 트리(Graph 페이지 사이드바에서 파일 트리 아래 칸, 두 방향, `.shader`는 Pass별, 이미 포함 표시, 줄로 이동), 캔버스와 선택 동기화 | `Lighting.hlsl`에서 GI·RealtimeLights·AO가 "이미 포함"(Debugging3D 경유), 트리 키보드 a11y가 워크스페이스 트리와 같음 |
| **G5 전체 구조 보기** | dagre 지연 로드, 이행 축약 기본, 패키지 색, 폴더 상자, 경로 보기, 방향 전환(왼→오 / 위→아래) | Lit 배치 시간 측정(16ms 넘으면 워커), 축약 끄기/켜기, 17단 체인 경로 강조 |
| **G6 정리** | 단계 끝 점검(이름·규약·안 쓰는 코드), `graph.md` 10개 언어와 스크린샷 다시, `preview` 병합 | `pnpm verify` 통과, 문서 이미지 갱신 |

- 작은 즉시 수정은 따로 하지 않는다. 대부분의 문제(팔레트, 컨트롤, 털뭉치)가 G2에서 통째로 바뀌기 때문이다.

### 진행

- [x] **G1 모델**(2026-12-09): `src/scripts/reference-graph/include-graph-model.ts`. 검사 `tools/checks/check-include-graph-model.mjs`(`check:runtime`에 포함)는 커밋된 Index v5로 §1.3의 수치를 다시 잰다.
  - 그래프 만들기 + 전체 이행 축약: 파일 521개에 약 4ms. 축약은 강연결요소 단위 도달 비트셋이라 워크스페이스 파일이 서로 include해도 맞다(서로 include하는 둘을 거쳐 가는 선은 간접으로 치지 않는다).
  - 이웃: 단계별 BFS 열, 펼친 노드는 다음 열만 더 연다(이미 보이는 파일의 열은 그대로), `+N` 수(보이지 않는 include / include하는 곳), Pass 줄 거르기.
  - 열 순서: 열 +1은 초점의 include 줄 순서, 나머지는 패키지 → 폴더 → 이름. 무게중심 재정렬은 G2 배치에서 한다.
  - Pass: Index v5 unit `structure`의 Pass·SubShader 시작 줄로 나눈다. 셰이더 머리·SubShader 머리의 include는 그 Pass들 앞에 붙는다. Lit.shader의 Pass 9개 모두에서 `LitInput.hlsl`이 "처음 포함"이다.
  - 전처리 트리: include guard 가정, 줄 순서 깊이 우선. `Lighting.hlsl`의 6·7·8줄(GI, RealtimeLights, AO)이 "이미 포함"(Debugging3D.hlsl 아래에서 먼저 들어옴).
  - 경로: `pathsBetween`(앞으로 닿는 파일 ∩ 뒤로 닿는 파일). Lit.shader → Random.hlsl의 17단 체인이 축약 전후 모두 들어 있다.
  - G2부터 화면이 이 모듈을 쓴다.
- [x] **G2 이웃 보기 + IDE 스타일, G3 상호작용**(2026-12-09): 옛 힘·방사형 모듈 10개(`reference-graph-core/-force/-controls/-interactions/-layout/-render/-runtime-types/-scene/-persisted-state.ts`, `url-state.ts`)를 지우고 세 모듈로 바꿨다.
  - `neighbor-layout.ts`: 열 배치. 열 ±1 밖은 가까운 열 쪽 무게중심으로 정렬, 열 폭은 이름 길이(168–300px), 열마다 초점 줄에 세로 가운데 맞춤, 폴더 묶음을 열면 12개 + "N개 더". 선은 행 오른쪽 → 왼쪽 곡선, 같은 열이면 옆으로 도는 고리, 폴더 묶음으로 가는 선은 하나로 합친다.
  - `graph-view.ts`: 도구 막대(이전/다음, 경로, Pass 선택, ← include하는 곳 n / include n →, 간접 선, 폴더 묶기, 확대·맞춤·가운데), 행은 파일 트리와 같은 아이콘·색(`buildTreeItemContent`), 선은 SVG, 상태 줄. 클릭 선택(연결 밖은 흐리게), 더블클릭·Enter로 가운데 옮기기(남는 행은 200ms 미끄러짐, reduced-motion이면 없음), `+N` 배지·Space로 다음 열 열고 닫기, 화살표로 이동, Alt+←/→ 기록, 오른쪽 클릭 메뉴(가운데로, Shaders/Workspaces에서 열기, 경로 복사), 끌어 이동, 휠 확대, 빈 곳 더블클릭 맞춤.
  - `graph-settings.ts`: 세션에 남는 설정 `{ down, up, showImplied, groupFolders }`(`data-rg-settings`, 최근 기록의 `graphSettings`). URL은 `?file=&down=&up=`(기본값은 뺀다).
  - IDE와는 이벤트 둘: `shader-refgraph:set-root`(파일 패널 → 그래프), `shader-refgraph:state-changed`(그래프 → 파일 패널 표시·세션 저장). `.shader`의 Pass 줄은 `index-v5-bridge.ts`의 `shaderStructureOf`로 읽는다.
- [x] **G4 Include 계층 트리**(2026-12-09): 왼쪽 레일의 사이드 뷰 `includes`(Graph 페이지에서만, Outline과 같은 장치). `include-tree-panel.ts`가 그래프 파일의 전처리 순서 트리를 그린다(두 단계까지 펼침, Pass를 고르면 그 Pass만). 다시 만난 파일은 흐리게, 툴팁에 처음 들어온 곳. 클릭은 그래프에서 선택, 더블클릭·Enter는 그 파일로 가운데 옮기기, 화살표·Home/End로 이동(`role="tree"`). 그래프에서 고른 파일은 트리에도 표시된다.
  - G5와 함께 마저 채움: `.shader`(Pass가 둘 이상이고 "모든 Pass")는 첫 단계가 Pass, 위쪽 단추로 `include` / `include하는 곳` 방향 전환(include하는 곳 트리도 파일마다 한 번만 펼침), 줄 번호를 누르면 그 include 줄을 편집기에서 연다(`/ide/?file=…&line=…`).

- [x] **G5 전체 구조 보기**(2026-12-09): 도구 막대의 `이웃 | 전체 구조`. `structure-layout.ts`가 초점의 한쪽 폐포를 `@dagrejs/dagre` 3.1.4로 배치(network-simplex 층, 무게중심 순서, BK 좌표), 간접 선은 기본으로 빼고(이행 축약, 보기마다 따로 켜고 끔) 간접 선은 층 배정에 무게 0. 방향 `→ | ↓`(LR/TB), `include | include하는 곳` 방향. 폴더 묶기가 켜지면 폴더 = dagre 클러스터 상자(이름은 위 테두리), 파일이 150개를 넘으면 폴더를 닫은 채로 시작(누르면 열림). 패키지는 행 왼쪽 띠 색(URP 파랑, URP Config 청록, Core 보라, Built-in 주황, 워크스페이스 초록). `.shader`의 Pass 선택은 include 쪽에 그대로 적용.
  - 경로 보기: 오른쪽 클릭 "여기까지 경로 보기" → 전체 구조 보기로 바꾸고 초점과 그 파일 사이 모든 경로(`pathsBetween`)만 밝게, 나머지는 흐리게. 상태 줄에 경로 파일 수와 "경로 지우기"(Esc).
  - 시간: Lit.shader 배치가 데워진 뒤 평균 약 35ms(첫 번째는 더 김)라 §4.5의 16ms를 넘는다 → `structure-layout.worker.ts`(모듈 워커)에서 배치한다. 이름 폭은 페이지에서 재서 매니페스트와 함께 한 번 보낸다. 워커가 없거나 실패하면 페이지에서 배치. dagre는 워커 청크와 대체 경로용 지연 청크에만 들어간다.
  - URL: `?file=&view=structure&side=up&dir=TB&pass=ForwardLit&down=&up=`(기본값은 뺀다). 세션 설정에 `view`, `structureSide`, `direction`, `structureImplied` 추가.
  - 검사(`check-include-graph-model`): Lit·Lighting·Common·Core 이웃 배치에 겹치는 행 0, Lit·Lighting·Core 처음 칸 ≤ 60(Common.hlsl은 62칸이라 기준 밖), Lit 구조 99파일·축약 137선·전체 175선, LR·TB 겹침 0, Pass 하나는 더 적은 파일, Common.hlsl include하는 곳(150 초과)은 닫힌 폴더로 80행 미만, 배치 시간 출력.
- [x] **G6 정리**(2026-12-09): 옛 그래프의 흔적 정리(`types.ts`의 Pass 범위 타입·옛 주석, 안 쓰는 문자열 없음 확인), 도구 막대 경로를 누르면 사이드바 파일 검색으로 간다(결정 4, 좁은 화면에서도 파일을 바꾸는 길). 도움말 `graph.md` 10개 언어를 새 화면 기준으로 다시 썼고, 스크린샷 단계(`tools/capture-help-screenshots.mjs`)는 Lit.shader 이웃 보기를 그대로 찍는다.
## 6. 결정 (2026-12-09)

1. **기본 = 이웃 보기**, 힘 시뮬레이션·방사형 배치 삭제. 단, 처음 보이는 양은 처음 제안(1단계)보다 크게: 양쪽 2단계, 열 20개 초과일 때만 폴더 묶음, 묶음은 12개씩(§4.2 A).
2. **전체 구조 보기 배치 = `@dagrejs/dagre`**. 좌표 계산은 함수 하나에 가둬, 필요하면 그 함수만 ELK로 바꾼다.
3. **Include 계층 트리 = Graph 페이지 사이드바**, 파일 트리 아래 접히는 칸(코드 페이지의 Outline 칸과 같은 장치).
4. **그래프 안 파일 검색 오버레이 삭제**. 사이드바 파일 검색으로 대신한다. 좁은 화면에서 사이드바를 여는 길이 부족하면 도구 막대 경로를 누를 때 사이드바 검색으로 가게 한다(G2에서 확인).
5. **열 방향 = 왼→오 기본, 전체 구조 보기에만 위→아래 전환**. 처음 제안의 근거("위→아래면 층이 매우 넓어진다")는 틀렸다: Lit.shader 전체(18열, 최대 폭 12, 노드 200×30px)를 1100×800 화면에 맞추면 왼→오는 약 5,000×550px로 22%, 위→아래는 약 2,700×1,600px로 41%다. 이웃 보기는 열이 세로 목록이 되는 왼→오가 읽기 좋고, 전체 구조는 위→아래가 크게 보이므로 전환을 둔다(dagre 옵션 하나).

## 7. 출처

[^sugiyama]: K. Sugiyama, S. Tagawa, M. Toda, "Methods for Visual Understanding of Hierarchical System Structures", IEEE Trans. SMC 11(2), 1981. https://doi.org/10.1109/TSMC.1981.4308636
[^gansner]: E. R. Gansner, E. Koutsofios, S. C. North, K.-P. Vo, "A Technique for Drawing Directed Graphs", IEEE TSE 19(3):214–230, 1993. https://graphviz.org/documentation/TSE93.pdf
[^eades]: P. Eades, N. Wormald, "Edge crossings in drawings of bipartite graphs", Algorithmica 11:379–403, 1994. https://link.springer.com/doi/10.1007/BF01187020
[^bk]: U. Brandes, B. Köpf, "Fast and Simple Horizontal Coordinate Assignment", GD 2001. https://link.springer.com/doi/10.1007/3-540-45848-4_3
[^bk-erratum]: U. Brandes, J. Walter, J. Zink, "Erratum: Fast and Simple Horizontal Coordinate Assignment", 2020. https://arxiv.org/abs/2008.01252
[^elk]: Eclipse ELK, "ELK Layered" 옵션 문서. https://eclipse.dev/elk/reference/algorithms/org-eclipse-elk-layered.html
[^elk-blog]: Eclipse ELK 블로그, "Layered (overview)", 2025-08-21. https://eclipse.dev/elk/blog/posts/2025/25-08-21-layered.html
[^elkjs]: kieler/elkjs README(워커 사용, `elk-api.js`/`elk-worker.min.js`). https://github.com/kieler/elkjs
[^d3dag]: d3-dag 문서. https://erikbrinkman.github.io/d3-dag/
[^d3force]: d3-force, Many-body force(`theta`, Barnes–Hut). https://d3js.org/d3-force/many-body
[^holten]: D. Holten, "Hierarchical Edge Bundles: Visualization of Adjacency Relations in Hierarchical Data", IEEE TVCG 12(5):741–748, 2006. https://research.tue.nl/en/publications/hierarchical-edge-bundles-visualization-of-adjacency-relations-in/
[^gv-concentrate]: Graphviz 속성 `concentrate`. https://www.graphviz.org/docs/attrs/concentrate
[^vanham]: F. van Ham, A. Perer, "Search, Show Context, Expand on Demand: Supporting Large Graph Exploration with Degree-of-Interest", IEEE TVCG 15(6):953–960, 2009. https://dig.cmu.edu/publications/2009-doigraphs.html
[^ghoniem]: M. Ghoniem, J.-D. Fekete, P. Castagliola, "A Comparison of the Readability of Graphs Using Node-Link and Matrix-Based Representations", InfoVis 2004. https://ieeexplore.ieee.org/document/1382886
[^dsm]: N. Sangal, E. Jordan, V. Sinha, D. Jackson, "Using Dependency Models to Manage Complex Software Architecture", OOPSLA 2005. https://groups.csail.mit.edu/sdg/pubs/2005/oopsla05-dsm.pdf
[^doxygen]: Doxygen 매뉴얼, Graphs and diagrams. https://doxygen.nl/manual/diagrams.html
[^clion]: CLion 도움말, Code hierarchies(Imports hierarchy). https://jetbrains.com/help/clion/analyzing-applications.html
[^qt]: Qt Creator 문서, Include Hierarchy. https://doc.qt.io/qtcreator/creator-include-hierarchy-view.html
[^resharper]: ReSharper C++ 도움말, Analysis of Includes. https://jetbrains.com/help/resharper/Analyzing_Includes.html
[^tr]: A. V. Aho, M. R. Garey, J. D. Ullman, "The Transitive Reduction of a Directed Graph", SIAM J. Comput. 1(2):131–137, 1972. https://doi.org/10.1137/0201008
