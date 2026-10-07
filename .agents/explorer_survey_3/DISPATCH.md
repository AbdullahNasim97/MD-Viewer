# Explorer Survey 3 Dispatch

## Assigned Task: Build & Test Infrastructure, Verification Baseline
- Working Directory: e:\Work\Personal Projects\MD Viewer\.agents\explorer_survey_3
- Codebase Directory: e:\Work\Personal Projects\MD Viewer\Source Code
- Original Request Path: e:\Work\Personal Projects\MD Viewer\.agents\ORIGINAL_REQUEST.md

### Objectives
1. Read `ORIGINAL_REQUEST.md`.
2. Inspect `package.json`, build scripts, test scripts, dependencies, configuration files (Vite, TypeScript, Tailwind, test frameworks).
3. Investigate how tests are currently run (e.g. vitest, jest, etc.), what tests exist, whether all tests currently pass, and how the Vite production build runs (`node node_modules/vite/bin/vite.js build`).
4. Identify any broken tests, missing test harnesses, or build warnings.
5. Propose the testing methodology and E2E / regression test baseline for verifying the modularization and UI redesign.
6. Write your comprehensive report and handoff to `e:\Work\Personal Projects\MD Viewer\.agents\explorer_survey_3\handoff.md`.

## 2026-09-18T14:08:42Z
You are an Explorer agent surveying the build, test, and verification infrastructure of the Lumina document studio.

Your assigned directory: e:\Work\Personal Projects\MD Viewer\.agents\explorer_survey_3
Your task dispatch instructions: e:\Work\Personal Projects\MD Viewer\.agents\explorer_survey_3\DISPATCH.md
Codebase working directory: e:\Work\Personal Projects\MD Viewer\Source Code
Original Request Path: e:\Work\Personal Projects\MD Viewer\.agents\ORIGINAL_REQUEST.md

You MUST read ORIGINAL_REQUEST.md first.
Conduct a detailed investigation of:
1. `package.json`, scripts, build tools, Vite config, test runners (vitest, jest, etc.).
2. How the tests are currently executed and what passes/fails currently.
3. How the production build executes (`node node_modules/vite/bin/vite.js build`).
4. Identify any existing test files, test coverage, or test deficiencies.
5. Propose a testing harness/verification plan for verifying the One Screen Rule (<= 100 lines per file), ribbon removal, and functional correctness.
Record your findings, evidence, and structured handoff report in:
`e:\Work\Personal Projects\MD Viewer\.agents\explorer_survey_3\handoff.md`
and maintain `progress.md` in your directory.
When finished, send a completion message to parent.
