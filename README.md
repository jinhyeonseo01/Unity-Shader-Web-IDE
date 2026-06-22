---
title: Unity 6 URP 렌더링 & 쉐이더 학습 문서
description: Unity 6와 URP 기반 셰이더 구조를 분석하고, 애니메이션 스타일(Subculture) 렌더링 기법을 체계적으로 정리한 학습 및 코드 레퍼런스 아카이브입니다.
---

# Unity 6 URP 렌더링 & 쉐이더 학습 문서

유니티 **Unity 6.5 (6000.5 계열)** 를 기준으로 SRP/URP/RenderGraph/Forward+ 및 셰이더(HLSL)까지 실전에서 다룰 수 있는 수준으로 끌어올리기 위한 학습용 문서 세트입니다.

> 작성 기준일: **2026-03-10**  
> 주 대상: 그래픽스 개발자(URP 중심, SRP 공통 개념 포함)

## 읽는 방법

- 먼저 열어보려면: `/`에서 실제 URP/Core shader 파일을 엽니다. (`/ide/`는 호환 진입 경로입니다.)
- 바로 실습하며 따라가려면: `book/00-getting-started.md`
- 필요한 챕터만 찾아보려면: `book/13-reference-cheatsheet.md`
- IDE 데이터 갱신(권장): `pnpm gen:all`
- 생성 산출물 위치: `book/public/generated/<version>/viewer-v2/`
- AI 작업용 프로젝트 구조 명세: `docs/specs/PROJECT_STRUCTURE.md`

## AI Spec Index

AI/코딩 에이전트가 명세를 한 번에 찾을 수 있도록 루트 인덱스를 제공합니다.

- 통합 인덱스(우선 진입점): `AGENTS.md`
- 상세 작업 원칙: `AGENT_RULES.md`
- 연속성 상태 파일: `CURRENT_PLAN.md`, `TODOS.md`, `CHANGELOG_AGENT.md`, `DECISIONS.md`
- 통합 명세 인덱스: `docs/specs/SPEC_INDEX.md`
- 프로젝트 구조 명세: `docs/specs/PROJECT_STRUCTURE.md`
- Web Shader IDE / Viewer V2 런타임·인텔리센스 명세: `docs/specs/runtime/INTELLISENSE_V2_SPEC.md`
- Reference Graph 런타임 명세: `docs/specs/runtime/REFERENCE_GRAPH_IMPLEMENTATION.md`
- 생성 스크립트 명세: `docs/specs/generation/GENERATION_SCRIPTS_SPEC.md`
- 패키지 fallback 정책: `docs/specs/generation/PACKAGE_FALLBACK_POLICY.md`
- Cloudflare Pages + D1 카운터 명세: `docs/specs/platform/SITE_COUNTER_SPEC.md`
- 워크플로우 런북: `docs/runbooks/SHADER_VIEWER_WORKFLOWS.md`

참고:
- 루트/`tools/`/`src/scripts/` 아래의 동일 이름 문서는 호환용 포인터 문서로 유지됩니다.
- `book/public/generated/**`, `dist/**`는 생성 산출물이므로 정본 명세가 아닙니다.

## 웹에서 읽기

공개 product surface는 두 축입니다.

1. Authored docs
2. IDE-first root route family(`/`, `/en/`, `/zh/`, `/ja/`)와 IDE utility routes(`/ide/workspaces/`, `/ide/index/`, `/ide/graph/`, `/ide/docs/`, locale variants 포함)

IDE에서 자주 쓰는 탭:

- `Shader Viewer`: 기본 제공 셰이더 소스 읽기 전용 탐색
- `Workspaces`: 브라우저 내 가상 `Assets` 파일 편집
- `Index`: 심볼 검색 후 위치 점프
- `Graph`: include 관계 시각화
- `Documents`: IDE 사용 문서/FAQ

빠른 시작:

1. Shader Viewer에서 Quick Start 파일 열기
2. `F12`/`Shift+F12`로 정의/참조 탐색
3. Workspaces에서 파일 편집 실험
4. Index/Graph로 심볼/의존성 확인

## 로컬 실행

사이트는 **Astro + TypeScript + Tailwind CSS** 기반 정적 빌드입니다.

```bash
pnpm dev
```

- 기본 주소: `http://localhost:4321/`
- 포트 변경: `pnpm dev -- --port 8090`
- 빌드: `pnpm build`  (최신 `viewer-v2` generated data refresh 포함)
- 미리보기: `pnpm preview`  (`dist/` 정적 결과만 서빙)
- IDE 데이터 재생성: `pnpm gen:all`
- 수동 유지보수 스크립트: `tools/manual/**`
- 권장 검증:
  - `pnpm check`
  - `pnpm check:intellisense-v2`
  - `pnpm check:seo-indexability`
  - `pnpm build`

참고:
- 배포 URL은 `SITE_URL` 환경 변수를 사용합니다.
- `sitemap`/`robots.txt`는 빌드 시 자동 생성됩니다.

## 생성 파이프라인 요약

- 지원되는 공개 generated artifact tree는 `book/public/generated/<version>/viewer-v2/**` 하나입니다.
- `pnpm gen:all`은 `viewer-v2` 생성 + 검증만 수행합니다.
- 문서용 `/generated/**` markdown route surface는 retire되었습니다.
- 일회성 유지보수 스크립트는 `tools/manual/**` 아래로 분리되어 기본 build/dev 파이프라인에서 제외됩니다.

## 목차

- `book/00-getting-started.md` — 빠른 시작(실습 루틴 + RenderGraph Viewer)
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
