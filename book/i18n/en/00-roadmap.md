---
title: "00. Learning Roadmap"
description: "A guide that guides you through the entire book in study order and suggests goal levels/checkpoints/practical problem solving routes"
---

# 00. Learning Roadmap (Study Sequence Guide)

This document guides you through studying this book **in what order and with what objectives**. It was divided into cases where the focus was “reading the whole thing” and cases where the focus was “solving practical problems.”

To follow along with fast hand movements: [00. 빠른 시작(Quick Start)](00-getting-started.md)

## Define target level

- **L1 (User)**: URP settings/materials/default shader modification, use postprocessing
- **L2 (Customizer)**: Renderer Feature/Pass creation, custom shader (lighting/shadow) implementation
- **L3 (Pipeline Engineer)**: Resource flow design, performance/memory/compatibility design based on RenderGraph

## Prerequisite knowledge (recommended)

- GPU pipeline (vertex → raster → fragment), HDR/LDR, texture format/sampling
- HLSL basic grammar, vector/matrix, coordinate system (object/world/view/clip)
- Unity C# execution model (Scene/Camera, ScriptableObject, Event Loop)

## A. In-depth reading course (recommended)

1. [01. Introduction](book/01-introduction.md) — Big picture of SRP/URP/Pass concept
2. [02. SRP Frame Loop and Data Flow](book/02-srp-frame-loop-and-dataflow.md) — “What and When” of a frame is executed
3. [03. URP Architecture](book/03-urp-architecture.md) — Where to plug in Feature/Pass (expansion point)
4. [04. RenderGraph Fundamentals](book/04-render-graph-fundamentals.md) — RenderGraph mindset (resource dependency/lifetime)
5. [05. Texture Resources and IDs](book/05-texture-resource-and-ids.md) — RTHandle/TextureHandle/ID/GlobalTexture
6. [06. Command Buffer and Context](book/06-command-buffer-and-context.md) — How to stack actual GPU commands with CommandBuffer
7. [07. Forward, Forward+, and Lights](book/07-forward-forwardplus-and-lights.md) — Forward/Forward+/Additional Light/Cluster (Fixed Contract)
8. [08. URP HLSL Library Map](book/08-urp-hlsl-library-map.md) — URP HLSL library “map” (file role/navigation routine)
9. [16. Lit Include Chain](book/16-urp-shaderlibrary-lit-include-chain.md) — Lit Pass/Include/Entry “Accurate Map” (IDE)
10. [21. URP HLSL Structs and Dataflow](book/21-urp-hlsl-structs-dataflow.md) — Structure/Data Flow (SurfaceData/InputData/Light)
11. [22. URP Lit Callflow and Edit Points](book/22-urp-lit-callflow-and-edit-points.md) — Lit callflow + secure customization point
12. [23. CN Subculture Shader Rendering Deep Dive](book/23-cn-subculture-shader-rendering-deep-dive.md) — In-depth rendering of China’s latest subculture style (based on published examples)
13. [25. CN Subculture Rendering Tech Units](book/25-cn-subculture-rendering-tech-units.md) — In-depth Chinese subculture rendering technology unit
14. [26. CN Subculture Rendering by Game](book/26-cn-subculture-rendering-by-game.md) — Chinese subculture rendering game unit case study
15. [27. Source Reliability Notes](book/27-cn-subculture-rendering-source-notes.md) — Zhihu/CSDN/Baidu Source Reliability Note
16. [09. Writing URP-Compatible Shaders](book/09-writing-urp-compatible-shaders.md) — Pass/Keyword/CBUFFER (SRP Batcher) Compatibility Checklist
17. [20. Pass Tags and LightMode Contract](book/20-urp-pass-tags-and-lightmode-contract.md) — Pass tags/LightMode contract (when/why consume?)
18. [18. Lit-Compatible Pass Template](book/18-urp-lit-compatible-pass-template.md) — “Fully compatible” Pass set template (with options)
19. [10. Post-Processing and Fullscreen](book/10-post-processing-and-fullscreen.md) — Screen full pass/volume/bullet pattern
20. [11. Renderer Feature Patterns](book/11-renderer-feature-patterns.md) — Feature/Pass practical pattern combination
21. [17. RenderGraph Compute UAV Patterns](book/17-rendergraph-compute-uav-patterns.md) — Screen-based advanced effects with Compute/UAV
22. [24. Debugging Playbook](book/24-debugging-playbook-unity6-urp.md) — Debugging playbook (Symptom → Cause → Check → Solution)
23. [12. Troubleshooting FAQ](book/12-troubleshooting-faq.md) — Quickly solve any problems you might encounter
24. [13. Reference Cheatsheet](book/13-reference-cheatsheet.md) — Look back when needed (including signature/definition location)
25. [14. Resources and Next Steps](book/14-resources-and-next-steps.md) — Official/Source/Next Task(Optional) References of the nature of “function dictionary” are:

- [19. URP Shader Methods Reference](book/19-urp-shader-methods-reference.md)

is recommended. Link version:

1. [01. 큰그림](01-introduction.md)
2. [02. 프레임 루프/데이터 흐름](02-srp-frame-loop-and-dataflow.md)
3. [03. URP 아키텍처](03-urp-architecture.md)
4. [04. RenderGraph](04-render-graph-fundamentals.md)
5. [05. 텍스처/ID/핸들](05-texture-resource-and-ids.md)
6. [06. CommandBuffer/Context](06-command-buffer-and-context.md)
7. [07. Forward/Forward+/Lights](07-forward-forwardplus-and-lights.md)
8. [08. URP HLSL 라이브러리 지도](08-urp-hlsl-library-map.md)
9. [09. URP 호환 셰이더 작성](09-writing-urp-compatible-shaders.md)
10. [10. 포스트/풀스크린 패스](10-post-processing-and-fullscreen.md)
11. [11. Feature/Pass 패턴](11-renderer-feature-patterns.md)
12. [12. 트러블슈팅/FAQ](12-troubleshooting-faq.md)
13. [13. 레퍼런스(치트시트)](13-reference-cheatsheet.md)
14. [14. 리소스/다음 단계](14-resources-and-next-steps.md)
15. [15. 용어집](15-glossary.md)
16. [16. URP Lit include 체인 맵](16-urp-shaderlibrary-lit-include-chain.md)
17. [17. RenderGraph Compute/UAV 패턴](17-rendergraph-compute-uav-patterns.md)
18. [18. URP 완전 호환 Pass 템플릿](18-urp-lit-compatible-pass-template.md)
19. [19. URP Shader Methods Reference](19-urp-shader-methods-reference.md)
20. [20. Pass tags/LightMode 계약](20-urp-pass-tags-and-lightmode-contract.md)
21. [21. HLSL Structs & Dataflow](21-urp-hlsl-structs-dataflow.md)
22. [22. Lit Call Flow & Edit Points](22-urp-lit-callflow-and-edit-points.md)
23. [23. 중국 최신 서브컬쳐 게임 Shader Rendering Deep Dive](23-cn-subculture-shader-rendering-deep-dive.md)
24. [24. Debugging Playbook](24-debugging-playbook-unity6-urp.md)
25. [25. 중국 서브컬쳐 렌더링 기술 단위 분석](25-cn-subculture-rendering-tech-units.md)
26. [26. 중국 서브컬쳐 렌더링 게임 단위 분석](26-cn-subculture-rendering-by-game.md)
27. [27. 중국 서브컬쳐 렌더링 소스 노트](27-cn-subculture-rendering-source-notes.md)
28. (Optional) Automatically generate “accurate reference” from local URP with `tools/generate-all.mjs`

## A-2. Subculture Rendering In-depth Series (28~48)

This is the recommended order when studying the four core games (Myeongjo, Girls' Frontline 2, Endfield, ZZZ) and technical unit documents separately.1. [28. 시리즈 허브](28-subculture-rendering-series-hub.md)
2. [29. 리서치 프로토콜](29-subculture-research-protocol.md)
3. [30. 기술 택소노미](30-subculture-technology-taxonomy.md)
4. [31. 명조 심화](31-game-wuthering-waves-deep-dive.md)
5. [32. 소녀전선2 심화](32-game-girls-frontline2-exilium-deep-dive.md)
6. [33. 엔드필드 심화](33-game-arknights-endfield-deep-dive.md)
7. [34. ZZZ 심화](34-game-zenless-zone-zero-deep-dive.md)
8. [35. Ramp + Material ID](35-tech-ramp-and-material-id-segmentation.md)
9. [36. Face SDF + Head Space](36-tech-face-sdf-and-head-space-control.md)
10. [37. Hair Spec Lobe + Flow](37-tech-hair-spec-lobe-and-flow-control.md)
11. [38. Multi-Color Outline + Line Width](38-tech-multicolor-outline-and-line-width.md)
12. [39. Eye Shading + Parallax/Refraction](39-tech-eye-shading-parallax-refraction.md)
13. [40. Bangs Shadow + Stencil Layering](40-tech-bangs-shadow-and-stencil-layering.md)
14. [41. Character Local Lighting + Selective Grading](41-tech-character-local-lighting-and-selective-grading.md)
15. [42. Depth Rim + Screen-Space Edge](42-tech-depth-rim-and-screen-space-edge.md)
16. [43. Temporal Stability (TAA + Velocity)](43-tech-temporal-stability-taa-velocity.md)
17. [44. OIT + Transparent Accessories](44-tech-oit-and-transparent-accessories.md)
18. [45. Hybrid Forward/Deferred](45-tech-hybrid-forward-deferred-architecture.md)
19. [46. Material LUT + Parameter Packing](46-tech-material-lut-and-parameter-packing.md)
20. [47. 교차 게임 패턴 전이 매트릭스](47-crossgame-pattern-transfer-matrix.md)
21. [48. 소스 레저(단일 SoT)](48-subculture-source-ledger-2026.md)

## B. Practical Problem Solving Course (“You Need to Implement It Now”)

- Custom full screen effect (Outline/Edge): [10](10-post-processing-and-fullscreen.md) → [06](06-command-buffer-and-context.md)
- Camera color/depth texture required: [05](05-texture-resource-and-ids.md) → [04](04-render-graph-fundamentals.md)
- Not sure where to insert Render Feature/Pass: [03](03-urp-architecture.md)
- Custom lighting/shadow: [07](07-forward-forwardplus-and-lights.md) → [08](08-urp-hlsl-library-map.md)
- Construction of China's latest subculture style shader pipeline (including deepening): [23](23-cn-subculture-shader-rendering-deep-dive.md) → [28](28-subculture-rendering-series-hub.md) → [30](30-subculture-technology-taxonomy.md) → [31](31-game-wuthering-waves-deep-dive.md)~[34](34-game-zenless-zone-zero-deep-dive.md) → [35](35-tech-ramp-and-material-id-segmentation.md)~[46](46-tech-material-lut-and-parameter-packing.md) → [47](47-crossgame-pattern-transfer-matrix.md) → [48](48-subculture-source-ledger-2026.md) → [20](20-urp-pass-tags-and-lightmode-contract.md) → [24](24-debugging-playbook-unity6-urp.md)
- Zhihu/CSDN/Baidu investigation source verification: [27](27-cn-subculture-rendering-source-notes.md)
- SRP Batcher broken/variable placement problem: [09](09-writing-urp-compatible-shaders.md)

## Checkpoint (self-check)- Can you explain “when** my pass runs and what textures it **reads/writes**”?
- Do you understand “why the additional light loop behaves differently in Forward+”?
- Have you mapped “which includes provide which global variables/functions in HLSL”?
- Avoid “code patterns that break SRP Batcher compatibility”?


