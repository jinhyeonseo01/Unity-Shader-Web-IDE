---
title: Shader IDE 인텔리센스·하이라이트 재구축 기록
status: archive
created: 2026-11-26
---

# Shader IDE 인텔리센스·하이라이트 재구축 기록

> `IDE_INTELLISENSE_REBUILD_PLAN.md`(계획 문서)에서 옮긴 끝난 작업의 기록이다(2026-11-26). 내용은 옮긴 그대로이고 고치지 않는다.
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
  - [ ] (사람) 핵심 함수 약 200개의 설명을 써서 `src/data/symbol-descriptions.json`에 넣는다. 자동 초안을 그대로 넣지 않는다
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
