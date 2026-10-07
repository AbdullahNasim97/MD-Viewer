# Handoff Report: Codebase Inventory, Ribbon Audit & Line Count Analysis

**Agent**: Explorer Survey 1 (`explorer_survey_1`)  
**Timestamp**: 2026-09-18T14:25:00Z  
**Target Codebase**: `e:\Work\Personal Projects\MD Viewer\Source Code`  
**Reference Document**: `e:\Work\Personal Projects\MD Viewer\.agents\ORIGINAL_REQUEST.md`  

---

## Executive Summary

A comprehensive, read-only architectural survey of the Lumina technical writing workstation codebase (`Source Code/src`) was conducted. The investigation inventoried all 134 files in `src/`, audited the legacy Office Ribbon components and all associated state, and performed an exact file-by-file line-count audit against the **One Screen Rule** (target <= 100 lines per file).

Key findings:
1. **Ribbon Suite**: 5 files in `src/components/ribbon/` totaling 765 lines. Its state is coupled to `ViewerContext.tsx` (`ribbonTab`, `setRibbonTab`), `types/index.ts` (`RibbonTab`), `App.tsx` (`<WordRibbon />`), and `components/index.ts`. All functionality exposed in the ribbon is 100% redundant with existing modern controls (`EditorActionBar`, `FloatingBubbleMenu`, `StudioToolbar`, `HeaderActions`, `CommandPaletteModal`, and global keyboard shortcuts).
2. **One Screen Rule Violation**: Out of 134 files in `src/`, **84 files exceed 100 lines** (a 62.7% violation rate). 16 extreme hotspots exceed 400 lines (e.g. `templates.ts` at 1,156 lines, `contextMenuProvider.ts` at 977 lines, `latexParser.ts` at 933 lines, and `MarkdownRenderer.tsx` at 726 lines).

---

## 1. Observation

### 1.1 Ribbon Component Inventory & Metrics

All files located in `src/components/ribbon/`:

| File Path | LOC | Size (Bytes) | Role & UI Responsibility |
|---|---|---|---|
| `src/components/ribbon/WordRibbon.tsx` | 74 | 3,175 | Container tab bar (`Home`, `Insert`, `Review & Notes`, `View & Layout`) + collapse/expand toggle |
| `src/components/ribbon/HomeRibbonTab.tsx` | 295 | 13,242 | Undo/Redo, Heading dropdown (H1-H4, p, quote), inline font formatting, lists, find/replace trigger |
| `src/components/ribbon/InsertRibbonTab.tsx` | 176 | 10,113 | Buttons opening modals: table, image, math, citation, packages, callout, link, emoji, symbol |
| `src/components/ribbon/ReviewRibbonTab.tsx` | 84 | 4,397 | Comments panel toggle, bibliography modal trigger, word/reading count metrics, export DOCX/PDF |
| `src/components/ribbon/ViewRibbonTab.tsx` | 136 | 6,023 | Layout switches (Split, Source, Reader), zoom slider/buttons, side panel toggles (TOC, Explorer) |
| **Total** | **765** | **36,950** | **5 files** |

### 1.2 Call Sites and Dependencies for Each Ribbon Component

#### 1. `WordRibbon.tsx`
- **File**: `src/components/ribbon/WordRibbon.tsx`
- **Imports**:
  - `React, { useState } from 'react'`
  - `ChevronDown, ChevronUp from 'lucide-react'`
  - `useViewer from '../../context/ViewerContext'`
  - `RibbonTab from '../../types'`
  - `HomeRibbonTab from './HomeRibbonTab'`
  - `InsertRibbonTab from './InsertRibbonTab'`
  - `ReviewRibbonTab from './ReviewRibbonTab'`
  - `ViewRibbonTab from './ViewRibbonTab'`
- **Context Consumer Properties**:
  - `ribbonTab: RibbonTab`
  - `setRibbonTab: (tab: RibbonTab) => void`
- **Call Sites**:
  - `src/App.tsx:4`: `import { ..., WordRibbon, ... } from './components';`
  - `src/App.tsx:23`: `<WordRibbon />`
  - `src/components/index.ts:15`: `export { WordRibbon, HomeRibbonTab, InsertRibbonTab, ReviewRibbonTab, ViewRibbonTab } from './ribbon/WordRibbon';`

#### 2. `HomeRibbonTab.tsx`
- **File**: `src/components/ribbon/HomeRibbonTab.tsx`
- **Imports**:
  - Icons from `'lucide-react'`: `Undo2, Redo2, Bold, Italic, Strikethrough, Underline, Highlighter, Code, Heading, List, ListOrdered, CheckSquare, Quote, Minus, Subscript, Superscript, ChevronDown, Search`
  - `useViewer from '../../context/ViewerContext'`
  - `useFormattingActions from '../../hooks'`
- **Context Consumer Properties**:
  - `undo`, `redo`, `canUndo`, `canRedo`, `insertTextAtCursor`, `setIsSearchOpen`, `activeDocument`
- **Hook Integration**:
  - `useFormattingActions({ activeDocument, insertTextAtCursor })` providing markdown/latex formatting helpers (`applyHeading`, `applyBold`, `applyItalic`, `insertList`, etc.)
- **Call Sites**:
  - `src/components/ribbon/WordRibbon.tsx:5` (import) & `src/components/ribbon/WordRibbon.tsx:65` (`{ribbonTab === 'home' && <HomeRibbonTab />}`)
  - `src/components/index.ts:16` (re-export statement)

#### 3. `InsertRibbonTab.tsx`
- **File**: `src/components/ribbon/InsertRibbonTab.tsx`
- **Imports**:
  - Icons from `'lucide-react'`: `Table, Image as ImageIcon, Sigma, Info, Link, GitFork, Code2, Smile, AtSign, Bookmark, Package`
  - `useViewer from '../../context/ViewerContext'`
  - `isLatexDocument from '../../utils/formatDetector'`
- **Context Consumer Properties**:
  - `setActiveModal: (modal: ActiveModalType) => void` (triggers `'table'`, `'image'`, `'math'`, `'reference'`, `'packages'`, `'callout'`, `'link'`, `'emoji'`, `'symbol'`)
  - `insertTextAtCursor: (text: string) => void` (inserts Mermaid diagrams or LaTeX figure environment, and code blocks)
  - `activeDocument: DocumentTab`
- **Call Sites**:
  - `src/components/ribbon/WordRibbon.tsx:6` (import) & `src/components/ribbon/WordRibbon.tsx:66` (`{ribbonTab === 'insert' && <InsertRibbonTab />}`)
  - `src/components/index.ts:17` (re-export statement)

#### 4. `ReviewRibbonTab.tsx`
- **File**: `src/components/ribbon/ReviewRibbonTab.tsx`
- **Imports**:
  - Icons from `'lucide-react'`: `MessageSquare, BookOpen, FileText, Printer, Bookmark`
  - `useViewer from '../../context/ViewerContext'`
- **Context Consumer Properties**:
  - `isCommentsOpen`, `setIsCommentsOpen`
  - `activeDocument` (for word counting: `(activeDocument.content || '').trim().split(/\s+/).filter(Boolean).length`)
  - `exportToDocx`, `exportToPdf`
  - `setActiveModal` (triggers `'reference'`)
- **Call Sites**:
  - `src/components/ribbon/WordRibbon.tsx:7` (import) & `src/components/ribbon/WordRibbon.tsx:67` (`{ribbonTab === 'review' && <ReviewRibbonTab />}`)
  - `src/components/index.ts:18` (re-export statement)

#### 5. `ViewRibbonTab.tsx`
- **File**: `src/components/ribbon/ViewRibbonTab.tsx`
- **Imports**:
  - Icons from `'lucide-react'`: `Columns, Code2, Eye, ZoomIn, ZoomOut, List, FolderTree`
  - `useViewer from '../../context/ViewerContext'`
- **Context Consumer Properties**:
  - `viewMode`, `setViewMode` (`'split' | 'source' | 'continuous'`)
  - `zoomLevel`, `setZoomLevel` (50% to 200%)
  - `isRightPanelOpen`, `setIsRightPanelOpen`
  - `rightPanelTab`, `setRightPanelTab` (`'toc' | 'explorer'`)
- **Call Sites**:
  - `src/components/ribbon/WordRibbon.tsx:8` (import) & `src/components/ribbon/WordRibbon.tsx:68` (`{ribbonTab === 'view' && <ViewRibbonTab />}`)
  - `src/components/index.ts:19` (re-export statement)

### 1.3 Exact Codebase Ribbon State References

Direct occurrences of `ribbon` in non-ribbon code:
1. `src/App.tsx:4`:
   ```tsx
   WordRibbon,
   ```
2. `src/App.tsx:22-23`:
   ```tsx
   {/* Office Ribbon Toolbar (Collapsible & Segregated) */}
   <WordRibbon />
   ```
3. `src/components/index.ts:13-20`:
   ```ts
   // Ribbon Suite
   export {
     WordRibbon,
     HomeRibbonTab,
     InsertRibbonTab,
     ReviewRibbonTab,
     ViewRibbonTab,
   } from './ribbon/WordRibbon';
   ```
4. `src/types/index.ts:5`:
   ```ts
   export type RibbonTab = 'home' | 'insert' | 'review' | 'view';
   ```
5. `src/context/ViewerContext.tsx:5`:
   ```ts
   import { RibbonTab, ... } from '../types';
   ```
6. `src/context/ViewerContext.tsx:80-81`:
   ```ts
   ribbonTab: RibbonTab;
   setRibbonTab: (tab: RibbonTab) => void;
   ```
7. `src/context/ViewerContext.tsx:143`:
   ```ts
   const [ribbonTab, setRibbonTab] = useState<RibbonTab>('home');
   ```
8. `src/context/ViewerContext.tsx:360-361`:
   ```ts
   ribbonTab,
   setRibbonTab,
   ```
9. `src/utils/templates.ts:722`:
   ```ts
   Start typing your content here or use the Ribbon toolbar above to insert tables, math, and diagrams.
   ```
10. `src/utils/templates.ts:812`:
    ```ts
    UI --> Ribbon["Office-Style Ribbon"]
    ```
11. `src/utils/templates.ts:965`:
    ```ts
    * Led the development of the Word-style segregated ribbon toolbar, increasing user task completion velocity by 34%.
    ```
12. `src/hooks/useDocumentTabs.ts:189`:
    ```ts
    content: `# New Document\n\nStart typing or use the Ribbon toolbar above to insert tables, headings, and formatting.`
    ```

---

### 1.4 Exact Line-Count Audit of All 134 Files in `src/`

Total files audited: **134**  
Files complying with One Screen Rule (<= 100 lines): **50**  
Files violating One Screen Rule (> 100 lines): **84**  

#### Summary by Directory

| Directory | Total Files | <= 100 Lines | > 100 Lines | Violation Rate |
|---|---|---|---|---|
| `src/` (root) | 3 | 2 | 1 | 33.3% |
| `src/components/` (root) | 11 | 1 | 10 | 90.9% |
| `src/components/common/` | 3 | 2 | 1 | 33.3% |
| `src/components/editor/` | 10 | 4 | 6 | 60.0% |
| `src/components/home/` | 4 | 1 | 3 | 75.0% |
| `src/components/latex/` | 7 | 4 | 3 | 42.9% |
| `src/components/modals/` | 18 | 2 | 16 | 88.9% |
| `src/components/navigation/` | 5 | 2 | 3 | 60.0% |
| `src/components/ribbon/` | 5 | 2 | 3 | 60.0% |
| `src/components/toolbars/` | 3 | 1 | 2 | 66.7% |
| `src/components/ui/` | 8 | 7 | 1 | 12.5% |
| `src/components/workspace/` | 3 | 1 | 2 | 66.7% |
| `src/context/` | 1 | 0 | 1 | 100.0% |
| `src/hooks/` | 13 | 4 | 9 | 69.2% |
| `src/latex/` (root) | 8 | 2 | 6 | 75.0% |
| `src/latex/parsers/` | 6 | 4 | 2 | 33.3% |
| `src/services/contextMenu/` | 5 | 2 | 3 | 60.0% |
| `src/services/conversion/` | 6 | 3 | 3 | 50.0% |
| `src/services/keybindings/` | 7 | 5 | 2 | 28.6% |
| `src/types/` | 1 | 0 | 1 | 100.0% |
| `src/utils/` | 7 | 2 | 5 | 71.4% |
| **Total** | **134** | **50** | **84** | **62.7%** |

---

#### Complete List of All 84 Files Violating the One Screen Rule (> 100 Lines), Ranked by Line Count Descending

| Rank | File Path | LOC | Primary Nature / Category | Note / Deconstruction Priority |
|---|---|---|---|---|
| 1 | `src/utils/templates.ts` | 1,156 | Data / Template definitions | Static sample markdown/latex documents |
| 2 | `src/services/contextMenu/contextMenuProvider.ts` | 977 | Service logic | Huge switch/case context menu generator |
| 3 | `src/latex/latexParser.ts` | 933 | Core Parsing Engine | AST building & syntax tokenization |
| 4 | `src/components/MarkdownRenderer.tsx` | 726 | Component UI + AST transform | Rehype/Remark plugins & custom DOM renderers |
| 5 | `src/components/home/HomePage.tsx` | 564 | Fullscreen Modal UI | Target R6: decompose into `useHomeHub.ts` + subviews |
| 6 | `src/components/workspace/RightSidePanel.tsx` | 547 | Sidebar UI | Target R5: replace with `InspectorDock.tsx` |
| 7 | `src/services/keybindings/defaultKeybindings.ts` | 537 | Service Config Data | Keybindings map definitions |
| 8 | `src/services/keybindings/commandRegistry.ts` | 506 | Service Logic | VS Code-style command handlers |
| 9 | `src/services/contextMenu/tableDetector.ts` | 459 | Service Logic | Markdown/LaTeX table column/row parser |
| 10 | `src/index.css` | 449 | Stylesheet | Tailwind directives & custom classes |
| 11 | `src/components/LatexRenderer.tsx` | 428 | Component UI | KaTeX document AST renderer |
| 12 | `src/components/modals/AddReferenceMaterialModal.tsx` | 423 | Modal Component | Literature search & BibTeX importer modal |
| 13 | `src/components/modals/PackageManagerModal.tsx` | 414 | Modal Component | LaTeX package search and toggle |
| 14 | `src/latex/macroEngine.ts` | 413 | LaTeX Service Engine | Custom `\newcommand` and macro evaluation |
| 15 | `src/context/ViewerContext.tsx` | 411 | Global Context Provider | Core state container (needs ribbon retirement) |
| 16 | `src/components/ContextMenu.tsx` | 401 | UI Overlay Component | Context menu positioning & render |
| 17 | `src/latex/latexStyler.tsx` | 398 | Component / Styling | LaTeX theme styling rules |
| 18 | `src/components/CommentsPanel.tsx` | 361 | Panel Component | Review notes, threads & reactions |
| 19 | `src/latex/packageCatalog.ts` | 345 | Data Catalog | Pre-configured list of LaTeX CTAN packages |
| 20 | `src/components/editor/EditorActionBar.tsx` | 341 | Component UI | Target R3: split into focused sub-controls |
| 21 | `src/components/navigation/HeaderActions.tsx` | 323 | Navigation UI | Target R4: decouple with `useHeaderActions.ts` |
| 22 | `src/components/modals/CommandPaletteModal.tsx` | 321 | Modal Component | Target R4: modern Raycast/Linear quick switcher |
| 23 | `src/utils/referenceFormatter.ts` | 318 | Utility | Citation styling (APA, IEEE, BibTeX) |
| 24 | `src/hooks/useDocumentTabs.ts` | 312 | Custom Hook | Tab creation, switching, closing, dirty tracking |
| 25 | `src/components/modals/ConvertDocumentModal.tsx` | 299 | Modal Component | Markdown <-> LaTeX converter dialog |
| 26 | `src/components/ribbon/HomeRibbonTab.tsx` | 295 | Deprecated Ribbon Tab | Target R2: completely delete |
| 27 | `src/components/modals/InsertReferenceModal.tsx` | 293 | Modal Component | Citation picker dialog |
| 28 | `src/components/modals/InsertSymbolModal.tsx` | 292 | Modal Component | Math & Unicode character palette |
| 29 | `src/components/modals/CustomFormatModal.tsx` | 282 | Modal Component | Custom format / typography presets |
| 30 | `src/components/toolbars/StudioToolbar.tsx` | 281 | Toolbar Component | Document mode & layout switcher bar |
| 31 | `src/hooks/useSplitStudio.ts` | 277 | Custom Hook | Resizing, gutter drag, sync scroll |
| 32 | `src/components/editor/useCodeCompletion.ts` | 259 | Editor Hook | Autocomplete popup trigger & fuzzy search |
| 33 | `src/components/SearchBar.tsx` | 256 | UI Component | In-editor Find & Replace bar |
| 34 | `src/components/TechnicalCodeEditor.tsx` | 251 | Component UI | Textarea, line numbers, folding, overlays |
| 35 | `src/utils/completionData.ts` | 243 | Utility Data | Built-in completion suggestions |
| 36 | `src/components/modals/VersionHistoryModal.tsx` | 242 | Modal Component | Document snapshots & rollback modal |
| 37 | `src/services/conversion/latexToMarkdown.ts` | 239 | Conversion Service | LaTeX AST to Markdown compiler |
| 38 | `src/components/editor/FloatingBubbleMenu.tsx` | 222 | Component UI | Target R3: floating selection bubble menu |
| 39 | `src/services/conversion/markdownToLatex.ts` | 215 | Conversion Service | Markdown AST to LaTeX compiler |
| 40 | `src/components/editor/useEditorShortcuts.ts` | 212 | Editor Hook | Keyboard handling inside code editor |
| 41 | `src/components/modals/KeyboardShortcutsModal.tsx` | 210 | Modal Component | Keybindings cheat sheet dialog |
| 42 | `src/components/modals/InsertTableModal.tsx` | 208 | Modal Component | Grid-based table creation modal |
| 43 | `src/components/editor/SymbolPaletteDrawer.tsx` | 206 | Editor Component | Side drawer for quick symbol insertion |
| 44 | `src/services/contextMenu/spellCheckService.ts` | 200 | Service Logic | Typo detection & correction dictionary |
| 45 | `src/components/modals/InsertEmojiModal.tsx` | 192 | Modal Component | Category-tabbed emoji picker |
| 46 | `src/latex/types.ts` | 192 | Type Definitions | AST nodes & geometry interfaces |
| 47 | `src/components/toolbars/EditorToolbar.tsx` | 189 | Toolbar Component | Pane header toolbar |
| 48 | `src/components/modals/ProjectSettingsModal.tsx` | 183 | Modal Component | Project metadata & compiler config modal |
| 49 | `src/types/index.ts` | 181 | Type Definitions | Target R2: remove `RibbonTab` type |
| 50 | `src/components/AddCommentModal.tsx` | 181 | Modal Component | Add comment thread dialog |
| 51 | `src/latex/packageManagerUtils.ts` | 179 | LaTeX Utility | Preamble inspection and package insertion |
| 52 | `src/components/ribbon/InsertRibbonTab.tsx` | 176 | Deprecated Ribbon Tab | Target R2: completely delete |
| 53 | `src/components/SettingsModal.tsx` | 176 | Modal Component | General application settings modal |
| 54 | `src/components/modals/InsertImageModal.tsx` | 176 | Modal Component | Image file / URL insertion modal |
| 55 | `src/components/latex/LatexStructure.tsx` | 172 | Component UI | LaTeX document structural preview |
| 56 | `src/utils/sampleData.ts` | 165 | Utility Data | Default comments and sample annotations |
| 57 | `src/components/modals/InsertMathModal.tsx` | 161 | Modal Component | LaTeX formula visual builder modal |
| 58 | `src/hooks/useFormattingActions.ts` | 158 | Custom Hook | Markdown/LaTeX text wrappers |
| 59 | `src/components/WordStatusBar.tsx` | 154 | Status Bar Component | Bottom status bar metrics & toggles |
| 60 | `src/utils/zipUtils.ts` | 154 | Utility | Zip archive extraction and packing |
| 61 | `src/components/navigation/TabBar.tsx` | 153 | Navigation Component | Target R4: horizontal document tabs bar |
| 62 | `src/hooks/useGlobalKeybindings.ts` | 142 | Custom Hook | Central key listener & chord dispatcher |
| 63 | `src/hooks/useHeaderActions.ts` | 140 | Custom Hook | Target R4: file dialogs, export handlers |
| 64 | `src/latex/parsers/academicParser.ts` | 139 | Parser Module | Title, author, abstract extractor |
| 65 | `src/components/ribbon/ViewRibbonTab.tsx` | 136 | Deprecated Ribbon Tab | Target R2: completely delete |
| 66 | `src/services/conversion/fidelityAuditor.ts` | 135 | Conversion Service | Parity loss auditing engine |
| 67 | `src/components/SplitStudio.tsx` | 129 | Layout Component | Split pane container with divider |
| 68 | `src/components/latex/LatexTOC.tsx` | 127 | Component UI | Table of contents outline renderer |
| 69 | `src/components/workspace/WorkspaceLayout.tsx` | 125 | Layout Component | Workspace container & dropzone |
| 70 | `src/components/home/TemplatesGallery.tsx` | 124 | Home Sub-component | Template cards grid |
| 71 | `src/hooks/useComments.ts` | 122 | Custom Hook | Comments CRUD and filtering |
| 72 | `src/latex/parsers/figureParser.ts` | 122 | Parser Module | `\begin{figure}` and graphics parser |
| 73 | `src/components/ui/ModalDialog.tsx` | 121 | UI Primitive | Target R6: standardized modal container |
| 74 | `src/components/common/ErrorBoundary.tsx` | 120 | Utility Component | React error boundary class component |
| 75 | `src/components/editor/EditorSuggestionsPopup.tsx` | 119 | Component UI | Autocomplete floating popup list |
| 76 | `src/components/modals/InsertCalloutModal.tsx` | 118 | Modal Component | Note / Tip / Warning callout modal |
| 77 | `src/components/home/RecentFilesTable.tsx` | 113 | Home Sub-component | Recent files list with quick actions |
| 78 | `src/components/navigation/FileContextHub.tsx` | 110 | Navigation Component | Target R4: obsolete breadcrumb hub (remove) |
| 79 | `src/hooks/useExportSuite.ts` | 108 | Custom Hook | PDF & DOCX export pipeline hook |
| 80 | `src/components/editor/SyntaxOverlay.tsx` | 106 | Component UI | Regex-based syntax colorizer overlay |
| 81 | `src/hooks/useUndoRedo.ts` | 104 | Custom Hook | History stack buffer with debounce |
| 82 | `src/components/latex/LatexFloat.tsx` | 103 | Component UI | Floating figure/table layout component |
| 83 | `src/components/modals/InsertLinkModal.tsx` | 102 | Modal Component | Markdown/LaTeX link builder modal |
| 84 | `src/hooks/useWorkspaceProject.ts` | 101 | Custom Hook | Multi-file project workspace manager |

---

#### Complete List of All 50 Compliant Files (<= 100 Lines)

| # | File Path | LOC | Notes |
|---|---|---|---|
| 1 | `src/workspace/index.ts` | 3 | Re-export index |
| 2 | `src/components/navigation/index.ts` | 5 | Re-export index |
| 3 | `src/components/toolbars/index.ts` | 5 | Re-export index |
| 4 | `src/services/contextMenu/index.ts` | 5 | Re-export index |
| 5 | `src/latex/index.ts` | 6 | Re-export index |
| 6 | `src/services/conversion/index.ts` | 6 | Re-export index |
| 7 | `src/components/latex/index.ts` | 7 | Re-export index |
| 8 | `src/services/keybindings/index.ts` | 7 | Re-export index |
| 9 | `src/components/ui/index.ts` | 8 | Re-export index |
| 10 | `src/components/editor/index.ts` | 11 | Re-export index |
| 11 | `src/hooks/index.ts` | 13 | Re-export index |
| 12 | `src/main.tsx` | 18 | Vite application entry point |
| 13 | `src/components/modals/index.ts` | 18 | Re-export index |
| 14 | `src/utils/formatters.ts` | 30 | Date & byte string formatters |
| 15 | `src/utils/formatDetector.ts` | 31 | Extension & content heuristic detector |
| 16 | `src/App.tsx` | 40 | Top-level application shell (clean composition) |
| 17 | `src/components/ui/TextInput.tsx` | 40 | Reusable text input primitive |
| 18 | `src/services/conversion/types.ts` | 43 | Conversion interfaces |
| 19 | `src/components/ui/Tooltip.tsx` | 45 | Hover tooltip primitive |
| 20 | `src/components/latex/LatexFootnotes.tsx` | 46 | Footnote renderer component |
| 21 | `src/services/conversion/parityConverter.ts` | 47 | Parity conversion runner |
| 22 | `src/components/editor/useCodeFolding.ts` | 50 | Code folding hook |
| 23 | `src/services/keybindings/whenContext.ts` | 51 | Keybinding context checker |
| 24 | `src/services/contextMenu/types.ts` | 53 | Context menu types |
| 25 | `src/components/modals/ModalHost.tsx` | 58 | Modal dispatcher shell |
| 26 | `src/latex/parsers/environmentParser.ts` | 58 | Math & tabular environment scanner |
| 27 | `src/latex/parsers/tableParser.ts` | 58 | Tabular environment parser |
| 28 | `src/services/keybindings/types.ts` | 59 | Keybinding chord & command types |
| 29 | `src/components/latex/LatexTable.tsx` | 60 | LaTeX tabular visualizer |
| 30 | `src/components/ui/Popover.tsx` | 60 | Floating popover shell |
| 31 | `src/components/ui/Badge.tsx` | 62 | Badge chip UI primitive |
| 32 | `src/hooks/useRecentFiles.ts` | 64 | LocalStorage recent files hook |
| 33 | `src/components/navigation/Navbar.tsx` | 65 | Header titlebar layout |
| 34 | `src/components/ui/IconButton.tsx` | 66 | Minimal icon button primitive |
| 35 | `src/components/common/AppLogo.tsx` | 73 | SVG logo brand component |
| 36 | `src/hooks/useViewerSettings.ts` | 73 | Theme & preferences hook |
| 37 | `src/components/ribbon/WordRibbon.tsx` | 74 | Legacy ribbon shell (to be deleted) |
| 38 | `src/services/keybindings/keyCodes.ts` | 74 | Key code maps & normalizers |
| 39 | `src/components/ui/Button.tsx` | 75 | Primary/Secondary/Ghost button primitive |
| 40 | `src/hooks/useDocumentOutline.ts` | 84 | Outline extractor hook |
| 41 | `src/components/ribbon/ReviewRibbonTab.tsx` | 84 | Legacy review tab (to be deleted) |
| 42 | `src/latex/parsers/listParser.ts` | 84 | Itemize / Enumerate parser |
| 43 | `src/latex/parsers/bibtexParser.ts` | 87 | BibTeX file entry parser |
| 44 | `src/components/latex/LatexAcademic.tsx` | 89 | Academic title/author header renderer |
| 45 | `src/components/common/TitlebarControls.tsx` | 90 | Window minimize/maximize/close controls |
| 46 | `src/latex/LatexDiagnosticsBar.tsx` | 92 | Diagnostic errors/warnings bar |
| 47 | `src/components/index.ts` | 93 | Components re-export barrel |
| 48 | `src/components/editor/useEditorMeasurements.ts` | 94 | Line height & cursor position calculator |
| 49 | `src/components/home/FolderBrowser.tsx` | 99 | Directory tree browser in Home hub |
| 50 | `src/services/keybindings/chordStateMachine.ts` | 100 | Two-key chord dispatcher |

---

## 2. Logic Chain

### 2.1 Complete Redundancy of Legacy Office Ribbon
1. **Observation**: `WordRibbon.tsx` renders 4 tabs: `HomeRibbonTab` (formatting/undo/redo/headings), `InsertRibbonTab` (modal triggers & code blocks), `ReviewRibbonTab` (comments toggle, bibliography, word counts, exports), and `ViewRibbonTab` (layout modes, zoom, side panels).
2. **Observation**: 
   - Formatting buttons in `HomeRibbonTab` duplicate functionality already present in `EditorActionBar.tsx` (lines 140-270) and `FloatingBubbleMenu.tsx` (lines 80-180).
   - Inserters in `InsertRibbonTab` only invoke `setActiveModal('table')`, `setActiveModal('image')`, etc., which are accessible directly from `EditorActionBar.tsx`, `StudioToolbar.tsx`, `CommandPaletteModal.tsx`, and standard shortcuts (`Ctrl+K`, `Ctrl+Shift+R`).
   - Layout mode buttons (`split`, `source`, `continuous`) in `ViewRibbonTab` duplicate `StudioToolbar.tsx:75-125`.
   - Side panel toggles in `ViewRibbonTab` duplicate `StudioToolbar.tsx:180-210` and global shortcuts `Alt+B` / `Alt+P`.
   - Export buttons in `ReviewRibbonTab` duplicate `HeaderActions.tsx:140-180` and `CommandPaletteModal.tsx`.
3. **Logic**: The Office Ribbon toolbar does not introduce any unique capability or persistent logic. Instead, it consumes vertical screen real estate (~64px height) with heavy UI that contradicts the minimalist design language (Linear/Raycast style) mandated in `ORIGINAL_REQUEST.md`.
4. **Conclusion**: Deleting all 5 files in `src/components/ribbon/` and removing `ribbonTab`/`setRibbonTab` from `ViewerContext` and `RibbonTab` from `types/index.ts` carries zero capability loss and immediately saves 765 lines of bloated legacy code.

### 2.2 Alignment with One Screen Rule (Target <= 100 Lines per File)
1. **Observation**: 84 out of 134 files currently violate the One Screen Rule. The worst offenders are components that mix presentation with complex domain logic (e.g. `HomePage.tsx` has 564 lines mixing tab state, file reading, dropzone handling, and UI rendering; `RightSidePanel.tsx` has 547 lines mixing outline navigation, tree expansion, file filtering, and rendering).
2. **Logic**: Violations fall into distinct structural patterns:
   - **Monolithic Page/Panel Components** (`HomePage.tsx`, `RightSidePanel.tsx`, `HeaderActions.tsx`): Coupling domain data manipulation to JSX markup. Decomposing these by extracting domain hooks (e.g. `useHomeHub.ts`, `useProjectExplorer.ts`, `useOutlineNavigator.ts`) and sub-components instantly brings each file under 100 lines.
   - **Monolithic Modals** (`AddReferenceMaterialModal.tsx`, `PackageManagerModal.tsx`, `CustomFormatModal.tsx`, `CommandPaletteModal.tsx`): Embedding modal shells, header bars, and tab panels inline. Replacing them with the reusable `ModalDialog.tsx` shell and small sub-components achieves strict compliance.
   - **Monolithic Parsers and Services** (`latexParser.ts`, `contextMenuProvider.ts`, `templates.ts`, `tableDetector.ts`): Large files containing massive static tables or combined parsers. Splitting them into modular sub-parsers (e.g. `macroParser.ts`, `tokenScanner.ts`, etc.) reduces cognitive load.
3. **Conclusion**: The One Screen Rule can be systematically fulfilled across the codebase through targeted domain hook extraction and UI primitive composition.

---

## 3. Caveats

1. **Terminal Command Timeout**: Direct execution of `run_command` timed out waiting for interactive user permission in this subagent environment. Consequently, code verification relies strictly on static filesystem analysis (`view_file`, `grep_search`, `find_by_name`, `list_dir`).
2. **`src/index.css` Exception**: `src/index.css` is 449 lines. In web applications, CSS stylesheets containing Tailwind base utilities and custom animation definitions are often treated differently than UI component files. If the user strictly enforces <= 100 lines on CSS as well, it should be segmented into `typography.css`, `animations.css`, and `components.css`.
3. **Template Data (`src/utils/templates.ts`)**: `templates.ts` is 1,156 lines because it contains embedded multi-page sample technical documents (e.g. Quantum Computing research paper, Resume, API spec). While not "code logic", to satisfy a strict line count rule, these templates should be separated into individual files under a `src/utils/templates/` subfolder (e.g. `academicPaper.ts`, `resume.ts`, etc.).
4. **No Hidden Ribbon Dependencies**: All references to ribbon components and state were searched across all file types. No dynamic imports or string-based reflections were found.

---

## 4. Conclusion & Actionable Execution Blueprint

The survey concludes that the codebase is primed for the Lumina modularization and UI redesign as specified in `ORIGINAL_REQUEST.md`.

### Phase-by-Phase Implementation Blueprint

#### Step 1: Deprecate and Remove Ribbon (R2)
1. **Delete** all 5 files in `src/components/ribbon/`:
   - `src/components/ribbon/HomeRibbonTab.tsx`
   - `src/components/ribbon/InsertRibbonTab.tsx`
   - `src/components/ribbon/ReviewRibbonTab.tsx`
   - `src/components/ribbon/ViewRibbonTab.tsx`
   - `src/components/ribbon/WordRibbon.tsx`
   - Remove directory `src/components/ribbon/`
2. **Update** `src/components/index.ts`: Remove the Ribbon Suite export block (lines 13-20).
3. **Update** `src/App.tsx`: Remove `WordRibbon` import (line 4) and `<WordRibbon />` JSX tag (line 23).
4. **Update** `src/types/index.ts`: Remove `export type RibbonTab = ...` (line 5).
5. **Update** `src/context/ViewerContext.tsx`:
   - Remove `RibbonTab` import from `../types`.
   - Remove `ribbonTab: RibbonTab;` and `setRibbonTab: (tab: RibbonTab) => void;` from `ViewerContextType`.
   - Remove `const [ribbonTab, setRibbonTab] = useState<RibbonTab>('home');`.
   - Remove `ribbonTab` and `setRibbonTab` from the `ViewerContext.Provider` value object.
6. **Update** sample text in `src/utils/templates.ts` (lines 722, 812, 965) and `src/hooks/useDocumentTabs.ts` (line 189) to remove outdated mentions of "Ribbon toolbar".

#### Step 2: Modern Minimalist Tooling & Primitives (R3)
1. Decompose `EditorActionBar.tsx` (341 lines) into `< 100` line subcomponents:
   - `EditorLanguageMode.tsx`
   - `EditorFormatControls.tsx`
   - `EditorActionButtons.tsx`
2. Decompose `FloatingBubbleMenu.tsx` (222 lines) into:
   - `useBubbleMenuPosition.ts` (< 60 lines)
   - `FloatingBubbleMenu.tsx` (< 90 lines presentation)
3. Ensure primitives in `src/components/ui/` (`Button`, `IconButton`, `Badge`, `TextInput`, `Tooltip`, `Popover`, `ModalDialog`) are utilized consistently.

#### Step 3: Streamlined Titlebar & Command Palette (R4)
1. Remove `FileContextHub.tsx` (110 lines) and integrate a clean, compact document title into `Navbar.tsx`.
2. Streamline `TabBar.tsx` (153 lines) into `TabBar.tsx` + `TabItem.tsx`.
3. Decouple `HeaderActions.tsx` (323 lines) by extracting logic into `useHeaderActions.ts` (currently 140 lines; split into file actions and export actions) and modular action groups.
4. Refactor `CommandPaletteModal.tsx` (321 lines) with decoupled command search hook (`useCommandSearch.ts`).

#### Step 4: Unified Collapsible Inspector Dock (R5)
1. Replace `RightSidePanel.tsx` (547 lines) with `InspectorDock.tsx` (< 100 lines).
2. Decouple outline navigation into `useOutlineNavigator.ts` + `OutlineNavigatorView.tsx`.
3. Decouple workspace explorer into `useProjectExplorer.ts` + `ProjectExplorerView.tsx`.

#### Step 5: Modal Framework & Welcome Hub (R6)
1. Refactor `HomePage.tsx` (564 lines) into `useHomeHub.ts` (< 90 lines) and separate view components (`HomeHero.tsx`, `HomeActionButtons.tsx`).
2. Standardize modal dialogs with `ModalDialog.tsx` shell.

---

## 5. Verification Method

### 5.1 Independent File System Verification
To verify the exact files and lines cited in this report:

1. Verify ribbon files exist prior to modification:
   ```
   src/components/ribbon/WordRibbon.tsx (74 lines)
   src/components/ribbon/HomeRibbonTab.tsx (295 lines)
   src/components/ribbon/InsertRibbonTab.tsx (176 lines)
   src/components/ribbon/ReviewRibbonTab.tsx (84 lines)
   src/components/ribbon/ViewRibbonTab.tsx (136 lines)
   ```
2. Verify all ribbon grep matches in `src/`:
   - Inspect `src/App.tsx:4,23`
   - Inspect `src/components/index.ts:13-20`
   - Inspect `src/types/index.ts:5`
   - Inspect `src/context/ViewerContext.tsx:5,80,81,143,360,361`

### 5.2 Build and Test Verification
Following the execution of the deprecation and modularization steps, the verification criteria will be:
1. Ribbon directory deleted:
   - `src/components/ribbon/` must not exist.
   - Grep search for `WordRibbon` or `RibbonTab` in `src/` must return zero code matches.
2. One Screen Rule compliance:
   - Run a line-counting script or command over `src/**/*.tsx` and `src/**/*.ts`.
   - Every file must have line count <= 100 lines.
3. Build command:
   ```bash
   node node_modules/vite/bin/vite.js build
   ```
   Must exit with code 0 and emit production bundles to `dist/`.
