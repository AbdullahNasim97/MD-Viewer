# Lumina ✨

> **Markdown & LaTeX Desktop Editor, Viewer & Annotation Suite**

![Platform: Windows](https://img.shields.io/badge/Platform-Windows-0078D6?logo=windows)
[![Framework: Electron](https://img.shields.io/badge/Framework-Electron_35-47848F?logo=electron)](https://www.electronjs.org/)
[![UI: React 18](https://img.shields.io/badge/UI-React_18-61DAFB?logo=react)](https://react.dev/)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

Lumina is a Windows desktop application for reading, editing, annotating and exporting Markdown and LaTeX documents. It pairs a source editor with a live preview, and is laid out like an academic writing tool: a menu bar, one toolbar, a contents sidebar, and documents typeset as manuscripts.

---

## ⬇️ Download

Get `Lumina-Setup-<version>.exe` from the [latest release](https://github.com/AbdullahNasim97/LuminaMD/releases/latest). It needs 64-bit Windows 10 or later. The installer is not code-signed, so Windows may ask you to confirm: choose **More info**, then **Run anyway**.

---

## 🚀 Key Highlights

- **Command Palette (`Ctrl+P`)**: Search open tabs, document headings, recent files and every registered command from one box. Also opens with `Ctrl+Shift+P`, `F1` or the search pill in the title bar.
- **Toolbar & Bubble Menu**: One toolbar for headings, inline formatting and lists, with named buttons for citations, equations, tables, figures and links. Selecting text shows a floating menu with the most common formatting actions.
- **Sidebar**: On the left, with three tabs: **Contents** (clickable outline), **Files** (project folder tree) and **Notes** (comments on the document). Word and character counts are in the status bar.
- **Three View Modes**: Split (editor + live preview), Code (editor only) and Reader (preview only), switched from the status bar or with `Ctrl+1` / `Ctrl+2` / `Ctrl+3`.
- **Start Page**: New Markdown or LaTeX document, open file or folder, recent documents and the template list. Templates hold labelled placeholders, never sample results.
- **Multi-Format Export**: Export to **PDF**, **Microsoft Word (.docx)** and **HTML**. Images are stored inside the Word and HTML files, and diagrams reach Word as pictures.
- **Technical Content**: **KaTeX** math, **Mermaid** diagrams and **highlight.js** syntax highlighting in Markdown, plus a LaTeX page preview (chapters, contents, references, figures, two columns, slides) with a problem list, a package manager and Markdown ↔ LaTeX conversion.
- **Safe by Design**: The app can only read and write files you have opened or chosen, and HTML inside documents is cleaned before it is shown.
- **Windows Integration**: Frameless custom title bar, single-instance window, and file associations for `.md`, `.markdown`, `.mdown`, `.mkd`, `.tex`, `.latex`, `.bib`, `.sty` and `.cls`.

---

## 📁 Project Structure

- **[`Releases/`](Releases/)**: Windows installer output folder (installer binaries are not committed to git).
- **[`Source Code/`](Source%20Code/)**: Application codebase, build configs and assets:
  - `src/`: React 18 renderer (components, hooks, context, LaTeX engine, services).
  - `electron/`: Main process (file access, dialogs, export) and the preload bridge.
  - `build/`: Windows `.ico` icon resources.
  - `public/`: Vector and PNG assets.
  - `scripts/`: Icon generation, version bump and release cleanup.
  - `tests/`: Tests that run the app's real source, described in [`TEST_INFRA.md`](TEST_INFRA.md).
- **[`Documentation/`](Documentation/)**: Documentation suite:
  - [User Guide](Documentation/USER_GUIDE.md): Interface tour, editing, shortcuts and export.
  - [Architecture](Documentation/ARCHITECTURE.md): Process topology, IPC contract and component tree.
  - [Installation & Releases Guide](Documentation/INSTALLATION_AND_RELEASES.md): Installer and release packaging.
  - [Export Suite](Documentation/EXPORT_SUITE.md): PDF, Word (.docx) and HTML export pipeline.
  - [System Requirements](Documentation/SYSTEM_REQUIREMENTS.md): Supported platforms and hardware.
  - [Sample Document](Documentation/sample_demo.md): Markdown showcase.
- **[`PROJECT.md`](PROJECT.md)**: Architecture rules and project status.

---

## 🛠️ Quickstart & Development

Dependencies live in `Source Code/`. The root `package.json` only forwards `dev`, `build`, `build:release`, `build:installer`, `test`, `verify`, `version:bump` and `preview` to it.

### 1. Install Dependencies
```bash
cd "Source Code"
npm install
```

### 2. Start Development Server
```bash
npm run dev          # from "Source Code/" or from the repository root
```

### 3. Generate Windows Icons
```bash
npm run generate:icons   # from "Source Code/" only
```

### 4. Check a Change
```bash
npm test             # all tests, including the one-screen rule
npm run verify       # type-check, then the tests
```

---

## 📦 Building Production Releases

```bash
npm run build            # type-check (tsc) and Vite production build
npm run build:release    # icons + build + electron-builder NSIS installer + cleanup
```

`build:installer` runs the same steps as `build:release`.

### Output Installer
- **`Releases/Lumina-Setup-<version>.exe`** (from `productName` and `version` in `Source Code/package.json`): an x64 NSIS installer that lets you choose the install folder, creates desktop and Start menu shortcuts, and registers the file associations listed above.
