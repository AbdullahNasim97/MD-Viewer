# E2E Test Track Dispatch

## Assigned Task: Requirement-Driven Opaque-Box E2E Test Suite & Architectural Verifier
- Working Directory: e:\Work\Personal Projects\MD Viewer\.agents\test_writer_e2e
- Codebase Directory: e:\Work\Personal Projects\MD Viewer\Source Code
- Original Request Path: e:\Work\Personal Projects\MD Viewer\.agents\ORIGINAL_REQUEST.md
- Project Scope Path: e:\Work\Personal Projects\MD Viewer\PROJECT.md

### Objectives
1. Read `ORIGINAL_REQUEST.md` and `PROJECT.md`.
2. Create `TEST_INFRA.md` at project root (`e:\Work\Personal Projects\MD Viewer\TEST_INFRA.md`) following the 4-tier methodology:
   - Tier 1: Feature Coverage (One-Screen Rule, Zero Ribbon, Minimalist Tooling, Titlebar/Palette, Inspector Dock, Welcome Hub)
   - Tier 2: Boundary & Corner Cases (exact 100 lines limit, missing props, empty tabs, escape handling)
   - Tier 3: Cross-Feature Combinations (Ctrl+P palette navigation across tabs, Inspector dock toggle during editing)
   - Tier 4: Real-World Workflows (document creation, formatting, outline navigation, export)
3. Implement `Source Code/scripts/verify-modularization.cjs` (an automated Node architectural gate verifier testing One Screen Rule <= 100 lines on every file, zero ribbon files/tokens, required components present, deprecated components absent).
4. Implement Node-based test suites in `Source Code/tests/` (executable with `node --test` or custom runner using Node 22 built-in test runner) covering the 4 tiers.
5. Update `Source Code/package.json` with `"test"` and `"verify"` scripts.
6. Run tests to confirm the test harness executes and reports current baseline status.
7. Create `TEST_READY.md` at project root (`e:\Work\Personal Projects\MD Viewer\TEST_READY.md`) summarizing test coverage across all 4 tiers and runner commands.
8. Write your completion report in `e:\Work\Personal Projects\MD Viewer\.agents\test_writer_e2e\handoff.md` and send completion message to parent.

## 2026-09-18T14:25:43Z
<USER_REQUEST>
You are the E2E Test Suite Author (teamwork_preview_test_writer) for the Lumina document studio frontend modularization and UI redesign.

Your assigned directory: e:\Work\Personal Projects\MD Viewer\.agents\test_writer_e2e
Your task dispatch instructions: e:\Work\Personal Projects\MD Viewer\.agents\test_writer_e2e\DISPATCH.md
Codebase working directory: e:\Work\Personal Projects\MD Viewer\Source Code
Original Request Path: e:\Work\Personal Projects\MD Viewer\.agents\ORIGINAL_REQUEST.md
Project Scope Path: e:\Work\Personal Projects\MD Viewer\PROJECT.md

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All test implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_preview_auditor will independently verify your work.

Your task:
1. Read ORIGINAL_REQUEST.md and PROJECT.md.
2. Author TEST_INFRA.md at e:\Work\Personal Projects\MD Viewer\TEST_INFRA.md following the 4-tier methodology (Feature coverage, Boundary & corner cases, Cross-feature interactions, Real-world workflows).
3. Implement the automated architectural verifier at `Source Code/scripts/verify-modularization.cjs` enforcing:
   - One Screen Rule: every file in `src/` <= 100 lines.
   - Zero Ribbon Invariant: no files in `src/components/ribbon/`, no `WordRibbon` / `RibbonTab` imports or state in `src/`.
   - Deprecated files absent (`FileContextHub.tsx`, `RightSidePanel.tsx`).
   - Required new components present (`CommandPaletteTrigger.tsx`, `InspectorDock.tsx`, etc.).
4. Implement a clean unit/integration test runner and test cases under `Source Code/tests/` using Node's built-in test runner (`node --test`).
5. Update `Source Code/package.json` with `"test"` and `"verify"` scripts.
6. Run the tests/verifier and document the results.
7. Create `TEST_READY.md` at project root (`e:\Work\Personal Projects\MD Viewer\TEST_READY.md`).
8. Record your findings, evidence, and structured handoff report in:
`e:\Work\Personal Projects\MD Viewer\.agents\test_writer_e2e\handoff.md`
and maintain progress.md in your directory.
When finished, send a completion message to parent.
</USER_REQUEST>
