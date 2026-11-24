# 런타임 점검: 워크스페이스·Index·Graph (2026-11-25)

계획 문서 §9 "점검: 워크스페이스·Index·Graph"의 결과 기록.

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
| A9 키워드 토글 | 비활성 표시가 토글을 따른다 | Phase 6 다중 프로파일 이후 확인 | — | — | 보류 |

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

### 별도 문제
- 같은 탭에서 경로가 같은 파일을 편집한 적이 있으면, 공유 링크의 내용보다 세션 초안(sessionStorage)이 우선한다
  - 재현: `MyLib.hlsl`을 편집한 뒤 같은 공유 링크를 다시 연다. 모델을 열 때 편집본이 복원된다
  - 공유 링크 복원 순서를 정해야 한다
