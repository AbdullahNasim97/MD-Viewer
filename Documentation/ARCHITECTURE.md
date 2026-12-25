# Lumina: System Architecture

**Document Version:** 4.0.0 (December 2026, for Lumina 1.1.0)  
**Classification:** Technical Architecture Reference  

---

## 1. System Topology & Process Architecture

Lumina is engineered on Electron's multi-process architecture, isolating low-level OS operations from the user-facing React rendering engine:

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
│   - Top Shell: Navbar (menu bar, search), DocumentToolbar           │
│   - Workspace: SplitStudio / TechnicalCodeEditor / Markdown & LaTeX    │
│     renderers, TabBar and FloatingBubbleMenu                       │
│   - Sidebar (InspectorDock): Contents, Files, Notes                    │
│   - Overlays: HomePage, ModalHost (incl. Command Palette), ContextMenu │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. IPC Interface

The renderer reaches the main process only through `window.electronAPI`. Its types are in `electron/preload.ts`.

| Channel | Purpose |
| :--- | :--- |
| `dialog:openFile`, `dialog:openDirectory` | Choose files or a project folder; what is chosen becomes accessible |
| `dialog:confirmUnsaved` | Ask before closing a document with unsaved changes |
| `file:read` | Read a granted document; otherwise ask the user, or fail when called with `silent` |
| `file:readDropped` | Read a file dropped on the window; the preload script finds its real path |
| `file:save`, `file:saveAs` | Write a document and keep its original line endings |
| `dialog:exportPdf`, `dialog:exportHtml`, `dialog:exportDocx` | Choose a destination and write the export |
| `app:setTitle`, `window:*` | Window title, minimize, maximize, close and full screen |
| `shell:openExternal` | Open `http`, `https` and `mailto` links outside the app |
| `shell:showItemInFolder` | Show a file in File Explorer |
| `file:opened-from-system` (event) | A file opened from Windows |
| `window:maximized-change` (event) | Keeps the maximize button in step |

---

## 3. Component Hierarchy & State Architecture

### 3.1 State (`context/ViewerContext.tsx`)
`ViewerContext` is the single provider for shared state. It joins smaller hooks from `hooks/` and `context/`: tabs and saving (`hooks/documentTabs/`), undo, recent files, comments, export, settings, the project folder, the outline and the open panels.
* **View modes:** `split`, `source` and `continuous` (Preview)
* **Themes:** Dark, Light, Sepia and System. The theme class is set before the first paint.
* **Kept between sessions:** tabs, recent files, comments, settings and custom templates, in `localStorage`

### 3.2 Commands and Shortcuts (`services/keybindings/`)
* `commands/` defines every command. The command palette, shortcuts and menus all run these.
* `defaultKeybindings.ts` maps keys, including two-step ones such as `Ctrl+K M`, to commands. A `when` condition decides which applies, for example `Ctrl+B` in the editor and outside it.
* `useGlobalKeybindings.ts` is the only key listener for commands. Typing help (closing pairs, Tab) is in `services/editing/typingAssist.ts`.

### 3.3 Main Components

```
<ErrorBoundary>
 └── <ViewerProvider>
      └── <App>
           ├── <Navbar>            Title bar: menu bar, search, window buttons
           ├── <DocumentToolbar>   Formatting, find, view switch
           ├── <WorkspaceLayout>
           │    ├── <SplitStudio>          Split: editor and preview with <StudioToolbar>
           │    ├── <TechnicalCodeEditor>  Source: pane header, bubble menu, symbol drawer
           │    ├── <MarkdownRenderer> or <LatexRenderer>   Reader
           │    └── <InspectorDock>        Left sidebar: Contents, Files, Notes
           ├── <WordStatusBar>
           ├── <ContextMenu>
           ├── <HomePage>          Start actions, recent documents, templates
           └── <ModalHost>         Every dialog, the command palette and the find bar
```

---

## 4. Source Directory Structure

```
Source Code/
├── electron/            # Main process: window, dialogs, file access, export; preload.ts is the bridge
├── scripts/             # Icons, version bump, release cleanup
├── tests/               # See TEST_INFRA.md
└── src/
    ├── components/      # One folder per area: navigation, editor, inspector, home, modals, latex, ...
    │   └── ui/          # Shared controls: ModalDialog, Field, TextInput, Popover, ...
    ├── context/         # ViewerContext and the hooks only it uses
    ├── hooks/           # State and behaviour for components
    ├── latex/           # Parser: preprocess, blocks, parsers, inline text, packages
    ├── services/
    │   ├── conversion/  # Markdown to LaTeX and back, and the fidelity check
    │   ├── editing/     # Pure text edits
    │   ├── keybindings/ # Commands and shortcuts
    │   ├── contextMenu/, references/, tables/
    ├── styles/          # palette.css, base.css, document and print styles
    ├── templates/       # Built-in templates as .md and .tex files, and saved ones
    └── utils/
```

### Loading states
- **Start:** `index.html` holds a start screen in the saved theme (`public/boot.js`). `main.tsx` loads the app after it has been painted, and the window is shown at that moment.
- **Placeholders:** `components/common/Skeletons.tsx` stands in for a long document, a diagram or a folder until it is ready.
- **Longer work:** `runBusy(label, work)` from `useViewer()` shows a message until the work ends. It appears only after a quarter of a second.
- **Word export:** the conversion runs in its own process (`electron/docxProcess.ts`), so the window keeps responding.

### LaTeX preview
`latexParser.parse` runs in steps: `preprocess/` strips comments and expands the document's own macros without moving lines, `parsers/frontMatterParser` reads the title block, then the handlers in `blocks/` turn each block into a node. `components/latex/LatexNode.tsx` maps every node type to a component, and `latex/inline/` turns text inside a block into React elements.

---

## 5. Security Model

* **Isolation:** `contextIsolation` and `sandbox` are on and `nodeIntegration` is off. The preload script is built as CommonJS, which a sandboxed window requires.
* **File access:** `electron/pathGrants.ts` records what the user has opened, dropped or chosen. Nothing else can be read or written without asking.
* **Documents are not trusted:** `rehypeSanitizeRaw` removes scripts, forms, event handlers and unsafe links from HTML in Markdown, and LaTeX links pass the same address check.
* **Navigation:** the window cannot leave the app or open another window. Only web and mail links are passed to the system.
* **Content Security Policy:** scripts only from the app itself.
* **Single instance:** a file opened from Windows goes to the running window.
