---
title: 인텔리센스 일반 탭 가이드
summary: 정확도 향상 모드, 백그라운드 정밀 준비, 비활성 브랜치 흐리게 표시를 설명합니다.
section: intellisense
order: 21
---

# 인텔리센스 일반 탭 가이드

[상세 설정 인덱스로 돌아가기](?doc=intellisense-detailed-settings)

이 페이지는 **일반** 탭에서 전처리 정확도와 화면 표현에 해당하는 항목만 따로 설명합니다.

[![일반 탭 전처리 제어 영역](/images/ide-help/intellisense/intellisense-general-preprocess.webp)](/images/ide-help/intellisense/intellisense-general-preprocess.webp)

이 블록에서 `정확도 향상 모드`, `백그라운드 정밀 준비`, 그리고 두 종류의 비활성 영역 흐리게 표시를 함께 확인할 수 있습니다.

## 전처리 정확도 향상 모드

`정확도 향상 모드`를 켜면 IDE가 단순 lexical 하이라이트를 넘어서, include, 매크로, 활성 분기까지 고려한 **정밀 전처리 스냅샷**을 준비합니다.

이 모드가 켜져 있으면:

- hover, completion, signature help가 빠른 결과 후 정밀 결과로 업그레이드될 수 있습니다.
- `F12`, `Shift+F12`는 잘못된 active branch나 overload를 피하기 위해 strict precise 경로를 요구할 수 있습니다.
- inactive branch 흐리게 표시가 실제 전처리 truth를 더 잘 따라갑니다.

이 모드가 꺼져 있으면:

- editor는 더 가볍게 반응합니다.
- include나 매크로 문맥이 복잡한 파일에서는 정확도가 낮아질 수 있습니다.
- 이것은 fallback이 아니라 의도적인 fast 경로입니다.

## 백그라운드 정밀 준비

`백그라운드 정밀 준비`는 파일을 열거나 문맥이 바뀐 뒤 **미리 precise warm-up**을 시도할지 정합니다.

- 켜짐:
  - 파일을 읽는 동안 뒤에서 정밀 스냅샷을 준비합니다.
  - hover와 navigation이 조금 더 빨리 precise lane으로 올라갈 수 있습니다.
- 꺼짐:
  - 필요한 순간에만 준비합니다.
  - background 분석을 줄이고 싶을 때 유용합니다.

## 비활성 영역 흐리게 표시

일반 탭에는 두 종류의 흐리게 표시가 있습니다.

- `비활성 전처리 및 동작 흐리게 표시`
  - semantic token 기준으로 inactive branch의 토큰 색을 약하게 만듭니다.
- `비활성 브랜치 구간 흐리게 표시`
  - 줄 단위, 구간 단위로 inactive branch 전체를 range decoration으로 흐리게 만듭니다.

첫 번째는 토큰 중심이고, 두 번째는 구간 중심입니다. 둘 다 정확도 향상 모드가 켜져 있을 때 가장 의미가 큽니다.

## 언제 먼저 조정하면 좋나요?

- include-heavy 파일에서 hover가 약하면 먼저 정확도 향상 모드를 확인합니다.
- 편집기가 무겁게 느껴지면 정확도 향상 모드를 끄기 전에 백그라운드 정밀 준비부터 조정합니다.
- branch truth는 맞는데 화면 표현만 과하다고 느껴지면 두 흐리게 표시 옵션을 따로 조정합니다.

## 관련 페이지

- [분석기 탭: Host .shader 와 Pass / Program](?doc=intellisense-analyzer-host-pass)
- [분석기 탭: 직접 HLSL 연결과 직접 매크로 연결](?doc=intellisense-direct-links-and-macros)
- [일반 탭: 캐시 삭제와 설정 초기화](?doc=intellisense-cache-and-reset)
