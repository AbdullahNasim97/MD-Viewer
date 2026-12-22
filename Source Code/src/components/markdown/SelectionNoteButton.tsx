import React, { useEffect, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';

interface SelectedText {
  text: string;
  x: number;
  y: number;
}

/** Offers "Add note" above text selected inside `containerRef` */
export const SelectionNoteButton: React.FC<{ containerRef: React.RefObject<HTMLElement> }> = ({ containerRef }) => {
  const { setActiveCommentTarget } = useViewer();
  const [selected, setSelected] = useState<SelectedText | null>(null);

  useEffect(() => {
    const handleMouseUp = () => {
      const selection = window.getSelection();
      const text = selection && !selection.isCollapsed ? selection.toString().trim() : '';
      if (!selection || text.length < 2 || !containerRef.current?.contains(selection.anchorNode)) {
        setSelected(null);
        return;
      }
      const rect = selection.getRangeAt(0).getBoundingClientRect();
      setSelected({ text, x: rect.left + rect.width / 2, y: Math.max(40, rect.top - 8) });
    };
    // The button is placed in the window, so it would drift away from the text
    const dismiss = () => setSelected(null);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('scroll', dismiss, true);
    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('scroll', dismiss, true);
    };
  }, [containerRef]);

  if (!selected) return null;
  return (
    <button
      style={{ left: selected.x, top: selected.y }}
      // Keep the selection until the click has been handled
      onMouseDown={(e) => e.preventDefault()}
      onMouseUp={(e) => e.stopPropagation()}
      onClick={() => {
        setActiveCommentTarget({ selectedText: selected.text });
        setSelected(null);
      }}
      className="no-print fixed z-40 -translate-x-1/2 -translate-y-full flex items-center gap-1.5 px-2.5 py-1.5 rounded-md shadow-lg text-xs font-medium text-white bg-blue-600 hover:bg-blue-700"
    >
      <MessageSquare className="w-3.5 h-3.5" />
      Add note
    </button>
  );
};
