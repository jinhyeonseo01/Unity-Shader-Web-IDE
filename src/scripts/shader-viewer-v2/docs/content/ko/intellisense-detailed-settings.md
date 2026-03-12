---
title: 인텔리센스 상세 설정 가이드
summary: 전처리 정확도 향상 모드, .shader 브리지, 직접 HLSL/매크로 연결과 캐시 동작을 자세히 설명합니다.
section: intellisense
order: 20
---

# 인텔리센스 상세 설정 가이드

이 문서는 우측 상단 **상세 설정** 버튼으로 여는 IntelliSense 설정 팝업을 기준으로 설명합니다.  
이미지는 모두 **영어 UI 기준**이며, 클릭해서 크게 볼 수 있습니다.

[![상세 설정 일반 탭](/images/ide-help/intellisense/intellisense-settings-general.webp)](/images/ide-help/intellisense/intellisense-settings-general.webp)

일반 탭은 **전처리 정확도**, **하이라이트 표현**, **캐시/설정 관리**를 다룹니다.

[![상세 설정 분석기 탭](/images/ide-help/intellisense/intellisense-settings-analyzer.webp)](/images/ide-help/intellisense/intellisense-settings-analyzer.webp)

분석기 탭은 현재 `.hlsl` 파일을 **어떤 `.shader` / pass 문맥으로 해석할지** 정하는 곳입니다.

## 상세 설정 버튼은 언제 쓰나요?

다음 상황에서 가장 자주 씁니다.

- hover / F12 / Shift+F12 결과가 기대와 다를 때
- 현재 `.hlsl`가 실제로는 특정 `.shader` pass 안에서만 의미가 있을 때
- 전처리 분기(`#if`, `#ifdef`, `defined`)가 많이 얽혀 있어 하이라이트가 약하거나 결과가 흔들릴 때
- URP 쪽 외부 주입 매크로를 직접 맞춰서 branch truth를 더 현실적으로 보고 싶을 때

요약하면, 이 팝업은 “**지금 보고 있는 파일을 어떤 문맥에서 해석할지**”를 맞추는 도구입니다.

## 일반 탭

[![일반 탭 전처리 제어 영역](/images/ide-help/intellisense/intellisense-general-preprocess.webp)](/images/ide-help/intellisense/intellisense-general-preprocess.webp)

이 블록에서 아래에 설명하는 `정확도 향상 모드`, `백그라운드 정밀 준비`, 그리고 두 종류의 비활성 영역 흐리게 표시를 함께 확인할 수 있습니다.

### 전처리 정확도 향상 모드

`정확도 향상 모드`를 켜면 IDE가 단순 lexical 하이라이트를 넘어서, include/매크로/활성 분기까지 고려한 **정밀 전처리 스냅샷**을 준비합니다.

이 모드가 켜져 있으면:

- hover / completion / signature help 는 빠른 결과 후 정밀 결과로 업그레이드될 수 있습니다.
- `F12` / `Shift+F12` 는 잘못된 active branch나 잘못된 overload로 가는 것을 피하기 위해 **strict precise** 경로를 요구할 수 있습니다.
- inactive branch 흐리게 표시가 실제 전처리 truth를 더 잘 따라갑니다.

이 모드가 꺼져 있으면:

- editor는 더 가볍게 반응합니다.
- 하지만 include/매크로 문맥이 복잡한 파일에서는 hover/F12 정확도가 낮아질 수 있습니다.
- 이때의 결과는 fallback이 아니라, 의도적으로 `fast` 경로를 쓰는 동작입니다.

### 백그라운드 정밀 준비

`백그라운드 정밀 준비`는 파일을 열거나 문맥이 바뀐 뒤 **미리 precise warm-up**을 시도할지 정합니다.

- 켜짐:
  - 파일을 읽는 동안 뒤에서 정밀 스냅샷을 준비합니다.
  - hover가 조금 더 빨리 precise lane으로 올라갈 수 있습니다.
- 꺼짐:
  - 필요한 순간에만 준비합니다.
  - 불필요한 background 분석을 줄이고 싶을 때 유용합니다.

### 비활성 영역 흐리게 표시

일반 탭에는 두 종류의 흐리게 표시가 있습니다.

- `비활성 전처리 및 동작 흐리게 표시`
  - semantic token 기준으로 inactive branch의 토큰 색을 약하게 만듭니다.
- `비활성 브랜치 구간 흐리게 표시`
  - 줄 단위/구간 단위로 inactive branch 전체를 range decoration으로 흐리게 만듭니다.

첫 번째는 “토큰 중심”, 두 번째는 “구간 중심”입니다.  
둘 다 전처리 정확도 향상 모드가 켜져 있을 때 가장 의미가 큽니다.

## 분석기 탭

분석기 탭은 현재 파일을 **어떤 host/pass 문맥에서 해석해야 하는지** 정하는 곳입니다.

standalone `.hlsl`는 혼자만 열어 보면 다음 정보가 부족할 수 있습니다.

- 이 파일이 어느 `.shader`에서 include되는지
- 어떤 `HLSLPROGRAM` / `Pass` / `LightMode` 문맥인지
- 어떤 외부 매크로/pragma 조합 아래에서 활성화되는지

그래서 분석기 탭은 현재 `.hlsl`에 **host bridge**를 붙입니다.

[![분석기 탭 host 및 pass 설정](/images/ide-help/intellisense/intellisense-analyzer-host-pass.webp)](/images/ide-help/intellisense/intellisense-analyzer-host-pass.webp)

분석기 상단 블록은 현재 파일을 어떤 `Host .shader`와 `Pass / Program` 문맥에 고정할지 정하는 핵심 영역입니다.

## Host `.shader` 선택이 의미하는 것

`Host .shader`는 “이 `.hlsl`를 어떤 ShaderLab 호스트 안에서 해석할지”를 정하는 입력입니다.

예를 들어 `SpaceTransforms.hlsl` 같은 파일은 단독으로도 의미가 있지만, 실제 branch truth와 일부 선언 가시성은 상위 include ancestry에 따라 달라집니다.  
이때 `Lit.shader`를 host로 고르면 IDE는 해당 shader 안에서 현재 파일로 이어지는 include chain을 찾아:

- 관련 reachable file 집합
- ancestor include chain
- ancestor file의 prefix-visible 선언/매크로
- 해당 pass/program 문맥에서 활성인 bridge macro

를 함께 overlay로 만들어 hover / F12 / references / completion / highlighting에 공유합니다.

즉 host 선택은 단순한 “참고용 파일 지정”이 아니라, **현재 HLSL의 해석 문맥을 정하는 기준점**입니다.

## Pass / Program은 왜 필요한가요?

같은 `.shader` 안에도 `HLSLPROGRAM` block이 여러 개 있을 수 있습니다.  
어떤 block에서는 현재 `.hlsl`가 직접/간접으로 포함되지만, 다른 block에서는 전혀 포함되지 않거나 다른 pragma/macro 집합을 가질 수 있습니다.

그래서 분석기 탭의 pass/program 선택은 “**선택한 host 안의 어떤 embedded HLSL block 문맥을 쓸지**”를 정합니다.

동작 방식:

- `자동 추론`
  - 현재 `.hlsl`까지의 include chain을 보고 가능한 block를 찾습니다.
  - 여러 개여도 공통 shortest include ancestry가 같으면 `공통 문맥`으로 자동 추론합니다.
- `모두 포함으로 취급`
  - 여러 matching block의 문맥을 union으로 다룹니다.
  - 자동 추론이 너무 보수적일 때 실험적으로 넓게 보고 싶을 때 씁니다.
- 특정 block 직접 선택
  - auto가 애매하거나 특정 pass만 보고 싶을 때 사용합니다.

strict `F12` / references는 **ambiguous한 bridge 문맥**을 정확도 있는 strict-ready로 간주하지 않습니다.  
즉 자동 추론이 애매하면, 잘못된 이동보다 차단이 우선입니다.

## 직접 HLSL 연결

`직접 HLSL 연결`은 host/pass 추론만으로 부족할 때, **추가 include 가시성 후보를 수동으로 붙이는 보조 패널**입니다.

[![분석기 탭 직접 연결 영역](/images/ide-help/intellisense/intellisense-analyzer-direct-links.webp)](/images/ide-help/intellisense/intellisense-analyzer-direct-links.webp)

분석기 하단 블록에는 `직접 HLSL 연결`과 `직접 매크로 연결`의 프리셋 진입점이 함께 배치되어 있습니다.

다음과 같은 경우에 유용합니다.

- host shader는 맞지만, 특정 helper include를 별도로 강하게 붙이고 싶을 때
- 현재 파일이 여러 host에서 공유되고 있어서 auto bridge만으로는 원하는 문맥이 약할 때
- 실험적으로 몇 개의 보조 HLSL을 더 열어 보고 hover/F12 결과 변화를 확인하고 싶을 때

중요한 점:

- 직접 HLSL 연결은 **보조 reachable file** 역할입니다.
- host bridge처럼 ancestor prefix visibility를 갖는 것은 아닙니다.
- 즉 “현재 파일의 상위 includer”를 대체하는 기능이 아니라, 부족한 문맥을 보조하는 기능입니다.

## 직접 매크로 연결

직접 매크로 연결은 현재 분석기 bridge 문맥에서 사용할 **외부 주입 매크로 집합**을 관리합니다.

이 영역은 두 개의 하위 탭으로 나뉩니다.

[![직접 매크로 연결 - 프리셋](/images/ide-help/intellisense/intellisense-macro-presets.webp)](/images/ide-help/intellisense/intellisense-macro-presets.webp)

프리셋 탭은 대표적인 URP/엔진 외부 매크로 묶음을 빠르게 적용하는 곳입니다.

[![직접 매크로 연결 - 개별 매크로](/images/ide-help/intellisense/intellisense-macro-individual.webp)](/images/ide-help/intellisense/intellisense-macro-individual.webp)

개별 매크로 탭은 그룹 단위 토글과 직접 추가한 custom macro를 세밀하게 조정하는 곳입니다.

### 프리셋 탭

프리셋은 “대표 외부 매크로 묶음”을 한 번에 적용합니다.

정렬 순서는 다음과 같습니다.

- `None`
- `Custom`
- `Lit`
- 그 외 확장 프리셋 (`ComplexLit`, `Terrain Lit`, `Lit + Lightmaps` 등)

기본 선택값은 `Lit`입니다.  
즉 일반적인 URP Lit 계열 파일을 열었을 때는, host bridge와 함께 Lit 기준 외부 매크로 구성이 기본 문맥이 됩니다.

의미:

- `None`
  - 외부 매크로 보정 없이 최소 문맥만 사용합니다.
- `Custom`
  - 사용자가 개별 매크로를 직접 조정한 상태입니다.
- `Lit` 등
  - URP renderer/quality 쪽에서 외부로 주입되는 대표적인 keyword/define 묶음을 제공합니다.

### 개별 매크로 탭

개별 매크로 탭은 기존 그룹핑 방식을 유지합니다.

[![직접 매크로 연결 - 개별 매크로 확장 보기](/images/ide-help/intellisense/intellisense-macro-individual-expanded.webp)](/images/ide-help/intellisense/intellisense-macro-individual-expanded.webp)

확장 화면에서는 그룹별 외부 매크로 토글과 하단의 custom macro 입력 영역까지 한 번에 볼 수 있습니다.

- `Current Context`
- `URP Lighting`
- `GI Probe`
- `Material Surface`
- `Engine Platform`
- `Saved Custom`

여기서 할 수 있는 일:

- 그룹 단위 토글로 내장 macro를 켜고 끄기
- 하단의 custom entry로 직접 매크로 추가
- 저장된 custom macro 삭제

직접 매크로 연결의 의미는 다음과 같습니다.

- 현재 HLSL 내부에 직접 `#define`된 것이 아니라
- **엔진/Renderer/Shader Keyword 시스템이 외부에서 주입한다고 가정하는 토큰**

을 IDE가 이해하게 만드는 것입니다.

예:

- `INSTANCING_ON`
- `_MAIN_LIGHT_SHADOWS`
- `_ADDITIONAL_LIGHTS`
- `_REFLECTION_PROBE_ATLAS`

이런 값들은 실제 런타임/셰이더 variant에서 외부에서 켜질 수 있으므로, branch truth를 현실에 맞추기 위해 중요합니다.

## Lit 프리셋은 무엇을 의미하나요?

현재 기본 프리셋 `Lit`은 “URP 기본 Lit 품질/렌더 설정에서 흔히 켜지는 외부 매크로”를 대표하는 baseline입니다.

이 프리셋은 다음 종류의 정보를 반영하려고 합니다.

- 조명/그림자 관련 keyword
- reflection probe / GI / lightmap 계열 keyword
- instancing/stereo/platform 계열 keyword
- Lit 머티리얼에서 흔한 surface feature keyword

즉 `Lit`은 “현재 shader 소스 안의 `#define` 모음”이 아니라, **외부에서 들어오는 대표 URP Lit 문맥**입니다.

## 캐시는 왜 있나요?

상세 설정 하단의 캐시 관련 항목은 IDE의 반응 속도와 재시도 비용을 줄이기 위해 존재합니다.

[![일반 탭 캐시 및 초기화 영역](/images/ide-help/intellisense/intellisense-general-cache.webp)](/images/ide-help/intellisense/intellisense-general-cache.webp)

일반 탭 하단은 캐시 삭제와 문맥 초기화처럼 유지보수 성격의 동작만 모아 둔 영역입니다.

### 심볼 캐시

심볼 캐시는 프로젝트 전체 symbol/index chunk를 브라우저에 저장해, 매번 처음부터 다시 받아오지 않게 합니다.

왜 필요한가:

- Index / Graph / cross-file hover/F12/references를 빠르게 복구하기 위해서
- hydration retry 시 이미 받은 chunk를 다시 내려받지 않기 위해서

삭제하면:

- 브라우저에 저장된 symbol chunk와 hydration checkpoint가 지워집니다.
- 이후 IDE는 project symbol을 다시 hydrate합니다.
- 잠시 동안 Index/Graph와 cross-file IntelliSense가 로딩 상태로 돌아갈 수 있습니다.

### 하이라이트 캐시

하이라이트 캐시는 precise preprocess snapshot 및 관련 branch-analysis 캐시를 지웁니다.

왜 필요한가:

- include/매크로/bridge 문맥이 많이 바뀐 뒤 fresh recompute가 필요할 때
- 하이라이트 결과가 꼬였다고 의심될 때

삭제하면:

- 현재 precise preprocess cache가 지워집니다.
- active file과 관련 문맥은 다시 계산됩니다.
- 잠시 동안 `전처리 정밀` 팝업이 다시 보일 수 있습니다.

### 설정 초기화

설정 초기화는 다음을 기본값으로 되돌립니다.

- 일반 탭 토글
- 현재 파일 분석기 bridge 설정
- 직접 HLSL 연결
- 직접 매크로 연결 프리셋/개별 선택

즉 “문맥을 다시 처음 상태로 리셋”하는 버튼입니다.  
문제가 생겼을 때 가장 빨리 원점으로 돌아오는 방법입니다.

## 권장 사용 순서

문제가 있을 때는 보통 아래 순서가 가장 효율적입니다.

1. **Host `.shader`**를 먼저 맞춥니다.
2. pass/program을 `자동 추론`으로 두고 결과를 확인합니다.
3. auto가 애매하면 `모두 포함으로 취급` 또는 특정 block 직접 선택을 시도합니다.
4. 그래도 부족하면 `직접 HLSL 연결`로 보조 include를 붙입니다.
5. branch truth가 여전히 약하면 `직접 매크로 연결`에서 Lit 프리셋 또는 개별 매크로를 조정합니다.
6. 이상한 상태가 남으면 `하이라이트 캐시 삭제` 또는 `설정 초기화`로 문맥을 다시 맞춥니다.

## 언제 무엇을 먼저 의심해야 하나요?

### hover는 약한데 F12는 된다

- best-effort precise와 strict precise 차이를 먼저 의심합니다.
- host bridge / direct HLSL / direct macro가 hover lane에도 붙어 있는지 확인합니다.
- 하이라이트 캐시 삭제 후 다시 시도해 볼 만합니다.

### F12 / references가 아예 막힌다

- strict root-complete가 아직 안 끝났을 수 있습니다.
- bridge program resolution이 `ambiguous`일 수 있습니다.
- 이런 경우는 “틀린 위치로 가는 것”보다 차단이 우선입니다.

### 특정 매크로 분기가 계속 틀린다

- host `.shader`가 맞는지
- 직접 매크로 연결 프리셋이 맞는지
- 필요한 외부 keyword를 custom으로 직접 추가해야 하는지

를 차례대로 확인하는 것이 좋습니다.

## 요약

- **일반 탭**: 전처리 정확도/표현/캐시 관리
- **분석기 탭**: 현재 `.hlsl`를 어느 `.shader` / pass 문맥으로 해석할지 결정
- **Host `.shader`**: 해석 문맥의 기준점
- **직접 HLSL 연결**: 부족한 include 문맥을 보조
- **직접 매크로 연결**: 외부에서 주입되는 macro/keyword 문맥을 보조
- **심볼 캐시 삭제**: project symbol hydration 다시 시작
- **하이라이트 캐시 삭제**: precise preprocess/highlight 다시 계산
- **설정 초기화**: 현재 문맥을 기본값으로 복구
