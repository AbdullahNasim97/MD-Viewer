# Lumina Document Studio — Test Infrastructure & QA Architecture

## 1. Executive Summary & Quality Strategy

This document defines the comprehensive Quality Assurance (QA) and Automated Verification architecture for the **Lumina Document Studio** frontend modularization and UI redesign.

Lumina is undergoing a systematic architectural refactoring to eliminate legacy Office-style vertical bloat, decompose bloated monolithic components into single-screen UI units (the **One Screen Rule**), retire obsolete ribbon subsystems, and introduce high-precision, minimalist interaction primitives (Command Palette, Floating Bubble Menu, Unified Inspector Dock).

To guarantee zero regression and verify strict adherence to architectural contracts, the testing infrastructure employs an opaque-box, 4-tier testing hierarchy implemented with Node.js's native test runner (`node:test`, `node:assert/strict`) and an automated architectural gate verifier (`scripts/verify-modularization.cjs`).

---

## 2. The 4-Tier Testing Methodology

```
+-----------------------------------------------------------------------+
|                Tier 4: Real-World User Workflows                      |
|       (Document Lifecycle, Keyboard-First Navigation, Export)        |
+-----------------------------------------------------------------------+
|              Tier 3: Cross-Feature Interaction Suites                 |
|     (Command Palette <-> TabBar, Inspector Dock <-> Editor Sync)      |
+-----------------------------------------------------------------------+
|             Tier 2: Boundary, Edge & Corner Case Probes               |
|      (Exact 100 LOC limits, Missing Props, Empty States, ESC Traps)   |
+-----------------------------------------------------------------------+
|              Tier 1: Core Feature Coverage & Invariants               |
|   (One-Screen Rule, Zero Ribbon Invariant, Primitives, Titlebar, Dock)|
+-----------------------------------------------------------------------+
```

### Tier 1: Feature Coverage & Architectural Invariants
Focuses on individual subsystem contracts, structural decoupling, and architectural constraints:
- **One-Screen Rule Enforcement**: Verifies that every production file in `src/` does not exceed 100 lines of code (LOC), maintaining focused responsibility (~50-90 lines target).
- **Zero Ribbon Invariant**: Verifies complete removal of legacy Office Ribbon files (`src/components/ribbon/*`), deletion of `RibbonTab` types, removal of `ribbonTab`/`setRibbonTab` context states, and absence of `<WordRibbon />` in UI shells.
- **Modern Minimalist Editor Tooling**: Verifies modularization of `EditorActionBar.tsx` into sub-controls (`ModeAndHeadingControls`, `InlineFormatControls`, `InsertActionControls`, `EditorViewControls`), separation of DOM coordinate math into `useFloatingBubblePosition.ts`, and extraction of `paletteData.ts`.
- **Streamlined Titlebar & Command Palette Trigger**: Verifies `Navbar.tsx` integration with `CommandPaletteTrigger.tsx`, decomposition of `TabBar.tsx` into `TabItem.tsx` and `TabContextMenu.tsx`, and extraction of header business logic into `useHeaderActions.ts`.
- **Unified Collapsible Inspector Dock**: Verifies replacement of `RightSidePanel.tsx` with `InspectorDock.tsx`, `InspectorHeader.tsx`, `OutlineNavigator.tsx`, `InspectorStatsFooter.tsx`, and `ProjectExplorer.tsx`.
- **Welcome Hub & Standardized Modals**: Verifies decomposition of `HomePage.tsx` into `HomeSidebar.tsx`, `QuickStartGrid.tsx`, `TemplateCard.tsx`, and `useHomeHub.ts`, with all dialogs adopting `<ModalDialog>`.

### Tier 2: Boundary, Edge & Corner Cases
Probes the seams, resource limits, and failure modes:
- **Exact Line-Count Boundary Testing**: Probes 99 LOC (pass), 100 LOC (pass), and 101 LOC (fail); verifies line-ending normalization (`\r\n` vs `\n`), trailing newline handling, and comment handling.
- **Missing & Undefined Props Resilience**: Verifies robust default behaviors when optional props (icons, handlers, initial state, query filters) are omitted or null.
- **Empty State Dynamics**: Tests behavior when 0 tabs are open, document outline has 0 headings, recent files table is empty, workspace directory has no markdown files, or search returns no results.
- **Escape Key Event Traps**: Validates that pressing `Escape` systematically dismisses floating menus, drawers, dropdowns, and modal dialogs in top-to-bottom stack order without side effects.

### Tier 3: Cross-Feature Interactions
Tests asynchronous coordination and shared state flows across decoupled subsystems:
- **Command Palette (Ctrl+P) ↔ TabBar / Workspace Navigation**: Triggering `Ctrl+P` opens `CommandPaletteModal`; selecting an open tab switches `activeTabId`; selecting a heading scrolls the editor; executing an action invokes registered commands.
- **Inspector Dock ↔ Editor State Synchronization**: Toggling `isRightPanelOpen` adjusts editor container width and triggering split-pane resize events without layout thrashing; cursor heading position highlights corresponding item in `OutlineNavigator`.
- **Theme & Export Integration**: Switching theme or triggering document exports (Markdown, HTML, DOCX) while switching between Markdown and LaTeX modes maintains synchronization across navbar, editor, and status bar.

### Tier 4: Real-World User Workflows
Simulates full end-to-end user journeys through the modular workstation:
- **Full Document Lifecycle**: App launch -> Welcome Hub -> Select template / create document -> Tab opens -> Edit content -> Format text via Action Bar & Floating Bubble Menu -> Navigate sections using TOC outline -> Open Command Palette to trigger format -> Export document -> Close tab -> Return to Home.
- **Keyboard-First Workflow**: Pure keyboard interactions using `Ctrl+P`, arrow keys, `Enter`, `Esc`, shortcut formatting, and fast document jumping.

---

## 3. Directory Layout & Test Suite Organization

All tests are placed within `Source Code/tests/` and architectural scripts under `Source Code/scripts/`:

```
Source Code/
├── scripts/
│   └── verify-modularization.cjs         # Architectural gate verifier (One Screen, Zero Ribbon, Files)
├── tests/
│   ├── run-all-tests.mjs                 # Unified test suite runner with tier summary reporting
│   ├── helpers/
│   │   ├── test-utils.mjs                # Common assertions, file scanners, mock state factories
│   │   └── mock-workspace.mjs            # In-memory document and tab fixture generators
│   ├── tier1-feature-coverage/
│   │   ├── one-screen-rule.test.js       # Verifies <= 100 LOC across all files in src/
│   │   ├── zero-ribbon.test.js           # Verifies zero ribbon files, imports, context state
│   │   ├── minimalist-tooling.test.js    # Verifies editor action bar, bubble menu, palette data
│   │   ├── titlebar-palette.test.js      # Verifies Navbar, TabBar, HeaderActions, CommandPalette
│   │   ├── inspector-dock.test.js        # Verifies InspectorDock, OutlineNavigator, ProjectExplorer
│   │   └── welcome-hub.test.js           # Verifies HomePage decomposition, TemplateCard, ModalDialog
│   ├── tier2-boundary-cases/
│   │   ├── line-limit-boundary.test.js   # Verifies 99, 100, 101 line boundary behavior
│   │   ├── missing-props-resilience.test.js # Verifies components handle omitted props safely
│   │   ├── empty-state-handling.test.js  # Verifies 0 tabs, empty TOC, empty search handling
│   │   └── escape-key-traps.test.js      # Verifies ESC key event stack dismissals
│   ├── tier3-cross-feature/
│   │   ├── command-palette-navigation.test.js # Tests Ctrl+P tab switching and action execution
│   │   ├── inspector-dock-editor-sync.test.js # Tests dock toggle and TOC cursor synchronization
│   │   └── theme-export-integration.test.js   # Tests theme/export workflows across document modes
│   └── tier4-real-world-workflows/
│       ├── document-lifecycle.test.js    # Tests end-to-end authoring and export journey
│       └── keyboard-first-workflow.test.js # Tests mouse-free workstation operation
```

---

## 4. Execution Commands & Tooling

The test infrastructure is integrated into `package.json` scripts:

| Command | Target | Description |
|---|---|---|
| `npm run verify` | `scripts/verify-modularization.cjs` | Runs the automated architectural gate verifier, checking line limits, ribbon absence, and required components |
| `npm test` | `node --test tests/**/*.test.js` | Runs all Node-based test suites across Tiers 1 through 4 using Node 22 native test runner |
| `npm run test:all` | `node tests/run-all-tests.mjs` | Executes test runner with formatted 4-tier diagnostic summary report |
| `node scripts/verify-modularization.cjs --summary` | Architectural check | Runs verifier in diagnostic summary mode reporting line counts and component states |

---

## 5. Architectural Verifier Specification (`verify-modularization.cjs`)

The verifier enforces the following invariants as a build gate:

1. **Rule 1 — One Screen Rule (Hard Limit <= 100 LOC)**:
   - Scans all files under `src/` (excluding binary assets).
   - Counts total lines after normalizing line breaks (`\r\n` -> `\n`).
   - Flags any file exceeding 100 lines as a critical violation.
2. **Rule 2 — Zero Legacy Ribbon Invariant**:
   - Asserts `src/components/ribbon/` does not exist or contains 0 files.
   - Asserts zero references to `WordRibbon`, `HomeRibbonTab`, `InsertRibbonTab`, `ReviewRibbonTab`, `ViewRibbonTab`.
   - Asserts zero references to `RibbonTab` type in `src/types/index.ts`.
   - Asserts zero references to `ribbonTab` or `setRibbonTab` in `src/context/ViewerContext.tsx`.
3. **Rule 3 — Deprecated Files Absence**:
   - Asserts `src/components/navigation/FileContextHub.tsx` is absent.
   - Asserts `src/components/workspace/RightSidePanel.tsx` is absent.
4. **Rule 4 — Required Modular Components Presence**:
   - Asserts presence of all new modular components and custom domain hooks designated in `PROJECT.md`.

---

## 6. Progressive Testability & Defect Escalation

In accordance with progressive testability:
- **Baseline Diagnostic Mode**: During early milestones (M1), current legacy files (e.g. `RightSidePanel.tsx`, `WordRibbon.tsx`, monolithic `EditorActionBar.tsx`) will be detected and flagged as baseline debt.
- **Target Gate Mode**: Once milestone M7 is reached, all verifier rules must pass with 0 violations.
- **Escalation Protocol**: If an implementation defect is detected (e.g., a new component authored with 105 lines or retaining ribbon state), the test writer documents the finding and escalates to the implementation agent without modifying production code.
