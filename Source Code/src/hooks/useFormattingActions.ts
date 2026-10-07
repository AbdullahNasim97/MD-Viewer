import { useCallback } from 'react';
import { DocumentTab } from '../types';
import { isLatexDocument } from '../utils/formatDetector';

export interface UseFormattingActionsOptions {
  activeDocument: DocumentTab;
  insertTextAtCursor: (text: string, wrapSelection?: { prefix: string; suffix: string }) => void;
}

export function useFormattingActions({
  activeDocument,
  insertTextAtCursor,
}: UseFormattingActionsOptions) {
  const isLatex = isLatexDocument(activeDocument);

  const applyHeading = useCallback((level: number | 'p' | 'quote') => {
    if (isLatex) {
      if (level === 'p') {
        insertTextAtCursor('', { prefix: '', suffix: '' });
      } else if (level === 'quote') {
        insertTextAtCursor('\n\\begin{quote}\nQuotation text here.\n\\end{quote}\n', {
          prefix: '\\begin{quote}\n',
          suffix: '\n\\end{quote}\n',
        });
      } else if (level === 1) {
        insertTextAtCursor('\\section{Section Title}\n', { prefix: '\\section{', suffix: '}\n' });
      } else if (level === 2) {
        insertTextAtCursor('\\subsection{Subsection Title}\n', { prefix: '\\subsection{', suffix: '}\n' });
      } else if (level === 3) {
        insertTextAtCursor('\\subsubsection{Subsubsection Title}\n', { prefix: '\\subsubsection{', suffix: '}\n' });
      } else if (level === 4) {
        insertTextAtCursor('\\paragraph{Paragraph Title} ', { prefix: '\\paragraph{', suffix: '} ' });
      }
    } else {
      if (level === 'p') {
        insertTextAtCursor('', { prefix: '', suffix: '' });
      } else if (level === 'quote') {
        insertTextAtCursor('', { prefix: '> ', suffix: '' });
      } else {
        insertTextAtCursor('', { prefix: `${'#'.repeat(level)} `, suffix: '' });
      }
    }
  }, [isLatex, insertTextAtCursor]);

  const applyHighlight = useCallback((color: string) => {
    if (isLatex) {
      insertTextAtCursor('', {
        prefix: `\\colorbox{${color}}{`,
        suffix: '}',
      });
    } else {
      insertTextAtCursor('', {
        prefix: `<mark style="background-color: ${color}">`,
        suffix: '</mark>',
      });
    }
  }, [isLatex, insertTextAtCursor]);

  const applyBold = useCallback(() => {
    if (isLatex) {
      insertTextAtCursor('\\textbf{bold text}', { prefix: '\\textbf{', suffix: '}' });
    } else {
      insertTextAtCursor('**bold text**', { prefix: '**', suffix: '**' });
    }
  }, [isLatex, insertTextAtCursor]);

  const applyItalic = useCallback(() => {
    if (isLatex) {
      insertTextAtCursor('\\textit{italic text}', { prefix: '\\textit{', suffix: '}' });
    } else {
      insertTextAtCursor('*italic text*', { prefix: '*', suffix: '*' });
    }
  }, [isLatex, insertTextAtCursor]);

  const applyUnderline = useCallback(() => {
    if (isLatex) {
      insertTextAtCursor('\\underline{underlined text}', { prefix: '\\underline{', suffix: '}' });
    } else {
      insertTextAtCursor('<u>underlined text</u>', { prefix: '<u>', suffix: '</u>' });
    }
  }, [isLatex, insertTextAtCursor]);

  const applyStrikethrough = useCallback(() => {
    if (isLatex) {
      insertTextAtCursor('\\sout{struck text}', { prefix: '\\sout{', suffix: '}' });
    } else {
      insertTextAtCursor('~~struck text~~', { prefix: '~~', suffix: '~~' });
    }
  }, [isLatex, insertTextAtCursor]);

  const applyCode = useCallback(() => {
    if (isLatex) {
      insertTextAtCursor('\\texttt{code}', { prefix: '\\texttt{', suffix: '}' });
    } else {
      insertTextAtCursor('`code`', { prefix: '`', suffix: '`' });
    }
  }, [isLatex, insertTextAtCursor]);

  const applySubscript = useCallback(() => {
    if (isLatex) {
      insertTextAtCursor('$_{\\text{sub}}$', { prefix: '$_{\\text{', suffix: '}}$' });
    } else {
      insertTextAtCursor('<sub>sub</sub>', { prefix: '<sub>', suffix: '</sub>' });
    }
  }, [isLatex, insertTextAtCursor]);

  const applySuperscript = useCallback(() => {
    if (isLatex) {
      insertTextAtCursor('$^{\\text{super}}$', { prefix: '$^{\\text{', suffix: '}}$' });
    } else {
      insertTextAtCursor('<sup>super</sup>', { prefix: '<sup>', suffix: '</sup>' });
    }
  }, [isLatex, insertTextAtCursor]);

  const insertList = useCallback((type: 'bullet' | 'ordered' | 'task') => {
    if (isLatex) {
      if (type === 'bullet') {
        insertTextAtCursor('\n\\begin{itemize}\n  \\item First item\n  \\item Second item\n\\end{itemize}\n');
      } else if (type === 'ordered') {
        insertTextAtCursor('\n\\begin{enumerate}\n  \\item First step\n  \\item Second step\n\\end{enumerate}\n');
      } else if (type === 'task') {
        insertTextAtCursor('\n\\begin{itemize}\n  \\item[$\\square$] To-do task\n  \\item[$\\boxtimes$] Completed task\n\\end{itemize}\n');
      }
    } else {
      if (type === 'bullet') {
        insertTextAtCursor('\n- Item 1\n- Item 2\n');
      } else if (type === 'ordered') {
        insertTextAtCursor('\n1. Step 1\n2. Step 2\n');
      } else if (type === 'task') {
        insertTextAtCursor('\n- [ ] Task 1\n- [x] Task 2\n');
      }
    }
  }, [isLatex, insertTextAtCursor]);

  const insertHorizontalRule = useCallback(() => {
    if (isLatex) {
      insertTextAtCursor('\n\\hrulefill\n');
    } else {
      insertTextAtCursor('\n---\n');
    }
  }, [isLatex, insertTextAtCursor]);

  return {
    isLatex,
    applyHeading,
    applyHighlight,
    applyBold,
    applyItalic,
    applyUnderline,
    applyStrikethrough,
    applyCode,
    applySubscript,
    applySuperscript,
    insertList,
    insertHorizontalRule,
  };
}
