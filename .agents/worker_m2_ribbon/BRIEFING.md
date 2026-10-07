# BRIEFING — 2026-09-18T14:26:00Z

## Mission
Execute Milestone 2: Complete Deprecated Office Ribbon Deletion & State Retirement across the Lumina document studio codebase, ensuring clean builds and strict modularity.

## 🔒 My Identity
- Archetype: worker
- Roles: implementer, qa, specialist
- Working directory: e:\Work\Personal Projects\MD Viewer\.agents\worker_m2_ribbon
- Original parent: de2c42e0-be1b-40d0-88ed-b299e686504c
- Milestone: Milestone 2 (Deprecated Office Ribbon Deletion & State Retirement)

## 🔒 Key Constraints
- Exclusive Write Ownership:
  1. `src/components/ribbon/` (delete all files & folder)
  2. `src/components/index.ts`
  3. `src/App.tsx`
  4. `src/types/index.ts`
  5. `src/context/ViewerContext.tsx`
  6. `src/utils/templates.ts`
  7. `src/hooks/useDocumentTabs.ts`
- DO NOT touch files owned by other tracks (e.g. package.json, scripts/, tests/).
- Integrity Mandate: No cheating, no hardcoding, real implementations only.
- Adhere to the One Screen Rule (<= 100 lines per file). Decompose ViewerContext.tsx if needed to ensure every resulting file is <= 100 lines.
- Build must pass cleanly with `node node_modules/vite/bin/vite.js build`.

## Current Parent
- Conversation ID: de2c42e0-be1b-40d0-88ed-b299e686504c
- Updated: not yet

## Task Summary
- **What to build**: Completely delete the 5 ribbon components in `src/components/ribbon/` and the directory; remove ribbon exports from `src/components/index.ts`; remove `WordRibbon` from `src/App.tsx`; retire `RibbonTab` type from `src/types/index.ts`; retire `ribbonTab` and `setRibbonTab` from `src/context/ViewerContext.tsx` (modularizing `ViewerContext.tsx` into <= 100 LOC submodules if needed); clean outdated text mentioning "Ribbon toolbar" from `src/utils/templates.ts` and `src/hooks/useDocumentTabs.ts`.
- **Success criteria**:
  1. Zero ribbon files remaining.
  2. Zero ribbon state or type references remaining.
  3. All modified files comply with One Screen Rule (<= 100 LOC).
  4. Build succeeds cleanly.
- **Interface contracts**: `e:\Work\Personal Projects\MD Viewer\PROJECT.md § Interface Contracts`
- **Code layout**: `e:\Work\Personal Projects\MD Viewer\PROJECT.md § Code Layout`

## Key Decisions Made
- Will check line count of ViewerContext.tsx and modularize cleanly so that `ViewerContext.tsx` and any extracted helper files (e.g. types or sliced hooks) are strictly <= 100 lines each.
- Will inspect templates.ts and useDocumentTabs.ts to make surgical text updates removing mentions of "Ribbon toolbar".

## Artifact Index
- `.agents/worker_m2_ribbon/DISPATCH.md` — Assignment instructions
- `.agents/worker_m2_ribbon/BRIEFING.md` — Situational awareness and working memory
- `.agents/worker_m2_ribbon/progress.md` — Liveness heartbeat and progress log
- `.agents/worker_m2_ribbon/handoff.md` — Final 5-component handoff report

## Change Tracker
- **Files modified**: None yet
- **Build status**: Untested
- **Pending issues**: None

## Quality Status
- **Build/test result**: Not yet executed
- **Lint status**: Pending
- **Tests added/modified**: Pending

## Loaded Skills
None required for this task.
