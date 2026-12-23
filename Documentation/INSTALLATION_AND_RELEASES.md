# Installation, Releases & Packaging Guide

This guide explains how **Lumina** is packaged, why raw build outputs differ from distribution releases, and how the multi-step Windows installer works.

---

## 1. Understanding Release Files & The "DLL Clutter" Question

### Why does a raw build folder contain `vulkan-1.dll`, `ffmpeg.dll`, etc.?
When you build an Electron application, the compiler compiles the underlying Chromium engine and Node.js runtime. 
In the intermediate build folder (`win-unpacked`), you will find files such as:
- `vulkan-1.dll`: The Vulkan graphics library used by Chromium for GPU-accelerated canvas, WebGL, and UI rendering.
- `ffmpeg.dll`: The media engine used by Chromium to decode media and audio elements.
- `d3dcompiler_47.dll`: Microsoft DirectX shader compiler for Windows rendering.
- `resources/app.asar`: The packaged application source code archive.
- `icudtl.dat`: Internationalization and Unicode character database.

**This is the raw, internal engine layout** identical to how Google Chrome, Visual Studio Code, Discord, and Slack operate internally. 

### How Professional Software Solves This
End users are **never** expected to browse or launch files from a loose folder of DLLs. Professional software is distributed via:

**The Interactive Windows Setup Wizard (`Lumina-Setup-<version>.exe`)**:
- Compresses all internal binaries, DLLs, and resources into a **single installer executable**.
- Guides the user through a clean, multi-step installation wizard (Destination directory picker with "Browse...", desktop shortcut, start menu shortcut, and Windows file associations).
- Installs files neatly into the user's application directory (e.g., `%LOCALAPPDATA%\Programs\Lumina`).
- Registers Windows uninstaller in *Add/Remove Programs*.

This distribution binary is automatically output to the dedicated **`Releases/`** folder.

---

## 2. The Multi-Step Windows Installer (NSIS)

The Lumina installer is powered by NSIS (Nullsoft Scriptable Install System) and provides a familiar, polished user journey:

### Step 1: Destination Directory Picker
- The installer prompts the user with the recommended installation location.
- Includes a **"Browse..."** dialog allowing the user to select any custom drive or directory (e.g., `D:\Tools\Lumina`).
- Calculates required disk space and available space dynamically.

### Step 2: Shortcut Creation
- Automatically creates a desktop shortcut with the high-resolution Lumina prism icon.
- Creates a Windows Start Menu group under `Lumina`.

### Step 3: Windows File Associations
Lumina automatically registers itself as a default Windows handler for the following file extensions:
- `.md` (Markdown Document)
- `.markdown` (Markdown Document)
- `.mdown` (Markdown Document)
- `.mkd` (Markdown Document)
- `.tex`, `.latex` (LaTeX Document)
- `.bib`, `.sty`, `.cls` (LaTeX support files)

When installed:
- Markdown files in Windows Explorer display the official Lumina document icon.
- Double-clicking any `.md` file in Windows Explorer instantly launches Lumina and opens the document.
- Right-clicking any Markdown file displays "Open with Lumina".

### Step 4: Completion & Auto-Launch
- Once installation finishes, the wizard presents a clean completion screen with a checkbox to **"Run Lumina"** immediately.

---

## 3. Building Releases

To create fresh production builds, execute the build script from the project root:

```bash
npm run verify                  # type-check and tests
npm run version:bump -- 1.1.0   # set the version

# Generate the Interactive Windows Setup Wizard (.exe) into Releases/
npm run build:release
```

All final output binaries are placed in:
```
MD Viewer/
└── Releases/
    └── Lumina-Setup-<version>.exe     <-- Distribute this installer to users
```

The installer is not code-signed, so Windows SmartScreen may ask for confirmation. Versions up to 1.0.0 were installed under the name LuminaMD; remove them from *Add/Remove Programs* after installing Lumina.
