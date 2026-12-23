# Lumina: User Guide

Welcome to **Lumina**, a desktop editor and viewer for Markdown and LaTeX documents. This guide covers the interface of version 1.1.0: the menu bar and toolbar, the sidebar, the command palette and the start page.

---

## 1. Overview & Core Features

- **Three View Modes**: Split (source and preview side by side), Source and Preview.
- **Command Palette**: One search box for open tabs, headings, recent files and commands (`Ctrl+P`).
- **Sidebar**: Contents, project files and notes in one collapsible panel on the left.
- **Multi-Format Export**:
  - **Microsoft Word (.docx)**: Converts the rendered preview to a Word document.
  - **PDF**: Prints the document to an A4 PDF with 0.5-inch margins.
  - **HTML**: Saves the rendered preview as a single HTML file with its styles and images inside.
  - **Markdown**: `Save` / `Save As` write the source file.
- **Technical Content**:
  - **Math**: KaTeX rendering for inline (`$E=mc^2$`) and display (`$$\sum_{i=1}^n i$$`) equations.
  - **Mermaid Diagrams**: Rendered from fenced `mermaid` code blocks.
  - **Syntax-Highlighted Code Blocks**: Powered by highlight.js.
  - **LaTeX Documents**: `.tex` files open with a LaTeX preview, a package manager and a symbol palette, and documents can be converted between Markdown and LaTeX.
- **Reading Comfort**: Light (default), Dark and Sepia themes, chosen in Settings,, and zoom from 40% to 200%.

---

## 2. Navigating the Interface

### 2.1 Title Bar and Menus
Lumina uses a frameless window. From left to right the title bar has:
- **Lumina**: opens the start page.
- **Menus**: File, Edit, Insert, View and Help. Each entry shows its shortcut.
- The name of the open document.
- **Search**: opens the command palette.
- Minimize, Maximize/Restore and Close.

### 2.2 Toolbar and Tabs
The toolbar has the sidebar button; headings and quote; bold, italic, underline, strikethrough, inline code and highlight; lists; **Citation**, **Equation**, **Table**, **Figure** and **Link**; find; and the view switch **Source / Split / Preview**. Writing tools are hidden in Preview.

Below the toolbar is one tab per open document. Right-click a tab for **Close Tab**, **Close Other Tabs**, **Close Tabs to Right**, **Reveal in File Explorer** and **Copy Path**.

### 2.3 Command Palette (`Ctrl+P`)
Press `Ctrl+P`, `Ctrl+Shift+P` or `F1`, or click **Search** in the title bar. Type to filter, then press Enter or click a result. The palette searches:
- Open tabs (switch to a tab).
- Registered commands (for example Save, New File, Zoom In, Open Settings).
- Headings in the active document (jump to a section).
- Up to 8 recent files that are not already open.

### 2.4 Sidebar (Left)
Open or close it with the toolbar button, `Alt+P`, or `Ctrl+B` outside the editor. In a small window it starts closed. It has three tabs:
- **Contents**: the document's headings.
- **Files**: a tree of the open project folder.
- **Notes**: comments on the active document. Add one by selecting text in the preview, or with the note button beside a paragraph.

### 2.5 Status Bar
Save state, word and character counts, the document language (click to convert) and zoom.

### 2.6 Pane Headers
- **Source**: the symbol palette, smaller and larger text, and for LaTeX the package manager.
- **Preview**: **Find cursor**, **Find in source**, **Sync scroll** and **Fit width**. For LaTeX also **Live** (update while typing; turning it off shows **Update**) and **Draft** (placeholders instead of figures).

The preview fits the page to its pane until you choose a zoom level yourself. A LaTeX page also has a **Two columns** button and a choice of page colour. Problems found in the document are listed below the page; click one to go to its line.

### 2.7 Start Page
Open it with **File, Start page and templates**, or by clicking **Lumina**. It lists the start actions, recent documents and templates. Templates contain labelled placeholders to replace, not sample results. `Esc` returns to the open document.

### 2.8 Opening Files
- Choose **File, Open file** or press `Ctrl+O`.
- Drag and drop files onto the workspace.
- Double-click an associated file in Windows Explorer (`.md`, `.markdown`, `.mdown`, `.mkd`, `.tex`, `.latex`, `.bib`, `.sty`, `.cls`).

---

## 3. Editing Documents

### 3.1 Toolbar and Insert Menu
The toolbar (section 2.2) holds the common formatting tools. The **Insert** menu also has symbols, callouts, emoji and LaTeX packages.

### 3.2 Floating Bubble Menu
Select text in the editor and a small menu appears above the selection with Bold, Italic, Underline, Strikethrough, Inline Code, Highlight, Link, Quote, H1 and H2.

### 3.3 Right-Click Menu
Right-clicking in the editor gives cut, copy and paste, bold, italic and highlight, **Turn into** (headings, lists, quote, formula and more), **Insert**, **Table** actions when the cursor is in a table, **View**, **Version history** and Save. Misspelled words show spelling suggestions and **Add to dictionary**.

### 3.4 Find & Replace
`Ctrl+F` opens the find bar and `Ctrl+H` opens it with replace. It supports match case and whole word. Use Enter / Shift+Enter for next / previous match and Esc to close.

### 3.5 Editor Shortcuts
| Action | Shortcut |
| :--- | :--- |
| Bold, italic, underline | `Ctrl+B`, `Ctrl+I`, `Ctrl+U` |
| Turn a line into a comment and back | `Ctrl+/` |
| Indent, outdent | `Tab` or `Ctrl+]`, `Shift+Tab` or `Ctrl+[` |
| Move line up, down | `Alt+↑`, `Alt+↓` |
| Delete line | `Ctrl+Shift+K` |
| Insert line below, above | `Ctrl+Enter`, `Ctrl+Shift+Enter` |
| Select current line | `Ctrl+L` |
| Trim trailing spaces | `Ctrl+K Ctrl+X` |
| Undo, redo | `Ctrl+Z`, `Ctrl+Y` |

In a LaTeX document in Split view, `Ctrl+Enter` updates the preview instead. Brackets, quotes and `$` close themselves.

### 3.6 Application Shortcuts
| Action | Shortcut |
| :--- | :--- |
| Go to file, all commands | `Ctrl+P`, `Ctrl+Shift+P` or `F1` |
| New, open, open folder | `Ctrl+N`, `Ctrl+O`, `Ctrl+Shift+O` |
| Save, Save As | `Ctrl+S`, `Ctrl+Shift+S` |
| Close tab, close all tabs | `Ctrl+W`, `Ctrl+K Ctrl+W` |
| Next, previous tab | `Ctrl+Tab`, `Ctrl+Shift+Tab` |
| Find, replace, go to line | `Ctrl+F`, `Ctrl+H`, `Ctrl+G` |
| Split, Source, Preview | `Ctrl+1`, `Ctrl+2`, `Ctrl+3` |
| Show or hide the sidebar | `Alt+P` |
| Zoom in, out, reset | `Ctrl+=`, `Ctrl+-`, `Ctrl+0` |
| Word wrap, full screen | `Alt+Z`, `F11` |
| Convert the document | `Ctrl+K M` |
| Settings, all shortcuts | `Ctrl+,`, `Ctrl+K Ctrl+S` |

### 3.7 Your Own Templates
Run **File: Save as Template** from the command palette. The document then appears on the start page under **Templates**, **Custom**.

---

## 4. Exporting Your Work

All exports are in the **Export** menu (download icon) in the title bar.

1. **Export Word (.docx)**:
   - Choose a destination in the save dialog.
   - Images and diagrams are stored in the document. Formulas appear as LaTeX source.
2. **Export PDF**:
   - Choose a destination in the save dialog.
   - The page is printed to an A4 PDF with 0.5-inch margins and background colours.
3. **Export HTML**:
   - Choose a destination in the save dialog.
   - Saves a standalone `.html` file with its styles and images inside, so it can be sent on its own.
4. **Save As...**: Saves the source text to a new file.

The **File** menu can also save a LaTeX project as a **.zip** file.
