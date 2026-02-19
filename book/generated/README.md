---
title: "Generated"
description: "tools/ 스크립트로 생성한 URP include 맵/심볼 인덱스/xref 모음."
---

# Generated

이 폴더는 **자동 생성 산출물**을 저장하기 위한 공간입니다.

## 최신 생성 정보

- 생성일: 2026-02-20
- Unity 프로젝트 루트(이번 생성): "D:\Files\_Projects\_Github IOs\Learning-Modern-Unity-Shaders"
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 출력 폴더: `book/generated/urp-17.3.0/`

## 생성 커맨드

- 파이프라인 설정: `tools/generated-pipeline.config.json`

```powershell
powershell -ExecutionPolicy Bypass -File tools/generate-all.ps1 -UnityProjectRoot "<YOUR_UNITY_PROJECT_ROOT>"
```

이번 생성에 사용한 커맨드:

```powershell
powershell -ExecutionPolicy Bypass -File tools/generate-all.ps1 -UnityProjectRoot "D:\Files\_Projects\_Github IOs\Learning-Modern-Unity-Shaders"
```

## 주요 산출물

- `book/generated/urp-lit-map.md` (stable path)
- `book/generated/urp-17.3.0/urp-lit-map.md`
- `book/generated/urp-17.3.0/symbols/functions.md`
- `book/generated/urp-17.3.0/symbols/structs.md`
- `book/generated/urp-17.3.0/symbols/macros.md`
- `book/generated/urp-17.3.0/symbols/includes.md`
- `book/generated/urp-17.3.0/symbols/files.md`
- `book/generated/urp-17.3.0/symbols/shader-files.md`
- `book/generated/urp-17.3.0/symbols/compute-files.md`
- `book/generated/urp-17.3.0/xref/lit-key-symbols.md`
- `book/generated/urp-17.3.0/code/index.md`
- `book/generated/graph-view/index.md`
- `book/i18n/en/generated/graph-view/index.md` (EN)
- `book/public/generated/urp-17.3.0/viewer/manifest.json`

## 빠른 Shader Viewer

기본 .shader 파일 바로가기:

- [`Lit.shader`](./urp-17.3.0/code/URP/Shaders/Lit.shader)
- [`Unlit.shader`](./urp-17.3.0/code/URP/Shaders/Unlit.shader)
- [`ComplexLit.shader`](./urp-17.3.0/code/URP/Shaders/ComplexLit.shader)
- [`SimpleLit.shader`](./urp-17.3.0/code/URP/Shaders/SimpleLit.shader)
- [`BakedLit.shader`](./urp-17.3.0/code/URP/Shaders/BakedLit.shader)

## 운영 원칙

- URP 패키지 버전이 바뀌면(특히 `com.unity.render-pipelines.universal`), 다시 생성해 최신 상태로 유지하세요.
- 생성물은 **시그니처/필드/정의 위치/참조** 중심이며, 최종 판단은 로컬 패키지 소스를 기준으로 하세요.
- 코드 브라우저(code/)는 URP/Core HLSL·Shader를 정적 페이지로 내장해 사이트에서 직접 열람/하이라이트/상호참조 이동을 지원합니다.
