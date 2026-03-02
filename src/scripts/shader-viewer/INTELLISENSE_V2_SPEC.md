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

### 2.2 Worker 책임

1. 문서 인덱스(open/update/close)
2. Scope Router + HLSL 파싱
3. Symbol Table 조회
4. completion/hover/definition/reference/signature/documentSymbols/diagnostics 응답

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

1. 현재 구현은 regex fallback 파서를 기본으로 사용한다.
2. AST adapter 삽입 지점은 유지하며, 외부 grammar(tree-sitter) 연동 실패 시 fallback을 유지한다.
3. 추출 심볼:
   - `include`, `pragma`, `macro`, `struct`, `field`, `cbuffer`, `function`, `parameter`, `variable`, `type-alias`
4. reference 기본값:
   - 정의 지점 `refKind=definition`
5. diagnostics:
   - 기본 brace balance 진단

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

생성 스크립트:
- `tools/collect-unity-language-catalog.mjs`

## 6. V2 데이터 계약

### 6.1 manifest

`/generated/<version>/viewer-v2/manifest.json`

필수 필드:
1. `schemaVersion: "2.x"`
2. `kind: "shader-viewer-index-v2"`
3. `files[]`
4. `includeGraph[]`
5. `languageCatalogPath`
6. `symbolIndexPath` (권장)
7. `symbolTablePath` (legacy fallback, 선택)

### 6.2 file payload

`/generated/<version>/viewer-v2/files/<fileKey>.json`

필수 필드:
1. `blockMap[]`
2. `sourceMap[]`
3. `localScopes[]`
4. `tokenContexts[]`
5. `symbolIds[]`

### 6.3 symbol index/chunks

`/generated/<version>/viewer-v2/symbols/symbol-index.json`

필수 필드:
1. `symbolCount`, `referenceCount`
2. `chunkTargetBytes`
3. `chunks[]` (`path`, `symbolCount`, `referenceCount`, `byteSize`)

`/generated/<version>/viewer-v2/symbols/symbol-*.json`

필수 필드:
1. `symbols[]`
2. `references[]`
3. `chunkKey`, `symbolCount`, `referenceCount`
4. `buildVersion`

호환성:
1. `symbol-table.json` 단일 파일은 legacy fallback으로만 허용한다.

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
12. `mapHostToEmbedded`
13. `mapEmbeddedToHost`

알림:
1. `publishDiagnostics`

정의 이동 우선순위 reason code:
1. `include-target`
2. `local-scope`, `local-scope-overload`
3. `same-file`, `same-file-overload`
4. `include-graph`
5. `project`
6. `builtin-fallback`

## 8. UX 계약

1. 전체 화면 IDE 전용 루트 사용
2. Files 상단 검색 유지
3. Outline 기본 접힘
4. 편집 가능 모드 기본값 `on`
5. session storage 자동 저장
6. 현재 파일 export 버튼 제공
7. 프로젝트 심볼 청크 로딩 동안 non-blocking loading popup을 표시한다.

## 9. 검증 스크립트

1. 생성: `tools/generate-shader-viewer-index-v2.mjs`
2. 검증: `tools/verify-shader-viewer-index-v2.mjs`
3. 카탈로그 수집: `tools/collect-unity-language-catalog.mjs`

## 10. 호환성

1. v1 경로(`viewer/`)는 그대로 유지
2. v2 경로(`viewer-v2/`)는 독립 산출물
3. 실패 시 v1 런타임 영향이 없어야 한다
