---
title: 인텔리센스 직접 연결 및 매크로 가이드
summary: Host 와 Pass 선택만으로 부족할 때 Direct HLSL Link 와 Direct Macro Link 를 어떻게 쓰는지 설명합니다.
section: intellisense
order: 23
---

# 인텔리센스 분석기: 직접 HLSL 연결과 직접 매크로 연결

[상세 설정 인덱스로 돌아가기](?doc=intellisense-detailed-settings)

이 페이지는 **분석기** 탭 하단에서 host bridge를 보강하는 두 기능, `직접 HLSL 연결`과 `직접 매크로 연결`을 따로 설명합니다.

[![분석기 탭 직접 연결 영역](/images/ide-help/intellisense/intellisense-analyzer-direct-links.webp)](/images/ide-help/intellisense/intellisense-analyzer-direct-links.webp)

분석기 하단 블록에는 `직접 HLSL 연결`과 `직접 매크로 연결`의 프리셋 진입점이 함께 배치되어 있습니다.

## 직접 HLSL 연결

`직접 HLSL 연결`은 host/pass 추론만으로 부족할 때, **추가 HLSL 계열 파일을 수동으로 reachable 문맥에 붙이는 보조 패널**입니다.

다음과 같은 경우에 유용합니다.

- host shader는 맞지만 특정 helper include를 더 강하게 붙이고 싶을 때
- 현재 파일이 여러 host에서 공유되고 있어 auto bridge만으로는 원하는 문맥이 약할 때
- 실험적으로 몇 개의 보조 HLSL을 더 붙여 보고 hover나 `F12` 결과 변화를 보고 싶을 때

중요한 점:

- 직접 HLSL 연결은 **보조 reachable file** 역할입니다.
- host bridge처럼 ancestor prefix visibility를 만들지는 않습니다.

즉 실제 include ancestry를 대체하는 기능이 아니라, 부족한 문맥을 보조하는 기능입니다.

## 직접 매크로 연결

직접 매크로 연결은 현재 analyzer bridge 문맥에서 사용할 **외부 주입 매크로 집합**을 관리합니다.

이 영역은 두 개의 하위 탭으로 나뉩니다.

[![직접 매크로 연결 - 프리셋](/images/ide-help/intellisense/intellisense-macro-presets.webp)](/images/ide-help/intellisense/intellisense-macro-presets.webp)

프리셋 탭은 대표적인 URP, 엔진 외부 매크로 묶음을 빠르게 적용하는 곳입니다.

[![직접 매크로 연결 - 개별 매크로](/images/ide-help/intellisense/intellisense-macro-individual.webp)](/images/ide-help/intellisense/intellisense-macro-individual.webp)

개별 매크로 탭은 상단의 저장된 사용자 정의 패널과 아래의 검색 가능한 그룹별 토글을 함께 다룹니다.

### 프리셋 탭

프리셋은 대표 외부 매크로 bundle을 한 번에 적용합니다.

정렬 순서는 다음과 같습니다.

- `None`
- `Custom`
- `Lit`
- 확장 프리셋 (`ComplexLit`, `Terrain Lit`, `Lit + Lightmaps` 등)

기본 선택값은 `Lit`입니다. 즉 일반적인 URP Lit 계열 파일을 열었을 때는 host bridge와 함께 Lit 기준 외부 매크로 문맥이 기본값이 됩니다.

의미:

- `None`
  - 외부 매크로 보정 없이 최소 문맥만 사용합니다.
- `Custom`
  - 사용자가 매크로 집합을 직접 조정한 상태입니다.
- `Lit` 등
  - URP renderer, shader keyword 시스템이 외부에서 주입하는 대표 매크로 묶음을 적용합니다.

### 개별 매크로 탭

[![직접 매크로 연결 - 개별 매크로 확장 보기](/images/ide-help/intellisense/intellisense-macro-individual-expanded.webp)](/images/ide-help/intellisense/intellisense-macro-individual-expanded.webp)

확장 화면에서는 상단의 saved custom 패널과 하단의 검색 가능한 그룹별 외부 매크로 토글을 한 화면에서 볼 수 있습니다.

- `Current Context`
- `URP Lighting`
- `GI Probe`
- `Material Surface`
- `Engine Platform`
- `Saved Custom`

여기서 할 수 있는 일:

- 그룹 단위로 내장 macro 켜기, 끄기
- 직접 custom macro token 추가
- 저장된 custom macro 삭제

직접 매크로 연결의 핵심은 현재 파일 내부 `#define`가 아니라, IDE가 **엔진, Renderer, shader keyword 시스템에서 외부 주입된다고 가정해야 하는 토큰**을 알게 만드는 데 있습니다.

예:

- `INSTANCING_ON`
- `_MAIN_LIGHT_SHADOWS`
- `_ADDITIONAL_LIGHTS`
- `_REFLECTION_PROBE_ATLAS`

## Lit 프리셋은 무엇을 의미하나요?

기본 프리셋 `Lit`은 **대표적인 URP Lit 외부 문맥**의 baseline입니다.

이 프리셋은 보통 다음 종류의 조건을 반영합니다.

- 조명과 그림자 keyword
- reflection probe, GI, lightmap keyword
- instancing, stereo, platform keyword
- Lit 머티리얼에서 자주 쓰는 surface feature keyword

즉 `Lit`은 현재 파일 안의 `#define` 모음이 아니라, **외부에서 공급되는 대표 URP Lit 문맥**입니다.

## 관련 페이지

- [분석기 탭: Host .shader 와 Pass / Program](?doc=intellisense-analyzer-host-pass)
- [일반 탭: 정확도 향상 모드와 흐리게 표시](?doc=intellisense-general-tab)
- [일반 탭: 캐시 삭제와 설정 초기화](?doc=intellisense-cache-and-reset)
