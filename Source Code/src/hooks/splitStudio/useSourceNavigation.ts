import { useCallback } from 'react';
import { revealTextareaLine } from '../../components/editor/editorMetrics';
import { pulseElement } from '../../utils/pulseElement';

/** The last element that starts at or before a source line */
function elementForLine(preview: HTMLElement, line: number): HTMLElement | undefined {
  const mapped = Array.from(preview.querySelectorAll<HTMLElement>('[data-line]'));
  return mapped
    .filter((el) => Number(el.dataset.line) <= line)
    .reduce<HTMLElement | undefined>(
      (best, el) => (!best || Number(el.dataset.line) >= Number(best.dataset.line) ? el : best),
      undefined
    );
}

/** Jumps between a source line and the matching place in the preview */
export function useSourceNavigation(
  editorRef: React.RefObject<HTMLTextAreaElement | null>,
  previewRef: React.RefObject<HTMLElement | null>
) {
  const jumpToPreview = useCallback(() => {
    const editor = editorRef.current;
    const preview = previewRef.current;
    if (!editor || !preview) return;
    const line = editor.value.slice(0, editor.selectionStart).split('\n').length;
    const element = elementForLine(preview, line);
    if (element) pulseElement(element, 'center');
    else preview.scrollTo({ top: 0, behavior: 'smooth' });
  }, [editorRef, previewRef]);

  const jumpToCode = useCallback(() => {
    const editor = editorRef.current;
    const preview = previewRef.current;
    if (!editor || !preview) return;
    const top = preview.getBoundingClientRect().top;
    const firstVisible = Array.from(preview.querySelectorAll<HTMLElement>('[data-line]')).find(
      (el) => el.getBoundingClientRect().bottom > top
    );
    revealTextareaLine(editor, Number(firstVisible?.dataset.line) || 1);
  }, [editorRef, previewRef]);

  return { jumpToPreview, jumpToCode };
}
