# Shader Viewer `bootstrap.ts` 구조 명세 (AI 전용)

이 문서는 `src/scripts/shader-viewer/bootstrap.ts`의 현재 구조를 AI가 빠르게 이해하고 안전하게 수정하기 위한 명세다.

## V2 분리 명세

- v2 IDE 라우트(`/ide`, `/en/ide`)와 Worker 기반 인텔리센스 구조는 별도 정본 문서 `src/scripts/shader-viewer/INTELLISENSE_V2_SPEC.md`를 따른다.
- 본 문서는 v1(`src/scripts/shader-viewer/bootstrap.ts`) 런타임 계약만 다룬다.

## 1. 파일 목적과 범위

- 대상 파일: `src/scripts/shader-viewer/bootstrap.ts`
- 역할: Shader Code Viewer 런타임 오케스트레이션
- 핵심 책임:
1. Monaco 로드 및 언어 등록
2. 정적 인덱스(JSON) 로드
3. 상태 인덱싱(Map 기반)
4. 레이아웃 마운트/패널 인터랙션
5. 정의 이동/참조 찾기/hover/outline provider 연결
6. URL 딥링크 + legacy hash 브리지
7. 히스토리(뒤로/앞으로) 네비게이션

비고: 파서/색인 생성은 이 파일 책임이 아니다. 이 파일은 이미 생성된 산출물(`book/public/generated/**/viewer/*.json`)만 소비한다.

## 2. 외부 입력 계약 (contracts)

### 2.1 DOM 입력

- mount 루트는 `data-shader-viewer-root`를 가지는 엘리먼트여야 한다.
- 필수 dataset:
1. `data-viewer-version` (`versionDir` 값, 예: `urp-17.3.0`)
- 선택 dataset:
1. `data-file-id` (초기 파일 강제)
2. `data-initial-files-collapsed` (초기 Files 패널 접힘 상태 override, 기본 `true`)
3. `data-initial-outline-collapsed` (초기 Outline 패널 접힘 상태 override, 기본 `true`)
- `data-route-path`는 현재 `bootstrap.ts`에서 직접 사용하지 않는다.

### 2.2 네트워크 입력

- Manifest:
1. `/generated/${versionDir}/viewer/manifest.json`
- File payload:
1. `/generated/${versionDir}/viewer/files/${fileKey}.json`
- Symbol index + chunks:
1. `/generated/${versionDir}/viewer/symbols/symbol-index.json` (1차)
2. `symbol-index.json.chunks[*].path` (fallback: `manifest.symbolChunks[*].path`)

스키마 타입은 `src/scripts/shader-viewer/types.ts`를 따른다.

### 2.2.1 `manifest.json` vs `symbol-index.json` 역할 구분

- `manifest.json` (상위 인덱스)
1. Viewer 전역 목차 역할
2. 파일 목록(`files`) + include 관계(`includeGraph`) + symbol 위치 힌트(`symbolChunks`, `symbolIndexPath`) 제공
3. Shader Code Viewer / Reference Graph Viewer가 공통으로 참조
- `symbol-index.json` (심볼 전용 인덱스)
1. 심볼 chunk 로딩 전용 목차
2. `chunks` + `buildVersion`/`versionDir`로 캐시 검증 기준 제공
3. `buildVersion`은 생성 스크립트(`tools/generate-shader-viewer-index.mjs`)에서 로컬 시간 기준 분 단위(`YYYY-MM-DDTHH:mm`)로 기록
4. Shader Code Viewer만 사용 (Reference Graph Viewer는 사용하지 않음)
- 중복 범위:
1. `versionDir` 같은 메타는 일부 중복될 수 있음
2. 하지만 목적은 분리됨 (`manifest`: 전역, `symbol-index`: 심볼 도메인)

### 2.2.2 생성 스크립트 역할 구분 (MJS canonical)

- `tools/generate-urp-hlsl-symbol-index.mjs`
1. Markdown 심볼 문서 생성 전용
2. 출력: `book/generated/<versionDir>/symbols/*.md`
3. `viewer/symbols/symbol-index.json`과 `buildVersion`은 생성하지 않음
- `tools/generate-shader-viewer-index.mjs`
1. Shader Viewer 런타임 JSON 생성 전용
2. 출력: `book/public/generated/<versionDir>/viewer/**`
3. `viewer/symbols/symbol-index.json`의 `buildVersion`을 기록
- `tools/generate-all.mjs`
1. 위 두 경로를 모두 호출하는 오케스트레이터

### 2.2.3 실행 경로별 `buildVersion` 갱신 규칙

- `node tools/generate-urp-hlsl-symbol-index.mjs`
1. Markdown 심볼 문서만 갱신
2. `viewer/symbols/symbol-index.json`의 `buildVersion`은 갱신되지 않음
- `node tools/generate-shader-viewer-index.mjs`
1. Viewer 런타임 JSON 재생성
2. `viewer/symbols/symbol-index.json`의 `buildVersion` 갱신됨
- `node tools/generate-all.mjs`
1. 문서 생성 + viewer JSON 생성을 모두 실행
2. 결과적으로 `buildVersion`도 함께 갱신됨

### 2.3 Symbol Table Cache 정책 (Cache API)

- 캐시 저장소: `shader-viewer.symbol-table.v1`
- TTL: 1시간 (`SYMBOL_TABLE_CACHE_TTL_MS`)
- 동작 규칙:
1. 캐시가 없으면 네트워크 fetch
2. 캐시가 있어도 TTL 만료면 네트워크 fetch
3. TTL 미만이어도 `symbol-index.json`을 `cache: "no-store"`로 먼저 확인하고 buildVersion이 다르면 네트워크 fetch
4. Cache API 미지원/실패 환경이면 네트워크 fetch
- 핵심 헬퍼:
1. `resolveSymbolChunkContext()`
2. `loadSymbolChunksWithCache()`
3. `purgeStaleSymbolCacheEntries()`

## 3. 상태 모델 (`ViewerRuntimeState`)

`ViewerRuntimeState`는 기능별 Map 캐시를 중심으로 구성된다.

### 3.1 UI 핸들

- `root`, `shellEl`, `filesPanelEl`, `outlinePanelEl`, splitters
- `filesListEl`, `filesSearchInputEl`, `filesSearchEmptyEl`, `outlineListEl`, `refsListEl`, `statusEl`
- 툴바 버튼: back/forward/go-def/find-refs
- 패널 토글 버튼: files/outline

### 3.2 데이터 캐시

- 파일/모델:
1. `fileEntriesById`
2. `fileCache`, `fileLoadPromises`
3. `modelByFileId`, `modelLoadPromises`
- 심볼/참조:
1. `symbolsById`
2. `symbolsByName`, `navigableSymbolsByName`
3. `symbolsByFileId`
4. `referencesBySymbolId`
5. `referencesBySymbolByFileId`
6. `referenceById`
7. `sortedReferencesBySymbolId`
- include/outline:
1. `includeSymbolsByFileLine`
2. `includeEdgesByFileLine`
3. `sortedOutlineByFileId`
4. `legacyAnchorToSymbolId`

### 3.3 뷰 상태

- `currentFileId`, `activeSymbolId`
- 패널 상태: `isFilesCollapsed`, `isOutlineCollapsed` (dataset override 없으면 둘 다 `true`)
- 패널 폭: `filesWidth`, `outlineWidth`
- 접힘 폭: `filesCollapsedWidth`, `outlineCollapsedWidth`
- 네비게이션 히스토리: `navBack`, `navForward`, `currentNav`
- 데코레이션 ID: `flashDecorationIds`, `refDecorationIds`, `semanticDecorationIds`
- 시맨틱 하이라이트: `semanticHighlightsByFileId`

## 4. 초기화 순서 (`mountSingle`)

`mountSingle`은 아래 순서를 유지한다.

1. `data-viewer-version` 검증
2. Monaco CDN 로드 (`loadMonacoFromCdn`)
3. manifest 로드
4. 언어 등록 (`registerShaderLanguages`)
   - `manifest.builtinDocs.intrinsics` key 목록을 토크나이저 intrinsic 키워드로 주입
   - 토크나이저 intrinsic 목록은 생성 JSON(`manifest`)을 소스 오브 트루스로 사용
   - HLSL 파라미터/저장/보간 키워드(`in`, `out`, `inout`, `uniform`, `precise`, `groupshared`, `row_major` 등)는 기본 키워드 토큰으로 하이라이팅한다.
   - HLSL 속성(`[branch]`, `[flatten]`, `[loop]`, `[unroll]`, `[fastopt]`, `[numthreads(...)]` 등)은 bracket + attribute 이름 + 인자 구간으로 분해 토큰화한다.
   - ShaderLab 명령(`UsePass`, `GrabPass`, `PackageRequirements`, `ZClip`, `AlphaToMask`, `Conservative` 등)은 ShaderLab 키워드 토큰으로 하이라이팅한다.
5. symbol chunk context 결정:
   - `resolveSymbolChunkContext()`로 `symbol-index -> cache -> manifest` 순서 fallback
   - chunk path dedupe + active build version 계산
6. `loadSymbolChunksWithCache()`로 chunk 로드(캐시 정책 반영)
7. 레이아웃 DOM 생성 (`mountLayout`)
8. read-only editor 생성
9. 런타임 state 생성 (`createViewerRuntimeState`)
10. chunk 인덱싱 (`indexChunkIntoState`)
11. provider 등록 (`registerProviders`)
12. 레이아웃/네비/인터랙션/legacy bridge 등록
13. 초기 파일 결정 (`resolveInitialFileId`):
   - URL `file` 쿼리(파일셋에 존재할 때만)
   - `data-file-id`(파일셋에 존재할 때만)
   - manifest 첫 파일 fallback
14. 파일 open (`openFile`)
15. 초기 이동 우선순위 처리 (`applyInitialNavigation`):
   - `ref`+`symbol`
   - `symbol`
   - `line`/`col`
   - `hash` legacy
16. `currentNav` 보정
17. 커서 변경 이벤트 바인딩 (`registerCursorSymbolSync`)

## 5. 핵심 기능 책임 분할 (현재 파일 내부)

### 5.1 로딩/캐시 계층

- `loadFilePayload`: 파일 JSON fetch + promise dedupe
- `ensureModel`: Monaco model 생성/재사용 + promise dedupe
- symbol table:
1. `resolveSymbolChunkContext`: index/cache/manifest fallback + buildVersion 결정
2. `loadSymbolChunksWithCache`: TTL + buildVersion 비교 기반 청크 로드
3. `dedupeSymbolChunkEntries`, `openSymbolTableCache`, `resolveSymbolChunkEntries`: 보조 헬퍼

### 5.2 인덱싱 계층

- `indexChunkIntoState`:
1. 이름 인덱스
2. 파일 인덱스
3. include line 인덱스
4. legacy anchor 인덱스
5. references 인덱스
6. semantic highlight 전처리

### 5.3 뷰 렌더링 계층

- 파일 패널: `updateFileList`
  - 상단 검색 입력(`filesSearchInputEl`) 기준으로 파일 목록 필터링/빈 결과 메시지(`filesSearchEmptyEl`) 처리
- 아웃라인: `updateOutline`
- 참조 패널: `updateReferencesPanel`
- 상태바: `setStatus`

### 5.4 내비게이션 계층

- 단일 이동: `navigateToRange`
- 히스토리: `navigateHistory`, `updateNavigationButtons`
- 히스토리 push 소스: `trackHistory !== false`일 때 현재 editor cursor(line/col) 우선, 없으면 `currentNav` fallback
- back/forward 반대 스택 push도 현재 editor cursor(line/col) 우선으로 저장
- URL 동기화: `updateUrl` (runtime URL에서는 viewer query 제거)
- legacy hash: `navigateFromLegacyAnchor`, `registerLegacyAnchorBridge`

### 5.5 인터랙션 계층

- 액션 가능 여부: `getActionAvailabilityAtPosition`, `updateInteractionActionAvailability`
- 정의 이동 실행: `goToDefinitionFromPosition`
- 정의 후보 선택: 동일 이름 후보에서 호출 인자 개수 휴리스틱(가능한 경우) + 파일/라인 근접도 우선
- 참조 찾기 포커스: `focusReferencesAtPosition`
- 입력 바인딩: `registerInteractionBindings`

### 5.6 레이아웃 계층

- 접힘/펼침: `setFilesCollapsed`, `setOutlineCollapsed`
- 파일 검색 입력 이벤트 바인딩: `registerFilesSearchControls`
- 리사이즈 드래그: `registerPanelResizers`
- 트랙 폭 계산/클램프: `clampExpandedPanelWidths`, `applyPanelTrackWidths`

### 5.7 Monaco provider 계층

- Definition provider
- Reference provider
- Hover provider
- DocumentSymbol provider

## 6. URL 및 딥링크 규약

viewer 쿼리는 공유 링크/초기 딥링크에서 사용한다.

- `file`: `fileId`
- `line`, `col`: 1-based 좌표
- `symbol`: `symbolId`
- `ref`: `refId`
- `svnav`: back/forward/current snapshot (Base64URL 인코딩)

`navigateToRange(..., { updateUrl: true })`는 runtime에서 viewer query(`file/line/col/symbol/ref/svnav`)를 URL에서 제거해
기본 경로만 노출되게 유지한다.
공유 링크는 `buildCopyLinkUrl`에서만 쿼리를 포함해 생성한다.

- `Copy Link`(기본 버튼): 현재 위치(`file/line/col/symbol`)만 포함, `svnav`는 포함하지 않음
- `More > Copy Full Link`: 현재 위치 + `svnav`(back stack) 포함

`svnav` 포맷:
- 기본 인코딩은 compact v2
1. `v`: `2`
2. `f`: fileId table 배열
3. `b`: back stack (`[fileIndex,line,col,symbolId?,refId?]`)
4. `n`: forward stack (`[fileIndex,line,col,symbolId?,refId?]`, optional)
5. `c`: current (`[fileIndex,line,col,symbolId?,refId?]`)
- decode는 legacy(기존 key-object 포맷)도 계속 지원한다.
- Full 링크 생성은 현재 커서를 `current` 우선으로 반영한다.
- Full 링크의 snapshot에는 `back`만 포함하고 `forward`는 포함하지 않는다.

초기 로딩 우선순위는 `ref/symbol > symbol > line/col > hash`다.

## 7. include 이동 규칙

- 커서 위치가 include range 근처면 include 우선으로 판단
- include target이 manifest 파일셋에 있으면 target 파일 `1:1`로 이동
- include symbol이 있으면 symbolId를 함께 전달해 참조 패널/하이라이트 연동

## 8. F12/Shift+F12 동작 규칙

- 사용 가능 여부는 항상 커서 위치 기준으로 계산
- `Go To Definition`은 아래 트리거로 실행:
1. F12/F2/Ctrl(Cmd)+Enter 액션
2. Ctrl(Cmd)+Click
3. 툴바 버튼
- 오버로드 함수가 여러 개면 호출부 인자 개수(휴리스틱) 기준으로 우선 후보를 정렬한다.
- `Find References`는 아래 트리거로 실행:
1. Shift+F12/Shift+F2/Ctrl(Cmd)+Shift+Enter
2. 툴바 버튼

F12가 브라우저에 의해 예약될 수 있어 capture 단계 keydown fallback을 별도로 둔다.

## 9. 데코레이션 계층

- target flash: `shader-viewer-target-range` (약 550ms)
- reference:
1. definition: `shader-viewer-ref-definition`
2. reference: `shader-viewer-ref-highlight`
- semantic:
1. function/macro/struct 별 definition vs usage 클래스 분리

중복 데코레이션은 class+range 키로 제거한다.

## 10. 불변조건 (수정 시 반드시 유지)

1. 좌표는 1-based line/column
2. `fileId`는 manifest의 canonical key와 정확히 일치
3. include/definition/references는 반드시 실제 model URI로 resolve 후 Location 반환
4. 파일/모델 fetch는 dedupe map을 통해 중복 요청 방지
5. read-only 보장 (`readOnly`, `domReadOnly`)
6. 패널 접힘 상태에서도 title 텍스트는 보이는 폭 유지
7. history 이동은 `trackHistory: false`로 재귀 누적 방지

## 11. 현재 기술 부채 포인트

1. 파일 하나에 상태, UI, provider, 네비게이션이 모두 집중됨
2. 테스트 가능한 pure 함수와 DOM 의존 함수 경계가 약함
3. `mountSingle` 책임은 줄었지만(상태 생성/초기 이동/커서 동기화 분리), 여전히 오케스트레이션 경로가 길다.

## 12. 최근 반영 (2026-02-19)

1. `createViewerRuntimeState` 도입:
   - 대형 state object literal을 분리해 `mountSingle` 가독성 개선
2. `resolveInitialFileId` 도입:
   - URL/dataset 값이 파일셋에 없을 때 manifest 첫 파일로 fallback
3. `applyInitialNavigation` 도입:
   - 초기 딥링크 분기(`ref/symbol/line/hash`)를 별도 함수로 정리
4. `registerCursorSymbolSync` 도입:
   - 커서 이벤트 바인딩을 분리해 bootstrap 흐름 단순화
5. symbol table 캐시 정책 반영:
   - Cache API + TTL(1h) + buildVersion 비교 기반 재검증
   - 미지원 환경/오류 시 네트워크 fallback 유지
6. symbol 로딩 경로 리팩터링:
   - `resolveSymbolChunkContext()` / `loadSymbolChunksWithCache()`로 `mountSingle` 오케스트레이션 단순화
7. history line 복귀 보정(2026-02-20):
   - `navigateToRange`의 back stack push 시 `captureCurrentEditorEntry`를 우선 사용해 현재 커서 line/col을 저장
   - editor 상태를 읽을 수 없을 때만 `currentNav`를 fallback으로 사용
8. 공유 링크/히스토리 snapshot 정합성 + 압축 포맷(2026-02-20):
   - `svnav` 인코딩을 compact v2(file table + tuple)로 변경
   - decode에서 legacy snapshot 포맷 호환 유지
   - share 링크의 `current`는 현재 커서 위치 우선으로 직렬화
   - back/forward 이동 시 반대 스택 push도 cursor 우선 저장으로 통일
9. 공유 링크 정책 보강(2026-02-20):
   - runtime URL에는 viewer query를 남기지 않고 기본 경로만 유지
   - 기본 `Copy Link`는 query 중 현재 위치만 포함(`svnav` 제외)
   - `More > Copy Full Link` 생성 시에만 query + `svnav`를 포함
   - Full 링크 `svnav`에는 `back`만 포함(`forward` 제외)
10. 오버로드 정의 이동 휴리스틱(2026-02-20):
   - 호출부에서 인자 개수를 추정해 동일 이름 함수 후보 우선순위에 반영
   - 함수가 아닌 후보는 호출 문맥에서 후순위 처리
   - 동점일 때 파일 일치/라인 근접도 순으로 선택
11. Files 검색 + 초기 패널 상태 override(2026-03-02):
   - Files 패널에 상단 검색 입력을 추가하고, 파일 목록을 클라이언트 필터링한다.
   - 검색 결과가 없으면 패널 내부에 빈 결과 메시지를 표시한다.
   - `data-initial-files-collapsed` / `data-initial-outline-collapsed` dataset으로 초기 접힘 상태를 제어한다.

## 13. 안전한 리팩터링 분해안 (권장)

다음 순서로 쪼개면 리스크가 낮다.

1. `state-index.ts`
   - `indexChunkIntoState` 및 관련 Map helper
2. `navigation.ts`
   - `navigateToRange`, history, URL, legacy anchor
3. `layout.ts`
   - mountLayout, panel collapse, resizer
4. `providers.ts`
   - Monaco provider 등록 함수
5. `interactions.ts`
   - action availability, keyboard/mouse 바인딩
6. `bootstrap.ts`
   - orchestration만 남김

## 14. AI 수정 체크리스트

수정 전:
1. `types.ts` 스키마 변경 여부 확인
2. URL/legacy anchor 동작 영향 확인
3. include 이동 경로 영향 확인

수정 후:
1. generated code page에서 초기 로드 정상
2. F12/Shift+F12 동작 정상
3. symbol 클릭 시 정확 위치 이동 정상
4. history back/forward 정상
5. files/outline 접힘/펼침 + 리사이즈 정상
6. hover 대비/가독성 regression 없음

