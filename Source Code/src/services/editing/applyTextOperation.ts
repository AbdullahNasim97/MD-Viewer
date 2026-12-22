import type { TextOperation } from './lineOperations';

/** Runs an edit on the editor and restores the resulting selection after React re-renders */
export function applyTextOperation(
  textarea: HTMLTextAreaElement | null,
  updateContent: (content: string) => void,
  operation: TextOperation
) {
  if (!textarea) return;
  const { scrollTop } = textarea;
  const next = operation({ text: textarea.value, start: textarea.selectionStart, end: textarea.selectionEnd });
  if (!next) return;
  updateContent(next.text);
  setTimeout(() => {
    textarea.focus();
    textarea.setSelectionRange(next.start, next.end);
    textarea.scrollTop = scrollTop;
  }, 0);
}
