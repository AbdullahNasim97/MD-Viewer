# Architectural Survey & Decoupling Blueprint (Explorer 2)

## 1. Observation
Direct evidence and measurements from codebase inspection (`Source Code/src`):

### 1.1 Navigation & Titlebar Subsystem
- **`Navbar.tsx`**: 64 lines. Currently mounts `AppLogo`, project explorer toggle button, `TabBar`, `FileContextHub`, `HeaderActions`, and `TitlebarControls`.
- **`FileContextHub.tsx`**: 109 lines. Violates the One Screen Rule (> 100 lines). Contains active document name button, dirty indicator (`• Unsaved`), file path popover, file explorer reveal action, copy path action, save action, and document stats (lines, words, chars).
- **`TabBar.tsx`**: 153 lines. Violates the One Screen Rule (> 100 lines). Manages horizontal scrolling tab list, LaTeX/Markdown icon rendering, active tab highlighting, dirty badge, close tab button, '+' new document button, AND a 65-line context menu popover (Close Tab, Close Other Tabs, Close Tabs to Right, Reveal in File Explorer, Copy Full Path).
- **`HeaderActions.tsx`**: 323 lines. Violates the One Screen Rule (> 100 lines). Contains hidden `<input type="file">` elements, file/folder open dialog logic, save action, search toggle, comments toggle (with unread badge), theme selector dropdown (Dark/Light/Sepia), and export options dropdown (PDF/DOCX/HTML/Save As).
- **`src/hooks/useHeaderActions.ts`**: 140 lines. Violates the One Screen Rule (> 100 lines). Duplicates state and file opening logic found in `HeaderActions.tsx`.
- **`CommandPaletteModal.tsx`**: 321 lines. Violates the One Screen Rule (> 100 lines). Implements command execution context, item aggregation (Tabs, Commands from `commandRegistry`, Headings from `outline`, Recent documents), search query filtering, ArrowUp/ArrowDown/Enter keyboard navigation, and full dialog presentation. Critically, it is NOT currently mounted in `ModalHost.tsx` or `App.tsx`.

### 1.2 Inspector & Workspace Layout Subsystem
- **`RightSidePanel.tsx`**: 547 lines (22,891 bytes). Massive violation of the One Screen Rule. Consolidates:
  - Header with tab pills: Table of Contents ('toc') and Research Paper File Explorer ('explorer') with count badges, +Folder, +File, and close button.
  - Headings search filter input and filtered outline list with level badges (`S1`, `S2`, `H3`) and click-to-scroll.
  - Document reading stats footer (words, reading time, characters, headings count).
  - Active workspace folder banner with close button.
  - Recursive directory tree renderer (`renderTree`) with folder expand/collapse state.
  - Web file fallback input and directory parsing.
  - File extension icon mapping (`getFileIcon`).
  - Empty states for both tabs and open session tabs fallback list.
- **`WorkspaceLayout.tsx`**: 125 lines. Directly imports and mounts `RightSidePanel` on line 10 and line 118. Also contains 40 lines of drag-and-drop file upload handling.
- **`src/hooks/useDocumentOutline.ts`**: 84 lines. Clean regex parser for Markdown and LaTeX headings and smooth scroll handler.
- **`src/hooks/useWorkspaceProject.ts`**: 101 lines. Manages workspace project state, ZIP exporter, and Electron folder open IPC.

### 1.3 Minimalist Editor Tooling & UI Primitives
- **`EditorActionBar.tsx`**: 341 lines. Violates the One Screen Rule (> 100 lines). Combines language convert pill (`LaTeX` vs `Markdown`), headings (H1, H2, H3, Quote), inline styles (Bold, Italic, Underline, Strikethrough, Code, Highlight with color picker popover), inserts (Bullet, Ordered, Task, Table, Math, Link, Image, Emoji), LaTeX package manager trigger, symbol palette toggle, word wrap toggle, font size stepper, and line/char counts.
- **`FloatingBubbleMenu.tsx`**: 222 lines. Violates the One Screen Rule (> 100 lines). Combines coordinate calculations based on `textarea.selectionStart/End`, scroll offsets, and bounding rects with formatting action buttons and highlight color picker.
- **`SymbolPaletteDrawer.tsx`**: 206 lines. 104 lines are static LaTeX symbol definition arrays (`PALETTE_DATA`).
- **`src/components/ui/` Primitives**:
  - `Button.tsx`: 75 lines (Linear/Raycast aesthetic, strict variant classes).
  - `IconButton.tsx`: 66 lines (Micro-button with tooltips and active states).
  - `Badge.tsx`: 62 lines (Clean status badges).
  - `TextInput.tsx`: 40 lines (Clean text field with icon slots).
  - `Popover.tsx`: 60 lines (Click-outside and Esc dismissible floating popover).
  - `Tooltip.tsx`: 45 lines (Hover tooltip primitive).
  - `ModalDialog.tsx`: 121 lines (Standard dialog container with backdrop blur, Esc listener, header, body, footer).
- **`TechnicalCodeEditor.tsx`**: 251 lines. Integrates `EditorActionBar`, `FloatingBubbleMenu`, `SymbolPaletteDrawer`, `EditorSuggestionsPopup`, `SyntaxOverlay`, line numbers gutter, and measurement mirror.

### 1.4 Welcome Hub & Modal Dialog Framework
- **`HomePage.tsx`**: 564 lines. Massive violation of the One Screen Rule. Consolidates:
  - Tab state ('home' | 'templates' | 'open' | 'recent').
  - Custom templates state and lifecycle.
  - Search query states (templates, recent files, folder browser).
  - File/folder open handlers (Electron dialogs + HTML `<input>` fallbacks).
  - Recent document selection and file reading.
  - Window drag titlebar and window controls.
  - Full sidebar navigation with exit button, navigation buttons, and custom format builder trigger.
  - Quick Start Blueprints grid with 5 cards.
  - Render wrappers for `TemplatesGallery`, `FolderBrowser`, and `RecentFilesTable`.
- **`RecentFilesTable.tsx`**: 113 lines. Exceeds 100 lines.
- **`TemplatesGallery.tsx`**: 124 lines. Exceeds 100 lines. Inline card rendering.
- **`FolderBrowser.tsx`**: 99 lines.
- **`src/components/modals/`**: 14 modal dialogs. ZERO modals currently use `ModalDialog.tsx`. Every modal duplicates 40-70 lines of backdrop, window, header, close button, and footer boilerplate.

---

## 2. Logic Chain
Step-by-step reasoning from observed code to decoupling architecture:

### Step 2.1: Streamlining Titlebar & Removing FileContextHub (R4)
- **Observation**: `FileContextHub.tsx` (109 lines) duplicates actions available in `TabBar` context menu, `HeaderActions`, and the `CommandPaletteModal`.
- **Reasoning**: In modern minimalist interfaces (Linear, Raycast, VS Code), the center of the titlebar serves as a quick Command Palette trigger button (`Ctrl+P`) that shows the current document name and dirty state.
- **Action**: Retire `FileContextHub.tsx`. Introduce a focused `<CommandPaletteTrigger />` (~40 lines) in `Navbar.tsx`.
- **Decoupling `TabBar.tsx` (153 lines -> 3 files <= 65 lines)**:
  - Extract context menu popup into `TabContextMenu.tsx` (~65 lines).
  - Extract individual tab button rendering into `TabItem.tsx` (~55 lines).
  - Retain clean tab container in `TabBar.tsx` (~55 lines).
- **Decoupling `HeaderActions.tsx` (323 lines -> 4 files <= 75 lines)**:
  - Deduplicate and move all business logic and file dialog triggers into `src/hooks/useHeaderActions.ts` (~75 lines).
  - Extract theme selection button and popover into `ThemeDropdown.tsx` (~50 lines).
  - Extract export options button and popover into `ExportDropdown.tsx` (~55 lines).
  - Retain clean action button row in `HeaderActions.tsx` (~60 lines).
- **Decoupling `CommandPaletteModal.tsx` (321 lines -> 3 files <= 85 lines)**:
  - Extract command aggregation, search filtering, and keyboard navigation into `src/hooks/useCommandPalette.ts` (~85 lines).
  - Extract item rendering into `CommandPaletteItem.tsx` (~45 lines).
  - Retain dialog container and input in `CommandPaletteModal.tsx` (~75 lines).
  - Mount `CommandPaletteModal` in `ModalHost.tsx`.

### Step 2.2: Collapsible Inspector Dock Subsystem (R5)
- **Observation**: `RightSidePanel.tsx` (547 lines) violates Single Responsibility by mixing outline navigation with filesystem directory browsing.
- **Reasoning**: Decoupling the business logic into two specialized hooks (`useOutlineNavigator.ts` and `useProjectExplorer.ts`) allows each UI presentation component to stay between 50 and 75 lines.
- **Action**: Create `src/components/inspector/`:
  - `InspectorDock.tsx` (~65 lines): Collapsible dock root.
  - `InspectorHeader.tsx` (~60 lines): Tab switcher pills (Contents vs Files) + actions (+Folder, +File, Close).
  - `OutlineNavigator.tsx` (~70 lines): Headings search filter, list with `S1`/`H2` badges, empty state.
  - `InspectorStatsFooter.tsx` (~45 lines): Words, reading time, chars, sections 2x2 grid.
  - `ProjectExplorer.tsx` (~70 lines): Active workspace banner, tree container, open tabs list.
  - `ProjectTreeNode.tsx` (~70 lines): Recursive directory and file row renderer.
  - `useOutlineNavigator.ts` (~65 lines): Outline filter state, active heading scrolling, reading statistics.
  - `useProjectExplorer.ts` (~75 lines): Tree expansion state, file opening IPC, directory fallback handlers.

### Step 2.3: Modern Minimalist Editor Tooling (R3)
- **Observation**: `EditorActionBar.tsx` (341 lines) contains 5 distinct groups of controls. `FloatingBubbleMenu.tsx` (222 lines) mixes DOM coordinate math with formatting buttons.
- **Reasoning**: Grouping editor action controls into modular sub-toolbars reduces complexity and ensures all files fit on a single screen without vertical scrolling.
- **Action**:
  - `EditorActionBar.tsx` (~55 lines): Container flex row.
  - `ModeAndHeadingControls.tsx` (~60 lines): Language mode convert button and H1/H2/H3/Quote buttons.
  - `InlineFormatControls.tsx` (~70 lines): Bold, Italic, Underline, Strikethrough, Code, and Highlight popover.
  - `InsertActionControls.tsx` (~65 lines): Bullet, Numbered, Task lists, Table, Math, Link, Image, Emoji.
  - `EditorViewControls.tsx` (~70 lines): Packages, Symbols, Word wrap, Font size stepper, line/char count stats.
  - `useFloatingBubblePosition.ts` (~65 lines): Textarea selection listener and coordinate calculations.
  - `FloatingBubbleMenu.tsx` (~75 lines): Presentation component consuming `useFloatingBubblePosition`.
  - `paletteData.ts` (~80 lines): Static symbols data extracted from `SymbolPaletteDrawer.tsx`.
  - `SymbolPaletteDrawer.tsx` (~85 lines): Drawer UI and search filtering.

### Step 2.4: Welcome Hub & Modal Standardization (R6)
- **Observation**: `HomePage.tsx` (564 lines) manages tabs, templates, file dialogs, and rendering. Modals in `src/components/modals/` repeat modal wrapper boilerplate.
- **Reasoning**: Extracting state and I/O handlers into `useHomeHub.ts` decouples UI presentation from domain logic. Standardizing modals on `ModalDialog.tsx` eliminates ~50 lines of boilerplate per modal.
- **Action**:
  - `useHomeHub.ts` (~85 lines): Central hook for tabs, categories, search queries, template loading, file/folder dialogs, filtering.
  - `HomePage.tsx` (~75 lines): Root container, titlebar header, sidebar, content tab router.
  - `HomeSidebar.tsx` (~70 lines): Sidebar navigation, exit button, tab buttons, custom format CTA.
  - `QuickStartGrid.tsx` (~70 lines): Blueprint cards (Blank MD, Blank LaTeX, IEEE, etc.).
  - `RecentFilesTable.tsx` (~80 lines): Streamlined recent files table.
  - `TemplatesGallery.tsx` (~75 lines) & `TemplateCard.tsx` (~55 lines): Modular templates view.
  - Compact `ModalDialog.tsx` to ~85 lines, and standardize all modals to wrap `<ModalDialog>`.

---

## 3. Caveats
- **Electron vs Browser Runtime**: All file dialog triggers (`window.electronAPI.openFileDialog`, `openDirectoryDialog`, `readFile`, `showItemInFolder`) must retain their `<input type="file">` fallbacks so the app runs seamlessly in browser development and test environments.
- **Keybinding Integration**: `CommandPaletteModal` needs to trigger registered commands via `commandRegistry.getAllCommands()` and pass the execution context (`execContext`).
- **Drag & Drop Overlay in WorkspaceLayout**: `WorkspaceLayout.tsx` handles drag-and-drop file loading; extracting this to `useDragAndDropDoc.ts` (~50 lines) will ensure `WorkspaceLayout.tsx` drops from 125 lines to ~70 lines.
- **No Scope Bloat**: Investigation is strictly read-only. Source code remains untouched until implementation phase.

---

## 4. Conclusion
The proposed architecture completely satisfies the One Screen Rule (all resulting files <= 100 lines, target 50-90 lines), achieves clean separation of concerns between presentation and domain hooks, fully modularizes the titlebar, command palette, editor tooling, inspector dock, and welcome hub, and prepares the codebase for seamless deletion of the deprecated office ribbon.

### Comprehensive Target Architecture & Line Count Budget:
| Target Path | Type | Est. Lines | Status |
|---|---|---|---|
| `src/components/navigation/Navbar.tsx` | UI | ~55 lines | Refactor |
| `src/components/navigation/CommandPaletteTrigger.tsx` | UI | ~40 lines | New |
| `src/components/navigation/TabBar.tsx` | UI | ~55 lines | Refactor |
| `src/components/navigation/TabItem.tsx` | UI | ~55 lines | New |
| `src/components/navigation/TabContextMenu.tsx` | UI | ~65 lines | New |
| `src/components/navigation/HeaderActions.tsx` | UI | ~60 lines | Refactor |
| `src/components/navigation/ThemeDropdown.tsx` | UI | ~50 lines | New |
| `src/components/navigation/ExportDropdown.tsx` | UI | ~55 lines | New |
| `src/hooks/useHeaderActions.ts` | Hook | ~75 lines | Refactor |
| `src/components/modals/CommandPaletteModal.tsx` | Modal | ~75 lines | Refactor |
| `src/components/modals/CommandPaletteItem.tsx` | Modal | ~45 lines | New |
| `src/hooks/useCommandPalette.ts` | Hook | ~85 lines | New |
| `src/components/inspector/InspectorDock.tsx` | UI | ~65 lines | New (replaces RightSidePanel) |
| `src/components/inspector/InspectorHeader.tsx` | UI | ~60 lines | New |
| `src/components/inspector/OutlineNavigator.tsx` | UI | ~70 lines | New |
| `src/components/inspector/InspectorStatsFooter.tsx` | UI | ~45 lines | New |
| `src/components/inspector/ProjectExplorer.tsx` | UI | ~70 lines | New |
| `src/components/inspector/ProjectTreeNode.tsx` | UI | ~70 lines | New |
| `src/hooks/useOutlineNavigator.ts` | Hook | ~65 lines | New |
| `src/hooks/useProjectExplorer.ts` | Hook | ~75 lines | New |
| `src/components/editor/EditorActionBar.tsx` | UI | ~55 lines | Refactor |
| `src/components/editor/action-bar/ModeAndHeadingControls.tsx` | UI | ~60 lines | New |
| `src/components/editor/action-bar/InlineFormatControls.tsx` | UI | ~70 lines | New |
| `src/components/editor/action-bar/InsertActionControls.tsx` | UI | ~65 lines | New |
| `src/components/editor/action-bar/EditorViewControls.tsx` | UI | ~70 lines | New |
| `src/components/editor/FloatingBubbleMenu.tsx` | UI | ~75 lines | Refactor |
| `src/hooks/useFloatingBubblePosition.ts` | Hook | ~65 lines | New |
| `src/components/editor/SymbolPaletteDrawer.tsx` | UI | ~85 lines | Refactor |
| `src/components/editor/paletteData.ts` | Data | ~80 lines | New |
| `src/components/ui/ModalDialog.tsx` | UI Primitive | ~85 lines | Refactor |
| `src/components/home/HomePage.tsx` | UI | ~75 lines | Refactor |
| `src/components/home/HomeSidebar.tsx` | UI | ~70 lines | New |
| `src/components/home/QuickStartGrid.tsx` | UI | ~70 lines | New |
| `src/hooks/useHomeHub.ts` | Hook | ~85 lines | New |
| `src/components/home/RecentFilesTable.tsx` | UI | ~80 lines | Refactor |
| `src/components/home/TemplatesGallery.tsx` | UI | ~75 lines | Refactor |
| `src/components/home/TemplateCard.tsx` | UI | ~55 lines | New |

---

## 5. Verification Method
1. **File Line Count Verification**:
   Inspect all source files in `src/` to confirm that every file is strictly <= 100 lines.
2. **TypeScript Compilation Check**:
   `npx tsc --noEmit`
   Verify 0 compilation errors across all new and refactored components.
3. **Vite Production Build**:
   `node node_modules/vite/bin/vite.js build`
   Confirm production bundle succeeds with zero errors.
4. **Functional & UI Verification**:
   - Navigation: Tab switching, context menu, new tab button, theme dropdown, export dropdown, settings toggle.
   - Command Palette: Press `Ctrl+P`, verify search query filtering, arrow navigation, enter key execution of commands, tab switching, and heading navigation.
   - Inspector Dock: Toggle with `Alt+P` and `Alt+B`, verify Contents outline filtering, click-to-heading scroll, document statistics, file explorer tree navigation, and active file badge.
   - Editor Tooling: Verify format buttons in EditorActionBar (headings, bold, italic, code, color highlights, lists, inserts, word wrap, font size stepper) and FloatingBubbleMenu on text selection.
   - Welcome Hub: Verify home tabs (Home, Templates, Open, Recent), template generation, recent documents opening, and folder browsing.
   - Modals: Verify standardized `ModalDialog` handles Esc and backdrop dismissal across all modal dialogs.
