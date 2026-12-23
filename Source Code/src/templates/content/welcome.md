# Welcome to Lumina

Lumina is a desktop editor and reader for **Markdown** and **LaTeX**. Write on the left, read on the right, and export when you are done. This document is a short tour; edit any of it.

> [!TIP]
> Press `Ctrl+Shift+P` to open the command palette. Every action in Lumina can be found there by name.

## Getting around

| To do this | Press |
| :--- | :--- |
| Open a file or folder | `Ctrl+O`, `Ctrl+Shift+O` |
| Go to a file | `Ctrl+P` |
| Save | `Ctrl+S` |
| Find and replace | `Ctrl+F`, `Ctrl+H` |
| Show or hide the sidebar | `Alt+P` |
| See every shortcut | `Ctrl+K Ctrl+S` |

The sidebar on the left holds the **contents** of the document, the **files** of the open folder and your **notes**.

## Writing

Format with the toolbar, the Insert menu, the right-click menu, or by typing Markdown. Task lists, tables and footnotes[^1] work as they do on GitHub.

- [x] Open Lumina
- [ ] Change this list
- [ ] Select a sentence in the preview and add a note to it

> [!NOTE]
> Files you have saved once are saved again on their own while you type. You can turn this off in Settings.

## Code

```typescript
export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}
```

## Math

Inline math such as $e^{i\pi} + 1 = 0$ sits in the text, and display math has its own line:

$$
f(x) = \int_{-\infty}^{\infty} \hat{f}(\xi)\,e^{2 \pi i \xi x}\,d\xi
$$

## Diagrams

```mermaid
flowchart LR
    Write[Write] --> Preview[Preview]
    Preview --> Export[Export]
    Export --> PDF
    Export --> Word
    Export --> HTML
```

## Where to go next

- The **start page** (File menu) has templates for papers, theses, CVs, notes and more.
- `.tex` files open with a page preview, a table of contents and a list of problems.
- The command palette converts a document from Markdown to LaTeX or back.

[^1]: Like this one.
