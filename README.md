---
title: Unity 6 URP 렌더링 & 쉐이더 학습 문서
description: Unity 6와 URP 기반 셰이더 구조를 분석하고, 애니메이션 스타일(Subculture) 렌더링 기법을 체계적으로 정리한 학습 및 코드 레퍼런스 아카이브입니다.
---

# Unity 6 URP 렌더링 & 쉐이더 학습 문서

유니티 **Unity 6.3 (6000.3 계열)** 를 기준으로 SRP/URP/RenderGraph/Forward+ 및 셰이더(HLSL)까지 “실전에서 파이프라인을 다룰 수 있는 수준”으로 끌어올리기 위한 **공부용 서적(문서 세트)** 입니다.

> 작성 기준일: **2026-02-05**  
> 주 대상: 그래픽스 개발자(URP 중심, SRP 공통 개념 포함)

## 읽는 방법

- 처음부터 따라가려면: `book/00-roadmap.md`  
- 바로 실습하며 따라가려면: `book/00-getting-started.md`  
- 필요한 챕터만 찾아보려면: `book/13-reference-cheatsheet.md`
- URP 17.3.0 “정확 레퍼런스” 자동 생성(권장): `node tools/generate-all.mjs --unity-project-root .` → `book/generated/`
- AI 작업용 프로젝트 구조 명세: `PROJECT_STRUCTURE.md`

## AI Spec Index

AI/코딩 에이전트가 명세를 한 번에 찾을 수 있도록 루트 인덱스를 제공합니다.

- 통합 인덱스(우선 진입점): `AGENTS.md`
- Web Shader IDE / Viewer V2 런타임·인텔리센스 명세: `src/scripts/shader-viewer/INTELLISENSE_V2_SPEC.md`
- Reference Graph 런타임 명세(정본): `src/scripts/reference-graph/REFERENCE_GRAPH_IMPLEMENTATION.md`
- 생성 스크립트 명세(정본, mjs): `tools/GENERATION_SCRIPTS_SPEC.md`
- 패키지 fallback 정책: `tools/PACKAGE_FALLBACK_POLICY.md`
- Cloudflare Pages + D1 카운터 명세: `tools/SITE_COUNTER_SPEC.md`
- 워크플로우 런북(스킬형 문서): `docs/skills/SHADER_VIEWER_WORKFLOWS.md`

참고:
- `src/scripts/shader-viewer/REFERENCE_GRAPH_IMPLEMENTATION.md`는 호환용 포인터 문서입니다.
- `book/generated/**`, `book/public/generated/**`, `dist/**`는 생성 산출물이므로 정본 명세가 아닙니다.

### Agent Working Rules

1. 작업 중 동작 의도가 바로 드러나지 않는 코드는 가벼운 기능 힌트 주석을 남깁니다.
2. 동작이 바뀌는 작업은 같은 변경에서 관련 명세도 함께 최신화합니다.
3. 구현/조사 전에 먼저 Read Order의 명세를 한 번 스캔합니다.
4. 명세가 가리키는 코드 경로도 편집 전에 함께 스캔합니다.

## 웹 뷰어로 읽기

사이트는 **Astro + TypeScript + Tailwind CSS** 단일 구조로 동작합니다.
기본 배포 모드는 **정적 사이트(`output: "static"`)** 입니다.

브라우저에서 문서를 읽으려면 아래 명령을 실행하세요.

```bash
pnpm dev
```

- 기본 주소: `http://localhost:4321/`
- 루트(`/`, `/en/`)는 시작 게이트웨이 화면으로 열리며 `Unity Web Shader IDE`와 `학습 로드맵` 진입을 제공합니다.
- 루트(`/`, `/en/`) 좌측 문서 사이드바 상단의 **Web Shader IDE** 메인 버튼으로 IDE 페이지로 바로 이동 가능
- IDE 상단 탭: Shader Viewer, Workspaces, Index, Graph, Documents (`/ide/*`, `/en/ide/*`)
- 포트 변경(예시): `pnpm dev -- --port 8090`
- 빌드: `pnpm build`
- 빌드 결과 미리보기: `pnpm preview`
- 미리보기 포트 변경(예시): `pnpm preview -- --port 8090`
- 배포 전 수동 생성(필수):
  - `pnpm gen:all`
- Reference Graph 레이아웃 비교 검증(권장):
  - `pnpm check:refgraph-layout`
- Reference Graph 대표 간선 비교 검증(권장):
  - `pnpm check:refgraph-primary`
- Shader Viewer V2 IntelliSense 정합성 검증(권장):
  - `pnpm check:intellisense-v2`
- IDE 워크벤치(그래프 포함) 레이아웃 불변식 검증(권장):
  - `pnpm check:ide-layout`
- Cloudflare Pages Free 배포 전 제한 체크(권장):
  - `pnpm check:cf-pages-limits`
  - 전체 파일 목록까지 보려면: `pnpm check:cf-pages-limits:all`
  - 파일 수(20,000)와 단일 파일 최대 크기(25 MiB) 기준으로 PASS/FAIL을 출력하고, 파일 용량 내림차순 목록을 보여줍니다.
- 배포 URL(사이트맵/robots 기준): `SITE_URL` 환경 변수 사용 (미설정 시 `https://uslearn.clerindev.com`)
- 배포 빌드 예시:
  - macOS/Linux: `SITE_URL=https://your-domain.example pnpm build`
  - Windows PowerShell: `$env:SITE_URL="https://your-domain.example"; pnpm build`
- 빌드 시 `sitemap`과 `robots.txt`가 자동 생성됩니다.
- Reference Graph 레이아웃 버전 토글:
  - 기본: `v2`
  - fallback: URL에 `?rg-layout=v1` 추가
  - 강제 v2: URL에 `?rg-layout=v2` 추가
- Reference Graph 탐색 모드 토글(실험):
  - 기본: `bfs`
  - 실험: URL에 `?rg-traversal=dfs` 추가
- Reference Graph 실선 재평가 토글:
  - 기본: `V2` (Context-aware + Hub penalty + Hysteresis)
  - fallback: URL에 `?rg-primary=legacy` 추가

### Cloudflare Pages + D1 방문 카운터 설정

사이트 전역 방문 카운트 API는 `GET /api/site-counter` 경로의 Pages Function으로 동작합니다.
상세 구현/운영 명세는 `tools/SITE_COUNTER_SPEC.md`를 참고하세요.

1. Cloudflare Dashboard에서 D1 데이터베이스를 준비합니다.
   - 이름: `site-counter`
   - DB 식별: `clerin-site`
2. Pages 프로젝트 설정에서 D1 바인딩을 추가합니다.
   - 권장 바인딩 이름: `CLERIN_SITE`
   - 대상 DB: `clerin-site`
   - 코드 fallback 순서: `CLERIN_SITE` -> `SITE_COUNTER` -> `DB` -> `site_counter` -> `site-counter`
3. D1 SQL Editor에서 스키마를 적용합니다.
   - 파일: `tools/sql/cloudflare-d1-site-counter.sql`
4. 배포 후 동작을 확인합니다.
   - `https://uslearn.clerindev.com/api/site-counter` 응답 JSON 확인
   - 사이드바 `Unity 최신 셰이더 공부` 타이틀 위에 `오늘/누적` 카운트 표시 확인

카운트/조회 캐시 정책:
- write 증가: 같은 IP 1시간 1회 (`Cache API`, edge-local)
- read 조회: 같은 IP 10분 1회 DB 조회 (`Cache API`, edge-local)
- `caches.default` 기반이라 colo 간 전역 완전 일치가 아닌 edge-local 일관성 모델입니다.

PowerShell(`.ps1`) 기반 사이트 실행 경로는 제거되었습니다.

## 목차

- `book/00-getting-started.md` — 빠른 시작(실습 루틴 + RenderGraph Viewer)
- `book/00-roadmap.md` — 공부 순서 가이드(학습 로드맵)
- `book/01-introduction.md` — 큰그림: 유니티 렌더링 파이프라인과 SRP
- `book/02-srp-frame-loop-and-dataflow.md` — 프레임 루프/데이터 흐름/CPU↔GPU 모델
- `book/03-urp-architecture.md` — URP 아키텍처(Asset/Renderer/Feature/Pass)
- `book/04-render-graph-fundamentals.md` — RenderGraph 핵심 개념과 API
- `book/05-texture-resource-and-ids.md` — RenderTexture/RTHandle/TextureHandle, “ID” 개념
- `book/06-command-buffer-and-context.md` — CommandBuffer/ScriptableRenderContext/RenderCommands
- `book/07-forward-forwardplus-and-lights.md` — Forward/Forward+/추가 광원/클러스터
- `book/08-urp-hlsl-library-map.md` — URP HLSL 라이브러리 구조(파일/함수 역할 지도)
- `book/09-writing-urp-compatible-shaders.md` — URP 호환 셰이더 작성 규칙(SRP Batcher 포함)
- `book/10-post-processing-and-fullscreen.md` — 포스트 프로세싱/Fullscreen Pass 패턴
- `book/11-renderer-feature-patterns.md` — Render Feature/Pass 실전 패턴 모음
- `book/12-troubleshooting-faq.md` — 문제 해결/FAQ
- `book/13-reference-cheatsheet.md` — 레퍼런스(클래스/함수/변수 치트시트)
- `book/14-resources-and-next-steps.md` — 관련 리소스/다음 단계
- `book/15-glossary.md` — 용어집(Glossary)
- `book/16-urp-shaderlibrary-lit-include-chain.md` — URP Lit include 체인/함수 맵
- `book/17-rendergraph-compute-uav-patterns.md` — RenderGraph Compute/UAV 패턴(SSAO/SSR류)
- `book/18-urp-lit-compatible-pass-template.md` — URP 완전 호환 Pass 세트 템플릿
- `book/19-urp-shader-methods-reference.md` — URP HLSL 메서드 레퍼런스(Signature/Defined-in)
- `book/20-urp-pass-tags-and-lightmode-contract.md` — Pass tags/LightMode 계약(언제/왜 소비?)
- `book/21-urp-hlsl-structs-dataflow.md` — HLSL 구조체/데이터 흐름(SurfaceData/InputData/Light)
- `book/22-urp-lit-callflow-and-edit-points.md` — Lit callflow + 안전한 커스터마이즈 지점
- `book/23-cn-subculture-shader-rendering-deep-dive.md` — 중국 최신 서브컬쳐 렌더링 Deep Dive(허브)
- `book/24-debugging-playbook-unity6-urp.md` — 디버깅 플레이북(증상→원인→확인→해결)
- `book/25-cn-subculture-rendering-tech-units.md` — 중국 서브컬쳐 렌더링 기술 단위 분석
- `book/26-cn-subculture-rendering-by-game.md` — 중국 서브컬쳐 렌더링 게임 단위 분석
- `book/27-cn-subculture-rendering-source-notes.md` — Zhihu/CSDN/Baidu 소스 노트(신뢰도/채택 기준)
- `book/28-subculture-rendering-series-hub.md` — 서브컬쳐 렌더링 심화 시리즈 허브
- `book/29-subculture-research-protocol.md` — Zhihu/CSDN 우선 리서치 프로토콜
- `book/30-subculture-technology-taxonomy.md` — 기술 택소노미(T-ID)
- `book/31-game-wuthering-waves-deep-dive.md` — 명조(Wuthering Waves) 심화
- `book/32-game-girls-frontline2-exilium-deep-dive.md` — 소녀전선2: 추방 심화
- `book/33-game-arknights-endfield-deep-dive.md` — 명일방주: 엔드필드 심화
- `book/34-game-zenless-zone-zero-deep-dive.md` — 젠레스 존 제로 심화
- `book/35-tech-ramp-and-material-id-segmentation.md` — Ramp + Material ID
- `book/36-tech-face-sdf-and-head-space-control.md` — Face SDF + Head Space
- `book/37-tech-hair-spec-lobe-and-flow-control.md` — Hair Spec Lobe + Flow
- `book/38-tech-multicolor-outline-and-line-width.md` — Multi-Color Outline + Line Width
- `book/39-tech-eye-shading-parallax-refraction.md` — Eye Shading + Parallax/Refraction
- `book/40-tech-bangs-shadow-and-stencil-layering.md` — Bangs Shadow + Stencil Layering
- `book/41-tech-character-local-lighting-and-selective-grading.md` — Character Local Lighting + Selective Grading
- `book/42-tech-depth-rim-and-screen-space-edge.md` — Depth Rim + Screen-Space Edge
- `book/43-tech-temporal-stability-taa-velocity.md` — Temporal Stability (TAA + Velocity)
- `book/44-tech-oit-and-transparent-accessories.md` — OIT + Transparent Accessories
- `book/45-tech-hybrid-forward-deferred-architecture.md` — Hybrid Forward/Deferred
- `book/46-tech-material-lut-and-parameter-packing.md` — Material LUT + Parameter Packing
- `book/47-crossgame-pattern-transfer-matrix.md` — 교차 게임 패턴 전이 매트릭스
- `book/48-subculture-source-ledger-2026.md` — 서브컬쳐 소스 레저(단일 SoT)

## 참고: 공식 문서/소스 탐색

이 책은 **Unity 매뉴얼 + URP 패키지 소스(로컬 PackageCache 또는 Graphics GitHub)** 를 “원본”으로 삼는 방식으로 구성했습니다. 각 챕터 하단에 “추가 읽을거리” 링크를 제공합니다.
