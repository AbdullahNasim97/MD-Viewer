import { useCallback, useEffect, useState } from 'react';
import { getCaretCoordinates } from '../utils/caretCoordinates';

const BUBBLE_WIDTH = 330;
const BUBBLE_HEIGHT = 36;

/** Where to show the formatting bubble for the editor's selection; null while nothing is selected */
export function useFloatingBubblePosition(textareaRef: React.RefObject<HTMLTextAreaElement | null>) {
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const clearPosition = useCallback(() => setPosition(null), []);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const update = () => {
      const { selectionStart: start, selectionEnd: end, value } = textarea;
      if (start === end || !value.slice(start, end).trim()) {
        setPosition(null);
        return;
      }
      const pane = textarea.getBoundingClientRect();
      const caret = getCaretCoordinates(textarea, start);
      const above = caret.top - BUBBLE_HEIGHT - 6;
      const top = above >= pane.top ? above : caret.top + caret.lineHeight + 6;
      if (top < pane.top || top > pane.bottom) {
        setPosition(null); // the selection is scrolled out of view
        return;
      }
      setPosition({ top, left: Math.max(8, Math.min(caret.left, window.innerWidth - BUBBLE_WIDTH - 8)) });
    };
    const handleKeyUp = (e: KeyboardEvent) => (e.key === 'Escape' ? clearPosition() : e.shiftKey && update());
    // The mouse may be released outside the editor after a drag
    const handleMouseUp = () => document.activeElement === textarea && setTimeout(update, 0);

    textarea.addEventListener('keyup', handleKeyUp);
    textarea.addEventListener('input', clearPosition);
    textarea.addEventListener('scroll', clearPosition);
    textarea.addEventListener('blur', clearPosition);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      textarea.removeEventListener('keyup', handleKeyUp);
      textarea.removeEventListener('input', clearPosition);
      textarea.removeEventListener('scroll', clearPosition);
      textarea.removeEventListener('blur', clearPosition);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [textareaRef, clearPosition]);

  return { position, clearPosition };
}
