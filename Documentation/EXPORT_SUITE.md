# LuminaMD - Export Suite Documentation

LuminaMD provides a multi-format document conversion and export architecture designed to bridge the gap between developer-friendly Markdown and business-ready office formats.

---

## 1. Supported Export Formats

| Format | Extension | Target Audience / Use Case | Engine |
| :--- | :--- | :--- | :--- |
| **Microsoft Word** | `.docx` | Enterprise reports, academic submissions, corporate memos | `html-to-docx` + DOM Sanitizer |
| **Adobe PDF** | `.pdf` | Printable distribution, contracts, fixed-layout publishing | Chromium `printToPDF` |
| **Standalone HTML** | `.html` | Web previews, internal documentation, email attachments | Custom HTML Template + Embedded CSS |
| **Raw Markdown** | `.md` | Version-controlled notes, GitHub wikis, cross-editor interchange | Native UTF-8 File I/O |

---

## 2. Word (.docx) Export Architecture

### 2.1 The Conversion Pipeline
Exporting modern Markdown (with math, tables, syntax styling, and diagrams) to Microsoft Word OpenXML requires careful translation:

1. **Markdown to AST**: The raw markdown is parsed into an Abstract Syntax Tree using `remark-gfm` and `remark-math`.
2. **AST to Rendered DOM**: The AST is rendered into an isolated DOM container with custom typography classes.
3. **Pre-Export Sanitization**:
   - `ViewerContext.tsx` extracts the rendered HTML.
   - Interactive elements (buttons, copy-to-clipboard badges, floating tooltips) are pruned.
   - Relative links are resolved.
   - Complex tables are verified for column balance and borders.
4. **IPC Bridge (`save-docx`)**:
   - The sanitized HTML payload is transmitted across the secure Electron IPC bridge (`window.electronAPI.saveDocx`).
5. **OpenXML Serialization**:
   - The Electron main process invokes `html-to-docx` to construct OpenXML Word elements:
     - Document margins (top, bottom, left, right set to 1440 twips / 1 inch).
     - Standard system fonts (`Calibri` or `Arial`).
     - Paragraph line spacing (1.15x) and heading font sizes.
     - Zebra-striped data tables with explicit borders.
   - The generated binary buffer is written to the user's chosen destination path.

---

## 3. PDF Export Pipeline

PDF generation leverages Electron's native `webContents.printToPDF` API:
- Vector-sharp text and SVG icons.
- CSS `@media print` rules applied automatically to hide toolbars, scrollbars, and navigation sidebars.
- Preservation of syntax highlighting colors and code block backgrounds.
- Standard paper sizes (Letter, A4) with uniform margins.

---

## 4. Standalone HTML Export

HTML export produces a single, self-contained file with:
- Inline CSS bundling: all typography, dark/light theme variables, and table styles are embedded in `<style>` blocks.
- No external CDN dependencies required for viewing.
- Responsive container layout suitable for mobile or desktop web browsers.
