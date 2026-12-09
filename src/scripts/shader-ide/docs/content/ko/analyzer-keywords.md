---
title: 분석기와 키워드
summary: Host 셰이더와 Pass, 렌더링 환경, 프리셋과 개별 키워드, 흐려지는 코드
section: analysis
order: 10
updated: 2026-12-09
aliases: [intellisense-analyzer-host-pass, intellisense-direct-links-and-macros, intellisense-detailed-settings]
---

Unity 셰이더는 같은 소스가 키워드 조합마다 다르게 컴파일됩니다. `#pragma multi_compile _ _MAIN_LIGHT_SHADOWS_CASCADE`처럼 선언된 키워드가 켜졌는지에 따라 `#if` 구간이 들어가거나 빠집니다. IDE는 지금 고른 키워드로 `#if`를 계산해 **컴파일되지 않는 구간을 흐리게** 보이고, 정의 이동과 호버도 켜진 쪽을 기준으로 합니다.

[![현재 키워드로 컴파일되지 않는 #if 구간이 흐리게 보인다](/images/ide-help/inactive-code.webp)](/images/ide-help/inactive-code.webp)

이 키워드 설정을 고르는 곳이 **분석기**입니다.

## 분석기 열기

- 왼쪽 세로 막대의 **분석기** 버튼(돋보기 모양). 사이드 칸에 열리고, 다시 누르면 접힙니다. 좁은 화면에서는 이 버튼이 편집기 도구 막대 왼쪽 끝에 있고, 분석기가 편집기 위에 서랍처럼 열립니다.
- 패널 맨 위의 **비활성 코드 흐리게 표시** 스위치는 [표시 설정](?doc=display-settings)의 같은 설정입니다. 키워드를 바꾸면서 바로 켜고 끌 수 있습니다.

[![분석기 패널](/images/ide-help/analyzer.webp)](/images/ide-help/analyzer.webp)

## Host .shader와 Pass

`.hlsl` 헤더는 혼자서는 키워드가 무엇인지 모릅니다. 그 헤더를 include하는 셰이더의 Pass가 키워드를 선언하기 때문입니다.

- **Host .shader**: 이 헤더를 쓰는 셰이더. 처음에는 색인이 이 헤더를 분석하는 셰이더입니다. 예를 들어 `LitForwardPass.hlsl`은 `Lit.shader`.
- **Pass**: 그 셰이더에서 이 파일을 include하는 Pass들이 이름과 LightMode 태그로 나옵니다. **자동**은 색인이 쓰는 Pass로, Forward Pass가 먼저이고 없으면 파일 수가 가장 적은 Pass입니다(`자동: ForwardLit (UniversalForward)`). 다른 Pass를 고르면 그 Pass에서 분석합니다.
- 그 아래 파란 상자가 지금 어떤 문맥으로 분석 중인지 요약합니다.
- `.shader` 파일은 자기 Pass가 있으므로 Host를 고를 필요가 없습니다.
- 어떤 셰이더 Pass도 include하지 않는 헤더와 워크스페이스 파일은 혼자 분석되므로 Host가 없습니다.

## 렌더링 환경

**매크로 연결** 상자의 **프리셋 · 렌더링 환경** 탭 아래쪽 **렌더링 환경**은 Unity의 URP Asset 인스펙터처럼 설정을 고르는 곳입니다. 고른 설정이 켜는 URP 키워드와 플랫폼 define으로 분석합니다.

- **플랫폼**: 빌드 대상 그래픽 API(D3D11, Vulkan Android, Metal iOS 등). 플랫폼마다 Unity가 넣는 define(`SHADER_API_*`, `UNITY_NO_DXT5nm` 등)이 바뀝니다. 직접 측정하지 못한 플랫폼은 **추론** 표시가 붙습니다.
- **환경 프리셋**: URP 템플릿의 **PC Forward+**(PC_RPAsset), 같은 Asset의 렌더링 경로만 바꾼 **PC Forward**·**PC Deferred**·**PC Deferred+**, **Mobile Forward**(Mobile_RPAsset), URP 키워드를 모두 끄는 **끔**. 아래 값을 하나라도 바꾸면 **사용자 지정**이 됩니다. 장면 가정, 플랫폼, Player · Graphics 설정은 그대로 둡니다.
- **Rendering / Lighting / Shadows / Renderer Features / Other**: URP Asset과 Renderer의 설정입니다. 렌더링 경로(Forward, Forward+, Deferred, Deferred+), 추가광, 그림자 캐스케이드, SSAO, 데칼 등.
- **Player · Graphics**: 색 공간, 노멀맵 인코딩처럼 키워드가 아닌 엔진 설정.
- **장면 가정**: 설정만으로는 정해지지 않는 것들입니다. 주광이 그림자를 드리우는지, 쿠키가 달린 광원이 있는지, Mixed 광원의 조명 모드, 포그 등.

아래 요약에 이 환경이 Forward 패스에서 켜는 키워드가 보입니다. 키워드에 마우스를 올리면 어느 설정이 그 키워드를 켰는지 보입니다. GBuffer·DepthNormals 같은 다른 패스는 그 패스에 맞는 키워드로 따로 분석합니다(예: Deferred는 GBuffer 패스에서만 `_RENDER_PASS_ENABLED`).

**개별 매크로** 탭에서 환경이 정한 키워드를 켜거나 끄면 **덮어쓰기**로 남고, 요약에 덮어쓴 키워드가 보입니다. **덮어쓰기 지우기**를 누르면 환경 값으로 돌아갑니다. 렌더링 환경은 브라우저에 저장되고, 매크로 설정 내보내기에도 함께 들어갑니다.

## 재질 · 셰이더 프리셋

같은 탭 위쪽의 **재질 · 셰이더** 프리셋은 재질과 오브젝트가 켜는 키워드를 고릅니다. 렌더링 환경은 건드리지 않으므로 어떤 프리셋이든 어떤 환경 프리셋과도 함께 쓸 수 있습니다.

| 프리셋 | 대상 Pass | 내용 |
|---|---|---|
| 없음 | — | 재질 키워드를 하나도 켜지 않습니다 |
| Lit | Lit ForwardLit | GPU 인스턴싱, 노멀·메탈릭·AO·이미션 맵 |
| ComplexLit | ComplexLit ForwardLit | Lit에 clear coat(`_CLEARCOAT`) |
| Terrain Lit | TerrainLit ForwardLit | 라이트맵, 노멀·마스크 맵, 높이 블렌드, 픽셀 단위 terrain 노멀 |
| Lit + Lightmaps | Lit ForwardLit | 라이트맵을 쓰는 오브젝트의 Lit(`LIGHTMAP_ON`, 방향 라이트맵). Shadowmask는 장면 가정의 **Mixed 광원의 조명 모드**에서 고릅니다 |
| Lit + DOTS Instancing | Lit ForwardLit | GPU 인스턴싱 대신 DOTS 인스턴싱(Entities Graphics) |
| Lit + Motion Vectors | Lit MotionVectors | GPU 인스턴싱, LOD cross-fade, precomputed velocity |
| Lit + XR Single Pass | Lit ForwardLit | Lit에 XR Single Pass Instanced(`STEREO_INSTANCING_ON`) |
| Unlit | Unlit Unlit | GPU 인스턴싱 |
| SimpleLit | SimpleLit ForwardLit | GPU 인스턴싱, 노멀·스페큘러·이미션 맵 |
| BakedLit | BakedLit BakedLit | GPU 인스턴싱, 노멀 맵, 라이트맵(`LIGHTMAP_ON`, 방향 라이트맵) |
| Particles Unlit | ParticlesUnlit ForwardLit | 반투명 표면, 소프트 파티클 |
| Particles Lit | ParticlesLit ForwardLit | 반투명 표면, 노멀 맵, 소프트 파티클 |
| SpeedTree8 | SpeedTree8 ForwardLit | GPU 인스턴싱, 가장 높은 바람 품질, 노멀 맵, 색조 변화 |

그 밖의 구성은 환경 프리셋과 설정으로 만듭니다. Deferred·Deferred+는 환경 프리셋, 데칼은 **Renderer Features**, 반사 프로브 회전은 **Other**, Adaptive Probe Volumes는 **Lighting**, 쿠키가 달린 광원은 장면 가정에 있습니다.

프리셋을 고른 뒤 키워드를 바꾸면 프리셋 이름이 **사용자 지정**으로 바뀝니다. **매크로 연결** 상자 위쪽의 **매크로 설정 내보내기 / 가져오기**로 지금 키워드 조합과 렌더링 환경(플랫폼, 설정, 장면 가정, 덮어쓰기)을 파일로 주고받을 수 있습니다. 렌더링 환경이 없는 예전 파일을 가져오면 지금 환경은 그대로 두고, 환경과 다른 키워드는 덮어쓰기가 됩니다.

## 개별 키워드

[![개별 매크로 목록](/images/ide-help/keywords.webp)](/images/ide-help/keywords.webp)

**개별 매크로** 탭에서는 키워드를 하나씩 켜고 끕니다. 행을 누르면 바뀌고, 설명은 행에 마우스를 올리면 보입니다. 위의 검색 칸은 목록을 스크롤해도 맨 위에 붙어 있습니다.

- 섹션은 제목을 눌러 접고 펼칩니다. 제목 옆 숫자는 그 섹션의 항목 수입니다. 처음에는 **현재 셰이더 컨텍스트**만 펼쳐져 있고, 검색하면 찾은 키워드가 있는 섹션이 펼쳐집니다.
- **현재 셰이더 컨텍스트**는 키워드를 `#pragma` 한 줄(키워드 그룹) 단위로 보입니다. 키워드가 하나인 그룹(`multi_compile _ _FOG`)은 스위치, 여럿인 그룹은 목록에서 하나를 고릅니다(**끔** 또는 **선택 안 함**을 고르면 그 그룹은 모두 꺼짐). 그룹에 마우스를 올리면 선언 위치가 보입니다. 렌더링 환경이 켠 키워드에는 그 아래에 **켠 설정**(그 키워드를 켠 설정·장면 가정·플랫폼)이 함께 적힙니다.

| 섹션 | 담긴 것 |
|---|---|
| 현재 셰이더 컨텍스트 | 지금 파일을 분석하는 Pass가 `#pragma`로 선언한 키워드 전부. 아래 섹션에도 있는 키워드는 어느 섹션인지 함께 적습니다 |
| URP Asset / Renderer | 주광·추가광, 그림자와 소프트 섀도, 라이트 레이어와 쿠키, 렌더링 경로(cluster light loop, native render pass, G-buffer 노멀), 렌더링 레이어, LOD 크로스페이드, 알파 출력 |
| GI / 프로브 | 프로브 볼륨, SH 평가, 반사 프로브 블렌딩·박스 투영·아틀라스, 라이트맵 바이큐빅 샘플링, 섀도마스크와 subtractive 혼합 |
| Renderer Feature | Renderer Feature가 켜는 키워드: 화면 공간 앰비언트 오클루전과 조도, 화면 공간 그림자, DBuffer 데칼, 화면 공간 반사 |
| 오브젝트 / 엔진 상태 | 엔진이 그리기마다 정하는 키워드: 오브젝트의 라이트맵, 인스턴싱, 포그 모드, XR 스테레오, 점광원 그림자 Pass, 디버그 보기 |
| 머티리얼 | 머티리얼 인스펙터가 정하는 키워드(Lit, SimpleLit, ComplexLit, Terrain, Particles). `_NORMALMAP`, `_EMISSION` 등 |
| Shader Graph | Shader Graph가 생성하는 셰이더에 넣는 define: `SHADERGRAPH_PREVIEW`(그래프 편집기의 모든 미리보기)와 `SHADERGRAPH_PREVIEW_MAIN`(메인 미리보기). Custom Function 파일을 미리보기가 컴파일하는 그대로 읽을 때 켭니다. Unity 설정처럼 선언이 없어도 정의됩니다 |
| Unity Player 설정 | 키워드가 아니라 Unity가 Player 설정에서 정하는 define(색 공간, 라이트맵·노멀맵 인코딩, 셰이더 정밀도, 가상 텍스처링, Vulkan pre-transform). 켜면 선언이 없어도 1로 정의됩니다 |
| 포스트 프로세싱 | 포스트 프로세싱, 최종 블릿, HDR 출력, 업스케일, 렌즈 플레어 Pass의 키워드 |
| 2D / Nature / 유틸리티 | 2D 라이트와 스프라이트, SpeedTree, 디퍼드 라이팅, SSAO, 화면 공간 반사, 복사·블릿 Pass의 키워드 |
| 저장된 사용자 정의 | 목록에 없는 이름을 직접 추가합니다(**매크로 추가**). 브라우저에 저장됩니다 |

> 한 키워드 그룹(`multi_compile _ A B C`)에서는 실제로 하나만 켜집니다. 현재 셰이더 컨텍스트의 목록은 이 규칙을 지킵니다. 아래 섹션에서 같은 그룹의 키워드를 여러 개 켜면 Unity에서는 나올 수 없는 조합이 됩니다.

## 되돌리기

- 분석기의 **브리지 초기화**: 지금 파일의 Host·Pass 선택을 자동으로 되돌립니다.
- 덮어쓴 키워드만 환경 값으로: **프리셋 · 렌더링 환경** 탭의 **렌더링 환경** 아래 **덮어쓰기 지우기**.
- 키워드, 프리셋, 렌더링 환경까지 모두 처음으로: [표시 설정](?doc=display-settings)의 **모두 초기화**.
