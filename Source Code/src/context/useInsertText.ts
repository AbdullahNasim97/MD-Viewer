import { useCallback, useRef } from 'react';
import { applyTextOperation } from '../services/editing/applyTextOperation';

export interface WrapSelection {
  prefix: string;
  suffix: string;
}

/**
 * Inserts text at the editor caret, or wraps the selection. Without an editor
 * on screen (reader view) it edits the matching text in the document instead.
 */
export function useInsertText(content: string, updateActiveContent: (content: string) => void) {
  const editorTextareaRef = useRef<HTMLTextAreaElement>(null);

  const insertTextAtCursor = useCallback(
    (textToInsert: string, wrap?: WrapSelection) => {
      if (editorTextareaRef.current) {
        applyTextOperation(editorTextareaRef.current, updateActiveContent, ({ text, start, end }) => {
          const inserted = wrap ? `${wrap.prefix}${text.slice(start, end) || 'text'}${wrap.suffix}` : textToInsert;
          const caret = start + inserted.length;
          return { text: text.slice(0, start) + inserted + text.slice(end), start: caret, end: caret };
        });
        return;
      }

      const selected = window.getSelection()?.toString().trim() ?? '';
      const at = wrap && selected ? content.indexOf(selected) : -1;
      if (wrap && at !== -1) {
        const wrapped = `${wrap.prefix}${selected}${wrap.suffix}`;
        updateActiveContent(content.slice(0, at) + wrapped + content.slice(at + selected.length));
      } else if (textToInsert) {
        const gap = !content || content.endsWith('\n\n') ? '' : content.endsWith('\n') ? '\n' : '\n\n';
        updateActiveContent(content + gap + textToInsert);
      }
    },
    [content, updateActiveContent]
  );

  return { editorTextareaRef, insertTextAtCursor };
}
