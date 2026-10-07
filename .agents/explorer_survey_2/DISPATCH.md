# Explorer Survey 2 Dispatch

## Assigned Task: Component Architecture, Decoupling & UI Modernization
- Working Directory: e:\Work\Personal Projects\MD Viewer\.agents\explorer_survey_2
- Codebase Directory: e:\Work\Personal Projects\MD Viewer\Source Code
- Original Request Path: e:\Work\Personal Projects\MD Viewer\.agents\ORIGINAL_REQUEST.md

### Objectives
1. Read `ORIGINAL_REQUEST.md`.
2. Inspect the current implementation of key components to be modernized:
   - `Navbar.tsx`, `TabBar.tsx`, `FileContextHub.tsx` (and requirement to build `CommandPaletteModal.tsx`, `useHeaderActions.ts`).
   - `RightSidePanel.tsx` (and requirement to replace with `InspectorDock.tsx`, `useProjectExplorer.ts`, `useOutlineNavigator.ts`).
   - Editor tooling: current editor action bars / bubble menus / markdown editor, and plan for `EditorActionBar.tsx`, `FloatingBubbleMenu.tsx`, and `src/components/ui/` primitives.
   - `HomePage.tsx` and modal standardization (`ModalDialog.tsx`, `useHomeHub.ts`).
3. For each component, map out state hooks, external dependencies, exact line counts, and the precise decoupling plan into subcomponents and domain hooks (each adhering to the <= 100 line One Screen Rule).
4. Write your comprehensive architectural report and handoff to `e:\Work\Personal Projects\MD Viewer\.agents\explorer_survey_2\handoff.md`.
