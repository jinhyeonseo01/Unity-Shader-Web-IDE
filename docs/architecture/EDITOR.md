# 편집기와 워크벤치

IDE 화면은 `src/scripts/shader-ide/`에 있다. `entry-mount.ts` → `bootstrap.ts` `mountShaderIde`가 페이지의 루트에 워크벤치를 세운다. 컨트롤러는 `bootstrap/`, DOM은 `ui/`, 상태와 저장은 `state/`에 있다. 런타임 상태는 하나의 `RuntimeState`(`bootstrap/runtime-state*.ts`)이고 컨트롤러가 그것을 받아 일한다.

## 1. 시작 순서

1. 레이아웃 껍데기(위 탭, 왼쪽 막대, 패널, 편집기 자리)를 먼저 그린다(`ui/layout.ts` `mountViewerLayout`). 저장된 사이드 패널 열림·너비, 페이지 모드를 먼저 적용해 화면이 밀리지 않는다.
2. Monaco는 ESM 빌드를 Vite가 묶어 늦게 받는다(`shared/monaco/monaco-loader.ts`). 레이아웃의 작은 스크립트가 로드를 먼저 시작하고 bootstrap은 같은 약속을 받는다.
3. 색인 `current.json` → `manifest.json`을 받고(`index-v5-bridge.ts`), 세션(열린 탭, 커서)과 워크스페이스(IndexedDB)를 복원한다(`startup-flow.ts`). 공유 링크로 열었으면 그 내용을 새 워크스페이스로 넣는다.
4. 심볼 검색 행(`search.json`)은 화면이 한가할 때 받는다(`project-symbol-hydration-controller.ts`).

## 2. 워크벤치

| 부분 | 파일 | 동작 |
|---|---|---|
| 위 탭 | `ui/feature-nav.ts`, `bootstrap/workbench-pages-*.ts`, `state/workbench-state.ts` | Shaders · Workspaces · Index · Graph · Documents · Files. 페이지를 다시 로드하지 않고 화면만 바꾼다. Files는 정적 목록 페이지로 가는 링크 |
| 왼쪽 막대와 사이드 칸 | `ui/side-views.ts`, `ui/panel-resize.ts` | 뷰(파일, 아웃라인, 분석기, 표시 설정, 그래프 계층 ...)가 아이콘과 요소로 등록한다. 한 번에 하나, 같은 버튼을 다시 누르면 접힌다. 새 도구는 `register` 한 번이면 된다. 너비는 끌어서 바꾸고 저장된다 |
| 편집기 탭 | `ui/top-tabs.ts`, `state/tab-strip-state.ts` | 끌어서 순서 바꾸기, 가운데 클릭 닫기, 좁은 화면의 "열린 탭" 목록 |
| 시작하기 | `bootstrap/quick-start.ts` | 주제별로 고른 파일(`TOPICS`). 이 URP 버전에 없는 경로는 빠진다 |
| 진행 표시 | `viewer/activity.ts`, `viewer/loading-status.ts` | 색인 로드·원문 받기·워커 분석을 도구 막대에 "23/125 · 18%" 같은 양과 막대로 보인다. 금방 끝나는 일은 보이지 않는다. 색인 실패는 다시 시도 버튼이 있는 알림 |
| 아래 막대 | `ui/layout-markup.ts` `shader-ide-footer` | 왼쪽에 저작권 고지(`SITE_COPYRIGHT`, Unity 소스는 © Unity Technologies와 Unity Companion License 링크, `lib/site-config.ts`), 오른쪽에 편집기 확대. 좁은 화면에서는 고지를 숨긴다(확대가 편집기 위에 떠 있다) |
| 좁은 화면 | `ui/narrow-layout.ts` | 사이드 칸이 편집기 위 서랍이 되고, 막대 버튼은 편집기 도구 막대 왼쪽 끝으로 간다 |
| 도움말 | `docs/help-docs.ts`, `docs/content/<언어>/*.md`, `ui/docs-sitemap.ts`, `docs/toc.ts` | `content/en`이 원본 목록이고, 번역이 없는 문서는 영어로 보이며 표시가 붙는다. Documents 페이지는 전체를, 다른 페이지는 목차만 싣고 본문은 `/ide-help-docs/<언어>.json`에서 받는다. 스크린샷은 `pnpm shots:help` |

**주소**: 코드 화면에서 패키지 파일은 그 파일의 진입 페이지 경로(`/urp/ShaderLibrary/Lighting.hlsl/`)로 보인다. 진입 페이지는 모든 언어가 함께 쓰므로(방문자의 IDE 언어로 보인다) 모든 언어가 이 경로를 쓰고, 페이지가 없는 워크스페이스 파일만 `?file=<id>`를 쓴다. `line`/`col`은 처음 연 파일에만 붙는다(`bootstrap/workbench-pages-session.ts`).

## 3. 문서와 모델

- 편집기는 하나(Monaco)이고 파일마다 모델이 있다(`bootstrap/model-registry.ts`). 모델 URI ↔ fileId 대응, 버전 추적.
- 패키지 파일도 고칠 수 있지만 고친 내용은 그 탭의 세션에만 남는다. 워크스페이스 파일은 워크스페이스 저장소에 저장되어 모든 탭이 함께 본다(`model-lifecycle-controller.ts`, `editor-document-controller.ts`).
- 워크스페이스 편집은 마지막 입력 160ms 뒤에 워크스페이스 상태에 반영된다(`pending-workspace-edits.ts`).
- 원문은 색인 `sources/`에서 받는다(`document-source-controller.ts`).

## 4. 편집기 기능

provider는 `bootstrap/monaco-provider-registry.ts`에 모여 있고, 모든 질의가 `index-v5-bridge.ts`의 같은 출처 선택을 거친다(패키지 + 기본 프로파일 → 색인, 그 밖 → 워커).

| 기능 | 패키지 파일 | 워크스페이스 파일 |
|---|---|---|
| 정의로 이동(F12, Ctrl+클릭) | 색인 unit·xref, 키워드를 고르면 워커 | 워커 |
| 참조 찾기 | xref 역색인 | 워커 |
| hover | 선언 위 주석(문서 주석), 선언 위치, 프로파일이 건너뛰는 `#define`, builtin 설명, 버려진 매크로 인자의 효과 있는 정의. 함수는 모든 오버로드 | 같음 |
| 시그니처 도움말 | — | 워커(호출의 오버로드와 이미 쓴 인자 타입) |
| 자동 완성 | — | 워커(스코프·타입 인식) |
| 아웃라인 | 지금 프로파일의 심볼, `.shader`는 SubShader·Pass 구조 | 같음 |
| 진단(마커) | — | 파일 뷰의 진단 |
| 시맨틱 토큰·흐림 | [HIGHLIGHTING.md](HIGHLIGHTING.md) | 같음 |

- Monaco 기본 "정의로 이동" 명령은 IDE 이동으로 돌려 보낸다(`monaco-editor-actions.ts`). 다른 파일이면 탭을 연다. Monaco 빌드에는 참조 검색 액션이 없다.
- 워커(`worker/analysis-v5-worker.ts`) 메서드: `fileView`, `keywordContext`, `outline`, `definition`, `references`, `hover`, `signature`, `completion`, 그리고 패키지용 `packageOutline`·`packageDefinition`·`packageReferences`. 요청에 문서 버전이 붙고 낡은 응답은 버린다.

## 5. 분석기 패널과 표시 설정

왼쪽 막대의 도구 두 개(`bootstrap/highlight-preprocess-ui.ts`가 등록, 코드 화면에서만). 둘 다 같은 프로파일을 바꾼다.

**분석기**(Host 셰이더, Pass, 키워드):

- 맨 위 **비활성 코드 흐리게 표시** 스위치(표시 설정과 같은 설정).
- 분석기 문맥 브리지: 헤더를 어느 Host `.shader`·Pass 안에서 분석할지(`analysis-context-bridge*.ts`, 파일별 저장 `shader-ide.analysisBridgeSettings.v1:<버전>`). 열면 자동으로 고르고(호스트 브리지 규칙), **브리지 초기화**로 되돌린다. `.shader`는 자기 Pass가 문맥이라 브리지가 없다.
- 키워드(`highlight-preprocess-ui-macros.ts`, `highlight-macro-controls.ts`): 프리셋(머티리얼·셰이더), 지금 문맥의 키워드, 켜는 주체별 묶음(URP 조명, GI·프로브, 렌더러 기능, 머티리얼 표면, 엔진·플랫폼, Shader Graph, Unity 설정), 검색. 한 그룹은 하나만 켜진다. JSON으로 내보내고 불러온다.
- 렌더링 환경(`highlight-preprocess-ui-environment.ts`, `rendering-environment*.ts`): 플랫폼, URP 에셋·렌더러·렌더러 기능 설정, 씬 가정, 분석할 Pass → URP가 그 프레임에 켜는 키워드. 자체 프리셋이 있다.
- 키워드나 문맥이 바뀌면 `preprocess-analysis-controller.ts` `applyAnalysisProfileChange`가 열린 파일의 프로파일을 다시 계산한다.

**표시 설정**: 비활성 코드 흐리게 표시, 최근 기록 지우기, 설정 초기화(묶음: 표시 · 키워드 · 분석기 브리지 · 화면, 그리고 **모두 초기화**, `state/settings-reset.ts`), 워크스페이스 데이터 초기화, 디버그 추적(`runtime-trace.ts`).

## 6. 세션과 기록

- 세션(`state/workbench-session.ts`, 저장은 `state/session-storage.ts` `shader-ide.workbench-session.v1`): 열린 탭, 활성 탭, 커서, 페이지.
- 최근 기록(`state/recent-history-storage.ts`, `shader-ide.workbench-recent-history.v1`): 최근 파일과 Graph 설정(`data-rg-settings`). 형식이 맞지 않는 기록은 버린다(옮기는 코드 없음).
- 편집기 확대: 넓은 화면과 좁은 화면이 따로 저장된다(기본 100% / 65%).

## 7. 번역

화면 문구는 `src/i18n/<언어>/ui.ts`(`ViewerTextKey`), 빠진 키는 영어로 보인다. `loadUiText(locale)` 전에는 영어. 검사는 `pnpm check:i18n`, 용어는 `docs/guides/I18N_GLOSSARY.md`.
