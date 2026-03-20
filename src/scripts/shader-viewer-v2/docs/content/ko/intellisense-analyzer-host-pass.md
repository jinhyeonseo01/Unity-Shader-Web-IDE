---
title: 인텔리센스 분석기 Host 및 Pass 가이드
summary: standalone HLSL 파일의 핵심 해석 문맥을 정하는 Host .shader 와 Pass / Program 설정을 설명합니다.
section: intellisense
order: 22
---

# 인텔리센스 분석기: Host .shader 와 Pass / Program

[상세 설정 인덱스로 돌아가기](?doc=intellisense-detailed-settings)

이 페이지는 **분석기** 탭 상단에서 현재 파일을 어떤 host `.shader` 와 embedded HLSL 범위로 해석할지 정하는 부분만 설명합니다.

[![분석기 탭 host 및 pass 설정](/images/ide-help/intellisense/intellisense-analyzer-host-pass.webp)](/images/ide-help/intellisense/intellisense-analyzer-host-pass.webp)

분석기 상단 블록은 현재 파일을 어떤 `Host .shader` 와 `Pass / Program` 문맥에 고정할지 정하는 핵심 영역입니다.

## 왜 이 설정이 필요한가요?

standalone `.hlsl`를 혼자 열어 보면 다음 정보가 부족할 수 있습니다.

- 이 파일이 어느 `.shader`에서 include되는지
- 어떤 `HLSLPROGRAM`, `Pass`, `LightMode` 문맥인지
- 어떤 외부 매크로 또는 pragma 조합 아래에서 활성화되는지

그래서 분석기 탭은 현재 `.hlsl`에 **host bridge**를 붙입니다.

## Host `.shader` 선택이 의미하는 것

`Host .shader`는 “이 `.hlsl`를 어떤 ShaderLab 호스트 안에서 해석할지”를 정하는 입력입니다.

예를 들어 `Lit.shader`를 host로 고르면 IDE는 그 shader에서 현재 파일로 이어지는 include chain을 따라가며 다음을 정리합니다.

- 관련 reachable file 집합
- ancestor include chain
- ancestor file의 prefix-visible 선언과 매크로
- 선택한 pass/program 문맥에서 활성인 bridge macro

즉 host 선택은 단순한 참고 파일 지정이 아니라, **현재 HLSL 해석 문맥의 기준점**입니다.

## Pass / Program은 왜 필요한가요?

같은 `.shader` 안에도 `HLSLPROGRAM` block이 여러 개 있을 수 있습니다. 어떤 block에서는 현재 `.hlsl`가 포함되지만, 다른 block에서는 전혀 포함되지 않거나 다른 pragma, 매크로 집합을 가질 수 있습니다.

그래서 `Pass / Program` 선택은 “**선택한 host 안의 어떤 embedded HLSL block 문맥을 쓸지**”를 정합니다.

동작 방식:

- `자동 추론`
  - 현재 `.hlsl`까지의 include ancestry를 보고 가능한 block을 찾습니다.
  - 여러 개여도 공통 shortest ancestry가 같으면 공유 문맥으로 접을 수 있습니다.
  - 기본 선택은 자동 추론이지만, 같은 셀렉트에서 특정 블록이나 `모두 포함으로 취급`으로 언제든 바꿀 수 있습니다.
- `모두 포함으로 취급`
  - 여러 matching block의 문맥을 union으로 다룹니다.
  - 자동 추론이 보수적일 때 더 넓게 확인하고 싶으면 사용합니다.
- 특정 블록 직접 선택
  - 같은 셀렉트에서 바로 고를 수 있습니다.
  - auto가 애매하거나 특정 pass로 고정하고 싶을 때 사용합니다.

strict `F12`와 references는 ambiguous한 bridge를 strict-ready로 보지 않습니다. 자동 추론이 애매하면 잘못된 이동보다 차단이 우선입니다.

## 실전 권장 순서

1. 올바른 host `.shader`를 고릅니다.
2. pass/program은 우선 `자동 추론`으로 둡니다.
3. hover, definition, references 결과를 먼저 확인합니다.
4. 그래도 문맥이 부족하면 `모두 포함으로 취급`을 시도합니다.
5. 특정 pass만 보고 싶을 때만 명시적으로 블록을 고릅니다.

## 관련 페이지

- [분석기 탭: 직접 HLSL 연결과 직접 매크로 연결](?doc=intellisense-direct-links-and-macros)
- [일반 탭: 정확도 향상 모드와 흐리게 표시](?doc=intellisense-general-tab)
- [일반 탭: 캐시 삭제와 설정 초기화](?doc=intellisense-cache-and-reset)
