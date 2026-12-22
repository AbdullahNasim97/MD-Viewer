# LuminaMD - User Guide & Manual

Welcome to **LuminaMD** (installed as **Lumina**), a desktop editor and viewer for Markdown and LaTeX documents. This guide covers the interface introduced in the September 2026 redesign: the command palette, the editor action bar and bubble menu, the inspector dock, and the home page.

---

## 1. Overview & Core Features

- **Three View Modes**: Split (editor and live preview side by side), Code (editor only) and Reader (preview only).
- **Command Palette**: One search box for open tabs, headings, recent files and commands (`Ctrl+P`).
- **Inspector Dock**: Outline, project explorer and comments in one collapsible side panel.
- **Multi-Format Export**:
  - **Microsoft Word (.docx)**: Converts the rendered preview to a Word document.
  - **PDF**: Prints the current view to an A4 PDF with 0.5-inch margins.
  - **HTML**: Saves the rendered preview as a single HTML file with embedded styles.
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
LuminaMD uses a frameless window with its own title bar. From left to right:
- **Logo and Document Tabs**: One tab per open document. Right-click a tab for **Close Tab**, **Close Other Tabs**, **Close Tabs to Right**, **Reveal in File Explorer** and **Copy Path**.
- **Command Palette Trigger**: The search pill in the centre opens the command palette.
- **Header Actions**:
  - `Open` file, `Open Folder` and `Save`.
  - `Find in Document` (`Ctrl+F`).
  - `Toggle Inspector Dock`.
  - **Theme** menu: Dark, Light or Sepia.
  - **Export** menu: Export PDF, Export Word (.docx), Export HTML and Save As.
  - `Settings`.
- **Window Controls**: Minimize, Maximize/Restore and Close.

### 2.2 Command Palette (`Ctrl+P`)
Press `Ctrl+P`, `Ctrl+Shift+P` or `F1`, or click the search pill in the title bar. Type to filter, then press Enter or click a result. The palette searches:
- Open tabs (switch to a tab).
- Registered commands (for example Save, New File, Zoom In, Open Settings).
- Headings in the active document (jump to a section).
- Up to 8 recent files that are not already open.

### 2.3 Inspector Dock (Right Side)
Open or close the dock with the **Toggle Inspector Dock** button in the title bar or `Ctrl+B` (outside the editor). It has three tabs:
- **Outline**: The document's headings as a clickable table of contents.
- **Explorer**: A tree of the open project folder.
- **Comments**: Review comments on the active document, with a badge for unresolved ones.

The dock footer shows the word count, character count and estimated reading time (200 words per minute).

### 2.4 Status Bar (Bottom)
- Page estimate, word count and character count.
- Save state: `Auto-saving...`, `● Unsaved`, `Auto-saved` or `Saved`.
- Document language (Markdown or LaTeX). Click it to convert the document.
- View mode buttons: Split (`Ctrl+1`), Code (`Ctrl+2`) and Reader (`Ctrl+3`).
- Zoom out, zoom level and zoom in.

### 2.5 Split View Toolbar
In Split view a toolbar sits above the editor and preview with a Recompile button, compiler and project settings, Code / Split / Preview layout buttons, SyncTeX buttons that jump between the editor cursor and the preview position, zoom controls (zoom out, reset, zoom in, fit to width), a PDF export button and a project `.ZIP` download. LaTeX documents also get a Draft mode toggle and page navigation for multi-page output.

### 2.6 Home Page
The home page appears when you close the last open tab. It has three sections:
- **Home**: Quick-start cards (new document, open file, open folder) and recent documents.
- **Templates**: A gallery of Markdown and LaTeX document templates.
- **Recent Files**: The full recent documents list, with options to remove entries or clear the list.

Use **Back to Editor** (`Esc`) to return to open tabs, or **Exit Lumina** to quit.

### 2.7 Opening Files
- Use `Open` in the title bar or `Ctrl+O`.
- Drag and drop files onto the workspace.
- Double-click an associated file in Windows Explorer (`.md`, `.markdown`, `.mdown`, `.mkd`, `.tex`, `.latex`, `.bib`, `.sty`, `.cls`).

---

## 3. Editing Documents

### 3.1 Editor Action Bar
A single compact bar sits above the editor in Split and Code modes:
- **Language pill**: Shows `MARKDOWN` or `LATEX`. Click it to convert the document (`Ctrl+K M`).
- **Headings**: Heading 1, Heading 2, Heading 3 and Quote Block.
- **Inline Formatting**: Bold, Italic, Underline, Strikethrough, Inline Code and a Highlight Color picker.
- **Insert**: Bullet List, Numbered List, Task List (Markdown only), Table, Math Formula, Hyperlink, Image and Emoji. Table, math, link, image and emoji open a dialog.
- **View Controls** (right side):
  - LaTeX Package Manager (LaTeX documents only).
  - Symbols palette drawer.
  - Word wrap.
  - Editor font size (S / M / L / XL).
  - Line and character counts.

### 3.2 Floating Bubble Menu
Select text in the editor and a small menu appears above the selection with Bold, Italic, Underline, Strikethrough, Inline Code, Highlight, Link, Quote, H1 and H2.

### 3.3 Right-Click Menu
Right-clicking in the editor gives formatting actions, **Convert Selection To...** (headings, lists, blockquote, link, inline math), clipboard actions, **Add Comment on Selection**, **Insert** (table, image, link, footnote, citation, math block, symbols and more), and table row/column operations when the cursor is inside a table. Misspelled words show spelling suggestions.

### 3.4 Find & Replace
`Ctrl+F` opens the find bar and `Ctrl+H` opens it with replace. It supports match case and whole word. Use Enter / Shift+Enter for next / previous match and Esc to close.

### 3.5 Editor Shortcuts
| Action | Shortcut |
| :--- | :--- |
| Bold | `Ctrl + B` |
| Italic | `Ctrl + I` |
| Toggle line comment (`//`, or `%` in LaTeX) | `Ctrl + /` |
| Move line up / down | `Alt + ↑` / `Alt + ↓` |
| Delete line | `Ctrl + Shift + K` |
| Insert line below / above | `Ctrl + Enter` / `Ctrl + Shift + Enter` |
| Select current line | `Ctrl + L` |
| Undo / Redo | `Ctrl + Z` / `Ctrl + Y` |

Typing an opening bracket or quote inserts its closing pair automatically.

### 3.6 Application Shortcuts
| Action | Shortcut |
| :--- | :--- |
| Command palette | `Ctrl + P`, `Ctrl + Shift + P` or `F1` |
| New file | `Ctrl + N` |
| Open file | `Ctrl + O` |
| Save / Save As | `Ctrl + S` / `Ctrl + Shift + S` |
| Close tab / close all tabs | `Ctrl + W` / `Ctrl + K`, `Ctrl + W` |
| Copy path of active file | `Ctrl + K`, `P` |
| Split / Code / Reader view | `Ctrl + 1` / `Ctrl + 2` / `Ctrl + 3` |
| Toggle inspector dock | `Ctrl + B` (outside the editor) |
| Zoom in / out / reset | `Ctrl + =` / `Ctrl + -` / `Ctrl + 0` |
| Change document language | `Ctrl + K`, `M` |
| Keyboard shortcuts list | `Ctrl + K`, `Ctrl + S` |

---

## 4. Exporting Your Work

All exports are in the **Export** menu (download icon) in the title bar.

1. **Export Word (.docx)**:
   - Choose a destination in the save dialog.
   - The rendered preview is converted to a Word document.
2. **Export PDF**:
   - Choose a destination in the save dialog.
   - The page is printed to an A4 PDF with 0.5-inch margins and background colours.
3. **Export HTML**:
   - Choose a destination in the save dialog.
   - Saves a standalone `.html` file with embedded styles for headings, tables, code and blockquotes.
4. **Save As...**: Saves the source text to a new file.

In Split view, the preview toolbar also has a **PDF** export button and a **.ZIP** download of the project source.
