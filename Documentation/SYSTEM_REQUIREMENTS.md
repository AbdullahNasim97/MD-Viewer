# LuminaMD / Lumina Writer — Software Requirements Specification (SRS)

**Document Version:** 1.0.0  
**Application Target Version:** v0.9.1 (Roadmap to Lumina Writer v1.0.0)  
**Classification:** Technical Architecture & System Requirements Document  
**Status:** Active Baseline  

> This is the original requirements document for version 0.9.1, kept for reference. The ribbon and other parts it describes were later replaced; see the [User Guide](USER_GUIDE.md) for the current app.

---

## 1. Executive Summary & Product Scope

**LuminaMD** (transitioning into **Lumina / Lumina Writer**) is an offline, high-performance desktop workstation designed for developers, technical writers, and researchers. It bridges the gap between raw developer Markdown editors (VS Code/Obsidian) and executive WYSIWYG word processors (Microsoft Word/Overleaf), delivering:

1. **Dual-Pane Split Studio**: Synchronized bi-directional scrolling between source code and formatted live output.
2. **Word-Style Segregated Ribbon**: Office-inspired tab ribbon (`Home`, `Insert`, `Review`, `View`) with dedicated insertion dialogs for tables, KaTeX math formulas, Mermaid diagrams, images, and callouts.
3. **Multi-Format Export Suite**: 1-click lossless conversion to Paginated PDF, Microsoft Word (`.docx`), and standalone HTML.
4. **Offline Local Privacy**: Zero telemetry, zero external API dependencies, 100% on-device processing.
5. **Multi-Tab Session Management & Home Hub**: Document tab bar with unsaved change tracking and a full-featured Word-style Home Hub for recent files and document templates.

---

## 2. Hardware & Environmental Requirements

### 2.1 Operating System Compatibility
* **Primary Target:** Windows 10 (Build 19041+), Windows 11 (64-bit x64).
* **Architecture:** `x86_64` (AMD64 / Intel 64).
* **Windows Shell Integration:** Registered file handler for `.md`, `.markdown`, `.mdown`, `.mkd`. Registered Windows AppUserModelId `com.luminamd.app` for taskbar pinning and grouping.

### 2.2 System Specifications Matrix

| Metric | Minimum (Core Workstation) | Recommended (Heavy Docs) | Extended (Local AI Tier) |
| :--- | :--- | :--- | :--- |
| **CPU** | Dual-core 2.0 GHz (Intel Core i3 / AMD Ryzen 3) | Quad-core 2.5 GHz+ (Intel i5 / Ryzen 5) | 8-core CPU with AVX2 or discrete GPU |
| **RAM** | 4 GB | 8 GB | 16 GB (for Gemma 2 / Llama 3.2 GGUF) |
| **Storage** | 300 MB free disk space | 1 GB SSD space | 5 GB SSD space (weights in `%APPDATA%`) |
| **Display** | 1280 × 720 minimum window resolution | 1920 × 1080 (1080p Full HD) or higher | 1440p / 4K multi-monitor |
| **Graphics** | DirectX 11 / OpenGL 3.3 compatible | Intel Iris Xe / AMD Radeon Vega | Nvidia RTX (CUDA) or AMD Vulkan |
| **Network** | Offline (No network required) | Offline | Internet required only during model download |

---

## 3. Technology Stack & Runtime Dependencies

### 3.1 Core Runtimes & Bundlers
* **Desktop Shell:** Electron `v35.7.5` (Node.js `v22.x`, Chromium `v134.x`).
* **Frontend Framework:** React `v18.3.1` with TypeScript `v5.8.2`.
* **Build System:** Vite `v6.4.3` with `vite-plugin-electron` `v0.29.0`.
* **CSS & Design Engine:** Tailwind CSS `v3.4.17` + PostCSS `v8.5.3`.

### 3.2 Parsing & Rendering Pipelines
* **Markdown AST Engine:** `react-markdown` `v10.1.0` utilizing Unified AST.
* **GFM Plugin:** `remark-gfm` `v4.0.1` (tables, task checklists, strikethrough, autolinks).
* **Math & LaTeX Pipeline:** `remark-math` `v6.0.0` + `rehype-katex` `v7.0.1` + KaTeX `v0.16.21`.
* **Syntax Highlighting:** `highlight.js` `v11.11.1` (multi-language AST token coloring).
* **Diagramming Engine:** `mermaid` `v11.6.0` (flowcharts, sequence diagrams, gantt, git graph, state diagrams).
* **Word Document Generation:** `html-to-docx` `v1.8.0` via Node.js Main process IPC bridge.

---

## 4. Functional Requirements (FR)

### 4.1 Document Editing & Viewing Modes
* **[FR-1.1] View Modes:** The workstation must support three distinct viewing perspectives:
  * `split`: 50/50 dual-pane with Monaco/textarea editor on left and formatted renderer on right.
  * `source`: Full-width code editor with monospace typography and line numbers.
  * `continuous`: Paginated, distraction-free reader mode centered with customizable max-width.
* **[FR-1.2] Bi-Directional Synchronized Scrolling:** In `split` mode, scrolling the editor or preview surface must proportionally synchronize the opposing pane in real time without infinite scroll loops.
* **[FR-1.3] Code Block Syntax Highlighting:** Fenced code blocks (` ```<language> `) must be tokenized and colorized according to the active theme palette. Code blocks must include a header bar displaying the language badge, a 1-click **Copy Code** button, and line numbers.
* **[FR-1.4] Mermaid Diagrams:** Fenced code blocks with language `mermaid` must dynamically render interactive vector SVG diagrams. If the diagram contains a syntax error, a non-blocking diagnostic banner must render instead of crashing the application.
* **[FR-1.5] KaTeX Math Rendering:** Inline formulas (`$...$`) and block equations (`$$...$$`) must render into crisp mathematical notation with `throwOnError: false` protection.

### 4.2 Office-Style Ribbon Toolbar
* **[FR-2.1] Tab Organization:** The ribbon must segregate commands into logical tabs:
  * **Home Tab:** Font styling (Bold, Italic, Strikethrough, Code), Headings (H1–H6), Lists (Bullets, Numbers, Tasks), Quotes, and Alignment.
  * **Insert Tab:** Modal triggers for Tables, KaTeX Math, Mermaid Diagrams, Images, Callout Alerts, Links, Emojis, and Special Symbols.
  * **Review Tab:** Word count, reading time metric, character count, margin comment annotation toggle, and proofreading suite.
  * **View Tab:** View mode selection (`split`, `source`, `continuous`), Outline toggle, Theme selector, and Zoom controls (`80%` to `150%`).
* **[FR-2.2] Collapsible Header:** The ribbon must be collapsible via double-click or chevron toggle to maximize vertical writing canvas space.

### 4.3 Tab & Window Lifecycle Management
* **[FR-3.1] Multi-Document Tabs:** Users can open multiple files simultaneously. Each tab displays the filename, dirty status dot (`•`), and a close button (`X`).
* **[FR-3.2] Tab Context Menu:** Right-clicking a tab must offer: *Close Tab*, *Close Other Tabs*, *Close Tabs to the Right*, *Copy File Path*, and *Reveal in File Explorer*.
* **[FR-3.3] Zero-Tab Transition:** When the user closes the last open tab, the application must transition to 0 tabs and automatically open the **Home Page Hub** (preventing artificial `Untitled.md` generation).
* **[FR-3.4] Exit on Home Close:** When 0 tabs are open, closing the Home Page Hub (via Exit button, pressing `Escape`, or clicking the titlebar `X`) must exit the application.
* **[FR-3.5] Single-Instance Enforcement:** Opening an `.md` file from Windows Explorer while the app is running must route the file into the existing window rather than spawning a second window instance.

### 4.4 Home Page Hub & Document Blueprints
* **[FR-4.1] Recent Files List:** Display the 30 most recently opened files with filename, absolute path, file size, relative timestamp (`"2 hours ago"`), search filtering, and deletion from history.
* **[FR-4.2] Template Blueprints Gallery:** Provide 1-click starter blueprints:
  * *New Blank Document*
  * *Tables & Data Analysis* (multi-column alignments, financial KPIs, status badges)
  * *Diagrams Showcase* (Flowchart, Sequence, Gantt, ER, Git Graph)
  * *Chat & Conversation Log* (dialogue cards, speaker bubbles, timestamps)
  * *Professional CV & Resume Writer* (executive summary, skills matrix, career timeline)
  * *Technical Specification*
  * *Meeting Notes & Agenda*
  * *Academic Research Report*
  * *Project README*

### 4.5 Export Suite
* **[FR-5.1] Native Print to PDF:** Utilize Chromium's `webContents.printToPDF` with custom margins, CSS print media stylesheets, and background graphic preservation.
* **[FR-5.2] Microsoft Word (`.docx`):** Convert rendered HTML AST into valid OpenXML `.docx` documents via Node.js Main process with custom document headings, tables, and styles.
* **[FR-5.3] Standalone HTML:** Export a self-contained `.html` file with embedded CSS stylesheets and KaTeX webfonts for zero-dependency sharing.

### 4.6 Context Menu & Annotation Suite
* **[FR-6.1] Desktop Context Menu:** Custom right-click menu providing clipboard actions (Cut, Copy, Paste), formatting presets, Markdown insertion helpers, and document statistics.
* **[FR-6.2] Threaded Comments:** Margin comment annotations linked to specific text selections or line numbers, with tag classifications (`note`, `todo`, `question`, `important`, `idea`, `correction`) and resolution states.

---

## 5. Non-Functional Requirements (NFR)

### 5.1 Performance & Responsiveness
* **[NFR-1.1] AST Parse Latency:** Document parsing and DOM reconciliation must complete within **< 16 ms** (60 FPS threshold) for documents under 5,000 lines.
* **[NFR-1.2] Application Startup:** Time from execution to interactive canvas must be **< 1.8 seconds** on SSD storage.
* **[NFR-1.3] Memory Footprint:** Base application idle memory consumption must not exceed **180 MB RAM**.

### 5.2 Security & Isolation
* **[NFR-2.1] Electron Context Isolation:** `contextIsolation: true` must be permanently enforced. Node.js native APIs (`fs`, `child_process`, `os`) are strictly inaccessible to the Renderer.
* **[NFR-2.2] Node Integration Disabled:** `nodeIntegration: false` must be enforced in `webPreferences`.
* **[NFR-2.3] Navigation & External URL Protection:** All external URL clicks (`http:`, `https:`, `mailto:`) must be intercepted via `setWindowOpenHandler` and `will-navigate`, routing exclusively to the user's default OS browser.
* **[NFR-2.4] Remote Code Execution Prevention:** No user-supplied Markdown content or script tags may execute raw JavaScript inside the renderer.

### 5.3 Reliability & Fault Tolerance
* **[NFR-3.1] Multi-Tier Error Boundaries:** React `ErrorBoundary` wrappers must isolate errors at the Root Window, the Editor Workspace, and the Home Hub level, preventing full application white screens.
* **[NFR-3.2] Safe Buffer Operations:** All string splitting, trimming, and AST queries must handle `undefined` or null buffers defensively.

### 5.4 Offline Integrity & Zero-Telemetry
* **[NFR-4.1] Air-Gapped Operation:** The application must function 100% offline without network connectivity.
* **[NFR-4.2] Zero Data Egress:** No user content, filenames, document metrics, or analytics are transmitted across any network interface.

---

## 6. Persistence & Storage Schema

Data is stored locally in `localStorage` and OS file structures:

| Storage Key | Type | Description |
| :--- | :--- | :--- |
| `luminamd_recent_docs_v1` | `RecentDocument[]` | Array of up to 30 recent files (name, path, timestamp, size) |
| `luminamd_session_tabs_v1` | `DocumentTab[]` | Array of open tabs restored on startup |
| `luminamd_active_tab_v1` | `string` | ID of the active document tab |
| `luminamd_comments_v1` | `CommentAnnotation[]` | Global comments and annotations store |
| `luminamd_settings_v1` | `ViewerSettings` | Font size, family, margins, autosave preferences |
| `luminamd_theme_v1` | `ThemeMode` | Selected theme (`dark`, `light`, `sepia`, `system`) |
| `%APPDATA%\LuminaMD\models\` | Directory | Dedicated cache for on-demand GGUF model weights |

---

## 7. Quality Assurance & Verification Criteria

1. **Build Gate:** `npm run build` (`tsc && vite build`) must pass with **0 compiler errors** and **0 bundler warnings**.
2. **Packaging Gate:** `electron-builder --win nsis` must generate an executable under **125 MB** with signed/valid NSIS installer scripts.
3. **Fidelity Gate:** All 9 template documents must render without uncaught syntax exceptions in Split, Code, and Reader modes.
