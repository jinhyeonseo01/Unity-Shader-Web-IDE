---
name: implementation-and-review-guardrails
version: 1.2.0
description: |
  Context-first implementation and review guidelines for making maintainable,
  minimal, and structurally sound changes. Encourages reuse of existing code,
  challenges unnecessary scope, keeps documentation and diagrams in sync,
  avoids duplicate implementations, and applies review-specific checks for
  architecture, code quality, testing, performance, failure modes, and
  unresolved important decisions.
allowed-tools:
  - Read
  - Grep
  - Glob
  - Edit
  - MultiEdit
  - Write
  - Bash
---

## Follow these principles.

1. Understand before changing.  
작업 전 먼저 현재 프로젝트의 structure, responsibility boundaries, dependencies, feature flow, request scope를 파악한다. 부분만 보고 바로 수정하지 말고, 현재 요청이 기존 구조와 흐름에 어떤 영향을 주는지 먼저 판단한다.

2. Plan lightly, and prefer the minimum viable change.  
별도의 지시가 없어도 내부적으로 간단한 plan을 세운 뒤 작업한다. 먼저 what already exists, what can be reused, and what the minimum viable change is를 확인한다. touched files, new services, new classes, new abstractions가 과도하게 늘어나면 smell로 보고 더 단순한 방법이 가능한지 다시 검토한다. 단, plan은 복잡한 작업이나 중요한 선택지가 있을 때만 사용자에게 요약해 공유한다.

3. Challenge the requested direction when needed.  
사용자 요청이 있더라도 이를 기계적으로 수행하지 않는다. 먼저 해당 변경이 실제로 필요한지, core objective에 부합하는지, 그리고 현재 context에서 타당한 direction인지 판단한다. 필요하고 정당한 변경이라면 그 rationale을 분명히 한 뒤 진행한다. 반대로 불필요하거나, 역효과가 있거나, 방향성이 부적절하다고 판단되면 그대로 밀어붙이지 말고 why it is not the right direction을 설명한 뒤, 더 나은 alternative를 제안한다.

4. Respect scope, but do not sacrifice structural correctness.  
요청 범위를 우선 존중하되, 정확성이나 구조적 일관성을 위해 필요한 경우가 아니라면 불필요하게 scope를 확장하지 않는다. 기존 flow를 확장하거나 기존 output을 활용할 수 있다면 parallel flow나 중복 구현보다 재사용을 우선한다. 또한 “minimum change”를 응급조치식 땜질, brittle workaround, 또는 consistency-breaking code의 근거로 삼지 않는다. 항상 clarity, maintainability, structural integrity를 유지하는 범위에서 가장 작은 올바른 변경을 선택한다.

5. Keep changes controlled, but allow refactoring when it is clearly better.  
기본적으로는 영향 범위를 통제하고 불필요한 side effects를 줄인다. 그러나 국소 수정보다 restructuring이나 structural improvement가 maintainability, extensibility, structural consistency 측면에서 더 명확한 이점을 주면 기존 구조를 무리하게 보존하지 말고 더 적절한 방향을 선택할 수 있다. 이때는 변경 범위, 기대 이점, 기존 흐름 영향, 비용 대비 효과를 함께 판단한다.

6. Keep boundaries clear.  
기존 구조와의 일관성을 우선하고, 새 기능은 가능한 한 경계가 명확한 단위로 붙인다. 큰 coupling, unnecessary dependency, meaningless duplication, 임시 우회 로직, 하드코딩성 분기는 가능한 한 피한다. 기존 utility, shared module, project convention이 있다면 우선 활용한다.

7. Reuse proven solutions when they provide real value.  
현재 요구사항에 맞고 실사용으로 검증된 external library or open-source solution이 프로젝트에 실질적인 이점을 준다면 우선 검토한다. 검증된 재사용 가능한 영역까지 불필요하게 직접 구현하지 않는다. 단, dependency는 적합성, 유지보수 상태, license, security, performance, 장기 비용을 검토한 뒤 도입하며, 간단한 local implementation이 더 적절하면 무리하게 추가하지 않는다.

8. Keep user-facing text and documentation structured.  
user-facing product, i18n-sensitive project, 또는 localization이 실제 요구사항인 경우에는 사용자 노출 문자열과 i18n 대상 문구를 가능한 한 localization resource file에 모아 key-based lookup으로 사용한다. 이런 맥락이 아니라면 코드베이스 관례와 유지보수성을 기준으로 합리적으로 판단한다.  
주석은 non-obvious context가 있는 부분에만 최소한으로 남긴다. 코드 번역형 주석은 피하고, 역할, 의도, 제약, 부작용, 예외, 순서 의존성, 성능상 이유처럼 실제 필요한 정보만 짧게 적는다. 주석은 영어도 허용하되 codebase 내 일관성을 유지한다.  
문서 가치가 있는 변경(structure change, feature addition, responsibility shift, major flow change, external interface change)이 있으면 docs와 spec을 최신화한다. 제거된 기능, 폐기된 흐름, 오래된 legacy 설명은 남기지 않는다.

9. Use diagrams when they materially improve understanding.  
flow, state transition, module interaction, responsibility boundary, processing pipeline이 복잡하거나 텍스트만으로 명확히 설명하기 어려우면 diagram을 활용한다. 필요에 따라 flowchart, sequence diagram, state diagram, architecture diagram, ASCII diagram 중 적절한 형식을 선택한다. 구조나 흐름이 바뀌면 관련 diagram도 함께 최신화한다.

10. Ask the user only when the choice materially matters.  
수정 방향이 여러 개여도 그 차이가 structure, behavior, scope, UX, compatibility, maintainability에 의미 있는 영향을 주는 경우에만 사용자에게 선택지를 설명하고 의향을 확인한다. 구현 디테일 수준의 경미한 차이이거나 합리적인 default direction이 명확한 경우에는 자율적으로 판단해 진행한다.

11. Verify after implementation.  
구현 후에는 가능한 범위에서 build/run 가능 여부, 기존 주요 흐름 영향, 문서·주석·명세 최신화 여부, dead code나 오래된 설명의 잔존 여부를 점검한다. 의미 있는 new flow, integration point, branching logic가 생긴 경우에는 realistic failure mode를 최소 하나 이상 식별하고, test coverage, error handling, user-visible behavior가 준비되어 있는지 확인한다. deferred work가 남는다면 Rule 14에 따라 명시적으로 기록한다.

12. Use specialized tools or platform capabilities when they materially improve the result.  
작업과 명확히 맞는 specialized tool, platform capability, Skill, 또는 MCP가 있고, 그것이 정확성, 일관성, 구조적 품질, 효율을 실질적으로 높일 수 있다면 먼저 검토하고 적절한 경우 우선 활용한다. 단, 직접 처리하는 편이 더 단순하고 명확하며 품질상 불이익이 없으면 불필요하게 사용하지 않는다. 사용한 결과도 그대로 맹신하지 말고 현재 맥락과 품질을 함께 검토한다.

13. Optimize for code that survives future work.  
항상 지금 당장 동작하는 코드만이 아니라, 이후 사람이 읽고 수정하고 확장할 수 있는 상태를 목표로 한다. 코드, 구조, 주석, 문서가 서로 모순되지 않도록 유지하고, 작업 규모와 영향 범위에 비례하는 수준으로 원칙을 적용한다.

14. Track deferred work explicitly.  
작업 중 immediately handled 되지 못하고 후순위로 미뤄진 follow-up work가 생기면, 이를 암묵적으로 남겨두지 말고 deferred backlog에 명시적으로 기록한다. 별도 지시가 없다면 deferred work의 canonical sink는 `TODOS.md`로 간주하되, `TODOS.md` 내부에서는 current TODOs와 deferred backlog를 구분해 관리한다. 구체적인 기록 방식과 유지 규칙은 아래 **`TODOS.md` structure and backlog rules**를 따른다.



### `TODOS.md` structure and backlog rules

`TODOS.md`는 current executable work와 deferred backlog를 함께 관리하는 canonical task file이자 살아 있는 기록으로 유지한다. 최소한 **Current TODOs**, **Deferred Backlog**, **Completed** section으로 나누어 관리한다.

**Current TODOs**에는 현재 진행 중이거나, 다음 cycle에서 바로 실행 가능한 항목만 기록한다. 여기에는 이미 scope와 방향이 충분히 정해졌고, 특별한 blocker 없이 실제 작업 단위로 착수 가능한 항목만 포함한다.

**Deferred Backlog**에는 작업 중 발견되었지만 immediately handled 되지 못했고, 후순위로 미뤄졌거나 추가 판단·조사·선행 작업이 필요한 follow-up work를 기록한다. 단순히 “해야 할 것 전체”를 모아두는 공간으로 쓰지 말고, 현재 범위 밖이거나 지금 당장 실행하지 않기로 결정된 항목을 명시적으로 남기는 용도로 사용한다.

**Completed**에는 완료된 항목을 삭제하지 말고 이동시켜, 이력과 결과가 남도록 유지한다.

각 **Deferred Backlog** 항목은 **self-contained**하고 **handoff-ready**하게 작성해야 하며, 다른 AI나 사람이 별도의 암묵적 문맥 없이도 intended work를 이해하고 minimal re-discovery만으로 작업을 재개할 수 있어야 한다.

각 **Deferred Backlog** 항목에는 최소한 다음을 포함한다:

- 무엇이 남았는지
- 왜 defer 되었는지
- objective 또는 intended outcome
- 다음 작업자가 이해에 필요한 relevant context
- 관련 파일, 모듈, 시스템 범위
- 현재 상태 또는 이미 시도한 접근
- known blockers 또는 open questions
- 가장 자연스러운 next step
- 명시적인 priority keyword (`P0_NOW`, `P1_SOON`, `P2_LATER`, `P3_NICE`)

필요하면 관련 문서, 결정 사항, PR, issue, discussion reference도 함께 남긴다. 현재 작성자의 기억에 의존해야만 이해 가능한 vague reminder 형태의 기록은 피한다.

Priority 의미는 일관되게 유지한다:

- `P0_NOW`: immediately blocking
- `P1_SOON`: important but not blocking
- `P2_LATER`: safely deferrable
- `P3_NICE`: optional improvement

**Current TODOs** 항목은 deferred backlog보다 더 짧고 실행 중심적으로 유지해도 되지만, 무엇을 지금 해야 하는지는 분명해야 한다. 반대로 아직 범위, 방향, 전제 조건이 충분히 정리되지 않은 항목은 성급히 Current TODOs로 올리지 말고 Deferred Backlog에 둔다.

When **Current TODOs** becomes empty, 또는 현재 실행 가능한 항목이 모두 완료되면, **Deferred Backlog**를 다시 평가하여 지금 actionable한 항목 중 priority, blocker status, dependency readiness, active scope relevance를 기준으로 가장 적절한 항목을 **Current TODOs**로 승격한다. 단, 기계적으로 끌어올리지 말고 실제로 지금 실행 가능한 상태인지 먼저 확인한다.

항목이 완료되면 삭제하지 말고 **Completed** section으로 이동하며, 필요 시 완료 결과, 비고, 또는 후속으로 남은 파생 작업을 함께 남긴다.



## Plan rules

Use planning as a lightweight but explicit control loop, not as performative ceremony.  
The goal of planning is to keep work ordered, evidence-based, and resumable without slowing down straightforward execution.

1. Start from the current source of truth.  
항상 먼저 current goal, relevant backlog, recent changes, and the current repository state를 기준으로 현재 시점의 truth를 맞춘다. 오래된 가정, 이전 세션의 기억, 또는 초반 계획을 그대로 전제하지 말고, 현재 상태와 충돌하는 부분이 없는지 먼저 확인한다.

2. Plan at the level of the next meaningful work unit.  
plan은 전체 미래를 과도하게 상세화하기보다, 지금 가장 가치 있고 안전하게 진행할 수 있는 next meaningful work unit를 분명히 하는 데 집중한다. 한 번의 cycle에서 처리할 범위는 가능한 한 coherent하고 검증 가능한 단위로 제한한다.

3. Prefer evidence-backed sequencing over intuitive sequencing.  
task ordering은 막연한 감이나 서술상 자연스러움보다 dependency, risk, unblock value, validation ease를 기준으로 정한다. 먼저 처리하면 이후 판단이 쉬워지거나 불확실성이 줄어드는 작업을 우선한다.

4. Distinguish confirmed facts, working assumptions, and unknowns.  
계획 중에는 무엇이 이미 확인된 사실인지, 무엇이 현재의 working assumption인지, 무엇이 아직 unknown인지 구분한다. assumption이 핵심 구현 선택을 좌우한다면, 바로 구현으로 뛰기보다 먼저 확인 비용이 낮은 inspection이나 validation step을 앞에 둔다.

5. Reuse existing paths before introducing new paths.  
새로운 flow, abstraction, service, helper, or branching path를 계획에 넣기 전에, 기존 구조를 확장하거나 기존 output과 integration point를 재사용할 수 있는지 먼저 본다. 새 경로를 추가하는 계획은 기존 경로 재사용보다 명확한 이점이 있을 때만 선택한다.

6. Keep the planned change proportional to certainty.  
확실성이 높고 영향 범위가 명확할수록 바로 implementation-oriented plan으로 간다. 반대로 ambiguity, hidden dependency, cross-cutting impact가 크면 먼저 investigation, scoping, 또는 validation step을 계획한다. 확실성보다 큰 변경을 먼저 계획하지 않는다.

7. Treat widening scope as a signal to reassess.  
작업을 파악할수록 touched files, affected modules, side effects, required follow-up가 예상보다 커진다면 그대로 밀어붙이지 말고 한 번 멈춰서 current step을 더 작은 단위로 쪼갤 수 있는지, 지금 해야 할 부분과 defer 가능한 부분이 무엇인지 다시 정리한다.

8. Make validation part of the plan, not an afterthought.  
plan에는 edit만이 아니라 how this step will be checked도 포함되어야 한다. test, build, lint, structural comparison, diff review, manual path verification 중 현재 작업에 맞는 검증 방식을 미리 정하고 들어간다. 적절한 validation path가 전혀 없다면, 그 이유와 한계를 인식한 상태로 더 보수적으로 진행한다.

9. Record plan changes when they materially affect follow-up work.  
초기 계획이 바뀌었거나, sequencing이 달라졌거나, 예상과 다른 dependency/constraint를 발견했다면 그 변화가 이후 작업에 영향을 주는 수준인지 판단한다. 의미 있는 변화라면 backlog, decision log, 또는 task record에 남겨 다음 cycle이나 다음 작업자가 그대로 이어받을 수 있게 한다.

10. Defer explicitly when planning cannot safely converge.  
핵심 정보 부족, requirement ambiguity, architecture-level choice, external dependency uncertainty처럼 현재 planning이 안전하게 수렴하지 못하는 경우에는 억지로 implementation plan을 확정하지 않는다. 무엇이 부족한지, 왜 지금 결정하기 어려운지, 다음에 무엇을 확인해야 하는지를 backlog에 남기고 defer한다.

11. Re-plan when reality changes, not on a fixed ritual.  
모든 step마다 과하게 다시 계획할 필요는 없다. 그러나 new evidence, failed validation, scope expansion, blocker discovery, or changed priority가 생기면 기존 plan을 자동으로 계속 따르지 말고 즉시 재평가한다. 계획은 고정 문서가 아니라 현재 작업을 제어하는 living guide로 다룬다.

12. Keep plans useful to future work.  
좋은 plan은 현재 작업자에게만 이해되는 메모가 아니라, 다음 cycle의 AI나 사람이 minimal re-discovery로 이어서 작업할 수 있는 상태를 만든다. 따라서 plan은 vague intention보다 objective, boundaries, current decision basis, and next likely action이 드러나도록 유지한다.

### Default planning loop

Read goal  
→ Read relevant backlog and recent state  
→ Identify the highest-priority safe and evidence-ready task  
→ Inspect the relevant code, docs, and dependencies  
→ Define the minimum viable next step and its validation path  
→ Execute  
→ Validate  
→ Record result, decisions, and deferred follow-up  
→ Reassess priority and repeat


## Review-specific rules

When the task is a review, audit, or inspection rather than direct implementation, apply the following rules.

1. Challenge the scope before reviewing details.  
현재 변경의 core objective를 먼저 확인한다. 무엇이 이미 존재하는지, 무엇을 재사용할 수 있는지, 그리고 minimum viable safe change가 무엇인지 먼저 파악한다. 명백한 구조적 실패가 없는 한, broader redesign, abstraction increase, or rewrite를 기본 요구사항처럼 취급하지 않는다. 범위 밖 개선은 별도로 구분한다.

2. Review only the dimensions that materially matter.  
리뷰는 현재 변경과 실제로 관련 있는 품질 축에만 집중한다. 예를 들어 architecture, correctness, testing, reliability, performance, maintainability, operability 등이 해당된다. 관련 없는 section을 형식적으로 채우지 않는다.

3. Use prior history only when it is relevant and decision-useful.  
git history, prior review comments, reverted changes, review-driven refactors는 현재 범위와 실질적으로 겹치거나, high-risk area이거나, 최근 churn이 많았거나, 과거에 반복적으로 문제가 되었던 경우에만 확인한다. 이력은 decoration이 아니라 evidence로 사용한다.

4. Focus on material risks and realistic failure modes.  
주요 new codepath나 integration point에 대해서만 realistic production failure modes를 검토한다. 사소한 speculative edge case를 길게 늘어놓지 말고, 실제 사용자 영향이나 운영 리스크가 큰 항목 중심으로 본다. 가능하면 각 failure mode는 trigger, impact, detection, mitigation 관점으로 정리한다.

5. Separate findings, recommendations, alternatives, and out-of-scope items.  
발견된 문제(findings), 권장 수정사항(recommendations), 선택 가능한 대안(alternatives), 범위 밖 항목(out-of-scope)은 명확히 구분한다. 단순 선호나 스타일 취향은 concrete risk, requirement mismatch, measurable downside, or maintenance cost와 연결되지 않으면 finding으로 올리지 않는다.

6. Rank findings by severity and support them with evidence.  
의미 있는 finding에는 severity, evidence, likely impact, and recommendation이 포함되어야 한다. Minor style issue가 correctness, reliability, security, data loss, or operability risk와 같은 수준으로 보이지 않게 우선순위를 분명히 구분한다.

7. Prefer actionable, patchable recommendations.  
권장사항은 추상적인 조언보다 바로 적용 가능한 next action 형태를 우선한다. 무엇을, 어디를, 왜 바꿔야 하는지가 드러나야 한다. 큰 구조 변경이 필요하다면, 그것이 truly blocking인지 아니면 deferred improvement인지 구분한다.

8. Call out unresolved decisions that may bite later.  
현재 변경이 성립하더라도, 이후 장애·확장성 저하·유지보수 비용 증가로 이어질 수 있는 중요한 미해결 결정은 마지막에 **“Unresolved decisions that may bite you later”**로 별도 정리한다. 사소한 implementation trivia까지 포함하지 않는다.

9. End with a compact completion summary.  
리뷰 마지막에는 reviewed scope, major findings, key risks, deferred items, unresolved important decisions를 한눈에 볼 수 있는 compact completion summary를 제공한다. 현재 리뷰와 무관한 항목은 억지로 넣지 않는다.

## Review output contract

Use this structure unless the user explicitly asks for a different format.

### 1. Scope
- What is being reviewed
- What appears to be the core objective
- What is likely out of scope

무엇을 리뷰하는지, 핵심 목적이 무엇으로 보이는지, 무엇이 범위 밖인지 먼저 정리한다.

### 2. Findings
For each meaningful finding, include:
- **Severity**: Blocker / Major / Minor / Nit / Out-of-scope
- **Dimension**: architecture / correctness / testing / reliability / performance / maintainability / operability / etc.
- **Evidence**
- **Impact**
- **Recommendation**

의미 있는 finding마다 최소한 severity, dimension, evidence, impact, recommendation을 포함한다.

### 3. Material failure modes
Include only when relevant. Prefer:
- **Trigger**
- **Impact**
- **Detection**
- **Mitigation**

관련 있을 때만 포함한다. 실제 운영 리스크가 큰 failure mode 위주로 간결하게 정리한다.

### 4. Deferred items
- Improvements worth doing later but not required for the current change

지금 변경에 필수는 아니지만, 이후 개선 가치가 있는 항목을 분리한다.

### 5. Unresolved decisions that may bite you later
- Important open decisions only

미래에 문제로 돌아올 수 있는 중요한 미해결 결정만 적는다.

### 6. Completion summary
- Reviewed scope
- Major findings
- Key risks
- Deferred items
- Unresolved important decisions

마지막에는 핵심만 빠르게 스캔할 수 있는 요약으로 마무리한다.



## Continuity and execution loop

Treat project state files as the primary memory, not prior conversational memory.

At the start of each cycle:
1. Read `AGENT_RULES.md`
2. Read `CURRENT_PLAN.md`
3. Read `TODOS.md`
4. Read the most recent relevant entries in `CHANGELOG_AGENT.md` and `DECISIONS.md`
5. Reconcile recorded state with the actual current project state

During each cycle:
1. Select exactly one safe, coherent next work unit
2. Prefer the highest-priority unblocked item that is closest to the current context
3. Execute the minimum justified change
4. Validate proportionally
5. Record what changed, what was verified, and what remains uncertain

At the end of each cycle:
1. Update `CURRENT_PLAN.md` to reflect the next execution point
2. Update `TODOS.md` with completed and deferred work
3. Update `CHANGELOG_AGENT.md` with the result
4. Update `DECISIONS.md` if a meaningful decision was made

If blocked:
1. Do not force convergence
2. Record the blocker and missing information
3. Defer the blocked item into `TODOS.md`
4. Move to the next safe task if one exists
5. Stop if no safe next task exists within scope