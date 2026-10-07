import React from 'react';

export const useEditorShortcuts = (
  isLatex: boolean,
  updateActiveContent: (content: string) => void
) => {
  // Move line up or down (Alt+ArrowUp / Alt+ArrowDown)
  const moveLine = (
    textarea: HTMLTextAreaElement,
    direction: 'up' | 'down'
  ) => {
    const val = textarea.value;
    const selStart = textarea.selectionStart;
    const selEnd = textarea.selectionEnd;

    const docLines = val.split('\n');

    let currentPos = 0;
    let startLineIndex = 0;
    let endLineIndex = 0;

    for (let i = 0; i < docLines.length; i++) {
      const lineLen = docLines[i].length;
      const lineEnd = currentPos + lineLen;

      if (selStart >= currentPos && selStart <= lineEnd) {
        startLineIndex = i;
      }
      if (selEnd >= currentPos && selEnd <= lineEnd) {
        endLineIndex = i;
      }
      currentPos = lineEnd + 1;
    }

    if (direction === 'up') {
      if (startLineIndex === 0) return;

      const targetLine = docLines[startLineIndex - 1];
      const blockLines = docLines.slice(startLineIndex, endLineIndex + 1);

      docLines.splice(startLineIndex - 1, endLineIndex - startLineIndex + 2, ...blockLines, targetLine);

      const newContent = docLines.join('\n');
      updateActiveContent(newContent);

      const offset = targetLine.length + 1;
      setTimeout(() => {
        textarea.selectionStart = Math.max(0, selStart - offset);
        textarea.selectionEnd = Math.max(0, selEnd - offset);
      }, 0);
    } else {
      if (endLineIndex >= docLines.length - 1) return;

      const targetLine = docLines[endLineIndex + 1];
      const blockLines = docLines.slice(startLineIndex, endLineIndex + 1);

      docLines.splice(startLineIndex, endLineIndex - startLineIndex + 2, targetLine, ...blockLines);

      const newContent = docLines.join('\n');
      updateActiveContent(newContent);

      const offset = targetLine.length + 1;
      setTimeout(() => {
        textarea.selectionStart = selStart + offset;
        textarea.selectionEnd = selEnd + offset;
      }, 0);
    }
  };

  const handleShortcutKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
    textarea: HTMLTextAreaElement
  ): boolean => {
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const val = textarea.value;

    // 1. Bracket / Brace auto-closing and matching step-over
    const pairMap: Record<string, string> = {
      '{': '}',
      '[': ']',
      '(': ')',
      '"': '"',
      '$': '$',
    };
    const closingChars = new Set(['}', ']', ')', '"', '$']);

    // Step-over closing bracket if already present immediately after caret
    if (closingChars.has(e.key) && start === end && val[start] === e.key) {
      e.preventDefault();
      textarea.selectionStart = textarea.selectionEnd = start + 1;
      return true;
    }

    // Auto-insert closing pair
    if (pairMap[e.key] && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      const closer = pairMap[e.key];
      const selected = val.substring(start, end);
      const replacement = e.key + selected + closer;
      const newContent = val.substring(0, start) + replacement + val.substring(end);
      updateActiveContent(newContent);
      const newCaret = start + 1 + (selected.length > 0 ? selected.length : 0);
      setTimeout(() => {
        textarea.selectionStart = newCaret;
        textarea.selectionEnd = newCaret;
      }, 0);
      return true;
    }

    // 2. Toggle Comment (Ctrl+/ or Cmd+/)
    if ((e.ctrlKey || e.metaKey) && e.key === '/') {
      e.preventDefault();
      const docLines = val.split('\n');
      let cur = 0;
      let sLine = 0;
      let eLine = 0;
      for (let i = 0; i < docLines.length; i++) {
        const lineEnd = cur + docLines[i].length;
        if (start >= cur && start <= lineEnd) sLine = i;
        if (end >= cur && end <= lineEnd) eLine = i;
        cur = lineEnd + 1;
      }
      const prefix = isLatex ? '% ' : '// ';
      const allCommented = docLines
        .slice(sLine, eLine + 1)
        .every((l) => l.trimStart().startsWith(isLatex ? '%' : '//'));
      for (let i = sLine; i <= eLine; i++) {
        if (allCommented) {
          docLines[i] = docLines[i].replace(isLatex ? /^\s*%\s?/ : /^\s*\/\/\s?/, '');
        } else {
          docLines[i] = prefix + docLines[i];
        }
      }
      updateActiveContent(docLines.join('\n'));
      return true;
    }

    // 3. Bold (Ctrl+B) and Italic (Ctrl+I)
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      const selected = val.substring(start, end) || 'text';
      const repl = isLatex ? `\\textbf{${selected}}` : `**${selected}**`;
      updateActiveContent(val.substring(0, start) + repl + val.substring(end));
      setTimeout(() => {
        textarea.selectionStart = start + (isLatex ? 8 : 2);
        textarea.selectionEnd = start + (isLatex ? 8 : 2) + selected.length;
      }, 0);
      return true;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'i') {
      e.preventDefault();
      const selected = val.substring(start, end) || 'text';
      const repl = isLatex ? `\\textit{${selected}}` : `*${selected}*`;
      updateActiveContent(val.substring(0, start) + repl + val.substring(end));
      setTimeout(() => {
        textarea.selectionStart = start + (isLatex ? 8 : 1);
        textarea.selectionEnd = start + (isLatex ? 8 : 1) + selected.length;
      }, 0);
      return true;
    }

    // 4. Move line up or down (Alt+ArrowUp / Alt+ArrowDown)
    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      moveLine(textarea, e.key === 'ArrowUp' ? 'up' : 'down');
      return true;
    }

    // 5. Tab key for indentation
    if (e.key === 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      const tabStr = '  ';
      if (start === end) {
        const newContent = val.substring(0, start) + tabStr + val.substring(end);
        updateActiveContent(newContent);
        setTimeout(() => {
          textarea.selectionStart = start + tabStr.length;
          textarea.selectionEnd = start + tabStr.length;
        }, 0);
      } else {
        const docLines = val.split('\n');
        let cur = 0;
        let sLine = 0;
        let eLine = 0;
        for (let i = 0; i < docLines.length; i++) {
          const lineEnd = cur + docLines[i].length;
          if (start >= cur && start <= lineEnd) sLine = i;
          if (end >= cur && end <= lineEnd) eLine = i;
          cur = lineEnd + 1;
        }
        for (let i = sLine; i <= eLine; i++) {
          if (e.shiftKey) {
            docLines[i] = docLines[i].replace(/^  /, '');
          } else {
            docLines[i] = tabStr + docLines[i];
          }
        }
        updateActiveContent(docLines.join('\n'));
      }
      return true;
    }

    return false;
  };

  return {
    handleShortcutKeyDown,
  };
};
