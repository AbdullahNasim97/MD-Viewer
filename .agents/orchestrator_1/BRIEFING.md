# BRIEFING — 2026-09-18T14:26:00Z

## Mission
Execute frontend modularization and UI redesign of Lumina document studio adhering to the One Screen Rule (<= 100 lines per file), deleting deprecated ribbon, introducing minimalist tooling, streamlined titlebar, unified inspector dock, and modal framework.

## 🔒 My Identity
- Archetype: teamwork_preview_orchestrator
- Roles: orchestrator, user_liaison, human_reporter, successor
- Working directory: e:\Work\Personal Projects\MD Viewer\.agents\orchestrator_1
- Original parent: parent (Sentinel)
- Original parent conversation ID: ec8373d8-c642-4b18-9050-0eb11bbfc214

## 🔒 My Workflow
- **Pattern**: Project Pattern (Dual Track: Implementation + E2E Testing)
- **Scope document**: e:\Work\Personal Projects\MD Viewer\PROJECT.md
1. **Decompose**: Survey codebase with parallel Explorers, enumerate features in PROJECT.md, define milestones and interface contracts.
2. **Dispatch & Execute**:
   - Implementation Track: Milestone M1 through M7 executed sequentially/parallel with dedicated Workers, Reviewers, Challengers, and Forensic Auditors.
   - E2E Testing Track: Dedicated E2E Test Suite Author constructing opaque-box test suite against requirements.
   - Final Milestone: Pass 100% tests and adversarial hardening.
3. **On failure** (in this order):
   - Retry: nudge stuck agent or re-send task
   - Replace: spawn fresh agent with partial progress
   - Skip: proceed without (only if non-critical)
   - Redistribute: split stuck agent's remaining work
   - Redesign: re-partition decomposition
   - Escalate: sub-orchestrators only (top orchestrator redesigns)
4. **Succession**: Threshold at 16 spawns, cancel timers, soft handoff, spawn successor.
- **Work items**:
  1. Survey and Codebase Exploration [done]
  2. PROJECT.md & TEST_INFRA.md Architecture Definition [in-progress]
  3. Milestone 1 & E2E Testing Track [in-progress]
  4. Milestone 2: Ribbon Deletion & State Retirement [in-progress]
  5. Milestone 3: Editor Tooling [pending]
  6. Milestone 4: Titlebar & Command Palette [pending]
  7. Milestone 5: Inspector Dock [pending]
  8. Milestone 6: Modal Framework & Welcome Hub [pending]
  9. Milestone 7: Global One-Screen Rule Audit & Verification [pending]
- **Current phase**: 2 (Dual Track Execution)
- **Current focus**: Parallel execution of E2E Test Suite Authoring and Milestone 2 Ribbon Deletion

## 🔒 Key Constraints
- Strictly adhere to One Screen Rule: every file <= 100 lines hard limit (target 50-90 lines).
- Never write source code directly (DISPATCH-ONLY orchestrator).
- Never run build/test commands directly — delegate to workers/subagents.
- Audit is a binary veto: if auditor reports integrity violation, fail unconditionally.
- Zero ribbon files remain.
- Full build and test pass.
- Never reuse a subagent after handoff — always spawn fresh.

## Current Parent
- Conversation ID: ec8373d8-c642-4b18-9050-0eb11bbfc214
- Updated: 2026-09-18T14:08:00Z

## Key Decisions Made
- Established project pattern. Survey phase completed with 3 parallel explorers.
- PROJECT.md created with 19 feature items mapped to 7 milestones.
- Dispatched parallel E2E Test Writer (`test_writer_e2e`) and Milestone 2 Implementation Worker (`worker_m2_ribbon`) with strict disjoint file ownership.

## Team Roster
| Agent | Type | Work Item | Status | Conv ID |
|-------|------|-----------|--------|---------|
| explorer_survey_1 | teamwork_preview_explorer | Survey 1: Ribbon Audit & Line Counts | completed | 1f539f7f-a036-48ac-9c93-611f2ce09308 |
| explorer_survey_2 | teamwork_preview_explorer | Survey 2: Component Architecture & Decoupling | completed | a85f33be-4c72-47e9-9307-d708268d970b |
| explorer_survey_3 | teamwork_preview_explorer | Survey 3: Build & Test Infrastructure | completed | 01cf9252-44fa-4659-b94b-22147e4d2556 |
| test_writer_e2e | teamwork_preview_test_writer | E2E Testing Track: TEST_INFRA.md, Test Runner, Verifier | in-progress | d727af81-21b3-4ae2-a0d8-ad721a8e7f9b |
| worker_m2_ribbon | teamwork_preview_worker | Milestone 2: Ribbon Deletion & State Retirement | in-progress | 3983253b-ef38-415f-9a71-bd9cefff8e14 |

## Succession Status
- Succession required: no
- Spawn count: 5 / 16
- Pending subagents: d727af81-21b3-4ae2-a0d8-ad721a8e7f9b, 3983253b-ef38-415f-9a71-bd9cefff8e14
- Predecessor: none
- Successor: not yet spawned

## Active Timers
- Heartbeat cron: de2c42e0-be1b-40d0-88ed-b299e686504c/task-12
- Safety timer: de2c42e0-be1b-40d0-88ed-b299e686504c/task-64
- On succession: kill all timers before spawning successor
- On context truncation: run `manage_task(Action="list")` — re-create if missing

## Artifact Index
- e:\Work\Personal Projects\MD Viewer\.agents\ORIGINAL_REQUEST.md — Original User Request
- e:\Work\Personal Projects\MD Viewer\PROJECT.md — Master Project Specification
- e:\Work\Personal Projects\MD Viewer\.agents\orchestrator_1\DISPATCH.md — Initial dispatch log
- e:\Work\Personal Projects\MD Viewer\.agents\explorer_survey_1\handoff.md — Explorer 1 handoff
- e:\Work\Personal Projects\MD Viewer\.agents\explorer_survey_2\handoff.md — Explorer 2 handoff
- e:\Work\Personal Projects\MD Viewer\.agents\explorer_survey_3\handoff.md — Explorer 3 handoff
- e:\Work\Personal Projects\MD Viewer\.agents\test_writer_e2e\DISPATCH.md — Test Writer dispatch
- e:\Work\Personal Projects\MD Viewer\.agents\worker_m2_ribbon\DISPATCH.md — Worker M2 dispatch
