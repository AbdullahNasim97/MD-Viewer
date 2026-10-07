# Original User Request

## Initial Request — 2026-09-18T14:07:13Z

Complete the frontend modularization and UI redesign of the Lumina document studio according to the approved implementation plan, adhering strictly to the **One Screen Rule** (every component and file must fit on a single screen without vertical bloat, strictly decoupling UI presentation from domain hooks and logic).

Working directory: e:\Work\Personal Projects\MD Viewer\Source Code
Integrity mode: development

Requirements:
R1. One-Screen Rule & Modular Decoupling: keep only that much code that is visible on a single screen (~50-90 lines max per file). Any file exceeding this must be decomposed into dedicated custom domain hooks and focused sub-components. Eliminate tight coupling and spaghetti logic.
R2. Complete Deprecated Office Ribbon Deletion: completely delete all files in src/components/ribbon/ and retire obsolete ribbon state in ViewerContext and types/index.ts.
R3. Modern Minimalist Editor Tooling (Linear/Raycast Precision): EditorActionBar.tsx, FloatingBubbleMenu.tsx, and src/components/ui/ primitives.
R4. Streamlined Titlebar & Command Palette (Ctrl+P): streamline Navbar.tsx and TabBar.tsx, remove FileContextHub.tsx, build CommandPaletteModal.tsx, decouple useHeaderActions.ts.
R5. Unified Collapsible Inspector Dock: replace RightSidePanel.tsx with InspectorDock.tsx, decoupling useProjectExplorer.ts and useOutlineNavigator.ts.
R6. Modal Framework & Welcome Hub: standardize dialogs with ModalDialog, decouple HomePage.tsx into useHomeHub.ts.

Acceptance criteria:
- Every file <= 100 lines (One Screen Rule).
- Zero ribbon files remain.
- All test suites pass 100% and Vite production build succeeds (node node_modules/vite/bin/vite.js build).
