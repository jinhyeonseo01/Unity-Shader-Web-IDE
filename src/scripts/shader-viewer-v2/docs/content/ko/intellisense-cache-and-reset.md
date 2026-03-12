---
title: 인텔리센스 캐시 및 초기화 가이드
summary: 일반 탭 하단의 심볼 캐시, 하이라이트 캐시, 설정 초기화 동작을 설명합니다.
section: intellisense
order: 24
---

# 인텔리센스 일반 탭: 캐시 삭제와 설정 초기화

[상세 설정 인덱스로 돌아가기](?doc=intellisense-detailed-settings)

이 페이지는 **일반** 탭 하단의 유지보수 영역만 따로 설명합니다.

[![일반 탭 캐시 및 초기화 영역](/images/ide-help/intellisense/intellisense-general-cache.webp)](/images/ide-help/intellisense/intellisense-general-cache.webp)

일반 탭 하단은 캐시 삭제와 설정 초기화처럼 유지보수 성격의 동작만 모아 둔 영역입니다.

## 심볼 캐시

심볼 캐시는 프로젝트 전체 symbol, index chunk를 브라우저에 저장해 매번 처음부터 다시 받아오지 않게 합니다.

왜 필요한가:

- Index, Graph, cross-file hover, `F12`, references를 빠르게 복구하기 위해
- hydration retry 시 이미 받은 chunk를 다시 내려받지 않기 위해

삭제하면:

- 저장된 symbol chunk와 hydration checkpoint가 지워집니다.
- IDE는 project symbol hydration을 다시 시작합니다.
- Index, Graph, cross-file IntelliSense가 잠시 로딩 상태로 돌아갈 수 있습니다.

## 하이라이트 캐시

하이라이트 캐시는 persisted precise preprocess snapshot과 관련 branch-analysis 캐시를 지웁니다.

왜 필요한가:

- include, macro, bridge 문맥이 많이 바뀐 뒤 fresh recompute가 필요할 때
- 하이라이트 결과가 꼬였거나 오래된 것처럼 보일 때

삭제하면:

- precise preprocess cache가 제거됩니다.
- active file과 관련 문맥이 다시 계산됩니다.
- 잠시 동안 precise analysis 로딩 팝업이 다시 보일 수 있습니다.

## 설정 초기화

설정 초기화는 다음을 기본값으로 돌립니다.

- 일반 탭 토글
- 현재 파일 분석기 bridge 설정
- 직접 HLSL 연결
- 직접 매크로 연결 프리셋과 개별 매크로 선택

즉 현재 파일 문맥을 가장 빠르게 깨끗한 baseline으로 되돌리는 버튼입니다.

## 권장 점검 순서

문제가 있을 때는 보통 아래 순서가 가장 효율적입니다.

1. **Host `.shader`**를 먼저 맞춥니다.
2. pass/program을 `자동 추론`으로 둔 채 결과를 봅니다.
3. 자동 추론이 너무 약하거나 넓으면 `모두 포함으로 취급` 또는 특정 block 선택을 시도합니다.
4. 문맥이 여전히 부족하면 `직접 HLSL 연결`로 보조 include를 추가합니다.
5. branch truth가 약하면 `직접 매크로 연결`의 Lit 프리셋이나 개별 매크로를 조정합니다.
6. 상태가 여전히 이상하면 캐시 삭제나 설정 초기화를 사용합니다.

## 무엇을 먼저 의심해야 하나요?

### hover는 약한데 `F12`는 된다

- best-effort precise와 strict precise 차이를 먼저 의심합니다.
- host bridge, 직접 HLSL 연결, 직접 매크로 연결이 hover 경로에도 붙는지 확인합니다.
- 하이라이트 캐시 삭제 후 재시도해 볼 만합니다.

### `F12` 또는 references가 완전히 막힌다

- strict root-complete 준비가 아직 끝나지 않았을 수 있습니다.
- bridge program resolution이 아직 ambiguous할 수 있습니다.
- 이 경우에는 잘못된 위치로 가는 것보다 차단이 우선입니다.

### 특정 매크로 분기가 계속 틀린다

다음 순서로 확인하는 것이 좋습니다.

- 선택한 host `.shader`가 맞는지
- 직접 매크로 연결 프리셋이 맞는지
- 필요한 외부 keyword를 custom으로 직접 추가해야 하는지

## 관련 페이지

- [분석기 탭: Host .shader 와 Pass / Program](?doc=intellisense-analyzer-host-pass)
- [분석기 탭: 직접 HLSL 연결과 직접 매크로 연결](?doc=intellisense-direct-links-and-macros)
- [일반 탭: 정확도 향상 모드와 흐리게 표시](?doc=intellisense-general-tab)
