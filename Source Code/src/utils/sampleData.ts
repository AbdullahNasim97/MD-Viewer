import { CommentAnnotation } from '../types';

export const SAMPLE_MARKDOWN = `# Lumina — Radiant Markdown Studio & Document Hub

Welcome to **Lumina** — your radiant desktop Markdown reader, editor, and annotation suite with rich formatting, intelligent outline navigation, line-level commenting, and universal document export!

> [!NOTE]
> This app is designed for desktop productivity. You can set it as your default Windows application for \`.md\` files, drag & drop documents, annotate lines or highlighted text seamlessly, and export directly to **Microsoft Word (.docx)**, PDF, HTML, or Markdown.

---

## 🚀 Key Features

- **Universal Export**: Native export to Microsoft Word (\`.docx\`), PDF (\`Ctrl+P\`), HTML, and Markdown.
- **Dynamic Outline**: Real-time table of contents on the left with active scroll spy.
- **Line & Selection Comments**: Hover over any line to click \`+\` or select text to attach categorized notes.
- **Theme Modes**: Seamlessly switch between **Dark**, **Light**, and **Sepia** themes.
- **Rich Formatting**: Full support for tables, syntax highlighting, LaTeX math, GitHub callouts, task lists, and Mermaid charts.

---

## 📊 Data Tables & Export Capabilities

Lumina supports full GitHub Flavored Markdown (GFM) tables with custom alignments and zebra styling:

| Feature | Supported | Description | Shortcut |
| :--- | :---: | :--- | :---: |
| **Word (.docx) Export** | ✅ | Native Microsoft Word document export | Export Menu |
| **PDF / HTML Export** | ✅ | Native print-to-PDF & standalone HTML | \`Ctrl+P\` |
| **Dark / Light Mode** | ✅ | System synced & manual toggle | \`Header Menu\` |
| **Document Outline** | ✅ | H1–H6 collapsible tree with scroll tracking | \`Alt+B\` |
| **Line Comments** | ✅ | Categorized annotations & highlights | \`Click +\` |
| **Syntax Highlighting**| ✅ | Multi-language code styling & copy button | Auto |
| **LaTeX Math** | ✅ | Inline \`$E=mc^2$\` & block math formulas | Auto |

---

## 💻 Syntax-Highlighted Code Blocks

Here is a TypeScript snippet with full syntax coloring, line numbers, and a 1-click copy button:

\`\`\`typescript
import { useState, useEffect } from 'react';

interface MarkdownDocument {
  title: string;
  wordCount: number;
  tags: string[];
}

export function useDocumentStats(content: string): MarkdownDocument {
  const words = content.trim().split(/\\s+/).filter(Boolean).length;
  
  return {
    title: 'Interactive Document',
    wordCount: words,
    tags: ['markdown', 'electron', 'react']
  };
}
\`\`\`

And Python with error handling:

\`\`\`python
def analyze_markdown(file_path: str) -> dict:
    """Reads and parses a markdown document with metadata."""
    try:
        with open(file_path, "r", encoding="utf-8") as f:
            lines = f.readlines()
        return {"total_lines": len(lines), "status": "success"}
    except Exception as e:
        return {"error": str(e), "status": "failed"}
\`\`\`

---

## 🧮 LaTeX & Mathematical Formulations

Render complex mathematical equations cleanly with KaTeX support:

Inline formula: The famous mass-energy equivalence is $E = mc^2$, and Euler's identity is $e^{i\\pi} + 1 = 0$.

Display Math equation:
$$f(x) = \\int_{-\\infty}^{\\infty} \\hat{f}(\\xi)\\,e^{2 \\pi i \\xi x}\\,d\\xi$$

Matrix calculation:
$$\\mathbf{X} = \\begin{pmatrix} x_{11} & x_{12} & \\cdots & x_{1n} \\\\ x_{21} & x_{22} & \\cdots & x_{2n} \\\\ \\vdots & \\vdots & \\ddots & \\vdots \\\\ x_{m1} & x_{m2} & \\cdots & x_{mn} \\end{pmatrix}$$

---

## 💡 GitHub Alerts & Callouts

> [!TIP]
> Try selecting any text in this document to see the floating comment toolbar, or hover over the line gutter on the left to add a quick note!

> [!IMPORTANT]
> Double clicking any \`.md\` file in Windows Explorer will automatically open in Lumina once registered.

> [!WARNING]
> Remember to save your edits (\`Ctrl+S\`) before closing modified files if you make changes in Editor / Split View.

> [!CAUTION]
> Deleting an annotation is permanent, but you can export your notes to JSON or Markdown summary anytime from the Notes panel.

---

## 📝 Task List & Workflow Checklist

- [x] Create Electron desktop wrapper with file associations
- [x] Build responsive Document Outline with scroll spy
- [x] Add Dark, Light, and Sepia themes
- [x] Implement Line & Selection Comments system
- [x] Support GFM Tables, LaTeX math, and Code blocks
- [x] Universal Export Suite: Word (.docx), PDF, HTML & Markdown
- [ ] Export annotations to PDF report

---

## 📌 Document Hierarchy Showcase

### Subsection Level 3
Markdown heading hierarchy allows deep nested navigation. Lumina automatically builds an outline tree in the left sidebar for instant jumping.

#### Deep Detail Level 4
You can collapse or expand sections in the outline sidebar to keep your workspace organized.

---

## 💬 Try Adding Your Own Comments!
1. Hover over any line in this document — notice the gentle **\`+\`** button in the left gutter.
2. Select any sentence or phrase with your mouse.
3. Choose a tag (**Idea**, **To-Do**, **Important**, **Question**) and write your notes.
4. Open the **Notes Panel** on the right to view, filter, resolve, and export all your thoughts!
`;

export const SAMPLE_COMMENTS: CommentAnnotation[] = [
  {
    id: 'sample-comment-1',
    fileKey: 'welcome.md',
    line: 12,
    comment: 'Check out the dynamic outline and scroll spy in action on the left sidebar!',
    tag: 'important',
    createdAt: Date.now() - 1000 * 60 * 30,
    resolved: false,
  },
  {
    id: 'sample-comment-2',
    fileKey: 'welcome.md',
    line: 23,
    comment: 'Tables format automatically with clean borders, zebra stripes, and responsive scrolling.',
    tag: 'note',
    createdAt: Date.now() - 1000 * 60 * 15,
    resolved: false,
  },
  {
    id: 'sample-comment-3',
    fileKey: 'welcome.md',
    selectedText: 'f(x) = \\int_{-\\infty}^{\\infty}',
    comment: 'KaTeX handles complex mathematical expressions and integrals seamlessly.',
    tag: 'idea',
    createdAt: Date.now() - 1000 * 60 * 5,
    resolved: false,
  }
];
