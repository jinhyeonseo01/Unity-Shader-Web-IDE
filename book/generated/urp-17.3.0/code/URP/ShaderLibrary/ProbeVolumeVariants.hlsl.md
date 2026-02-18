---
title: "(Generated Code) <URP>/ShaderLibrary/ProbeVolumeVariants.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<URP>/ShaderLibrary/ProbeVolumeVariants.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 6
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_PROBE_VOLUME_VARIANTS_INCLUDED` | 2 | [go](#mc-universal-probe-volume-variants-included-l2) |

## Definitions

<a id="mc-universal-probe-volume-variants-included-l2"></a>
### Macro: `UNIVERSAL_PROBE_VOLUME_VARIANTS_INCLUDED`

- line: 2
- snippet: `#define UNIVERSAL_PROBE_VOLUME_VARIANTS_INCLUDED`

## Code

```hlsl
#ifndef UNIVERSAL_PROBE_VOLUME_VARIANTS_INCLUDED
#define UNIVERSAL_PROBE_VOLUME_VARIANTS_INCLUDED

#pragma multi_compile _ PROBE_VOLUMES_L1 PROBE_VOLUMES_L2

#endif // UNIVERSAL_PROBE_VOLUME_VARIANTS_INCLUDED
```
