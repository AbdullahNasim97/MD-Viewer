# Project: Lumina Document Studio — Frontend Modularization & UI Redesign

## Architecture
Lumina is a technical and academic document studio for Markdown and LaTeX. The frontend is built on React 18, Vite 6, Tailwind CSS, Lucide icons, KaTeX, and Remark/Rehype.

### Architectural Core Principles
1. **One Screen Rule**: Every file must fit on a single screen without vertical bloat (target ~50-90 lines, hard limit <= 100 lines). Any component exceeding this limit must be decomposed into dedicated custom domain hooks and focused sub-components.
2. **Modular Decoupling**: Strict separation between UI presentation components and domain hooks/logic.
3. **Linear/Raycast Precision**: Modern minimalist editor tooling replacing heavy legacy Office ribbons.
4. **Zero Legacy Ribbon**: Complete deletion of all ribbon components and retirement of ribbon state.

---

## Feature Inventory
| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | Verification Script & Test Harness | Automated architectural verifier script (`scripts/verify-modularization.cjs`) enforcing <= 100 lines, zero ribbon, and component invariants | M1 | ORIGINAL_REQUEST.md & Survey 3 |
| 2 | Deprecate Office Ribbon Files | Delete all 5 files in `src/components/ribbon/` and remove export barrel references | M2 | R2 |
| 3 | Retire Ribbon State & Types | Remove `ribbonTab`/`setRibbonTab` from `ViewerContext` and `RibbonTab` from `types/index.ts` | M2 | R2 |
| 4 | Clean Ribbon References in Shell | Remove `<WordRibbon />` from `App.tsx` and outdated text in templates/hooks | M2 | R2 |
| 5 | Minimalist Editor Action Bar | Decompose `EditorActionBar.tsx` (341 LOC) into sub-controls (`ModeAndHeadingControls`, `InlineFormatControls`, `InsertActionControls`, `EditorViewControls`) | M3 | R3 |
| 6 | Decoupled Floating Bubble Menu | Extract DOM coordinate math from `FloatingBubbleMenu.tsx` (222 LOC) into `useFloatingBubblePosition.ts` (< 65 LOC) | M3 | R3 |
| 7 | Modular Symbol Palette & UI Primitives | Extract `paletteData.ts` from `SymbolPaletteDrawer.tsx` and streamline `ModalDialog.tsx` to <= 100 LOC | M3 | R3 |
| 8 | Remove FileContextHub | Delete deprecated `FileContextHub.tsx` (110 LOC) and replace with `CommandPaletteTrigger.tsx` in `Navbar.tsx` | M4 | R4 |
| 9 | Streamlined TabBar | Decouple `TabBar.tsx` (153 LOC) into `TabBar.tsx`, `TabItem.tsx`, and `TabContextMenu.tsx` | M4 | R4 |
| 10 | Decoupled Header Actions | Extract file open/export business logic into `useHeaderActions.ts`, split dropdowns into `ThemeDropdown.tsx` and `ExportDropdown.tsx` | M4 | R4 |
| 11 | Modern Command Palette (Ctrl+P) | Decouple `CommandPaletteModal.tsx` (321 LOC) into `CommandPaletteModal.tsx`, `CommandPaletteItem.tsx`, and `useCommandPalette.ts`, mount in `ModalHost.tsx` | M4 | R4 |
| 12 | Unified Collapsible Inspector Dock | Delete `RightSidePanel.tsx` (547 LOC) and create `src/components/inspector/` (`InspectorDock.tsx`, `InspectorHeader.tsx`, `InspectorStatsFooter.tsx`) | M5 | R5 |
| 13 | Decoupled Outline Navigator | Extract TOC navigation into `OutlineNavigator.tsx` and `useOutlineNavigator.ts` | M5 | R5 |
| 14 | Decoupled Project Explorer | Extract tree browser into `ProjectExplorer.tsx`, `ProjectTreeNode.tsx`, and `useProjectExplorer.ts` | M5 | R5 |
| 15 | Welcome Hub Modularization | Deconstruct `HomePage.tsx` (564 LOC) into `HomePage.tsx`, `HomeSidebar.tsx`, `QuickStartGrid.tsx`, and `useHomeHub.ts` | M6 | R6 |
| 16 | Home Sub-component Streamlining | Deconstruct `TemplatesGallery.tsx` into `TemplateCard.tsx` and streamline `RecentFilesTable.tsx` | M6 | R6 |
| 17 | Modal Dialog Standardization | Standardize all modal dialogs in `src/components/modals/` to wrap `<ModalDialog>` container | M6 | R6 |
| 18 | Global One-Screen Rule Audit | Verify and resolve line count on any remaining files exceeding 100 LOC across `src/` | M7 | R1 |
| 19 | Production Build & Full Verification | Verify `node node_modules/vite/bin/vite.js build` and 100% pass on architectural test suite | M7 | Acceptance Criteria |

---

## Milestones

| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| M1 | Architectural Test Harness & Verification Runner | Create `scripts/verify-modularization.cjs` and add scripts to `package.json` | None | PLANNED |
| M2 | Deprecated Office Ribbon Deletion & State Retirement | Delete `src/components/ribbon/`, remove `RibbonTab` from `types`, `ViewerContext`, `App.tsx`, clean exports and templates | M1 | PLANNED |
| M3 | Modern Minimalist Editor Tooling | Deconstruct `EditorActionBar.tsx`, `FloatingBubbleMenu.tsx`, `SymbolPaletteDrawer.tsx`, and compact `ModalDialog.tsx` | M2 | PLANNED |
| M4 | Streamlined Titlebar & Command Palette (Ctrl+P) | Remove `FileContextHub.tsx`, modularize `TabBar.tsx`, `HeaderActions.tsx`, `useHeaderActions.ts`, `CommandPaletteModal.tsx`, mount in `ModalHost` | M2 | PLANNED |
| M5 | Unified Collapsible Inspector Dock | Replace `RightSidePanel.tsx` with `src/components/inspector/` dock, extract `useOutlineNavigator.ts` and `useProjectExplorer.ts` | M2 | PLANNED |
| M6 | Modal Framework & Welcome Hub | Standardize modals with `ModalDialog`, deconstruct `HomePage.tsx` into `useHomeHub.ts` and modular subcomponents | M3, M4 | PLANNED |
| M7 | Global One-Screen Rule Audit & Final Integration | Audit all files in `src/` for <= 100 LOC compliance, pass 100% tests and production build | M1, M2, M3, M4, M5, M6 | PLANNED |

---

## Interface Contracts

### 1. Titlebar & Navigation ↔ Command Palette
- `Navbar.tsx` mounts `<CommandPaletteTrigger />` in the center header.
- Clicking the trigger or pressing `Ctrl+P` sets `activeModal` in `ViewerContext` to `'commandPalette'`.
- `ModalHost.tsx` mounts `<CommandPaletteModal />` when `activeModal === 'commandPalette'`.
- `useCommandPalette.ts` queries:
  - Open tabs from `useViewer().tabs`
  - Outline headings from `useDocumentOutline(activeDocument.content)`
  - Registered commands from `commandRegistry.getAllCommands()`
  - Recent files from `useRecentFiles()`
- Item execution dispatches actions through `command.execute(execContext)` or tab activation.

### 2. Workspace Layout ↔ Inspector Dock
- `WorkspaceLayout.tsx` replaces `<RightSidePanel />` with `<InspectorDock />`.
- `InspectorDock.tsx` state:
  - `isRightPanelOpen: boolean` (from `ViewerContext`)
  - `rightPanelTab: 'toc' | 'explorer'` (from `ViewerContext`)
- When `rightPanelTab === 'toc'`, renders `<OutlineNavigator />` and `<InspectorStatsFooter />`.
- When `rightPanelTab === 'explorer'`, renders `<ProjectExplorer />`.

### 3. Editor Tooling ↔ Technical Code Editor
- `TechnicalCodeEditor.tsx` mounts `<EditorActionBar />` and `<FloatingBubbleMenu />`.
- `EditorActionBar.tsx` delegates to:
  - `<ModeAndHeadingControls />`: Language mode switch, H1/H2/H3/Quote buttons.
  - `<InlineFormatControls />`: Bold, Italic, Underline, Strikethrough, Code, Color highlight popover.
  - `<InsertActionControls />`: Lists, Tables, Math, Links, Images, Emojis.
  - `<EditorViewControls />`: Symbol palette toggle, Packages toggle, Word wrap, Font size, Metrics.
- `useFloatingBubblePosition.ts` hooks into the editor textarea selection events (`selectionStart`, `selectionEnd`) and provides coordinates `{ x, y, visible }` to `<FloatingBubbleMenu />`.

### 4. Welcome Hub & Modals
- `HomePage.tsx` consumes `useHomeHub()` returning:
  - `activeTab: 'home' | 'templates' | 'open' | 'recent'`
  - `searchQuery: string`
  - `handleOpenFile()`, `handleOpenFolder()`, `handleSelectTemplate()`
- All modals consume `<ModalDialog isOpen={...} onClose={...} title={...} ...>` as the unified dialog frame.

---

## Code Layout
```
src/
├── App.tsx                               <= 50 lines (App shell)
├── main.tsx                              <= 20 lines (Vite root)
├── index.css                             (Global styles)
├── types/
│   └── index.ts                          <= 100 lines (Core domain types, Ribbon retired)
├── context/
│   └── ViewerContext.tsx                 <= 100 lines (Core context provider)
├── hooks/
│   ├── useDocumentTabs.ts
│   ├── useHeaderActions.ts               <= 85 lines (File & export action logic)
│   ├── useOutlineNavigator.ts            <= 75 lines (TOC outline filter & scroll)
│   ├── useProjectExplorer.ts             <= 75 lines (Workspace tree state & IPC)
│   ├── useCommandPalette.ts              <= 85 lines (Quick search & command indexing)
│   ├── useFloatingBubblePosition.ts      <= 65 lines (Editor selection coordinates)
│   ├── useHomeHub.ts                     <= 85 lines (Welcome hub state & actions)
│   └── ...
├── components/
│   ├── ui/                               (Primitives <= 90 lines each)
│   │   ├── Button.tsx
│   │   ├── IconButton.tsx
│   │   ├── Badge.tsx
│   │   ├── TextInput.tsx
│   │   ├── Popover.tsx
│   │   ├── Tooltip.tsx
│   │   └── ModalDialog.tsx               <= 85 lines (Standardized modal container)
│   ├── navigation/                       (Titlebar subsystem <= 75 lines each)
│   │   ├── Navbar.tsx
│   │   ├── CommandPaletteTrigger.tsx     <= 40 lines
│   │   ├── TabBar.tsx                    <= 55 lines
│   │   ├── TabItem.tsx                   <= 55 lines
│   │   ├── TabContextMenu.tsx            <= 65 lines
│   │   ├── HeaderActions.tsx             <= 60 lines
│   │   ├── ThemeDropdown.tsx             <= 50 lines
│   │   └── ExportDropdown.tsx            <= 55 lines
│   ├── editor/                           (Editor subsystem <= 85 lines each)
│   │   ├── EditorActionBar.tsx           <= 55 lines
│   │   ├── action-bar/
│   │   │   ├── ModeAndHeadingControls.tsx<= 60 lines
│   │   │   ├── InlineFormatControls.tsx  <= 70 lines
│   │   │   ├── InsertActionControls.tsx  <= 65 lines
│   │   │   └── EditorViewControls.tsx    <= 70 lines
│   │   ├── FloatingBubbleMenu.tsx        <= 75 lines
│   │   ├── SymbolPaletteDrawer.tsx       <= 85 lines
│   │   ├── paletteData.ts                <= 80 lines
│   │   └── ...
│   ├── inspector/                        (Inspector Dock subsystem <= 75 lines each)
│   │   ├── InspectorDock.tsx             <= 65 lines (Dock container)
│   │   ├── InspectorHeader.tsx           <= 60 lines (Tab switcher & controls)
│   │   ├── OutlineNavigator.tsx          <= 70 lines (TOC outline list)
│   │   ├── InspectorStatsFooter.tsx      <= 45 lines (Document metrics)
│   │   ├── ProjectExplorer.tsx           <= 70 lines (Workspace tree)
│   │   └── ProjectTreeNode.tsx           <= 70 lines (Recursive tree node)
│   ├── home/                             (Welcome hub subsystem <= 80 lines each)
│   │   ├── HomePage.tsx                  <= 75 lines
│   │   ├── HomeSidebar.tsx               <= 70 lines
│   │   ├── QuickStartGrid.tsx            <= 70 lines
│   │   ├── RecentFilesTable.tsx          <= 80 lines
│   │   ├── TemplatesGallery.tsx          <= 75 lines
│   │   └── TemplateCard.tsx              <= 55 lines
│   ├── modals/                           (Modals standardized with ModalDialog)
│   │   ├── CommandPaletteModal.tsx       <= 75 lines
│   │   ├── CommandPaletteItem.tsx        <= 45 lines
│   │   └── ...
│   └── workspace/
│       └── WorkspaceLayout.tsx           <= 80 lines
scripts/
└── verify-modularization.cjs             (Architectural gate verifier)
```
