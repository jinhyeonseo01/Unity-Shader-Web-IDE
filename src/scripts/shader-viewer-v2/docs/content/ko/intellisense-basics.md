# 인텔리센스 동작 원리

## 아키텍처

```text
Monaco(Main)
  -> Worker RPC
  -> Language Service
     - ShaderLab Router
     - HLSL Parser/Semantic
```

## 주요 기능

- 자동완성(Completion)
- Hover / Signature Help
- Definition / References
- Diagnostics(편집 모드)

## 주의 사항

프로젝트 심볼이 백그라운드 로드 중이면 일부 cross-file 결과가 제한될 수 있습니다.
