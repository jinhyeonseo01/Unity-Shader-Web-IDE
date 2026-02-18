---
title: "(Generated Code) <CORE>/ShaderLibrary/Threading.hlsl"
description: "urp-17.3.0 코드 스냅샷(HLSL/Shader) + 심볼 앵커"
---

# (Generated Code) `<CORE>/ShaderLibrary/Threading.hlsl`

- 생성일: 2026-02-18
- URP 버전: "17.3.0"
- Core 버전: "17.3.0"
- 라인 수: 200
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Anchors

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `THREADING` | 2 | [go](#mc-threading-l2) |
| Macro | `_THREADING_IS_HW_SUPPORTED` | 43 | [go](#mc-threading-is-hw-supported-l43) |
| Macro | `_THREADING_ENABLE_WAVE_EMULATION` | 44 | [go](#mc-threading-enable-wave-emulation-l44) |
| Macro | `_THREADING_GROUP_BALLOT_DWORDS` | 45 | [go](#mc-threading-group-ballot-dwords-l45) |
| Struct | `Wave` | 49 | [go](#st-wave-l49) |
| Macro | `DECLARE_API_FOR_TYPE` | 63 | [go](#mc-declare-api-for-type-l63) |
| Struct | `GroupBallot` | 95 | [go](#st-groupballot-l95) |
| Function | `CountBits` | 99 | [go](#fn-countbits-l99) |
| Struct | `Group` | 113 | [go](#st-group-l113) |
| Function | `GetWave` | 119 | [go](#fn-getwave-l119) |
| Function | `RemapLaneTo8x16` | 151 | [go](#fn-remaplaneto8x16-l151) |
| Macro | `DECLARE_API_FOR_TYPE_GROUP` | 160 | [go](#mc-declare-api-for-type-group-l160) |

## Definitions

<a id="mc-threading-l2"></a>
### Macro: `THREADING`

- line: 2
- snippet: `#define THREADING`

<a id="mc-threading-is-hw-supported-l43"></a>
### Macro: `_THREADING_IS_HW_SUPPORTED`

- line: 43
- snippet: `#define _THREADING_IS_HW_SUPPORTED (defined(UNITY_HW_SUPPORTS_WAVE) && (!defined(THREADING_WAVE_SIZE) || (defined(UNITY_HW_WAVE_SIZE) && (UNITY_HW_WAVE_SIZE == THREADING_WAVE_SIZE))))`

<a id="mc-threading-enable-wave-emulation-l44"></a>
### Macro: `_THREADING_ENABLE_WAVE_EMULATION`

- line: 44
- snippet: `#define _THREADING_ENABLE_WAVE_EMULATION (!_THREADING_IS_HW_SUPPORTED || defined(THREADING_FORCE_WAVE_EMULATION))`

<a id="mc-threading-group-ballot-dwords-l45"></a>
### Macro: `_THREADING_GROUP_BALLOT_DWORDS`

- line: 45
- snippet: `#define _THREADING_GROUP_BALLOT_DWORDS ((THREADING_BLOCK_SIZE + 31u) / 32u)`

<a id="st-wave-l49"></a>
### Struct: `Wave`

- line: 49
- snippet: `struct Wave`

<a id="mc-declare-api-for-type-l63"></a>
### Macro: `DECLARE_API_FOR_TYPE`

- line: 63
- snippet: `#define DECLARE_API_FOR_TYPE(TYPE) \`

<a id="st-groupballot-l95"></a>
### Struct: `GroupBallot`

- line: 95
- snippet: `struct GroupBallot`

<a id="fn-countbits-l99"></a>
### Function: `CountBits`

- line: 99
- snippet: `uint CountBits()`

<a id="st-group-l113"></a>
### Struct: `Group`

- line: 113
- snippet: `struct Group`

<a id="fn-getwave-l119"></a>
### Function: `GetWave`

- line: 119
- snippet: `Wave GetWave()`

<a id="fn-remaplaneto8x16-l151"></a>
### Function: `RemapLaneTo8x16`

- line: 151
- snippet: `uint2 RemapLaneTo8x16()`

<a id="mc-declare-api-for-type-group-l160"></a>
### Macro: `DECLARE_API_FOR_TYPE_GROUP`

- line: 160
- snippet: `#define DECLARE_API_FOR_TYPE_GROUP(TYPE) \`

## Code

```hlsl
#ifndef THREADING
#define THREADING

///
/// Compute Shader Threading Utilities
///
/// This file is intended to provide a portable implementation of the wave-level operations in DirectX Shader Model 6.0.
///
/// The functions in this file will automatically resolve to native intrinsics when possible.
/// A fallback groupshared memory implementation is used when native support is not available.
///
/// Usage:
///
/// To use this file, define all required preprocessor symbols and then include this file in your compute shader.
///
/// Required Preprocessor Symbols:
///
/// THREADING_BLOCK_SIZE
/// - The size of the compute shader's flattened thread group size
///
/// Optional Preprocessor Symbols:
///
/// THREADING_WAVE_SIZE
/// - The size of a wave within the compute shader
/// - This symbol MUST be defined when authoring shader code that requires a specific wave size for correctness!
///
/// THREADING_FORCE_WAVE_EMULATION
/// - If defined, forces usage of the fallback groupshared memory implementation
///

#include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"

#ifndef THREADING_BLOCK_SIZE
#error THREADING_BLOCK_SIZE must be defined as the flattened thread group size.
#endif

// The emulation path is automatically enabled when we're running on hardware that doesn't meet minimum requirements.
//
// In order to use the non-emulated path, the current device must have native support for wave-level operations.
// If THREADING_WAVE_SIZE is provided, then the device's wave size must also match the size specified by THREADING_WAVE_SIZE.
//
// The emulation path can also be forced on via the THREADING_FORCE_WAVE_EMULATION preprocessor symbol for debug/testing purposes.
#define _THREADING_IS_HW_SUPPORTED (defined(UNITY_HW_SUPPORTS_WAVE) && (!defined(THREADING_WAVE_SIZE) || (defined(UNITY_HW_WAVE_SIZE) && (UNITY_HW_WAVE_SIZE == THREADING_WAVE_SIZE))))
#define _THREADING_ENABLE_WAVE_EMULATION (!_THREADING_IS_HW_SUPPORTED || defined(THREADING_FORCE_WAVE_EMULATION))
#define _THREADING_GROUP_BALLOT_DWORDS ((THREADING_BLOCK_SIZE + 31u) / 32u)

namespace Threading
{
    struct Wave
    {
        // Unfortunately 'private' is a reserved keyword in HLSL.
        uint indexG;
        uint indexW;
#if _THREADING_ENABLE_WAVE_EMULATION
        uint indexL;
        uint offset; // Per-wave offset into LDS scratch space.
#endif

        uint GetIndex();

        void Init(uint groupIndex);

        #define DECLARE_API_FOR_TYPE(TYPE) \
            bool AllEqual(TYPE v); \
            TYPE Product(TYPE v); \
            TYPE Sum(TYPE v); \
            TYPE Max(TYPE v); \
            TYPE Min(TYPE v); \
            TYPE InclusivePrefixSum(TYPE v); \
            TYPE InclusivePrefixProduct(TYPE v); \
            TYPE PrefixSum(TYPE v); \
            TYPE PrefixProduct(TYPE v); \
            TYPE ReadLaneAt(TYPE v, uint i); \
            TYPE ReadLaneFirst(TYPE v); \

        // Currently just support scalars.
        DECLARE_API_FOR_TYPE(uint)
        DECLARE_API_FOR_TYPE(int)
        DECLARE_API_FOR_TYPE(float)

        // The following intrinsics need only be declared once.
        uint  GetLaneCount();
        uint  GetLaneIndex();
        bool  IsFirstLane();
        bool  AllTrue(bool v);
        bool  AnyTrue(bool v);
        uint4 Ballot(bool v);
        uint  CountBits(bool v);
        uint  PrefixCountBits(bool v);
        uint  And(uint v);
        uint  Or(uint v);
        uint  Xor(uint v);
    };

    struct GroupBallot
    {
        uint dwords[_THREADING_GROUP_BALLOT_DWORDS];

        uint CountBits()
        {
            uint result = 0;

            [unroll]
            for (uint dwordIndex = 0; dwordIndex < _THREADING_GROUP_BALLOT_DWORDS; ++dwordIndex)
            {
                result += countbits(dwords[dwordIndex]);
            }

            return result;
        }
    };

    struct Group
    {
        uint  groupIndex  : SV_GroupIndex;
        uint3 groupID     : SV_GroupID;
        uint3 dispatchID  : SV_DispatchThreadID;

        Wave GetWave()
        {
            Wave wave;
            {
                wave = (Wave)0;
                wave.Init(groupIndex);
            }
            return wave;
        }

        // Lane remap which is safe for both portability (different wave sizes up to 128) and for 2D wave reductions.
        //  6543210
        //  =======
        //  ..xx..x
        //  yy..yy.
        // Details,
        //  LANE TO 8x16 MAPPING
        //  ====================
        //  00 01 08 09 10 11 18 19
        //  02 03 0a 0b 12 13 1a 1b
        //  04 05 0c 0d 14 15 1c 1d
        //  06 07 0e 0f 16 17 1e 1f
        //  20 21 28 29 30 31 38 39
        //  22 23 2a 2b 32 33 3a 3b
        //  24 25 2c 2d 34 35 3c 3d
        //  26 27 2e 2f 36 37 3e 3f
        //  .......................
        //  ... repeat the 8x8 ....
        //  .... pattern, but .....
        //  .... for 40 to 7f .....
        //  .......................
        // NOTE: This function is only intended to be used with one dimensional thread groups
        uint2 RemapLaneTo8x16()
        {
            // Note the BFIs used for MSBs have "strange offsets" due to leaving space for the LSB bits replaced in the BFI.
            return uint2(BitFieldInsert(1u, groupIndex, BitFieldExtract(groupIndex, 2u, 3u)),
                BitFieldInsert(3u, BitFieldExtract(groupIndex, 1u, 2u), BitFieldExtract(groupIndex, 3u, 4u)));
        }

        uint GetWaveCount();

        #define DECLARE_API_FOR_TYPE_GROUP(TYPE) \
            bool AllEqual(TYPE v); \
            TYPE Product(TYPE v); \
            TYPE Sum(TYPE v); \
            TYPE Max(TYPE v); \
            TYPE Min(TYPE v); \
            TYPE InclusivePrefixSum(TYPE v); \
            TYPE InclusivePrefixProduct(TYPE v); \
            TYPE PrefixSum(TYPE v); \
            TYPE PrefixProduct(TYPE v); \
            TYPE ReadThreadAt(TYPE v, uint i); \
            TYPE ReadThreadFirst(TYPE v); \
            TYPE ReadThreadShuffle(TYPE v, uint i); \

        // Currently just support scalars.
        DECLARE_API_FOR_TYPE_GROUP(uint)
        DECLARE_API_FOR_TYPE_GROUP(int)
        DECLARE_API_FOR_TYPE_GROUP(float)

        // The following intrinsics need only be declared once.
        uint  GetThreadCount();
        uint  GetThreadIndex();
        bool  IsFirstThread();
        bool  AllTrue(bool v);
        bool  AnyTrue(bool v);
        GroupBallot Ballot(bool v);
        uint  CountBits(bool v);
        uint  PrefixCountBits(bool v);
        uint  And(uint v);
        uint  Or(uint v);
        uint  Xor(uint v);
    };
}

#if _THREADING_ENABLE_WAVE_EMULATION
    #include "ThreadingEmuImpl.hlsl"
#else
    #include "ThreadingSM6Impl.hlsl"
#endif

#endif
```
