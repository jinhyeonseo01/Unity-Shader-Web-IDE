# 쉐이더 변종 관리 (Shader Variant Management)

## 1. 쉐이더 변종(Variant)이란?

Unity 쉐이더 코드는 하나(`MyShader.shader`)지만, 컴파일 과정을 거치면 수십, 수백 개의 **작은 프로그램 조각들(Variants)**로 쪼개집니다.
이 조각들은 `#pragma multi_compile` 또는 `#pragma shader_feature` 키워드 조합에 의해 생성됩니다.

- 예시: `LIGHTMAP_ON` + `SHADOWS_SOFT` + `DIRECTIONAL` = Variant A
- 예시: `LIGHTMAP_OFF` + `SHADOWS_OFF` + `DIRECTIONAL` = Variant B

> **문제점 (Variant Explosion)**: 키워드가 10개만 있어도 조합은 2^10 = 1024개가 됩니다. URP 기본 쉐이더는 수천 개의 변종을 가집니다. 이는 **빌드 시간 증가, 앱 용량 증가, 런타임 메모리 과부하**의 주범입니다.

---

## 2. multi_compile vs shader_feature

이 둘의 차이를 명확히 구분해야 합니다.

| 지시어                   | 특징                 | 빌드 포함 규칙                                                                | 용도                                                                 |
| :----------------------- | :------------------- | :---------------------------------------------------------------------------- | :------------------------------------------------------------------- |
| `#pragma shader_feature` | **사용된 것만 포함** | 빌드 시점에 어떤 Material이 이 키워드를 쓰고 있다면 포함, 아니면 제거(Strip). | 재질별 옵션 (예: `_NORMALMAP_ON`, `_RIM_LIGHT`)                      |
| `#pragma multi_compile`  | **무조건 다 포함**   | 쓰든 안 쓰든 모든 조합을 빌드에 넣음.                                         | 런타임에 코드로 켰다 껐다 하는 전역 기능 (예: `_MAIN_LIGHT_SHADOWS`) |

### 잘못된 사용 패턴

- `multi_compile`을 재질 옵션에 사용 -> 죽은 코드(Dead code)가 대량 양산됨.
- `shader_feature`를 스크립트로 런타임에 켜는 기능에 사용 -> 에디터에선 잘 되는데(에디터는 다 들고 있음), 빌드하면 핑크색으로 나옴(빌드 때는 꺼져 있어서 스트리핑됨).

---

## 3. Shader Stripping (변종 제거)

프로젝트 설정에서 불필요한 변종을 걷어내는 과정입니다.
**Project Settings > Graphics > URP Global Settings** (또는 Graphics Settings)

1.  **Strip Unused Variants**: 기본적으로 켜둬야 합니다.
2.  **Lightmap Modes**: 우리 게임이 리얼타임 라이팅만 쓴다면 `Baked Directional`, `Shadowmask` 등은 끄세요. 수천 개의 변종이 사라집니다.
3.  **Fog Modes**: Linear/Exponential 중 하나만 남기고 끄세요.
4.  **Instancing**: 안 쓴다면 끄세요.

---

## 4. `IPreprocessShaders` (고급 스트리핑)

Unity가 자동으로 지워주지 못하는 복잡한 케이스는 C# 스크립트로 직접 개입해서 지워야 합니다.

```csharp
using UnityEditor.Build;
using UnityEditor.Rendering;
using UnityEngine;
using UnityEngine.Rendering;

class MyShaderStripper : IPreprocessShaders
{
    public int callbackOrder => 0;

    public void OnProcessShader(Shader shader, ShaderSnippetData snippet, IList<ShaderCompilerData> data)
    {
        // 1. 특정 쉐이더만 타겟팅
        if (shader.name != "MyGame/UberShader") return;

        for (int i = data.Count - 1; i >= 0; --i)
        {
            var keywords = data[i].shaderKeywordSet;

            // 2. 조건 검사: "POINT_LIGHT"와 "SHADOWS_SOFT"가 동시에 켜진 건 우리 게임에 없음.
            // (POINT LIGHT는 그림자 안 끄기로 기획됨)
            bool isPoint = keywords.IsEnabled(new ShaderKeyword("POINT_LIGHT"));
            bool isSoftShadow = keywords.IsEnabled(new ShaderKeyword("SHADOWS_SOFT"));

            if (isPoint && isSoftShadow)
            {
                data.RemoveAt(i); // 제거
            }
        }
    }
}
```

이 스크립트는 빌드 타임에 실행되며, 수만 개의 변종을 획기적으로 줄일 수 있는 최후의 수단입니다.

---

## 5. 결론: Memory Warming

변종이 너무 많으면 게임 실행 중 처음 쉐이더를 마주칠 때 **"Hiccup(프레임 튐)"** 현상이 발생합니다 (GPU 드라이버가 쉐이더 컴파일하느라).
이를 막기 위해 `ShaderVariantCollection`을 만들어 게임 시작 시(로딩 화면) 미리 GPU에 웜업(Warmup) 시켜야 합니다.

1.  **Project Settings > Graphics > Preloaded Shaders**에 등록.
2.  또는 `ShaderVariantCollection.WarmUp()` 함수 호출.
