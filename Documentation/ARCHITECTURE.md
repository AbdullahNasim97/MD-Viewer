# LuminaMD / Lumina Writer — System Architecture & Refactoring Guide

**Document Version:** 2.0.0  
**Classification:** Technical Architecture & Codebase Refactoring Audit  
**Status:** Canonical Reference  

---

## 1. System Topology & Process Architecture

LuminaMD is engineered on Electron's multi-process architecture, isolating low-level OS operations from the user-facing React rendering engine:

```
┌────────────────────────────────────────────────────────────────────────┐
│                     WINDOWS OPERATING SYSTEM                           │
│     File Associations (.md, .markdown) │ Taskbar AppID │ File IO       │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
┌───────────────────────────────────▼────────────────────────────────────┐
│                    ELECTRON MAIN PROCESS                               │
│                    (electron/main.ts)                                  │
│   - Window Lifecycle (Frameless, WindowState, Bounds)                  │
│   - Single Instance Lock (requestSingleInstanceLock)                   │
│   - Native Dialogs (Open, Save, Export)                                │
│   - IPC Dispatcher & Security Policy Enforcer                          │
└───────────────────┬────────────────────────────────┬───────────────────┘
                    │                                │
    IPC Events      │                                │  Preload Bridge
    (Async / Sync)  │                                │  (contextIsolation)
                    │                                │
┌───────────────────▼────────────────────────────────▼───────────────────┐
│                    SECURE PRELOAD BRIDGE                               │
│                    (electron/preload.ts)                               │
│   - contextBridge.exposeInMainWorld('electronAPI', ...)                │
│   - Sanitized wrapper preventing direct Node.js access                 │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
┌───────────────────────────────────▼────────────────────────────────────┐
│                    RENDERER PROCESS (REACT 18)                         │
│                    (src/main.tsx -> src/App.tsx)                       │
│   - Central State: ViewerContext (Tabs, History, Settings, Theme)      │
│   - Top Shell: Navbar (Tabs, TitlebarControls, File Context Hub)       │
│   - Ribbon: WordRibbon (Home, Insert, Review, View)                    │
│   - Workspace: SplitStudio / TechnicalCodeEditor / MarkdownRenderer   │
│   - Overlays: HomePage Hub, Modals, ContextMenu, CommentsPanel         │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. IPC Interface Matrix (Full Contract)

All communication between the React Renderer and Node.js Main process is mediated through typed `ipcRenderer.invoke` calls:

| Channel | Direction | Request Payload | Return Value | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `dialog:openFile` | Renderer → Main | `void` | `OpenedFile[] \| null` | Native Windows multi-file selection dialog |
| `dialog:openDirectory` | Renderer → Main | `void` | `OpenDirectoryResult \| null` | Browse and scan folder for `.md` files |
| `file:read` | Renderer → Main | `filePath: string` | `{ content, name, success, error }` | Reads text file from disk into memory |
| `file:save` | Renderer → Main | `{ filePath?, content }` | `{ success, path, name, error }` | Saves buffer to existing path or prompts |
| `file:saveAs` | Renderer → Main | `{ defaultName, content }` | `{ success, path, name, error }` | Opens Save Dialog to save new file |
| `dialog:exportPdf` | Renderer → Main | `void` | `{ success, path, error }` | Invokes `webContents.printToPDF` |
| `dialog:exportHtml` | Renderer → Main | `{ htmlContent, defaultName }` | `{ success, path, error }` | Writes standalone HTML bundle to disk |
| `dialog:exportDocx` | Renderer → Main | `{ htmlContent, defaultName }` | `{ success, path, error }` | Converts HTML AST to OpenXML `.docx` |
| `app:setTitle` | Renderer → Main | `title: string` | `void` | Sets native window titlebar text |
| `window:minimize` | Renderer → Main | `void` | `void` | Minimizes frameless window |
| `window:maximize` | Renderer → Main | `void` | `void` | Toggles maximize / restore |
| `window:close` | Renderer → Main | `void` | `void` | Closes active window / terminates app |
| `window:isMaximized` | Renderer → Main | `void` | `boolean` | Queries maximized state |
| `shell:openExternal` | Renderer → Main | `url: string` | `{ success, error }` | Safely opens link in default web browser |
| `shell:showItemInFolder`| Renderer → Main | `filePath: string` | `{ success, error }` | Highlights file in Windows File Explorer |
| `file:opened-from-system`| Main → Renderer | `OpenedFile` (event push) | `void` | Broadcasts double-clicked file from OS |
| `window:maximized-change`| Main → Renderer | `isMax: boolean` (event push) | `void` | Syncs maximize/restore icon in UI |

---

## 3. Component Hierarchy & State Architecture

### 3.1 Central State Tree (`ViewerContext.tsx`)
The application state is centralized inside `ViewerContext`, which provides:
* **Tabs & Buffer:** `tabs: DocumentTab[]`, `activeTabId: string`, `activeDocument: DocumentTab`
* **Undo/Redo History Map:** `historyByTabId: Record<string, { past: string[], future: string[] }>` (supports per-document 30-step undo/redo with typing debouncing)
* **View Configuration:** `viewMode: 'split' | 'source' | 'continuous'`, `zoomLevel: number`
* **Theme & Appearance:** `theme: 'dark' | 'light' | 'sepia' | 'system'` (synchronized with `<html class="...">`)
* **Session Persistence:** Saves open tabs, active tab, recent files, and comments to `localStorage`

### 3.2 UI Component Tree

```
<ErrorBoundary (Root)>
 └── <ViewerProvider>
      └── <App>
           ├── <Navbar>
           │    ├── <AppLogo>
           │    ├── Document Tab Bar (List of open tabs + close buttons)
           │    ├── File Context Hub (Save status, file path preview)
           │    └── <TitlebarControls> (Minimize, Maximize, Close)
           ├── <WordRibbon>
           │    ├── Home Tab (Formatting, Headings, Lists)
           │    ├── Insert Tab (Table, Math, Diagram, Callout, Image modals)
           │    ├── Review Tab (Metrics, Comments toggle, Proofreading)
           │    └── View Tab (Mode selector, Outline toggle, Theme)
           ├── <main (Workspace)>
           │    ├── <OutlineSidebar> (TOC Heading Tree)
           │    ├── <ErrorBoundary (Editor Workspace)>
           │    │    ├── <SplitStudio> (Bi-directional Sync Split)
           │    │    │    ├── <TechnicalCodeEditor> (Left Code Pane)
           │    │    │    └── <MarkdownRenderer> (Right Render Pane)
           │    │    ├── <TechnicalCodeEditor> (Source Mode)
           │    │    └── <MarkdownRenderer> (Continuous Reader Mode)
           │    └── <CommentsPanel> (Right Margin Annotations)
           ├── <WordStatusBar> (Page, Line/Col, Word Count, Zoom Slider)
           ├── <HomePage> (Full-Screen Hub: Templates, Recent Files, Folders)
           ├── <ContextMenu> (Desktop Right-Click Action Hub)
           └── <Modals Container>
                ├── <InsertTableModal>
                ├── <InsertMathModal>
                ├── <InsertCalloutModal>
                ├── <InsertLinkModal>
                ├── <InsertImageModal>
                ├── <InsertEmojiModal>
                ├── <InsertSymbolModal>
                ├── <AddCommentModal>
                ├── <SearchBar>
                └── <SettingsModal>
```

---

## 4. Codebase Clutter Audit & Dead Code Analysis

An audit of `Source Code/src/components` reveals several deprecated, duplicate, or oversized files that contribute to codebase clutter and technical debt:

### 4.1 Identified Dead & Deprecated Files (Ready for Deletion)

| File Path | Size | Reason for Deletion / Consolidation |
| :--- | :--- | :--- |
| `src/components/VisualWordEditor.tsx` | `5.8 KB` | **Dead Code.** Obsolete WYSIWYG A4 page editor from earlier version; completely unmounted in `App.tsx`. |
| `src/components/WordEditor.tsx` | `277 B` | **Dead Code.** Deprecated wrapper around `VisualWordEditor.tsx`. |
| `src/components/EditorView.tsx` | `226 B` | **Dead Code.** Deprecated alias around `TechnicalCodeEditor.tsx`. |
| `src/components/ModeSwitcher.tsx` | `1.8 KB` | **Dead Code.** Zero usages in codebase. View switching is handled inside `Navbar` and `WordRibbon`. |
| `src/components/SplitStudio.tsx` | `89 B` | **Redundant Indirection.** Contains only `export { SplitStudio } from './OverleafSplitStudio'`. Should be merged directly into `SplitStudio.tsx`, and `OverleafSplitStudio.tsx` removed. |

### 4.2 Oversized Monoliths (Targeted for Modular Refactoring)

| Monolith File | Current Lines | Current Size | Proposed Decomposition Plan |
| :--- | :--- | :--- | :--- |
| `ViewerContext.tsx` | 956 lines | `32.6 KB` | Extract custom hooks: `useDocumentTabs.ts`, `useRecentFiles.ts`, `useExportSuite.ts`, `useUndoRedo.ts`. |
| `HomePage.tsx` | 830 lines | `35.6 KB` | Split into sub-components: `TemplatesGallery.tsx`, `RecentFilesList.tsx`, `FolderBrowser.tsx`. |
| `WordRibbon.tsx` | 680 lines | `33.2 KB` | Split by tab: `HomeRibbonTab.tsx`, `InsertRibbonTab.tsx`, `ReviewRibbonTab.tsx`, `ViewRibbonTab.tsx`. |
| `MarkdownRenderer.tsx`| 590 lines | `25.0 KB` | Extract sub-renderers: `CodeBlockRenderer.tsx`, `MermaidRenderer.tsx`, `TableRenderer.tsx`. |
| `Navbar.tsx` | 550 lines | `24.1 KB` | Extract: `TabBar.tsx`, `FileMenu.tsx`, `ExportMenu.tsx`. |

---

## 5. Target Clean Directory Structure Blueprint

Below is the target reorganized architecture after completing the recommended refactoring:

```
Source Code/
├── electron/
│   ├── main.ts                        # Electron Main process entrypoint
│   └── preload.ts                     # ContextBridge API definition
│
├── src/
│   ├── components/
│   │   ├── common/                    # Shared atomic UI components
│   │   │   ├── AppLogo.tsx            # SVG branding
│   │   │   ├── TitlebarControls.tsx   # Frameless window buttons (Min/Max/Close)
│   │   │   └── ErrorBoundary.tsx      # Multi-tier error boundary
│   │   │
│   │   ├── navigation/                # Application chrome & headers
│   │   │   ├── Navbar.tsx             # Main top navigation header
│   │   │   ├── TabBar.tsx             # Document tabs bar with context menu
│   │   │   ├── FileContextHub.tsx     # Active file status popover
│   │   │   └── WordStatusBar.tsx      # Bottom status bar & zoom controls
│   │   │
│   │   ├── ribbon/                    # MS Word-style segregated ribbon
│   │   │   ├── WordRibbon.tsx         # Master ribbon container
│   │   │   ├── HomeTab.tsx            # Typography, formatting, lists
│   │   │   ├── InsertTab.tsx          # Object insertion tools
│   │   │   ├── ReviewTab.tsx          # Metrics, annotations, proofreading
│   │   │   └── ViewTab.tsx            # Mode switcher, outline toggle, themes
│   │   │
│   │   ├── workspace/                 # Core editing and rendering surfaces
│   │   │   ├── SplitStudio.tsx        # Bi-directional synchronized split view
│   │   │   ├── TechnicalCodeEditor.tsx# Source code editor with line numbers
│   │   │   ├── MarkdownRenderer.tsx   # AST renderer container
│   │   │   ├── CodeBlockRenderer.tsx  # Highlight.js syntax highlighting & copy
│   │   │   ├── MermaidRenderer.tsx    # SVG diagram generator
│   │   │   └── OutlineSidebar.tsx     # Dynamic TOC outline tree
│   │   │
│   │   ├── home/                      # Word-style Home Page Hub
│   │   │   ├── HomePage.tsx           # Master Home Hub container
│   │   │   ├── TemplatesGallery.tsx   # Blueprint cards gallery
│   │   │   ├── RecentFilesList.tsx    # Recent documents table with search
│   │   │   └── FolderBrowser.tsx      # Workspace directory browser
│   │   │
│   │   ├── annotations/               # Review & comments
│   │   │   ├── CommentsPanel.tsx      # Margin comment thread drawer
│   │   │   └── AddCommentModal.tsx    # Comment creation modal
│   │   │
│   │   ├── modals/                    # Inserters and dialogs
│   │   │   ├── InsertTableModal.tsx
│   │   │   ├── InsertMathModal.tsx
│   │   │   ├── InsertCalloutModal.tsx
│   │   │   ├── InsertLinkModal.tsx
│   │   │   ├── InsertImageModal.tsx
│   │   │   ├── InsertEmojiModal.tsx
│   │   │   ├── InsertSymbolModal.tsx
│   │   │   ├── SearchBar.tsx
│   │   │   └── SettingsModal.tsx
│   │   │
│   │   └── context-menu/
│   │       └── ContextMenu.tsx        # Desktop right-click menu
│   │
│   ├── context/                       # State management & hooks
│   │   ├── ViewerContext.tsx          # Root Context Provider
│   │   ├── hooks/
│   │   │   ├── useDocumentTabs.ts     # Tab lifecycle & active document
│   │   │   ├── useRecentFiles.ts      # Recent files tracking & storage
│   │   │   ├── useUndoRedo.ts         # Per-tab undo/redo history stack
│   │   │   └── useExportSuite.ts      # PDF, DOCX, and HTML export pipeline
│   │   │
│   │   ├── types/
│   │   │   └── index.ts               # Canonical TypeScript interfaces
│   │   │
│   │   └── utils/
│   │       ├── sampleData.ts          # Default starter template
│   │       ├── formatters.ts          # File size & relative time formatters
│   │       └── templates.ts           # Document blueprint definitions
│   │
│   ├── App.tsx                        # Root layout orchestrator
│   ├── main.tsx                       # React DOM mounting entrypoint
│   └── index.css                      # Global Tailwind & typography styles
```

---

## 6. Completed Refactoring Roadmap & Status

All 4 phases of the modular architectural refactoring have been executed and verified:

* **Phase 1: Dead Code Removal [COMPLETED]**:
  * Deleted legacy and unused files: `VisualWordEditor.tsx`, `WordEditor.tsx`, `EditorView.tsx`, `ModeSwitcher.tsx`, and `OverleafSplitStudio.tsx`.
  * Verified compilation and clean exports.

* **Phase 2: Templates Modularization [COMPLETED]**:
  * Extracted template data structures into `src/utils/templates.ts`.
  * Enriched catalog with academic formats (IEEEtran, ACM, Springer LNCS, ArXiv, Thesis) and Markdown blueprints (Tables, Diagrams, Chat, CV).
  * Built interactive Custom Format Builder wizard (`CustomFormatModal.tsx`).

* **Phase 3: Context Hook Decomposition [COMPLETED]**:
  * Decomposed `ViewerContext.tsx` monolith into 6 focused custom hooks under `src/hooks/`:
    * `useDocumentTabs.ts`: Tab lifecycle, active file, dirty states, and autosave.
    * `useUndoRedo.ts`: Per-tab undo/redo history stacks and typing debounce grouping.
    * `useRecentFiles.ts`: Recent files tracking, storage synchronization, and sanitization.
    * `useComments.ts`: Comment annotations, targets, tags, and jumping.
    * `useExportSuite.ts`: Native PDF, Word (.docx), and HTML export pipeline.
    * `useViewerSettings.ts`: Settings, theme syncing, and zoom levels.
  * Streamlined `ViewerContext.tsx` down to a clean orchestrator preserving 100% public API compatibility.

* **Phase 4: Component Modularization & Semantic Directory Hierarchy [COMPLETED]**:
  * Grouped flat components into semantic feature domains:
    * `common/`: `AppLogo`, `TitlebarControls`, `ErrorBoundary`.
    * `navigation/`: `Navbar`, `TabBar`, `FileContextHub`, `WordStatusBar`.
    * `ribbon/`: `WordRibbon`, `HomeRibbonTab`, `InsertRibbonTab`, `ReviewRibbonTab`, `ViewRibbonTab`.
    * `home/`: `HomePage`, `TemplatesGallery`, `RecentFilesTable`, `FolderBrowser`.
    * `workspace/`: `SplitStudio`, `TechnicalCodeEditor`, `MarkdownRenderer`, `LatexRenderer`, `OutlineSidebar`, `ProjectExplorerSidebar`.
  * Extracted pure formatters into `src/utils/formatters.ts`.
  * Added central barrel export (`src/components/index.ts`) for unified, clean component access.

