# Architecture & Product Overview

Welcome to the **LuminaMD** desktop showcase document!

> [!NOTE]
> This file is a local `.md` sample designed to demonstrate that opening `.md` files directly in Windows loads and previews all elements cleanly.

---

## 🛠️ System Architecture

```mermaid
flowchart TD
    A[Markdown File .md] -->|Open With / Double Click| B[Electron Main Process]
    B -->|Single Instance Lock / CLI Args| C[Preload IPC Bridge]
    C -->|Typed Events| D[React 18 Lumina Viewer Engine]
    D --> E[Dynamic Outline Sidebar with H1-H6 Badges]
    D --> F[Rich Markdown & Math Renderer]
    D --> G[Multi-Format Export Suite: Word, PDF, HTML]
    D --> H[Dark / Light / High-Contrast Themes]
```

---

## 📋 Feature Breakdown Table

| Component | Status | Capability | Notes |
| :--- | :---: | :--- | :--- |
| **Electron File Association** | 🟢 Ready | Double-click `.md` in Explorer | Handles `process.argv` & `second-instance` |
| **Document Outline** | 🟢 Ready | Auto-extracted H1–H6 tree | Clean level badges without raw `#` |
| **Word Export (.docx)** | 🟢 Ready | One-click export to Word | OpenXML translation with tables & styles |
| **PDF Export** | 🟢 Ready | Vector print-to-PDF engine | Clean margins and syntax styling |
| **LaTeX Mathematics** | 🟢 Ready | KaTeX inline and block formulas | $f(x) = \sigma(W x + b)$ |
| **Code Highlighting** | 🟢 Ready | Highlight.js multi-language | Copy button & syntax styling |
| **Theme Engine** | 🟢 Ready | Dark, Light & System Sync | LocalStorage persistence |

---

## ⚡ Mathematical Proof Example

The quadratic equation solution:
$$x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$$

Gaussian distribution function:
$$P(x) = \frac{1}{\sigma \sqrt{2\pi}} e^{-\frac{1}{2}\left(\frac{x-\mu}{\sigma}\right)^2}$$

---

## 💡 Quick Tips for Reviewing Documents

> [!TIP]
> Use the **Export** menu in the top navigation bar to convert this document into a Microsoft Word (`.docx`) file or Adobe PDF.

> [!IMPORTANT]
> You can switch between **Reading Mode**, **Word Editor Mode** (with formatting ribbon), and **Source Editor Mode** at any time.

> [!WARNING]
> Use `Ctrl+S` or the top Save button to persist any changes you make to the file.
