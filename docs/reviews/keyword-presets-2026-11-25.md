# 키워드 목록·프리셋 점검 (2026-11-25)

계획 문서 Phase 6 "키워드 목록·프리셋 점검과 구조 개선"의 결과 기록.

- 기준: URP 17.6 패키지의 모든 `.shader` Pass(299개)가 `#pragma multi_compile*`·`shader_feature*`·`dynamic_branch*`로 선언한 키워드. 서로 다른 키워드는 181개다
- 검사: `pnpm check:keywords`(`tools/checks/check-keyword-presets.mjs`)로 아래 규칙을 고정했다

## 1. 키워드 목록(설정의 섹션 4개)

| 항목 | 점검 전 | 점검 후 |
|---|---|---|
| 목록의 이름 수 | 88 | 86 |
| 선언되지 않은 이름 | 20개 | 0 |
| 주요 셰이더 6개(Lit, ComplexLit, SimpleLit, BakedLit, Unlit, TerrainLit) 전체 Pass의 키워드 중 목록에 없는 것 | 다수(포그 `FOG_*`, `_SCREEN_SPACE_REFLECTION`, `_SCREENSPACEREFLECTIONS_OFF`, `_SPECULAR_COLOR` 등) | 0 |

- 선언되지 않은 이름으로 뺀 것
  - 플랫폼 define 13개: `SHADER_API_*` 10개, `UNITY_UV_STARTS_AT_TOP`, `UNITY_REVERSED_Z`, `UNITY_COLORSPACE_GAMMA`
    - 키워드가 아니라 분석 플랫폼(d3d)이 정한다
    - 새 코어는 Pass가 선언한 키워드만 정의한다. 그래서 `.shader` Pass에서는 이 토글이 효과가 없었다
  - URP 17에서 이름이 바뀌었거나 패키지에 선언이 없는 것
    - `_FORWARD_PLUS`: `_CLUSTER_LIGHT_LOOP`으로 바뀌었다. 저장된 설정은 별칭으로 옮긴다
    - `_DECAL_NORMAL_BLEND_*`, `_DECAL_LAYERS`: 데칼 Shader Graph 생성물에만 있다
    - `PROCEDURAL_INSTANCING_ON`, `UNITY_SINGLE_PASS_STEREO`
- 더한 것
  - 포그 `FOG_LINEAR`·`FOG_EXP`·`FOG_EXP2`(19개 셰이더)
  - SSR: `_SCREEN_SPACE_REFLECTION`, `_SCREENSPACEREFLECTIONS_OFF`, `_SCREENSPACEREFLECTIONSCONTRIBUTETRANSPARENT_OFF`, `_WRITE_SMOOTHNESS`
  - SimpleLit: `_SPECULAR_COLOR`, `_GLOSSINESS_FROM_BASE_ALPHA`
  - 그 밖: `_ENABLE_ALPHA_OUTPUT`, `APPLICATION_SPACE_WARP_MOTION_TRANSPARENT`, 파티클 머티리얼 키워드 7개
- 목록 밖 키워드: 현재 파일의 Pass가 선언한 나머지 키워드는 "현재 셰이더 컨텍스트" 섹션에 나온다. 예: 후처리, 2D, SpeedTree
  - 이 섹션은 v2 `getMacroControlCatalog` 대신 새 코어 워커의 `keywordContext`로 바꿨다
  - 실제 확인: `FinalPost.shader`에서 `_FXAA`, `_FILM_GRAIN`, `HDR_ENCODING` 등 13개와 선언한 파일이 표시된다

## 2. 프리셋

규칙: 대상 Pass가 모든 키워드를 선언한다. 키워드 그룹 하나에서는 선택지를 하나만 켠다(Unity 규칙).

| 프리셋 | 문제 | 고친 것 |
|---|---|---|
| 모두 | 플랫폼 define 3개(`SHADER_API_D3D11`, `UNITY_UV_STARTS_AT_TOP`, `UNITY_REVERSED_Z`)가 들어 있었다 | 뺐다 |
| `lit-default` | `_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A`, `_DETAIL_MULX2`처럼 기본이 아닌 머티리얼 옵션이 켜져 있었다 | 장면(cascade 소프트 그림자, 픽셀 추가광, 인스턴싱)과 흔한 맵(노멀, 메탈릭, 오클루전, 이미션)만 켠다 |
| `complexlit-default` | `_CLEARCOAT`와 `_CLEARCOATMAP`(같은 그룹)을 함께 켰다 | `_CLEARCOAT`만 |
| `terrain-lit-default` | TerrainLit이 선언하지 않는 키워드 5개(`_EMISSION`, `_METALLICSPECGLOSSMAP` 등) | Terrain 키워드와 lightmap만 |
| `lit-lightmapped` | 실시간 GI(`DYNAMICLIGHTMAP_ON`)까지 켰다 | Shadowmask 모드 baked lighting만 |
| `lit-forwardplus` | 선언되지 않은 `_FORWARD_PLUS`가 있었다. 클러스터 루프와 `_ADDITIONAL_LIGHTS`를 함께 켰다 | `_CLUSTER_LIGHT_LOOP`. `_ADDITIONAL_LIGHTS`는 끈다(URP Forward+ 동작) |
| `lit-deferred-decals` | `_DBUFFER_MRT1`·`2`·`3`(같은 그룹)을 함께 켰다. GBuffer Pass가 선언하지 않는 추가광 키워드, 선언이 없는 `_DECAL_*`가 있었다 | 대상 GBuffer Pass. `_DBUFFER_MRT3` 하나 |
| `lit-dots-instanced` | GPU 인스턴싱과 DOTS 인스턴싱을 함께 켰다 | DOTS 인스턴싱만 |
| `lit-motion-vectors` | MotionVectors Pass가 선언하지 않는 키워드 10개 | 인스턴싱, LOD cross-fade, precomputed velocity만 |
| `default-engine` | 플랫폼 define만 있었다(키워드 없음) | 저장된 설정 호환용으로만 남긴다(목록에 안 보임) |

- 저장된 설정 이전(스키마 2 → 3)
  - 저장된 프리셋 ID가 있으면 새 정의로 바꾼다
  - 사용자 정의 목록에서는 키워드가 아닌 이름을 지운다
  - 실제 확인: 스키마 2의 `lit-deferred-decals`(MRT1·2·3, `SHADER_API_D3D11`)가 새 정의로 열린다

## 3. 구조

- 색인이 키워드 목록을 만든다: `keywords.json` = 키워드별 지시문, 선언한 셰이더 수, 같이 켤 수 없는 키워드
  - 같이 켤 수 없음: 어느 Pass의 같은 그룹에 있고, 서로 다른 그룹으로 선언한 Pass는 없다
  - 예: `DEBUG_DISPLAY`와 `SKINNED_SPRITE`는 2D 셰이더 한 곳에서 같은 그룹이지만, 다른 곳에서 따로 선언되므로 배타로 보지 않는다
- 키워드 토글(`analysis-core/profile/keyword-selection.ts`의 `toggleKeyword`)
  - 키워드를 켜면 같은 그룹의 다른 선택지를 끈다
  - 실제 확인: `_DBUFFER_MRT3`이 켜진 상태에서 `_DBUFFER_MRT1`을 켜면 MRT3이 꺼진다
- 프리셋은 대상 Pass(`target`)를 가진다. `pnpm check:keywords`가 위 규칙을 검사한다
- 남은 것
  - 프리셋은 아직 전역 하나다. 셰이더·Pass별 저장(§3.9 V4)은 프로파일 UI 항목에서 다룬다
  - 플랫폼(d3d/gles3 등) 선택 UI는 없다
