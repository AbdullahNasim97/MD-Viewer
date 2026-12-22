# LuminaMD — System Architecture

**Document Version:** 3.0.0 (updated December 2026 for the September 2026 UI redesign)  
**Classification:** Technical Architecture Reference  

---

## 1. System Topology & Process Architecture

LuminaMD is engineered on Electron's multi-process architecture, isolating low-level OS operations from the user-facing React rendering engine:

```
┌────────────────────────────────────────────────────────────────────────┐
│                     WINDOWS OPERATING SYSTEM                           │
│     File Associations (.md, .tex, ...) │ Taskbar AppID │ File IO       │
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
│   - Top Shell: Navbar (Tabs, Command Palette Trigger, Header Actions)  │
│   - Workspace: SplitStudio / TechnicalCodeEditor / Markdown & LaTeX    │
│     renderers, with EditorActionBar and FloatingBubbleMenu             │
│   - Inspector Dock: Outline, Project Explorer, Comments                │
│   - Overlays: HomePage, ModalHost (incl. Command Palette), ContextMenu │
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
`ViewerContext` is the single provider for renderer state. It composes focused hooks from `src/hooks/` (`useDocumentTabs`, `useUndoRedo`, `useRecentFiles`, `useComments`, `useExportSuite`, `useViewerSettings`, `useWorkspaceProject`, `useDocumentOutline`) and exposes:
* **Tabs & Buffer:** `tabs`, `activeTabId`, `activeDocument`, `openDocument`, `insertTextAtCursor`
* **Undo/Redo:** per-tab `past` / `future` stacks capped at 30 entries (`useUndoRedo.ts`)
* **View Configuration:** `viewMode: 'split' | 'source' | 'continuous'`, `zoomLevel` (40–200% via commands)
* **Theme:** `ThemeMode = 'dark' | 'light' | 'sepia' | 'system'` (the title bar menu offers Dark, Light and Sepia)
* **Inspector Dock:** `isRightPanelOpen`, `rightPanelTab: 'outline' | 'explorer' | 'comments'`
* **Modals & Overlays:** `activeModal` (one of the `ActiveModalType` values in `types/index.ts`), `isSearchOpen`, `isSettingsOpen`, `isHomeOpen`
* **Session Persistence:** open tabs, recent files, comments and Split Studio state are stored in `localStorage`

### 3.2 Keybinding System (`src/services/keybindings/`)
* `defaultKeybindings.ts` maps key chords (including two-step chords such as `Ctrl+K M`) to command IDs, optionally scoped by a `when` context.
* `commandRegistry.ts` registers the commands that actually run (file, view, zoom, palette, settings, insert and convert actions).
* `chordStateMachine.ts` and `whenContext.ts` resolve multi-key chords and context; `useGlobalKeybindings.ts` attaches the window listener and shows pending chords in the status bar.
* Text-editing keys inside the editor (bold, italic, line comment, line move, auto-pairing, tab indent) are handled directly by `components/editor/useEditorShortcuts.ts`.
* Not every entry in `defaultKeybindings.ts` has a registered command yet (for example Go to Line, Zen Mode, Full Screen and Find in Files); those chords currently do nothing.

### 3.3 UI Component Tree

```
<ErrorBoundary (Root)>
 └── <ViewerProvider>
      └── <App>
           ├── <Navbar>                         (navigation/)
           │    ├── <AppLogo>
           │    ├── <TabBar> → <TabItem>, <TabContextMenu>
           │    ├── <CommandPaletteTrigger>     (opens the command palette)
           │    ├── <HeaderActions>             (useHeaderActions)
           │    │    ├── Open / Open Folder / Save / Find / Inspector toggle
           │    │    ├── <ThemeDropdown>        (Dark, Light, Sepia)
           │    │    ├── <ExportDropdown>       (PDF, Word, HTML, Save As)
           │    │    └── Settings
           │    └── <TitlebarControls>          (Minimize, Maximize, Close)
           ├── <WorkspaceLayout>                (workspace/; drag-and-drop open)
           │    ├── <ErrorBoundary (Workspace Canvas)>
           │    │    ├── viewMode 'split'      → <SplitStudio>
           │    │    │    ├── <StudioToolbar>   (toolbars/)
           │    │    │    ├── <TechnicalCodeEditor>
           │    │    │    └── <MarkdownRenderer> | <LatexRenderer>
           │    │    ├── viewMode 'source'     → <TechnicalCodeEditor>
           │    │    │    ├── <EditorActionBar> (editor/)
           │    │    │    │    ├── <ModeAndHeadingControls>
           │    │    │    │    ├── <InlineFormatControls>
           │    │    │    │    ├── <InsertActionControls>
           │    │    │    │    └── <EditorViewControls>
           │    │    │    ├── <FloatingBubbleMenu> (useFloatingBubblePosition)
           │    │    │    └── <SymbolPaletteDrawer>
           │    │    └── viewMode 'continuous' → <MarkdownRenderer> | <LatexRenderer>
           │    └── <InspectorDock>             (inspector/)
           │         ├── <InspectorHeader>      (Outline / Explorer / Comments tabs)
           │         ├── <OutlineNavigator>     (useOutlineNavigator)
           │         ├── <ProjectExplorer> → <ProjectTreeNode> (useProjectExplorer)
           │         ├── <CommentsPanel>
           │         └── <InspectorStatsFooter> (words, chars, read time)
           ├── <WordStatusBar>                  (counts, save state, language, view mode, zoom)
           ├── <ContextMenu>                    (services/contextMenu/)
           ├── <HomePage>                       (home/; useHomeHub; shown after the last tab closes)
           │    ├── <HomeSidebar>               (Home, Templates, Recent Files)
           │    ├── <QuickStartGrid>
           │    ├── <RecentFilesTable>
           │    └── <TemplatesGallery> → <TemplateCard>
           └── <ModalHost>                      (modals/)
                ├── <SearchBar>, <SettingsModal>, <AddCommentModal>
                ├── <CommandPaletteModal> → <CommandPaletteItem> (useCommandPalette)
                ├── Insert: Table, Image, Math, Callout, Link, Emoji, Symbol, Reference
                ├── LaTeX: <PackageManagerModal>, <ProjectSettingsModal>, <AddReferenceMaterialModal>
                └── <ConvertDocumentModal>, <KeyboardShortcutsModal>, <VersionHistoryModal>
```

`TechnicalCodeEditor` mounts the action bar, bubble menu and symbol palette in both Split and Code modes.

---

## 4. Source Directory Structure

```
Source Code/
├── electron/
│   ├── main.ts                 # Main process: window, dialogs, IPC, export
│   └── preload.ts              # contextBridge API (window.electronAPI)
├── scripts/
│   ├── generate-icons.cjs, bump-version.cjs, cleanup-release.cjs
│   └── verify-modularization.cjs   # Architecture rule checker
├── tests/tier1-feature-coverage/   # one-screen-rule, zero-ribbon, minimalist-tooling
└── src/
    ├── App.tsx, main.tsx, index.css
    ├── context/ViewerContext.tsx
    ├── hooks/                  # Domain hooks (tabs, undo, export, palette, inspector, home, ...)
    ├── types/index.ts
    ├── components/
    │   ├── common/             # AppLogo, TitlebarControls, ErrorBoundary
    │   ├── navigation/         # Navbar, TabBar, TabItem, TabContextMenu, CommandPaletteTrigger,
    │   │                       # HeaderActions, ThemeDropdown, ExportDropdown
    │   ├── editor/             # EditorActionBar, action-bar/*, FloatingBubbleMenu,
    │   │                       # SymbolPaletteDrawer, gutter, suggestions, folding
    │   ├── inspector/          # InspectorDock, InspectorHeader, OutlineNavigator,
    │   │                       # ProjectExplorer, ProjectTreeNode, InspectorStatsFooter
    │   ├── home/               # HomePage, HomeSidebar, QuickStartGrid, RecentFilesTable,
    │   │                       # TemplatesGallery, TemplateCard, FolderBrowser
    │   ├── modals/             # ModalHost and all dialogs, including CommandPaletteModal
    │   ├── markdown/           # CodeBlock, MermaidDiagram, CalloutAlert, markdownComponents
    │   ├── latex/              # LaTeX preview building blocks
    │   ├── toolbars/           # StudioToolbar (Split view)
    │   ├── ui/                 # Button, IconButton, Badge, TextInput, Popover, Tooltip, ModalDialog
    │   ├── workspace/          # WorkspaceLayout
    │   └── (root)              # TechnicalCodeEditor, SplitStudio, MarkdownRenderer, LatexRenderer,
    │                           # CommentsPanel, ContextMenu, SearchBar, SettingsModal, WordStatusBar
    ├── latex/                  # LaTeX parser, macro engine, package catalog, inline renderer
    ├── services/
    │   ├── keybindings/        # Command registry, default keybindings, chord state machine
    │   ├── contextMenu/        # Context menu provider, spell check, table detection
    │   └── conversion/         # Markdown ↔ LaTeX conversion and fidelity audit
    └── utils/                  # Templates, sample data, formatters, theme, zip, format detection
```

---

## 5. Security Model

* `contextIsolation: true` and `nodeIntegration: false`: the renderer has no direct Node.js access.
* `sandbox: false`: the preload script runs unsandboxed.
* The preload script exposes a single `window.electronAPI` object through `contextBridge.exposeInMainWorld`; every file, dialog, shell and window operation goes through the IPC channels in section 2.
* `requestSingleInstanceLock` keeps one running instance; files opened from Windows while it runs are forwarded with `file:opened-from-system`.

---

## 6. Redesign Status (September 2026)

The Office-style ribbon (`components/ribbon/`, `WordRibbon`, `RibbonTab` state) has been removed, along with `RightSidePanel.tsx` and `FileContextHub.tsx`. They were replaced by the command palette, the editor action bar and bubble menu, and the inspector dock described above. `scripts/verify-modularization.cjs` checks these invariants.

The one-screen rule (no source file over 100 lines) is not met yet: the verifier reports 64 files over the limit. Milestone status is tracked in [`PROJECT.md`](../PROJECT.md).
