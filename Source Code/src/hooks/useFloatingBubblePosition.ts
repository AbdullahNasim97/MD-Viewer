import { useState, useEffect } from 'react';

export interface FloatingPosition {
  top: number;
  left: number;
}

export function useFloatingBubblePosition(
  textareaRef: React.RefObject<HTMLTextAreaElement>
) {
  const [position, setPosition] = useState<FloatingPosition | null>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const handleSelect = () => {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;

      if (start === end || !textarea.value.slice(start, end).trim()) {
        setPosition(null);
        return;
      }

      const rect = textarea.getBoundingClientRect();
      const linesBefore = textarea.value.slice(0, start).split('\n');
      const currentLine = linesBefore.length;
      const lineHeight = 20;

      const calculatedTop = Math.max(
        rect.top + 8,
        rect.top + currentLine * lineHeight - textarea.scrollTop - 42
      );
      const calculatedLeft = Math.min(
        rect.left + rect.width - 260,
        Math.max(
          rect.left + 24,
          rect.left + linesBefore[linesBefore.length - 1].length * 8 - textarea.scrollLeft
        )
      );

      setPosition({
        top: Math.max(rect.top + 8, calculatedTop),
        left: calculatedLeft,
      });
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPosition(null);
      }
    };

    textarea.addEventListener('select', handleSelect);
    textarea.addEventListener('mouseup', handleSelect);
    textarea.addEventListener('keyup', handleSelect);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      textarea.removeEventListener('select', handleSelect);
      textarea.removeEventListener('mouseup', handleSelect);
      textarea.removeEventListener('keyup', handleSelect);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [textareaRef]);

  const clearPosition = () => setPosition(null);

  return { position, clearPosition };
}
