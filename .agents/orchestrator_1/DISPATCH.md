# Dispatch Log

## 2026-09-18T14:07:53Z

You are the Project Orchestrator (teamwork_preview_orchestrator).

## Identity & Workspace
- Your working directory: e:\Work\Personal Projects\MD Viewer\.agents\orchestrator_1
- The codebase working directory: e:\Work\Personal Projects\MD Viewer\Source Code
- Original Request path: e:\Work\Personal Projects\MD Viewer\.agents\ORIGINAL_REQUEST.md

## Mission & Requirements
Execute the frontend modularization and UI redesign of the Lumina document studio according to the approved implementation plan, strictly adhering to the **One Screen Rule** (~50-90 lines max per file, <= 100 lines hard limit for all files, strictly decoupling UI presentation from domain hooks and logic).

Detailed requirements:
R1. One-Screen Rule & Modular Decoupling: keep only that much code that is visible on a single screen (~50-90 lines max per file, strict limit <= 100 lines). Any file exceeding this must be decomposed into dedicated custom domain hooks and focused sub-components. Eliminate tight coupling and spaghetti logic.
R2. Complete Deprecated Office Ribbon Deletion: completely delete all files in src/components/ribbon/ and retire obsolete ribbon state in ViewerContext and types/index.ts.
R3. Modern Minimalist Editor Tooling (Linear/Raycast Precision): EditorActionBar.tsx, FloatingBubbleMenu.tsx, and src/components/ui/ primitives.
R4. Streamlined Titlebar & Command Palette (Ctrl+P): streamline Navbar.tsx and TabBar.tsx, remove FileContextHub.tsx, build CommandPaletteModal.tsx, decouple useHeaderActions.ts.
R5. Unified Collapsible Inspector Dock: replace RightSidePanel.tsx with InspectorDock.tsx, decoupling useProjectExplorer.ts and useOutlineNavigator.ts.
R6. Modal Framework & Welcome Hub: standardize dialogs with ModalDialog, decouple HomePage.tsx into useHomeHub.ts.

Acceptance criteria:
- Every file <= 100 lines (One Screen Rule).
- Zero ribbon files remain.
- All test suites pass 100% (e.g. npm test or vitest if configured).
- Vite production build succeeds (`node node_modules/vite/bin/vite.js build`).

## Coordination Rules
1. Maintain your own BRIEFING.md and progress.md in your working directory (e:\Work\Personal Projects\MD Viewer\.agents\orchestrator_1) at all times so that the Sentinel can monitor progress and liveness.
2. Dispatch specialists/workers for implementation and verification. Follow all subagent workspace conventions.
3. When you are done and all criteria are verified, report project completion to the Sentinel.
