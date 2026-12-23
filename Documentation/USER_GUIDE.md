# Lumina: User Guide

Welcome to **Lumina**, a desktop editor and viewer for Markdown and LaTeX documents. This guide covers the interface of version 1.1.0: the command palette, the editor action bar and bubble menu, the inspector dock, and the home page.

---

## 1. Overview & Core Features

- **Three View Modes**: Split (editor and live preview side by side), Code (editor only) and Reader (preview only).
- **Command Palette**: One search box for open tabs, headings, recent files and commands (`Ctrl+P`).
- **Inspector Dock**: Outline, project explorer and notes in one collapsible side panel.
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
- **Reading Comfort**: Dark, Light and Sepia themes, and zoom from 40% to 200%.

---

## 2. Navigating the Interface

### 2.1 Title Bar
Lumina uses a frameless window with its own title bar. From left to right:
- **Logo and Document Tabs**: One tab per open document. Right-click a tab for **Close Tab**, **Close Other Tabs**, **Close Tabs to Right**, **Reveal in File Explorer** and **Copy Path**.
- **Command Palette Trigger**: The search pill in the centre opens the command palette.
- **Header Actions**:
  - `Open` file, `Open Folder` and `Save`.
  - `Find in Document` (`Ctrl+F`).
  - `Toggle Inspector` (`Alt+P`).
  - **Theme** menu: Dark, Light, Sepia or Match system.
  - **Export** menu: Export PDF, Export Word (.docx), Export HTML, Export project as ZIP and Save As.
  - `Settings` (`Ctrl+,`).
- **Window Controls**: Minimize, Maximize/Restore and Close.

### 2.2 Command Palette (`Ctrl+P`)
Press `Ctrl+P`, `Ctrl+Shift+P` or `F1`, or click the search pill in the title bar. Type to filter, then press Enter or click a result. The palette searches:
- Open tabs (switch to a tab).
- Registered commands (for example Save, New File, Zoom In, Open Settings).
- Headings in the active document (jump to a section).
- Up to 8 recent files that are not already open.

### 2.3 Inspector Dock (Right Side)
Open or close the dock with the **Toggle Inspector** button in the title bar, `Alt+P`, or `Ctrl+B` outside the editor. In a small window it starts closed. It has three tabs:
- **Outline**: The document's headings as a clickable table of contents.
- **Explorer**: A tree of the open project folder.
- **Notes**: Comments on the active document. Add one by selecting text in the preview, or with the note button beside a paragraph.

The dock footer shows the word count, character count and estimated reading time (200 words per minute).

### 2.4 Status Bar (Bottom)
- Word and character count.
- Save state, such as `Not saved to a file` or `Saved`.
- Document language (Markdown or LaTeX). Click it to convert the document.
- View mode buttons: Split (`Ctrl+1`), Code (`Ctrl+2`) and Reader (`Ctrl+3`).
- Zoom out, zoom level and zoom in.

### 2.5 Preview Toolbar
In Split view, a toolbar above the preview has:
- **To preview** and **To code**: show the same place in the other pane.
- A link button that makes both panes scroll together.
- **Fit**: fit the page to the pane. This happens on its own when the pane is narrower than the page.
- **PDF** export.
- For LaTeX: **Recompile**, **Auto** (update while typing) and **Draft** (placeholders instead of images).

A LaTeX page also has a **Two columns** button and a choice of page colour. Problems found in the document are listed below the page; click one to go to its line.

### 2.6 Home Page
The home page appears when you close the last open tab. It has three sections:
- **Home**: Quick-start cards (new document, open file, open folder) and recent documents.
- **Templates**: A gallery of Markdown and LaTeX document templates.
- **Recent Files**: The full recent documents list, with options to remove entries or clear the list.

Use **Back to Editor** (`Esc`) to return to open tabs.

### 2.7 Opening Files
- Use `Open` in the title bar or `Ctrl+O`.
- Drag and drop files onto the workspace.
- Double-click an associated file in Windows Explorer (`.md`, `.markdown`, `.mdown`, `.mkd`, `.tex`, `.latex`, `.bib`, `.sty`, `.cls`).

---

## 3. Editing Documents

### 3.1 Editor Action Bar
A single bar sits above the editor in Split and Code modes:
- **Headings** 1 to 3 and quote.
- **Text**: bold, italic, underline, strikethrough, inline code and a highlight colour.
- **Insert**: bullet, numbered and task lists, table, formula, link, image and emoji.
- **View**: LaTeX packages (LaTeX documents only), symbols, word wrap and editor text size.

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

In a LaTeX document in Split view, `Ctrl+Enter` recompiles the preview instead. Brackets, quotes and `$` close themselves.

### 3.6 Application Shortcuts
| Action | Shortcut |
| :--- | :--- |
| Go to file, all commands | `Ctrl+P`, `Ctrl+Shift+P` or `F1` |
| New, open, open folder | `Ctrl+N`, `Ctrl+O`, `Ctrl+Shift+O` |
| Save, Save As | `Ctrl+S`, `Ctrl+Shift+S` |
| Close tab, close all tabs | `Ctrl+W`, `Ctrl+K Ctrl+W` |
| Next, previous tab | `Ctrl+Tab`, `Ctrl+Shift+Tab` |
| Find, replace, go to line | `Ctrl+F`, `Ctrl+H`, `Ctrl+G` |
| Split, Code, Reader | `Ctrl+1`, `Ctrl+2`, `Ctrl+3` |
| Show or hide the inspector | `Alt+P` |
| Zoom in, out, reset | `Ctrl+=`, `Ctrl+-`, `Ctrl+0` |
| Word wrap, full screen | `Alt+Z`, `F11` |
| Convert the document | `Ctrl+K M` |
| Settings, all shortcuts | `Ctrl+,`, `Ctrl+K Ctrl+S` |

### 3.7 Your Own Templates
Run **File: Save as Template** from the command palette. The document then appears on the Home page under **Templates**, **Custom**.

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

The Export menu can also save a LaTeX project as a **.zip** file, and the preview toolbar has its own **PDF** button.
