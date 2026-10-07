import React, { useState } from 'react';
import { Bold, Italic, Underline, Strikethrough, Code, Highlighter, Link, Heading1, Heading2, Quote } from 'lucide-react';
import { useViewer } from '../../context/ViewerContext';
import { useFormattingActions } from '../../hooks/useFormattingActions';
import { useFloatingBubblePosition } from '../../hooks/useFloatingBubblePosition';

export interface FloatingBubbleMenuProps {
  textareaRef: React.RefObject<HTMLTextAreaElement>;
}

const HIGHLIGHT_COLORS = [
  { name: 'Yellow', color: '#fef08a' },
  { name: 'Green', color: '#bbf7d0' },
  { name: 'Blue', color: '#bfdbfe' },
  { name: 'Pink', color: '#fbcfe8' },
  { name: 'Purple', color: '#e9d5ff' },
];

export const FloatingBubbleMenu: React.FC<FloatingBubbleMenuProps> = ({ textareaRef }) => {
  const { activeDocument, insertTextAtCursor, setActiveModal } = useViewer();
  const { applyBold, applyItalic, applyUnderline, applyStrikethrough, applyCode, applyHighlight, applyHeading } =
    useFormattingActions({ activeDocument, insertTextAtCursor });

  const { position, clearPosition } = useFloatingBubblePosition(textareaRef);
  const [showColorPicker, setShowColorPicker] = useState(false);

  if (!position) return null;

  return (
    <div
      style={{ position: 'fixed', top: `${position.top}px`, left: `${position.left}px`, zIndex: 45 }}
      className="bg-neutral-900 dark:bg-[#161a22] text-white border border-neutral-700/80 shadow-2xl rounded-md p-1 flex items-center space-x-0.5 animate-scaleUp select-none backdrop-blur-md text-xs"
    >
      <button onClick={applyBold} className="p-1.5 rounded hover:bg-white/15 text-neutral-200 hover:text-white" title="Bold (Ctrl+B)">
        <Bold className="w-3.5 h-3.5 stroke-[2.2]" />
      </button>
      <button onClick={applyItalic} className="p-1.5 rounded hover:bg-white/15 text-neutral-200 hover:text-white" title="Italic (Ctrl+I)">
        <Italic className="w-3.5 h-3.5" />
      </button>
      <button onClick={applyUnderline} className="p-1.5 rounded hover:bg-white/15 text-neutral-200 hover:text-white" title="Underline (Ctrl+U)">
        <Underline className="w-3.5 h-3.5" />
      </button>
      <button onClick={applyStrikethrough} className="p-1.5 rounded hover:bg-white/15 text-neutral-200 hover:text-white" title="Strikethrough">
        <Strikethrough className="w-3.5 h-3.5" />
      </button>
      <button onClick={applyCode} className="p-1.5 rounded hover:bg-white/15 text-neutral-200 hover:text-white" title="Inline Code">
        <Code className="w-3.5 h-3.5" />
      </button>

      <div className="w-px h-3.5 bg-neutral-700 my-auto mx-0.5" />

      <button onClick={() => applyHeading(1)} className="p-1.5 rounded hover:bg-white/15 text-neutral-200 hover:text-white" title="H1">
        <Heading1 className="w-3.5 h-3.5" />
      </button>
      <button onClick={() => applyHeading(2)} className="p-1.5 rounded hover:bg-white/15 text-neutral-200 hover:text-white" title="H2">
        <Heading2 className="w-3.5 h-3.5" />
      </button>
      <button onClick={() => applyHeading('quote')} className="p-1.5 rounded hover:bg-white/15 text-neutral-200 hover:text-white" title="Quote">
        <Quote className="w-3.5 h-3.5" />
      </button>

      <div className="w-px h-3.5 bg-neutral-700 my-auto mx-0.5" />

      <button onClick={() => { setActiveModal('link'); clearPosition(); }} className="p-1.5 rounded hover:bg-white/15 text-neutral-200 hover:text-white" title="Insert Link">
        <Link className="w-3.5 h-3.5" />
      </button>

      <div className="relative inline-flex items-center">
        <button onClick={() => setShowColorPicker((p) => !p)} className="p-1.5 rounded hover:bg-white/15 text-neutral-200 hover:text-white" title="Highlight">
          <Highlighter className="w-3.5 h-3.5 text-amber-400" />
        </button>
        {showColorPicker && (
          <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-neutral-900 border border-neutral-700 p-1.5 rounded-md shadow-xl flex items-center space-x-1.5 animate-fadeIn">
            {HIGHLIGHT_COLORS.map((item) => (
              <button
                key={item.name}
                onClick={() => { applyHighlight(item.color); setShowColorPicker(false); clearPosition(); }}
                style={{ backgroundColor: item.color }}
                className="w-4 h-4 rounded-full border border-white/30 hover:scale-125 transition-transform"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
