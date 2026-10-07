# LuminaMD - User Guide & Manual

Welcome to **LuminaMD**, a modern, high-performance Markdown viewer, editor, and multi-format document studio. LuminaMD is engineered for writers, researchers, developers, and knowledge workers who demand fluid typography, deep document structuring, and professional export fidelity.

---

## 1. Overview & Core Features

- **Split-Pane & Fullscreen Modes**: Toggle seamlessly between pure Reading View, live Markdown Source Editor, and Visual Word Processing modes.
- **Hierarchical Outline Navigation**: Automatically scans Markdown headings and builds an interactive, real-time table of contents without distracting `#` symbols.
- **Multi-Format Export Suite**:
  - **Microsoft Word (.docx)**: Preserves headings, blockquotes, tables, bullet/numbered lists, inline formatting, code blocks, and colors.
  - **Adobe PDF**: Pixel-perfect vector document generation using Chromium's print-to-PDF engine with custom margins.
  - **Self-Contained HTML**: Exports styled, portable HTML with embedded CSS for web publishing or email sharing.
  - **Raw Markdown (.md)**: Clean UTF-8 Markdown saving with change tracking.
- **Rich Media & Math Integration**:
  - **LaTeX Math**: Fast rendering via KaTeX for inline expressions (`$E=mc^2$`) and display equations (`$$\sum_{i=1}^n i$$`).
  - **Mermaid Diagrams**: Sequence diagrams, flowcharts, class diagrams, and state machines rendered dynamically.
  - **Syntax-Highlighted Code Blocks**: Over 180 programming languages supported via Highlight.js with dark/light themes.
- **Reading Comfort**:
  - Dark Mode, Light Mode, and System Theme syncing.
  - Variable zoom levels (70% to 150%).
  - Reading time, word count, character count, and heading statistics.

---

## 2. Navigating the Interface

### 2.1 The Custom Frameless Titlebar
LuminaMD uses a modern, borderless window frame with:
- **Lumina Brand Badge**: Quick visual verification of app status and document name.
- **Document Path**: Shows the active file path or `Untitled Document (Unsaved)`.
- **Window Controls**: Minimize, Maximize/Restore, and Close buttons smoothly integrated with Windows desktop aesthetics.

### 2.2 Navigation Bar (Top Toolbar)
- **File Actions**:
  - `Open`: Browse for `.md`, `.markdown`, `.mdown`, or `.mkd` files.
  - `Save`: Save modifications back to the active file (`Ctrl+S`).
  - `Save As`: Save current content to a new Markdown file.
- **Export Menu**:
  - Direct one-click export to **Word (.docx)**, **PDF**, and **HTML**.
- **Display Modes**:
  - `Reading Mode`: Focused, distraction-free document reader.
  - `Word Editor Mode`: Visual ribbon-driven editing experience resembling Microsoft Word with typography toolbars.
  - `Source Editor Mode`: Raw markdown editor with side-by-side or split viewing.
- **Theme & Zoom Controls**:
  - Instant toggle between Dark, Light, and High-Contrast modes.
  - Zoom stepper buttons (`-` / `+`) and reset to 100%.

### 2.3 Outline & Document Stats (Right Sidebar)
- **Table of Contents**: Click any heading to smoothly scroll the document to that section.
- **Clean Level Badges**: Headings are labeled with sleek, unobtrusive `H1`, `H2`, `H3` badges (no raw `###` marks).
- **Live Statistics**:
  - Real-time word count.
  - Estimated reading time (based on 200 wpm standard).
  - Character count and paragraph count.

---

## 3. Editing Documents

### 3.1 Visual Word Editor Mode
When switched to Word Editor Mode, LuminaMD reveals the **Word Ribbon**:
- **Font & Paragraph Styling**: Bold, Italic, Underline, Strikethrough, Superscript, Subscript.
- **List Controls**: Bulleted lists, numbered lists, and task checklists.
- **Insert Menu**:
  - Tables with customizable rows and columns.
  - Hyperlinks and images.
  - Blockquotes and callout alerts.
  - Code blocks and horizontal rules.

### 3.2 Markdown Formatting Shortcuts
| Formatting | Markdown Syntax | Visual Shortcut |
| :--- | :--- | :--- |
| **Bold** | `**text**` | `Ctrl + B` |
| *Italic* | `*text*` | `Ctrl + I` |
| `Code` | `` `code` `` | `Ctrl + K` |
| Heading 1 | `# Heading 1` | `Ctrl + 1` |
| Heading 2 | `## Heading 2` | `Ctrl + 2` |
| Heading 3 | `### Heading 3` | `Ctrl + 3` |
| Blockquote | `> Quote text` | `Ctrl + Q` |
| Task List | `- [ ] Task item` | - |

---

## 4. Exporting Your Work

1. **Export to Microsoft Word (.docx)**:
   - Click **Export > Export as Word (.docx)** in the top navigation bar or the ribbon export icon.
   - Choose the destination path in the Windows file dialog.
   - LuminaMD sanitizes the rendered DOM and converts typography, nested lists, code blocks, and tables into standard OpenXML Word elements.
2. **Export to PDF**:
   - Click **Export > Export as PDF**.
   - Select page size and margins in the system dialog.
   - Generates a sharp, printable PDF.
3. **Export to HTML**:
   - Click **Export > Export as HTML**.
   - Generates a standalone `.html` file with embedded styling and syntax highlighting.
