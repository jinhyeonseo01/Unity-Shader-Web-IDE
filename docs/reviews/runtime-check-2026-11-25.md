# 런타임 점검: 워크스페이스·Index·Graph (2026-11-25)

재구축 기록 문서(`docs/plans/IDE_INTELLISENSE_REBUILD_LOG.md`) §9 "점검: 워크스페이스·Index·Graph"의 결과 기록.

- 환경: `pnpm build` → preview(4323), `?svv2Trace=1`
- 응답 경로 판정: 페이지에서 `Worker.prototype.postMessage`를 감싸 요청을 기록했다. `{ id, method, fileId }` 모양은 새 코어 워커(`analysis-v5-worker`)로 가는 요청이고, 나머지(`openDocument`, `getHover`, `getSemanticTokens`, `computePrecisePreprocessSnapshot` 등)는 v2 워커(`ls-worker`, `precise-analysis-worker`)로 가는 요청이다
- 테스트 워크스페이스: 공유 링크(`svws`)로 아래 두 파일을 만들었다
  - `WorkspaceCheck.shader`
    - Pass 1(HLSLPROGRAM): include 세 줄. URP `Core.hlsl`, 상대 경로 `MyLib.hlsl`, 없는 파일 `NoSuchFile.hlsl`
    - Pass 2(CGPROGRAM): `#include "UnityCG.cginc"`
  - `MyLib.hlsl`: `MyTint` 함수

## A. 워크스페이스

| 항목 | 기대 | 처음 결과 | 수정 후 | 응답 경로 | 판정 |
|---|---|---|---|---|---|
| A1 진단·hover·completion·시맨틱 토큰·아웃라인 | 새 코어에서 온다. 오류를 넣고 지우면 진단이 따라 바뀐다 | 진단이 첫 Pass만 대상이었다(Pass 2 오류 누락). 구문 오류(`;` 누락)는 표시되지 않았다 | 모든 Pass의 진단과 시맨틱 토큰을 합친다. 구문 오류를 `CORE_PARSE` 경고로 표시한다. 오류를 넣으면 진단이 생기고 되돌리면 사라진다 | v5: completion, diagnostics, semanticTokens, outline, inactive, hover | 통과(수정) |
| A2 패키지 include | include 문자열 F12 → `<URP>/ShaderLibrary/Core.hlsl`. `TransformObjectToHClip` F12 → `SpaceTransforms.hlsl:108`, hover에 시그니처 | 이름 F12와 hover는 정상. include 문자열 F12는 v2가 처리했다 | 새 코어가 include 문자열을 정의로 처리한다(`UnitServices.includeTargetAt`, 패키지 파일은 `IndexClient.includeTargetAt`) | v5: definition, hover | 통과(수정) |
| A3 워크스페이스 안 include | `MyLib.hlsl` 연결. `MyTint` F12·hover, 편집 반영 | **실패**: "cannot read include: virtual:Assets/MyLib.hlsl", `MyTint` 미선언. 워커가 다른 워크스페이스 파일을 받지 못했다 | 브리지가 요청마다 워크스페이스 파일 목록과 내용을 보내고, 워커가 바뀐 파일만 반영하며 캐시를 비운다. `MyTint` F12 → `MyLib.hlsl:4`, hover "half4 MyTint(half4)". `MyLib`에서 이름을 바꾸면 `.shader`에 미선언 진단이 생긴다 | v5 | 통과(수정) |
| A4 없는 include | include 줄에 진단, 나머지 분석 계속 | "cannot read include: `<URP>/…/NoSuchFile.hlsl`" | 파일 존재를 v5 manifest로 확인하므로 "include not found: …" | v5 | 통과 |
| A5 `UnityCG.cginc` | `<BUILTIN>/UnityCG.cginc`로 연결, 내부 이름은 미해석 | 상대 경로가 먼저 `virtual:Assets/UnityCG.cginc`로 해석되었다(존재 확인 없음). include 문자열 F12는 v2가 처리했다 | 워커가 존재 확인(워크스페이스 목록과 v5 manifest)을 하므로 `<BUILTIN>/UnityCG.cginc`(연결 전용)로 이어진다. F12로 열린다 | v5 | 통과(수정) |
| A6 Pass별 분석 | 커서가 있는 Pass 기준 | `frag2` hover가 Pass 2 단위에서 온다. 다만 결과 캐시가 커서 줄 기준이라 같은 Pass 안에서 줄만 옮겨도 다시 분석했다 | 캐시 키를 Pass(프로그램 시작 줄)로 바꿨다 | v5 | 통과(수정) |
| A7 ZIP·공유 링크 | 복원 뒤 A1~A3 동작 | 공유 링크 복원 뒤 동작함(이 점검 전체가 공유 링크로 만든 워크스페이스). ZIP은 같은 워크스페이스 상태를 쓰므로 따로 확인하지 않았다 | — | v5 | 통과(ZIP 미확인) |
| A8 성능 | `check:perf-core` 통과 | 첫 분석 p50 172ms / p95 238ms, 편집 후 재분석 p50 58ms / p95 68ms (68개 파일, 60,413 토큰) | — | — | 통과 |
| A9 키워드 토글 | 비활성 표시가 토글을 따른다 | 2026-11-26 재확인: `WorkspaceCheck.shader`의 `#if defined(_A9_KEY)` 블록이 키워드를 켜면 활성, 끄면 비활성. `MyLib.hlsl`의 `#if defined(_NORMALMAP)` 블록이 프리셋 `lit-default`/`baseline-none`을 따른다. 바꿀 때마다 파일 뷰 1회 적용 | — | v5 | 통과 |

### 새로 정한 동작
- 연결 전용 문맥(연결 전용 include가 있거나 CGPROGRAM Pass)에서는 미선언 이름과 구문 오류를 표시하지 않는다
  - 이유: 내장 CGIncludes의 타입과 매크로는 일부러 해석하지 않는다. 그래서 `fixed4` 같은 이름이 거짓 경고가 되고, 그 이름을 쓰는 코드는 파서도 잘못 읽는다
  - Unity는 CGPROGRAM에 `HLSLSupport.cginc`·`UnityShaderVariables.cginc`를 암묵적으로 포함한다
- 근거: `check:core-preprocess`에 ".shader 안 구문 오류" 통계를 추가했다
  - 패키지 Pass 299개 중 `.shader` 본문의 구문 오류는 7건이다
  - 7건 모두 `UnityCG.cginc`를 쓰는 셰이더 3개(`FallbackShader.shader` 등)에서 나온다

### 남은 v2 경로 (v2 삭제 전 정리할 것)
- 워크스페이스 파일
  - 새 코어 hover 결과가 없을 때 v2 `getHover`로 넘어간다(예: 연결 전용 UnityCG의 `v2f_img`)
  - v2 워커는 문서 동기화(`openDocument`, `updateDocument`, `setIncludeGraph`)와 `getSemanticTokens`, `computePrecisePreprocessSnapshot`을 계속 받는다
  - 화면 결과는 새 코어 응답을 쓰지만 요청 자체는 남아 있다
- 패키지 파일을 열면 v2 진단이 보인다(예: `SpaceTransforms.hlsl`에 "'_WorldSpaceCameraPos' is not defined in current scope/include graph"). Phase 6 "패키지 파일 진단을 새 코어로" 항목과 같다
- 페이지 로드 때 v2 생성물을 계속 요청한다: `viewer-v2/manifest.json`, `language-catalog.json`, `builds/*/domains/*.json`
- 같은 편집에 진단 요청이 3~5번 간다. 결과 캐시가 텍스트 기준이라 비용은 작지만 호출 쪽 중복이다
  - 고침: 브리지가 파일별 마지막 진단 요청을 그 결과가 의존하는 것(파일 텍스트, 워크스페이스 내용, 키워드)과 함께 기억하고, 같은 호출에는 그 결과를 돌려준다. 실제 확인: 편집 한 번에 요청 1번(이전 2~4번). `MyLib.hlsl`에서 이름을 바꾸고 `.shader`로 돌아가면 미선언 진단이 생긴다(다른 파일 편집도 반영)

### 별도 문제
- 같은 탭에서 경로가 같은 파일을 편집한 적이 있으면, 공유 링크의 내용보다 세션 초안(sessionStorage)이 우선한다
  - 재현: `MyLib.hlsl`을 편집한 뒤 같은 공유 링크를 다시 연다. 모델을 열 때 편집본이 복원된다
  - 수정: 복원 시 그 파일들의 세션 초안을 지우고, 적용한 `svws`를 URL에서 지운다. 실제 확인: 오래된 초안이 있어도 공유 내용이 열린다. 그 뒤 새로고침하면 초안(이후 편집)이 유지된다

## B. Index 페이지(심볼 검색)

| 항목 | 기대 | 처음 결과 | 수정 후 | 판정 |
|---|---|---|---|---|
| B1 검색 결과 | `GetMainLight` 4개 오버로드, `InputData`(struct), `TRANSFORM_TEX`(매크로), `_BaseMap`(변수)이 시그니처와 함께 나온다. 전체 개수 = v5 검색 행 수 | 전체 9,764개 = v5 `search.json` 행 9,764개. 네 이름 모두 시그니처와 함께 나온다. 다만 결과가 소스 순서라 `InputData`·`_BaseMap`을 검색하면 이름이 정확히 같은 항목이 맨 앞에 오지 않았다(`InputData`를 매개변수로 받는 함수가 먼저 나옴) | 이름 기준 순위를 넣었다: 정확히 일치, 앞부분 일치, 이름에 포함, 그 밖의 필드 순. 같은 순위 안에서는 소스 순서를 지킨다 | 통과(수정) |
| B2 위치 버튼 | 정의 줄로 이동(패키지 파일, v5에만 있는 `Runtime/` 파일) | `APVResourcesRW` → `<CORE>/Runtime/Lighting/ProbeVolume/ProbeVolume.hlsl:78` | — | 통과 |
| B3 종류 필터 | 필터와 정렬 동작 | `struct` 필터 → 38개, 종류가 struct인 항목만 남음 | — | 통과 |
| B4 `<BUILTIN>` 항목 없음 | 0건 | v5 검색 행 중 `<BUILTIN>` 파일 0건 | — | 통과 |
| B5 심볼 페이지 링크 | 추가 여부 결정 | — | 보류. 심볼 페이지는 2,201개 이름에만 있어, 클라이언트가 그 목록을 알아야 404 링크가 생기지 않는다. Phase 7 "심볼 페이지 보강" 때 함께 정한다 | 보류 |

- 함께 고친 것: 페이지 제목과 설명의 "Schema 4.0"(v2 스키마 이름)을 "HLSL Symbol Index" / "URP/Core"로 바꿨다(`ide-seo.ts`, i18n ko·ja·zh)

## C. Graph 페이지(include 그래프)

| 항목 | 기대 | 처음 결과 | 수정 후 | 판정 |
|---|---|---|---|---|
| C1 Lit.shader 노드·간선 수 | v5 `includeGraph`로 계산한 값과 같다 | **실패**: 그래프가 v2 `viewer-v2/manifest.json`을 직접 읽었다 | 워크벤치가 뷰어의 manifest(v5 파일 목록과 include 그래프를 합친 것)를 그래프에 넘긴다. 결과는 노드 98개·간선 174개로, v5에서 계산한 Lit.shader 하위 닫힘(노드 98, 간선 174)과 같다 | 통과(수정) |
| C2 노드·간선 클릭 | 노드 → 파일 열기, 간선 → include 줄 | 노드 링크 → `/ide/?file=<URP>/Shaders/LitInput.hlsl`로 열림. 간선에는 클릭 동작이 없다(include 줄은 배치 계산에만 쓰임) | — | 노드 통과, 간선은 기능 없음 |
| C3 `<BUILTIN>` 간선 | 표시되고 연결 전용임이 구분된다 | 루트 `FallbackShader.shader` → `<BUILTIN>/UnityCG.cginc` → `UnityInstancing`·`UnityShaderUtilities`·`UnityShaderVariables`·`HLSLSupport`(노드 6, 간선 6). 노드의 경로 줄이 `<BUILTIN>`이라 구분된다 | 표시 방식: 별도 스타일 없이 범위 이름으로 구분(결정) | 통과 |
| C4 워크스페이스 파일 | 범위 결정 | 그래프는 패키지 정적 그래프만 쓴다 | 범위 밖으로 결정. 워크스페이스 include는 편집기 F12·진단으로 다룬다 | 결정 |
| C5 v2와 달랐던 간선 | v5 해석대로 표시 | 예: `SSAOCommon.hlsl:16` → `<CORE>/Runtime/Sampling/Common.hlsl`은 v5에만 있다(v2 manifest에는 없음). 그래프가 v5를 쓰므로 표시된다 | — | 통과 |

- 남은 문제: Graph 페이지는 URL의 `?file=`보다 저장된 루트를 우선한다. 주소로 루트를 고를 수 없다(`?file=`가 지워짐). 아래 `?file=` 쿼리 정리 항목과 함께 다룬다
