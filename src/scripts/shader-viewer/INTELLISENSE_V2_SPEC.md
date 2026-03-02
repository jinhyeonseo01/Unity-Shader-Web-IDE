# Shader Viewer V2 Intellisense Spec (AI-Friendly)

이 문서는 `src/scripts/shader-viewer-v2/**`의 런타임/생성 계약을 정의한다.

## 1. 목적

1. 기존 `bootstrap.ts` 단일 구조를 분리하고 Worker 기반 Language Service를 도입한다.
2. ShaderLab과 HLSL을 역할 분리한다.
3. 뷰어를 읽기 전용에서 간이 편집기로 확장한다.
4. v1은 유지하고 v2를 별도 라우트(`/viewer-v2`, `/en/viewer-v2`)로 운영한다.

## 2. 아키텍처

```text
Monaco (Main Thread)
  -> Worker RPC
  -> Language Service
     - ShaderLab Scope Router
     - HLSL Parser/Semantic
```

### 2.1 Main Thread 책임

1. 레이아웃/패널/에디터 UI 렌더링
2. 파일 로딩/세션 저장/내보내기
3. Worker RPC 호출 및 Monaco provider 브릿지
4. 진단 마커 표시
5. 웹폰트 로드 완료 시 Monaco 폰트 메트릭 재측정(`remeasureFonts`)과 레이아웃 동기화를 수행한다.
6. Monaco 테마는 `vs-dark`(VS Code Dark+ 팔레트) 기반으로 유지하며, 커스텀 토큰도 표준 색상군(keyword/type/function/string/number/comment)에 맞춰 매핑한다.

### 2.2 Worker 책임

1. 문서 인덱스(open/update/close)
2. Scope Router + HLSL 파싱 + 전처리 상태 추적(`#if/#ifdef/#include`)
3. Semantic IR 생성(`TypeRef/Binding/ScopeGraph/StructRegistry/SemanticUse`)
4. Domain Index 조회(`Macro/Include/Type/Value`) + Context Router
5. Resolver API 기반 completion/hover/definition/reference/signature/documentSymbols/diagnostics/semanticTokens 응답

## 3. Scope Router 계약

`src/scripts/shader-viewer-v2/worker/shaderlab-router.ts`

1. `HLSLPROGRAM/HLSLINCLUDE/CGPROGRAM/CGINCLUDE` 블록 시작 탐지
2. `ENDHLSL/ENDCG` 종료 탐지
3. `BlockMap` 생성:
   - `hostStartLine`, `hostEndLine`
   - `contentStartLine`, `contentEndLine`
4. `SourceMap` 생성:
   - `embeddedStartLine -> hostStartLine` 기준 매핑
5. 최소 ShaderLab 심볼 추출:
   - `SubShader`, `Pass`, `Properties`

목표:
- 완전 문법 파서가 아니라 경계/컨텍스트 정확도 우선

## 4. HLSL Service 계약

`src/scripts/shader-viewer-v2/worker/hlsl-parser.ts`

1. AST adapter 경계를 유지하고, 파서 실패 시 문서 단위 `token-only degraded mode`로 강등한다.
2. degraded mode에서는 lexical/token fallback만 유지하고 semantic provider는 제한 결과를 반환한다.
3. preprocessor 단계(`src/scripts/shader-viewer-v2/worker/preprocess/hlsl-preprocessor.ts`)를 선행해 active/inactive line, include directive, define 상태를 유지한다.
4. 현재 런타임은 빌드 타임 define 누락으로 인한 누락 인덱싱을 줄이기 위해 심볼/토큰은 전체 라인을 보존하고, 진단 단계에서 preprocessor 활성 라인을 우선 반영한다.
   - fallback tokenizer는 함수 시그니처/본문 라인의 식별자 토큰도 수집해 로컬 선언 타입 사용 지점의 semantic highlight를 유지한다.
5. 추출 심볼:
   - `include`, `pragma`, `macro`, `struct`, `field`, `cbuffer`, `function`, `parameter`, `variable`, `type-alias`
   - 전역 변수(`static/const` 포함) 선언은 multi-line initializer(`={...}`) 구문까지 추적해 수집한다.
   - 함수 파라미터는 semantic/default/attribute suffix를 제거한 뒤 이름/타입을 추출한다(예: `Varyings input : SV_Target`).
   - 함수 파라미터 심볼 range는 정규화된 signature 문자열이 아니라 원본 signature line/column 좌표를 기준으로 기록한다(semantic token drift 방지).
   - 함수 본문 로컬 변수는 file-scope와 동일 선언 파서 경로를 재사용해 qualifier/멀티라인 선언을 수집한다.
   - `cbuffer` 내부 멤버도 `field` 심볼로 수집한다.
   - `struct/cbuffer` 본문에서 object-like `#define` 매크로 토큰만 있는 줄은 매크로 본문을 제한적(깊이 제한)으로 전개해 field 추출을 시도한다.
6. reference 기본값:
   - 정의 지점 `refKind=definition`
7. diagnostics:
   - 기본 brace balance 진단

### 4.1 Semantic 모듈 책임 분리 (Refactor 기준)

1. `worker/semantic/type-system.ts`
   - 타입 정규화, numeric shape 파싱, 타입 거리 계산의 단일 소스.
2. `worker/semantic/signature-utils.ts`
   - 함수 시그니처 파라미터 count/type 파싱, top-level comma split 공통 유틸.
3. `worker/semantic/expression-type.ts`
   - 표현식 타입 추론(기본 literal/cast/member/call/identifier) 공통 유틸.
4. `worker/semantic/binding-model.ts`
   - definition/completion 후보군(로컬/동일 파일/프로젝트/include) 수집 모델.
5. `worker/semantic-ir/*`
   - `TypeRef/Binding/ScopeNode/StructRegistry/SemanticUse` 표준 IR 생성.
6. `worker/router/context-router.ts`
   - 커서 문맥을 `IncludeLiteral|Directive|TypePos|ValuePos|MemberAccess|Attribute|SemanticSlot`으로 라우팅.
7. `worker/resolver/*`
   - provider가 직접 심볼 배열을 스캔하지 않고 resolver-only 경로를 사용한다.
   - `hover/reference/definition` 공통 후보 수집은 include graph transitive 범위를 동일하게 적용하는 shared symbol-query 헬퍼를 사용한다.

## 5. 카탈로그 계약

`/generated/<version>/viewer-v2/language-catalog.json`

1. 확장자 분류:
   - `fullSemantic`: `.shader`, `.hlsl`, `.hlsli`, `.cginc`, `.compute`, `.urtshader`
   - `phase2`: `.raytrace`
   - `tokenOnly`: `.shadergraph`, `.shadersubgraph`
2. 키워드 분류:
   - HLSL core/qualifier/type/interpolation/attribute
   - ShaderLab commands/property attributes
   - pragma directives (`target/require`, `shader_feature*`, `multi_compile*`, shortcut set `multi_compile_fwdadd` 등 포함)
   - semantics
3. 정의 분류:
   - symbolKinds/builtinKinds/referenceKinds
4. 속성(attribute) 수집 규칙:
   - `[]` 전체 텍스트 스캔이 아니라 line-leading attribute block(`^[ ... ]`)만 수집한다.
   - HLSL attribute는 소문자/공식 allowlist 기준으로 정규화한다.
   - ShaderLab property attribute는 `Properties` 블록 컨텍스트 + 공식 allowlist를 우선한다.
   - 목적은 배열 인덱스(`foo[idx]`)를 attribute로 오인식하는 오탐 방지다.
5. 토크나이저 fallback 규칙:
   - 카탈로그 타입 목록 외에도 vector/matrix(`float4`, `half3x3`, `min16float4`) 패턴을 `type`으로 처리한다.
   - 리소스 타입(`Texture*`, `RWTexture*`, `StructuredBuffer*`, `ByteAddressBuffer*`, `*Stream`)은 패턴 기반으로 `type` 처리한다.
   - intrinsic 함수 fallback은 `src/scripts/shader-viewer-v2/language/hlsl-intrinsics.ts` 정본 목록(`atan2` 포함)으로 관리하며 `identifier.intrinsic` 토큰으로 처리한다.

생성 스크립트:
- `tools/collect-unity-language-catalog.mjs`

## 6. V2 데이터 계약

### 6.1 manifest

`/generated/<version>/viewer-v2/manifest.json`

필수 필드:
1. `schemaVersion: "3.0"`
2. `kind: "shader-viewer-index-v2"`
3. `files[]`
4. `includeGraph[]`
5. `languageCatalogPath`
6. `domainIndexPaths` (`macro/include/type/value`)
7. `typeTablePaths[]`
8. `bindingTablePaths[]`
8. `includeGraph[*].literal`은 optional이며, 정의 이동 시 `range` 기반 fallback을 허용한다.

### 6.2 file payload

`/generated/<version>/viewer-v2/files/<fileKey>.json`

필수 필드:
1. `blockMap[]`
2. `sourceMap[]`
3. `localScopes[]`
4. `tokenContexts[]`
5. `symbolIds[]`

### 6.3 domain/type/binding index/chunks

`/generated/<version>/viewer-v2/domains/<domain>-index.json`

필수 필드:
1. `domain`, `symbolCount`, `referenceCount`
2. `chunkTargetBytes`
3. `chunks[]` (`path`, `entryCount`, `byteSize`)

`/generated/<version>/viewer-v2/domains/<domain>-*.json`

필수 필드:
1. `symbols[]`
2. `references[]`
3. `domain`, `chunkKey`, `symbolCount`, `referenceCount`
4. `buildVersion`

`/generated/<version>/viewer-v2/types/type-table-index.json` + `type-table-*.json`
- `types[]` 기반 TypeRef 계약.

`/generated/<version>/viewer-v2/bindings/binding-table-index.json` + `binding-table-*.json`
- `bindings[]` 기반 Binding 계약.

## 7. RPC 계약

요청:
1. `configureProject`
2. `openDocument`
3. `updateDocument`
4. `closeDocument`
5. `getCompletions`
6. `getHover`
7. `getDefinitions`
8. `getReferences`
9. `getSignatureHelp`
10. `getDocumentSymbols`
11. `getDiagnostics`
12. `getSemanticTokens`
13. `mapHostToEmbedded`
14. `mapEmbeddedToHost`

알림:
1. `publishDiagnostics`

`configureProject` payload:
1. `schemaVersion: "3.0"`
2. `domains.{macro|include|type|value}.{symbols,references}`
3. `types[]`
4. `bindings[]`
5. optional: `types[*].qualifiedKey/sourceFileId/sourceScopeId`
6. optional: `symbols[*].typeRefId`, `bindings[*].containerBindingId`

정의 이동 우선순위 reason code:
1. `include-target`
2. `local-scope`, `local-scope-overload`
3. `same-file`, `same-file-overload`
4. `include-graph`
5. `project`
6. `builtin-fallback`
7. include 지시문(`include`/`include_with_pragmas`)에서 F12는 `literal -> range -> same-line` 순으로 target을 탐색한다.
8. 일반 식 컨텍스트(`ValuePos`)의 식별자도 매크로 호출 가능성을 고려해 `value + macro` 도메인을 함께 조회한다.

자동완성 기본 규칙:
1. 현재 문서 심볼 + include graph 연결 파일 심볼 + 프로젝트 전역 심볼(prefix match)을 병합한다.
2. include graph 연결 파일 심볼을 일반 프로젝트 심볼보다 우선한다(직접 include + include 체인 transitive 포함).
3. `Ctrl(Cmd)+Space`에서 스코프 체인(local/function -> file/global) 심볼을 키워드보다 우선 노출한다.
4. prefix가 비어 있는 강제 completion에서도 로컬/파일 전역/열린 include 문서/프로젝트 전역 심볼을 제한 수량으로 노출한다.
5. 멤버 completion은 `a.b.c` 체인 타입을 단계적으로 추론한 뒤 struct field 후보를 제시한다.
6. completion/definition/hover/signature/reference 질의 전에는 pending `updateDocument` 디바운스를 flush해 `.` 직후 stale 문서 질의 비율을 낮춘다.
7. `#include ""` 빈 literal에서도 include completion을 허용하고, empty prefix는 상위 후보(top-N)를 반환한다.

## 8. UX 계약

1. 전체 화면 IDE 전용 루트 사용
2. Files 상단 검색 유지
3. Outline 기본 접힘
4. 편집 가능 모드 기본값은 `view(readOnly)`이며, `data-initial-editable`로 override 가능하다.
5. session storage 자동 저장
6. 현재 파일 export 버튼 제공
7. 프로젝트 심볼 청크 로딩 동안 non-blocking loading popup을 표시한다.
8. 정의 이동 내비게이션 히스토리(`Back`/`Forward`)를 유지하고 툴바 버튼으로 조작 가능해야 한다.
9. 기본 단축키:
   - 정의 이동: `F12`, `F2`, `Ctrl(Cmd)+Enter`, `Ctrl(Cmd)+Click`
   - 피크/참조: `Alt+F12`(peek definition), `Shift+F12`(find references)
   - 내비게이션 히스토리: `Alt+Left`, `Alt+Right`
   - 편집 모드 undo/redo: `Ctrl(Cmd)+Z`, `Ctrl(Cmd)+Shift+Z`, `Ctrl(Cmd)+Y`
   - 저장/내보내기: `Ctrl(Cmd)+S`(session 저장), `Ctrl(Cmd)+Shift+S`(파일 export)
   - 검색/탐색: `Ctrl(Cmd)+F`(find), `Ctrl(Cmd)+H`(replace, edit mode), `Ctrl(Cmd)+G`(go line)
   - 커맨드/파일 포커스: `F1`, `Ctrl(Cmd)+Shift+P`(quick command), `Ctrl(Cmd)+P`(Files 검색 포커스)
   - 편집 보조: `Ctrl(Cmd)+/`(comment line, edit mode), `Alt+Up/Down`(line move), `Shift+Alt+Up/Down`(line copy), `Ctrl(Cmd)+Shift+K`(line delete)
   - 줌: `Ctrl(Cmd)+Wheel`, `Ctrl(Cmd)+Plus/Minus`, `Ctrl(Cmd)+0`(100% reset)
   - completion 강제 호출: `Ctrl(Cmd)+Space` (`editor.action.triggerSuggest`)
10. Files/Outline 접힘 상태 전환 시 editor 레이아웃을 즉시 재계산해 커서 hit-test 오차를 방지한다.
11. Files/Outline 토글 아이콘은 "접힘 상태에서 펼칠 방향"을 가리키도록 표시한다.
12. 하단 footer에 간략한 zoom UI(`-`, `%`, `+`)를 제공한다.
13. diagnostics red-squiggle은 edit 모드에서만 노출하고(view 모드에서는 marker hidden), worker 분석은 유지한다.
14. 주석 컨텍스트(`//`, `/* */`)에서는 completion/hover/definition/reference/signature help를 반환하지 않는다.
15. 주석 컨텍스트는 semantic token/diagnostics 분석에서도 제외되어야 한다.
16. 활성 파일을 열면 include graph transitive 대상 문서를 worker에 백그라운드 선인덱싱해(include chain) 멤버 completion/정의 이동의 include 의존성을 줄인다.
17. 상단에 VS/VSC 스타일 탭 스트립을 제공하고, 파일은 다중 탭으로 열고 닫을 수 있어야 한다(마지막 단일 탭은 보호).
18. IDE 메뉴 스타일의 텍스트 기반 기능 네비(Code/Symbols/Shortcuts)는 툴바 내부가 아니라 레이아웃 최상단 전용 행(top-nav)에 배치하고, 페이지 전환은 독립 UI 상태로 관리한다.
19. `Ctrl(Cmd)+W`는 현재 탭 닫기 동작으로 연결한다.

## 9. 현재 휴리스틱 정책

1. 오버로드 정렬은 인자 개수 + 경량 타입 거리(score) 기반이며, AST 미연동 상태에서는 best-effort로 동작한다.
2. 매크로 토큰 하이라이팅은 `UNITY_*`/`SHADER_*` 계열로 제한해 all-caps 상수 오탐을 줄인다.
3. edit 모드 진단은 기본 정적 규칙(include target 누락, undefined symbol/function, arg count mismatch, 기본 타입 mismatch)을 제공한다.
4. semantic token 오버레이는 high-confidence 힌트(`function/macro/pragma/include/attribute`) 중심으로 제한해 Monarch 기본 타입/키워드 색을 불필요하게 덮어쓰지 않는다.
   - 내장 키워드/타입/intrinsic 이름(`half`, `float`, `sin`, `atan2` 등)은 semantic overlay에서 제외하고 Monarch 토크나이저 색을 우선한다.
   - 전처리 라인(`#...`)은 lexical(Monarch) 우선으로 처리하며 semantic token은 발급하지 않는다.
   - `#define` 라인은 `#define` 접두어와 매크로 이름만 preprocessor/macro로 토큰화하고, 치환식 본문은 일반 lexical 규칙을 적용한다.
   - 사용자 정의 타입(struct/type-alias/cbuffer) 이름은 include-chain/open document를 포함해 semantic `type` 토큰으로 오버레이해 함수 파라미터/로컬 선언 타입 하이라이트를 보강한다.
   - semantic token range는 라인 길이 경계로 clamp해 파싱 좌표 drift 시 인접 토큰 오염(부분 문자 recolor)을 방지한다.
   - heuristic token fallback은 `degraded(token-only)` 모드에서만 허용한다.
5. diagnostics provider는 `PARSE_* -> PREPROC_* -> SEMANTIC_*` 3-stage merge 순서를 고정한다.
6. signature help 인자 계산은 균형 괄호 스캐너를 사용하고 nested call/문자열/주석을 제외한다.
7. call diagnostics는 `obj.fn()` 형태와 directive 컨텍스트를 undefined function 검사에서 제외한다.

## 10. 검증 스크립트

1. 생성: `tools/generate-shader-viewer-index-v2.mjs`
2. 검증: `tools/verify-shader-viewer-index-v2.mjs`
3. 카탈로그 수집: `tools/collect-unity-language-catalog.mjs`

## 11. 호환성

1. v1 경로(`viewer/`)는 그대로 유지
2. v2 경로(`viewer-v2/`)는 독립 산출물
3. 실패 시 v1 런타임 영향이 없어야 한다
