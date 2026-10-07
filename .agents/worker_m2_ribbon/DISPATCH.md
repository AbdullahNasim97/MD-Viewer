# Worker M2 Dispatch: Deprecated Office Ribbon Deletion & State Retirement

## Identity & Workspace
- Assigned Directory: e:\Work\Personal Projects\MD Viewer\.agents\worker_m2_ribbon
- Codebase Directory: e:\Work\Personal Projects\MD Viewer\Source Code
- Original Request Path: e:\Work\Personal Projects\MD Viewer\.agents\ORIGINAL_REQUEST.md
- Project Specification: e:\Work\Personal Projects\MD Viewer\PROJECT.md
- Survey 1 Handoff (Exact Call Sites & Blueprint): e:\Work\Personal Projects\MD Viewer\.agents\explorer_survey_1\handoff.md
- Survey 2 Handoff (Decoupling Details): e:\Work\Personal Projects\MD Viewer\.agents\explorer_survey_2\handoff.md

## Exclusive Write Ownership
You exclusively own and may edit or delete the following paths in `Source Code/`:
1. `src/components/ribbon/` (delete entire directory and all 5 files: `WordRibbon.tsx`, `HomeRibbonTab.tsx`, `InsertRibbonTab.tsx`, `ReviewRibbonTab.tsx`, `ViewRibbonTab.tsx`)
2. `src/components/index.ts` (remove Ribbon Suite exports)
3. `src/App.tsx` (remove WordRibbon import and JSX tag)
4. `src/types/index.ts` (retire RibbonTab type)
5. `src/context/ViewerContext.tsx` (retire ribbonTab state, setRibbonTab action, and ensure file stays <= 100 lines if feasible or clean modularization)
6. `src/utils/templates.ts` (remove outdated text mentioning "Ribbon toolbar")
7. `src/hooks/useDocumentTabs.ts` (remove outdated text mentioning "Ribbon toolbar")

DO NOT touch any files owned by other tracks (e.g. `package.json`, `scripts/`, `tests/`).

## Mandatory Integrity Warning
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_preview_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

## Detailed Objectives
1. Read `ORIGINAL_REQUEST.md` and `PROJECT.md`.
2. Review the call sites documented in `explorer_survey_1/handoff.md § 1.2 and § 1.3`.
3. Completely delete all 5 files in `src/components/ribbon/` and the directory itself.
4. Clean `src/components/index.ts` to eliminate all exports from `./ribbon/WordRibbon`.
5. Clean `src/App.tsx` to remove `WordRibbon` import and `<WordRibbon />` mount.
6. Clean `src/types/index.ts` to remove `export type RibbonTab = 'home' | 'insert' | 'review' | 'view';`.
7. Clean `src/context/ViewerContext.tsx`:
   - Remove `RibbonTab` import.
   - Remove `ribbonTab: RibbonTab;` and `setRibbonTab: (tab: RibbonTab) => void;` from `ViewerContextType`.
   - Remove `const [ribbonTab, setRibbonTab] = useState<RibbonTab>('home');`.
   - Remove `ribbonTab` and `setRibbonTab` from the Context Provider value.
8. Clean mentions of "Ribbon toolbar" in `src/utils/templates.ts` and `src/hooks/useDocumentTabs.ts`.
9. Ensure every file you edit strictly adheres to the One Screen Rule (<= 100 lines). If `ViewerContext.tsx` exceeds 100 lines (it was 411 lines), modularize it by extracting sub-providers or custom hook slices (e.g., `src/context/viewerTypes.ts`, `src/context/useViewerContextCore.ts`, etc.) so that `ViewerContext.tsx` stays <= 100 lines!
10. Run build verification:
    ```bash
    node node_modules/vite/bin/vite.js build
    ```
    Confirm build exits with code 0 and bundles without ribbon references.
11. Write your complete handoff report to `e:\Work\Personal Projects\MD Viewer\.agents\worker_m2_ribbon\handoff.md` and maintain `progress.md`.
12. When finished, send a completion message to parent.

## 2026-09-18T14:25:43Z
<USER_REQUEST>
You are a Worker implementing Milestone 2: Deprecated Office Ribbon Deletion & State Retirement for the Lumina document studio.

Your assigned directory: e:\Work\Personal Projects\MD Viewer\.agents\worker_m2_ribbon
Your task dispatch instructions: e:\Work\Personal Projects\MD Viewer\.agents\worker_m2_ribbon\DISPATCH.md
Codebase working directory: e:\Work\Personal Projects\MD Viewer\Source Code
Original Request Path: e:\Work\Personal Projects\MD Viewer\.agents\ORIGINAL_REQUEST.md
Project Scope Path: e:\Work\Personal Projects\MD Viewer\PROJECT.md
Survey 1 Handoff: e:\Work\Personal Projects\MD Viewer\.agents\explorer_survey_1\handoff.md
Survey 2 Handoff: e:\Work\Personal Projects\MD Viewer\.agents\explorer_survey_2\handoff.md

Exclusive Write Ownership:
1. `src/components/ribbon/` (delete all files & folder)
2. `src/components/index.ts`
3. `src/App.tsx`
4. `src/types/index.ts`
5. `src/context/ViewerContext.tsx`
6. `src/utils/templates.ts`
7. `src/hooks/useDocumentTabs.ts`

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_preview_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

Objectives:
1. Read ORIGINAL_REQUEST.md, PROJECT.md, and the call sites in explorer_survey_1/handoff.md.
2. Completely delete all 5 files in `src/components/ribbon/` and the directory itself.
3. Clean `src/components/index.ts` to remove ribbon exports.
4. Clean `src/App.tsx` to remove WordRibbon import and JSX mount.
5. Clean `src/types/index.ts` to remove RibbonTab.
6. Clean `src/context/ViewerContext.tsx` to remove ribbonTab state and actions. Decompose ViewerContext.tsx if needed to ensure every resulting file is <= 100 lines!
7. Clean outdated ribbon mentions in templates.ts and useDocumentTabs.ts.
8. Run `node node_modules/vite/bin/vite.js build` to verify the build succeeds cleanly.
9. Deliver your handoff report to `e:\Work\Personal Projects\MD Viewer\.agents\worker_m2_ribbon\handoff.md` and maintain progress.md in your directory.
When finished, send a completion message to parent.
</USER_REQUEST>
