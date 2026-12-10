# Graph 페이지

`/ide/graph/`는 파일 하나(초점)를 중심으로 `#include` 관계를 보인다. 코드는 `src/scripts/reference-graph/`, 스타일은 `src/styles/reference-graph.css`. 사용자용 설명은 도움말 `graph.md`(10개 언어).

## 1. 데이터

- 원본은 색인 `manifest.json`의 정적 include 그래프 `[from 파일 번호, 줄, 대상 fileId, 리터럴, 열, withPragmas]`다. 그래프 페이지는 따로 분석하지 않는다.
- 워크스페이스 파일(`virtual:Assets/...`)과 그 include는 편집기 분석과 같은 해석 규칙(`state/workspace-include-edges.ts`)으로 만들어 패키지 그래프 위에 겹친다(`types.ts`).
- `include-graph-model.ts`: 순수 함수(DOM 없음, 같은 입력 → 같은 출력).
  - `buildIncludeGraph`: 파일과 링크. 링크는 include한 줄들과 `implied`(다른 include가 이미 끌어오는 대상, **이행 축약**)를 갖는다.
  - `neighborhood`: 초점에서 양쪽으로 몇 단계. 기본 include 쪽 3단계(`DEFAULT_INCLUDES_DEPTH`), include하는 곳 쪽 2단계(`DEFAULT_INCLUDERS_DEPTH`), 최대 6.
  - `groupColumn`: 한 열이 20개(`FOLDER_GROUP_LIMIT`)를 넘으면 폴더 묶음, 연 묶음은 12개(`FOLDER_PREVIEW_COUNT`)와 "N개 더".
  - `shaderPasses`: `.shader`는 Pass마다 따로 전처리되므로 Pass를 고르면 그 Pass의 include만. 목록 라벨은 코어의 `passListLabel`(`shaderlab-outline.ts`)이 만든다: 이름, 이름과 다른 LightMode 태그, SubShader가 여럿이면 앞에 `SubShader k · `. `?pass=`에는 라벨이 아니라 이름(outline 이름)이 들어간다.
  - `includeTree`: 전처리기가 읽는 순서의 트리(include guard 가정, 다시 만난 파일 표시).
  - `pathsBetween`: 초점과 한 파일 사이의 모든 include 경로("이 파일이 왜 들어오나").

## 2. 보기 두 가지

**이웃 보기**(기본, `neighbor-layout.ts`, 직접 구현)

- 열 = 초점에서의 단계. 오른쪽이 include, 왼쪽이 include하는 곳. 화살표 방향은 "include한다".
- 열 +1은 초점의 소스 줄 순서(오른쪽 숫자가 include 줄), 열 −1은 패키지·폴더 순서. 더 바깥 열은 안쪽 열 이웃 위치의 무게중심으로 정렬해 교차를 줄인다.
- 파일 옆 `+N` 배지는 아직 안 보이는 다음 열. 누르거나 `Space`로 그 파일의 다음 열만 연다(기존 열은 움직이지 않는다).
- 폴더로 묶기(`groupFolders`)는 처음에 꺼져 있다. 켜면 20개를 넘는 열이 폴더 묶음이 된다.
- 메인 스레드에서 1ms 안쪽.

**전체 구조**(`structure-layout.ts`, `@dagrejs/dagre`)

- 초점이 닿는 모든 파일(include 쪽 또는 include하는 곳 쪽)을 층으로. 레이어 배정 network-simplex, 교차 최소화 무게중심, 좌표 Brandes–Köpf. 방향 왼→오 또는 위→아래.
- 간접 선(implied)과 폴더 상자는 처음에 꺼져 있다. 폴더 상자를 켜면 150개(`STRUCTURE_COLLAPSE_LIMIT`)를 넘는 경우 폴더가 닫힌 채 시작한다.
- dagre는 이 보기를 처음 쓸 때 받는다(이웃 보기 청크에 들어가지 않는다). 배치는 작은 워커에서(`structure-layout.worker.ts`, `structure-client.ts`). 글자 폭은 페이지에서 재서 보낸다. 워커가 없으면 페이지에서 돈다.

배치 방식을 고른 이유: include는 사이클 없는 방향 그래프라 레이어드(Sugiyama) 배치가 표준이고, 힘-기반은 방향을 못 보이고 결과가 매번 다르다. 큰 그래프(Lit.shader가 닿는 파일 99개, 선 137개)를 한 장에 그리면 읽히지 않아 기본은 이웃 보기다. dagre(gzip 17KB)를 elkjs(476KB)·d3-dag 대신 골랐고, 좌표 계산은 함수 하나에 있어 필요하면 그것만 바꾼다.

## 3. 화면 `graph-view.ts`

- 도구 막대: 기록 ‹ ›(`Alt+←/→`), 초점 경로, `이웃 | 전체 구조`, 이웃 보기의 단계 수(−/+), 전체 구조의 방향(`include하는 곳 | include`, `→ ↓`), `.shader`의 Pass 선택, **간접 선**, **폴더로 묶기**, 확대·축소·맞춤·초점 가운데로.
- 캔버스: 끌어 옮기기, 휠 확대, 클릭 고르기(이어진 것만 밝게), 두 번 클릭 또는 `Enter`로 새 초점(남는 파일은 새 자리로 미끄러진다), 화살표로 고른 파일 옮기기, 우클릭 메뉴(가운데로, 여기까지 경로 보기, 편집기에서 열기, 경로 복사), `Esc`로 경로 → 고르기 순서로 풀기.
- 줄은 IDE 파일 트리와 같은 모양(`ui/tree/tree-item.ts`의 아이콘·내용). 왼쪽 색 띠는 패키지, 워크스페이스는 초록.
- 아래 상태 띠: 초점의 include 수(직접 필요한 수), include하는 곳 수, 보이는 파일 수, 고른 파일.

**Include 계층 패널**(`include-tree-panel.ts`): Graph 페이지의 왼쪽 막대에만 생기는 사이드 뷰. `include` / `include하는 곳` 트리, 처음 2단계 열림, 다시 만난 파일은 흐리게(툴팁에 처음 들어온 곳). 클릭은 그래프에서 고르기, 두 번 클릭은 초점, 줄 번호는 편집기에서 그 include 줄 열기.

## 4. 설정과 주소

- `graph-settings.ts` `ReferenceGraphSettings`: `view`, `down`, `up`, `showImplied`, `groupFolders`(이웃 보기), `structureSide`, `direction`, `structureImplied`, `structureGroupFolders`(전체 구조). 보기마다 따로 저장된다.
- 설정은 루트의 `data-rg-settings`로 IDE와 오가고 최근 기록에 저장된다. 필드가 하나라도 빠진 저장값은 버리고 기본값을 쓴다(옮기는 코드 없음). 저장된 값은 그대로 쓰므로 기본값이 바뀌어도 예전 기록의 설정(예: 폴더로 묶기 켬)으로 열린다.
- 주소: `?file=`, `view`, `down`, `up`, `side`, `dir`, `pass`. 주소 값이 세션 설정보다 우선하고, 기본값과 같은 값은 주소에 쓰지 않는다. 첫 파일은 `?file=` → 세션 → `<URP>/Shaders/Lit.shader`.
- IDE와 그래프 사이의 이벤트는 `shader-ide/graph/events.ts`(초점 바꾸기 `SHADER_REFGRAPH_SET_ROOT_EVENT`, 상태 바뀜 알림). Files 패널에서 파일을 누르면 초점이 된다.

## 5. 검사

`check:runtime`의 `check-include-graph-model.mjs`: 그래프 만들기 시간, 열 수와 파일 수(고정 깊이 2/2), 이행 축약, 겹치지 않는 배치, 기본 깊이에서 폴더로 묶었을 때 첫 화면 칸 수 70개 이하(Lit, Lighting, URP Core.hlsl), 전체 구조 배치 시간.
