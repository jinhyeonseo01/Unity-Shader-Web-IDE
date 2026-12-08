---
title: Shader IDE 인텔리센스·하이라이트 재구축 기록
status: archive
created: 2026-11-26
---

# Shader IDE 인텔리센스·하이라이트 재구축 기록

> `IDE_INTELLISENSE_REBUILD_PLAN.md`(계획 문서)에서 옮긴 끝난 작업의 기록이다(2026-11-26). 내용은 옮긴 그대로이고 고치지 않는다.
> 2026-12-02 정리 때 끝난 보조 문서 5개를 지웠다(git 기록에 있다): `docs/plans/PREPROCESS_PANEL_UI_PLAN.md`(R6), `docs/plans/SETTINGS_OPTIONS_REVIEW_PLAN.md`(R5), `docs/reviews/keyword-presets-2026-11-25.md`, `docs/reviews/runtime-check-2026-11-25.md`, `docs/reviews/settings-options-2026-11-27.md`. 같은 때 `book/public/`은 `public/`으로, `tools/checks/oracle/baseline-v2.json`·`result-core-all.json`은 지웠다(수치는 아래에 있다). 아래 본문의 옛 경로는 그때의 기록이다.
> 절 번호(§)는 계획 문서와 같다. 본문의 §2·§3·§6·§7·§8은 계획 문서, §0·§1·§4·§5·§9는 이 문서의 절이다. 남은 작업과 현재 상태는 계획 문서 §9를 본다.

## 0. 결론 요약 (계획 작성 시점, 2026-11-21)

> 현재 상태(2026-11-26): 새 분석 코어(`src/analysis-core`)와 Index v5로 전환을 마쳤고 Phase 0~7을 끝냈다. v2 생성기·워커·생성 데이터·조정 코드는 지웠다. 남은 개발 작업은 §9 "남은 작업과 우선순위"(R1~R6)이고, 사람 작업이 따로 있다. §0~§1의 진단은 계획 작성 시점(v2 기준)의 기록이다.

현재 IDE가 정의 이동·참조·타입 파악을 정확하게 할 수 없는 이유는 개별 버그가 아니라 **기반 설계** 때문이다.

1. **파서가 없다.** "AST-first"라고 명세되어 있지만 실제로는 줄 단위 정규식 스캐너이고, 외부 문법 백엔드는 비어 있는 자리표시자다.
2. **파서가 둘이다.** 생성기(`tools/generate-shader-viewer-index-v2.mjs`)와 런타임 워커(`worker/hlsl-parser*.ts`)가 각자 정규식 파서를 갖고 있다. 결과가 서로 다르고 심볼 ID 형식도 다르다.
3. **생성기가 자기 출력을 다시 입력으로 쓴다.** 이전 생성 결과(`files/`, `domains/`)를 "bootstrap 입력"으로 읽어 새 결과와 합친다. 그래서 오래된 심볼이 줄 번호가 어긋난 채 계속 쌓인다.
4. **타입이 문자열이다.** 타입은 `"type:" + 마지막 토큰`이고 이름이 같으면 같은 타입으로 취급한다. `real`/`half` 같은 별칭, 템플릿(`Texture2D<float4>`), 텍스처 메서드, typedef를 모델링하지 않는다.
5. **이름 기반 후보 병합 + 휴리스틱 점수**로 정의 대상을 고른다. 스코프 해석이 아니라 "같은 이름의 심볼을 모아 순위를 매기는" 구조라 한 번에 정확한 하나를 돌려주지 못한다. 정의 결과는 최대 20개 위치를 돌려준다.
6. **매크로를 전개하지 않는다.** URP는 선언 자체를 매크로로 한다(`TEXTURE2D(_BaseMap)`, `CBUFFER_START`, `UNITY_DOTS_INSTANCED_PROP`, `#define real half`). 전개하지 않으면 이 선언들은 인덱스에서 사라진다.
7. **분기 판정이 매크로 값을 보지 않는다.** `#if REAL_IS_HALF`는 값이 0이어도 참이 되고, 비교식 `#if` 158개는 "모르면 참"이다. 생성 인덱스에는 분기 정보가 전혀 없다(§1.4).
8. **메인 스레드 조정 코드가 약 9,400줄이다.** fast/precise/strict 레인, presentation epoch, background continuation 같은 복잡도가 쌓였는데, 이것은 근본 분석기가 느리고 부정확한 것을 덮기 위한 비용이다.

**방향**: Node(생성기)와 브라우저(워커)가 **같은 TypeScript 분석 코어**를 공유한다. 이 코어는 토큰 기반 전처리기(매크로 전개와 원본 위치 추적 포함), 오류 허용 재귀 하강 HLSL 파서, 바인더, 타입 체커로 구성된다. 이 코어를 **"빌드 프로파일"(활성 define 집합) 단위의 결정적 분석**으로 처음부터 다시 만든다. 메인 스레드는 Monaco 어댑터 수준으로 줄인다. 학습 문서 사이트는 제거한다.

---

## 1. 현황 진단

### 1.1 실측으로 확인한 데이터 결함 (`viewer-v2` 생성 결과, URP 17.5.0)

> 패키지를 17.6.0으로 갱신하기 전(2026-11-21)에 측정한 값이다. 갱신 절차와 기록은 `docs/guides/UNITY_PACKAGE_UPDATE.md`에 있다.

| 항목 | 실측 | 영향 |
|---|---|---|
| 전체 심볼 / 참조 | 18,275 / 61,254 | |
| (파일, 이름, 종류)가 같은 중복 그룹 | **3,241 / 11,140 (29%)** | 정의 이동 시 후보가 여러 개 나오고, 그중 일부는 1줄 어긋난 위치다 |
| `LitInput.hlsl` `_BaseMap_ST` | 17행과 18행에 2개. 17행은 `CBUFFER_START` 줄이다 | 잘못된 줄로 이동한다 |
| `InitializeStandardLitSurfaceData` | 248행(실제 위치)과 252행(빈 줄)에 2개 | 같음 |
| `_BaseMap`, `sampler_BaseMap` (`TEXTURE2D`/`SAMPLER` 매크로 선언) | **0개** | 텍스처와 샘플러는 정의 이동이 불가능하다 |
| `Attributes` / `Varyings` 구조체 약 110개 | **필드 0개** (`float4 positionOS : POSITION;` 형태 누락) | 정점/프래그먼트 입출력 멤버의 완성·정의·hover가 되지 않는다 |
| struct 219개에 대한 field 합계 | 258개 | 구조체 대부분이 비어 있다 |
| `GetMainLight` 오버로드 위치 | 인덱스: 81, 89, 102, 109행 / 실제 소스: **89, 110, 117, 130행** | 인덱스가 현재 패키지 소스와 맞지 않는 오래된 데이터다(B4) |
| 심볼의 분기 정보 | 18,275개 전부 `branchState: "unknown"`, `guardExpr: null` | 열지 않은 파일에서는 모든 분기의 정의가 항상 후보다(§1.4 V6) |
| 생성 출력 `builds/` | 88MB 빌드 2벌이 정리되지 않고 누적 | `dist` 359MB |

### 1.2 잘못된 구조 (근본 원인)

| # | 문제 | 근거 |
|---|---|---|
| B1 | 실제 파서가 없고 줄 단위 정규식이다. 블록 스코프(`if`/`for` 내부)가 없고, 중괄호는 줄 단위로 센다 | `worker/ast/parser-backends.ts:23` (external grammar 자리표시자), `worker/hlsl-parser.ts` `scanTopLevelConstructs` |
| B2 | 토큰 분류를 **첫 글자가 대문자인지**로 판정한다 (`type` 또는 `value` 힌트) | `worker/hlsl-parser.ts:134` |
| B3 | 생성기와 런타임에 파서가 2벌이다. ID 형식도 다르다 (`symv2gen:kind:file:line:col:name` 대 `symv2:kind:name:file:line:col`) | `tools/generate-shader-viewer-index-v2.mjs:470-989`, `worker/hlsl-parser-shared.ts:13` |
| B4 | 생성기가 이전 출력을 입력(bootstrap)으로 쓴다. 새 패키지 파일은 발견하지 못하고, 오래된 심볼은 지워지지 않는다 | `tools/generate-shader-viewer-index-v2.mjs:205-300, 1739-1789`. 명세 `GENERATION_SCRIPTS_SPEC.md:101`이 이를 의도된 설계로 명문화했다 |
| B5 | 심볼 ID에 줄과 열이 들어간다. 편집하면 ID가 바뀌어 캐시, 참조 연결, 히스토리가 모두 깨진다 | `worker/hlsl-parser-shared.ts:13` |
| B6 | 열린 파일에서는 런타임 파서 심볼과 생성 심볼이 **둘 다 보인다**. 같은 실체가 ID 2개로 중복된다 | `worker/semantic/symbol-visibility.ts:51` (현재 파일의 project 심볼도 허용) |
| B7 | 참조 찾기는 symbolId가 정확히 같을 때만 매칭한다. 그래서 런타임 심볼에서 출발하면 생성된 프로젝트 참조와 연결되지 않는다. 결과는 400개에서 잘린다 | `worker/resolver/reference-resolver.ts:110-148` |
| B8 | 타입 = 정규화한 문자열의 마지막 토큰이다. 같은 이름의 타입이 여러 개면 `[0]`을 임의로 고른다 | `worker/semantic/type-system.ts`, `worker/resolver/type-resolver.ts:44-67` |
| B9 | `real*`, `min16*`, typedef, `#define` 타입 별칭, 템플릿 타입, 객체 메서드(`Sample`, `Load`, `GetDimensions`)를 모델링하지 않는다. 그래서 `typeDistance("real3","float3") = 8`(비호환)이 된다 | `worker/semantic/type-system.ts` `parseNumericType` |
| B10 | 멤버 체인을 `split(".")`으로 나눈다. `a[i.x].b`나 `f(a.b).c`를 처리하지 못하고, 이름이 같은 struct들의 필드를 합쳐 버린다 | `worker/resolver/type-resolver.ts:112, 382-442` |
| B11 | 정의 이동이 단일 결과를 보장하지 않는다. 이름이 같은 후보를 최대 20개 돌려준다 | `worker/resolver/definition-resolver.ts:96` |
| B12 | 전처리기가 줄 기반이고 `defined()` 위주로만 평가한다. 산술이나 비교식은 "fail open"(참으로 간주)이고 매크로 전개도 없다 | `worker/preprocess/directive-evaluator.ts`, `PREPROCESS_TRUTH_SPEC.md` §4 |
| B13 | include 해석기가 3벌이고 그중 하나는 점수 휴리스틱이다 (main `bootstrap.ts:183,277`, worker `interactive-query-session.ts:293`, 생성기) | |
| B14 | 메인 스레드가 분석 준비 상태를 조정한다: precise/strict 레인, presentation epoch, 의미 요청 수명주기 등 약 **9,400줄** | `bootstrap/{precise-snapshot-sync,preprocess-*,highlight-*,interactive-*,progressive-*,strict-*,analysis-*}.ts` |
| B15 | 요청마다 query engine과 request context를 새로 만든다 (transitive include 계산, 후보 병합). 비용이 크다 | `worker/semantic/interactive-query-session.ts`, `query-engine.ts` |
| B16 | 시맨틱 토큰을 여러 단계의 휴리스틱(declaration, use, degraded, macro, type-fallback, binding)이 가중치로 경쟁해서 정한다. 하나의 해석 결과에서 나온 값이 아니다 | `worker/resolver/semantic-token-resolver.ts:97-288`, `semantic-tokens/model.ts` `PRECEDENCE` |
| B17 | 명세가 코드와 다르다. "AST-first", "annotated field 지원" 등을 주장하고, 존재하지 않는 `AGENTS.md`/`AGENT_RULES.md`를 진입점으로 지정한다. `CURRENT_PLAN.md`에는 **merge conflict 마커가 15개** 커밋되어 있다 | |

### 1.3 좋은 구조 (유지하거나 재사용)

| 구조 | 판단 |
|---|---|
| 워커 격리 (Monaco는 메인 스레드, 분석은 Web Worker) | 유지. 단, 워커 하나가 모든 상태를 소유하도록 단순화한다 |
| 요청 취소 / checkpoint (`worker/request-control.ts`, `LSCancelRequest`) | 개념은 유지하고 새 프로토콜에 맞게 재작성한다 |
| ShaderLab 라우터: `HLSLPROGRAM`/`HLSLINCLUDE`/`CGPROGRAM` 블록 추출, host↔embedded 위치 매핑 (`worker/shaderlab-router.ts`) | 로직을 재사용한다. 새 코어에서는 "ShaderLab 파서 + 임베디드 HLSL 유닛"으로 승격한다 |
| 주석을 같은 길이의 공백으로 치환하는 마스킹 (`semantic/text-mask.ts`) | 렉서가 대체하므로 불필요해진다 |
| `callable-ranking-core.js` (기본 인자 arity 범위, 숫자 변환 비용) | 아이디어는 재사용한다. 단, 타입 체커의 오버로드 해석으로 다시 구현한다 |
| 가상 워크스페이스, ZIP 가져오기/내보내기, 공유 링크, 탭/세션 저장 (`state/*`, `workspace/*`) | 유지. 분석 코어와 무관한 UI 계층이다 |
| Reference Graph(`/ide/graph`) 렌더러 | 유지. 입력만 새 include 그래프로 바꾼다 |
| 생성 데이터를 정적 JSON 청크로 서빙 (Cloudflare Pages) | 유지. 스키마는 v5로 새로 정의한다 |
| i18n(ko/en/zh/ja) UI 텍스트 | 유지 |

### 1.4 전처리 분기(variant) 처리 현황

현재 프로젝트에는 define에 따라 활성/비활성 블록을 나누는 로직이 있다. **UI와 개념은 있지만, 정확성의 바탕과 인덱스 쪽은 사실상 없다.**

| 추천 구조 요소 (§3.9) | 현재 구현 | 상태 |
|---|---|---|
| 프로파일 = 키워드 그룹별 선택 | 매크로 프리셋 13종(`lit-default`, `lit-lightmapped`, `lit-forwardplus` 등)과 사용자 정의 토글 (`highlight-macro-controls.ts:254`). 키워드 그룹 구조가 없고, 설정이 셰이더·Pass별이 아닌 전역 하나(localStorage) | △ |
| 키워드 발견 | `#pragma multi_compile`/`shader_feature`, `#include_with_pragmas` 대상 수집 (`worker/macro-control-catalog.ts`). 단, 평평한 목록으로만 모은다 | △ |
| 프로파일 단위의 정확한 분석 | `#if` 평가가 매크로 값을 무시하고, 비교식은 "모르면 참"이며, `active`/`inactive`/`unknown` 3상태가 fast/precise/strict 레인을 거쳐 시간에 따라 수렴한다 | ✗ |
| include를 따라가는 전처리 | precise 모드에서 include된 파일의 `#define`/`#undef`가 부모 파일의 이후 줄에 반영된다 | ○ |
| Pass 단위 번역 단위 | analysis bridge(`.hlsl` → 호스트 `.shader`)로 근사한다 | △ |
| 인덱스 분기 합집합·비트마스크 | 없다 | ✗ |

**확인한 결함**

| # | 결함 | 근거 | 영향 |
|---|---|---|---|
| V1 | `#if` 식 안의 모든 식별자를 "정의됐으면 1, 아니면 0"으로 문자열 치환한다. **매크로 값을 보지 않는다** | `worker/preprocess/directive-evaluator.ts:126-127` | `Common.hlsl`은 `#define REAL_IS_HALF 1` 또는 `0`(135/137행)을 정의하고 `#if REAL_IS_HALF`(140, 157행)로 분기한다. 이 평가기에서는 값이 0이어도 참이다. 그래서 **`real`이 항상 `half`로 판정**된다. 데스크톱에서는 `float`(178행)여야 맞다 |
| V2 | `==`, `>=`, `>` 같은 비교·산술식은 "모르면 참"(fail open)으로 처리한다 | `directive-evaluator.ts` `evaluateNormalizedClause` 끝의 `return true` | 셰이더 소스(17.6.0 `ShaderLibrary`/`Shaders`)에 비교식 `#if`/`#elif`가 **158개** 있다(`SHADERPASS == SHADERPASS_MOTION_VECTORS`, `MAX_LIGHTS_PER_TILE > 32`, `FXAA_GREEN_AS_LUMA == 0` 등). 전부 판정하지 않는 것과 같다 |
| V3 | `multi_compile _ A B`의 키워드를 평평한 목록으로 모은다. 그룹 안에서 하나만 고를 수 있다는 상호 배타 관계와 `_`(전부 끔) 선택지가 사라진다 | `macro-control-catalog.ts:23-31` | 동시에 켤 수 없는 키워드를 같이 켤 수 있다 |
| V4 | 매크로 설정이 전역 하나다. Pass마다 다른 `#define`/`#pragma`를 구분하지 않는다 | `bootstrap/highlight-macro-state.ts` | ForwardLit과 ShadowCaster의 분기 결과가 섞인다 |
| V5 | 심볼 필터가 `inactive`만 거르고 `unknown`은 통과시킨다 | `worker/semantic/symbol-visibility.ts:16` | 판정이 안 된 분기의 정의가 후보에 섞인다 |
| V6 | 생성 인덱스의 심볼 18,275개가 **전부 `branchState: "unknown"`, `guardExpr: null`** 이다. 생성기가 아예 `null`로 기록한다 | `tools/generate-shader-viewer-index-v2.mjs:1252` | 열지 않은 패키지 파일에서는 모든 분기의 정의가 항상 동시에 후보가 된다. 정의 이동 결과가 여러 개 나오는 원인 중 하나다 |

**재사용할 것**: 프리셋 목록(URP 키워드 지식), 키워드 발견 규칙, include 순서에 따라 define을 전파한다는 개념.
**버릴 것**: 문자열 치환 방식의 `#if` 평가기, 3상태 판정, fast/precise/strict 레인.

---

## 4. 제거 대상

### 4.1 명세·문서 (Phase 0에서 삭제)
실제 코드와 맞지 않거나 재구축으로 무효가 되는 문서들이다.

| 대상 | 사유 |
|---|---|
| `docs/specs/runtime/INTELLISENSE_V2_SPEC.md` | "AST-first", annotated field 지원 등 사실과 다르다. 재구축으로 전면 무효 |
| `docs/specs/runtime/INTELLISENSE_RUNTIME_FLOWS.md` | 폐기되는 레인/epoch 조정 흐름을 서술한다 |
| `docs/specs/runtime/PREPROCESS_TRUTH_SPEC.md` | 줄 기반 `defined()` 평가 모델을 서술한다. D3/D4로 대체 |
| `docs/specs/runtime/BOOTSTRAP_SPEC.md` | 폐기되는 bootstrap 구조 |
| `docs/specs/generation/GENERATION_SCRIPTS_SPEC.md` | 자기 출력을 입력으로 쓰는 생성(B4)을 명문화했다 |
| `docs/specs/generation/PACKAGE_FALLBACK_POLICY.md` | `PackageLoader/` fallback 정책이다. `docs/guides/UNITY_PACKAGE_UPDATE.md`(에디터 내장 패키지에서 동기화)로 대체한다 |
| `docs/specs/platform/DOCS_PIPELINE_SPEC.md` | 학습 문서 제거로 무효 |
| `docs/specs/PROJECT_STRUCTURE.md`, `docs/specs/SPEC_INDEX.md` | 존재하지 않는 `AGENTS.md`를 참조한다. 구조가 바뀐다 |
| `docs/runbooks/SHADER_VIEWER_WORKFLOWS.md`, `docs/skills/SHADER_VIEWER_WORKFLOWS.md` | 구 파이프라인 런북 |
| 호환 포인터: 루트 `PROJECT_STRUCTURE.md`, `tools/{GENERATION_SCRIPTS_SPEC,PACKAGE_FALLBACK_POLICY,PIPELINE,SITE_COUNTER_SPEC}.md`, `src/scripts/reference-graph/REFERENCE_GRAPH_IMPLEMENTATION.md` | 포인터 문서 |
| 루트 에이전트 상태 파일 `CURRENT_PLAN.md`(merge conflict 마커 포함), `TODOS.md`, `CHANGELOG_AGENT.md`, `DECISIONS.md` (합계 약 430KB) | 구 구조 기준의 상태 기록. 필요하면 git 히스토리에서 볼 수 있다 |
| `tools/reports/**` | 임시 리포트 |

**유지**: `docs/specs/platform/SITE_COUNTER_SPEC.md`(카운터는 그대로 둔다). `docs/specs/runtime/REFERENCE_GRAPH_IMPLEMENTATION.md`는 그래프 입력이 바뀐 뒤 갱신한다(Phase 6 전까지는 보류).

### 4.2 학습 문서 사이트 (Phase 0)
- `book/*.md`, `book/i18n/**`, `book/imported/**`, `book/public/imported/**`, `book/public/images/**`(IDE에서 쓰는지 확인 후), `book/.vitepress/**`
- `src/pages/[...slug].astro`, `src/pages/{en,ja,zh}/[...slug].astro`
- `src/layouts/DocsLayout.astro`, `src/layouts/HomeLayout.astro`, `src/components/{HomeEntryGateway,SidebarNav,TocPanel}.astro`
- `src/lib/{docs,docs-localization,docs-locale-config,doc-routes,doc-routes-core,doc-source-path,localized-doc-page,markdown}.ts|mjs`, `src/scripts/docs/**`
- `src/content.config.ts`의 `authoredDocs`/`docOverrides` 컬렉션
- `pagefind`(postbuild), `tools/manual/**`, `tools/inline-subculture-source-links.mjs`
- 마크다운 플러그인(remark/rehype, katex, mermaid): IDE 도움말(`ideHelpDocs`)에서 쓰는 것만 남긴다
- 루트 로그 파일(`devserver-*`, `preview*`, `*.err/.out`, `playwright-console.log` 등)과 `tree-sitter-hlsl-0.2.0.tgz`

### 4.3 분석 코드 (Phase 5에서 새 코어로 교체한 뒤 삭제)
진행: 모두 삭제 완료(V3a~V3c, V4). 단계는 §9 Phase 5 항목을 본다.
- [x] `src/scripts/shader-viewer-v2/worker/**` 전체(ls-worker, precise-analysis-worker, preprocess, semantic, resolver, providers, hlsl-parser*). `analysis-v5-worker.ts`만 남긴다
- [x] `src/scripts/shader-viewer-v2/shared/callable-ranking-core.*`(V3c)
- [x] main 조정 계층: `bootstrap/{precise-snapshot-sync,preprocess-*,highlight-*,interactive-*,progressive-*,strict-*,analysis-*,semantic-*,visible-convergence-stage,project-config-epoch,project-symbol-hydration-controller,settings-analysis-bridge}.ts`, `highlight-macro-controls.ts`, `symbol-index-loader*.ts`
  - 결과: v2 부분은 모두 지웠다(V3b-1~V3c). 같은 이름으로 남은 파일(`highlight-*`, `preprocess-analysis-*`, `analysis-*`, `strict-navigation-controller`, `project-symbol-hydration-controller`, `settings-analysis-bridge`, `highlight-macro-controls`)은 키워드 UI, 파일 뷰 연결, 분석 문맥 설정, Index v5 심볼 설치를 맡는 새 코드다
- [x] `tools/generate-shader-viewer-index-v2.mjs`, `tools/verify-shader-viewer-index-v2.mjs`, `tools/_lib/{hlsl-parse,viewer-v2-*,generated-pipeline-config}.mjs`, `tools/check-intellisense-v2/**`, `tools/check-fixtures/**`, v2 전용 `tools/checks/*`
- [x] `book/public/generated/urp-17.5.0/` (v2 데이터). v5 색인(`generated/v5/`)은 빌드 때 만든다

---

## 5. 단계별 작업 계획

각 Phase는 독립적으로 머지할 수 있는 단위다. Phase 1~4는 기존 IDE를 그대로 둔 채 병행 개발하고, Phase 5에서 한 번에 전환한다.

### Phase 0. 정리 (0.5일) — 완료
- §4.1 명세·문서 삭제, §4.2 학습 문서 사이트 삭제
- 루트 로그 파일 삭제, `.gitignore` 정리
- README를 IDE 전용으로 다시 쓰고, 이 계획 문서를 기준 문서로 지정
- **완료 기준**: `pnpm build`가 IDE 라우트만으로 통과하고, 문서 라우트는 404가 된다

### Phase 0.5. 정답 기준 추출과 기준선 측정 (2~3일) — 완료
이후 모든 Phase의 완료를 판정하는 도구를 먼저 만든다.
- **Unity 전처리 출력 추출**: 기준 셰이더 5개 × Pass × 생성 프로파일의 preprocess only 결과를 뽑는 절차(에디터 스크립트 또는 배치 모드)와, 결과를 원본 줄 번호로 되돌리는 매핑(`#line` 지시문 이용). 결과는 `tools/checks/oracle/preprocess/`에 저장하고, 패키지 갱신 때 다시 뽑는다
- ~~DXC AST 추출~~: 정답 판정 완화 결정(2026-11-21)에 따라 필수에서 제외한다. 이름 해석·타입은 골든 케이스와 표본 수동 검토로 판정한다(§2.3.2)
- **비교 도구**: `pnpm check:oracle`은 분석기의 활성 줄을 Unity 전처리 정답과 대조해 줄 일치율과 상위 불일치 파일을 낸다. 분석기별 adapter(`tools/checks/oracle/adapters/*.mjs`)로 기존 v2와 새 코어를 같은 방식으로 잰다
- **성능 측정 도구**: `pnpm check:perf`는 새 워커가 생기는 Phase 5에서 만든다. 그 전까지 성능은 analysis-core 단위 측정(Node)으로 본다
- **기준 값 파일**: `tools/checks/thresholds.json` (지표별 기준 값, ratchet 규칙)
- **기준선 측정**: 현재 v2 전처리기의 활성 줄 일치율을 같은 도구로 측정해 기록한다
- **완료 기준**: 기준 셰이더 5개 전체에 대해 전처리 정답 데이터가 생성된다. v2 기준선 수치가 §9에 기록된다

### Phase 1. analysis-core 기반: 렉서 + 전처리기 (4~5일) — 완료
- `SourceFile`, `LineMap`, UTF-16 오프셋 ↔ (line, col) 변환
- 렉서: HLSL 토큰 전체(숫자 접미사 `h/f/u/l`, 문자열, 주석 보존 옵션)
- include 해석기(D10): 패키지 alias 맵, 상대 경로, 순환 방지
- 전처리기(D3, §3.8 ②): hide set 매크로 전개, `#define`(object/function-like, `#`/`##`, `__VA_ARGS__`), `#undef`, `#if/#elif/#else/#endif/#ifdef/#ifndef`, `#include`, `#pragma`, `#error`. 모든 토큰에 spelling/expansion 이중 위치 부여. include guard 감지. 비활성 범위 산출
- `#if` 정수 상수식 평가기: 매크로 값 전개 후 `defined`, 산술, 비교, 논리, 삼항 평가. 정의되지 않은 식별자는 0
- 빌드 프로파일(D4, §3.9): `KeywordGroup` 추출(그룹 구조와 `_` 선택지 보존), Unity 기본 선택 규칙, 플랫폼 기본 define, 기존 매크로 프리셋 13종을 키워드 선택 프리셋으로 이관
- preamble 캐시 키 계산 `(include 경로 내용 해시, 들어오는 define 집합)`
- **완료 기준**:
  - URP+Core 셰이더 파일 294개 전체가 기본 프로파일로 전처리 오류 없이 처리된다
  - 비교식 `#if`/`#elif` 158개가 전부 "모르면 참" 없이 판정된다
  - `Common.hlsl`의 `#if REAL_IS_HALF`가 데스크톱 프로파일에서 비활성, 모바일(`SHADER_API_MOBILE`) 프로파일에서 활성으로 판정된다
  - 기준 셰이더 5개 × Pass × 생성 프로파일에서 활성 줄이 Unity 전처리 출력과 **≥ 98% 일치**한다(`check:oracle`). 남은 불일치는 원인을 분류하고 수동 검토로 승인한다
  - 전처리기 처리량을 실측하고, 그 값으로 §2.3.5 성능 예산을 확정한다

### Phase 2. 파서 + ShaderLab (4~5일) — 완료
- 오류 허용 재귀 하강 HLSL 파서: 선언(변수, 함수, struct, cbuffer/tbuffer, typedef, 템플릿 타입, 배열, semantic `: X`, `register()`, `packoffset()`, 속성 `[unroll]` 등), 문장, 표현식(우선순위, 캐스트, 생성자, 멤버, 인덱스, 호출, 삼항)
- 오류 복구: `;` / `}` 단위 동기화. 부분 AST를 유지한다
- ShaderLab 파서: Shader/Properties/SubShader/Pass/Tags/Name/블록 범위, 임베디드 HLSL 유닛(HLSLINCLUDE가 각 Pass 앞에 붙는 Unity 규칙 포함)
- **완료 기준**: 전체 패키지(294개 파일, 기본 프로파일) 파싱 시 오류 노드 비율 < 0.5%. 집계 스크립트가 비율과 실패 지점 목록을 출력하고, 남은 실패 지점은 원인이 분류되어 있다

### Phase 3. 바인더 + 타입 체커 + builtins (6~8일) — 완료(표본 수동 검토만 남음)
- 바인더(D9): 스코프 트리(파일 → struct/cbuffer → 함수 → 블록), 선언 순서 규칙(함수는 전방 참조 허용, 값은 선언 이후만), include 순서에 따른 가시성
- 안정 심볼 ID(D5), 분기 키(같은 이름이 서로 다른 `#if` 분기에서 정의된 경우)
- 타입(D7), 변환 규칙, 스위즐, 멤버 체인, 템플릿 인자, 객체 메서드
- 오버로드 해석: arity(기본 인자), 정확/승격/변환/브로드캐스트 비용
- builtins 데이터(D8): HLSL intrinsic 전체, Texture/Sampler/Buffer 메서드, SV_* semantic, Unity 전역(`unity_ObjectToWorld` 등은 소스에서 해석되므로 진짜 builtin만)
- **완료 기준**: 골든 케이스 100%. 표본 200개 수동 검토에서 정확 ≥ 95%, 오답 ≤ 1%, 모호 ≤ 2%, hover 타입 ≥ 90%(§2.3.3)

### Phase 4. 서비스 계층 + 생성기 v5 (4~5일) — 완료
- services: definition, references, hover(타입, 시그니처, 매크로 전개 미리보기), completion(스코프와 멤버 기반), signature help, semanticTokens(D12), inactiveRanges, diagnostics(해석 실패, 중괄호, include 누락), documentSymbols, workspaceSymbols
- 생성기 `tools/build-index.mjs`(D11): Index v5 출력, xref 역색인, 청크 분할(파일당 25MB 미만, 전체 파일 수 Cloudflare 한도 이내)
- 생성 프로파일 집합(기본 + 그룹별 단독 토글) 분석, 결과 병합과 `profileMask` 부여(§3.9 3)
- 파일 단위 샤드, 정렬된 occurrence 표, 이름 검색 청크(§3.8 ⑥)
- **완료 기준**: 생성 2회 실행 시 출력 바이트가 동일하다(결정성). 중복 심볼 0. `branchState: unknown`에 해당하는 심볼 0(모든 심볼에 `profileMask` 존재). manifest 파일 수 = 실제 셰이더 파일 수(294/294). 생성기 전체 실행 ≤ 5분

### Phase 5. 워커와 Monaco 어댑터 전환 (4~5일) — 완료(시맨틱 토큰 재설계 ST, v2 삭제, 마무리 점검 포함)
- 새 워커 `worker/analysis-v5-worker.ts`: 문서 버전 관리, unit 캐시(LRU), 패키지 인덱스 지연 로드, 섀도잉(D6), 취소
- 새 프로토콜(LSP 유사 메서드명, 모든 요청에 `version` 포함)
- Monaco 어댑터: provider 등록, semantic token legend, 비활성 범위 decoration, 프로파일 변경 이벤트
- 기존 `bootstrap.ts`의 컨트롤러 그래프를 UI와 상태 계층만 남기고 재구성
- §4.3 구 코드 삭제
- **완료 기준**: 기존 UI 기능(탭, 워크스페이스, 공유 링크, 그래프, 인덱스 페이지)의 E2E 시나리오가 전부 통과한다. 메인 스레드 분석 조정 코드 ≤ 1,000줄(스크립트로 측정). §2.3.5 성능 예산 충족(`check:perf`)

### Phase 6. 프로파일 UI, 그래프·인덱스 재연결, 마감 (3~4일) — 완료(프로파일 패널 UI는 §9 후순위 작업으로 옮김)
- 프로파일 패널(§3.7), 호스트 브리지 선택
- Reference Graph를 v5 `includeGraph` 입력으로 전환. 인덱스 페이지를 `search` 청크로 전환
- 성능 측정과 튜닝, IDE 도움말 문서 갱신
- **완료 기준**: §2.3.6 최종 수락 기준 중 SEO를 뺀 전 항목 충족

### 우선 작업 NC. 컴파일되지 않는 코드 표시와 우클릭 정리 (2~3일, §3.12) — 완료(NC0~NC6)
- 순서: NC0 우클릭 처리 정리 → NC1 꺼진 매크로(`disabled`) → NC2 버려진 매크로 인자(`inactiveSpans`) → NC3 마무리 점검. 단계마다 커밋한다
- 후속(§3.12.6, 사용자 질문 2026-11-26): NC4 다른 매크로를 거쳐 버려지는 인자 → NC5 평가하지 않은 조건의 이름 → NC6 버려진 인자 hover에 효력 있는 정의
- 사용자 보고(2026-11-26)라서 Phase 7보다 먼저 한다

### 우선 작업 PA. 분석 파싱 결함 (§3.13) — PA0~PA6 완료
- PA0 익명 struct cbuffer 멤버와 오류 복구(사용자 보고, 2026-11-26) 완료
- 순서(완료): PA1 내장 CGIncludes include 해석 → PA2 네임스페이스 한정 타입 지역 선언 → PA3 `##`와 매크로 인자 → PA4 BOM → PA5 내장 `.cginc` 펼치기·CGPROGRAM 자동 include → PA6 다시 측정·생성기 실패 처리. 파싱 오류가 있는 분석 429개 → 42개(모두 단독 분석 문맥 부족), 패스 unit 0

### Phase 7. 검색 노출 (4~5일) — 완료(2026-11-26, 마무리 점검 포함). 사람 작업(핵심 함수 설명 글, Search Console 제출, wrangler 로그인·Cloudflare git 자동 빌드 끄기, 빌트인 소스 라이선스 확인)만 남음
- 경로 기반 IDE 라우팅: `/symbol/<name>`, `/<package>/<path>`, 폴더 허브. 시작 시 `/?file=` 쿼리 URL로 바꾸는 동작을 제거한다(§3.10 S4)
- IDE 셸 정적 렌더링: 에디터 영역 `<pre><code>`(빌드 시 하이라이트), 보이는 심볼 정보 패널, Monaco 하이드레이션
- `sr-only` + `aria-hidden` SEO 섹션 삭제(S2)
- 심볼 페이지, 파일 페이지, 폴더 허브, `/symbols/` A–Z 허브 생성. thin content 기준 적용
- 메타데이터, `SoftwareSourceCode`/`BreadcrumbList` 구조화 데이터, 분할 sitemap, 검색 결과에 있는 예전 URL만 새 경로로 301
- 핵심 함수 약 200개의 설명문 작성·검수(별도 작업으로 계속 늘린다)
- Search Console 등록, sitemap 제출
- **완료 기준**: §2.3.6의 SEO 선행 지표 충족(JavaScript 없이 H1·시그니처·정의 코드·내부 링크가 보임, 숨긴 텍스트 0, Lighthouse SEO 100, 모바일 LCP < 2.5s). 생성 페이지 수가 Cloudflare 한도 이내다. 사후 관찰 항목은 출시 4~8주 뒤에 확인한다

**총 예상: 약 32~41 작업일**

---

## 9. 진행 기록

### 준비
- [x] 재구축 계획 작성 — `aa9799f3`
- [x] 완료 조건 체계와 Phase 0.5 추가 — `584e107b`
- [x] Unity 셰이더 패키지 동기화 스크립트와 갱신 절차 — `8cda792f`
- [x] Unity 6000.6.8f1 / URP·Core 17.6.0으로 패키지 갱신 — `3a3cd7e9`, 생성 데이터 `9fa4eafc`

### Phase 0. 정리
- [x] §4.1 명세·문서 삭제 (`docs/specs/**` 중 카운터·그래프 명세 제외, 런북, 호환 포인터, 루트 에이전트 상태 파일, `tools/reports`)
- [x] §4.2 학습 문서 사이트 삭제 (`book/*.md`, `book/i18n`, `book/imported`, `book/.vitepress`, `book/public/imported`, 홈 갤러리 이미지, 문서 라우트·레이아웃·컴포넌트·라이브러리, `tools/manual`, `tools/inline-subculture-source-links.mjs`, `tree-sitter-hlsl-0.2.0.tgz`)
- [x] content collection에서 `authoredDocs`/`docOverrides` 제거, pagefind 제거(`postbuild`, 의존성, HTML 속성, SEO 검사)
- [x] 루트 로그 파일 삭제, `.gitignore` 정리
- [x] README를 IDE 전용으로 재작성
- [x] 완료 기준 확인 — `f14b9a19`: `pnpm build` 통과(305 페이지), 문서 라우트 없음, `pnpm check` 0 errors, `check:seo-indexability`·`check:ide-layout`·`check:cf-pages-limits`·`check:runtime` 통과
- 남겨 둔 것: 마크다운 플러그인과 공용 라이브러리 3개(`doc-routes-core.mjs`, `doc-source-path.mjs`, `docs-locale-config.mjs`)는 IDE 도움말 렌더링과 SEO 라우트 정책이 쓰므로 Phase 7에서 정리한다

### Phase 0.5. 정답 기준 추출과 기준선 측정 — `440dcf95`
- [x] 정답 판정 완화 결정 반영(2026-11-21): DXC 자동 정답은 선택 사항으로 돌리고, 이름 해석·타입은 골든 케이스 + 표본 수동 검토로 판정(§2.3)
- [x] Unity 전처리 출력 추출: `tools/oracle/unity-project`(Unity 6000.6.8f1 배치 모드, `ShaderData.Pass.PreprocessVariant`). 기준 셰이더 5개 × Pass × vertex/fragment × d3d/gles3 × 7개 프로파일 = 1,092건. `tools/oracle/build-preprocess-oracle.mjs`가 `tools/checks/oracle/preprocess/oracle.json`(2.1MB)으로 압축
- [x] `check:oracle` 비교 도구(`tools/checks/check-oracle.mjs`, adapter 방식: `v2`, 이후 `core`)
- [x] `thresholds.json`
- [x] v2 기준선(표본: d3d·fragment·default, 52건, 파일 검사 1,502건): 줄 일치 **97.4%**, 조건 분기 안 줄 일치 **89.6%**, 파일 완전 일치 **71.3%** (`tools/checks/oracle/baseline-v2.json`). 불일치 상위: `GlobalIllumination.hlsl` 20.6%, `RealtimeLights.hlsl` 19.6%, `SphericalHarmonics.hlsl` 18.4%
- [x] Node에서 TS 소스를 그대로 실행하는 import 훅(`tools/_lib/ts-register.mjs`)
- 제외: `check:perf`는 새 워커가 생기는 Phase 5로 이동
- 발견 사항 (Phase 1 설계에 반영)
  - Unity 6.6은 `dynamic_branch` 키워드를 `#define`이 아니라 프로그램 앞에 `static const int _KEYWORD = 0;`으로 넣는다. 프로파일 모델에서 이 키워드는 전처리 분기가 아니라 런타임 분기로 다뤄야 한다
  - Terrain 등 일부 셰이더는 에디터 내장 `CGIncludes`(`HLSLSupport.cginc`, `UnityCG.cginc` 등)를 include한다. 연결 전용으로 동기화한다(Phase 3 결정)
  - Unity가 넣는 코드는 `.shader`의 1행부터로 매핑된다. 비교는 `.shader`의 HLSL 블록 안쪽 줄만 대상으로 한다

### Phase 1. 렉서 + 전처리기 — `dc83f102`, `420186f5`, `6eca12d4`, `b29b636b`
- [x] `src/analysis-core/text/source-file.ts`: offset ↔ (line, col) 변환
- [x] `src/analysis-core/lexer`: 줄 이음(`\`+개행), 두 주석 형식, 숫자 접미사, 구두점
- [x] `src/analysis-core/preprocess/expr-eval.ts`: `#if` 정수 상수식(우선순위, 삼항, 비교, 나눗셈 0 오류)
- [x] `src/analysis-core/preprocess/include-resolver.ts`: 패키지 alias + 상대 경로, 점수 휴리스틱 없음
- [x] `src/analysis-core/preprocess/preprocessor.ts`: hide set 매크로 전개, `#`/`##`/`__VA_ARGS__`, 매크로 값 기반 `#if`, 매크로 전개 결과 안의 `defined`, include guard 감지, 비활성 범위, 매크로 정의·사용 위치, pragma 수집, spelling/expansion 위치
- [x] 단위 테스트 10개(`pnpm test:core`): `REAL_IS_HALF` 판정, 비교식, `TEXTURE2D(_BaseMap)` 전개, 재귀 매크로 종료, include guard
- [x] ShaderLab Pass → 번역 단위 구성(`shaderlab/shaderlab-structure.ts`, `unit/unity-pass-unit.ts`): HLSLINCLUDE 범위 규칙, `Fallback` 체인, `UsePass` 자리, `#pragma target` → `SHADER_TARGET`, 선언된 키워드만 정의, `<KEYWORD>_KEYWORD_DECLARED`, `multi_compile_fog`/`multi_compile_instancing` 확장, `#include_with_pragmas`로 온 pragma만 인정, Unity 플랫폼 기본 define 표(d3d, gles3)
- [x] `universal-config` 패키지 동기화 추가(`ShaderConfig.cs.hlsl`: `MAX_VISIBLE_LIGHT_COUNT_*`, `USE_DYNAMIC_BRANCH_FOG_KEYWORD`), alias `<URP_CONFIG>`
- [x] `core` adapter로 `check:oracle` 측정 — 목표 달성
  - 표본(d3d·fragment·default, 52건): 줄 **99.85%**, 조건 분기 안 줄 **99.40%**, 파일 완전 일치 **92.8%** (v2: 97.4% / 89.6% / 71.3%)
  - 전체(1,092건: d3d·gles3 × vertex·fragment × 7 프로파일): 줄 **99.80%**, 조건 분기 안 줄 **99.17%**, 파일 완전 일치 **90.8%** — `420186f5`
  - 조건부 `#pragma target X.Y KEYWORD`(예: `DOTS.hlsl`의 `target 4.5 DOTS_INSTANCING_ON`)를 키워드가 켜졌을 때만 적용하도록 수정한 뒤: 줄 **99.87%**, 조건 분기 안 줄 **99.46%**, 파일 완전 일치 **93.1%** (`tools/checks/oracle/result-core-all.json`)
  - 속도: 번역 단위 1개(2~3회 반복 포함) 평균 약 18ms(Node, 1,092건 20초)
  - `thresholds.json` 기준 상향: 줄 99.5%, 조건 분기 98.5%, 파일 90%
  - 남은 불일치 상위(수동 검토 대상): `Clustering.hlsl` 4.8%, `SampleScreenSpaceReflection.hlsl` 2.3%, `SimpleLitDepthNormalsPass.hlsl` 2.2%, `SphericalHarmonics.hlsl` 2.1%. 원인 후보: Unity 플랫폼 기본 define 표의 누락 항목, Unity가 넣는 `static const int` 키워드 블록
- [x] 빌드 프로파일(`src/analysis-core/profile/build-profile.ts`): `#pragma` 한 줄 = `KeywordGroup` 하나, `_` 선택지 보존, `shader_feature X` = `_ X`, 단계별(`_fragment` 등)·`_local` 구분, `multi_compile_fog`/`_instancing` 확장, 그룹당 하나만 선택(`withKeyword`), Unity 기본 선택, `dynamic_branch`는 정의하지 않음, 단독 토글 프로파일 목록. 단위 테스트 3개(실제 Lit ForwardLit 키워드 그룹 포함, 합계 13개 통과)
- Phase 6으로 이동: 키워드 선택 프리셋 이관(기존 `highlight-macro-controls.ts`의 13종): UI가 새 프로파일 모델을 쓰는 Phase 6에서 진행
- [x] 종료 기준 "셰이더 파일 전체가 기본 프로파일로 전처리 오류 없이 처리": `pnpm check:core-preprocess` — 파일 296개(번역 단위 497개, `.shader`는 Pass별), 문제 0건, 6초. 문맥이 필요한 헤더의 정상 `#error` 8건(`GLES3.hlsl`, `GLCore.hlsl`, Granite, `Threading.hlsl`, SMAA)은 별도로 보고
- **Phase 1 완료** (프리셋 이관은 Phase 6, 성능 예산 확정은 파서·바인더 이후로 이동)
- [x] 성능 실측(`pnpm check:perf-core`, Node): Lit.shader를 워크스페이스 파일로 분석(파일 68개, 토큰 60,413개) — 첫 분석 p50 **180ms** / p95 **247ms**(예산 2s), 편집 후 재분석 p50 **61ms** / p95 **70ms**(예산 200ms, preamble 캐시 없이), 정의 이동+hover 조회 < 0.1ms. 브라우저 워커에서 2~3배 느려도 예산 안이라 §2.3.5 예산을 그대로 확정하고, preamble 캐시는 필요해질 때까지 보류 — `cc75ad83`

### Phase 2. 파서 + ShaderLab — `d0674b37`, `6357f736`, `d5545498`
- [x] `src/analysis-core/hlsl/ast.ts`: 노드가 전처리 토큰 인덱스 범위를 가리킴(spelling/expansion 위치로 역매핑) — `d0674b37`
- [x] `src/analysis-core/hlsl/parser.ts`: 재귀 하강 + Pratt 표현식, 타입 이름 추적(lexer hack: 캐스트/선언 구분), panic mode 복구(종결 토큰은 삼키지 않음). 선언(변수, struct + semantic 필드, cbuffer/tbuffer + register, typedef, 함수 + 기본 인자), 문장 전체, 템플릿 타입(`StructuredBuffer<float4>`), 생성자(`float3(...)`), 속성(`[unroll]`), HLSL 2021 `namespace`와 struct 메서드 — `d0674b37`
- [x] 단위 테스트 3개(합계 16개 통과): URP 매크로(`CBUFFER_START`, `TEXTURE2D`) 전개 결과 파싱, semantic 필드, 캐스트·생성자·템플릿, 오류 뒤 복구
- [x] 전체 측정(`pnpm check:core-preprocess`의 `[parse]` 줄): 번역 단위 497개, 토큰 1,378만 개, 선언 32만 개, **건너뛴 토큰 0.294%** (목표 < 0.5% 달성)
- [x] HLSL 2021 `::` 한정 이름(타입, 식별자, `T A::f(...)` 함수 정의): 건너뛴 토큰 0.294% → **0.185%**, `Threading*.hlsl` 실패 해소
- [x] 남은 실패 원인 분류: 완전한 문맥을 가진 `.shader` Pass 단위(276개, 토큰 974만 개)는 건너뛴 토큰 **0.028%**. 나머지 실패는 거의 전부 **단독으로 연 헤더**(`CommonLighting.hlsl`, `NormalSurfaceGradient.hlsl`, `Filtering.hlsl` 등)에서 include한 쪽의 매크로(`real3`, `TEXTURE2D_PARAM`)가 없어서 생긴다 → 파서 문제가 아니라 호스트 브리지(Phase 3/6) 문제. `check:core-preprocess`가 두 수치를 따로 출력한다
- [x] Granite 템플릿 인자의 `unorm`/`snorm` 수식어(`RWTexture2D<GRA_UNORM gra_Float4>`) — `12bdeda6`. `TextureStack.hlsl` 오류 59 → 56, 건너뛴 토큰 1,001 → 768, 전체 0.194% → 0.191%. 남은 오류는 헤더를 단독으로 열어 include한 쪽의 매크로가 없는 문맥 문제(호스트 브리지). SMAA는 문맥 `#error`로 정상 중단
- [ ] 완전한 ShaderLab 파서(Properties, Tags, render state)

### Phase 3. 바인더 + 타입 체커 + builtins — `8a0801a2`, `76be77b0`, `543ad69b`, `fdd8a42a`, `ddc00afc`, `8b1061ad`
- [x] 바인더 1단계(`src/analysis-core/bind/binder.ts`): 단일 패스 스코프 스택(파일 → 함수 → 블록), 값은 선언 후에만 보임, 함수는 뒤에 정의돼도 호출 해석, cbuffer 멤버는 전역, struct 필드·메서드, 심볼 ID(`fileId#kind:name(paramTypes)`, 다른 `#if` 분기의 같은 이름은 `~2`), occurrence 표(decl/read/write/call/type), 선언 위치는 expansion 위치(매크로로 만든 선언은 호출 줄)
- [x] 골든 케이스 2개 통과(나머지 15개 `todo`): `InitializeStandardLitSurfaceData` 호출 → `LitInput.hlsl:248` 단일, `_BaseMap` → `SurfaceInput.hlsl:10`(`TEXTURE2D(_BaseMap)`). 기존 IDE에서는 각각 중복·한 줄 어긋남, 심볼 없음이었다
- [x] 매크로 심볼·occurrence(`bindMacros`): 매크로 이름은 전처리에서 사라지므로 출력 토큰 대신 원본 위치로 기록(decl/use/condition). 골든 케이스 "매크로 이름 → `#define`"(`LitInput.hlsl:250`의 `TEXTURE2D_ARGS`) 통과 — 골든 3개 통과, 14개 `todo`
- [x] 타입 모델(`types/type.ts`): interning(같은 타입 = 같은 객체), scalar/vector/matrix/struct(심볼 ID 기준 명목 타입)/object(템플릿 인자)/array, 변환 등급(정확 < 승격 < 변환 < 확장 < 축소), 공통 타입
- [x] builtins(`types/builtins.ts`): intrinsic 반환 타입 규칙(성분별, `dot`/`length`, `mul` 행렬 규칙, `asuint` 등), 텍스처·버퍼 메서드, 인덱스, 스위즐(`xyzw`/`rgba`/행렬 `_m00`)
- [x] 바인더에 타입 검사 통합: 심볼 타입, struct 필드·메서드 바인딩, 멤버 체인, C++식 오버로드 선택(모든 인자에서 같거나 낫고 하나에서 더 나은 후보), 토큰별 타입(hover용), 호출 해석 기록
- [x] Unity 키워드 상수: 선언됐지만 켜지지 않은 모든 키워드에 `static const int KEYWORD = 0;`(실측: Lit ForwardLit 기본 77개, 키워드 하나 켜면 76개), `dynamic_branch`는 켜지면 1
- [x] `Runtime/` 셰이더 파일 동기화(core 150개 + URP 17개, C# 제외): URP가 include하는 `Blit.hlsl`, LensFlare, FSR, HDR 출력 정의
- [x] 골든 케이스 추가 통과(합계 9개 통과, 8개 `todo`): struct 필드(`inputData.positionWS` → `Input.hlsl:45`), semantic 필드(`input.positionOS` → `LitForwardPass.hlsl:23`), 오버로드 3곳(`GetMainLight()` → `:100`, 인자 3개 → `:128`, `InputData` 판 → `:141`), 스위즐(`albedoAlpha.a` = `half`), 객체 메서드(`SAMPLE_TEXTURE2D` → 17.6은 `SampleBias`, `float4`), `real3`(데스크톱 `float3`, 모바일 `min16float3`: `REAL_IS_HALF`이면 `half`가 `min16float`로 정의됨)
- [x] 전체 해석 측정(`check:core-preprocess`의 `[bind]`): Pass 단위 299개, 식별자 참조 172만 개 중 미해석 **0.007%**, 호출 39.5만 개 중 미해석 **0.014%**, 모호 **0.166%**. 남은 미해석은 SpeedTree 바람 함수, 내장 `CGIncludes`(`UnityCG.cginc`) 의존 셰이더
- [x] 골든 케이스 추가 통과(합계 14개 통과, 1개 `todo`): include 리터럴(`LitForwardPass.hlsl:5` → `Lighting.hlsl`), `REAL_IS_HALF` 분기(데스크톱 비활성/모바일 활성), 값 비교 `#if`(`Input.hlsl:29` `MAX_VISIBLE_LIGHTS <= 16`, 데스크톱 256/모바일 32), 비활성 분기 + variant별 오버로드(`DistanceAttenuation`: 기본 `:58`, `UNITY_PLATFORM_META_QUEST` `:56`), 키워드 그룹 배타성(실제 Lit pragma). 남은 `todo` "다른 variant 안내"는 서비스 계층(Phase 4)
- [x] Pass 단위에 `extraDefines`(추가 플랫폼 매크로) 입력
- [x] 표본 검토표 생성기(`pnpm review:sample`, 시드 고정): `docs/reviews/definition-sample-2026-11-21.md` — 기준 셰이더 5개 첫 Pass의 식별자 사용 41,123개 중 200개, 정의 이동 결과와 hover 타입 포함. 미해석 0행
- [ ] **수동 검토 대기**: 검토표의 "판정" 열을 채우고 집계를 여기에 기록(사람 검토 — §2.3.1 원칙 3)
- [x] 호스트 브리지(`unit/host-bridge.ts`): 모든 Pass 단위의 include 목록으로 "헤더 → 그 헤더를 include하는 Pass" 색인을 만들고 기본 호스트를 고른다(Lit ForwardLit 우선 → Forward 계열 → 가장 작은 단위). `pnpm check:host-bridge`: 헤더 320개 중 194개에 호스트가 있고, 그 헤더들의 미해석 식별자가 단독 **8.96%** → 호스트 문맥 **0.098%**. 호스트가 없는 126개는 기본 d3d 프로파일에서 어떤 Pass도 include하지 않는 파일(compute, `Runtime` 유틸 등)
- [x] 에디터 내장 `CGIncludes` 동기화 여부 결정(2026-11-25, 사용자 결정): **연결 전용으로 동기화**한다. 대상은 6000.6.8f1의 `Editor/Data/Resources/CGIncludes/`(`.cginc` 56·`.hlsl` 1, `.glslinc` 제외)이고, 이를 include하는 패키지 파일은 6개다(Core·URP 폴백 셰이더 4개의 `UnityCG.cginc`, SpeedTree 입력 2개의 `SpeedTreeWind.cginc`)
  - 동기화 스크립트가 `<BUILTIN>` 범위로 복사하고 `UNITY_PACKAGE_SOURCE.json`에 기록한다
  - include 해석: 패키지·상대 경로에서 못 찾은 이름을 `<BUILTIN>`에서 찾는다(Unity의 CGIncludes 검색 경로와 같음). include 문자열 이동·include 그래프가 연결된다
  - 2026-11-26 바뀜(PA5, 사용자 결정): 전처리기가 `.cginc`도 펼친다. 아래 두 줄은 당시 결정 기록이다. 측정 결과 모호 비율은 그대로였다(0.166%)
  - **내부는 펼치지 않는다**: 전처리기는 `<BUILTIN>` 파일을 연결만 하는 include로 다루고, 내용을 분석 단위에 넣지 않는다. `.cginc` 전용 해석 규칙은 만들지 않는다. 내부까지 펼치면 `UnityCG.cginc` 계열 정의가 URP·Core 정의와 겹쳐 오히려 오해석·모호성이 생기기 때문이다
  - 결과: `UnityObjectToClipPos` 같은 이름은 미해석으로 남고, 측정에서는 "내장 include" 분류로 따로 센다
  - 노출: 파일 목록에서 읽기 전용으로 열 수 있다. 심볼 검색·심볼 페이지·검색 노출용 파일 페이지·sitemap에서는 뺀다
- [x] `CGIncludes` 연결 전용 동기화 구현 — `aeb64375`. `Packages/unity-builtin-cgincludes/` 57개, 전처리기 `IncludeRecord.linkOnly`(펼치지 않음), 색인 `context: link-only`(심볼 0). 패키지 파일 7개의 include가 연결됨(폴백 셰이더 4개 → `UnityCG.cginc`/`UnityStandardMeta.cginc`, SpeedTree 입력 2개 → `SpeedTreeWind.cginc`, `ParticlesInstancing.hlsl` → `ShaderApiReflectionSupport.hlsl`). 측정: 미해석 126건 중 125건이 연결 전용 include를 가진 단위(43개)에서 나오고, 나머지 단위는 1건. 패키지 경로 표를 `PACKAGE_SOURCE_DIRS` 하나로 합침(도구·테스트의 복사본 9곳 제거, 정답 기준 도구 2곳은 별도 목록 유지). 실제 IDE 확인: `SpeedTree8Input.hlsl:17` include 문자열 F12 → `<BUILTIN>/SpeedTreeWind.cginc`, 파일 목록에 `<BUILTIN>` 표시, `<BUILTIN>` 파일 페이지·sitemap 없음
- [x] 워크스페이스(편집) 파일의 `#include "UnityCG.cginc"`도 `<BUILTIN>`으로 연결 — 점검 A(2026-11-25). `WorkspaceAnalyzer`에 `exists` 옵션, 워커가 워크스페이스 파일 목록과 v5 manifest로 존재를 판정

### Phase 4. 서비스 계층 + 생성기 v5 — `fa0261d4`, `d04b4415`, `24f8d60b`, `abdd588a`
- [x] 위치 기반 서비스(`src/analysis-core/services/services.ts`의 `UnitServices`): 원본 위치(fileId, offset) → 토큰·매크로 이름 색인(이진 탐색), 정의 이동(매크로 이름은 `#define`, 매크로 인자로 쓰인 식별자는 원래 심볼), 참조 찾기(파일 경계 넘음, 매크로 전개 위치 기준), hover(선택된 오버로드의 시그니처, 값 타입), 비활성 분기 안내(해당 줄을 막는 `#if` 조건 반환)
- [x] 서비스 테스트 4개 통과: `_BaseMap`/`SampleAlbedoAlpha`/`TEXTURE2D_ARGS` 정의 이동, `_BaseMap` 참조(선언 + 사용), `GetMainLight(InputData, half4, AmbientOcclusionFactor)` hover, Quest 분기 안내(`UNITY_PLATFORM_META_QUEST`). **골든 케이스 15개 전부 통과**(`todo` 0)
- [x] 시맨틱 토큰(`services/semantic-tokens.ts`, 계획 D12): 해석된 occurrence의 심볼 종류를 그대로 투영(type/struct/parameter/variable/property/function/method/macro + declaration 수식어), Monaco 상대 인코딩. Index v5 unit만으로 계산하므로 패키지 파일은 런타임 분석 없이 하이라이트된다. 지역 변수 ID에 종류를 넣음(`container/parameter:uv@offset`). 테스트 3개(실제 `LitInput.hlsl` 248~251행) 통과, 합계 37개
- [x] completion, signature help, diagnostics — 워크스페이스(편집) 파일용으로 Phase 5에서 구현(`a4b2daaa`, `8a2ab0a3`, `71683887`, `2ae408c2`). inactive ranges는 unit에 이미 포함
- [x] document symbols(아웃라인) — `29273dd2`: 패키지 파일은 v5 unit에서 container 없는 심볼, 워크스페이스 파일은 워커 `outline`. `.shader`는 SubShader/Pass 구조 때문에 아직 v2 아웃라인
- [x] 워크스페이스 `.shader` 아웃라인(SubShader·Pass + Pass별 HLSL 선언) — `0fec4d22`
- [x] 패키지 `.shader` 아웃라인 — `9543757c`: 생성기가 `.shader` unit에 `structure`(SubShader·Pass 항목)를 기록
- [x] workspace symbols(작업 공간 심볼 검색) = Index 페이지 v5 검색 — `e8560c62`. `search.json`을 `[이름, 종류, 파일 번호, 줄, 열, 시그니처]` 행으로 바꿈(기존 이름 → ID 형식은 읽는 곳이 없었다)
- [x] 생성기 v5(`tools/build-index.mjs`, `pnpm build:index`): `Packages/`만 읽고 이전 출력은 읽지 않음. 파일마다 분석 문맥을 정한다(`.shader` → 자기 Pass들, 헤더 → 기본 호스트 Pass, 호스트 없음 → 단독). Pass 단위를 한 번씩만 분석해 파일별 누적기에 모으는 스트리밍 구조(메모리 초과 해결). 출력: `manifest.json`(패키지, 파일, include 그래프, 프로파일), `units/<key>.json`(선언 심볼, occurrence, 매크로 occurrence, 비활성 범위, 문맥), `xref/00~31.json`(심볼 ID → 사용처), `search.json`(이름 → 심볼 ID). 지역 변수 ID는 선언 위치 기반(`container/name@offset`)이라 여러 Pass가 분석해도 같다
- [x] 종료 기준 확인(`pnpm check:index`): 두 번 생성한 결과가 **바이트 단위로 동일**, manifest 파일 **463/463**, 중복 심볼 **0**, 색인만으로 정의 이동 3건 확인(`InitializeStandardLitSurfaceData`, `_BaseMap`, `GetMainLight` 3인자 판). 출력 파일 497개, 14.7MB, 생성 18초
  - 생성 결과(`book/public/generated/v5/`)는 IDE에 연결하는 Phase 5 전까지 git에서 제외(재생성 가능)
- Phase 6으로 이동: 프로파일 여러 개(단독 토글) 분석과 `profileMask` 병합 — 현재는 기본 프로파일(bit 0) 하나
- [x] 색인 클라이언트(`src/analysis-core/index-client/`, Phase 5 준비): `manifest`/`units`/`xref`를 필요할 때만 읽어 정의 이동·참조·hover·시맨틱 토큰·비활성 범위를 답한다. DOM·Node API를 쓰지 않아 워커에서 그대로 쓸 수 있다(`fetchJson`만 주입). xref 청크 선택은 생성기와 클라이언트가 같은 FNV-1a 함수를 공유. 테스트 5개 통과(합계 42개), `check:index` 재확인(결정성 유지)

### Phase 5. 워커와 Monaco 어댑터 전환
- [x] 1단계 연결(패키지 파일, 읽기 전용): `bootstrap/index-v5-bridge.ts`가 `/generated/v5/current.json` → 색인 클라이언트를 만든다. 정의 이동·참조 찾기는 `strict-navigation-controller`의 해석 함수(F12/Shift+F12/provider 공통 경로)에서, hover는 Monaco hover provider에서 **v5 색인을 먼저** 쓰고 답이 없으면 기존 v2 경로로 넘어간다 — `061026cd`
- [x] 빌드 파이프라인: `predev`/`prebuild`에서 `tools/build-index.mjs` 실행, `current.json` 기록 — `061026cd`
- [x] 실제 IDE에서 확인(빌드 결과를 `astro preview`로 띄워 Monaco로 조작): `LitInput.hlsl:250`의 `_BaseMap`에서 F12 → `SurfaceInput.hlsl:10 TEXTURE2D(_BaseMap);`(기존 IDE는 심볼 없음), `Lighting.hlsl:336`의 `GetMainLight` hover → `Light GetMainLight(InputData, half4, AmbientOcclusionFactor)` / `RealtimeLights.hlsl:141` — `061026cd`
- [x] 회귀 확인: `pnpm check` 0 errors, `pnpm check:runtime` 13개 통과, `pnpm build` 통과 — `061026cd`
- [x] 패키지 파일 시맨틱 토큰을 v5 색인에서 공급(`indexSemanticTokens`): 해석 결과 투영을 기존 범례에 맞춰 인코딩(`method` → `function`), 내장 타입·키워드는 Monarch 색 유지. 실제 IDE에서 `LitInput.hlsl:250`이 함수(`SampleAlbedoAlpha`)·매크로(`TEXTURE2D_ARGS`)·변수로 구분되어 칠해지고, 네트워크 로그로 v5 unit 파일을 읽는 것을 확인 — `af9d7573`
- [x] 패키지 파일 비활성 범위 표시를 v5 `inactive`로 전환(`preprocess-presentation-controller`의 비활성 범위 요청에서 색인 우선). 실제 IDE에서 `Common.hlsl`의 `#define real half`(158행)는 흐리게, `#define real float`(178행)는 활성으로 표시됨을 확인 — 기존 v2는 `REAL_IS_HALF 0`을 참으로 보아 반대로 표시했다 — `f65b934c`
- [x] 버그: `Common.hlsl`을 열면 빈 화면이 남던 문제 — `ce18817e`. 원인은 `<CORE>` 딥 링크가 아니라 v2 `interactive-ls` 워커가 이 파일의 `openDocument`에 응답하지 않는 것이었다. `ensureModel`이 v2 문서 동기화를, `openFile`이 v2 아웃라인(`getDocumentSymbols`)을 기다린 뒤에야 `setModel`·탭·진단·비활성 범위를 처리했다. 두 요청을 백그라운드로 돌려 해결했다(아웃라인은 도착하면 그림, 파일 전환 때 비움). 실제 IDE 확인: `?file=<CORE>/ShaderLibrary/Common.hlsl&line=158` → 158행 커서, `#define real half` 비활성 표시, 178행 활성, 시작 완료. 남은 영향: 이 파일에서는 v2에 의존하는 아웃라인이 비어 있다(v2 삭제 때 새 코어로 대체)
- [x] 버그: 시그니처 도움말 Monaco 오류 `Cannot read properties of null (reading 'signatures')` — `ce18817e`. 제공자가 결과가 없을 때 `{ value: null }`을 돌려주던 6곳을 `null`로 바꿈. 실제 IDE에서 오류 사라짐 확인
- [x] 워크스페이스 분석기(`unit/workspace-analyzer.ts`, 플랫폼 독립): 전처리 → 못 읽은 include를 비동기로 받아 오기 → 다시 전처리를 include 닫힘이 완성될 때까지 반복. `.shader`는 커서가 있는 Pass(없으면 첫 Pass), `.hlsl`은 단독. 편집기 텍스트(`setDocument`)를 우선 사용. 테스트 2개: 사용자 셰이더가 `Core.hlsl`·`Lighting.hlsl`을 include할 때 `TransformObjectToHClip` → `SpaceTransforms.hlsl`, `GetMainLight()` → `RealtimeLights.hlsl`, 사용자 struct 필드, hover 타입, 편집 후 재분석(합계 44개 통과) — `66d07486`
- [x] 워크스페이스 워커 연결(`worker/analysis-v5-worker.ts`, 모듈 워커): `WorkspaceAnalyzer`를 워커에서 실행하고 패키지 include 원본은 v5 출력의 `sources/<key>.txt`(생성기가 새로 기록)에서 받는다. `virtual:` 파일의 정의 이동·참조(`strict-navigation-controller`)·hover·비활성 범위가 새 코어를 먼저 쓰고, 답이 없으면 v2로 넘어간다 — `23f9d325`
- [x] 실제 IDE 확인: Workspaces에서 URP forward 템플릿으로 `NewSurface.shader`를 만들고 100행 `GetVertexPositionInputs`에서 F12 → `ShaderVariablesFunctions.hlsl:8`, hover는 새 형식(`VertexPositionInputs GetVertexPositionInputs(float3)` / `function · …:8`)으로 표시 — `23f9d325`
- 관찰: 같은 위치에 기존 v2 진단이 "'GetVertexPositionInputs' is not defined"(SEMANTIC_UNDEFINED_FUNCTION)라는 **거짓 오류**를 낸다. 새 코어는 정의를 찾으므로 진단도 새 코어로 전환해야 한다(다음 항목)
- [x] 워크스페이스 진단을 새 코어로 전환(`editor-document-controller.applyDiagnosticsForFile` → 워커 `diagnostics`): 미해석 식별자(경고 `CORE_UNRESOLVED`), 전처리 진단(include 누락, `#error`, 평가 불가 `#if`). 실제 IDE 확인: 템플릿 셰이더의 v2 거짓 오류(`GetVertexPositionInputs` 미정의)가 사라지고 마커 0개, 정의되지 않은 함수를 넣으면 그 위치에만 마커 1개(`101:19 'NotDefinedFunc'`) — `a4b2daaa`
- [x] 워크스페이스 시맨틱 토큰 전환(워커 `semanticTokens` → 색인과 같은 투영 규칙). 실제 IDE 확인: `NewSurface.shader:100`에서 `GetVertexPositionInputs` 함수색, `VertexPositionInputs` 타입색, 변수·필드 구분 — `77a796cb`
- [x] 워크스페이스 completion 새 구현(워커 `completion`): `.` 뒤에는 객체의 선언 타입으로 멤버를 제시(struct 필드·메서드, 벡터 스위즐, 텍스처·버퍼 메서드), 그 외에는 커서 위치에서 보이는 이름(전역·함수·struct·매크로·커서보다 앞에 선언된 지역 변수·intrinsic). 실제 IDE 확인: `inputData.pos` → `positionCS`, `positionWS`(`InputData` 필드만) — `8a2ab0a3`
- [x] 워크스페이스 signature help 새 구현(워커 `signature`): 커서를 둘러싼 호출을 역방향으로 찾아 오버로드 목록과 현재 인자 위치를 준다. 실제 IDE 확인: `GetMainLight(inputData, ` → 오버로드 4개, 2번째 인자 활성 — `71683887`
  - [x] 활성 오버로드를 이미 입력된 인자의 타입으로 고름(정확 일치 우선, 다음은 변환 가능한 첫 후보). 실제 IDE 확인: `GetMainLight(inputData, ` → `4/4 Light GetMainLight(InputData, half4, AmbientOcclusionFactor)` — `2ae408c2`
- [x] 아웃라인 패널과 Monaco 문서 심볼을 새 코어로 전환(`.shader` 제외) — `29273dd2`. 실제 IDE 확인: `Common.hlsl` 346개(v2는 멈춰서 비어 있었음), `LitInput.hlsl` 47개(cbuffer·전역 변수·함수). 워크스페이스 `.hlsl`은 빌드된 워커에 직접 요청해 매크로·struct·cbuffer·변수·함수가 나오고 지역 변수·매개변수·필드는 빠지는 것을 확인. v2 아웃라인에 있던 `include` 항목은 새 아웃라인에 없다
- [x] 워크스페이스 `.shader` 아웃라인을 새 코어로 전환 — `0fec4d22`. ShaderLab 스캔이 SubShader·Pass·UsePass 키워드 줄을 기록하고, 워커가 Pass마다 분석 단위를 만들어 HLSL 선언을 모은다(같은 이름 함수는 위치로 구분). 실제 IDE 확인: `NewSurface.shader` → SubShader 0, Pass 5개(ForwardLit·ShadowCaster·DepthOnly·DepthNormalsOnly·Meta, v2는 "pass pass 135"처럼 이름 없이 표시), cbuffer·변수·struct·함수. v2에 있던 properties·pragma·include 항목은 없다
- [x] 패키지 `.shader` 아웃라인을 v5 색인으로 전환, 아웃라인·문서 심볼의 v2 의존 제거(새 코어가 답하지 못할 때만 v2) — `9543757c`. SubShader·Pass 항목 생성을 `analysis-core/shaderlab/shaderlab-outline.ts`로 옮겨 생성기와 워커가 같은 규칙을 쓴다. `check:index` 결정성 유지. 실제 IDE 확인: `<URP>/Shaders/Lit.shader` → SubShader 0, Pass 9개(ForwardLit·ShadowCaster·GBuffer·DepthOnly·DepthNormals·Meta·Universal2D …)
- [x] Index 페이지(심볼 검색)를 v5 색인으로 전환 — `e8560c62`. 프로젝트 심볼 로딩이 v5 항목을 먼저 넣고, 이후 v2 로딩 결과는 이 항목을 바꾸거나 지우지 않는다(`projectIndexSource`). 열 수 있는 파일(현재 파일 목록)의 심볼만 표시: 6,361개. 실제 IDE 확인: `GetMainLight` 검색 → 오버로드 4개가 시그니처와 함께 표시되고, `InputData` 판의 위치 버튼 → `RealtimeLights.hlsl:141`로 이동
- [x] include 그래프(그래프 페이지, include 문자열 이동)를 v5 색인으로 전환 — `8e1f250f`. 생성기가 파일의 모든 `#include`/`#include_with_pragmas` 줄(활성 여부 무관)을 전처리기와 같은 해석 규칙으로 풀어 정적 그래프를 기록(`[출발 파일 번호, 줄, 대상, 문자열, 열, with_pragmas]`). v2 그래프와 비교: 1,037개 중 1,009개 일치, 나머지는 v2의 해석 오류(URP `Particles.hlsl` include를 Core의 같은 이름 파일로, `SSAOCommon.hlsl`의 `Runtime/Sampling/Common.hlsl`을 `ShaderLibrary/Common.hlsl`로). 실제 IDE 확인: `ParticlesEditorPass.hlsl:5`의 include 문자열에서 F12 → `<URP>/ShaderLibrary/Particles.hlsl`, 그래프 페이지 정상 표시
- [x] v2 심볼 로더 캐시의 Cache API 쓰기 실패(`Entry already exists`)를 무시 — `8e1f250f`. 쓰기가 겹치면 심볼 로딩 전체가 실패해 "심볼 로드 실패 · 인텔리전스 제한됨"이 표시되던 문제
- [x] v5에만 있는 패키지 파일 169개(Runtime/ 아래 `.hlsl` 102·`.compute` 49·`.shader` 18)를 파일 목록에 추가하고 v5 `sources/`에서 열기 — `913ffebb`. 목록 463개. payload는 워크스페이스 파일과 같은 원본 전용 생성기로 만든다. 실제 IDE 확인: `<CORE>/Runtime/Sampling/Common.hlsl` 열림(141줄), 아웃라인은 v5에서
- [x] 모든 패키지 파일을 v5 `sources/`에서 열기(v2 payload는 색인에 원본이 없을 때만) — `2a63dfa8`. 실제 IDE 확인: 파일을 열 때 v2 payload 요청 0건, `LitInput.hlsl:250`의 `_BaseMap` F12 → `SurfaceInput.hlsl:10`, `Lit.shader` 아웃라인 Pass 9개, `Common.hlsl:158` 비활성 유지
- [x] 키워드 토글이 비활성 표시에 반영되지 않던 회귀 수정(임시) — `1fda86a2`. 기본 프리셋이면 새 코어, 토글을 바꾸면 v2. 실제 IDE 확인: `LitForwardPass.hlsl` 비활성 줄 `lit-default` 67 → `baseline-none` 105 → 되돌리면 67
- [x] 기존 v2 워커·조정 코드 삭제(§4.3) — 패키지·워크스페이스 모두 새 코어가 먼저 답하므로, 남은 v2 의존(프로젝트 심볼 로딩, 인덱스·그래프 페이지 데이터)을 v5로 옮긴 뒤 삭제
  - 조사(2026-11-25): v2 코드는 `src/scripts/shader-viewer-v2/` 약 4.7만 줄 중 `worker/` 1.4만 줄과 `bootstrap/`의 조정 계층이다. 메인 스레드에서 v2 워커 두 개(`ls-worker`, `precise-analysis-worker`)에 요청하는 파일은 13개다. v2 생성물(`book/public/generated/urp-17.5.0/viewer-v2/`, git에 360개 파일)은 뷰어 파일 목록, 그래프 페이지, Astro 페이지 생성(`viewer-page.ts`, `ide-source-index.mjs`), 언어 카탈로그(구문 강조 키워드, 11KB)가 읽는다
  - 단계(각각 커밋)
    - [x] V1 데이터 전환: 뷰어·그래프·Astro 페이지의 파일 목록과 include 그래프를 v5 manifest만으로 만든다. 언어 카탈로그는 v2 생성기 밖의 고정 파일로 옮긴다. 완료 기준: 페이지 로드 때 `viewer-v2/` 요청 0
      - [x] V1a Astro 페이지·그래프·언어 카탈로그(`48d8a1f8`): `viewer-page.ts`·`ide-source-index.mjs`가 v5 manifest만 읽는다. 그래프는 뷰어가 넘기는 manifest만 쓴다. 언어 카탈로그는 `language/unity-language-catalog.json`(고정 파일)
      - [x] V1b 뷰어 런타임(`3554f9fb`): `loadManifest`가 v5 파일 목록·include 그래프로 manifest를 만든다. 패키지 원본은 v5 `sources/`만 쓴다. Index 페이지 항목과 "심볼 준비" 상태는 v5 검색 행(10,432개)으로 정한다
    - [x] V2 v2 워커 끊기(`2112021d`): `lsClient`·`preciseAnalysisClient` 요청을 지우고 새 코어 결과만 쓴다(hover·completion·아웃라인·진단·시맨틱 토큰·비활성 범위의 v2 대체 경로). 워커를 만들지 않는다
        - 두 클라이언트를 워커 없이 만든다(`ls/client.ts` `offlineResult`): 설정·문서 동기화는 성공, 목록 질의는 빈 값, 나머지는 취소로 답한다. 호출부는 V3에서 타입 검사를 따라 지운다
        - 확인: v2 워커·`viewer-v2/` 요청 0건, `LitForwardPass` 비활성 54줄, F12·hover·참조가 새 코어로 동작
        - V1b 회귀 수정: v5 심볼 설치 뒤 상태 표시줄이 "심볼 로딩 중"에 머물던 것(`scheduleActiveFileStatusRefresh`)
    - [x] V3 코드 삭제: `worker/**`(`analysis-v5-worker.ts` 제외), `ls/`, 조정 계층, `symbol-index-loader*`, precise·캐시 설정. 타입 검사를 따라 지운다
        - [x] V3a v2 워커 코드 삭제(`b69d847f`): `worker/**`(v5 워커 제외)와 그 검사(ls-worker·precise-worker·hlsl-parser·intellisense-preprocess·v2 oracle 어댑터). 뷰어가 쓰는 include 리터럴·ShaderLab 라우터 도우미는 `viewer/`로 옮겼다
        - [x] V3b-1 precise 준비 체인 삭제(`c9854b3a`): `precise-snapshot-sync.ts`·`preprocess-task-queue.ts`·`interactive-accuracy-router.ts`(약 2,100줄). 키워드·정밀 모드 변경은 `applyAnalysisProfileChange`가 현재 파일을 다시 표시하고, 키워드 목록은 새 코어 `keywordContext`로 받는다. 정확도 라우터는 항상 준비됨을 돌려준다. `preprocess-analysis-controller.ts`의 `taskQueue`·`preciseSync`·`accuracyRouter`는 아무것도 하지 않는 대체 객체라 V3b-2에서 호출부와 함께 지운다
        - 확인: `LitForwardPass` 비활성 54줄, F12(`Lighting.hlsl:18`)·hover 정상, 콘솔 오류 없음
        - [x] V3b-2a 대체 객체 정리: `preprocess-analysis-controller.ts`의 `taskQueue`·`preciseSync`와 호출부(작업 예약·취소·준비 요청)를 지웠다. 키워드·정밀 모드 변경은 `applyAnalysisProfileChange`를 직접 부른다. 확인: 비활성 54줄, hover 정상
        - [x] V3b-2b(1) provider의 v2 대체 경로 삭제(`0a520cae`): hover·completion·signature help·outline·semantic tokens는 새 코어 결과만 쓴다(`monaco-provider-registry.ts` 575→270줄). 확인: 비활성 54줄, hover 정상
        - [x] V3b-2b(2) 상호작용 조정 계층 삭제: `progressive-interaction-controller`·`interactive-request-executor`·`interactive-progressive-session`·`strict-navigation-readiness`·`interactive-status-overlay`(진행 표시 오버레이, CSS·문구 5개 포함)를 지웠다. `strict-navigation-controller.ts`는 새 코어(Index → 워크스페이스)만 묻는다(520→115줄). `accuracyRouter`와 `ensure*Ready`·`beginProgressiveInteractiveAccuracy`·`awaitVisibleSemanticTokensForCurrentFile` API와 타입도 지웠다. 확인: 비활성 54줄, F12 → `Lighting.hlsl:18`, hover 정상. 참조(Shift+F12)는 이 Monaco 빌드에 참조 검색 액션이 없어 UI로 확인할 수 없다(원래 그렇다)
        - [x] V3b-2c(1) v2 화면 표시 파이프라인 삭제: `preprocess-presentation-controller.ts`는 새 코어 비활성 범위 장식만 맡는다(868→150줄). v2 시맨틱 토큰 요청·수렴 단계 팝업·작업 진행 이벤트와 `preprocess-presentation-state`·`visible-convergence-stage`·`semantic-token-encoding`을 지웠다. 읽히지 않던 상태 필드 16개와 타입 19개, 문구 20개도 지웠다. 확인: 비활성 54줄, hover 정상, 시맨틱 토큰 180개(Index v5)
        - [x] V3b-2c(2) v2 클라이언트 삭제: `ls/`(`client.ts`·`protocol.ts`), `worker-clients.ts`, `lsClient`·`preciseAnalysisClient`와 그 호출(문서 열기·갱신·닫기, include 그래프·프로젝트 설정 전달, 캐시 비우기, 진단·진행 이벤트 수신), 관련 상태 필드 6개. 문서 스냅샷·비활성 범위 타입은 `types.ts`(`ViewerV2DocumentSnapshot`·`ViewerV2InactiveBranchRanges`)로 옮겼다. 확인: 비활성 54줄, F12 → `Lighting.hlsl:18`, hover, 개요, 워크스페이스 파일 열기·편집
        - [x] V3b-2d v2 심볼 경로 삭제: `symbol-index-loader*`(5개, 약 1,200줄), `semantic-environment.ts`, `project-config-epoch.ts`, `bootstrap.ts`의 `configureProjectState`·빈 프로젝트 설정·심볼 로드 진행 팝업. `project-symbol-hydration-controller.ts`는 Index v5 심볼 행만 설치한다(359→100줄). 상태 필드 3개, 문구 16개도 지웠다. 확인: Index 심볼 10,432개 설치, 비활성 54줄
        - [x] V3b-2e v2 전용 설정 삭제(정확도 향상 모드는 ST5): 정확도 향상 모드(`preciseBranchTracking`), 백그라운드 정밀 준비, 캐시 2개(`disablePersistedPreprocessCache`·`disableSymbolCache`), 디버그 우회 2개(`resolvePreprocessSnapshotVerifyDebugEnabled` 등)와 그 문구·저장 키·UI
            - [x] V3b-2e(1) 효과 없는 토글 삭제: 백그라운드 정밀 준비, 심볼 캐시 끄기·비우기, 전처리 캐시 끄기·비우기, 스냅샷 검증 디버그. 설정 행 5개, 요소 참조 16개, 적용 함수(`applyBackgroundPrecisePreparationSetting`·`applyPersistedPreprocessCacheDisableSetting`·`clearHighlightAnalysisCachesFromUi`·`clearProjectSymbolCachesFromUi`·`applyDisableSymbolCacheSetting`), `bootstrap.ts`의 `clearProjectSymbolCaches`, 저장 키·기본값 5개, 상태 필드 3개, 문구 27개(언어별)를 지웠다(537줄). 확인: 설정 팝오버에 흐리기 2개·최근 기록·설정·워크스페이스·Runtime Trace만 남음, 비활성 54줄, 시맨틱 토큰 180개
            - V3b-2e(2) 정확도 향상 모드 삭제는 ST5로 옮겼다(효과 없는 흐리기 설정과 함께 지운다)
        - [x] V3c 남은 v2 상태 삭제: 쓰기만 하고 읽지 않던 정밀 분석·오버레이 상태(`preprocess-overlay-state.ts` 514줄, `markPreciseAnalysisState`, 상태 필드 6개와 타입 9개), v2 상호작용 결과 타입(`ViewerV2*Result`, `ViewerV2InteractiveMeta` 등 12개), `preprocess-analysis-types.ts`의 v2 도우미, `shared/callable-ranking-core.*`(쓰는 코드 없음, `check-model-lifecycle`의 복사 목록에서도 뺐다). 약 1,600줄
            - 확인: `astro check` 0 errors, `check:runtime` 통과, 브라우저 `lit-default` 223/54(analysis)·`baseline-none` 180/67(index), 아웃라인 정상, 콘솔 오류는 `/api/site-counter` 404뿐
    - [x] V4 생성기·생성물 삭제(`a6ba3ccf`, `dee7d06a`): v2 생성기·검증기, `tools/_lib`의 v2 모듈, `tools/check-intellisense-v2/**`, `tools/check-fixtures/**`, v2 전용 검사, `book/public/generated/urp-17.5.0/`, `predev`·`prebuild`의 v2 단계
        - V3b와 독립이라 먼저 했다. 지운 것: `generate-shader-viewer-index-v2`·`verify-*`·`generate-all`, `_lib`의 `hlsl-parse`·`viewer-v2-*`·`generated-pipeline-config`·`package-resolve`, `generated-pipeline.config.json`, `check-intellisense-v2`, `check-clean-deploy-generator`, `check-project-symbol-hydration`, `check-reference-graph-layout`·`-primary`(v2 manifest를 읽었다. v5 include 그래프로 다시 만들 수 있다), `urp-17.5.0/`(추적 파일 360개)
        - `tools/check-fixtures/`를 지웠다. v2 조정 계층 검사(`analysis-bridge-macros`·`symbol-index-loader`·`visible-convergence-stage`·`visible-semantic-request-state`)는 지우고, v2와 무관한 모듈 검사 3개(`model-lifecycle`·`workbench-recent-history`·`workspace-file-templates`)는 `tools/checks/fixtures/`로 옮겼다
        - 언어 카탈로그 수집기(`pnpm gen:unity-language-catalog`)는 뷰어가 번들하는 `language/unity-language-catalog.json`에 쓴다. `check-seo-indexability`는 v5 파일 목록만 본다
        - `predev`·`prebuild`는 v5 색인만 만든다
- [x] ST 시맨틱 토큰 재설계: 한 프로파일, 한 출처 선택, 한 파일 뷰(§3.11, D15~D18). 사용자 보고(`LitForwardPass` `#if` 안 토큰 누락)의 근본 수정. 각 단계 커밋
    - [x] ST0 분석과 설계: 현황 진단 S1~S7, 원칙 P1~P5, 구조, 지울 것, 완료 기준을 §3.11에 적었다
    - [x] ST1 코어 파일 뷰: `services/file-view.ts`(`projectOccurrence`·`SEMANTIC_LEGEND`·`ROLE_CODE` 하나, `fileViewFromUnits`·`fileViewFromIndexUnit`), `unit/package-units.ts`(`PackageUnits.unitsFor`: 색인 문맥대로 패키지 파일의 unit을 고르는 코드를 워커에서 코어로 옮김, 캐시 포함), 단위 테스트, `check:file-view`
        - 생성기는 역할 코드를 코어에서 가져오고, `.shader`의 비활성 범위를 모든 패스의 합으로 저장한다(전에는 빈 목록이라 런타임과 달랐다). `semanticTokensFromIndexUnit`·`IndexClient.semanticTokens`·`inactiveRanges`는 지웠다
        - `check:file-view`: 분석하는 패키지 파일 462개 모두에서 색인 뷰 = 런타임 기본 프로파일 뷰(토큰 73,484개, 비활성 범위 1,681개, 불일치 0, 13.6초). `--keywords _NORMALMAP`으로 돌리면 `LitForwardPass` 88~95행·97행이 불일치로 잡힌다(검사가 실패할 수 있음을 확인, 보고된 버그와 같은 줄)
    - [x] ST2 워커 `fileView` 메서드: 워크스페이스·패키지(호스트 패스·자기 패스·단독 문맥)가 한 unit 해석 경로(`unitsFor`)를 탄다. `semanticTokens`·`inactive`·`packageInactive`·`collectSemanticRows` 삭제
      - 결과: 워커 `fileView(fileId, text?, keywords)`가 `PackageUnits.unitsFor`(패키지)·`allUnits`(워크스페이스) → `fileViewFromUnits`. 브리지의 비활성 범위·워크스페이스 토큰 함수는 `workerFileView`의 얇은 포장(ST3에서 삭제). 브라우저: LitForwardPass 키워드 없음 비활성 54줄·토큰 180, 워크스페이스 파일 22토큰, 오류 0
    - [x] ST3 메인 `FileViewController`(§3.11.3): `route()`(키워드만), store, 요청 중복 제거, 버전·프로파일 가드, `semanticTokensFor`가 흐리기와 토큰을 같은 틱에 적용, `file-view-loaded`·`file-view-applied` 추적. provider는 `semanticTokensFor`만 부른다. 브리지의 토큰·비활성 함수와 `encodeForLegend`, `preprocess-presentation-controller.ts`, 뷰어 범례(`SEMANTIC_TOKEN_LEGEND`), `ViewerV2InactiveBranchRanges` 삭제. 이 단계에서 S1(보고된 버그)이 고쳐진다
        - 완료 기준: §3.11.7 고정 기준선(`lit-default` 223개·54줄·줄별 대조 0, `baseline-none` 180개·67줄, F12·hover, 워크스페이스 22개), 키워드 전환마다 `file-view-applied` 한 번, `check:runtime` 통과
        - 결과: `bootstrap/file-view-controller.ts`(`semanticTokensFor`·`refreshCurrentFile`·`clearAllDecorations`), store `state.fileViewByFileId`(뷰·문서 버전·프로파일 키·출처). provider는 `semanticTokensFor`만 부르고 범례는 코어 `SEMANTIC_LEGEND`. 키워드 변경은 시맨틱 토큰 재요청 하나로 토큰과 흐리기를 함께 바꾼다. 지운 것: `preprocess-presentation-controller.ts`, 브리지 `indexSemanticTokens`·`workspaceSemanticTokens`·`packageInactiveRanges`·`workspaceInactiveRanges`·`encodeForLegend`, `SEMANTIC_TOKEN_LEGEND`, `ViewerV2InactiveBranchRanges`, `InactiveBranchRange*Fn` 타입, 테마의 나오지 않는 종류(`namespace`·`keyword`·`string`·`number`, `method` 추가)
        - 확인(브라우저): `lit-default` 223개·54줄·줄별 대조 0(보고된 버그 해결), `baseline-none` 180개·67줄(색인, 1ms), 프리셋 전환마다 `file-view-applied` 한 번, F12 `OUTPUT_LIGHTMAP_UV` → `Lighting.hlsl:18`, hover `InitializeInputData`, 워크스페이스 22개. `check:runtime`·`check:file-view`(462개 불일치 0)·`pnpm check` 0 errors
    - [x] ST4 프로파일 키와 위치 질의 통일(§3.11.4 표): `currentProfile()`이 키워드 + 분석 문맥(호스트 `.shader`·Pass, S6)을 싣고 워커 요청과 `PackageUnits.unitsFor`에 전달한다. hover·정의·참조·completion·signature·아웃라인이 `route()`를 쓴다. 브리지의 `hasSelectedKeywords`·`selectedKeywords` 분기 삭제
        - 완료 기준: 키워드를 켠 상태에서 아웃라인이 그 프로파일의 선언만 보인다. 호스트를 바꾸면 분석 문맥이 바뀐다. 기준선 유지
        - 결과: 브리지에 `setProfileProvider`·`profileKey(fileId)`·`resolveProfile(fileId)`(키워드 + 호스트, 출처 `index`/`analysis`)와 경로 통일 질의 `definitionAt`·`referencesAt`·`hoverAt`·`outlineOf`. 호스트는 파일의 분석 설정에 사용자가 저장한 것만 쓰고(`hostShaderFileId`, `hostProgramBlockId`의 줄), 헤더가 호스트 패스 문맥일 때만 의미가 있다. 코어 `PackageUnits.unitsFor(…, host)`가 그 호스트의 패스 중 헤더를 포함하는 첫 패스로 분석한다(없으면 색인 문맥). 워커는 `packageReferences`(unit 안 위치 + unit 파일 목록)·`packageOutline`을 더했다. 아웃라인은 프로파일이 바뀔 때 다시 그린다. 지운 것: `hasSelectedKeywords`·`selectedKeywords`·`setKeywordProvider`, `indexDefinition`·`indexReferences`·`indexHover` 공개 함수, `workspaceDefinition`·`workspaceReferences`·`workspaceHover`·`workspaceOutline`
        - 확인(브라우저): `LitInput.hlsl` 아웃라인 키워드 없음 47개(색인), `lit-dots-instanced` 86개(DOTS cbuffer·변수 추가), `lit-default` 44개. `lit-default` 기준선(223개·54줄·줄별 대조 0), `baseline-none` 67줄, F12 `OUTPUT_LIGHTMAP_UV` → `Lighting.hlsl:18`(워커 경로), hover `InitializeInputData`, 워크스페이스 22개. 워커 직접 요청: `LitInput.hlsl` 호스트 `ComplexLit.shader` → 키워드 61개(`_CLEARCOAT`·`_CLEARCOATMAP` 추가, 출처 `ComplexLit.shader`), 포함하지 않는 `Unlit.shader` → 색인 문맥(Lit)으로 돌아감. `packageReferences`(`InitializeInputData`, `_NORMALMAP`) → 2곳, unit 파일 68개. `check:runtime`·`check:file-view`(불일치 0)·`pnpm check` 0 errors·`test:core` 53개 통과
    - [x] ST5 비활성 구간 토큰 복원(§3.11.5). 각 항목 커밋
        - [x] ST5a `check:file-view --profiles`: 단일 키워드 프로파일마다 색인 마스크 행 = 그 키워드의 런타임 분석(§3.11.7). 출처 1의 정확성 전제
            - 결과: 처음 돌렸을 때 6,637건 중 2건 불일치(`GTAO.compute` `_BLUE_NOISE`, `ProbeVolumeBlendStates.compute` `PROBE_VOLUMES_L2`). 원인은 생성기가 단독 문맥 파일을 키워드 없이 한 번만 분석해 프로파일 행이 없던 것이다. 생성기가 단독 파일도 선언 키워드마다(`dynamic_branch` 제외) 런타임과 같은 `#define K 1`로 분석하게 고쳤다(프로파일 분석 1,905 → 1,915건). 다시 돌려 전부 일치, `check:index` 결정성 유지
        - [x] ST5b 파일 뷰에 비활성 구간 토큰(`inactive` modifier): 출처 1 색인의 다른 프로파일 행, 출처 2 현재 unit 전역 심볼 이름 조회. 워커 뷰도 같은 규칙. "비활성 전처리 및 동작 흐리게 표시" 토글이 다시 동작한다
            - 결과: 코어 `inactiveRegionTokens(view, { otherProfiles, text, kindByName })`(출처 1 색인의 모든 프로파일 행, 출처 2 이름 조회, 전처리 줄·주석·문자열 제외, 비활성 범위 밖·기존 토큰 위치 제외)와 `kindsOfResolvedNames`. 색인 클라이언트 `unit(fileId, "all")`(모든 프로파일 행). 메인은 뷰를 받을 때 계산해 `inactiveTokens`로 저장하고 활성 토큰과 합쳐 인코딩한다. 이름 조회는 파일 자신의 해석된 이름 → 패키지 전역 심볼(검색 행) 순. 비활성 구간의 hover·정의 이동은 같은 순서로 색인의 모든 프로파일 행이 답한다. 테마의 `*.inactive`는 종류별 색조를 남긴 회색
            - 확인(브라우저): `LitForwardPass` 비활성 구간 토큰 `lit-default` 144개, 키워드 없음 179개. 토글을 켜면 93·95·106행 `inputData` 등이 회색(종류별 색조), 활성 97행은 원래 색. 회색 토큰 160개 모두 비활성 범위 안(밖 0). 비활성 93행 `tangentToWorld` hover → `Input.hlsl:55` 필드. 단위 테스트 추가
        - [x] ST5c 정확도 향상 모드(V3b-2e(2)) 삭제: 흐리기 토글 두 개만 남긴다
            - 결과: 설정 그룹 토글, `preciseBranchTrackingEnabled` 필드, 세션 저장 키·persist/resolve 함수, 적용 함수와 상태 문구, i18n 4개 파일 키 5개씩, CSS(`group-toggle`, `is-suspended`)를 지웠다. 분석 상태는 항상 정밀 경로(`"stale"`, `trackProgress: true`)로 둔다
            - 브라우저 확인: 그룹 토글 없음, 흐리기 토글 두 개가 켜고 꺼짐, LitForwardPass `lit-default` 223토큰·비활성 54줄·비활성 토큰 144 유지
        - 완료 기준: §3.11.8 "회귀 없음" 항목
    - [x] ST6 워크스페이스 진단을 파일 뷰에(§3.11.6): 진단 별도 요청과 캐시(`lastDiagnostics`) 삭제. 완료 기준: 편집 중 토큰·비활성 범위·진단이 같은 문서 버전
        - 결과: 워커 `fileView`가 워크스페이스 파일에 같은 unit의 진단(`diagnostics`)을 싣는다. 워커 `diagnostics` 메서드, 브리지 `workspaceDiagnostics`·`lastDiagnostics`를 지웠다. `ViewerV2AppliedFileView.diagnostics`에 저장하고, provider가 토큰을 넘기는 틱에 `applyDiagnosticMarkers`로 마커를 건다. 편집 화면이 아니거나 읽기 전용이면 마커를 비운다. 뷰가 현재 문서 버전이 아니면 이전 마커를 그대로 둔다
        - 확인(브라우저, 워크스페이스 `MyLib.hlsl`): 미선언 이름을 넣으면 같은 `file-view-loaded`(diagnostics 1)에서 `CORE_UNRESOLVED` 마커 1개, 되돌리면 0개. 진단 별도 요청 0건
        - 검사: `test:core` 54/54, `check:runtime`, `astro check` 0 errors
    - [x] ST7 마무리 점검(별도 커밋)과 §3.11.8 완료 기준 확인(고정 기준선, 성능, 범례, `check:file-view` 기본·`--profiles`), §3.11.10 삭제 목록 모두 체크
        - 한 프로파일·범례: 출처를 고르는 곳은 `resolveProfile().source`뿐이다(파일 뷰, 정의, hover, 참조, 아웃라인). provider legend는 코어 `SEMANTIC_LEGEND`를 그대로 쓴다
        - 한 번에 바뀐다: 프리셋을 한 번 바꾸면 `file-view-applied`가 한 번 나온다(`LitForwardPass`, `Lit.shader`에서 확인)
        - 출처 일관성: `check:file-view` 기본(462파일, 불일치 0), `--profiles`(6,637건, 불일치 0)
        - 고정 기준선: `lit-default` 223토큰·비활성 54줄, `baseline-none` 180토큰·67줄, F12 `OUTPUT_LIGHTMAP_UV` → `Lighting.hlsl:18`, hover `InitializeInputData` 정상. 비활성 구간 토큰과 토글은 ST5b, 워크스페이스 진단은 ST6에서 확인
        - 성능(`astro preview`, 첫 방문)
          - `LitForwardPass` 첫 뷰 396ms, 키워드 전환 57ms(색인)·58ms(분석, 워커 캐시)
          - `Lit.shader`(전체 패스) 새 키워드 조합 전환 462ms
          - 미달: `Lit.shader` 첫 뷰 806ms(목표 500ms). 워커 첫 패키지 적재가 포함된 값이다. §3.11.9 선택 개선으로 남긴다
        - 정리: 추적 필드 `source`가 추적기의 예약 이름이라 길이로 바뀌어 기록되던 것을 `viewSource`로 고쳤다
- [x] Phase 5 마무리 점검(리팩터링·정리·규약) — v2 삭제와 ST 뒤
    - 쓰이지 않는 코드(`tsc --noUnusedLocals`로 찾음): 코어 `predefinedFile`·`floatOf`·`scalarOfFirst`·`scanShaderStructure`의 `text`, 뷰어의 남은 import·도우미(`bumpHighlightAnalysisProgressCount`, `resetTransientHighlightAnalysisState`, `requireMountedModelLifecycleController`, `ViewerV2Diagnostic` 타입), 로딩 팝업 프리셋 `precise-navigation`과 CSS
    - 이름 정리: `syncIncludeGraphToWorker` → `refreshIncludeTargets`(워커로 보내지 않고 include 대상 맵만 만든다, 동기 함수)
    - Index 페이지 심볼 상태: v2 카운터(`projectChunkCount`·`projectReferenceCount`)와 실패 종류(`servedTreeMismatch`) 상태·문구 4개 언어를 지우고 Index v5 기준 문구로 바꿨다
    - 확인: `tsc --noUnusedLocals`에서 뷰어·코어 경고 0, `test:core` 54/54, `check:runtime`, `check:site`, `check:oracle`, `astro check` 0 errors. 브라우저: 기준선, 워크스페이스 편집·진단, Index 페이지 문구

### Phase 6. 프로파일 UI, 그래프·인덱스 재연결
- [x] 키워드 토글을 새 코어로(§3.9 2, 2026-11-25): 선택한 키워드를 모든 워커 요청에 실어 보낸다
  - 워크스페이스 파일은 그 키워드로 분석한다. `WorkspaceAnalyzer.analyze`에 호출별 `keywords`·`pass` 옵션을 추가했다
  - 키워드는 Pass가 선언한 것만 정의된다(Unity 규칙). 단독 `.hlsl`은 `#define K 1`
  - 패키지 파일의 비활성 범위
    - 색인 프로파일(키워드 없음)과 같으면 색인을 쓴다
    - 아니면 워커가 색인과 같은 문맥(호스트 Pass, 자기 Pass, 단독)에서 다시 분석한다(`packageInactive`)
    - v2 `getInactiveBranchRanges` 요청은 없어졌다
  - 실제 확인(`LitForwardPass.hlsl` 비활성 줄)
    - `baseline-none` 67(색인), `lit-default` 54, `lit-lightmapped` 51, `lit-forwardplus` 55
  - 바로잡은 것: 이전에는 `lit-default` 프리셋을 색인(키워드 없음)과 같다고 보고 67을 표시했다
  - 패키지 파일의 정의 이동·hover(2026-11-25): 키워드를 고르면 워커가 비활성 범위와 같은 문맥의 단위에서 답한다(`packageDefinition`·`packageHover`). 결과가 없으면 색인이 답한다. 키워드가 없으면 색인만 쓴다
    - 실제 확인: `LitForwardPass.hlsl:200`의 `OUTPUT_LIGHTMAP_UV`
      - `baseline-none`: F12·hover 모두 `Lighting.hlsl:18`(빈 매크로, 색인)
      - `lit-lightmapped`: F12·hover 모두 `Lighting.hlsl:13`(`LIGHTMAP_ON` 분기, 새 코어)
    - 참조 찾기는 아래 다중 프로파일 항목에서 키워드를 따르게 했다
- [x] 프로파일 여러 개(단독 토글) 분석과 `profileMask` 병합(Phase 4에서 넘어옴)
  - 측정(2026-11-25): 분석 단위 299개, 단독 토글 1,905개(단위당 최대 61), 서로 다른 키워드 180개, 분석 1회 약 37ms. 전부 분석하면 약 70초가 늘어 생성 5분 예산 안이다. 키워드가 180개라 마스크는 32비트 정수가 아니라 비트 문자열이 필요하다
  - 구현(`tools/build-index.mjs`)
    - 프로파일 비트: 0 = 키워드 없음, k = 키워드 k 하나(이름순, `manifest.profiles` 181개)
    - Pass 단위마다 기본 분석 1회와, 그 Pass가 선언한 키워드마다 단독 토글 분석 1회(1,905회)
    - 단위가 선언하지 않는 키워드의 프로파일은 기본과 같다고 본다
    - 일부 프로파일에만 있는 심볼·occurrence·교차 참조 행은 끝에 마스크 문자열을 단다
      - `"-1,7"` = 이 비트들을 뺀 모든 프로파일, `"+3"` = 이 비트들에서만
      - 마스크가 없으면 모든 프로파일
    - 같은 위치가 프로파일마다 다른 심볼을 가리키면 행을 따로 둔다. 같은 심볼 ID가 프로파일마다 다른 선언(#if 분기)일 수 있어 심볼 행은 ID와 위치로 구분한다
    - 파일 하나를 여러 Pass 단위가 포함한다. 단위가 토글하지 않는 키워드의 프로파일에서는 그 단위의 기본 결과가 그대로 들어간다
    - 자리(심볼 ID, occurrence 위치)마다 프로파일별로 먼저 찾은 행 하나만 남긴다(단일 프로파일 때와 같은 규칙). 비트 0 결과는 이전 색인과 같다. 다만 매크로 정의 행 29개는 이전에 나중 단위가 덮어썼던 것을 다른 심볼처럼 먼저 찾은 것으로 바꿨다
    - 비활성 범위는 비트 0의 것만 둔다(키워드를 고르면 워커가 다시 분석한다)
  - 색인 클라이언트(`IndexClient`)
    - `profileSelection(keywords)`: 고른 키워드의 비트 목록
    - `unit(fileId, selection)`: 그 선택의 행만 남긴 단위. 정의·참조·hover가 선택을 받는다. 기본은 비트 0
    - 키워드를 여럿 고르면 단독 토글들의 조합으로 근사한다(`rowInProfile`): 고른 키워드 중 하나라도 지우는 행은 빼고, 고른 키워드 중 하나로만 생기는 행은 넣는다. 키워드 하나면 정확하다
  - 화면(`index-v5-bridge.ts`): 참조 찾기와, 워커가 답하지 못할 때의 정의·hover가 고른 키워드의 프로파일을 쓴다
  - 심볼 페이지의 사용 횟수는 비트 0 행만 센다(이전과 같은 값)
  - 결과: 변형 행 16,672개. 색인 크기 19.6MB → 21.0MB(+7.4%). 생성 시간 약 17초 → 약 118초(5분 예산 안)
    - 효과 없는 토글(단위 파일에 키워드 이름이 없는 경우)을 건너뛰어 보았으나 줄어드는 것이 없어 넣지 않았다
  - 검사
    - `index-client.test.ts`: 마스크 규칙, `LitForwardPass.hlsl:200`의 `unity_LightmapST`가 `LIGHTMAP_ON`에서만 정의·참조된다
    - `check:index`: 중복 심볼 ID 규칙을 "프로파일마다"로 바꿨다
  - 실제 확인(빌드 결과, `UnityInput.hlsl:143`의 `unity_LightmapST`에서 Shift+F12)
    - `lit-default`: 참조 7개(`LitForwardPass.hlsl` 없음)
    - `lit-lightmapped`: 참조 15개(`LitForwardPass.hlsl`, `LitGBufferPass.hlsl`, `BakedLitForwardPass.hlsl`, SimpleLit Pass 등이 더해진다)
- [x] 키워드 목록·프리셋 점검과 구조 개선(2026-11-25 요청) — 결과: `docs/reviews/keyword-presets-2026-11-25.md`
  - 목록 범위: 유니티 설정에 필요한 키워드가 전부 있는지 확인한다. 기준은 패키지의 `#pragma multi_compile*`·`shader_feature*`가 선언한 키워드다. 목록에만 있고 선언되지 않은 이름(플랫폼 define `SHADER_API_*`·`UNITY_REVERSED_Z` 등)은 키워드와 구분한다
  - 프리셋 묶음: 각 프리셋이 대상 셰이더·Pass의 키워드 그룹과 맞는지 확인한다. 한 그룹에서 선택지를 둘 이상 켜면 안 된다(그룹당 하나, §3.9 V3). 대상 Pass가 선언하지 않는 키워드도 찾는다
  - 리팩터링: 키워드 선택과 프리셋 적용 로직(`highlight-macro-controls.ts`, `highlight-preprocess-ui-macros.ts`, `settings-highlight.ts`, `highlight-preprocess-controller.ts`)을 정리한다. 키워드 목록은 손으로 쓴 표 대신 색인의 키워드 그룹에서 만든다. 프리셋은 키워드 그룹 선택으로 표현하고 검사로 고정한다
  - 결과
    - 목록: 선언되지 않은 이름 20개(플랫폼 define 13개 포함)를 뺐다. 포그·SSR·SimpleLit·파티클 키워드를 더했다. 주요 셰이더 6개 전체 Pass의 키워드가 모두 목록에 있다
    - 프리셋: 같은 그룹 중복 3건(`_CLEARCOAT`+`_CLEARCOATMAP`, `_DBUFFER_MRT1~3`, Forward+의 `_ADDITIONAL_LIGHTS`)을 고쳤다. 대상 Pass가 선언하지 않는 키워드를 정리했다. 저장된 설정은 스키마 3으로 옮긴다
    - 구조: 색인 `keywords.json`(같이 켤 수 없는 키워드)을 추가했다. 토글은 같은 그룹의 다른 선택지를 끈다(`toggleKeyword`). "현재 셰이더 컨텍스트" 섹션은 새 코어(`keywordContext`)로 옮겼다(v2 `getMacroControlCatalog` 제거). `pnpm check:keywords`로 고정했다
- → 프로파일 UI와 키워드 선택 프리셋 이관(Phase 1에서 넘어옴, 기존 `highlight-macro-controls.ts`의 13종): 후순위 작업 "전처리(키워드) 우측 세로 패널 UI"로 옮겼다
  - 2026-11-25: 프리셋 정의 정리(그룹당 하나, 대상 Pass)는 끝났다. 남은 것은 Pass·키워드 그룹 선택 UI와 셰이더·Pass별 저장이다. UI는 후순위 "전처리 우측 세로 패널"로 구현한다
- [x] 인덱스(심볼 검색)·그래프 페이지를 v5 데이터로 재연결 — `e733e83d`. 인덱스는 v5 `search.json`(이름 기준 정렬 추가), 그래프는 뷰어의 v5 manifest(파일 목록·`includeGraph`)를 넘겨받는다
- [x] 패키지 파일 진단: v2 진단 대신 표시하지 않는다(2026-11-25). 패키지 파일은 Unity 원본이고 includer 없이 분석하면 "not defined" 거짓 오류만 나오며, 색인은 파일별 진단을 갖지 않는다. 실제 확인: 워크스페이스에서 F12로 연 `SpaceTransforms.hlsl`의 v2 거짓 오류(`_WorldSpaceCameraPos` 등) 0건. 패키지 파일 completion은 읽기 전용이라 범위 밖
- [x] Phase 6 마무리 점검(리팩터링·정리·규약)
  - 규칙 하나: 색인 프로파일 마스크의 만들기·읽기를 `index-client/chunk.ts`(`encodeProfileMask`, `rowInProfile`)에 모았다. 생성기, 색인 클라이언트, `check-index`, 심볼 페이지가 따로 갖던 구현을 지웠다
  - 프로토콜: 워커 머리 주석을 실제 메서드 목록(위치·파일 전체·패키지·`keywordContext`)으로 고쳤다. 아무도 보내지 않는 `"analyze"`를 지웠다
  - 중복: 브리지의 시맨틱 토큰 인코딩 두 벌을 `encodeForLegend` 하나로 합쳤다. 브리지 머리 설명을 지금 역할(패키지=색인+키워드 재분석, 워크스페이스=워커)로 고쳤다
  - 죽은 코드: `exclusiveConflicts`, `KeywordCatalog.has`, 고를 수 없게 된 `default-engine` 프리셋(정의, 타입, UI, 컨트롤러, i18n ko·en). 저장 설정 이전은 문자열 비교로 기본 프리셋에 옮긴다

### 우선 작업 NC: 컴파일되지 않는 코드 표시와 우클릭 정리 (2026-11-26 추가, §3.12)
단계마다 커밋 하나씩 한다. 단계마다 다음을 확인한다.
- `test:core`, `check:file-view`(기본, `--profiles`), `check:runtime`, `pnpm check`
- 브라우저 확인(`astro build` 뒤 `astro preview`)

- [x] NC0 우클릭 처리 정리(N3·N4): `monaco-editor-actions.ts`에서 오른쪽 버튼 mousedown 분기, `onContextMenu` 처리기, `syncCursorToPosition`을 지웠다(C4)
  - 확인 항목(앱 내 브라우저, 2026-11-26, 모두 통과)
    - 선택 후 우클릭 → 선택이 유지되고, Copy가 선택한 텍스트(`SVV2_LIGHTINGHELPERS_HLSL`)를 복사한다
    - 선택 밖 우클릭 → 커서가 그 위치(5:16)로 가고 메뉴가 열린다
    - Ctrl+클릭 정의 이동이 그대로 된다(`NormalizeNormalPerPixel` → `ShaderVariablesFunctions.hlsl:305`)
    - 호버가 떠 있을 때 우클릭 → 메뉴가 유지된다
    - `astro check` 0 errors, `check:runtime` 통과
  - [x] 메뉴가 사라지는 현상(N4): 사용자가 보고한 환경에서 NC0 뒤 메뉴가 유지됨을 확인했다(2026-11-26). 원인은 지운 `onContextMenu`의 포커스 이동으로 본다
- [x] NC1 꺼진 매크로 표시(N2, D19·D20)
  - [x] NC1a 코어
    - 키워드 심볼 `fileId#keyword:NAME@line`: 적용된 pragma 줄의 키워드 단어에 선언한다. 단축 pragma(`multi_compile_fog` 등)의 키워드는 지시어 단어에 두고 선언 출현은 만들지 않는다
    - 정의 없는 조건 사용(역할 `off`, 코드 7)의 이름 해석: 단위의 키워드 심볼 → 단위 자신의 `#define` → 정적 선언표(`profile/macro-declarations.ts`, 단위 파일의 선언을 먼저 고른다). 어디에도 없으면 미해결(흰색)로 둔다
    - 켜진 키워드(미리 정의된 매크로) 사용도 키워드 심볼로 해석한다(단위 → 선언표 → `<predefined>`)
    - 범례에 `disabled`(수식자 5번) 추가, `ROLE_CODE.off = 7`, hover 제목(`#pragma <지시어> NAME`, 바깥 `#define NAME(...)`)과 `off` 표시
    - 단위 테스트: 키워드 심볼, 단위 정의, 패키지 선언 위치, 모르는 이름은 미해결
    - `codeLines`를 `text/code-lines.ts`로 옮겨 파일 뷰와 선언표 스캔이 같이 쓴다
  - [x] NC1b 생성기·색인
    - 생성기가 패키지 전체 소스에서 선언표를 만들고(조건 지시어에 쓰인 이름만) `macro-declarations.json`(약 203KB)으로 저장한다. 생성기·워커·`check:file-view`가 같은 표를 쓴다
    - 매크로 출현 키에 역할을 넣고, 바깥 선언 심볼은 선언 파일의 심볼 행(전 프로파일)으로 저장한다
    - 결과: `check:file-view` 기본 files=462 mismatched=0, `--profiles` profileChecks=6637 mismatched=0, `check:index` deterministic=true errors=0, symbols=26124 occurrences=85665
  - [x] NC1c 뷰어
    - 테마 `macro.disabled`: 매크로 보라색을 흐린 `#8a6d88`. 흐리기 토글("비활성 전처리 및 동작 흐리게 표시")이 켜졌을 때만 적용하고, 꺼져 있으면 매크로 색이다
    - hover 문구 `hover.macroOff` 4개 언어, 브리지 `CoreHover.off`
    - 워커가 `macro-declarations.json`을 읽고, 불러오지 않은 파일의 선언 위치는 표의 줄·열로 돌려준다
    - 브라우저 확인(앱 내 브라우저, `LitForwardPass.hlsl`, `lit-default` 프리셋, 2026-11-26)
      - 꺼진 `DYNAMICLIGHTMAP_ON`·`USE_APV_PROBE_OCCLUSION`·`DEBUG_DISPLAY`·`_DETAIL`은 흐린 보라, 켜진 `_NORMALMAP`·정의된 `REQUIRES_WORLD_SPACE_POS_INTERPOLATOR`는 매크로 색
      - hover: `#define USE_APV_PROBE_OCCLUSION` · `ProbeVolume.hlsl:93` · "현재 프로파일에서 꺼짐(이 위치에서 정의되지 않음)." 켜진 `_NORMALMAP`은 `#pragma shader_feature_local _NORMALMAP` · `Lit.shader:123`, 꺼짐 문구 없음
      - F12: `USE_APV_PROBE_OCCLUSION` → `ProbeVolume.hlsl:93`
    - 참고(기존 동작): 페이지 마크업의 `data-semantic-inactive-dimming` 값이 저장된 흐리기 설정보다 우선해, 새로 고치면 토글이 꺼진 상태로 돌아온다. 설정 옵션 점검(후순위)에서 다룬다
- [x] NC2 버려진 매크로 인자(N1, S7)
  - [x] NC2a 코어
    - 전처리기 `PreprocessResult.droppedArgs`(`{fileId, start, end, macro}`): 소스에 쓰인 함수형 매크로 호출에서 본문이 쓰지 않는 파라미터의 인자. `#`·`##`·일반 사용을 모두 "쓴다"로 보고, 가변 인자는 `__VA_ARGS__`로 판단한다. 인자 토큰이 모두 호출 파일의 원본일 때만 기록한다. `#if` 식 안의 호출과 다른 전개 결과 안의 호출은 제외한다. 쓰는 인자 안의 호출(`F(G(a, b))`)은 인자를 전개할 때 기록된다
    - `FileView.inactiveSpans`(`{startLine, startCol, endLine, endCol, macro}`, 끝 제외, 정렬·중복 제거), `inactiveSpanAt`
    - `inactiveRegionTokens`가 범위 안에 온전히 들어간 단어에도 `inactive` 토큰을 만든다(다른 프로파일 행 → 이름 찾기 순서는 줄 단위와 같다)
    - 단위 테스트: 전처리기(빈 전개, 일부 파라미터만 쓰는 전개, 가변 인자, 중첩 매크로 본문 제외, `#x`, `#if` 제외, 쓰는 인자 안의 호출), 범위 토큰, 워크스페이스 파일의 프로파일별 범위
  - [x] NC2b 생성기·색인
    - unit에 기본 프로파일의 `inactiveSpans`(`[startLine, startCol, endLine, endCol, macro]`, 있을 때만)를 저장한다
    - `check:file-view`가 줄 범위와 함께 글자 범위도 비교한다
    - 결과: 글자 범위 235개(`UNITY_TRANSFER_INSTANCE_ID` 96, `OUTPUT_LIGHTMAP_UV` 27, `OUTPUT_SH4` 16, ...). `check:file-view` 기본 mismatched=0, `--profiles` profileChecks=6637 mismatched=0, `check:index` deterministic=true
  - [x] NC2c 뷰어
    - 글자 범위에 비활성 구간과 같은 장식(`shader-viewer-v2-inactive-branch-range`)을 단다. 줄 범위와 같이 "비활성 브랜치 구간 흐리게 표시" 토글을 따르고, 범위 안 토큰 색은 "비활성 전처리 및 동작 흐리게 표시" 토글을 따른다
    - hover 문구 `hover.droppedArg` 4개 언어. 심볼 hover가 있으면 그 아래에 붙고, 없으면 문구만 보여 준다
    - 브라우저 확인(앱 내 브라우저, `LitForwardPass.hlsl`, `lit-default`, 2026-11-26)
      - 204행 `output.probeOcclusion`만 흐리고(투명도 0.43), `output.vertexSH`는 그대로다. `output`은 비활성 변수 색, `probeOcclusion`은 비활성 필드 색(`#75879a`)
      - hover: "현재 프로파일에서 컴파일되지 않음: `OUTPUT_SH4`가 이 인자를 쓰지 않는다."
      - 두 흐리기 토글을 끄면 일반 색(`#9cdcfe`, 투명도 1)으로 돌아온다
    - 한계: `probeOcclusion`처럼 어느 단일 키워드 프로파일도 해석하지 못하는 이름은 색만 이름으로 찾고, hover·F12는 없다(§3.12.5)
- [x] NC3 마무리 점검(별도 커밋)
  - §3.12.4 완료 기준(앱 내 브라우저 `astro preview`, 2026-11-26)
    - 우클릭: NC0에서 확인했고, 사용자 환경 확인도 끝났다
    - `lit-default`: 204행 `output.probeOcclusion`이 흐리고 `output`·`probeOcclusion`에 `inactive` 토큰이 붙는다. 흐리기 토글을 끄면 일반 색으로 돌아온다(NC2c)
    - `baseline-none`
      - 87행 `_NORMALMAP`: `macro`+`disabled` 색(`#8a6d88`), hover "`#pragma shader_feature_local _NORMALMAP` · `Lit.shader:123` · 현재 프로파일에서 꺼짐", F12 → `Lit.shader:123` pragma 줄
      - 64행 `USE_APV_PROBE_OCCLUSION` F12 → `ProbeVolume.hlsl:93`(NC1c)
      - 어디에도 정의가 없는 이름은 흰색: 단위 테스트(`UNKNOWN_NAME`)로 확인한다. `LitForwardPass`의 조건 이름은 모두 키워드나 패키지 `#define`이다
    - 검사: `check:file-view` 기본(글자 범위 235개 포함)·`--profiles`(6,637건) 불일치 0, `check:index` 결정성, `test:core` 61개(N1·N2 단위 테스트 포함)
  - 마무리 점검에서 찾아 고친 것: 비활성 구간 안에 중첩된 조건 지시어(`LitForwardPass` 92·120·123·128·237행)의 매크로 이름이 흰색이었다. `inactiveRegionTokens`가 전처리기 줄을 모두 건너뛰었기 때문이다. 전처리기 줄에서도 다른 프로파일의 매크로 행은 쓰도록 고쳤다(이름 찾기는 계속 건너뛴다). 이제 `inactive` 매크로 색이다(C1). `baseline-none`의 비활성 구간 토큰이 198→205개가 됐다
  - 고정 기준선(§3.11.7 갱신)
    - `lit-default` 254토큰·비활성 54줄·글자 범위 11개, `baseline-none` 217토큰·67줄. 줄별 대조(`inputData` 색과 장식)에서 93·95·106·114행 색, 97·104·108·111·112행 흐림이 맞는다
    - 255행 `inputData`는 줄은 활성이지만 `SETUP_DEBUG_TEXTURE_DATA`가 버리는 인자라 흐리다(NC2의 새 동작)
    - 비활성 121·124·129·148행의 `inputData`는 색이 없다(NC 전과 같다). 두 키워드가 함께 켜져야 활성인 구간이라 단일 키워드 프로파일 행이 없고, `inputData`는 파일 안에서 파라미터와 지역 변수로 종류가 갈려 이름 찾기에서도 빠진다(§3.11.9 한계)
    - F12 `OUTPUT_LIGHTMAP_UV` → `Lighting.hlsl:18`, hover `InitializeInputData` 정상, 워크스페이스 `WorkspaceCheck.shader` 22토큰(그대로)
    - 프리셋을 한 번 바꾸면 `file-view-applied`가 한 번 나온다
  - 성능(`astro preview`)
    - `LitForwardPass` 첫 뷰 32ms(색인), `lit-default` 첫 분석 251ms, 이후 전환 24~26ms
    - `Lit.shader` 첫 뷰 751ms(이전 806ms, 목표 500ms 미달은 §3.11.9 그대로), 새 키워드 조합 전환 333ms(목표 600ms 이내)
  - 정리
    - 이름: `MacroSymbol.keyword` → `directive`(키워드 이름이 아니라 pragma 지시어를 담는다. `MacroDeclaration.directive`와 맞춘다). 색인 결과는 바이트까지 같다
    - 파일 뷰를 설명하는 주석(코어, 워커, 컨트롤러)에 글자 범위를 넣었다
    - `tsc --noUnusedLocals`: 코어·뷰어 경고 0
  - 관찰(고치지 않음): 포함 가드 `#ifndef X_INCLUDED`의 `X`도 "꺼짐"으로 칠해진다. 그 줄에서는 실제로 정의되지 않았으므로 규칙대로다
- [x] NC4 다른 매크로를 거쳐 버려지는 인자(G1, §3.12.6)
  - 코어
    - 전처리기: `PPToken.origin`(본문 토큰은 매크로 이름 토큰의 출처), 원본 호출 인자 후보, 전개 뒤 판정(`collectDroppedArgs`)
    - `DroppedArg.definition`(호출 시점의 정의)
    - `InactiveSpan`에 `definition`·`emptyBody`·`otherLines`, 색인 행 변환 `inactiveSpanRow`, 생성 `inactiveSpanOf`
  - 테스트: 중첩 매크로(`OUTER(x) → INNER(x)`), 인자 순서 바꾸기(`PICK`), 매크로 이름 인자(`APPLY(EMPTY, x)`), `#`·`##`를 거친 인자, 버려진 인자 안의 호출 하나로 합치기, 먼저 펼쳐진 객체형 매크로(`OUTER(ONE)`), 워크스페이스 파일의 정의 위치·다른 정의 줄
  - 결과
    - 글자 범위 235→560개. 늘어난 325개는 모두 `UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX` 128, `UNITY_SETUP_INSTANCE_ID` 122, `UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO` 75다. 다른 매크로의 수는 그대로다
    - `LitForwardPass`(색인, 기본 프로파일): 164·166·233·234행이 새로 잡힌다
    - `check:file-view` 기본·`--profiles`(6,637건) 불일치 0, `check:index` 결정성, `test:core` 62개
  - 성능: 재분석 중앙값 60→62~63ms(Node, `Lit.shader`, 40회). 출력 토큰 전체가 아니라 후보 토큰 위치만 기록해서 66ms에서 줄였다
  - 브라우저 확인(앱 내 브라우저, `LitForwardPass.hlsl`, `lit-default`, 2026-11-26)
    - 글자 범위 11→15개: 164행 `input`, 166행 `output`, 233행 `input`, 234행 `input`이 새로 흐리다. 이 패스 문맥에서는 인스턴싱이 켜지지 않으므로(`UNITY_TRANSFER_INSTANCE_ID`가 빈 본문인 것과 같은 이유) 맞다
    - 토큰 254개, 비활성 54줄은 그대로다(§3.11.7 기준선 갱신)
- [x] NC5 평가하지 않은 조건의 이름(G2, §3.12.6)
  - 전처리기 `handleDirective`
    - 이미 선택된 가지 바로 뒤의 `#elif` 줄: 식별자(`defined` 제외)를 그 시점의 정의로 기록한다
    - 평가한 `#elifdef`·`#elifndef`: 이름을 기록한다
    - 그다음 `#elif`와 비활성 부모 안의 `#if`는 비활성 구간 안이므로 기록하지 않는다(NC3의 다른 프로파일 행)
  - 테스트: 전처리기(선택된 가지 뒤 `#elif`, 그다음 `#elif`, `#elifdef`, 비활성 부모), 워크스페이스 `.shader`의 `#elif defined(_FOO)`가 `macro`+`disabled` 토큰과 "꺼짐" hover를 갖는다
  - 결과
    - 색인 occurrence 85,665→85,678, 기본 프로파일 토큰 76,744→76,748(`HDROutput.hlsl:621`, `GaussianDepthOfField.shader:43`, `SurfaceType.hlsl:12`, `Core.hlsl:40`)
    - `check:file-view` 기본·`--profiles` 불일치 0, `check:index` 결정성, `test:core` 64개
    - `LitForwardPass` 105행 `MAIN_LIGHT_CALCULATE_SHADOWS`: `_MAIN_LIGHT_SHADOWS`·`_MAIN_LIGHT_SHADOWS_SCREEN` 프로파일에서도 행이 생겼다(앞 가지가 선택되는 프로파일)
  - 브라우저 확인(앱 내 브라우저, 2026-11-26)
    - `SurfaceType.hlsl` 12행 `#elif defined(_Surface)`의 `_Surface`가 11행과 같은 매크로 색이다. hover는 `#define _Surface _SURFACE_TYPE_TRANSPARENT` · `SurfaceType.hlsl:11`이다
    - `LitForwardPass` `lit-default` 토큰 254개, 비활성 54줄은 그대로다
- [x] NC6 버려진 인자 hover에 효력 있는 정의(F1, §3.12.6)
  - 뷰어 hover: 글자 범위의 `definition`·`emptyBody`·`otherLines`(NC4)로 문구를 만든다
    - 문구 키 4개(4개 언어): `hover.droppedArg`(정의 위치 포함), `hover.droppedArgPlain`(정의 파일을 모를 때), `hover.droppedArgEmpty`, `hover.droppedArgOthers`
  - 브라우저 확인(앱 내 브라우저, `LitForwardPass.hlsl`, 2026-11-26)
    - `lit-default` 200행 `unity_LightmapST`: "현재 프로파일에서 컴파일되지 않음: 이 인자는 `OUTPUT_LIGHTMAP_UV`를 펼친 결과에 남지 않는다(효력 있는 정의: `<URP>/ShaderLibrary/Lighting.hlsl:18`). 그 정의의 본문은 비어 있다. 같은 파일의 다른 정의(13행)는 이 호출에 쓰이지 않는다." 사용자 질문의 답이 hover에 그대로 나온다
    - 164행 `input`: `UNITY_SETUP_INSTANCE_ID`, 효력 있는 정의 `UnityInstancing.hlsl:250`, 다른 정의 248·281행
    - `Lit + Lightmaps`(`LIGHTMAP_ON`): 200행 글자 범위가 사라지고, 204행 `OUTPUT_SH4`의 인자 다섯 개가 모두 흐리다. hover는 효력 있는 정의 `Lighting.hlsl:14`(본문 비어 있음), 다른 정의 20·22행이다
  - 검사: `pnpm check` 0 errors, `check:runtime` ok

### 우선 작업 PA: 분석 파싱 결함 (2026-11-26 추가, §3.13)
단계마다 커밋 하나씩 한다. 단계마다 다음을 확인한다.
- `build:index --parse-errors`(위치·분석 수 감소)
- `test:core`, `check:file-view`(기본, `--profiles`), `check:index`

- [x] PA0 익명 struct cbuffer 멤버, 오류 복구가 감싸는 블록의 `}`를 남김, 익명 struct 필드 해석, 생성기 파싱 오류 보고(`--parse-errors`)
  - 템플릿 0번 .hlsl(`INSTANCING_ON`): 오류 606 → 0, 토큰 1 → 37. 브라우저에서 struct·파라미터·필드 하이라이트, `surface.` 필드 자동완성, 진단 0 확인
  - 패키지: 파싱 오류가 있는 분석 456개(45곳) → 429개(44곳)
  - `test:core` 57/57, `check:file-view --profiles` 6,637건 불일치 0, `check:index` 결정성, `check:oracle`, `check:runtime`, `astro check` 0 errors
- [x] PA1 내장 `.hlsl` 헤더 펼치기(`ShaderApiReflectionSupport.hlsl`, 289개 분석)
  - 원인 정정: 해석기는 이미 `<BUILTIN>`을 마지막 include 경로로 찾았다. 문제는 내장 파일이 모두 연결 전용이라 본문을 펼치지 않아 `UNITY_EXPORT_REFLECTION`이 정의되지 않은 것이다
  - 수정: 전처리기가 펼치지 않는 대상을 `isUnexpandedIncludeFileId`(내장 파일 가운데 `.hlsl`이 아닌 것)로 좁혔다. 내장 `.cginc`는 그대로 연결 전용이다. 색인은 내장 `.hlsl`도 계속 분석하지 않는다(파일 목록·소스만). 런타임은 색인 `sources/`에서 그 소스를 받는다
  - 결과: 파싱 오류가 있는 분석 429개(44곳) → 146개(43곳). `GBufferOutput.hlsl:11`은 63 → 69개가 됐다(앞 오류에 가려졌던 분석이 드러남)
  - 테스트: 내장 `.hlsl` 헤더를 펼쳐 `UNITY_EXPORT_REFLECTION`이 사라진다(`.cginc` 연결 전용 테스트는 그대로)
  - 검사: `test:core` 65개, `check:file-view` 기본·`--profiles`(6,637건) 불일치 0(기본 토큰 76,748 → 76,798), `check:index` 결정성, `check:runtime`, `astro check` 0 errors
  - 브라우저 확인: `ParticlesInstancing.hlsl` 74행 `UNITY_EXPORT_REFLECTION`이 매크로 색, 75행 `TransformParticleMesh`가 함수 색
- [x] PA2 네임스페이스로 한정된 타입의 지역 선언(`SphericalHarmonics::ScalarL2 x;`, 약 33개 분석)
  - 파서 `startsType`: `N::T`에서 마지막 이름이 타입이면 타입으로 시작한다고 본다(지역 선언, 캐스트 `(N::T)0`). 네임스페이스는 unit에 펼쳐지므로 마지막 이름으로 판단한다
  - 바인더 `lookup`: `N::x`를 `x`로 찾는다. 한정 이름의 타입·함수 호출·필드가 해석된다
  - 테스트: 한정 타입 지역 선언과 캐스트, 한정 함수 호출, 필드 접근(수정 전 실패 확인)
  - 결과: 파싱 오류가 있는 분석 146개 → 122개. `SurfaceCache/Common.hlsl:144`, `PathTracingCommon.hlsl:191`, `PathTracingMaterials.hlsl:31`이 사라졌다. 색인 occurrence 85,734 → 86,991(앞 오류에 가려졌던 선언이 살아남)
  - 남은 `UnifiedRT::` 위치(`TraceRayPathTracing.hlsl:11`, `ComputeRaygenShader.hlsl:13`, `HardwareRaygenShader.hlsl:6` 등)와 새로 드러난 `Estimation.hlsl:30`, `PunctualLightSampling.hlsl:11`, `LightSampling.hlsl:1023` 등은 단독 분석 문맥 부족이다. 쓰는 매크로·타입을 그 파일이 include하지 않는다(PA6)
  - 검사: `test:core` 66개, `check:file-view` 기본·`--profiles`(6,637건) 불일치 0(기본 토큰 76,798 → 78,055), `check:index` 결정성(22,432,626바이트), `check:runtime`, `astro check` 0 errors
- [x] PA3 `##`와 매크로 인자(`GBufferOutput.hlsl:11`, 69개 분석)
  - FXC 확인(`fxc -P`): FXC는 `#`·`##` 피연산자 인자를 먼저 펼친다. `STR(TWO)` → `"2"`, `CAT(TWO,TWO)` → `22`, `DECL_SV_TARGET(GBUFFER_IDX_AFTER(3))` → `SV_Target4`. 표준 C와 DXC는 펼치지 않는다
  - 결정: Unity D3D 기본인 FXC에 맞춘다. `substitute`가 `#`·`##` 피연산자로 펼친 인자를 쓴다(`operand`). 원래 인자 토큰은 출력에 닿은 것으로 표시한다(버려진 인자 판정 유지)
  - 한계: `#pragma use_dxc` 패스도 FXC 방식으로 펼친다. 패키지에는 `use_dxc` 패스가 없다(`never_use_dxc metal` 2곳뿐). 워크스페이스 셰이더가 `use_dxc`를 쓰면 차이가 날 수 있다
  - 테스트: FXC `-P` 출력과 같은 텍스트(수정 전 실패 확인)
  - 결과: 파싱 오류가 있는 분석 122개 → 53개. `GBufferOutput.hlsl:11`이 사라졌다. occurrence 86,991 → 87,007
  - 검사: `test:core` 67개, `check:oracle` 기준 통과, `check:file-view` 기본·`--profiles`(6,637건) 불일치 0(기본 토큰 78,055 → 78,061), `check:index` 결정성(22,433,266바이트), `check:runtime`, `astro check` 0 errors
- [x] PA4 BOM 건너뛰기(`Vrs*.hlsl`)
  - 렉서가 파일 맨 앞의 U+FEFF를 토큰으로 만들지 않는다. 오프셋은 그대로라 위치 매핑이 바뀌지 않고, 첫 줄 지시문은 그대로 줄의 시작이다
  - 테스트: BOM 뒤 `#define`이 지시문으로 처리된다(수정 전 실패 확인)
  - 결과: 파싱 오류가 있는 분석 53개 → 47개(`Vrs*.hlsl:1` 4곳 6개 사라짐). occurrence 87,007 → 87,015
  - 검사: `test:core` 68개, `check:file-view` 기본·`--profiles`(6,637건) 불일치 0(기본 토큰 78,061 → 78,069), `check:index` 결정성(22,433,734바이트), `check:runtime`, `astro check` 0 errors
- [x] PA5 내장 `.cginc`를 펼치고 CGPROGRAM 패스에 Unity의 자동 include를 넣는다(`FallbackShader.shader:18` 등 3개 셰이더, 5개 분석. 사용자 결정 2026-11-26: 정확성과 동작 일관성)
  - 원인: 내장 `.cginc`가 연결 전용이라 본문을 펼치지 않아 `UNITY_VERTEX_INPUT_INSTANCE_ID` 같은 매크로가 정의되지 않았다
  - 확인: `UnityShaderCompiler.exe`가 CGPROGRAM 앞에 `HLSLSupport.cginc`·`UnityShaderVariables.cginc`·`UnityShaderUtilities.cginc` include를 넣는다(실행 파일의 문자열, 오라클의 `unknownPaths`에도 같은 세 파일). HLSLPROGRAM에는 넣지 않는다
  - 수정
    - 전처리기가 `<BUILTIN>` 파일을 모두 펼친다. `IncludeRecord.linkOnly`, `isLinkOnlyInclude` 옵션, `isUnexpandedIncludeFileId`를 지웠다. 색인은 `<BUILTIN>` 파일을 계속 단독 분석하지 않고 진입 페이지도 없다(`isLinkOnlyIncludeFileId`)
    - `passSegments`: CGPROGRAM 패스 앞에 자동 include 세 줄짜리 가상 파일(`<unity>/CGProgramPrologue.hlsl`)을 둔다. `#pragma instancing_options`에 따라 Unity가 그 사이에 넣는 define은 다루지 않는다
    - 워커 진단: CGPROGRAM 패스와 내장 include를 쓰는 unit도 `CORE_UNRESOLVED`·`CORE_PARSE`를 보인다(제외 조건 삭제)
    - `check:core-preprocess`: 연결 전용 unit 분류 집계를 지웠다
  - 패키지 CG 셰이더는 6개이고 CGINCLUDE·HLSLINCLUDE를 섞어 쓰는 곳은 없다. include 블록을 언어별로 나누는 규칙은 넣지 않았다
  - 테스트: 내장 `.cginc`가 펼쳐진다(이전 연결 전용 테스트를 바꿈), CGPROGRAM 패스에만 자동 include가 들어간다
  - 결과: 파싱 오류가 있는 분석 47개 → 42개. 패스 unit(`.shader` 패스)의 파싱 오류 0. `check:core-preprocess` 패스 unit 미해석 참조 7개(0.0004%, Phase 3 측정은 0.007%), 호출 미해석 0.002%(Phase 3 측정 0.014%), 모호 0.166%(Phase 3 측정과 같음)
  - 검사: `test:core` 69개, `check:oracle` 기준 통과, `check:file-view` 기본·`--profiles`(6,637건) 불일치 0(기본 토큰 78,069 → 78,151, 버려진 인자 560 → 564), `check:index` 결정성(22,450,096바이트), `check:runtime`, `astro check` 0 errors, 빌드 2,946페이지
  - 브라우저 확인: `FallbackShader.shader` 17행 `UNITY_VERTEX_INPUT_INSTANCE_ID` hover → `<BUILTIN>/UnityInstancing.cginc:104` 매크로, 30행 `UnityObjectToClipPos(v.vertex)` → `float4 UnityObjectToClipPos(float4)` `<BUILTIN>/UnityShaderUtilities.cginc:53`, 진단 표시 0
- [x] PA6 다시 측정하고 문맥 부족 목록 확정. 패스 unit의 오류가 0이 되면 생성기가 패스 unit 오류를 실패로 처리
  - 남은 42개 분석(37곳)은 모두 단독 분석 파일이다. 패스 unit(`.shader` 패스)과 그 호스트로 분석하는 헤더에는 오류가 없다
  - 하나씩 확인한 결과 모두 그 파일이 쓰는 이름을 그 파일이 include하지 않는 문맥 부족이다. 파서 결함이 아니므로 고치지 않고, 워크스페이스 진단도 숨기지 않는다
    - `real`·`real3` 등(Common.hlsl 미포함): `CommonLighting.hlsl:21`, `AreaLighting.hlsl:14`, `CommonShadow.hlsl:8`, `NormalSurfaceGradient.hlsl:33`, `PerPixelDisplacement.hlsl:27`, `Refraction.hlsl:26`, `SixWayLighting.hlsl:11`, `Tessellation.hlsl:7`, `Packing.hlsl:28`, `SampleUVMappingInternal.hlsl:7`, `SampleUVMappingNormalInternal.hlsl:1`
    - `CBUFFER_START`·`TEXTURE2D`·`SAMPLER` 매크로(API 헤더 미포함): `*.cs.hlsl:9` 6곳, `STP.cs.hlsl:14`, `ShaderDebugPrint.hlsl:35`, `GlobalSamplers.hlsl:7`, `TerrainTextureNode.hlsl:3`
    - 다른 헤더의 타입·매크로(`UnifiedRT::`, `SurfaceData`, `BvhNode`, `GroupBallot`, `STP_STATIC`, `UNIFIED_RT_DECLARE_ACCEL_STRUCT` 등): `TraceRayPathTracing.hlsl:11`, `ComputeRaygenShader.hlsl:13`, `HardwareRaygenShader.hlsl:6`, `TerrainRayMarching.hlsl:84`, `LightSampling.hlsl:1023`, `PathTracing.hlsl:19`, `Estimation.hlsl:30`, `PunctualLightSampling.hlsl:11`, `bvh2il.hlsl:215`, `RayQuerySoftware.hlsl:261`, `ThreadingEmuImpl.hlsl:271`, `ThreadingSM6Impl.hlsl:154`, `Stp.hlsl:988`, `VFXLitPixelOutput.hlsl:42`
    - `IrradianceCompression.hlsl:21`: `UNITY_UNROLL`이 없다. 상대 include `"Common.hlsl"`이 `SurfaceCache/Common.hlsl`로 해석되기 때문이다(Unity도 같다)
    - `GraniteShaderLibBase.hlsl:452`: `gra_Float2`가 플랫폼 조건(`GRA_HLSL_5` 등) 안에서만 정의된다
  - 생성기(`tools/build-index.mjs`): 패스 unit 분석(키워드 프로파일 포함)의 파싱 오류는 빌드를 실패시킨다(종료 코드 1, 위치와 분석 이름 출력, `current.json`을 쓰지 않음). 단독 분석 파일은 지금처럼 경고만 낸다
  - 확인: `FallbackShader.shader`에 일부러 구문 오류를 넣으면 `build:index`가 종료 코드 1과 위치를 낸다(확인 후 되돌림). 실제 패키지로는 통과
  - 검사: `build:index` 종료 코드 0(경고: 단독 분석 42개·37곳), 색인 바이트 그대로(22,450,096), `check:index` 결정성, `check:runtime`, `astro check` 0 errors

- [x] PA 마무리 점검: 내장 include 설명을 고친다(`docs/guides/UNITY_PACKAGE_UPDATE.md`의 `<BUILTIN>` 절, 워커 주석). 연결 전용 개념은 전처리기에서 지웠고(PA5) 색인의 `link-only` 문맥만 남는다. 합성 파일 `<unity>/CGProgramPrologue.hlsl`은 기존 `<unity>/DynamicBranchKeywords.hlsl`처럼 따로 다루는 곳이 없다

### Phase 7. 검색 노출
- [x] 파일별 진입 페이지를 모든 패키지 파일로 확장(v5에만 있는 169개 추가, 원본은 v5 `sources/`) — `8462e28e`. 빌드 489 페이지, `check:site` 통과(sitemap URL 484개)
- [x] 심볼 페이지 데이터(`src/lib/symbol-pages.mjs`의 `buildSymbolPages`) — `dac16ab8`. v5 출력(search 행·manifest·xref)만 읽어 이름당 한 페이지: 정의마다 시그니처·파일·줄·파일 페이지 경로, 사용 횟수·사용 파일 수. thin 페이지 제외(함수·struct·매크로만, include guard 제외, 사용처 1개 이상). 현재 2,201개(함수 1,115·매크로 941·struct 149), 62ms. 배포 파일 2,622 + 2,201 ≈ 4,800으로 Cloudflare 한도(20,000) 안
- [x] 심볼 페이지 `/symbol/<name>/` — `0ed2c838`. 2,201개. IDE가 첫 정의 파일을 정의 줄에서 연다(앱 루트의 `data-initial-line/col`, `?line=` 딥링크가 있으면 그쪽 우선). 아래 띠 패널에 보이는 H1(심볼 이름)·종류·패키지·첫 시그니처·사용 횟수, 펼치면 정의마다 시그니처와 정의 줄 링크(파일 페이지 `?line=&col=`). 구조화 데이터 `SoftwareSourceCode`(HLSL, Unity 6000.6) + `BreadcrumbList`(홈 → IDE → 정의 파일 → 심볼). 경로 정책 `ide-symbol`, 언어 대체 링크 없는 경로는 `singleLocale` 한 필드로 표시(sitemap 설정·SEO 검사에 흩어진 조건 정리). `check:site` 통과(sitemap URL 2,685개, 빌드 2,690페이지). 실제 확인: `GetMainLight` → `RealtimeLights.hlsl:100:7`, URL 유지, 4번째 오버로드 링크 → `:141:7`. `InputData`(struct) → `Input.hlsl:43`, `TRANSFORM_TEX`(매크로) → `Macros.hlsl`의 `#define` 줄. 1280px·375px에서 가로 넘침 없음
- [x] `/symbols/` 허브와 내부 링크 — `b06ff2f5`. A–Z 목록(링크 2,201개, `CollectionPage`+`ItemList`, 경로 정책 `ide-symbol-index`, sitemap 포함). 심볼 패널에 사용이 많은 파일 상위 12개 링크와 `/symbols/` 링크, 파일 패널에 그 파일이 정의하는 심볼 페이지 링크, IDE 셸 지원 링크에 심볼 색인 추가. 목록 페이지 CSS를 `styles/source-index.css`로 분리해 `/ide/files/`와 공유, SEO 검사의 목록 페이지 규칙을 `checkHubPage` 하나로 통합. `check:site` 통과(빌드 2,691페이지, sitemap 2,686개), `check:runtime` 13개 통과. 실제 확인: `/symbols/` 링크 2,201개·가로 넘침 없음, `RealtimeLights.hlsl` 파일 페이지 심볼 링크 12개, `GetMainLight` 사용 파일 링크
- [x] Phase 7 중간 정리 — `b0810b12`. v5 색인 읽기를 `src/lib/index-v5.mjs`의 `readIndexV5` 하나로 통합(사이트 페이지 2곳·SEO 검사의 중복 제거), 두 진입 패널이 공유하는 링크 목록 클래스를 `shader-entry-links`로 중립화, SEO 검사의 죽은 코드 제거. 앞서 같은 흐름으로 언어 대체 링크 조건을 `singleLocale` 한 필드로, 목록 페이지 검사를 `checkHubPage` 하나로, 패키지 경로 표를 `PACKAGE_SOURCE_DIRS` 하나로 합쳤다
- [x] 새 파일 경로 `/urp/...`·`/core/...`, 폴더 목록 페이지(§3.10 3) — `09ff34f2`
  - 경로: `PACKAGE_ROUTE_SEGMENTS`(`<URP>`→`/urp/`, `<CORE>`→`/core/`, `<URP_CONFIG>`→`/urp-config/`) 한 표에서 파일·폴더 경로를 만든다. 파일 463개, 폴더 목록 페이지 66개. `/ide/files/`는 전체 파일 허브로 남는다
  - 301: 하위 호환은 깨도 된다(사용자 결정). 검색 결과에 이미 있는 URL만 잇는다. `book/public/_redirects`에 예전 코드 페이지 `/generated/:version/code/URP|CORE/*` 2개(§3.10 9 G1). 옛 `/ide/files/<패키지>/**`는 검색 결과에서 찾지 못해 301 없이 버린다. SEO 검사가 규칙 존재를 확인한다. 로컬 미리보기는 `_redirects`를 무시하므로 실제 301은 배포 뒤에 확인한다
  - BreadcrumbList와 파일 패널의 경로 표시: 패키지 → 폴더 → 파일(→ 심볼), 폴더마다 링크
  - 목록 페이지 디자인(사용자 지적 "디자인 일관성"): 폴더 페이지·`/ide/files/`·`/symbols/`가 같은 셸(`SourceIndexLayout`)을 쓴다. IDE의 어두운 색, 상단 바(Files·Symbols·Open IDE), 경로 막대, 파일 브라우저 표(아이콘·이름·종류·줄 수·심볼 수, 행 전체가 링크). `/ide/files/`는 폴더별 묶음, `/symbols/`는 글자별 묶음에 종류·정의 파일·사용 횟수
  - 파일 페이지 제목·설명에 패키지·버전·폴더(§3.10 9 G2)
  - SEO 검사: 폴더 경로의 sitemap 포함, 폴더 페이지의 하위 폴더·파일 링크 수, 301 규칙. `check:site` 통과, 실제 확인: 폴더·허브 3종 1280px·375px 가로 넘침 없음, 파일 페이지가 새 경로에서 IDE로 열리고 URL·canonical 유지
- [x] 시작 시 URL을 `/?file=` 쿼리로 바꾸는 동작 제거(§3.10 S4). 확인된 증상: 파일 페이지에서 다른 파일로 이동하면 URL이 `/?line=17&col=11&file=<다른 파일>`이 되어, 이전 파일의 줄·열이 남는다 — `cba4ad63`
  - 2026-11-26: 코드 페이지에서 패키지·빌트인 파일이 활성화되면 URL이 그 파일의 진입 페이지 경로(`/urp/ShaderLibrary/Lighting.hlsl/`)가 된다. `?file=`는 쓰지 않는다. 다시 열거나 공유해도 같은 파일 페이지(canonical)로 간다
  - 예외: 진입 페이지는 기본 로캘(ko)에만 있으므로 다른 로캘(`/en/` 등)과 워크스페이스 파일(페이지 없음)은 `<코드 페이지>?file=`를 유지한다. 예전 `/?file=` 딥링크는 계속 열리고, 열린 뒤 파일 경로로 바뀐다
  - `line`/`col`은 URL이 가리키던 파일(경로의 파일, `?file=`, 심볼 페이지의 정의 파일)과 활성 파일이 다를 때만 지운다. 다른 작업 페이지(Index 등)로 갔다가 돌아오면 다시 파일 경로가 된다(`syncActivePageRoutePath`가 활성 파일의 경로를 유지)
  - 실제 확인: 심볼 페이지 `/symbol/GetMainLight/` 유지 → 탐색기에서 다른 파일 → `/builtin/AutoLight.cginc/`. Index → `/ide/index/`, 다시 코드 → `/builtin/AutoLight.cginc/`. 새로고침하면 같은 파일. `/?file=<URP>/ShaderLibrary/Lighting.hlsl&line=120&col=5` → `/urp/ShaderLibrary/Lighting.hlsl/?line=120&col=5`. `/en/?file=…`는 그대로. `check:runtime` 통과(fixture 실행기가 `ide-file-routes.mjs`도 복사)
  - 알려진 한계: 다른 파일로 옮겨도 문서 제목(`<title>`)은 처음 연 페이지의 것이다. 새로고침하면 맞는 제목이 된다
  - 2026-11-25: 확인된 증상 두 가지는 고쳤다(쿼리 방식 자체는 남음)
    - 다른 파일이 활성화되면 URL의 `line`/`col`을 지운다(`syncActiveFileQueryParam`). 실제 확인: `Lighting.hlsl` 파일 페이지 `?line=336`에서 F12 → `/?file=<URP>/ShaderLibrary/RealtimeLights.hlsl`, 줄·열 없음. `/?file=…&line=336` 딥링크는 그대로 유지된다
    - Graph 페이지의 `?file=`가 루트를 정한다(저장된 루트보다 우선)
- [x] 심볼 페이지 보강(§3.10 4): 정의 코드 정적 렌더링, 매크로 전개·struct 필드 표, 문서 주석 추출, 핵심 함수 설명(사람 검수) — `ccb09840`으로 자동 부분 완료. 설명 글 작성만 사람 작업으로 남았다(아래)
  - [x] 정의 코드 정적 렌더링 — `34cdbbcc`. 정의마다 원문(`definitionCode`, symbol-pages.mjs): 매크로는 `\` 이어지는 줄까지, 함수·struct는 본문을 닫는 `}`까지(선언만 있으면 `;`까지), 최대 60줄(넘으면 `// ...`). 심볼 패널의 정의 줄 아래 `<pre><code>`(`data-ide-symbol-definition-code`). 크롤러와 사용자가 같은 코드를 본다. 실제 확인: `GetMainLight` 4개 정의 코드, `TRANSFORM_TEX` 매크로 2개, 패널 전체 폭. `check:site` 통과
  - [x] 문서 주석 추출 — `03be4c60`. 정의 바로 위의 `//` 줄들 또는 `/* */` 블록을 평문으로(`definitionDocComment`, symbol-pages.mjs). 구분선(`////`, `// ----`)과 빈 주석 줄은 버린다. 정의 코드 위에 `<p>`(`data-ide-symbol-definition-doc`). 실제 확인: `SafeNormalize` "Normalize that account for vectors with zero length", `UnpackNormal` Built-in 정의의 Deprecated 안내. `check:site` 통과
  - [x] struct 필드 표 — `f184aa43`. 정의 코드 본문 최상위의 `type name[n] : SEMANTIC;` 줄(`structFields`, symbol-pages.mjs). 매크로 줄·`#if` 줄은 건너뛴다(정의 코드에는 남는다). Type·Field·Semantic 표(`data-ide-symbol-definition-fields`). struct 페이지 202개 중 200개에 필드 표. 실제 확인: `BRDFData` 10필드, 페이지 가로 넘침 없음. `check:site` 통과
  - [x] 매크로 전개 — `ccb09840`. 정의 파일을 색인과 같은 단독 문맥(`standaloneSegments`, d3d fragment, 키워드 없음)으로 전처리하고, 뒤에 매크로를 자기 매개변수 이름으로 부르는 줄을 붙여 펼친다(`src/lib/macro-expansion.mjs`, 파일당 전처리 2번, 전체 약 3초). 파일 끝에서 유효한 정의(같은 파일의 여러 `#define` 중 줄이 맞는 것)에만 붙이고, 펼친 결과가 본문과 같거나 이 문맥에서 정의되지 않으면 생략한다. 매크로 정의 2,228개 중 369개에 전개 결과. 정의 코드 아래 `<pre>`(`data-ide-symbol-definition-expansion`, 문맥을 주석으로 표시). `symbol-pages.mjs`가 분석 코어를 import하므로 `check:seo-indexability`도 `ts-register`로 실행한다. 실제 확인: `SAMPLE_TEXTURE2D` D3D11 정의 → `textureName.Sample(samplerName, coord2)`, `TRANSFORM_TEX` → `name_ST`(`##` 결합), 페이지 가로 넘침 없음. `check:site` 통과
  - [x] 핵심 함수 설명 표시 장치 — `b79d0b11`. `src/data/symbol-descriptions.json`(이름 → 1~3문장, 사람이 검수한 글만)을 `buildSymbolPages`가 읽어 `description`으로 넘긴다. 심볼 패널 정의 목록 위 `<p>`(`data-ide-symbol-description`)와 meta description 앞부분에 쓴다. 비어 있으면 아무것도 바뀌지 않는다. 실제 확인: 임시 항목(`SafeNormalize`)으로 빌드해 본문·meta 둘 다 나오는 것을 보고 되돌렸다. `check:site` 통과
  - [x] 핵심 심볼 설명을 `src/data/symbol-descriptions.json`에 넣음 — 2026-12-09 사용자 결정으로 사람 작업에서 빠져 Claude가 쓰고 검수했다(본 계획 §9 8번, `docs/reviews/symbol-descriptions-2026-12-09.md`)
- [x] Index 검색 결과에서 심볼 페이지로 가는 링크(점검 B5에서 옮김, 2026-11-26 결정) — `aacf946b`. 색인(`search.json`)에 표시하는 대신, 빌드 때 페이지와 같은 `buildSymbolPages`로 `/symbol-pages.json`(이름 2,865개, 62KB)을 만든다. 기준이 어긋날 수 없고 색인을 다시 만들지 않아도 된다. Index는 이름을 대소문자 무시로 맞춰 페이지가 있는 결과에만 "심볼 페이지" 링크(`data-ide-index-symbol-page-link`, 4개 언어)를 단다. 404 0: 목록의 이름마다 `dist/symbol/<이름>/index.html`이 있다(0개 누락), 브라우저 표본 40개 모두 200. 실제 확인: 결과 420개 중 112개에 링크. `check:site`·`check:runtime` 통과
  - 목적: 심볼 페이지로 들어오는 내부 링크를 늘린다. 사용자는 검색 결과에서 그 심볼의 정의·사용처 페이지로 바로 간다
  - 조건: 심볼 페이지는 일부 이름에만 있다(함수·struct·매크로 가운데 사용처가 있는 이름, 지금 2,201개). 페이지가 없는 이름에 링크를 달면 404가 난다
  - 방법: 생성기가 심볼 페이지가 있는 이름을 `search.json` 행에 표시하고, Index 결과는 표시가 있는 이름에만 링크를 보인다. 페이지 기준은 `buildSymbolPages`와 한곳에서 정해 둘이 어긋나지 않게 한다
  - 확인: 링크가 모두 실제 페이지로 가는지(404 0), `check:site`·SEO 검사 통과
- [x] sitemap을 심볼·파일·폴더로 분할하고 `lastmod`를 패키지 갱신일로(§3.10 5) — `cc9e9f9f`
  - `@astrojs/sitemap`의 `chunks`(astro.config.mjs): `sitemap-symbols-0.xml` 2,865개, `sitemap-sources-0.xml` 520개, `sitemap-folders-0.xml` 68개, 나머지 `sitemap-pages-0.xml` 22개. `sitemap-index.xml`이 네 파일을 나열한다
  - 세 종류의 `lastmod`는 `Packages/UNITY_PACKAGE_SOURCE.json`의 `syncedAt`(패키지 동기화 시각). 패키지를 갱신해야 바뀐다
  - 심볼 페이지에서 include guard 5개를 더 뺐다(`__ACES__`, `__AMBIENTPROBE_HLSL__` 같은 `__…__` 형태). 심볼 페이지 2,896 → 2,865(대소문자 병합 포함)
  - SEO 검사: 각 URL이 자기 종류의 sitemap 파일에 있는지, 세 종류에 `lastmod`가 있는지. `check:site` 통과(빌드 3,480페이지)
- [x] 빌트인 CGIncludes 파일·심볼 페이지(§3.10 9 G5, 2026-11-26 추가, 사용자 결정 ".cginc도 IDE에서 다루는 대상", "<BUILTIN>도 심볼 생성하고 다 하자") — `8fb6eb8b`
  - 색인: link-only를 없앴다. `<BUILTIN>` 57개도 패키지 파일과 같은 규칙으로 문맥을 정한다(패스가 include하면 host, 아니면 단독). 단독 `.cginc`는 Unity가 CGPROGRAM 안에서만 컴파일하므로 CG 패스와 같은 자동 include 3개를 앞에 붙인다. 이 규칙은 `standaloneSegments`(unity-pass-unit.ts) 하나로 색인 생성기·`WorkspaceAnalyzer`·`check:core-preprocess`가 공유한다. `isLinkOnlyIncludeFileId`·`ANALYZED_PACKAGE_SOURCE_DIRS` 삭제
  - 결과: 색인 파일 520개, 심볼 31,223개. 파싱 오류가 있는 분석 42 → 46. 늘어난 4곳은 모두 단독 문맥 부족이다(`UNITY_VERTEX_INPUT_INSTANCE_ID`가 정의된 `UnityInstancing.cginc`를 스스로 include하지 않는 SpeedTreeVertex·TerrainEngine·TerrainSplatmapCommon, includer가 정의하는 `gra_*` 매크로를 쓰는 GraniteShaderLib3). 패스 unit 오류 0
  - 페이지: `PACKAGE_ROUTE_SEGMENTS`에 `<BUILTIN>` → `/builtin/`. 파일 페이지 57개, 폴더 페이지 2개. 버전 표기는 에디터 버전(`manifest.editorVersion`, 파일 `6000.6.8f1`, 심볼 `6000.6`)
  - 심볼 페이지 2,896개(빌트인 정의가 있는 이름 593개, 빌트인에만 있는 이름 422개). 이름은 대소문자를 무시하고 한 페이지로 묶는다. 대소문자만 다른 경로는 대소문자를 구분하지 않는 파일 시스템(Windows 로컬 빌드·배포)에서 겹치고, 검색도 대소문자를 구분하지 않는다. 지금 2쌍(`perceptualRoughnessToMipmapLevel`/`PerceptualRoughnessToMipmapLevel`, `UnpackNormalmapRGorAG`/`UnpackNormalMapRGorAG`), 많이 쓰인 철자가 페이지 이름
  - 확인: `test:core` 70개(단독 `.cginc` 프롤로그 테스트 추가), `check:index`, `check:file-view`(519파일, `--profiles` 6,721 검사 불일치 0), `check:core-preprocess`·`check:host-bridge`·`check:keywords`, `check:runtime`, `check:site`(빌드 3,511페이지, 배포 파일 4,672개 / 20,000). 실제 확인: `/builtin/` 목록, `/symbol/UnityObjectToClipPos/` → `UnityShaderUtilities.cginc` 정의 줄, 시맨틱 하이라이트·비활성 구간·오버로드 2개·사용처 표시
  - 남은 확인: 빌트인 셰이더 소스의 라이선스 표기(배포 전에 사람이 확인)
- [ ] 검색 운영(사람 작업, §3.10 8·9 G6): Search Console·Bing Webmaster에 sitemap 제출, 색인 커버리지 확인, 자체 도메인 검토, 외부 링크
- [x] 배포 빌드에서 색인 생성 빼기(2026-11-26 추가, 사용자 요청) — `05e82cfc`. 아래 "방법"의 (a)를 택했다
  - `tools/ensure-index.mjs`: 입력(`Packages/`, `src/analysis-core/`, `tools/build-index.mjs`, `tools/_lib/`)의 지문(sha1, 줄바꿈 정규화)을 `.cache/index-v5-stamp.json`에 둔다. 색인이 있고 지문이 같으면 생성을 건너뛴다(0.1초). `prebuild`가 `build-index` 대신 이것을 부른다. 실측: 변경 없는 `pnpm build` 약 170초 → 30초
  - `pnpm deploy:pages`(`tools/deploy-pages.mjs`): 로컬 빌드 뒤 `npx wrangler pages deploy dist --project-name=<CF_PAGES_PROJECT, 기본 clerin-learning-modern-unity-shaders>`. 실행하면 실제 배포되므로 이 작업에서는 돌리지 않았다
  - 사람 작업: Cloudflare Pages의 git 연동 자동 빌드를 끄거나, 계속 쓴다면 그 빌드는 색인이 없어서 여전히 생성기를 돌린다(git에 색인 없음). `npx wrangler login` 후 `pnpm deploy:pages`로 배포한다
  - 문제: `prebuild`가 배포 빌드마다 `tools/build-index.mjs`를 돌린다. 로컬에서 약 140초, 힙 8GB(`--max-old-space-size=8192`)를 쓴다. 생성 색인(`book/public/generated/v5/`)은 git에 없어서 Cloudflare 빌드는 매번 처음부터 만든다. 분석기가 커질수록 빌드 시간과 메모리가 늘고, Cloudflare 빌드 환경의 메모리를 넘으면 배포가 실패한다
  - 검사(`check:file-view`·`check:index`·`check:oracle` 등)는 배포 빌드에 없다. 로컬에서 단계마다 돌린다
  - 크기 한도는 문제가 아니다. Cloudflare Pages 정적 파일 한도는 파일당 25MiB, 파일 수 20,000개(무료)다. 색인은 이미 1,077개 파일로 나뉘어 있고 가장 큰 파일은 `search.json` 약 0.8MB다. 런타임은 필요한 파일만 받는다(`manifest.json` → 파일별 `units/<key>.json`, `sources/`, `xref/00~31.json`). 10MB 한도는 Worker(Pages Functions) 스크립트 크기 한도이고, `functions/`는 12KB다
  - 방법: 색인은 로컬(패키지 갱신·분석기 변경 때)에서만 만든다. 배포 빌드는 만들어 둔 색인을 쓰고 생성기를 돌리지 않는다. 후보는 (a) 로컬에서 빌드한 `dist`를 `wrangler pages deploy`로 올리기, (b) 색인을 git에 커밋하고 `prebuild`가 생성기 대신 색인 존재·버전만 확인하기. (b)는 분석기를 고칠 때마다 큰 diff가 생기므로 (a)를 먼저 검토한다
  - 확인: 배포 빌드 명령에서 `build-index`가 돌지 않는다. 색인이 없거나 `current.json`의 생성기 버전과 맞지 않으면 빌드가 분명한 메시지로 실패한다. `check:site`(Cloudflare 한도 포함) 통과
- [x] Phase 7 마무리 점검(리팩터링·정리·규약) — `313a2564`
  - 패키지 파일 읽기 중복 제거: 도구 5개(`build-index`, `check-core-preprocess-all`, `check-host-bridge`, `check-keyword-presets`, `build-review-sample`)와 `macro-expansion.mjs`가 각자 갖던 `load`·`resolveInclude`를 `src/lib/package-source-files.mjs`(`createPackageSourceFiles`) 하나로 모았다
  - 단독 분석 predefine(`d3d` + fragment + `SHADER_TARGET 45`)을 `standaloneDefines(platform)`(unity-pass-unit.ts) 하나로 모았다. `WorkspaceAnalyzer`, `build-index`, `check-core-preprocess-all`, `check-host-bridge`, `macro-expansion.mjs`가 쓴다
  - 문서: 계획 Phase 7 상태·다음 순서 갱신, 패키지 갱신 절차에 공용 로더 위치 추가
  - 검사: `test:core` 70개, `check:file-view`(기본·`--profiles`), `check:index`(결정성, 520/520, 중복 0), `check:runtime`, `astro check` 0 errors, `pnpm build`(색인 재생성 후 같은 25,965,851바이트, 3,480페이지), `check:site` 모두 통과

### 검증·빌드 속도 정리 (2026-11-26 추가, 사용자 요청)

검증 범위와 정밀도는 그대로 두고 같은 일을 두 번 하는 부분을 없애고, 무거운 분석을 CPU 코어에 나눈다. 측정(i7-14700KF, 28 스레드): 한 단계씩 돌리면 약 17분이었다(`check:file-view --profiles` 371초, `check:index` 280초(색인 생성 2번), `test:core` 157초(색인 생성 2번), `pnpm build` 167초(색인 재생성 137초 포함), `check:site` 20초, `check:file-view` 16초, `astro check` 11초, `check:runtime` 4초).

- [x] 색인 생성 병렬화 — `a3c0ebcb`. `build-index`의 pass 2(unit별 기본 분석 + 키워드별 분석 1,915개)를 자식 프로세스로 나눈다(`tools/_lib/parallel-tasks.mjs`). 자식은 분석마다 `accumulate`가 읽는 행만 돌려주고, 부모가 원래 순서(pass 순서 → 단독 파일, 기본 → 키워드)로 다시 쌓으므로 분석 순서·ref 번호·출력이 같다. 137초 → 34초. 확인: 이전 생성기(HEAD)와 새 생성기 출력의 digest가 같다(`3c1bb8c0…`, 1,076개 파일), `--parse-errors` 목록 42줄도 같다
  - worker thread가 아니라 프로세스를 쓴다. 할당이 많은 분석이라 스레드끼리 느려졌고(16스레드에서 작업당 3배), 프로세스로 바꿔도 하드웨어(전 코어 터보, E코어, 메모리 대역폭) 때문에 작업당 시간은 늘어난다. 실측 이득은 4~5.5배다
- [x] `check:file-view` 병렬화 — `a3c0ebcb`. 분석 그룹(pass unit, 단독 파일)별 기본 프로파일 검사, 그다음 (그룹, 키워드)별 프로파일 검사를 자식 프로세스에 나눈다. 비교는 그대로이고 결과는 그룹 순서로 모은다. 기본 16.1초 → 6.9초, `--profiles` 368.7초 → 약 77초. 같은 결과(tokens 92,836, profileChecks 6,721, 불일치 0), `--keywords` 음성 검사는 여전히 실패한다
- [x] 색인 상태 공용화 — `a3c0ebcb`. 입력 지문·stamp·`build-index` 실행·`ensureIndex()`를 `tools/_lib/index-build.mjs` 하나로 모았다. `build-index`가 기본 출력에 쓸 때 시작 시점의 입력 지문을 stamp로 남긴다(`pnpm build:index`도 stamp를 갱신). 입력에 `src/lib/package-source-files.mjs`를 더했다(생성기가 읽는다)
- [x] 중복 색인 생성 제거 — `a3c0ebcb`
  - `test:core`: 테스트 두 파일(`index-client`, `semantic-tokens`)이 각자 임시 폴더에 전체 색인을 만들었다. 이제 `ensureIndex()`로 현재 색인을 읽는다(입력이 바뀌었으면 그때 만든다). stamp가 맞는 색인은 생성기가 지금 만들 출력과 같다(결정성은 `check:index`가 검사)
  - `check:index`: 임시 폴더에 두 번 만들던 것을 "현재 색인(없거나 낡았으면 먼저 생성) vs 새 생성 1번" 비교로 바꿨다. 서로 다른 두 실행의 바이트 비교라 검사 강도는 같다. 끝나면 현재 색인이 남아 뒤의 `pnpm build`가 다시 만들지 않는다
  - `pnpm dev`의 `predev`가 매번 전체 색인을 만들던 것을 `ensure-index`로 바꿨다
- [x] 명령 정리 — `a3c0ebcb`
  - `pnpm verify`(`tools/verify.mjs`): 전체 검증을 겹치지 않는 순서로 한 번에 돈다. `ensure-index` → `test:core` → `check:index` → `check:file-view --profiles`(기본 검사 포함) → `check:runtime` → `build` → `check:site`(`astro check` 포함). 단계별 시간을 찍는다(`run-command-suite`)
  - 따로 돌리던 `astro check`는 `check:site`에 이미 들어 있고, `check:file-view`(기본)는 `--profiles`에 들어 있어 빼도 검증이 줄지 않는다
  - `package.json`에 `"type": "module"`을 넣어 `.ts` 로드 때의 `MODULE_TYPELESS_PACKAGE_JSON` 경고와 스크립트마다 붙던 `--disable-warning` 두 개를 없앴다(Node 24.22는 타입 제거에 경고를 내지 않는다)
  - `TASK_THREADS`(자식 수), `TASK_TIMING=1`(작업별 시간)로 병렬 실행을 조정·측정한다
  - `"type": "module"` 때문에 `check:runtime`의 fixture 실행기가 내보낸 CommonJS `.js`를 ESM으로 읽었다. 출력 폴더에 `{"type":"commonjs"}`를 둔다(`run-ts-fixture-check.mjs`)
- [x] 남은 중복·잔여 정리 — `34ec2f84`
  - `check:seo-indexability`는 심볼 페이지 경로 목록만 쓰는데 `buildSymbolPages`가 매크로 전개(파일당 전처리 1번)까지 해서 2.8초 걸렸다. 전개를 따로 캐시되는 단계로 떼고 `buildSymbolPages(root, { expansions: false })`로 부른다(0.17초, 검사 전체 9.3초 → 6.0초). 사이트 빌드는 전과 같이 전개를 채운다. 전개는 이제 실제 페이지가 되는 정의에만 돈다(전에는 사용처가 없어 빠질 매크로도 돌렸다). 확인: 이전·이후 페이지 데이터 JSON이 같다(2,865개, 전개 369개)
  - 색인 입력(`INDEX_INPUTS`)을 `tools/_lib` 전체에서 생성기가 실제로 불러오는 파일(`index-build`, `parallel-tasks`, `ts-register`, `ts-resolve-hook`)로 좁혔다. 검사 도구나 suite 실행기를 고쳐도 색인을 다시 만들지 않는다. 목록이 빠지지 않도록 `test:core`에 "생성기가 불러오는 로컬 모듈은 모두 입력"이라는 테스트를 넣었다(처음 돌렸을 때 `index-build.mjs` 누락을 잡았다)
  - Node 버전 검사(`ensure-supported-astro-runtime`)가 지원 범위를 따로 적어 두던 것을 `package.json`의 `engines.node`에서 읽는다(68줄 → 30줄). 22.11.9·23.1·24.11·25.0·20.0 거부, 22.12·22.20·24.12·24.22 통과 확인
  - `pnpm astro`가 보여주는 안내(`show-manual-build-commands`)를 현재 명령(`pnpm build`, `pnpm verify`, `pnpm deploy:pages`)으로 고쳤다
  - `buildSymbolPages`의 JSDoc 반환 타입에 `description`이 빠져 있어 `astro check`가 페이지 두 곳의 타입 변환을 오류로 냈다. 타입에 넣었다
  - 쓰이지 않던 `tools/_lib/cli-args.mjs`, `date-format.mjs`와 다시 내보내기만 하던 `tools/_lib/seo-route-policy.mjs`를 지웠다(SEO 검사는 `src/lib/seo-route-policy.mjs`를 바로 읽는다)
- [x] 검증·빌드 명령 사용법 문서 — `0c0a4164`. `docs/guides/VERIFICATION_COMMANDS.md`: 명령별 무게(무거움·중간·가벼움)와 잡는 문제, 고친 곳별 평소 검증 조합, 빌드·배포 순서, 증상별 버그 분석 조합, `TASK_THREADS`·`TASK_TIMING`. 예시 명령(`--filter`, `--keywords` 음성 검사, `check:oracle`)은 실제로 돌려 확인했다. README의 오래된 검증 목록은 이 문서 링크로 바꿨다. `check-file-view.mjs` 주석의 "worker threads"를 "child processes"로 고쳤다
- 결과: `pnpm verify` 전체 약 3.6분(색인 재생성 36.7초, `test:core` 0.9초, `check:index` 36.0초, `check:file-view --profiles` 77.8초, `check:runtime` 3.7초, `build` 40.1초, `check:site` 19.4초). 색인이 현재면 약 3분. 이전 약 17분. 검증 범위 밖의 검사(`check:host-bridge`, `check:keywords`, `check:core-preprocess`, `check:oracle`, `check:perf-core`, `review:sample`)도 `"type": "module"` 뒤 그대로 통과(각 1~14초)

### 버그: `#define` 본문 속 매크로 이름이 연결되지 않음 (2026-11-26, 사용자 보고)

- [x] 본문 속 매크로 이름을 전개 여부와 상관없이 연결 — `e26a79e1`
  - 증상: `D3D11.hlsl:122` `SAMPLE_TEXTURE2D` 본문의 `PLATFORM_SAMPLE_TEXTURE2D`(105행 정의)가 함수 색(노랑)으로 보였다. 정의 이동·참조도 되지 않았다. 바로 아래 123행 `..._LOD`는 매크로 색이었다
  - 원인: 전처리기가 본문 속 이름을 그 본문이 전개될 때만 기록했다(`recordMacroUse`). URP `Core.hlsl:194`가 `SAMPLE_TEXTURE2D`·`_BIAS`·`_GRAD`를 `#undef` 후 다시 정의하므로, URP 패스에서는 D3D11 쪽 본문이 한 번도 전개되지 않는다. 기록이 없으니 Monaco 기본 토큰(식별자 + `(` = 함수)이 보였다. 활성 `#define` 본문의 매크로 이름 1,071곳 가운데 822곳(77%)이 연결되지 않았다(d3d가 아닌 플랫폼 API 헤더는 거의 전부)
  - 수정
    - `defineMacro`가 본문 식별자(매개변수, `#`·`##` 피연산자 제외)를 그 시점의 정의와 함께 `macroBodyUses`로 기록한다
    - 바인더는 전개 기록을 먼저 쓴다(그 unit에서 실제로 된 것). 기록이 없는 위치만 정의 시점 정의 → unit 안의 나중 정의 순으로 채운다(역할 `use`). 다른 파일의 선언표로는 연결하지 않는다(`.x` 스위즐이 남의 매크로 `x`에 붙는 오연결 방지)
    - `definedInUnit`의 정의 목록 선형 탐색을 이름별 Map으로 바꿨다
  - 기존 결과 보존(이전 색인과 비교): 기존 매크로 행은 위치·심볼·역할이 모두 그대로다. 17개는 프로파일 마스크만 넓어졌다(그 본문을 전개하는 키워드 프로파일에만 있던 행이 모든 프로파일에 생김). 일반 occurrence는 520개 파일 모두 심볼 id 기준으로 같다. 매크로 행 742개 추가, 색인 25,965,851 → 25,993,831바이트
  - 남은 133곳은 그 분석 문맥에 정의가 없는 이름이다. 단독 분석 파일이 쓰는 매크로를 include하는 쪽이 정의하는 경우(예: `SampleUVMapping.hlsl`의 `SAMPLE_TEXTURE2D`, PA6과 같은 문맥 부족)와 계산 스크립트의 오탐(`.x`)이다
  - 심볼 페이지 2,865 → 2,954(다른 매크로 본문에서만 쓰이던 매크로 89개, 없어진 페이지 0)
  - 속도: `check:perf-core` Lit 첫 분석 p50 189~206 → 187~190ms, 편집 후 재분석 63~65 → 62~66ms(차이 없음). 본문 훑기는 Lit unit에서 0.6ms
  - 테스트: 전개되지 않는 본문, 나중에 정의되는 매크로, 재정의 뒤 전개는 전개 쪽 연결. 이전 분석기에서는 새 연결 두 줄이 없어 실패하고, 재정의 행은 둘 다 통과한다(기존 동작 유지 확인)
  - 함께 고침: 색인이 낡았을 때 `test:core`의 두 테스트 파일이 동시에 `build-index`를 돌려 같은 출력에 썼다(테스트 파일 실패). `ensureIndex`가 잠금(`.cache/index-v5-build.lock`, 15분 넘으면 버림)을 잡고, 기다린 쪽은 다시 확인해 건너뛴다. 낡은 stamp로 재현해 한쪽만 생성하는 것을 확인했다
  - 검사: `pnpm verify` 통과(172.9초). `test:core` 72개, `check:index` 결정성(25,993,831바이트), `check:file-view --profiles` 6,721건 불일치 0(기본 토큰 92,836 → 93,496), `check:runtime`, `build`, `check:site`(sitemap 3,564 URL)

### 점검: 워크스페이스·Index·Graph가 새 분석 기반으로 동작하는지 (2026-11-25 추가)

목적: Phase 5에서 기능별로 v5/새 코어로 옮겼지만, 실제 사용 흐름 단위로 끝까지 확인한 적은 없다. v2 삭제(§4.3) 전에 아래 시나리오를 빌드한 사이트에서 직접 조작해 확인하고, 반복 가능한 것은 `check:runtime` 스위트에 자동 검사로 넣는다.

**확인 방법(공통)**
- 빌드한 사이트(`pnpm build` → `.claude/launch.json`의 preview, 4323)에서 `?svv2Trace=1`로 연다. 각 응답이 어느 경로에서 왔는지(v5 색인 / 새 코어 워커 / v2)를 런타임 추적과 네트워크 요청으로 판정한다
- 합격 기준: 결과가 맞고, **v2 워커 요청과 v2 생성물(`viewer-v2/`) 요청이 0건**이다. v2로 떨어지는 경로가 남아 있으면 그 경로 자체를 항목으로 적는다
- 결과는 `docs/reviews/runtime-check-<날짜>.md`에 시나리오별 표(기대 / 실제 / 응답 경로 / 판정)로 남기고, 실패는 이 절에 수정 항목으로 추가한다

**A. 워크스페이스(편집) 파일 — 새 코어 워커(`analysis-v5-worker`)**
- [x] A1 새 `.shader` 생성(기본 템플릿): 진단·시맨틱 토큰·hover·completion·signature help·아웃라인이 모두 새 코어에서 온다. 타이핑 중 오류를 넣고 지우면 진단이 따라 바뀐다
- [x] A2 패키지 include 연동: `#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"`의 include 문자열 F12 → `<URP>/ShaderLibrary/Core.hlsl`. 본문의 `TransformObjectToHClip` F12 → `<CORE>/ShaderLibrary/SpaceTransforms.hlsl`의 정의 줄, hover에 시그니처, 참조 찾기에 패키지 쪽 사용처 포함
- [x] A3 워크스페이스 안 include: `virtual:` 폴더에 `MyLib.hlsl`을 만들고 `.shader`에서 `#include "MyLib.hlsl"`(상대 경로). include 문자열 F12 → `MyLib.hlsl`, `MyLib`의 함수 F12·hover·completion 동작. `MyLib.hlsl`을 고치면 그 파일을 include한 `.shader`의 진단·정의가 갱신된다(워커 캐시 무효화)
- [x] A4 없는 include: 오타 경로에 "include not found" 진단이 include 줄에 표시되고, 나머지 분석은 계속된다
- [x] A5 `#include "UnityCG.cginc"`(워크스페이스): `<BUILTIN>/UnityCG.cginc`로 연결된다(위 Phase 3 후속 항목). 연결 전용이라 내부 이름은 미해석으로 남는 것이 정상(2026-11-26 PA5부터 펼쳐서 해석된다)
- [x] A6 `.shader`의 여러 Pass: 커서가 있는 Pass 기준으로 분석된다(Pass를 옮겨 다니며 hover 결과가 그 Pass의 include 문맥을 따르는지)
- [x] A7 ZIP 가져오기/내보내기, 공유 링크 복원 뒤에도 A1~A3이 그대로 동작한다
- [x] A8 성능: `check:perf-core` 기준 통과, Lit 수준 워크스페이스 셰이더의 첫 분석·편집 후 재분석 시간 기록
- [x] A9 키워드 토글: 워크스페이스 파일의 비활성 표시가 토글을 따른다(2026-11-26 확인, Phase 5 ST 뒤)
  - `WorkspaceCheck.shader`에 `#pragma multi_compile _ _A9_KEY`와 `#if defined(_A9_KEY)` 블록을 넣었다. 키워드 목록에 `_A9_KEY`가 나오고, 켜면 비활성 0줄, 끄면 그 줄이 다시 흐려진다. 바꿀 때마다 `file-view-applied`가 한 번(출처 analysis, 프로파일 키에 키워드 반영)
  - `MyLib.hlsl`에 `#if defined(_NORMALMAP)` 블록: 프리셋 `lit-default`에서 보이고 `baseline-none`에서 흐려지고, 되돌리면 다시 보인다
  - 참고: 문맥 키워드를 한 번 켜면 "저장된 사용자 정의 매크로"로 기억된다(기존 동작, 행의 "제거"로 지운다). 비활성 코드 안에서만 선언된 이름은 종류를 알 수 없어 회색 토큰이 붙지 않는다(§3.11.9 S7과 같은 한계)

- A 결과(2026-11-25, `docs/reviews/runtime-check-2026-11-25.md`): A9는 2026-11-26 통과, A7은 ZIP을 따로 확인하지 않음
  - 수정한 것
    - 워크스페이스 파일 사이 include가 실패하던 문제: 브리지가 요청마다 워크스페이스 파일을 보내고, 워커가 바뀐 파일만 반영하며 캐시를 비운다
    - include 존재 판정: 워크스페이스 목록과 v5 manifest로 한다
    - include 문자열 F12를 새 코어와 색인이 처리한다
    - `.shader` 진단·시맨틱 토큰을 모든 Pass에 대해 합친다
    - 구문 오류를 `CORE_PARSE` 경고로 표시한다(연결 전용 문맥과 CGPROGRAM Pass는 제외. 2026-11-26 PA5부터 제외 없음)
    - 결과 캐시를 Pass 단위로 바꿨다
  - 점검 때 찾은 v2 경로(워크스페이스 hover 대체, v2 워커 문서 동기화·시맨틱 토큰·precise 요청, 패키지 파일 v2 진단, 페이지 로드 때 `viewer-v2/` 요청)는 v2 삭제(V1·V2·V3b-1)로 모두 없어졌다
  - [x] 공유 링크 복원 순서: 같은 경로의 세션 초안(sessionStorage)이 공유 링크 내용을 덮어쓴다 — 복원 시 해당 파일 초안을 지우고, 적용한 `svws`를 URL에서 지운다(새로고침은 복원된 작업 공간과 이후 편집을 유지)

**B. Index 페이지(심볼 검색) — v5 `search.json`**
- [x] B1 검색 결과: `GetMainLight`(함수 오버로드 4개), `InputData`(struct), `TRANSFORM_TEX`(매크로), `_BaseMap`(변수)이 시그니처와 함께 나온다. 표시 개수가 v5 검색 행(열 수 있는 파일 기준) 수와 같다
- [x] B2 결과의 위치 버튼 → 해당 파일의 정의 줄로 이동(패키지 파일, v5에만 있는 `Runtime/` 파일 둘 다)
- [x] B3 종류·도메인 필터와 정렬이 동작한다
- [x] B4 `<BUILTIN>` 파일의 항목은 없다(연결 전용)
- [x] B5 각 결과에서 심볼 페이지(`/symbol/<name>/`)로 가는 링크 추가 여부 결정 — 추가한다(사용자, 2026-11-26). 구현은 Phase 7 "Index 검색 결과에서 심볼 페이지로 가는 링크"로 옮겼다

**C. Graph 페이지(include 그래프) — v5 `includeGraph`**
- [x] C1 `Lit.shader` 기준 그래프의 노드·간선 수가 v5 `includeGraph`에서 계산한 값과 같다
- [x] C2 노드 클릭 → 파일 열기, 간선(include 줄) → 해당 줄로 이동
- [x] C3 `<BUILTIN>` 간선(예: `FallbackShader.shader` → `UnityCG.cginc`)이 표시되고, 연결 전용임이 구분된다(표시 방식 결정 포함)
- [x] C4 워크스페이스 파일이 그래프에 나오는지, 나온다면 패키지 include 간선이 이어지는지(현재 그래프는 패키지 정적 그래프만 쓰므로 범위 결정 필요)
- [x] C5 v2와 달랐던 28개 간선(예: URP `Particles.hlsl`, `SSAOCommon.hlsl`의 `Runtime/Sampling/Common.hlsl`)이 v5 해석대로 표시된다

- B·C 결과(2026-11-25, 같은 문서)
  - 수정한 것
    - Index 검색 결과를 이름 기준으로 정렬한다(정확히 일치, 앞부분 일치, 포함, 그 밖)
    - Graph가 v2 manifest 대신 뷰어의 v5 manifest를 쓴다. Lit.shader 결과가 노드 98·간선 174로 v5 계산값과 같다
    - 제목의 "Schema 4.0"을 정리했다
  - 결정
    - B5(심볼 페이지 링크): Phase 7 보강 때로 보류 → 2026-11-26 추가하기로 결정, Phase 7 항목으로 옮김
    - C2: 간선 클릭은 기능이 없어 범위 밖
    - C3: `<BUILTIN>` 범위 이름으로 구분
    - C4: 워크스페이스 파일은 그래프 범위 밖
  - [x] Graph 루트를 URL `?file=`로 지정할 수 없다(저장된 루트가 우선하고, 쿼리가 지워짐) — 시작 시 `graphSelectedFileId`로 넘긴다

**D. 자동화**
- [ ] D1 A1~A4, B1~B2, C1~C2를 `check:runtime` 스위트의 브라우저 검사로 추가(응답 경로와 v2 요청 0건 포함)
  - 2026-11-25 상태: 저장소에 브라우저 자동화 도구(Playwright 등)가 없다. 의존성 추가 여부를 사람이 정해야 해서 보류한다
  - 대신 같은 논리를 node 테스트로 덮었다(`tests/analysis-core/workspace-analyzer.test.ts`의 워크스페이스 include·`<BUILTIN>` 연결·include 문자열 정의, `index-client.test.ts`의 include 문자열 정의)
  - v2 요청 0건 확인은 브라우저가 있어야 한다

### 남은 작업 R1~R11과 워크스페이스 W1~W7 (계획 문서 §9에서 옮김, 2026-12-02)

옮길 때의 우선순위 기준과 순서표(2026-11-26 재정리):


**판단 기준**
1. 정확성: 틀린 결과를 보일 수 있는가
2. 체감: 모든 사용자가 매번 겪는가
3. 선행: 다른 작업의 전제인가
4. 크기

같은 화면을 고치는 작업은 묶어 한 번에 한다. 단계마다 커밋 하나, 마무리 점검은 따로 커밋한다(§9 머리말).

| 순서 | 작업 | 이유 | 크기 |
|---|---|---|---|
| 1 | R1 색인 캐시와 버전 정합성(폴더 이름 = 내용 해시) | 정확성. 배포 뒤 열려 있던 탭이 이전 manifest와 새 unit을 섞어 쓸 수 있다. 파일을 열 때마다 재검증 요청이 나간다 | 중간 |
| 2 | R2 진행 상태 표시 | 체감. 색인 첫 로드·파일 열기·분석 대기 중에 아무 표시가 없고, 색인을 못 받아도 조용히 실패한다 | 중간 |
| 3 | R3 패키지 표시 순서(URP → CORE → BUILTIN) | 작고 독립적이다. R4·R7이 이 순서를 쓴다 | 작음 |
| 4 | R4 좌측 파일 패널 정비(검색 필터 포함) | 체감이 가장 큰 화면 개선. R3 위에서 한다 | 중간~큼 |
| 5 | R7 상단 "파일" 탭(`/ide/files/` 링크)과 Index 재디자인 | 체감. Index는 따로 둔다(2026-11-27 결정) | 중간 |
| 6 | R5 설정 옵션 점검·재정비 | R6의 전제(패널에 남길 옵션을 정한다) | 중간 |
| 7 | R6 전처리(키워드) 우측 세로 패널 | R5 뒤. Phase 6 프로파일 UI 자리 | 큼 |
| 8 | R8 Documents 탭 재디자인과 문서 재작성 | 사용자 요청(2026-11-27). 문서가 지금 화면(R4~R7, R6 패널)과 맞지 않다 | 큼 |
| 9 | R9 지원 언어 10개로 확장과 i18n 검수 | 사용자 요청(2026-11-27). R8 문서를 다시 쓴 뒤에 번역한다 | 매우 큼 |
| 10 | R10 의존성 업데이트(Astro 5→7 등) | 사용자 요청(2026-11-27). 메이저 업데이트가 여럿 밀렸다. R9 전에 해 두면 번역 작업을 새 버전 위에서 한다 | 큼 |
| 11 | R11 렌더링 환경 설정(플랫폼·URP 에셋·엔진 설정)과 프리셋 점검. 먼저 Unity 주입 define 재검토 | 사용자 요청(2026-11-27, 설계 변경 2026-12-01). 프리셋 값이 실제 URP 설정과 맞는지, 주입 define이 다 모였는지 확인한 적이 없다 | 큼 |
| — | D1 브라우저 자동화 | 사람 결정 필요(Playwright 의존성) | — |
| 보류 | 완전한 ShaderLab 파서(Properties, Tags, render state) | Phase 2에서 남긴 항목. 지금 기능(패스·키워드 분석)에는 필요 없다. 필요해지면 한다 | — |

#### R1. 색인 캐시와 버전 정합성
- 현재(2026-11-26 확인)
  - 색인 폴더 이름이 `generated/v5/urp-17.6.0/`으로 패키지 버전에만 묶여 있다. 분석기·생성기가 바뀌어 내용이 달라져도 URL이 같다
  - 브라우저 영구 캐시(Cache Storage, IndexedDB, Service Worker)는 없다. 저장소에 `_headers`가 없어 Cloudflare Pages 기본 헤더(매 요청 재검증 + ETag)를 쓴다(배포본에서 확인할 것). 한 탭 안에서는 `IndexClient`와 워커가 받은 JSON을 메모리에 둔다
  - 결과
    - 갱신은 반영된다(재검증). 대신 unit·source를 열 때마다 왕복이 한 번 든다
    - 배포 직후 열려 있던 탭은 메모리의 이전 `manifest`·`search`와 새 `units/*.json`을 섞을 수 있다. 파일 번호·ref 번호가 달라지면 엉뚱한 위치를 가리킨다
    - 메인(`index-v5-bridge`)과 워커(`analysis-v5-worker`)가 `current.json`을 각자 읽어서 둘이 다른 버전을 볼 수도 있다
- 검토한 방식(2026-11-26)
  - 지금 그대로 + `no-cache`: 바꿀 것이 가장 적지만, 열 때마다 재검증 왕복이 들고 섞임 문제가 남는다
  - 파일마다 해시: 바뀐 파일만 다시 받지만, 파일 → 해시 표가 manifest를 키운다. 분석기나 패키지가 바뀌면 거의 모든 unit이 함께 바뀌어 이득이 작다
  - **폴더 이름을 내용 해시로 짓기(채택)**: 같은 URL은 늘 같은 내용이라 오래 캐시할 수 있다. 버전을 올릴 때 사람이 할 일이 없다
- 원칙
  - 버전 정보는 `manifest.json`(패키지 이름·버전·sha1, 에디터 버전) 한 곳에만 둔다. 폴더 이름은 주소일 뿐이고 코드가 해석하지 않는다
  - `v5`(`schema`)는 데이터 형식이 호환되지 않게 바뀔 때만 올린다. 패키지 갱신이나 분석기 수정과 무관하다
  - 배포본에는 현재 폴더 하나만 둔다(D11 누적 금지 유지)
- 계획
  1. 생성기 출력
     - 폴더 이름: `<URP 버전>-<해시 8자>`(예: `17.6.0-1a2b3c4d`). 앞의 버전은 사람이 알아보기 위한 것이다
     - 해시: **출력 내용**의 digest. 색인 입력 지문이 아니다. `check:index`가 바이트 결정성을 보장하므로, 결과가 같은 재생성은 같은 이름이 되어 사용자 캐시가 그대로 유효하다
     - 순서: 임시 폴더(`v5/.building/`)에 만들고 → digest 계산 → 이름 변경 → `current.json` 갱신 → 이전 폴더 삭제. 중간에 실패하면 이전 폴더와 `current.json`이 그대로 남는다
     - `--out`으로 따로 출력할 때는 지금처럼 그 폴더에 그대로 쓴다(이름 변경 없음)
  2. `current.json`
     - 형식: `{ "schema": 5, "root": "17.6.0-1a2b3c4d" }` 유지
     - 읽는 곳을 한 함수로 모은다. Node 쪽은 `src/lib/index-v5.mjs`, `tools/_lib/index-build.mjs`, `tools/checks/check-file-view.mjs`가 각자 파싱한다
  3. `book/public/_headers`
     - `/generated/v5/<root>/*`: `Cache-Control: public, max-age=31536000, immutable`
     - `/generated/v5/current.json`, `/symbol-pages.json`: `no-cache`
     - HTML 페이지는 Cloudflare 기본값을 둔다
  4. 탭 안 정합성
     - 메인(`index-v5-bridge`)이 처음 읽은 root를 워커(`analysis-v5-worker`)에 넘긴다. 워커는 `current.json`을 읽지 않는다. 둘 다 탭이 닫힐 때까지 그 root만 쓴다
     - 그 root의 파일이 404이면(새 배포로 지워짐) "새 버전이 배포되었습니다 — 새로 고침" 안내를 띄운다. 직전 폴더를 남겨 두는 방식은 파일 수가 두 배가 되므로 쓰지 않는다
  5. 폴더 이름을 정규식으로 해석하는 곳을 지운다: `symbol-pages.mjs`의 `packageVersion`(이름 끝 버전을 정규식으로 뽑음), `viewer-page.ts`의 버전 표시. 둘 다 `manifest`에서 읽는다
  6. 워크스페이스 저장 키 이름공간(`VIEWER_STORAGE_VERSION_DIR`)과는 별개다. 그대로 둔다
  7. 문서: `docs/guides/UNITY_PACKAGE_UPDATE.md`(폴더 이름을 신경 쓸 필요 없음), `docs/guides/VERIFICATION_COMMANDS.md`(색인 위치), §3.4
- 진행 (2026-11-26) — `0101bbd5`
  - [x] 1 생성기: `v5/.building/`에 만든 뒤 출력 digest로 `17.6.0-1d3e6756` 같은 이름으로 옮기고, `current.json`을 쓴 다음 다른 폴더를 지운다. 같은 입력으로 다시 만들어도 같은 이름이다(두 번 생성해 확인)
  - [x] 2 Node 쪽: `check-file-view`는 `currentIndexDir()`을 쓴다. 사이트 빌드는 `readIndexV5()`(`packageVersion` 추가)를 쓴다
  - [x] 3 `book/public/_headers`. `:root` 자리표시자로 `current.json`과 겹치지 않게 했다
  - [x] 4 워커는 `current.json`을 읽지 않고 메인이 보낸 `init`의 폴더를 쓴다. 메인·워커 어느 쪽이든 색인 파일이 404이면 상태 표시줄에 새로 고침 안내(`layout.status.indexOutdated`)를 낸다. 눈에 띄는 알림·버튼은 R2의 상태 영역에서 한다
  - [x] 5 `symbol-pages`·`viewer-page`·`/ide/files/`는 버전을 manifest에서 읽는다
  - [x] 7 §3.4 갱신
  - [ ] 배포본 응답 헤더 확인(사람 작업: 배포 뒤)
- 이후 확장: 여러 Unity 버전을 함께 지원하기로 하면(§8 3) `current.json`에 root를 여러 개 적는 형식으로 넓힌다. 지금은 하지 않는다
- 확인
  - 배포 전: Cloudflare Pages 기본 헤더를 배포본 응답에서 실제로 확인한다(지금 가정은 매 요청 재검증 + ETag)
  - 같은 입력으로 두 번 생성 → 같은 root 이름(`check:index`)
  - 분석기를 고쳐 출력이 바뀌면 → root 이름이 바뀐다
  - 배포본 두 번째 방문: unit·source 요청이 디스크 캐시로 응답(재검증 0건)
  - 열린 탭에서 root를 지우면 → 안내가 뜬다
  - `check:cf-pages-limits`: v5 폴더가 하나뿐이다

#### R2. 진행 상태 표시
- 현재(2026-11-26 확인)
  - 로딩 카드(`viewer/loading-status.ts`)는 키워드 재분석(`preprocess-analysis`)에만 쓴다. `project-symbols`·`legacy-default` 프리셋은 v2 흔적이다
  - 표시가 없는 대기
    - 색인 첫 로드: `current.json` → `manifest.json`(338KB) → `search.json`(985KB, Index 페이지), 워커의 `macro-declarations.json`(203KB)
    - 파일 열기: `units/<key>.json`, `sources/<key>.txt`
    - 워크스페이스 분석: Lit 수준 첫 분석 약 0.2초에 include 받기 시간이 더해진다
  - 색인을 받지 못하면 `getClient()`가 `null`을 돌려주고 조용히 끝난다. 사용자는 이유를 알 수 없다
- 계획
  1. 진행 중 작업 레지스트리 하나(`begin(id, label)` → `end(id)`)를 둔다. 색인 fetch와 워커 요청이 여기에 등록한다. 200ms보다 짧게 끝난 작업은 표시하지 않는다(깜박임 방지)
  2. 표시
     - 편집기 위쪽 얇은 진행 막대(진행률을 모를 때는 불확정)
     - 상태 표시줄 문구(예: "색인 불러오는 중 (2/4)", "분석 중: Lit.shader")
     - 큰 JSON은 `Content-Length`와 스트림 리더로 바이트 진행률을 보인다
  3. Index 페이지(검색 결과 영역)와 Graph에도 같은 표시를 쓴다
  4. 실패 표시: 색인·소스를 받지 못하면 상태 표시줄에 오류와 "다시 시도"를 보인다
  5. v2 프리셋(`project-symbols`, `legacy-default`)과 쓰이지 않는 상수를 지운다
  - 4개 언어 문구
- 진행 (2026-11-26) — `98be1fce`
  - [x] 1 `viewer/activity.ts`: `trackActivity(label, promise)`, 200ms 안에 끝나면 보이지 않는다
  - [x] 2 도구줄 오른쪽에 문구, 도구줄 아래 가장자리에 2px 불확정 막대(`prefers-reduced-motion`이면 멈춘 막대). 바이트 진행률은 하지 않았다(압축 응답은 `Content-Length`가 원본 크기와 달라 믿을 수 없다)
  - [x] 3 색인 파일 fetch(파일 색인·심볼 목록·분석 결과·소스)와 워커 분석 요청을 모두 `index-v5-bridge` 한 곳에서 등록한다. 그래서 Index·Graph 화면에도 같이 나온다
  - [x] 4 색인을 못 받으면 "다시 시도" 버튼이 있는 오류 문구. 실패한 `getClient()`를 캐시하지 않아 다시 시도가 실제로 다시 받는다. R1의 "새 버전" 안내도 같은 자리에 "새로 고침" 버튼으로 낸다
  - [x] 5 v2 프리셋(`project-symbols`, `legacy-default`)과 쓰이지 않는 로딩 카드 함수를 지웠다
  - [x] 4개 언어 문구
- 확인: 느린 네트워크(DevTools 제한)에서 표시가 나오고, 빠를 때는 깜박이지 않는다. 색인 경로를 일부러 404로 만들면 오류가 보인다

#### R3. 패키지 표시 순서
- 상단 "파일" 탭은 R7로 옮겼다(2026-11-26). `/ide/files/`로 가는 링크다(2026-11-27 결정)
- 패키지 순서
  - 현재: 맨 앞 범주가 fileId 알파벳순이다(`<BUILTIN>` → `<CORE>` → `<URP>` → `<URP_CONFIG>`). 좌측 목록 맨 위가 내장 `.cginc`다
  - 바꿀 것: 맨 앞 범주만 URP → URP_CONFIG → CORE → BUILTIN으로 둔다. 그 아래(폴더·파일)는 지금처럼 이름순이다. URP_CONFIG는 URP의 설정 파일 하나라 URP 바로 뒤에 둔다
  - 방법: `src/lib/`에 순서 상수와 비교 함수를 하나 두고 표시하는 곳이 모두 쓴다
    - 좌측 파일 목록(지금은 `manifest.files` 순서를 그대로 씀)
    - `/ide/files/`와 폴더 페이지(`ide-source-index.mjs` `getPackageFolders`)
    - Index 검색의 도메인 필터와 같은 점수 결과의 순서, Graph 파일 선택, 심볼 페이지 정의 목록
  - 색인 `manifest`의 파일 순서(`fileIndex`)는 바꾸지 않는다. 색인 형식과 결정성에 영향을 주고, 표시만의 문제다
- 확인: 좌측 목록·`/ide/files/`·폴더 페이지 첫 범주가 URP다. `check:site`
- 진행 (2026-11-26) — `0e431cbe`: `src/lib/package-order.mjs`(`PACKAGE_SCOPE_ORDER`, `comparePackageOrder`). 좌측 목록(`indexFileEntries`), `/ide/files/`·폴더 목록, Index 검색의 같은 점수 순서(`indexSearchEntries`), Graph 파일 목록, 심볼 페이지 정의 목록이 쓴다

#### R4. 좌측 파일 패널 정비
- 현재(2026-11-26, 1400×900에서 확인)
  - 코드 보기 화면의 목록은 전체 경로(`<CORE>/ShaderLibrary/API/D3D11.hlsl`) 521개를 한 줄씩 늘어놓은 평면 목록이다. 폴더 구조가 없다
  - 패널 폭 346px에 경로는 최대 563px이다. 줄바꿈 없이 잘리고 말줄임표도 없다
  - 지금 열린 파일이 목록에서 강조는 되지만 그 위치로 스크롤되지 않는다(D3D11.hlsl을 열어도 목록은 맨 위)
  - 같은 패널이 화면마다 다른 목록을 그린다
    - 코드 보기: 평면 목록
    - 작업 공간: 트리(`workspace-tree`)
    - 문서: 사이트맵(`docs-sitemap`)
    - 그래서 줄 높이·들여쓰기·아이콘·강조 방식이 화면마다 다르다
  - 제목 "Files"는 영어이고 부제 "생성 소스"·"퀵 스타트"는 한국어다. 글자 크기가 9.6~11px로 작은데 줄 높이는 37px로 성기다
  - 검색은 fileId·표시 경로에 대한 부분 문자열 일치뿐이다. 필터·결과 수·일치 부분 강조가 없다
- 계획
  1. 코드 보기 목록을 패키지 → 폴더 → 파일 트리로 바꾼다. 패키지 순서는 R3을 쓴다. 작업 공간 트리와 같은 트리 컴포넌트(줄 높이, 들여쓰기, 펼침 아이콘, 파일 종류 아이콘, 강조)를 쓴다. 문서 사이트맵도 같은 줄 스타일을 쓴다
  2. 열린 파일로 자동 펼침·스크롤한다. 긴 이름은 말줄임표 + 툴팁으로 처리한다
  3. 검색 필터
     - 패키지(URP / CORE / BUILTIN / URP_CONFIG) 칩
     - 파일 종류(`.shader`, `.hlsl`, `.cginc`, `.compute`) 칩
     - 검색어: 파일 이름 일치를 경로 일치보다 앞에 둔다. 일치 부분을 강조하고 결과 수를 보인다
     - 검색 중에는 트리 대신 결과 목록(경로를 흐리게 함께 표시)을 보인다
     - 필터 상태는 세션에 저장한다
  4. 머리 영역: 제목·부제를 같은 언어로 맞춘다. 퀵 스타트 항목은 목록 맨 위 고정 항목 하나로 줄인다. 글자 크기를 편집기 UI 기준(12~13px)으로 맞추고 줄 높이를 24~28px로 줄인다
  5. 키보드: ↑↓ 이동, Enter 열기, ←→ 접기·펼치기, `/`로 검색 포커스
- 확인: 1400px·1024px·모바일 폭 스크린샷 비교, 521개 파일 렌더 시간(트리 가상화가 필요한지), `check:runtime`의 목록 관련 검사, `check:ide-layout`
- R2의 상태 표시와 같은 시기에 하면 패널 머리의 상태 영역을 함께 정한다
- 진행 (2026-11-26) — `b6e9cc0a`, `cc17fbf3`(필터 접기·`check:runtime` 수정), `a688e83b`(아웃라인·폭 조절)
  - [x] 1 패키지 → 폴더 → 파일 트리(`ui/files-panel.ts`). 작업 공간 트리의 줄 요소(`buildTreeItemContent`, 펼침 아이콘)와 CSS를 그대로 써서 줄 높이·들여쓰기·아이콘·강조가 같다. 폴더가 파일보다 먼저, 이름순. 패키지 줄에 파일 수
  - [x] 2 열린 파일의 폴더를 펼치고 그 줄로 스크롤한다(파일이 바뀔 때만). 긴 이름은 말줄임표 + 툴팁
  - [x] 3 필터 칩(패키지 4개, 파일 종류 4개), 검색 순위(이름 일치 > 이름 앞부분 > 이름 포함 > 경로 포함), 일치 부분 강조, 결과 수, 결과 줄에 흐린 폴더 경로. 펼친 폴더·필터는 sessionStorage
  - [x] 4 제목·부제를 언어별로 맞췄다(ko "파일 / Unity 패키지 소스"). 퀵 스타트는 제목 없이 맨 위 항목 하나
  - [x] 5 키보드: ↑↓ 이동, ←→ 접기·펼치기(파일에서 ←는 상위 폴더), Enter 열기, 입력란 밖에서 `/`는 검색으로
  - [x] 필터 정리(사용자 의견: 그냥 얹어 놓은 느낌): 검색창 안 필터 버튼(켜진 필터 수 배지)으로 접고 펴는 패널. 제목 붙은 두 묶음, 필터 지우기. 열림 상태도 sessionStorage
  - [x] 묶음 검증: `pnpm verify`에서 `check:runtime`이 실패했다(TS fixture 실행기가 `package-order.mjs`를 복사하지 않음). 복사 목록에 넣어 통과. 나머지 단계(test:core, check:index 결정성, file-view --profiles, build, check:site) 통과
  - [x] 아웃라인 정리(사용자 요청): 종류 배지(f, M, S, v …, 종류별 색) + 이름 + 줄 번호, 파일 트리와 같은 줄 높이, 위쪽에 심볼 거르기 입력(파일을 바꿔도 글자 유지). 접기는 기존 버튼 그대로
  - [x] 가로 폭 조절(사용자 요청): 파일·아웃라인 패널 오른쪽 끝 핸들(`ui/panel-resize.ts`). 끌기, ←→ 키(16px), 두 번 클릭은 기본값. 폭은 localStorage. 접힌 패널과 980px 이하에서는 핸들을 숨긴다
  - [x] 사용자 요청(2026-12-01) 모바일 폭 — `3647d515`: 좁은 폭에서 상단 메뉴와 파일 탭이 잘렸다. 640px 이하는 상단 링크 줄 대신 현재 페이지 이름 버튼 하나(▾)를 두고, 누르면 모든 페이지가 목록으로 내려온다(밖을 누르거나 Esc, 링크를 고르면 닫힘). 넓은 화면은 링크 줄 그대로다(목록이 `display: contents`). GitHub 버튼은 외부 링크 아이콘을 뺐다. 파일 탭은 옆으로 스크롤하되 다시 그려도 스크롤 위치를 지키고, 활성 탭이 보이게 맞춘다. 980px 이하는 탭 줄 오른쪽 끝에 열린 탭 수 버튼을 고정하고, 누르면 열린 탭 목록(이름 + 폴더, 고르기·닫기)이 뜬다. 목록에서 탭을 닫아도 목록은 열려 있다. 인덱스 페이지는 그리드 열이 가장 긴 줄 폭(418px)으로 늘어나 390px 화면에서 잘렸다. 열을 `minmax(0, 1fr)`로 고정하고, 640px 이하에서 줄을 두 줄(이름 / 파일:줄)로 바꿨다. 편집기 배율은 코드 화면에서만 보이고, 좁은 화면의 다른 페이지는 빈 아래 줄을 접는다. 1440·768·390·375px에서 코드, 작업 공간, 그래프, 문서, 인덱스, 파일 페이지의 가로 넘침이 없음을 확인했다
  - [x] 1024px·모바일 폭 확인 — `3647d515`(1440·1024·768·390·375px)

#### R7. 상단 "파일" 탭과 Index 재디자인 (2026-11-26 추가, 2026-11-27 결정 반영)
- 결정(2026-11-27, 사용자)
  - 상단 "파일" 탭은 정적 목록 `/ide/files/`로 간다. IDE 안의 새 화면(`/ide/browse/`)은 만들지 않는다
  - Index를 파일 탭에 합치는 안은 취소한다. Index와 Files는 따로 둔다. `/ide/index/` 주소는 그대로다
  - Index 화면 디자인 개선은 그대로 한다
- 상단 탭: Shader Viewer, Workspaces, **Files**(`/ide/files/`로 가는 링크), Index, Graph, Documents
- Index 개선 전 상태(2026-11-26, 1400×900 `/ide/index/`)
  - 결과 하나가 129px 카드라 한 화면에 6개 남짓이다. 상위 420개만 그린다
  - 카드 하나에 같은 위치로 가는 컨트롤이 셋, 종류 배지가 둘이다
  - 종류 필터는 소문자 영어 원문 select 하나다. 패키지·파일 종류 필터가 없다
  - 편집기 전용 도구줄이 그대로 보이고 대부분 비활성이다
- Index 개선 항목
  1. 한 줄 행: 종류 배지 + 이름 + 시그니처·값(흐리게) + `파일:줄`. 행 전체가 정의로 이동, 심볼 페이지 링크는 hover·포커스 때만
  2. 상한 없이 스크롤에 따라 그리기
  3. 필터 칩: 패키지(URP, URP_CONFIG, CORE, BUILTIN, R3 순서), 파일 종류(`.shader`, `.hlsl`, `.cginc`, `.compute`), 심볼 종류(4개 언어)
  4. 순위: 정확히 일치 > 앞부분 일치 > 부분 일치, 같으면 원래 순서(패키지 순)
  5. 키보드: `/` 검색 포커스, ↑↓ 이동, Enter 열기
  6. 주소 상태 `?q=&kind=&pkg=&type=`. 검색을 링크로 공유할 수 있다
  7. 편집기 도구줄 숨기기
- 진행
  - [x] 1·2·7, 종류 이름 번역(`966e614e`, `2cbf4cd9`, `4d5d1e9c`)
  - [x] 상단 Files 탭: Workspaces 다음, `/ide/files/`로 가는 링크(`feature-nav.ts` `extraLinks`) — `87105a6d`
  - [x] 3 패키지·파일 종류 칩: 검색창 아래 한 줄, 여러 개 선택, 필터 지우기 링크 — `13a646f2`
  - [x] 5 키보드: Index 화면에서 `/`는 Index 검색으로, 검색창 ↓ → 첫 행, ↑↓ 행 이동, 첫 행 ↑ → 검색창 — `13a646f2`
  - [x] 6 주소 상태 `?q=&kind=&pkg=&type=`: 첫 렌더에 읽고(세션 복원보다 우선) replaceState로 맞춘다 — `13a646f2`
  - [x] 행 간격: 목록의 grid gap과 상속 줄 높이 때문에 45px이던 행 간격을 30px로 줄였다(`font: inherit`가 뒤에서 `line-height`를 덮던 것도 고침) — `13a646f2`, `ae46f49b`
- 확인: 1400px·1024px·모바일 폭 스크린샷, 전체 스크롤 프레임 저하 없음, 예시 검색어(`TransformObjectToHClip`, `Lit`, `SAMPLE_TEXTURE2D`) 첫 결과, `check:site`·`check:runtime`·`check:ide-layout`
  - 2026-11-27: `pnpm verify` 7단계 통과(`13a646f2` 기준). 1400·1024px 확인, 가로 넘침 없음. `TransformObjectToHClip`·`SAMPLE_TEXTURE2D` 첫 결과 정상. 모바일 폭은 아직
  - [x] 마무리 정리 — `ad7346de`: 쓰이지 않는 `renderSymbolIndexPage`, 420개 상한 상수, `maxItems`·`truncated`, `index.summary.truncated` 문구, 예전 카드용 CSS 9개 클래스(161줄)를 지웠다. 정리 뒤 `pnpm verify` 7단계 통과

#### R5. 설정 옵션 점검·재정비
- 계획 문서: `docs/plans/SETTINGS_OPTIONS_REVIEW_PLAN.md`
- 범위: 상세 설정의 모든 옵션. 동작, 새 코어 경로에 미치는 효과, 필요성, 저장 방식, 초기화 범위, 문구
- 가설
  - 정확도 향상 모드, 백그라운드 정밀 준비, 캐시 두 개, 디버그 우회 두 개는 v2 전용이라 제거 후보다
  - Host `.shader`·Pass 선택은 새 코어에 연결되지 않았다
- 순서: 동작 확인표(`docs/reviews/settings-options-<날짜>.md`) → 결정 → 숨김·합침·이전 → 코드 제거
- 진행 (2026-11-27)
  - [x] 동작 확인표 `docs/reviews/settings-options-2026-11-27.md` — `72e49f8c`. v2 전용 옵션은 v2 삭제 때 이미 사라졌다. Host·Pass는 새 코어에 연결되어 있다(가설이 틀렸다). 흐림 두 개 모두 효과 있음
  - [x] 효과 없는 "직접 HLSL 연결" 숨김, 디버그 문구("캐시 우회", "두 worker") 수정, 쓰이지 않는 `DEFINITION_NAV_DEBUG_STORAGE_KEY` 삭제 — `72e49f8c`
  - [x] 사용자 결정 반영 — `18f31318`: 흐림 두 개를 "비활성 코드 흐리게 표시" 하나로 합쳤다(키 `editor.dimInactive.v1`, 기본 켬, 옛 키 이전). Pass 선택의 "모든 프로그램" 항목을 뺐다
  - [x] 나머지(분석기 탭 옮기기, `manualExtraFileIds` 코드 삭제)는 R6에서 했다 — `e00168a8`(분석기 도구 보기), R6 정리 커밋(코드 삭제)

#### R6. 전처리(키워드) 우측 세로 패널
- 계획 문서: `docs/plans/PREPROCESS_PANEL_UI_PLAN.md`
- 키워드·분석 문맥 조작을 상세 설정 팝오버에서 편집기 오른쪽 패널(접기·폭 조절, 아이콘 레일)로 옮긴다
- 패널 내용
  - 현재 파일의 키워드는 그룹 단위로 보인다. 그룹당 하나만 고를 수 있다
  - 그 밖의 키워드 섹션은 접어 둔다
- Phase 6 "프로파일 UI(§3.7)"의 자리다. 따로 만들지 않고 이 패널로 한다. 좌측 패널(R4)과 같은 패널 규칙(머리 영역, 접기, 폭 조절)을 쓴다
- 사용자 요청(2026-11-27): 상세 설정의 분석기 기능을 IDE 오른쪽 패널로. 기본은 접어서 아이콘 하나로 두고, 누르면 열린다
- 진행
  - [x] 1단계 — 17e2f6d6: 편집 영역(main) 오른쪽 열에 분석기 패널(`data-svv2-analyzer-panel`). 시작할 때 설정 대화상자의 분석기 부분(Host·Pass·프리셋·키워드 목록·브리지 초기화)을 DOM째 옮긴다. 대화상자는 일반 옵션만 남고 탭 줄은 숨긴다. 접힘(기본) 2.5rem 아이콘(ScanSearch), 펼침 22rem. 열림 상태는 localStorage `shader-viewer-v2.layout.analyzerOpen.v1`. 코드 페이지에서만 보이고, 임베드에서는 없다. 980px 이하에서는 편집기 아래 행
  - [x] 사용자 피드백(2026-11-27) — 016dd24d: 키워드 목록을 한 줄 행(26px, 설명은 툴팁, 행 클릭으로 토글, 긴 이름은 말줄임)으로. 목록 높이를 화면에 맞춰 키우고(분석기 패널은 화면 높이 - 17rem, 대화상자는 70vh까지) 가로 넘침을 없앴다. 왼쪽 끝을 끌어 폭 조절(256~900px, 두 번 누르면 기본값, panel-resize.ts에 왼쪽 손잡이 추가)
  - [x] 사용자 피드백 2(2026-11-27) — efe32caa: 오른쪽을 도구 막대로. 맨 오른쪽 세로 막대(2.5rem)에 도구 버튼(분석기 ScanSearch, 표시 설정 SlidersHorizontal)을 두고, 누르면 옆 보기에 그 도구가 열리고 다시 누르면 접힌다(localStorage `shader-viewer-v2.layout.toolPanel.v1`). 도구는 설정 대화상자의 한 부분이며 DOM째 오간다: 대화상자가 그 탭을 보이는 동안에는 대화상자에, 아니면 패널에 있다(패널에는 안내 문구). 대화상자는 분석기·일반 두 탭을 다시 갖고 기본 탭은 분석기. 패널은 도구 막대·탭 줄 높이부터 시작해 머리·버튼이 왼쪽 패널과 같은 선에 선다
  - [x] 이중 스크롤의 원인: 대화상자용 규칙이 패널로 옮긴 노드에 그대로 남았다. 분석기 본문(overflow auto) 안에 탭 패널(`.highlight-settings-panel` overflow auto, 내용이 4px 넘쳐 스크롤 막대가 생김)과 키워드 목록(`max-height` + overflow auto)이 각각 스크롤을 가져 세 겹이었다. 개별 매크로 탭을 열면 내용이 본문보다 길어져 바깥과 안쪽이 함께 보였다. 이제 패널은 본문 하나, 대화상자는 탭 패널 하나만 스크롤하고, 키워드 검색 칸은 스크롤 상단에 붙는다(sticky)
  - [x] 아이콘 버튼 정렬: 패널 접기·도구 막대·도구 버튼을 같은 정사각형(1.56rem)으로 맞추고, 접힌 패널 머리의 위 여백(0.34→0.45rem), 도구 막대 여백(0.42→0.45rem)·줄 높이(상태 문구 28.9px가 줄을 키웠다)·왼쪽 묶음의 아래 여백을 고쳐 윗줄 버튼이 모두 같은 y(49.7px)에 선다. 파일 페이지는 아래 Full source 띠의 1px 테두리 때문에 문서가 901px가 되어 페이지 스크롤 막대가 생기고, IDE가 100vw라 오른쪽 15px가 막대 밑에 가려졌다. 띠 높이에 테두리를 포함하고 IDE 폭을 100%로 바꿨다
  - [x] 사용자 피드백 3(2026-11-27) — d980acaf: 상단 Files 탭을 맨 오른쪽(Documents 뒤)으로. 파일 페이지에서 소스 패널이 닫혀 있으면 페이지 스크롤을 막아(`:has`) 소수점 반올림으로 생기던 스크롤 막대를 없앴다. 왼쪽 패널 접기 버튼은 화살표 대신 패널을 나타내는 아이콘(FolderTree, ListTree)이고 열린 상태는 눌린 모양(aria-expanded). 도구 막대는 자기 폭으로 맞춘다(container query: 600px 아래 상태 문구, 440px 아래 상세 설정 글자, 330px 아래 임베드 버튼을 숨김). 좁은 화면(≤980px, `ui/narrow-layout.ts`): 파일 패널은 접힌 채 시작하고 파일·심볼을 고르면 다시 접힌다. 두 패널이 접히면 버튼이 도구 막대 왼쪽 끝에 들어가 행을 차지하지 않는다. 도구 막대는 한 줄, 상세 설정은 아이콘, 오른쪽 도구 패널은 없고(내용은 상세 설정 창에), 미니맵을 끄고, 확대 버튼은 편집기 위에 떠 있다. 640px 이하는 상단 바도 한 줄이고 상태 문구와 임베드 버튼을 숨긴다. 375×812에서 코드 영역이 약 115~770px
  - [x] 사용자 요청(2026-12-01) 왼쪽 아이콘 레일 — 62acddf0: 오른쪽 도구 막대처럼 왼쪽 끝 세로 막대(2.5rem, `data-svv2-side-rail`)에 파일(FolderTree, 첫째, 기본 열림)·아웃라인(ListTree) 버튼을 두고 누르면 패널이 열리고 다시 누르면 접힌다. 열린 패널의 버튼은 눌린 모양(`is-active`, 왼쪽 표시선, aria-expanded). 패널 머리의 접기 버튼과 2.5rem 접힌 띠 규칙은 지웠다. 셸은 `grid-template-areas: "rail files outline main"`이고 접힌 패널은 0 폭 트랙. Graph 페이지는 아웃라인 버튼을 숨긴다. 버튼 이름은 "파일 열기/닫기"처럼 페이지와 관계없이 같다. 좁은 화면(≤980px): 레일 버튼이 도구 막대 왼쪽 끝에 가로로 서고, 패널은 편집기 위에 겹치는 서랍(도구 막대 아래, 폭 `min(22rem, 100% - 2.5rem)`)이다. 서랍은 한 번에 하나, 서랍 밖을 누르면 닫히고, 좁은 폭으로 들어서면 둘 다 닫힌다. 임베드에는 레일이 없다
  - [x] 2단계 — 276e382f: 현재 파일 키워드를 그룹 단위로(`docs/plans/PREPROCESS_PANEL_UI_PLAN.md` §3.2). 워커 `keywordContext`가 `groups`(지시문·선택지·선언 파일·줄, 지시문+선택지가 같은 선언은 한 번)를 함께 돌려주고 `state.highlightContextGroups`에 둔다. "현재 셰이더 컨텍스트"는 그룹 하나가 한 줄: 키워드 하나(`_ X` 또는 X)는 스위치, 둘 이상은 선택 상자(맨 앞 "끔", `_`가 없는 그룹은 "선택 안 함")와 그 위 작은 지시문 이름. 선언 위치는 툴팁("선언 위치: Lit.shader:120"). 고르면 그룹의 다른 선택지를 끄고 고른 것만 켠다(`onSelectKeywordGroupOption`). 섹션은 `<details>`로 접히고(현재 컨텍스트만 펼침, 머리에 개수) 연 상태는 페이지 동안 기억, 검색 중에는 맞는 섹션을 모두 펼친다. 저장된 사용자 정의는 맨 아래로. 새 i18n 키 `layout.highlightSettings.group.*`(4개 언어), 쓰지 않게 된 `currentContextListed` 삭제
  - [x] 사용자 요청(2026-12-01) 사이드 뷰 하나로 — e00168a8: 파일·아웃라인이 한 패널 칸을 나눠 쓰고(한 번에 하나), 오른쪽 도구 막대(분석기·표시 설정)는 왼쪽 레일 뒤쪽에 붙었다(구분선 뒤). `ui/side-views.ts`가 뷰 등록부다: 뷰마다 `register({ id, group: "panels"|"tools", icon, label, element, isAvailable?, onShow? })` 하나로 레일 버튼이 생기고, 패널 묶음 뒤에 도구 묶음이 등록 순서대로 선다. 누르면 그 뷰, 다시 누르면 칸을 접는다. 고른 뷰는 localStorage `shader-viewer-v2.layout.sideView.v1`(기본 files, 좁은 화면에서는 저장하지 않는다). 아웃라인은 Graph 페이지에서, 도구는 코드 페이지가 아니면 버튼이 숨는다. 도구는 설정 대화상자의 한 부분을 도구 칸(`data-svv2-tool-host`) 본문으로 옮기는 방식 그대로이고, 새 도구는 `highlight-preprocess-ui.ts`의 `toolDefs`에 한 항목을 더하면 된다. 폭 손잡이는 칸에 하나(`--svv2-side-width`, 180~900px, 옛 파일 패널 폭을 이어받음). 셸은 `"rail side main"`, 편집 영역(main)의 오른쪽 열은 없앴다. 좁은 화면: 레일 버튼 4개가 도구 막대 왼쪽에 서고(도구 막대 왼쪽 여백은 보이는 버튼 수 `--svv2-side-rail-count`로 계산), 도구도 서랍으로 열린다(전에는 좁은 화면에서 도구 패널이 없었다). 분석기 뷰가 열려 있으면 파일을 바꿀 때 키워드 목록도 새로 받는다(전에는 대화상자가 열렸을 때만)
  - [x] 사용자 요청(2026-12-01) 편집기 배율 — `d2151efb`: 배율 조절을 아이콘(−, +) 세그먼트 하나로 다시 그렸다. 데스크톱은 편집기 아래 얇은 상태 줄(1.7rem) 오른쪽, 좁은 화면은 편집기 위에 뜬 둥근 알약(버튼 2rem). 좁은 화면의 기본 배율은 65%(데스크톱 100%), 배율은 화면 종류별로 따로 저장한다(`shader-viewer-v2.editor.zoomPercent.narrow.v1`). 폭 경계를 넘으면 그 화면의 배율로 바뀐다. 퍼센트 버튼은 그 화면의 기본값으로 되돌리고 툴팁이 값을 말한다("배율 65%로 초기화"). 단계는 8%씩이 아니라 50·65·75·85·100·110·125·150·175·200 목록을 따른다(버튼, Ctrl+휠, 단축키). 글꼴은 0.5px 단위
  - [x] 정리 — `d19ba8c7`: 숨긴 의미 흐림 행(마크업, 동기화, 콜백, 문구 키)을 지웠다. 범위 흐림 스위치가 두 설정을 함께 바꾸므로 대화 상자를 열 때 초점도 그 스위치로 간다. `manualExtraFileIds`는 화면(숨긴 그룹, 선택·추가·목록), 콜백, 설정 타입, 저장 형식, 호스트 문맥(`AnalysisBridgeHostContext`), 후보 수집(`collectManualCandidates`), 요약 문구의 "수동 보조 파일: N개"까지 모두 지웠다. 옛 저장값의 이 필드는 읽을 때 버린다. 일반 패널 안에 남아 있던 작업 공간 전환기 사본(같은 data 속성이 두 번 있었다)도 지웠다. 설정 대화 상자의 일반·분석기 탭은 툴바 버튼으로 계속 쓰므로 남긴다

#### R8. Documents 탭 재디자인과 문서 재작성 (사용자 요청, 2026-11-27)
- 요청: 상단 Documents 탭을 사이트 기조(어두운 IDE 톤, Files·Index와 같은 머리·목록 규칙)에 맞게 개선한다. 내용을 지금 기능에 맞게 고치고 문서를 모두 다시 만든다. 문서 파일 방식도 필요하면 바꾼다
- 지금: `src/scripts/shader-ide/docs/content/<언어>/*.md` 10개씩(ko·en·zh·ja). 내용이 R4~R7·R6 이전 화면(옛 분석기 탭, 흐림 두 개, "모든 프로그램")을 설명한다
- 할 일
  1. 문서 목록을 다시 정한다(시작하기, 파일·검색, 편집기와 정의 이동, 분석기 패널과 키워드, Index, Graph, Workspaces, 단축키, 문제 해결)
  2. 화면 디자인: 왼쪽 목차·본문·오른쪽 섹션 목차, 코드·키보드 표기, 이미지 자리
  3. 파일 방식: 언어별 md 대신 문서 하나에 언어별 파일을 짝짓는 manifest(제목·순서·갱신일). 빠진 번역은 영어로 보이고 표시한다
  4. ko·en을 먼저 다시 쓰고, 다른 언어는 R9에서 옮긴다
- 진행 (2026-11-27 시작, 2026-12-01 완료)
  - [x] 파일 방식: `content/en/*.md`가 원본, 다른 언어 폴더는 같은 파일 이름의 번역. 번역이 없으면 영어 문서를 보이고 `fallbackLocale`로 표시(목록에 "EN" 태그, 본문 머리에 안내). frontmatter에 `updated`(갱신일)·`aliases`(옛 문서 id → 새 문서, 옛 `?doc=` 링크·저장된 세션용) 추가. 섹션은 start·reading·analysis·workspace·reference (`docs/help-doc-types.ts` `VIEWER_HELP_SECTION_IDS`, `content.config.ts`가 같은 목록을 쓴다)
  - [x] 지연 로딩: Documents 페이지만 본문까지 넣은 카탈로그를 심고, 다른 IDE 페이지는 목록(제목·요약)만 심는다(전에는 모든 페이지에 약 100KB). 본문은 `/ide-help-docs/<locale>.json`(`src/pages/ide-help-docs/[locale].json.ts`)에서 처음 문서를 열 때 한 번 받는다(`routing-help-docs.ts` `createHelpDocContentLoader`, 루트 `data-help-catalog-url`). MD 내보내기도 같은 로더를 기다린다
  - [x] 화면: 왼쪽 목록은 파일 트리처럼 한 줄 행(아이콘·제목, 요약은 툴팁, 섹션 머리는 작은 대문자). 본문은 가운데 47rem 열, 머리(섹션·갱신일, 제목, 요약, 번역 없음 안내), 본문, 이전·다음 링크. 오른쪽 "이 페이지" 목차(새 키 `docs.toc.title`, h2~h4만). 인라인 코드는 테두리 없는 옅은 바탕, kbd, 인용은 왼쪽 선 하나. 새 i18n 키 `docs.toc.title`·`docs.meta.updated`·`docs.fallback.notice`·`docs.pager.prev/next`·`docs.loading`·`docs.loadFailed`(4개 언어)
  - [x] 스크린샷 도구: `pnpm shots:help` (`tools/capture-help-screenshots.mjs`, `tools/_lib/headless-chrome.mjs`). 설치된 Chrome/Edge를 DevTools 프로토콜로 직접 몰아 의존성 없이 찍는다. 장면마다 새 브라우저 문맥(빈 저장소), 결과는 `book/public/images/ide-help/<locale>/<name>.webp`. 장면: layout(번호 표시), files-filter, editor-hover, analyzer, keywords, inactive-code, display, index, graph(깊이 1), workspaces(예제 워크스페이스를 localStorage에 심음), mobile. ko는 찍었고 en은 아직
  - [x] 문서와 마무리 — 79e922cf: 새 문서 10개(getting-started, files-and-search, editor-navigation, symbol-index, graph, analyzer-keywords, display-settings, workspaces, shortcuts, troubleshooting)를 ko·en으로 새로 썼다. 기능·단축키·UI 이름은 코드와 브라우저에서 확인한 것만 적었다(이 Monaco 빌드에 없는 Shift+F12, 숨긴 "Direct HLSL Link"는 적지 않는다). 옛 문서 id는 `aliases`로 새 문서에 이어진다(overview → getting-started, intellisense-* → editor-navigation·analyzer-keywords·display-settings, workspace-files → workspaces). 옛 ko·en·zh·ja 문서와 `book/public/images/ide-help/intellisense/`를 지웠다. zh·ja는 R9까지 영어 문서가 "EN" 태그와 안내로 보인다. ko·en 스크린샷 11장씩
    - `index.md`는 glob loader가 폴더 id(`en`)로 바꿔 목록에서 빠지므로 Index 문서 파일은 `symbol-index.md`다
    - 본문의 `?doc=<id>` 링크는 새로 고침 없이 문서를 바꾼다(수정 키·새 탭은 그대로). 목록 기호(`ul`·`ol`)는 전역 초기화를 덮어 다시 보인다. 오른쪽 목차는 문서 영역 폭 1000px부터(전에는 1200px, 1440px 화면에서 안 보였다). 휴대폰 스크린샷(`mobile.webp`)은 15rem 폭으로 줄인다
    - 확인: 1440·1600 데스크톱, 375 모바일(가로 넘침 없음), ko·en·zh 경로, 옛 id 주소, 이전·다음, 목차, 이미지 확대. `check`(0 오류, 힌트 11 기준선), `check:runtime`, `check:ide-layout`, `check:keywords`, `check:seo-indexability` 통과
    - 본문 지연 로딩은 안전망이다: 상단 메뉴 이동은 페이지 전체를 새로 열어 Documents 페이지는 늘 본문을 심은 채 열린다. 다른 페이지 HTML은 약 15KB(목록만), Documents는 약 90KB
  - [x] 도움말 갱신(2026-12-01) — `31fc7c4f`: 왼쪽 막대·사이드 칸 하나(R6), 키워드 그룹·섹션 접기(R6 2단계), 배율(좁은 화면 65%), 모바일(상단 메뉴 버튼, 열린 탭 목록, 서랍) 변경을 ko·en 문서(getting-started, analyzer-keywords, display-settings, editor-navigation, shortcuts, troubleshooting)에 반영했다. 스크린샷 도구의 선택자를 새 구조(`data-svv2-side-view-button`, `data-svv2-tool-host`, `data-svv2-tool-body`)로 바꾸고, 화면 구성 번호를 레일 버튼·사이드 칸·배율 기준으로 다시 매겼다. ko·en 스크린샷을 다시 찍었다

#### R10. 의존성 업데이트 (사용자 요청 2026-11-27, 시작·완료 2026-12-02)
- 지금(2026-11-27 `pnpm outdated`): Node 22.12(.nvmrc), Monaco 0.52.2(CDN, `src/scripts/shared/monaco/monaco-cdn.ts`)
  - 메이저: astro 5.17.2→7.4.13, @astrojs/mdx 4.3.13→8.1.6, typescript 5.9.3→7.0.2, lucide 0.575→1.81, mermaid 11.12→12.3, katex 0.16→0.19, remark-directive 3→4, remark-directive-rehype 0.4→1.0, remark-github-admonitions-to-directives 1→2, @types/node 22→26
  - 마이너·패치: @astrojs/sitemap 3.7.6, @astrojs/check 0.9.12, tailwindcss·@tailwindcss/vite 4.3.5, @tailwindcss/typography 0.5.20, astro-expressive-code 0.44.4, sanitize-html 2.18.2, @types/sanitize-html 2.16.2, fflate 0.8.3
- 순서(단계마다 커밋 하나, 각 단계 뒤 `pnpm verify`·`check:cf-pages-limits`·브라우저 확인)
  1. 마이너·패치 묶음. 위험이 작다
  2. Astro 7(+ mdx 8, expressive-code): 6·7 이전 안내를 먼저 읽는다. 바뀔 곳: content collection(`src/content.config.ts` glob loader, `getCollection`), `import.meta.glob`로 md의 `compiledContent`·`rawContent`를 쓰는 곳(`docs/help-docs.ts`, 책 페이지), 정적 엔드포인트(`*.json.ts`), Node 엔진 요구(.nvmrc·engines·`ensure-supported-astro-runtime.mjs`). 결과 비교: 빌드한 페이지 수, sitemap, `check:seo-indexability`, 책 페이지 몇 개의 HTML 차이
  3. markdown 플러그인(remark-directive 4, remark-directive-rehype 1, admonitions 2, katex 0.19, mermaid 12): 책 본문의 지시문·수식·다이어그램 렌더 결과를 전후 비교
  4. lucide 1.x: 쓰는 아이콘(FolderTree, ListTree, ScanSearch, SlidersHorizontal, FileText 등)의 이름·가져오기 방식 변경 확인
  5. Monaco 최신판(CDN 버전 상수): 호버·정의 이동·semantic token·미니맵·확대를 브라우저로 확인
  6. TypeScript 7: `@astrojs/check`·`astro check`가 지원하는지 확인. 지원하지 않으면 5.x 최신에 머문다
  7. @types/node는 실제 Node(.nvmrc)와 같은 메이저로 맞춘다(26으로 올리지 않는다)
- 끝: `pnpm verify` 전 단계 통과, 배포본 크기·파일 수 한도 안
- 진행
  1. [x] 마이너·패치 — 5f4c68db
     - astro 5.17.2→5.18.2, @astrojs/check 0.9.12, @astrojs/sitemap 3.7.6, tailwindcss·@tailwindcss/vite 4.3.5, @tailwindcss/typography 0.5.20, sanitize-html 2.18.2, @types/sanitize-html 2.16.2, astro-expressive-code 0.41.7→0.44.4(astro 5를 지원한다. 지금 빌드에서 expressive-code 블록을 쓰는 페이지는 없다), fflate 0.8.3, @types/node 22.19.11(.nvmrc와 같은 22. 7단계는 이것으로 끝)
     - pnpm: `node_modules`는 pnpm 11.7.0이 만든 것이고(저장소 `D:/Files/.pnpm-store/v11`) 전역 pnpm은 10.28이라 `pnpm add`가 저장소 불일치로 멈춘다. 설치는 `npx pnpm@11.7.0`으로 했다. pnpm 11은 설치 스크립트 허용 여부를 `pnpm-workspace.yaml` `allowBuilds`에 적게 한다: esbuild·sharp 모두 false(전에도 건너뛰었다, `.modules.yaml` `ignoredBuilds`). `package.json`에 `packageManager`는 넣지 않았다(전역 pnpm 10이 다른 버전을 내려받으려 한다)
     - lockfile에 없던 `node_modules`의 pagefind가 정리되었다
     - 확인: `pnpm verify`(7개), `check`(0 errors), `check:cf-pages-limits` PASS, 브라우저(문서 탭, Lit.shader: 콘솔 오류는 로컬에 없는 `/api/site-counter`뿐)
     - 진행 상태 기록: acff6162
  4. [x] lucide 0.575→1.84 — 04d214b0
     - 가져오기 방식(`import { X } from "lucide"`, `IconNode` 배열)은 그대로다. 쓰는 아이콘 35개 중 둘이 1.x에서 다른 이름의 별칭이 되어 본래 이름으로 바꿨다: `MoreVertical`→`EllipsisVertical`(작업공간 메뉴), `Trash2`→`Trash`(그래프 노드 삭제. 1.x의 `Trash`가 예전 `Trash2`처럼 세로선 두 개가 있는 모양이다)
     - 1.85.0이 아니라 1.84.0: 1.85.0은 하루 전(2026-12-01)에 나와 pnpm 11의 최소 출시 기간에 걸리고, 그대로 받으면 `pnpm-workspace.yaml`에 `minimumReleaseAgeExclude`가 붙는다. 예외를 남기지 않으려고 기간을 넘긴 1.84.0을 썼다
     - 확인: `tsc --noEmit`, `pnpm verify`(7개), `check:cf-pages-limits` PASS, 브라우저(Lit.shader 툴바·메뉴 아이콘, 그래프 노드 삭제 아이콘 99개: 빈 SVG 없음, 실패한 요청은 `/api/site-counter`뿐)
  2. [x] Astro 5.18→7.4.13, @astrojs/mdx 4.3→8.1.6 — 156d8269
     - `.nvmrc` 22.12.0→22.23.5(astro 7은 Node >=22.23.4. Cloudflare Pages 대시보드에 `NODE_VERSION` 환경 변수가 있으면 그것이 `.nvmrc`보다 이긴다: 사용자 확인)
     - Astro 7의 기본 Markdown 처리기는 Sätteri이고 remark·rehype 플러그인을 돌리지 않는다. `@astrojs/markdown-remark` 7.3.10을 설치하고 `markdown.processor: unified({ remarkPlugins, rehypePlugins })`로 옮겼다(`markdown.remarkPlugins`·`rehypePlugins`는 deprecated). 우리 플러그인(remark-docs-content, rehype-markdown-presentation 등)을 그대로 쓰려면 unified가 맞다
     - `src/content.config.ts`: `z`를 `astro:content` 대신 `astro/zod`에서 가져온다(`astro:content`의 `z`는 Astro 8에서 빠진다)
     - Markdown 결과 비교: 같은 소스로 Astro 5와 7에서 `dist/ide-help-docs/*.json`(Markdown을 거치는 것은 도움말 문서뿐)을 만들어 비교했다. 다른 것은 표 안 줄바꿈 위치뿐이고(문서마다 글자 수가 같다) 화면에는 차이가 없다
     - Vite 8(rolldown)의 빌드 경고 두 개(큰 청크, file-view.ts 동적 가져오기)는 Astro 5 빌드에도 있던 것이다
     - 확인: `pnpm verify`(7개, `check` 0 errors·0 warnings), `check:cf-pages-limits` PASS, 브라우저(Lit.shader, 도움말 JSON 200·표 7개, 실패한 요청은 `/api/site-counter`뿐)
  3. markdown 플러그인 — 올리기 전에 쓰지 않는 것을 뺐다(사용자 결정 2026-12-02 "빼고 진행")
     - a. [x] 쓰지 않는 의존성 제거 — 6929f452: `mermaid`·`gray-matter`(어디서도 가져오지 않는다. mermaid는 ```mermaid 블록을 `div.mermaid`로 바꾸기만 하고 그리는 코드가 없었다), `remark-math`·`rehype-katex`·`katex`(도움말 문서에 수식이 없는데 KaTeX CSS·폰트가 사이트 전체에 들어갔다), `astro-expressive-code`(+ `ec.config.mjs`, 코드 블록이 없다), `@astrojs/mdx`(`.mdx` 파일이 없다). 이것들에만 걸린 CSS(`.mermaid`, `.katex-display`, `.expressive-code`)와 rehype-markdown-presentation의 mermaid 처리도 뺐다
       - 결과: 도움말 JSON은 바이트까지 같다. 사이트 CSS 232KB→200KB, 배포 파일 4791→4730개
       - 확인: `pnpm verify`(7개), `check` 0 errors·0 warnings, `check:cf-pages-limits` PASS
     - b. [x] Markdown 처리기를 unified에서 Sätteri로 — 59deaf9c
       - 판단: a 뒤에 unified 쪽에서 결과에 쓰이던 것은 표를 `div.md-table-wrap`으로 감싸는 일뿐이었다. remark-docs-content는 `/book/` 아래 파일에만 작동하는데 그런 Markdown이 없다(죽은 코드). 지시문·GitHub 알림 상자(`> [!NOTE]`)·외부 링크는 도움말 문서에 하나도 없다. Sätteri는 Astro 7의 기본 처리기이고(astro가 이미 의존한다, Linux 바이너리 포함), unified는 이제 따로 설치하는 선택 사항이다. 그래서 Sätteri로 옮기고 3단계의 플러그인 올리기(remark-directive 4 등)는 할 일이 없어졌다
       - 바꾼 것: `@astrojs/markdown-satteri` 0.4.10을 넣고 `markdown.processor: satteri({ hastPlugins: [markdownTableWrap] })`. 표 감싸기는 `src/plugins/markdown-table-wrap.mjs`(hast 플러그인, `ctx.wrapNode`)로 옮겼다. 뺀 것: `@astrojs/markdown-remark`, remark-directive, remark-directive-rehype, remark-github-admonitions-to-directives, rehype-external-links, remark-docs-content.mjs, rehype-markdown-presentation.mjs, 알림 상자 CSS(`.md-admonition*`)
       - 같은 이유로 뺀 것: `@tailwindcss/typography`와 `.doc-prose` CSS 전부(마크업 어디에도 `doc-prose`가 없다. typography는 이 클래스에만 쓰였다)
       - 결과 비교: 도움말 JSON(4개 언어)이 unified 결과와 다른 것은 각 문서 HTML 끝의 줄바꿈 하나뿐이다(heading id, 표, 이미지, 문장부호가 같다). 사이트 CSS 200KB→177KB
       - 확인: `check` 0 errors·0 warnings, 브라우저(도움말 단축키 문서: 표 4개가 모두 `.md-table-wrap` 안, overflow-x auto, 시작하기 문서: 이미지 2개 로드, heading id 정상), `pnpm verify`(7개), `check:cf-pages-limits` PASS
       - 남은 정리: `src/lib/doc-routes-core.mjs`의 `rewriteMarkdownHref`는 이제 쓰는 곳이 없다(예전 `book` 문서 경로 라이브러리. SEO 정책이 같은 파일의 다른 함수를 쓰므로 R10 밖에서 정리)
  5. [x] Monaco 0.52.2(jsDelivr AMD)→0.58.0(npm ESM, Vite 번들) — 70750e27
     - 이유: Monaco 0.53부터 AMD 빌드는 deprecated·지원 없음이고 워커 진입 파일(`base/worker/workerMain.js`)이 없어졌다. 그래서 CDN 상수만 올리는 방식은 쓸 수 없다
     - `src/scripts/shared/monaco/monaco-loader.ts`(monaco-cdn.ts 대체): `import("monaco-editor")`를 필요할 때 불러오고, 워커는 `monaco-editor/editor/editor.worker?worker` 하나. jsDelivr 요청이 없어졌다
     - 진입점: 0.56의 `features/register.all`은 문서 시맨틱 토큰(`documentSemanticTokens`)이 빠져 있어 분석기 색과 비활성 코드 흐리게 처리가 사라졌다(브라우저에서 발견). AMD `editor.main`과 같은 묶음인 공식 전체 진입점 `monaco-editor`를 쓴다. TS·CSS·HTML·JSON 언어 서비스 워커 파일도 배포물에 들어가지만(파일 4730→4826개, 가장 큰 ts.worker 7MB) 그 언어 모델을 만들 때만 받으므로 이 사이트에서는 내려받지 않는다
     - Cloudflare Pages 무료 플랜: 배포는 로컬 빌드 후 `wrangler pages deploy dist`(직접 업로드)라 Cloudflare는 빌드하지 않는다. 한도는 파일 2만 개·파일당 25MiB이고 `check:cf-pages-limits --plan free` 통과
     - 하이라이트 비교: 0.52 빌드와 0.58 빌드에서 Lit.shader·Lighting.hlsl의 보이는 줄마다 토큰 글자·색·기울임·굵기·투명도를 재어 비교했다. 84개 줄이 모두 같다(시맨틱 토큰 색, 비활성 `#if` 흐리게 처리 포함). 호버(LightingLambert)·찾기 창·codicon 폰트도 확인
     - 확인: `tsc`, `pnpm verify`(7개), `check:cf-pages-limits` PASS
  6. [x] TypeScript 5.9.3→6.0.3 — 3e3ebc48
     - TS 7(7.0.2)은 하지 않는다: `@astrojs/check` 0.9.12(최신)의 peer가 `typescript ^5 || ^6`이다. TS 6은 TS 7로 가는 중간 판으로, 7에서 오류가 될 설정을 미리 알린다
     - `tsconfig.json`: TS 6에서 deprecated인 `baseUrl`(TS5101 오류)과 짝인 `paths`(`@/*`, 쓰는 곳 없음)를 지웠다
     - 확인: `tsc` 0 errors, `check` 0 errors·0 warnings, `pnpm verify`(7개, `run-ts-fixture-check`의 TS 컴파일 포함), `check:cf-pages-limits` PASS
     - 그대로 둔 것: `@types/node`는 22(.nvmrc 22와 맞춘다, 1단계)
  - R10 뒤에 할 만한 구조 개선(2026-12-02, 5단계에서 드러남. 결정: 사용자 2026-12-02 — 1은 가벼운 검사로, 2 진행, 3은 `getWorker` 경고만, 5 진행)
    1. [x] 편집기 기능 검사 — ec35a697. Monaco를 `register.all`로 불렀을 때 시맨틱 토큰·흐리게 처리가 사라졌는데 `pnpm verify`는 통과했다. 브라우저 비교 대신 가벼운 정적 검사를 넣었다
       - `tools/checks/check-monaco-features.mjs`(`check:runtime`에 들어감, 0.1초): `monaco-loader.ts`의 `import("…")` 진입점과 `?worker` 지정자를 읽어 `node_modules`에서 푼다. 진입점의 정적 상대 import를 따라가며, 뷰어가 등록하는 provider·쓰는 동작의 편집기 기여 모듈 9개(시맨틱 토큰, 호버, 자동 완성, 시그니처 도움말, 정의·참조, 문서 기호, 다시 토큰화, 찾기, 접기)가 닿는지 본다
       - 확인: 지금 진입점(`monaco-editor`, 모듈 1057개) 통과. `--entry monaco-editor/features/register.all`이면 `documentSemanticTokens.js`가 빠졌다며 실패한다(5단계의 회귀 그대로)
       - 브라우저 렌더 비교(토큰 색·투명도)는 verify에 넣지 않는다. Monaco를 올릴 때 수동으로 한다(5단계 "하이라이트 비교")
    2. [x] Monaco 타입 — ba2df04e. `MonacoLike`(`runtime-state-types.ts`)·`MonacoApi`(`monaco-loader.ts`)·`monaco-languages.ts`의 자체 구조 타입을 `typeof import("monaco-editor")`로 바꿨다. 편집기·모델 객체(`state.editor`, `byFileId`의 모델)는 아직 `any`다
       - 타입이 드러낸 것: 문서 기호에 Monaco가 요구하는 `tags`가 빠져 있었다(넣음). 확대·주석 단축키의 옛 KeyCode 이름(`US_EQUAL`·`US_MINUS`·`KEY_0`·`US_SLASH`) 대체 경로는 버전이 고정된 지금 죽은 코드라 지웠다(동작은 같다: 전에도 `Equal`·`Minus`·`Digit0`·`Slash`를 골랐다). 테마의 `semanticHighlighting`·`semanticTokenColors`는 Monaco standalone 테마가 읽지 않는다(시맨틱 토큰 색은 `rules`의 `type.modifier` 규칙에서만 찾는다). 같은 색이 `rules`에 모두 있어 지웠고, `as unknown as` 캐스트가 없어졌다. Monarch 정의는 `languages.IMonarchLanguage`로 타입을 붙였다
       - `monaco-loader.ts`: Monaco 0.58 타입이 `MonacoEnvironment`를 전역으로 선언하므로 자체 `declare global`을 지웠다
       - 확인: `tsc` 0 errors, `pnpm verify`(7개). 브라우저(빌드 미리보기): Lighting.hlsl 첫 42줄의 토큰 글자·색·기울임·굵기·투명도가 0.52·0.58 기준과 모두 같다(흐리게 처리 84개 토큰). 요청된 워커는 편집기 워커 하나, 경고 없음. Ctrl+=·Ctrl+-·Ctrl+0(좁은 화면 기본 65%) 동작
    3. [x] Monaco 진입점 줄이기: 하지 않는다 — ba2df04e(`getWorker` 경고만). 줄이려면 Monaco가 권장하지 않는 내부 경로를 직접 가져와야 하고, 5단계의 회귀가 바로 그 방식에서 생겼다. 쓰지 않는 언어 서비스 워커(ts.worker 7 MB 등)는 배포물에 남지만 요청되지 않는다. `getWorker`는 편집기 워커가 아닌 요청(`editorWorkerService` 밖의 label)에 콘솔 경고를 남기고 편집기 워커를 준다
    4. [x] 쓰지 않는 의존성 검사 — 2c0318ac. 이번에 13개가 모르게 남아 있었다. knip 같은 새 의존성 대신 `tools/checks/check-unused-dependencies.mjs`(`check:runtime`): `package.json`의 패키지마다 `src`·`tools`·`tests`·`astro.config.mjs`에서 import(CSS `@import` 포함)되는지 본다. import 없이 쓰는 것(`astro check`, `tsc`, `@types/*`)은 이유와 함께 목록에 둔다
    5. [x] 예전 `book` 사이트 잔재 정리 — 43a79fe8. `book/public`(지금의 publicDir), 옛 코드 페이지 301 리다이렉트, 홈 경로 정책은 그대로 둔다
       - 깨진 링크: 모든 IDE 페이지의 SEO 보조 링크(`IdeLayout.astro` `seoSupportLinks`)에 "빠른 시작" → `/00-getting-started`(book 첫 장, 지금 404)가 있었다. 지웠다
       - 지운 모듈: `doc-routes-core.mjs`(가져다 쓰는 곳 없음), `doc-source-path.mjs`, `docs-locale-config.mjs`, `i18n-text.ts`(키 45개 중 39개가 book 문서 사이트 문구였고 남은 것은 사이트 이름뿐이라 `site-config.ts`로 옮김)
       - `seo-route-policy.mjs`: `book/` 문서 색인(`getDocsRouteIndex`, 늘 비어 있었다)과 `doc`·`imported` 경로 분기, `getDocsRouteEntries`, `isLocalizedContentAvailable`, 정책의 `relativePath` 필드. `check-seo-indexability.mjs`: `doc` 경로 구조화 데이터 검사와 `data-docs-main` noindex 수집(그 표식은 어디에도 없다)
       - `i18n.ts`는 `Locale`·`withLocalePrefix`만, `seo.ts`는 문서 페이지 SEO 메타(`buildDocsSeoMetadata`)를, `site-config.ts`는 쓰지 않는 홈 SEO 문구·GitHub 링크·기술 블로그 버튼·`QUICK_LINKS`(역시 `/00-getting-started`)를 뺐다. `path-utils.ts`는 `trimSlashes`만
       - `site.css`: 문서 사이드바 폭 변수, 홈 셸 글꼴(`.home-shell`·`.home-display`·`--font-home-*`), `.toc-link`, 사이드바 크기 조절 핸들 규칙. Google Fonts에서 그 규칙만 쓰던 IBM Plex Sans(KR)·Source Serif 4를 뺐다
    6. [x] pnpm 고정 — 83d6c2de. `package.json` `packageManager: "pnpm@11.7.0"`(지금 `node_modules`를 만든 판). 전역 pnpm 10.28로 `pnpm`을 불러도 11.7.0으로 바뀌어 돈다(`pnpm -v` → 11.7.0). `pnpm install --frozen-lockfile --offline`은 "Already up to date"
  - 작업 저장·워크스페이스 검토(사용자 요청 2026-12-02. W1~W7 진행 결정: 사용자 2026-12-02)
    - 저장 구조: 모든 워크스페이스(파일 원문 포함)가 localStorage 키 하나(`shader-viewer-v2.virtual-workspace:<versionDir>`)의 JSON이다. 편집하면 160ms 뒤 그 JSON 전체를 다시 쓰고(`editor-document-controller.ts` `sendDocumentUpdate`), 파일 원문을 탭별 sessionStorage에도 따로 쓴다. 가상 파일을 열 때는 sessionStorage 사본이 워크스페이스보다 먼저다
    - [x] W1 — d82084e9. 공유 내용은 새 워크스페이스("공유 <날짜 시각>")로 연다. 지금 워크스페이스가 비었으면 그것을 쓰고, 같은 파일을 가진 워크스페이스가 있으면 그리로 전환한다(같은 링크를 다시 열 때). `openVirtualWorkspaceForSharedFiles`, 검사 `check-workspace-persistence`(`check:runtime`)
    - W1(높음, 작업 유실) 공유 링크(`?svws=`)를 열면 확인 없이 **지금 활성 워크스페이스를 비우고** 공유 내용으로 덮어쓴 뒤 저장한다(`share-link.ts` `applyWorkspaceSharePayload`의 `resetVirtualWorkspaceState`, `startup-flow.ts`). 고침: 공유 내용은 새 워크스페이스로 연다(`createNamedVirtualWorkspace`). 서드파티 페이지의 임베드는 브라우저가 저장소를 분리하므로 사용자 본인 워크스페이스에는 닿지 않는다
    - [x] W2 — 3b25c7ea. `bootstrap/pending-workspace-edits.ts` `commitPendingWorkspaceEdits`: 열린 가상 파일의 편집기 내용을 동기로 워크스페이스에 넣고 한 번 저장한다. 워크스페이스 전환·생성·삭제, ZIP 내보내기, 공유 링크 만들기, `pagehide`·`beforeunload`·탭 숨김(`visibilitychange`, 모바일에서는 이것이 마지막 기회일 수 있다)에서 먼저 부른다
    - W2(높음) 남은 편집 유실: 디바운스(160ms) 중인 편집을 워크스페이스 전환·새로 만들기가 반영하지 않고 버린다(`dropRuntimeFile`이 타이머를 지움). `pagehide`·`beforeunload`는 탭·커서만 저장하고 편집은 반영하지 않는다. ZIP 내보내기도 워크스페이스 상태를 읽어 마지막 160ms가 빠질 수 있다. 고침: 남은 편집을 동기로 반영하는 함수 하나(`model.getValue()`는 동기)를 전환·생성·내보내기·`pagehide` 앞에서 부른다
    - [x] W3 — 4d9174c3. 저장할 때마다 결과(`persistVirtualWorkspaceState` → `boolean`, `onVirtualWorkspaceSaveResult`)를 알린다. 실패하면 활동 표시줄에 오류 알림과 "ZIP 내보내기" 버튼이 남고, 다음 저장이 성공하면 사라진다(`clearActivityNotice`는 자기 알림일 때만 지운다). 검사: `check-workspace-persistence`의 용량 초과 경우
    - W3(높음) 저장 실패를 알리지 않는다: `safeLocalStorageSet`이 용량 초과(브라우저마다 약 5 MB)를 삼킨다. 사용자는 저장된 줄 알고 계속 편집한다. 고침: 실패를 돌려주고 상태 표시줄에 경고하며 ZIP 내보내기를 권한다
    - [x] W4 — e73f9e8c. 워크스페이스마다 `revision`을 두고, 저장(`commit`)은 자기가 마지막으로 본 revision을 적어 보낸다. 그사이 다른 탭이 저장했으면 저장소가 거절하고(`WorkspaceConflictError`, IndexedDB는 확인과 쓰기가 한 트랜잭션) 아무것도 쓰지 않는다. 저장에 성공하면 `BroadcastChannel`로 다른 탭에 알리고, 알림을 받거나 거절당한 탭은 저장소를 다시 읽어 합친다(`syncVirtualWorkspaceFromStore`, 저장 큐 안에서 돌아 저장과 섞이지 않는다). 합치기는 3방향이다: 마지막으로 함께 본 내용을 기준으로 한쪽만 바꾼 파일은 그쪽을 따르고, 같은 파일을 양쪽이 다르게 바꿨을 때만 충돌이다. 충돌이면 이 탭의 내용을 통째로 새 워크스페이스("이름 (2)")에 두고 사용자는 거기서 계속하며, 원래 워크스페이스는 다른 탭의 내용을 가진다. 알림으로 알린다. 한쪽이 지우고 다른 쪽이 고쳤으면 고친 쪽이 남는다. 선택 폴더·접힌 폴더 같은 보기 설정은 충돌로 치지 않는다. 열린 파일은 바뀐 구간만 고쳐 넣어(`replaceChangedModelText`) 탭·커서·되돌리기 기록이 남는다. 저장할 내용은 저장 차례가 왔을 때 그때 상태로 만든다(실패하면 저장소는 그대로라 다음 저장이 다시 보낸다. W5·W6의 "실패 후 전체 쓰기"는 없앴다). 검사: `check-workspace-persistence`(다른 탭 알림, 다른 파일은 합침, 같은 파일은 사본, 지움과 고침). 브라우저 확인: 두 탭에서 같은 파일을 번갈아 고치면 다른 탭 편집기에 바로 반영되고 거절·알림 없이 저장됨(revision 3)
    - W4(중간) 여러 탭: 탭마다 모든 워크스페이스를 메모리에 들고 통째로 쓴다. `storage` 이벤트를 듣지 않아, 오래 열린 탭이 저장하면 다른 탭에서 만든 워크스페이스·편집을 지운다. 고침: `storage` 이벤트로 다른 워크스페이스를 다시 읽고, 활성 워크스페이스만 쓴다(워크스페이스별 키)
    - [x] W5·W6 — 2fd8129e. 저장소를 `state/workspace-store.ts`의 `WorkspaceStore`(워크스페이스별 경로→원문, `load`·`commit`·`listBackups`) 뒤로 옮겼다. 구현은 IndexedDB(파일 하나가 레코드 하나, `commit`은 트랜잭션 하나라 반쯤 저장되는 일이 없다, 스키마는 DB 버전과 `upgradeDatabase` 단계), 열 수 없으면 localStorage(이전 형식), 그것도 없으면 메모리. 이전 localStorage 데이터는 IndexedDB가 비어 있을 때 한 번 옮기고, 옮긴 뒤에만 지운다. IndexedDB에 이미 워크스페이스가 있는데 옛 키가 다시 생기면(이전 버전 탭이 쓴 경우) 더 오래된 데이터이므로 덮어쓰지 않고 백업으로만 둔다. 저장은 마지막 저장과 비교해 바뀐 파일·설정만 보낸다(`buildStoreChange`). 실패한 뒤에는 다음 저장이 전부 다시 쓴다(W4에서 바뀜: 실패한 저장은 아무것도 쓰지 않으므로 다음 저장이 남은 변경을 다시 보낸다). 읽지 못한 데이터(깨진 JSON, 더 새 형식, 모양이 틀린 레코드)는 백업으로 옮기고 지우지 않으며, 알림의 "백업 내려받기"로 JSON을 받을 수 있다. 저장소를 아예 읽지 못하면 그 위에 쓰지 않고 "저장되지 않음" 알림을 띄운다. 시작할 때 Monaco·매니페스트와 함께 불러와(`loadVirtualWorkspaceState`) 첫 분석 전에 메모리에 있다. 분석기는 전처럼 메모리 상태를 동기로 읽는다(`setWorkspaceSourceProvider`). 가상 파일의 sessionStorage 초안은 없앴다(패키지 파일 편집만 탭별로 남긴다). `navigator.storage.persist()`는 Firefox가 권한 창을 띄워 넣지 않았다. 검사: `check-workspace-persistence`(바뀐 것만 쓰기, 실패 후 전체 쓰기, 못 읽은 데이터 보존). 브라우저 확인(빌드 미리보기): 기존 localStorage 워크스페이스 3파일이 IndexedDB로 옮겨지고 옛 키가 지워짐, 편집이 IndexedDB에 저장되고 sessionStorage 초안이 없음, 워크스페이스 include(`MyTint` → `virtual:Assets/MyLib.hlsl:4`)와 패키지 include(`TransformObjectToHClip` → `<CORE>/ShaderLibrary/SpaceTransforms.hlsl:108`) 호버 정상, 깨진 JSON은 백업되고 알림·"백업 내려받기"가 보임
    - W5(중간) 저장된 JSON을 읽지 못하면 빈 상태로 시작하고, 첫 저장이 원래 데이터를 덮어쓴다(`createInitialVirtualWorkspaceState`의 `catch`). 고침: 읽지 못한 원문을 백업 키에 옮긴 뒤 시작한다
    - W6(낮음, 구조) 편집마다 모든 워크스페이스의 원문을 직렬화하고, 원문을 sessionStorage에도 둔다(진실의 원천이 둘). W2가 고쳐지면 가상 파일의 sessionStorage 사본은 필요 없다. 장기적으로는 IndexedDB(워크스페이스·파일 단위 저장, 용량 여유)
    - [x] W7 — 1e94d047. ZIP 내보내기도 단일 파일 다운로드(`triggerFileDownload`)처럼 다음 틱에 해제한다
    - W7(낮음) ZIP 내보내기가 `a.click()` 직후 `URL.revokeObjectURL`을 불러, 일부 브라우저에서 다운로드가 끊길 수 있다. 다음 틱에 해제한다
    - 권하는 순서: W1 → W2 → W3 → W5 → W4 → W6·W7
  - [x] 폴더 이름 `src/scripts/shader-viewer-v2` → `src/scripts/shader-ide` — f48cc200(사용자 요청 2026-12-02: 이름 끝의 V2를 없앤다). `shader-viewer`는 v1 재유입을 막는 `check-no-v1-viewer-runtime`이 `shader-viewer/bootstrap` 경로를 금지해 쓸 수 없고, 사이트가 이미 IDE라는 이름을 쓴다(`IdeLayout.astro`, `ide-help-docs`). 바꾼 것은 폴더를 가리키는 경로(import, 검사·도구·테스트, 계획·명세·가이드 문서)뿐이다. 이름표는 그대로 둔다: 저장소 키 `shader-viewer-v2.virtual-workspace:…`(바꾸면 사용자 워크스페이스를 못 읽는다), CSS 클래스 `.shader-viewer-v2-*`와 `src/styles/shader-viewer-v2.css`, Monaco owner·로그 접두사, `ViewerV2*` 타입 이름. 작업 로그와 날짜가 붙은 리뷰는 당시 경로를 남긴다

#### R11. 렌더링 환경 설정(플랫폼 · URP 에셋 · 엔진 설정)과 프리셋 점검 (사용자 요청 2026-11-27, 설계 변경 2026-12-01 — 0~6단계, 마무리 점검, 남은 일 1~4 완료 2026-12-02)
- 결정(사용자, 2026-12-01)
  - 플랫폼 선택과 품질 프리셋을 따로 둔다. "iOS 모바일"은 플랫폼 Metal + 모바일 품질 프리셋의 조합이다
  - 키워드를 직접 고르는 대신, Unity의 URP Asset 인스펙터처럼 **설정을 만지면 그 설정이 켜는 키워드·define이 바뀌는** 방식으로 바꾼다
  - Unity 엔진 설정(Player·Graphics·Quality·XR)도 같은 방식으로 조절한다
  - 순서: **0(주입 define 재검토)을 먼저 한다**. 설정이 바꾸는 define이 정확하려면 Unity가 넣는 define부터 맞아야 한다
- 0단계 전 상태(2026-12-01)
  - 키워드 프리셋: `highlight-macro-controls.ts` `HIGHLIGHT_MACRO_PRESETS` 13개(None, Lit, ComplexLit, Terrain Lit, Lit+Lightmaps, Lit+Forward+, Lit+Deferred Decals, Lit+Reflection Probes, Lit+DOTS, Lit+Motion Vectors, Lit+Probe L1/L2). `check:keywords`는 대상 Pass가 키워드를 선언하는지, 그룹당 하나인지만 본다. URP가 그 설정에서 실제로 켜는지는 확인한 적이 없다
  - Unity가 넣는 define: `src/analysis-core/unit/unity-pass-unit.ts`
    - `UNITY_PLATFORM_DEFINES`: 플랫폼이 `d3d`·`gles3` 두 개뿐이다(Vulkan·Metal·WebGPU 없음). 값은 손으로 적은 "URP/Core 소스가 쓰는 일부"다
    - `UNITY_STAGE_DEFINES`: `SHADER_STAGE_VERTEX`·`SHADER_STAGE_FRAGMENT`만 있다(compute·geometry·hull·domain·raytracing 없음)
    - `UNITY_SETTING_DEFINES`: 설정·기기 define 17개(색 공간, 노멀맵 인코딩, 라이트맵 인코딩, 정밀도 모델, wave 등). 프로필 키워드로 켜면 1로 정의된다
    - `SHADER_TARGET`은 `#pragma target`에서, `<KEYWORD>_KEYWORD_DECLARED`와 dynamic_branch 상수는 선언에서 만든다(2026-11 PreprocessVariant 출력으로 확인)
  - 키워드 목록에서 빼는 이름: `highlight-macro-controls.ts` `LEGACY_NON_KEYWORD_MACROS`. 플랫폼 define(`SHADER_API_*`, `UNITY_REVERSED_Z` …)과 진짜 키워드(`PROCEDURAL_INSTANCING_ON`, `_DECAL_NORMAL_BLEND_*`, `_DECAL_LAYERS`)가 섞여 있다
- 0. 선행: Unity가 주입하는 define 재검토 (사용자 요청, 2026-12-01)
  - [x] 완료(2026-12-01) — 33d9eef8. 결과표 `docs/reviews/unity-injected-defines-2026-12-01.md`
    - 후보 300개 중 엔진 주입은 107개다. 나머지는 includer 옵션 89개, 생성 코드 59개, Built-in RP 36개 등이다
    - 측정: Unity 6000.6.11f1(6.8은 설치 해제됨). 12개 구성을 측정했다
      - D3D11·12
      - Vulkan(Windows·Linux·Android)
      - GLCore(Windows·Linux)
      - GLES3(Windows·Android·WebGL)
      - Metal(iOS·macOS)
    - 측정하지 못한 것
      - 콘솔: 모듈 라이선스가 필요하다
      - WebGPU: `PreprocessVariant`가 헤더만 돌려준다
      - GL 계열 프래그먼트: 버텍스 값에서 추론한다
    - 코어의 플랫폼·타깃·단계·설정·pragma define을 실측 생성 데이터(`unity-defines.generated.ts`)로 바꿨다. 손으로 적은 표는 지웠다
      - `UNITY_REVERSED_Z`·`UNITY_UV_STARTS_AT_TOP`·`UNITY_NEAR_CLIP_VALUE`는 Core API 헤더가 정의한다. 미리 정의하지 않는다
      - `UNITY_VERSION`을 `60060008`로 고쳤다
      - XR 키워드 4개는 묵시적으로 선언된 키워드로 다룬다
    - `pnpm check:unity-defines`: 측정한 프로그램 87개를 코어가 그대로 다시 만드는지 지킨다
    - 키워드 그룹 재평가 1차
      - 켜는 곳(URP C#) 기준으로 다시 묶었다
      - "Renderer Feature" 섹션을 새로 만들었다
      - "Engine / Platform"은 "오브젝트 / 엔진 상태"로 바꿨다
      - `_GBUFFER_NORMALS_OCT`·`_RENDER_PASS_ENABLED`·`_ENABLE_ALPHA_OUTPUT`을 머티리얼에서 URP Asset / Renderer로 옮겼다
      - 라이트맵 키워드를 GI에서 엔진 상태로 옮겼다
  - [x] 보강(2026-12-01): 측정하지 못했던 플랫폼 — f1c50236. 사용자 요청은 "Unity로 빌드할 수 있는 플랫폼은 모두 지원, 측정할 수 없으면 추론·외부 자료·구조 대조로". 결과는 같은 리뷰 문서의 "보강" 절
    - 결정(사용자): Built-in RP 전용 키워드·옵션은 지원하지 않는다(Unity의 지원 중단 예정)
    - 플랫폼 12개 → 28개(전처리 12, 컴파일 1, 추론 15)
    - 컴파일 결과 탐침(`DefineProbeExtra.cs`, 이름마다 상수의 비트 하나): WebGPU를 측정했고, GL 프래그먼트 추론을 측정으로 바꿨다. 전처리 결과와 어긋난 곳은 0이다. 데스크톱·웹 GLES3에서는 컴파일 때만 `UNITY_FRAMEBUFFER_FETCH_ENABLED`가 붙는다
    - 에디터 응답(`GetShaderPlatformKeywordsForBuildTarget`, 모듈 없이 답한다): 콘솔·tvOS·visionOS·UWP·Embedded Linux·QNX의 `BuiltinShaderDefine` 묶음을 실측했다
    - 식별 이름(`SHADER_API_*`·`UNITY_PLATFORM_*`)은 Unity 매뉴얼과 소스 가드로 추론했다. 근거는 `summarize-define-probe.mjs` `INFERRED_PLATFORMS`와 fixture의 `evidence`에 있다
    - 콘솔 API 헤더(`UnityPlatforms/...`, 비공개) 자리에 Core `API/D3D11.hlsl`을 읽는다(`PLATFORM_API_HEADER_STAND_INS`)
    - 검사: `check:unity-defines`가 컴파일 프로그램 78개도 다시 만드는지 본다. 코어 테스트가 28개 플랫폼 모두에서 Lit ForwardLit을 진단 0으로 읽는지 본다
    - 남은 일
      - `.compute`·`.raytrace` 파일의 단계 define(`SHADER_STAGE_COMPUTE` 등): 지금은 프래그먼트로 읽는다
      - 추론 플랫폼을 실측으로 바꾸는 일: 해당 모듈을 설치하고 `DefineProbe.Run`을 다시 돌린다
  - [x] 재측정(2026-12-01): tvOS·visionOS·UWP 모듈 설치(사용자) — 23b371f2. 결과는 같은 리뷰 문서의 "재측정" 절
    - 플랫폼 28개: 전처리 16, 컴파일 1, 추론 11
    - 추론했던 4개의 base·타깃·pragma는 실측과 같았다. 틀린 것은 라이트맵 인코딩 Low·Normal뿐이다
    - 원인: 에디터 묶음의 라이트맵 이름은 플랫폼 상수가 아니라 그 빌드 타깃에 저장된 프로젝트 설정값이다. 추론 플랫폼의 인코딩 표는 이제 모바일·데스크톱 패턴(vulkan-android·d3d11)에서 가져온다
    - 탐침은 기준 측정 전에 설정을 기본값(Linear, XYZ, Platform Default, Normal)으로 맞춘다(`ApplySettingDefaults`). 전에는 앞 실행이 남긴 값을 읽어 Run과 RunExtra가 어긋났다
  1. 사용 목록 뽑기(스크립트): URP·URP Config·Core·Built-in 소스에서 `#if`·`#ifdef`·`#ifndef`·`#elif`·`defined()`가 검사하는 이름 중, 어디서도 `#define`되지 않고 어떤 `#pragma multi_compile*`·`shader_feature*`·`dynamic_branch*`로도 선언되지 않는 이름. 이것이 "밖에서 들어와야 하는" 후보다. 이름마다 쓰는 파일 수와 대표 위치를 함께 적는다
  2. 분류: 플랫폼(`SHADER_API_*`, `UNITY_REVERSED_Z`, `UNITY_UV_STARTS_AT_TOP`, `UNITY_NEAR_CLIP_VALUE` …), 단계(`SHADER_STAGE_*`), 컴파일러(`UNITY_COMPILER_*`, `SHADER_TARGET`, `UNITY_VERSION`, `SHADER_AVAILABLE_*`), 설정(`BuiltinShaderDefine` 열거형: `UNITY_NO_DXT5nm`, `UNITY_COLORSPACE_GAMMA`, `UNITY_LIGHTMAP_*_ENCODING` …), 기기 기능(`UNITY_DEVICE_SUPPORTS_*`, wave, `UNITY_FRAMEBUFFER_FETCH_AVAILABLE` …), 엔진 지시문이 펼치는 키워드(`multi_compile_instancing`, `multi_compile_fog` 같은 단축 지시문, `STEREO_*` 같은 XR 키워드), 그 밖(Shader Graph 생성 코드용, 죽은 분기, 오타)
  3. 실측: `tools/oracle/unity-project`(Unity 6000.6.8f1 배치 모드)에서 후보 이름마다 `#if defined(X)` 표지와 값을 내보내는 탐침 셰이더를 만들고, `ShaderData.Pass.PreprocessVariant`를 플랫폼(D3D11, Vulkan, Metal, GLES3, WebGPU)·단계별로 돌려 실제로 정의되는 이름과 값을 뽑는다. 설정 define은 Player·Graphics 설정을 바꿔 가며 같은 방식으로 본다. 단축 지시문은 실제로 어떤 키워드로 펼쳐지는지 본다
  4. 표로 남긴다: `docs/reviews/unity-injected-defines-<날짜>.md`(이름, 분류, 플랫폼별 값, 출처, 지금 코어에 있는지, 판정)
  5. 고친다: `UNITY_PLATFORM_DEFINES`를 실측값으로 채우고 플랫폼을 늘린다. `LEGACY_NON_KEYWORD_MACROS`에서 define과 키워드를 가른다. 빠진 단계·설정 define을 넣는다. 실측 출력은 fixture로 두고 검사(`check:keywords` 확장 또는 새 검사)가 다시 어긋나지 않게 지킨다
- 1. 설정 모델(URP Asset 인스펙터 방식) — [x] 조사 완료(2026-12-01) — dc91ae62. 결과: `docs/reviews/urp-settings-keywords-2026-12-01.md`
  - 결과 요약
    - 키워드는 세 층이 다 맞아야 켜진다: 빌드에 남는가(ShaderFeatures·prefiltering), 설정이 허락하는가, 장면이 그 상황인가. 장면 조건은 "장면 가정"으로 따로 둔다
    - 근거 소스는 6000.6.11f1 PackageCache의 URP 17.6.0이다. `PackageLoader/Packages/...universal`은 17.5.0이라 쓰지 않았다
    - 6.x에는 Native RenderPass 설정이 없다. Deferred면 `_RENDER_PASS_ENABLED`가 항상 켜진다
    - 기존 프리셋: `lit-reflection-probes`는 틀림(Forward에서 `_REFLECTION_PROBE_ATLAS`), `lit-deferred-decals`는 `_RENDER_PASS_ENABLED` 빠짐, `lit-forwardplus`는 반사 프로브 키워드 빠짐. 고치는 것은 3단계
  - 설정 → 키워드의 근거는 URP 소스에서 찾는다(위 요약의 버전)
    - `Editor/ShaderBuildPreprocessor.cs`: 에셋·렌더러 설정 → `ShaderFeatures` 플래그
    - `Editor/ShaderScriptableStripper.cs`: 플래그 → 빌드에 남는 키워드
    - `Runtime/`(`ForwardLights`, `MainLightShadowCasterPass`, `AdditionalLightsShadowCasterPass`, `DeferredLights`, `LightCookieManager`, `ScreenSpaceAmbientOcclusionPass`, Decal 패스 …): 런타임에 켜는 조건
  - 설정 항목마다 켜는 키워드를 근거(파일:줄)와 함께 표로 만든다(`docs/reviews/urp-settings-keywords-<날짜>.md`)
  - 묶음(인스펙터 순서를 따른다)
    - Rendering: 렌더링 경로(Forward, Forward+, Deferred, Deferred+), Depth priming(Native RenderPass는 6.x에 설정이 없다)
    - Lighting: 주광(per-pixel), 추가광(끔·정점·픽셀), 라이트 쿠키, 라이트 레이어, 반사 프로브(블렌딩, 박스 투영, atlas), Probe Volume(L1·L2)
    - Shadows: 주광·추가광 그림자, 캐스케이드 수, 소프트 그림자 품질
    - Renderer Features: SSAO, Decal(DBuffer·Screen Space, 노멀 블렌드), Screen Space Shadows
    - Post-processing: 후처리·최종 블릿·HDR 출력 관련 키워드(지금 "포스트 프로세싱" 섹션의 것)
  - 엔진 설정: Player(색 공간, Graphics API → 플랫폼과 연결), Graphics(라이트맵 인코딩, 노멀맵 인코딩, 셰이더 정밀도 모델), XR(Single Pass Instanced)
  - 플랫폼: 0단계의 28개(`UNITY_PLATFORM_IDS`). 고르면 그 define 묶음이 들어간다. 추론한 플랫폼은 화면에 "추론"으로 표시한다(`unityPlatformSource`)
  - 머티리얼 키워드(`_NORMALMAP`, `_EMISSION` …)는 셰이더마다 다르므로 설정 모델 밖에 두고, 지금처럼 개별로 켠다
- 2. 화면
  - 분석기 도구에 "렌더링 환경" 영역: 인스펙터처럼 접는 섹션과 토글·드롭다운. 맨 위에 플랫폼과 품질 프리셋
  - 품질 프리셋은 설정 값 묶음이다. 기준은 Unity URP 템플릿 에셋(`PackageLoader/Assets/Settings/PC_RPAsset.asset`·`Mobile_RPAsset.asset`, 렌더러는 `PC_Renderer`·`Mobile_Renderer`). 값을 하나 바꾸면 이름이 Custom이 된다
  - 개별 키워드 탭은 고급으로 남긴다. 설정이 정한 값 위에 덮어쓰며, 덮어쓴 키워드는 표시한다
  - 현재 셰이더 컨텍스트 목록에는 어느 설정이 그 키워드를 켰는지 보인다
- 3. 기존 프리셋 점검: 새 모델로 옮기면서 판정한다. 이미 의심스러운 것
  - Lit+Reflection Probes의 `_REFLECTION_PROBE_ATLAS`: Forward+(cluster) 전용인지
  - Lit+Forward+에 `_LIGHT_LAYERS`·`_LIGHT_COOKIES`·`_SCREEN_SPACE_OCCLUSION`을 함께 켜는 것이 기본 Forward+로 맞는지
  - Lit 기본에 `INSTANCING_ON`(머티리얼 체크박스)과 추가광 그림자가 들어가는 것이 기본으로 맞는지
  - Deferred Decals: 디퍼드에서 DBuffer와 `_DBUFFER_MRT3` 조합, `_GBUFFER_NORMALS_OCT`(Accurate G-buffer normals 옵션)
- 4. 추가 후보(품질 프리셋이나 설정 조합으로): Deferred, Deferred+(GBuffer + `_CLUSTER_LIGHT_LOOP`), 모바일 품질(Mobile_RPAsset 기준), XR Single Pass Instanced, Unlit·SimpleLit·BakedLit 기본
- 5. 구현: 설정 정의(설정 → 키워드·define 표를 데이터로), i18n(ko·en, 나머지는 R9), 검사 통과, 도움말(analyzer-keywords) 갱신
  - [x] 설정 → 키워드 규칙 모듈(2026-12-01) — 436f0c95. 2단계 화면보다 먼저 만들었다(화면이 이 데이터를 쓴다)
    - `src/scripts/shader-ide/rendering-environment.ts`: 설정(`RenderingEnvironmentSettings`) + 장면 가정(`SceneAssumptions`) + 플랫폼 + 패스 종류 → URP 키워드(`resolveRenderingKeywords`). 데칼 기법은 `resolveDecalTechnique`. 템플릿 값은 `PC_TEMPLATE_SETTINGS`·`MOBILE_TEMPLATE_SETTINGS`, 모델이 다루는 키워드는 `RENDERING_ENVIRONMENT_KEYWORDS`
    - 플랫폼 조건은 측정한 base define으로 본다(`unityPlatformDefines`, `SHADER_API_MOBILE` 등). Meta Quest(`vulkan-quest`)는 XR 모바일로 본다
    - 테스트: `tests/analysis-core/rendering-environment.test.ts`(PC·Mobile 템플릿 표, 아틀라스·디퍼드, 데칼 기법, XR 소프트 그림자·APV)
  - 구현 순서(2026-12-01 사용량 한도로 한 번 멈춘 뒤 2026-12-02에 마침)
    1. [x] 상태와 저장 — d93914b5. `state.renderingEnvironment`(플랫폼, 설정, 장면 가정, 엔진 설정, 덮어쓰기)는 따로 저장한다(`shader-viewer-v2.renderingEnvironment.v1`). 매크로 저장 스키마는 그대로다. 내보내기·가져오기 파일에는 아직 들어가지 않는다
    2. [x] 분석에 연결 — d93914b5
       - 프로필 토큰: 키워드 목록에 `@platform:<id>`, `@setting:<이름>=<값>`, `KEYWORD@<패스 종류>`를 넣는다(`splitProfileKeywords`). 캐시 키와 인덱스·분석 선택이 그대로 따라온다. 기본 환경은 토큰을 보내지 않는다
       - 패스 종류는 Pass 이름에서 정한다(`splitProfileKeywords` 안의 `unityPassKindOf`: Forward*·GBuffer*·DepthNormals*, 단독 파일은 forward)
       - `highlightEnabledMacros`는 UI가 읽는 실효 집합(forward 패스)이다. 개별 탭에서 환경 키워드를 바꾸면 덮어쓰기로 기록한다(`overridesFromEnabled`)
       - 지금까지 플랫폼은 분석기 기본값(d3d11)뿐이었다. 이제 환경의 플랫폼이 분석에 들어간다
    3. [x] 2단계 화면 — b5717d0f
       - 매크로 탭에 "렌더링 환경"(프리셋과 개별 매크로 사이). 맨 위 플랫폼(추론한 플랫폼은 "추론" 표시)·품질 프리셋(PC·Mobile, 값을 바꾸면 사용자 지정), 접는 섹션 Rendering·Lighting·Shadows·Renderer Features·Other·Player · Graphics·장면 가정, 맨 아래 이 환경이 켜는 키워드(Forward 패스)와 덮어쓰기(지우기 버튼)
       - 설정 이름은 Unity 인스펙터 이름(영어) 그대로, 장면 가정과 화면 글은 4개 언어(zh·ja는 R9 검수)
       - 선택 행은 공용 컴포넌트로 뺐다(`highlight-selector-row.ts`). 키워드 그룹과 환경 설정이 같이 쓴다
    4. [x] 3·4단계 — e47fab94
       - 프리셋 = 머티리얼·오브젝트 키워드(`macroNames`) + 렌더링 환경(`environment`: 품질 프리셋 + 다른 값). 프리셋을 고르면 환경도 바뀐다(플랫폼과 엔진 설정은 그대로, 덮어쓰기는 지운다)
       - 판정대로 고침: `lit-default`는 PC 템플릿(Forward+), `lit-reflection-probes`는 Forward+ + 회전(아틀라스가 실제로 켜지는 경로), `lit-deferred-decals`는 Deferred + Accurate normals + Automatic 데칼(D3D11에서 DBuffer MRT3) + 데칼 레이어(`_RENDER_PASS_ENABLED`가 따라온다), `lit-forwardplus`는 PC 템플릿 + 쿠키 광원(반사 프로브 키워드가 따라온다), `lit-lightmapped`는 Shadowmask Mixed 광원(장면 가정)
       - 추가: `lit-deferred`, `lit-deferred-plus`, `lit-mobile`(Mobile_RPAsset), `lit-xr-single-pass`(`STEREO_INSTANCING_ON`). Unlit·SimpleLit·BakedLit 기본은 넣지 않았다(조명 키워드가 거의 없어 Lit 프리셋과 차이가 머티리얼 키워드뿐)
       - 프리셋 판별은 현재 플랫폼 기준이다(`detectHighlightMacroPresetId(values, platform)`)
       - `check:keywords`: 머티리얼 키워드는 대상 Pass가 선언해야 하고(묵시적 XR 키워드 제외), 환경 키워드까지 합친 집합은 그룹당 하나여야 한다
       - zh·ja 프리셋 이름·설명은 원래대로 영어 대체(R9)
    5. [x] i18n(ko·en)·도움말 갱신, 전체 검사 — b397bb63
       - i18n은 2·3단계 커밋에 이미 들어갔다. 도움말 `analyzer-keywords`(ko·en)에 "렌더링 환경" 절(플랫폼·추론 표시, 품질 프리셋, 섹션, 장면 가정, 패스별 키워드, 덮어쓰기)을 새로 쓰고, 프리셋 표를 16개로 고쳤다(프리셋이 환경을 함께 정한다). `display-settings`의 설정 초기화 설명에 렌더링 환경을 더했다
       - 검사: check, test:core, check:keywords(presets=16), check:unity-defines, check:oracle, check:core-preprocess, check:host-bridge, check:runtime, check:ide-layout, build 모두 통과
    6. [x] 6단계: 아래 6 — 16a5bc53
- 6. 확인: 플랫폼·프리셋·설정을 바꿔 LitForwardPass.hlsl·Lit.shader에서 흐려지는 `#if` 구간이 Unity 실측(0의 oracle)과 맞는지 본다
  - [x] 완료(2026-12-02) — 16a5bc53. 결과 `docs/reviews/rendering-environment-oracle-2026-12-02.md`
    - 0단계 oracle은 d3d·gles3에서 키워드 하나씩만 켠 것이라, 환경 사례를 새로 쟀다: 프리셋 12 × 플랫폼 6(d3d11, vulkan-windows, vulkan-android, gles3-android, metal-ios, metal-macos) + 엔진 설정 5 × 2, Lit 4개 Pass, 프로그램 492개(Unity 6000.6.11f1, 실패 0)
    - 사례는 뷰어와 같은 경로로 만든다(프리셋 → 환경 → 프로필 토큰 → Pass별 키워드, `tools/oracle/environment-cases.mjs`). Unity 쪽은 `EnvironmentOracle.cs`
    - 결과(6.6.11 소스로 대조): 줄 일치 99.979%, 파일 완전 일치 99.731%. LitForwardPass·LitGBufferPass·LitDepthNormalsPass는 Lit+Probe L2를 뺀 모든 사례에서 Unity와 줄 단위로 같다. `Lit.shader`는 HLSL 블록에 지시문만 있어 비교할 줄이 없다
    - 고침: 스테이지 접미사 키워드 선언(`*_fragment`, `*_vertex` …)은 그 스테이지에서만 `<KEYWORD>_KEYWORD_DECLARED`를 정의한다(키워드 자체는 모든 스테이지. 처음에 둔 "Vulkan은 예외"는 아래 "R11 남은 일" 1에서 바로잡았다). 0단계 oracle에도 있던 차이인데 `check:oracle`이 프래그먼트만 봐서 숨어 있었다
    - 코어 문제가 아닌 차이: Probe L2의 `SAMPLE_GI` 여러 줄 호출 뒤 Unity의 `#line`이 2줄 어긋난다. 저장소 소스(6.6.8)와 6.6.11의 `ProbeVolume.hlsl`이 다르다
    - 검사: `pnpm check:environment-oracle`(저장소 소스 기준 99.88%, 기준값 `thresholds.json` `environmentOracle`). `check-oracle.mjs`에 `--oracle`·`--sources`·`--by-profile`·`--thresholds <key>`를 더했다
    - 전체 검사 통과: check, test:core(84), check:keywords, check:unity-defines, check:oracle, check:environment-oracle, check:core-preprocess, check:host-bridge, check:runtime, check:ide-layout, build, check:index(결정적, 인덱스 변화 없음), check:file-view
    - 남은 일
      - Android(vulkan·gles3)의 Lit+DOTS: Unity는 `SHADER_TARGET >= 45` 분기, 코어는 `DOTS.hlsl`의 `#pragma target 3.5 DOTS_INSTANCING_ON`대로 3.5. DefineProbe로 DOTS 키워드의 타깃을 재서 정한다
      - vulkan-windows ForwardLit 버텍스에서만 `_SURFACE_TYPE_TRANSPARENT_KEYWORD_DECLARED`가 빠진다(한 줄, 규칙 모름)
      - 저장소 `Packages/`를 6000.6.11f1 소스로 다시 맞출지(R10과 함께 판단)(→ "R11 남은 일" 4에서 맞췄다)
- R11 마무리 점검(2026-12-02) — e0781133
  - [x] 정리
    - `check-oracle.mjs`의 손으로 적은 `PLATFORM_DEFINES`·`STAGE_DEFINES`를 지웠다. 0단계에서 코어가 실측 데이터로 바뀐 뒤 어댑터가 쓰지 않던 것이다
    - 프리셋 적용과 설정 초기화가 같은 계산을 따로 하던 것을 `presetSelection`(환경 + 실효 키워드)으로 합쳤다. 초기화는 전에는 기본 플랫폼으로 프리셋 키워드를 풀었다가 환경 키워드를 다시 걸렀다. 이제 머티리얼 키워드에 환경 키워드를 바로 더한다
    - 파일 안에서만 쓰는 export를 거뒀다(`RENDERING_ENVIRONMENT_STORAGE_KEY`, `RENDERING_PASS_KINDS`, `environmentBaseKeywords`, `unityPassKindOf`)
  - [x] 확인
    - 프로필 토큰 형식(`@platform:`, `@setting:`, `KEYWORD@kind`)은 뷰어(`profileKeywordTokens`), 분석기(`splitProfileKeywords`), oracle 사례(`environment-cases.mjs`), 코어 어댑터가 같은 함수를 쓴다
    - Unity 도구 셋(DefineProbe, DefineProbeExtra, EnvironmentOracle)은 플랫폼 표·그래픽 API 전환·설정 변형을 DefineProbe 하나에서 가져온다. 스테이지 목록은 일부러 다르다(DefineProbe는 geometry·hull·domain까지 잰다)
  - 남은 일(기능, 정리 밖)
    - 2단계 화면 설계의 "현재 셰이더 컨텍스트 목록에 어느 설정이 그 키워드를 켰는지 보인다"는 만들지 않았다(→ 아래 "R11 남은 일" 2)
    - 키워드 JSON 내보내기·가져오기에 렌더링 환경이 들어가지 않는다(→ 아래 "R11 남은 일" 3)
    - zh·ja의 프리셋 이름·설명과 환경 화면 글 검수는 R9
- R11 남은 일(2026-12-02, 사용자 요청 "R11의 남은 일과 R10을 수행한다")
  1. [x] Android DOTS 타깃과 Vulkan의 스테이지 선언 — 477d73bf
     - 측정 도구 `Assets/Editor/DotsTargetProbe.cs`(합성 셰이더, 플랫폼 8개 × DOTS 켬·끔)
     - Unity는 Pass의 pragma를 모든 플랫폼에 대해 한 번에 모은다. 어느 플랫폼이든 들어가는 분기의 pragma는 모든 플랫폼에서 유효하다: `#if defined(UNITY_PLATFORM_ANDROID)` 안의 키워드 선언이 d3d11에서도 선언되고, `DOTS.hlsl`의 Android용 `#pragma target 3.5 DOTS_INSTANCING_ON`이 있어도 다른 분기의 4.5가 이겨 Android에서도 4.5다. `SHADER_API_MOBILE`은 이 수집에서 안 보인다(그 안의 선언은 어디서도 선언되지 않는다)
     - 고침: 전처리기 `otherPlatforms` — 플랫폼 매크로(`SHADER_API_*`, `UNITY_PLATFORM_*`)를 쓰는 조건을 실측 플랫폼(추론 제외)의 플랫폼 매크로로 다시 평가하고, 다른 플랫폼에서 들어가는 분기의 pragma를 `otherPlatform`으로 기록한다. `readPragmaFacts`는 그중 타깃과 키워드 선언만 쓴다
     - 한계: 현재 플랫폼 자체의 평가는 `SHADER_API_MOBILE`을 숨기지 않는다(URP·Core에 그 안의 pragma는 없다). 추론 플랫폼(Quest 등)의 플랫폼 매크로는 합집합에 넣지 않았다(`UNITY_PLATFORM_META_QUEST` 아래 키워드는 측정이 없다)
     - Vulkan: 6단계의 "Vulkan은 스테이지 접미사를 무시한다"는 틀렸다. Unity의 Vulkan 버텍스 출력에는 프로그램이 두 벌(프래그먼트 선언이 있는 것과 없는 것) 들어 있다. 코어는 이제 Vulkan도 다른 플랫폼처럼 스테이지별로 정의하고, 코어 어댑터가 Vulkan 버텍스 사례를 버텍스 + 프래그먼트 합으로 대조한다. 6단계 남은 일의 `SurfaceType.hlsl` 21줄이 이것이었다
     - 결과(6.6.11 소스): 줄 일치 99.982%, 조건부 99.976%, 파일 완전 일치 99.915%(전 99.731%). 남은 차이는 Probe L2의 `#line` 어긋남과 저장소 소스 버전뿐. 저장소 소스 기준 `check:environment-oracle` 99.883%·파일 완전 일치 99.83%
  2. [x] 키워드를 켠 설정 보이기 — 7ca0a8c9
     - 2단계 화면 설계의 "현재 셰이더 컨텍스트 목록에 어느 설정이 그 키워드를 켰는지 보인다"
     - 출처 계산(`bootstrap/rendering-environment-controls.ts` `environmentKeywordSources`): 켜진 스위치 하나씩 끄고, 선택 값은 다른 값으로 바꿔 보아 그 키워드가 꺼지면 출처다. 기본 플랫폼(d3d11)에서 꺼지면 플랫폼도 출처, 개별 매크로 탭의 덮어쓰기로 켠 것은 "개별 매크로 탭에서 켬". 엔진 설정은 키워드가 아니라 define을 바꾸므로 뺐다
     - 화면: 현재 셰이더 컨텍스트의 켜진 키워드 아래 "켠 설정: …" 한 줄(스위치 행, 선택 행 모두), 렌더링 환경 탭 아래 키워드 요약은 키워드마다 툴팁
     - 렌더링 환경 탭의 컨트롤 정의(`SECTIONS`, `valuesOf`, `withValue`)를 같은 새 모듈로 옮겼다(키워드 목록과 환경 탭이 함께 쓴다, 순환 import 없음)
     - 도움말 `analyzer-keywords`(ko·en), i18n 4개 언어(zh·ja는 R9 검수)
     - 1의 뒤처리: 합집합 규칙으로 `FoveatedRenderingKeywords.hlsl`의 `dynamic_branch _FOVEATED_RENDERING_NON_UNIFORM_RASTER`(visionOS Metal·PS5 분기, metal-visionos가 실측 플랫폼)가 모든 플랫폼에서 선언되어 `check:keywords`가 깨졌다(1 커밋 때 돌리지 않음). 키워드 목록 Engine / Platform에 넣었다
  3. [x] 키워드 JSON 내보내기·가져오기에 렌더링 환경 — 52b4f003
     - 내보내기 schemaVersion 3에 `renderingEnvironment`(플랫폼, 설정, 장면 가정, 엔진 설정, 덮어쓰기)를 넣는다
     - 가져오기: 환경이 있으면 `parseRenderingEnvironment`로 검사해(모르는 값은 기본값) 그 환경과 키워드를 함께 적용한다. 환경이 없는 예전 파일(schema 2)은 지금 환경을 두고, 환경과 다른 키워드는 덮어쓰기가 된다(전과 같다)
     - 도움말 `analyzer-keywords`(ko·en)의 "JSON 내보내기에는 아직 들어가지 않습니다"를 고쳤다
  4. [x] 저장소 `Packages/`를 6000.6.11f1로 — eca607f0(패키지), c0864657(oracle·기준값)
     - `node tools/sync-unity-packages.mjs --editor ".../6000.6.11f1"`(절차 `docs/guides/UNITY_PACKAGE_UPDATE.md`). 패키지 버전은 17.6.0 그대로, 내용이 바뀐 파일 8개와 새 파일 1개(Core `Runtime/Upscaling/AlphaUpscale.compute`)
     - `UNITY_SOURCE_EDITOR_VERSION`(UNITY_VERSION define)을 6000.6.11f1로. `check:unity-defines`의 "package sources from 6000.6.8f1" 메모가 없어졌다
     - 0단계 oracle을 6000.6.11f1로 다시 뽑았다(`OracleExport.Run`, 1092개, 실패 0, `pnpm oracle:build`). `check:oracle`: 줄 일치 99.96%, 조건부 100%, 파일 완전 일치 99.668%(전 95.289%). 오른 것은 Unity 출력 쪽이다: 6.6.8 출력과 대조할 때 나던 `EntityLighting.hlsl`·`AmbientProbe.hlsl`·`SphericalHarmonics.hlsl` 차이가 6.6.11 출력에는 없다(이 세 파일은 두 버전 소스가 같다. 6.6.11 출력을 6.6.8 소스와 대조해도 99.668%). `check:environment-oracle`: 99.982%, 99.976%, 99.915%
     - 기준값을 올렸다(`thresholds.json`: preprocessOracle 99.9 / 99.9 / 99.5, environmentOracle 99.97 / 99.97 / 99.9)
     - 언어 카탈로그(`gen:unity-language-catalog`)는 내용 변화가 없었다. 골든 테스트 줄 번호도 그대로 통과

### 인수인계 "현재 상태" (계획 문서에서 옮김, 2026-12-02 기준)

- 현재 상태
  - Phase 0~7 완료. 우선 작업 NC·PA, 점검 A~C 완료. 남은 개발 작업은 위 "남은 작업과 우선순위"(R1~R7)다
  - 2026-11-26 진행: R1(`0101bbd5`), R2(`98be1fce`), R3(`0e431cbe`), R4(`b6e9cc0a`, `cc17fbf3`, `a688e83b`) 완료. 묶음 검증(`pnpm verify`)은 `check:runtime` 수정 뒤 전 단계 통과
  - R7 1단계 일부 완료: 한 줄 행·종류 배지 하나·200개씩 점진 렌더·편집기 도구줄 숨기기(`966e614e`), 종류 이름 번역(`2cbf4cd9`, `4d5d1e9c`)
  - R7 완료(2026-11-27): 상단 Files 탭(`/ide/files/` 링크), Index 칩·키보드·주소 상태·행 간격. 모바일 폭 확인만 남았다
  - R5 점검 완료(2026-11-27): 확인표와 효과 없는 옵션 숨김. 흐림 합치기·"모든 프로그램" 제거까지 반영
  - 사용자 요청(2026-11-27) — a92499f8: 상단 탭 "Shader Viewer"를 4개 언어 모두 "Shaders"로(탭, noscript, SEO 제목, 그래프 열기 문구, 도움말 문서). 좌측 파일 트리의 펼침 화살표 클릭 수정(화살표가 버튼 밖이라 클릭 처리가 없었다). 파일 아이콘을 확장자별 모양·색으로(.shader FileBox 보라, .hlsl FileCode 파랑, .compute FileCog 주황, .cginc FileText 초록, 워크스페이스 트리도 같다)
  - 사용자 요청(2026-11-27) — d7b4cfde: 파일·아웃라인 패널 머리를 하나로 맞췄다. 아웃라인도 제목+부제("이 파일의 심볼")와 오른쪽 접기 버튼, 같은 grid CSS를 쓴다. 두 패널 모두 왼쪽에 있으니 접기 화살표도 같게(펼침 ←, 접힘 →; 전에는 아웃라인만 오른쪽 패널처럼 반대였다). ko 제목 "Outline"을 "아웃라인"으로
  - 사용자 요청(2026-11-27) — b359c69a: 편집기 툴바의 뒤로·앞으로·내보내기·링크 복사·임베드 복사를 아이콘 버튼으로(이름은 aria-label과 툴팁). 모바일에서 보기 선택이 남은 폭만 써서 한 줄에 들어간다. 파일 페이지 하단 Full source의 "Open IDE root"(`/?file=` 링크)를 "Open in IDE"(그 파일의 정식 주소)로: `/?file=`도 맞는 파일을 열었지만, 루트 페이지 제목이 남고 정식 주소가 아닌 링크였다. 접힌 채 시작하는 패널은 내용이 HTML에 그대로 있어 색인에 문제없다(check:seo-indexability 통과)
  - 사용자 요청(2026-11-27) — ff52e71c: 사이트 아이콘을 사용자가 고른 C안(코드 괄호 안의 셀 셰이딩 구체, `book/public/favicon.svg`)으로
  - 사용자 요청(2026-11-27) — 4536915a: 매크로 연결의 "현재 셰이더 컨텍스트"가 Pass가 선언한 키워드 전부를 보인다(아래 목록에도 있으면 어느 목록인지 적는다). 패키지가 선언하는데 목록에 없던 키워드 95개를 "포스트 프로세싱"(37)과 "2D / Nature / 유틸리티"(58) 섹션으로. 키워드가 아닌 Unity 설정·기기 define 15개(UNITY_COLORSPACE_GAMMA, UNITY_NO_DXT5nm, 라이트맵 인코딩, 셰이더 정밀도, wave·16비트 등, URP/Core 소스가 검사하는 것만)를 "Unity 설정 / 기기" 섹션으로: 분석 코어 `UNITY_SETTING_DEFINES`, 켜면 선언 없이도 1로 정의된다. check:keywords는 이 define들을 선언 검사에서 뺀다
  - R6 1단계 완료(2026-11-27): 분석기 오른쪽 패널(기본 접힘, 아이콘)
  - R8 완료(2026-12-01): Documents 탭 재디자인, ko·en 문서 10개 재작성, 스크린샷 도구(`pnpm shots:help`)
  - 다음: R9(언어 10개·i18n 검수). R6 2단계는 끝났다(276e382f). R11은 남은 일까지 모두 마쳤다(2026-12-02, 저장소 `Packages/`도 6000.6.11f1). R10은 끝났다(2026-12-02, 1~6단계. TS 7은 `@astrojs/check`가 지원하지 않아 6에 머문다). R10 뒤 구조 개선 후보는 R10 "R10 뒤에 할 만한 구조 개선"(R10 "진행"·"남은 것"). 문서 사이드바 머리("SITEMAP", "Help Documents", 검색 칸)는 zh·ja에서 아직 영어다(R9 검수 대상)
  - 2026-12-02 추가 진행
    - 작업 저장·워크스페이스 W1~W7 완료(R10 "작업 저장·워크스페이스 검토"). 워크스페이스는 IndexedDB(`state/workspace-store.ts` `WorkspaceStore`)에 파일 단위로 저장되고, 여러 탭은 revision과 `BroadcastChannel`로 서로 덮어쓰지 않고 합친다. 분석기는 전처럼 메모리 상태를 동기로 읽는다
    - 폴더 이름 `src/scripts/shader-viewer-v2` → `src/scripts/shader-ide`(f48cc200). 저장 키·CSS 클래스·`ViewerV2*` 타입 이름은 그대로다
    - R10 남은 것 중 쓰지 않는 의존성 검사(2c0318ac)와 pnpm 11.7.0 고정(83d6c2de) 완료
  - 다음 첫 작업: 이 문서 압축(사용자 요청 2026-12-02, 아직 시작 안 함). 약 1,400줄 중 §9 "남은 작업과 우선순위"(약 520줄)와 §3.11~3.13(약 330줄)이 대부분이다
    - 남길 것: §0 요약, §2 목표·완료 조건, §3 중 지금 코드가 따르는 설계 결정(레이어, 핵심 결정, Index v5 모델, 프로파일·마스크 규칙, SEO 규칙), §6 검증 전략, §7 리스크, §8 결정, 남은 작업 목록, 인수인계(현재 상태·작업 규칙·코드 위치·색인 행 형식·브라우저 확인 방법)
    - 옮길 것: 끝난 단계·R 항목의 진행 기록, 날짜별 사용자 요청 기록, 개정 이력, 조사 메모는 `docs/plans/IDE_INTELLISENSE_REBUILD_LOG.md`(이력)로 옮기고 계획 문서에는 한 줄 요약과 커밋 해시만 둔다
    - 끝난 항목의 상세 설계(§3.11~3.13 중 구현이 끝난 부분)는 코드 위치와 규칙만 남기고 나머지는 이력으로
    - 옮긴 뒤 다른 문서·코드 주석이 이 문서의 절 번호(§3.10, §3.11.2 P6, §3.11.7 등)를 가리키는 곳을 찾아 맞춘다(`rg "§3\.|§9|§8" docs src tools`)
  - §8 결정에 따른 작업(2026-12-02 결정, 아직 시작 안 함) — c0d22bb2에 기록
    - D1 도움말 문서 zh·ja 판 작성(ko·en 10편 기준). 스크린샷은 영어판 한 벌로 통일. R9의 나머지 언어는 문서를 영어로 보인다
    - D2 명세의 Unity/URP 버전 표기를 최신(6000.6.11f1)으로. 버전 하나만 두는 방침을 명세에 적는다
    - D3 문서에서 `PackageLoader/` fallback 언급 제거
    - D4 워크스페이스 `.shader` 기본 프로파일이 "그룹마다 첫 키워드"인지 확인하고 아니면 맞춘다(fixture 포함)
    - D5 hreflang·sitemap이 파일·심볼 페이지를 영어 하나로, IDE 주요 화면·문서만 언어별로 내는지 확인하고 맞춘다
    - D6 브랜딩 "Unity Shader Web IDE": `site-config.ts`, 설명, 제목 접미사, 구조화 데이터, OG 카드, 새 OG 이미지
    - D7 `headless-chrome.mjs` 기반 수동 동작 확인 도구(페이지 열기·편집기·호버·워크스페이스 저장)
    - V2 이름 정리와 편집기·모델 `any` 타입은 한 단계로 함께 한다(사용자 요청). `any` 37곳(10개 파일)은 monaco-editor 0.58 타입(`editor.IStandaloneCodeEditor`, `editor.ITextModel`, `Position`, `Uri`)으로 바꾼다. 예외: `routing-help-docs.ts` JSON은 `unknown`으로 좁혀 읽고, `_commandService`(비공개 필드)는 좁은 캐스트에 주석, `(document as any).fonts`는 캐스트 제거
  - 남은 작은 정리(R9 전에 해도 되고 따로 해도 된다)
    - 이름에 남은 V2: CSS 클래스 `.shader-viewer-v2-*`(약 1,300곳)와 `src/styles/shader-viewer-v2.css`, `ViewerV2*` 타입, 로그 접두사 `[shader-viewer-v2]`, Monaco owner 문자열. 저장 키(`shader-viewer-v2.virtual-workspace:…`, `shader-viewer-v2:…`)와 IndexedDB 이름(`shader-viewer-v2-preprocess-cache` 포함)은 사용자 데이터라 바꾸지 않는다. CSS 클래스를 일괄로 바꿀 때 `-preprocess-cache`가 같은 모양이라 함께 바뀌지 않게 주의
    - 편집기·모델 객체 타입(`state.editor`, `byFileId`의 모델)이 아직 `any`다(R10 "Monaco 타입")
    - W4 충돌 사본(같은 파일을 두 탭이 동시에 고침)은 검사 fixture로만 확인했다. 브라우저에서는 두 탭을 번갈아 고치는 경우만 확인
    - `navigator.storage.persist()`: Firefox가 권한 창을 띄워 넣지 않았다. 넣는다면 사용자가 무언가 저장할 때 한 번
  - 시작하기 화면 개편(요청, 2026-11-26) — `ba2e6ced`: 자주 보는 파일을 주제 11개(표면 셰이더, 조명·BRDF, 그림자, 좌표 변환, 수학·색, 깊이·화면 텍스처, 후처리, 디퍼드, 파티클·지형·2D, 컴퓨트, 레거시)로 골라 카드로 보인다. 목록은 `bootstrap/quick-start.ts`의 `TOPICS`이고, 없는 경로는 빠진다
  - 남은 확인: R1 배포본 응답 헤더(배포 뒤). R4 모바일 폭은 2026-12-01에 확인·수정했다(R4 진행 항목)
  - 뷰어는 v2 워커·v2 데이터 없이 동작한다. 패키지 파일은 Index v5, 워크스페이스 파일은 새 코어 워커가 답한다
  - 검증은 `pnpm verify` 하나로 돈다(약 3분). 상황별 조합은 `docs/guides/VERIFICATION_COMMANDS.md`

### 계획 문서 §3.11~3.13에서 옮긴 진단·완료 기준 (2026-12-02)

#### 3.11.1 현황 진단 (실측)

| ID | 문제 | 근거 | 영향 |
|---|---|---|---|
| S1 | 결과마다 프로파일을 고르는 경로가 다르다. 시맨틱 토큰은 색인의 기본 프로파일(키워드 없음)만 읽는다. 비활성 범위·hover·정의는 선택 키워드로 워커가 다시 분석한다. 참조는 색인의 단일 키워드 근사(`rowInProfile`)를 쓴다 | `index-v5-bridge.ts`의 `indexSemanticTokens`(`client.unit(fileId)`, 선택 없음), `packageInactiveRanges`, `indexHover`·`indexDefinition`의 `hasSelectedKeywords()` 분기 | `LitForwardPass` + 프리셋 `lit-default`: 93·95행(`#if defined(_NORMALMAP)` 안)은 활성인데 색이 없고, 97행(`#else`)은 흐린데 색이 있다. 106·108행, 111·112·114행도 같은 식으로 어긋난다. 브라우저에서 줄별 토큰 색과 장식을 대조해 확인했다 |
| S2 | 토큰과 비활성 범위를 따로 요청하고 따로 적용한다. provider는 Monaco가 부를 때마다 묻고, 장식은 `preprocess-presentation-controller`가 따로 단다. §3.6 2("같은 unit 버전에서 한 번에")를 지키지 않는다 | `monaco-provider-registry.ts`, `preprocess-presentation-controller.ts` | 키워드를 바꾸면 둘이 서로 다른 시점에 바뀐다. 둘이 같은 프로파일인지 검사할 지점이 없어서 S1이 드러나지 않았다 |
| S3 | 토큰 행을 만드는 곳이 두 군데다. 생성기 `accumulate`는 역할 7종을 저장하고, 워커 `collectSemanticRows`는 역할을 0/1/5로 뭉갠다. 브리지는 워커 행을 가짜 `IndexUnit`으로 바꾼 뒤 다시 투영한다 | `tools/build-index.mjs`, `worker/analysis-v5-worker.ts`, `index-v5-bridge.ts` `encodeForLegend` | 같은 코드가 출처에 따라 다르게 칠해질 수 있다. 투영 규칙(D12)이 한 곳에 있지 않다. **ST1·ST2에서 해결** |
| S4 | 범례가 두 벌이다. 코어 `SEMANTIC_TOKEN_TYPES`에는 `method`가 있고, 뷰어 `SEMANTIC_TOKEN_LEGEND`에는 없는 대신 `namespace`·`keyword`·`string`·`number`가 있다. 브리지가 `method`를 `function`으로 바꾼다 | `services/semantic-tokens.ts`, `bootstrap/constants.ts` | 뷰어 범례의 종류 11개 중 실제로 나오는 것은 7개, modifier 5개 중 나오는 것은 `declaration` 하나다 |
| S5 | `inactive` modifier를 만드는 곳이 없다. "비활성 전처리 및 동작 흐리게 표시" 토글은 테마 규칙(`*.inactive`)만 바꾸므로 지금은 효과가 없다. v2는 비활성 구간의 식별자도 이름으로 해석해 종류별 색 + `inactive`로 칠했지만, 새 코어는 비활성 구간을 파싱하지 않아 그 안에 시맨틱 토큰이 없다 | `language/monaco-languages.ts` `createSemanticTokenColors`, `encodeForLegend`(declaration 비트만 씀) | 새 인텔리센스 전환으로 사라진 기능이다(회귀). §3.11.5에서 새 구조로 되살린다 |
| S6 | 호스트 선택(분석기 브리지 설정의 `hostShaderFileId`)이 새 코어에 전달되지 않는다. 워커는 색인에 적힌 기본 호스트만 쓴다 | `requestWorkspace` 페이로드(키워드만 실음), `PackageUnits.unitsFor`(색인 `context`만 씀) | 설정 화면의 호스트와 실제 분석 문맥이 다를 수 있다 |
| S7 | 함수형 매크로가 빈 전개로 바뀌면 인자의 토큰이 사라진다. 예: 255행 `SETUP_DEBUG_TEXTURE_DATA(inputData, …)`는 `DEBUG_DISPLAY`가 꺼지면 빈 정의(`Debugging3D.hlsl:389`)다 | 전개 결과에 인자가 없다 | clangd와 같은 동작이다. 결함으로 보지 않는다(§3.11.9 선택 개선) |
| S8 | 아웃라인·진단도 출처와 시점이 따로다. 패키지 아웃라인은 늘 색인의 기본 프로파일이고, 워크스페이스 진단은 별도 요청과 캐시(`lastDiagnostics`)로 토큰과 다른 시점에 바뀐다 | `monaco-provider-registry.ts` 문서 심볼, `editor-document-controller.applyDiagnosticsForFile` | 키워드를 바꿔도 `#if` 안 선언이 아웃라인에 그대로 남고, 편집 중 진단과 색이 잠깐 다른 버전일 수 있다 |

실측 비용(워커 재분석, 브라우저 캐시 있음): `LitForwardPass` 첫 요청 259ms(포함 소스 약 90개 로드 포함), 이후 다른 키워드 조합 약 50ms, 같은 조합 0ms(캐시). `Lit.shader` 전체 패스 463ms. 선택 프로파일의 정확한 결과를 런타임에 만들어도 §2.3.5 예산(패키지 파일 ≤ 500ms) 안이다. 그래서 색인에 프로파일별 결과를 더 쌓을 필요가 없다.

#### 3.11.8 완료 기준 (최종 완성도)

- **한 프로파일**: 어떤 키워드 조합·문맥을 골라도 색, 흐리기, 비활성 구간의 회색 토큰, 아웃라인, hover, 정의, 참조가 모두 같은 프로파일을 따른다. 기능마다 출처를 고르는 코드는 `resolveProfile().source` 하나뿐이다
- **한 번에 바뀐다**: 키워드를 바꾸면 이전 화면이 유지되다가 새 뷰로 한 번에 바뀐다. 토큰과 장식이 다른 프로파일인 순간이 없다(`file-view-applied` 이벤트 순서로 확인)
- **출처와 무관하다**: `check:file-view`(기본, `--profiles`)가 통과한다. 색인에서 그리든 재분석하든 같은 파일은 같은 색이다
- **회귀 없음**: v2에 있던 비활성 구간 색(`inactive`)과 그 토글이 다시 동작한다. 키워드 없음 상태의 `LitForwardPass` 93·95행 `inputData`가 `inactive` 파라미터 색으로 칠해진다. 비활성 범위 밖 `inactive` 토큰 0개. 토글을 끄면 회색이 사라지고 켜면 돌아온다
- **패키지와 워크스페이스가 같은 경로**: 차이는 편집 가능 여부와 진단뿐이다. 워크스페이스 파일은 편집 중 토큰·비활성 범위·진단이 같은 문서 버전에서 온다
- **범례 하나**: provider의 legend가 코어 `SEMANTIC_LEGEND`와 같다(재매핑 없음)
- **성능**: 패키지 파일 + 키워드 선택에서 첫 뷰 ≤ 500ms, 키워드 전환 ≤ 150ms(`.hlsl`), ≤ 600ms(`.shader` 전체 패스)
- **고정 기준선**(§3.11.7)이 모두 맞는다

#### 3.11.10 지우는 것 (파괴적 수정 허용)

- [x] 워커: `semanticTokens`·`inactive`·`packageInactive` 메서드, `collectSemanticRows`, `packageInactiveCache`(ST2)
- [x] 코어: `IndexClient.semanticTokens`·`inactiveRanges`, `semanticTokensFromIndexUnit`(ST1)
- [x] 브리지(`index-v5-bridge.ts`): `indexSemanticTokens`, `indexInactiveRanges`, `packageInactiveRanges`, `workspaceSemanticTokens`, `workspaceInactiveRanges`, `encodeForLegend`(ST3)
- [x] 브리지: `hasSelectedKeywords`·`selectedKeywords` 분기(ST4)
- [x] 뷰어: `SEMANTIC_TOKEN_LEGEND`(`bootstrap/constants.ts`), `ViewerV2InactiveBranchRanges`, `preprocess-presentation-controller.ts`(FileViewController로 합침)(ST3)
- [x] 뷰어: 정확도 향상 모드(V3b-2e(2)를 흡수, ST5c에서 삭제)
- [x] 뷰어: 진단 별도 요청과 `lastDiagnostics`(ST6)
- `inactive` modifier와 "비활성 전처리 및 동작 흐리게 표시" 토글은 지우지 않고 §3.11.5로 되살린다

#### 3.12.1 현황 진단 (실측)

| ID | 문제 | 근거 | 영향 |
|---|---|---|---|
| N1 | 함수형 매크로가 쓰지 않는 인자가 흰 글자로 남는다(§3.11.1 S7) | `LitForwardPass.hlsl:204` `OUTPUT_SH4(…, output.vertexSH, output.probeOcclusion)`. `OUTPUT_SH4`는 `USE_APV_PROBE_OCCLUSION`이 정의됐을 때만 5번째 인자를 쓴다(`Lighting.hlsl:19-22`). 받는 필드 `probeOcclusion`도 같은 조건에서만 선언된다(`LitForwardPass.hlsl:64-66`). `USE_APV_PROBE_OCCLUSION`은 `PROBE_VOLUMES_L1/L2` 키워드와 `LIGHTMAP_SHADOW_MIXING/SHADOWS_SHADOWMASK` 키워드가 함께 켜져야 정의된다(`ProbeVolume.hlsl:91-95`). 브라우저 확인: 1~4번째 인자는 색이 있고, 5번째 인자 `output`·`probeOcclusion`은 흰색이다 | 활성 줄 안에서는 오타·오류와 구별되지 않는다. 단일 키워드 프로파일에는 이 키워드 조합이 없어서 색인 행(ST5b 출처 1)으로도 칠할 수 없다 |
| N2 | 꺼진 매크로 이름이 흰 글자다 | `#if defined(_NORMALMAP)`에서 `_NORMALMAP` 키워드가 꺼져 있으면 정의가 없다. 바인더는 이 사용을 `symbolId: null`, 역할 `condition`으로 기록한다(`bind/binder.ts:469`). 그런데 파일 뷰(`services/file-view.ts:71`)와 생성기(`tools/build-index.mjs`의 `macroOccurrences` 루프)가 `symbolId` 없는 행을 버린다 | 키워드를 켜면 매크로 색이고 끄면 흰색이다. "꺼져 있다"가 아니라 "모르는 이름"처럼 보인다. 꺼진 키워드에는 hover와 F12도 없다 |
| N3 | 우클릭하면 선택이 지워진다 | `bootstrap/monaco-editor-actions.ts:261-281`: 오른쪽 버튼 mousedown과 `onContextMenu`에서 `syncCursorToPosition`을 부른다. 이 함수는 선택을 커서 한 점으로 줄이고 `editor.focus()`를 부른다. Monaco의 `ContextMenuController._onContextMenu`가 이미 포커스를 주고, 클릭이 선택 밖일 때만 커서를 옮긴다 | 텍스트를 선택하고 우클릭하면 메뉴의 "Copy"가 빈 선택을 복사한다 |
| N4 | 호버가 떠 있을 때 우클릭 메뉴가 바로 사라진다(사용자 보고) | 앱 내 브라우저에서는 재현하지 못했다. 시도한 방법: 호버가 뜬 뒤 실제 마우스로 우클릭, 150ms 누른 뒤 떼기, 호버 로딩 중 우클릭. 세 경우 모두 메뉴가 유지됐다. Monaco 메뉴는 포커스를 잃으면 닫힌다. 우리 `onContextMenu`의 `editor.focus()`는 메뉴가 열리는 순간 실행된다. 측정에서는 우리 포커스가 먼저 실행되고 메뉴 포커스가 8ms 뒤에 실행돼 문제가 없었다. 순서가 뒤집히면 메뉴가 바로 닫힌다. 호버가 떠 있으면 Monaco가 메뉴를 열면서 `updateOptions({hover:{enabled:false}})`를 불러 실행 순서가 달라질 수 있다(추정) | 가장 유력한 원인은 N3와 같은 코드다 |

#### 3.12.4 완료 기준

- **우클릭**
  - 텍스트를 선택하고 우클릭해도 선택이 남고, 메뉴의 "Copy"가 그 텍스트를 복사한다.
  - 선택 밖을 우클릭하면 커서가 그 위치로 간다.
  - 호버가 떠 있을 때 우클릭해도 메뉴가 유지된다(사용자가 보고한 환경에서 사람이 확인).
- **`LitForwardPass` `lit-default`**
  - 204행 `output.probeOcclusion`이 흐리게 보이고, `output`·`probeOcclusion`에 `inactive` 토큰이 붙는다.
  - 흐리기 토글을 끄면 일반 색으로 돌아온다.
- **`baseline-none`**
  - `#if defined(_NORMALMAP)`의 `_NORMALMAP`이 `macro`+`disabled`로 칠해진다. hover는 "꺼짐"이고, F12는 `Lit.shader`의 pragma 줄로 간다.
  - `#ifdef USE_APV_PROBE_OCCLUSION`(64행)도 `macro`+`disabled`이고, F12는 `ProbeVolume.hlsl:93`으로 간다.
  - 어디에도 정의가 없는 이름은 흰색 그대로다.
- **검사**
  - `check:file-view` 기본·`--profiles` 불일치 0(새 행과 `inactiveSpans` 포함)
  - `check:index` 결정성
  - `test:core`에 N1·N2 단위 테스트
- **기준선**: 고정 기준선(§3.11.7)의 토큰 수가 바뀌므로 새 값을 기록한다. 비활성 줄 수(54/67)는 바뀌지 않는다. 성능 예산(§3.11.8)을 넘지 않는다.

#### 3.13.1 발견 경위

사용자 보고(2026-11-26): 워크스페이스에서 템플릿 0번(.hlsl, Core·Lighting include)으로 만든 파일에서 문제가 났다.
- 선언한 struct, 그 struct를 쓰는 파라미터, 필드에 하이라이트가 없었다.
- `surface.` 필드 자동완성이 나오지 않았다.
- 24행 `}`에만 `CORE_PARSE expected '}'` 경고가 떴다.

#### 3.13.2 원인

- **조건**: standalone .hlsl은 `SHADER_TARGET 45`로 분석되고, 선택한 키워드를 모두 정의한다. 기본 매크로 프리셋에 `INSTANCING_ON`이 있으므로 `UnityInstancing.hlsl`이 인스턴싱 경로를 켠다.
- **확장 결과**: 그 경로가 cbuffer 안에 익명 struct 멤버를 펼친다.
  ```hlsl
  cbuffer UnityInstancing_PerDraw0 { struct { float4x4 unity_ObjectToWorldArray; ... } unity_Builtins0Array[2]; };
  ```
- **파서 동작**: `parseCBuffer`는 멤버가 null이면 `recover()`를 부른다.
  1. `parseVarDecl`은 익명 struct를 정상으로 다 읽고도 null을 돌려준다.
  2. 그래서 오류가 없는데도 `recover()`가 실행된다.
  3. `recover()`는 `}` 앞에서 멈췄을 때 진전이 없으면 그 `}`를 삼킨다. 그 결과 cbuffer가 닫히지 않는다.
  4. unit의 나머지 선언(사용자 파일 포함)이 모두 cbuffer 멤버로 읽혔다.
- **측정**: 템플릿 파일의 파싱 오류가 606개였고, 파일 뷰 토큰은 37개에서 1개로 줄었다.
- **같은 원인의 다른 경우**:
  - `#pragma target` 3.5 이상이고 `multi_compile_instancing`이 있는 패스도 `INSTANCING_ON`에서 같다. 예: Lit.shader GBuffer 패스
  - 패키지 색인에서는 `INSTANCING_ON` 프로파일 분석 29개가 깨져 있었다
  - 런타임과 색인이 같은 파서를 쓰므로 `check:file-view`는 이를 잡지 못했다

#### 3.13.3 수정 (PA0)

- **파서**: cbuffer 멤버 자리의 `struct { ... } name;`를 `StructDecl`로 받는다(`CBufferDecl.members: Array<VarDecl | StructDecl>`). 멤버 파싱이 null을 돌려줄 때는 오류가 기록된 경우에만 `recover()`를 부른다.
- **`recover()`**: 감싸는 블록의 `}`에서 멈추면 그 `}`를 남긴다. 블록을 닫는 일은 그 블록의 파서가 한다.
- **바인더**: 익명 struct의 필드는 첫 선언자 이름으로 묶는다(`fileId#field:unity_Builtins0Array.unity_ObjectToWorldArray`).
  - 선언자의 타입은 그 struct다. 따라서 `unity_Builtins0Array[i].unity_ObjectToWorldArray`가 해석된다.
  - struct 뒤 선언자의 배열 차원도 타입에 넣는다.
- **생성기**: 분석마다 파싱 오류를 첫 오류 위치별로 모은다. 빌드마다 개수를 경고로 출력하고, `--parse-errors`로 위치 목록을 출력한다.
- **결과**:
  - 템플릿 파일: 오류 606 → 0, 토큰 1 → 37. 브라우저에서 하이라이트, `surface.` 필드 자동완성, 진단 0을 확인했다
  - 패키지 전체: 파싱 오류가 있는 분석이 456개(45곳)에서 429개(44곳)로 줄었다

### 계획 문서 §3.10에서 옮긴 진단과 경쟁 분석 (2026-12-02)

**1) 현재 상태 진단**

| # | 현재 | 문제 |
|---|---|---|
| S1 | 색인 대상은 `/`(IDE)와 `/ide/files/**` 파일 페이지(manifest 기준 279개)뿐이다 | 사용자는 파일명보다 **함수명**으로 검색한다. 함수·매크로·구조체 단위 페이지가 없어서 그런 검색어에 맞는 페이지가 없다 |
| S2 | 페이지의 H1과 설명이 `class="sr-only"` + `aria-hidden="true"` 섹션에 있다 (`src/layouts/IdeLayout.astro:473`) | 사용자에게는 안 보이고 크롤러에게만 주는 텍스트다. 숨긴 텍스트로 취급될 위험이 있고 가중치도 낮다 |
| S3 | 소스 전문은 접힌 `<details>` 패널에 있다 (`src/components/IdeFileSourcePanel.astro`) | 색인은 되지만 페이지의 주제가 "파일 전체"라 특정 함수 검색어에 약하다 |
| S4 | 클라이언트가 시작할 때 URL을 `/?file=<fileId>` 형태로 바꾼다 | 공유·북마크되는 URL이 쿼리 형태가 되어 canonical 경로와 어긋난다 |
| S5 | 인덱스 데이터의 중복·누락(기록 문서 §1.1) | SEO 페이지의 내용 품질이 분석 정확도에 그대로 묶인다. 재구축(Phase 1~4)이 선행 조건이다 |
| S6 | 같은 소스가 Unity 공개 GitHub 저장소에도 있다 | 원문만 보여주는 페이지는 경쟁력이 약하다. 차별점은 **해석 데이터**(타입, 오버로드, 사용처, variant 조건)다 |

**9) 경쟁 분석: 지금 누가 검색에 뜨는가** (2026-11-26 조사, 사용자 요청 "유니티 쉐이더 깃허브의 검색 노출을 이기거나 거의 그 수준")
- 조사 검색어: `GetMainLight`, `TransformObjectToHClip`, `UniversalFragmentPBR`, `SampleSH`, `"Unity-Technologies/Graphics" RealtimeLights.hlsl`, `InitializeStandardLitSurfaceData LitInput.hlsl`
- 상위 결과의 종류
  - Unity 공식 문서: docs.unity3d.com / docs.unity.com / docs.unity.cn의 "Use built-in shader methods" 페이지(lighting, transformations), SRP Core "built-in-shader-methods". 함수 이름, 시그니처 표, 1문장 설명, `#include` 경로를 산문으로 보여준다
  - 원문 미러: plastichub.unity.cn(Unity 중국 Gitea 미러, ScriptableRenderPipeline·BoatAttack의 `raw`/`src`), tangled.org·gin.g-node.org(누군가의 `Library/PackageCache` 원문). 원문 텍스트만 있는 페이지도 함수 이름 검색에 걸린다. 오래된 LWRP 버전까지 수십 개 커밋별 URL이 뜬다
  - gist(phi-lira 등), 블로그(qiita, juejin), 개인 저장소
  - **github.com/Unity-Technologies/Graphics의 파일 페이지는 조사한 검색어에서 한 번도 뜨지 않았다.** GitHub blob 페이지는 검색 결과에서 약하다. 따라서 실제 경쟁 상대는 GitHub가 아니라 공식 문서와 원문 미러다
  - **이 사이트의 예전 코드 페이지가 이미 색인되어 있다**: `clerin-learning-modern-unity-shaders.pages.dev/generated/urp-17.3.0/code/URP/ShaderLibrary/RealtimeLights.hlsl`("Shader Code Viewer: <URP>/ShaderLibrary/RealtimeLights.hlsl"). 이 경로는 지금 없으므로 404가 되어 쌓인 순위를 잃는다
- 부족한 점과 조치

| # | 부족한 점 | 조치 |
|---|---|---|
| G1 | 예전 코드 페이지 URL(`/generated/<버전>/code/URP|CORE/...`)이 404 | `_redirects` 301로 새 경로에 잇는다 — 새 경로 항목에서 함께 처리 |
| G2 | 파일 페이지 제목이 `Lighting.hlsl | Unity Shader Web IDE Source`뿐이라 "URP Lighting.hlsl", "ShaderLibrary Lighting.hlsl" 같은 검색어와 덜 맞는다 | 제목에 패키지·버전·폴더(`Lighting.hlsl — URP 17.6.0 ShaderLibrary source`), 설명에 패키지 이름(`com.unity.render-pipelines.universal`)·줄 수·심볼 수 — 새 경로 항목에서 함께 처리 |
| G3 | 공식 문서가 이기는 이유는 산문 설명과 시그니처 표다. 심볼 페이지는 아직 시그니처 한 줄과 사용 횟수뿐이다 | 심볼 페이지 보강(§3.10 4: 정의 코드 정적 렌더링, 문서 주석, 핵심 함수 설명). 문서가 다루지 않는 오버로드·사용처·정의 코드가 차별점이다 |
| G4 | 원문 미러는 원문 텍스트가 본문이다. 이 사이트의 파일 페이지는 원문이 접힌 `<details>`에 있다(S3) | 에디터 자리에 원문을 정적 렌더링(§3.10 2-2). Monaco가 같은 자리를 대체한다 |
| G5 | 빌트인 CGIncludes(`UnityCG.cginc` 등 57개)는 페이지가 없다. `UnityObjectToClipPos` 같은 빌트인 함수는 검색량이 많다 | 빌트인 파일·심볼 페이지(기록 문서 §9 Phase 7). 색인의 link-only 처리를 바꿔야 한다 |
| G6 | 도메인 신뢰도와 외부 링크: 공식 문서·Unity 미러의 도메인 권위는 이길 수 없다. 새 사이트는 외부 링크가 거의 없다 | 운영 작업(사람): Search Console·Bing에 sitemap 제출, 자체 도메인 검토, 저장소 README·포럼·블로그 글에서 링크. 코드로 할 수 있는 것은 아니므로 체크 항목으로만 둔다 |
| G7 | 미러는 오래된 버전(LWRP)과 여러 커밋을 모두 노출한다 | 지금은 한 버전만 색인한다. 여러 버전은 색인 크기와 중복 콘텐츠 문제가 있어 보류한다 |

### 남은 작업 1~8의 기록 (계획 문서 §9에서 옮김, 2026-12-09)

요청 내용 표(옮길 때의 표 그대로):

| 순서 | 작업 | 내용 |
|---|---|---|
| 7 | ~~R9 지원 언어 10개와 i18n 검수~~ | 끝(2026-12-03, 아래) |
| 7a | 분석기 설정 UI 정리 | 사용자 요청(2026-12-02, 스크린샷): ① 우측 상단 "상세 설정" 버튼(`layout.highlightSettings.button`) 제거 ② "직접 매크로 연결"(`layout.highlightSettings.macros.title`) → "매크로 연결" ③ 탭 "프리셋"(머티리얼·셰이더 설정)과 "렌더링 환경"은 같은 위계라 한 탭으로 합치고 이름도 함께 보이게 ④ "개별 매크로"(사용자 지정)는 지금처럼 따로. 10개 언어 문구 함께. 위치: 버튼 `ui/layout-markup.ts` 200~212줄(`data-ide-highlight-settings-button`, 버튼을 누르는 코드와 `button.*` 키도 함께 지운다), 탭 491~520줄(`data-ide-highlight-settings-macro-tab-presets/-environment/-individual`), 패널 521~550줄(`…-macro-panel-presets`·`-environment`를 한 패널로). 탭 전환 코드는 이 data 속성으로 찾는다. R9 번역보다 먼저 해도 된다(작은 작업) |
| 7b | 프리셋을 재질·셰이더와 환경으로 나누기 | 사용자 요청(2026-12-03): 렌더링 환경이 생겼으니 "Lit + Forward+" 같은 섞인 프리셋 대신 셰이더 자체 설정과 환경 설정으로 나눈다 |
| 7c | 셰이더 프리셋 추가와 Shader Graph 매크로 | 사용자 요청(2026-12-03): Unlit 같은 빠진 셰이더 프리셋, Shader Graph 미리보기(`SHADERGRAPH_PREVIEW`) 같은 매크로를 켜고 끄는 항목 |
| 7d | 설정·분석기 탭 패널 겹침 정리 | 사용자 요청(2026-12-03): 상자 안의 상자를 걷어 낸다. 구분선과 소제목으로 나누고 상자는 한 겹까지 |
| 7k | 로딩 진행률 숫자 표시 | 완료(2026-12-03). 사용자 요청: 남은 양을 숫자와 %로. 아래 "7k~7n" |
| 7l | 시그니처 도움말 보강 | 사용자 요청(2026-12-03): 편집 중 매개변수 정보와 오버로드 보기. 아래 |
| 7m | 탐색기 드래그 앤 드롭과 워크스페이스 조작 UX | 사용자 요청(2026-12-03, VS Code 기준). 7i와 함께 한다. 아래 |
| 7n | 우클릭 메뉴 디자인 | 완료(2026-12-03). 사용자 요청. 7i의 "새 셰이더 ▸" 하위 메뉴가 이 작업의 하위 메뉴 지원을 쓴다. 아래 |

7a 분석기 설정 UI 정리(사용자 요청 2026-12-02):
- [x] 상세 설정 버튼과 팝오버 제거 — `a577b86a`. 버튼은 분석기·표시 설정을 팝오버로 한 번 더 여는 길이었다(같은 패널이 왼쪽 레일의 도구로도 열린다). 버튼을 지우면 팝오버를 열 길이 없어 함께 지웠다: 팝오버 머리·닫기·탭, 열림 상태(`highlightSettingsPopoverOpen`, `highlightSettingsActiveTab`), 위치 계산, 여닫기 호출 20여 곳, CSS 규칙 25개, 문구 키 11개(10개 언어). 패널은 도구가 닫혀 있을 때 숨은 보관 영역(`data-ide-tool-parking`)에 있다. 문서 이미지 확대 창의 닫기 버튼이 상세 설정 닫기 문구를 빌려 쓰던 것을 `docs.lightbox.close`로 바꿨다. 확인: `tsc`(`--noUnusedLocals` 포함), `check:runtime`, `build`, 브라우저(헤더에 버튼 없음, 분석기·표시 설정 도구가 열림, 콘솔 오류 없음)
- [x] "직접 매크로 연결" → "매크로 연결", 프리셋과 렌더링 환경 탭 합치기 — `1888bdf1`. 탭은 "프리셋 · 렌더링 환경"과 "개별 매크로" 둘이다(`HighlightSettingsMacroTabId = "presets" | "individual"`). 합친 패널은 프리셋 선택·JSON 내보내기/가져오기 다음에 "렌더링 환경" 소제목과 설정을 잇는다. 문구 키 `macros.tabs.environment`는 패널 소제목 `environment.title`로 옮겼고, 개별 매크로 패널 안에서 그룹 제목을 되풀이하던 줄은 뺐다. zh-cn의 "单个宏/单独宏" 표기를 "单独宏"으로 맞췄다. 확인: `tsc`, `check:i18n`, `check:runtime`, `build`, 브라우저(탭 둘 전환, 합친 패널 안에 환경 설정 9개 항목)

7b~7d 프리셋과 패널 정리(사용자 요청 2026-12-03):
- [x] 7b 프리셋을 재질·셰이더 프리셋과 환경 프리셋으로 나누기 — `ae7164e3`. 셰이더 프리셋(`HIGHLIGHT_MACRO_PRESETS`)은 재질·오브젝트 키워드(`macroNames`)와 대상 Pass만 가진다: 없음, Lit, ComplexLit, Terrain Lit, Lit + Lightmaps, Lit + DOTS Instancing, Lit + Motion Vectors, Lit + XR Single Pass(8개). 환경이 섞였던 8개(Forward+, Deferred, Deferred+, 데칼, 반사 프로브, APV L1/L2, Mobile)는 지웠다. 그중 렌더링 경로와 Mobile은 환경 프리셋(`RENDERING_QUALITY_PRESETS`: PC Forward+, PC Forward, PC Deferred, PC Deferred+, Mobile Forward, 끔)으로 옮겼고, 나머지는 환경 설정 하나로 만든다. 셰이더 프리셋을 골라도 환경은 그대로다(`presetSelection(environment, presetId)`), 프리셋 판별은 환경 키워드를 빼고 비교한다. 오라클 사례 생성기(`environment-cases.mjs`)는 사례마다 셰이더 프리셋과 환경 프리셋을 함께 적고, 다시 만든 결과가 예전과 바이트 단위로 같다(82건). 쓰지 않던 프리셋 설명 키 17개를 지우고 ko의 "None/Custom"을 "없음/사용자 지정"으로 옮겼다. 도움말(en·ko·ja·zh-cn) "재질 · 셰이더 프리셋" 절을 새 표로. 확인: `tsc`, `test:core`, `check:runtime`, `check:keywords`(프리셋 8), `check:environment-oracle`, `check:i18n`, `build`, 브라우저(셰이더 프리셋 8개 + 사용자 지정, 환경 프리셋 6개, 서로 바꿔도 다른 쪽이 그대로)
- [x] 7c 셰이더 프리셋 추가와 Shader Graph 매크로 — `8d78e731`. 셰이더 프리셋 6개 추가(14개): Unlit(Unlit Pass, GPU 인스턴싱), SimpleLit(노멀·스페큘러·이미션 맵), BakedLit(노멀 맵, 라이트맵), Particles Unlit(반투명, 소프트 파티클), Particles Lit(반투명, 노멀 맵, 소프트 파티클), SpeedTree8(가장 높은 바람 품질, EFFECT_BUMP, 색조 변화). 2D Sprite 셰이더는 URP Asset이 아니라 2D Renderer를 쓰므로 이번에 넣지 않았다. 개별 매크로에 "Shader Graph" 구역: `SHADERGRAPH_PREVIEW`, `SHADERGRAPH_PREVIEW_MAIN`(`SHADER_GRAPH_DEFINES`, `unity-pass-unit.ts`). 근거는 Shader Graph 17.6 소스: 모든 미리보기에 `Fields.IsPreview`가 `SHADERGRAPH_PREVIEW`를 정의하고(`Generator.cs` 440, `Fields.cs` 21), 메인 미리보기에만 `#define SHADERGRAPH_PREVIEW_MAIN`(`Generator.cs` 1124). 패키지 Pass에는 선언이 없으므로 Unity 설정 define처럼 켜면 이름으로 정의한다(`NAMED_DEFINE_SET`). `SHADERPASS`처럼 값이 있는 생성 define은 켜고 끄는 항목이 아니라서 넣지 않았다. 확인: `tsc`, `test:core`(87, Shader Graph define 테스트 추가), `check:keywords`(프리셋 14), `check:runtime`, `check:environment-oracle`, `check:i18n`, `build`, 브라우저(프리셋 목록 14 + 사용자 지정, Shader Graph 구역 두 항목, 토글 켜짐)
- [x] 7d 설정·분석기 탭 패널 겹침 정리 — `35018a27`. 분석기 탭은 상자가 네 겹이었다(매크로 연결 카드 → 구역 카드 → 목록 상자 → 행). 이제 구역은 위쪽 선 하나와 접기 머리, 목록은 행 사이 선뿐이고 행은 마우스를 올릴 때만 배경이 생긴다. 상자로 남긴 것은 결과를 보여 주는 두 곳(브리지 요약, 환경이 켜는 키워드)뿐이다. 표시 설정 탭은 모든 행이 카드였고 비활성 흐림 행은 카드 안의 카드였다. 카드를 걷어 내고 행을 평평하게 했으며, 구획은 Debug 소제목과 구분선이 나눈다. 같은 선택자를 두 번 정의하던 CSS(`macro-group`, `macro-group-title`, `macro-list`, `macro-row`)를 한 규칙으로 합치고, 쓰지 않게 된 `group-children`, `row--nested`, 도구 패널용 덧규칙을 지웠다. 확인: `tsc`, `check:runtime`, `check:cf-pages-limits`, `build`, 브라우저(계산된 스타일: 매크로 연결·구역·목록·행에 테두리·배경 없음, 표시 설정 행 테두리 없음, 콘솔은 site-counter 404만)
- [x] 7e 작은 UI 요청(2026-12-03) — `db750486`. ① 파일 페이지 하단 "Full source" 띠의 "Open in IDE"를 접힌 본문 안에서 "Show source" 오른쪽(요약 줄)으로 옮겨 소스를 숨겨도 보이게 했다(`IdeFileSourcePanel.astro`). ② "JSON 내보내기/가져오기"를 "매크로 설정 내보내기/가져오기"로 바꾸고(7개 언어, 도움말 ko·en·ja·zh-cn), 두 탭 모두의 설정을 담으므로 "매크로 연결" 머리 바로 아래, 탭 위로 옮겼다. 확인: `tsc`, `check:runtime`, `build`, 브라우저(소스 접힘 상태에서 버튼이 토글 오른쪽 8px, 버튼이 탭보다 위)

7f~7j 워크스페이스 탐색기·템플릿·통합 탐색기(사용자 요청 2026-12-03, 검토: `docs/reviews/workspace-explorer-2026-12-03.md`):
- [x] 7f 검토 문서 — `81fa7c56`. VS Code 탐색기·Unity Project 창·Rider를 기준으로 탐색기 머리, 우클릭 메뉴, 워크스페이스 선택, 템플릿 11종, Shaders·워크스페이스·Graph 통합 방향을 정리했다. 목표 모델은 한 탐색기에 `Assets`(편집 가능)와 `Packages`(읽기 전용)를 함께 두는 Unity Project 창 방식
- [x] 7g 우클릭 메뉴 그룹·구분선과 템플릿의 URP 17.6 부합 수정 — `db1a04b5`. 메뉴: 공용 `showContextMenu`에 `group`(바뀌면 구분선)을 더하고 워크스페이스 메뉴를 만들기 | 열기 | 잘라내기·복사·붙여넣기·복제 | 경로 | 이름 바꾸기·삭제 | 접기·펼치기 순으로. 템플릿(검토 §4.1): forward는 APV(`ProbeVolumeVariants.hlsl` + `SampleProbeVolumePixel`), `shadowMask`, 소프트 섀도 단계, SSAO, 라이트 레이어, Meta의 `EDITOR_VISUALIZATION`. fullscreen은 Core `Blit.hlsl`의 `Vert`. particles는 17.6 원본에 없는 `never_use_dxc` 제거. 확인: `check-workspace-file-templates`, `tsc`, `check:runtime`, 브라우저(Assets 우클릭: 새 파일·새 폴더 | 붙여넣기 | 상대 경로 복사 | 모두 접기·펼치기)
- [x] 7h 템플릿 종류 정리 1(검토 §4.2) — `a5319e55`. URP Unlit.shader 모양의 `shader-urp-unlit`(텍스처·색·알파 클립·포그를 템플릿 안에 직접 쓰고, DepthOnly·DepthNormalsOnly는 패키지 패스 재사용)을 더해 `.shader` 기본값과 새 파일 대화상자 기본 선택으로 삼았다. forward 템플릿은 `shader-urp-simplelit` "URP Simple Lit, Blinn-Phong"으로 이름을 밝혔다(id 교체, 별칭 없음). 목록 순서를 Unlit → Simple Lit → Fullscreen → UI → Particles → Shader Graph → HLSL → Compute → Unified RT → HLSLI → CGINC → TXT로. 라벨 7개 언어, 도움말 `workspaces.md` 표(en·ko·ja·zh-cn). 확인: `check-workspace-file-templates`, `tsc`, `check:runtime`, 브라우저(새 파일 대화상자 첫 항목·기본 선택이 Unlit, 만든 `NewUnlit.shader` 1~124줄 진단 0, 파일 우클릭 메뉴 그룹)
- [x] 7h-2 템플릿 종류 정리 2 — `ab201319`. particles를 패키지 사본(패스 본문이 전부 패키지 include)에서 파일 안에 직접 쓴 짧은 셰이더로 바꿨다: 정점 색, `_SrcBlend`/`_DstBlend` 프로퍼티, 포그, `DeclareDepthTexture.hlsl` 소프트 파티클(URP `Particles.hlsl` `SoftParticles()`와 같은 깊이 계산), 다음 단계 주석(플립북, `ParticleInstancingSetup`, Lit 파티클). 주석 안내: Simple Lit의 PBR 전환, Full Screen Pass Requirements, uGUI `_TextureSampleAdd`. hlsli 정규화를 +Z 치우침 없는 `rsqrt` 방식으로, cginc의 `h` 접미사 정리. 라벨 설명 7개 언어, 도움말 표 4개 언어. 확인: `check-workspace-file-templates`, `tsc`, `check:runtime`, 브라우저(Particles 117줄·Fullscreen 49줄·Simple Lit 259줄을 만들어 끝까지 진단 0)
- [x] 7h-3 탐색기 머리 정리 — `d805a35e`. 아이콘을 VS Code 순서로 새 파일·새 폴더·모두 접기·⋯(더 보기)로, ZIP 불러오기·내보내기는 ⋯ 메뉴로 옮겼다. 도구줄 "내보내기"(`Ctrl(Cmd)+Shift+S`)는 모든 페이지에서 지금 파일(Documents는 `.md`)을 내보내고 워크스페이스 ZIP과의 중복을 없앴다(`files.mode.workspace.export*` 키 삭제). 우클릭 메뉴 항목 오른쪽에 이미 동작하던 단축키를 표시한다(`ContextMenuAction.shortcut`, Mac은 ⌘). 도움말(editor-navigation·shortcuts·workspaces, 4개 언어)과 단축키 안내 문구 7개 언어. 확인: `tsc`, `check:runtime`, 브라우저(머리 아이콘 4개, ⋯ 메뉴 ZIP 두 항목, Assets 우클릭의 `Ctrl+V`·`Ctrl+Shift+C` 표시, 도구줄 내보내기 제목 "현재 파일 내보내기")
- [x] 7i 인라인 이름 입력(새 파일·이름 바꾸기), 우클릭 "새 셰이더 ▸" 하위 메뉴, `Assets` 루트 줄을 워크스페이스 전환기로. 나눔: ① 인라인 입력(새 폴더·이름 바꾸기) ② 새 파일 인라인 + "새 셰이더 ▸"(템플릿 대화상자 대체) ③ 루트 줄 전환기
  - [x] 먼저 고친 버그(W4) — `7a6e2b14`. 같은 사이트를 연 탭이 둘이고 보는 상태(고른 폴더·접힌 폴더·마지막 파일·연 워크스페이스)가 다르면, 한쪽이 저장한 뒤 서로 동기화하며 자기 보기 상태를 다시 저장하고 그 저장이 상대에게 알려져 끝없이 저장했다(초당 약 100번, 탐색기도 그만큼 다시 그림). 7i ①을 브라우저에서 확인하다 찾았다. 이제 동기화 직후에는 보기 상태만 다른 것을 저장된 것으로 친다(`treatViewAsSaved`). 보기 상태는 다음 실제 변경 때 함께 저장된다. 검사: `check-workspace-persistence`에 "보기가 다른 두 탭: 동기화만으로는 저장하지 않고 상대에게 알리지 않으며, 뒤에 바꾼 보기는 저장" (수정 전 코드에서 실패 확인)
  - [x] ① 인라인 입력(새 폴더·이름 바꾸기) — `9047a026`. 대화상자 대신 트리 안에서 이름을 친다(VS Code 방식). 새 폴더는 부모 줄 바로 아래(검색으로 부모가 가려졌으면 맨 위)에, 이름 바꾸기는 그 줄 자리에 입력란이 생긴다. `Enter` 확정, `Esc` 취소, 밖을 누르면 맞는 이름은 저장하고 틀리거나 빈 이름은 버린다. 이름 바꾸기는 확장자를 뺀 부분을 골라 둔다. 입력란 아래 안내: 빈 이름, 같은 폴더에 같은 이름, 저장될 이름이 다를 때 "{이름}(으)로 저장됩니다"(영문자·숫자·`. _ -`만 남는 규칙, `resolveVirtualEntryName`). 안내는 첫 입력 뒤에만 보인다. 키보드로 끝내면 초점이 새(또는 원래) 줄로 간다. 상태는 `state.workspaceInlineEdit`이고 트리 그리기가 입력란을 그린다(동기화로 다시 그려도 이어짐). 폴더 이름 대화상자 코드는 지웠다.
    - 함께 고친 것 둘: (가) 탐색기에서 `F2`가 이름 바꾸기에 닿지 않았다. 에디터의 창 전역 단축키(캡처 단계)가 IDE 어디서나 `F2`/`F12`를 "정의로 이동"으로 가로챘다. 이제 에디터에 초점이 있을 때만. (나) 줄을 누르면 목록을 다시 그리며 초점이 `body`로 빠져 키가 트리에 닿지 않았다. 다시 그릴 때 초점이 있던 줄(`data-entry-key`)에 초점을 돌려준다.
    - 확인(브라우저, 두 탭): 우클릭·헤더 버튼으로 새 폴더, 클릭 → `F2` → 이름 일부 선택, 같은 이름 오류, `Esc` 뒤 초점, `Enter` 뒤 새 줄 초점, 밖을 눌러 저장, 다른 탭 동기화, 저장 뒤 다시 그리기 없음.
  - [x] ② 새 파일 인라인 + "템플릿으로 새로 만들기 ▸" — `3f2a3644`. "새 파일..."(우클릭, 헤더 버튼)은 빈 입력란에서 시작하고, 내용은 확장자의 기본 템플릿(.shader → URP Unlit, .hlsl → URP 도우미 include, …, .txt → 빈 파일). 하위 메뉴는 템플릿 11개를 확장자별 묶음으로 보이고(빈 .txt는 뺌, 항목 툴팁에 설명), 고르면 그 템플릿의 파일 이름(`NewUnlit.shader`)으로 시작해 확장자 앞부분을 골라 둔다. 고른 템플릿은 확장자를 유지할 때만 쓰고, 다른 확장자로 바꿔 치면 그 확장자의 기본 템플릿(검사 추가). 확장자가 없거나 지원하지 않으면 `.hlsl`이 붙는다는 안내를 따로 둔다(문자 규칙 안내와 구분). 템플릿 대화상자(`promptWorkspaceFileNameWithTemplate`)와 그 문구 9개는 지웠다. 공유 메뉴에 항목 툴팁(`title`) 추가.
    - 확인(브라우저): 하위 메뉴 묶음, Unlit 선택 → `NewUnlit` 골라 둠 → "Water" → `Assets/Water.shader`가 Unlit 내용으로 열리고 초점은 새 줄, 헤더 버튼 → "Notes" → 확장자 안내, `Esc` 취소 뒤 폴더 줄 초점.
  - [x] ③ 루트 줄 워크스페이스 전환기 — `b0799699`. 파일 패널 머리의 워크스페이스 `<select>`와 그 옆 `⋮` 메뉴를 지우고, `Assets` 줄 오른쪽에 지금 워크스페이스 이름 버튼(▾)을 둔다(예전 "workspace" 꼬리표 자리). 누르면 메뉴: 워크스페이스 목록(지금 것에 체크, 고르면 전환) | 만들기·이름 바꾸기 | 삭제(하나뿐이면 비활성). 이름은 트리 그리기가 함께 그리므로 따로 있던 `renderWorkspaceSwitcher`와 호출 14곳을 지웠다(이름이 바뀌는 이름 바꾸기·삭제 뒤에는 트리를 다시 그린다). 대화상자나 다시 그리기로 초점이 `body`로 빠지면 버튼으로 돌려준다. 쓰지 않게 된 문구 2개(`layout.workspaceSwitcher.menu.title`, `…delete.disabled.title`)와 레이아웃 요소 4개, CSS를 지웠다. 만들기·이름 바꾸기 대화상자는 그대로 둔다(인라인 이름 바꾸기·검색·파일 수는 7m ⑧).
    - 도움말 "워크스페이스"(10개 언어): 시작하기 2번(트리에서 이름 입력), 워크스페이스 여러 개(루트 줄 버튼), 확장자 규칙과 새 파일·템플릿으로 새로 만들기, `F2` 제자리 이름 바꾸기, 우클릭 메뉴 항목을 지금 UI에 맞췄다(ja·zh-cn은 영어로 적혀 있던 메뉴 이름을 화면 문구로).
    - 확인(브라우저): 버튼 → 메뉴(체크, 하나뿐이면 삭제 비활성) → 만들기("Workspace 2"로 전환) → 메뉴에 둘 → 삭제 확인 → "Workspace 1"로 돌아옴, 키보드로 버튼 `Enter` → 첫 항목 초점 → `Esc` → 버튼 초점, 이름 바꾸기 뒤 새 이름과 버튼 초점.
- [x] 7o Graph 페이지 UI/UX(사용자 요청 2026-12-08, 7j 전에). 살펴본 것(1280×800, 루트 `DBufferClear.shader`, 깊이 7, 노드 44): 처음 맞춤 배율이 0.36이라 노드 글자를 읽을 수 없다. 확대·축소는 휠뿐이고(빈 곳 더블클릭 = 맞춤은 숨은 기능) 배율 표시가 없다. 그래프 컨트롤 패널이 `Esc`로 닫히지 않고 자기 여닫기 버튼을 덮으며, 그 버튼에 접근 가능한 이름이 없다. 패널은 탐색 설정과 물리 시뮬레이션 손잡이(중심·반발·링크·방사·링크 거리·FPS)를 같은 무게로 늘어놓고, 상태 줄은 "다운스트림 · BFS · 깊이 7 · 노드 44/1000 · 엣지 59 · 시뮬 6%"처럼 내부 용어다. 노드 클릭은 이웃 강조 고정이고 더블클릭은 아무 일도 없다(루트 바꾸기는 노드의 작은 버튼뿐). 도구줄에는 그래프에서 뜻이 없는 보기/편집 선택과 꺼진 내보내기가 있다. 나눔:
  - ① 패널 `Esc` 닫기(검색·그래프 컨트롤), 여닫기 버튼 이름
  - ② 확대·축소 단추(−, 배율 %, +, 맞춤, 루트로), 휠은 deltaY에 비례(트랙패드 과속 방지)
  - ③ 처음 보기와 루트 바꾼 뒤: 전체 맞춤이 읽을 수 없는 배율이면 루트를 가운데 두고 읽히는 배율로
  - ④ 축소했을 때 노드는 파일 이름만 크게(종류·경로 줄 숨김)
  - ⑤ 노드 더블클릭 = 루트로 삼기
  - ⑥ 그래프 컨트롤 정리: 탐색(방향·참조선·깊이) 위, 레이아웃 조정·FPS는 접힌 "고급"; 상태는 사람 말로 캔버스 아래 요약 띠에
  - ⑦ 그래프 페이지 도구줄에서 보기/편집 선택과 내보내기 숨김
  - ⑧ 범례(루트, 순환 참조선, 7j 뒤 워크스페이스 노드)와 도움말 graph(10개 언어)
  - [x] ①②③ 패널 닫기·확대 단추·처음 보기 — f407af2f. `Esc`가 열린 패널(그래프 컨트롤, 다음으로 검색)을 닫고 그 여닫기 버튼에 초점을 돌려준다. 그래프 컨트롤 버튼 글자는 "그래프 컨트롤" 하나(켜짐은 `aria-expanded`와 강조색이 말함 — `controls.settings.off/on` 10개 언어에서 삭제). 패널은 버튼 아래에 머물고 남은 높이만큼만 커져 안에서 스크롤한다(전에는 위로 밀려 버튼을 덮었음, 세로 이동 `--rg-settings-panel-shift-y` 삭제). 캔버스 오른쪽 아래 확대 묶음: −, 배율 %(누르면 100%), +, 전체 맞춤, 루트를 가운데로(`zoom.*` 10개 언어), 끝 배율에서 −/+ 꺼짐. 단추·휠·맞춤이 `render.ts`의 `zoomViewportBy`/`resetViewportZoom`/`centerViewportOnRoot`를 같이 쓰고, `MIN_VIEW_SCALE`/`MAX_VIEW_SCALE`는 runtime-types 하나만. 휠은 `exp(-deltaY·0.0015)`(줄 단위는 16px로, 한 번에 0.5~2배)라 트랙패드의 작은 delta도 고르게. 묶음 위에서 누르기·더블클릭은 팬·맞춤이 아님. 새 그래프(처음, 루트 바꾼 뒤, 방향 바꾼 뒤)는 전체 맞춤이 `READABLE_VIEW_SCALE` 0.7보다 작으면 루트를 가운데 두고 0.7로. 확인(브라우저, 1280×800, `DBufferClear.shader`): 처음 70%에 루트 가운데, + → 88%, 맞춤 → 34%, 휠 −100 → 40%, −4 스무 번 → 45%, 루트 단추 → 70%; 패널이 버튼 아래에 열리고 `Esc` → 닫힘·초점 버튼; 검색 열고 `Esc` → 닫힘.
  - [x] ④⑤ 멀리서 이름만·두 번 눌러 루트 — cdde39ca. 배율이 `FAR_VIEW_SCALE` 0.55 밑이면 루트 요소에 `is-zoomed-out`: 카드에는 가운데 큰(24px) 이름 하나만(확장자 없이, 16자 넘으면 가운데 `…` — 카드 색이 종류를 말함), 종류·경로·점수·작은 단추들은 숨김. 노드를 빠르게 두 번 누르면(400ms, `NODE_DOUBLE_PRESS_MS`) 그 노드가 루트. 노드 누르기는 캔버스가 포인터를 잡아서(`setPointerCapture`) 브라우저가 노드에 click/dblclick을 보내지 않는다 — 드래그 문턱 아래의 놓기(`stopNodeDrag`)가 곧 클릭이라 거기서 앞의 누름(`lastNodePress`)과 비교한다(터치 두 번 탭도 같음). 노드 툴팁에 "더블클릭: 루트로 삼기", 노드 `aria-label`도 번역(`node.aria`·`node.doubleClickHint` 10개 언어, 전에는 영어 고정 "focus node, relevance"). 고친 것: 새 그래프의 첫 보기가 노드의 지금 위치(이전 그래프에서 옮겨 오는 애니메이션의 출발점)를 겨냥해 새 루트가 옆으로 치우쳤다 → 맞춤·루트 가운데가 레이아웃 목표 위치(`"layout"`)를 겨냥. 정리 거리(7o 정리에서): 노드의 `click` 처리기는 같은 이유로 마우스에서 불리지 않는다. 확인(브라우저): 맞춤 34%에서 이름만(DBufferClear, Core, Blit, SpaceTransforms…), `Color.hlsl` 두 번 누름 → 루트·URL `?file=`·70%, `ACES.hlsl` 두 번 누름 → 가운데에서 (9, −20)px.
  - [x] ⑥⑦⑧ 컨트롤 정리·도구줄·범례·도움말 — 74e0e852. 그래프 컨트롤: 위에 탐색(방향, 모든 include 선, 깊이 — 깊이는 레이아웃 칸에서 옮김), 그 아래 "읽는 법"(범례: 루트·.shader·.hlsl·.compute 카드 색, include 선, 트리에서 빠진 include 선 — 캔버스와 같은 색), 레이아웃 조정 5개와 FPS는 접힌 `<details>` "고급: 배치와 움직임". 말 바꿈: 다운스트림/업스트림 → "include하는 파일"/"include하는 곳", "참조선: 켬/끔" → 고정 이름 "모든 include 선"(켜짐은 `aria-pressed`, 툴팁이 무엇인지 — 코어의 `isCycle`은 순환이 아니라 대표 트리에 들지 않은 간선). 키 정리(10개 언어): `controls.reference.on/off` → `controls.reference`·`.title`, `status.direction.*` 삭제(방향 이름은 `controls.direction.*` 하나), `controls.section.advanced`, `legend.*` 4개. 상태는 패널 안 회색 줄에서 캔버스 왼쪽 아래 띠로: "Lit.shader · include하는 파일 · 깊이 1 · 파일 16개"(전에는 "다운스트림 · BFS · 깊이 7 · 노드 44/1000 · 엣지 59 · 시뮬 6%"); 시뮬 열기를 빼서 매 프레임 갱신(`refreshGraphGeometry`의 `syncStatusText`)도 뺌. 잘림은 " · 처음 1000개만 표시". ⑦ 그래프 페이지 도구줄에서 보기/편집 선택·내보내기·임베드를 숨김(`hidden`, 툴바 왼쪽의 `[hidden]`은 `display: none`) — 전에는 꺼진 채 "Shaders 페이지는 읽기 전용" 같은 엉뚱한 툴팁. 쓰지 않게 된 `files.mode.graph.exportDisabledTitle` 10개 언어 삭제. ⑧ 도움말 graph 10개 언어 다시 씀(루트 고르기에 더블클릭, "화면 옮기기" 절 새로: 확대 단추·처음 보기·멀리서 이름만·상태 띠, 노드 한 번 누르기 = 강조 고정, 컨트롤의 새 이름·읽는 법·고급, `Esc`), 그림 `graph.webp`는 `pnpm shots:help -- --only graph`로 다시 찍음(찍기 순서에 맞춤 단추 누르기를 더해 루트가 패널 밑에 숨지 않게). 확인(브라우저): 패널 위 탐색·읽는 법, 고급 접힘(펼치면 슬라이더 6개, 셰브런), 방향 바꾸면 띠 "ACES.hlsl · include하는 곳 · …", 도구줄은 뒤로·앞으로·공유만.
  - [x] 7o 정리 — 8f086e6e. 노드의 `click` 처리기를 지웠다: 캔버스가 포인터를 잡아 pointerup이 캔버스(`section`)로 가고 노드에는 click이 오지 않는다(브라우저에서 document 캡처로 pointerdown·pointerup만 잡힘을 확인). 그 처리기만 읽던 `lastDraggedNode`와 `NODE_DRAG_CLICK_SUPPRESS_MS`도 삭제 — 노드 누르기는 `stopNodeDrag` 한 곳. 쓰는 곳이 없던 `node.remove.current`("현재 루트는 제거할 수 없습니다")를 루트의 휴지통 버튼에 붙였다(`aria-disabled`, 흐리게, 커서 기본 — 전에는 일반 "제거" 이름에 눌러도 조용히 무시). 그 밖에 그래프 모듈은 `--noUnusedLocals`로 깨끗, GRAPH_TEXT 키는 모두 쓰임. 확인(브라우저): 한 번 누름 → 강조 고정·루트 그대로, 두 번 누름 → 루트, 루트 휴지통의 이름·`aria-disabled`.
- [x] 7j (R9 이후) 트리 모델 통합(`Assets` + `Packages`)과 Graph 워크스페이스 overlay(워크스페이스 include 간선을 `ReferenceGraphManifest`로 합치기, "그래프에서 보기"·"탐색기에서 보기"). 사용자 요청(2026-12-08): 하는 김에 Graph 페이지 UI/UX 개선도 함께 → 7o로 따로 적고 먼저 한다. 나눔: ① 워크스페이스 overlay(워크스페이스 파일 노드와 그 include 간선 — 분석 워커가 해석한 include를 manifest 모양으로 — , 다른 색, 누르면 워크스페이스 페이지의 그 파일) ② "그래프에서 보기"(워크스페이스·Shaders 트리 우클릭) / "탐색기에서 보기"(그래프 노드) ③ 트리 모델 통합(`Assets` + `Packages`) — ①② 뒤 범위를 다시 정한다.
  - [x] ① 워크스페이스 overlay — c5710133. 편집기에는 이미 워크스페이스 include 간선(`state.virtualIncludeEdgesBySource`)이 있었지만 해석이 분석 워커와 달랐다: 경로가 맞지 않으면 패키지 include 리터럴과 파일 이름 끝을 맞춰 보고 점수로 고르는 추측(`collectIncludeTargetCandidates`·`rankIncludeTargetCandidate`, 예: `#include "Lighting.hlsl"` → URP의 Lighting.hlsl). 새 `state/workspace-include-edges.ts`: `createWorkspaceIncludeResolver`는 코어 `createIncludeResolver`에 워커와 같은 `exists`(`virtual:` id는 워크스페이스 파일, 나머지는 패키지 파일)를 붙이고, `collectWorkspaceIncludeEdges`는 인덱스 빌드와 같은 include 줄 정규식으로 간선을 만든다(.shader는 `embedded-hlsl`). 편집기의 간선 계산이 이것을 쓰도록 바꾸고 추측 해석기를 지웠다 — 그래프·편집기·진단이 같은 include를 본다. 그래프: 마운트할 때 manifest에 워크스페이스 파일(`workspace: true`, `displayPath` = `Assets/...`)과 그 간선을 더한다(그래프 페이지는 페이지 로드마다 한 번 읽음). 워크스페이스 노드는 `is-workspace` — 초록 점선 테두리(종류 색 채움은 그대로, 루트·강조 테두리가 이김), 경로 줄은 `virtual:` 없는 `Assets`, 화살표 버튼은 `/ide/workspaces/?file=…`("Workspaces에서 열기"). 범례에 "워크스페이스 파일". 키 `legend.workspace`·`node.openWorkspace`(10개 언어), 도움말 graph 노드 절에 한 줄(10개 언어). 테스트 2개(패키지·상대 include, 이름만 같은 파일은 잇지 않음, 주석 줄, 자기 include). 확인(브라우저): `?file=virtual:Assets/NewUnlit.shader` → 루트가 워크스페이스 노드(점선), 아래로 패키지 파일 43개; `Core.hlsl` include하는 곳 177개 중에 NewUnlit; 검색 "NewUnlit" → 결과; 화살표 → Workspaces 페이지에 NewUnlit. 남은 것: 분석 컨텍스트 브리지(`analysis-context-bridge-candidates.ts`)에 같은 추측 해석기의 사본이 있다(`resolveIncludeTargetForLiteral`, `includeLiteralToTargets`) — 7j 정리에서.
  - [x] ② 그래프에서 보기 — 5232a86f. Shaders 트리·탭의 우클릭(`context.viewer.show-in-graph`)과 워크스페이스 트리의 파일 우클릭(`context.workspace.show-in-graph`, "열기" 다음): 그 파일을 루트로 한 Graph(`buildWorkbenchNavigationUrl("graph", {fileId})`로 페이지 로드 — 기능 내비와 같아 그래프가 지금의 워크스페이스를 읽고, 떠날 때 편집이 커밋됨). Graph 페이지 안에서는 페이지 로드 없이 루트만 바꿈. "탐색기에서 보기"는 ①의 노드 화살표(Shaders/Workspaces에서 열고 트리가 그 줄로 스크롤)로 갈음. 고친 것: 워크스페이스 우클릭 "열기"(`open-file`)는 처리기가 없어 아무 일도 없었다 → 컨트롤러에서 연다. 코어: `#include "Assets/..."`(Unity의 프로젝트 기준 경로, 도움말 workspaces가 된다고 적은 형식)를 분석 워커가 해석하지 못했다 — 예전 편집기 추측 해석기만 잡았고 ①에서 그것을 지우며 그래프에서도 빠졌다. `createIncludeResolver`가 `Assets/`로 시작하는 리터럴을 `virtual:Assets/...`(있으면)로 — 진단·정의 이동·그래프가 함께 고쳐짐. 테스트: 분석기 1개(정의가 그 파일로, 없는 파일은 미해석), 간선 1줄. 도움말 files-and-search·workspaces 메뉴 목록(10개 언어). 확인(브라우저): 워크스페이스 "열기" → 탭 열림(전에는 그대로), "그래프에서 보기" → `NewUnlit.shader` 루트, Graph 페이지 트리 우클릭 → 같은 문서에서 루트만 `DBufferClear.shader`, Shaders 탭 우클릭 → Graph 루트 `Lighting.hlsl`.
  - [x] 7j 정리 — c3ac5fd2. 분석 컨텍스트 브리지(`analysis-context-bridge-candidates.ts`, .hlsl을 호스트 셰이더의 pass 문맥으로 읽을 때 include 사슬을 따라감)의 추측 해석기 사본(`resolveIncludeTargetForLiteral`·`collectIncludeTargetCandidates`·`rankIncludeTargetCandidate`)을 지우고 같은 해석기로. `bootstrap/runtime-include-resolver.ts`의 `createRuntimeIncludeResolver(state)` 하나를 편집기 간선과 브리지가 함께 쓰고, include 줄 정규식도 `INCLUDE_LINE_RE` 하나(인덱스 빌드와 같은 모양). 추측에만 쓰이던 `includeLiteralToTargets`와 `runtime-state-include-literals.ts` 삭제. 이제 IDE 안의 include 해석은 코어 `createIncludeResolver` 한 곳(빌드 인덱스·분석 워커·편집기 간선·그래프 overlay·컨텍스트 브리지). 확인(브라우저): `Lighting.hlsl` 분석기 — 기본 호스트 Lit.shader의 HLSLPROGRAM 4개가 Pass 선택지에 그대로. 
  - [x] ③ 트리 모델 통합 — 범위 다시 정함(2026-12-09). 원래 뜻(7f 검토 §5-1): 한 탐색기에 `Assets`(편집)와 `Packages`(읽기 전용) 두 루트, Shaders·Workspaces 페이지가 같은 트리 컴포넌트. ①② 뒤 남은 빈틈: (가) Graph 페이지 파일 패널은 패키지 트리만 보여 워크스페이스 파일을 루트로 고르려면 검색이나 Workspaces의 "그래프에서 보기"를 거친다 — 그래프에 이미 워크스페이스 노드가 있으니 패널에도 `Assets`가 있어야 맞다. (나) Shaders ↔ Workspaces 이동은 ①②(노드 화살표, 그래프에서 보기, 워크스페이스로 로컬화)로 한 번 누르기가 되었다. 두 페이지는 읽기 전용/편집이라는 역할이 달라 트리를 합치는 이득이 작고, 두 트리 컴포넌트(패키지 트리·워크스페이스 트리)를 하나로 바꾸는 비용은 크다. 제안: ③을 (가)로 줄이고(Graph 파일 패널에 `Assets` 루트, 누르면 루트로), 두 페이지 트리 통합은 하지 않는다 — 사용자 결정(2026-12-09): "Graph 패널만 하기" — (가)만 하고 두 페이지 트리는 합치지 않는다. 구현: Graph 페이지 파일 패널이 워크스페이스 파일(`virtual:Assets/...`)을 패키지 앞에 넣어 `Assets` 루트로 보여 준다(Unity Project 창처럼 맨 위). 루트 이름은 `virtual:` 접두를 떼서 만들고, 패키지 필터는 이들을 빼며, 워크스페이스 파일이 있으면 부제가 "워크스페이스와 Unity 패키지 소스"(`files.mode.graph.subtitle`, 10개 언어). 도움말 graph "루트 고르기"에 한 줄(10개 언어). 확인(브라우저): Graph 패널 Assets → 테스트 파일 → URP… 순서, 누르면 그 파일이 그래프 루트(`is-workspace` 노드). — 이 커밋.

7k~7n 진행률·시그니처 도움말·탐색기 조작·우클릭 메뉴(사용자 요청 2026-12-03). 순서: R9(de, 도움말 6개 언어, 언어별 확인과 정리) → 7k → 7i·7m·7n(탐색기 묶음) → 7l → 7j.

- [x] 7k 로딩 진행률 숫자 표시. 배포 사이트에서는 인덱스를 Cloudflare에서 인터넷으로 받으므로 localhost보다 훨씬 오래 걸린다. 확인은 브라우저 네트워크 제한(느린 4G 등)으로 한다.
  - 지금: 툴바 activity는 끝을 모르는 바와 최신 작업 이름 하나(`viewer/activity.ts`). "심볼 불러오는 중"은 따로 뜬다. 키워드 재분석 카드의 "분석 단계: {count}"는 카운터(`highlightAnalysisPreloadStepCount`)를 올리는 코드가 없어 늘 0이다(버그).
  - 측정: 파일을 열면 워커가 include 소스를 찾을 때마다 하나씩 받는다(`Lit.shader`는 include 그래프상 최대 125개, 기본 키워드에서 약 60개). 찾아야 다음을 요청하는 직렬 체인이라 가장 긴 대기다. 첫 진입은 `search.json`(원본 1MB, gzip 160KB)과 `manifest.json`(330KB).
  - 원칙: 전체 양을 알 때만 %와 끝이 정해진 바, 모르면 개수만. 남은 시간(ETA)은 넣지 않는다. 200ms 지연 유지, 갱신은 초당 10번 이하, 숫자는 늘기만 하고 끝나면 100%. `role="progressbar"`와 `aria-valuenow`/`aria-valuemax`, 낭독은 작업이 바뀔 때만.
  - ① `trackActivity`에 `total`·`advance`를 더하고, 툴바에 `[바] Lit.shader 분석 중 · include 23/125 · 18%`. 작업이 여럿이면 "+2" 배지와 마우스 올림 목록.
  - ② 워커가 `{type:"progress", id, done, total}`을 보낸다. `total`은 manifest `includeGraph`로 구한 상한이라 일찍 끝나며 100%로 뛸 수 있다. 단계는 "include 불러오기 n/N" → "분석 중".
  - ③ 첫 진입: 빌드 때 `current.json`에 원본 바이트 크기를 적고(압축 전송이라 `Content-Length`가 없다) `response.body` 리더로 센다. "심볼 불러오는 중" 표시는 activity로 합친다.
  - ④ 재분석 카드: 늘 0인 "분석 단계"를 지우고 ②의 진행을 카드 안 바와 "파일 n/N"으로.
  - ⑤ ZIP 가져오기·내보내기: 파일 수 n/N.
  - 넣지 않음: 문서(작다), 그래프(이미 시뮬레이션 %), 200ms 안에 끝나는 작업(ZIP, ⑤에서 잼).
  - 진행
    - [x] ① activity에 양 — `f820b7bf`. `trackProgress(label, unit, run)`: `run`이 받은 `report(done, total?)`로 양을 알린다(`unit`은 개수 `count` 또는 바이트 `bytes`). 양은 늘기만 하고 전체를 넘지 않는다. 툴바: 이름(라이브 영역이라 작업이 바뀔 때만 다시 쓴다), 양(`23/125 · 18%`, `1.2/3.4 MB · 35%`, 전체를 모르면 `23`. `aria-hidden`, 고정폭 숫자), 다른 작업 수 `+N`(이름은 `title`), 아래 가장자리 바는 전체를 알면 비율만큼 채우고(`role="progressbar"`, `aria-valuenow`/`aria-valuemax`) 모르면 지금처럼 미끄러진다. 양 갱신은 100ms에 한 번까지. 검사 `tools/checks/check-activity-progress.mjs`(`check:runtime` 묶음): 서식, 200ms 지연, 단조·상한, 바 값, `+N`, 양만 바뀔 때 이름을 다시 쓰지 않음
    - [x] ② 워커 include 불러오기 진행 — `46230cc0`. 워커가 manifest `includeGraph`로 파일·호스트(색인 문맥의 `shader`, 고른 호스트)의 정적 include 닫힘을 구하고, 아직 받지 않은 소스 수를 요청마다 센다(`{type:"progress", id, done, total}`, 소스를 하나 받을 때마다). 워크스페이스 파일은 include가 manifest에 없어 개수만. 툴바: 첫 진행이 오면 "Lit.shader include 불러오는 중… 16/33 · 48%"(새 문구 `activity.analyze.includes`, 10개 언어), 전체에 닿으면 "분석 중"으로. 전체는 상한이라(키워드가 꺼서 안 받는 include) 일찍 끝나면 바가 100%를 150ms 보이고 사라진다. 요청 시간 제한 15초를 "응답도 진행도 없이 15초"로 바꿨다(느린 망에서 include가 많으면 15초를 넘겨 결과를 버리던 것). 툴바가 좁으면(600px 이하) 양이 있을 때 작업 이름을 시각적으로만 숨기고(라이브 영역 글자는 남김, 마우스 올림 `title`) 보기/편집 선택이 줄지 않게 했다. 확인: `tsc`, `check:runtime`, `build`, 브라우저(Lit.shader 새로 열기: 7/33 → 16/33 후 끝, TerrainLit.shader: 1/25 → 7/25 → 25/25 · 100% → 사라짐, `aria-valuenow`/`aria-valuemax`가 같이 움직임, 568px 툴바에서 모드 선택 너비 89px 유지)
    - [x] ③ 첫 진입 바이트 진행 — `6aa9b2e7`. `build-index`가 `current.json`에 색인 폴더 맨 위 파일들의 원본 바이트 크기(`sizes`)를 적는다. 뷰어는 크기를 아는 파일(`manifest.json` 330KB, `search.json` 995KB 등)을 `response.body` 리더로 읽으며 "심볼 목록 불러오는 중… 80/995 KB · 8%"로 보인다(압축 전송이라 길이 헤더 대신 이 크기를 쓴다). 툴바의 "심볼 불러오는 중" 표시와 따로 있던 다시 시도 버튼을 지웠다: 불러오는 동안은 위 진행이, 실패하면 activity 알림 "심볼 로드 실패 · 인텔리센스 제한됨 [다시 시도]"가 대신한다. 색인 자체를 못 불러왔으면 색인 알림만 뜨고 그 다시 시도가 심볼도 다시 불러온다. 쓰는 곳이 없던 상태(`projectSymbolRefreshFailed`, `projectSymbolLastFailure*`)와 문구 10개(10개 언어)를 지웠다. 고친 것: `IndexClient`가 실패한 불러오기(거부된 promise, 실패해 null이 된 unit)를 계속 들고 있어 다시 시도가 요청을 보내지 않았다(예전 버튼도 같았다). 이제 실패한 불러오기는 캐시에서 빠진다. 검사 `tools/checks/check-index-client-retry.mjs`(`check:runtime` 묶음). 끝날 때 마지막 양이 아직 다시 그려지기 전이어도("99%"에서 사라지던 것) 전체를 알면 100%를 150ms 보인다. 확인: `tsc`, `check:runtime`, `check:file-view`, `check:i18n`, `build`, 브라우저(초당 400KB로 보내는 로컬 서버: search.json 8% → 99% → 100% → 사라짐, `aria-valuenow`가 바이트로 움직임; search.json이 500이면 오류 알림과 다시 시도, 서버를 되살리고 누르면 다시 받아 100% 후 사라짐). 첫 진입에 manifest가 실패하면 IDE 시작 자체가 실패 화면이 되는 것은 전과 같다
    - [x] ④ 재분석 카드 — `addf31d5`. 원인: 카드는 키워드 적용(`applyAnalysisProfileChange`, 편집기에 토큰을 다시 달라고 알리기만 한다)만 기다려 180ms 뒤 사라지고, 실제 워커 분석은 그 뒤에 따로 돌았다. "분석 단계: 0"은 올리는 코드가 없었다. 이제 카드는 현재 파일의 새 프로파일 뷰(`file-view-controller` `viewFor`, 편집기 요청과 같은 promise)가 올 때까지 따라간다: 200ms 뒤에 뜨고, 워커가 소스를 받는 동안 "include 불러오는 중 16/33 · 48%"와 채워지는 바(브리지 `onFileViewProgress`), 그 밖에는 "분석 중…"과 미끄러지는 바, 끝나면 100%를 150ms 보이고 사라진다. 키워드를 또 바꾸면 같은 카드가 새 분석을 이어받는다. 색인 뷰(기본 프로파일)나 워커에 캐시된 분석은 200ms 안에 끝나 카드가 뜨지 않는다. 설정 컨트롤을 막는 `highlightAnalysisBusy`는 선택을 적용하는 동안만이다(분석을 기다리지 않는다: 늦게 온 다른 프로파일의 뷰는 버려지므로 바로 다시 바꿔도 된다). 문구: 제목 "{file} 다시 분석 중", 설명 "고른 키워드를 적용합니다. 끝날 때까지 지금 강조가 그대로 있습니다."(`loading.reanalyze.*`, 10개 언어, 옛 `loading.popup.*` 3개 대체). 제목 대문자 변환과 스피너를 지웠다(파일 이름이 대문자가 되고, 바와 겹친다). 쓰는 곳이 없던 상태 7개(`highlightAnalysisPopup*`, `ProgressToken`, `PreloadStepCount`)와 `progressToken`·`popupMode` 옵션을 지웠다. 확인: `tsc`, `check:runtime`, `check:ide-layout`, `check:i18n`, `build`, 브라우저(느린 로컬 서버, Lit.shader에서 `_NORMALMAP` 켜기: 275ms에 카드 "분석 중…" → "include 17/17 · 100%" → 698ms에 사라짐; 끄기(색인 뷰)와 같은 키워드 다시 켜기(워커 캐시)는 카드 없음)
    - [x] ⑤ ZIP 가져오기·내보내기 — `a4dac90b`. 재 보니 진행 표시가 필요 없다("200ms 안에 끝나는 작업"): 가장 큰 경우로 URP·Core 전부(521개, 4.4MB, ZIP 1.1MB)를 써서, 내보내기 `zipSync` 118ms(Node), 가져오기 확장자 대화상자까지 30ms, 확인 뒤 파일 521개 새로 만들고 첫 파일을 열기까지 68ms(브라우저). 둘 다 동기 작업이라 중간에 그릴 수도 없다. 넣지 않음에 옮긴다. 대신 찾은 버그를 고쳤다: ZIP 가져오기가 파일을 만든 뒤 뷰어에 등록하지 않고(`documentState.filesById`) 바로 열어 "ZIP 가져오기 실패 · Unknown file entry: virtual:…"로 끝났다(파일은 저장됐는데 실패로 보이고 열리지 않음). 다른 작업처럼 `finalizeWorkspaceMutation({ syncOptions: { preferredOpenFileId } })`로 등록하고 연다. 확인: `tsc`, `check:runtime`, `build`, 브라우저(위 521개 ZIP: "ZIP 가져오기 완료 · 파일 521개", 첫 파일이 열림)
    - [x] 정리 — `af4c7676`. 재분석 카드의 그리기를 한 함수로(끝의 100% 표시가 같은 코드를 쓴다), 브리지의 색인 경로·404 처리 중복을 `indexRel`·`noteIndexStatus`로, 쓰는 곳이 없던 카드 `background` 옵션과 CSS를 지웠다. 도움말 문제 해결(10개 언어)에 "도구 막대에 무엇을 얼마나 불러왔는지(예: `16/33 · 48%`) 보입니다"를 더했다(용어는 기존 문서의 "도구 막대"·"Werkzeugleiste"). 전체 확인(느린 로컬 서버): 첫 진입 "파일 색인 불러오는 중… 332/332 KB · 100%" → "심볼 목록 불러오는 중… 80/995 KB · 8%" → Lit.shader "include 불러오는 중… 1/99 → 82/99"(나머지 17개는 키워드가 꺼서 받지 않아 100%로 끝남) → 키워드 바꾸면 카드 "분석 중…" → 100% → 사라짐. 카드 진행은 일부러 남긴 로그로 확인했다: 소스가 워커에 이미 있으면 분석이 거의 동기로 돌아 진행(0/17)이 끝 무렵에야 오고, 그 전에는 "분석 중…"이 맞다. `tsc`, `check:runtime`, `check:site`(cf-pages-limits 포함), `check:i18n`, `build`
- [x] 7l 시그니처 도움말 보강. 이미 있는 것: 편집 모드의 워크스페이스 파일에서 `(`·`,`를 치면 Monaco 시그니처 도움말이 뜬다(`monaco-provider-registry.ts` `registerSignatureHelpProvider` → 워커 `signature`). 같은 이름의 함수 오버로드를 모두 보여 주고(인자 타입 키로 중복 제거), 이미 친 인자가 단순 변수 이름이면 그 타입으로 맞는 오버로드를 고르며, 쉼표 수로 현재 매개변수를 정한다. 비어 있는 것:
  - ① 매개변수 이름이 없다. `BoundSymbol.params`가 타입만 가져서 `half3 F(half3, half)`처럼 보인다. 바인더가 이름(가능하면 `in`/`out`/`inout`, 기본값)도 담게 한다.
  - ② 현재 매개변수 강조가 틀릴 수 있다. 매개변수 라벨을 문자열로 넘겨서 Monaco가 라벨 안의 첫 일치를 칠한다(`float, float`면 늘 첫째). `[start, end]` 오프셋 라벨로 넘긴다.
  - ③ 함수형 매크로가 빠졌다. URP API는 매크로가 많다(`SAMPLE_TEXTURE2D(tex, sampler, uv)`, `TRANSFORM_TEX`, `UNITY_SETUP_INSTANCE_ID` 등). 전처리기의 `macro.params`로 `SAMPLE_TEXTURE2D(textureName, samplerName, coord2)`를 보여 주고, 같은 이름의 정의가 여럿(플랫폼·키워드별)이면 오버로드처럼 넘겨 보게 하며 현재 프로파일에서 쓰이는 것을 활성으로.
  - ④ HLSL 내장 함수(`lerp`, `saturate`, `mul`, `tex.Sample` 메서드 등)는 반환 타입 규칙만 있고(`types/builtins.ts`) 시그니처 목록이 없다. 이름 있는 시그니처 표를 데이터로 둔다(근거: Microsoft HLSL intrinsic 문서, 문장은 옮기지 않는다).
  - ⑤ 활성 오버로드 고르기는 인자가 변수 이름일 때만 타입을 안다. 바인더의 식 타입(`tokenTypes`)을 써서 `a.xyz * 2` 같은 식도 판단.
  - ⑥ 뒤로 훑는 스캔이 문자열·주석 안의 괄호와 쉼표를 센다. 렉서 토큰으로 바꾼다.
  - ⑦ 각 시그니처 위 주석을 문서로 보여 준다(호버와 같은 출처).
  - ⑧ 단축키: Monaco 기본 `Ctrl+Shift+Space`(매개변수 힌트 다시 열기)와 위젯이 열렸을 때 `↑`/`↓`·`Alt+↑`/`Alt+↓`(오버로드 넘기기)가 이 IDE에서 동작하는지 확인하고, 단축키 목록(`layout.shortcuts.*`)과 도움말 shortcuts·editor-navigation에 적는다. 호버에도 "오버로드 n개"와 넘겨 보기를 더한다.
  - 진행
    - [x] ①②⑥ 매개변수 이름·범위 라벨·토큰 스캔 — c87287d7. 바인더가 매개변수마다 보여 줄 글자(`params.labels`: `in`/`out`/`inout`/`uniform`/`const` 수식어, 타입, 이름, 배열 크기는 이름 뒤 `weights[4]`, 기본값 ` = 1.0`은 토큰을 원래 띄어쓰기대로)를 담는다(`params.types`는 그대로라 색인 출력은 바뀌지 않음). 시그니처 계산을 워커에서 `analysis-core/services/signature-help.ts`로 옮겼다: `enclosingCall`이 커서까지 렉서로 토큰을 만들어 거꾸로 훑으므로 주석·문자열 안의 괄호·쉼표는 세지 않고, `#` 지시문 줄·`[` 안·문장 끝(`;` `{` `}`)에서는 멈춘다. 라벨은 매개변수마다 `[start, end)` 범위로 넘겨 `float, float`도 맞는 쪽이 칠해진다. 테스트 `tests/analysis-core/signature-help.test.ts` 5개(`test:core` 92개 통과). 확인(브라우저): 새 Unlit 셰이더의 `MixFog(color, |` 에서 `Ctrl+Shift+Space` → "1/2 · half3 MixFog(half3 fragColor, half fogFactor)", 둘째 매개변수 강조.
    - [x] ③ 함수형 매크로 — aa0f7526. 같은 이름의 함수가 없으면 단위의 파일들에서 `#define NAME(...)` 정의를 모두 찾아(건너뛴 분기 포함) 오버로드처럼 보여 준다. 쓰이는 정의는 전처리가 끝났을 때의 정의(`finalMacros`)라서, URP `Core.hlsl`이 `#undef` 뒤 다시 정의한 `SAMPLE_TEXTURE2D`(전역 밉 바이어스)가 플랫폼 헤더의 것 대신 활성이 된다. 시그니처 문서에 정의 위치를, 쓰이지 않는 정의에는 "현재 프로필에서 쓰이는 정의가 아닙니다."(`signature.notInEffect`, 10개 언어)를 붙인다. 가변 매크로는 마지막 `...`를 넘어도 그것이 현재 매개변수. 한계: 후보는 단위에 들어온 파일에서만 찾는다(다른 플랫폼 API 헤더는 include되지 않으면 안 보임). 테스트 3개 추가(`test:core` 95개). 확인(브라우저): `SAMPLE_TEXTURE2D(_BaseMap, |` → "1/2 · `<URP>/ShaderLibrary/Core.hlsl:197`", `↑`로 "2/2 · `<CORE>/ShaderLibrary/API/D3D11.hlsl:122`" + 쓰이지 않는다는 안내. 위젯에서 `↑`/`↓`는 넘겨지고 `Alt+↑`는 넘겨지지 않는다(⑧에서 다룸).
    - [x] ④ 내장 함수·객체 메서드 — e99334ca. `types/builtin-signatures.ts`에 이름 있는 시그니처 표(반환 타입 규칙이 있는 내장 함수 전부, 테스트로 확인)와 텍스처·버퍼 메서드(`Sample`/`SampleLevel`/`SampleBias`/`SampleGrad`/`SampleCmp`/`SampleCmpLevelZero`/`Load`/`Gather*`/`GetDimensions`/`CalculateLevelOfDetail`, 텍스처 차원별 좌표·오프셋 타입, RW·MS 텍스처, (RW)ByteAddressBuffer·StructuredBuffer·Append/Consume)를 둔다. 표기: `T`는 스칼라·벡터·행렬 중 하나로 한 시그니처 안에서 같은 타입, `floatN` 벡터, `floatNxM` 행렬. 선택적 매개변수는 접두 길이마다 오버로드 하나(`Sample(s, location)`, `+ offset`, `+ clamp`, `+ status`). 순서: 사용자 함수 → 함수형 매크로 → 내장 함수, `x.Name(`은 `x`(지금은 단순 이름만)의 객체 타입 메서드. 활성 오버로드는 매개변수 수와 이미 친 인자의 모양(스칼라/벡터/행렬)으로 고른다(`mul(float4x4, |` → `floatN mul(floatNxM x, floatM y)`). 문서 줄: "HLSL 내장 함수 …"(`signature.intrinsic`), "`Texture2D`의 메서드."(`signature.method`), 10개 언어. 테스트 3개 추가·1개 갱신(`test:core` 98개). 확인(브라우저): `lerp(color.rgb, ` → "T lerp(T x, T y, T s)" 둘째 강조, `0.5,` 치면 셋째로; `_BaseMap.SampleLevel(sampler_BaseMap, input.uv,` → "1/3 · float4 SampleLevel(SamplerState s, float2 location, float lod)", "Texture2D의 메서드.".
    - [x] ⑤ 식 타입으로 오버로드 고르기 — f1b4f816. 이미 친 인자를 식으로 타입을 매긴다(`services/argument-type.ts`): 최상위 이항 연산자로 나눈 피연산자마다 이름·리터럴·괄호·캐스트 `(half)x`·생성자 `float3(...)`·호출 결과, 뒤이어 `.멤버`·`.메서드(...)`·`[i]`를 따라가고 `commonType`으로 합친다(비교·논리 연산은 bool 모양, `c ? a : b`는 `a`). 이름마다 바인더가 준 타입(`UnitServices.valueTypeAt`)을 먼저 쓰고, 호출이 아직 열려 있어 파서가 못 읽은 경우는 선언 타입·구조체 필드·스위즐 규칙·내장 함수 반환 규칙으로 대신한다. 사용자 함수(`conversionCost`)와 내장 함수(모양) 고르기 모두 이것을 쓴다. 테스트 2개 추가(`test:core` 100개). 확인(브라우저): 닫지 않은 `MixFog(input.positionWS.xyz * 2,` → "2/2 · float3 MixFog(float3 fragColor, float fogFactor)"(전에는 half3 쪽).
    - [x] ⑦⑧ 주석 문서·단축키·호버 오버로드 — 64f7b26e. `text/doc-comment.ts` `docCommentAbove`: 선언 바로 위의 `//` 줄들 또는 위 줄에서 끝나는 `/* */` 하나(빈 줄·코드·지시문이 끼면 없음, `// ----` 같은 구분선은 뺌). 시그니처 도움말(함수·매크로 정의마다 `doc`)과 호버가 같은 함수를 쓴다: 워커 호버는 `UnitServices.hover`의 `doc`, 색인 경로 호버는 브리지가 `indexSourceText`로 원문을 읽어 붙인다. 화면에서는 문장부호를 이스케이프하고 줄바꿈을 살린 마크다운. 호버: 함수 제목이 `params.labels`(매개변수 이름 포함), 단위 안 오버로드가 둘 이상이면 "오버로드 n개"(`hover.overloads`)와 Monaco 호버 상세도 `+`/`−`로 전부 펼치기/접기(워커 경로만: 색인 행에는 단위별 오버로드가 없음). 단축키: `Ctrl(Cmd)+Shift+Space`(다시 열기), 위젯이 열렸을 때 `↑`/`↓`(오버로드). `Alt+↑`/`Alt+↓`는 이 편집기에서 줄 이동이 먼저라 오버로드를 넘기지 않음 — 그대로 두고 문서에 적음. 단축키 목록 `layout.shortcuts.signature`, 도움말 shortcuts(편집 표 2줄)·editor-navigation(호버 문단, "매개변수 힌트" 절) 10개 언어. 테스트 `doc-comment.test.ts` 3개, 시그니처 1개, 호버 제목·오버로드 갱신(`test:core` 104개). 확인(브라우저): 워크스페이스 `TransformObjectToHClip(` 힌트에 "Transforms position from object space to homogenous space", `MixFog` 호버 "오버로드 2개" → `+`로 두 시그니처, Shaders 페이지 `SpaceTransforms.hlsl:108` 호버에 같은 주석, 도움말 두 페이지.
    - [x] 7l 정리 — 88dd5d36. 텍스처·버퍼 메서드 이름 목록(`builtins.ts` `TEXTURE_METHODS`/`BUFFER_METHODS`)을 지우고 멤버 완성도 시그니처 표에서 낸다(`builtin-signatures.ts` `methodNames`: 그 타입에 있는 메서드만 — RW 텍스처에 `Sample` 없음 — , 자세히 칸은 첫 오버로드의 매개변수). 함수·구조체 메서드 완성의 자세히 칸도 매개변수 이름(`params.labels`). `enclosingCall`은 모듈 안으로(쓰지 않던 `nameStart` 삭제), 프로바이더의 쓰지 않는 `token` 인자 정리. 확인(브라우저): `_BaseMap.` 완성 → `CalculateLevelOfDetail · float(SamplerState s, float2 location)`, `Gather*`, `Load`, `Sample*`(`Store` 없음).
- [x] 7m 탐색기 드래그 앤 드롭과 워크스페이스 조작(VS Code 기준). 이미 있는 것: 파일·폴더 하나를 폴더로 끌어 옮긴다(`virtual-workspace-panel.ts`, 자기 하위 폴더로는 금지, 표시 `is-drop-target`/`is-drop-forbidden`).
  - ① 여러 개 선택한 채 끌기(지금은 잡은 하나만 옮긴다). 끄는 모양에 "항목 3개".
  - ② `Ctrl`(Mac은 `Alt`)을 누른 채 놓으면 복사(복제).
  - ③ 접힌 폴더 위에 0.5초 머무르면 펼침, 목록 위아래 끝에서 자동 스크롤.
  - ④ 놓을 곳 표시를 VS Code처럼 대상 폴더 영역 전체로(파일 줄에 놓으면 그 부모 폴더 전체를 칠한다). 빈 곳에 놓으면 선택된 폴더가 아니라 루트로.
  - ⑤ 이름 충돌: 바꾸기·둘 다 두기·취소를 묻는다(지금은 실패 문구).
  - ⑥ 바깥(바탕화면) 파일·폴더·ZIP을 탐색기에 놓으면 가져오기(`.shader`·`.hlsl` 등 읽을 수 있는 것만, 폴더 구조 유지). 탐색기 파일을 편집기·탭 줄로 끌면 열기.
  - ⑦ 이동·이름 바꾸기·삭제 실행 취소(`Ctrl+Z`, 탐색기에 초점이 있을 때)와 삭제 뒤 "실행 취소" 알림. 삭제 확인 창은 실행 취소가 생기면 여러 개일 때만.
  - ⑧ 워크스페이스 만들기·전환: 7i의 `Assets` 루트 줄 전환기를 목록 + 검색 + 파일 수·마지막 수정 시각으로. 만들기는 빈 것 / 시작 셰이더(Unlit) / ZIP에서 고른다. 루트에서 `F2`로 인라인 이름 바꾸기, 워크스페이스 복제, 비었을 때 안내 화면(새 셰이더·ZIP 가져오기·Shaders에서 복사하는 법).
  - 진행
    - [x] ①②④ 여러 개 끌기·복사 놓기·놓을 곳 — `f685b2e5`. 고른 줄을 끌면 고른 것 전부(루트와, 고른 폴더 안에 든 것은 빼고), 고르지 않은 줄은 그것만 끈다. 둘 이상이면 끄는 모양이 "항목 3개". `Ctrl`(Mac은 `Alt`)을 누른 채 놓으면 복사(같은 폴더면 옆에 사본). 놓을 곳은 폴더 줄이면 그 폴더, 파일 줄이면 그 파일의 폴더, 빈 곳이면 루트이고, 그 폴더와 아래에 보이는 줄 전체를 VS Code의 놓기 색으로 칠한다(빨간 금지 표시는 없애고 커서만 금지). 폴더는 자기 안으로 못 가고, 이동은 이미 그 폴더에 있는 것만 있으면 받지 않는다. 드래그 상태는 모듈에 두어 끄는 중에 다른 탭 동기화로 다시 그려도 이어진다. 놓은 뒤 옮긴(복사한) 항목들이 선택되고, 열린 탭은 옮긴 파일을 따라간다. 상태 문구 "항목 2개 이동 · Assets/My_Folder" 등 5개(10개 언어). 함께 고친 것: 폴더 이름 바꾸기와 잘라내기-붙여넣기로 폴더를 옮길 때 파일 ID 재매핑을 넘기지 않아 그 안의 열린 탭이 닫혔다.
      - 확인(브라우저, 드래그 이벤트를 직접 보냄): 파일+폴더 고르고 끌어 `My_Folder`로 → 둘 다 옮겨지고 선택, 열린 Water.shader 탭이 새 경로로; 같은 폴더로 이동·폴더를 자기 아래로(복사도) 거부; 빈 곳에 `Ctrl`로 놓기 → 루트에 둘 다 복사; 다른 폴더의 파일 줄 위 → 그 폴더와 아래 줄 4개가 칠해짐; `dragend`로 표시가 모두 지워짐.
    - [x] ③⑤ 펼침 지연·자동 스크롤·이름 충돌 — `2a43555e`. 끄는 중 접힌 폴더 줄 위에 0.5초 머무르면 펼친다(타이머는 모듈에 두어 다시 그려도 이어지고, 다른 줄로 가거나 목록을 벗어나거나 놓으면 취소). 스크롤되는 목록의 위아래 28px 안에서는 가까울수록 빠르게(`dragover`마다 최대 14px) 스크롤한다. 이동(끌기, 잘라내기-붙여넣기)이 같은 이름에 부딪히면 한 번 묻는다: 바꾸기(빨강, 기본 초점) / 모두 유지(옮기는 쪽이 `_1` 이름) / 취소. 복사는 묻지 않고 늘 새 이름. 옮기는 폴더를 담고 있는 폴더는 바꾸지 않는다(모두 유지로). 같은 이름 둘을 한꺼번에 끌면 처음 것만 바꾼다. 대화상자에 세 번째 버튼(`data-ide-workspace-dialog-alternate`, `openChoice`)을 더했고, 초점이 다른 버튼에 있을 때 `Enter`는 그 버튼을 누른다(전에는 취소에 초점이 있어도 확인이 눌렸다). 문구 5개(10개 언어). 함께 고친 것: 동기화가 지운 파일을 재매핑 뒤에 정리해, 바꾸기로 같은 ID를 이어받은 파일의 탭·모델·선택까지 지울 뻔했다 — 지운 파일을 먼저 정리하고, 같은 ID로 살아 있는 파일의 선택은 남긴다. 폴더 삭제가 그 안 파일 ID를 넘기지 않던 것도 넘긴다.
      - 확인(브라우저, 드래그 이벤트를 직접 보냄): `Water.shader`를 같은 이름이 있는 `My_Folder`로 → 대화상자(빨강, "Replace"에 초점); 모두 유지 → `Water_1.shader`로 옮겨 선택·열림; 표시를 넣은 사본을 끌어 바꾸기 → 원래 것의 탭이 닫히고 옮긴 파일이 열려 첫 줄이 표시, 선택 유지; 폴더 끌기 후 `Esc` → 아무것도 안 바뀜; 폴더 잘라내기-붙여넣기 후 바꾸기 → 기존 폴더 대신 들어감; 접힌 폴더 위 0.2초 → 그대로, 0.7초 → 펼쳐지고 끄는 표시·놓을 곳 칠이 이어짐; 높이 330px에서 아래 끝 → 17px 내려가고 가운데에선 멈추고 위 끝 → 0으로.
    - [x] ⑥ 바깥 파일 놓기·편집기로 끌기 — `d0d96b1b`. 바깥(바탕화면) 파일·폴더를 트리에 놓으면 놓은 폴더 아래로 가져온다(폴더 구조 유지, 빈 폴더도). 워크스페이스 형식(`.shader`·`.hlsl` 등)만 들이고 나머지는 건너뛰어 상태 줄에 센다. 그런 것만 든 폴더는 만들지 않는다. 맨 위의 `.zip`은 원래 ZIP 가져오기로 간다. 이름이 부딪히면 이동과 같은 질문(바꾸기 / 모두 유지 / 취소)이므로 그 질문을 `promptWorkspaceReplace`(`file-prompts.ts`)로 옮기고 문구를 "바꿀까요?"로 줄였다(키 `prompt.workspace.replace.*`). 놓은 맨 위 항목이 선택되고, 파일 하나면 연다. 폴더를 걷는 일은 `workspace/dropped-files.ts`(drop 이벤트 안에서 항목을 잡고, `webkitGetAsEntry`로 하위까지 읽는다). 트리에서 파일을 끌어 편집기나 탭 줄에 놓으면 연다(여럿이면 모두, 마지막 것이 앞). 끄는 데이터에 파일 ID를 `application/x-shader-ide-files`로 싣고, 편집기·탭 줄은 캡처 단계에서 받아 Monaco가 경로 글자를 끼워 넣지 못하게 한다. 받는 동안 편집기는 덮개, 탭 줄은 배경을 놓기 색으로. 트리 밖에 바깥 파일을 놓으면 받지 않는다(전에는 브라우저가 그 파일을 열어 IDE를 떠났다). 문구 3개(10개 언어; 영어·유럽어는 "files: 1"처럼 수를 뒤에 둬 복수형을 피함). 함께 고친 것: 탭 줄이 그릴 때마다 드래그 리스너를 더 붙이던 것을 속성으로; 여러 개 끌 때 "항목 3개" 모양을 `body`에 붙여 스타일이 안 먹던 것을 뷰어 루트로.
      - 확인(브라우저, 합성 드래그 이벤트): `Dropped.hlsl`+`image.png`를 `Renamed`에 → `.hlsl`만 들어와 열리고 영역 칠, "skipped 1"; 같은 이름 다시 → 질문, 모두 유지 → `Dropped_1.hlsl`; `.png`·`.txtx`만 → 가져온 것 없음; 탭 줄 위 바깥 파일 → 기본 동작 막힘; 두 파일 골라 편집기로 → 둘 다 탭으로, 마지막이 앞, 편집기 글자 그대로, 덮개 색 확인 후 사라짐; 트리 파일을 탭 위로 → 탭 줄 칠, 순서 표시 없음, 열림; 탭 순서 바꾸기는 그대로. 폴더 놓기(`webkitGetAsEntry`)는 합성 이벤트로 만들 수 없어, 폴더 걷기만 Node에서 가짜 항목으로 확인(하위 폴더·나눠 읽기·빈 폴더 → `Pack/Sub/B.shader`, 폴더 `Pack`·`Pack/Sub`·`Pack/Empty`). 실제 바탕화면에서 폴더를 놓는 것은 사람이 확인해야 한다.
    - [x] ⑦ 실행 취소 — `a1e14207`. 탐색기에 초점이 있을 때 `Ctrl(Cmd)+Z`가 탐색기의 마지막 이동(끌기·잘라내기-붙여넣기)·이름 바꾸기·삭제를 되돌린다(편집기의 `Ctrl+Z`는 그대로). 한 동작이 한 단계(최대 50, 워크스페이스를 바꾸면 그 전 단계는 버림). 스냅숏이 아니라 거꾸로 하기(`workspace/explorer-undo.ts`): 옮긴 뒤 고친 글자는 이동을 되돌려도 남고, 지운 파일은 지울 때의 글자로 돌아온다(지우기 전에 편집기 글자를 먼저 저장). 바꾸기로 지운 것도 같은 단계에 들어가 함께 돌아온다. 되돌리면 돌아온 항목이 선택·초점, 열린 탭은 파일을 따라간다. 상태에 경로가 정확히 비면 그 자리로, 그새 다른 파일이 차지했으면 번호 이름으로(`relocateVirtualFile`/`relocateVirtualFolder`, 이름 바꾸기·이동과 꼬리 코드를 `setVirtualFilePath`로 합침). 삭제는 선택 전체(대상이 선택에 들 때, 고른 폴더 안의 것은 빼고)를 지우고, 하나면 묻지 않고 지운 뒤 도구 막대에 "… 삭제됨 [실행 취소]"를 10초 띄운다(다음 동작이나 되돌리기에서 사라짐). 여럿이면 이름 몇 개와 함께 한 번 묻는다. 하나짜리 확인 문구는 지웠다. 문구 6개(10개 언어). 만들기·복사·가져오기는 되돌리지 않는다(지우면 된다). 다시 하기(`Ctrl+Y`)는 없다.
    - [x] ⑧ 워크스페이스 만들기·전환 (일부) — `493e1d64`. 루트 줄 전환기 메뉴 위에 검색 칸(열면 초점, 입력하면 워크스페이스 줄만 이름으로 거름, 맞는 게 없으면 "맞는 워크스페이스가 없습니다", `Enter`는 첫 결과, `↓`/`↑`로 목록과 오감, 줄에서 글자를 치면 칸으로). 각 줄 오른쪽에 "파일 n개 · 5분 전"(`Intl.RelativeTimeFormat`). 공용 메뉴에 `detail`(단축키 자리의 흐린 글자)과 `search` 선택을 더했다. "워크스페이스 만들기"는 하위 메뉴: 빈 워크스페이스 / 시작 셰이더 포함(Unlit, `NewUnlit.shader`를 만들어 연다) / ZIP에서…(고른 ZIP 이름으로 새 워크스페이스를 만들고 평소 ZIP 가져오기). "워크스페이스 복제"는 "<이름> 사본"(겹치면 번호)으로 지금 워크스페이스를 통째로 복사해 같은 파일을 연다(`duplicateVirtualWorkspace`). 만들기·복제·ZIP은 `enterNewWorkspace` 하나로 이전 탭을 닫고 들어간다. 문구 10개(10개 언어). 인라인 이름 바꾸기와 빈 워크스페이스 안내는 다음 커밋.
    - [x] ⑧ 나머지 — `35b5f148`. 워크스페이스 이름은 루트 줄에서 바로 친다: `Assets` 줄에서 `F2`, 루트의 오른쪽 클릭 "이름 바꾸기"(이제 루트에서도 켜짐), 전환기 메뉴의 "워크스페이스 이름 바꾸기" 모두 이름 버튼 자리에 입력 칸을 띄운다(`rename-workspace` 인라인 편집, 이름 전체 선택, `Enter` 저장·`Esc` 취소·벗어나면 저장, 비었거나 다른 워크스페이스와 겹치면 칸 아래 오류). 이름 바꾸기 대화상자와 그 문구 3개는 지웠다. 비어 있는 워크스페이스(루트만 있고 이름을 치는 중이 아닐 때)는 루트 줄 아래에 안내: "이 워크스페이스는 비어 있습니다." + [새 셰이더](루트에 Unlit 템플릿 이름 입력) [ZIP 가져오기…] + Shaders에서 "워크스페이스로 로컬화"로 복사하는 법과 끌어 놓기 안내. ZIP 고르기는 `openZipPicker` 하나로 모았다. 문구 4개(10개 언어). 7m 끝.
    - [x] 정리 — 1442a980. 컨트롤러가 밖으로 내던 `createWorkspaceFolderAt`·`createWorkspaceFileAt`는 쓰는 곳이 없어 지웠다(안에서는 mutations의 것을 그대로 씀). 아이콘 타입 별칭(`side-views`의 `IconNode`, 탐색기 패널의 `TreeIconNode`, `docs-sitemap`의 `Parameters<typeof createLucideIcon>[0]` 캐스트)을 `shared/ui/lucide-icon`의 `IconNode` 하나로(참조 그래프는 자체 `createLucideIcon`이 있어 그대로). 도움말 workspaces(10개 언어)의 "워크스페이스 여러 개"와 "파일 트리 다루기"를 다시 썼다: 전환기 검색·파일 수·최근 수정, 만들기 세 가지, 복제, 루트 인라인 이름 바꾸기, 빈 워크스페이스 안내, 삭제(하나는 바로 + 실행 취소 알림, 여럿은 확인), `Ctrl(Cmd)+Z`, 여러 개 선택 시 삭제·끌기는 전부, 끌어 놓기(선택 전체, `Ctrl`/`Option` 복사, 닫힌 폴더 열기, 가장자리 스크롤, 바꾸기·모두 유지, 컴퓨터에서 끌어 오기·ZIP 풀기, 편집기·탭 줄에 놓아 열기), 루트는 옮기거나 지울 수 없고 이름을 바꾸면 워크스페이스 이름. 버튼·메뉴 이름은 각 언어 UI 문구 그대로. 확인: `tsc`, `check:i18n`, `check:runtime`, `check:ide-layout`, `build`, `check:site`(cf-pages-limits 포함)
      - 확인(브라우저): 파일을 루트로 옮긴 뒤 편집기에서 글자 추가 → 트리에서 `Ctrl+Z` → 원래 폴더로, 추가한 글자 그대로, 탭·선택·초점 따라옴; 파일 하나 `Delete` → 묻지 않음, 알림 "Deleted … · Undo" → 누르면 글자째 돌아오고 알림 사라짐; 폴더(내용 3개)+파일+그 폴더 안 파일 골라 `Delete` → "Delete 2 items?" 한 번 → 확인 → `Ctrl+Z` 한 번에 모두 복원; 다시 `Ctrl+Z` → "Nothing to undo"; `F2`로 `Ocean.shader` → `Ctrl+Z` → `Water_1.shader`로, 탭도.
- [x] 7n 우클릭 메뉴 디자인 — `90c15378`. 전(`shared/ui/context-menu.ts`, 75줄): 버튼 목록, 그룹 구분선, 단축키 표시, 화면 밖이면 안으로 밀기. 빠진 것:
  - ① 키보드: 열 때 첫 항목에 초점, `↑`/`↓`/`Home`/`End`, `Enter`, `Esc` 후 원래 줄로 초점 복귀, 글자로 항목 찾기. `role="menu"`/`menuitem`/`separator`.
  - ② 하위 메뉴(▸): 7i "새 셰이더 ▸ Unlit / Simple Lit / …", 마우스 경로를 고려한 지연 닫힘.
  - ③ 모양: VS Code 메뉴 기준 줄 높이·여백·글자 크기(지금 항목 약 30px, 글자 16.5px로 패널 글자보다 크다), 둥근 모서리, 왼쪽 아이콘 칸(새 파일·새 폴더·복사·삭제 등 Lucide 아이콘, 없는 항목은 빈 칸으로 정렬), 마우스 올림 색을 IDE 강조색과 맞추기, 비활성 항목 대비, 위험 항목은 빨간 글자와 마우스 올림만.
  - ④ 위치: 마우스 오른쪽 아래가 기본이고 넘치면 반대쪽으로 뒤집기(지금은 밀어 넣어 커서를 덮을 수 있다). 짧은 페이드.
  - 공용 함수라 Shaders 탭 메뉴(`context.viewer.*`)도 함께 바뀐다.
  - 한 것: `showContextMenu`가 ①~④를 모두 맡는다. 동작(`shared/ui/context-menu.ts`):
    - 초점: 키보드로 열면(1초 안에 포인터 누름이 없었으면) 첫 항목에, 마우스로 열면 메뉴 자체에. 포인터와 키보드는 하나의 강조(초점을 받은 줄)를 쓴다: 마우스를 올리면 그 줄에 초점이 가고, 메뉴 밖으로 나가면 강조가 꺼진다.
    - 키: `↑`/`↓`(돌아감)·`Home`/`End`, 비활성 항목은 건너뜀, `Enter`/`Space` 실행, `→` 하위 메뉴 열기, `←`/`Esc` 하위 메뉴 닫기, 맨 위 메뉴에서 `Esc`·`Tab`은 닫고 원래 자리로 초점을 돌린다. 글자를 치면 그 글자로 시작하는 다음 항목(0.6초 안에 이어 치면 단어로).
    - 초점 복귀: 연 곳은 마지막 포인터 누름 아래의 컨트롤(없으면 열 때의 초점). 탐색기는 우클릭이 줄을 고르며 목록을 다시 그려 그 버튼이 사라지므로, `data-*` 속성(`data-entry-key`)으로 새 줄을 찾아 돌아간다. 동작을 고르면 초점을 돌린 뒤 동작을 부른다(7i 인라인 입력이 초점을 가져갈 수 있게).
    - 하위 메뉴: 항목에 `submenu`를 주면 오른쪽에 ▸(Lucide `ChevronRight`)가 붙는다. 마우스를 올리고 180ms 뒤(누르면 바로) 오른쪽에 열리고, 넘치면 왼쪽으로. 다른 줄로 가면 320ms 뒤 닫혀서 대각선으로 하위 메뉴에 들어가는 동안 닫히지 않는다. 하위 메뉴 패널은 메뉴 요소 안에 붙어(`position: fixed`) 바깥 클릭 판정이 그대로 맞는다.
    - 위치: 왼쪽 위 모서리가 커서에. 오른쪽·아래로 넘치면 커서 반대쪽으로 뒤집고, 그래도 넘치면 여백 8px 안으로.
    - `role="menu"`(+ `aria-orientation`)·`menuitem`·`separator`, 하위 메뉴 항목에 `aria-haspopup="menu"`·`aria-expanded`.
  - 모양(`shader-ide.css`): 줄 높이 1.42rem(23px, 전 30px), 글자 0.64rem, 패널 배경·글자 IDE 변수, 강조는 IDE 버튼 파랑(`--ide-btn`), 열린 하위 메뉴의 부모 줄은 `--ide-active`. 메뉴에 아이콘이 하나라도 있으면 왼쪽 1rem 아이콘 칸을 모든 줄에 둔다. 위험 항목은 빨간 글자(`#f48771`)와 마우스 올림 때만 빨간 바탕, 비활성은 회색 글자(투명도 대신). 90ms 불투명도 페이드(변형을 쓰지 않아 고정 위치 하위 메뉴가 그대로 맞다), 동작 줄이기 설정이면 없음.
  - 아이콘: 탐색기(새 파일 `FilePlus`, 새 폴더 `FolderPlus`, 열기 `FileCode`, 잘라내기 `Scissors`, 복사 `Copy`, 붙여넣기 `ClipboardPaste`, 복제 `CopyPlus`, 상대 경로 `Link`, 이름 바꾸기 `PencilLine`, 삭제 `Trash2`, 모두 접기·펼치기 `ChevronsDownUp`·`ChevronsUpDown`), 탭(닫기 `X`, 모두 닫기 `SquareX`, 상대 경로 `Link`, 내보내기 `Download`, 워크스페이스로 `FolderInput`, 탭 묶음과 파일 묶음 사이 구분선), 더 보기(ZIP `Upload`·`Download`), 워크스페이스 메뉴(`Plus`·`PencilLine`·`Trash2`, 삭제 앞 구분선).
  - 정리: `createLucideIcon`을 `shared/ui/lucide-icon.ts`로 옮겼다(공용 메뉴가 셰이더 IDE UI를 가져오지 않도록. 쓰는 곳 6개도 고쳤다). 한 줄 넘기기만 하던 `showWorkspaceContextMenu`·`showViewerContextMenu`·`hideWorkspaceContextMenu`와 같은 모양의 동작 타입 두 개를 지우고 공용 `showContextMenu`·`hideContextMenu`·`ContextMenuAction`을 쓴다. 문서 `Escape` 처리기를 지웠다(메뉴가 초점을 들고 있어 직접 받는다). 쓰는 곳이 없던 `itemClassName` 옵션도 지웠다.
  - 확인: `tsc`, `check:runtime`, `check:cf-pages-limits`, `build`, 브라우저(탭 메뉴: 23px 줄·아이콘·구분선, `↓`/`End`/글자 찾기, `Esc`·`Tab` 뒤 탭 버튼으로 초점; 키보드로 열면 첫 항목; 탐색기 `Assets` 메뉴: 비활성 붙여넣기 건너뜀, `Esc` 뒤 다시 그려진 `Assets` 줄로 초점; 하위 메뉴는 따로 묶은 시험 페이지에서: 올림 180ms 뒤 열림·부모 줄 정렬, 대각선 이동에 유지, 다른 줄에 머물면 닫힘, `→`/`←`/`Enter`, 비활성 건너뛰고 고른 동작 전달 뒤 원래 버튼으로 초점; 화면 오른쪽 아래 끝에서 열면 메뉴가 커서 왼쪽 위로, 하위 메뉴는 왼쪽으로 뒤집힘)

§8 결정에 따른 작업(2026-12-02 결정, `c0d22bb2`에 기록):
- [x] S1 도움말 문서 zh·ja 판 — `5c11703c`
  - `docs/content/zh/`, `ja/`에 10편씩(영어 원문 기준). 버튼·메뉴 이름은 그 언어의 화면 표기를 따른다. 화면이 아직 영어인 항목(뷰어 텍스트에 zh·ja 키가 없는 것: `Host .shader`, `Auto infer`, `Localize To Workspace`, `Create file`, 분석기 구역 이름 등)은 영어로 쓴다. R9에서 그 키를 번역하면 문서 표기도 함께 맞춘다(맞췄다 — `70e02c3c`)
  - 스크린샷은 영어판 한 벌: `book/public/images/ide-help/<이름>.webp`(언어 폴더 없음). ko 사본 11장을 지우고 ko·en 문서가 같은 파일을 가리킨다. `pnpm shots:help`는 영어 화면만 찍는다
  - 언어 목록을 한 곳으로: `src/lib/locale-codes.mjs` `SUPPORTED_LOCALE_CODES`(빌드 도구·fixture 실행기도 읽도록 순수 JS. `locale-core.ts`가 타입 `LocaleCode`와 함께 다시 내보낸다). `ide-route-config.mjs`의 `IDE_LOCALE_ORDER`·`IDE_PAGE_ROUTES`(기본 언어는 접두어 없음, 나머지 `/<code>/`)와 도움말 `VIEWER_HELP_LOCALES`가 이것을 이어받고, `IdeLocale`·`ViewerLocale`·`ViewerHelpLocale`·`ReferenceGraphLocale`은 모두 `LocaleCode`다. 번역이 없는 문서는 영어로 보이는 규칙은 `help-docs.ts` 한 곳(`VIEWER_HELP_SOURCE_LOCALE`)
  - 언어 추가 때 아직 손으로 하는 곳(R9에서 처리): `normalizeLocaleCode`의 별칭, `getHtmlLangByLocale`·`getOgLocaleByLocale` 같은 언어별 표, 뷰어·그래프·SEO 텍스트의 언어별 객체(`Record<LocaleCode, …>`라 빠지면 tsc가 알려 준다)(R9-0에서 레지스트리와 `src/i18n/<code>/`로 옮겼다)
- [x] S2 명세의 Unity/URP 버전 표기를 최신(6000.6.11f1)으로. 버전 하나만 두는 방침을 명세에 적는다 — `9d7bb784`. `UNITY_PACKAGE_UPDATE.md` 원칙에 "버전은 하나만 둔다"를 넣고 예시 버전을, `README.md`의 에디터 버전을 고쳤다. 이 문서의 17.6.0·6000.6.8f1 표기는 그 시점의 측정값이라 그대로 둔다
- [x] S3 문서에서 `PackageLoader/` fallback 언급 제거 — `5fb17ecc`. 확인해 보니 현행 문서(명세·가이드)에는 이미 없다. 남은 언급은 이력(기록 문서, `docs/reviews/urp-settings-keywords-2026-12-01.md`)과 `rendering-environment.ts`의 값 출처 주석, `.gitignore`뿐이라 그대로 둔다
- [x] S4 기본 프로파일을 "그룹마다 첫 키워드"로 — `857a564f`
  - 확인 결과: 코어 `defaultSelection`은 이 규칙이었지만 아무도 쓰지 않았고, 실제 분석(패스 unit)은 요청한 키워드만 정의했다. 그래서 `multi_compile _POINT _SPOT`, SpeedTree `GEOM_TYPE_*`, `multi_compile LOD_FADE_PERCENTAGE` 같은 패키지 그룹 약 25개가 Unity가 만들지 않는 "아무것도 켜지지 않은" 상태로 분석되었다
  - 고침: `preprocessUnityPass`가 요청 키워드가 없는 그룹의 첫 옵션을 정의한다(`effectiveKeywords`, `PragmaFacts.keywordGroups`). 패키지 색인과 워크스페이스가 같은 경로다. 키워드 패널은 `_`가 없는 그룹에서 "선택 안 함"을 없애고 첫 키워드를 "기본 변형"으로 켜진 상태로 보인다(단일 키워드 `multi_compile`은 끌 수 없다)
  - 검사: `test:core` 87개(새 테스트: 첫 옵션, `_` 우선, `shader_feature` 단일, `dynamic_branch` 제외, 요청 키워드가 그룹 기본을 대체), `check:oracle`·`check:environment-oracle` 수치 그대로(99.96%, 99.982%), `pnpm verify` 7개 통과
- [x] S5 hreflang·sitemap 확인 — `b2e6780c`. 이미 결정대로다: 파일·심볼 진입 페이지는 언어 대체 링크 없이 자기 주소를 x-default로 낸다(`IdeLayout.astro` `isSingleLocaleEntryRoute`, `SourceIndexLayout.astro`). IDE 주요 화면(code·edit·index·graph·docs)만 `IDE_LOCALE_ORDER`의 언어마다 hreflang을 낸다. `check:seo-indexability`가 페이지와 sitemap 양쪽에서 이를 검사한다(파일 페이지가 다른 언어를 광고하면 실패). 코드 변경 없음
- [x] S6 브랜딩 "Unity Shader Web IDE" — `d9ca8cc9`
  - 이름은 `site-config.ts` `SITE_NAME` 한 곳에 둔다. 고유 이름이라 언어마다 같다(옛 책 이름 `SITE_NAME_BY_LOCALE`·`getSiteName`과 "Unity Web Shader IDE" 표기를 모두 이것으로 바꿨다: IDE·목록·파일·폴더·심볼·404 페이지, 빵부스러기, 구조화 데이터, `og:site_name`, 임베드 iframe 제목)
  - IDE 페이지 제목은 영어로 통일하고 홈은 이름을 앞에(`Unity Shader Web IDE — Unity 6 URP Shader Source & IntelliSense`), 나머지는 뒤에 둔다(`HLSL Symbol Index | Unity Shader Web IDE`). 설명(ko·en·zh·ja)은 지금 기능 기준으로 새로 썼다("schema 4.0", "브리지 설정" 같은 옛 표현 제거). 상단 메뉴 설명의 같은 옛 표현도 고쳤다
  - 새 OG 카드 `book/public/images/og-card.jpg`(1200×630): 실제 IDE 화면(호버가 열린 편집기)을 카드에 넣는다. `pnpm shots:og`(`tools/capture-og-card.mjs`)로 다시 만든다. Unity 로고는 쓰지 않고, 부 버전을 적지 않아 패키지 갱신으로 낡지 않는다. 옛 `ogImage.jpg/.webp`(1536×1024, 옛 이름) 삭제
  - 구조화 데이터의 게시자 로고 상수는 `SITE_PUBLISHER_LOGO`로 이름만 바꿨다

정리 단계(사용자 요청 2026-12-02, S1 다음·R9 전). 항목마다 커밋 하나:
- [x] 저장 키 이름 바꾸기 — `7890aaea`. 사용자가 파괴적 변경을 허락했다(2026-12-02: 옛 데이터를 옮기지 않아도 된다). localStorage·sessionStorage 키 접두어 `shader-viewer-v2.`·`shader-viewer-v2:` → `shader-ide.`·`shader-ide:`, 이름공간 `VIEWER_STORAGE_VERSION_DIR` `urp-17.5.0` → `main`(패키지 버전이 아니다. 테스트는 자기 이름공간을 넘긴다). 워크스페이스 IndexedDB는 `shader-ide.virtual-workspace:main`. 옛 키·세션 키와 옛 DB 두 개(`shader-viewer-v2.virtual-workspace:urp-17.5.0`, `shader-viewer-v2-preprocess-cache`)는 `state/legacy-storage-cleanup.ts`가 브라우저마다 한 번 지운다(옮기지 않음). 확인: `pnpm verify`, 브라우저(옛 키·세션·DB를 넣고 열면 모두 사라지고 새 이름으로 저장)
- [x] 정크 코드 — `34993e9b`. 그래프의 옛 실험 경로를 지웠다: `?rg-layout=v1`(`RadialLayoutVersion`, `layoutVersion`)과 `?rg-primary=legacy`(`enableRepresentativeV2`, `selectPrimaryEdgeIndexesLegacy`, `representativeEdgeScoreLegacy`). 섹터 정보가 없을 때의 단순 배치는 `sectored` 플래그로 그대로 둔다(`buildEvenLayerAngles`). 상태 줄의 "대표 v2"도 뺐다. `?rg-traversal=dfs`는 남긴다(상태 줄에 BFS/DFS로 보이는 탐색 순서). `build-profile.ts`의 `defaultSelection`·`enabledKeywords`·`withKeyword`·`singleToggleProfiles`(앱은 `keyword-selection.ts`를 쓴다. 테스트는 그룹 파싱만 확인하도록 고쳤다), 읽히지 않던 `projectIndexSource`, 다른 파일이 쓰지 않던 export 24개와 그 때문에 남은 지역 선언(`tsc --noUnusedLocals`로 src 0건)을 지웠다. 사용자 텍스트의 내부 용어("청크 로딩", "Index v5")를 바꿨다. 남긴 것: `seo-route-policy`의 `/viewer-v2/`(지운 옛 주소를 sitemap·색인에서 막는 목록), `blockMap`(ShaderLab 블록 경계로 쓰임). 확인: `pnpm verify`, `test:core` 86개, 브라우저 그래프 페이지
- [x] 검사·검증 로직 정리(사용자 요청 2026-12-02) — `68b82adf`. 지운 것: `check:no-v1-runtime`(옛 v1 뷰어 잔재 검사, `check:runtime`에서도 뺐다. 6개 검사), 어느 도구도 불러오지 않던 `tools/_lib/hlsl-intrinsics.mjs`(뷰어의 `language/hlsl-intrinsics.ts`와 겹친 목록), 옛 기록 `tools/checks/oracle/baseline-v2.json`·`result-core-all.json`과 `thresholds.json`의 `baselineV2`(수치는 LOG에 남아 있다). 남긴 것: verify 밖 단독 검사(`check:keywords`·`unity-defines`·`host-bridge`·`perf-core`·`core-preprocess`·`oracle`·`environment-oracle`)는 모두 돌려 보니 지금 코드에서 통과하고 각자 다른 것을 잡는다. `review:sample`은 사람 작업(판정 열 채우기)이 남아 있어 둔다. SEO 검사의 옛 주소 301·잔재 검사는 검색 결과에 남은 주소를 지키므로 둔다. 확인: `check:runtime`, `check:oracle`, `check:environment-oracle`
- [x] 정크 파일·폴더 — `7bcbffc3`. `book/public` → `public/`(책 사이트 시절 이름. Astro 기본값이라 `publicDir` 설정을 뺐다. 색인은 `public/generated/v5/`). git에 잘못 올라가 있던 `.npm-cache/`(16개)와 `output/`(서버 로그·pid·크래시 덤프·옛 스크린샷 9개)를 빼고 `/output/`을 무시 목록에 넣었다. 로컬에서도 지웠다: `output/`, `.npm-cache/`, `.cache/npm`, 남은 vite 캐시 5개(`.cache/vite-site-seo-*`), 빈 `.agents/`, `.playwright-cli/`, 라우트 빈 폴더 `ide/files/[package]`(4개 언어). SEO 검사가 보던 없는 폴더 `docs/runbooks`를 `docs/guides`로. 남긴 것: `PackageLoader/`(사람 작업 목록에 선택 삭제로 있다), `.pnpm-store`, `.astro`, `.node-version`·`.nvmrc`(Cloudflare와 nvm이 각자 읽는다). `.tmp-*` 잔여물은 없었다. 확인: `pnpm verify`(색인 재생성 포함), `dist/`에 `_headers`·`_redirects`·이미지가 들어간다
- [x] 문서 싱크 — `26cd2b92`. 지운 문서: 끝난 보조 계획 `PREPROCESS_PANEL_UI_PLAN.md`(R6)·`SETTINGS_OPTIONS_REVIEW_PLAN.md`(R5), 끝난 검토 `keyword-presets-2026-11-25`·`runtime-check-2026-11-25`·`settings-options-2026-11-27`(내용은 기록 문서 §9에 있다). 남긴 검토: `unity-injected-defines`·`urp-settings-keywords`(코드 주석이 근거로 가리킨다), `rendering-environment-oracle`(기준값과 다시 돌리는 명령), `definition-sample`(사람 작업이 남음). 고친 문서: README(화면 경로 표, 분석 구조에서 v2 워커 설명 제거), 그래프 명세(데이터 출처는 Index v5 manifest, 없는 runbook 링크·URL 옵션 정리), 사이트 카운터 명세(없는 `DocsLayout.astro`·`src/lib/i18n-text.ts`·`ui/layout.ts` 대신 실제 파일), 패키지 갱신 가이드(옛 생성기 문제 해결 행 제거, Unity 실측 3종 다시 뽑기, 버전에 묶인 값 목록), 검증 명령 안내(`check:unity-defines`·`check:environment-oracle` 추가), 기록 문서 머리에 지운 파일 목록. 워크스페이스 템플릿 문구 "Unity 6.5 / URP 17.5"(패키지는 17.6)를 "Unity 6 / URP 17"로 바꿔 패키지를 올릴 때 고칠 곳에서 뺐다. 확인: `tsc`, `check:runtime`, `check:seo-indexability`

V2 이름 정리와 Monaco 객체 타입:
- [x] 이름 정리 — `99b44a41`. `ViewerV2*` 타입·함수 → `Viewer*`, CSS 클래스 `.shader-viewer-v2-*` → `.shader-ide-*`, `src/styles/shader-viewer-v2.css` → `shader-ide.css`, CSS 변수 `--svv2-*` → `--ide-*`, data 속성 `data-svv2-*`·`data-shader-viewer-v2-root` → `data-ide-*`·`data-shader-ide-root`, 루트 수식 클래스 `--v2` → `--ide`, 로그 접두사·Monaco owner `shader-viewer-v2` → `shader-ide`, 테마 `shader-v2-dark` → `shader-ide-dark`, 모델 URI `inmemory://shader-ide/`, 디버그 전역 `__SHADER_IDE_RUNTIME_TRACE__`와 `?ideTrace=1`, 빠른 시작 탭 id `__quick_start__`, 새 헤더 템플릿의 include guard 접두사 `SVV2_` 제거. 쓰이지 않던 옛 v2 데이터 모델 타입 17개를 `types.ts`에서 지웠다(373 → 192줄). 저장 키(`shader-viewer-v2.*`, `shader-viewer-v2:`)와 IndexedDB 이름은 사용자 데이터라 그대로다. 확인: `tsc`, `pnpm verify` 7개, 브라우저(Lit.shader·StencilDeferred.shader: 옛 이름 요소 0, CSS 변수 적용, 분석기 패널)
- [x] 편집기·모델 `any`를 monaco-editor 0.58 타입으로 — `dc6e875d`. `runtime-state-types.ts`에 `MonacoEditor`·`MonacoModel`·`MonacoPosition`·`MonacoUri`를 두고 `state.editor`, `modelState.byFileId`, `model-registry.ts`, `model-lifecycle-controller.ts`, `strict-navigation-controller.ts`, `workspace-runtime-controller.ts`에 썼다. 언어 provider 콜백은 `monaco.languages.register*`의 문맥 타입을 그대로 받는다(주석 제거). 남은 캐스트는 Monaco 비공개 API 두 곳(`_commandService`, `setHiddenAreas`)뿐이고, 둘 다 좁은 타입과 주석이 있다. `routing-help-docs.ts` JSON은 `unknown`으로 받아 좁혀 읽고, `document.fonts`·`MediaQueryList.addListener`는 캐스트 없이 쓴다. `bootstrap/` 아래 `any` 0곳. 확인: `tsc`, `pnpm verify` 7개, 브라우저(Lit.shader 열기·의미 토큰, 콘솔 오류 없음)

#### R9. 지원 언어 10개로 확장과 i18n 검수 (사용자 요청, 2026-11-27)
- **구조 원칙(사용자 요청 2026-12-02)**: R9와 그 전의 i18n 작업(S1 등)은 나중에 10개 언어 모두를 동등하게(UI와 문서 모두) 지원하도록 넓힐 수 있는 구조로 한다. 언어 목록은 한 곳에서 정하고, 언어별 콘텐츠가 없으면 영어로 돌아가는 규칙을 코드 한 곳에 두며, 언어 추가가 "목록에 코드 넣기 + 번역 파일 추가"로 끝나야 한다. ko·en을 특별 취급하는 분기를 새로 만들지 않는다
- 목표 언어: 한국어, English, 简体中文, 繁體中文, 日本語, Русский, Français, Español, Português (Brasil), Deutsch
- 시작 시점(2026-12-02): `SUPPORTED_LOCALE_CODES = ["ko", "en", "zh", "ja"]`(언어 목록은 이 한 곳, S1). 뷰어 텍스트는 ko·en 507키, zh·ja 221키(나머지는 영어로 보인다). 도움말 문서는 4개 언어 모두 10편(S1)
- 조사(2026-12-02, R9 시작): 언어를 나열하는 곳이 `locale-codes.mjs` 말고도 10곳 넘게 흩어져 있다. 경로 접두어(`locale-routing.ts` `LOCALE_PREFIX`), 별칭(`locale-core.ts` `normalizeLocaleCode`), html lang·og locale(`seo.ts`, `check-seo-indexability.mjs`), 언어 선택 목록(`workbench-pages-surface.ts` `syncLanguageSelector`), 언어별 경로 dataset 20개(`IdeLayout.astro` `data-route-<언어>-<페이지>` ↔ `bootstrap/routing-locale.ts`), 언어별 페이지 사본(`src/pages/{en,zh,ja}/` 6개씩), 언어별 문구 표(`i18n-text-<언어>.ts`, 그래프 `reference-graph/i18n.ts`, `ide-noscript-i18n.ts`, `ide-seo.ts`, `IdeLayout.astro` `seoScaffoldTextByLocale`, `help-docs.ts` 절 이름). 클라이언트는 뷰어 문구 4개 언어를 모두 번들한다(R9-0c에서 언어마다 청크로)
- 구조 먼저(R9-0, 번역 전에 한다. 언어 추가 = 레지스트리 항목 + 번역 폴더 + 도움말 폴더)
  - a. 언어 레지스트리: `src/lib/locale-codes.mjs`의 `LOCALES` 한 표에 code·경로 접두어·htmlLang(hreflang)·ogLocale·자기 이름·별칭. 위의 접두어·별칭·seo·검사·선택 목록은 여기서 만든다. 경로 맵은 dataset 하나(`data-locale-routes`, JSON)
  - b. 페이지: `src/pages/{en,zh,ja}/…` 사본을 `src/pages/[locale]/…`(기본 언어를 뺀 `getStaticPaths`)로
  - c. 번역 파일: `src/i18n/<code>/ui.ts`(런타임: 뷰어·그래프·도움말 절 이름)와 `site.ts`(빌드 때만: SEO 설명, noscript, 레이아웃 스캐폴드). 영어만 완전하고 나머지는 부분. 영어로 돌아가는 규칙은 함수 하나. 클라이언트는 영어와 자기 언어 ui만 불러온다(10개 언어를 모두 번들하지 않게)
- 진행(사용자 승인 2026-12-02: 위 설계, 단계마다 커밋)
  - [x] R9-0a 언어 레지스트리 — `b0edc7a9`. `LOCALES`(code·prefix·htmlLang·ogLocale·nativeName·aliases), `getLocaleInfo`, `FALLBACK_LOCALE_CODE = "en"`. 여기서 만든다: `normalizeLocaleCode`(별칭), 경로 접두어(`locale-routing.ts`, `ide-route-config.mjs`), html lang·og(`seo.ts`), SEO 검사의 기대값, 언어 메뉴(문구 키 `language.ko/en/zh/ja` 삭제). 경로 dataset 20개 → `data-locale-routes` JSON 하나. 확인: `tsc`, `check:runtime`, `build` + `check:site`, 브라우저 언어 메뉴(en → ja 이동)
  - [x] R9-0b 페이지 `[locale]` 동적 경로 — `5e6af2fa`. `src/pages/{en,zh,ja}/` 사본 18개 → `src/pages/[locale]/` 6개, `getStaticPaths = prefixedLocalePaths`(`src/lib/locale-pages.ts`, 접두어가 있는 언어마다 한 장. 경로 인자는 접두어, 페이지는 코드를 받는다). 확인: `build`(en 출력 목록 그대로), `check:site`
  - [x] 중국어 코드를 지역 기준으로(사용자 결정 2026-12-02) — `a05890af`. 간체 `zh` → `zh-cn`(`/zh-cn/`, lang `zh-CN`, og `zh_CN`), 번체는 R9-2에서 `zh-tw`(`/zh-tw/`, lang `zh-TW`, og `zh_TW`). 도움말 폴더 `content/zh` → `content/zh-cn`. 호환 유지 없이 바꾼다(사용자 결정): 옛 `/zh/*` 리다이렉트를 두지 않고, 옛 값을 받던 레지스트리 `aliases` 칸도 지웠다(언어 값은 빌드가 넣는 `data-locale`·`<html lang>`뿐이고, 소문자로 바꾸면 코드와 같다). 주소 접두어를 코드로 짐작하던 곳(`seo-route-policy`, sitemap, SEO 검사, 도움말 스크린샷 도구)도 레지스트리의 `prefix`로, hreflang은 코드 대신 `htmlLang`(`zh-CN`)으로 바꿨다(페이지·sitemap·검사). 확인: `tsc`, `build` + `check:site`, `check:runtime`, `test:core`
  - [x] R9-0c 번역 파일(`src/i18n/<code>/ui.ts`·`site.ts`)과 언어별 로딩. 세 커밋으로 나눴다
    - [x] 뷰어 문구 — `cdd9efe6`. `src/scripts/shader-ide/i18n-text-<언어>.ts` → `src/i18n/<code>/ui.ts`의 `VIEWER_TEXT`. 영어만 완전한 표(키를 정한다), 나머지는 `ViewerTextTable`(`Partial`, `src/i18n/types.ts`)이고 zh-cn·ja가 영어를 펼쳐 넣던 것을 지웠다(빠진 키는 `getViewerText`가 영어로). 확인: `tsc`, `build` + `check:site`, `check:runtime`, `test:core`
    - [x] 그래프와 빌드 때 문구 — `66b85370`. 그래프 문구 → `ui.ts`의 `GRAPH_TEXT`. 빌드 때만 쓰는 네 표(SEO 설명 `ide-seo.ts`, noscript `ide-noscript-i18n.ts`, 크롤러 스캐폴드 `IdeLayout.astro`, 도움말 절 이름 `help-docs.ts`) → `site.ts`의 `SITE_TEXT`(묶음 4개: `seoDescriptions`·`noscript`·`scaffold`·`helpSections`). 도움말 절 이름은 빌드 때 카탈로그 JSON에 들어가므로 설계의 ui가 아니라 site에 뒀다. 영어 대체는 `getSiteText`(`src/i18n/site.ts`, 항목 단위) 하나, 자리표시자 채우기는 `fillTextParams`(`src/i18n/text.ts`, 뷰어·그래프 공용). noscript 대표 파일 목록만 `src/lib/ide-noscript.ts`에 남겼다. 확인: `tsc`, `build`(zh-cn 문서·ja 홈 HTML과 ja 도움말 JSON이 바꾸기 전과 같음), `check:site`, `check:runtime`, `test:core`
    - [x] 언어별 로딩 — `5c9c493c`. `src/i18n/ui.ts`: 영어 ui는 본 번들, 나머지는 `UI_LOADERS`(`Record<LocaleCode, …>`라 폴더가 빠지면 타입 오류)의 동적 import로 언어마다 청크 하나. `mountShaderIde`와 그래프 `bootstrapRoot`가 마운트 전에 `loadUiText`를 기다리고, 청크를 못 받으면 영어로 보인다. 빌드 결과: ko 52KB·ja 29KB·zh-cn 23KB 청크가 따로, 본 번들에는 영어만. 확인: `tsc`, `build`, `check:site`, `check:runtime`, `test:core`, 브라우저(ko 홈·zh-cn 워크스페이스·ja 그래프가 자기 언어 청크만 받아 자기 언어로, en은 청크 없음, 콘솔 오류는 예상된 `/api/site-counter` 404뿐)
  - [x] R9-1 `check:i18n` — `2a4c6c1b`. `tools/checks/check-i18n.mjs`(`check:runtime` 묶음에도 넣었다). 실패: 레지스트리와 언어 폴더 불일치(`src/i18n/<code>/`, 도움말 `content/<code>/`), 영어에 없는 키·묶음·문서, 빈 값, `{자리표시자}` 이름 불일치, 도움말의 `section`·`order`가 영어와 다름·빈 `title`/`summary`·없는 `/images/` 경로. 빠진 항목은 실패가 아니라 개수로 알린다(지금 ko 0, zh-cn 286, ja 286). 같은 키를 두 번 쓰는 실수는 `tsc`(TS1117)가 잡는다. 확인: 일부러 틀린 값 6종을 넣어 모두 잡히는지 본 뒤 되돌림, `check:runtime`
  - [x] R9-2 언어 6개 — `8af57572`. 레지스트리에 zh-tw(`/zh-tw/`, `zh-TW`, `zh_TW`)·ru·fr·es·pt-br(`/pt-br/`, `pt-BR`, `pt_BR`)·de를 더하고 `hreflang` 목록 칸을 만들었다(사용자 질문 2026-12-02: Google은 지역 코드와 ISO 15924 문자 코드를 모두 인식한다. 기준 값은 지역 코드). 같은 주소에 zh-cn은 `zh-CN`·`zh-Hans`·`zh-SG`, zh-tw는 `zh-TW`·`zh-Hant`·`zh-HK`(페이지·sitemap·SEO 검사). 새 언어의 `src/i18n/<code>/`는 빈 표(전부 영어로 보인다)이고, 도움말 폴더는 번역할 때 만든다(`check:i18n`은 도움말 폴더가 없어도 통과, 전부 영어로 센다). 페이지(언어마다 6장)와 도움말 카탈로그는 레지스트리에서 저절로 나온다. 확인: `tsc`, `build`, `check:site`(Cloudflare 한도 포함), `check:runtime`, `test:core`, `check:i18n`(빠진 항목 zh-cn·ja 286, 새 언어 645), 브라우저(언어 메뉴 10개, `/de/ide/docs/` 오류 없음)
  - [x] R9-3 용어집과 번역(언어마다 커밋), R9-4 도움말 문서, R9-5 브라우저 확인
    - [x] 용어집 `docs/guides/I18N_GLOSSARY.md` — `e59afedf`. 그대로 두는 말(제품·Unity 고유 이름, 코드 토큰, 자리표시자), 용어 21개 × 10개 언어, 문체(번체는 대만 표기, pt는 브라질 표기)
    - [x] ja 빠진 286키 — `9838ba6d`. 화면 문구 빠진 키 0
    - [x] zh-cn 빠진 286키 — `94d35fd4`. 화면 문구 빠진 키 0
    - [x] zh-tw 화면 문구 — `534a5836`. zh-cn을 대만 표기로 옮겼다(檔案·資料夾·程式碼·設定·載入·巨集·分頁·匯出/匯入·快速鍵·執行階段). 빠진 항목은 도움말 10편뿐
    - [x] ru 화면 문구 — `a6c05992`. 영어 원문에서 옮겼다(용어집: шейдер, ключевое слово, проход, рабочая область). 따옴표는 «», 개수 문구는 "файлов: {count}"처럼 써서 복수형 문제를 피했다. 빠진 항목은 도움말 10편뿐
    - [x] fr 화면 문구 — `88f51267`. 영어 원문에서 옮겼다(용어: shader, mot-clé, passe, espace de travail, préréglage. Unity 설정·셰이더 이름은 영어 그대로). 따옴표는 « », 개수 문구는 "Fichiers : {count}"처럼 써서 단수·복수 문제를 피했다. 분석기 탭 이름이 길어 패널 밖으로 넘치던 것을 고쳤다(탭 이름 줄바꿈 허용, 매크로 연결 칸을 패널 너비에 고정). 빠진 항목은 도움말 10편뿐. 확인: `tsc`, `check:i18n`(fr=10), `check:runtime`, `check:cf-pages-limits`, `build`, 브라우저(`/fr/` 화면 문구, 분석기 가로 넘침 없음)
    - [x] es 화면 문구 — `cf646a62`. 영어 원문에서 옮겼다(용어: shader, palabra clave, pase, espacio de trabajo, preajuste. Unity 설정·셰이더 이름은 영어 그대로). 따옴표는 «», 개수 문구는 "Archivos: {count}"처럼 썼다. 빠진 항목은 도움말 10편뿐. 확인: `tsc`, `check:i18n`(es=10), `build`, 브라우저(`/es/` 화면 문구, 분석기 가로 넘침 없음)
    - [x] pt-br 화면 문구 — `1f377bb8`. 영어 원문에서 브라질 표기로 옮겼다(용어: shader, palavra-chave, passe, espaço de trabalho, predefinição, arquivo, salvar. Unity 설정·셰이더 이름은 영어 그대로). 따옴표는 “ ”, 개수 문구는 "Arquivos: {count}"처럼 썼다. 빠진 항목은 도움말 10편뿐. 확인: `tsc`, `check:i18n`(pt-br=10), `build`, 브라우저(`/pt-br/` 화면 문구, 분석기 가로 넘침 없음)
    - [x] de 화면 문구 — `c2963659`. 영어 원문에서 옮겼다(용어: Shader, Schlüsselwort, Pass, Arbeitsbereich, Voreinstellung, Einstellungen, Analyzer. 존칭 Sie. Unity 설정·셰이더 이름은 영어 그대로). 따옴표는 „ “, 개수 문구는 "Dateien: {count}"처럼 썼다. 긴 합성어 탭 이름은 두 줄로 감기고 패널 안에 들어간다. 빠진 항목은 도움말 10편뿐(새 6개 언어 모두 화면 문구 완료). 확인: `tsc`, `check:i18n`(de=10), `build`, 브라우저(`/de/` 화면 문구, 분석기 가로 넘침 없음)
    - [x] R9-4 준비: 원문 도움말을 지금 화면과 맞춤 — `70e02c3c`. 번역 전에 en·ko·ja·zh-cn에서 7a에 지운 "상세 설정" 버튼 언급(getting-started·analyzer-keywords·display-settings·troubleshooting)을 빼고, analyzer-keywords의 구역 표를 지금 이름과 순서로 고쳤다(URP Asset / Renderer, GI / 프로브, 빠져 있던 Renderer Feature, 오브젝트 / 엔진 상태, 머티리얼, Unity Player 설정 등. 순서는 `HIGHLIGHT_MACRO_SECTION_ORDER`). "덮어쓰기 지우기" 위치를 합친 탭 이름으로, ja·zh-cn에 남은 영어 UI 이름(Current Shader Context, Reset Bridge, Enabled by, Add Macro)을 번역된 UI 문구로
    - [x] R9-4 zh-tw 도움말 10편 `921a573f`. 동기화한 zh-cn을 대만 표기로 옮기고(檔案·資料夾·程式碼·設定·巨集·分頁·匯出/匯入·快速鍵·滑鼠·預設·復原), 화면 이름은 zh-tw UI 문구(目前著色器內容, 複製到工作區, 重設橋接 등)와 맞췄다. 확인: `check:i18n`(zh-tw=0)
    - [x] R9-4 ru 도움말 10편 `72adb96a`. en을 옮기고, 화면 이름은 ru UI 문구(Анализатор, Копировать в рабочую область, Сбросить мост, Текущий контекст шейдера 등)와 맞췄다. Rendering / Lighting 같은 URP 검사기 이름과 프리셋·템플릿 이름은 Unity 화면과 같게 영어로 둔다. 확인: `check:i18n`(ru=0)
    - [x] R9-4 fr 도움말 10편 `13727c2a`. 화면 이름은 fr UI 문구(Analyseur, Affichage, Copier dans l'espace de travail, Réinitialiser le pont, Contexte du shader actuel 등)와 맞추고, 콜론 앞 공백 등 프랑스어 표기를 따른다. 확인: `check:i18n`(fr=0)
    - [x] R9-4 es 도움말 10편 `69bb4c75`. tú 말투, «» 따옴표, 화면 이름은 es UI 문구(Analizador, Ajustes de visualización, Copiar al espacio de trabajo, Restablecer puente, Contexto del shader actual 등). 확인: `check:i18n`(es=0)
    - [x] R9-4 pt-br 도움말 10편 `86df870d`. você 말투, “ ” 따옴표, 화면 이름은 pt-br UI 문구(Analisador, Configurações de exibição, Copiar para o espaço de trabalho, Redefinir ponte, Contexto do shader atual 등). 확인: `check:i18n`(pt-br=0)
    - [x] R9-4 de 도움말 10편 `5a9b450e`. Sie 존칭, „ “ 따옴표, 화면 이름은 de UI 문구(Analyzer, Anzeigeeinstellungen, In Arbeitsbereich kopieren, Brücke zurücksetzen, Aktueller Shader-Kontext 등). 확인: `check:i18n`(모든 언어 0)
    - [x] R9-5 언어별 확인과 마무리 점검 — `9e626250`. 확인: `tsc`, `check:runtime`, `build`(3,680쪽), `check:site`(Cloudflare 한도 포함), `check:seo-indexability`, 도움말 10편 × 9개 언어가 영어와 같은 front matter(`section`·`order`·`aliases`)·링크·제목 수·표 줄 수인지 스크립트로 대조, 브라우저(`/ru/`·`/fr/`·`/zh-tw/` 홈과 `/<언어>/ide/docs/`를 ru·fr·es·pt-br·de·zh-tw로 열어 `lang` 속성·번역 제목·가로 넘침 없음, 375px 폭 de 분석기 문서의 표는 자기 상자 안에서만 가로로 밀림, 콘솔 오류는 예상된 `/api/site-counter` 404뿐). 정리: fr·es·pt-br·de `ui.ts`에만 있던 단계 번호 머리 주석을 지웠다(규칙은 용어집에 있다). 용어집에 말투·따옴표와 도움말 규칙(front matter는 영어와 같게, 화면 이름은 그 언어 `ui.ts` 문구, 그대로 두는 URP 검사기 묶음·프리셋·템플릿 이름)을 적었다. 인수인계의 "문서 사이드바 머리는 zh·ja에서 영어" 줄은 이미 번역돼 지웠다. 페이지 `<title>`은 일부러 모든 언어에서 영어다(`ide-seo.ts`)
- 할 일
  1. 검수 먼저: 키 누락·빈 값·자리표시자(`{name}`) 불일치를 찾는 `check:i18n` 검사를 만든다. `src/i18n/<code>/ui.ts`(뷰어·그래프)와 `site.ts`(SEO·noscript·스캐폴드·도움말 절 이름) 모두
  2. 언어 코드와 주소: zh-tw·ru·fr·es·pt-BR·de 추가. 주소 접두어(`/zh-tw/` 등)와 hreflang, sitemap, 언어 선택 목록. 파일 페이지(3,500여 개)는 언어별로 늘리지 않는다(Cloudflare 파일 수 한도, `check:cf-pages-limits`)
  3. 번역: 뷰어 507키 × 6개 언어와 zh·ja의 빠진 286키. 용어집(Pass, 키워드, 셰이더, 호스트 등)을 먼저 정해 일관되게
  4. 문서(R8)를 10개 언어로. 번역이 없는 언어는 이미 영어 문서를 보인다(`help-docs.ts`)
  5. 검증: 언어마다 주요 화면을 브라우저로 열어 넘침·잘림을 확인한다

#### 8. 심볼 설명 목록과 본문

사용자 요청(2026-12-02), 범위 변경(2026-12-09): 목록 수집과 **설명 본문 작성을 이 작업에서 함께 한다**. ① 외부 자료(Unity 매뉴얼·스크립팅 레퍼런스, URP 문서, HLSL 문서)에서 주요 심볼의 이름과 근거 주소를 모으고, 심볼 페이지가 있는 이름만 남겨 대상을 고른다(약 200개, §3.10 4) ② 정의 코드와 근거 문서를 확인해 심볼마다 1~3문장 설명 초안을 쓴다. 원문 문장은 옮기지 않고 새로 쓴다. 초안과 목록은 `docs/reviews/`에 표로 둔다 ③ 초안을 정의 코드와 대조해 검수한다(Claude가 함, 2026-12-09 사용자 결정: "너가 직접 검수하고 올바른 내용이라고 판단되면 넣도록 하라") ④ 통과한 글만 `src/data/symbol-descriptions.json`에 넣고 빌드해 심볼 페이지 본문·meta를 확인한다(`symbol-pages.mjs`). 설명 언어는 영어(2026-12-09 사용자 결정). 진행: 목록 200개와 초안 200개를 `docs/reviews/symbol-descriptions-2026-12-09.md`에 둠(1차 48개 1d5253ab, 나머지 152개 c2109f00). 200개를 검수해 14개를 고쳐 넣고, 사용자 추가 요청("몇백개정도 더")으로 283개를 더해 모두 483개 — `af416bf8`

#### 파서: 단독 분석 파일의 매크로가 함수로 색인되던 것 — `c710c986` (2026-12-09)

`CBUFFER_END CBUFFER_START(X)`와 `real4 ADD_FUNC_SUFFIX(F)(...)`가 `type name(params)`로 읽혀 함수 선언이 되었다. 짝이 맞는 `)`(와 시맨틱) 뒤에 `{`나 `;`가 올 때만 함수로 본다. 색인에서 함수 행 5개(`CBUFFER_START` 3, `ADD_FUNC_SUFFIX` 2)만 빠졌고 파싱 오류 수(46개 분석, 41곳)는 그대로다. include 문맥이 없는 것 자체는 PA6 결정대로 두었다(본 계획 §3.13.4).

#### 10. `.cginc` 보강 (2026-12-09)

사용자 요청(2026-12-09): UI 등에서 `.cginc`는 지금도 쓰인다. 실측(2026-12-09, 색인 `17.6.0-230a9c1e`): 켜진 코드의 미연결 이름 `.cginc` 2.2%(79/3,668), 꺼진 분기 연결 3%(28/932, `.hlsl` 19%), `.cginc`에만 있는 함수·매크로·구조체 이름 918개 중 475개에 심볼 페이지 없음, 단독 분석 파싱 오류 4곳.
- ① Built-in 헤더의 이름은 색인 안 사용 0회여도 심볼 페이지를 만든다(내부 이름 `_*`·`Private`·`DEFAULT_*`·`INTERNAL`과 Granite 라이브러리는 제외): 심볼 페이지 3,027 → 3,469(사용 0회 442), 파일 수 5,345/20,000 — `a158bc42`
- ② Built-in 분석용 셰이더를 직접 작성해(Unity 원본을 싣지 않는다) 내장 `.cginc`의 분석 문맥으로 쓰고 전후를 다시 잰다: `unit/builtin-hosts.ts`의 가상 셰이더 7개(Standard·UI·Sprite·Particles·Terrain·SpeedTree·Deferred, 파일·페이지 없음, Unity로 컴파일해 보지 않음). 그 `#pragma`는 키워드를 켜기만 하고 선언 위치가 되지 않는다. 문맥이 붙은 `.cginc` 21 → 38/56, 켜진 코드 미연결 2.2% → 1.2%(45/3,717), 꺼진 분기 연결 3% → 19%(182/980), `.cginc` 파싱 오류 4 → 1곳(Granite) — `4b60100e`
- ③ 확인 중 발견: 뷰어의 패키지 파일 목록에 `<BUILTIN>`이 빠져 내장 파일에서 hover·정의 이동·참조·키워드 목록이 동작하지 않았다. 원본 범위 목록(`PACKAGE_SOURCE_DIRS`)을 함께 쓰는 `isPackageFileId`로 바꿨다 — `3f2c96c5`
