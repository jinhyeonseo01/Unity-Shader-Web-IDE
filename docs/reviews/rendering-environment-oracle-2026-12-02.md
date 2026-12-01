# 렌더링 환경 oracle 대조 (R11 6단계, 2026-12-02)

- 질문: 렌더링 환경(플랫폼 · 프리셋 · 엔진 설정)을 바꿨을 때 IDE가 흐리게 보이는 `#if` 구간이 Unity가 실제로 컴파일에서 빼는 구간과 같은가
- 기준: `ide-rebuild/unity-6.6-packages`. 실측은 Unity 6000.6.11f1 배치 모드(`tools/oracle/unity-project`)
- 비교 단위: 0단계 oracle과 같다. 소스 줄 중 코드가 있는 줄(빈 줄·주석·전처리 지시문 제외)이 Unity 출력에 남았는지, 코어가 활성으로 보는지

## 방법

1. 사례 만들기(`tools/oracle/environment-cases.mjs`)
   - 뷰어와 같은 경로로 만든다: 프리셋 → 렌더링 환경(`presetRenderingEnvironment`) → 프로필 토큰(`profileKeywordTokens`) → Pass별 키워드(`splitProfileKeywords`)
   - 그래서 이 대조는 "IDE가 이 환경에서 보이는 것"을 잰다. 설정 → 키워드 규칙 자체가 맞는지는 1단계 근거 표(`urp-settings-keywords-2026-12-01.md`)가 맡는다
   - 프리셋 12개(None, Lit, Lit+Forward+, Lit+Lightmaps, Lit+Deferred, Lit+Deferred+, Lit+Deferred Decals, Lit+Reflection Probes, Lit+DOTS, Lit+Probe L2, Lit (Mobile), Lit+XR Single Pass)
   - 플랫폼 6개: d3d11, vulkan-windows, vulkan-android, gles3-android, metal-ios, metal-macos
   - 엔진 설정 5개(Lit 기본, d3d11·vulkan-android): Gamma 색 공간, DXT5nm 노멀맵, Unified 정밀도, 라이트맵 인코딩 Low·High
   - Pass: Lit의 ForwardLit, GBuffer, DepthNormals, ShadowCaster(패스 종류 forward·gbuffer·depth-normals·other 하나씩)
   - 사례 82개
2. Unity 실측(`Assets/Editor/EnvironmentOracle.cs`)
   - `PreprocessVariant`를 버텍스·프래그먼트로 돌린다. 그래픽 API와 엔진 설정은 DefineProbe의 것을 그대로 쓴다(`UseGraphicsApi`, `SettingVariations`, `ApplySettingDefaults`)
   - 프로그램 492개, 실패 0. Vulkan·GL은 0단계처럼 버텍스 출력만 나온다
3. 압축: `build-preprocess-oracle.mjs --raw environment-raw --out tools/checks/oracle/preprocess/environment-oracle.json`
4. 대조: `check-oracle.mjs --oracle ...environment-oracle.json`
   - 사례에 프로필 토큰이 있으면 코어 어댑터는 워크스페이스 분석기처럼 토큰을 읽는다(플랫폼, 설정, 그 Pass 종류의 키워드)
   - `--sources`: 다른 패키지 폴더에서 소스를 읽는다. Unity가 전처리한 소스(`Library/PackageCache`, 6000.6.11f1)와 바로 대조할 때 쓴다
   - `--by-profile <파일>`: 사례(프리셋|플랫폼|설정)마다 지정한 파일의 일치 줄 수를 보인다

## 결과

| 대조 | 줄 일치 | 조건부 줄 | 파일 완전 일치 | 코어만 활성 | Unity만 활성 |
|---|---|---|---|---|---|
| 6.6.11 소스, 고치기 전 | 99.965% | 99.911% | 98.733% | 970 | 218 |
| 6.6.11 소스, 고친 뒤 | 99.979% | 99.967% | 99.731% | 546 | 165 |
| 저장소 소스(6.6.8), 고친 뒤 = `pnpm check:environment-oracle` | 99.88% | 99.927% | 99.647% | 3804 | 291 |

- 저장소 소스와 차이가 큰 것은 `ProbeVolume.hlsl` 때문이다. 6.6.11에서 include 한 줄과 함수 몇 개가 바뀌어 줄 번호가 밀린다(아래 2)
- 0단계 oracle 전체(버텍스 포함, 1092개)도 고친 뒤 99.884%·조건부 99.696%로 기존 검사(`check:oracle`, d3d 프래그먼트 기본)와 함께 통과한다

### LitForwardPass.hlsl · LitGBufferPass.hlsl · LitDepthNormalsPass.hlsl (6.6.11 소스, 고친 뒤)

- 프리셋 12개 × 플랫폼 6개 × 엔진 설정 5개 모두, Lit+Probe L2를 뺀 모든 사례에서 세 파일이 줄 단위로 Unity와 같다
- Lit+Probe L2: LitForwardPass 170/246, LitGBufferPass 160/224(d3d11·Metal, 버텍스+프래그먼트 합). 원인은 Unity 쪽 줄 번호다(아래 3)
- `Lit.shader`는 비교할 줄이 없다. HLSL 블록 안에 `#pragma`·`#include`만 있어 비교 범위(코드가 있는 줄)가 비어 있다

## 찾은 것

1. **스테이지 전용 키워드의 `_KEYWORD_DECLARED`** — 고침
   - `#pragma shader_feature_local_fragment X`처럼 스테이지 접미사가 붙은 선언은 그 스테이지에서만 `X_KEYWORD_DECLARED`를 정의한다. 키워드 자체(`X`)는 모든 스테이지에서 정의된다(`_OCCLUSIONMAP`이 버텍스에서도 켜진다)
   - 예외: Vulkan(vulkan-windows·vulkan-android)은 접미사를 무시한다. 버텍스 출력에도 프래그먼트 전용 키워드의 `_KEYWORD_DECLARED`가 있다
   - 코어는 모든 스테이지에 정의했다. 드러난 곳: `LitDepthNormalsPass.hlsl` 124-125(`_SCREENSPACEREFLECTIONSCONTRIBUTETRANSPARENT_OFF_KEYWORD_DECLARED`, d3d11·Metal·GLES3 버텍스), `SampleScreenSpaceReflection.hlsl`, `SurfaceType.hlsl`
   - 0단계 oracle에도 같은 차이가 있었지만 `check:oracle`이 d3d 프래그먼트만 봐서 드러나지 않았다
   - IDE는 프래그먼트 스테이지로 분석하므로, 화면에 영향이 있는 것은 `_vertex` 선언 키워드다(`_ADD_PRECOMPUTED_VELOCITY`, `LOD_FADE_PERCENTAGE`, `_CASTING_PUNCTUAL_LIGHT_SHADOW`, SpeedTree `_WINDQUALITY_*` 등). 이제 프래그먼트에서 그 `_KEYWORD_DECLARED`가 정의되지 않는다
   - 고친 곳: `unity-pass-unit.ts` `PragmaFacts.stageKeywords`. 테스트: `preprocess.test.ts`
2. **패키지 소스 버전** — 코어 문제 아님
   - 저장소 `Packages/`는 6000.6.8f1, 측정 에디터는 6000.6.11f1이다. 셰이더 소스 중 다른 파일: Core `ProbeVolume.hlsl`(include 한 줄 추가, `GetIndexData` 변경), `PathTracing.hlsl`·`TraceRayPathTracing.hlsl`, URP `Clustering.hlsl`(식 두 줄, 줄 수 같음), SpeedTree7Billboard·TerrainDetailLit·WavingGrassBillboard.shader
   - Lit 경로에서는 `ProbeVolume.hlsl`만 걸린다(APV 프리셋). 6.6.11 소스로 대조하면 이 파일의 차이(29.6%)는 0이 된다
3. **Unity 출력의 줄 번호(여러 줄 매크로 호출)** — 코어 문제 아님
   - `LitForwardPass.hlsl` 142-148의 `SAMPLE_GI(...)` 호출(7줄)을 Unity는 한 줄로 펼친 뒤 `#line 147`을 붙인다. 실제 다음 줄은 149다
   - 그 뒤 다음 `#line`까지 출력 줄이 2줄씩 앞 번호로 잡혀, 코어(맞음)와 Unity가 엇갈린 줄로 보인다. `LitGBufferPass.hlsl`도 같다
   - 이 매크로는 APV(`PROBE_VOLUMES_L1/L2`)일 때만 이 모양이라 Lit+Probe L2에서만 나온다
4. **Android에서 DOTS 인스턴싱의 셰이더 타깃** — 남음
   - `DOTS.hlsl`은 Android·WebGL·UWP에서 `#pragma target 3.5 DOTS_INSTANCING_ON`, 그 밖에서 4.5를 쓴다. 코어는 vulkan-android·gles3-android에서 3.5로 본다
   - Unity 출력은 `SHADER_TARGET >= 45` 분기를 쓴다(`Hammersley.hlsl` `reversebits`, `Common.hlsl` `FastLog2`의 `firstbithigh`). Lit+DOTS에서 두 파일 합 26줄
   - DOTS 키워드가 타깃 하한을 올리는지(INSTANCING_ON이 3.5로 올리는 것처럼), Unity가 이 `#if`를 다르게 읽는지 아직 모른다. DefineProbe로 `DOTS_INSTANCING_ON`의 타깃을 재면 정할 수 있다
5. **vulkan-windows ForwardLit 버텍스의 `SurfaceType.hlsl` 21줄** — 남음
   - Unity는 여기서만 `_SURFACE_TYPE_TRANSPARENT_KEYWORD_DECLARED`가 없는 쪽(`static const half _Surface = 0;`)을 쓴다. 같은 Vulkan에서도 vulkan-android ForwardLit과 DepthNormals는 1의 예외대로 선언이 남는다. 한 줄이고 규칙을 찾지 못했다
6. 엔진 설정 5개(색 공간, 노멀맵 인코딩, 정밀도, 라이트맵 인코딩): 모든 사례에서 세 파일이 Unity와 같다

## 다시 돌리기

```
node --import ./tools/_lib/ts-register.mjs tools/oracle/environment-cases.mjs
Unity.exe -batchmode -nographics -projectPath tools/oracle/unity-project -executeMethod EnvironmentOracle.Run -quit -logFile <log>
node tools/oracle/build-preprocess-oracle.mjs --raw environment-raw --out tools/checks/oracle/preprocess/environment-oracle.json
pnpm check:environment-oracle
node --import ./tools/_lib/ts-register.mjs tools/checks/check-oracle.mjs --oracle tools/checks/oracle/preprocess/environment-oracle.json --sources tools/oracle/unity-project/Library/PackageCache --by-profile LitForwardPass.hlsl,LitGBufferPass.hlsl,LitDepthNormalsPass.hlsl
```

- Unity 실행 뒤 `git checkout -- tools/oracle/unity-project/Assets/UniversalRenderPipelineGlobalSettings.asset`
- `check:environment-oracle`의 기준값은 `tools/checks/thresholds.json` `environmentOracle`(지금 값보다 조금 낮게)
