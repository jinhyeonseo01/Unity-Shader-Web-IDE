---
title: 인텔리센스 상세 설정 가이드
summary: 상세 설정 가이드를 주제별 하위 페이지로 나눈 인덱스 페이지입니다.
section: intellisense
order: 20
---

# 인텔리센스 상세 설정 가이드

이 페이지는 우측 상단 **상세 설정** 버튼으로 여는 IntelliSense 설정 팝업 가이드의 인덱스입니다.  
이미지는 모두 **영어 UI 기준**이며, 클릭해서 크게 볼 수 있습니다.

[![상세 설정 일반 탭](/images/ide-help/intellisense/intellisense-settings-general.webp)](/images/ide-help/intellisense/intellisense-settings-general.webp)

일반 탭은 전처리 정확도, 하이라이트 표현, 캐시/설정 관리를 다룹니다.

[![상세 설정 분석기 탭](/images/ide-help/intellisense/intellisense-settings-analyzer.webp)](/images/ide-help/intellisense/intellisense-settings-analyzer.webp)

분석기 탭은 현재 `.hlsl` 파일을 어떤 `.shader` / pass 문맥으로 해석할지 정하는 곳입니다.

## 주제별로 읽기

긴 문서를 한 번에 읽기보다, 아래 하위 페이지로 나눠서 보는 편이 좋습니다.

- [일반 탭: 정확도 향상 모드와 흐리게 표시](?doc=intellisense-general-tab)
- [분석기 탭: Host .shader 와 Pass / Program](?doc=intellisense-analyzer-host-pass)
- [분석기 탭: 직접 HLSL 연결과 직접 매크로 연결](?doc=intellisense-direct-links-and-macros)
- [일반 탭: 캐시 삭제와 설정 초기화](?doc=intellisense-cache-and-reset)

## 상세 설정 버튼은 언제 쓰나요?

다음 상황에서 가장 자주 씁니다.

- hover / F12 / Shift+F12 결과가 기대와 다를 때
- 현재 `.hlsl`가 실제로는 특정 `.shader` pass 안에서만 의미가 있을 때
- 전처리 분기(`#if`, `#ifdef`, `defined`)가 많이 얽혀 있을 때
- URP 쪽 외부 주입 매크로를 더 현실적으로 맞추고 싶을 때

요약하면, 이 팝업은 “**지금 보고 있는 파일을 어떤 문맥에서 해석할지**”를 맞추는 도구입니다.

## 빠른 길찾기

현재 문제에 따라 먼저 읽을 페이지를 고르면 됩니다.

- hover가 약하거나 inactive 영역 표시가 기대와 다를 때  
  [일반 탭: 정확도 향상 모드와 흐리게 표시](?doc=intellisense-general-tab)
- standalone `.hlsl`에 맞는 host `.shader` / pass가 필요할 때  
  [분석기 탭: Host .shader 와 Pass / Program](?doc=intellisense-analyzer-host-pass)
- 매크로 분기가 계속 이상할 때  
  [분석기 탭: 직접 HLSL 연결과 직접 매크로 연결](?doc=intellisense-direct-links-and-macros)
- 상태가 꼬였거나 기본값으로 되돌리고 싶을 때  
  [일반 탭: 캐시 삭제와 설정 초기화](?doc=intellisense-cache-and-reset)

## 권장 순서

문제가 있을 때는 보통 아래 순서가 가장 효율적입니다.

1. 먼저 **Host `.shader`**를 맞춥니다.
2. pass/program은 우선 `자동 추론`으로 두되, 같은 셀렉트에서 특정 블록이나 `모두 포함으로 취급`으로 바꿀 수 있습니다.
3. 자동 추론이 약하면 program 범위를 넓히거나 특정 블록으로 고정합니다.
4. 그래도 부족할 때만 `직접 HLSL 연결`로 보조 파일을 붙입니다.
5. branch truth가 약하면 `직접 매크로 연결`을 조정합니다.
6. 문맥이 맞는데도 상태가 이상하면 캐시 삭제나 설정 초기화를 사용합니다.

## 요약

- **일반 탭**: 전처리 정확도, 흐리게 표시, 캐시와 초기화
- **분석기 탭**: host `.shader`, pass/program, 직접 연결, 매크로 문맥
- **읽는 방법**: 지금 겪는 문제와 맞는 하위 페이지부터 읽으면 됩니다.
