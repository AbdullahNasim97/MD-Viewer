# LuminaMD ✨

> **Radiant Markdown Desktop Viewer, Editor & Annotation Suite**

[![Platform: Windows](https://img.shields.io/badge/Platform-Windows-0078D6?logo=windows)](https://github.com)
[![Framework: Electron](https://img.shields.io/badge/Framework-Electron_35-47848F?logo=electron)](https://www.electronjs.org/)
[![UI: React 18](https://img.shields.io/badge/UI-React_18-61DAFB?logo=react)](https://react.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

LuminaMD is a high-performance Windows desktop application for reading, editing, and publishing Markdown documents. Designed with the visual elegance of modern document processors and the raw speed of Markdown, LuminaMD bridges the gap between technical documentation and executive-ready presentations.

---

## 🚀 Key Highlights

- **Multi-Format Export Suite**: Export any Markdown document directly to **Microsoft Word (.docx)**, **Adobe PDF**, **HTML**, or formatted **Markdown**.
- **Interactive Outline**: Instant table of contents generated on-the-fly with clean hierarchy badges (`H1`, `H2`, `H3`) and smooth scrolling.
- **Word Processing Mode**: Full Office-style ribbon toolbar with typography, tables, callout blocks, and lists.
- **Technical Content Ready**: Native rendering for **LaTeX Math** (KaTeX), **Mermaid Diagrams**, and **Syntax Highlighting** for 180+ languages.
- **Modern Windows Integration**: Custom frameless titlebar, Windows Taskbar pinning, official file associations (`.md`, `.markdown`, `.mdown`, `.mkd`), and custom Windows icon resources.

---

## 📁 Project Structure

The project is structured into three dedicated, organized top-level directories:

- **`Releases/`**: Output folder for the Windows Setup installer (`LuminaMD-Setup-1.0.0.exe`). The installer isn't stored in the repository; it is created by `npm run build:release`.
- **[`Source Code/`](Source%20Code/)**: Complete application codebase, build configs, and assets:
  - `src/`: React 18 UI components, styling, and state management.
  - `electron/`: Main process and secure preload bridge.
  - `build/`: Multi-resolution Windows application `.ico` files and branding resources.
  - `public/`: Master vector and PNG assets.
  - `scripts/`: Icon generation and release cleanup automation.
- **[`Documentation/`](Documentation/)**: Full documentation suite:
  - [User Guide](Documentation/USER_GUIDE.md) - Features, keyboard shortcuts, and visual editing guide.
  - [Architecture](Documentation/ARCHITECTURE.md) - Process topology, IPC design, and security model.
  - [Installation & Releases Guide](Documentation/INSTALLATION_AND_RELEASES.md) - Distribution packages, NSIS wizard, and release packaging.
  - [Export Suite](Documentation/EXPORT_SUITE.md) - Word (.docx), PDF, and HTML export pipeline.
  - [Sample Document](Documentation/sample_demo.md) - Showcase markdown demo.

---

## 🛠️ Quickstart & Development

### 1. Install Dependencies
```bash
npm --prefix "Source Code" install
```

### 2. Start Development Server
```bash
npm run dev
```

### 3. Generate Windows Icons
```bash
npm --prefix "Source Code" run generate:icons
```

---

## 📦 Building Production Releases

The production installer is output to the **`Releases/`** folder:

```bash
# Build the official interactive multi-step Setup Installer
npm run build:release
```

### Output Installer:
- **`Releases/LuminaMD-Setup-1.0.0.exe`**: Multi-step Windows installer prompting for destination folder, creating desktop/start menu shortcuts, and registering file associations for `.md`, `.markdown`, `.mdown`, and `.mkd` files.
