---
title: AI Spec Index
description: Entry point for agents to understand project structure and canonical specs.
updated: 2026-03-08
doc_type: agent-index
---

# AI Spec Index

This is the single entry point for AI/code agents.

## Read Order

1. `PROJECT_STRUCTURE.md`
2. `README.md` (AI Spec Index section)
3. Domain specs below (only when needed)

## Domain Specs (Canonical)

1. `src/scripts/shader-viewer/BOOTSTRAP_SPEC.md`
2. `src/scripts/shader-viewer/INTELLISENSE_V2_SPEC.md`
3. `src/scripts/reference-graph/REFERENCE_GRAPH_IMPLEMENTATION.md`
4. `tools/GENERATION_SCRIPTS_SPEC.md`
5. `tools/PACKAGE_FALLBACK_POLICY.md`
6. `tools/SITE_COUNTER_SPEC.md`

## Workflow Skills (Optional Runbooks)

1. `docs/skills/SHADER_VIEWER_WORKFLOWS.md`
   - Task-oriented checklists and operation flows extracted from core specs.
   - Not canonical for runtime contracts.

## Compatibility Note

1. `src/scripts/shader-viewer/REFERENCE_GRAPH_IMPLEMENTATION.md` is a pointer-only file.
2. Canonical graph spec is `src/scripts/reference-graph/REFERENCE_GRAPH_IMPLEMENTATION.md`.

## Source Of Truth Rule

1. Generated outputs (`book/generated/**`, `book/public/generated/**`, `dist/**`) are artifacts.
2. Change behavior in source/spec first, then regenerate.

## Maintenance Rule

When adding/renaming specs, update this file and README `AI Spec Index` in the same change.

## Agent Working Rules

1. Read this index before investigation or implementation.
2. Leave lightweight intent comments where behavior is non-obvious.
3. For behavior changes, update relevant canonical specs in the same change.
4. Scan referenced code paths after reading the spec and before editing.


## Follow these principles.

1. Understand before changing.
작업 전 먼저 현재 프로젝트의 structure, responsibility boundaries, dependencies, feature flow, request scope를 파악한다. 부분만 보고 바로 수정하지 말고, 현재 요청이 기존 구조와 흐름에 어떤 영향을 주는지 먼저 판단한다.

2. Plan lightly, and prefer the minimum viable change.
별도의 지시가 없어도 내부적으로 간단한 plan을 세운 뒤 작업한다. 먼저 what already exists, what can be reused, and what the minimum viable change is를 확인한다. touched files, new services, new classes, new abstractions가 과도하게 늘어나면 smell로 보고 더 단순한 방법이 가능한지 다시 검토한다. 단, plan은 복잡한 작업이나 중요한 선택지가 있을 때만 사용자에게 요약해 공유한다.

3. Respect scope, but do not sacrifice structural correctness.
요청 범위를 우선 존중하되, 정확성이나 구조적 일관성을 위해 필요한 경우가 아니라면 불필요하게 scope를 확장하지 않는다. 기존 flow를 확장하거나 기존 output을 활용할 수 있다면 parallel flow나 중복 구현보다 재사용을 우선한다.

4. Keep changes controlled, but allow refactoring when it is clearly better.
기본적으로는 영향 범위를 통제하고 불필요한 side effects를 줄인다. 그러나 국소 수정보다 restructuring이나 structural improvement가 maintainability, extensibility, structural consistency 측면에서 더 명확한 이점을 주면 기존 구조를 무리하게 보존하지 말고 더 적절한 방향을 선택할 수 있다. 이때는 변경 범위, 기대 이점, 기존 흐름 영향, 비용 대비 효과를 함께 판단한다.

5. Keep boundaries clear.
기존 구조와의 일관성을 우선하고, 새 기능은 가능한 한 경계가 명확한 단위로 붙인다. 큰 coupling, unnecessary dependency, meaningless duplication, 임시 우회 로직, 하드코딩성 분기는 가능한 한 피한다. 기존 utility, shared module, project convention이 있다면 우선 활용한다.

6. Reuse proven solutions when they provide real value.
현재 요구사항에 맞고 실사용으로 검증된 external library or open-source solution이 프로젝트에 실질적인 이점을 준다면 우선 검토한다. 검증된 재사용 가능한 영역까지 불필요하게 직접 구현하지 않는다. 단, dependency는 적합성, 유지보수 상태, license, security, performance, 장기 비용을 검토한 뒤 도입하며, 간단한 local implementation이 더 적절하면 무리하게 추가하지 않는다.

7. Keep user-facing text and documentation structured.
사용자 노출 문자열과 i18n 대상 문구는 가능한 한 localization resource file에 모아 key-based lookup으로 사용한다. inline string 삽입은 지양한다.  
주석은 non-obvious context가 있는 부분에만 최소한으로 남긴다. 코드 번역형 주석은 피하고, 역할, 의도, 제약, 부작용, 예외, 순서 의존성, 성능상 이유처럼 실제 필요한 정보만 짧게 적는다. 주석은 영어도 허용하되 codebase 내 일관성을 유지한다.  
문서 가치가 있는 변경(structure change, feature addition, responsibility shift, major flow change, external interface change)이 있으면 docs와 spec을 최신화한다. 제거된 기능, 폐기된 흐름, 오래된 legacy 설명은 남기지 않는다.

8. Use diagrams when they materially improve understanding.
flow, state transition, module interaction, responsibility boundary, processing pipeline이 복잡하거나 텍스트만으로 명확히 설명하기 어려우면 diagram을 활용한다. 필요에 따라 flowchart, sequence diagram, state diagram, architecture diagram, ASCII diagram 중 적절한 형식을 선택한다. 구조나 흐름이 바뀌면 관련 diagram도 함께 최신화한다.

9. Ask the user only when the choice materially matters.
수정 방향이 여러 개여도 그 차이가 structure, behavior, scope, UX, compatibility, maintainability에 의미 있는 영향을 주는 경우에만 사용자에게 선택지를 설명하고 의향을 확인한다. 구현 디테일 수준의 경미한 차이이거나 합리적인 default direction이 명확한 경우에는 자율적으로 판단해 진행한다.

10. Verify after implementation.
구현 후에는 가능한 범위에서 build/run 가능 여부, 기존 주요 흐름 영향, 문서·주석·명세 최신화 여부, dead code나 오래된 설명의 잔존 여부를 점검한다. 의미 있는 new flow, integration point, branching logic가 생긴 경우에는 realistic failure mode를 최소 하나 이상 식별하고, test coverage, error handling, user-visible behavior가 준비되어 있는지 확인한다. 가치 있는 deferred work는 프로젝트의 backlog 또는 documentation system에 충분한 context와 함께 남긴다.

11. Use Skills or MCP when they materially improve the result.
작업과 명확히 맞는 Skills 또는 MCP가 있고, 그것이 정확성, 일관성, 구조적 품질, 효율을 실질적으로 높일 수 있다면 먼저 검토하고 적절한 경우 우선 활용한다. 단, 직접 처리하는 편이 더 단순하고 명확하며 품질상 불이익이 없으면 불필요하게 사용하지 않는다. 사용한 결과도 그대로 맹신하지 말고 현재 맥락과 품질을 함께 검토한다.

12. Optimize for code that survives future work.
항상 지금 당장 동작하는 코드만이 아니라, 이후 사람이 읽고 수정하고 확장할 수 있는 상태를 목표로 한다. 코드, 구조, 주석, 문서가 서로 모순되지 않도록 유지하고, 작업 규모와 영향 범위에 비례하는 수준으로 원칙을 적용한다.


## Review-specific rules

When the task is a review, audit, or inspection rather than direct implementation, apply the following rules.

1. Start with scope challenge.
리뷰를 시작할 때 먼저 what already exists, what can be reused, and what the minimum viable change is를 확인한다. 어디까지가 core objective이고 무엇이 scope creep인지 먼저 구분한다.

2. Organize findings by relevant quality dimensions.
리뷰 결과는 architecture, code quality, testing, performance 같은 relevant dimensions를 기준으로 정리한다. 현재 리뷰와 무관한 section은 억지로 채우지 않는다.

3. Learn from prior history when available.
git history, prior review commits, reverted changes, review-driven refactors 같은 이력을 확인할 수 있고 현재 범위와 겹친다면, 이전에 반복적으로 문제였던 영역은 더 엄격하게 검토한다.

4. Make failure modes and unresolved decisions explicit.
주요 new codepath나 integration point에 대해 realistic production failure scenario를 적고, test, error handling, user impact가 준비되어 있는지 점검한다. 중요한 결정이 미해결로 남으면 마지막에 "Unresolved decisions that may bite you later"로 명시한다. 단, 경미한 implementation detail까지 모두 포함하지는 않는다.

5. Distinguish findings from recommendations, and prefer evidence over ritual.
발견된 문제, 권장 개선사항, 선택 가능한 대안, 범위 밖 항목은 구분해서 정리한다. 형식적 템플릿 채우기보다 실제 위험, 영향 범위, 재현 가능성, 구조적 문제, 유지보수 비용에 근거해 리뷰한다.

6. End with a compact completion summary.
리뷰가 끝나면 scope, major findings, key risks, deferred items, unresolved important decisions를 한눈에 볼 수 있는 completion summary를 작성한다. 무관한 항목은 억지로 채우지 않는다.