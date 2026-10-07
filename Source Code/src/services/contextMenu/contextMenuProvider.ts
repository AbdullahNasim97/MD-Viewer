import React from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Code,
  Highlighter,
  Subscript,
  Superscript,
  RemoveFormatting,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link,
  Sigma,
  Scissors,
  Copy,
  ClipboardPaste,
  MessageSquarePlus,
  Table,
  Image,
  Minus,
  Bookmark,
  FileText,
  Plus,
  Trash2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  CheckSquare,
  SpellCheck,
  Save,
  Undo2,
  Redo2,
  Search,
  Columns,
  Code2,
  Eye,
  Rows,
  SplitSquareVertical,
} from 'lucide-react';
import { ContextMenuItem, ContextMenuProviderContext } from './types';
import {
  insertMarkdownRow,
  insertMarkdownColumn,
  deleteMarkdownRow,
  deleteMarkdownColumn,
  setMarkdownCellAlignment,
  insertLatexRow,
  insertLatexColumn,
  setLatexCellAlignment,
  deleteTableBlock,
} from './tableDetector';
import { spellCheckService } from './spellCheckService';

// Highlight Color Palette
const HIGHLIGHT_COLORS = [
  { name: 'Yellow', hex: '#fef08a', latex: 'yellow' },
  { name: 'Green', hex: '#bbf7d0', latex: 'green' },
  { name: 'Cyan', hex: '#a5f3fc', latex: 'cyan' },
  { name: 'Pink', hex: '#fbcfe8', latex: 'magenta' },
  { name: 'Orange', hex: '#fed7aa', latex: 'orange' },
  { name: 'Sky Blue', hex: '#bae6fd', latex: 'blue' },
];

/**
 * Replaces active textarea selection or inserts transformed text
 */
function applySelectionTransform(
  ctx: ContextMenuProviderContext,
  transformer: (selected: string) => string
) {
  const textarea = ctx.editorTextarea;
  if (textarea) {
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentVal = textarea.value;
    const selected = currentVal.substring(start, end) || 'text';
    const transformed = transformer(selected);
    const newVal = currentVal.substring(0, start) + transformed + currentVal.substring(end);

    ctx.updateActiveContent(newVal);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start, start + transformed.length);
    }, 0);
  } else if (ctx.selectedText) {
    const transformed = transformer(ctx.selectedText);
    ctx.insertTextAtCursor(transformed);
  }
}

/**
 * Pure Context Menu Provider function
 * Returns ordered descriptors for State A, State B, and Table Operations
 */
export function getContextMenuItems(ctx: ContextMenuProviderContext): ContextMenuItem[] {
  const {
    hasSelection,
    selectedText,
    isLatex,
    tableInfo,
    spellingInfo,
    closeMenu,
    dispatchCommand,
    insertTextAtCursor,
    updateActiveContent,
    setActiveModal,
    editorTextarea,
    canUndo,
    canRedo,
    undo,
    redo,
    saveCurrentDocument,
    setIsSearchOpen,
    viewMode,
    setViewMode,
  } = ctx;

  const items: ContextMenuItem[] = [];

  // =========================================================================
  // STATE A: TEXT IS SELECTED
  // =========================================================================
  if (hasSelection && selectedText.length > 0) {
    // 1. Quick Formatting Toolbar Row (Icons row)
    const quickFormattingRow: ContextMenuItem = {
      id: 'quick-formatting-row',
      label: 'Formatting Toolbar',
      isRow: true,
      items: [
        {
          id: 'format-bold',
          label: 'Bold',
          icon: React.createElement(Bold, { className: 'w-3.5 h-3.5' }),
          shortcut: 'Ctrl+B',
          action: () => {
            applySelectionTransform(ctx, (text) => {
              if (isLatex) {
                if (text.startsWith('\\textbf{') && text.endsWith('}')) {
                  return text.slice(8, -1);
                }
                const cleaned = text.replace(/\\textbf\{([^}]+)\}/g, '$1');
                return `\\textbf{${cleaned}}`;
              } else {
                if (text.startsWith('**') && text.endsWith('**') && text.length >= 4) {
                  return text.slice(2, -2);
                }
                const cleaned = text.replace(/\*\*/g, '');
                return `**${cleaned}**`;
              }
            });
            closeMenu();
          },
        },
        {
          id: 'format-italic',
          label: 'Italic',
          icon: React.createElement(Italic, { className: 'w-3.5 h-3.5' }),
          shortcut: 'Ctrl+I',
          action: () => {
            applySelectionTransform(ctx, (text) => {
              if (isLatex) {
                if (text.startsWith('\\textit{') && text.endsWith('}')) {
                  return text.slice(8, -1);
                }
                const cleaned = text.replace(/\\textit\{([^}]+)\}/g, '$1');
                return `\\textit{${cleaned}}`;
              } else {
                if (text.startsWith('*') && text.endsWith('*') && !text.startsWith('**') && text.length >= 2) {
                  return text.slice(1, -1);
                }
                const cleaned = text.replace(/(?<!\*)\*(?!\*)/g, '');
                return `*${cleaned}*`;
              }
            });
            closeMenu();
          },
        },
        {
          id: 'format-underline',
          label: 'Underline',
          icon: React.createElement(Underline, { className: 'w-3.5 h-3.5' }),
          shortcut: 'Ctrl+U',
          action: () => {
            applySelectionTransform(ctx, (text) => {
              if (isLatex) {
                if (text.startsWith('\\underline{') && text.endsWith('}')) {
                  return text.slice(11, -1);
                }
                const cleaned = text.replace(/\\underline\{([^}]+)\}/g, '$1');
                return `\\underline{${cleaned}}`;
              } else {
                if (text.startsWith('<u>') && text.endsWith('</u>')) {
                  return text.slice(3, -4);
                }
                const cleaned = text.replace(/<\/?u>/g, '');
                return `<u>${cleaned}</u>`;
              }
            });
            closeMenu();
          },
        },
        {
          id: 'format-strikethrough',
          label: 'Strikethrough',
          icon: React.createElement(Strikethrough, { className: 'w-3.5 h-3.5' }),
          action: () => {
            applySelectionTransform(ctx, (text) => {
              if (isLatex) {
                if (text.startsWith('\\sout{') && text.endsWith('}')) {
                  return text.slice(6, -1);
                }
                const cleaned = text.replace(/\\sout\{([^}]+)\}/g, '$1');
                return `\\sout{${cleaned}}`;
              } else {
                if (text.startsWith('~~') && text.endsWith('~~') && text.length >= 4) {
                  return text.slice(2, -2);
                }
                const cleaned = text.replace(/~~/g, '');
                return `~~${cleaned}~~`;
              }
            });
            closeMenu();
          },
        },
        {
          id: 'format-code',
          label: 'Inline Code',
          icon: React.createElement(Code, { className: 'w-3.5 h-3.5' }),
          shortcut: 'Ctrl+`',
          action: () => {
            applySelectionTransform(ctx, (text) => {
              if (isLatex) {
                if (text.startsWith('\\texttt{') && text.endsWith('}')) {
                  return text.slice(8, -1);
                }
                const cleaned = text.replace(/\\texttt\{([^}]+)\}/g, '$1');
                return `\\texttt{${cleaned}}`;
              } else {
                if (text.startsWith('`') && text.endsWith('`') && text.length >= 2) {
                  return text.slice(1, -1);
                }
                const cleaned = text.replace(/`/g, '');
                return `\`${cleaned}\``;
              }
            });
            closeMenu();
          },
        },
        {
          id: 'format-subscript',
          label: 'Subscript',
          icon: React.createElement(Subscript, { className: 'w-3.5 h-3.5' }),
          action: () => {
            applySelectionTransform(ctx, (text) => {
              if (isLatex) {
                return `$_{\\text{${text}}}$`;
              }
              return `<sub>${text}</sub>`;
            });
            closeMenu();
          },
        },
        {
          id: 'format-superscript',
          label: 'Superscript',
          icon: React.createElement(Superscript, { className: 'w-3.5 h-3.5' }),
          action: () => {
            applySelectionTransform(ctx, (text) => {
              if (isLatex) {
                return `$^{\\text{${text}}}$`;
              }
              return `<sup>${text}</sup>`;
            });
            closeMenu();
          },
        },
        {
          id: 'format-clear',
          label: 'Clear Formatting',
          icon: React.createElement(RemoveFormatting, { className: 'w-3.5 h-3.5 text-red-500' }),
          action: () => {
            applySelectionTransform(ctx, (text) => {
              if (isLatex) {
                return text
                  .replace(/\\textbf\{([^}]+)\}/g, '$1')
                  .replace(/\\textit\{([^}]+)\}/g, '$1')
                  .replace(/\\underline\{([^}]+)\}/g, '$1')
                  .replace(/\\sout\{([^}]+)\}/g, '$1')
                  .replace(/\\texttt\{([^}]+)\}/g, '$1')
                  .replace(/\\hl\{([^}]+)\}/g, '$1')
                  .replace(/\\colorbox\{[^}]+\}\{([^}]+)\}/g, '$1')
                  .replace(/\\textcolor\{[^}]+\}\{([^}]+)\}/g, '$1');
              } else {
                return text
                  .replace(/\*\*/g, '')
                  .replace(/(?<!\*)\*(?!\*)/g, '')
                  .replace(/~~/g, '')
                  .replace(/<\/?u>/g, '')
                  .replace(/<\/?sub>/g, '')
                  .replace(/<\/?sup>/g, '')
                  .replace(/<mark[^>]*>|<\/mark>/g, '')
                  .replace(/`/g, '');
              }
            });
            closeMenu();
          },
        },
      ],
    };
    items.push(quickFormattingRow);

    // Highlight Color Submenu
    const highlightSubmenu: ContextMenuItem = {
      id: 'format-highlight-submenu',
      label: 'Highlight Color',
      icon: React.createElement(Highlighter, { className: 'w-3.5 h-3.5 text-amber-500' }),
      submenu: HIGHLIGHT_COLORS.map((c) => ({
        id: `highlight-${c.name.toLowerCase()}`,
        label: c.name,
        icon: React.createElement('div', {
          className: 'w-3 h-3 rounded-full border border-gray-300 dark:border-gray-600',
          style: { backgroundColor: c.hex },
        }),
        action: () => {
          applySelectionTransform(ctx, (text) => {
            if (isLatex) {
              return `\\colorbox{${c.latex}}{${text}}`;
            }
            return `<mark style="background-color: ${c.hex}">${text}</mark>`;
          });
          closeMenu();
        },
      })),
    };
    items.push(highlightSubmenu);

    // 2. Structure Conversion Submenu
    const structureSubmenu: ContextMenuItem = {
      id: 'structure-conversion',
      label: 'Convert Selection To...',
      icon: React.createElement(SplitSquareVertical, { className: 'w-3.5 h-3.5 text-blue-500' }),
      submenu: [
        {
          id: 'convert-h1',
          label: 'Heading 1',
          icon: React.createElement(Heading1, { className: 'w-3.5 h-3.5' }),
          action: () => {
            applySelectionTransform(ctx, (text) =>
              isLatex ? `\\section{${text}}\n` : `# ${text}\n`
            );
            closeMenu();
          },
        },
        {
          id: 'convert-h2',
          label: 'Heading 2',
          icon: React.createElement(Heading2, { className: 'w-3.5 h-3.5' }),
          action: () => {
            applySelectionTransform(ctx, (text) =>
              isLatex ? `\\subsection{${text}}\n` : `## ${text}\n`
            );
            closeMenu();
          },
        },
        {
          id: 'convert-h3',
          label: 'Heading 3',
          icon: React.createElement(Heading3, { className: 'w-3.5 h-3.5' }),
          action: () => {
            applySelectionTransform(ctx, (text) =>
              isLatex ? `\\subsubsection{${text}}\n` : `### ${text}\n`
            );
            closeMenu();
          },
        },
        {
          id: 'convert-h4',
          label: 'Heading 4',
          action: () => {
            applySelectionTransform(ctx, (text) =>
              isLatex ? `\\paragraph{${text}} ` : `#### ${text}\n`
            );
            closeMenu();
          },
        },
        {
          id: 'convert-bullet-list',
          label: 'Bullet List',
          icon: React.createElement(List, { className: 'w-3.5 h-3.5' }),
          action: () => {
            applySelectionTransform(ctx, (text) => {
              const lines = text.split('\n').filter((l) => l.trim().length > 0);
              if (isLatex) {
                return `\\begin{itemize}\n${lines.map((l) => `  \\item ${l}`).join('\n')}\n\\end{itemize}\n`;
              }
              return lines.map((l) => `- ${l}`).join('\n') + '\n';
            });
            closeMenu();
          },
        },
        {
          id: 'convert-numbered-list',
          label: 'Numbered List',
          icon: React.createElement(ListOrdered, { className: 'w-3.5 h-3.5' }),
          action: () => {
            applySelectionTransform(ctx, (text) => {
              const lines = text.split('\n').filter((l) => l.trim().length > 0);
              if (isLatex) {
                return `\\begin{enumerate}\n${lines.map((l) => `  \\item ${l}`).join('\n')}\n\\end{enumerate}\n`;
              }
              return lines.map((l, i) => `${i + 1}. ${l}`).join('\n') + '\n';
            });
            closeMenu();
          },
        },
        {
          id: 'convert-blockquote',
          label: 'Blockquote',
          icon: React.createElement(Quote, { className: 'w-3.5 h-3.5' }),
          action: () => {
            applySelectionTransform(ctx, (text) => {
              if (isLatex) {
                return `\\begin{quote}\n${text}\n\\end{quote}\n`;
              }
              return text.split('\n').map((l) => `> ${l}`).join('\n') + '\n';
            });
            closeMenu();
          },
        },
        {
          id: 'convert-link',
          label: 'Create Link with Selection',
          icon: React.createElement(Link, { className: 'w-3.5 h-3.5' }),
          action: () => {
            applySelectionTransform(ctx, (text) => {
              if (isLatex) {
                return `\\href{https://example.com}{${text}}`;
              }
              return `[${text}](https://example.com)`;
            });
            closeMenu();
          },
        },
        {
          id: 'convert-math',
          label: 'Inline Math ($...$)',
          icon: React.createElement(Sigma, { className: 'w-3.5 h-3.5' }),
          action: () => {
            applySelectionTransform(ctx, (text) => `$${text}$`);
            closeMenu();
          },
        },
      ],
    };
    items.push(structureSubmenu);

    // 3. Cut / Copy / Paste Block
    items.push({
      id: 'clipboard-cut',
      label: 'Cut',
      icon: React.createElement(Scissors, { className: 'w-3.5 h-3.5' }),
      shortcut: 'Ctrl+X',
      dividerBefore: true,
      action: () => {
        document.execCommand('cut');
        closeMenu();
      },
    });

    items.push({
      id: 'clipboard-copy',
      label: 'Copy',
      icon: React.createElement(Copy, { className: 'w-3.5 h-3.5' }),
      shortcut: 'Ctrl+C',
      action: () => {
        document.execCommand('copy');
        closeMenu();
      },
    });

    items.push({
      id: 'clipboard-paste',
      label: 'Paste',
      icon: React.createElement(ClipboardPaste, { className: 'w-3.5 h-3.5' }),
      shortcut: 'Ctrl+V',
      action: async () => {
        try {
          const text = await navigator.clipboard.readText();
          document.execCommand('insertText', false, text);
        } catch {
          document.execCommand('paste');
        }
        closeMenu();
      },
    });

    items.push({
      id: 'clipboard-paste-plain',
      label: 'Paste Plain Text',
      icon: React.createElement(ClipboardPaste, { className: 'w-3.5 h-3.5 text-gray-400' }),
      shortcut: 'Ctrl+Shift+V',
      action: async () => {
        try {
          const text = await navigator.clipboard.readText();
          document.execCommand('insertText', false, text.replace(/<[^>]*>?/gm, ''));
        } catch {}
        closeMenu();
      },
    });

    // 4. Comment on Selection
    items.push({
      id: 'selection-comment',
      label: 'Add Comment on Selection',
      icon: React.createElement(MessageSquarePlus, { className: 'w-3.5 h-3.5 text-emerald-500' }),
      action: () => {
        if (ctx.setActiveCommentTarget && editorTextarea) {
          const linesBefore = editorTextarea.value
            .substring(0, editorTextarea.selectionStart)
            .split('\n');
          ctx.setActiveCommentTarget({
            text: selectedText,
            lineNumber: linesBefore.length,
          });
        }
        closeMenu();
      },
    });
  }

  // =========================================================================
  // SPECIAL CASE: INSIDE TABLE (Markdown or LaTeX)
  // =========================================================================
  if (tableInfo.insideTable) {
    const tableOps: ContextMenuItem = {
      id: 'table-operations-group',
      label: 'Table Operations',
      icon: React.createElement(Table, { className: 'w-3.5 h-3.5 text-blue-500' }),
      dividerBefore: items.length > 0,
      submenu: [
        {
          id: 'table-insert-row-above',
          label: 'Insert Row Above',
          icon: React.createElement(Rows, { className: 'w-3.5 h-3.5' }),
          action: () => {
            const content = ctx.activeDocument?.content || '';
            const res = isLatex
              ? insertLatexRow(content, ctx.cursorPosition, 'above')
              : insertMarkdownRow(content, ctx.cursorPosition, 'above');
            updateActiveContent(res.newContent);
            closeMenu();
          },
        },
        {
          id: 'table-insert-row-below',
          label: 'Insert Row Below',
          icon: React.createElement(Rows, { className: 'w-3.5 h-3.5' }),
          action: () => {
            const content = ctx.activeDocument?.content || '';
            const res = isLatex
              ? insertLatexRow(content, ctx.cursorPosition, 'below')
              : insertMarkdownRow(content, ctx.cursorPosition, 'below');
            updateActiveContent(res.newContent);
            closeMenu();
          },
        },
        {
          id: 'table-insert-col-left',
          label: 'Insert Column Left',
          icon: React.createElement(Plus, { className: 'w-3.5 h-3.5' }),
          action: () => {
            const content = ctx.activeDocument?.content || '';
            const res = isLatex
              ? insertLatexColumn(content, ctx.cursorPosition, 'left')
              : insertMarkdownColumn(content, ctx.cursorPosition, 'left');
            updateActiveContent(res.newContent);
            closeMenu();
          },
        },
        {
          id: 'table-insert-col-right',
          label: 'Insert Column Right',
          icon: React.createElement(Plus, { className: 'w-3.5 h-3.5' }),
          action: () => {
            const content = ctx.activeDocument?.content || '';
            const res = isLatex
              ? insertLatexColumn(content, ctx.cursorPosition, 'right')
              : insertMarkdownColumn(content, ctx.cursorPosition, 'right');
            updateActiveContent(res.newContent);
            closeMenu();
          },
        },
        {
          id: 'table-delete-row',
          label: 'Delete Row',
          icon: React.createElement(Trash2, { className: 'w-3.5 h-3.5 text-red-500' }),
          dividerBefore: true,
          action: () => {
            const content = ctx.activeDocument?.content || '';
            const res = deleteMarkdownRow(content, ctx.cursorPosition);
            updateActiveContent(res.newContent);
            closeMenu();
          },
        },
        {
          id: 'table-delete-col',
          label: 'Delete Column',
          icon: React.createElement(Trash2, { className: 'w-3.5 h-3.5 text-red-500' }),
          action: () => {
            const content = ctx.activeDocument?.content || '';
            const res = deleteMarkdownColumn(content, ctx.cursorPosition);
            updateActiveContent(res.newContent);
            closeMenu();
          },
        },
        {
          id: 'table-delete-table',
          label: 'Delete Entire Table',
          icon: React.createElement(Trash2, { className: 'w-3.5 h-3.5 text-red-600 font-bold' }),
          action: () => {
            const content = ctx.activeDocument?.content || '';
            const res = deleteTableBlock(content, tableInfo.tableStartPos, tableInfo.tableEndPos);
            updateActiveContent(res.newContent);
            closeMenu();
          },
        },
        {
          id: 'table-alignment-submenu',
          label: 'Cell Alignment',
          icon: React.createElement(AlignCenter, { className: 'w-3.5 h-3.5' }),
          dividerBefore: true,
          submenu: [
            {
              id: 'align-left',
              label: 'Align Left',
              icon: React.createElement(AlignLeft, { className: 'w-3.5 h-3.5' }),
              action: () => {
                const content = ctx.activeDocument?.content || '';
                const res = isLatex
                  ? setLatexCellAlignment(content, ctx.cursorPosition, 'left')
                  : setMarkdownCellAlignment(content, ctx.cursorPosition, 'left');
                updateActiveContent(res.newContent);
                closeMenu();
              },
            },
            {
              id: 'align-center',
              label: 'Align Center',
              icon: React.createElement(AlignCenter, { className: 'w-3.5 h-3.5' }),
              action: () => {
                const content = ctx.activeDocument?.content || '';
                const res = isLatex
                  ? setLatexCellAlignment(content, ctx.cursorPosition, 'center')
                  : setMarkdownCellAlignment(content, ctx.cursorPosition, 'center');
                updateActiveContent(res.newContent);
                closeMenu();
              },
            },
            {
              id: 'align-right',
              label: 'Align Right',
              icon: React.createElement(AlignRight, { className: 'w-3.5 h-3.5' }),
              action: () => {
                const content = ctx.activeDocument?.content || '';
                const res = isLatex
                  ? setLatexCellAlignment(content, ctx.cursorPosition, 'right')
                  : setMarkdownCellAlignment(content, ctx.cursorPosition, 'right');
                updateActiveContent(res.newContent);
                closeMenu();
              },
            },
          ],
        },
      ],
    };
    items.push(tableOps);
  }

  // =========================================================================
  // STATE B: NO SELECTION / CURSOR PLACED (Word-style Insert Section)
  // =========================================================================
  if (!hasSelection) {
    const insertSubmenu: ContextMenuItem = {
      id: 'word-insert-section',
      label: 'Insert',
      icon: React.createElement(Plus, { className: 'w-3.5 h-3.5 text-blue-500 font-bold' }),
      submenu: [
        {
          id: 'insert-table',
          label: 'Table...',
          icon: React.createElement(Table, { className: 'w-3.5 h-3.5' }),
          action: () => {
            setActiveModal('table');
            closeMenu();
          },
        },
        {
          id: 'insert-image',
          label: 'Image...',
          icon: React.createElement(Image, { className: 'w-3.5 h-3.5' }),
          action: () => {
            setActiveModal('image');
            closeMenu();
          },
        },
        {
          id: 'insert-link-modal',
          label: 'Link...',
          icon: React.createElement(Link, { className: 'w-3.5 h-3.5' }),
          action: () => {
            setActiveModal('link');
            closeMenu();
          },
        },
        {
          id: 'insert-horizontal-rule',
          label: isLatex ? 'Page Break (\\newpage)' : 'Horizontal Rule (---)',
          icon: React.createElement(Minus, { className: 'w-3.5 h-3.5' }),
          action: () => {
            insertTextAtCursor(isLatex ? '\n\\newpage\n' : '\n---\n');
            closeMenu();
          },
        },
        {
          id: 'insert-footnote',
          label: 'Footnote',
          icon: React.createElement(Bookmark, { className: 'w-3.5 h-3.5' }),
          action: () => {
            insertTextAtCursor(isLatex ? '\\footnote{Note text}' : '[^1]');
            closeMenu();
          },
        },
        {
          id: 'insert-citation',
          label: 'Citation / Reference...',
          icon: React.createElement(FileText, { className: 'w-3.5 h-3.5' }),
          action: () => {
            setActiveModal('reference');
            closeMenu();
          },
        },
        {
          id: 'insert-cross-ref',
          label: 'Cross-Reference',
          icon: React.createElement(Bookmark, { className: 'w-3.5 h-3.5' }),
          action: () => {
            insertTextAtCursor(isLatex ? '\\ref{fig:label}' : '[link](#section-id)');
            closeMenu();
          },
        },
        {
          id: 'insert-equation-block',
          label: 'Math Equation Block',
          icon: React.createElement(Sigma, { className: 'w-3.5 h-3.5' }),
          action: () => {
            insertTextAtCursor(
              isLatex
                ? '\n\\begin{equation}\n  E = mc^2\n\\end{equation}\n'
                : '\n$$\nE = mc^2\n$$\n'
            );
            closeMenu();
          },
        },
        {
          id: 'insert-symbol-palette',
          label: 'Symbol & Special Characters...',
          icon: React.createElement(Sigma, { className: 'w-3.5 h-3.5' }),
          action: () => {
            setActiveModal('symbol');
            closeMenu();
          },
        },
        {
          id: 'insert-comment-note',
          label: 'Comment / Note...',
          icon: React.createElement(MessageSquarePlus, { className: 'w-3.5 h-3.5' }),
          action: () => {
            if (ctx.setActiveCommentTarget && editorTextarea) {
              const linesBefore = editorTextarea.value
                .substring(0, editorTextarea.selectionStart)
                .split('\n');
              ctx.setActiveCommentTarget({
                text: 'Note at line ' + linesBefore.length,
                lineNumber: linesBefore.length,
              });
            }
            closeMenu();
          },
        },
      ],
    };
    items.push(insertSubmenu);

    // Standard Clipboard actions when no selection
    items.push({
      id: 'clipboard-paste-cursor',
      label: 'Paste',
      icon: React.createElement(ClipboardPaste, { className: 'w-3.5 h-3.5' }),
      shortcut: 'Ctrl+V',
      dividerBefore: true,
      action: async () => {
        try {
          const text = await navigator.clipboard.readText();
          document.execCommand('insertText', false, text);
        } catch {
          document.execCommand('paste');
        }
        closeMenu();
      },
    });

    items.push({
      id: 'select-all',
      label: 'Select All',
      icon: React.createElement(CheckSquare, { className: 'w-3.5 h-3.5' }),
      shortcut: 'Ctrl+A',
      action: () => {
        if (editorTextarea) {
          editorTextarea.focus();
          editorTextarea.setSelectionRange(0, editorTextarea.value.length);
        } else {
          document.execCommand('selectAll');
        }
        closeMenu();
      },
    });

    // Spelling Suggestions (if word under cursor is misspelled)
    if (spellingInfo.isMisspelled && spellingInfo.word) {
      const spellingSubmenu: ContextMenuItem = {
        id: 'spelling-suggestions-group',
        label: `Spelling: "${spellingInfo.word}"`,
        icon: React.createElement(SpellCheck, { className: 'w-3.5 h-3.5 text-amber-500' }),
        dividerBefore: true,
        submenu: [
          ...spellingInfo.suggestions.map((sug) => ({
            id: `spelling-sug-${sug}`,
            label: sug,
            action: () => {
              const content = ctx.activeDocument?.content || '';
              const res = spellCheckService.replaceWord(
                content,
                spellingInfo.wordStart,
                spellingInfo.wordEnd,
                sug
              );
              updateActiveContent(res.newContent);
              closeMenu();
            },
          })),
          {
            id: 'spelling-add-dict',
            label: `Add "${spellingInfo.word}" to Dictionary`,
            dividerBefore: true,
            action: () => {
              spellCheckService.addWordToDictionary(spellingInfo.word);
              closeMenu();
            },
          },
          {
            id: 'spelling-ignore-word',
            label: `Ignore "${spellingInfo.word}"`,
            action: () => {
              spellCheckService.ignoreWord(spellingInfo.word);
              closeMenu();
            },
          },
        ],
      };
      items.push(spellingSubmenu);
    }
  }

  // =========================================================================
  // DOCUMENT & VIEW CONTROLS (Standard across states)
  // =========================================================================
  const docViewSubmenu: ContextMenuItem = {
    id: 'doc-view-submenu',
    label: 'Document & Views',
    dividerBefore: true,
    submenu: [
      {
        id: 'file-save',
        label: 'Save',
        icon: React.createElement(Save, { className: 'w-3.5 h-3.5' }),
        shortcut: 'Ctrl+S',
        action: () => {
          saveCurrentDocument(false);
          closeMenu();
        },
      },
      {
        id: 'file-undo',
        label: 'Undo',
        icon: React.createElement(Undo2, { className: 'w-3.5 h-3.5' }),
        shortcut: 'Ctrl+Z',
        enabled: canUndo,
        action: () => {
          undo();
          closeMenu();
        },
      },
      {
        id: 'file-redo',
        label: 'Redo',
        icon: React.createElement(Redo2, { className: 'w-3.5 h-3.5' }),
        shortcut: 'Ctrl+Y',
        enabled: canRedo,
        action: () => {
          redo();
          closeMenu();
        },
      },
      {
        id: 'search-find-replace',
        label: 'Find & Replace',
        icon: React.createElement(Search, { className: 'w-3.5 h-3.5' }),
        shortcut: 'Ctrl+H',
        action: () => {
          setIsSearchOpen(true);
          closeMenu();
        },
      },
      {
        id: 'view-mode-split',
        label: 'Split Studio',
        icon: React.createElement(Columns, { className: 'w-3.5 h-3.5' }),
        shortcut: 'Ctrl+1',
        action: () => {
          setViewMode('split');
          closeMenu();
        },
      },
      {
        id: 'view-mode-source',
        label: 'Source Code',
        icon: React.createElement(Code2, { className: 'w-3.5 h-3.5' }),
        shortcut: 'Ctrl+2',
        action: () => {
          setViewMode('source');
          closeMenu();
        },
      },
      {
        id: 'view-mode-reader',
        label: 'Reader Mode',
        icon: React.createElement(Eye, { className: 'w-3.5 h-3.5' }),
        shortcut: 'Ctrl+3',
        action: () => {
          setViewMode('continuous');
          closeMenu();
        },
      },
      {
        id: 'convert-language-mode',
        label: isLatex ? 'Convert to Markdown...' : 'Convert to LaTeX...',
        icon: React.createElement(Code2, { className: 'w-3.5 h-3.5 text-blue-500' }),
        shortcut: 'Ctrl+K M',
        dividerBefore: true,
        action: () => {
          setActiveModal('convert');
          closeMenu();
        },
      },
    ],
  };
  items.push(docViewSubmenu);

  return items;
}
