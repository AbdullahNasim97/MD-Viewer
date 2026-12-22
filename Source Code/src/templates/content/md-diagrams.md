# Visual Architecture & System Workflow Showcase

Comprehensive collection of interactive Mermaid.js diagrams rendered natively in Lumina.

---

## 1. System Architecture Flowchart

```mermaid
flowchart TD
    User(["Desktop User"]) --> UI["Lumina UI Shell"]
    UI --> Editor["Split Studio Editor"]
    UI --> ActionBar["Formatting Action Bar"]
    
    Editor --> Engine["Dual Parser Router"]
    Engine -->|*.md| MD["Markdown AST Engine"]
    Engine -->|*.tex| TeX["Academic LaTeX Engine"]
    
    MD --> DOM["Live Preview Viewport"]
    TeX --> DOM
    
    UI --> Export["Multi-Format Export Suite"]
    Export --> PDF["Native Paginated PDF"]
    Export --> DOCX["Microsoft Word (.docx)"]
    Export --> HTML["Self-Contained HTML"]
```

---

## 2. Document Save & Auto-Save Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Author as User
    participant Editor as Technical Editor
    participant Context as Viewer Context
    participant Bridge as Preload IPC Bridge
    participant Main as Electron Main
    participant Disk as Local Storage Buffer

    Author->>Editor: Types document changes
    Editor->>Context: updateActiveContent(content)
    Note over Context: Debounce typing timer (1500ms)
    Context->>Bridge: window.electronAPI.saveFile()
    Bridge->>Main: ipcRenderer.invoke('file:save')
    Main->>Disk: fs.promises.writeFile(path, content)
    Disk-->>Main: Write Confirmed (0ms)
    Main-->>Context: { success: true }
    Context-->>Editor: Mark isDirty = false (Saved)
```

---

## 3. Project Release Roadmap (Gantt Chart)

```mermaid
gantt
    title Lumina Academic Workstation Roadmap
    dateFormat  YYYY-MM-DD
    section Core Workstation
    Zero-Tab Home Hub & Templates     :done,    des1, 2026-09-01, 2026-09-05
    Frameless Window & System Handlers :done,    des2, 2026-09-06, 2026-09-09
    section LaTeX Engine
    KaTeX Math Pipeline Integration   :active,  des3, 2026-09-10, 2026-09-15
    Multi-File Project Workspace      :active,  des4, 2026-09-12, 2026-09-18
    section Offline Local AI
    On-Demand GGUF Model Downloader   :         des5, 2026-09-20, 2026-09-30
```
