# Installation, Releases & Packaging Guide

This guide explains how **LuminaMD** is packaged, why raw build outputs differ from distribution releases, and how the multi-step Windows installer works.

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

**The Interactive Windows Setup Wizard (`LuminaMD-Setup-1.0.0.exe`)**:
- Compresses all internal binaries, DLLs, and resources into a **single, secure installer executable**.
- Guides the user through a clean, multi-step installation wizard (Destination directory picker with "Browse...", desktop shortcut, start menu shortcut, and Windows file associations).
- Installs files neatly into the user's secure application directory (e.g., `%LOCALAPPDATA%\Programs\LuminaMD`).
- Registers Windows uninstaller in *Add/Remove Programs*.

This distribution binary is automatically output to the dedicated **`Releases/`** folder.

---

## 2. The Multi-Step Windows Installer (NSIS)

The LuminaMD installer is powered by NSIS (Nullsoft Scriptable Install System) and provides a familiar, polished user journey:

### Step 1: Destination Directory Picker
- The installer prompts the user with the recommended installation location.
- Includes a **"Browse..."** dialog allowing the user to select any custom drive or directory (e.g., `D:\Tools\LuminaMD`).
- Calculates required disk space and available space dynamically.

### Step 2: Shortcut Creation
- Automatically creates a desktop shortcut with the high-resolution LuminaMD prism icon.
- Creates a Windows Start Menu group under `LuminaMD`.

### Step 3: Windows File Associations
LuminaMD automatically registers itself as a default Windows handler for the following file extensions:
- `.md` (Markdown Document)
- `.markdown` (Markdown Document)
- `.mdown` (Markdown Document)
- `.mkd` (Markdown Document)

When installed:
- Markdown files in Windows Explorer display the official LuminaMD document icon.
- Double-clicking any `.md` file in Windows Explorer instantly launches LuminaMD and opens the document.
- Right-clicking any Markdown file displays "Open with LuminaMD".

### Step 4: Completion & Auto-Launch
- Once installation finishes, the wizard presents a clean completion screen with a checkbox to **"Run LuminaMD"** immediately.

---

## 3. Building Releases

To create fresh production builds, execute the build script from the project root:

```bash
# Generate the Interactive Windows Setup Wizard (.exe) into Releases/
npm run build:release
```

All final output binaries are placed in:
```
MD Viewer/
└── Releases/
    ├── LuminaMD-Setup-1.0.0.exe       <-- Distribute this installer to users
    └── LuminaMD-Setup-1.0.0.exe.blockmap
```
