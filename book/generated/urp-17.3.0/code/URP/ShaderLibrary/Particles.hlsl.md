---
title: "(Shader Code Viewer) <URP>/ShaderLibrary/Particles.hlsl"
description: "urp-17.3.0 기반 읽기 전용 Shader Code Viewer (정적 인덱스)"
---

# Shader Code Viewer: `<URP>/ShaderLibrary/Particles.hlsl`

- 생성일: 2026-02-19
- URP 버전: "17.3.0"
- Core 버전: ""
- 라인 수: 238
- 파일 인덱스: [code/index.md](../../index.md)
- 함수 인덱스: [symbols/functions.md](../../../symbols/functions.md)
- 구조체 인덱스: [symbols/structs.md](../../../symbols/structs.md)
- 매크로 인덱스: [symbols/macros.md](../../../symbols/macros.md)
- Lit 키 심볼 xref: [xref/lit-key-symbols.md](../../../xref/lit-key-symbols.md)

## Symbol Index

| Kind | Name | Line | Jump |
|---|---|---:|---|
| Macro | `UNIVERSAL_PARTICLES_INCLUDED` | 2 | [go](#mc-universal-particles-included-l2) |
| Struct | `ParticleParams` | 13 | [go](#st-particleparams-l13) |
| Function | `InitParticleParams` | 23 | [go](#fn-initparticleparams-l23) |
| Macro | `ALBEDO_MUL` | 49 | [go](#mc-albedo-mul-l49) |
| Macro | `ALBEDO_MUL` | 51 | [go](#mc-albedo-mul-l51) |
| Macro | `SOFT_PARTICLE_MUL_ALBEDO` | 55 | [go](#mc-soft-particle-mul-albedo-l55) |
| Macro | `SOFT_PARTICLE_MUL_ALBEDO` | 57 | [go](#mc-soft-particle-mul-albedo-l57) |
| Macro | `SOFT_PARTICLE_MUL_ALBEDO` | 59 | [go](#mc-soft-particle-mul-albedo-l59) |
| Function | `MixParticleColor` | 63 | [go](#fn-mixparticlecolor-l63) |
| Function | `SoftParticles` | 87 | [go](#fn-softparticles-l87) |
| Function | `SoftParticles` | 104 | [go](#fn-softparticles-l104) |
| Function | `CameraFade` | 121 | [go](#fn-camerafade-l121) |
| Function | `AlphaModulateAndPremultiply` | 127 | [go](#fn-alphamodulateandpremultiply-l127) |
| Function | `Distortion` | 138 | [go](#fn-distortion-l138) |
| Function | `BlendTexture` | 147 | [go](#fn-blendtexture-l147) |
| Function | `SampleNormalTS` | 158 | [go](#fn-samplenormalts-l158) |
| Function | `GetParticleColor` | 172 | [go](#fn-getparticlecolor-l172) |
| Function | `GetParticleTexcoords` | 184 | [go](#fn-getparticletexcoords-l184) |
| Function | `GetParticleTexcoords` | 232 | [go](#fn-getparticletexcoords-l232) |

## Shader Code Viewer

<a id="code"></a>
<div data-shader-viewer-root data-viewer-version="urp-17.3.0" data-file-id="&lt;URP&gt;/ShaderLibrary/Particles.hlsl" data-route-path="/generated/urp-17.3.0/code/URP/ShaderLibrary/Particles.hlsl" class="shader-code-viewer-root"></div>

> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.

<div class="shader-viewer-legacy-anchors" aria-hidden="true">
<a id="mc-universal-particles-included-l2"></a>
<a id="st-particleparams-l13"></a>
<a id="fn-initparticleparams-l23"></a>
<a id="mc-albedo-mul-l49"></a>
<a id="mc-albedo-mul-l51"></a>
<a id="mc-soft-particle-mul-albedo-l55"></a>
<a id="mc-soft-particle-mul-albedo-l57"></a>
<a id="mc-soft-particle-mul-albedo-l59"></a>
<a id="fn-mixparticlecolor-l63"></a>
<a id="fn-softparticles-l87"></a>
<a id="fn-softparticles-l104"></a>
<a id="fn-camerafade-l121"></a>
<a id="fn-alphamodulateandpremultiply-l127"></a>
<a id="fn-distortion-l138"></a>
<a id="fn-blendtexture-l147"></a>
<a id="fn-samplenormalts-l158"></a>
<a id="fn-getparticlecolor-l172"></a>
<a id="fn-getparticletexcoords-l184"></a>
<a id="fn-getparticletexcoords-l232"></a>
</div>
